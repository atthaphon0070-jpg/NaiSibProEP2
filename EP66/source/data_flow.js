// NaiSibPro EP.66 — data-to-report animations (fictional data, educational illustration only).
//  FourStepFlow : DAILY RECORDS ↓ OPERATIONAL DATA ↓ MONTHLY SUMMARY REPORT ↓ MANAGEMENT MONITORING
//  DataFlow3    : horizontal ข้อมูลเดิม → รายงานสรุป → การบริหารงาน with travelling data particles
(function () {
  const { clamp, lerp, E, P, tf, life, h } = window.NSP;
  const { ICONS } = window.ISYS;
  const O = '#A85FBA', OD = '#86449E', INK = '#26364F';
  const ic = {
    rec: (s, c = O) => ICONS.TPS(s, c),
    db: (s, c = O) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="8" ry="3" fill="none" stroke="${c}" stroke-width="2"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" fill="none" stroke="${c}" stroke-width="2"/></svg>`,
    rep: (s, c = O) => ICONS.MIS(s, c),
    mgmt: (s, c = O) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" fill="none" stroke="${c}" stroke-width="2"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/><path d="M16.5 16.5l1.6 1.6 3.2-3.4" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };
  const tile = (html, s) => `<div style="width:${s}px;height:${s}px;border-radius:${s * .28}px;background:linear-gradient(160deg,#fff,#F1E6F7);box-shadow:0 8px 18px rgba(120,96,170,.18),0 0 0 3px rgba(168,95,186,.3);display:grid;place-items:center">${html}</div>`;

  function FourStepFlow(parent, { top = 380, left = 190, w = 700 } = {}) {
    const steps = [['rec', 'บันทึกประจำวัน', 'Daily Records'], ['db', 'ข้อมูลการปฏิบัติงาน', 'Operational Data'], ['rep', 'รายงานสรุปรายเดือน', 'Monthly Summary Report'], ['mgmt', 'ติดตามและบริหารงาน', 'Management Monitoring']];
    const SH = 140, GAP = 58;
    const el = h(`<div style="position:absolute;left:${left}px;top:${top}px;width:${w}px;height:${4 * SH + 3 * GAP}px">
      ${steps.map(([k, th, en], i) => `<div class="gl fs" style="left:0;top:${i * (SH + GAP)}px;width:${w}px;height:${SH}px;border-radius:34px">
        <div class="ess" style="position:absolute;left:30px;top:0;width:${w - 60}px;height:${SH}px;display:flex;align-items:center;gap:22px">${tile(ic[k](58), 92)}
        <div><div style="font-weight:800;font-size:40px;color:${INK}">${th}</div><div style="font-weight:600;font-size:24px;color:var(--ink2)">${en}</div></div>
        <div class="fsn" style="margin-left:auto;font-weight:800;font-size:30px;color:${O}">${i + 1}</div></div></div>`).join('')}
      ${[0, 1, 2].map(i => `<svg class="fa" width="60" height="${GAP}" viewBox="0 0 60 ${GAP}" style="position:absolute;left:${w / 2 - 30}px;top:${SH + i * (SH + GAP)}px;overflow:visible"><path d="M30 4 V${GAP - 10} M16 ${GAP - 22} L30 ${GAP - 8} L44 ${GAP - 22}" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`).join('')}
      ${[...Array(9)].map(() => `<div class="pp" style="position:absolute;width:16px;height:16px;border-radius:50%;background:${O};box-shadow:0 0 12px rgba(168,95,186,.7)"></div>`).join('')}</div>`);
    parent.appendChild(el);
    const fs = [...el.querySelectorAll('.fs')], fa = [...el.querySelectorAll('.fa')], pp = [...el.querySelectorAll('.pp')];
    return {
      el, draw(t, a, b, stepAt = [0, .6, 1.2, 1.8]) {
        const u = t - a; SHOW(el, u >= 0 && t < b + .35); if (u < 0) return;
        const fo = P(t, b, .35);
        fs.forEach((f, i) => { const l = life(u, stepAt[i], 1e9, { from: .6, dy: 40 }); tf(f, { ...l, o: l.o * (1 - fo), x: (1 - E.out(P(u, stepAt[i], .5))) * (i % 2 ? 120 : -120) }); });
        fa.forEach((f, i) => tf(f, { o: clamp(P(u, stepAt[i + 1] - .2, .3)) * (1 - fo), y: 0 }));
        pp.forEach((p, k) => {
          const seg = k % 3, ph = ((u * .9 + k * .37) % 1);
          const vis = u > stepAt[seg + 1] + .2;
          tf(p, { x: w / 2 - 8 + Math.sin(ph * 6 + k) * 8, y: SH + seg * (SH + GAP) + ph * GAP - 8, o: vis ? Math.sin(ph * Math.PI) * (1 - fo) : 0, s: .7 + .3 * Math.sin(ph * Math.PI) });
        });
      },
    };
  }

  function DataFlow3(parent, { top = 700, labels = ['ข้อมูลเดิม', 'รายงานสรุป', 'การบริหารงาน'], keys = ['db', 'rep', 'mgmt'] } = {}) {
    const NX = [220, 450, 680], NW = 180;
    const el = h(`<div style="position:absolute;left:0;top:${top}px;width:1080px;height:300px">
      <svg width="1080" height="200" viewBox="0 0 1080 200" style="position:absolute;left:0;top:0;overflow:visible">
        ${[0, 1].map(i => `<path class="ln" d="M${NX[i] + NW - 6} 90 H${NX[i + 1] + 6}" stroke="#D9CDF5" stroke-width="12" stroke-linecap="round"/><path class="lnA" d="M${NX[i] + NW - 6} 90 H${NX[i + 1] + 6}" stroke="${O}" stroke-width="12" stroke-linecap="round" stroke-dasharray="80" stroke-dashoffset="80"/>`).join('')}</svg>
      ${keys.map((k, i) => `<div class="ess nd" style="position:absolute;left:${NX[i]}px;top:0;width:${NW}px;display:flex;flex-direction:column;align-items:center;gap:14px">${tile(ic[k](92), 170)}
        <div style="font-weight:800;font-size:30px;color:${INK};white-space:nowrap">${labels[i]}</div></div>`).join('')}
      ${[...Array(8)].map(() => `<div class="dp" style="position:absolute;width:18px;height:18px;border-radius:5px;background:${O};box-shadow:0 0 10px rgba(168,95,186,.6)"></div>`).join('')}</div>`);
    parent.appendChild(el);
    const nd = [...el.querySelectorAll('.nd')], la = [...el.querySelectorAll('.lnA')], dp = [...el.querySelectorAll('.dp')];
    return {
      el, draw(t, a, b, at = [0, .7, 1.4]) {
        const u = t - a; SHOW(el, u >= 0 && t < b + .35); if (u < 0) return;
        const fo = P(t, b, .35);
        nd.forEach((n, i) => { const l = life(u, at[i], 1e9, { from: .4, dy: 30, el: true, d: .8 }); tf(n, { ...l, o: l.o * (1 - fo) }); });
        la.forEach((l, i) => l.setAttribute('stroke-dashoffset', 80 * (1 - E.out(P(u, at[i + 1] - .3, .4)))));
        dp.forEach((d, k) => { const seg = k % 2, ph = (u * .8 + k * .29) % 1, vis = u > at[seg + 1]; tf(d, { x: NX[seg] + NW + ph * (NX[seg + 1] - NX[seg] - NW) - 9, y: 81 + Math.sin(ph * 9) * 4, r: ph * 180, o: vis ? Math.sin(ph * Math.PI) * (1 - fo) : 0 }); });
      },
    };
  }

  window.FLOW = { FourStepFlow, DataFlow3, ic, tile };
})();
