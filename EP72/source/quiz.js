// EP.72 quiz cards: four equal, neutral two-line choices (same colour, size, motion and read-along accent).
// Nothing hints at the answer until the reveal time `ra` (answer-local time ua >= 0).
(function () {
  const { tf, clamp, lerp, E, P, life, ICON } = NSP;
  function build(box, choices, { top = 640, gap = 190 } = {}) {
    return choices.map(([badge, l1, l2], i) => {
      const el = document.createElement('div'); el.className = 'qo c'; el.style.top = (top + i * gap) + 'px';
      el.innerHTML = `<div class="ov"></div><div class="b">${badge}</div><div class="tx">${l1}<br>${l2}</div><div class="focus"></div>
        <div class="chk">${ICON.check('#1FAF6B', 60)}</div><div class="xt"></div>`;
      box.appendChild(el);
      return { el, ov: el.querySelector('.ov'), b: el.querySelector('.b'), tx: el.querySelector('.tx'), chk: el.querySelector('.chk'), xt: el.querySelector('.xt'), focus: el.querySelector('.focus'), traps: [...el.querySelectorAll('.trap')] };
    });
  }
  // u: quiz-local time; optAt: entrance times; readEnd: when each choice finishes being read;
  // ua: answer-local time (<0 before the reveal); correct: index; wrongAt: answer-local times each wrong choice is marked
  function draw(cards, u, optAt, readEnd, ua, correct, wrongAt, wrongTxt, out = 1e9) {
    const revealed = ua >= 0;
    cards.forEach((o, i) => {
      const l = life(u, optAt[i], out, { from: .5, dy: 0, d: .5, out: .35 });
      const x = (1 - E.out(P(u, optAt[i], .5))) * (i % 2 ? 260 : -260);
      // neutral read-along accent (identical for every card, only while that choice is being read)
      const rd = u >= optAt[i] && u < readEnd[i] && !revealed ? 1 : 0;
      o.focus.style.opacity = rd ? clamp((u - optAt[i]) * 4) * (1 - clamp((u - readEnd[i] + .3) / .3)) : 0;
      o.focus.style.transform = `scaleX(${clamp((u - optAt[i]) / Math.max(.5, readEnd[i] - optAt[i]))})`;
      if (revealed && i === correct) {
        const rp = E.back(P(ua, 0, .5));
        o.ov.style.opacity = clamp(ua / .25); o.tx.style.color = '#fff';
        o.b.style.background = 'radial-gradient(circle at 35% 30%,#A8F5CF,#148A52 75%)'; o.b.style.boxShadow = '0 0 0 7px #fff,0 0 0 10px rgba(255,255,255,.6)';
        tf(o.chk, { s: lerp(0, 1, E.elastic(P(ua, .1, .8))), o: clamp(ua / .1), r: (1 - E.out(P(ua, .1, .6))) * -90 });
        o.el.style.boxShadow = `0 10px 0 #148A52, 0 0 0 6px #fff, 0 0 ${40 + 14 * Math.sin(ua * 3)}px ${10 + 5 * Math.sin(ua * 3)}px rgba(60,220,140,.55)`;
        tf(o.el, { ...l, x, s: l.s * (1 + .04 * rp - .04 * P(ua, .5, .4)) });
        o.traps.forEach(s => { s.style.background = ''; s.style.textDecoration = ''; });
      } else {
        o.ov.style.opacity = 0; o.tx.style.color = ''; o.b.style.background = ''; o.b.style.boxShadow = ''; o.el.style.boxShadow = '';
        tf(o.chk, { o: 0 });
        const k = wrongAt[i] ?? 1e9, wm = revealed ? E.out(P(ua, k, .4)) : 0;
        // a wrong choice is marked only when the narration explains it
        o.xt.innerHTML = `${ICON.cross('#fff', 26)}${wrongTxt[i] || ''}`;
        tf(o.xt, { s: lerp(.4, 1, E.back(P(ua, k, .45))), o: wm });
        o.traps.forEach(s => { s.style.background = wm > .5 ? 'rgba(232,69,122,.16)' : ''; s.style.color = wm > .5 ? '#D23668' : ''; s.style.textDecoration = wm > .5 ? 'line-through 4px rgba(210,54,104,.8)' : ''; });
        o.b.style.background = wm > .5 ? 'radial-gradient(circle at 35% 30%,#FF9CC0,#E8457A 72%)' : '';
        o.el.style.boxShadow = wm > .5 ? '0 10px 0 rgba(232,69,122,.3),0 18px 30px rgba(15,60,140,.2),0 0 0 4px #fff,0 0 0 9px rgba(232,69,122,.55)' : '';
        tf(o.el, { ...l, x, s: l.s * (1 + .03 * Math.sin(Math.PI * P(ua, k, .5))) });
      }
    });
  }
  window.QUIZ = { build, draw };
})();
