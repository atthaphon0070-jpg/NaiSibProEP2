# EP.66 handoff

**Deliverable:** `EP66/output/NaiSibPro_EP66_MIS_vs_TPS_DSS_EIS.mp4`. It is 1080×1920 at 30 fps, H.264 + AAC, runs 235.45 s and is 61.4 MB. The correct answer is ข. MIS.

**What to check before posting**
1. Listen through once. The voice was not machine-transcribed (no speech-recognition model could be downloaded). Make sure none of the recordings says an old episode number, and that the neutral visuals fit the phrases the brief didn't quote. Timestamps are in `qc/QC_REPORT.md` → Open items.
2. The runtime is 3:55 because the narration alone is 3:48. A sub-3:00 cut needs shorter recordings. Re-record, then rebuild; the beat times in `source/beats.js` would need re-measuring.

**Rebuild:** `shared/tools/build_episode.sh EP66` (about 35 min on 4 cores).
**Re-run QC:**
- `node EP66/tools/qc_probe.js EP66 > EP66/qc/safe_zone_report.json`: safe zone and early-reveal scan. This overwrites the file and drops its `mobile_viewports` section.
- `node EP66/tools/countdown_frames.js EP66`: numeral on every countdown frame.
- `python3 EP66/tools/verify_output.py EP66`: checks the exported MP4 (streams, decode, first frame, contact sheet, green-pixel scan, countdown audio).
- `node EP66/tools/gradient_probe.js EP66 <dir> 0,60,120` then `python3 EP66/tools/gradient_metrics.py <dir>`: gradient smoothness.

**Changes outside EP66**
- `shared/engine/props_story.js` gains looks `P` (officer) and `S` (supervisor), a police peaked cap, uniform details and glasses. These are additions only; older looks render exactly as before.
- `shared/tools/build_episode.sh` takes an optional `"crf"` in `episode.json`. The default stays 17, so other episodes are unchanged. EP66 uses 20, because CRF 17 produced 142 MB, over GitHub's 100 MB file limit.

**Reusable for later episodes:** `SeamlessPastelBackground` / `SoftTransition` (`gradient_system.js`), `InformationSystemComparison` and `rows4` (`information_systems.js`), `FourStepFlow` and `DataFlow3` (`data_flow.js`), `QuizBoard` with the orchid countdown (`quiz.js`).
