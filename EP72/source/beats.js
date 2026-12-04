// EP.72 beat map. Segment starts/lengths come from the measured narration (timeline.js → window.TL).
// Phrase starts (segment-local seconds) were measured from each file's pauses (-38 dBFS voice gate, 20 ms RMS,
// gaps ≥ 0.18 s), see qc/beat_map.md. Every visual beat below is keyed to one of these.
(function () {
  const TL = window.TL, S = k => TL[k][0], L = k => TL[k][1];
  const B = {
    H: S('hook'), ST: S('story'), K: S('know'), X: S('expl'), Q: S('quiz'), CD: S('cd'), A: S('ans'), PR: S('promo'), END: TL.end,
    hook:  [0.12, 1.69, 3.63, 4.78, 7.61, 11.16, 13.20, 15.37, 17.18, 17.87],
    story: [0.06, 2.75, 4.95, 6.85, 8.82, 11.03, 12.45, 13.90, 17.19],
    know:  [0.05, 2.12, 5.44, 7.41, 10.95, 13.93, 24.26, 25.98],
    expl:  [0.07, 3.56, 10.30, 12.50, 15.86, 17.93, 20.95],
    quiz:  { q: 1.99, opt: [6.90, 14.50, 21.77, 29.25], close: 36.98 },
    ans:   { banner: 0.07, reveal: 1.06, ok: [2.47, 3.51, 4.60, 6.03], wrong: [12.56, 21.74, 26.38], lock: 31.46, lock2: 33.55 },
    promo: [0.07, 1.91, 3.59, 5.97, 7.78, 9.73, 11.44, 13.79, 16.39, 19.34, 21.41, 22.85, 25.61],
    len: { hook: L('hook'), story: L('story'), know: L('know'), expl: L('expl'), quiz: L('quiz'), ans: L('ans'), promo: L('promo') },
  };
  // ---- real places (WGS84) ----
  B.GEO = {
    dili: [125.5603, -8.5569], tl: [126.05, -8.80], westTimor: [123.95, -10.0], timorIsland: [125.0, -10.35],
    oecusse: [124.33, -9.33], indo: [113.2, -1.2], tlRing: [125.85, -8.85],
  };
  // ---- camera path: [absolute time, move duration, state] (eased in-out; dist in log space) ----
  const H = B.H, ST = B.ST, K = B.K, X = B.X, Q = B.Q, A = B.A, PR = B.PR;
  const c = (lon, lat, dist, pitch, heading = 0) => ({ lon, lat, dist, pitch, heading });
  B.CAM = [
    [0, 0, c(111.5, 7.5, 128, 24, 0)],
    [H + 0.3, 7.0, c(113.5, 5.0, 112, 27, 0)],                 // gentle push-in while ASEAN lights up
    [H + B.hook[4] - .2, 3.2, c(120.5, 2.5, 96, 30, 2)],       // lean toward the new member
    [H + B.hook[6], 9.5, c(121.0, -1.0, 80, 32, 3)],
    [ST + B.story[1], 2.0, c(118.8, -5.2, 52, 34, 0)],        // islands near Indonesia
    [ST + B.story[2], 2.2, c(123.6, -8.9, 25, 38, -2)],       // Lesser Sunda → Timor
    [ST + B.story[4], 1.8, c(125.15, -9.35, 13.2, 41, 0)],    // Timor island
    [ST + B.story[7], 1.6, c(125.45, -9.05, 8.8, 44, -4)],    // Dili
    [ST + B.story[8], 1.8, c(124.95, -9.7, 14.2, 40, 0)],    // pull back: whole island + Oecusse
    [K + 0.0, 1.8, c(125.6, -10.25, 12.0, 38, 0)],            // knowledge: island at the top, cards below
    [X + 0.0, 1.8, c(125.75, -10.75, 15.0, 32, 0)],            // explanation: small locator at the top
    [Q - .2, 1.2, c(122.5, -6.0, 40, 32, 0)],                  // quiz: soft map behind the panel
    [A + B.ans.lock - .1, 2.0, c(125.55, -9.85, 9.6, 42, 0)], // memory lock: Dili again
    [PR + 0.0, 3.2, c(112.5, 6.5, 126, 25, 0)],               // promo: wide ASEAN
  ];
  B.camAt = function (t) {
    const { E, clamp, lerp } = NSP;
    let cur = Object.assign({}, B.CAM[0][2]);
    for (let i = 1; i < B.CAM.length; i++) {
      const [kt, d, s] = B.CAM[i]; if (t < kt) break;
      const p = E.inOut(clamp((t - kt) / d)), from = cur;
      cur = { lon: lerp(from.lon, s.lon, p), lat: lerp(from.lat, s.lat, p), dist: Math.exp(lerp(Math.log(from.dist), Math.log(s.dist), p)), pitch: lerp(from.pitch, s.pitch, p), heading: lerp(from.heading, s.heading, p) };
    }
    // idle life: tiny orbit + breathing so the diorama never freezes
    cur.heading += Math.sin(t * .17) * 1.6; cur.dist *= 1 + .012 * Math.sin(t * .23); cur.pitch += Math.sin(t * .13 + 1) * .8;
    return cur;
  };
  window.BEATS = B;
})();
