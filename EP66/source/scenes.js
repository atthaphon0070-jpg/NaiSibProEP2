// NaiSibPro EP.66 — scenes (narration-driven). Every beat time comes from BEATS (measured from the audio).
(function () {
  const { $, clamp, lerp, E, P, tf, life, bob, h, sfx, mark, ICON } = window.NSP;
  const { A, seg, CD, END } = window.BEATS;
  const { SYS, ICONS, iconTile, ILL, InformationSystemComparison, rows4 } = window.ISYS;
  const { actor, typing, stationExterior, monitor, keyboard, frontDesk, office, reportDoc } = window.CHARS;
  const { FourStepFlow, DataFlow3, ic, tile } = window.FLOW;
  const BASE = NSP.BASE, O = '#A85FBA', OD = '#86449E', INK = '#26364F', OK = '#22C55E';
  const stage = $('stage');
  const scenes = [];
  function scene(a, b, mood = 0) {
    const el = h(`<div class="scene"><div class="cam" style="position:absolute;inset:0;transform-origin:50% 50%"></div></div>`);
    stage.insertBefore(el, $('brand'));
    const sc = { a, b, el, cam: el.querySelector('.cam'), mood, draws: [] };
    sc.draw = t => sc.draws.forEach(f => f(t));
    scenes.push(sc); return sc;
  }
  // essential text block inside the safe column (x 220–860)
  const txt = (html, { x = 220, y, w = 640, size = 44, weight = 800, color = INK, align = 'center', lh = 1.3, extra = '' }) =>
    h(`<div class="ess" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;text-align:${align};font-weight:${weight};font-size:${size}px;color:${color};line-height:${lh};${extra}">${html}</div>`);
  const chipRow = (html, y, cls = 'chip solid', size = 36, extra = '') => h(`<div class="ess" style="position:absolute;left:220px;width:640px;top:${y}px;display:flex;justify-content:center"><div class="${cls}" style="font-size:${size}px;padding:10px 32px;${extra}">${html}</div></div>`);
  const img = (src, w, x, y, extra = '') => h(`<img src="${src}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;${extra}">`);
  const add = (sc, el, parent) => { (parent || sc.cam).appendChild(el); return el; };
  const show = (el, t, a, b = 1e9, o = {}) => tf(el, life(t, a, b, { from: .6, dy: 40, ...o }));
  const qmark = (s = 120) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M9 9.2a3 3 0 1 1 4.4 2.7c-.9.5-1.4 1.1-1.4 2.1v.6" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="18" r="1.5" fill="${O}"/></svg>`;
  const keyTimes = (a, b, step = .14) => { for (let t = a; t < b; t += step + (Math.sin(t * 13) + 1) * .03) sfx('key', t, .55); };

  // ================================================================ S1 — HOOK (01_hook.mp3)
  {
    const H = A.hook, sg = seg('hook');
    const sc = scene(0, seg('story').a, .2);
    // frame-zero title block (fully visible at t = 0, no entrance)
    const title = add(sc, h(`<div class="ess" style="position:absolute;left:220px;top:392px;width:640px;text-align:center">
        <div class="ttl" style="font-size:56px;white-space:nowrap">เตรียมสอบนายสิบ<span class="k">ตำรวจ</span></div>
        <div class="bar-acc" style="width:300px;margin:10px auto 0"></div></div>`));
    const subj = add(sc, chipRow(`${ICONS.MIS(40)}วิชาคอมพิวเตอร์และเทคโนโลยี`, 490, 'chip', 34));
    const abbrLine = add(sc, txt(`MIS · TPS · DSS · EIS`, { y: 562, size: 40, color: OD, extra: 'letter-spacing:3px' }));
    // four floating system cards
    const CP = [[220, 650], [560, 650], [220, 900], [560, 900]];
    const order = ['MIS', 'TPS', 'DSS', 'EIS'], at = [H.mis, H.tps, H.dss, H.eis];
    const links = add(sc, h(`<svg width="1080" height="1920" style="position:absolute;left:0;top:0">${[[370, 760], [710, 760], [370, 1010], [710, 1010]].map(([x, y]) => `<path class="lk" d="M540 875 L${x} ${y}" stroke="${O}" stroke-width="6" stroke-dasharray="6 12" stroke-linecap="round" fill="none"/>`).join('')}</svg>`));
    const cards = order.map((k, i) => {
      const s = SYS.find(x => x.k === k);
      const el = add(sc, h(`<div class="gl acc" style="left:${CP[i][0]}px;top:${CP[i][1]}px;width:300px;height:220px;border-radius:38px">
        <div class="ess" style="position:absolute;left:0;top:26px;width:300px;text-align:center;font-size:96px;line-height:1" ><span class="abbr">${k}</span></div>
        <div class="fn ess" style="position:absolute;left:10px;top:142px;width:280px;display:flex;align-items:center;justify-content:center;gap:10px;font-weight:800;font-size:25px;color:${OD};white-space:nowrap">${ICONS[k](34)}${s.mem}</div>
        <div class="cm ess" style="position:absolute;left:10px;top:146px;width:280px;text-align:center;font-weight:600;font-size:24px;color:var(--ink2)">ระบบคอมพิวเตอร์</div></div>`));
      return { el, fn: el.querySelector('.fn'), cm: el.querySelector('.cm'), x: CP[i][0], y: CP[i][1] };
    });
    const hub = add(sc, h(`<div class="ess" style="position:absolute;left:340px;top:847px;width:400px;display:flex;justify-content:center"><div class="chip solid hubt" style="font-size:30px;padding:10px 26px">Information Systems</div></div>`));
    const bigQ = add(sc, h(`<div style="position:absolute;left:470px;top:790px;width:140px;height:140px">${qmark(140)}</div>`));
    const ask = add(sc, txt(`ระบบไหน<span style="color:${O}">ทำหน้าที่อะไร?</span>`, { y: 1172, size: 52 }));
    const confuse = add(sc, chipRow(`คำย่อคล้ายกัน… งงทันที!`, 820, 'chip', 34));
    const same = add(sc, txt(`ดูเป็น<span style="color:${O}">ระบบคอมพิวเตอร์</span><br>เหมือนกันหมด`, { y: 1150, size: 46 }));
    const diff = add(sc, txt(`แต่<span style="color:${O}">หน้าที่ไม่เหมือนกัน!</span>`, { y: 1172, size: 54 }));
    const next = add(sc, chipRow(`${ic.mgmt(38, '#fff')}มาดูตัวอย่างที่สถานีตำรวจ`, 1290, 'chip solid', 32));
    // police mascot beside a computer (approved brand art)
    const masc = add(sc, img(`${BASE}brand/mascot_presenter.png`, 270, 24, 1340));
    const mon = add(sc, monitor(300)); mon.style.left = '320px'; mon.style.top = '1500px';
    mon.scr.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:14px">${['MIS', 'TPS', 'DSS', 'EIS'].map(k => `<div style="height:72px;border-radius:12px;background:#F1E6F7;display:grid;place-items:center;font-weight:800;font-size:30px;color:${OD}">${k}</div>`).join('')}</div>`;
    // confused student (rig look A)
    const stu = actor('A', { x: 760, y: 1660, s: .72 }); add(sc, stu.el);
    const floatChips = ['ก TPS', 'ข MIS', 'ค DSS', 'ง EIS'].map((s, i) => add(sc, h(`<div class="chip" style="position:absolute;left:0;top:0;font-size:30px">${s}</div>`)));
    const qms = [0, 1, 2].map(i => add(sc, h(`<div style="position:absolute;left:0;top:0">${qmark(70 - i * 10)}</div>`)));
    at.forEach(a => { sfx('pop', a, .7); sfx('whoosh', a - .2, .25); });
    sfx('sparkle', H.subj, .6); sfx('pop', H.confuse, .6); sfx('riser', H.func - .6, .5); sfx('ding', H.func + .1, .5);
    sc.draws.push(t => {
      // camera push toward the cards
      const push = 1 + .025 * E.inOut(P(t, H.mis, 5));
      sc.cam.style.transform = `scale(${push})`;
      tf(title, { y: bob(t, 0, 4, 1.2), s: 1 + .03 * Math.sin(Math.PI * P(t, 0, .6)) });
      tf(subj, { s: 1 + .08 * Math.sin(Math.PI * P(t, H.subj, .5)), y: bob(t, 1, 3, 1.3) });
      tf(abbrLine, { o: 1 - .6 * P(t, H.mis, .5) });
      const confP = P(t, H.confuse - .1, .6) * (1 - P(t, H.same - .2, .6));     // cards line up small during the confusion beat
      const funcP = E.out(P(t, H.func, .7));
      cards.forEach((c, i) => {
        const l = life(t, at[i] - .15, 1e9, { from: .3, dy: 160, d: .7 });
        const rowX = 145 + i * 164 - c.x, rowY = 640 - c.y;
        const spread = funcP * 8;
        const sx = (i % 2 ? 1 : -1) * spread, sy = (i < 2 ? -1 : 1) * spread;
        tf(c.el, { ...l, x: lerp(0, rowX, E.inOut(confP)) + sx + bob(t, i, 6, 1.1), y: l.y + lerp(0, rowY, E.inOut(confP)) + sy + bob(t, i + 2, 8, .9), s: l.s * lerp(1, .5, E.inOut(confP)), r: Math.sin(t * .8 + i) * 2 });
        tf(c.fn, { o: funcP, s: lerp(.6, 1, funcP), y: (1 - funcP) * 10 });
        tf(c.cm, { o: P(t, H.same, .4) * (1 - funcP) });
      });
      tf(hub, { ...life(t, H.same + .3, 1e9, { from: .4, dy: 0, el: true, d: .8 }) });
      hub.querySelector('.hubt').textContent = t >= H.func ? 'หน้าที่ต่างกัน' : 'Information Systems';
      links.querySelectorAll('.lk').forEach((l, i) => { l.style.opacity = E.out(P(t, H.func + i * .1, .4)); l.setAttribute('stroke-dashoffset', -t * 30); });
      tf(bigQ, { ...life(t, H.eis + .6, H.confuse - .2, { from: .2, el: true, d: .9 }), r: Math.sin(t * 2) * 8 });
      show(ask, t, H.eis + .9, H.confuse - .2);
      show(confuse, t, H.confuse + .2, H.same - .2);
      show(same, t, H.same + .2, H.func - .1);
      show(diff, t, H.func + .1, 1e9);
      show(next, t, H.tail + 1.2, 1e9);
      tf(masc, { x: (1 - E.out(P(t, 0, .01))) * 0, y: bob(t, 0, 6, 1.4), r: Math.sin(t * 1.4) * 1.5 });
      tf(mon, { y: bob(t, 2, 3, 1.2) });
      // student: enters for the confusion beat
      const so = P(t, H.confuse - .3, .5) * (1 - P(t, H.same - .1, .4));
      stu.place({ y: 1660 + (1 - E.out(P(t, H.confuse - .3, .6))) * 120, o: so });
      stu.pose({ expr: t < H.confuse + 1.2 ? 'surprise' : 'worried', sweat: t > H.confuse + 1.5, tilt: Math.sin(t * 3) * 5, lookX: Math.sin(t * 2.2), armL: [30, 120 + Math.sin(t * 4) * 6], armR: [10, -6] }, t);
      floatChips.forEach((c, i) => { const a = (i / 4) * Math.PI * 2 + t * .9; tf(c, { x: 760 + Math.cos(a) * 230 - 80, y: 1000 + Math.sin(a) * 60, o: so * clamp(P(t, H.confuse + .2 + i * .15, .3)), s: .9 + .1 * Math.sin(t * 3 + i) }); });
      qms.forEach((q, i) => tf(q, { x: [640, 800, 880][i], y: 900 - ((t * 60 + i * 50) % 120), o: so * clamp(P(t, H.confuse + .5 + i * .3, .3)) * (.6 + .4 * Math.sin(t * 4 + i)), r: Math.sin(t * 3 + i) * 15 }));
    });
  }

  // ================================================================ S2 — STORY (02_story.mp3)
  {
    const S = A.story, sg = seg('story');
    const sc = scene(sg.a, sg.b, .5);
    const CUT1 = S.system - .05, CUT2 = S.sup - .25;       // exterior → front desk → office
    // --- Location: station exterior
    const ext = add(sc, stationExterior());
    const extT = add(sc, chipRow(`${ic.mgmt(36, '#fff')}สถานีตำรวจแห่งหนึ่ง`, 380, 'chip solid', 36));
    const extN = add(sc, txt(`* สถานการณ์สมมติเพื่อการเรียนรู้`, { y: 1370, size: 26, weight: 600, color: 'var(--ink2)' }));
    // --- Location A: front desk
    const desk = add(sc, frontDesk());
    const off = actor('P', { x: 330, y: 1420, s: 1 }); desk.actors.appendChild(off.el);
    const mon = monitor(300); mon.style.left = '610px'; mon.style.top = '856px'; desk.props.appendChild(mon);
    const kb = keyboard(240); kb.style.left = '210px'; kb.style.top = '1112px'; desk.props.appendChild(kb);
    mon.scr.innerHTML = `<div style="height:40px;background:${O};color:#fff;font-weight:700;font-size:18px;display:flex;align-items:center;padding:0 12px">บันทึกรับแจ้งประจำวัน</div>${[...Array(5)].map((_, i) => `<div class="mr" style="height:22px;margin:9px 12px 0;border-radius:6px;background:${i % 2 ? '#F1E6F7' : '#E6F4FF'}"></div>`).join('')}`;
    const mrows = [...mon.scr.querySelectorAll('.mr')];
    const REC = [['001', 'แจ้งเอกสารหาย', '08:45'], ['002', 'อุบัติเหตุจราจร', '10:12'], ['003', 'ทะเลาะวิวาท', '13:30'], ['004', 'ทรัพย์สินสูญหาย', '15:05']];
    const panA = add(sc, h(`<div class="gl acc" style="left:190px;top:380px;width:700px;height:420px;border-radius:40px;overflow:hidden">
      <div class="ess" style="position:absolute;left:30px;top:22px;width:640px;display:flex;align-items:center;gap:14px;font-weight:800;font-size:32px;color:${INK}">${ICONS.TPS(48)}ระบบบันทึกรายการแจ้งความประจำวัน</div>
      ${REC.map((r, i) => `<div class="ra ess" style="position:absolute;left:30px;top:${96 + i * 76}px;width:640px;height:64px;border-radius:18px;background:#fff;box-shadow:0 4px 12px rgba(120,96,170,.12);display:flex;align-items:center;gap:18px;padding:0 20px;font-weight:600;font-size:28px;color:${INK}"><span style="font-weight:800;color:${O}">${r[0]}</span>${r[1]}<span style="margin-left:auto;color:var(--ink2);font-size:24px">${r[2]}</span></div>`).join('')}</div>`));
    const raRows = [...panA.querySelectorAll('.ra')];
    const panB = add(sc, h(`<div style="position:absolute;left:190px;top:380px;width:700px;height:440px">
      <div class="gl" style="left:0;top:0;width:300px;height:330px;border-radius:36px;overflow:hidden">
        <div style="height:80px;background:linear-gradient(90deg,${O},#C58AD3);color:#fff;font-weight:800;font-size:30px;display:grid;place-items:center">เดือนนี้</div>
        <div class="ess calD" style="position:absolute;left:0;top:96px;width:300px;text-align:center;font-weight:800;font-size:150px;color:${INK};line-height:1">1</div>
        <div class="ess" style="position:absolute;left:0;top:262px;width:300px;text-align:center;font-weight:600;font-size:28px;color:var(--ink2)">วันที่</div>
        <div class="calF" style="position:absolute;left:0;top:80px;width:300px;height:125px;background:linear-gradient(180deg,#fff,#F3EAF8);transform-origin:50% 100%"></div></div>
      <div class="gl" style="left:330px;top:0;width:370px;height:330px;border-radius:36px">
        <div class="ess" style="position:absolute;left:20px;top:30px;width:330px;text-align:center;font-weight:700;font-size:30px;color:var(--ink2)">ข้อมูลใหม่สะสม</div>
        <div class="ess" style="position:absolute;left:20px;top:90px;width:330px;text-align:center;font-weight:800;font-size:110px;color:${OD};line-height:1"><span class="cnt">0</span></div>
        <div class="ess" style="position:absolute;left:20px;top:220px;width:330px;text-align:center;font-weight:700;font-size:30px;color:${INK}">รายการ</div></div>
      ${[...Array(6)].map(() => `<div class="fly" style="position:absolute;left:0;top:0;width:120px;height:40px;border-radius:12px;background:#fff;box-shadow:0 4px 10px rgba(120,96,170,.2),0 0 0 2px rgba(168,95,186,.4)"></div>`).join('')}
      <div class="ess" style="position:absolute;left:30px;width:640px;top:360px;text-align:center;font-weight:800;font-size:42px;color:${INK}">ทุกวันมี<span style="color:${O}">ข้อมูลใหม่</span>ถูกบันทึกเพิ่ม</div></div>`));
    const calD = panB.querySelector('.calD'), calF = panB.querySelector('.calF'), cntB = panB.querySelector('.cnt'), flys = [...panB.querySelectorAll('.fly')];
    // --- Location B: administrative office + Location C: digital dashboard
    const ofc = add(sc, office());
    const off2 = actor('P', { x: 290, y: 1720, s: .9 }); ofc.actors.appendChild(off2.el);
    const sup = actor('S', { x: 800, y: 1720, s: .92, flip: true }); ofc.actors.appendChild(sup.el);
    const bub = add(sc, h(`<div class="ess" style="position:absolute;left:300px;top:1000px;width:560px;display:flex;justify-content:flex-end"><div style="position:relative;padding:20px 30px;border-radius:34px;background:#fff;box-shadow:0 12px 28px rgba(120,96,170,.2),0 0 0 3px rgba(168,95,186,.4);font-weight:800;font-size:36px;color:${INK};white-space:nowrap">เดือนนี้มีคดี<span style="color:${O}">กี่เรื่อง?</span>
      <div style="position:absolute;right:120px;bottom:-22px;width:40px;height:40px;background:#fff;transform:rotate(45deg);box-shadow:3px 3px 0 rgba(168,95,186,.4)"></div></div></div>`));
    const dash = add(sc, h(`<div class="gl acc" style="left:190px;top:380px;width:700px;height:560px;border-radius:44px;overflow:hidden">
      <div style="height:76px;background:linear-gradient(90deg,${O},#C58AD3);display:flex;align-items:center;gap:14px;padding:0 28px;color:#fff;font-weight:800;font-size:30px">${ICONS.EIS(40, '#fff')}<span class="dh">จำนวนคดีรายเดือน</span><span style="margin-left:auto;font-size:20px;font-weight:600;opacity:.85">ข้อมูลสมมติ</span></div>
      <div class="d1" style="position:absolute;left:0;top:76px;width:700px;height:484px">
        <div class="ess" style="position:absolute;left:30px;top:50px;width:640px;text-align:center;font-weight:800;font-size:200px;color:${INK};line-height:1"><span class="dc">0</span></div>
        <div class="ess" style="position:absolute;left:30px;top:270px;width:640px;text-align:center;font-weight:700;font-size:42px;color:var(--ink2)">เรื่อง ในเดือนนี้</div>
        <svg width="640" height="90" viewBox="0 0 640 90" style="position:absolute;left:30px;top:360px"><path class="dl" d="M0 80 L90 70 L180 74 L270 52 L360 58 L450 36 L540 30 L640 12" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="760" stroke-dashoffset="760"/></svg></div>
      <div class="d2" style="position:absolute;left:0;top:76px;width:700px;height:484px">
        ${[['ของหาย', 82], ['จราจร', 64], ['ทะเลาะวิวาท', 46], ['ฉ้อโกงออนไลน์', 38], ['อื่น ๆ', 18]].map(([l, v], i) => `<div class="ess" style="position:absolute;left:30px;top:${36 + i * 84}px;width:640px;height:64px;display:flex;align-items:center;gap:16px">
          <div style="width:210px;font-weight:700;font-size:28px;color:${INK};white-space:nowrap">${l}</div>
          <div style="flex:1;height:40px;border-radius:20px;background:#F1E6F7"><div class="cb" data-v="${v}" style="height:40px;border-radius:20px;width:0;background:${i ? '#C9B4E0' : O}"></div></div>
          <div class="cv" style="width:60px;font-weight:800;font-size:28px;color:${i ? INK : OD}">${v}</div></div>`).join('')}
        <div class="top1" style="position:absolute;left:250px;top:-6px;padding:4px 16px;border-radius:14px;background:${O};color:#fff;font-weight:700;font-size:22px">มากที่สุด</div></div>
      <div class="d3" style="position:absolute;left:0;top:76px;width:700px;height:484px">
        <div style="display:flex;gap:18px;padding:34px 30px 0">${[['รับแจ้ง', '248', 'เรื่อง'], ['ดำเนินการแล้ว', '86', '%'], ['เทียบเดือนก่อน', '+5', '%']].map(([l, v, u]) => `<div class="kp ess" style="flex:1;height:200px;border-radius:26px;background:#fff;box-shadow:0 6px 16px rgba(120,96,170,.14);padding:20px 16px;text-align:center"><div style="font-weight:600;font-size:24px;color:var(--ink2)">${l}</div><div style="font-weight:800;font-size:66px;color:${INK}">${v}<span style="font-size:28px;color:var(--ink2)">${u}</span></div></div>`).join('')}</div>
        <div class="ess" style="position:absolute;left:30px;width:640px;top:290px;display:flex;justify-content:center"><div class="chip" style="font-size:30px">${ic.mgmt(36)}ภาพรวมงานประจำ ระดับสถานี</div></div></div></div>`));
    const d1 = dash.querySelector('.d1'), d2 = dash.querySelector('.d2'), d3 = dash.querySelector('.d3'), dh = dash.querySelector('.dh');
    const flow = FourStepFlow(sc.cam, { top: 380 });
    const repChip = add(sc, h(`<div class="ess" style="position:absolute;left:220px;width:640px;top:400px;text-align:center">
      <div class="ttl" style="font-size:60px">สรุป<span class="k">รายงานรายเดือน</span></div>
      <div class="sub" style="font-size:36px;margin-top:6px">เพื่อใช้บริหารงานตามปกติ</div></div>`));
    const doc = add(sc, reportDoc(150, 'รายงานรายเดือน'));
    const mergeCards = [...Array(8)].map((_, i) => add(sc, h(`<div style="position:absolute;left:0;top:0;width:150px;height:46px;border-radius:12px;background:#fff;box-shadow:0 4px 10px rgba(120,96,170,.2),0 0 0 2px rgba(168,95,186,.4);display:flex;align-items:center;gap:8px;padding:0 10px;font-weight:800;font-size:20px;color:${O}">${String(i + 1).padStart(3, '0')}<div style="flex:1;height:8px;border-radius:4px;background:#EEE8F6"></div></div>`)));
    const askT = add(sc, txt(`ระบบแบบนี้<br><span style="color:${O}">ควรเป็นระบบอะไร?</span>`, { y: 960, size: 54 }));
    const qcards = [0, 1, 2, 3].map(i => add(sc, h(`<div class="gl acc" style="left:${[220, 560, 220, 560][i]}px;top:${[420, 420, 680, 680][i]}px;width:300px;height:230px;border-radius:36px;display:grid;place-items:center">${qmark(130)}</div>`)));
    // --- sound
    sfx('whoosh', S.imagine + .1, .4); sfx('sparkle', S.station, .5); keyTimes(CUT1 + .3, S.daily - .3); keyTimes(S.daily2 + .4, S.sup - .6, .18);
    REC.forEach((_, i) => sfx('pop', CUT1 + .5 + i * .7, .5));
    for (let i = 0; i < 8; i++) sfx('page', S.daily + .3 + i * .38, .5);
    for (let i = 0; i < 6; i++) sfx('pop', S.daily + .8 + i * .45, .35);
    for (let i = 0; i < 5; i++) sfx('step', S.sup - .1 + i * .42, .9);
    sfx('msg', S.sup + 1.9, .7); sfx('whoosh', S.count - .25, .5); sfx('ding', S.count + 1.6, .4);
    sfx('whoosh', S.cat - .25, .5); for (let i = 0; i < 5; i++) sfx('pop', S.cat + .2 + i * .12, .4);
    sfx('whoosh', S.overview - .25, .5); sfx('whoosh', S.summary - .25, .5);
    [0, .9, 1.8, 2.7].forEach(d => sfx('pop', S.summary + d, .6));
    sfx('ding', S.summary + 4.2, .7); sfx('cloth', S.summary + 4.7, .7); sfx('success', S.summary + 5.6, .5);
    [0, 1, 2, 3].forEach(i => sfx('pop', S.ask + .1 + i * .15, .6));
    const HAND0 = S.summary + 4.4, HAND1 = S.summary + 5.4;   // report handoff
    sc.draws.push(t => {
      const inExt = t < CUT1, inDesk = t >= CUT1 && t < CUT2, inOfc = t >= CUT2;
      // exterior with a camera push to the door
      SHOW(ext, inExt);
      const z = 1 + 1.1 * E.in(P(t, S.station + .8, CUT1 - S.station - .8));
      ext.style.transformOrigin = '540px 1230px'; ext.style.transform = `scale(${z})`;
      ext.style.opacity = 1 - P(t, CUT1 - .25, .25);
      show(extT, t, S.station, CUT1 - .3); tf(extN, { o: inExt ? clamp(P(t, S.station, .4)) * (1 - P(t, CUT1 - .3, .3)) : 0 });
      // front desk
      SHOW(desk, inDesk);
      desk.style.opacity = clamp(P(t, CUT1 - .1, .35));
      desk.clock(t);
      off.pose({ ...typing(t, t < S.daily2 + .2 || t > S.daily2 + 1.2 ? 1 : 0), turn: .45, lookX: .7, lookY: .5, expr: 'smile', tilt: Math.sin(t * 1.3) * 2 }, t);
      mrows.forEach((r, i) => r.style.width = (E.out(P(t, CUT1 + .4 + i * .6, .4)) * 88) + '%');
      tf(panA, { ...life(t, CUT1 + .2, S.daily - .1, { from: .8, dy: 40 }) });
      raRows.forEach((r, i) => tf(r, life(t, CUT1 + .5 + i * .7, 1e9, { from: .8, dy: 0, d: .4 })));
      tf(panB, life(t, S.daily, CUT2 - .1, { from: .85, dy: 40 }));
      const day = 1 + Math.floor(29 * E.inOut(P(t, S.daily + .3, S.sup - S.daily - 1)));
      calD.textContent = day;
      const ff = ((t - S.daily - .3) / .38) % 1;
      calF.style.transform = `rotateX(${t > S.daily + .3 && day < 30 ? ff * 90 : 90}deg)`; calF.style.opacity = t > S.daily + .3 && day < 30 ? 1 - ff : 0;
      cntB.textContent = Math.round(248 * E.inOut(P(t, S.daily + .3, S.sup - S.daily - 1)));
      flys.forEach((f, i) => { const u = ((t - S.daily - .8 - i * .45) / 1.3); const on = u > 0 && u < 1 && t < S.sup - .3; tf(f, { x: lerp(180, 470, E.inOut(clamp(u))), y: lerp(520, 140, E.inOut(clamp(u))) - Math.sin(clamp(u) * Math.PI) * 80, s: lerp(1, .4, clamp(u)), o: on ? Math.sin(clamp(u) * Math.PI) : 0, r: u * 30 }); });
      // office
      SHOW(ofc, inOfc); ofc.style.opacity = clamp(P(t, CUT2 - .1, .35));
      const walkU = P(t, S.sup - .1, 2.0), sx = lerp(1250, 800, E.out(walkU));
      sup.place({ x: sx });
      const handP = E.inOut(P(t, HAND0, HAND1 - HAND0));
      const supTalk = t > S.sup + 1.6 && t < S.overview + 2.5;
      sup.pose({ walk: t * 8, walkAmt: walkU < 1 ? 1 - E.in(walkU) * .3 : 0, turn: .5, lookX: .8, expr: t > HAND1 ? 'happy' : supTalk ? 'curious' : 'smile',
        armR: t > HAND1 - .2 ? [lerp(10, 48, E.out(P(t, HAND1 - .2, .4))), lerp(-6, 40, E.out(P(t, HAND1 - .2, .4)))] : supTalk ? [26 + Math.sin(t * 5) * 6, 60] : undefined, tilt: supTalk ? Math.sin(t * 3) * 3 : 0 }, t);
      const offGive = t > HAND0 - .6 && t < HAND1 + .2;
      off2.pose({ turn: .5, lookX: .8, expr: t > S.count && t < S.summary ? 'curious' : 'smile', tilt: Math.sin(t * 1.1) * 2,
        armR: offGive ? [lerp(10, 52, E.out(P(t, HAND0 - .6, .5))), lerp(-6, 40, E.out(P(t, HAND0 - .6, .5)))] : undefined }, t);
      tf(bub, life(t, S.sup + 1.6, S.count - .2, { from: .5, dy: 30 }));
      // dashboard (Location C): count → categories → overview
      tf(dash, life(t, S.count - .1, S.summary - .2, { from: .85, dy: 40 }));
      const ph = t < S.cat ? 0 : t < S.overview ? 1 : 2;
      dh.textContent = ['จำนวนคดีรายเดือน', 'คดีประเภทไหนมากที่สุด', 'ภาพรวมการดำเนินงาน'][ph];
      SHOW(d1, ph === 0); SHOW(d2, ph === 1); SHOW(d3, ph === 2);
      dash.querySelector('.dc').textContent = Math.round(248 * E.out(P(t, S.count + .2, 1.6)));
      dash.querySelector('.dl').setAttribute('stroke-dashoffset', 760 * (1 - E.inOut(P(t, S.count + .6, 1.6))));
      dash.querySelectorAll('.cb').forEach((b, i) => b.style.width = (+b.dataset.v * E.out(P(t, S.cat + .15 + i * .12, .7))) + '%');
      tf(dash.querySelector('.top1'), life(t, S.cat + 1.0, 1e9, { el: true, from: .3, dy: 0, d: .7 }));
      dash.querySelectorAll('.kp').forEach((k, i) => tf(k, life(t, S.overview + .1 + i * .2, 1e9, { from: .6, dy: 30 })));
      // data → report flow, then merge + handoff
      flow.draw(t, S.summary, S.summary + 3.6, [0, .9, 1.8, 2.7]);
      tf(repChip, life(t, S.summary + 3.7, S.ask - .2, { from: .7, dy: 30 }));
      mergeCards.forEach((c, i) => {
        const u = P(t, S.summary + 3.5 + i * .06, .7), a = i / 8 * Math.PI * 2;
        const tx = off2.hand().x - 75, ty = off2.hand().y - 120;
        tf(c, { x: lerp(540 + Math.cos(a) * 330 - 75, tx, E.in(u)), y: lerp(820 + Math.sin(a) * 220, ty, E.in(u)), s: lerp(1, .3, E.in(u)), o: t > S.summary + 3.5 ? (1 - u) * clamp((t - S.summary - 3.5) * 4) : 0, r: (1 - u) * (i % 2 ? 12 : -12) });
      });
      const hp = off2.hand(), hs = sup.hand();
      const dx = lerp(hp.x, hs.x, handP), dy = lerp(hp.y, hs.y, handP) - Math.sin(handP * Math.PI) * 50;
      tf(doc, { x: dx - 75, y: dy - 150, o: clamp(P(t, S.summary + 4.0, .3)) * (1 - P(t, S.ask - .3, .3)), s: 1 + .25 * P(t, HAND1, .4), r: lerp(-8, 6, handP) });
      // the question
      qcards.forEach((c, i) => tf(c, { ...life(t, S.ask + .1 + i * .15, 1e9, { from: .3, dy: 60, el: true, d: .8 }), ry: (1 - E.out(P(t, S.ask + .1 + i * .15, .6))) * 90, r: Math.sin(t * 1.5 + i) * 2 }));
      show(askT, t, S.ask2 - .2);
    });
    mark('story_cut1', CUT1); mark('story_cut2', CUT2);
    window.__storyCuts = [CUT1, CUT2];
  }

  // ================================================================ S3 — KNOWLEDGE (03_knowledge.mp3)
  {
    const K = A.know, sg = seg('know');
    const sc = scene(sg.a, sg.b, .3);
    const head = add(sc, chipRow(`รู้จัก 4 ระบบสารสนเทศ`, 400, 'chip solid', 44));
    const minis = SYS.map((s, i) => add(sc, h(`<div class="gl acc" style="left:${200 + i * 172}px;top:560px;width:156px;height:220px;border-radius:30px">
      <div style="position:absolute;left:0;top:26px;width:156px;display:flex;justify-content:center">${iconTile(s.k, 84)}</div>
      <div class="ess abbr" style="position:absolute;left:0;top:128px;width:156px;text-align:center;font-size:52px">${s.k}</div></div>`)));
    const mascK = add(sc, img(`${BASE}brand/mascot_presenter.png`, 300, 390, 830));
    const comp = InformationSystemComparison(sc.cam, [K.tps, K.mis, K.dss, K.eis, K.sum, sg.b + 1], {
      hi: 3,
      sub: [
        { abbr: K.tpsAbbr - K.tps, def: K.tpsDef - K.tps, ill: K.tpsDef - K.tps + .4, mem: K.tpsEx - K.tps },
        { abbr: K.misAbbr - K.mis, def: K.misDef - K.mis, ill: K.misDef - K.mis + .6, mem: K.misEx - K.mis + 2.5 },
        { abbr: .35, def: K.dssDef - K.dss, ill: K.dssDef - K.dss + .4, mem: K.dssEx - K.dss + 1 },
        { abbr: K.eisAbbr - K.eis, def: K.eisDef - K.eis, ill: K.eisDef - K.eis + .3, mem: K.eisDef - K.eis + 2.2 },
      ],
    });
    sfx('sparkle', K.intro + .2, .6); SYS.forEach((_, i) => sfx('pop', K.intro + .5 + i * .25, .5));
    [K.tps, K.mis, K.dss, K.eis, K.sum].forEach(a => { sfx('whoosh', a - .2, .5); sfx('pop', a + .3, .6); });
    for (let i = 0; i < 6; i++) sfx('pop', K.tpsDef + .4 + .3 + i * .55, .35);
    sfx('ding', K.misDef + .6 + 2.4, .4); sfx('click', K.dssDef + .4 + .6, .5); sfx('sparkle', K.eisDef + .3 + 1, .4);
    [0, 1, 2, 3].forEach(i => sfx('pop', K.sum + .25 + i * .3, .5));
    sc.draws.push(t => {
      const out = K.tps - .1;
      tf(head, life(t, K.intro, out, { from: .5, dy: 30 }));
      minis.forEach((m, i) => tf(m, { ...life(t, K.intro + .4 + i * .25, out, { from: .3, dy: 80, el: true, d: .8 }), y: life(t, K.intro + .4 + i * .25, out).y + bob(t, i, 6, 1.4) }));
      tf(mascK, { ...life(t, K.intro + .3, out, { from: .7, dy: 120 }), r: Math.sin(t * 1.4) * 1.5 });
      comp.draw(t);
    });
  }

  // ================================================================ S4 — THE EXAM TRAP (04_explanation.mp3)
  {
    const X = A.expl, sg = seg('expl');
    const sc = scene(sg.a, sg.b, .7);
    const head = add(sc, chipRow(`<svg width="40" height="40" viewBox="0 0 24 24"><path d="M12 3L2 20h20z" fill="#fff"/><path d="M12 9v5" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17" r="1.3" fill="${O}"/></svg>จุดหลอกของข้อนี้`, 370, 'chip solid', 38));
    // phase 1: all four are information systems
    const four = add(sc, h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
      ${SYS.map((s, i) => `<div class="gl acc f4" style="left:${200 + i * 172}px;top:560px;width:156px;height:220px;border-radius:30px"><div style="position:absolute;left:0;top:26px;width:156px;display:flex;justify-content:center">${iconTile(s.k, 84)}</div><div class="ess abbr" style="position:absolute;left:0;top:128px;width:156px;text-align:center;font-size:52px">${s.k}</div></div>`).join('')}
      <svg class="brk" width="700" height="80" viewBox="0 0 700 80" style="position:absolute;left:190px;top:800px"><path d="M20 10 Q20 40 60 40 H310 Q350 40 350 70 Q350 40 390 40 H640 Q680 40 680 10" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1000" stroke-dashoffset="1000"/></svg>
      <div class="ess f4t" style="position:absolute;left:220px;width:640px;top:900px;text-align:center;font-weight:800;font-size:46px;color:${INK};line-height:1.35">ทุกตัวเป็น<span style="color:${O}">ระบบสารสนเทศ</span><br>เหมือนกัน</div></div>`));
    // trap panels (keyword → hasty answer, illustration, rule)
    const trap = (kw, hasty, ill, rule, sub) => {
      const el = add(sc, h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
        <div class="ess tk" style="position:absolute;left:220px;width:640px;top:470px;display:flex;align-items:center;justify-content:center;gap:18px">
          <div class="chip" style="font-size:29px;padding:8px 18px">เห็นคำว่า “${kw}”</div><svg width="44" height="40" viewBox="0 0 60 40"><path d="M4 20 H48 M36 8 L52 20 L36 32" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <div class="chip" style="font-size:29px;padding:8px 18px;background:#FFF6E5;color:#9A5B00;box-shadow:0 0 0 3px #F5B544">รีบตอบ ${hasty}?</div></div>
        <div class="ill" style="position:absolute;left:220px;top:570px;width:640px;height:420px"></div>
        <div class="ess tr" style="position:absolute;left:220px;width:640px;top:1020px;text-align:center;font-weight:800;font-size:50px;color:${INK}">${rule}</div>
        ${sub ? `<div class="ess ts" style="position:absolute;left:220px;width:640px;top:1110px;display:flex;justify-content:center"><div class="chip" style="font-size:30px">${sub}</div></div>` : ''}</div>`));
      const il = ILL[ill](); el.querySelector('.ill').appendChild(il.el);
      return { el, il, tk: el.querySelector('.tk'), tr: el.querySelector('.tr'), ts: el.querySelector('.ts') };
    };
    const tE = trap('ผู้บริหาร', 'EIS', 'EIS', `ผู้บริหาร <span style="color:${O}">≠</span> ต้องตอบ EIS เสมอ`, `${ic.mgmt(34)}โจทย์นี้คือ หัวหน้างานระดับสถานี`);
    const tT = trap('ข้อมูลรายวัน', 'TPS', 'TPS', `TPS = <span style="color:${O}">บันทึกรายการ</span>`, 'โจทย์ต้องการ “สรุป” ไม่ใช่แค่ “บันทึก”');
    const tD = trap('วางแผน', 'DSS', 'DSS', `DSS = <span style="color:${O}">เปรียบเทียบทางเลือก</span>`, 'โจทย์ไม่ได้ให้เลือกระหว่างแผนหลายแบบ');
    const supE = actor('S', { x: 860, y: 1760, s: .62, flip: true }); add(sc, supE.el);
    // focus: magnifier over the question requirement
    const focus = add(sc, h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
      <div class="ess" style="position:absolute;left:220px;width:640px;top:480px;text-align:center;font-weight:800;font-size:48px;color:${INK}">ดูว่าโจทย์<span style="color:${O}">ต้องการอะไร</span></div>
      <div class="gl acc fq" style="left:190px;top:600px;width:700px;height:440px;border-radius:40px">
        <div class="ess" style="position:absolute;left:34px;top:40px;width:632px;font-weight:700;font-size:40px;line-height:1.7;color:${INK}">หัวหน้างานต้องการระบบที่<br><span class="hl1 ul" style="background-size:0% 100%">นำข้อมูลที่มีอยู่แล้ว</span>มา<br><span class="hl2 ul" style="background-size:0% 100%">สรุปเป็นรายงานรายเดือน</span><br>เพื่อ<span class="hl3 ul" style="background-size:0% 100%">บริหารงานตามปกติ</span></div></div>
      <svg class="mag" width="170" height="170" viewBox="0 0 24 24" style="position:absolute;left:0;top:0"><circle cx="10" cy="10" r="6.5" fill="rgba(255,255,255,.45)" stroke="${O}" stroke-width="2.2"/><path d="M15 15l6 6" stroke="${OD}" stroke-width="3" stroke-linecap="round"/></svg></div>`));
    const hl = ['.hl1', '.hl2', '.hl3'].map(s => focus.querySelector(s)), mag = focus.querySelector('.mag');
    // requirement + purpose highlights
    const req = add(sc, h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
      <div class="ess" style="position:absolute;left:220px;width:640px;top:470px;text-align:center;font-weight:700;font-size:40px;color:var(--ink2);line-height:1.4">นำข้อมูลที่มีอยู่แล้วมา</div>
      <div class="ess rk" style="position:absolute;left:220px;width:640px;top:530px;text-align:center"><span class="ttl rkt" style="font-size:62px;padding:0 10px;border-radius:14px;background:linear-gradient(90deg,rgba(168,95,186,.25),rgba(168,95,186,.25)) no-repeat;background-size:0% 100%">สรุปรายงานรายเดือน</span></div>
      <div class="ill" style="position:absolute;left:220px;top:660px;width:640px;height:420px"></div></div>`));
    const reqIll = ILL.MIS(); req.querySelector('.ill').appendChild(reqIll.el);
    const pur = add(sc, h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
      <div class="ess" style="position:absolute;left:220px;width:640px;top:470px;text-align:center;font-weight:700;font-size:40px;color:var(--ink2)">เพื่อใช้ติดตามงานและ</div>
      <div class="ess" style="position:absolute;left:220px;width:640px;top:530px;text-align:center"><span class="ttl pkt" style="font-size:62px;padding:0 10px;border-radius:14px;background:linear-gradient(90deg,rgba(168,95,186,.25),rgba(168,95,186,.25)) no-repeat;background-size:0% 100%">บริหารงานตามปกติ</span></div>
      <div style="position:absolute;left:220px;top:680px;width:640px;display:flex;gap:16px">${[['cal', 'ทุกเดือน', 'รอบรายงานประจำ'], ['rep', 'รายงานสรุป', 'จำนวน · ประเภท'], ['mgmt', 'ติดตามงาน', 'ระดับสถานี']].map(([k, a, b]) => `<div class="gl pu" style="position:relative;flex:1;height:300px;border-radius:32px"><div style="position:absolute;left:0;top:34px;width:100%;display:flex;justify-content:center">${tile(k === 'cal' ? ICON.cal(60, O) : ic[k](60), 104)}</div><div class="ess" style="position:absolute;left:0;top:168px;width:100%;text-align:center;font-weight:800;font-size:32px;color:${INK}">${a}</div><div class="ess" style="position:absolute;left:0;top:216px;width:100%;text-align:center;font-weight:600;font-size:24px;color:var(--ink2)">${b}</div></div>`).join('')}</div></div>`));
    const pus = [...pur.querySelectorAll('.pu')];
    // conclusion (lesson context, orchid — not the quiz answer styling)
    const conc = add(sc, h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
      <div class="gl acc" style="left:190px;top:560px;width:700px;height:560px;border-radius:48px">
        <div style="position:absolute;left:0;top:50px;width:700px;display:flex;justify-content:center">${iconTile('MIS', 150)}</div>
        <div class="ess" style="position:absolute;left:30px;top:230px;width:640px;text-align:center;font-weight:700;font-size:40px;color:var(--ink2)">ซึ่งตรงกับ</div>
        <div class="ess abbr" style="position:absolute;left:30px;top:290px;width:640px;text-align:center;font-size:150px;line-height:1">MIS</div>
        <div class="ess" style="position:absolute;left:30px;top:460px;width:640px;text-align:center;font-weight:800;font-size:44px;color:${O}">มากที่สุด</div></div></div>`));
    // sounds
    sfx('pop', X.same + .3, .5); SYS.forEach((_, i) => sfx('pop', X.same + .4 + i * .2, .4));
    [X.eis, X.tps, X.focus, X.dss, X.req, X.purpose, X.mis].forEach(a => sfx('whoosh', a - .25, .45));
    [X.eis, X.tps, X.dss].forEach(a => { sfx('pop', a + .2, .6); sfx('drop', a + 1.0, .35); sfx('ding', a + 2.6, .35); });
    sfx('sparkle', X.req + 1, .5); sfx('sparkle', X.purpose2 + .3, .5); sfx('success', X.mis + .3, .4);
    const phases = [[tE, X.eis, X.tps], [tT, X.tps, X.focus], [tD, X.dss, X.req]];
    sc.draws.push(t => {
      tf(head, { ...life(t, X.same, 1e9, { from: .5, dy: -30 }), y: bob(t, 0, 3, 1.3) });
      // phase 1
      const f4o = 1 - P(t, X.eis - .2, .3);
      SHOW(four, t < X.eis + .2);
      four.querySelectorAll('.f4').forEach((c, i) => { const l = life(t, X.same + .3 + i * .2, 1e9, { from: .4, dy: 60, el: true, d: .8 }); tf(c, { ...l, o: l.o * f4o, y: l.y + bob(t, i, 5, 1.4) }); });
      four.querySelector('.brk path').setAttribute('stroke-dashoffset', 1000 * (1 - E.out(P(t, X.same2, .8))));
      four.querySelector('.brk').style.opacity = f4o;
      tf(four.querySelector('.f4t'), { ...life(t, X.same2 + .3, 1e9, { from: .7, dy: 30 }), o: life(t, X.same2 + .3).o * f4o });
      // distractor phases
      phases.forEach(([p, a, b]) => {
        const on = t > a - .3 && t < b + .3;
        SHOW(p.el, on); if (!on) return;
        const fo = P(t, b - .25, .3);
        tf(p.tk, { ...life(t, a + .05, 1e9, { from: .6, dy: 30 }), o: life(t, a + .05).o * (1 - fo) });
        tf(p.il.el, { ...life(t, a + .5, 1e9, { from: .85, dy: 30 }), o: life(t, a + .5).o * (1 - fo) });
        p.il.draw(t - a - .6);
        tf(p.tr, { ...life(t, a + 2.4, 1e9, { from: .5, dy: 30 }), o: life(t, a + 2.4).o * (1 - fo) });
        if (p.ts) tf(p.ts, { ...life(t, a + 3.0, 1e9, { from: .6, dy: 20 }), o: life(t, a + 3.0).o * (1 - fo) });
      });
      // EIS distractor: return to the real station supervisor
      const so = P(t, X.eis + 2.8, .4) * (1 - P(t, X.tps - .3, .3));
      supE.place({ o: so, y: 1760 + (1 - E.out(P(t, X.eis + 2.8, .5))) * 80 });
      supE.pose({ expr: 'smile', turn: .4, lookX: .6, armR: [30 + Math.sin(t * 4) * 6, 70] }, t);
      // focus
      const fOn = t > X.focus - .3 && t < X.dss + .3; SHOW(focus, fOn);
      if (fOn) {
        const fo = P(t, X.dss - .25, .3);
        tf(focus, { o: clamp(P(t, X.focus - .2, .3)) * (1 - fo) });
        tf(focus.querySelector('.fq'), life(t, X.focus + .1, 1e9, { from: .85, dy: 40 }));
        hl.forEach((s, i) => s.style.backgroundSize = `${100 * E.out(P(t, X.focus + 1.0 + i * .8, .6))}% 100%`);
        const mp = [[300, 700], [300, 780], [320, 860], [380, 940]];
        const k = clamp((t - X.focus - .6) / 2.6) * 3, ki = Math.min(2, Math.floor(k)), kf = E.inOut(k - ki);
        tf(mag, { x: lerp(mp[ki][0], mp[ki + 1][0], kf) + 120, y: lerp(mp[ki][1], mp[ki + 1][1], kf) - 20, o: clamp(P(t, X.focus + .5, .3)), r: Math.sin(t * 2) * 6 });
      }
      // requirement
      const rOn = t > X.req - .3 && t < X.purpose + .3; SHOW(req, rOn);
      if (rOn) {
        const fo = P(t, X.purpose - .25, .3);
        tf(req, { o: clamp(P(t, X.req - .2, .3)) * (1 - fo) });
        req.querySelector('.rkt').style.backgroundSize = `${100 * E.out(P(t, X.req + 1.6, .8))}% 100%`;
        tf(req.querySelector('.rk'), { s: 1 + .06 * Math.sin(Math.PI * P(t, X.req + 1.6, .6)) });
        reqIll.draw(t - X.req - 2.2);
      }
      const pOn = t > X.purpose - .3 && t < X.mis + .3; SHOW(pur, pOn);
      if (pOn) {
        const fo = P(t, X.mis - .25, .3);
        tf(pur, { o: clamp(P(t, X.purpose - .2, .3)) * (1 - fo) });
        pur.querySelector('.pkt').style.backgroundSize = `${100 * E.out(P(t, X.purpose2 + .2, .8))}% 100%`;
        pus.forEach((p, i) => tf(p, life(t, X.purpose2 + .6 + i * .35, 1e9, { from: .5, dy: 40, el: true, d: .8 })));
      }
      SHOW(conc, t > X.mis - .3);
      tf(conc.firstElementChild, life(t, X.mis, 1e9, { from: .5, dy: 40, el: true, d: .9 }));
    });
  }

  // ================================================================ S5 — QUIZ + COUNTDOWN + REVEAL (05_quiz.mp3, 150 silent frames, 06_answer.mp3 start)
  const QEND = A.ans.name - .1;
  {
    const sc = scene(seg('quiz').a, QEND, .4);
    const board = window.QUIZ.QuizBoard(sc.cam, window.BEATS);
    sc.draws.push(t => board.draw(t));
    mark('cd_start', CD.a); mark('cd_end', CD.b);
  }

  // ================================================================ S6 — ANSWER EXPLANATION (06_answer.mp3)
  {
    const N = A.ans, sg = seg('ans');
    const sc = scene(QEND, sg.b, .5);
    // 07B: full name
    const nm = add(sc, h(`<div class="gl acc" style="left:190px;top:420px;width:700px;height:760px;border-radius:48px">
      <div class="ess" style="position:absolute;left:30px;top:36px;width:640px;display:flex;justify-content:center"><div class="chip" style="font-size:32px;color:#15803D;box-shadow:0 0 0 3px ${OK}">${ICON.check(OK, 34)}คำตอบ ข้อ ข.</div></div>
      <div style="position:absolute;left:0;top:130px;width:700px;display:flex;justify-content:center">${iconTile('MIS', 140)}</div>
      <div class="ess abbr" style="position:absolute;left:30px;top:300px;width:640px;text-align:center;font-size:170px;line-height:1">MIS</div>
      <div class="ess" style="position:absolute;left:30px;top:500px;width:640px;text-align:center;font-weight:700;font-size:38px;color:var(--ink2)">Management Information System</div>
      <div class="ess" style="position:absolute;left:30px;top:570px;width:640px;text-align:center;font-weight:800;font-size:46px;color:${OD}">ระบบสารสนเทศเพื่อการจัดการ</div>
      <div class="bar-acc" style="position:absolute;left:250px;top:660px;width:200px"></div></div>`));
    // 07C: why
    const whyT = add(sc, txt(`ทำไมต้อง <span style="color:${O}">MIS?</span>`, { y: 420, size: 62 }));
    const whyS = add(sc, txt(`นำข้อมูลที่มีอยู่แล้ว มาสรุปเป็นรายงาน<br>เพื่อใช้<span style="color:${O}">บริหารงานตามปกติ</span>`, { y: 520, size: 38, weight: 700, lh: 1.45 }));
    const df = DataFlow3(sc.cam, { top: 720 });
    const whyC = add(sc, chipRow(`${ICON.cal(38, O)}รายงานรายเดือน = งานประจำของการบริหาร`, 1080, 'chip', 30));
    // 07D–F: comparisons
    const cmp = (k, ill, rule, line) => {
      const el = add(sc, h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
        <div class="ess ch" style="position:absolute;left:220px;width:640px;top:410px;display:flex;align-items:center;justify-content:center;gap:20px">${iconTile(k, 100)}<div class="ttl" style="font-size:54px">${rule}</div></div>
        <div class="ill" style="position:absolute;left:220px;top:560px;width:640px;height:420px"></div>
        <div class="ess cl" style="position:absolute;left:220px;width:640px;top:1010px;text-align:center;font-weight:700;font-size:38px;color:${INK};line-height:1.45">${line}</div>
        <div class="ess cv" style="position:absolute;left:220px;width:640px;top:1150px;display:flex;justify-content:center"><div class="chip" style="font-size:30px">${ICONS.MIS(36)}ต่างจาก MIS ที่เน้นสรุปรายงาน</div></div></div>`));
      const il = ILL[ill](); el.querySelector('.ill').appendChild(il.el);
      return { el, il, ch: el.querySelector('.ch'), cl: el.querySelector('.cl'), cv: el.querySelector('.cv') };
    };
    const cT = cmp('TPS', 'TPS', `TPS = <span class="k">บันทึกรายการ</span>`, `เน้นบันทึกและประมวลผล<br>รายการประจำวันที่เกิดขึ้น`);
    const cD = cmp('DSS', 'DSS', `DSS = <span class="k">ช่วยตัดสินใจ</span>`, `เน้นวิเคราะห์ข้อมูล<br>เพื่อสนับสนุนการตัดสินใจ`);
    const cE = cmp('EIS', 'EIS', `EIS = <span class="k">ภาพรวมผู้บริหาร</span>`, `เน้นข้อมูลภาพรวม<br>สำหรับผู้บริหารระดับสูง`);
    cD.ch.querySelector('.ttl').style.fontSize = '50px'; cE.ch.querySelector('.ttl').style.fontSize = '44px';
    // 07G: memory card
    const mem = rows4(sc.cam, { top: 400, memKey: 'mem7', title: 'จำง่าย ๆ', arrow: '→', rowH: 200 });
    // sounds
    sfx('whoosh', QEND - .1, .5); sfx('sparkle', N.name + .3, .6);
    sfx('whoosh', N.why - .25, .5); [0, .8, 1.6].forEach(d => sfx('pop', N.why + .3 + d, .6)); sfx('ding', N.why + 2.4, .4);
    [N.tps, N.dss, N.eis].forEach(a => { sfx('whoosh', a - .25, .5); sfx('pop', a + .1, .6); });
    for (let i = 0; i < 6; i++) sfx('pop', N.tps + 1.1 + i * .55, .3);
    sfx('whoosh', N.sum - .25, .5); [N.m1, N.m2, N.m3, N.m4].forEach(a => sfx('pop', a, .7)); sfx('success', N.m4 + 1.6, .45);
    const cmps = [[cT, N.tps, N.dss], [cD, N.dss, N.eis], [cE, N.eis, N.sum]];
    sc.draws.push(t => {
      const nmo = 1 - P(t, N.why - .25, .3);
      SHOW(nm, t < N.why + .1);
      tf(nm, { ...life(t, N.name - .05, 1e9, { from: .6, dy: 50, el: true, d: .9 }), o: life(t, N.name - .05).o * nmo });
      const wOn = t > N.why - .3 && t < N.tps + .3, wo = 1 - P(t, N.tps - .25, .3);
      [whyT, whyS, whyC].forEach((e, i) => { SHOW(e, wOn); const l = life(t, N.why + [0, .3, 2.6][i], 1e9, { from: .6, dy: 30 }); tf(e, { ...l, o: l.o * wo }); });
      df.draw(t, N.why + .4, N.tps - .3, [0, .9, 1.8]);
      cmps.forEach(([c, a, b]) => {
        const on = t > a - .3 && t < b + .3; SHOW(c.el, on); if (!on) return;
        const fo = P(t, b - .25, .3);
        const l = life(t, a, 1e9, { from: .6, dy: 30 });
        tf(c.ch, { ...l, o: l.o * (1 - fo) });
        tf(c.il.el, { ...life(t, a + .3, 1e9, { from: .85, dy: 30 }), o: life(t, a + .3).o * (1 - fo) });
        c.il.draw(t - a - .4);
        tf(c.cl, { ...life(t, a + 1.0, 1e9, { from: .7, dy: 20 }), o: life(t, a + 1.0).o * (1 - fo) });
        tf(c.cv, { ...life(t, a + 2.6, 1e9, { from: .7, dy: 20 }), o: life(t, a + 2.6).o * (1 - fo) });
      });
      mem.draw(t, N.sum, { rowAt: [N.m1, N.m2, N.m3, N.m4], hi: 1, hiAt: N.m2 });
    });
  }

  // ================================================================ S7 — NAISIBPRO ENDING (07_promotion.mp3)
  {
    const R = A.promo, sg = seg('promo');
    const sc = scene(sg.a, END + 1, .6);
    // engagement
    const cq = add(sc, txt(`คุณตอบถูก<span style="color:${O}">ข้อ ข.</span> ไหม?`, { y: 420, size: 62 }));
    const cbox = add(sc, h(`<div class="gl acc" style="left:190px;top:580px;width:700px;height:520px;border-radius:44px">
      <div style="position:absolute;left:30px;top:30px;width:640px;display:flex;align-items:center;gap:14px;font-weight:800;font-size:32px;color:${INK}"><svg width="44" height="44" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/></svg>ความคิดเห็น</div>
      ${[['ตอบ ข. MIS ครับ', 'ถูก!'], ['MIS = สรุปรายงาน', 'จำได้แล้ว']].map(([a, b], i) => `<div class="cm" style="position:absolute;left:30px;top:${110 + i * 130}px;width:640px;display:flex;align-items:center;gap:16px">
        <div style="flex:0 0 76px;height:76px;border-radius:50%;background:linear-gradient(160deg,${i ? '#B8DEFC' : '#F7C6DC'},#D9CDF5)"></div>
        <div class="ess" style="padding:14px 22px;border-radius:26px;background:#fff;box-shadow:0 4px 12px rgba(120,96,170,.14);font-weight:700;font-size:30px;color:${INK}">${a} <span style="color:${O}">${b}</span></div></div>`).join('')}
      <div style="position:absolute;left:30px;top:390px;width:640px;height:90px;border-radius:45px;background:#fff;box-shadow:0 0 0 3px rgba(168,95,186,.5);display:flex;align-items:center;padding:0 30px;font-weight:600;font-size:32px;color:var(--ink2)"><span class="typed"></span><span class="caret" style="display:inline-block;width:3px;height:38px;background:${O};margin-left:4px"></span>
        <div style="margin-left:auto;width:62px;height:62px;border-radius:50%;background:${O};display:grid;place-items:center"><svg width="30" height="30" viewBox="0 0 24 24"><path d="M3 12l18-9-6 18-3-7z" fill="#fff"/></svg></div></div></div>`));
    const cms = [...cbox.querySelectorAll('.cm')], typed = cbox.querySelector('.typed'), caret = cbox.querySelector('.caret');
    // recap
    const rcT = add(sc, txt(`ต้องแยก<span style="color:${O}">หน้าที่</span><br>ของแต่ละระบบให้ถูก`, { y: 400, size: 46 }));
    const rc = rows4(sc.cam, { top: 540, memKey: 'mem', rowH: 180 });
    // brand
    const logo = add(sc, img(`${BASE}brand/logo.png`, 500, 290, 420));
    const word = add(sc, h(`<div class="ess" style="position:absolute;left:220px;width:640px;top:960px;text-align:center"><div style="font-weight:800;font-size:110px;line-height:1.05;background:linear-gradient(90deg,#86449E,#A85FBA 50%,#6FA8E8);-webkit-background-clip:text;background-clip:text;color:transparent">NaiSibPro</div><div class="ttl" style="font-size:52px;margin-top:6px">นายสิบโปร</div></div>`));
    const mascP = add(sc, img(`${BASE}brand/mascot_pose.png`, 250, 800, 1300));
    // promo
    const poster = add(sc, h(`<div style="position:absolute;left:390px;top:380px;width:300px;height:533px;border-radius:26px;overflow:hidden;box-shadow:0 20px 44px rgba(120,96,170,.3),0 0 0 6px #fff"><img src="${BASE}brand/poster.jpg" style="width:300px;height:533px;display:block"></div>`));
    const big = add(sc, txt(`<span class="pn">10,000</span>+`, { y: 940, size: 120, color: OD, lh: 1 }));
    const bigT = add(sc, txt(`ข้อสอบมากกว่า<span style="color:${O}">หมื่นข้อ</span>`, { y: 1075, size: 50 }));
    const wk = add(sc, chipRow(`${ICON.cal(40, '#fff')}อัปเดตทุกสัปดาห์`, 1170, 'chip solid', 40));
    // CTA
    const ctaT = add(sc, txt(`กดไลก์ · กดแชร์ · กดติดตาม`, { y: 470, size: 48 }));
    const btns = [['LIKE', `<svg width="70" height="70" viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#fff"/></svg>`], ['SHARE', `<svg width="70" height="70" viewBox="0 0 24 24"><path d="M14 4l7 7-7 7v-4c-5 0-8 1.5-11 5 1-5 4-9 11-10z" fill="#fff"/></svg>`], ['FOLLOW', `<svg width="70" height="70" viewBox="0 0 24 24"><circle cx="10" cy="8" r="4" fill="#fff"/><path d="M2 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5zM19 7v6M16 10h6" fill="#fff" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`]]
      .map(([l, s], i) => add(sc, h(`<div class="ess" style="position:absolute;left:${220 + i * 220}px;top:620px;width:200px;height:260px;border-radius:40px;background:linear-gradient(160deg,#C58AD3,${O});box-shadow:0 16px 34px rgba(168,95,186,.35),inset 0 4px 0 rgba(255,255,255,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">${s}<div style="font-weight:800;font-size:40px;color:#fff;letter-spacing:1px">${l}</div></div>`)));
    const hand = add(sc, h(`<div style="position:absolute;left:0;top:0">${ICON.hand(110)}</div>`));
    const ctaLine = add(sc, txt(`LIKE · SHARE · FOLLOW`, { y: 960, size: 52, color: OD, extra: 'letter-spacing:2px' }));
    // end card
    const ec = add(sc, h(`<div style="position:absolute;inset:0">
      <img class="ecl" src="${BASE}brand/logo.png" style="position:absolute;left:300px;top:390px;width:480px">
      <div class="ess ecw" style="position:absolute;left:220px;width:640px;top:920px;text-align:center"><div style="font-weight:800;font-size:110px;line-height:1.05;background:linear-gradient(90deg,#86449E,#A85FBA 50%,#6FA8E8);-webkit-background-clip:text;background-clip:text;color:transparent">NaiSibPro</div><div class="ttl" style="font-size:40px;white-space:nowrap">นายสิบโปร · ติวสอบนายสิบตำรวจ</div></div>
      <div class="ess ecc" style="position:absolute;left:220px;width:640px;top:1180px;display:flex;justify-content:center"><div class="chip solid" style="font-size:40px;padding:14px 40px;letter-spacing:1px">LIKE · SHARE · FOLLOW</div></div></div>`));
    const ecConf = NSP.buildConfetti(ec, 46, 540, 700);
    ec.querySelectorAll('.conf').forEach((c, i) => c.style.background = ['#A85FBA', '#B8DEFC', '#F7C6DC', '#D9CDF5', '#FFFFFF'][i % 5]);
    // sounds
    sfx('pop', R.comment + .2, .6); sfx('msg', R.comment + .9, .7); sfx('msg', R.comment + 1.6, .7);
    for (let i = 0; i < 8; i++) sfx('type', R.comment + 2.0 + i * .12, .6);
    sfx('whoosh', R.recap - .25, .5); [0, 1, 2, 3].forEach(i => sfx('pop', R.recap + .3 + i * .3, .5));
    sfx('whoosh', R.brand - .25, .6); sfx('sparkle', R.brand + .2, .8); sfx('riser', R.promo - .9, .4);
    for (let i = 0; i < 6; i++) sfx('coin', R.promo + .3 + i * .15, .35); sfx('ding', R.weekly + .1, .5);
    sfx('whoosh', R.cta - .25, .5); [R.cta + .4, R.cta + 1.3, R.cta2 + .9].forEach(a => { sfx('click', a, .8); sfx('pop', a + .05, .6); });
    sfx('whoosh', R.bye - .2, .6); sfx('success', R.bye + .3, .5); sfx('sparkle', R.bye + .5, .7);
    mark('endcard', R.bye);
    const ph = (t, a, b) => ({ on: t > a - .3 && t < b + .35, fo: P(t, b - .2, .3) });
    sc.draws.push(t => {
      // engagement
      let p = ph(t, R.comment, R.recap);
      [cq, cbox].forEach((e, i) => { SHOW(e, p.on); const l = life(t, R.comment + i * .2, 1e9, { from: .6, dy: 40 }); tf(e, { ...l, o: l.o * (1 - p.fo) }); });
      cms.forEach((c, i) => tf(c, life(t, R.comment + .8 + i * .7, 1e9, { from: .6, dy: 20 })));
      const msg = 'ข้อ ข. MIS!'; typed.textContent = msg.slice(0, Math.floor(clamp((t - R.comment - 2.0) / 1.0) * msg.length)) || (t < R.comment + 2 ? 'เขียนความคิดเห็น…' : '');
      caret.style.opacity = Math.sin(t * 9) > 0 ? 1 : 0;
      // recap
      p = ph(t, R.recap, R.brand);
      SHOW(rcT, p.on); tf(rcT, { ...life(t, R.recap, 1e9, { from: .6, dy: 30 }), o: life(t, R.recap).o * (1 - p.fo) });
      rc.draw(t, R.recap + .2, { b: R.brand - .2 });
      // brand
      p = ph(t, R.brand, R.promo);
      [logo, word, mascP].forEach((e, i) => { SHOW(e, p.on); const l = life(t, R.brand + i * .25, 1e9, { from: .3, dy: 60, el: i === 0, d: i === 0 ? 1 : .6 }); tf(e, { ...l, o: l.o * (1 - p.fo), y: l.y + bob(t, i, 6, 1.5) }); });
      // promo
      p = ph(t, R.promo, R.cta);
      [poster, big, bigT, wk].forEach((e, i) => { SHOW(e, p.on); const a = [R.promo, R.promo + .2, R.promo + .5, R.weekly][i]; const l = life(t, a, 1e9, { from: .5, dy: 40 }); tf(e, { ...l, o: l.o * (1 - p.fo), r: i === 0 ? Math.sin(t * 1.2) * 2 : 0 }); });
      big.querySelector('.pn').textContent = (Math.round(10000 * E.out(P(t, R.promo + .3, 1.4)) / 100) * 100).toLocaleString('en-US');
      // CTA
      p = ph(t, R.cta, R.bye);
      const taps = [R.cta + .4, R.cta + 1.3, R.cta2 + .9];
      [ctaT, ctaLine].forEach((e, i) => { SHOW(e, p.on); const l = life(t, R.cta + i * 1.2, 1e9, { from: .6, dy: 30 }); tf(e, { ...l, o: l.o * (1 - p.fo) }); });
      btns.forEach((b, i) => { SHOW(b, p.on); const l = life(t, R.cta + .1 + i * .15, 1e9, { from: .4, dy: 60, el: true, d: .8 }); tf(b, { ...l, o: l.o * (1 - p.fo), s: l.s * (1 - .1 * NSP.pressDepth(t, [taps[i]])) * (1 + .05 * Math.sin(Math.PI * P(t, taps[i] + .1, .4))) }); });
      let hx = 900, hy = 1200, ho = 0;
      if (t > R.cta && t < R.bye) {
        const k = t < taps[0] ? 0 : t < taps[1] ? 1 : 2, from = k ? taps[k - 1] : R.cta, mv = E.inOut(P(t, from + .1, Math.max(.2, taps[k] - from - .25)));
        const px = k ? 220 + (k - 1) * 220 + 110 : 900, py = k ? 800 : 1200;
        hx = lerp(px, 220 + k * 220 + 110, mv); hy = lerp(py, 800, mv); ho = clamp((t - R.cta) * 4) * (1 - P(t, R.bye - .3, .25));
      }
      tf(hand, { x: hx - 30, y: hy, o: ho, s: 1 - .15 * NSP.pressDepth(t, taps) });
      // end card
      const ue = t - R.bye;
      SHOW(ec, ue > -.05);
      tf(ec.querySelector('.ecl'), { ...life(ue, 0, 1e9, { from: .3, dy: 0, el: true, d: 1 }), y: bob(ue, 0, 8, 1.6), r: Math.sin(ue * 1.8) * 2 });
      tf(ec.querySelector('.ecw'), life(ue, .3, 1e9, { from: .6, dy: 40 }));
      const cc = life(ue, .6, 1e9, { from: .6, dy: 40 }); tf(ec.querySelector('.ecc'), { ...cc, s: cc.s * (1 + .04 * Math.sin(ue * 5)) });
      NSP.drawConfetti(ecConf, t, R.bye + .35, 2.6);
    });
  }

  // ================================================================ background, transitions, start
  const bg = window.GRAD.SeamlessPastelBackground(stage);
  const cuts = [seg('story').a, ...window.__storyCuts, seg('know').a, seg('expl').a, seg('quiz').a, QEND, seg('promo').a];
  const soft = window.GRAD.SoftTransition(stage, cuts);
  NSP.start({ scenes, wipes: [], ep: 'EP.66', brand: { showAt: .6, hideAt: A.promo.brand - .3 } });
  const base = window.renderAt;
  window.renderAt = function (t) {
    const sc = scenes.find(s => t >= s.a && t < s.b) || scenes[scenes.length - 1];
    bg.draw(t, sc.mood);
    base(t);
    scenes.forEach(x => { if (x.el.style.display !== 'none') x.el.style.transform = `scale(${1 + .008 * clamp((t - x.a) / Math.max(1, x.b - x.a))})`; });
    soft.draw(t);
  };
  window.EP66 = { scenes, cuts, A, CD, END };
})();
