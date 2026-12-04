// EP70 vivid terrain renderer (WebGL2). Real elevation (AWS Terrain Tiles) lit per pixel.
// Uses exactly the same orthographic + heading + pitch camera as map_controller.js, inverted per pixel,
// so vector borders/highlights drawn on the 2D overlay line up with the terrain.
(function () {
  const VS = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform vec2 uRes; uniform vec2 uOff; uniform float uOy; uniform vec2 uVp;
  uniform vec2 uCam; uniform float uR; uniform float uHd; uniform float uPit; uniform float uTime;
  uniform float uExag; uniform float uCloud; uniform vec3 uSun; uniform float uSat;
  uniform sampler2D tW; uniform sampler2D tS;
  out vec4 o;
  const float PI = 3.14159265;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
  // decode heights (m): x = land height, y = ocean depth
  vec2 HW(vec2 uv){ vec2 c = texture(tW, uv).rg; return vec2(c.x*c.x*6500., c.y*c.y*8000.); }
  vec2 HS(vec2 uv){ vec2 c = texture(tS, uv).rg; return vec2(c.x*c.x*6500., c.y*c.y*8000.); }
  vec3 landRamp(float h){
    vec3 c = vec3(.13,.58,.27);
    c = mix(c, vec3(.30,.70,.25), smoothstep(0., 180., h));
    c = mix(c, vec3(.60,.80,.26), smoothstep(180., 600., h));
    c = mix(c, vec3(.90,.79,.33), smoothstep(600., 1200., h));
    c = mix(c, vec3(.86,.55,.25), smoothstep(1200., 2100., h));
    c = mix(c, vec3(.62,.38,.26), smoothstep(2100., 3400., h));
    c = mix(c, vec3(.78,.76,.76), smoothstep(3400., 4600., h));
    c = mix(c, vec3(.99,.99,1.), smoothstep(4600., 5600., h));
    return c;
  }
  vec3 seaRamp(float d){
    vec3 c = vec3(.36,.90,.90);
    c = mix(c, vec3(.16,.78,.90), smoothstep(0., 60., d));
    c = mix(c, vec3(.10,.60,.90), smoothstep(60., 250., d));
    c = mix(c, vec3(.08,.45,.86), smoothstep(250., 1500., d));
    c = mix(c, vec3(.06,.30,.72), smoothstep(1500., 5000., d));
    return c;
  }
  void main(){
    vec2 fc = vec2(gl_FragCoord.x - uVp.x, uRes.y - (gl_FragCoord.y - uVp.y));   // viewport-local pixel
    float Xp = fc.x - uRes.x*.5 - uOff.x, Yp = fc.y - uRes.y*.5 - uOy;
    float s = sin(uPit)/(uRes.y*.9), cp = cos(uPit);
    float Yr = Yp/(cp + Yp*s); float Xr = Xp*(1. - Yr*s);
    float ch = cos(uHd), sh = sin(uHd);
    float X = Xr*ch + Yr*sh, Y = -Xr*sh + Yr*ch;
    float x = X/uR, y = -Y/uR; float rho = length(vec2(x,y));
    if (rho > 1.) {               // atmosphere halo around the globe
      float g = exp(-(rho-1.)*uR/38.);
      o = vec4(vec3(.62,.80,1.)*g*.9, g*.85); return;
    }
    float c = asin(rho), sc = sin(c), cc = cos(c);
    float sp0 = sin(uCam.y), cp0 = cos(uCam.y);
    float lat = rho < 1e-6 ? uCam.y : asin(cc*sp0 + y*sc*cp0/rho);
    float lon = uCam.x + (rho < 1e-6 ? 0. : atan(x*sc, rho*cp0*cc - y*sp0*sc));
    lon = mod(lon + PI, 2.*PI) - PI;
    float lond = degrees(lon), latd = degrees(lat);
    // world texture + regional detail texture with a soft 1 deg edge
    vec2 uvW = vec2((lon + PI)/(2.*PI), (PI*.5 - lat)/PI);
    vec2 uvS = vec2((lond - 90.)/52., (29. - latd)/41.);
    float inS = smoothstep(0., 1./52., uvS.x)*smoothstep(1., 1.-1./52., uvS.x)*smoothstep(0., 1./41., uvS.y)*smoothstep(1., 1.-1./41., uvS.y);
    // gradient step: at least one texel, at least ~1.3 screen pixels
    float pxDeg = degrees(1./uR)*1.3;
    float stW = max(360./4096., pxDeg), stS = max(.01, pxDeg);
    vec2 h0W = HW(uvW), h0S = HS(uvS);
    vec2 h0 = mix(h0W, h0S, inS);
    float dxW = HW(uvW+vec2(stW/360.,0)).x - HW(uvW-vec2(stW/360.,0)).x, dyW = HW(uvW-vec2(0,stW/180.)).x - HW(uvW+vec2(0,stW/180.)).x;
    float dxS = HS(uvS+vec2(stS/52.,0)).x - HS(uvS-vec2(stS/52.,0)).x, dyS = HS(uvS-vec2(0,stS/41.)).x - HS(uvS+vec2(0,stS/41.)).x;
    float mPerDeg = 111320.;
    float gx = mix(dxW/(2.*stW*mPerDeg*max(cos(lat),.2)), dxS/(2.*stS*mPerDeg*max(cos(lat),.2)), inS);
    float gy = mix(dyW/(2.*stW*mPerDeg), dyS/(2.*stS*mPerDeg), inS);
    vec3 n = normalize(vec3(-gx*uExag, -gy*uExag, 1.));
    float isLand = smoothstep(.0, 1.5, h0.x) * (1. - smoothstep(.5, 3., h0.y));
    vec3 col;
    float diff = max(dot(n, uSun), 0.);
    float slope = 1. - n.z;
    if (isLand > .5) {
      float var = fbm(vec2(lond, latd)*3.1);
      vec3 base = landRamp(h0.x * (0.92 + .16*var));
      base = mix(base, base*vec3(.78,.92,.78), smoothstep(.45,.75,var)*(1.-smoothstep(800.,1500.,h0.x))); // darker forest patches
      base = mix(base, vec3(.55,.45,.38), smoothstep(.35,.7,slope)*.45);                                // bare steep rock
      float ao = 1. - smoothstep(.0,.6,slope)*.25;
      col = base * (.42 + .82*diff) * ao;
      col += vec3(1.,.95,.85) * pow(max(dot(reflect(-uSun, n), vec3(0,0,1)),0.), 14.) * .10;
    } else {
      // animated waves: small normal perturbation + sun glint
      vec2 q = vec2(lond, latd)*mix(30., 220., clamp((uR-1000.)/10000.,0.,1.));
      float w1 = vnoise(q + vec2(uTime*.9, uTime*.4)), w2 = vnoise(q*1.7 - vec2(uTime*.6, uTime*.8));
      vec3 wn = normalize(vec3((w1-.5)*.35, (w2-.5)*.35, 1.));
      col = seaRamp(h0.y);
      float spec = pow(max(dot(reflect(-uSun, wn), vec3(0,0,1)),0.), 60.);
      col += vec3(1.)*spec*.55;
      col *= .9 + .12*(w1*w2);
      // shoreline foam: shallow water next to land, pulsing gently
      float shallow = 1. - smoothstep(0., 12., h0.y);
      col = mix(col, vec3(.85,1.,.98), shallow*(.18 + .22*vnoise(q*.35 + vec2(uTime*.5, -uTime*.3))));
    }
    // saturation boost
    float L = dot(col, vec3(.299,.587,.114)); col = mix(vec3(L), col, uSat);
    // drifting clouds (wide views only)
    if (uCloud > .01) {
      vec2 cq = vec2(lond*.035 + uTime*.01, latd*.045);
      float cl = smoothstep(.50, .80, fbm(cq*3.)) * (.75 + .25*fbm(cq*9.));
      col = mix(col, vec3(1.), cl*.78*uCloud);
    }
    // globe limb: fresnel rim + slight darkening
    float rim = pow(rho, 6.);
    col = mix(col, vec3(.70,.85,1.), rim*.55);
    o = vec4(col, 1.);
  }`;

  let gl, prog, U = {}, canvas, ready = false;
  function tex(img, unit) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, unit === 0 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  function init(cv) {
    canvas = cv;
    gl = cv.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false, alpha: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uVp', 'uRes', 'uOff', 'uOy', 'uCam', 'uR', 'uHd', 'uPit', 'uTime', 'uExag', 'uCloud', 'uSun', 'uSat', 'tW', 'tS'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
    return Promise.all([loadImg('terrain_world.png'), loadImg('terrain_sea.png')]).then(([w, s]) => {
      tex(w, 0); tex(s, 1); gl.uniform1i(U.tW, 0); gl.uniform1i(U.tS, 1); ready = true;
    });
  }
  // render one view into the viewport (x, y from the canvas top-left, w x h)
  function render(cam, t, { x = 0, y = 0, w = canvas.width, h = canvas.height, exag = 8, cloud = 0, sunAz = 315, sunEl = 38, sat = 1.12 } = {}) {
    if (!ready) return;
    gl.viewport(x, canvas.height - y - h, w, h);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x, canvas.height - y - h, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const D = Math.PI / 180;
    gl.uniform2f(U.uVp, x, canvas.height - y - h); gl.uniform2f(U.uRes, w, h); gl.uniform2f(U.uOff, 0, 0); gl.uniform1f(U.uOy, cam.oy || 0);
    gl.uniform2f(U.uCam, cam.lon * D, cam.lat * D); gl.uniform1f(U.uR, cam.R);
    gl.uniform1f(U.uHd, (cam.hd || 0) * D); gl.uniform1f(U.uPit, (cam.pt || 0) * D); gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uExag, exag); gl.uniform1f(U.uCloud, cloud); gl.uniform1f(U.uSat, sat);
    const az = sunAz * D, el = sunEl * D;
    gl.uniform3f(U.uSun, Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), Math.sin(el));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.SCISSOR_TEST);
  }
  window.TERRAIN = { init, render, get canvas() { return canvas; } };
})();
