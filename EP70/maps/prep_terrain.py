"""EP70 terrain prep: AWS Terrain Tiles (Tilezen/Mapzen "terrarium" PNGs) -> equirectangular height textures.

usage: python3 -I EP70/maps/prep_terrain.py <tile_dir>
  tile_dir holds t_<z>_<x>_<y>.png downloaded unmodified from
  https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png
  (z4: whole world, z7: x 96-114, y 53-68 = Southeast Asia).
Writes EP70/source/terrain_world.png (4096x2048, lon -180..180, lat 90..-90)
       EP70/source/terrain_sea.png   (lon 90..142, lat 29..-12, 0.01 deg/px)
Encoding: R = sqrt(land height / 6500 m) * 255, G = sqrt(ocean depth / 8000 m) * 255, B = 0.
Elevation values are only resampled; nothing is invented.
"""
import json, math, os, sys
import numpy as np
from PIL import Image

TD = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'source')


def mosaic(z, xs, ys):
    W, H = len(xs) * 256, len(ys) * 256
    elev = np.zeros((H, W), np.float32)
    for j, y in enumerate(ys):
        for i, x in enumerate(xs):
            a = np.asarray(Image.open(os.path.join(TD, f't_{z}_{x}_{y}.png')).convert('RGB'), np.float32)
            elev[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return elev


def reproject(elev, z, x0, y0, lon0, lon1, lat0, lat1, w, h):
    """sample a web-mercator mosaic (origin tile x0,y0) onto an equirectangular grid (bilinear)."""
    n = 2 ** z
    lons = np.linspace(lon0, lon1, w, endpoint=False) + (lon1 - lon0) / w / 2
    lats = np.linspace(lat0, lat1, h, endpoint=False) + (lat1 - lat0) / h / 2
    lats = np.clip(lats, -85.0511, 85.0511)
    px = ((lons + 180) / 360 * n - x0) * 256 - .5
    lr = np.radians(lats)
    py = ((1 - np.arcsinh(np.tan(lr)) / math.pi) / 2 * n - y0) * 256 - .5
    X, Y = np.meshgrid(px, py)
    X = np.clip(X, 0, elev.shape[1] - 1.001); Y = np.clip(Y, 0, elev.shape[0] - 1.001)
    xi, yi = X.astype(int), Y.astype(int); fx, fy = X - xi, Y - yi
    e = elev
    return (e[yi, xi] * (1 - fx) * (1 - fy) + e[yi, xi + 1] * fx * (1 - fy) + e[yi + 1, xi] * (1 - fx) * fy + e[yi + 1, xi + 1] * fx * fy)


def encode(e, path):
    land = np.sqrt(np.clip(e, 0, 6500) / 6500) * 255
    sea = np.sqrt(np.clip(-e, 0, 8000) / 8000) * 255
    img = np.stack([land, sea, np.zeros_like(land)], -1).round().astype(np.uint8)
    Image.fromarray(img).save(path, optimize=True)
    return {'min_m': float(e.min()), 'max_m': float(e.max()), 'size': [img.shape[1], img.shape[0]]}


info = {}
w = mosaic(4, range(16), range(16))
info['world'] = encode(reproject(w, 4, 0, 0, -180, 180, 90, -90, 4096, 2048), os.path.join(OUT, 'terrain_world.png'))
r = mosaic(7, range(96, 115), range(53, 69))
info['sea'] = encode(reproject(r, 7, 96, 53, 90, 142, 29, -12, 5200, 4100), os.path.join(OUT, 'terrain_sea.png'))
info['sea_bounds'] = [90, 142, 29, -12]
print(json.dumps(info))
