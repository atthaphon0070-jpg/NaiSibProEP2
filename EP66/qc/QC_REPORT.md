# NaiSibPro EP.66: QC report

**File checked:** `EP66/output/NaiSibPro_EP66_MIS_vs_TPS_DSS_EIS.mp4`. All checks below ran on the exported file unless marked *source*.

**Verdict:** All 16 release-blocking defects are clear. Two non-blocking items remain, listed under "Open items": the runtime is over the 3-minute target, and the spoken wording was not machine-transcribed.

## 1. Export
| item | required | measured |
|---|---|---|
| resolution / aspect | 1080×1920, 9:16 | 1080×1920 ✅ |
| frame rate | 30 fps constant | r = avg = 30/1 ✅ |
| video | H.264, yuv420p | h264 High, yuv420p (CRF 20) ✅ |
| audio | AAC | AAC 48 kHz stereo 192 kb/s ✅ |
| container / name | MP4, `NaiSibPro_EP66_MIS_vs_TPS_DSS_EIS.mp4` | ✅ |
| full decode | plays start to finish | `ffmpeg -f null` decoded with 0 errors, 7,063 frames ✅ |
| duration | measured | **235.45 s (3:55)**. Video and audio streams are equal length |
| size | under GitHub's 100 MB limit | 61.4 MB (re-encoded from CRF 17 = 142 MB) |
| loudness | narration dominant | −14.4 LUFS integrated, LRA 4.5 LU; narration gain 1.0, bed ducked |

Rendered frames: 7,064. Encoded: 7,063, because `-shortest` trims the last end-card hold frame to the audio length.

## 2. Audio (`audio_durations.txt`, `beat_map.md`)
- All 7 recordings are present, playable, in the approved order and byte-identical to the ZIP (md5 listed).
- Durations in seconds: 22.674 / 30.511 / 37.642 / 36.833 / 33.802 / 42.998 / 24.189 = **228.650**.
- No speed change, trimming, re-voicing or added speech. The mixer only adds the music and SFX bed.
- 07_promotion plays to the end (voice ends at 233.39 s), followed by a 1.8 s end-card hold.

## 3. Countdown (`countdown_validation.json`)
- Starts 161.4667 s (frame 4844), 3.8 ms after 05_quiz ends (padded onto a frame boundary). Ends 166.4667 s (frame 4993 is its last frame).
- **150 frames.** The per-frame read of the rendered numeral gives 5, 4, 3, 2 and 1 on **30 frames each**. The ring is hidden on 4842–4843 and 4994–4995. A spot check of the exported video agrees.
- Narration during the countdown: none (narration track max |sample| = 0.0). The mix there is 5 ticks plus a quiet music bed.
- 06_answer starts exactly at 166.4667 s. The green reveal starts at 167.527 s on "ข้อ ขอ ไข่" (frame 5026).
- The question and all four options stay visible during the countdown. Only the scenario card dims.

## 4. No early reveal
- *Source* DOM scan every 0.25 s up to the reveal: no green fill or check on any option (`safe_zone_report.json → early_reveal_events: []`).
- Pixel scan of the exported video, every 3rd frame from the quiz start to the reveal (399 frames): at most **2** green pixels, which is noise. After the reveal: 4,200–4,800 green pixels.
- Before the reveal, all four choices share one design. The orchid focus ring follows the narration and returns to neutral. ข is not preselected, enlarged or ticked, and no option is crossed out.

## 5. Accuracy (`information_systems_validation.json`: 15/15 pass)
TPS, MIS, DSS and EIS definitions and the English full forms are correct. The example is fictional. The scenario is routine monthly management reporting, the answer is ข. MIS, and the four choices match the brief. "ผู้บริหาร ≠ ต้องตอบ EIS เสมอ" is shown, along with a note that real systems may combine capabilities.

## 6. Gradient design (`gradient_design_review.md`, `gradient_metrics.json`)
- Blended blue–lavender–pink clouds with no edges: the largest column-to-column step is 0.35/255, and the left/right hue balance differs by under 3/255. There is no split screen.
- Orchid `#A85FBA` is the single accent. There are no red borders. Green appears only on the answer.

## 7. Safe zones and typography (`safe_zone_report.json`)
- The probe sampled every 0.25 s across the whole timeline (942 samples, 3,235 checks of settled, fully visible essential text): **0 elements outside X 220–860 / Y 350–1430** and 0 overflowing text boxes.
- Viewports 375×812, 390×844 and 430×932 (fill-crop) show x ≈ 97–983, so the safe column is fully visible and clear of typical top, right-rail and caption overlays.
- Prompt Thai font, offline. Vowels and tone marks were checked by eye on stills and in the contact sheet, with no clipping and no single-word widows left (two were fixed).

## 8. Visual inspection
`first_frame.png` shows "เตรียมสอบนายสิบตำรวจ" + วิชาคอมพิวเตอร์และเทคโนโลยี + MIS · TPS · DSS · EIS on frame 0, with no blank frame. `contact_sheet.png` has 30 frames from the exported file covering every scene. Branding reads "EP.66" throughout, and "EP.63" appears nowhere in the source or on screen.

## Release-blocking defects (brief §29)
| defect | status |
|---|---|
| EP.63 label | ✅ none, EP.66 everywhere |
| opening omits ตำรวจ / blank first frame | ✅ title on frame 0 |
| rigid blue/pink half-screen | ✅ measured absent |
| red borders replace orchid | ✅ none |
| mostly static slides | ✅ rigged characters, walk cycle, typing, handoff, count-ups, charts, flows, letter drops, transitions |
| police-station story missing | ✅ exterior → front desk → office → dashboard |
| systems explained incorrectly | ✅ 15/15 |
| wrong answer / not ข. MIS | ✅ ข. MIS |
| answer highlighted before countdown | ✅ DOM + pixel scans clean |
| countdown not exactly 5 s | ✅ 150 frames, 30 per numeral |
| audio replaced or truncated | ✅ byte-identical, complete |
| unreadable Thai / covered by UI overlays | ✅ safe-zone probe clean |
| MP4 missing or unverified | ✅ verified above |

## Open items (not release-blocking, need your decision)
1. **Runtime is 3:55, not under 3:00.** The supplied narration alone is 3:48.6. Per the brief, the audio was kept as-is. Getting under 3:00 would need shorter recordings.
2. **Spoken wording not machine-verified.** Speech-recognition models could not be downloaded (the network policy blocks the model hosts). Scene timing uses measured pauses mapped to the script lines in the brief. I could not automatically confirm that no recording says "EP.63". Please listen once, especially to 01_hook (18.1–22.4 s), 04_explanation (14.4–18.2 s) and 07_promotion (5.5–10.2 s and 22.5–23.9 s). Those phrases are not quoted in the brief, so their visuals were kept neutral.
