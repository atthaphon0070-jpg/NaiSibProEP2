// NaiSibPro EP.66 — information-system content + the InformationSystemComparison component.
// One visual language for all four systems (same card, type, accent); systems differ by icon and animation.
// All numbers are fictional teaching data.
(function () {
  const { clamp, lerp, E, P, tf, life, h, bob } = window.NSP;

  const SYS = [
    { k: 'TPS', en: 'Transaction Processing System', th: 'ระบบประมวลผลรายการ', mem: 'บันทึกรายการ', memLong: 'บันทึกรายการประจำวัน', mem7: 'เก็บรายการ' },
    { k: 'MIS', en: 'Management Information System', th: 'ระบบสารสนเทศเพื่อการจัดการ', mem: 'สรุปรายงาน', memLong: 'สรุปรายงานเพื่อการจัดการ', mem7: 'สรุปรายงาน' },
    { k: 'DSS', en: 'Decision Support System', th: 'ระบบสนับสนุนการตัดสินใจ', mem: 'ช่วยตัดสินใจ', memLong: 'วิเคราะห์ทางเลือก', mem7: 'ช่วยตัดสินใจ' },
    { k: 'EIS', en: 'Executive Information System', th: 'ระบบสารสนเทศสำหรับผู้บริหารระดับสูง', mem: 'ภาพรวมผู้บริหาร', memLong: 'ข้อมูลภาพรวมระดับผู้บริหาร', mem7: 'ภาพรวมผู้บริหาร' },
  ];
  const O = '#A85FBA', OD = '#86449E', INK = '#26364F';
  const ICONS = {
    TPS: (s = 64, c = O) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect x="3" y="3" width="14" height="18" rx="2.5" fill="none" stroke="${c}" stroke-width="2"/><path d="M6.5 8h7M6.5 12h7M6.5 16h4" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="18.5" cy="17.5" r="4.5" fill="${c}"/><path d="M18.5 15.3v4.4M16.3 17.5h4.4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    MIS: (s = 64, c = O) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5 2.5h10l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 20V4A1.5 1.5 0 0 1 5.5 2.5z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M8 18v-3M11.5 18v-6M15 18v-4.5" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><path d="M7.5 7.5h5" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`,
    DSS: (s = 64, c = O) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 21V12M12 12L5 5M12 12l7-7" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><rect x="1.5" y="1.5" width="7" height="6" rx="1.6" fill="${c}"/><rect x="15.5" y="1.5" width="7" height="6" rx="1.6" fill="none" stroke="${c}" stroke-width="2"/><text x="5" y="6.4" font-size="5" font-weight="800" text-anchor="middle" fill="#fff" font-family="Prompt">A</text><text x="19" y="6.4" font-size="5" font-weight="800" text-anchor="middle" fill="${c}" font-family="Prompt">B</text><circle cx="12" cy="13" r="2.4" fill="${c}"/></svg>`,
    EIS: (s = 64, c = O) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2.5" fill="none" stroke="${c}" stroke-width="2"/><path d="M5 13l3.5-3.5 3 2.5L17 6.5" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 21h6M12 17v4" stroke="${c}" stroke-width="2" stroke-linecap="round"/><path d="M18.5 2.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z" fill="${c}"/></svg>`,
  };
  const iconTile = (k, s = 96) => `<div style="width:${s}px;height:${s}px;border-radius:${s * .3}px;background:linear-gradient(160deg,#FFFFFF,#F1E6F7);box-shadow:0 8px 18px rgba(120,96,170,.18),0 0 0 3px rgba(168,95,186,.3);display:grid;place-items:center">${ICONS[k](s * .62)}</div>`;

  // ------------------------------------------------------------ illustrations (640 × 420 boxes)
  // each returns { el, draw(u) } where u = seconds since the illustration started
  const REC = ['แจ้งเอกสารหาย', 'อุบัติเหตุจราจร', 'ทะเลาะวิวาท', 'ทรัพย์สินสูญหาย', 'ฉ้อโกงออนไลน์', 'แจ้งเหตุรบกวน'];
  function illTPS() {
    const el = h(`<div style="position:absolute;width:640px;height:420px">
      <div class="gl" style="left:0;top:0;width:400px;height:420px;border-radius:30px;overflow:hidden">
        <div style="height:64px;background:linear-gradient(90deg,${O},#C58AD3);color:#fff;font-weight:700;font-size:28px;display:flex;align-items:center;gap:12px;padding:0 22px">${ICONS.TPS(36, '#fff')}บันทึกรายการประจำวัน</div>
        <div class="rows" style="position:relative;height:356px"></div></div>
      <svg width="200" height="260" viewBox="0 0 200 260" style="position:absolute;left:440px;top:100px;overflow:visible">
        <ellipse cx="100" cy="40" rx="90" ry="30" fill="#E9D4F2"/><path d="M10 40 V210 A90 30 0 0 0 190 210 V40" fill="#F3EAF8"/>
        <path d="M10 100 A90 30 0 0 0 190 100 M10 160 A90 30 0 0 0 190 160" stroke="#D9CDF5" stroke-width="6" fill="none"/>
        <ellipse cx="100" cy="40" rx="90" ry="30" fill="none" stroke="${O}" stroke-width="5"/><path d="M10 40 V210 A90 30 0 0 0 190 210 V40" fill="none" stroke="${O}" stroke-width="5"/></svg>
      <div class="cnt" style="position:absolute;left:440px;top:20px;width:200px;text-align:center;font-weight:800;font-size:56px;color:${OD}">0</div>
      <div style="position:absolute;left:440px;top:370px;width:200px;text-align:center;font-weight:600;font-size:24px;color:var(--ink2)">รายการสะสม</div></div>`);
    const rows = el.querySelector('.rows'), cnt = el.querySelector('.cnt');
    const R = REC.map((r, i) => { const e = h(`<div style="position:absolute;left:18px;width:364px;height:62px;border-radius:16px;background:#fff;box-shadow:0 4px 10px rgba(120,96,170,.12);display:flex;align-items:center;gap:12px;padding:0 14px;font-weight:600;font-size:24px;color:${INK}"><span style="font-weight:800;color:${O}">${String(i + 1).padStart(3, '0')}</span>${r}</div>`); rows.appendChild(e); return e; });
    return {
      el, draw(u) {
        R.forEach((e, i) => {
          const a = .3 + i * .55, p = E.out(P(u, a, .45));
          const slot = Math.max(0, Math.floor((u - .3) / .55) - i);                 // older rows move down
          const fly = P(u, a + 2.2, .5);                                           // later they fly into the database
          tf(e, { x: lerp(-60, 0, p) + E.in(fly) * 360, y: 14 + Math.min(slot, 4) * 68 - E.in(fly) * 40, s: 1 - .5 * E.in(fly), o: p * (1 - fly) });
        });
        cnt.textContent = Math.floor(clamp((u - 2.5) / 3.3) * 6);
      },
    };
  }
  function illMIS() {
    const el = h(`<div style="position:absolute;width:640px;height:420px">
      <div class="src" style="position:absolute;left:0;top:40px;width:200px;height:340px"></div>
      <svg width="120" height="80" viewBox="0 0 120 80" style="position:absolute;left:204px;top:170px"><path class="ar" d="M8 40 H100 M80 18 L104 40 L80 62" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="200" stroke-dashoffset="200"/></svg>
      <div class="gl rep" style="left:330px;top:0;width:310px;height:420px;border-radius:28px;overflow:hidden">
        <div style="height:70px;background:linear-gradient(90deg,${O},#C58AD3);color:#fff;font-weight:700;font-size:26px;display:grid;place-items:center">รายงานจำนวนคดีรายเดือน</div>
        <div style="padding:16px 22px 0;font-weight:800;font-size:52px;color:${INK}"><span class="tot">0</span><span style="font-size:26px;font-weight:600;color:var(--ink2)"> เรื่อง</span></div>
        <div style="display:flex;align-items:flex-end;gap:14px;height:170px;padding:10px 22px 0">${[.9, .62, .48, .34, .22].map((v, i) => `<div class="mb" style="flex:1;height:${v * 100}%;border-radius:10px 10px 4px 4px;transform-origin:bottom;background:${i ? '#D9CDF5' : O}"></div>`).join('')}</div>
        <div style="margin:12px 22px 0;height:4px;border-radius:2px;background:#EEE8F6"></div>
        <div style="padding:10px 22px;font-weight:600;font-size:20px;color:var(--ink2)">ข้อมูลสมมติเพื่อการเรียนรู้</div></div></div>`);
    const src = el.querySelector('.src');
    const chips = [...Array(6)].map((_, i) => { const e = h(`<div style="position:absolute;left:10px;width:180px;height:44px;border-radius:12px;background:#fff;box-shadow:0 4px 10px rgba(120,96,170,.14);display:flex;align-items:center;gap:8px;padding:0 10px;font-weight:700;font-size:20px;color:${O}">${String(i + 1).padStart(3, '0')}<div style="flex:1;height:10px;border-radius:5px;background:#EEE8F6"></div></div>`); src.appendChild(e); return e; });
    const lab = h(`<div style="position:absolute;left:0;top:-36px;width:200px;text-align:center;font-weight:700;font-size:24px;color:var(--ink2)">ข้อมูลประจำวัน</div>`); src.appendChild(lab);
    return {
      el, draw(u) {
        chips.forEach((c, i) => { const l = life(u, .1 + i * .12, 1e9, { from: .6, dy: 20, d: .4 }); const m = E.inOut(P(u, 1.6 + i * .1, .7)); tf(c, { ...l, x: m * 380, y: i * 54 + m * (130 - i * 54), s: l.s * (1 - .7 * m), o: l.o * (1 - P(u, 2.1 + i * .1, .2)) }); });
        el.querySelector('.ar').setAttribute('stroke-dashoffset', 200 * (1 - E.out(P(u, 1.2, .6))));
        const rp = life(u, 1.9, 1e9, { from: .7, dy: 30, d: .6 }); tf(el.querySelector('.rep'), rp);
        el.querySelectorAll('.mb').forEach((b, i) => b.style.transform = `scaleY(${E.back(P(u, 2.4 + i * .12, .6))})`);
        el.querySelector('.tot').textContent = Math.round(248 * E.out(P(u, 2.4, 1.4)));
      },
    };
  }
  function illDSS() {
    const plan = (n, t1, vals, x) => `<div class="gl pl" style="left:${x}px;top:10px;width:290px;height:300px;border-radius:28px;padding:22px">
        <div style="display:flex;align-items:center;gap:12px;font-weight:800;font-size:34px;color:${INK}"><div style="width:52px;height:52px;border-radius:16px;background:${n === 'A' ? O : '#fff'};color:${n === 'A' ? '#fff' : O};box-shadow:0 0 0 3px ${O};display:grid;place-items:center">${n}</div>แผน ${n}</div>
        <div style="font-weight:600;font-size:22px;color:var(--ink2);margin-top:8px">${t1}</div>
        ${['ความคุ้มค่า', 'ความเร็ว', 'กำลังพล'].map((l, i) => `<div style="margin-top:14px;font-weight:600;font-size:20px;color:var(--ink2)">${l}</div><div style="height:16px;border-radius:8px;background:#EEE8F6;margin-top:4px"><div class="db" data-v="${vals[i]}" style="height:16px;border-radius:8px;width:0;background:${n === 'A' ? O : '#C9B4E0'}"></div></div>`).join('')}</div>`;
    const el = h(`<div style="position:absolute;width:640px;height:420px">
      ${plan('A', 'จัดกำลังตามช่วงเวลา', [.78, .62, .7], 0)}${plan('B', 'จัดกำลังตามพื้นที่', [.55, .74, .5], 350)}
      <div class="vs" style="position:absolute;left:286px;top:120px;width:68px;height:68px;border-radius:50%;background:#fff;box-shadow:0 6px 14px rgba(120,96,170,.2);display:grid;place-items:center;font-weight:800;font-size:26px;color:${O}">VS</div>
      <div class="rec" style="position:absolute;left:70px;top:336px;width:500px;height:76px;border-radius:38px;background:#fff;box-shadow:0 8px 20px rgba(120,96,170,.2),0 0 0 4px ${O};display:flex;align-items:center;justify-content:center;gap:14px;font-weight:700;font-size:28px;color:${OD}">${ICONS.DSS(44)}วิเคราะห์เพื่อช่วยตัดสินใจ</div></div>`);
    return {
      el, draw(u) {
        el.querySelectorAll('.pl').forEach((p, i) => tf(p, life(u, .1 + i * .3, 1e9, { from: .6, dy: 40 })));
        el.querySelectorAll('.db').forEach((b, i) => b.style.width = (+b.dataset.v * 100 * E.out(P(u, .8 + (i % 3) * .2 + (i > 2 ? .3 : 0), .8))) + '%');
        tf(el.querySelector('.vs'), { ...life(u, .6, 1e9, { el: true, d: .8 }), r: Math.sin(u * 2) * 6 });
        tf(el.querySelector('.rec'), life(u, 2.2, 1e9, { from: .7, dy: 30 }));
      },
    };
  }
  function illEIS() {
    const el = h(`<div style="position:absolute;width:640px;height:420px">
      <div class="gl dash" style="left:0;top:0;width:640px;height:420px;border-radius:30px;overflow:hidden;background:linear-gradient(170deg,#3B3F63,#4B3F6E)">
        <div style="display:flex;align-items:center;gap:12px;padding:18px 24px;color:#fff;font-weight:700;font-size:26px">${ICONS.EIS(36, '#E9D4F2')}แดชบอร์ดผู้บริหารระดับสูง</div>
        <div style="display:flex;gap:14px;padding:0 24px">${[['ภาพรวมทั้งภาค', '96%'], ['แนวโน้ม', '+4%'], ['เป้าหมายปี', '82%']].map(([l, v]) => `<div class="kpi" style="flex:1;height:110px;border-radius:20px;background:rgba(255,255,255,.12);padding:12px 14px"><div style="font-weight:600;font-size:19px;color:#D9CDF5">${l}</div><div style="font-weight:800;font-size:42px;color:#fff">${v}</div></div>`).join('')}</div>
        <svg width="592" height="200" viewBox="0 0 592 200" style="position:absolute;left:24px;top:200px">
          ${[50, 100, 150].map(y => `<path d="M0 ${y} H592" stroke="rgba(255,255,255,.12)" stroke-width="2"/>`).join('')}
          <path class="tr" d="M0 160 L80 140 L160 150 L240 112 L320 118 L400 84 L480 70 L592 40" fill="none" stroke="#E7B6F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="800" stroke-dashoffset="800"/>
          <path class="tr2" d="M0 180 L80 172 L160 168 L240 150 L320 152 L400 132 L480 128 L592 110" fill="none" stroke="#9FD0FA" stroke-width="5" stroke-linecap="round" stroke-dasharray="800" stroke-dashoffset="800"/></svg>
        <div style="position:absolute;right:20px;bottom:12px;font-weight:600;font-size:18px;color:#B9AED6">ข้อมูลสมมติ</div></div></div>`);
    return {
      el, draw(u) {
        el.querySelectorAll('.kpi').forEach((k, i) => tf(k, life(u, .3 + i * .2, 1e9, { from: .5, dy: 20 })));
        el.querySelector('.tr').setAttribute('stroke-dashoffset', 800 * (1 - E.inOut(P(u, .9, 1.6))));
        el.querySelector('.tr2').setAttribute('stroke-dashoffset', 800 * (1 - E.inOut(P(u, 1.2, 1.6))));
      },
    };
  }
  const ILL = { TPS: illTPS, MIS: illMIS, DSS: illDSS, EIS: illEIS };

  // ------------------------------------------------------------ InformationSystemComparison
  // states A–D (one system each) and E (all four). starts = [tA, tB, tC, tD, tE] absolute seconds.
  function InformationSystemComparison(parent, starts, { sub = [], hi = -1 } = {}) {
    const root = h(`<div style="position:absolute;inset:0"></div>`); parent.appendChild(root);
    const cards = SYS.map((s, i) => {
      const el = h(`<div class="gl acc" style="left:190px;top:370px;width:700px;height:1050px;border-radius:48px">
        <div class="ess" style="position:absolute;left:30px;top:34px;width:640px;display:flex;align-items:center;justify-content:space-between">
          <div class="chip" style="font-size:28px;padding:6px 22px">${i + 1} / 4</div>${iconTile(s.k, 92)}</div>
        <div class="ess" style="position:absolute;left:30px;top:120px;width:640px;text-align:center;font-size:170px;line-height:1" >${[...s.k].map(c => `<span class="lt abbr" style="display:inline-block">${c}</span>`).join('')}</div>
        <div class="ess en" style="position:absolute;left:30px;top:310px;width:640px;text-align:center;font-weight:700;font-size:36px;color:var(--ink2)">${s.en}</div>
        <div class="ess thn" style="position:absolute;left:30px;top:362px;width:640px;text-align:center;font-weight:800;font-size:${s.th.length > 26 ? 35 : 44}px;color:${OD};line-height:1.3">${s.th}</div>
        <div class="ill" style="position:absolute;left:30px;top:${s.th.length > 26 ? 440 : 450}px;width:640px;height:420px"></div>
        <div class="ess mem" style="position:absolute;left:30px;top:900px;width:640px;display:flex;justify-content:center"><div class="chip solid" style="font-size:38px;padding:14px 34px">${s.k} = ${s.memLong}</div></div></div>`);
      root.appendChild(el);
      const ill = ILL[s.k](); el.querySelector('.ill').appendChild(ill.el);
      return { el, ill, lts: [...el.querySelectorAll('.lt')], en: el.querySelector('.en'), thn: el.querySelector('.thn'), mem: el.querySelector('.mem') };
    });
    // state E: four rows
    const sum = rows4(root, { top: 380, memKey: 'mem', title: 'สรุป 4 ระบบ', note: '* แบ่งตามหน้าที่หลัก ระบบจริงอาจรวมหลายความสามารถไว้ด้วยกัน' });
    function draw(t) {
      cards.forEach((c, i) => {
        const a = starts[i], b = starts[i + 1];
        const u = t - a, on = t >= a - .1 && t < b + .4;
        if (!on) { SHOW(c.el, false); return; }
        SHOW(c.el, true);
        const pin = E.out(P(u, 0, .6)), pout = E.in(P(t, b - .05, .4));
        tf(c.el, { x: lerp(260, 0, pin) - 300 * pout, r: lerp(4, 0, pin), o: clamp(pin * 2) * (1 - pout), s: 1 - .05 * pout });
        c.lts.forEach((l, k) => tf(l, { y: (1 - E.back(P(u, sub[i]?.abbr ?? .3 + k * .1, .5))) * -120 + k * 0, o: clamp(P(u, (sub[i]?.abbr ?? .3) + k * .1, .25)), r: (1 - E.out(P(u, (sub[i]?.abbr ?? .3) + k * .1, .5))) * -14 }));
        tf(c.en, life(u, (sub[i]?.abbr ?? .3) + .45, 1e9, { from: .8, dy: 20 }));
        tf(c.thn, life(u, sub[i]?.def ?? 1.2, 1e9, { from: .8, dy: 24 }));
        c.ill.draw(u - (sub[i]?.ill ?? 1.6));
        tf(c.mem, life(u, sub[i]?.mem ?? 3.4, 1e9, { from: .5, dy: 30 }));
      });
      sum.draw(t, starts[4], { b: starts[5] ?? 1e9, hi, hiAt: starts[4] + 1.8 });
    }
    return { draw, root };
  }

  // four mnemonic rows (used for the knowledge summary, the answer memory card and the promo recap)
  // rowAt: optional absolute times per row (else staggered); hi: index to emphasise (orchid ring)
  function rows4(parent, { top = 400, memKey = 'mem', title = '', note = '', rowH = 176, arrow = '—' } = {}) {
    const el = h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px;display:none">
      ${title ? `<div class="ess r4t" style="position:absolute;left:220px;width:640px;top:${top}px;display:flex;justify-content:center"><div class="chip solid" style="font-size:40px;padding:12px 40px">${title}</div></div>` : ''}
      ${SYS.map((s, i) => `<div class="gl r4" style="left:190px;width:700px;top:${top + (title ? 110 : 0) + i * rowH}px;height:${rowH - 26}px;border-radius:36px">
        <div class="ess" style="position:absolute;left:30px;top:0;width:640px;height:100%;display:flex;align-items:center;gap:22px">${iconTile(s.k, 96)}
          <div class="abbr" style="font-size:60px;width:136px">${s.k}</div><div style="font-weight:800;font-size:36px;color:${O}">${arrow}</div>
          <div style="font-weight:800;font-size:38px;color:${INK};white-space:nowrap">${s[memKey]}</div></div></div>`).join('')}
      ${note ? `<div class="ess r4n" style="position:absolute;left:220px;width:640px;top:${top + (title ? 110 : 0) + 4 * rowH + 6}px;text-align:center;font-weight:600;font-size:25px;color:var(--ink2);line-height:1.4">${note}</div>` : ''}</div>`);
    parent.appendChild(el);
    const rs = [...el.querySelectorAll('.r4')], tt = el.querySelector('.r4t'), nn = el.querySelector('.r4n');
    return {
      el, rs,
      draw(t, a, { b = 1e9, rowAt = null, hi = -1, hiAt = 0 } = {}) {
        const u = t - a;
        SHOW(el, u >= -.05 && t < b + .4);
        if (u < -.05) return;
        const fo = P(t, b, .35);
        if (tt) tf(tt, { ...life(u, 0, 1e9, { from: .6, dy: 30 }), o: life(u, 0).o * (1 - fo) });
        rs.forEach((r, i) => {
          const ra = rowAt ? rowAt[i] - a : .25 + i * .3;
          const l = life(u, ra, 1e9, { from: .7, dy: 0, d: .5 });
          const x = (1 - E.out(P(u, ra, .5))) * (i % 2 ? 160 : -160);
          const isHi = i === hi && t >= hiAt;
          r.style.boxShadow = isHi ? '0 24px 60px rgba(120,96,170,.2),0 0 0 3px #fff,0 0 0 8px rgba(168,95,186,.75)' : '';
          tf(r, { ...l, x, o: l.o * (1 - fo), s: l.s * (isHi ? 1 + .03 * E.out(P(t, hiAt, .4)) : 1) });
        });
        if (nn) tf(nn, { ...life(u, rowAt ? rowAt[3] - a + .8 : 1.2, 1e9, { from: .9, dy: 16 }), o: life(u, rowAt ? rowAt[3] - a + .8 : 1.2).o * (1 - fo) });
      },
    };
  }

  window.ISYS = { SYS, ICONS, iconTile, ILL, InformationSystemComparison, rows4 };
})();
