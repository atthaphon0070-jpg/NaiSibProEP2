# NaiSibPro EP.66: MIS vs TPS vs DSS vs EIS

**Final video:** `output/NaiSibPro_EP66_MIS_vs_TPS_DSS_EIS.mp4` (1080×1920, 9:16, 30 fps CFR, H.264 High yuv420p CRF 20 + AAC 48 kHz stereo, 235.45 s, 61.4 MB, −14.4 LUFS).
**Correct answer:** ข. MIS

Rebuild with `shared/tools/build_episode.sh EP66` from the repo root (about 35 min on 4 cores). QC tools are in `EP66/tools/`, and the reports are in `EP66/qc/` (start with `QC_REPORT.md`).

## Timeline (audio-first, measured from the supplied narration)
| # | Scene | Audio | Start (s) | Length (s) |
|---|-------|-------|------:|------:|
| 1 | Hook: frame-0 title เตรียมสอบนายสิบตำรวจ, four system cards, confused student, Information Systems hub branching into functions | 01_hook.mp3 | 0.000 | 22.674 |
| 2 | Story: station exterior, front desk (officer typing, daily records, calendar 1→30), office (supervisor walks in), dashboard (count, categories, station overview), Daily→Data→Report→Management flow, report handoff, four ? cards | 02_story.mp3 | 22.674 | 30.511 |
| 3 | Knowledge: `InformationSystemComparison` states A–D (TPS, MIS, DSS, EIS) + E (summary with a "conceptual classification" note) | 03_knowledge.mp3 | 53.185 | 37.642 |
| 4 | Exam trap: ผู้บริหาร→EIS?, ข้อมูลรายวัน→TPS?, the question's requirement, วางแผน→DSS?, highlights สรุปรายงานรายเดือน / บริหารงานตามปกติ, lesson card MIS | 04_explanation.mp3 | 90.828 | 36.833 |
| 5 | Quiz: scenario shown progressively in 3 parts, question, four neutral choices with orchid focus that follows the voice | 05_quiz.mp3 | 127.660 | 33.802 |
| 6 | **Silent countdown 5→1** (frames 4844–4993 = exactly 150 frames) | — | 161.467 | 5.000 |
| 7 | Answer: ข. MIS turns green on "ข้อ ขอ ไข่", full name, data→report→management, TPS/DSS/EIS comparisons, memory card | 06_answer.mp3 | 166.467 | 42.998 |
| 8 | Ending: comment prompt, recap, approved logo, poster + 10,000+ / อัปเดตทุกสัปดาห์, LIKE · SHARE · FOLLOW, end card | 07_promotion.mp3 | 209.464 | 24.189 (+1.8 s hold) |

**Runtime is 235.45 s, which is over the 180 s target.** The seven supplied recordings alone total 228.65 s, so the target can't be met without cutting or speeding up the voice. Per the brief, the audio is preserved unedited.

## Visual system (new for EP.66)
- `source/gradient_system.js` contains `SeamlessPastelBackground`. Six large overlapping radial clouds (sky blue `#B8DEFC`, pink `#F7C6DC`, lavender `#D9CDF5`, blush, lilac) drift very slowly over a blue→lavender→blush base, with fine grain and soft light motes on top. There is no split screen and no dividing line. The old blob background and the hard-band blue/pink wipe from earlier episodes are **not** used. Scene cuts use a soft white-lilac bloom instead.
- Orchid purple `#A85FBA` (darker `#86449E`) is the single accent. It is used for card rings, headings, keyword highlights, the choice focus ring, the countdown ring and the flow arrows. Green `#22C55E` appears only on the revealed answer and in the answer scene's "คำตอบ ข้อ ข." badge. A soft amber marks only the "รีบตอบ …?" trap chips (a warning state).
- Translucent white glass cards, Prompt font (Thai + Latin, offline).

## Characters
- Officer (look `P`) and supervisor (look `S`, with glasses, mustache, 3 pips and a ribbon bar) are new looks added to the shared rig `shared/engine/props_story.js`. They match the mascot's uniform: taupe-brown shirt and a peaked cap with a maroon band and gold emblem. Older looks render exactly as before.
- The approved mascot cut-outs (`mascot_presenter.png`, `mascot_pose.png`), logo and poster come from `shared/brand/` unchanged.
- The station, records, charts and dashboard are fictional. The records list only generic types (no names, IDs or case details), and the charts are labelled ข้อมูลสมมติ.

## Audio
- `audio/` holds the 7 ZIP files, byte-identical (md5 in `qc/audio_durations.txt`). Only the doubled `.mp3.mp3` extension was dropped.
- Narration gain is fixed at 1.0. Music and SFX (typing, pops, page flips, steps, whooshes, chimes, ticks, success) are synthesized by `shared/tools/audio_mix.py` and ducked under the voice. No mastering gain was needed (the mix measures −14.4 LUFS).
- Scene timing comes from pause analysis of the recordings (`qc/beat_map.md`). No speech recognition was available (model hosts are blocked), so the phrase wording was not machine-checked.

## Files
`source/index.html` loads `beats.js` (narration cues), `gradient_system.js`, `characters.js` (actor helper, station exterior, front desk, office, monitor, report prop), `information_systems.js` (system data, icons, illustrations, `InformationSystemComparison`, `rows4`), `data_flow.js` (`FourStepFlow`, `DataFlow3`), `quiz.js` (`QuizBoard`: quiz, countdown, reveal) and `scenes.js` (the 8 scenes). `source/timeline.js` and `renders/` are build outputs and are git-ignored.
