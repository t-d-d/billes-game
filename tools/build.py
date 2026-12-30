"""Pack what fetch.py downloaded into the one file the game reads, data/city.bin.

    python tools/build.py
    python tools/build.py paths      only lays the paths and cycle lanes again, in the file that is there

The file is gzip. Inside: a 4 byte length, a JSON header, then plain number arrays, each at a multiple of 4 bytes.
Places are metres from the middle of the map, x to the east and z to the south, kept in fifths of a metre.
"""
import gzip, heapq, json, math, os, pathlib, re, sys
import numpy as np, pyarrow.parquet as pq, shapely, shapely.ops
import paths, rails as railings, signs
from PIL import Image, ImageDraw, ImageFilter

HERE = pathlib.Path(__file__).parent.parent
RAW = pathlib.Path(os.environ.get('RAW') or HERE / 'raw')
LON, LAT = -0.157, 50.831            # the middle of the map
MX, MZ = 111320 * math.cos(math.radians(LAT)), 111200
CELL, NX, NZ = 8, 1441, 1089         # the ground: a height every 8 m, 11.5 by 8.7 km
X0, Z0 = -6400., -4864.              # its corner in the north-west: whole squares of 256 m from the middle
X1, Z1 = X0 + (NX - 1) * CELL, Z0 + (NZ - 1) * CELL
OUT = pathlib.Path(os.environ.get('OUT') or HERE / 'data')
U = 5                                # units in a metre
rng = np.random.default_rng(1)

table = lambda k: pq.read_table(RAW / f'{k}.parquet')
local = lambda g: shapely.transform(g, lambda p: np.c_[(p[:, 0] - LON) * MX, (LAT - p[:, 1]) * MZ])
shapes = lambda t: local(shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)))
name = lambda r: (r['names'] or {}).get('primary') or ''
at = lambda lon, lat: ((lon - LON) * MX, (LAT - lat) * MZ)
EDGE = shapely.box(X0 + 20, Z0 + 20, X1 - 20, Z1 - 20)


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
wr, lr, ur, ir = (t.select(['subtype', 'class', 'names', 'sources']).to_pylist() for t in (water, land, use, infra))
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
# what OpenStreetMap says about cycle lanes, by the number of the way: lanes.py. For each side: 1 a painted lane, 2 one kept apart
told = json.loads((RAW / 'lanes.json').read_text()) if (RAW / 'lanes.json').exists() else {}


def told_of(r):
    """what it says about the way that most of a road comes from"""
    return max(((told[i], (q['between'] or [0, 1])[1] - (q['between'] or [0, 1])[0]) for q in r['sources'] or [] if (i := (q['record_id'] or ' ')[1:].split('@')[0]) in told), key=lambda a: a[1], default=({}, 0))[0]


def lanes(r, turned):
    """bits: 1 and 2 a lane on the left and right, 4 and 8 it is kept apart from the cars, 16 bicycles painted on the road"""
    t = told_of(r)
    out = 0
    for n, side in enumerate(('left', 'right')):
        v = t.get(f'cycleway:{side}') or t.get('cycleway:both') or t.get('cycleway') or 'no'
        apart = t.get(f'cycleway:{side}:buffer') == 'yes' or v == 'track'
        if v in ('lane', 'track', 'opposite_lane'): out |= (5 if apart else 1) << (1 - n if turned else n)
        if v == 'shared_lane': out |= 16
    return out


sg = shapes(seg)
roads, names, number = [], [''], {'': 0}
for g, r in zip(sg, seg.select(['class', 'names', 'access_restrictions', 'road_flags', 'subclass', 'sources']).to_pylist()):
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
    osm = {q['record_id'][1:].split('@')[0] for q in r['sources'] or [] if (q['record_id'] or '')[:1] == 'w'}
    wide = (ONEWAY if way else {}).get(r['class']) or WIDE[r['class']]
    bike = lanes(r, way < 0) if kind < 8 else 0
    # a path, or a footway, that bicycles may use
    if kind in (11, 12) and any(q['access_type'] == 'designated' and 'bicycle' in ((q.get('when') or {}).get('mode') or []) for q in r['access_restrictions'] or []): bike = 48
    if kind == 13: bike, wide = 64 if r['subclass'] == 'cycle_crossing' else 32, 2.6
    tags = told_of(r)
    if bike < 32 and kind in (11, 12) and r['subclass'] in (None, 'sidewalk') and tags.get('bicycle') in ('designated', 'yes', 'permissive'): bike = 48
    if bike in (32, 48) and 'segregated' in tags: bike = 56 if tags['segregated'] == 'yes' else 48
    if bike in (48, 56): wide = min(5, max(2.6, float(tags['width']))) if re.fullmatch(r'\d+(\.\d+)?', tags.get('width', '')) else 3 if bike == 48 else 3.8
    for p in getattr(c := g.intersection(EDGE), 'geoms', [c]):
        if p.geom_type == 'LineString' and p.length > 2:
            q = np.asarray(p.coords)
            roads.append(dict(p=q[::-1] if way < 0 else q, w=wide, k=kind, n=number[n], one=abs(way), osm=osm, bike=bike, style=bike if bike != 64 else 48))
print(len(roads), 'roads,', len(names), 'names,', round(sum(shapely.LineString(r['p']).length for r in roads if r['k'] < DRIVE) / 1000), 'km to drive')

# Our roads are not as wide as the real ones everywhere, so some paths beside them would be under them: those move out to the
# pavement. The ones round The Level stay, and the way round it is kept to the decimetre, because the game puts its trees along it
ring = [
    [(1616.4, 199.6), (1621.2, 193.6), (1628.8, 185.2), (1643.8, 166.8), (1822.2, -47), (1834, -58.2)],
    [(1834, -58.2), (1676.2, -82.2), (1671.2, -82.8), (1661.2, -82.6), (1656.2, -81.6), (1651.6, -80.2), (1642.4, -76.2), (1634.4, -70.2), (1630.8, -66.8), (1627.6, -63), (1624.8, -58.8), (1622.6, -54.4), (1619.2, -45), (1617.8, -40.2), (1610.8, -11), (1605.6, 18.4), (1586.2, 151.6), (1584.4, 166.4), (1583.6, 171.2), (1582.2, 176)],
    [(1582.2, 176), (1588, 185), (1596, 191.6), (1609, 201.2)],
]
ring = [np.array(q) for q in ring]
in_level = lambda r: all(1570 < x < 1845 and -95 < y < 215 for x, y in r['p'])
for r in roads:
    if r['bike'] >= 32 and in_level(r): r['p'] = next((q for q in ring if math.dist(q[0], r['p'][0]) + math.dist(q[-1], r['p'][-1]) < 1), r['p'])
roads = paths.lay(roads, in_level)
total = lambda t: round(sum(shapely.LineString(r['p']).length for r in roads if t(r['bike'])) / 1000, 1)
print(total(lambda b: b == 32), 'km of cycle paths,', total(lambda b: b > 32 and b != 64), 'km shared with people,', total(lambda b: b == 64), 'km of crossings,', total(lambda b: b & 3), 'km of road with a lane')


def road_arrays():
    tidy = [np.asarray(shapely.simplify(shapely.LineString(r['p']), 0 if any(r['p'] is q for q in ring) else .25 if r['bike'] < 32 else .08).coords) for r in roads]
    return dict(
        roadLen=np.array([len(l) for l in tidy], '<u2'), roadPts=np.concatenate([np.round(l * U) for l in tidy]).astype('<i2'),
        roadKind=np.array([r['k'] + 32 * r['one'] for r in roads], 'u1'), roadBike=np.array([r['bike'] for r in roads], 'u1'),
        roadWide=np.array([round(r['w'] * 10) for r in roads], 'u1'), roadName=np.array([r['n'] for r in roads], '<u2'))


def write(head, arrays):
    head, body = head | dict(arrays=[]), b''
    for k, v in arrays.items():
        head['arrays'].append([k, v.dtype.str[1:], len(body), int(v.size)])
        body += v.tobytes()
        body += b'\0' * (-len(body) % 4)
    h = json.dumps(head, separators=(',', ':'), ensure_ascii=False).encode()
    h += b' ' * (-len(h) % 4)
    out = gzip.compress(len(h).to_bytes(4, 'little') + h + body, 9, mtime=0)
    OUT.mkdir(exist_ok=True)
    (OUT / 'city.bin').write_bytes(out)
    print(f'data/city.bin {len(out) / 1e6:.2f} MB, {len(body) / 1e6:.1f} MB unpacked')


if 'paths' in sys.argv:
    b = gzip.decompress((OUT / 'city.bin').read_bytes())
    n = 4 + int.from_bytes(b[:4], 'little')
    head = json.loads(b[4:n])
    arrays = {k: np.frombuffer(b, t if t[-1] == '1' else '<' + t, c, n + o) for k, t, o, c in head['arrays']}
    assert head['names'] == names, 'other roads: run it without "paths"'
    arrays |= road_arrays()
    paths.clear(arrays, roads, U, in_level)
    write(head, arrays)
    sys.exit()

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
LOOK = ['terrace', 'cream', 'brick', 'suburb', 'regency', 'flats', 'works', 'shed', 'hut', 'church', 'metropole', 'pavilion', 'crescent']
# the squares and terraces of the 1820s to 1850s: tall, cream, with bow windows and iron balconies
REGENCY = {"King's Road", 'Kingsway', 'Marine Parade', 'Brunswick Square', 'Brunswick Terrace', 'Brunswick Place', 'Adelaide Crescent',
           'Palmeira Square', 'Regency Square', 'Sussex Square', 'Lewes Crescent', 'Arundel Terrace', 'Chichester Terrace', 'Eastern Terrace',
           'Marine Square', 'Portland Place', 'Montpelier Crescent', 'Park Crescent', 'Oriental Place', 'Bedford Square', 'Russell Square',
           'Norfolk Square', 'Norfolk Terrace', 'Cavendish Place', 'Old Steine', 'New Steine', 'Percival Terrace', 'Belgrave Place', 'Eaton Place',
           'Clarendon Terrace', 'Waterloo Street', 'Lansdowne Place', 'Holland Road', 'First Avenue', 'Second Avenue', 'Third Avenue',
           'Fourth Avenue', 'Grand Avenue', 'Powis Square', 'Clifton Terrace', 'Montpelier Road', 'Vernon Terrace', 'Grand Junction Road',
           'Wykeham Terrace', 'Hove Street', 'Medina Terrace', 'Victoria Terrace', 'Courtenay Terrace', 'Royal Crescent', 'Upper Rock Gardens',
           'Lower Rock Gardens', 'Madeira Place', 'Charlotte Street', 'Grand Parade', "St George's Place", 'Pavilion Parade', 'Gloucester Place'}
SHOPS = {'Western Road', 'North Street', 'London Road', "St James's Street", 'Church Road', 'George Street', 'Sydney Street', 'Gardner Street',
         'Bond Street', 'Kensington Gardens', 'Trafalgar Street', 'Ship Street', 'East Street', 'Preston Street', 'Lewes Road', 'West Street',
         "Queen's Road", 'Blatchington Road', 'Duke Street', 'Meeting House Lane', 'Market Street', 'Prince Albert Street', 'Middle Street',
         "St George's Road", 'Baker Street', 'Church Street', 'North Road', 'Portland Road', 'Boundary Road', 'Brighton Square', 'Castle Square'}
TALL = dict(house=6, semidetached_house=6, detached=6, terrace=7, bungalow=3.4, garage=2.6, garages=2.6, shed=2.3, greenhouse=2.4,
            beach_hut=2.4, shelter=2.8, apartments=12, retail=7.5, commercial=9, church=11, industrial=7, warehouse=8, hotel=14,
            school=7, university=12, office=13, hospital=14, service=3, roof=4, hut=2.6, outbuilding=2.8, stable=3, pavilion=4)
lines = shapely.STRtree([shapely.LineString(r['p']) for r in roads if r['k'] < 8])
deck = max(pick(ig, ir, 'pier'), key=lambda g: g.area if g.geom_type == 'Polygon' else 0)
west = next(g for g, r in zip(ig, ir) if name(r) == 'West Pier')
deck = next(g for g, r in zip(ig, ir) if name(r) == 'Brighton Pier' and g.geom_type == 'Polygon')
rows = B.select(['height', 'num_floors', 'class', 'subtype', 'names', 'is_underground', 'min_height', 'facade_material', 'facade_color']).to_pylist()
# which walls face a street, and which are shared with next door: 1 street, 2 shared
walls_of = shapely.STRtree([g.buffer(0) for g in bg])
tall_of = np.array([r['height'] or (r['num_floors'] or 0) * 3.1 or TALL.get(r['class'], 7.5) for r in rows])
streets = [r for r in roads if r['k'] < 8]
street_lines = shapely.STRtree([shapely.LineString(r['p']) for r in streets])
# a building with a shop, cafe or pub in it
trade = table('place')
sells = re.compile('store|shop|restaurant|bar|cafe|eatery|pub|coffee|bakery|beauty|real_estate|food|market|barber|pharmacy|laundry')
open_shops = shapely.STRtree([g for g, c in zip(shapes(trade), trade['basic_category'].to_pylist()) if sells.search(c or '')])


def sides(q, me, h):
    """for each wall: what it faces, and the name of the street in front of the longest one"""
    a, b = q / U, np.roll(q, -1, 0) / U
    d = b - a
    l = np.hypot(d[:, 0], d[:, 1])
    n = np.c_[d[:, 1], -d[:, 0]] / l[:, None]
    flags = np.zeros(len(q), np.uint8)
    shared = np.ones(len(q), bool)
    for t in (.15, .5, .85):
        p = shapely.points(a + d * t + n * .45)
        i, j = walls_of.query(p, 'within')
        ok = np.zeros(len(q), bool)
        ok[i[(j != me) & (tall_of[j] > h - 1.2)]] = True
        shared &= ok
    flags[shared] = 2
    m = a + d / 2
    ray = shapely.linestrings(np.stack([m + n * .6, m + n * 21], 1))
    i, j = street_lines.query(ray, 'intersects')
    k, o = walls_of.query(ray, 'intersects')
    where, best = '', 0
    for e in np.unique(i):
        if shared[e] or l[e] < 1.6: continue
        g = min((shapely.LineString(streets[x]['p']) for x in j[i == e]), key=lambda c: c.distance(shapely.Point(m[e])))
        reach = g.distance(shapely.Point(m[e])) - .5
        if any(x != me and walls_of.geometries[x].distance(shapely.Point(m[e])) < reach and walls_of.geometries[x].intersects(shapely.LineString([m[e] + n[e] * .6, m[e] + n[e] * reach])) for x in o[k == e]): continue
        flags[e] = 1
        if l[e] > best:
            x = min(j[i == e], key=lambda c: street_lines.geometries[c].distance(shapely.Point(m[e])))
            best, where = l[e], names[streets[x]['n']]
    return flags, where



places, builds, guessed = {}, [], 0
named = signs.group(signs.places(RAW, at, trade), [g.buffer(0) for g in bg], rows)
ways = shapely.STRtree([shapely.LineString(r['p']) for r in roads])
boards = []
front = shapely.union_all(seas).buffer(260)
shapely.prepare(front)
for me, (g, r) in enumerate(zip(bg, rows)):
    n, c = name(r), r['class']
    if n == 'Brighton i360': places['i360'] = g.centroid.coords[0]
    if g.area < 60 and g.distance(shapely.Point(at(-0.14345, 50.82392))) < 30:
        places['clock'] = g.centroid.coords[0]  # the Clock Tower, which the game draws itself
        continue
    if n == 'Royal Pavilion':
        m = np.asarray(g.minimum_rotated_rectangle.exterior.coords)[:3]
        a, b = sorted([m[1] - m[0], m[2] - m[1]], key=lambda v: -np.hypot(*v))
        places['pavilion'] = [*g.centroid.coords[0], a[0] / np.hypot(*a), a[1] / np.hypot(*a), np.hypot(*a), np.hypot(*b)]
    if n == 'The Brighton Dome': places['dome'] = g.centroid.coords[0]
    if n in ('Brighton i360', 'Brighton Pier') or r['is_underground'] or (r['min_height'] or 0) > 2: continue
    for p in polygons(g):
        if not EDGE.contains(p) or p.area < (2.5 if c == 'beach_hut' else 5): continue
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
        small = big < 26 or c in ('garage', 'garages', 'shed', 'greenhouse', 'shelter', 'roof')
        flags, street = (np.zeros(len(q), np.uint8), '') if small else sides(q, me, h)
        x, y = p.centroid.coords[0]
        lon, lat = LON + x / MX, LAT - y / MZ
        brick, plaster = r['facade_material'] == 'brick', r['facade_material'] == 'plaster'
        dwelling = c in (None, 'house', 'terrace', 'residential', 'apartments', 'hotel', 'semidetached_house', 'commercial', 'retail')
        old = .115 < -lon < .185 and lat < 50.842  # the town before 1914
        look = ('hut' if c == 'beach_hut' else 'shed' if small else 'pavilion' if n == 'Royal Pavilion' or 'Brighton Dome' in n else
                'church' if c in ('church', 'chapel', 'cathedral') else 'metropole' if 'Metropole' in n else
                'crescent' if street == 'Royal Crescent' and big < 400 else
                'regency' if 'Grand Hotel' in n or (street in REGENCY and dwelling and not brick and 45 < big < 1500 and h < 24) else
                'works' if c in ('industrial', 'warehouse', 'train_station') or (big > 2500 and h < 12) else
                'flats' if h > 17 or c in ('dormitory', 'hospital', 'university', 'school', 'parking', 'office') or (c == 'apartments' and not (old and big < 350)) or big > 1200 else
                'brick' if brick else 'suburb' if not old or c in ('detached', 'bungalow') else
                'cream' if plaster or lon < -.158 else 'terrace')
        if look == 'regency' and not r['height'] and h < 13.5: h = 13.5 + (me % 5) * .3
        shop = look not in ('hut', 'shed', 'church', 'pavilion', 'works') and flags.any() and h > 4.5 and (
            c == 'retail' or (street in SHOPS and c not in ('detached', 'semidetached_house')) and len(open_shops.query(p.buffer(6), 'intersects')) > 0 or
            (big < 700 and look != 'suburb' and len(open_shops.query(p, 'intersects')) > 1))
        if look in ('hut', 'shed') and me in named and big > 14: look = 'terrace' if big < 60 else 'works'
        put = signs.hang(q / U, flags, [o for o in named.get(me, []) if g.geom_type == 'Polygon' or p.distance(shapely.Point(o[0], o[1])) < 8 or o[5] == 'building' and p.area > g.area / 2], ways) if me in named and look != 'hut' else []
        for i, t, s, n in put:
            flags[i] = 1
            boards.append([len(builds), i, t, s, n])
        shop = shop or any(s == signs.FRONT for _, _, s, _ in put)
        # a road that goes through a building goes under it: that one does not stop a car
        open_ = len(lines.query(p.buffer(-.5), 'intersects')) > 0
        builds.append((q, min(250, round(h * 2)), LOOK.index(look) + (16 if open_ else 0) + (32 if shop else 0), flags))
import collections
print(collections.Counter(LOOK[b[2] & 15] for b in builds), sum(b[2] > 31 for b in builds), 'shops')
print(len(boards), 'names on', len({b[0] for b in boards}), 'buildings,', sum(b[3] == 0 for b in boards), 'of them shop fronts')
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

# ---- the edge of the promenade: its railings, and the lamps along the front with lights strung between them

EAST = [(-0.2050, 50.8272), (-0.1960, 50.8262), (-0.1735, 50.8250), (-0.1570, 50.8229), (-0.1450, 50.8213), (-0.1368, 50.8196), (-0.1285, 50.8186), (-0.1130, 50.8148), (-0.1050, 50.8138)]
kerb = [near_main for near_main in (min(main, key=lambda k: math.dist(spot[k], at(*v))) for v in EAST)]
front_line = [kerb[0]]
for a, b in zip(kerb, kerb[1:]): front_line += way(a, b)[1:]
fl = shapely.LineString([spot[k] for k in front_line]).simplify(1.5)
solid = shapely.STRtree([shapely.LineString(r['p']).buffer(r['w'] / 2 + .6) for r in roads if r['k'] < 8])
ground_at = lambda x, y: float(sample(H, np.array([(x - X0) / CELL]), np.array([(y - Z0) / CELL]))[0])
cover_at = lambda x, y: G[int(round((y - Z0) / CELL)), int(round((x - X0) / CELL))]
rails, festoon, run = [], [], []
last = -99
for d in np.arange(0, fl.length, 3.):
    p, q = np.array(fl.interpolate(d).coords[0]), np.array(fl.interpolate(d + 6).coords[0])
    t = (q - p) / max(np.hypot(*(q - p)), 1e-6)
    s = np.array([-t[1], t[0]])  # to the right of someone driving east: the sea
    off = next((o for o in np.arange(3, 45, 1.) if not len(solid.query(shapely.LineString([p + s * o, p + s * (o + 3)]), 'intersects'))), None)
    edge = None
    if off is not None:
        if d - last > 34:
            last = d
            festoon.append(p + s * (off + .8))
        h0 = ground_at(*(p + s * off))
        edge = next((o for o in np.arange(off + 3, 95, 1.) if ground_at(*(p + s * o)) < h0 - 1.6 or cover_at(*(p + s * o)) == 4), None)
    if edge is None or (run and np.hypot(*(p + s * (edge - 1) - run[-1])) > 9):
        if len(run) > 4: rails.append(run)
        run = []
    if edge is not None: run.append(p + s * (edge - 1))
if len(run) > 4: rails.append(run)
free = lambda l: [g for g in [l.difference(shapely.union_all([solid.geometries[i] for i in solid.query(l, 'intersects')]))] for g in getattr(g, 'geoms', [g]) if g.geom_type == 'LineString' and g.length > 2]
print(len(festoon), 'seafront lamps,', round(sum(shapely.LineString(r).length for r in rails)), 'm of railings')

# ---- lines: 0 railings, 1 garden wall, 2 fence, 3 hedge, 4 groyne, 5 railway viaduct (a point at each pier), 6 railway bridge over a road.
# rails.py then turns some of the 2s into 7 and 8

lines_ = []
for q in rails: lines_ += [(0, g) for g in free(shapely.LineString(q).simplify(.4))]
SORT = dict(wall=1, retaining_wall=1, fence=2, guard_rail=2, hedge=3, breakwater=4)
view = shapely.box(X0 + 60, Z0 + 60, X1 - 60, Z1 - 60)
for g, r in zip(ig, ir):
    if g.geom_type != 'LineString': continue
    k = SORT.get(r['class'])
    if r['class'] == 'pier' and 25 < g.length < 260 and any(cover_at(*np.clip(c, [X0, Z0], [X1, Z1])) == 4 for c in g.coords) and -0.22 < LON + g.centroid.x / MX < -0.11: k = 4
    if k is None or not view.contains(g) or g.length < 1.5: continue
    lines_ += [(k, c) for c in free(g.simplify(.3))]


def piers(l):
    """where a viaduct stands on the ground: one wide arch over each road, the others about 13 m apart"""
    wide = []
    for r in roads:
        if r['k'] > 7: continue
        q = shapely.LineString(r['p'])
        for c in getattr(x := q.intersection(l), 'geoms', [x]):
            if c.geom_type != 'Point': continue
            d, e = l.project(c), q.project(c)
            u, v = (np.subtract(o.interpolate(t + 2).coords[0], o.interpolate(t - 2).coords[0]) for o, t in ((l, d), (q, e)))
            slant = abs(u[0] * v[1] - u[1] * v[0]) / np.hypot(*u) / np.hypot(*v)
            wide.append((d, min(11, max(7.5, (r['w'] / 2 + 2.6) / max(slant, .5) + .9))))
    wide.sort()
    at_, start = [0.], 0.
    for d, h in wide + [(l.length, 0)]:
        if d - h - start > 4:
            n = max(1, round((d - h - start) / 13.1))
            at_ += [start + (d - h - start) * i / n for i in range(1, n + 1)]
        if h: at_.append(d + h)
        start = d + h
    return shapely.LineString([l.interpolate(d) for d in at_])


long_way = max((g for g, r in zip(ig, ir) if r['class'] == 'viaduct' and name(r) == 'East Coastway Line'), key=lambda g: g.length)
m = np.asarray(next(g for g, r in zip(ig, ir) if name(r) == 'Hodshrove Viaduct').minimum_rotated_rectangle.exterior.coords)[:4]
if math.dist(m[0], m[1]) > math.dist(m[1], m[2]): m = np.roll(m, -1, 0)
short_way = shapely.LineString([(m[0] + m[1]) / 2, (m[2] + m[3]) / 2])
lines_ += [(5, piers(long_way)), (5, piers(short_way))]
# bridges that carry the railway over a road, side by side tracks as one: its two ends, and a corner that says how wide it is
over, cars_ = [], shapely.STRtree([shapely.LineString(r['p']) for r in roads if r['k'] < 8])
for g, r in zip(sg, seg.select(['subtype', 'class', 'rail_flags']).to_pylist()):
    if r['subtype'] != 'rail' or r['class'] != 'standard_gauge': continue
    for q in r['rail_flags'] or []:
        a, b = q['between'] or (0, 1)
        if 'is_bridge' not in q['values']: continue
        l = shapely.ops.substring(g, a, b, normalized=True)
        if l.length < 60 and view.contains(l) and len(cars_.query(l, 'intersects')): over.append(l)
for g in polygons(shapely.union_all([l.buffer(2.6, cap_style='flat') for l in over]).buffer(3).buffer(-3)):
    near_ = [l for l in over if l.intersects(g)]
    u = sum((np.subtract(l.coords[-1], l.coords[0]) * (1 if np.dot(np.subtract(l.coords[-1], l.coords[0]), np.subtract(near_[0].coords[-1], near_[0].coords[0])) > 0 else -1) for l in near_), np.zeros(2))
    u /= np.hypot(*u)
    p = np.asarray(g.exterior.coords)
    v, c = np.array([-u[1], u[0]]), np.asarray(g.centroid.coords[0])
    t, w = (p - c) @ u, (p - c) @ v
    c, half, deep = c + v * (w.max() + w.min()) / 2, (w.max() - w.min()) / 2, np.median([l.length for l in near_]) / 2 + 1
    a, b = c - u * deep, c + u * deep
    lines_.append((6, shapely.LineString([a, b, b + v * half])))
    print('bridge', np.round(c), 'long', round(deep * 2), 'wide', round(half * 2), 'ground', [round(ground_at(*q), 1) for q in (a, c, b)])
print({k: sum(x == k for x, _ in lines_) for k in range(7)}, 'lines')
# ---- things that stand on a spot: 0 lamp with lights, 1 bus shelter, 2 traffic light, 3 crossing, 4 post box, 5 bench
THING = dict(bus_stop=1, traffic_signals=2, crossing=3, post_box=4, bench=5)
things = [(0, tuple(p)) for p in festoon]
for g, r in zip(ig, ir):
    k = THING.get(r['class'])
    if k and g.geom_type == 'Point' and view.contains(g) and (k == 3 or not len(solid.query(g, 'intersects')) or k == 2): things.append((k, g.coords[0]))

# ---- write it down

flat = lambda ls: np.concatenate([np.round(np.asarray(l) * U) for l in ls]).astype('<i2')
count = lambda ls: np.array([len(l) for l in ls], '<u2')
outline = lambda g: [[round(x, 1), round(y, 1)] for x, y in shapely.simplify(g, .5).exterior.coords[:-1]]
hh = np.round(H * 10).astype('<i2')
arrays = dict(
    ground=np.diff(hh, axis=1, prepend=np.int16(0)).astype('<i2'), cover=G,
    **road_arrays(),
    buildLen=count([b[0] for b in builds]), buildPts=np.concatenate([b[0] for b in builds]).astype('<i2'),
    buildTall=np.array([b[1] for b in builds], 'u1'), buildLook=np.array([b[2] for b in builds], 'u1'),
    trees=flat([trees]), lamps=flat([lamps]), wallSide=np.concatenate([b[3] for b in builds]).astype('u1'),
    lineLen=count([l.coords for _, l in lines_]), linePts=flat([np.asarray(l.coords) for _, l in lines_]), lineKind=np.array([k for k, _ in lines_], 'u1'),
    things=flat([[p for _, p in things]]), thingKind=np.array([k for k, _ in things], 'u1'))
head = dict(cell=CELL, nx=NX, nz=NZ, x0=X0, z0=Z0, unit=U, drive=DRIVE, kinds=KIND, looks=LOOK, names=names,
            pier=outline(deck), westPier=outline(west), places={k: [round(c, 1) for c in v] for k, v in places.items()},
            signs=boards, route=[[round(x, 1), round(y, 1)] for x, y in route], gates=gates)
railings.mark(arrays, U)
paths.clear(arrays, roads, U, in_level)
write(head, arrays)

# ---- the real bus routes, on these roads. Only if buses.py has been run

if (RAW / 'buses.json').exists():
    from routes import fit
    nodes = {r['sources'][0]['record_id'][1:].split('@')[0]: g.coords[0] for g, r in zip(ig, ir) if r['class'] == 'bus_stop' and g.geom_type == 'Point'}
    fit([r for r in roads if r['k'] < DRIVE], nodes, json.loads((RAW / 'buses.json').read_text()), OUT / 'buses.json', U)
