"""Pack what fetch.py downloaded into the one file the game reads, data/city.bin.

    python tools/build.py

The file is gzip. Inside: a 4 byte length, a JSON header, then plain number arrays, each at a multiple of 4 bytes.
Places are metres from the middle of the map, x to the east and z to the south, kept in fifths of a metre.
"""
import gzip, heapq, json, math, pathlib, re
import numpy as np, pyarrow.parquet as pq, shapely
from PIL import Image, ImageDraw, ImageFilter

HERE = pathlib.Path(__file__).parent.parent
RAW = HERE / 'raw'
LON, LAT = -0.157, 50.831            # the middle of the map
MX, MZ = 111320 * math.cos(math.radians(LAT)), 111200
CELL, NX, NZ = 8, 1281, 961          # the ground: a height every 8 m, 10.2 by 7.7 km
X0, Z0 = -(NX - 1) * CELL / 2, -(NZ - 1) * CELL / 2
U = 5                                # units in a metre
rng = np.random.default_rng(1)

table = lambda k: pq.read_table(RAW / f'{k}.parquet')
local = lambda g: shapely.transform(g, lambda p: np.c_[(p[:, 0] - LON) * MX, (LAT - p[:, 1]) * MZ])
shapes = lambda t: local(shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)))
name = lambda r: (r['names'] or {}).get('primary') or ''
at = lambda lon, lat: ((lon - LON) * MX, (LAT - lat) * MZ)
EDGE = shapely.box(X0 + 20, Z0 + 20, -X0 - 20, -Z0 - 20)


def polygons(g):
    return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and not p.is_empty]


# ---- the ground, as it is

f = next(RAW.glob('ground_*.png'))
z, tx, ty = map(int, f.stem.split('_')[1:])
a = np.asarray(Image.open(f)).astype(np.float32)
high = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def sample(grid, px, py):
    px, py = np.clip(px, 0, grid.shape[1] - 1.01), np.clip(py, 0, grid.shape[0] - 1.01)
    i, j = px.astype(int), py.astype(int)
    u, v = px - i, py - j
    return (grid[j, i] * (1 - u) + grid[j, i + 1] * u) * (1 - v) + (grid[j + 1, i] * (1 - u) + grid[j + 1, i + 1] * u) * v


def blur(g, n):
    k = np.exp(-0.5 * (np.arange(-3 * n, 3 * n + 1) / n) ** 2)
    k /= k.sum()
    for ax in (0, 1):
        p = np.pad(g, [(3 * n, 3 * n) if i == ax else (0, 0) for i in (0, 1)], 'edge')
        g = np.apply_along_axis(np.convolve, ax, p, k, 'valid')
    return g


gx, gz = np.meshgrid(X0 + np.arange(NX) * CELL, Z0 + np.arange(NZ) * CELL)
lon, lat = LON + gx / MX, LAT - gz / MZ
px = ((lon + 180) / 360 * 2 ** z - tx) * 256 - .5
py = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * 2 ** z - ty) * 256 - .5
H = blur(sample(high, px, py), 1)


def mask(polys, grow=0):
    im = Image.new('L', (NX * 2, NZ * 2))
    d = ImageDraw.Draw(im)
    for g in polys:
        for p in polygons(g.buffer(grow) if grow else g):
            q = lambda r: [((x - X0) / CELL * 2 + .5, (y - Z0) / CELL * 2 + .5) for x, y in r.coords]
            d.polygon(q(p.exterior), fill=255)
            for h in p.interiors: d.polygon(q(h), fill=0)
    return np.asarray(im.resize((NX, NZ), Image.BOX)).astype(np.float32) / 255


water, land, use, infra = map(table, ['water', 'land', 'land_use', 'infrastructure'])
wg, lg, ug, ig = map(shapes, [water, land, use, infra])
wr, lr, ur, ir = (t.select(['subtype', 'class', 'names']).to_pylist() for t in (water, land, use, infra))
seas = [g for g, r in zip(wg, wr) if r['class'] in ('ocean', 'dock')]
sea = mask([g.intersection(EDGE.buffer(400)) for g in seas])
# under the sea it goes down gently from the shore, and the land stays clear of the water
far = blur(sea, 3)
H = np.where(sea > .5, -0.4 - 7 * np.clip(far - .5, 0, 1), np.maximum(H, 0.7))

# ---- roads

WIDE = dict(trunk=9, primary=11, secondary=9.5, tertiary=8.5, residential=7, unclassified=7.5, living_street=6,
            pedestrian=6, service=4.5, track=3.5, unknown=5, footway=2, path=1.6, cycleway=2.4, bridleway=2)
ONEWAY = dict(trunk=8, primary=8, secondary=7, tertiary=6.5, residential=6, unclassified=6)
KIND = ['trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian',
        'service', 'track', 'unknown', 'footway', 'path', 'cycleway', 'bridleway']
DRIVE = 11                           # kinds below this one are for cars
seg = table('segment')
sg = shapes(seg)
roads, names, number = [], [''], {'': 0}
for g, r in zip(sg, seg.select(['class', 'names', 'access_restrictions', 'road_flags', 'subclass']).to_pylist()):
    if r['class'] not in WIDE or g.geom_type != 'LineString': continue
    kind = KIND.index(r['class'])
    way = 0
    for q in r['access_restrictions'] or []:
        w = q.get('when') or {}
        if q['access_type'] == 'denied' and w.get('heading') and not w.get('mode') and not w.get('using'):
            way = 1 if w['heading'] == 'backward' else -1
    flags = {v for q in r['road_flags'] or [] if not q['between'] for v in q['values']}
    if kind >= DRIVE and 'is_tunnel' in flags: continue
    n = name(r)
    if n not in number:
        number[n] = len(names)
        names.append(n)
    wide = (ONEWAY if way else {}).get(r['class']) or WIDE[r['class']]
    for p in getattr(c := g.intersection(EDGE), 'geoms', [c]):
        if p.geom_type == 'LineString' and p.length > 2:
            q = np.asarray(p.coords)
            roads.append(dict(p=q[::-1] if way < 0 else q, w=wide, k=kind, n=number[n], one=abs(way)))
print(len(roads), 'roads,', len(names), 'names,', round(sum(shapely.LineString(r['p']).length for r in roads if r['k'] < DRIVE) / 1000), 'km to drive')

# The ground is made level across each road and smooth along it, so that cars do not lean on every slope
hat = lambda x, y: sample(H, (np.asarray(x) - X0) / CELL, (np.asarray(y) - Z0) / CELL)
top, bot, near = np.zeros_like(H), np.zeros_like(H), np.full_like(H, 99.)
for r in roads:
    if r['k'] >= DRIVE: continue
    l = shapely.LineString(r['p'])
    n = max(2, int(l.length / 4) + 1)
    s = np.asarray([c.coords[0] for c in shapely.line_interpolate_point(l, np.linspace(0, l.length, n))])
    h = hat(s[:, 0], s[:, 1])
    m = min(6, (n - 1) // 2)
    if m:
        # keeps the two ends where they are, where other roads meet it
        q = np.r_[2 * h[0] - h[m:0:-1], h, 2 * h[-1] - h[-2:-m - 2:-1]]
        k = np.hanning(2 * m + 3)[1:-1]
        h = np.convolve(q, k / k.sum(), 'valid')
    half = r['w'] / 2
    ci, cj = np.round((s[:, 0] - X0) / CELL).astype(int), np.round((s[:, 1] - Z0) / CELL).astype(int)
    for dj in range(-3, 4):
        for di in range(-3, 4):
            i, j = np.clip(ci + di, 0, NX - 1), np.clip(cj + dj, 0, NZ - 1)
            d = np.hypot(X0 + i * CELL - s[:, 0], Z0 + j * CELL - s[:, 1])
            w = np.exp(-(d / (half + 2)) ** 2) * r['w']
            np.add.at(top, (j, i), w * h)
            np.add.at(bot, (j, i), w)
            np.minimum.at(near, (j, i), np.maximum(0, d - half))
on = np.clip(1 - (near - 5) / 12, 0, 1)
on = on * on * (3 - 2 * on) * (bot > 1e-6)
H = np.where(sea > .8, H, H * (1 - on) + on * np.maximum(top / np.maximum(bot, 1e-6), 1.2))

# ---- what the ground is: 0 gardens, 1 paving, 2 grass, 3 wood, 4 shingle, 5 field

G = np.zeros((NZ, NX), np.uint8)


def paint(v, polys, over=.45): G[mask(polys) > over] = v


pick = lambda gs, rs, *c: [g for g, r in zip(gs, rs) if r['class'] in c]
paint(5, pick(ug, ur, 'farmland', 'meadow', 'golf_course', 'nature_reserve'))
paint(1, pick(ug, ur, 'retail', 'commercial', 'industrial', 'railway', 'construction', 'pedestrian', 'plaza', 'schoolyard', 'marina'))
paint(2, pick(ug, ur, 'grass', 'pitch', 'park', 'recreation_ground', 'cemetery', 'grave_yard', 'green', 'fairway', 'garden', 'playground') +
      pick(lg, lr, 'grass', 'grassland'))
woods = pick(lg, lr, 'wood', 'forest', 'scrub')
paint(3, woods)
paint(1, pick(ug, ur, 'pedestrian', 'plaza') + pick(ig, ir, 'parking'))
beaches = pick(lg, lr, 'beach', 'sand')
paint(4, beaches, .2)
G[(sea > .3) & (G == 0)] = 4
# fields outside the town are not marked: anywhere far from a building is one

# ---- buildings

B = table('building')
bg = shapes(B)
LOOK = ['house', 'flats', 'shop', 'works', 'shed', 'hut', 'grand', 'church', 'metropole']
TALL = dict(house=6, semidetached_house=6, detached=6, terrace=7, bungalow=3.4, garage=2.6, garages=2.6, shed=2.3, greenhouse=2.4,
            beach_hut=2.4, shelter=2.8, apartments=12, retail=7.5, commercial=9, church=11, industrial=7, warehouse=8, hotel=14,
            school=7, university=12, office=13, hospital=14, service=3, roof=4, hut=2.6, outbuilding=2.8, stable=3, pavilion=4)
lines = shapely.STRtree([shapely.LineString(r['p']) for r in roads if r['k'] < 8])
deck = max(pick(ig, ir, 'pier'), key=lambda g: g.area if g.geom_type == 'Polygon' else 0)
west = next(g for g, r in zip(ig, ir) if name(r) == 'West Pier')
deck = next(g for g, r in zip(ig, ir) if name(r) == 'Brighton Pier' and g.geom_type == 'Polygon')
rows = B.select(['height', 'num_floors', 'class', 'names', 'is_underground', 'min_height']).to_pylist()
places, builds, guessed = {}, [], 0
front = shapely.union_all(seas).buffer(260)
shapely.prepare(front)
for g, r in zip(bg, rows):
    n, c = name(r), r['class']
    if n == 'Brighton i360': places['i360'] = g.centroid.coords[0]
    if g.area < 60 and g.distance(shapely.Point(at(-0.14345, 50.82392))) < 30:
        places['clock'] = g.centroid.coords[0]  # the Clock Tower, which the game draws itself
        continue
    if n == 'Royal Pavilion': places['pavilion'] = g.centroid.coords[0]
    if n in ('Brighton i360', 'Brighton Pier') or r['is_underground'] or (r['min_height'] or 0) > 2: continue
    for p in polygons(g):
        if not EDGE.contains(p) or p.area < 5: continue
        s = shapely.simplify(p, .35).exterior
        q = np.round(np.asarray(s.coords)[:-1] * U).astype(int)
        q = q[np.any(q != np.roll(q, 1, 0), 1)]
        if len(q) < 3: continue
        if np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]) < 0: q = q[::-1]
        big = p.area
        h = r['height'] or (r['num_floors'] and r['num_floors'] * 3.1)
        by_sea = front.contains(p)
        if not h:
            guessed += 1
            h = TALL.get(c) or (2.5 if big < 18 else 3 if big < 30 else 7 if big < 160 else 9 if big < 900 else 8)
            if by_sea and 60 < big < 900 and c in (None, 'house', 'terrace', 'residential', 'apartments'): h = max(h, 11.5)
            h *= rng.uniform(.93, 1.07)
        look = ('hut' if c == 'beach_hut' else 'shed' if big < 30 or c in ('garage', 'garages', 'shed', 'greenhouse', 'shelter', 'roof') else
                'church' if c in ('church', 'chapel', 'cathedral') else 'metropole' if 'Metropole' in n else
                'works' if c in ('industrial', 'warehouse', 'train_station') or (big > 2500 and h < 12) else
                'shop' if c in ('retail', 'commercial', 'office', 'supermarket') else
                'flats' if c in ('apartments', 'dormitory', 'hospital', 'university', 'school', 'parking') or h > 19 else
                'grand' if by_sea and h > 8 else 'house')
        if 'Grand Hotel' in n: look = 'grand'
        # a road that goes through a building goes under it: that one does not stop a car
        open_ = len(lines.query(p.buffer(-.5), 'intersects')) > 0
        builds.append((q, min(250, round(h * 2)), LOOK.index(look) + (16 if open_ else 0)))
print(len(builds), 'buildings,', guessed, 'with a guessed height')

far_ = np.zeros_like(H)
np.add.at(far_, tuple(np.clip(np.round((np.array([b[0].mean(0) / U for b in builds])[:, ::-1] - [Z0, X0]) / CELL).astype(int), 0, [NZ - 1, NX - 1]).T), 1)
G[(blur(far_, 9) < .0025) & (G == 0)] = 5

# ---- trees and lamps

trees = [g.coords[0] for g, r in zip(lg, lr) if r['class'] == 'tree' and EDGE.contains(g)]
for g in woods:
    for p in polygons(g.intersection(EDGE)):
        b = p.bounds
        q = rng.uniform(b[:2], b[2:], (int((b[2] - b[0]) * (b[3] - b[1]) / 170), 2))
        shapely.prepare(p)
        trees += [tuple(c) for c, o in zip(q, shapely.contains_xy(p, q[:, 0], q[:, 1])) if o]
lamps = [g.coords[0] for g, r in zip(ig, ir) if r['class'] == 'street_lamp' and EDGE.contains(g)]
cars = shapely.STRtree([shapely.LineString(r['p']).buffer(r['w'] / 2 + .3) for r in roads if r['k'] < DRIVE])
clear = lambda ps: [p for p in ps if not len(cars.query(shapely.Point(p), 'intersects'))]
trees, lamps = clear(trees), clear(lamps)
print(len(trees), 'trees,', len(lamps), 'lamps')

# ---- a way along the seafront, by the real roads: where the player starts, and what the tests drive

VIA = [(-0.1960, 50.8262), (-0.1735, 50.8250), (-0.1570, 50.8229), (-0.1450, 50.8213), (-0.1285, 50.8186), (-0.1130, 50.8148)]
graph, spot = {}, {}
key = lambda p: (round(p[0] * 4), round(p[1] * 4))
for r in roads:
    if r['k'] > 5: continue
    for p, q in zip(r['p'], r['p'][1:]):
        a, b, d = key(p), key(q), math.dist(p, q) * (1 if r['k'] < 2 else 1.6)
        spot[a], spot[b] = p, q
        graph.setdefault(a, []).append((b, d))
        graph.setdefault(b, [])
        if not r['one']: graph[b].append((a, d))
main = {key(p) for r in roads if r['k'] < 2 for p in r['p']}
stops = [min(main, key=lambda k: math.dist(spot[k], at(*v))) for v in VIA]


def way(a, b):
    best, back, todo = {a: 0}, {}, [(0, a)]
    while todo:
        d, k = heapq.heappop(todo)
        if k == b: break
        if d > best[k]: continue
        for m, l in graph[k]:
            if d + l < best.get(m, 1e9):
                best[m], back[m] = d + l, k
                heapq.heappush(todo, (d + l, m))
    out = [b]
    while out[-1] != a: out.append(back[out[-1]])
    return out[::-1]


route = [stops[0]]
for a, b in zip(stops, stops[1:]): route += way(a, b)[1:]
route = [spot[k] for k in route]
rl = shapely.LineString(route)
print('seafront', round(rl.length), 'm')
gates = [[round(c, 1) for c in rl.interpolate(d).coords[0]] for d in np.linspace(40, rl.length, 13)]

# ---- write it down

flat = lambda ls: np.concatenate([np.round(np.asarray(l) * U) for l in ls]).astype('<i2')
count = lambda ls: np.array([len(l) for l in ls], '<u2')
ring = lambda g: [[round(x, 1), round(y, 1)] for x, y in shapely.simplify(g, .5).exterior.coords[:-1]]
tidy = [np.asarray(shapely.simplify(shapely.LineString(r['p']), .25).coords) for r in roads]
hh = np.round(H * 10).astype('<i2')
arrays = dict(
    ground=np.diff(hh, axis=1, prepend=np.int16(0)).astype('<i2'), cover=G,
    roadLen=count(tidy), roadPts=flat(tidy), roadKind=np.array([r['k'] + 32 * r['one'] for r in roads], 'u1'),
    roadWide=np.array([round(r['w'] * 10) for r in roads], 'u1'), roadName=np.array([r['n'] for r in roads], '<u2'),
    buildLen=count([b[0] for b in builds]), buildPts=np.concatenate([b[0] for b in builds]).astype('<i2'),
    buildTall=np.array([b[1] for b in builds], 'u1'), buildLook=np.array([b[2] for b in builds], 'u1'),
    trees=flat([trees]), lamps=flat([lamps]))
head = dict(cell=CELL, nx=NX, nz=NZ, x0=X0, z0=Z0, unit=U, drive=DRIVE, kinds=KIND, looks=LOOK, names=names,
            pier=ring(deck), westPier=ring(west), places={k: [round(c, 1) for c in v] for k, v in places.items()},
            route=[[round(x, 1), round(y, 1)] for x, y in route], gates=gates, arrays=[])
body, off = b'', 0
for k, v in arrays.items():
    b = v.tobytes()
    head['arrays'].append([k, v.dtype.str[1:], off, v.size])
    b += b'\0' * (-len(b) % 4)
    body += b
    off += len(b)
h = json.dumps(head, separators=(',', ':'), ensure_ascii=False).encode()
h += b' ' * (-len(h) % 4)
out = gzip.compress(len(h).to_bytes(4, 'little') + h + body, 9, mtime=0)
(HERE / 'data').mkdir(exist_ok=True)
(HERE / 'data/city.bin').write_bytes(out)
print(f'data/city.bin {len(out) / 1e6:.2f} MB, {len(body) / 1e6:.1f} MB unpacked')
