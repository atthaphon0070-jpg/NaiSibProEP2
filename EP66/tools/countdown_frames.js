// Reads the countdown numeral the page renders on every frame of the countdown (same renderAt(f/30) the renderer uses).
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve(process.argv[2] || '.', 'source/index.html')); await p.evaluate(() => window.ready);
  const r = await p.evaluate(() => { const out = {}; const a = Math.round(window.TL.cd[0] * 30);
    for (let f = a - 2; f < a + 152; f++) { renderAt(f / 30); const n = document.querySelector('.cdn'); const w = document.querySelector('.cdw'); const vis = getComputedStyle(w).visibility !== 'hidden' && +getComputedStyle(w).opacity > .5; const k = vis ? n.textContent : '-'; (out[k] ||= []).push(f); }
    return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { count: v.length, first: v[0], last: v[v.length - 1] }])); });
  console.log(JSON.stringify(r)); await b.close();
})();
