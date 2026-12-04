# EP70 map rights and attribution report

## Mapping environment that was actually available
- No mapping connector or application was connected to this session. Only a Google Drive connector existed. Google Earth Studio, Mapbox, Cesium and ArcGIS were **not** available, and none of them was used.
- The cinematic map is NaiSibPro's own renderer, `source/terrain_gl.js` + `source/map_controller.js`. It is a WebGL orthographic globe with programmatic camera keyframes (lon, lat, zoom, heading, pitch, screen offset) and per-pixel terrain lighting. Headless Chromium captures it frame by frame, as in earlier episodes.

## Data used
| Layer | Provider / dataset | How obtained | Licence | Use in EP70 |
|---|---|---|---|---|
| Country boundaries (vector) | Natural Earth 1:10m and 1:50m Admin 0 Countries v5 | `raw.githubusercontent.com/nvkelso/natural-earth-vector` (geojson) | Public domain ("No permission is needed… Crediting the authors is unnecessary") | borders, country highlights, outlines |
| Bangkok position | Natural Earth 1:10m Populated Places | same | Public domain | Bangkok pin (100.51 E, 13.75 N) |
| Elevation / bathymetry (raster) | Tilezen Joerd "Terrain Tiles" (terrarium PNG) on the AWS Open Data registry; sources SRTM, GMTED2010, ETOPO1 and others | `elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png`, z4 world + z7 SE Asia (560 tiles) | Free use, attribution **required** (tilezen/joerd `docs/attribution.md`) | colour-by-height terrain, hillshading, sea depth colours |
| Flags | flag-icons 7.2.3 (npm) | npm registry | MIT (`assets/flags/LICENSE_flag-icons.txt`) | flag cards |

No satellite or aerial imagery is used. There are no Google, Mapbox or Esri tiles and no AI-generated geography. The terrain colours are a hypsometric tint computed from the real heights (green lowlands to brown highlands to snow, turquoise shelf to deep blue ocean). Relief is exaggerated vertically for readability, and land shapes are never moved.

## Commercial / monetised use
- Natural Earth: public domain. Commercial use is explicitly allowed.
- Terrain Tiles: open data. The licence condition is attribution. The source datasets in the frame (USGS SRTM/GMTED2010 public domain, NOAA ETOPO1 public domain, Geoscience Australia CC-BY 4.0 for the Australia seen in the wide views) allow commercial use with credit. Datasets with stricter wording (for example the UK Environment Agency or New Zealand LINZ entries) cover regions that never appear at a readable zoom. They are still listed in the full credit below, as the provider asks.
- flag-icons: MIT. Keep the licence notice with the source; no on-screen credit is required.

## Attribution placement
1. **On screen, in every map scene**: a two-line credit pill at y≈1440–1490 (inside the safe height, above the caption/UI band). It reads "ภูมิประเทศ: Mapzen · USGS (SRTM, GMTED2010) · NOAA ETOPO1 · Geoscience Australia และอื่น ๆ / เขตแดน: Natural Earth · เครดิตข้อมูลแผนที่ฉบับเต็มในคำอธิบายคลิป". It fades out only while a full-screen card covers the map.
2. **End card**: a credits line for the terrain, boundaries and flags.
3. **Post description (required, copy as is)**:

```
Map credits / เครดิตแผนที่:
Terrain: Mapzen Terrain Tiles (Tilezen Joerd, AWS Open Data).
* ArcticDEM terrain data DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science Foundation awards 1043681, 1559691, and 1542736;
* Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017;
* Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich;
* Canada terrain data contains information licensed under the Open Government Licence – Canada;
* Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers;
* Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration
* Mexico terrain data source: INEGI, Continental relief, 2016;
* New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New Zealand and the New Zealand Government (All rights reserved);
* Norway terrain data © Kartverket;
* United Kingdom terrain data © Environment Agency copyright and/or database right 2015. All rights reserved;
* United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.
Boundaries: Made with Natural Earth (public domain). Flags: flag-icons (MIT).
Map graphics are educational illustrations; borders shown are Natural Earth de facto boundaries.
```

## Compliance verification
- The attribution text was copied from `tilezen/joerd/docs/attribution.md`, fetched on 2026-12-04.
- Natural Earth's terms were read from the repository's `LICENSE.md` ("Everything here is public domain").
- The rendered frames were checked for the credit pill. See the contact sheet.
- Borders: Natural Earth's default (de facto) Admin-0 layer. Disputed features (Spratly Is., Scarborough Reef) are not highlighted as part of any country. Sabah is drawn as part of Malaysia, as in Natural Earth's default view.
