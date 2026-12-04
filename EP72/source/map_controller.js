// NaiSibPro EP.72 — Blue Pop Cartoon Atlas: real-geography 3D toon map (three.js r149, WebGL).
// Geometry is Natural Earth 1:10m (map_data.js): x = longitude, y = Mercator latitude (degrees), z = up.
// Countries are extruded as toy slabs with rounded bevels and toon shading; nothing is reshaped.
// Deterministic: MAP.render() draws the state set by setCamera / setCountry / setPin / setRing.
(function () {
  const T = THREE, D = window.MAPDATA;
  T.ColorManagement.legacyMode = false;   // hex colours are sRGB
  const merc = lat => 180 / Math.PI * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
  const BOX = { x0: D.box.x0, x1: D.box.x1, y0: merc(D.box.y0), y1: merc(D.box.y1) };
  const FINE = { x0: 121.5, x1: 128.5, y0: merc(-11.8), y1: merc(-7.2) };
  const SLAB = 0.07, BEV = 0.035, TOP = SLAB + BEV;   // slab depth + bevel thickness (degrees)

  // seeded random (deterministic hills)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function pip(x, y, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  function inPoly(x, y, poly) { if (!pip(x, y, poly[0])) return false; for (let k = 1; k < poly.length; k++) if (pip(x, y, poly[k])) return false; return true; }
  function coastDist(x, y, poly) { let m = 1e9; for (const r of poly) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; const dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y)); } return m; }
  const bbox = r => r.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);

  function toonRamp(steps) {
    const d = new Uint8Array(steps.length * 4); steps.forEach((v, i) => { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; });
    const t = new T.DataTexture(d, steps.length, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t;
  }
  const RAMP = toonRamp([120, 196, 255]);

  // ---------- ocean texture: vibrant blue + stylised shallow-shelf bands + atlas grid ----------
  function oceanCanvas(R, ppd) {
    const W = Math.round((R.x1 - R.x0) * ppd), H = Math.round((R.y1 - R.y0) * ppd);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const X = x => (x - R.x0) * ppd, Y = y => (R.y1 - y) * ppd;
    // global gradient, evaluated in world coordinates so the fine patch matches the base
    const gr = g.createLinearGradient(0, Y(BOX.y1), 0, Y(BOX.y0));
    gr.addColorStop(0, '#2C8BEA'); gr.addColorStop(.45, '#1F7FE6'); gr.addColorStop(1, '#1668D2');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(X(118), Y(5), 0, X(118), Y(5), 26 * ppd);
    rg.addColorStop(0, 'rgba(70,190,255,.45)'); rg.addColorStop(1, 'rgba(70,190,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    // atlas grid every 5°
    g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = Math.max(1.5, .035 * ppd); g.setLineDash([.25 * ppd, .18 * ppd]);
    for (let lo = 85; lo <= 155; lo += 5) { g.beginPath(); g.moveTo(X(lo), 0); g.lineTo(X(lo), H); g.stroke(); }
    for (let la = -30; la <= 30; la += 5) { const y = Y(merc(la)); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.setLineDash([]);
    const path = () => { g.beginPath(); for (const c of D.countries) for (const p of c.polys) for (const r of p) { r.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath(); } };
    g.lineJoin = 'round';
    const bands = [[.62, '#3A9EF0'], [.36, '#55B6F8'], [.17, '#7FCDFF'], [.07, '#B5E6FF'], [.025, '#EAF8FF']];
    for (const [w, col] of bands) {
      g.filter = `blur(${Math.max(1, .045 * ppd)}px)`;
      path(); g.strokeStyle = col; g.lineWidth = w * 2 * ppd; g.stroke(); g.fillStyle = col; g.fill();
    }
    g.filter = 'none';
    return c;
  }
  function oceanPlane(R, ppd, z) {
    const tex = new T.CanvasTexture(oceanCanvas(R, ppd)); tex.anisotropy = 4; tex.encoding = T.sRGBEncoding;
    const m = new T.Mesh(new T.PlaneGeometry(R.x1 - R.x0, R.y1 - R.y0), new T.MeshLambertMaterial({ map: tex }));
    m.position.set((R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2, z); m.receiveShadow = true; return m;
  }

  // ---------- screen-space wide lines (outlines) ----------
  function lineMesh(rings, z, color, widthPx) {
    const P = [], Q = [], S = [], I = []; let n = 0;
    for (const r of rings) for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length];
      const onEdge = v => Math.abs(v[0] - BOX.x0) < 1e-3 || Math.abs(v[0] - BOX.x1) < 1e-3 || Math.abs(v[1] - BOX.y0) < .02 || Math.abs(v[1] - BOX.y1) < .02;
      if (onEdge(a) && onEdge(b)) continue;
      for (const [p, q, s] of [[a, b, -1], [a, b, 1], [b, a, 1], [b, a, -1]]) { P.push(p[0], p[1], z); Q.push(q[0], q[1], z); S.push(s); }
      I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('other', new T.Float32BufferAttribute(Q, 3));
    geo.setAttribute('side', new T.Float32BufferAttribute(S, 1)); geo.setIndex(I);
    const mat = new T.ShaderMaterial({
      uniforms: { color: { value: new T.Color(color) }, width: { value: widthPx }, res: { value: new T.Vector2(1080, 1920) }, opacity: { value: 1 } },
      vertexShader: `attribute vec3 other; attribute float side; uniform float width; uniform vec2 res;
        void main(){ vec4 a=projectionMatrix*modelViewMatrix*vec4(position,1.); vec4 b=projectionMatrix*modelViewMatrix*vec4(other,1.);
          vec2 sa=a.xy/a.w*res*.5, sb=b.xy/b.w*res*.5; vec2 d=normalize(sb-sa+1e-6); vec2 nrm=vec2(-d.y,d.x);
          a.xy+= (nrm*side*width*.5 - d*width*.35*sign(dot(sb-sa,d)))/(res*.5)*a.w; gl_Position=a; }`,
      fragmentShader: `uniform vec3 color; uniform float opacity; void main(){ gl_FragColor=vec4(color,opacity); }`,
      transparent: true, depthWrite: false,
    });
    const m = new T.Mesh(geo, mat); m.renderOrder = 5; m.frustumCulled = false; return m;
  }

  function create(container) {
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(1080, 1920); renderer.outputEncoding = T.sRGBEncoding;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    const scene = new T.Scene();
    scene.fog = new T.Fog(0xCDEBFF, 200, 400);
    const cam = new T.PerspectiveCamera(30, 1080 / 1920, .1, 1000); cam.up.set(0, 0, 1);
    const hemi = new T.HemisphereLight(0xEAF6FF, 0x6FA8E8, .62); hemi.position.set(0, 0, 1); scene.add(hemi);
    const sun = new T.DirectionalLight(0xFFFFFF, .78); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.radius = 3; scene.add(sun); scene.add(sun.target);
    const SUN_DIR = new T.Vector3(-.55, .75, 1.25).normalize();

    scene.add(oceanPlane(BOX, 56, 0));
    scene.add(oceanPlane(FINE, 300, .002));

    // ---------- countries ----------
    const C = {};
    const TINT = { Indonesia: 0xFFFFFF, Malaysia: 0xEAF7FF, Philippines: 0xF2FAFF, Thailand: 0xE6F4FF, Vietnam: 0xF4FBFF, Laos: 0xFFFFFF, Cambodia: 0xF0F9FF, Myanmar: 0xF7FCFF, Brunei: 0xE6F4FF, Singapore: 0xFFFFFF, 'Timor-Leste': 0xFFFFFF };
    const landCol = c => c.asean ? (TINT[c.name] ?? 0xFFFFFF) : 0xC9DBEE;
    for (const c of D.countries) {
      const shapes = c.polys.map(p => { const s = new T.Shape(p[0].map(([x, y]) => new T.Vector2(x, y))); p.slice(1).forEach(h => s.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(x, y))))); return s; });
      const geo = new T.ExtrudeGeometry(shapes, { depth: SLAB, bevelEnabled: true, bevelThickness: BEV, bevelSize: .022, bevelSegments: 2, curveSegments: 1 });
      const top = new T.MeshToonMaterial({ color: landCol(c), gradientMap: RAMP });
      const side = new T.MeshToonMaterial({ color: c.asean ? 0x8FC3F4 : 0x9DB6D6, gradientMap: RAMP });
      const mesh = new T.Mesh(geo, [top, side]); mesh.castShadow = mesh.receiveShadow = true;
      const grp = new T.Group(); grp.add(mesh);
      const outline = lineMesh(c.polys.flat(), TOP + .003, 0x1B5FB8, 2.6); grp.add(outline);
      scene.add(grp);
      C[c.name] = { grp, top, side, outline, base: new T.Color(landCol(c)), baseSide: new T.Color(c.asean ? 0x8FC3F4 : 0x9DB6D6), data: c };
    }

    // ---------- toy hills (deterministic, sampled inside real land polygons) ----------
    const hillCol = c => c.clone().multiplyScalar(.93);
    const hillGeo = new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    function hills(filter, n, rMin, rMax, hk, minCoast, color) {
      const pts = [];
      for (const c of D.countries) for (const p of c.polys) {
        const bb = bbox(p[0]); if (!filter(c, bb)) continue;
        const area = (bb[2] - bb[0]) * (bb[3] - bb[1]); let k = Math.round(n * area);
        for (let tries = 0; tries < k * 6 && k > 0; tries++) {
          const x = bb[0] + rnd() * (bb[2] - bb[0]), y = bb[1] + rnd() * (bb[3] - bb[1]);
          if (!inPoly(x, y, p)) continue;
          const r = rMin + rnd() * (rMax - rMin);
          if (coastDist(x, y, p) < r * minCoast) continue;
          pts.push([x, y, r, c.name]); k--;
        }
      }
      const mat = new T.MeshToonMaterial({ color: 0xFFFFFF, gradientMap: RAMP });
      const im = new T.InstancedMesh(hillGeo, mat, pts.length); im.castShadow = im.receiveShadow = true;
      const m4 = new T.Matrix4();
      pts.forEach(([x, y, r, nm], i) => { m4.compose(new T.Vector3(x, y, TOP - .01), new T.Quaternion(), new T.Vector3(r, r * .8, r * hk)); im.setMatrixAt(i, m4); im.setColorAt(i, hillCol(C[nm].top.color)); });
      const mat4 = ([x, y, r], lift) => new T.Matrix4().compose(new T.Vector3(x, y, TOP - .01 + lift), new T.Quaternion(), new T.Vector3(r, r * .8, r * hk));
      scene.add(im); return { im, mat, pts, mat4 };
    }
    const inFine = bb => bb[0] > FINE.x0 - 1 && bb[2] < FINE.x1 + 1 && bb[1] > FINE.y0 - 1 && bb[3] < FINE.y1 + 1;
    const H1 = hills((c, bb) => !inFine(bb) && (bb[2] - bb[0]) > 1.2, .5, .32, .62, .45, 1.1, 0xEEF5FD);
    const H2 = hills((c, bb) => inFine(bb) && (bb[2] - bb[0]) > .5, 22, .07, .14, .55, 1.0, 0xF2F8FF);
    const HILLS = [H1, H2];

    // ---------- markers: pink pin (Dili), glow ring ----------
    const pin = new T.Group();
    const pinMat = new T.MeshToonMaterial({ color: 0xFF5FA2, gradientMap: RAMP });
    const head = new T.Mesh(new T.SphereGeometry(1, 28, 18), pinMat); head.position.z = 3.2;
    const cone = new T.Mesh(new T.ConeGeometry(.62, 2.4, 24), pinMat); cone.rotation.x = -Math.PI / 2; cone.position.z = 1.6;
    const dot = new T.Mesh(new T.SphereGeometry(.42, 18, 12), new T.MeshBasicMaterial({ color: 0xFFFFFF })); dot.position.set(0, -.62, 3.45);
    const base = new T.Mesh(new T.CircleGeometry(.9, 32), new T.MeshBasicMaterial({ color: 0xFF5FA2, transparent: true, opacity: .45 })); base.position.z = .02;
    pin.add(head, cone, dot, base); pin.visible = false; scene.add(pin);
    const ringMat = new T.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0, depthWrite: false });
    const ring = new T.Mesh(new T.RingGeometry(.86, 1, 64), ringMat); ring.renderOrder = 4; scene.add(ring);
    const ring2Mat = ringMat.clone(); const ring2 = new T.Mesh(new T.RingGeometry(.9, 1, 64), ring2Mat); ring2.renderOrder = 4; scene.add(ring2);

    const st = { lon: 115, lat: 5, dist: 140, pitch: 30, heading: 0 };
    function setCamera(o) { Object.assign(st, o); }
    function setCountry(name, { color, side, lift = 0, outline, outlineW, mix = 1 } = {}) {
      const c = C[name]; if (!c) return;
      c.top.color.copy(c.base).lerp(new T.Color(color ?? c.base), mix);
      c.side.color.copy(c.baseSide).lerp(new T.Color(side ?? c.baseSide), mix);
      c.grp.position.z = lift;
      for (const H of HILLS) { let ch = false; H.pts.forEach((p, i) => { if (p[3] === name) { H.im.setColorAt(i, hillCol(c.top.color)); H.im.setMatrixAt(i, H.mat4(p, lift)); ch = true; } }); if (ch) { H.im.instanceColor.needsUpdate = true; H.im.instanceMatrix.needsUpdate = true; } }
      c.outline.material.uniforms.color.value.set(outline ?? 0x1B5FB8);
      c.outline.material.uniforms.width.value = outlineW ?? 2.6;
    }
    function setPin({ lon, lat, s = 0, bob = 0 }) { pin.visible = s > .001; pin.position.set(lon, merc(lat), TOP + bob); pin.scale.setScalar(Math.max(s, 1e-4)); }
    function setRing({ lon, lat, r = 1, o = 0, r2 = 1, o2 = 0 }) {
      ring.position.set(lon, merc(lat), .01); ring.scale.setScalar(r); ringMat.opacity = o;
      ring2.position.set(lon, merc(lat), .012); ring2.scale.setScalar(r2); ring2Mat.opacity = o2;
    }
    function camPos() {
      const p = st.pitch * Math.PI / 180, h = st.heading * Math.PI / 180, ty = merc(st.lat);
      return new T.Vector3(st.lon + Math.sin(h) * Math.sin(p) * -st.dist, ty - Math.cos(h) * Math.sin(p) * st.dist, Math.cos(p) * st.dist);
    }
    function update() {
      const tgt = new T.Vector3(st.lon, merc(st.lat), 0);
      cam.position.copy(camPos()); cam.near = st.dist * .05; cam.far = st.dist * 4; cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      scene.fog.near = st.dist * 1.15; scene.fog.far = st.dist * 2.6;
      const span = st.dist * .9;
      sun.position.copy(tgt).addScaledVector(SUN_DIR, st.dist * 1.5); sun.target.position.copy(tgt); sun.target.updateMatrixWorld();
      const sc = sun.shadow.camera; sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.near = .1; sc.far = st.dist * 6; sc.updateProjectionMatrix();
    }
    function render() { update(); renderer.render(scene, cam); }
    function project(lon, lat, z = TOP) {
      update(); const v = new T.Vector3(lon, merc(lat), z).project(cam);
      return { x: (v.x + 1) * 540, y: (1 - v.y) * 960, vis: v.z < 1 };
    }
    return { scene, setCamera, setCountry, setPin, setRing, render, project, canvas: renderer.domElement, st, TOP, merc, hills: [H1, H2] };
  }
  window.MAP3D = { create, merc };
})();
