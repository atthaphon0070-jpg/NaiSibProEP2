# EP.70 QC report — 5 ประเทศผู้ก่อตั้งอาเซียน (Cinematic Map)

**Verdict: APPROVED. No release-blocking defects remain.** The final MP4 was inspected through 36 extracted frames (both contact sheets), a full decode, a loudness pass, and frame-accurate page checks.

## File
| Check | Result |
|---|---|
| Container / codec | MP4, H.264 High, yuv420p, CRF 22, faststart |
| Size / aspect / fps | 1080×1920, 9:16, 30/1 CFR, 6682 frames, 222.73 s |
| Audio | AAC-LC 48 kHz stereo 192 kb/s, 222.76 s |
| Loudness | −13.6 LUFS integrated, −0.5 dBFS true peak |
| Full decode | no errors |
| File | `output/NaiSibPro_EP70_ASEAN_Five_Founding_Countries_Cinematic_Map.mp4` (91 MB) |

## Release-blocking list
| Defect | Status |
|---|---|
| Wrong episode number | EP.70 in the brand header throughout |
| First frame lacks "เตรียมสอบนายสิบตำรวจ" | Present at frame 0 with วิชาสังคมศึกษา and 5 ประเทศผู้ก่อตั้งอาเซียน over the globe (`first_frame.png`) |
| Globe → Asia intro missing | Globe (0 s) → Asia (9.3 s) → SE Asia (12.5 s) |
| Inaccurate locations / name–camera mismatch | 28 of 28 spoken-country cues pass (`beat_map.md`, `sync_check.json`) |
| Malaysia's east omitted | Full multipolygon highlight; the camera frames both parts; labels คาบสมุทรมลายู and เกาะบอร์เนียว |
| Singapore unidentifiable | Pin, leader line, labelled magnifier inset and focused zoom |
| Indonesia as a single island | All island polygons, with a west→east sweep |
| Philippines inaccurate | Natural Earth archipelago, east of the mainland |
| Brunei/Vietnam/Myanmar called founders | Always slate "เข้าร่วมภายหลัง" style with พ.ศ. 2527/2538/2540 |
| Exam modified | Question and options match the approved text; only the line wrap changed |
| Correct answer not ค | ค (index 2) is the only green state |
| Answer before countdown end | First green frame 4859; countdown ends at frame 4826 (`countdown_validation.json`) |
| Countdown not exactly 5 s | 150 frames, 30 per numeral, 5→1 |
| Original recordings missing/replaced | All seven are byte-identical and in order; nothing trimmed or stretched |
| Thai unreadable on mobile | Smallest learning text is 28 px, or ≈9.7 CSS px on a 375-wide phone. Quiz options are 42 px, ≈14.6 CSS px (`safe_zone_report.json`) |
| Map rights not checked | `map_license_report.md`: Natural Earth (public domain) and Terrain Tiles (attribution), credited on screen, on the end card and in the description text |
| Old blue/pink split screen | Not used; a pastel mesh plus orchid palette instead |
| Storyboard only / not inspected | Rendered and inspected |

## Other checks
- **Audio sync:** all scene beats are keyed to measured phrase and word starts (`beats.js`, `narration_word_timing.json`). Countries are highlighted 0–0.3 s before or as they are spoken, then held. The camera is still on 24 of 28 cue words. On the remaining 4 it is finishing an ease-in that lands within 0.6 s.
- **Camera comfort:** moves last 1.1–2.8 s with ease-in-out. There are no full rotations, heading stays within ±4° and pitch within 12°. Every country gets a hold (Move → Arrive → Highlight → Explain → Hold → Transition). Distant jumps zoom out first (Singapore → Indonesia, Brunei → Vietnam).
- **Safe zones:** all learning text lies within x 60–1020, y 260–1500. The quiz and correction cards use the wider quiz exception. Nine elements reach 1–25 px past that band only at the peak of their pop-in overshoot. The brand header keeps the approved series position.
- **Geography:** `geographic_accuracy.json`, 15 of 15 PASS.
- **History:** `founding_history_validation.json`, 13 of 13 PASS. The facts were confirmed against asean.org through search results, because direct fetches were blocked here.
- **Design:** one look throughout. Orchid accents, glass cards, Prompt Thai typography, the pastel mesh behind the globe and 2D scenes, and vivid terrain for the map (the director's mid-production request).

## Known limitations (accepted)
- Runtime is 222.7 s, over the 180 s target. The narration alone is 215.9 s.
- No mapping service (Google Earth Studio, Mapbox and similar) was connected, so the map is a custom WebGL renderer built on open elevation and boundary data, without photographic satellite imagery.
- Relief is vertically exaggerated (animated, ×7–16) for a 3D feel. Horizontal geography is untouched.
- Faster-whisper's transcript was used only to time cues. It misspells some Thai words, which does not affect the video.
