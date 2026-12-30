"""Lay the Brighton and Hove bypass: how high it and all that crosses it runs, its bridges, its tunnel, and the barriers beside it.

    python tools/bypass.py         after build.py and railway.py: changes data/city.bin and data/railway.bin, writes game/bypassdata.js

Where the roads, bridges and crash barriers are, and which goes over which, is from OpenStreetMap, by way of Overture Maps. How high they run is not
in the map. It is worked out: as close to the ground as a fast road can keep, never steeper than 1 in 18, with room for a lorry wherever one road
goes over another. The ground of the map is changed to suit. The heights as they were go to raw/natural.npz, so this can be run again; before
railway.py is run again, run this with --undo.
"""
import heapq, json, math, pathlib, sys
import numpy as np, pyarrow.parquet as pq, scipy.optimize, scipy.sparse, shapely, shapely.ops
from scipy.spatial import cKDTree
from grow import load, save, split

HERE = pathlib.Path(__file__).parent.parent
RAW = HERE / 'raw'
LON, LAT = -0.157, 50.831
MX, MZ = 111320 * math.cos(math.radians(LAT)), 111200
NAMES = ('Brighton & Hove Bypass', 'Falmer Hill')
STEP, NEAR, LONG = 10., 230., 170.             # metres: from one height to the next; which slip roads belong to it; how far a road that crosses it may be bent
ROOM, LOW, THICK = 5.3, 2.7, 1.2               # free height over a road and over a path; how thick a bridge is
SLOPE = [.055, .075, .10, .16]                 # steepest: the bypass, its slip roads, other roads, paths
UP, DOWN = .62, .62                            # banks beside the road: rising from it, falling from it
VERGE, SIDE = 3.2, 5.                          # flat ground beside the tar, and beside the bypass, where slip roads start and end
WIDE, SLIP = 93, 64                            # a carriageway with its hard strips, a slip road, in tenths of a metre
unit = lambda v: np.asarray(v, float) / (np.hypot(*v) or 1)

city, A = load(HERE / 'data/city.bin')
rail, R = load(HERE / 'data/railway.bin')
X0, Z0, NX, NZ, U = (city[k] for k in ('x0', 'z0', 'nx', 'nz', 'unit'))
WAS = RAW / 'natural.npz'
if WAS.exists():
    was = np.load(WAS)
    if was['ground'].shape == A['ground'].shape and city.get('bypass'):
        A['ground'], A['roadWide'], A['roadPts'] = was['ground'], was['roadWide'], was['roadPts']
        for k in ('squares', 'rise', 'sort'): R[k] = was[k]
np.savez_compressed(WAS, ground=A['ground'], roadWide=A['roadWide'], roadPts=A['roadPts'], **{k: R[k] for k in ('squares', 'rise', 'sort')})
city.pop('bypass', None)
if '--undo' in sys.argv:
    rail.pop('own', None)
    save(HERE / 'data/city.bin', city, A); save(HERE / 'data/railway.bin', rail, R); sys.exit()
high = A['ground'].reshape(NZ, NX).astype(int).cumsum(1) / 10
sq = {(int(i), int(j)): n for n, (i, j) in enumerate(R['squares'].reshape(-1, 2))}
rise = R['rise'].reshape(-1, 25) / 50


def floor(x, z, g=None):
    """the ground as City.ground0 has it: two flat triangles in each square"""
    g = high if g is None else g
    a, b = (np.asarray(x, float) - X0) / 8, (np.asarray(z, float) - Z0) / 8
    i, j = np.clip(a.astype(int), 0, NX - 2), np.clip(b.astype(int), 0, NZ - 2)
    u, v = a - i, b - j
    return np.where(u + v < 1, g[j, i] + (g[j, i + 1] - g[j, i]) * u + (g[j + 1, i] - g[j, i]) * v,
                    g[j + 1, i + 1] + (g[j + 1, i] - g[j + 1, i + 1]) * (1 - u) + (g[j, i + 1] - g[j + 1, i + 1]) * (1 - v))


sq_ = np.zeros((NZ, NX), int)
for (i, j), n in sq.items(): sq_[j, i] = n + 1


def dug(x, z):
    """with what the railway changed"""
    x, z = np.asarray(x, float), np.asarray(z, float)
    a, b = np.clip((x - X0) / 8, 0, NX - 2), np.clip((z - Z0) / 8, 0, NZ - 2)
    s = sq_[b.astype(int), a.astype(int)]
    p, r = np.minimum(3.999, a % 1 * 4), np.minimum(3.999, b % 1 * 4)
    c, d = p.astype(int), r.astype(int)
    u, v, k, n = p - c, r - d, d * 5 + c, np.maximum(s - 1, 0)
    g = lambda o: rise[n, k + o]
    return floor(x, z) + np.where(s > 0, np.where(u + v < 1, g(0) + (g(1) - g(0)) * u + (g(5) - g(0)) * v, g(6) + (g(5) - g(6)) * (1 - u) + (g(1) - g(6)) * (1 - v)), 0)


# ---- the roads of the game, and which of them lie over others

P = [p / U for p in split(A['roadPts'], A['roadLen'])]
kind, wide = A['roadKind'] & 31, A['roadWide'].astype(float)
called = [city['names'][i] for i in A['roadName']]
# Where a slip road joins and the next one leaves, there is a third lane on the outside all the way, as Street View shows: the middle of the road moves out
THREE = [((-1088, -3349), (-464, -3841)), ((-49, -4114), (-1061, -3354))]
trio = set()
for a, b in THREE:
    at, way = a, []
    while math.dist(at, b) > 3:
        r = next(r for r in range(len(P)) if A['roadKind'][r] == 32 and called[r] in NAMES and math.dist(P[r][0], at) < 3)
        way.append(r); at = P[r][-1]
    trio |= set(way)
    for r in way:
        p = P[r].copy(); d = np.gradient(p, axis=0); n = np.c_[d[:, 1], -d[:, 0]] / np.hypot(*d.T)[:, None] * 1.8
        n[0 if r == way[0] else -1 if r == way[-1] else slice(0, 0)] = 0
        P[r] = np.round((p + n) * U) / U
    for r, q in zip(way, way[1:]): P[q][0] = P[r][-1]
L = [shapely.LineString(p) if len(p) > 1 else shapely.LineString([p[0], p[0]]) for p in P]
main = [r for r in range(len(L)) if A['roadKind'][r] == 32 and called[r] in NAMES]
spine = shapely.union_all([L[r] for r in main])
slip = [r for r in range(len(L)) if kind[r] == 0 and r not in main and L[r].distance(spine) < NEAR]
for r in main: wide[r] = WIDE + 36 * (r in trio)
for r in slip:
    if called[r] == '' and L[r].length > 60: wide[r] = SLIP
rank = np.where(kind < 7, 2, 3)
rank[slip], rank[main] = 1, 0

seg = pq.read_table(RAW / 'segment.parquet')
local = lambda g: shapely.transform(g, lambda p: np.c_[(p[:, 0] - LON) * MX, (LAT - p[:, 1]) * MZ])
raw = local(shapely.from_wkb(seg['geometry'].to_numpy(zero_copy_only=False)))
rows = seg.select(['subtype', 'class', 'level_rules', 'road_flags']).to_pylist()
near = [i for i in range(len(raw)) if rows[i]['subtype'] == 'road' and raw[i].distance(spine) < 700]
raw, rows = [raw[i] for i in near], [rows[i] for i in near]
ways = shapely.STRtree(raw)


def level(r, p):
    """on which level road r is at p, as the map has it"""
    d = L[r].project(p)
    u = unit(np.subtract(L[r].interpolate(min(L[r].length, d + 1)).coords[0], L[r].interpolate(max(0, d - 1)).coords[0]))
    best = (9, 0)
    for i in ways.query(p.buffer(3.5)):
        g = raw[i]
        if (o := g.distance(p)) > 3.2: continue
        s = g.project(p)
        v = unit(np.subtract(g.interpolate(min(g.length, s + 1)).coords[0], g.interpolate(max(0, s - 1)).coords[0]))
        t = s / g.length
        z = next((q['value'] for q in rows[i]['level_rules'] or [] if (q['between'] or (0, 1))[0] - 1e-3 <= t <= (q['between'] or (0, 1))[1] + 1e-3), 0)
        if not z and any('is_bridge' in (q['values'] or []) and (q['between'] or (0, 1))[0] - 1e-3 <= t <= (q['between'] or (0, 1))[1] + 1e-3 for q in rows[i]['road_flags'] or []): z = 1
        best = min(best, (o + 4 * (1 - abs(u @ v)), z))
    return best[1]


key = lambda p: (round(p[0] * U), round(p[1] * U))
ours = set(main) | set(slip)
tree = shapely.STRtree(L)
cross = []  # upper, lower, where
for r in ours:
    for q in tree.query(L[r], 'intersects'):
        q = int(q)
        if q == r or (q in ours and q < r) or not L[q].length: continue
        both = {key(e) for e in P[r]} & {key(e) for e in P[q]}
        for p in getattr(x := L[r].intersection(L[q]), 'geoms', [x]):
            if p.geom_type != 'Point' or any(math.dist(e, p.coords[0]) < .5 for e in (P[q][0], P[q][-1], P[r][0], P[r][-1]) if key(e) in both): continue
            a, b = level(r, p), level(q, p)
            if a == b and kind[q] > 6 and rank[r] == 0: b = a + 1  # nobody walks across it: what the map says nothing about goes over
            if a != b: cross.append((r, q, p) if a > b else (q, r, p))
            elif kind[q] > 6 and rank[r] == 0 and not any(math.dist(e, p.coords[0]) < 1 for e in (P[q][0], P[q][-1])): print('same level?', called[q], city['kinds'][kind[q]], [round(v) for v in p.coords[0]])
tunnel = [(r, q, p) for r, q, p in cross if rank[q] == 0 and -6050 < p.x < -5520 and p.y > -2900]
cross = [c for c in cross if c not in tunnel]
print(len(cross), 'crossings,', len(tunnel), 'over the tunnel')

# ---- a height every 10 m, all worked out at once

nodes = {}
for r in range(len(L)):
    for i in (0, -1): nodes.setdefault(key(P[r][i]), []).append(r)
at_ = {}
for r in range(len(L)):
    for i, p in enumerate(P[r]): at_.setdefault(key(p), []).append((r, i))
# which roads can be moved: ours, and what crosses or joins them for a short way
dist, todo = {}, []
for r, q, p in cross:
    for s in (r, q):
        if s in ours: continue
        d = L[s].project(p)
        for i, v in enumerate(P[s]):
            if (e := abs(L[s].project(shapely.Point(v)) - d)) < LONG: heapq.heappush(todo, (e, s, i))
        dist[s, 'x'] = 0
for r in ours:
    for p in P[r]:
        for s, i in at_[key(p)]:
            if s not in ours: heapq.heappush(todo, (LONG * .45, s, i))
while todo:
    d, r, i = heapq.heappop(todo)
    if dist.get((r, i), 1e9) <= d or kind[r] > 14: continue
    dist[r, i] = d
    for s, j in at_[key(P[r][i])]:
        if (s, j) != (r, i) and s not in ours and d < LONG: heapq.heappush(todo, (d + .01, s, j))
    for j in (i - 1, i + 1):
        if 0 <= j < len(P[r]) and (e := d + math.dist(P[r][i], P[r][j])) < LONG + 60: heapq.heappush(todo, (e, r, j))
bent = {k[0] for k in dist} - ours
used = sorted(ours | bent)
print(len(main), 'pieces of the bypass,', len(slip), 'slip roads,', len(bent), 'other roads')

price, limit, rules = [], [], []


def var(c, lo=None):
    price.append(c); limit.append(-np.inf if lo is None else lo)
    return len(price) - 1


def rule(lo, hi, *terms): rules.append((lo, hi, terms))


def about(v, x, c): a, b = var(c, 0), var(c, 0); rule(x, x, (v, 1), (a, 1), (b, -1))


shared, prof = {}, {}
for r in used:
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(P[r], axis=0).T))]
    stops = sorted({0., float(d[-1])} | {float(q) for q, p in zip(d, P[r]) if len({s for s, _ in at_[key(p)]} & set(used)) > 1})
    s = np.unique(np.concatenate([np.linspace(a, b, max(2, math.ceil((b - a) / STEP) + 1)) for a, b in zip(stops, stops[1:])] or [np.zeros(1)]))
    v, spots = [], [L[r].interpolate(q).coords[0] for q in s]
    for q, p in zip(s, spots):
        k = key(p)
        joint = k in at_ and len({x for x, _ in at_[k]} & set(used)) > 1
        if joint and k in shared: v.append(shared[k]); continue
        v.append(var(0))
        if joint: shared[k] = v[-1]
    prof[r] = s, np.array(spots), v
hill = [p for *_, p in tunnel]
bore = shapely.union_all([L[r] for r in main]).intersection(shapely.union_all(hill).convex_hull.buffer(190)) if hill else shapely.Point()
line_ = pq.read_table(RAW / 'segment.parquet', filters=[('subtype', '=', 'rail')])
mouths = [shapely.LineString([m[:2], m[2:4]]) for m in rail['mouths']]
bents = {}
for r in used:
    s, spots, v = prof[r]
    g = (dug if r in bent else floor)(spots[:, 0], spots[:, 1])  # the railway has bent some streets already
    inside = np.array([bore.distance(shapely.Point(p)) < .5 for p in spots]) if r in main else np.zeros(len(spots), bool)
    for i, (p, x, h, dark) in enumerate(zip(spots, v, g, inside)):
        if dark: rule(-99, h - 8, (x, 1), (var(2, 0), -1)); continue
        far = r in bent and min((dist[r, j] + math.dist(P[r][j], p) for j in range(len(P[r])) if (r, j) in dist), default=999)
        c = {0: 1., 1: 1.2, 2: 2.2, 3: .8}[rank[r]]
        if far and far > LONG: rule(h - .02, h + .02, (x, 1), (var(500, 0), 1), (var(500, 0), -1))
        else: about(x, h, c)
    top = SLOPE[rank[r]]
    own = np.abs(np.diff(g)) / np.maximum(np.diff(s), .1)
    for a, b, l, o in zip(v, v[1:], np.diff(s), own):
        w = var(400, 0)
        m = (top if r in ours else max(top, min(.3, o * 1.05))) * l
        rule(-99, m, (b, 1), (a, -1), (w, -1)); rule(-99, m, (a, 1), (b, -1), (w, -1))
    for a, b, c, l, m in zip(v, v[1:], v[2:], np.diff(s), np.diff(s)[1:]):
        if min(l, m) < 2: continue
        # how fast the slope may change, for each 10 m
        w = var({0: 120, 1: 60, 2: 20, 3: 5}[rank[r]], 0)
        t = [(a, 1 / l), (b, -1 / l - 1 / m), (c, 1 / m)]
        e = {0: .0025, 1: .006, 2: .012, 3: .03}[rank[r]]
        rule(-99, e, *t, (w, -.1)); rule(-99, e, *[(i, -x) for i, x in t], (w, -.1))


def on(r, p):
    """the height of road r at p, as a sum of two of the unknown ones"""
    s, _, v = prof[r]
    d = L[r].project(shapely.Point(p))
    i = min(len(s) - 2, max(0, int(np.searchsorted(s, d)) - 1))
    f = (d - s[i]) / max(s[i + 1] - s[i], 1e-6)
    return (v[i], 1 - f), (v[i + 1], f)


# the two carriageways side by side are as high as each other, and so is a slip road beside its bypass
lines = {r: L[r] for r in ours}
over_ = {(a, b) for a, b, _ in cross} | {(b, a) for a, b, _ in cross}
ties = 0
for r in ours:
    for p, x in zip(prof[r][1], prof[r][2]):
        o = shapely.Point(p)
        for q in ours:
            if q >= r or L[q].distance(o) > (17 if rank[r] == rank[q] == 0 else 13): continue
            if (r, q) in over_ and any(o.distance(c[2]) < 90 for c in cross if {c[0], c[1]} == {r, q}): continue
            if min(o.distance(shapely.Point(e)) for e in (P[q][0], P[q][-1])) < .3: continue
            d = L[q].distance(o)
            slack = 0 if rank[r] == rank[q] == 0 else max(0, (d - 8) * .15)
            a, b = var(4, 0), var(4, 0)
            t = [(x, 1), *[(i, -f) for i, f in on(q, p)]]
            rule(-99, slack, *t, (a, -1)); rule(-99, slack, *[(i, -f) for i, f in t], (b, -1)); ties += 1
short = []
for a, b, p in cross:
    if a not in prof or b not in prof or L[a].length < 1 or L[b].length < 1: print('not bent', a, b, p); continue
    # at the edges of the lower one, not only in its middle
    room = (ROOM if kind[b] < 9 or rank[b] < 2 else LOW) + THICK
    w = var(900, 0); short.append((w, a, b, p))
    rule(room, 999, *on(a, p.coords[0]), *[(i, -f) for i, f in on(b, p.coords[0])], (w, 1))
# where the bypass goes over the railway, the railway has it as high as it needs
fixed = 0
for r in used:
    for p, x in zip(prof[r][1], prof[r][2]):
        o = shapely.Point(p)
        if any(m.distance(o) < 16 for m in mouths) and len([m for m in mouths if m.distance(o) < 40]) > 1:
            h = float(dug(np.array([p[0]]), np.array([p[1]]))[0]); a = var(60, 0); b = var(60, 0); rule(h, h, (x, 1), (a, 1), (b, -1)); fixed += 1
print(ties, 'ties,', fixed, 'heights set by the railway')
i_, j_, x_ = zip(*[(n, j, x) for n, (_, _, t) in enumerate(rules) for j, x in t])
M = scipy.sparse.csr_matrix((x_, (i_, j_)), (len(rules), len(price)))
got = scipy.optimize.milp(price, constraints=scipy.optimize.LinearConstraint(M, [r[0] for r in rules], [r[1] for r in rules]), bounds=scipy.optimize.Bounds(limit, np.inf), options=dict(time_limit=400))
assert got.x is not None, got.message
for w, a, b, p in short:
    h = [sum(got.x[i] * f for i, f in on(r, p.coords[0])) for r in (a, b)]
    g = float(floor(np.array([p.x]), np.array([p.y]))[0])
    print(f'{round(p.x):6}{round(p.y):6} {called[a] or city["kinds"][kind[a]]:24} over {called[b] or city["kinds"][kind[b]]:24} {h[0] - g:+5.1f} {h[1] - g:+5.1f} room {h[0] - h[1]:.1f}' + (f'  SHORT {got.x[w]:.1f}' if got.x[w] > .05 else ''))
prof = {r: (s, p, got.x[v]) for r, (s, p, v) in prof.items()}
for n, rs in (('bypass', main), ('slips', slip), ('others', bent)):
    d = np.concatenate([prof[r][2] - floor(*prof[r][1].T) for r in rs]); g = np.concatenate([np.abs(np.diff(prof[r][2])) / np.maximum(np.diff(prof[r][0]), 3) for r in rs])
    print(n, 'above the ground', np.round(np.percentile(d, [0, 2, 25, 50, 75, 98, 100]), 1), 'slopes', np.round(np.percentile(g, [50, 95, 100]), 3))
if '--levels' in sys.argv:
    import pickle; pickle.dump((prof, main, slip, bent, cross, tunnel), open('/root/wide/dev/levels.pkl', 'wb')); sys.exit()

# ---- the bridges: which part of each road hangs over another

half = wide / 20
# a carriageway's bridge is as wide as to the middle barrier
broad = lambda r: (half[r] + 1.55 if rank[r] == 0 else half[r] + (1. if kind[r] < 7 else .3))
runs = {}
partner = lambda r, end: [(s, i) for s, i in at_[key(P[r][end])] if s != r and s in prof and i in (0, len(P[s]) - 1)]


def hang(r, zone, d, back=None):
    """from d on along road r, as far as its bridge has the zone below it, and on into the next road if need be"""
    l = L[r]
    s = np.arange(0, l.length, 1.) if l.length > 1 else np.array([0.])
    s = np.r_[s, l.length]
    p = np.array([l.interpolate(q).coords[0] for q in s])
    t = np.array([l.interpolate(min(l.length, q + .5)).coords[0] for q in s]) - np.array([l.interpolate(max(0, q - .5)).coords[0] for q in s])
    n = np.c_[-t[:, 1], t[:, 0]] / np.maximum(np.hypot(*t.T), 1e-6)[:, None] * broad(r)
    ok = shapely.intersects(zone, shapely.linestrings(np.stack([p - n, p + n], 1)))
    i = int(np.argmin(np.abs(s - d)))
    if not ok[i]: return
    a = b = i
    while a > 0 and ok[a - 1]: a -= 1
    while b < len(s) - 1 and ok[b + 1]: b += 1
    if any(x - .01 <= s[a] and s[b] <= y + .01 for x, y in runs.get(r, [])): return
    runs.setdefault(r, []).append((float(s[a]), float(s[b])))
    for i, end, w in ((a, 0, 0), (b, -1, 1)):
        if i != (0 if end == 0 else len(s) - 1): continue
        for q, e in partner(r, end): hang(q, zone, 0 if e == 0 else L[q].length)


for a, b, p in cross:
    if a not in prof or b not in prof: continue
    around = shapely.union_all([L[q] for q in prof if q == b or (L[q].distance(p) < 40 and any(key(e) in {key(f) for f in (P[b][0], P[b][-1])} for e in (P[q][0], P[q][-1])) and q != a and abs(np.interp(L[q].project(p), prof[q][0], prof[q][2]) - np.interp(L[a].project(p), prof[a][0], prof[a][2])) > 2.5)]).intersection(p.buffer(60))
    hang(a, around.buffer(half[b] + (5.5 if rank[b] == 0 else 1.7 if kind[b] < 9 else .7), cap_style='flat'), L[a].project(p))
def merge(l):
    out = []
    for a, b in sorted(l):
        if out and a - out[-1][1] < 9: out[-1][1] = max(b, out[-1][1])
        else: out.append([a, b])
    return out
runs = {r: merge(l) for r, l in runs.items()}
flagged = pq.read_table(RAW / 'segment.parquet', filters=[('class', '=', 'trunk')])
dark = [shapely.ops.substring(g, *(q['between'] or (0, 1)), normalized=True) for g, r in zip(local(shapely.from_wkb(flagged['geometry'].to_numpy(zero_copy_only=False))), flagged.select(['road_flags']).to_pylist()) for q in r['road_flags'] or [] if 'is_tunnel' in q['values'] and g.distance(shapely.Point(-5800, -2560)) < 900]
print('tunnel', [[tuple(round(v) for v in q) for q in (g.coords[0], g.coords[-1])] + [round(g.length)] for g in dark])
bores = {}
for g in dark:
    for r in main:
        a, b = sorted((L[r].project(shapely.Point(g.coords[0])), L[r].project(shapely.Point(g.coords[-1]))))
        if b - a > 1 and L[r].interpolate((a + b) / 2).distance(g) < 1: bores.setdefault(r, []).append((a, b))
print('bores', bores)

# ---- the ground: what each road makes of it. Bridges and the tunnel make nothing

makers = []  # line, level, half, start is a cut end, end is a cut end, inside the hill
for r in prof:
    s, _, h = prof[r]
    if L[r].length < .3: continue
    cuts = sorted(runs.get(r, []) + [list(b) + [1] for b in bores.get(r, [])])
    a, tail = 0., 0
    for c in cuts + [[L[r].length, L[r].length, -1]]:
        end = -1 if len(c) == 3 and c[2] == -1 else 2 if len(c) == 3 else 1
        if c[0] - a > .5: makers.append((r, a, c[0], tail, max(0, end)))
        a, tail = c[1], end
under = {}
for a, b, p in cross: under.setdefault(b, []).append((p.x, p.y, half[a] + 14))
sub = [shapely.ops.substring(L[r], a, b) for r, a, b, *_ in makers]
mt = shapely.STRtree(sub)
FAR = 46.
track = shapely.union_all([shapely.LineString(p) for p in np.split(R['trackPts'].reshape(-1, 3)[:, :2], np.cumsum(R['trackLen'])[:-1]) if len(p) > 1 and shapely.LineString(p).distance(spine) < 400])
grid = dict()


def want(x, z):
    """how high the ground should be, and how far it is to the nearest tar"""
    x, z = np.asarray(x, float), np.asarray(z, float)
    pts = shapely.points(x, z)
    base = dug(x, z)
    ip, im = mt.query(pts, 'dwithin', FAR)
    lines = np.array(sub, object)[im]
    d, s = shapely.distance(lines, pts[ip]), shapely.line_locate_point(lines, pts[ip])
    lvl, h, cone, inner = np.zeros(len(ip)), np.zeros(len(ip)), np.zeros(len(ip), int), np.zeros(len(ip))
    ahead, aside = np.zeros(len(ip)), np.zeros(len(ip))
    for m in np.unique(im):
        r, a, b, c0, c1 = makers[m]
        o = im == m
        lvl[o] = np.interp(a + s[o], prof[r][0], prof[r][2])
        h[o], inner[o] = half[r], SIDE if rank[r] == 0 else VERGE if kind[r] < 7 else .8
        # under a bridge there is no room for a verge
        if rank[r]:
            for q in under.get(r, []):
                w = np.where(o)[0]; w = w[np.hypot(x[ip[w]] - q[0], z[ip[w]] - q[1]) < q[2]]; inner[w] = np.minimum(inner[w], 1.3 if kind[r] < 9 else .4)
        # past an end where a bridge or the tunnel starts?
        l = sub[m]
        for c, e, f in ((c0, 0, min(1, l.length)), (c1, l.length, max(0, l.length - 1))):
            if not c: continue
            q, t = np.array(l.interpolate(e).coords[0]), np.array(l.interpolate(f).coords[0])
            u = unit(q - t)
            past = (x[ip[o]] - q[0]) * u[0] + (z[ip[o]] - q[1]) * u[1]
            w = np.where(o)[0][(past > .05) & (np.abs(s[o] - e) < .05)]
            cone[w] = c; ahead[w] = past[np.searchsorted(np.where(o)[0], w)]; aside[w] = np.sqrt(np.maximum(0, d[w] ** 2 - ahead[w] ** 2))
    edge = d - h
    away = np.where(cone == 1, ahead + np.maximum(0, aside - h - .5), np.maximum(0, edge - inner))
    lo, hi = lvl - away * np.where(cone == 1, 1.1, DOWN) - np.where(cone == 1, 1.4, 0), lvl + away * UP
    hi = np.where(cone == 1, np.where(aside < h + 1.5, lvl - 1.4, 1e9), hi); lo = np.where(cone == 2, -1e9, lo)
    if (cone == 2).any(): hi = np.where(cone == 2, lvl + 8.6 + d * .7, hi)
    out = base.copy()
    # the farthest first, so that the nearest has the last word
    order = np.lexsort((-away - .01 * np.maximum(edge, -4) - np.where(cone > 0, 1., 0), ip))
    first = np.r_[True, np.diff(ip[order]) > 0]
    n = np.arange(len(order)) - np.maximum.accumulate(np.where(first, np.arange(len(order)), 0))
    for k in range(n.max() + 1 if len(n) else 0):
        o = order[n == k]
        out[ip[o]] = np.clip(out[ip[o]], np.minimum(lo[o], hi[o]), hi[o])
    # on the flat part all roads near have a say, the nearer the more
    flat = np.where(cone == 0, away, 99)
    best = np.full(len(x), 99.); np.minimum.at(best, ip, flat)
    near_ = np.full(len(x), 99.); np.minimum.at(near_, ip, np.where(cone == 0, edge, 99))
    top = np.full(len(x), np.nan)
    o = np.lexsort((edge, ip)); o = o[cone[o] == 0]
    f = np.r_[True, np.diff(ip[o]) > 0] if len(o) else np.zeros(0, bool)
    top[ip[o[f]]] = lvl[o[f]]
    w = np.where((cone == 0) & (np.abs(lvl - top[ip]) < 1.6) & (edge < 9), np.exp(-np.maximum(edge, 0) / 1.4) / (d + 1) ** 1.5, 0)
    say, all_ = np.zeros(len(x)), np.zeros(len(x))
    np.add.at(say, ip, w * lvl); np.add.at(all_, ip, w)
    out = np.where((near_ < SIDE) & (best < .05) & (all_ > 0), say / np.maximum(all_, 1e-12), out)
    # the railway keeps its cuttings
    if not track.is_empty: out = np.where((shapely.distance(track, pts) < 12) & (near_ > 3.6), base, out)
    return out, near_, base


ci, cj = (a.ravel() for a in np.meshgrid(np.arange(NX), np.arange(NZ)))
reach = shapely.union_all([g.buffer(FAR - 1, quad_segs=3) for g in sub]); shapely.prepare(reach)
box = np.array(reach.bounds)
ok = np.where((X0 + ci * 8 > box[0]) & (X0 + ci * 8 < box[2]) & (Z0 + cj * 8 > box[1]) & (Z0 + cj * 8 < box[3]))[0]
ok = ok[shapely.contains_xy(reach, X0 + ci[ok] * 8, Z0 + cj[ok] * 8)]
new = high.copy()
# a corner of the coarse ground has the height of the bare hill, and what the railway dug is added again below
v, _, base = want(X0 + ci[ok] * 8, Z0 + cj[ok] * 8)
plain = floor(X0 + ci[ok] * 8, Z0 + cj[ok] * 8)
new[cj[ok], ci[ok]] = np.round(np.where(np.abs(v - base) < .02, plain, v), 1)
print('coarse ground: ', (np.abs(new - high) > .05).sum(), 'corners moved')
hit = np.zeros((NZ, NX), bool); hit[cj[ok], ci[ok]] = True
hit[:-1] |= hit[1:]; hit[:, :-1] |= hit[:, 1:]
gi, gj = np.where(hit[:NZ - 2, :NX - 2])[::-1]
off = np.array([(a * 2, b * 2) for b in range(5) for a in range(5)])
Q, back = np.unique((np.c_[X0 + gi * 8, Z0 + gj * 8][:, None] + off[None]).reshape(-1, 2).astype(int), axis=0, return_inverse=True)
back = back.reshape(-1, 25)
v, tar, base = want(Q[:, 0], Q[:, 1])
now = floor(Q[:, 0], Q[:, 1], new)
err = np.abs(v - now)
had = sq_[gj, gi] > 0
by_rail = (shapely.distance(track, shapely.points(Q)) < 14) if not track.is_empty else np.zeros(len(Q), bool)
need = (np.where(tar[back] < 1.2, err[back], 0).max(1) > .07) | (err[back].max(1) > .6) | (np.where(by_rail, err, 0)[back].max(1) > .1) | had
count, all_n = np.bincount(back[need].ravel(), minlength=len(Q)), np.zeros(len(Q), int)
full = np.where((Q % 8 == 0).all(1), 4, np.where((Q % 8 == 0).any(1), 2, 1))
v = np.where(count < full, dug(Q[:, 0], Q[:, 1]) + now - floor(Q[:, 0], Q[:, 1]), v)  # beside a square that stays as the railway dug it
delta = np.round((v - now)[back] * 50).astype(int)
keepers = need & (had | (np.abs(delta) > 2).any(1))
squares, rises, sorts = R['squares'].reshape(-1, 2), R['rise'].reshape(-1, 25).copy(), R['sort'].reshape(-1, 25)
# squares of the railway on which the coarse ground has not moved stay as they are
extra = []
for n in np.where(keepers)[0]:
    k = sq_[gj[n], gi[n]]
    if k: rises[k - 1] = delta[n]
    else: extra.append(n)
R['squares'] = np.r_[squares, np.c_[gi, gj][extra]].astype('<u2').ravel()
R['rise'] = np.r_[rises, delta[extra]].astype('<i2').ravel()
R['sort'] = np.r_[sorts, np.zeros((len(extra), 25))].astype('u1').ravel()
print(len(extra), 'more squares of fine ground,', had.sum(), 'of the railway looked at; total', len(R['squares']) // 2)
A['ground'] = np.diff(np.round(new * 10).astype(int), axis=1, prepend=0).astype('<i2').ravel()
A['roadWide'] = wide.astype(A['roadWide'].dtype)
A['roadPts'] = np.round(np.concatenate(P) * U).astype('<i2').ravel()
city['bypass'] = 1
rail['own'] = len(squares)  # the squares after these are banks of the bypass, with the same grass as the fields
save(HERE / 'data/city.bin', city, A); save(HERE / 'data/railway.bin', rail, R)

# ---- what the game needs to know beside the ground: written into game/bypassdata.js

r1 = lambda v: round(float(v), 1) + 0.
r2 = lambda v: round(float(v), 2) + 0.
high_at = lambda r, d: float(np.interp(d, prof[r][0], prof[r][2]))


def piece(r, a, b, step=8.):
    s = np.linspace(a, b, max(2, math.ceil((b - a) / step) + 1))
    return [[r1(c) for c in L[r].interpolate(q).coords[0]] + [r2(high_at(r, q))] for q in s]


decks = []
for r, l in runs.items():
    for a, b in l:
        if b - a < .3: continue
        # does it go on into the next piece of road? Then there is no wall there
        more = [int(any(any(c < .5 if e == 0 else d > L[q].length - .5 for c, d in runs.get(q, [])) for q, e in partner(r, end))) if near_end else 0 for end, near_end in ((0, a < .5), (-1, b > L[r].length - .5))]
        low = [x for x in cross if x[0] == r and a - 3 < L[r].project(x[2]) < b + 3]
        # a little further on at each end: the ground there drops within a square of 2 m
        a, b = max(0, a - 2.6), min(L[r].length, b + 2.6)
        decks.append([piece(r, a, b), r2(broad(r)), *more, r, r1(a), r1(b), int(rank[r]) if kind[r] < 7 else 3, r2(half[r])])
print(len(decks), 'bridges')


def chain(east):
    """the bypass from end to end in one direction: pieces of road in order"""
    way = [r for r in main if (P[r][-1][0] > P[r][0][0]) == east]
    start = {key(P[r][0]): r for r in way}
    first = [r for r in way if key(P[r][0]) not in {key(P[q][-1]) for q in way}]
    out = []
    for r in sorted(first, key=lambda r: P[r][0][0] * (1 if east else -1)):
        while r is not None and r not in out: out.append(r); r = start.get(key(P[r][-1]))
    return out


east, west = chain(True), chain(False)
print('gaps', [round(math.dist(P[a][-1], P[b][0]), 1) for way in (east, west) for a, b in zip(way, way[1:]) if math.dist(P[a][-1], P[b][0]) > .5])
lane = {k: np.concatenate([np.array([[*L[r].interpolate(q).coords[0], high_at(r, q), any(a - 2 < q < b + 2 for a, b in bores.get(r, [])), half[r]] for q in np.linspace(0, L[r].length, max(2, int(L[r].length / 6) + 1))])[0 if i == 0 else 1:] for i, r in enumerate(way)]) for k, way in (('east', east), ('west', west))}
E_, W_ = lane['east'], lane['west'][::-1]
both = shapely.LineString(W_[:, :2])
middle, cur, two = [], [], False
right = lambda V, i: unit(V[min(len(V) - 1, i + 1), :2] - V[max(0, i - 1), :2]) @ np.array([[0, 1], [-1, 0]])
apart = []
for i, (x, z, y, dark, h) in enumerate(E_):
    q = both.project(shapely.Point(x, z)); c = np.array(both.interpolate(q).coords[0]); d = math.dist(c, (x, z))
    j = int(np.argmin(np.hypot(*(W_[:, :2] - (x, z)).T)))
    f = (h + (d - h - W_[j, 4]) / 2) / d  # halfway between the two edges
    apart.append((d - h - W_[j, 4], np.array([x, z]) + (c - (x, z)) * f, W_[j, 2], j))
wide_ = [d > 8 for d, *_ in apart]
i = 0
while i < len(E_):
    k = i
    while k + 1 < len(E_) and wide_[k + 1] == wide_[i]: k += 1
    if not wide_[i]: middle.append([[*apart[m][1], (E_[m, 2] + apart[m][2]) / 2] for m in range(i, k + 1)])
    else:
        ends = [[*apart[m][1], (E_[m, 2] + apart[m][2]) / 2] if 0 <= m < len(E_) else None for m in (i - 1, k + 1)]
        for V, a, b in ((E_, i, k), (W_, apart[i][3], apart[k][3])):
            a, b = sorted((a, b)); part, n = [], []
            for m in range(a, b + 1):
                if V[m, 3]:
                    if n: part.append(n); n = []
                    continue
                o = V[m, :2] + right(V, m) * (V[m, 4] + 1.3) * (1 if V is E_ else -1); n.append([*o, V[m, 2]])
            if n: part.append(n)
            if part and ends[0]: part[0].insert(0, ends[0])
            if part and ends[1]: part[-1].append(ends[1])
            middle += part
    i = k + 1


def thin(l, tol=.06):
    """fewer points, but none more than 30 m from the next, and no more than tol from where it was"""
    out = [l[0]]
    i = 0
    while i < len(l) - 1:
        j = i + 1
        while j + 1 < len(l) and math.dist(l[i][:2], l[j + 1][:2]) < 30:
            a, b = np.array(l[i]), np.array(l[j + 1])
            t = [np.clip((np.array(p[:2]) - a[:2]) @ (b - a)[:2] / max(1e-6, (b - a)[:2] @ (b - a)[:2]), 0, 1) for p in l[i + 1:j + 1]]
            if max(np.abs(a + (b - a) * f - p).max() for f, p in zip(t, l[i + 1:j + 1])) > tol: break
            j += 1
        out.append(l[j]); i = j
    return [[r1(x), r1(z), r2(y)] for x, z, y in out]


print('middle barrier', [round(shapely.LineString([p[:2] for p in l]).length) for l in middle], 'm')
# crash barriers at the sides, as the map has them
infra = pq.read_table(RAW / 'infrastructure.parquet', filters=[('class', '=', 'guard_rail')])
side, mid = [], shapely.union_all([shapely.LineString([p[:2] for p in l]) for l in middle if len(l) > 1])
tar = shapely.union_all([L[r].buffer(half[r] + .1, cap_style='flat') for r in main + slip])
for g in local(shapely.from_wkb(infra['geometry'].to_numpy(zero_copy_only=False))):
    if g.geom_type != 'LineString' or g.distance(spine) > NEAR: continue
    g = shapely.segmentize(g.difference(mid.buffer(2.6)).difference(tar), 8)
    for l in getattr(g, 'geoms', [g]):
        if l.length < 6: continue
        out = []
        for p in l.coords:
            r = min(main + slip, key=lambda r: L[r].distance(shapely.Point(p)) - half[r])
            d = L[r].distance(shapely.Point(p)) - half[r]
            out.append([*p, high_at(r, L[r].project(shapely.Point(p))) if d < 5 else float(want([p[0]], [p[1]])[0][0])])
        side.append(thin(out, .12))
print(len(side), 'crash barriers at the sides,', round(sum(shapely.LineString([p[:2] for p in l]).length for l in side)), 'm')
# the short lane beside the bypass before a slip road leaves it and after one joins it: the middle of it, its width and how high
aux = []
ends = {key(P[r][i]) for r in slip for i in (0, -1)}
for way in (east, west):
    long = np.r_[0, np.cumsum([L[r].length for r in way])]
    def spot(s):
        i = int(np.clip(np.searchsorted(long, s) - 1, 0, len(way) - 1)); return way[i], s - long[i]
    for i, r in enumerate(way[:-1]):
        if key(P[r][-1]) not in ends: continue
        leaves = any(key(P[q][0]) == key(P[r][-1]) for q in slip)
        if (r in trio) if leaves else (way[i + 1] in trio): continue
        c, l = long[i + 1], []
        for t in np.arange(0, 181, 9):
            w = 3.6 * min(1, (180 - t) / 60)
            s = c - t if leaves else c + t
            if not 0 < s < long[-1]: break
            q, d = spot(s)
            v, u = np.array(L[q].interpolate(d).coords[0]), unit(np.subtract(L[q].interpolate(min(L[q].length, d + 1)).coords[0], L[q].interpolate(max(0, d - 1)).coords[0]))
            o = v + np.array([u[1], -u[0]]) * (half[q] - .2 + w / 2)
            l.append([r1(o[0]), r1(o[1]), r2(w), r2(high_at(q, d))])
        if len(l) > 2: aux.append(l[::-1] if leaves else l)
print(len(aux), 'short lanes')
tubes = [[piece(r, a, b, 12.), r, r1(a), r1(b)] for r, l in bores.items() for a, b in l]
js = lambda v: json.dumps(v, separators=(',', ':'))
text = '// Written by tools/bypass.py: the middle barrier of the bypass, its side barriers, bridges and tunnel. x, z and how high\n'
text += f'export const MIDDLE = {js([thin(l) for l in middle if len(l) > 1])};\nexport const SIDES = {js(side)};\n'
text += '// a bridge: its points, half its width, whether it goes on at its start and at its end, which road, from and to, what is on it (0 bypass, 1 slip road, 2 road, 3 path), half of its tar\n'
text += f'export const DECKS = {js(decks)};\nexport const TUBES = {js(tubes)};\n// the short lanes before and after slip roads: x, z, how wide and how high\nexport const AUX = {js(aux)};\n// the numbers of the roads: the bypass eastwards and westwards, and its slip roads\nexport const EAST = {js(east)}, WEST = {js(west)}, SLIPS = {js([r for r in slip if wide[r] == SLIP])};\n'
(HERE / 'game/bypassdata.js').write_text(text)
print('game/bypassdata.js', round(len(text) / 1000), 'kB')
for a, b, p in cross:
    if a in prof and b in prof and not any(d[4] == a and shapely.LineString([q[:2] for q in d[0]]).distance(p) < 1 for d in decks): print('NO BRIDGE', called[a] or a, 'over', called[b] or b, round(p.x), round(p.y), 'runs', runs.get(a), 'at', round(L[a].project(p)))
