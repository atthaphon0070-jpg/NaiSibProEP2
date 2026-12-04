// EP70 scenes: one continuous map layer + timed 2D overlays, all driven by renderAt(t).
// Camera, highlights and labels are keyed to measured narration cues (beats.js).
(function () {
  const { $, clamp, lerp, E, P, tf, life, h, ICON, sfx, mark } = NSP;
  const TL = window.TL, B = window.BEATS;
  const S = seg => TL[seg][0];
  const hk = S('hook'), st = S('story'), kn = S('know'), ex = S('expl'), qz = S('quiz'), cd = S('cd'), an = S('ans'), pr = S('promo');
  const CD_LEN = TL.cd[1];
  const FL = c => `../assets/flags/${c}.svg`;
  const flag = (c, cls = '') => `<img class="flag ${cls}" src="${FL(c)}">`;

  // ---------------- extra camera states ----------------
  Object.assign(MAP.CAM, {
    WORLD_START: { lon: 74, lat: 16, R: 440, hd: 0, pt: 0, oy: 250 },
    QUIZ_VIEW2: { lon: 114.6, lat: 2.4, R: 1270, hd: 0, pt: 6 },
  });
  MAP.CAM.SINGAPORE_FOCUS.lat = 0.2;
  MAP.CAM.BRUNEI_FOCUS.R = 4500;

  // ---------------- DOM scaffolding ----------------
  const root = $('main');
  root.innerHTML = `
    <div id="mesh"><div class="m"></div><div class="m"></div><div class="m"></div><div class="m"></div></div>
    <canvas id="terrain" width="1080" height="1920" style="position:absolute;left:0;top:0"></canvas>
    <canvas id="map" width="1080" height="1920"></canvas>
    <div id="anchors"></div>
    <svg id="leaders" width="1080" height="1920"></svg>
    <div id="mags"></div>
    <div class="credit" id="credit">ภูมิประเทศ: Mapzen · USGS (SRTM, GMTED2010) · NOAA ETOPO1 · Geoscience Australia และอื่น ๆ<br>เขตแดน: Natural Earth · เครดิตข้อมูลแผนที่ฉบับเต็มในคำอธิบายคลิป</div>
    <div id="veil"></div>
    <div id="ov"></div>
    <div id="flash"></div>`;
  const ctx = $('map').getContext('2d');
  const mesh = [...document.querySelectorAll('#mesh .m')];
  const meshDef = [
    { c: 'rgba(184,222,252,.9)', r: 520, x: 140, y: 260 }, { c: 'rgba(247,198,220,.85)', r: 560, x: 960, y: 820 },
    { c: 'rgba(217,205,245,.9)', r: 520, x: 160, y: 1460 }, { c: 'rgba(233,212,242,.9)', r: 480, x: 940, y: 1760 },
  ];
  mesh.forEach((el, i) => { const m = meshDef[i]; el.style.width = el.style.height = m.r * 2 + 'px'; el.style.background = `radial-gradient(circle, ${m.c} 0%, rgba(255,255,255,0) 70%)`; });

  const ov = $('ov'), anchorsBox = $('anchors'), leaders = $('leaders'), magsBox = $('mags');
  const ITEMS = [];
  // generic timed overlay: html is positioned absolutely; life() gives the pop-in / leave motion
  function add(html, a, b, o = {}) {
    const el = h(html); (o.parent || ov).appendChild(el);
    const it = { el, a, b, o }; ITEMS.push(it);
    if (o.sfx !== false && a > 0) sfx(o.sfx || 'pop', a, o.gain ?? .7);
    return it;
  }
  const ctr = (top, inner) => `<div class="ctr" style="top:${top}px">${inner}</div>`;

  // map-anchored items (pins, tags) follow the camera every frame
  const ANCH = [];
  function anchor(ll, html, a, b, o = {}) {
    const el = h(`<div class="pin" style="transform-origin:0 0">${html}</div>`); anchorsBox.appendChild(el);
    const it = { el, ll, a, b, o }; ANCH.push(it);
    if (o.sfx !== false && a > 0) sfx(o.sfx || 'pop', a, o.gain ?? .55);
    return it;
  }
  const pinHTML = (cls = '') => `<div class="ring"></div><div class="dot"></div>`;
  const tagHTML = (txt, dx, dy, cls = '', c) => `<div class="mtag ${cls}" style="left:${dx}px;top:${dy}px;transform:translate(-50%,-50%)">${c ? flag(c) : ''}${txt}</div>`;

  // leader lines: from a fixed screen point to a map point
  const LEAD = [];
  function leader(from, ll, a, b, o = {}) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<line stroke="${o.col || '#A85FBA'}" stroke-width="4" stroke-dasharray="10 9" stroke-linecap="round"/><circle r="9" fill="${o.col || '#A85FBA'}" stroke="#fff" stroke-width="4"/>`;
    leaders.appendChild(g); LEAD.push({ g, from, ll, a, b, o });
  }

  // magnifier insets (MapMagnifier): a second camera at higher zoom, framed as an inset
  const MAGS = [];
  function magnifier(o) {
    const el = h(`<div class="mag" style="left:${o.x - o.size / 2}px;top:${o.y - o.size / 2}px;width:${o.size}px;height:${o.size}px"><canvas width="${o.size}" height="${o.size}"></canvas></div>`);
    const lab = h(`<div class="mag-l" style="left:${o.x}px;top:${o.y + o.size / 2 + 14}px;transform:translateX(-50%)">${o.label}</div>`);
    magsBox.appendChild(el); magsBox.appendChild(lab);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<line stroke="#A85FBA" stroke-width="5" stroke-linecap="round"/><circle r="22" fill="none" stroke="#A85FBA" stroke-width="5"/>`;
    leaders.appendChild(g);
    MAGS.push({ ...o, el, lab, g, cx: el.querySelector('canvas').getContext('2d') });
    sfx('sparkle', o.a, .6);
  }

  // ---------------- camera track (GeographicCinematicCamera keyframes) ----------------
  const TRACK = [
    [hk - 1, 'WORLD_START'], [hk + 4.4, 'WORLD_VIEW'],
    [hk + 4.7, 'WORLD_VIEW'], [hk + 9.3, 'ASIA_VIEW'],
    [hk + 9.6, 'ASIA_VIEW'], [hk + 12.5, 'SOUTHEAST_ASIA_VIEW'],
    [hk + 19.9, 'SOUTHEAST_ASIA_VIEW'], [st + 2.4, 'SEA_PUSH'],
    [st + 4.0, 'THAILAND_FOCUS'], [st + 5.8, 'BANGKOK_FOCUS'],
    [st + 16.9, 'BANGKOK_FOCUS'], [st + 19.3, 'SOUTHEAST_ASIA_VIEW'],
    [st + 21.0, 'SOUTHEAST_ASIA_VIEW'], [kn + 0.0, 'THAILAND_FOCUS'],
    [kn + 6.1, 'THAILAND_FOCUS'], [kn + 8.3, 'MALAY_PENINSULA'],
    [kn + 9.7, 'MALAY_PENINSULA'], [kn + 11.5, 'MALAYSIA_FOCUS'],
    [kn + 12.8, 'MALAYSIA_FOCUS'], [kn + 15.0, 'SINGAPORE_FOCUS'],
    [kn + 19.0, 'SINGAPORE_FOCUS'], [kn + 20.4, 'INDONESIA_FOCUS'],
    [kn + 24.8, 'INDONESIA_FOCUS'], [kn + 26.1, 'PHILIPPINES_FOCUS'],
    [kn + 30.6, 'PHILIPPINES_FOCUS'], [kn + 32.6, 'FIVE_FOUNDERS_VIEW'],
    [ex + 4.6, 'FIVE_FOUNDERS_VIEW'], [ex + 7.4, 'BRUNEI_FOCUS'],
    [ex + 10.3, 'BRUNEI_FOCUS'], [ex + 11.5, 'VIETNAM_FOCUS'],
    [ex + 13.7, 'VIETNAM_FOCUS'], [ex + 14.8, 'MYANMAR_FOCUS'],
    [ex + 17.9, 'MYANMAR_FOCUS'], [ex + 19.7, 'SOUTHEAST_ASIA_VIEW'],
    [ex + 28.2, 'SOUTHEAST_ASIA_VIEW'], [qz + 1.6, 'QUIZ_VIEW'],
    [an + 0.2, 'QUIZ_VIEW2'], [an + 1.9, 'QUIZ_VIEW2'], [an + 3.1, 'FIVE_FOUNDERS_VIEW'],
    [pr + 3.5, 'FIVE_FOUNDERS_VIEW'], [pr + 7.6, 'OUTRO_VIEW'],
  ];
  MAP.setTrack(TRACK);
  // a soft whoosh for each real camera move (not for holds or the slow ambient drifts)
  for (let i = 0; i < TRACK.length - 1; i++) {
    const [ta, a] = TRACK[i], [tb, b] = TRACK[i + 1];
    if (a !== b && tb - ta < 3.5 && ta > 0) sfx('whoosh', ta + .1, .55);
  }
  window.CAMERA_TRACK = TRACK;

  // ---------------- veil (2D mode over the map) ----------------
  const VEIL = [ // [a, b, opacity, blurPx]
    [st + 6.7, st + 17.3, .72, 3],
    [ex - .1, ex + 4.4, .62, 2],
    [ex + 23.0, ex + 29.0, .58, 2],
    [qz - .3, an + 2.2, .74, 5],
    [an + 12.4, an + 25.9, .7, 3],
    [pr - .2, pr + 3.4, .55, 2],
    [pr + 7.2, pr + 12.9, .66, 3],
    [pr + 13.0, 1e9, 1, 6],
  ];
  function veilAt(t) {
    let v = 0, bl = 0;
    VEIL.forEach(([a, b, o, br]) => { const k = clamp((t - a) / .55) * (1 - clamp((t - b) / .55)); v = Math.max(v, o * k); bl = Math.max(bl, br * k); });
    return [v, bl];
  }
  // transition glow at scene boundaries
  const FLASH = [st, kn, ex, qz, an, pr].map(x => x - .05);
  FLASH.forEach(x => sfx('swoosh', x - .3, .45));

  // ---------------- highlights (ASEANCountryHighlighter tracks) ----------------
  const FIVE = ['THA', 'MYS', 'SGP', 'IDN', 'PHL'];
  const HLS = [
    // hook preview: later members as neutral locators only
    { id: 'VNM', a: hk + B.hook.vietnam - .2, b: hk + 19.6, kind: 'neutral' },
    { id: 'MMR', a: hk + B.hook.myanmar - .2, b: hk + 19.6, kind: 'neutral' },
    { id: 'BRN', a: hk + B.hook.brunei - .2, b: hk + 19.6, kind: 'neutral' },
    // story: locate Thailand, then Bangkok
    { id: 'THA', a: st + 3.9, b: st + 6.6, kind: 'neutral' },
    // knowledge journey
    { id: 'THA', a: kn - .1, b: kn + 6.6 },
    { id: 'MYS', a: kn + 8.6, b: kn + 13.6 },
    { id: 'SGP', a: kn + 15.3, b: kn + 19.4, lw: 4.5 },
    { id: 'IDN', a: kn + 20.2, b: kn + 25.0, sweep: 1.8 },
    { id: 'PHL', a: kn + 26.0, b: kn + 30.9 },
    ...FIVE.map((id, i) => ({ id, a: kn + 31.1 + i * .12, b: ex + .4, pulses: [kn + B.know['r' + ['TH', 'MY', 'SG', 'ID', 'PH'][i]]] })),
    // explanation: later members
    { id: 'BRN', a: ex + 7.6, b: ex + 11.0, kind: 'later', lw: 4 },
    { id: 'VNM', a: ex + 11.3, b: ex + 14.6, kind: 'later' },
    { id: 'MMR', a: ex + 14.7, b: ex + 18.2, kind: 'later' },
    ...FIVE.map(id => ({ id, a: ex + 18.6, b: ex + 23.1 })),
    ...['BRN', 'VNM', 'MMR'].map(id => ({ id, a: ex + 18.9, b: ex + 23.1, kind: 'later' })),
    // answer: highlight each founder as it is spoken (answer order ID, MY, PH, SG, TH)
    ...[['IDN', 'nID'], ['MYS', 'nMY'], ['PHL', 'nPH'], ['SGP', 'nSG'], ['THA', 'nTH']].map(([id, k]) => ({ id, a: an + B.ans[k] - .1, b: an + 12.5, pulses: [an + B.ans[k]] })),
    ...[['IDN', 'fID'], ['MYS', 'fMY'], ['PHL', 'fPH'], ['SGP', 'fSG'], ['THA', 'fTH']].map(([id, k]) => ({ id, a: an + B.ans[k] - .1, b: pr + 7.3, pulses: [an + B.ans[k]] })),
  ];
  MAP.setHighlights(HLS);
  window.HIGHLIGHTS = HLS;

  // ---------------- shared builders ----------------
  const CARD_TOP = 300;
  function countryCard(code, th, en, a, b, o = {}) {
    return add(ctr(CARD_TOP, `<div class="glass ${o.later ? 'cfc later' : 'or cfc'}">${flag(code)}<div><div class="th">${th}</div>${o.yr ? `<div class="yr">${o.yr}</div>` : `<div class="en">${en}</div>`}</div></div>`), a, b, { sfx: 'pop' });
  }
  function bottomTag(html, a, b, cls = 'soft', top = 1330) { return add(ctr(top, `<div class="chip ${cls}">${html}</div>`), a, b); }
  function topChip(html, a, b, cls = '', top = CARD_TOP + 10) { return add(ctr(top, `<div class="chip ${cls}">${html}</div>`), a, b); }
  // five compact flag-and-name cards in a row
  function flagRow(order, times, b, top = 1268) {
    const names = { THA: ['th', 'ไทย'], MYS: ['my', 'มาเลเซีย'], SGP: ['sg', 'สิงคโปร์'], IDN: ['id', 'อินโดนีเซีย'], PHL: ['ph', 'ฟิลิปปินส์'] };
    order.forEach((id, i) => {
      const [c, n] = names[id]; const x = 540 - (5 * 176 - 8) / 2 + i * 176;
      add(`<div class="fc" style="left:${x}px;top:${top}px">${flag(c)}<div class="n">${n}</div></div>`, times[i], b, { sfx: 'pop' });
    });
  }
  const ANCHOR_LL = { THA: [101.0, 15.6], MYS: [101.9, 4.3], SGP: [103.82, 1.35], IDN: [114.0, -0.8], PHL: [123.3, 12.2], BRN: [114.7, 4.55], VNM: [106.4, 14.2], MMR: [96.2, 21.5] };
  const TH_NAME = { THA: 'ไทย', MYS: 'มาเลเซีย', SGP: 'สิงคโปร์', IDN: 'อินโดนีเซีย', PHL: 'ฟิลิปปินส์', BRN: 'บรูไน', VNM: 'เวียดนาม', MMR: 'เมียนมา' };
  const CC = { THA: 'th', MYS: 'my', SGP: 'sg', IDN: 'id', PHL: 'ph', BRN: 'bn', VNM: 'vn', MMR: 'mm' };
  // map name tags for the regional overview (Singapore's tag sits in the Java Sea with a leader to its pin)
  function overviewTags(ids, times, b, cls = '') {
    ids.forEach((id, i) => {
      if (id === 'SGP') {
        anchor(ANCHOR_LL.SGP, pinHTML() + tagHTML(TH_NAME.SGP, 70, 92, cls) + `<svg style="position:absolute;left:0;top:0;overflow:visible" width="1" height="1"><line x1="0" y1="0" x2="58" y2="66" stroke="#A85FBA" stroke-width="3"/></svg>`, times[i], b, { sfx: false });
      } else anchor(ANCHOR_LL[id], tagHTML(TH_NAME[id], 0, 0, cls), times[i], b, { sfx: false });
    });
  }

  // =============== SCENE 01 — HOOK (01_hook.mp3) ===============
  // first frame: title already on screen
  add(ctr(330, `<div class="glass or" style="padding:34px 56px;text-align:center">
      <div style="font-size:74px;font-weight:800;line-height:1.2;color:var(--orchidD)">เตรียมสอบนายสิบตำรวจ</div>
      <div style="font-size:44px;font-weight:600;color:var(--ink2);margin-top:6px">วิชาสังคมศึกษา</div>
      <div style="margin-top:16px;display:inline-flex;align-items:center;gap:14px;font-size:54px;font-weight:800;color:var(--ink)"><span class="chip" style="font-size:52px;padding:4px 26px">5</span>ประเทศผู้ก่อตั้งอาเซียน</div>
    </div>`), -2, hk + B.hook.notAll - .15, { sfx: false });
  topChip(`สมาชิกปัจจุบัน <span style="font-size:48px">≠</span> ผู้ก่อตั้งทั้งหมด`, hk + B.hook.notAll + .3, hk + B.hook.five - .2, '', 330);
  add(`<div style="position:absolute;left:0;width:1080px;top:600px;text-align:center"><div class="big5">5</div><div class="chip" style="margin-top:-10px">ประเทศผู้ก่อตั้ง</div></div>`, hk + B.hook.five + .4, hk + B.hook.examHas - .1, { sfx: 'sparkle', from: .2 });
  [['BRN', 'brunei', 'บรูไน', 0, -64], ['VNM', 'vietnam', 'เวียดนาม', 0, -58], ['MMR', 'myanmar', 'เมียนมา', 0, -58]].forEach(([id, k, n, dx, dy]) =>
    anchor(ANCHOR_LL[id], pinHTML() + tagHTML(n, dx, dy, '', CC[id]), hk + B.hook[k] - .15, hk + 19.6));
  topChip('ข้อสอบมีทั้ง 3 ประเทศนี้…', hk + B.hook.examHas + .1, hk + B.hook.whoFounded - .15, 'soft', 330);
  topChip('ใครคือ <span style="text-decoration:underline;text-underline-offset:10px">ผู้ก่อตั้ง</span> ?', hk + B.hook.whoFounded, hk + 19.7, '', 330);
  topChip('✈ บินดูบนแผนที่จริง', hk + B.hook.fly + .2, st - .2, '', 330);

  // =============== SCENE 02 — BANGKOK, 1967 (02_story.mp3) ===============
  add(ctr(300, `<div class="glass or" style="padding:24px 50px;display:flex;align-items:center;gap:26px">${ICON.cal(86, '#A85FBA')}<div><div style="font-size:64px;font-weight:800;line-height:1.15">8 สิงหาคม 2510</div><div style="font-size:32px;font-weight:600;color:var(--ink2);letter-spacing:2px">8 August 1967</div></div></div>`), st + .15, st + 6.6, { sfx: 'page' });
  anchor(GEO.bangkok, pinHTML() + tagHTML(`<div style="text-align:center;line-height:1.15">กรุงเทพมหานคร<div style="font-size:24px;color:var(--ink2);font-weight:600">Bangkok, Thailand</div></div>`, 0, 92, 'big'), st + B.story.bangkok + .3, st + 6.9);
  // Bangkok Declaration infographic (educational illustration, not archival material)
  const decl = add(`<div style="position:absolute;left:90px;top:330px;width:900px;height:1080px" class="glass or">
      <div style="position:absolute;left:0;width:900px;top:40px;text-align:center"><span class="chip soft" style="font-size:32px">ผู้แทนจาก 5 ประเทศ · พ.ศ. 2510</span></div>
      <svg id="doc" style="position:absolute;left:300px;top:150px" width="300" height="380" viewBox="0 0 300 380">
        <rect x="18" y="14" width="264" height="352" rx="18" fill="#F3EBFA"/><rect x="8" y="4" width="264" height="352" rx="18" fill="#fff" stroke="#A85FBA" stroke-width="4"/>
        <text x="140" y="62" text-anchor="middle" font-family="Prompt" font-weight="800" font-size="26" fill="#86449E">ASEAN</text>
        <text x="140" y="94" text-anchor="middle" font-family="Prompt" font-weight="600" font-size="17" fill="#5B6680">DECLARATION</text>
        ${[130, 160, 190, 220, 250].map(y => `<rect x="44" y="${y}" width="${y === 250 ? 120 : 192}" height="9" rx="4.5" fill="#E2D6EE"/>`).join('')}
        <path id="sig" d="M60 312 C80 280 96 330 116 300 S150 290 160 312 S200 300 222 296" fill="none" stroke="#86449E" stroke-width="5" stroke-linecap="round"/>
        <circle cx="228" cy="322" r="24" fill="none" stroke="#A85FBA" stroke-width="4"/><circle cx="228" cy="322" r="14" fill="#E9D4F2"/>
      </svg>
      ${['id', 'my', 'ph', 'sg', 'th'].map((c, i) => { const ang = Math.PI * (1.08 + i * .21); const x = 450 + Math.cos(ang) * 340 - 50, y = 340 + Math.sin(ang) * -1 * 0 + [40, -80, -130, -80, 40][i] + 0; return `<img class="flag dflag" src="${FL(c)}" style="position:absolute;width:100px;height:75px;left:${[60, 110, 400, 690, 740][i]}px;top:${[470, 230, 560, 230, 470][i]}px">`; }).join('')}
      <div style="position:absolute;left:0;width:900px;top:660px;text-align:center">
        <div style="font-size:72px;font-weight:800;color:var(--orchidD);line-height:1.2">ปฏิญญากรุงเทพ</div>
        <div style="font-size:34px;font-weight:600;color:var(--ink2);letter-spacing:2px">Bangkok Declaration</div>
      </div>
      <div id="declFound" style="position:absolute;left:0;width:900px;top:820px;text-align:center">
        <span class="chip" style="font-size:46px">ก่อตั้งอาเซียน · ASEAN</span>
        <div style="font-size:29px;font-weight:600;color:var(--ink);margin-top:16px">สมาคมประชาชาติแห่งเอเชียตะวันออกเฉียงใต้</div>
      </div>
      <div style="position:absolute;left:0;width:900px;top:1030px;text-align:center;font-size:21px;color:var(--ink2)">ภาพประกอบเพื่อการศึกษา (ไม่ใช่ภาพถ่ายจริง)</div>
    </div>`, st + B.story.delegates + .1, st + 17.2, { sfx: 'page' });
  const dflags = [...decl.el.querySelectorAll('.dflag')], sig = decl.el.querySelector('#sig'), declFound = decl.el.querySelector('#declFound');
  const SIG_LEN = 260; sig.setAttribute('stroke-dasharray', SIG_LEN);
  dflags.forEach((_, i) => sfx('pop', st + B.story.delegates + .5 + i * .22, .45));
  sfx('sparkle', st + B.story.founded, .6);
  // five unlabelled targets
  ['THA', 'MYS', 'SGP', 'IDN', 'PHL'].forEach((id, i) => anchor(ANCHOR_LL[id], `<div class="q">?</div>`, st + B.story.where + .4 + i * .2, kn - .05, { sfx: i ? false : 'pop' }));
  topChip('5 ประเทศนี้ อยู่ตรงไหนบนแผนที่?', st + B.story.where + .1, kn - .1, '', 300);

  // =============== SCENE 03 — JOURNEY THROUGH FIVE COUNTRIES (03_knowledge.mp3) ===============
  const kB = B.know;
  countryCard('th', 'ประเทศไทย', 'THAILAND', kn + .05, kn + 6.2);
  leader([540, 470], ANCHOR_LL.THA, kn + .3, kn + 6.0);
  bottomTag('ประเทศแรกที่ซูมมาถึง', kn + kB.firstZoom, kn + kB.birthplace - .1);
  anchor(GEO.bangkok, pinHTML() + tagHTML('กรุงเทพฯ', 0, 54, 'sub'), kn + kB.birthplace, kn + 6.2);
  bottomTag(`สถานที่ก่อตั้งอาเซียน <span class="or-t">· 2510</span>`, kn + kB.birthplace + .1, kn + 6.2);

  bottomTag('จากไทย ลงมาทางใต้ ↓', kn + kB.south + .1, kn + kB.malaysia - .3);
  countryCard('my', 'มาเลเซีย', 'MALAYSIA', kn + kB.malaysia - .15, kn + 12.8);
  anchor([101.6, 4.6], tagHTML('คาบสมุทรมลายู', 0, 0, 'sub'), kn + kB.malaysia + .3, kn + 12.8);
  anchor([113.4, 2.6], tagHTML('เกาะบอร์เนียว', 0, 0, 'sub'), kn + kB.borneoWord - .1, kn + 12.8);
  bottomTag('ดินแดน 2 ส่วน: คาบสมุทร + บอร์เนียว', kn + kB.borneo + .4, kn + 12.8);

  countryCard('sg', 'สิงคโปร์', 'SINGAPORE', kn + kB.singapore - .2, kn + 19.2);
  bottomTag('ปลายคาบสมุทรมลายู', kn + kB.tip + .2, kn + kB.singapore - .3);
  anchor(ANCHOR_LL.SGP, pinHTML(), kn + 14.9, kn + 19.3, { sfx: false });
  magnifier({ a: kn + 15.1, b: kn + 19.3, x: 540, y: 1120, size: 330, label: 'ภาพขยาย (ขนาดจริงเล็กมาก)', target: ANCHOR_LL.SGP,
    cam: { lon: 103.82, lat: 1.36, R: 42000, hd: 0, pt: 0 }, hl: [{ id: 'SGP', a: 0, b: 1e9, lw: 4 }] });
  bottomTag('ประเทศเล็ก แต่เป็น 1 ใน 5 ผู้ก่อตั้ง', kn + kB.small + .2, kn + 19.3, 'soft', 1370);

  countryCard('id', 'อินโดนีเซีย', 'INDONESIA', kn + kB.indonesia - .15, kn + 24.9);
  bottomTag('ประเทศหมู่เกาะขนาดใหญ่ ทางตอนใต้', kn + kB.archipelago + .2, kn + 24.9);

  countryCard('ph', 'ฟิลิปปินส์', 'PHILIPPINES', kn + kB.philippines - .15, kn + 30.8);
  leader([540, 470], [121.8, 15.6], kn + kB.philippines + .2, kn + 30.6);
  bottomTag('หมู่เกาะ ทางตะวันออกของภูมิภาค', kn + kB.islands + .2, kn + 30.8);

  topChip('5 ประเทศผู้ก่อตั้งอาเซียน', kn + kB.allFive + .1, ex - .15, '', 300);
  overviewTags(FIVE, FIVE.map((_, i) => kn + kB.allFive + .5 + i * .15), ex - .1);
  flagRow(FIVE, ['rTH', 'rMY', 'rSG', 'rID', 'rPH'].map(k => kn + kB[k] - .1), ex - .1);

  // =============== SCENE 04 — LATER-MEMBER TRAPS (04_explanation.mp3) ===============
  const eB = B.expl;
  add(`<div style="position:absolute;left:90px;top:560px;width:900px;padding:40px 40px 46px;text-align:center" class="glass or">
      <span class="chip" style="font-size:38px">จุดหลอก!</span>
      <div style="font-size:54px;font-weight:800;line-height:1.35;margin-top:24px"><span class="or-t">ผู้ก่อตั้ง</span> ≠ สมาชิกที่<br>เข้าร่วมภายหลัง</div>
      <div style="display:flex;align-items:center;justify-content:center;gap:22px;margin-top:34px;font-size:38px;font-weight:700">
        <span class="chip" style="font-size:38px">2510</span><svg width="110" height="30"><path d="M4 15h96M84 4l16 11-16 11" fill="none" stroke="#A85FBA" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="chip slate" style="font-size:38px">ปีต่อมา</span></div>
    </div>`, ex + .15, ex + 4.35);
  bottomTag('บางประเทศ เข้าร่วมภายหลัง', ex + eB.later + .2, ex + eB.brunei - .2);
  countryCard('bn', 'บรูไน', '', ex + eB.brunei - .15, ex + 10.9, { later: 1, yr: 'พ.ศ. 2527 · เข้าร่วมภายหลัง' });
  anchor(ANCHOR_LL.BRN, pinHTML('slate'), ex + 7.4, ex + 11.0, { sfx: false });
  magnifier({ a: ex + 7.6, b: ex + 11.0, x: 540, y: 1150, size: 330, label: 'ภาพขยาย: บรูไน บนเกาะบอร์เนียว', target: ANCHOR_LL.BRN,
    cam: { lon: 114.75, lat: 4.55, R: 12500, hd: 0, pt: 0 }, hl: [{ id: 'BRN', a: 0, b: 1e9, kind: 'later', lw: 4 }] });
  countryCard('vn', 'เวียดนาม', '', ex + eB.vietnam - .15, ex + 14.5, { later: 1, yr: 'พ.ศ. 2538 · เข้าร่วมภายหลัง' });
  leader([540, 470], ANCHOR_LL.VNM, ex + eB.vietnam + .2, ex + 14.4, { col: '#5B6680' });
  countryCard('mm', 'เมียนมา', '', ex + eB.myanmar - .15, ex + 18.1, { later: 1, yr: 'พ.ศ. 2540 · เข้าร่วมภายหลัง' });
  leader([540, 470], ANCHOR_LL.MMR, ex + eB.myanmar + .2, ex + 18.0, { col: '#5B6680' });
  topChip('ทั้ง 3 ประเทศ ไม่ใช่ผู้ก่อตั้ง', ex + eB.notFounders + .1, ex + 23.0, 'slate', 300);
  ['BRN', 'VNM', 'MMR'].forEach(id => anchor(ANCHOR_LL[id], tagHTML(TH_NAME[id], 0, 0, 'slate'), ex + 19.0, ex + 23.0, { sfx: false }));
  add(`<div style="position:absolute;left:70px;top:1180px;width:455px;height:230px;padding:22px 26px" class="glass or">
      <div style="font-size:34px;font-weight:800;color:var(--orchidD)">ผู้ก่อตั้ง · 2510</div>
      <div style="display:flex;gap:10px;margin-top:22px">${['th', 'my', 'sg', 'id', 'ph'].map(c => `<img class="flag" src="${FL(c)}" style="width:68px;height:51px">`).join('')}</div>
      <div style="font-size:26px;color:var(--ink2);margin-top:16px;font-weight:600">5 ประเทศผู้ก่อตั้ง</div></div>`, ex + 19.2, ex + 23.0);
  add(`<div style="position:absolute;left:555px;top:1180px;width:455px;height:230px;padding:22px 26px" class="glass cfc later" >
      <div><div style="font-size:34px;font-weight:800;color:#46506A">เข้าร่วมภายหลัง</div>
      ${[['bn', 'บรูไน', '2527'], ['vn', 'เวียดนาม', '2538'], ['mm', 'เมียนมา', '2540']].map(([c, n, y]) => `<div style="display:flex;align-items:center;gap:12px;font-size:28px;font-weight:700;margin-top:8px"><img class="flag" src="${FL(c)}" style="width:44px;height:33px;border-radius:5px">${n} <span class="ink2">${y}</span></div>`).join('')}</div></div>`, ex + 19.5, ex + 23.0);
  add(`<div style="position:absolute;left:90px;top:600px;width:900px;padding:44px 40px;text-align:center" class="glass or">
      <div style="font-size:56px;font-weight:800;line-height:1.3">อ่านให้ชัดว่า<br>โจทย์ถามอะไร</div>
      <div id="askRow" style="display:flex;justify-content:center;gap:26px;margin-top:36px">
        <span class="chip slate" style="font-size:42px">สมาชิก?</span><span class="chip" style="font-size:42px">ผู้ก่อตั้ง?</span></div>
    </div>`, ex + eB.read + .1, ex + 29.0);
  const askChips = [...ov.lastChild.querySelectorAll('.chip')];

  // =============== SCENE 05 — QUIZ (05_quiz.mp3) + SCENE 06 — COUNTDOWN ===============
  const qB = B.quiz;
  const qHead = add(ctr(270, `<div class="chip" style="font-size:36px">ทดสอบความรู้ · สังคมศึกษา</div>`), qz + .1, an + .05);
  const qCard = add(`<div class="qcard2 glass or" style="top:350px"><div class="q" style="font-size:44px">ข้อใดประกอบด้วยประเทศ<span class="or-t">ผู้ร่วมก่อตั้ง</span><br>อาเซียนครบทั้ง 5 ประเทศ?</div></div>`, qz + qB.question, an + 2.3, { sfx: 'page' });
  const OPTS = [
    ['ก', 'ไทย – มาเลเซีย –', 'ฟิลิปปินส์ – สิงคโปร์ – บรูไน'],
    ['ข', 'ไทย – อินโดนีเซีย –', 'มาเลเซีย – สิงคโปร์ – เวียดนาม'],
    ['ค', 'อินโดนีเซีย – มาเลเซีย –', 'ฟิลิปปินส์ – สิงคโปร์ – ไทย'],
    ['ง', 'อินโดนีเซีย – มาเลเซีย –', 'ฟิลิปปินส์ – ไทย – เมียนมา'],
  ];
  const CORRECT = 2;
  const OPT_TOP = 628, OPT_STEP = 160;
  const optEls = OPTS.map(([b, l1, l2], i) => {
    const el = h(`<div class="opt2" style="top:${OPT_TOP + i * OPT_STEP}px"><div class="ok"></div><div class="ring"></div><div class="b">${b}</div><div class="tx">${l1}<br>${l2}</div><div class="chk">${ICON.check('#fff', 50)}</div></div>`);
    ov.appendChild(el); sfx('pop', qz + qB.opt[i], .55);
    return { el, ok: el.querySelector('.ok'), ring: el.querySelector('.ring'), chk: el.querySelector('.chk'), b: el.querySelector('.b') };
  });
  const capQ = add(ctr(1300, `<div class="glass" style="padding:20px 36px;text-align:center;font-size:34px;font-weight:600;line-height:1.4">ทุกข้อมีประเทศสมาชิกอาเซียนจริง<br><span class="or-t" style="font-weight:800">แต่ครบ 5 ผู้ก่อตั้ง มีเพียงข้อเดียว</span></div>`), qz + qB.allMembers + .1, qz + qB.think - .15);
  const thinkChip = add(ctr(1320, `<div class="chip" style="font-size:40px">${ICON.timer(46, '#fff')} ให้เวลาคิด 5 วินาที</div>`), qz + qB.think + .05, cd - .3);
  // FiveSecondCountdown: exactly CD_LEN s (150 frames); orchid ring, neutral (no answer hint)
  const CDS = 176, cdR = CDS * .4, cdC = 2 * Math.PI * cdR;
  const cdEl = add(`<div class="cd2" style="left:${540 - CDS / 2}px;top:1272px;width:${CDS}px;height:${CDS}px">
      <svg width="${CDS}" height="${CDS}" style="position:absolute;inset:0"><circle cx="${CDS / 2}" cy="${CDS / 2}" r="${CDS * .48}" fill="rgba(255,255,255,.95)"/>
      <circle cx="${CDS / 2}" cy="${CDS / 2}" r="${cdR}" fill="none" stroke="#EFE3F5" stroke-width="13"/>
      <circle class="arc" cx="${CDS / 2}" cy="${CDS / 2}" r="${cdR}" fill="none" stroke="#A85FBA" stroke-width="13" stroke-linecap="round" stroke-dasharray="${cdC}" transform="rotate(-90 ${CDS / 2} ${CDS / 2})"/></svg>
      <div class="num" style="font-size:96px"></div></div>`, cd - .25, cd + CD_LEN, { sfx: false, d: .25, out: .2 });
  const cdArc = cdEl.el.querySelector('.arc'), cdNum = cdEl.el.querySelector('.num');
  for (let i = 0; i < 5; i++) sfx(i < 4 ? 'tick' : 'tick2', cd + i, 1);
  mark('countdown_start', cd); mark('countdown_end', cd + CD_LEN);

  // =============== SCENE 07 — ANSWER WITH GEOGRAPHIC PROOF (06_answer.mp3) ===============
  const aB = B.ans;
  const REVEAL = an + aB.choice;          // "ข้อ ค" — strictly after the countdown
  sfx('success', REVEAL, .9); mark('reveal', REVEAL);
  add(ctr(270, `<div class="chip ok" style="font-size:40px">เฉลย</div>`), an + aB.reveal + .05, an + 2.3, { sfx: false });
  const ansBar = add(ctr(300, `<div class="glass" style="padding:18px 30px;display:flex;align-items:center;gap:20px;box-shadow:0 14px 30px rgba(34,197,94,.25),0 0 0 4px #fff,0 0 0 8px rgba(34,197,94,.7)">
      <div style="width:74px;height:74px;border-radius:50%;background:var(--ok);display:grid;place-items:center;flex:none">${ICON.check('#fff', 46)}</div>
      <div style="font-size:34px;font-weight:700;line-height:1.35">ค. อินโดนีเซีย – มาเลเซีย –<br>ฟิลิปปินส์ – สิงคโปร์ – ไทย</div></div>`), an + 2.4, an + 12.3, { sfx: false });
  overviewTags(['IDN', 'MYS', 'PHL', 'SGP', 'THA'], ['nID', 'nMY', 'nPH', 'nSG', 'nTH'].map(k => an + aB[k] - .05), an + 12.3);
  bottomTag(`5 ประเทศผู้ก่อตั้งอาเซียน <span style="opacity:.85">· 8 สิงหาคม 2510</span>`, an + aB.year + .1, an + 12.3, '', 1330);
  add(ctr(330, `<div class="chip soft" style="font-size:42px">ข้ออื่นผิดตรงไหน?</div>`), an + aB.others, an + 25.8);
  // DistractorCorrection rows: wrong country leaves the "ผู้ก่อตั้ง" box, the founder it replaced moves in
  const CROWS = [
    ['ก', 'a', ['bn', 'บรูไน'], ['id', 'อินโดนีเซีย'], 'aWrong', 'aRight', 470],
    ['ข', 'b', ['vn', 'เวียดนาม'], ['ph', 'ฟิลิปปินส์'], 'bWrong', 'bRight', 700],
    ['ง', 'd', ['mm', 'เมียนมา'], ['sg', 'สิงคโปร์'], 'dWrong', 'dRight', 930],
  ].map(([L, k, w, r, kw, kr, top]) => {
    const it = add(`<div class="crow" style="top:${top}px"><div class="b">${L}</div><div class="box"><div class="lab">ผู้ก่อตั้ง</div></div>
        <div class="w">${flag(w[0])}${w[1]}</div><div class="r">${flag(r[0])}${r[1]} ${ICON.check('#22C55E', 34)}</div><div class="out">เข้าร่วมภายหลัง ✕ ไม่ใช่ผู้ก่อตั้ง</div></div>`, an + aB[k] - .1, an + 25.8);
    sfx('ding', an + aB[kr], .6); sfx('whoosh', an + aB[kw] + .1, .5);
    return { ...it, w: it.el.querySelector('.w'), r: it.el.querySelector('.r'), out: it.el.querySelector('.out'), tw: an + aB[kw], tr: an + aB[kr] };
  });
  add(ctr(1190, `<div class="chip" style="font-size:42px">จำให้แม่น!</div>`), an + aB.remember, an + 25.8, { sfx: 'sparkle' });
  topChip('5 ประเทศผู้ก่อตั้ง ได้แก่', an + aB.recap + .1, pr - .1, '', 300);
  overviewTags(['IDN', 'MYS', 'PHL', 'SGP', 'THA'], ['fID', 'fMY', 'fPH', 'fSG', 'fTH'].map(k => an + aB[k] - .05), pr + 7.2);
  flagRow(['IDN', 'MYS', 'PHL', 'SGP', 'THA'], ['fID', 'fMY', 'fPH', 'fSG', 'fTH'].map(k => an + aB[k] - .1), pr - .1);

  // =============== SCENE 08 — NAISIBPRO ENDING (07_promotion.mp3) ===============
  const pB = B.promo;
  add(`<div style="position:absolute;left:140px;top:640px;width:800px;padding:44px 40px;text-align:center" class="glass or">
      <svg width="110" height="100" viewBox="0 0 24 22"><path d="M3 3h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10l-5 4v-4H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#A85FBA"/><circle cx="7.5" cy="10" r="1.4" fill="#fff"/><circle cx="12" cy="10" r="1.4" fill="#fff"/><circle cx="16.5" cy="10" r="1.4" fill="#fff"/></svg>
      <div style="font-size:58px;font-weight:800;line-height:1.3;margin-top:10px">คุณตอบถูกข้อ <span class="or-t">ค.</span> ไหม?</div>
      <div style="font-size:34px;font-weight:600;color:var(--ink2);margin-top:8px">คอมเมนต์มาบอกกันหน่อย!</div></div>`, pr + pB.comment + .05, pr + 3.4, { sfx: 'msg' });
  topChip('เห็นตำแหน่งบนแผนที่แล้ว จำง่ายขึ้นไหม?', pr + pB.map + .1, pr + 7.2, '', 300);
  add(`<div style="position:absolute;left:90px;top:560px;width:900px;padding:40px;text-align:center" class="glass or">
      <span class="chip" style="font-size:36px">ระวัง choice หลอก!</span>
      <div style="font-size:56px;font-weight:800;margin-top:24px"><span class="or-t">ผู้ก่อตั้ง</span> ≠ สมาชิกภายหลัง</div>
      <div style="display:flex;justify-content:center;gap:40px;margin-top:34px">
        <div><div style="display:flex;gap:8px">${['th', 'my', 'sg', 'id', 'ph'].map(c => `<img class="flag" src="${FL(c)}" style="width:62px;height:46px">`).join('')}</div><div style="font-size:30px;font-weight:700;color:var(--orchidD);margin-top:12px">ผู้ก่อตั้ง 2510</div></div>
        <div><div style="display:flex;gap:8px">${['bn', 'vn', 'mm'].map(c => `<img class="flag" src="${FL(c)}" style="width:62px;height:46px">`).join('')}</div><div style="font-size:30px;font-weight:700;color:#46506A;margin-top:12px">เข้าร่วมภายหลัง</div></div>
      </div></div>`, pr + pB.trap + .1, pr + 12.9);
  topChip('ฝึกข้อสอบนายสิบตำรวจ อีกเยอะ ๆ', pr + pB.practice + .1, pr + pB.brand - .1, '', 760);
  const logoIt = add(`<div style="position:absolute;left:0;width:1080px;top:420px;text-align:center"><img class="logo-big" src="${NSP.BASE}brand/logo.png"><div class="wm">NaiSibPro</div><div style="font-size:48px;font-weight:800;color:var(--ink);margin-top:6px">นายสิบโปร</div></div>`, pr + pB.brand - .05, 1e9, { sfx: 'sparkle', el: true });
  add(ctr(1200, `<div class="glass or" style="padding:20px 44px;font-size:46px;font-weight:800">ข้อสอบมากกว่า<span class="or-t">หมื่นข้อ</span></div>`), pr + pB.bank + .05, pr + pB.cta - .2);
  add(ctr(1330, `<div class="chip" style="font-size:40px">อัปเดตทุกสัปดาห์</div>`), pr + pB.weekly, pr + pB.cta - .2);
  const ctaT = [pB.cta, pB.cta + .75, pB.cta + 1.45];
  const ctaIcons = [
    `<svg width="70" height="70" viewBox="0 0 24 24"><path d="M2 10h4v11H2zM8 21V10l5-8c1.6 0 2.6 1.2 2.2 2.8L14.5 9H20a2 2 0 0 1 2 2.3l-1.4 7.7A2.5 2.5 0 0 1 18 21z" fill="#fff"/></svg>`,
    `<svg width="70" height="70" viewBox="0 0 24 24"><path d="M14 4l7 7-7 7v-4c-5 0-8.5 1.5-11 5 1-5 4-10 11-11z" fill="#fff"/></svg>`,
    `<svg width="70" height="70" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.5" fill="#fff"/><path d="M3 21c0-4.5 4-7.5 9-7.5s9 3 9 7.5z" fill="#fff"/></svg>`,
  ];
  const ctas = ['LIKE', 'SHARE', 'FOLLOW'].map((n, i) => add(`<div class="cta" style="position:absolute;left:${540 - 345 + i * 235}px;top:1180px"><div class="ic">${ctaIcons[i]}</div><div class="t">${n}</div></div>`, pr + ctaT[i], 1e9, { sfx: 'pop' }));
  add(ctr(1430, `<div style="font-size:30px;font-weight:700;color:var(--ink2);letter-spacing:3px">LIKE · SHARE · FOLLOW</div>`), pr + pB.cta + 1.6, 1e9, { sfx: false });
  add(`<div style="position:absolute;left:0;width:1080px;top:1500px;text-align:center;font-size:19px;line-height:1.45;color:rgba(38,54,79,.75)">แผนที่ภูมิประเทศ: Mapzen Terrain Tiles · USGS SRTM/GMTED2010 · NOAA ETOPO1 · Geoscience Australia และอื่น ๆ<br>เขตแดน: Natural Earth · ธง: flag-icons (MIT) · เครดิตฉบับเต็มในคำอธิบายคลิป</div>`, pr + pB.bye, 1e9, { sfx: false, from: 1, dy: 0 });
  mark('endcard', pr + pB.bye);

  // ---------------- per-frame drawing ----------------
  function placeAnchor(proj, ll) { const p = proj(ll[0], ll[1]); return [p[0], p[1], p[2]]; }
  const FLASH_D = .7;

  function drawMags(t, proj, tp) {
    MAGS.forEach(m => {
      const l = life(t, m.a, m.b, { d: .5, from: .2, dy: 0, out: .3 });
      const show = l.o > .001;
      tf(m.el, { s: l.s, o: l.o });
      m.lab.style.opacity = l.o; m.lab.style.visibility = show ? 'visible' : 'hidden';
      m.lab.style.transform = `translateX(-50%) scale(${l.s})`;
      m.g.style.display = show ? '' : 'none'; if (!show) return;
      MAP.drawMagnifier(m.cx, m.size, m.cam, t, m.hl, { ...tp, cloud: 0, exag: tp.exag * .6 });
      const [x, y] = placeAnchor(proj, m.target);
      const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy) || 1, r0 = m.size / 2 + 14;
      const ln = m.g.querySelector('line'), c = m.g.querySelector('circle');
      ln.setAttribute('x1', m.x + dx / d * r0); ln.setAttribute('y1', m.y + dy / d * r0);
      ln.setAttribute('x2', x - dx / d * 24); ln.setAttribute('y2', y - dy / d * 24);
      c.setAttribute('cx', x); c.setAttribute('cy', y); m.g.style.opacity = l.o;
    });
  }

  // terrain look over time: clouds on wide views, a slowly sweeping sun, mountains that dip during
  // a camera move and rise (with a small overshoot) when the camera arrives
  const MOVES = [];
  for (let i = 0; i < TRACK.length - 1; i++) if (TRACK[i][1] !== TRACK[i + 1][1]) MOVES.push([TRACK[i][0], TRACK[i + 1][0]]);
  function terrainParams(t, cam) {
    let rise = 1;
    for (const [a, b] of MOVES) {
      if (t >= a && t < b) rise = Math.min(rise, 1 - .5 * Math.sin(Math.PI * (t - a) / (b - a)));
      else if (t >= b && t < b + 1.6) rise = Math.max(.5, rise) * (1 + .35 * Math.sin(Math.PI * (t - b) / 1.6));
    }
    const zoomEx = lerp(16, 7, clamp((Math.log(cam.R) - Math.log(800)) / (Math.log(8000) - Math.log(800))));
    return {
      exag: zoomEx * rise,
      cloud: clamp((1150 - cam.R) / 500) * .9,
      sunAz: 300 + 40 * Math.sin(t * .085) + 10 * Math.sin(t * .23),
      sunEl: 34 + 6 * Math.sin(t * .05),
      sat: 1.15,
    };
  }

  // ripple rings where a founder lights up
  const RIPPLES = HLS.filter(h => (h.kind || 'founder') === 'founder' && ANCHOR_LL[h.id]).map(h => ({ ll: ANCHOR_LL[h.id], t0: h.a + .2 }));
  function drawRipples(t, proj) {
    RIPPLES.forEach(r => {
      const u = t - r.t0; if (u < 0 || u > 1.6) return;
      const [x, y] = placeAnchor(proj, r.ll);
      for (let k = 0; k < 3; k++) {
        const v = (u - k * .22) / 1.1; if (v < 0 || v > 1) continue;
        ctx.save(); ctx.globalAlpha = (1 - v) * .9; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6 * (1 - v) + 1.5;
        ctx.shadowColor = 'rgba(168,95,186,.9)'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.ellipse(x, y, 30 + v * 190, (30 + v * 190) * .62, 0, 0, 7); ctx.stroke(); ctx.restore();
      }
    });
  }

  // virtual flight route between the five founders (an educational path, not a travel route)
  const ROUTE = [['THA', 'MYS', kn + 6.2, kn + 8.3], ['MYS', 'SGP', kn + 12.8, kn + 15.0], ['SGP', 'IDN', kn + 19.0, kn + 20.4], ['IDN', 'PHL', kn + 24.8, kn + 26.1]];
  const ROUTE_END = kn + 33.5;
  function bez(a, c, b, u) { return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]]; }
  function drawRoute(t, proj) {
    if (t < ROUTE[0][2] || t > ROUTE_END + .6) return;
    const fade = 1 - clamp((t - ROUTE_END) / .6);
    ROUTE.forEach(([A, Bc, a, b]) => {
      if (t < a) return;
      const p = E.inOut(clamp((t - a) / (b - a)));
      const P0 = placeAnchor(proj, ANCHOR_LL[A]), P1 = placeAnchor(proj, ANCHOR_LL[Bc]);
      const mx = (P0[0] + P1[0]) / 2, my = (P0[1] + P1[1]) / 2, dx = P1[0] - P0[0], dy = P1[1] - P0[1], L = Math.hypot(dx, dy) || 1;
      const C = [mx + dy / L * L * .28 * (dx > 0 ? -1 : 1), my - Math.abs(dx / L) * L * .28];
      ctx.save(); ctx.globalAlpha = fade * (t > b + 3 ? .55 : 1);
      ctx.beginPath(); const N = 40;
      for (let i = 0; i <= N * p; i++) { const q = bez(P0, C, P1, i / N); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
      ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 60; ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(134,68,158,.9)'; ctx.shadowBlur = 12; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke();
      ctx.restore();
      if (p > 0 && p < 1) {   // the plane
        const q = bez(P0, C, P1, p), q2 = bez(P0, C, P1, Math.min(1, p + .02));
        const ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]);
        ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang); ctx.scale(1.5, 1.5);
        ctx.shadowColor = 'rgba(38,54,79,.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 8;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#86449E'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(4, -4); ctx.lineTo(-6, -20); ctx.lineTo(-12, -20); ctx.lineTo(-6, -4); ctx.lineTo(-16, -3); ctx.lineTo(-22, -10); ctx.lineTo(-25, -10); ctx.lineTo(-21, 0);
        ctx.lineTo(-25, 10); ctx.lineTo(-22, 10); ctx.lineTo(-16, 3); ctx.lineTo(-6, 4); ctx.lineTo(-12, 20); ctx.lineTo(-6, 20); ctx.lineTo(4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    });
  }

  function draw(t) {
    // pastel mesh drift
    mesh.forEach((el, i) => { const m = meshDef[i]; tf(el, { x: m.x - m.r + Math.sin(t * .17 + i * 1.7) * 80, y: m.y - m.r + Math.cos(t * .14 + i) * 70, s: 1 + .06 * Math.sin(t * .3 + i) }); });
    // map
    const cam = MAP.camAt(t), proj = MAP.makeProj(cam);
    const tp = terrainParams(t, cam);
    drawMags(t, proj, tp);                       // magnifier insets use the GL canvas first
    TERRAIN.render(cam, t, tp);
    MAP.drawBase(ctx, proj);
    MAP.drawHighlights(ctx, proj, t);
    drawRipples(t, proj); drawRoute(t, proj);
    const [vo, vb] = veilAt(t);
    $('veil').style.opacity = vo;
    $('map').style.filter = vb > .05 ? `blur(${vb.toFixed(2)}px)` : '';
    $('credit').style.opacity = (1 - clamp(vo * 1.6)) * clamp(t / .5 + 1);
    // flash
    let fo = 0; FLASH.forEach(x => { const u = (t - x) / FLASH_D; if (u > -.5 && u < .5) fo = Math.max(fo, Math.cos(u * Math.PI) * .55); });
    $('flash').style.opacity = fo;

    // anchored pins / tags
    ANCH.forEach(it => {
      const l = life(t, it.a, it.b, { d: .45, from: .3, dy: 0, out: .3 });
      if (l.o <= .001) { it.el.style.visibility = 'hidden'; return; }
      const [x, y, vis] = placeAnchor(proj, it.ll);
      it.el.style.left = x + 'px'; it.el.style.top = y + 'px';
      tf(it.el, { s: l.s, o: l.o * clamp(vis * 8) * (1 - clamp(vo * 1.4)) });
      const ring = it.el.querySelector('.ring'); if (ring) { const u = ((t - it.a) % 1.4) / 1.4; ring.style.transform = `scale(${1 + u * 2.2})`; ring.style.opacity = 1 - u; }
    });
    // leaders
    LEAD.forEach(L => {
      const a = clamp((t - L.a) / .5) * (1 - clamp((t - L.b) / .3)) * (1 - clamp(vo * 1.4));
      L.g.style.display = a > .01 ? '' : 'none'; if (a <= .01) return;
      const [x, y] = placeAnchor(proj, L.ll); const p = E.out(clamp((t - L.a) / .6));
      const ln = L.g.querySelector('line'), c = L.g.querySelector('circle');
      ln.setAttribute('x1', L.from[0]); ln.setAttribute('y1', L.from[1]);
      ln.setAttribute('x2', lerp(L.from[0], x, p)); ln.setAttribute('y2', lerp(L.from[1], y, p));
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.style.opacity = p; L.g.style.opacity = a;
    });
    // timed overlays
    ITEMS.forEach(it => {
      const o = it.o; const l = life(t, it.a, it.b, { d: o.d ?? .55, from: o.from ?? .5, dy: o.dy ?? 40, out: o.out ?? .3, el: o.el });
      tf(it.el, l);
    });

    // declaration details
    { const u = t - (st + B.story.delegates);
      dflags.forEach((f, i) => { const p = clamp((u - .5 - i * .22) / .45); tf(f, { s: lerp(.2, 1, E.back(p)), o: clamp(p * 3) }); });
      sig.setAttribute('stroke-dashoffset', SIG_LEN * (1 - E.inOut(clamp((t - st - B.story.signed - .2) / 1.4))));
      const pf = clamp((t - st - B.story.founded) / .5); tf(declFound, { s: lerp(.6, 1, E.back(pf)), o: pf }); }
    // ask chips emphasis
    { const pk = clamp((t - ex - eB.memberOr - .9) / .4); askChips[1].style.transform = `scale(${1 + .12 * E.back(pk)})`; askChips[0].style.opacity = 1 - .35 * pk; }

    // quiz options: neutral reading state only; reveal gated on REVEAL (after the 150-frame countdown)
    const revealed = t >= REVEAL;
    optEls.forEach((o, i) => {
      const a = qz + qB.opt[i];
      const l = life(t, a - .1, an + 2.3, { d: .5, from: .6, dy: 30, out: .35 });
      const reading = clamp((t - a) / .25) * (1 - clamp((t - (qz + qB.optEnd[i])) / .3));
      o.ring.style.opacity = revealed ? 0 : reading;
      let s = l.s * (1 + .025 * reading), op = l.o;
      if (revealed) {
        const ua = t - REVEAL;
        if (i === CORRECT) { o.ok.style.opacity = clamp(ua / .25); tf(o.chk, { s: E.back(clamp(ua / .5)), o: clamp(ua / .15) }); s *= 1 + .04 * Math.sin(Math.PI * clamp(ua / .6));
          o.el.style.boxShadow = '0 14px 30px rgba(34,197,94,.3),0 0 0 4px #fff,0 0 0 9px rgba(34,197,94,.8)'; o.b.style.background = 'linear-gradient(160deg,#4ADE80,#16A34A)'; }
        else { op *= 1 - .5 * clamp(ua / .4); o.el.style.filter = `grayscale(${clamp(ua / .4)})`; }
      } else { o.ok.style.opacity = 0; tf(o.chk, { o: 0 }); o.el.style.boxShadow = ''; o.b.style.background = ''; o.el.style.filter = ''; }
      tf(o.el, { s, o: op, y: l.y });
    });
    // countdown: integer second per 30 frames
    if (t >= cd - .3 && t < cd + CD_LEN + .3) {
      const uc = Math.max(0, t - cd), n = Math.max(1, 5 - Math.floor(uc + 1e-6));
      cdNum.textContent = n;
      const fr = uc - Math.floor(uc);
      cdNum.style.transform = `scale(${lerp(1.35, 1, E.back(clamp(fr / .3)))})`;
      cdArc.setAttribute('stroke-dashoffset', cdC * clamp(uc / CD_LEN));
    }
    // correction rows
    CROWS.forEach(c => {
      const pw = E.inOut(clamp((t - c.tw - .1) / .6)), pr2 = E.back(clamp((t - c.tr) / .5));
      c.w.style.transform = `translate(${pw * 420}px, ${Math.sin(pw * Math.PI) * -20}px)`;
      c.w.style.boxShadow = t >= c.tw ? '0 0 0 4px rgba(91,102,128,.8)' : '';
      c.w.style.textDecoration = pw > .5 ? 'line-through' : 'none';
      c.w.style.opacity = 1 - .35 * pw;
      c.out.style.opacity = clamp((t - c.tw - .5) / .4);
      tf(c.r, { s: lerp(.3, 1, pr2), o: clamp((t - c.tr) / .2) });
    });
    // logo gentle float on the end card
    if (t > pr + pB.brand) logoIt.el.querySelector('img').style.transform = `translateY(${Math.sin((t - pr) * 1.6) * 8}px)`;
    ctas.forEach((c, i) => { const u = t - (pr + ctaT[i]); const ic = c.el.querySelector('.ic'); ic.style.transform = `scale(${1 + (u > 0 && u < .6 ? .14 * Math.sin(u / .6 * Math.PI) : 0)})`; });
  }

  NSP.start({ scenes: [{ el: root, a: -1, b: 1e9, draw }], brand: { showAt: -1 }, ep: 'EP.70' });
})();
