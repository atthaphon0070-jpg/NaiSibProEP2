# NaiSibPro EP.72 — ติมอร์-เลสเต สมาชิกใหม่ล่าสุดของอาเซียน (สังคมศึกษา)

**Final video:** `output/NaiSibPro_EP72_Timor-Leste_ASEAN.mp4` (1080×1920, 9:16, 30 fps, H.264 High + AAC 48 kHz stereo). Measured runtime and loudness are in `qc/qc_report.md`.

This episode launches the **Blue Pop Cartoon Atlas** style: blue leads, white and pale blue keep text readable, and pink appears only on pop-up cards, labels and the Timor-Leste highlight. There is no purple wash. The shared engine's pastel defaults are overridden for this episode only (`source/style_blue_pop_atlas.css`), so earlier episodes are unchanged.

Rebuild with `shared/tools/build_episode.sh EP72`.

## Runtime note
The seven narration files add up to 207.2 s. With the fixed 5 s countdown and a 1.8 s end hold the video runs 3:34. That is over the 3-minute target, and the only way to meet it would be speeding up or cutting the voice, which the brief rules out. The narration plays untouched, at its natural speed.

## Timeline (audio-first, measured from the supplied narration)
| # | Scene | Audio | Start (s) | Length (s) |
|---|-------|-------|------:|------:|
| 1 | Hook: "เตรียมสอบนายสิบตำรวจ / วิชาสังคมศึกษา / สมาชิกใหม่ล่าสุดของอาเซียน" on frame 0 over the 3D SE Asia map; the 10 founding/earlier members light up in accession order (counter 1→10), flip **10 → 11**, pink "สมาชิกใหม่!" bubble on Timor-Leste, name card, teaser chips | 01_hook.mp3 | 0.00 | 23.17 |
| 2 | Story: camera flies SE Asia → islands near Indonesia → Timor island; west half = อินโดนีเซีย (ติมอร์ตะวันตก), east half = ติมอร์-เลสเต; pin drops on **ดิลี** (north coast); โอเอกุสซี exclave labelled | 02_story.mp3 | 23.17 | 21.71 |
| 3 | Knowledge: 4 fact rows pop in (ประเทศ / สมาชิกอาเซียนลำดับที่ 11 / เมืองหลวง ดิลี / เข้าเป็นสมาชิกอย่างเป็นทางการ ปี 2568), island + Dili kept on screen | 03_knowledge.mp3 | 44.88 | 27.64 |
| 4 | Explanation: blue timeline, **2565** = เห็นชอบในหลักการ + ผู้สังเกตการณ์ (ยังไม่ใช่สมาชิกเต็มตัว), **2568** = สมาชิกอาเซียนอย่างเป็นทางการ ✔ ลำดับที่ 11, exam rule card | 04_explanation.mp3 | 72.52 | 26.59 |
| 5 | Quiz: locked question and four neutral two-line choices (identical styling; the same pink read-along underline appears on each card while it is read) | 05_quiz.mp3 | 99.11 | 42.84 |
| 6 | **Silent countdown 5→1**: exactly 150 frames, blue ring with pink accent, all choices visible, no hint | — | 141.97 | 5.00 |
| 7 | Answer: "เฉลย!" header, then **เฉลย! ข้อ ค.** (green only now, confetti), the 4 correct facts ticked, then ก (ผิดที่ปี: 2565 = เห็นชอบในหลักการ / ผู้สังเกตการณ์), ข (ผิดที่ลำดับ: ต้องเป็นที่ 11), ง (ผิดที่เมืองหลวง: จาการ์ตา = เมืองหลวงของอินโดนีเซีย) marked one at a time; memory lock over the Dili map: **ติมอร์-เลสเต — ดิลี / สมาชิกที่ 11 — ปี 2568** | 06_answer.mp3 | 146.97 | 37.96 |
| 8 | Promo: camera pulls back to the wide ASEAN map (all members tinted, Timor-Leste pink); ฝึกข้อสอบต่อกับ NaiSibPro, รวมข้อสอบมากกว่าหมื่นข้อ (10,000+), อัปเดตทุกสัปดาห์, poster, คลิกลิงก์ที่หน้าโปรไฟล์, กดไลก์ / กดแชร์ / กดติดตาม | 07_promotion.mp3 | 184.92 | 27.25 (+1.8 s hold) |

The beats are keyed to phrase starts measured from each file's pauses (`qc/beat_map.md`, `source/beats.js`). No speech recognition was available in this environment, so the beats inside a scene follow the pause pattern rather than a transcript. The choice reveals in the quiz (ก 6.90 s, ข 14.50 s, ค 21.77 s, ง 29.25 s) follow a very regular five-phrase pattern per choice. The answer-scene split (ก from 12.6 s, ข from 21.7 s, ง from 26.4 s, memory lock from 31.5 s) is inferred from the pauses, so check it when you watch.

## The map: real geography, toon 3D rendering
- **Data:** Natural Earth 1:10m country borders (public domain), from the `world-atlas@2.0.2` npm package (ISC, `maps/world-atlas.LICENSE`). `maps/build_map_data.js` clips the data to 80–160°E, 36°S–44°N and simplifies it with Douglas–Peucker at 0.004° (about 0.4 km) around Timor and 0.02° elsewhere. It writes `source/map_data.js`. It skips polygons that lie wholly outside the window, such as Fiji across the antimeridian. Nothing is moved or reshaped.
- **Projection:** longitude by Mercator latitude, in degrees, so shapes and relative positions are true.
- **Timor-Leste:** Natural Earth's three polygons are all drawn: the mainland on the eastern part of Timor island, the **Oecusse** exclave on the north coast of West Timor, and Atauro island. **Dili** is pinned at 8.5569°S, 125.5603°E, on the north coast. Indonesia (West Timor) lies to the west.
- **Rendering** (`source/map_controller.js`, three.js r149 bundled in `source/vendor/`):
  - Each country is an extruded toy slab with a rounded bevel, a 3-step toon shader and a dark-blue cartoon outline drawn as screen-space wide lines.
  - The ocean is a vibrant blue texture with stylised shallow-shelf bands and a dashed atlas grid. Timor has a 300 px/° detail patch.
  - Deterministic toy hills are sampled inside the real land polygons.
  - Lighting is a soft sun with PCF shadows. The camera flies in a tilted diorama view.
- **Labels** (`source/country_labels.js`) are projected through the 3D camera on every frame, so they stay on their real places.

## Files
| Path | What it is |
|---|---|
| `audio/` | The seven supplied ElevenLabs files, byte-identical; only the doubled `.mp3.mp3` extension was dropped |
| `episode.json` | Segment order, the 5 s countdown, music and mastering (+2.5 dB uniform, −1 dBFS limiter; the narration came in about −17 LUFS) |
| `source/index.html` | Scenes and SFX cues |
| `source/beats.js` | Measured beat map and camera path |
| `source/style_blue_pop_atlas.css/.js` | Style lock and the decorative system (stars, circles, rings, hexagons, arrows, particles, card bursts) |
| `source/quiz.js` | Neutral quiz cards and post-reveal marking |
| `source/map_controller.js`, `map_data.js`, `country_labels.js` | The 3D atlas |
| `maps/` | Map-data build script and licence |
| `qc/` | Beat map, QC report and contact sheets |

## Facts used
- **2565 (พ.ย. 2022):** ASEAN leaders agreed in principle to admit Timor-Leste as the 11th member and granted it observer status.
- **2568 (ต.ค. 2025, 47th ASEAN Summit, Kuala Lumpur):** Timor-Leste was formally admitted as the 11th, full member.
- **Capitals:** Timor-Leste is ดิลี (Dili). จาการ์ตา (Jakarta) is the capital of Indonesia.
- **Highlight order:** the hook lights the ten earlier members in accession order: 1967 Indonesia, Malaysia, the Philippines, Singapore, Thailand; 1984 Brunei; 1995 Vietnam; 1997 Laos, Myanmar; 1999 Cambodia.
