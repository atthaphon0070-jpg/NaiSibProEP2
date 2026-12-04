# NaiSibPro EP.70 — 5 ประเทศผู้ก่อตั้งอาเซียน (Cinematic Map)

**Final video:** `output/NaiSibPro_EP70_ASEAN_Five_Founding_Countries_Cinematic_Map.mp4` (1080×1920, 9:16, 30 fps CFR, H.264 High yuv420p CRF 22, AAC 48 kHz stereo, 91 MB). It runs **222.7 s** at −13.6 LUFS integrated with a −0.5 dBTP peak.

The 180 s target can't be met without cutting the narration. The seven supplied recordings alone run 215.9 s, and the countdown adds 5 s. The narration is kept whole: no trimming and no speed change.

Rebuild:
```bash
python3 -I EP70/maps/prep_geo.py <dir with Natural Earth geojson>            # only if geo.js must be regenerated
python3 -I EP70/maps/prep_terrain.py <dir with terrarium tiles>              # only if the terrain PNGs must be regenerated
shared/tools/build_episode.sh EP70
node EP70/maps/sync_check.js && node EP70/maps/post_qc.js                    # QC reports
```

## What is new in EP.70
- **A cinematic geographic camera** (`source/map_controller.js`, `GeographicCinematicCamera`). It renders a real orthographic globe, so world → Asia → Southeast Asia → country is one continuous move. Each camera state sets lon, lat, zoom, heading, pitch and screen offset. Keyframes ease in and out with holds, and the zoom is interpolated in log space. The track is in `maps/camera_keyframes/camera_track.json`.
- **Vivid terrain** (`source/terrain_gl.js`, WebGL2). Real elevation and sea depth from AWS Terrain Tiles are lit per pixel. Colours run from lush green lowlands through gold and brown highlands to snow, and from a turquoise shelf to deep blue ocean.
- **Map animation:**
  - the sun sweeps slowly, so mountain shadows move;
  - relief dips during a flight and springs up with a small overshoot when the camera lands;
  - ocean glints and waves shimmer, and shallow water sparkles;
  - clouds drift over the globe and Asia views;
  - a glowing atmosphere halo surrounds the globe;
  - a spotlight dims the land outside the countries being taught;
  - country outlines draw themselves on, then run a marching light;
  - ripple rings mark where a country lights up;
  - a dashed flight path with a plane links ไทย → มาเลเซีย → สิงคโปร์ → อินโดนีเซีย → ฟิลิปปินส์.
- **`ASEANCountryHighlighter`** handles founder, later-member and neutral styles, with multipolygon support for Malaysia, Indonesia and the Philippines.
- **`MapMagnifier`** gives Singapore and Brunei a second camera inset at higher zoom, with an arrow to the real location. The main map is never enlarged.
- The 2D layer uses the post-EP.66 palette: a seamless pastel mesh (sky, ice, pink, blush, lavender, lilac), orchid `#A85FBA` / `#86449E` accents, slate text, and green `#22C55E` only for the correct answer.

## Timeline (audio-first; cue times measured from the narration)
| # | Scene | Audio | Start (s) | Length (s) |
|---|---|---|--:|--:|
| 1 | Globe opening, title at frame 0, globe → Asia → SE Asia, "5", Brunei/Vietnam/Myanmar previews | 01_hook.mp3 | 0.000 | 24.529 |
| 2 | 8 สิงหาคม 2510 → fly to Thailand → Bangkok pin → ปฏิญญากรุงเทพ illustration → "?" targets | 02_story.mp3 | 24.529 | 22.596 |
| 3 | Journey: Thailand → Malaysia (peninsula + Borneo) → Singapore (inset) → Indonesia (sweep) → Philippines → five-founder roll call | 03_knowledge.mp3 | 47.125 | 39.314 |
| 4 | Trap: ผู้ก่อตั้ง ≠ เข้าร่วมภายหลัง; Brunei 2527 (inset), Vietnam 2538, Myanmar 2540; comparison; อ่านโจทย์ให้ชัด | 04_explanation.mp3 | 86.439 | 29.231 |
| 5 | Official quiz, options read with a neutral orchid "reading" ring | 05_quiz.mp3 | 115.670 | 40.202 |
| 6 | **Silent countdown 5→1** (frames 4677–4826, exactly 150, 30 per numeral) | — | 155.900 | 5.000 |
| 7 | เฉลย, ค turns green on "ข้อ ค" (161.94 s); map proof; ก/ข/ง corrections; final recap | 06_answer.mp3 | 160.900 | 33.228 |
| 8 | Comment prompt, map pull-back, trap reminder, logo, หมื่นข้อ / อัปเดตทุกสัปดาห์, LIKE · SHARE · FOLLOW | 07_promotion.mp3 | 194.128 | 26.828 (+1.8 s end-card hold) |

The narration is the seven supplied files, byte-identical. Only the doubled `.mp3.mp3` extension was dropped. Faster-whisper word timestamps and silence detection were used **only to read the timing** (`qc/narration_word_timing.json`); no voice was generated. The mix applies one uniform +0.5 dB gain and a −1 dBFS peak limiter to bring the narration to the series' loudness.

## Files
- `source/` holds the page:
  - `index.html`, `scenes.js` (timeline), `beats.js` (measured cues)
  - `map_controller.js` (camera, highlighter, magnifier), `terrain_gl.js` (WebGL terrain)
  - `ep70.css`, `geo.js` (Natural Earth), `terrain_*.png` (encoded heights)
- `maps/` holds the data prep scripts (`prep_geo.py`, `prep_terrain.py`), QC scripts (`sync_check.js`, `post_qc.js`), camera keyframes and the boundary summary.
- `assets/flags/` holds flag-icons SVGs (MIT).
- `qc/` holds the reports. Start with `QC_REPORT.md`.
