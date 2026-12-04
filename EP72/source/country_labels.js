// Map labels anchored to real coordinates: each frame they are projected through the 3D camera,
// so a label always sits on its place (Dili on the north coast, Oecusse on the west of the island, ...).
(function () {
  const { tf, clamp, E, P, lerp, life } = NSP;
  const box = document.getElementById('labels');
  const all = [];
  // html: label text; cls: '', 'pink', 'cyan', 'small'; stem: draw a pointer stem; dy: lift above the point (px)
  function label(html, { cls = '', stem = true, dy = 34 } = {}) {
    const el = document.createElement('div'); el.className = 'ml ' + cls;
    el.innerHTML = `<div class="p">${html}</div>${stem ? '<div class="stem"></div>' : ''}`;
    box.appendChild(el);
    const L = { el, w: 0, h: 0, dy, stem };
    all.push(L); return L;
  }
  function measure() { all.forEach(L => { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; }); }
  // place at lon/lat with an entrance at `a` and exit at `b` (absolute times)
  function place(L, map, lon, lat, t, a, b = 1e9, { s = 1, z, dx = 0 } = {}) {
    if (!L.w) measure();
    const l = life(t, a, b, { from: .3, dy: 30, d: .5, out: .3 });
    if (l.o <= .001) { L.el.style.visibility = 'hidden'; return; }
    const p = map.project(lon, lat, z);
    const stemH = L.stem ? 26 : 0;
    tf(L.el, { x: p.x - L.w / 2 + dx, y: p.y - L.h - stemH - L.dy + l.y + Math.sin(t * 2.2 + lon) * 4, s: l.s * s, o: l.o });
  }
  window.LABELS = { label, place, measure };
})();
