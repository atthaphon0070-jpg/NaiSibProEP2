// Renders the SeamlessPastelBackground alone (scenes, brand and transition hidden) for the gradient review.
// usage: node EP66/tools/gradient_probe.js EP66 <outDir> t1,t2,...
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs');
const [, , ep, out, ts] = process.argv;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve(ep, 'source/index.html')); await p.evaluate(() => window.ready);
  await p.addStyleTag({ content: '.scene,#brand,#softx{display:none!important}' });
  fs.mkdirSync(out, { recursive: true });
  for (const t of ts.split(',').map(Number)) { await p.evaluate(t => renderAt(t), t); await p.screenshot({ path: `${out}/bg_${t}.png` }); }
  await b.close();
})();
