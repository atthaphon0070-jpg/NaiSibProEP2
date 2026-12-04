// Blue Pop Cartoon Atlas decorative system: stars, circles, rings, hexagons, arrows, particles.
// Blue/white/cyan shapes with a few pink accents; kept mostly toward the frame edges and behind cards.
(function () {
  const { tf, clamp, rnd, E, P, lerp } = NSP;
  const SH = {
    star: c => `<svg width="44" height="44" viewBox="0 0 40 40"><path d="M20 0C21 13 27 19 40 20C27 21 21 27 20 40C19 27 13 21 0 20C13 19 19 13 20 0Z" fill="${c}"/></svg>`,
    hex: c => `<svg width="56" height="56" viewBox="0 0 24 24"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
    hexf: c => `<svg width="40" height="40" viewBox="0 0 24 24"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" fill="${c}"/></svg>`,
    ring: c => `<div style="width:42px;height:42px;border-radius:50%;border:6px solid ${c}"></div>`,
    dot: c => `<div style="width:20px;height:20px;border-radius:50%;background:${c};box-shadow:0 0 14px ${c}"></div>`,
    arrow: c => `<svg width="54" height="54" viewBox="0 0 24 24"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };
  // ambient field (edge-weighted)
  const field = [];
  function buildField(box, n = 30) {
    const kinds = ['star', 'hex', 'ring', 'dot', 'hexf', 'star', 'dot', 'arrow'];
    for (let i = 0; i < n; i++) {
      const k = kinds[i % kinds.length];
      const c = i % 7 === 3 ? '#FF8FC0' : ['#FFFFFF', '#BFE6FF', '#7FDBFF', '#FFFFFF'][i % 4];
      const el = document.createElement('div'); el.className = 'dc'; el.innerHTML = SH[k](c); box.appendChild(el);
      let x = rnd() * 1080; const side = rnd() < .5;
      if (x > 220 && x < 860) x = side ? rnd() * 200 : 880 + rnd() * 200;
      field.push({ el, x, y: rnd() * 1920, sp: 14 + rnd() * 30, ph: rnd() * 6.28, sc: .55 + rnd() * .6, rot: (rnd() - .5) * 90, spin: k === 'arrow' ? 0 : (rnd() - .5) * 40, k });
    }
  }
  function drawField(t, amt = 1) {
    field.forEach(p => {
      let y = (p.y - t * p.sp) % 2000; if (y < -80) y += 2000;
      tf(p.el, { x: p.x + Math.sin(t * .7 + p.ph) * 22, y, r: p.rot + t * p.spin, s: p.sc * (.85 + .15 * Math.sin(t * 2 + p.ph)), o: amt * (.45 + .3 * Math.sin(t * 1.2 + p.ph)) });
    });
  }
  // burst ornament placed around a card: rings + stars popping out at `at`
  function burst(box, cx, cy, { n = 8, r = 170, pink = true } = {}) {
    const parts = [];
    for (let i = 0; i < n; i++) {
      const k = ['star', 'dot', 'hexf', 'ring'][i % 4], c = pink && i % 3 === 0 ? '#FF8FC0' : i % 2 ? '#3CC8FF' : '#FFFFFF';
      const el = document.createElement('div'); el.className = 'dc'; el.innerHTML = SH[k](c); box.appendChild(el);
      const a = i / n * Math.PI * 2 + rnd() * .5;
      parts.push({ el, a, rr: r * (.8 + rnd() * .5), sc: .6 + rnd() * .5 });
    }
    const ring = document.createElement('div'); ring.className = 'dc';
    ring.innerHTML = `<div style="width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;border:8px solid #fff;box-shadow:0 0 24px rgba(60,200,255,.8)"></div>`; box.appendChild(ring);
    return function draw(t, at, out = 1e9) {
      const u = t - at, gone = clamp((t - out) / .3);
      parts.forEach(p => {
        const k = E.out(clamp(u / .7));
        tf(p.el, { x: cx + Math.cos(p.a) * p.rr * k - 22, y: cy + Math.sin(p.a) * p.rr * k - 22 + Math.sin(t * 2 + p.a) * 6, s: p.sc * (u < 0 ? 0 : 1) * (1 - .3 * clamp((u - 1.5) / 1)), r: u * 60, o: u < 0 ? 0 : clamp(u * 4) * (1 - gone) * (.6 + .4 * Math.sin(t * 3 + p.a)) });
      });
      tf(ring, { x: cx, y: cy, s: .3 + 2.6 * E.out(clamp(u / .8)), o: u < 0 ? 0 : (1 - clamp(u / .8)) * .9 });
    };
  }
  window.ATLAS = { SH, buildField, drawField, burst };
})();
