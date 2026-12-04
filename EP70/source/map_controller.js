// EP70 GeographicCinematicCamera + map renderer.
// Orthographic globe projection (a real sphere, so world -> Asia -> Southeast Asia -> country is
// one continuous camera move), with heading and a gentle perspective pitch (2.5D).
// Geometry: Natural Earth (public domain) via geo.js. Shapes are drawn as given; nothing is redrawn.
(function () {
  const D = Math.PI / 180;
  const W = 1080, H = 1920;
  const { clamp, lerp, E } = NSP;

  // ---------------- camera states (lon, lat = view centre; R = globe radius in px) ----------------
  const CAM = {
    WORLD_VIEW:          { lon: 92,    lat: 12,   R: 440,   hd: 0,  pt: 0, oy: 250 },
    ASIA_VIEW:           { lon: 106,   lat: 12,   R: 760,   hd: 0,  pt: 0, oy: 120 },
    SOUTHEAST_ASIA_VIEW: { lon: 114,   lat: 1,    R: 1180,  hd: 0,  pt: 6 },
    SEA_PUSH:            { lon: 112,   lat: 3,    R: 1450,  hd: -2, pt: 9 },
    BANGKOK_FOCUS:       { lon: 100.6, lat: 12.6, R: 9000,  hd: -4, pt: 12 },
    THAILAND_FOCUS:      { lon: 101.2, lat: 11.4, R: 4300,  hd: -3, pt: 10 },
    MALAY_PENINSULA:     { lon: 102.3, lat: 3.0,  R: 5200,  hd: -2, pt: 10 },
    MALAYSIA_FOCUS:      { lon: 109.4, lat: 2.6,  R: 3000,  hd: 0,  pt: 8 },
    SINGAPORE_FOCUS:     { lon: 103.85,lat: 0.9,  R: 12000, hd: 0,  pt: 10 },
    INDONESIA_FOCUS:     { lon: 118,   lat: -5.5, R: 1120,  hd: 0,  pt: 6 },
    PHILIPPINES_FOCUS:   { lon: 122.2, lat: 10.2, R: 3500,  hd: 2,  pt: 9 },
    FIVE_FOUNDERS_VIEW:  { lon: 115,   lat: -3,   R: 1060,  hd: 0,  pt: 5 },
    BRUNEI_FOCUS:        { lon: 114.8, lat: 3.4,  R: 8000,  hd: 0,  pt: 10 },
    VIETNAM_FOCUS:       { lon: 106.2, lat: 13.2, R: 3300,  hd: 2,  pt: 9 },
    MYANMAR_FOCUS:       { lon: 97.0,  lat: 16.8, R: 3100,  hd: -2, pt: 9 },
    QUIZ_VIEW:           { lon: 113,   lat: 2,    R: 1250,  hd: 0,  pt: 6 },
    OUTRO_VIEW:          { lon: 113,   lat: 0,    R: 900,   hd: 0,  pt: 3 },
  };

  // camera track: [time, state]; consecutive identical states = hold. Ease-in-out between.
  let TRACK = [];
  function setTrack(list) { TRACK = list.slice().sort((a, b) => a[0] - b[0]); }
  function camAt(t) {
    if (!TRACK.length) return CAM.WORLD_VIEW;
    if (t <= TRACK[0][0]) return { ...CAM[TRACK[0][1]] };
    for (let i = 0; i < TRACK.length - 1; i++) {
      const [ta, a] = TRACK[i], [tb, b] = TRACK[i + 1];
      if (t < tb) {
        const A = CAM[a], B = CAM[b], p = E.inOut(clamp((t - ta) / (tb - ta)));
        // zoom interpolated in log space; pan follows the zoom so the target stays oriented
        return {
          lon: lerp(A.lon, B.lon, p), lat: lerp(A.lat, B.lat, p),
          R: Math.exp(lerp(Math.log(A.R), Math.log(B.R), p)),
          hd: lerp(A.hd, B.hd, p), pt: lerp(A.pt, B.pt, p), oy: lerp(A.oy || 0, B.oy || 0, p),
        };
      }
    }
    return { ...CAM[TRACK[TRACK.length - 1][1]] };
  }

  // ---------------- projection ----------------
  function makeProj(cam, w = W, h = H, ox = 0, oy = cam.oy || 0) {
    const l0 = cam.lon * D, p0 = cam.lat * D, sp0 = Math.sin(p0), cp0 = Math.cos(p0);
    const ch = Math.cos(cam.hd * D), sh = Math.sin(cam.hd * D);
    const sPit = Math.sin((cam.pt || 0) * D) / (h * .9), cPit = Math.cos((cam.pt || 0) * D);
    const R = cam.R, cx = w / 2 + ox, cy = h / 2 + oy;
    const f = (lon, lat) => {
      const l = lon * D - l0, p = lat * D, cp = Math.cos(p), sp = Math.sin(p), cl = Math.cos(l);
      let x = cp * Math.sin(l), y = cp0 * sp - sp0 * cp * cl;
      const cosc = sp0 * sp + cp0 * cp * cl;
      if (cosc < 0) { const n = Math.hypot(x, y) || 1; x /= n; y /= n; }
      let X = x * R, Y = -y * R;
      const Xr = X * ch - Y * sh, Yr = X * sh + Y * ch;
      const k = 1 / (1 - Yr * sPit);           // top of frame recedes slightly (pitch)
      return [cx + Xr * k, cy + Yr * k * cPit, cosc];
    };
    f.cam = cam; f.cx = cx; f.cy = cy; f.R = R; f.w = w; f.h = h;
    f.viewRad = Math.min(Math.PI / 2 + .05, Math.hypot(w, h) / 2 / R * 1.25 + .02);
    return f;
  }

  // ---------------- geometry prep (decode, per-ring bounding caps for culling) ----------------
  function prepLayer(feats) {
    return feats.map(f => ({
      id: f.id, name: f.name,
      rings: f.rings.map(r => {
        let sx = 0, sy = 0, sz = 0; const n = r.length / 2;
        for (let i = 0; i < r.length; i += 2) { const l = r[i] * D, p = r[i + 1] * D; sx += Math.cos(p) * Math.cos(l); sy += Math.cos(p) * Math.sin(l); sz += Math.sin(p); }
        const lon = Math.atan2(sy, sx), lat = Math.atan2(sz, Math.hypot(sx, sy));
        let rad = 0;
        for (let i = 0; i < r.length; i += 2) rad = Math.max(rad, angDist(lon, lat, r[i] * D, r[i + 1] * D));
        return { pts: r, lon, lat, rad, n };
      }),
    }));
  }
  function angDist(l1, p1, l2, p2) {
    return Math.acos(clamp(Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(l1 - l2), -1, 1));
  }
  const WORLD = prepLayer(GEO.world), DETAIL = prepLayer(GEO.detail);
  const BY_ID = {}; DETAIL.forEach(f => { BY_ID[f.id] = f; });

  function ringVisible(proj, r) {
    return angDist(proj.cam.lon * D, proj.cam.lat * D, r.lon, r.lat) < proj.viewRad + r.rad;
  }
  function addRing(path, proj, r) {
    const p = r.pts; let a = proj(p[0], p[1]); path.moveTo(a[0], a[1]);
    for (let i = 2; i < p.length; i += 2) { a = proj(p[i], p[i + 1]); path.lineTo(a[0], a[1]); }
    path.closePath();
  }
  function featurePath(proj, f) {
    const path = new Path2D(); let any = false;
    for (const r of f.rings) if (ringVisible(proj, r)) { addRing(path, proj, r); any = true; }
    return any ? path : null;
  }

  // ---------------- palette (natural, softly tinted to the brand) ----------------
  const COL = {
    ocean0: '#CFE6FA', ocean1: '#9FC9EE', water: 'rgba(255,255,255,', land: '#EEE6D0', landSEA: '#F6EEDA',
    border: 'rgba(91,102,128,.45)', coast: 'rgba(110,120,150,.55)', grat: 'rgba(255,255,255,.45)',
    orchid: '#A85FBA', orchidD: '#86449E', slate: '#5B6680',
  };
  const SEA_IDS = new Set(['THA', 'MYS', 'SGP', 'IDN', 'PHL', 'BRN', 'VNM', 'MMR', 'LAO', 'KHM', 'TLS']);

  // ---------------- base overlay (terrain itself is drawn by terrain_gl.js underneath) ----------------
  function drawBase(ctx, proj, opts = {}) {
    const { w, h, R } = proj;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (R < 1000) {       // faint graticule on the globe
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1;
      const vr = Math.min(proj.viewRad, Math.PI / 2);
      const line = pts => { ctx.beginPath(); let first = true; for (const [lo, la] of pts) { if (angDist(proj.cam.lon * D, proj.cam.lat * D, lo * D, la * D) > vr) { first = true; continue; } const a = proj(lo, la); if (first) { ctx.moveTo(a[0], a[1]); first = false; } else ctx.lineTo(a[0], a[1]); } ctx.stroke(); };
      for (let lon = -180; lon < 180; lon += 15) line(Array.from({ length: 81 }, (_, i) => [lon, -80 + i * 2]));
      for (let lat = -75; lat <= 75; lat += 15) line(Array.from({ length: 181 }, (_, i) => [-180 + i * 2, lat]));
    }
    const layer = R < 1700 ? WORLD : DETAIL;
    const zl = clamp((Math.log(R) - Math.log(600)) / (Math.log(9000) - Math.log(600)));
    const all = new Path2D();
    for (const f of layer) { const p = featurePath(proj, f); if (p) all.addPath(p); }
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(20,40,30,.28)'; ctx.lineWidth = 2.4 + 2 * zl; ctx.stroke(all);
    ctx.strokeStyle = 'rgba(255,255,255,.78)'; ctx.lineWidth = .9 + 1.1 * zl; ctx.stroke(all);
    ctx.restore();
  }

  // ---------------- ASEANCountryHighlighter ----------------
  // tracks: { id, a, b, kind: 'founder'|'later'|'neutral', sweep: bool, pulses: [t...] }
  let HL = [];
  function setHighlights(list) { HL = list; }
  const STYLE = {
    founder: { fill: [196, 104, 222], line: '#A85FBA', glow: 'rgba(196,104,222,1)', fa: .30 },
    later:   { fill: [91, 102, 128], line: '#46506A', glow: 'rgba(60,70,95,.7)', fa: .40 },
    neutral: { fill: [168, 95, 186], line: '#C49AD0', glow: 'rgba(168,95,186,.4)', fa: .16 },
  };
  function hlAlpha(h, t) {
    const fi = h.fin ?? .55, fo = h.fout ?? .5;
    return clamp((t - h.a) / fi) * (1 - clamp((t - h.b) / fo));
  }
  function perimeter(proj, f) {
    let L = 0;
    for (const r of f.rings) { if (!ringVisible(proj, r)) continue; const p = r.pts; let a = proj(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) { const b = proj(p[i], p[i + 1]); L += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } }
    return L || 1;
  }
  function drawHighlights(ctx, proj, t, list = HL) {
    // spotlight: dim everything outside the countries being taught right now
    let spot = 0; const holes = new Path2D(); holes.rect(-20, -20, proj.w + 40, proj.h + 40);
    for (const h of list) {
      if ((h.kind || 'founder') === 'neutral' || h.nospot) continue;
      const a = hlAlpha(h, t) * (h.max ?? 1); if (a <= .001) continue;
      const p = featurePath(proj, BY_ID[h.id]); if (!p) continue;
      holes.addPath(p); spot = Math.max(spot, a);
    }
    if (spot > .001) { ctx.save(); ctx.fillStyle = `rgba(16,24,52,${.40 * spot})`; ctx.fill(holes, 'evenodd'); ctx.restore(); }
    for (const h of list) {
      const a = hlAlpha(h, t) * (h.max ?? 1); if (a <= .001) continue;
      const f = BY_ID[h.id]; const p = featurePath(proj, f); if (!p) continue;
      const s = STYLE[h.kind || 'founder'];
      let pulse = 0; (h.pulses || []).forEach(pt => { const u = t - pt; if (u >= 0 && u < .9) pulse = Math.max(pulse, Math.sin(u / .9 * Math.PI)); });
      ctx.save();
      if (h.sweep) {   // reveal west -> east across an archipelago
        const pr = E.inOut(clamp((t - h.a) / h.sweep));
        const b = f.rings.reduce((m, r) => { for (let i = 0; i < r.pts.length; i += 2) { const q = proj(r.pts[i], r.pts[i + 1]); m[0] = Math.min(m[0], q[0]); m[1] = Math.max(m[1], q[0]); } return m; }, [1e9, -1e9]);
        const x = lerp(b[0] - 40, b[1] + 40, pr);
        ctx.beginPath(); ctx.rect(-10, -10, x + 10, proj.h + 20); ctx.clip();
      }
      const fa = s.fa * a * (1 + .5 * pulse);
      ctx.fillStyle = `rgba(${s.fill.join(',')},${fa})`; ctx.fill(p);
      // outline draws itself on over the first 1.1 s
      const draw = E.inOut(clamp((t - h.a) / 1.1));
      const per = perimeter(proj, f);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.setLineDash(draw < 1 ? [per * draw, per] : []);
      ctx.shadowColor = s.glow; ctx.shadowBlur = 18 + 18 * pulse;
      ctx.strokeStyle = '#fff'; ctx.globalAlpha = a; ctx.lineWidth = (h.lw || 4) + 5 + 3 * pulse; ctx.stroke(p);
      ctx.shadowBlur = 0; ctx.strokeStyle = s.line; ctx.lineWidth = (h.lw || 4) + 2 * pulse; ctx.stroke(p);
      // marching light dashes once drawn
      if (draw >= 1) { ctx.setLineDash([14, 22]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.6; ctx.stroke(p); }
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // ---------------- MapMagnifier (inset at a higher zoom; the real map is not enlarged) ----------------
  function drawMagnifier(ctx, size, cam, t, list, topts = {}) {
    const proj = makeProj(cam, size, size);
    TERRAIN.render(cam, t, { x: 0, y: 0, w: size, h: size, ...topts });
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(TERRAIN.canvas, 0, 0, size, size, 0, 0, size, size);
    const tmp = drawMagnifier.tmp || (drawMagnifier.tmp = document.createElement('canvas'));
    if (tmp.width !== size) { tmp.width = tmp.height = size; }
    const tc = tmp.getContext('2d');
    drawBase(tc, proj); drawHighlights(tc, proj, t, list);
    ctx.drawImage(tmp, 0, 0);
    return proj;
  }

  window.MAP = { angDist, CAM, setTrack, camAt, makeProj, drawBase, drawHighlights, setHighlights, drawMagnifier, BY_ID, W, H, D };
})();
