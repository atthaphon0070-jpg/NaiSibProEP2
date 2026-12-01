// NaiSibPro EP.66 — narration beat map.
// Local times (seconds from the start of each narration file) were measured from the supplied
// ElevenLabs recordings by pause detection (see qc/beat_map.md). Absolute times are derived
// from the measured segment starts in window.TL (written by shared/tools/audio_prep.py),
// so every animation follows the real audio.
(function () {
  const TL = window.TL;
  const L = {
    hook: { title: .07, subj: 1.61, mis: 3.09, diff: 4.75, tps: 6.29, dss: 7.0, eis: 7.7, confuse: 9.02, confuse2: 11.14, same: 12.38, func: 15.28, func2: 16.39, tail: 18.14, end: 22.43 },
    story: { imagine: .07, station: 1.33, system: 3.14, daily: 6.43, daily2: 7.28, sup: 10.27, count: 12.82, cat: 15.15, overview: 17.03, summary: 19.77, ask: 26.86, ask2: 28.22, end: 30.29 },
    know: { intro: .07, tps: 3.09, tpsAbbr: 3.88, tpsDef: 5.01, tpsEx: 7.42, mis: 10.42, misAbbr: 11.24, misDef: 12.38, misEx: 15.05, dss: 21.52, dssDef: 23.34, dssEx: 25.79, eis: 29.20, eisAbbr: 29.91, eisDef: 31.17, sum: 34.6, end: 37.43 },
    expl: { same: .07, same2: 2.19, eis: 5.03, tps: 9.84, tps2: 12.47, focus: 14.36, dss: 18.45, req: 21.90, purpose: 30.00, purpose2: 30.84, mis: 34.33, end: 36.55 },
    quiz: { intro: .07, A: 1.85, B: 6.78, C: 13.2, D: 17.89, o1: 21.22, o2: 23.48, o3: 25.72, o4: 28.08, tail: 30.64, end: 33.60 },
    ans: { rev: .07, kho: 1.06, mis: 2.60, name: 4.04, why: 8.13, tps: 13.86, dss: 19.47, eis: 24.15, sum: 28.97, m1: 30.41, m2: 33.43, m3: 36.41, m4: 39.68, end: 42.84 },
    promo: { comment: .06, recap: 3.86, recap2: 5.45, brand: 10.64, promo: 13.12, weekly: 16.45, cta: 18.42, cta2: 19.94, bye: 22.50, end: 23.93 },
  };
  const A = {};
  for (const k in L) { A[k] = {}; for (const n in L[k]) A[k][n] = TL[k][0] + L[k][n]; }
  const seg = k => ({ a: TL[k][0], b: TL[k][0] + TL[k][1] });
  window.BEATS = { L, A, seg, CD: { a: TL.cd[0], b: TL.cd[0] + TL.cd[1] }, END: TL.end };
})();
