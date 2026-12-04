"""EP70 geography prep: Natural Earth (public domain) -> source/geo.js

usage: python3 -I EP70/maps/prep_geo.py <dir with ne_*.geojson>

Inputs (downloaded unmodified from github.com/nvkelso/natural-earth-vector, geojson/):
  ne_50m_admin_0_countries.geojson  world layer for the globe / Asia views
  ne_10m_admin_0_countries.geojson  regional detail layer for Southeast Asia
  ne_10m_populated_places_simple.geojson  Bangkok position
Shapes are only simplified (Douglas-Peucker, tolerance in degrees, never moved or redrawn).
Output: EP70/source/geo.js  (window.GEO) and EP70/maps/country_boundaries/summary.json
"""
import json, os, sys

SRC = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.dirname(HERE)
ASEAN = ['THA', 'MYS', 'SGP', 'IDN', 'PHL', 'BRN', 'VNM', 'MMR', 'LAO', 'KHM', 'TLS']
BOX = (80, -20, 155, 35)  # lon0, lat0, lon1, lat1 of the regional detail layer


def rdp(pts, eps):
    if len(pts) < 4: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1; L = (dx * dx + dy * dy) ** .5 or 1e-12
        best, bi = -1, -1
        for i in range(a + 1, b):
            x, y = pts[i]
            d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / L if (dx or dy) else ((x - x1) ** 2 + (y - y1) ** 2) ** .5
            if d > best: best, bi = d, i
        if best > eps:
            keep[bi] = True; stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]


def polys(geom):
    return [geom['coordinates']] if geom['type'] == 'Polygon' else geom['coordinates']


def bbox(ring):
    xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
    return min(xs), min(ys), max(xs), max(ys)


def enc(ring, nd):
    out = []
    for x, y in ring: out += [round(x, nd), round(y, nd)]
    return out


def layer(path, keep, tol, nd, box=None):
    feats = []
    for f in json.load(open(path))['features']:
        p = f['properties']; a3 = p['ADM0_A3']
        if not keep(a3): continue
        t = tol(a3); rings = []
        for poly in polys(f['geometry']):
            outer = poly[0]
            bb = bbox(outer)
            if box and (bb[2] < box[0] or bb[0] > box[2] or bb[3] < box[1] or bb[1] > box[3]): continue
            # drop specks smaller than the tolerance, except for small countries we must show
            if a3 not in ('SGP', 'BRN') and max(bb[2] - bb[0], bb[3] - bb[1]) < t * 1.5: continue
            r = rdp(outer, t)
            if len(r) >= 4: rings.append(enc(r, nd))
        if rings: feats.append({'id': a3, 'name': p['NAME'], 'rings': rings})
    return feats


def main():
    world = layer(os.path.join(SRC, 'ne_50m_admin_0_countries.geojson'), lambda a: a != 'ATA',
                  lambda a: .06, 2)
    detail = layer(os.path.join(SRC, 'ne_10m_admin_0_countries.geojson'), lambda a: True,
                   lambda a: .0015 if a in ('SGP', 'BRN') else (.006 if a in ASEAN else .03), 4, BOX)
    bkk = None
    for f in json.load(open(os.path.join(SRC, 'ne_10m_populated_places_simple.geojson')))['features']:
        p = f['properties']
        if p['name'] == 'Bangkok' and p.get('adm0_a3') == 'THA':
            bkk = [round(p['longitude'], 4), round(p['latitude'], 4)]
    summary = {}
    for f in detail:
        if f['id'] in ASEAN:
            xs = [r[i] for r in f['rings'] for i in range(0, len(r), 2)]
            ys = [r[i] for r in f['rings'] for i in range(1, len(r), 2)]
            summary[f['id']] = {'name': f['name'], 'parts': len(f['rings']), 'points': len(xs),
                                'bbox': [min(xs), min(ys), max(xs), max(ys)]}
    geo = {'world': world, 'detail': detail, 'bangkok': bkk, 'summary': summary,
           'source': 'Natural Earth 1:50m / 1:10m Admin 0 Countries + Populated Places (public domain)'}
    open(os.path.join(EP, 'source', 'geo.js'), 'w').write('window.GEO=' + json.dumps(geo, separators=(',', ':')) + ';')
    os.makedirs(os.path.join(HERE, 'country_boundaries'), exist_ok=True)
    json.dump({'bangkok': bkk, 'countries': summary}, open(os.path.join(HERE, 'country_boundaries', 'summary.json'), 'w'), indent=1)
    print(json.dumps({'bangkok': bkk, 'world': len(world), 'detail': len(detail), **{k: (v['parts'], v['points'], v['bbox']) for k, v in summary.items()}}, indent=0))


main()
