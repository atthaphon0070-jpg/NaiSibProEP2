// NaiSibPro EP.66 — SeamlessPastelBackground + the EP.66 design tokens.
// One harmonious colour environment: sky blue, pastel pink and lavender clouds that overlap and
// blend through each other (no split screen, no dividing line). Orchid purple is the single accent.
(function () {
  const { clamp, lerp, E, P, tf, h } = window.NSP;
  const C = {
    sky: '#B8DEFC', ice: '#E6F4FF', pink: '#F7C6DC', blush: '#FFE1EC', lav: '#D9CDF5', lilac: '#E9D4F2',
    orchid: '#A85FBA', orchidD: '#86449E', text: '#26364F', text2: '#5B6680', card: '#FFFFFF', ok: '#22C55E',
  };
  document.head.insertAdjacentHTML('beforeend', `<style>
  :root{--sky:${C.sky};--ice:${C.ice};--pinkp:${C.pink};--blush:${C.blush};--lavp:${C.lav};--lilac:${C.lilac};
    --orchid:${C.orchid};--orchidD:${C.orchidD};--ink:${C.text};--ink2:${C.text2};--okg:${C.ok}}
  body{color:var(--ink)}
  #bg{display:none}                                   /* the older blob background is replaced in EP.66 */
  #spbg{position:absolute;inset:0;overflow:hidden;background:linear-gradient(168deg,#EAF3FF 0%,#EEE6FA 46%,#FCEAF3 100%)}
  #spbg .cl{position:absolute;border-radius:50%;will-change:transform}
  #spbg .grain{position:absolute;inset:0;opacity:.07;mix-blend-mode:multiply;background-size:240px 240px}
  #spbg .mote{position:absolute;width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 0 14px 4px rgba(255,255,255,.8)}
  #brand .ep{background:linear-gradient(90deg,var(--orchid),#C58AD3)!important;box-shadow:0 4px 12px rgba(168,95,186,.35)!important}
  #brand .bn{color:var(--orchidD)!important}
  /* glass card */
  .gl{position:absolute;background:linear-gradient(180deg,rgba(255,255,255,.86),rgba(255,255,255,.70));border-radius:40px;
      box-shadow:0 24px 60px rgba(120,96,170,.16),0 2px 0 rgba(255,255,255,.9) inset,0 0 0 2px rgba(255,255,255,.75)}
  .gl.acc{box-shadow:0 24px 60px rgba(120,96,170,.18),0 0 0 2px rgba(255,255,255,.8),0 0 0 6px rgba(168,95,186,.55)}
  .ttl{font-weight:800;color:var(--ink);line-height:1.25}
  .ttl .k{color:var(--orchid)}
  .sub{font-weight:600;color:var(--ink2)}
  .chip{display:inline-flex;align-items:center;gap:12px;padding:10px 26px;border-radius:999px;font-weight:700;white-space:nowrap;
        background:rgba(255,255,255,.9);color:var(--orchidD);box-shadow:0 8px 20px rgba(120,96,170,.15),0 0 0 3px rgba(168,95,186,.35)}
  .chip.solid{background:linear-gradient(90deg,var(--orchid),#BE7ACC);color:#fff;box-shadow:0 10px 24px rgba(168,95,186,.35)}
  .bar-acc{height:10px;border-radius:5px;background:linear-gradient(90deg,var(--orchid),#C792D3)}
  .ul{background-image:linear-gradient(transparent 62%,rgba(168,95,186,.28) 62%);background-repeat:no-repeat}
  .abbr{font-weight:800;letter-spacing:2px;color:var(--ink)}
  .ess{}  /* marks essential content (checked by the safe-zone QC) */
  #softx{position:absolute;inset:0;pointer-events:none;visibility:hidden;
     background:radial-gradient(circle at 50% 46%,rgba(255,255,255,.98) 0%,rgba(244,236,252,.95) 40%,rgba(233,212,242,.0) 75%)}
  </style>`);

  // grain texture (deterministic, generated once on a canvas)
  function grainURL() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 240;
    const x = cv.getContext('2d'), d = x.createImageData(240, 240);
    let s = 99;
    for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = 150 + (s % 105); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); return cv.toDataURL();
  }

  // SeamlessPastelBackground: layers A (base) → B pink cloud → C lavender bridge → D blue cloud → E texture
  function SeamlessPastelBackground(stage) {
    const root = h(`<div id="spbg"></div>`);
    stage.insertBefore(root, stage.firstChild);
    const cloud = (col, r, x, y, a = .9) => {
      const el = h(`<div class="cl"></div>`);
      el.style.width = el.style.height = r * 2 + 'px';
      el.style.background = `radial-gradient(circle at 50% 50%, ${col} 0%, ${col.replace(/[\d.]+\)$/, (a * .55) + ')')} 34%, rgba(255,255,255,0) 70%)`;
      root.appendChild(el); return { el, r, x, y };
    };
    const clouds = [
      cloud('rgba(184,222,252,.95)', 900, 120, 260),    // D cool blue (upper left)
      cloud('rgba(247,198,220,.95)', 880, 980, 640),    // B pink (right)
      cloud('rgba(217,205,245,.95)', 820, 520, 1050),   // C lavender bridge (centre)
      cloud('rgba(255,225,236,.95)', 760, 160, 1640),   // B' blush (lower left)
      cloud('rgba(184,222,252,.85)', 760, 980, 1820),   // D' blue (lower right)
      cloud('rgba(233,212,242,.9)', 600, 560, 120),     // C' lilac (top)
    ];
    const grain = h(`<div class="grain"></div>`); grain.style.backgroundImage = `url(${grainURL()})`; root.appendChild(grain);
    const motes = [...Array(16)].map((_, i) => { const el = h(`<div class="mote"></div>`); root.appendChild(el); return { el, x: (i * 263) % 1080, y: (i * 577) % 1920, sp: 10 + (i * 7) % 16, ph: i * 1.3, s: .4 + (i % 5) * .15 }; });
    function draw(t, mood = 0) {
      // extremely slow drift; mood (0..1) nudges the pink/blue balance per scene without any hard edge
      clouds.forEach((c, i) => {
        const dx = Math.sin(t * .045 + i * 1.9) * 120 + (i === 1 ? -mood * 140 : i === 0 ? mood * 90 : 0);
        const dy = Math.cos(t * .038 + i * 1.3) * 100;
        tf(c.el, { x: c.x - c.r + dx, y: c.y - c.r + dy, s: 1 + .07 * Math.sin(t * .06 + i) });
      });
      motes.forEach(m => {
        let y = (m.y - t * m.sp) % 1960; if (y < -40) y += 1960;
        tf(m.el, { x: m.x + Math.sin(t * .4 + m.ph) * 30, y, s: m.s, o: .25 + .25 * Math.sin(t * .9 + m.ph) });
      });
    }
    return { draw };
  }

  // Soft bloom transition (replaces the older hard-band wipe): a white-lilac glow peaks at the cut.
  function SoftTransition(stage, cuts, d = .8) {
    const el = h(`<div id="softx"></div>`); stage.appendChild(el);
    cuts.forEach(c => NSP.sfx('whoosh', c - .3, .45));
    return {
      draw(t) {
        let o = 0;
        cuts.forEach(c => { const u = (t - (c - d / 2)) / d; if (u > 0 && u < 1) o = Math.max(o, Math.sin(u * Math.PI)); });
        el.style.visibility = o > .001 ? 'visible' : 'hidden'; el.style.opacity = E.inOut(o);
        el.style.transform = `scale(${1 + .25 * o})`;
      },
    };
  }

  // show/hide that restores an element's own inline display (flex etc.)
  window.SHOW = (el, on) => { if (el.__d === undefined) el.__d = el.style.display === 'none' ? '' : el.style.display; el.style.display = on ? el.__d : 'none'; };
  window.GRAD = { C, SeamlessPastelBackground, SoftTransition };
})();
