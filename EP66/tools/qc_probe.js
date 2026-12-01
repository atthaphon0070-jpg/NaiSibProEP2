// EP66 QC probe: safe-zone + overflow + early-reveal checks on the live page (deterministic renderAt).
// usage: node EP66/tools/qc_probe.js EP66 > EP66/qc/safe_zone_report.json
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
const ep = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(ep, 'source/index.html')); await p.evaluate(() => window.ready);
  const res = await p.evaluate(() => {
    const SZ = { x0: 220, x1: 860, y0: 350, y1: 1430 }, TOL = 6;
    const eff = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return 0; o *= +c.opacity; } return o; };
    const name = e => (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const REVEAL = window.MARKS.reveal, T = window.TL.end;
    const viol = {}, over = {}, early = []; let samples = 0, checked = 0;
    for (let t = 0; t < T; t += .25) {
      renderAt(t + .2); const later = new Map();
      document.querySelectorAll('.ess').forEach(e => { const r = e.getBoundingClientRect(); later.set(e, [r.left, r.top, r.right, r.bottom]); });
      renderAt(t); samples++;
      document.querySelectorAll('.ess').forEach(e => {
        if (eff(e) < .95) return;                     // only settled, fully visible content
        const r = e.getBoundingClientRect(); if (r.width < 2) return;
        const L = later.get(e); if (!L || Math.abs(L[0] - r.left) > 4 || Math.abs(L[1] - r.top) > 12 || Math.abs(L[2] - r.right) > 4) return;   // still entering/leaving
        // measure the inked content: union of child text/element boxes (block width may be the column itself)
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) { if (!n.nodeValue.trim() || eff(n.parentElement) < .95) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) { x0 = Math.min(x0, q.left); x1 = Math.max(x1, q.right); y0 = Math.min(y0, q.top); y1 = Math.max(y1, q.bottom); } }
        if (x0 > 1e8) return; checked++;
        const bad = x0 < SZ.x0 - TOL || x1 > SZ.x1 + TOL || y0 < SZ.y0 - TOL || y1 > SZ.y1 + TOL;
        if (bad) { const k = name(e); (viol[k] ||= { text: k, first: +t.toFixed(2), last: 0, box: [] }).last = +t.toFixed(2); viol[k].box = [x0, y0, x1, y1].map(Math.round); }
        if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') { const k = name(e); over[k] = +t.toFixed(2); }
      });
      if (t < REVEAL) {
        const qo = [...document.querySelectorAll('.qo')];
        qo.forEach((o, i) => { const f = o.querySelector('.fill'), ck = o.querySelector('.ck'); if (eff(o) > 0 && (+getComputedStyle(f).opacity > 0 || +getComputedStyle(ck).opacity > 0)) early.push({ t, i }); });
      }
    }
    return { safe_zone: SZ, tolerance_px: TOL, samples, step_s: .25, essential_checks: checked, violations: Object.values(viol), overflow: over, early_reveal_events: early, reveal_time: REVEAL };
  });
  res.page_errors = errs;
  // first-frame text
  res.first_frame_text = await p.evaluate(() => { renderAt(0); return [...document.querySelectorAll('.scene')].filter(s => getComputedStyle(s).display !== 'none').map(s => s.innerText.split('\n').slice(0, 4).join(' | ')).join(' / '); });
  console.log(JSON.stringify(res, null, 1));
  await b.close();
})();
