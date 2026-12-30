"""Lay the railways of Brighton and Hove: their tracks, platforms, bridges and tunnel mouths, and the cuttings and banks they run on.

    python tools/railway.py        after fetch.py and build.py: writes data/railway.bin

Where the tracks and platforms are, and what is a bridge or a tunnel, is from OpenStreetMap, by way of Overture Maps. How high they run is not in
the map. It is worked out: as close to the ground as a railway can keep, which climbs no more than 1 in 74, passes over or under the roads with room
to spare, and is level in the main station. Where there is too little room the road goes up or down a little as well.
The file is packed like data/city.bin. Heights of tracks are those of the top of the rails.
"""
import gzip, heapq, json, math, pathlib
import numpy as np, pyarrow.parquet as pq, scipy.optimize, scipy.sparse, shapely, shapely.ops
from scipy.spatial import cKDTree

HERE = pathlib.Path(__file__).parent.parent
RAW = HERE / 'raw'
LON, LAT = -0.157, 50.831                      # as in build.py
MX, MZ = 111320 * math.cos(math.radians(LAT)), 111200
RAIL, PLATFORM = 37.05, .95                    # the rails in Brighton station; how far platforms stand above them
OVER, UNDER = 5.6, 4.9                         # rail above a road that goes under it, and below one that goes over it
BED, DEEP, GAP = 3., .45, 2.7                  # half the bed of one track; how far the ground is under the rails; the pavement beside a road
BANK, CUT = .62, 1.                            # how steep the sides are
CAR = {'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}
local = lambda g: shapely.transform(g, lambda p: np.c_[(p[:, 0] - LON) * MX, (LAT - p[:, 1]) * MZ])
shapes = lambda t: local(shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)))
name = lambda r: (r['names'] or {}).get('primary') or ''
many = lambda g, kind: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == kind and not q.is_empty]
points = lambda l, step: np.array([l.interpolate(d).coords[0] for d in np.linspace(0, l.length, max(2, int(l.length / step) + 1))])

# ---- the map of the game

b = gzip.decompress((HERE / 'data/city.bin').read_bytes())
n = 4 + int.from_bytes(b[:4], 'little')
head = json.loads(b[4:n])
A = {k: np.frombuffer(b, t if t[-1] == '1' else '<' + t, c, n + o) for k, t, o, c in head['arrays']}
X0, Z0, NX, NZ, U = (head[k] for k in ('x0', 'z0', 'nx', 'nz', 'unit'))
MAP = shapely.box(X0 + 8, Z0 + 8, X0 + NX * 8 - 16, Z0 + NZ * 8 - 16)
high = A['ground'].reshape(NZ, NX).astype(int).cumsum(1) / 10


def floor(x, z):
    """the ground as City.ground0 has it: two flat triangles in each square"""
    a, b = (np.asarray(x) - X0) / 8, (np.asarray(z) - Z0) / 8
    i, j = np.clip(a.astype(int), 0, NX - 2), np.clip(b.astype(int), 0, NZ - 2)
    u, v, g = a - i, b - j, high
    return np.where(u + v < 1, g[j, i] + (g[j, i + 1] - g[j, i]) * u + (g[j + 1, i] - g[j, i]) * v,
                    g[j + 1, i + 1] + (g[j + 1, i] - g[j + 1, i + 1]) * (1 - u) + (g[j, i + 1] - g[j + 1, i + 1]) * (1 - v))


ground = lambda p: float(floor(np.array([p[0]]), np.array([p[1]]))[0])
at = np.r_[0, np.cumsum(A['roadLen'])]
spots, kinds, wides = A['roadPts'].reshape(-1, 2) / U, A['roadKind'] & 31, A['roadWide'] / 20
street = {r: shapely.LineString(spots[at[r]:at[r + 1]]) for r in range(len(kinds)) if at[r + 1] - at[r] > 1}
la = np.r_[0, np.cumsum(A['lineLen'])]
viaducts = [shapely.LineString(A['linePts'].reshape(-1, 2)[la[i]:la[i + 1]] / U) for i in np.where(A['lineKind'] == 5)[0]]
on_viaduct = shapely.union_all([v.buffer(9, cap_style='flat') for v in viaducts])

# ---- the tracks that are in use, and which lead from where to where

seg = pq.read_table(RAW / 'segment.parquet')
rows = list(zip(seg.select(['id', 'subtype', 'class', 'names', 'road_flags', 'rail_flags']).to_pylist(), shapes(seg)))
marks = lambda r, key: [(v[3:], *(q['between'] or (0, 1))) for q in r[key] or [] for v in q['values']]
track = [(r, g) for r, g in rows if r['subtype'] == 'rail' and r['class'] == 'standard_gauge' and not {'abandoned', 'disused'} & {m[0] for m in marks(r, 'rail_flags')}]
ways = [(r, g) for r, g in rows if r['subtype'] == 'road']
key = lambda p: (round(p[0] * 20), round(p[1] * 20))
spot = lambda k: np.array(k) / 20
net = {}
for r, g in track:
    for p, q in zip(g.coords, g.coords[1:]):
        if (l := math.dist(p, q)) < 1e-3 or max(abs(p[0]), abs(q[0])) > 7000 or max(abs(p[1]), abs(q[1])) > 5000: continue
        yard = 1.6 if any(w in name(r) for w in ('Depot', 'Siding', 'Road')) else 1
        net.setdefault(key(p), {})[key(q)] = net.setdefault(key(q), {})[key(p)] = l, yard
rails = shapely.STRtree([shapely.LineString(c) for _, g in track for c in zip(g.coords, g.coords[1:])])
known = {}


def cost(a, b):
    """trains keep left: on the right one of a pair of tracks the way counts for longer"""
    if (a, b) not in known:
        l, yard = net[a][b]
        d = (spot(b) - spot(a)) / l
        left, m = np.array([d[1], -d[0]]), (spot(a) + spot(b)) / 2
        beside = [len(rails.query(shapely.LineString([m + left * s * 2.4, m + left * s * 5.5]), 'intersects')) > 0 for s in (1, -1)]
        known[a, b] = l * yard * (1.7 if beside[0] and not beside[1] else 1)
    return known[a, b]


def way(a, b):
    todo, best, back = [(0, a, None)], {(a, None): 0}, {}
    while todo:
        d, k, p = heapq.heappop(todo)
        if d > best[k, p]: continue
        if k == b:
            out, s = [k], (k, p)
            while s in back: s = back[s]; out.append(s[0])
            return d, np.array([spot(q) for q in out[::-1]])
        for q in net[k]:
            if q == p: continue
            if p:
                u, v = spot(k) - spot(p), spot(q) - spot(k)
                if u @ v < np.hypot(*u) * np.hypot(*v) * math.cos(math.radians(24)): continue
            if (e := d + cost(k, q)) < best.get((q, k), 1e18): best[q, k], back[q, k] = e, (k, p); heapq.heappush(todo, (e, q, k))


ends = [k for k in net if len(net[k]) == 1]
end = lambda *p: min(ends, key=lambda k: math.dist(spot(k), p))
OUT = dict(north=[end(-499, -4953), end(-496, -4955)], west=[end(-6838, -154), end(-6839, -151)], east=[end(6954, -3846), end(6954, -3849)])
STOP = {i + 1: [end(*p)] for i, p in enumerate([(1090, 205), (1099, 206), (1107, 208), (1121, 209), (1124, 209), (1135, 210), (1138, 211), (1162, 213)])}
best = lambda a, b: min((w for p in a for q in b if (w := way(p, q))), key=lambda w: w[0])[1]

# ---- how high. Along four lines that between them pass every track, a height every 10 m, all worked out at once

line = {k: max(many(shapely.LineString(p).intersection(MAP.buffer(60)), 'LineString'), key=lambda g: g.length) for k, p in dict(
    north=best(STOP[3], OUT['north']), west=best(STOP[2], OUT['west']), east=best(STOP[6], OUT['east']), spur=best(OUT['north'], OUT['west'])).items()}
near_track = shapely.STRtree([g for _, g in track])


def flags(r, g, p, key, m=3):
    s = g.project(p, normalized=True)
    return {k for k, a, b in marks(r, key) if a - m / g.length <= s <= b + m / g.length}


def of_rail(p, m=3): return flags(*track[near_track.query_nearest(p)[0]], p, 'rail_flags', m)


crossings = {}
for k, l in line.items():
    for r, g in ways:
        for p in many(g.intersection(l), 'Point') if g.intersects(l) else []:
            a, b = of_rail(p), flags(r, g, p, 'road_flags')
            how = 'tunnel' if 'tunnel' in a and 'bridge' not in a else 'over' if 'bridge' in a or 'tunnel' in b else 'under' if 'bridge' in b else 'level'
            crossings.setdefault(k, []).append((l.project(p), p, how, r['class'], name(r)))
price, limit, rules = [], [], []


def var(c, lo=None):
    price.append(c); limit.append(-np.inf if lo is None else lo)
    return len(price) - 1


def rule(lo, hi, *terms): rules.append((lo, hi, terms))
def about(v, x, c): a, b = var(c, 0), var(c, 0); rule(x, x, (v, 1), (a, 1), (b, -1))


NAMES = ('London Road', 'Moulsecoomb', 'Preston Park', 'Hove', 'Aldrington', 'Portslade', 'Fishersgate', 'Falmer', 'Southwick')
STATIONS = [((1500, -655), 90), ((2667, -1728), 70), ((125, -1670), 120), ((-960, -468), 130), ((-1740, -596), 60), ((-3310, -540), 90), ((-4394, -365), 50), ((4894, -3436), 90), ((-5647, -161), 90)]
nodes = {}
for k, l in line.items():
    n = int(l.length // 10)
    s = np.linspace(0, l.length, n + 1)
    p = np.array([l.interpolate(d).coords[0] for d in s])
    v = [var(0) for _ in s]
    for q, i in zip(p, v):
        o = shapely.Point(q)
        if q[1] > -45 and q[0] > 1000: rule(RAIL, RAIL, (i, 1))
        elif 'tunnel' in of_rail(o, 1): rule(-99, ground(q) - 5.5, (i, 1), (var(3, 0), -1))
        elif not on_viaduct.contains(o): about(i, ground(q) + .35, 4 if any(math.dist(q, c) < d for c, d in STATIONS) else 1)
    for i, j in zip(v, v[1:]): rule(-.0135 * s[1], .0135 * s[1], (j, 1), (i, -1))
    for a, b, c in zip(v, v[1:], v[2:]):
        w = var(60, 0)
        rule(-.05, .05, (a, 1), (b, -2), (c, 1)); rule(-99, 0, (a, 1), (b, -2), (c, 1), (w, -1)); rule(-99, 0, (a, -1), (b, 2), (c, -1), (w, -1))
    # where two lines run side by side they are level with each other
    for m, (t, _, u) in nodes.items():
        for q, i in zip(p, v):
            if line[m].distance(o := shapely.Point(q)) < 13:
                e, f = divmod(line[m].project(o) / t[1], 1)
                e = min(int(e), len(t) - 2)
                a, b = var(4, 0), var(4, 0)
                rule(0, 0, (i, 1), (u[e], f - 1), (u[e + 1], -f), (a, 1), (b, -1))
    nodes[k] = s, p, v
meets = {}
for k in line:
    for c in crossings[k]:
        if c[2] != 'tunnel' and (c[3] in CAR or c[4] in ('Falmer Bridge', 'Station Road') or (c[3] == 'service' and c[2] == 'over')): meets.setdefault((c[4], c[2], c[3]), []).append((k, c))
shift = {}
for m, l in meets.items():
    r = shift[m] = var(0)
    for free, c in ((0, 14), (3.2, 90)): a = var(c, 0); rule(-99, free, (r, 1), (a, -1)); rule(-99, free, (r, -1), (a, -1))
    for k, (d, p, how, *_) in l:
        s, _, v = nodes[k]
        e, f = divmod(d / s[1], 1)
        e, g, w = int(e), ground(p.coords[0]), var(200, 0)
        rail = (v[e], 1 - f), (v[e + 1], f), (r, -1)
        if how == 'level': rule(g + .1, g + .1, *rail)
        elif how == 'over': rule(g + (7 if on_viaduct.contains(p) else OVER), 999, *rail, (w, 1))
        else: rule(-99, g - UNDER, *rail, (w, -1))
M = scipy.sparse.lil_matrix((len(rules), len(price)))
for i, (_, _, t) in enumerate(rules):
    for j, x in t: M[i, j] += x
got = scipy.optimize.milp(price, constraints=scipy.optimize.LinearConstraint(M.tocsr(), [r[0] for r in rules], [r[1] for r in rules]), bounds=scipy.optimize.Bounds(limit, np.inf))
assert got.status == 0, got.message
level = {k: (s, got.x[v]) for k, (s, _, v) in nodes.items()}
shift = {m: float(got.x[r]) for m, r in shift.items()}


def rail_at(p):
    o = shapely.Point(p)
    k = min(line, key=lambda k: line[k].distance(o))
    return float(np.interp(line[k].project(o), *level[k]))


for m, r in shift.items(): print(f'{m[0] or m[2]:30}{m[1]:7} the road moves {r:+.1f} m')

# ---- each track in pieces, in the open and in tunnels

outside = lambda g: g.intersection(MAP)
open_, dark = [], []
for r, g in track:
    cuts = sorted({0, 1} | {c for k, a, b in marks(r, 'rail_flags') if k == 'tunnel' for c in (a, b)})
    for a, b in zip(cuts, cuts[1:]):
        m = (a + b) / 2
        (dark if any(k == 'tunnel' and c <= m <= d for k, c, d in marks(r, 'rail_flags')) else open_).extend(q for q in many(outside(shapely.ops.substring(g, a, b, normalized=True)), 'LineString') if q.length > .5)
print(f'{sum(g.length for g in open_) / 1000:.1f} km of track in the open, {sum(g.length for g in dark) / 1000:.1f} km in tunnels')
bed = shapely.union_all([g.buffer(2.6, cap_style='flat') for g in open_])
buildings = pq.read_table(RAW / 'building.parquet')
station = next(g for r, g in zip(buildings.select(['names']).to_pylist(), shapes(buildings)) if name(r) == 'Brighton Railway Station')

infra = pq.read_table(RAW / 'infrastructure.parquet')
platforms = []
for r, g in zip(infra.select(['class', 'source_tags']).to_pylist(), shapes(infra)):
    tag = dict(r['source_tags'] or [])
    if r['class'] != 'platform' or tag.get('railway') != 'platform' or tag.get('narrow_gauge') or not MAP.contains(g) or g.distance(bed) > 8: continue
    if g.geom_type == 'LineString':  # the map has only a line: 3 m wide, on the side away from the track
        beside = min(open_, key=g.distance)
        g = max((g.buffer(s * 3.2, single_sided=True) for s in (1, -1)), key=lambda q: q.centroid.distance(beside))
    g = g.difference(shapely.union_all([q.buffer(1.5) for q in open_ if q.distance(g) < 3])).buffer(0)
    g = shapely.simplify(max(many(g, 'Polygon'), key=lambda q: q.area), .12)
    main = station.intersects(g)
    if main: g = max(many(g.difference(station.buffer(.05)), 'Polygon'), key=lambda q: q.area, default=None)
    if g is None or g.area < 20: continue
    platforms.append((shapely.geometry.polygon.orient(g), main, tag.get('shelter') == 'yes' and not main))
print(len(platforms), 'platforms')

# ---- the streets that go up or down to make room, and the bridges

groups = []
for m, l in meets.items():
    ids = [r for r, g in street.items() if kinds[r] < (8 if m[2] in CAR else 11) and head['names'][A['roadName'][r]] == m[0] and g.intersects(bed) and any(g.distance(c[1]) < 3 for _, c in l)]
    if ids: groups.append((m[1], shift[m], ids, [c[1] for _, c in l]))
    else: print('no road on the map for', m)
number, where, links, info = {}, [], {}, []
wide_area = shapely.union_all([l.buffer(150) for l in line.values()])
shapely.prepare(wide_area)
for r, g in street.items():
    if kinds[r] >= 11 or not wide_area.intersects(g): continue
    ids = []
    for p, q in zip(spots[at[r]:at[r + 1]], spots[at[r] + 1:at[r + 1]]):
        n = max(1, int(math.dist(p, q) / 2))
        for i in range(n + 1):
            o = p + (q - p) * i / n
            if (k := (round(o[0] * 5), round(o[1] * 5))) not in number: number[k] = len(where); where.append(o)
            if not ids or ids[-1] != number[k]: ids.append(number[k])
    for i, j in zip(ids, ids[1:]):
        d = math.dist(where[i], where[j])
        links.setdefault(i, []).append((j, d)); links.setdefault(j, []).append((i, d))
    info += [(i, wides[r], kinds[r]) for i in ids]
where, moved = np.array(where), np.zeros(len(where))
for _, up, ids, _ in groups:
    if abs(up) < .05: continue
    # level where it crosses, then a slope of up to 1 in 13
    here = shapely.union_all([street[r] for r in ids]).buffer(.6).intersection(bed.buffer(3.5))
    shapely.prepare(here)
    long, gone = max(12, abs(up) / .052), {int(i): 0. for i in np.where(shapely.contains_xy(here, where[:, 0], where[:, 1]))[0]}
    todo = [(0., i) for i in gone]
    while todo:
        d, i = heapq.heappop(todo)
        if d > gone[i]: continue
        for j, l in links[i]:
            if d + l < min(long, gone.get(j, 1e9)): gone[j] = d + l; heapq.heappush(todo, (d + l, j))
    for i, d in gone.items():
        u = 1 - d / long
        if abs(v := up * u * u * (3 - 2 * u)) > abs(moved[i]): moved[i] = v
# where that is still too low for a bus, because the road slopes or another one joins it, down some more
more, todo = {}, []
for how, _, ids, ps in groups:
    if how != 'over' or any(on_viaduct.contains(p) for p in ps): continue
    here = shapely.union_all([p.buffer(45) for p in ps]).intersection(bed.buffer(2))
    shapely.prepare(here)
    for i in np.where(shapely.contains_xy(here, where[:, 0], where[:, 1]))[0]:
        if (v := ground(where[i]) + moved[i] - rail_at(where[i]) + 5.3) > 0: more[int(i)] = v; todo.append((-v, int(i)))
heapq.heapify(todo)
while todo:
    v, i = heapq.heappop(todo)
    if -v < more[i]: continue
    for j, l in links[i]:
        if -v - l * .07 > more.get(j, .02): more[j] = -v - l * .07; heapq.heappush(todo, (v + l * .07, j))
for i, v in more.items(): moved[i] -= v
# two streets side by side go down together
pair = cKDTree(where).query_pairs(14, output_type='ndarray')
pair = np.concatenate([pair, pair[:, ::-1]])
pair = pair[moved[pair[:, 0]] < -.3]
apart = np.maximum(0, np.hypot(*(where[pair[:, 0]] - where[pair[:, 1]]).T) - 6) * .1
for _ in range(6):
    v = moved[pair[:, 0]] + apart
    np.minimum.at(moved, pair[:, 1], np.where((v < 0) & (moved[pair[:, 1]] < .1), v, moved[pair[:, 1]]))
print(f'at most {max(more.values()):.1f} m more under bridges')

decks, mouths, keep = [], [], []
unit = lambda v: np.asarray(v) / np.hypot(*v)
heading = lambda l, p: unit(np.subtract(l.interpolate(min(l.length, (d := l.project(shapely.Point(p))) + 2)).coords[0], l.interpolate(max(0, d - 2)).coords[0]))
road_level = lambda p: ground(p) + moved[np.argmin(np.hypot(*(where - p).T))]
for how, up, ids, ps in groups:
    if how == 'level' or any(on_viaduct.contains(p) for p in ps): continue
    zone = shapely.union_all([street[r].buffer(wides[r] + GAP) for r in ids])
    # the paths right beside it go through with it
    zone = zone.union(shapely.union_all([g.buffer(2) for r, g in street.items() if kinds[r] > 6 and r not in ids and any(g.distance(p) < 14 for p in ps) and g.intersects(bed)])) if how == 'over' else zone
    zone = zone.buffer(5).buffer(-5).intersection(shapely.union_all([p.buffer(60) for p in ps]))
    if how == 'over':
        for q in many(zone.intersection(bed.buffer(2).buffer(-2)), 'Polygon'):
            on = [(g, g.intersection(q)) for g in open_ if g.intersects(q)]
            on = [(g, i) for g, i in on if i.length > 3]
            if not on: continue
            c = np.array(q.centroid.coords[0])
            u = heading(on[0][0], c)
            v, p = np.array([-u[1], u[0]]), np.asarray(q.exterior.coords) - c
            s, t = p @ u, p @ v
            a, half = c + v * (t.max() + t.min()) / 2, (t.max() - t.min()) / 2 + .3
            decks.append([*(a + u * (s.min() - .4)), *(a + u * (s.max() + .4)), half, rail_at(c) - .3])
            keep.append(shapely.LineString([a + u * (s.min() - .4), a + u * (s.max() + .4)]).buffer(half + 1, cap_style='flat'))
    else:
        keep.append(zone)
        for q in many(zone.intersection(bed.buffer(3).buffer(-3)), 'Polygon'):
            c = np.array(q.centroid.coords[0])
            w = heading(min((street[r] for r in ids), key=lambda g: g.distance(shapely.Point(c))), c)
            v, near_ = np.array([-w[1], w[0]]), np.asarray(q.exterior.coords) - c
            for side in (1, -1):
                o = c + v * side * (max(near_ @ v * side) + 1.7)
                t = [(np.array(x.coords[0]) - o) @ w for g in open_ for x in many(g.intersection(shapely.LineString([o - w * 60, o + w * 60])), 'Point') if x.distance(q) < 9]
                if not t: continue
                h, deep = rail_at(o), road_level(c) - rail_at(o)
                skew = abs(heading(min(open_, key=lambda g: g.distance(shapely.Point(o))), o) @ v)
                lo, hi, more = min(t) - 2.5 / max(skew, .4), max(t) + 2.5 / max(skew, .4), max(3, deep * 1.05) / max(skew, .5)
                a, b = o + w * (lo - more), o + w * (hi + more)
                f = a if side > 0 else b  # as someone on the track sees it, from the left end
                a, b, lo, hi = (a, b, more, more + hi - lo) if side > 0 else (b, a, more, more + hi - lo)
                mouths.append([*a, *b, road_level(a) + 1.1, road_level(b) + 1.1, h - 1.2, lo, hi, h + 4.25, 0])
# the ends of the tunnels
hills = []
tips = [(np.array(g.coords[i]), unit(np.subtract(g.coords[j], g.coords[i]))) for g in dark for i, j in ((0, 1), (-1, -2)) if MAP.buffer(-60).contains(shapely.Point(g.coords[i])) and any(o.distance(shapely.Point(g.coords[i])) < .1 for o in open_)]
while tips:
    p, u = tips[0]
    same = [t for t in tips if math.dist(t[0], p) < 14 and t[1] @ u > .5]
    tips = [t for t in tips if not any(t is s for s in same)]
    v = np.array([-u[1], u[0]])
    s, t = [(q - p) @ u for q, _ in same], [(q - p) @ v for q, _ in same]
    o = p + u * (max(s) - 0) - u * 4.4  # a little out of the hill
    h, lo, hi = rail_at(o), min(t) - 2.7, max(t) + 2.7
    more = min(15, max(4, (ground(o + v * (lo + hi) / 2) - h) * 1.1))
    a, b = o + v * (lo - more), o + v * (hi + more)
    top = max(h + 6.6, h + min(9, ground(p + u * 2) - h + .8))
    mouths.append([*a, *b, top, top, h - 1.2, more, more + hi - lo, h + 5.3, 1])
    hills.append((o + v * (lo + hi) / 2, u, v, (hi - lo) / 2 + 5, top))
    keep.append(shapely.LineString([o + u * 4, o + u * 60]).buffer(1).union(shapely.Polygon([o + v * (lo - 2) + u * 4, o + v * (hi + 2) + u * 4, o + v * (hi + 2) + u * 40, o + v * (lo - 2) + u * 40])))
print(len(decks), 'bridges,', len(mouths), 'mouths')

# ---- the ground: every 2 m, in the squares of 8 m that change

free = [q for g in open_ for q in many(g.difference(on_viaduct), 'LineString')]
dots = np.concatenate([points(g, 2) for g in free])
tops, near = np.array([rail_at(p) for p in dots]), cKDTree(dots)
reach = shapely.union_all([bed.buffer(45), *[shapely.Point(o).buffer(90) for o, *_ in hills], *[shapely.Point(p).buffer(20) for p, d in zip(where, moved) if abs(d) > .05]])
shapely.prepare(reach)
ci, cj = (a.ravel() for a in np.meshgrid(np.arange(NX - 1), np.arange(NZ - 1)))
ok = shapely.contains_xy(reach, X0 + ci * 8 + 4, Z0 + cj * 8 + 4) & (ci > 0) & (cj > 0) & (ci < NX - 2) & (cj < NZ - 2)
ci, cj = ci[ok], cj[ok]
off = np.array([(a * 2, b * 2) for b in range(5) for a in range(5)])
all_ = (np.c_[X0 + ci * 8, Z0 + cj * 8][:, None] + off[None]).reshape(-1, 2)
P, back = np.unique(np.round(all_).astype(int), axis=0, return_inverse=True)
P, was = P.astype(float), floor(P[:, 0], P[:, 1])
roads = cKDTree(where[[i for i, *_ in info]])
half, sort, change = np.array([w for _, w, _ in info]), np.array([k for *_, k in info]), moved[[i for i, *_ in info]]
d, i = roads.query(P, k=16, distance_upper_bound=60)
i = np.minimum(i, len(half) - 1)
edge = d - half[i]
one, pick, edge_ = np.arange(len(P)), edge.argmin(1), edge.min(1)
# where streets meet each has a say, the nearer the more
say = np.where(np.isfinite(edge), np.exp(-np.maximum(edge, 0) / .7) / (np.minimum(d, 99) + 2) ** 2, 0)
up, e = np.where(say.sum(1) > 1e-12, (say * change[i]).sum(1) / np.maximum(say.sum(1), 1e-12), 0), np.maximum(0, edge[one, pick] - GAP)
now = was + np.sign(up) * np.maximum(0, np.abs(up) - np.where(np.isfinite(e), e, 99) * .8)
hold = np.where(sort[i] < 8, edge, 99).min(1) < GAP
for g in keep: hold |= shapely.contains_xy(g, P[:, 0], P[:, 1])
houses = [g.buffer(1.5) for g in map(shapely.Polygon, np.split(A['buildPts'].reshape(-1, 2) / U, np.cumsum(A['buildLen'])[:-1])) if wide_area.contains(g.centroid) and reach.intersects(g.centroid) and g.buffer(0).intersection(bed).area < 2 and not any(q.intersects(g) for q, *_ in platforms)]
q = shapely.STRtree(houses).query(shapely.points(P), 'within')[0]
home = np.zeros(len(P), bool); home[q] = True
home &= edge_ >= 1.2  # not where a street runs along its wall
d, i = near.query(P)
d = np.sqrt(np.maximum(0, d * d - .3))
lvl, away = tops[i] - DEEP, np.maximum(0, d - BED)
flat, out = np.where(d < BED + .2, 1, 0), None
for g, main, _ in platforms:
    b = shapely.box(*g.bounds).buffer(50)
    s = np.where(shapely.contains_xy(b, P[:, 0], P[:, 1]))[0]
    dp = shapely.distance(g, shapely.points(P[s]))
    top = np.array([rail_at(p) for p in P[s]]) + PLATFORM - .12
    use = (d[s] > 3.6) & (dp < away[s])
    lvl[s[use]], away[s[use]], flat[s[use & (dp < .1)]] = top[use], dp[use], 2
new = np.where(hold | home, now, np.clip(now, lvl - away * BANK, lvl + away * CUT))
# between tracks it is nearly flat
yard_ = bed.buffer(15).buffer(-15.5); shapely.prepare(yard_)
flat_ = shapely.contains_xy(yard_, P[:, 0], P[:, 1]) & ~hold & ~home
new = np.where(flat_, np.clip(new, lvl - away * .3, lvl + away * .06), new)
new = np.where(home & ~hold, was, new)
# above a tunnel's mouth the hill slopes back from the wall
for o, u, v, w, top in hills:
    s, t = (P - o) @ u, np.abs((P - o) @ v)
    lim = np.where((s > 1) & (s < 60) & (t < 60), top - 1 + np.maximum(0, np.maximum(s - 4, 0) + np.maximum(t - w, 0) * .8) * .8, 1e9)
    new = np.where(home, new, np.minimum(new, lim))
# between the two walls that a bridge rests on it is as low as the street
spots_ = cKDTree(where)
for ax, az, bx, bz, w, _ in decks:
    u, l = unit((bx - ax, bz - az)), math.dist((ax, az), (bx, bz))
    s, t = (P - (ax, az)) @ u, np.abs((P - (ax, az)) @ np.array([-u[1], u[0]]))
    i = np.where((s > -1.2) & (s < l + 1.2) & (t < w + 5) & ~home)[0]
    k = spots_.query(P[i], k=6)[1]
    street_ = (floor(where[k, 0], where[k, 1]) + moved[k]).mean(1)
    new[i] = np.minimum(new[i], street_ + np.maximum(0, t[i] - w - 2) * .4)
# the edge of all that stays as it was, so that there is no crack
new = np.where(np.bincount(back.ravel(), minlength=len(P)) < np.where((P % 8 == 0).all(1), 4, np.where((P % 8 == 0).any(1), 2, 1)), was, new)
inside = shapely.contains_xy(station.buffer(.3), P[:, 0], P[:, 1])
new, flat = np.where(inside, was, new), np.where(hold | home | inside, 0, flat)
delta = np.round((new - was) * 50).astype(int)
delta, flat = delta[back].reshape(-1, 25), flat[back].reshape(-1, 25)
used = (np.abs(delta) > 1).any(1) | (flat > 0).any(1)
print(used.sum(), 'squares of ground, lowest', delta.min() / 50, 'highest', delta.max() / 50, 'm;', len(houses), 'houses near')

# ---- paths that would run over the rails: people use the footbridge or the subway

shut, foot = [], []
low = shapely.union_all([g.buffer(1.6, cap_style='flat') for g in free if g.length]).difference(shapely.union_all([shapely.LineString([k[:2], k[2:4]]).buffer(k[4], cap_style='flat') for k in decks] + [z for z in keep]))
shapely.prepare(low)
for r, g in street.items():
    if kinds[r] < 7 or not low.intersects(g): continue
    shut += [i for i in range(at[r], at[r + 1] - 1) if low.intersects(shapely.LineString(spots[i:i + 2]))]
for k in line:
    for s, p, how, c, n in crossings[k]:
        if how != 'under' or c in CAR or any(math.dist(p.coords[0], f[4:6]) < 25 for f in foot) or n in ('Falmer Bridge', 'Station Road') or any(z.contains(p) for z in keep): continue
        g = min((g for _, g in ways if g.distance(p) < .5 and _['class'] == c), key=lambda g: g.distance(p))
        u = heading(g, p.coords[0])
        t = [(np.array(x.coords[0]) - p.coords[0]) @ u for o in free for x in many(o.intersection(shapely.LineString([np.array(p.coords[0]) - u * 45, np.array(p.coords[0]) + u * 45])), 'Point')]
        foot.append([*(np.array(p.coords[0]) + u * (min(t) - 3.4)), *(np.array(p.coords[0]) + u * (max(t) + 3.4)), *p.coords[0], rail_at(p.coords[0]) + 5.1])
print(len(shut), 'pieces of path closed,', len(foot), 'footbridges')

# ---- where the trains go: every platform of Brighton in and out, and the line that passes it by. A point every 8 m

def go(a, b, start=None):
    l = max(many(shapely.LineString(best(a, b)).intersection(MAP.buffer(320)), 'LineString'), key=lambda g: g.length)
    p = points(l, 8)
    return np.c_[p[:, 0], [rail_at(q) for q in p], p[:, 1]]


routes = {}
for k, ps in dict(west=(1, 2), north=(3, 4, 5, 6), east=(7, 8)).items():
    for p in ps: routes[f'{k} {p} in'], routes[f'{k} {p} out'] = go(OUT[k], STOP[p]), go(STOP[p], OUT[k])
routes['spur west'], routes['spur north'] = go(OUT['north'], OUT['west']), go(OUT['west'], OUT['north'])
stops = {}
for k, p in routes.items():
    l, stops[k] = shapely.LineString(p[:, [0, 2]]), []
    for c, n in zip([s[0] for s in STATIONS], NAMES):
        on = [l.project(shapely.Point(x)) for g, main, _ in platforms if not main and g.distance(l) < (3.7 if n == 'Southwick' else 2.6) and g.distance(shapely.Point(c)) < 150 for x in g.exterior.coords if l.distance(shapely.Point(x)) < (4.3 if n == 'Southwick' else 3.2)]
        if on: stops[k].append([n, round(min(on), 1), round(max(on), 1)])
    print(k, round(l.length), stops[k])

# trains that stand in the sidings by the depot: 5 coaches each, from the buffers on
yard = 0
for k in sorted((k for k in ends if 855 < spot(k)[0] < 905 and -345 < spot(k)[1] < -305), key=lambda k: spot(k)[0])[::2]:
    p, was_ = [k], None
    while sum(math.dist(spot(a), spot(b)) for a, b in zip(p, p[1:])) < 130:
        q = [n for n in net[p[-1]] if n != was_]
        if not q: break
        was_ = p[-1]
        p.append(min(q, key=lambda n: -unit(spot(n) - spot(p[-1])) @ unit(spot(p[-1]) - spot(p[-2])) if len(p) > 1 else 0))
    q = points(shapely.LineString([spot(n) for n in p]), 8)
    routes[f'yard {(yard := yard + 1)}'], stops[f'yard {yard}'] = np.c_[q[:, 0], [rail_at(v) for v in q], q[:, 1]], []

# ---- the platforms in slices of 8 m, their edges, and what stands on them

slices, rims, roofs, axes = [], [], [], []
close = shapely.STRtree(open_)
for n, (g, main, roof) in enumerate(platforms):
    c, p = np.array(g.centroid.coords[0]), np.asarray(shapely.minimum_rotated_rectangle(g).exterior.coords)
    u = unit(max((p[1] - p[0], p[2] - p[1]), key=lambda v: np.hypot(*v)))
    v, t = np.array([-u[1], u[0]]), (np.asarray(g.exterior.coords) - c) @ u
    lo, m = t.min(), max(1, round((t.max() - t.min()) / 8))
    step = (t.max() - lo) / m
    cuts, mids = [], []
    for i in range(m):
        q = g.intersection(shapely.Polygon([c + u * (lo + i * step) - v * 60, c + u * (lo + (i + 1) * step) - v * 60, c + u * (lo + (i + 1) * step) + v * 60, c + u * (lo + i * step) + v * 60]))
        cuts += many(q, 'Polygon')
        mids.append(np.array(q.centroid.coords[0]) if q.area > 1 else None)
    grid = np.arange(m + 1) * step + lo
    along = []
    for s in grid:
        q = g.intersection(shapely.LineString([c + u * s - v * 60, c + u * s + v * 60]))
        along.append(rail_at(q.centroid.coords[0] if not q.is_empty else c + u * s) + PLATFORM)
    axes.append([*c, *u, lo, step, along])
    top = lambda q: float(np.interp((np.asarray(q) - c) @ u, grid, along))
    slices += [np.array([[*q, top(q)] for q in shapely.geometry.polygon.orient(k).exterior.coords[:-1]]) for k in cuts]
    e = np.asarray(shapely.segmentize(g.exterior, 8).coords)
    rims += [[*a, top(a), *b, top(b), float(len(close.query(shapely.Point((a + b) / 2), 'dwithin', 2.3)) > 0 and abs(unit(b - a) @ u) > .7)] for a, b in zip(e, e[1:]) if math.dist(a, b) > .05]
    if main: continue
    station_ = min(range(8), key=lambda i: math.dist(STATIONS[i][0], c))
    for i, q in enumerate(mids):
        if q is None: continue
        wide = g.intersection(shapely.LineString([q - v * 30, q + v * 30])).length
        far = abs(i - (m - 1) / 2)
        kind = 1 if roof and m > 14 and far < m * .22 else 2 if not m > 14 and far < .6 else 0
        away_ = np.sign((q - np.asarray(close.geometries[close.nearest(shapely.Point(q))].interpolate(close.geometries[close.nearest(shapely.Point(q))].project(shapely.Point(q))).coords[0])) @ v)
        roofs.append([*q, top(q), *u, step, wide, kind, i, station_, away_])

level_ = []
for (n, how, c), l in meets.items():
    if how != 'level': continue
    p = np.array(l[0][1][1].coords[0])
    r = min((r for r in street if kinds[r] < 8), key=lambda r: street[r].distance(shapely.Point(p)))
    u = heading(street[r], p)
    t = [(np.array(x.coords[0]) - p) @ u for g in open_ for x in many(g.intersection(shapely.LineString([p - u * 20, p + u * 20])), 'Point')]
    level_.append([*(p + u * (min(t) + max(t)) / 2), *u, (max(t) - min(t)) / 2 + 2.6, wides[r]])

pieces = [np.c_[(p := np.asarray(shapely.segmentize(g, 16).coords)), [rail_at(q) for q in p]] for g in open_]
arrays = dict(trackPts=np.concatenate(pieces).astype('<f4').ravel(), trackLen=np.array([len(p) for p in pieces], '<u2'),
              squares=np.c_[ci, cj][used].astype('<u2').ravel(), rise=delta[used].astype('<i2').ravel(), sort=flat[used].astype('u1').ravel(),
              rims=np.array(rims, '<f4').ravel(), slicePts=np.concatenate(slices).astype('<f4').ravel(), sliceLen=np.array([len(s) for s in slices], '<u2'), roofs=np.array(roofs, '<f4').ravel(),
              platformPts=np.concatenate([np.asarray(g.exterior.coords)[:-1] for g, *_ in platforms]).astype('<f4').ravel(), platformLen=np.array([len(g.exterior.coords) - 1 for g, *_ in platforms], '<u2'),
              shut=np.array(shut, '<u4'), routePts=np.concatenate(list(routes.values())).astype('<f4').ravel(), routeLen=np.array([len(p) for p in routes.values()], '<u2'))
r2 = lambda l: [[round(float(v), 2) for v in q] for q in l]
out = dict(rail=RAIL, platform=PLATFORM, decks=r2(decks), mouths=r2(mouths), foot=r2(foot), routes=[[k, stops[k]] for k in routes],
           platforms=[[*(round(float(v), 4) for v in a[:6]), [round(float(v), 2) for v in a[6]], int(main)] for a, (_, main, _) in zip(axes, platforms)], level=r2(level_), names=NAMES,
           viaducts=[[round(rail_at(p) - .3, 2) for p in v.coords] for v in viaducts], arrays=[])
body = b''
for k, v in sorted(arrays.items(), key=lambda q: -q[1].itemsize):
    out['arrays'].append([k, v.dtype.str[1:], len(body), int(v.size)])
    body += v.tobytes() + b'\0' * (-v.nbytes % 4)
h = json.dumps(out, separators=(',', ':')).encode()
h += b' ' * (-len(h) % 4)
z = gzip.compress(len(h).to_bytes(4, 'little') + h + body, 9, mtime=0)
(HERE / 'data/railway.bin').write_bytes(z)
print(f'data/railway.bin {len(z) / 1e3:.0f} kB')
