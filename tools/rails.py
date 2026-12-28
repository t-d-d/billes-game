"""Tell which fences on the map are metal: crash barriers along fast roads, and railings at the kerb.

    python tools/fetch.py base/type=infrastructure
    python tools/rails.py        marks them in the data/city.bin that is there. build.py does the same in a new one

The map calls most fences just "fence". One counts as a railing when the map says that it is of metal and it stands by a road,
or when it says nothing and all of it runs along the kerb, where nobody has a garden fence.
In the file: lineKind 7 is a crash barrier, 8 a railing. The game turns both back into 2 and remembers which they were.
"""
import gzip, json, math, pathlib
import numpy as np, pyarrow.parquet as pq, shapely

HERE = pathlib.Path(__file__).parent.parent
LON, LAT = -0.157, 50.831
MX, MZ = 111320 * math.cos(math.radians(LAT)), 111200
METAL = {'railing', 'metal', 'metal_bars', 'bars', 'steel', 'iron', 'cast_iron', 'wrought_iron'}
KERB, NEAR = 2.2, 8.  # metres from the edge of a road: a fence that says nothing, and one that is said to be of metal


def mark(arrays, unit):
    t = pq.read_table(HERE / 'raw/infrastructure.parquet', columns=['class', 'geometry', 'source_tags'])
    lines, sorts = [], []
    for r in t.to_pylist():
        if r['class'] not in ('fence', 'guard_rail'): continue
        g = shapely.from_wkb(r['geometry'])
        if g.geom_type != 'LineString': continue
        tags = dict(r['source_tags'] or [])
        says = {tags.get('fence_type'), tags.get('material')} - {None}
        lines.append(shapely.transform(g, lambda p: np.c_[(p[:, 0] - LON) * MX, (LAT - p[:, 1]) * MZ]))
        sorts.append('crash' if r['class'] == 'guard_rail' else 'metal' if says & METAL else 'other' if says else 'none')
    find = shapely.STRtree(lines)
    P, at = arrays['roadPts'].reshape(-1, 2) / unit, np.r_[0, np.cumsum(arrays['roadLen'])]
    ways = [(shapely.LineString(P[at[i]:at[i + 1]]), arrays['roadWide'][i] / 20) for i in range(len(at) - 1) if arrays['roadKind'][i] & 31 < 6]
    roads = shapely.STRtree([w[0] for w in ways])
    def far(p):  # from the edge of the nearest road
        q = shapely.Point(p)
        return min((ways[i][0].distance(q) - ways[i][1] for i in roads.query(q.buffer(20))), default=99)
    kind = arrays['lineKind'].copy()
    L, on = arrays['linePts'].reshape(-1, 2) / unit, np.r_[0, np.cumsum(arrays['lineLen'])]
    long = {7: 0., 8: 0., 2: 0.}
    for i in range(len(kind)):
        if kind[i] not in (2, 7, 8): continue
        g = shapely.LineString(L[on[i]:on[i + 1]])
        if g.length < .1: continue
        spots = [g.interpolate(d) for d in np.linspace(0, g.length, max(3, int(g.length / 4) + 1))]
        same = min(find.query(g.buffer(1)), key=lambda j: max(lines[j].distance(s) for s in spots), default=None)
        sort = 'other' if same is None or max(lines[same].distance(s) for s in spots) > 1 else sorts[same]
        off = [far((s.x, s.y)) for s in spots]
        kind[i] = 7 if sort == 'crash' else 8 if (sort == 'metal' and np.median(off) < NEAR) or (sort == 'none' and max(off) < KERB) else 2
        long[int(kind[i])] += g.length
    print({k: (int((kind == k).sum()), round(v)) for k, v in long.items()}, 'lines and metres: 7 crash barriers, 8 railings, 2 other fences')
    arrays['lineKind'] = kind


if __name__ == '__main__':
    b = gzip.decompress((HERE / 'data/city.bin').read_bytes())
    n = 4 + int.from_bytes(b[:4], 'little')
    head = json.loads(b[4:n])
    arrays = {k: np.frombuffer(b, t if t[-1] == '1' else '<' + t, c, n + o) for k, t, o, c in head['arrays']}
    mark(arrays, head['unit'])
    o = next(a[2] for a in head['arrays'] if a[0] == 'lineKind')
    body = b[:n + o] + arrays['lineKind'].tobytes() + b[n + o + len(arrays['lineKind']):]
    (HERE / 'data/city.bin').write_bytes(gzip.compress(body, 9, mtime=0))
