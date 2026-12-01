// NaiSibPro EP.66 — characters and police-station sets.
// Officer (look P) and supervisor (look S) use the shared jointed rig (shared/engine/props_story.js).
// All sets are original pastel illustrations; the station is fictional (no real name, insignia or data).
(function () {
  const { clamp, lerp, E, P, tf, h, bob } = window.NSP;
  const { character, blinkAt } = window.STORY;

  // actor: rig character inside a positioned wrapper. flip mirrors it (faces the other way).
  function actor(kind, { x = 0, y = 0, s = 1, flip = false } = {}) {
    const wrap = h(`<div style="position:absolute;left:0;top:0;width:0;height:0"></div>`);
    const ch = character(kind); wrap.appendChild(ch);
    const a = { el: wrap, ch, x, y, s, flip, seed: kind.charCodeAt(0) % 7 * .37 };
    a.place = (o = {}) => {
      const X = o.x ?? a.x, Y = o.y ?? a.y, S = o.s ?? a.s; a.x = X; a.y = Y; a.s = S;
      wrap.style.transform = `translate(${X}px,${Y}px) scale(${(a.flip ? -1 : 1) * S},${S})`;
      wrap.style.opacity = o.o ?? 1; wrap.style.visibility = (o.o ?? 1) <= .001 ? 'hidden' : 'visible';
    };
    a.pose = (p, t) => ch.pose({ t, blink: blinkAt(t, a.seed), ...p });
    // right-hand position in stage px
    a.hand = (o = {}) => { const k = ch.handR(), S = o.s ?? a.s; return { x: (o.x ?? a.x) + (a.flip ? -1 : 1) * k.x * S, y: (o.y ?? a.y) + k.y * S }; };
    a.place();
    return a;
  }

  // typing pose: forearms in towards the keyboard with small alternating key presses
  const typing = (t, amt = 1) => ({
    armL: [lerp(8, -14, amt), lerp(-6, -78 + 7 * Math.max(0, Math.sin(t * 15)), amt)],
    armR: [lerp(8, -14, amt), lerp(-6, -78 + 7 * Math.max(0, Math.sin(t * 15 + 1.7)), amt)],
  });

  // ---------------------------------------------------------------- station exterior (fictional)
  function stationExterior() {
    return h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0">
        <defs>
          <linearGradient id="sxw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EFE8F8"/></linearGradient>
          <linearGradient id="sxr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C79AD3"/><stop offset="1" stop-color="#A85FBA"/></linearGradient>
          <linearGradient id="sxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E6F4FF"/><stop offset="1" stop-color="#B8DEFC"/></linearGradient>
          <linearGradient id="sxf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3EAF8"/><stop offset="1" stop-color="#FBEFF5"/></linearGradient>
        </defs>
        <rect x="0" y="1360" width="1080" height="560" fill="url(#sxf)"/>
        <path d="M0 1360 H1080" stroke="#fff" stroke-width="8"/>
        <ellipse cx="540" cy="1372" rx="470" ry="26" fill="rgba(120,96,170,.16)"/>
        <rect x="110" y="760" width="860" height="610" rx="18" fill="url(#sxw)"/>
        <path d="M70 780 L540 560 L1010 780 Z" fill="url(#sxr)"/>
        <path d="M120 772 L540 580 L960 772" stroke="rgba(255,255,255,.45)" stroke-width="8" fill="none"/>
        <rect x="90" y="770" width="900" height="34" rx="12" fill="#86449E"/>
        <circle cx="540" cy="690" r="54" fill="#fff"/><circle cx="540" cy="690" r="40" fill="#E9D4F2"/>
        <path d="M540 656 L566 670 L563 706 L540 724 L517 706 L514 670Z" fill="#E3C072" stroke="#B48E3E" stroke-width="4"/>
        ${[190, 370, 640, 820].map(x => `<rect x="${x}" y="880" width="110" height="150" rx="14" fill="url(#sxg)" stroke="#fff" stroke-width="10"/><path d="M${x + 55} 885 V1025" stroke="#fff" stroke-width="6"/>`).join('')}
        ${[190, 820].map(x => `<rect x="${x}" y="1110" width="110" height="150" rx="14" fill="url(#sxg)" stroke="#fff" stroke-width="10"/>`).join('')}
        <rect x="420" y="1090" width="240" height="280" rx="22" fill="#B8DEFC" stroke="#fff" stroke-width="12"/>
        <path d="M540 1096 V1366" stroke="#fff" stroke-width="8"/>
        <rect x="370" y="1340" width="340" height="30" rx="10" fill="#E9D4F2"/>
        ${[0, 1, 2].map(i => `<rect x="${330 - i * 30}" y="${1370 + i * 26}" width="${420 + i * 60}" height="26" rx="8" fill="${i % 2 ? '#F3EAF8' : '#fff'}"/>`).join('')}
        <g transform="translate(940 1180)"><rect x="-8" y="-300" width="16" height="300" rx="8" fill="#B9A9D9"/>
          <rect x="-38" y="-336" width="76" height="44" rx="14" fill="#fff" stroke="#A85FBA" stroke-width="5"/>
          <rect x="-26" y="-326" width="24" height="24" rx="6" fill="#F7C6DC"/><rect x="2" y="-326" width="24" height="24" rx="6" fill="#B8DEFC"/></g>
        ${[[70, 1250, 1.1], [990, 1290, .9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-10" y="20" width="20" height="100" rx="8" fill="#B9A08A"/><circle cx="0" cy="0" r="70" fill="#CDEBD8"/><circle cx="-36" cy="26" r="50" fill="#B8E2C8"/><circle cx="38" cy="22" r="54" fill="#C4E8D2"/></g>`).join('')}
      </svg>
      <div class="ess" style="position:absolute;left:250px;width:580px;top:812px;height:56px;display:flex;justify-content:center"><div style="padding:6px 34px;border-radius:16px;background:#fff;font-weight:800;font-size:40px;color:var(--orchidD);box-shadow:0 6px 16px rgba(120,96,170,.2)">สถานีตำรวจ</div></div>
    </div>`);
  }

  // ---------------------------------------------------------------- monitor with an HTML screen
  function monitor(w = 340) {
    const hgt = w * .66;
    const el = h(`<div style="position:absolute;width:${w}px;height:${hgt + 120}px">
      <div style="position:absolute;left:${w / 2 - 22}px;top:${hgt - 10}px;width:44px;height:90px;background:linear-gradient(90deg,#C7BEDB,#B3A8CC)"></div>
      <div style="position:absolute;left:${w / 2 - 90}px;top:${hgt + 72}px;width:180px;height:24px;border-radius:12px;background:#B3A8CC"></div>
      <div style="position:absolute;inset:0 0 auto 0;height:${hgt}px;border-radius:26px;background:#3E4660;box-shadow:0 18px 34px rgba(60,50,100,.25)"></div>
      <div class="scr" style="position:absolute;left:14px;top:14px;width:${w - 28}px;height:${hgt - 28}px;border-radius:16px;overflow:hidden;background:linear-gradient(170deg,#FFFFFF,#F2ECFA)"></div>
    </div>`);
    el.scr = el.querySelector('.scr');
    return el;
  }
  // keyboard prop
  const keyboard = (w = 260) => h(`<svg width="${w}" height="${w * .22}" viewBox="0 0 260 58" style="position:absolute;overflow:visible">
    <path d="M18 0 H242 L260 50 Q260 58 252 58 H8 Q0 58 0 50Z" fill="#DCD5EA"/><path d="M18 0 H242 L252 34 H8Z" fill="#EEE9F6"/>
    ${[...Array(3)].map((_, r) => [...Array(10)].map((_, c) => `<rect x="${24 + c * 21 - r * 3}" y="${5 + r * 9.5}" width="17" height="7" rx="2" fill="#fff"/>`).join('')).join('')}</svg>`);

  // ---------------------------------------------------------------- front desk interior (Location A)
  function frontDesk() {
    const el = h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
      <div style="position:absolute;left:0;top:0;width:1080px;height:1330px;background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(247,240,252,.75))"></div>
      <div style="position:absolute;left:640px;top:330px;width:300px;height:330px;border-radius:26px;background:linear-gradient(160deg,#E6F4FF,#B8DEFC);box-shadow:inset 0 0 0 14px #fff,0 14px 30px rgba(120,96,170,.15)">
        <div style="position:absolute;left:144px;top:10px;width:12px;height:310px;background:#fff"></div><div style="position:absolute;left:10px;top:160px;width:280px;height:12px;background:#fff"></div>
        <div style="position:absolute;left:40px;top:40px;width:120px;height:40px;border-radius:20px;background:rgba(255,255,255,.6)"></div></div>
      <div style="position:absolute;left:120px;top:360px;width:250px;height:250px;border-radius:50%;background:#fff;box-shadow:0 10px 26px rgba(120,96,170,.18),inset 0 0 0 12px #E9D4F2">
        <div class="clk-h" style="position:absolute;left:119px;top:60px;width:12px;height:70px;border-radius:6px;background:var(--ink);transform-origin:6px 65px"></div>
        <div class="clk-m" style="position:absolute;left:121px;top:34px;width:8px;height:96px;border-radius:4px;background:var(--orchid);transform-origin:4px 91px"></div>
        <div style="position:absolute;left:111px;top:111px;width:28px;height:28px;border-radius:50%;background:var(--ink)"></div></div>
      <div style="position:absolute;left:0;top:1330px;width:1080px;height:590px;background:linear-gradient(180deg,#EDE3F6,#F9EEF4)"></div>
      <div class="actors" style="position:absolute;inset:0"></div>
      <div style="position:absolute;left:30px;top:1150px;width:1020px;height:52px;border-radius:20px;background:linear-gradient(180deg,#FFFFFF,#EDE6F7);box-shadow:0 12px 24px rgba(120,96,170,.18)"></div>
      <div style="position:absolute;left:50px;top:1196px;width:980px;height:330px;border-radius:0 0 30px 30px;background:linear-gradient(180deg,#D9CDF5,#C9B9EC)">
        <div style="position:absolute;left:40px;top:40px;width:900px;height:16px;border-radius:8px;background:rgba(255,255,255,.5)"></div>
        <div style="position:absolute;left:370px;top:110px;width:240px;height:110px;border-radius:22px;background:#fff;display:grid;place-items:center;font-weight:800;font-size:38px;color:var(--orchidD);box-shadow:0 8px 18px rgba(120,96,170,.2)">รับแจ้ง</div></div>
      <div class="props" style="position:absolute;inset:0"></div>
    </div>`);
    el.actors = el.querySelector('.actors'); el.props = el.querySelector('.props');
    el.clock = t => { el.querySelector('.clk-h').style.transform = `rotate(${60 + t * 3}deg)`; el.querySelector('.clk-m').style.transform = `rotate(${t * 36}deg)`; };
    return el;
  }

  // ---------------------------------------------------------------- administrative office (Location B)
  function office() {
    const el = h(`<div style="position:absolute;left:0;top:0;width:1080px;height:1920px">
      <div style="position:absolute;left:0;top:0;width:1080px;height:1420px;background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(244,236,252,.7))"></div>
      <div style="position:absolute;left:60px;top:1000px;width:150px;height:420px;border-radius:20px 20px 0 0;background:linear-gradient(180deg,#E9D4F2,#D9CDF5);box-shadow:inset 0 0 0 10px #fff">
        <div style="position:absolute;left:110px;top:220px;width:16px;height:16px;border-radius:50%;background:var(--orchid)"></div>
        <div style="position:absolute;left:20px;top:-56px;width:110px;height:40px;border-radius:12px;background:#fff;display:grid;place-items:center;font-weight:700;font-size:20px;color:var(--orchidD)">ห้องหัวหน้า</div></div>
      <div style="position:absolute;left:830px;top:1040px;width:200px;height:300px">
        <div style="position:absolute;left:60px;top:170px;width:80px;height:130px;border-radius:0 0 20px 20px;background:#E9D4F2"></div>
        <div style="position:absolute;left:30px;top:20px;width:80px;height:160px;border-radius:50%;background:#BFE3CC;transform:rotate(-20deg)"></div>
        <div style="position:absolute;left:90px;top:0;width:80px;height:180px;border-radius:50%;background:#CDEBD8;transform:rotate(18deg)"></div></div>
      <div style="position:absolute;left:0;top:1420px;width:1080px;height:500px;background:linear-gradient(180deg,#ECE2F6,#FAEFF5)"></div>
      <div class="actors" style="position:absolute;inset:0"></div>
      <div class="props" style="position:absolute;inset:0"></div>
    </div>`);
    el.actors = el.querySelector('.actors'); el.props = el.querySelector('.props');
    return el;
  }

  // paper document prop (fictional monthly report)
  function reportDoc(w = 150, title = 'รายงานรายเดือน') {
    return h(`<div style="position:absolute;width:${w}px;height:${w * 1.3}px;border-radius:${w * .08}px;background:#fff;box-shadow:0 10px 22px rgba(80,60,120,.25);overflow:hidden">
      <div style="height:${w * .26}px;background:linear-gradient(90deg,var(--orchid),#C58AD3);color:#fff;font-weight:700;font-size:${w * .1}px;display:grid;place-items:center;white-space:nowrap">${title}</div>
      <div style="display:flex;align-items:flex-end;gap:${w * .05}px;height:${w * .5}px;padding:${w * .06}px ${w * .1}px 0">${[.5, .8, .35, .65].map(v => `<div style="flex:1;height:${v * 100}%;border-radius:${w * .03}px ${w * .03}px 0 0;background:${v > .7 ? 'var(--orchid)' : '#D9CDF5'}"></div>`).join('')}</div>
      ${[.8, .6, .7].map(v => `<div style="height:${w * .05}px;width:${v * 80}%;margin:${w * .06}px ${w * .1}px 0;border-radius:${w * .03}px;background:#EEE8F6"></div>`).join('')}</div>`);
  }

  window.CHARS = { actor, typing, stationExterior, monitor, keyboard, frontDesk, office, reportDoc };
})();
