// NaiSibPro EP.66 — official quiz, 5-second countdown and answer reveal.
// Fairness rules: all four choices share one neutral design; the orchid focus ring only follows the narration;
// no green, tick, cross-out or size difference before the countdown has finished (reveal on "ข้อ ขอ ไข่").
(function () {
  const { clamp, lerp, E, P, tf, life, h, sfx, mark, ICON } = window.NSP;
  const O = '#A85FBA', OD = '#86449E', INK = '#26364F', OK = '#22C55E';
  document.head.insertAdjacentHTML('beforeend', `<style>
    .qo{position:absolute;left:190px;width:700px;height:112px;border-radius:56px;background:rgba(255,255,255,.9);
        box-shadow:0 14px 30px rgba(120,96,170,.16),0 0 0 3px rgba(168,95,186,.55);display:flex;align-items:center;gap:26px;padding:0 30px}
    .qo .lb{width:76px;height:76px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:40px;color:${O};background:#fff;box-shadow:0 0 0 4px ${O}}
    .qo .tx{font-weight:800;font-size:52px;color:${INK};letter-spacing:1px}
    .qo .fill{position:absolute;inset:0;border-radius:56px;background:linear-gradient(90deg,#22C55E,#4ADE80);opacity:0}
    .qo .ck{position:absolute;right:22px;top:16px;width:80px;height:80px;border-radius:50%;background:#fff;display:grid;place-items:center;opacity:0}
    .qrow{display:flex;align-items:flex-start;gap:20px;margin-bottom:22px}
    .qrow .qi{flex:0 0 72px;height:72px;border-radius:22px;display:grid;place-items:center;background:linear-gradient(160deg,#fff,#F1E6F7);box-shadow:0 0 0 3px rgba(168,95,186,.35)}
    .qrow .qt{font-weight:700;font-size:38px;line-height:1.38;color:${INK}}
    .qrow .qt b{color:${OD}}
  </style>`);

  function QuizBoard(parent, B) {
    const q = B.A.quiz, cd = B.CD, an = B.A.ans;
    const ICN = window.FLOW.ic;
    const el = h(`<div style="position:absolute;inset:0">
      <div class="ess qh" style="position:absolute;left:220px;width:640px;top:356px;display:flex;justify-content:center">
        <div class="chip solid qh1" style="font-size:36px;padding:10px 34px">ข้อสอบ EP.66</div></div>
      <div class="gl acc qs" style="left:190px;top:440px;width:700px;height:520px;border-radius:44px;transform-origin:50% 0">
        <div class="ess" style="position:absolute;left:36px;top:34px;width:628px">
          <div class="qrow qA"><div class="qi">${ICN.rec(46)}</div><div class="qt">มีระบบบันทึกข้อมูล<b>แจ้งความประจำวัน</b>อยู่แล้ว</div></div>
          <div class="qrow qB"><div class="qi">${ICN.rep(46)}</div><div class="qt">ต้องการสรุปข้อมูลเป็น<b>รายงานจำนวนคดีรายเดือน</b></div></div>
          <div class="qrow qC"><div class="qi">${ICN.mgmt(46)}</div><div class="qt">เพื่อ<b>ติดตามและบริหารงานตามปกติ</b></div></div></div></div>
      <div class="ess qq" style="position:absolute;left:220px;width:640px;top:758px;text-align:center;font-weight:800;font-size:44px;color:${INK}">ระบบสารสนเทศใด<span style="color:${O}">เหมาะสมที่สุด?</span></div>
      ${[['ก', 'TPS'], ['ข', 'MIS'], ['ค', 'DSS'], ['ง', 'EIS']].map(([b, x], i) => `<div class="qo ess" style="top:${850 + i * 136}px"><div class="fill"></div><div class="lb" style="position:relative">${b}</div><div class="tx" style="position:relative">${b}. ${x}</div><div class="ck">${ICON.check(OK, 56)}</div></div>`).join('')}
      <div class="cdw" style="position:absolute;left:400px;top:432px;width:280px;height:280px"></div>
      <div class="rv" style="position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none"></div>
    </div>`);
    parent.appendChild(el);
    const $ = s => el.querySelector(s);
    const opts = [...el.querySelectorAll('.qo')].map(o => ({ el: o, fill: o.querySelector('.fill'), lb: o.querySelector('.lb'), tx: o.querySelector('.tx'), ck: o.querySelector('.ck') }));
    const optAt = [q.o1, q.o2, q.o3, q.o4], optEnd = [q.o2 - .15, q.o3 - .15, q.o4 - .15, q.tail];
    const CORRECT = 1, REVEAL = an.kho;   // reveal on "ข้อ ขอ ไข่", after the countdown
    mark('reveal', REVEAL);

    // countdown (orchid ring, pastel gradient centre)
    const S = 280, r = S * .4, Cc = 2 * Math.PI * r;
    $('.cdw').innerHTML = `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" style="position:absolute;inset:0;overflow:visible">
      <defs><radialGradient id="cdc" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F3E9FB"/><stop offset="1" stop-color="#E6F0FD"/></radialGradient>
        <filter id="cdglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs>
      <circle cx="${S / 2}" cy="${S / 2}" r="${S * .47}" fill="#F7C6DC" opacity=".55" filter="url(#cdglow)"/>
      <circle cx="${S / 2 + 20}" cy="${S / 2 - 10}" r="${S * .4}" fill="#B8DEFC" opacity=".5" filter="url(#cdglow)"/>
      <circle cx="${S / 2}" cy="${S / 2}" r="${S * .46}" fill="url(#cdc)"/>
      <circle cx="${S / 2}" cy="${S / 2}" r="${r}" fill="none" stroke="#EADDF3" stroke-width="20"/>
      <circle class="cdr" cx="${S / 2}" cy="${S / 2}" r="${r}" fill="none" stroke="${O}" stroke-width="20" stroke-linecap="round" stroke-dasharray="${Cc}" stroke-dashoffset="0" transform="rotate(-90 ${S / 2} ${S / 2})"/>
      <circle class="cdd" cx="${S / 2}" cy="${S / 2 - r}" r="15" fill="#fff" stroke="${O}" stroke-width="6"/></svg>
      <div class="cdn" style="position:absolute;inset:0;display:grid;place-items:center;font-weight:800;font-size:140px;color:${INK};line-height:1;padding-top:8px"></div>`;
    const cdw = $('.cdw'), cdr = $('.cdr'), cdd = $('.cdd'), cdn = $('.cdn');
    for (let i = 0; i < 5; i++) sfx(i === 4 ? 'tick2' : 'tick', cd.a + i + .02, 1);
    // reveal fx: ring burst + sparkles
    const burst = h(`<div style="position:absolute;left:0;top:0;width:0;height:0"></div>`); $('.rv').appendChild(burst);
    const ring = h(`<div style="position:absolute;left:-60px;top:-60px;width:120px;height:120px;border-radius:50%;border:8px solid ${OK}"></div>`); burst.appendChild(ring);
    const sparks = [...Array(14)].map((_, i) => { const s = h(`<div style="position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;background:${i % 3 ? '#86EFAC' : O}"></div>`); burst.appendChild(s); return { s, a: i / 14 * Math.PI * 2, v: 260 + (i % 4) * 60 }; });
    sfx('pop', q.A - .05, .5); sfx('pop', q.B - .05, .5); sfx('pop', q.C - .05, .5); sfx('whoosh', q.D - .2, .5);
    optAt.forEach(a => { sfx('pop', a - .02, .6); sfx('click', a + .02, .35); });
    sfx('success', REVEAL + .02, 1); sfx('sparkle', REVEAL + .15, .8); sfx('ding', an.rev, .45);

    function draw(t) {
      const u = t - q.intro;
      const cdDim = P(t, cd.a - .2, .4) * (1 - P(t, cd.b, .4));
      // header: "ข้อสอบ EP.66" → "เฉลย!" at the answer
      const h1 = $('.qh1');
      h1.textContent = t >= an.rev ? 'เฉลย!' : 'ข้อสอบ EP.66';
      tf($('.qh'), { ...life(t, q.intro - .2, 1e9, { from: .5, dy: -30 }), o: 1 - .9 * cdDim, s: life(t, q.intro - .2).s * (t >= an.rev ? 1 + .1 * Math.sin(Math.PI * P(t, an.rev, .4)) : 1) });
      // scenario: progressive disclosure, then compacts above the question
      const comp = E.inOut(P(t, q.D - .1, .7));
      const qs = $('.qs');
      tf(qs, { ...life(t, q.A - .3, 1e9, { from: .85, dy: 40 }), s: lerp(1, .6, comp) * life(t, q.A - .3).s, y: lerp(0, -20, comp) + 20 * E.out(1 - P(t, q.A - .3, .6)), o: life(t, q.A - .3).o * (1 - .88 * cdDim) });
      qs.style.height = lerp(520, 500, comp) + 'px';
      [['.qA', q.A], ['.qB', q.B], ['.qC', q.C]].forEach(([s, a]) => tf($(s), life(t, a, 1e9, { from: .9, dy: 30 })));
      tf($('.qq'), { ...life(t, q.D, 1e9, { from: .6, dy: 30 }), y: life(t, q.D).y - 24 * comp });
      // options
      const ua = t - REVEAL, rev = ua >= 0;
      opts.forEach((o, i) => {
        const l = life(t, optAt[i] - .1, 1e9, { from: .6, dy: 0, d: .5 });
        const x = (1 - E.out(P(t, optAt[i] - .1, .5))) * (i % 2 ? 260 : -260);
        const foc = !rev ? clamp(P(t, optAt[i], .2)) * (1 - P(t, optEnd[i], .3)) : 0;
        const y = -30 * comp;
        if (rev && i === CORRECT) {
          const rp = E.out(P(ua, 0, .35));
          o.fill.style.opacity = rp; o.tx.style.color = rp > .5 ? '#fff' : INK;
          o.lb.style.color = OK; o.lb.style.boxShadow = `0 0 0 4px #fff`;
          o.el.style.boxShadow = `0 16px 34px rgba(34,197,94,.35),0 0 0 4px #fff,0 0 ${30 + 10 * Math.sin(ua * 3)}px 8px rgba(74,222,128,.45)`;
          tf(o.ck, { s: E.elastic(P(ua, .1, .8)), o: clamp(ua / .1), r: (1 - E.out(P(ua, .1, .6))) * -90 });
          tf(o.el, { ...l, x, y, s: 1 + .05 * E.back(P(ua, 0, .5)) - .03 * P(ua, .5, .4) });
          o.el.style.filter = '';
        } else {
          o.fill.style.opacity = 0; o.tx.style.color = INK; o.lb.style.color = O; o.lb.style.boxShadow = '';
          tf(o.ck, { o: 0 });
          const dim = rev ? .5 * E.out(P(ua, 0, .4)) : 0;
          o.el.style.boxShadow = foc > .01 ? `0 14px 30px rgba(120,96,170,.2),0 0 0 3px #fff,0 0 0 ${3 + 6 * foc}px rgba(168,95,186,${.55 + .4 * foc})` : '';
          o.el.style.filter = rev ? `grayscale(${dim * 1.6})` : '';
          tf(o.el, { ...l, x, y, o: l.o * (1 - dim), s: 1 + .02 * foc });
        }
      });
      // countdown: exactly cd.a → cd.b (150 frames); numerals 5,4,3,2,1 for 30 frames each
      const uc = t - cd.a;
      const on = uc >= 0 && uc < 5;
      const cl = life(uc, -.25, 5, { from: .4, dy: 30, d: .3, out: .25 });
      tf(cdw, { ...cl, o: on ? 1 : 0, s: (on ? lerp(.85, 1, E.back(P(uc, 0, .3))) : 1) * (on ? 1 + .05 * Math.max(0, 1 - (uc % 1) / .25) : 1) });   // visible exactly frames cd.a … cd.b-1
      if (uc > -.3 && uc < 5.4) {
        const n = Math.min(5, Math.max(1, 5 - Math.floor(clamp(uc, 0, 4.999))));
        cdn.textContent = n;
        cdn.style.transform = `scale(${lerp(1.4, 1, E.back(clamp((uc % 1) / .35)))})`;
        const pr = clamp(uc / 5);
        cdr.setAttribute('stroke-dashoffset', Cc * pr);
        const ang = -Math.PI / 2 + (1 - pr) * Math.PI * 2;
        cdd.setAttribute('cx', S / 2 + r * Math.cos(ang)); cdd.setAttribute('cy', S / 2 + r * Math.sin(ang));
      }
      // reveal burst around option ข
      const bx = 190 + 68, by = 850 + 136 + 56 - 30;
      burst.style.transform = `translate(${bx}px,${by}px)`;
      const bu = ua;
      ring.style.opacity = bu > 0 && bu < .9 ? 1 - bu / .9 : 0; ring.style.transform = `scale(${1 + bu * 4})`;
      sparks.forEach(s => { const k = E.out(clamp(bu / .9)); s.s.style.opacity = bu > 0 && bu < 1.1 ? 1 - bu / 1.1 : 0; s.s.style.transform = `translate(${Math.cos(s.a) * s.v * k}px,${Math.sin(s.a) * s.v * k * .6}px)`; });
    }
    return { el, draw };
  }
  window.QUIZ = { QuizBoard };
})();
