"""Make the map larger and leave everything that is already on it exactly as it is. For when so much has been placed by hand that a new map
from build.py would be a risk.

    OUT=/somewhere/else python tools/build.py      the whole larger map, away from the game; then kinds.py and trees.py plant on that one
    python tools/grow.py /somewhere/else           adds to data/city.bin what lies outside its edges, and takes the bus routes

Roads, houses, trees and all other lists keep their numbers: what is new comes after them. The ground of the old part stays; over the first 100 m
outside it the new ground bends to meet it. In a line along the old edge, roads that were cut off there go on from the very same point.
"""
import gzip, json, pathlib, shutil, sys
import numpy as np, shapely

HERE = pathlib.Path(__file__).parent.parent


def load(file):
    raw = gzip.decompress(pathlib.Path(file).read_bytes())
    n = 4 + int.from_bytes(raw[:4], 'little')
    head = json.loads(raw[4:n])
    return head, {k: np.frombuffer(raw, t if t[-1] == '1' else '<' + t, c, n + o).copy() for k, t, o, c in head['arrays']}


def save(file, head, get):
    body, head['arrays'] = b'', []
    for k, a in sorted(get.items(), key=lambda q: q[1].itemsize == 1):
        head['arrays'].append([k, a.dtype.str[1:], len(body), int(a.size)])
        body += a.tobytes() + b'\0' * (-a.nbytes % 4)
    h = json.dumps(head, separators=(',', ':'), ensure_ascii=False).encode()
    h += b' ' * (-len(h) % 4)
    z = gzip.compress(len(h).to_bytes(4, 'little') + h + body, 9, mtime=0)
    pathlib.Path(file).write_bytes(z)
    print(f'{file} {len(z) / 1e6:.2f} MB, {len(body) / 1e6:.1f} MB unpacked')


split = lambda pts, size: np.split(pts.reshape(-1, 2), np.cumsum(size)[:-1])
heights = lambda h, a: a['ground'].reshape(h['nz'], h['nx']).astype(int).cumsum(1)

if __name__ == '__main__':
    big = pathlib.Path(sys.argv[1])
    old, A = load(HERE / 'data/city.bin')
    new, B = load(big / 'city.bin')
    U = old['unit']
    x1, z1 = old['x0'] + (old['nx'] - 1) * 8, old['z0'] + (old['nz'] - 1) * 8
    i0, j0 = int((old['x0'] - new['x0']) / 8), int((old['z0'] - new['z0']) / 8)
    if (new['nx'], new['nz']) == (old['nx'], old['nz']): sys.exit('it is as large as that already')
    edge = shapely.box(old['x0'] + 20, old['z0'] + 20, x1 - 20, z1 - 20)
    view = shapely.box(old['x0'] + 60, old['z0'] + 60, x1 - 60, z1 - 60)
    shapely.prepare(edge), shapely.prepare(view)

    # ---- the ground
    G, H = heights(new, B).astype(float), heights(old, A)
    here = (slice(j0, j0 + old['nz']), slice(i0, i0 + old['nx']))
    off = np.zeros(G.shape)
    off[here] = H - G[here]
    j, i = np.indices(G.shape)
    J, I = np.clip(j, j0, j0 + old['nz'] - 1), np.clip(i, i0, i0 + old['nx'] - 1)
    far = np.hypot(j - J, i - I) / 12
    G += off[J, I] * np.where(far < 1, 1 - far * far * (3 - 2 * far), 0)
    print('the two grounds differ at the old edge by up to', abs(off[J, I][far > 0]).max() / 10, 'm')
    G = np.round(G).astype(int)
    G[here] = H
    A['ground'] = np.diff(G, axis=1, prepend=0).astype('<i2').ravel()
    cover = B['cover'].reshape(G.shape)
    cover[here] = A['cover'].reshape(H.shape)
    # a building site of 2021 beside the bypass, by Devil's Dyke Road: fields again
    i, j = [round((v - o) / 8) for v, o in ((-1870, new['x0']), (-1560, new['x0']))], [round((v - new['z0']) / 8) for v in (-3180, -2840)]
    site = cover[j[0]:j[1], i[0]:i[1]]
    site[site == 1] = 5
    A['cover'] = cover.ravel()

    # ---- roads
    ends = {}
    for r, p in enumerate(split(A['roadPts'], A['roadLen'])):
        for q in (p[0], p[-1]): ends.setdefault(A['roadKind'][r] & 31, []).append(q)
    ends = {k: np.array(v) for k, v in ends.items()}
    names = {n: i for i, n in enumerate(old['names'])}
    pts, lens, more, joined, open_ = [], [], [], 0, 0
    for r, p in enumerate(split(B['roadPts'], B['roadLen'])):
        l = shapely.LineString(p / U)
        if edge.contains(l): continue
        for g in getattr(c := l.difference(edge), 'geoms', [c]):
            if g.geom_type != 'LineString' or g.length < 1: continue
            q = np.round(np.asarray(g.coords) * U).astype(int)
            for e in (0, -1):
                if edge.exterior.distance(shapely.Point(g.coords[e])) > .3: continue
                t = ends.get(B['roadKind'][r] & 31, np.zeros((0, 2)))
                d = np.hypot(*(t - q[e]).T) if len(t) else np.array([1e9])
                if d.min() < 1.5 * U: q[e] = t[d.argmin()]; joined += 1
                else: open_ += 1
            n = new['names'][B['roadName'][r]]
            if n not in names: names[n] = len(names)
            pts.append(q), lens.append(len(q)), more.append((B['roadKind'][r], B['roadBike'][r], B['roadWide'][r], names[n]))
    old['names'] = list(names)
    more = np.array(more)
    A['roadPts'] = np.r_[A['roadPts'], np.concatenate(pts).astype('<i2').ravel()]
    A['roadLen'] = np.r_[A['roadLen'], np.array(lens, '<u2')]
    for k, name, t in zip(range(4), ('roadKind', 'roadBike', 'roadWide', 'roadName'), ('u1', 'u1', 'u1', '<u2')): A[name] = np.r_[A[name], more[:, k].astype(t)]
    print(len(lens), 'more roads,', joined, 'ends joined at the old edge,', open_, 'not')

    # ---- houses, with their signs
    keep = [b for b, p in enumerate(split(B['buildPts'], B['buildLen'])) if not edge.contains(shapely.Polygon(p / U))]
    was, at = len(A['buildLen']), np.r_[0, np.cumsum(B['buildLen'].astype(int))]
    number = {b: was + i for i, b in enumerate(keep)}
    pick = np.concatenate([np.arange(at[b], at[b + 1]) for b in keep])
    A['buildPts'] = np.r_[A['buildPts'], B['buildPts'].reshape(-1, 2)[pick].ravel()]
    A['wallSide'] = np.r_[A['wallSide'], B['wallSide'][pick]]
    for k in ('buildLen', 'buildTall', 'buildLook'): A[k] = np.r_[A[k], B[k][keep]]
    for k in ('frontWall', 'frontMade', 'frontDoor', 'frontHigh'): A[k] = np.r_[A[k], np.zeros(len(keep), A[k].dtype)]
    signs = [[number[s[0]], *s[1:]] for s in new['signs'] if s[0] in number]
    old['signs'] += signs
    print(len(keep), 'more buildings with', len(signs), 'names')

    # ---- trees, lamps and what else stands on a spot; walls and fences
    for name, kind, box in (('trees', 'treeKind', edge), ('lamps', None, edge), ('things', 'thingKind', view)):
        p = B[name].reshape(-1, 2)
        ok = ~shapely.covers(box, shapely.points(p / U))
        if kind == 'treeKind':  # none in a house or on a road
            homes = shapely.union_all([shapely.Polygon(q / U).buffer(.2) for q in split(A['buildPts'], A['buildLen']) if not edge.contains(shapely.Point(q[0] / U))])
            tar = shapely.union_all([shapely.LineString(q / U).buffer(w / 20 + .4) for q, w, t in zip(split(A['roadPts'], A['roadLen']), A['roadWide'], A['roadKind'] & 31) if t < 11 and len(q) > 1 and not edge.contains(shapely.LineString(q / U))])
            shapely.prepare(homes), shapely.prepare(tar)
            ok &= ~shapely.contains_xy(homes, *(p / U).T) & ~shapely.contains_xy(tar, *(p / U).T)
        A[name] = np.r_[A[name], p[ok].ravel()]
        if kind: A[kind] = np.r_[A[kind], B[kind][ok]]
        print(ok.sum(), 'more', name)
    lines = [(p, k) for p, k in zip(split(B['linePts'], B['lineLen']), B['lineKind']) if not view.contains(shapely.LineString(p / U))]
    A['linePts'] = np.r_[A['linePts'], np.concatenate([p for p, _ in lines]).ravel()]
    A['lineLen'] = np.r_[A['lineLen'], np.array([len(p) for p, _ in lines], '<u2')]
    A['lineKind'] = np.r_[A['lineKind'], np.array([k for _, k in lines], 'u1')]
    print(len(lines), 'more walls and fences,', sum(k in (5, 6) for _, k in lines), 'of them bridges')
    for k in ('nx', 'nz', 'x0', 'z0'): old[k] = new[k]
    save(HERE / 'data/city.bin', old, A)
    if (big / 'buses.json').exists(): shutil.copy(big / 'buses.json', HERE / 'data/buses.json')
    print(len(A['roadLen']), 'roads,', len(A['buildLen']), 'buildings,', len(A['trees']) // 2, 'trees')
