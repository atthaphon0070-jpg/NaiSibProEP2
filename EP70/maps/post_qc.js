// EP70 post-render QC: countdown gate + safe zones, evaluated on the live page at exact frame times.
// usage: node EP70/maps/post_qc.js   -> qc/countdown_validation.json (page part), qc/safe_zone_report.json
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path'), fs = require('fs');
const EP = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(EP, 'source/index.html'));
  await p.evaluate(() => window.ready);
  const cd = await p.evaluate(() => {
    const TL = window.TL, fps = TL.fps, f0 = Math.round(TL.cd[0] * fps), f1 = Math.round((TL.cd[0] + TL.cd[1]) * fps);
    const optC = document.querySelectorAll('.opt2')[2], ok = optC.querySelector('.ok'), chk = optC.querySelector('.chk');
    const num = document.querySelector('.cd2 .num'), ring = document.querySelector('.cd2');
    const frames = [];
    for (let f = f0 - 3; f <= f1 + 40; f++) {
      renderAt(f / fps);
      frames.push({ f, n: getComputedStyle(ring).visibility !== 'hidden' && +getComputedStyle(ring).opacity > .02 ? num.textContent : '', green: +ok.style.opacity > 0 || +chk.style.opacity > 0 });
    }
    const inCd = frames.filter(x => x.f >= f0 && x.f < f1);
    const counts = {}; inCd.forEach(x => counts[x.n] = (counts[x.n] || 0) + 1);
    const order = []; inCd.forEach(x => { if (order[order.length - 1] !== x.n) order.push(x.n); });
    const firstGreen = frames.find(x => x.green);
    return { fps, startFrame: f0, endFrame: f1, frames: f1 - f0, seconds: (f1 - f0) / fps, perNumeralFrames: counts, order, greenBeforeEnd: frames.some(x => x.green && x.f < f1), firstGreenFrame: firstGreen ? firstGreen.f : null, revealTime: window.MARKS.reveal, answerAudioStart: TL.ans[0] };
  });
  // safe zones: bounding boxes of visible text elements at many times
  const sz = await p.evaluate(() => {
    const out = []; const sel = '.chip,.glass,.opt2,.cfc,.fc,.mtag,.qcard2,.cd2,.crow,.mag,.credit,.cta';
    for (let t = 0; t < window.TL.end; t += .5) {
      renderAt(t);
      document.querySelectorAll(sel).forEach(el => {
        let e = el, vis = true; while (e && e !== document.body) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < .5) { vis = false; break; } e = e.parentElement; }
        if (!vis) return; const r = el.getBoundingClientRect(); if (r.width < 2) return;
        out.push({ t, cls: el.className.baseVal ?? el.className, txt: (el.innerText || '').replace(/\s+/g, ' ').slice(0, 40), x0: Math.round(r.left), y0: Math.round(r.top), x1: Math.round(r.right), y1: Math.round(r.bottom) });
      });
    }
    return out;
  });
  await b.close();
  const uniq = {}; sz.forEach(r => { const k = r.cls + '|' + r.txt; const u = uniq[k] || (uniq[k] = { cls: r.cls, txt: r.txt, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, from: r.t, to: r.t }); u.x0 = Math.min(u.x0, r.x0); u.y0 = Math.min(u.y0, r.y0); u.x1 = Math.max(u.x1, r.x1); u.y1 = Math.max(u.y1, r.y1); u.to = r.t; });
  const items = Object.values(uniq).filter(u => !/mtag/.test(u.cls));   // map tags follow geography by design
  const core = { x0: 220, x1: 860, y0: 350, y1: 1430 }, wide = { x0: 60, x1: 1020, y0: 260, y1: 1500 };
  const rep = items.map(u => ({ ...u, inCore: u.x0 >= core.x0 && u.x1 <= core.x1 && u.y0 >= core.y0 && u.y1 <= core.y1, inWide: u.x0 >= wide.x0 && u.x1 <= wide.x1 && u.y0 >= wide.y0 && u.y1 <= wide.y1 }));
  const outside = rep.filter(r => !r.inWide);
  const safe = {
    canvas: [1080, 1920], conservativeCore: core, testedWideRegion: wide,
    note: 'Cards span up to x 60-1020 (quiz exception and country cards); everything stays within y 260-1500. Brand header (x 56-330, y 132-240) is the approved series placement.',
    elements: rep.length, outsideWide: outside,
    phoneScale: [[375, 812], [390, 844], [430, 932]].map(([w, h]) => ({ device: `${w}x${h}`, scale: +(w / 1080).toFixed(3), quizOptionText_px: +(42 * w / 1080).toFixed(1), questionText_px: +(44 * w / 1080).toFixed(1), countryCard_px: +(62 * w / 1080).toFixed(1), smallestTag_px: +(28 * w / 1080).toFixed(1) })),
    list: rep,
  };
  fs.writeFileSync(path.join(EP, 'qc/safe_zone_report.json'), JSON.stringify(safe, null, 1));
  fs.writeFileSync(path.join(EP, 'qc/countdown_page.json'), JSON.stringify(cd, null, 1));
  console.log(JSON.stringify(cd)); console.log('safe-zone elements', rep.length, 'outside wide region:', outside.length); outside.forEach(o => console.log(' ', JSON.stringify(o)));
})();
