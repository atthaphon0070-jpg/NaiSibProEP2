# EP.70 handoff

## Deliverables
| Item | Path |
|---|---|
| Final MP4 | `EP70/output/NaiSibPro_EP70_ASEAN_Five_Founding_Countries_Cinematic_Map.mp4` |
| Editable source (deterministic `renderAt(t)` page) | `EP70/source/` |
| Reusable map components | `source/map_controller.js` (GeographicCinematicCamera, ASEANCountryHighlighter, MapMagnifier), `source/terrain_gl.js` (vivid terrain) |
| Camera keyframes | `maps/camera_keyframes/camera_track.json` (also tabulated in `qc/beat_map.md`) |
| Original audio | `EP70/audio/01–07` (byte-identical to the ZIP) |
| Contact sheets | `qc/first_frame.png`, `qc/map_contact_sheet.png`, `qc/final_contact_sheet.png` |
| QC report | `qc/QC_REPORT.md` |
| Map attribution | `qc/map_license_report.md`. **Paste its "Post description" block into the post's description.** |

## Decisions to know about
- **Runtime is 222.8 s, not under 180 s.** The supplied narration alone is 215.9 s. It was kept whole, as the brief asks when the target can't be reached.
- **Map provider.** No mapping service was connected to this session, so Google Earth, Mapbox and Cesium were not used. The map is a custom WebGL globe built from open data: Natural Earth borders (public domain) and AWS Terrain Tiles elevation (free, credit required). There is no photographic satellite imagery. The vivid look is a colour-by-height tint plus real relief lighting.
- **Map style changed mid-production at the director's request.** The first pass used soft pastel land. The direction became "เขียวขจี ภูเขาสีสดใส คล้าย 3D ลูกเล่นเยอะ ๆ", so the map now uses saturated terrain with animated lighting, rising relief, ocean glints, clouds, a spotlight, draw-on outlines, ripples and a flight path. The pastel/orchid palette is kept for all 2D graphics, so the two still read as one brand.
- **Narration differs slightly from the brief's sample lines.** The visuals follow the actual recordings. Examples: 01_hook asks "ถ้าในข้อสอบมีทั้ง บรูไน เวียดนาม และเมียนมา คุณจะแยกออกไหม…"; 06_answer says "ข้ออื่นผิด" and "จำให้แม่นครับ"; 07_promotion ends with "แล้วเจอกันในข้อถัดไปครับ".
- **Reveal timing.** Option ค turns green on the spoken "ข้อ ค" (161.94 s), 1.04 s after the countdown ends. The countdown occupies frames 4677–4826.
- **Bangkok Declaration visual** is an illustration and is labelled "ภาพประกอบเพื่อการศึกษา (ไม่ใช่ภาพถ่ายจริง)". No archival material is implied.
- **History sources.** asean.org could not be fetched directly from this environment. Every date was confirmed against asean.org pages through web search results: History, The ASEAN Journey, and the Bangkok Declaration PDF.

## Reusing the map system in a later episode
1. Add camera states to `MAP.CAM` (lon, lat, R = globe radius in px, hd = heading°, pt = pitch°, oy = screen offset).
2. `MAP.setTrack([[t, 'STATE'], …])`. Two equal consecutive states make a hold.
3. `MAP.setHighlights([{ id: 'THA', a, b, kind: 'founder'|'later'|'neutral', sweep, pulses }])`. The ids are Natural Earth ADM0_A3 codes.
4. For another region, rerun `prep_geo.py` (change `BOX`) and `prep_terrain.py` (download z7 tiles for the new area and change the bounds in the script and in the shader's `uvS`).
