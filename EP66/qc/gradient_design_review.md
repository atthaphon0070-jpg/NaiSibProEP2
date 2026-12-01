# EP.66 gradient design review

**Verdict: pass.** The background is one blended pastel environment, with no split screen and no dividing line.

## Measured (background-only renders: scenes, brand and transitions hidden; `qc/gradient_metrics.json`)
Sampled at 0, 40, 80, 120, 165, 200 and 234 s, 270×480 downscale:

| check | result | meaning |
|---|---|---|
| largest step between neighbouring column means | **0.29–0.35 / 255** | no vertical edge anywhere, so no left/right split |
| 99th-percentile neighbour step | **2 / 255** | smooth gradient everywhere |
| largest single-pixel step | 13–17 / 255 | only the fine grain and soft light motes (layer E), not colour edges |
| left-half vs right-half pink/blue balance | **−1.0 … +2.6 / 255** | the halves are practically identical in hue, so blue and pink are interwoven rather than split |
| colour range | RGB min ≈ (183,197,221), max ≈ (253,239,252) | light, low-saturation pastel; dark text keeps strong contrast |

## Checklist
| item | status | how |
|---|---|---|
| Blended pastel gradients | ✅ | `SeamlessPastelBackground`: base linear gradient + 6 overlapping radial clouds (blue, pink, lavender, blush, lilac) |
| Pink and blue merge through lavender | ✅ | Lavender "bridge" cloud at the centre; clouds overlap by about 40% of their radius |
| No rigid split-screen | ✅ | Metrics above. The old hard-band blue/pink wipe is not used; cuts use a soft radial bloom (`SoftTransition`) |
| Orchid purple is the main accent | ✅ | Card rings, headings, highlights, focus ring, countdown ring, flow arrows, chips |
| No red borders on ordinary cards | ✅ | No red is used anywhere. Amber appears only on the "รีบตอบ …?" warning chips, green only on the revealed answer |
| Glass cards stay legible | ✅ | 70–86% white cards, dark ink `#26364F` text; safe-zone probe found no clipped or overflowing text |
| Characters consistent | ✅ | Same rig looks (P officer, S supervisor) in every story/trap shot; the approved mascot art is used unchanged |
| Background motion subtle | ✅ | Cloud drift about 0.04 rad/s (±120 px over tens of seconds); motes at 10–26 px/s with 25–50% opacity |
| NaiSibPro identity kept | ✅ | Approved logo in the header, promo and end card; mascot; Prompt font |
| Visuals do not overpower the lesson | ✅ | Background is low-contrast; all teaching text sits on white glass cards |

The "50:50" balance is read as **colour balance** (the measured left/right hue difference is about 0), not as a geometric split.
