"""Lay the cycle paths beside our roads, which are not as wide as the real ones everywhere.

A path keeps to the real line, except where that would put it under a road: there it moves out to the pavement, all of a stretch
together. Corners are rounded so that they can be ridden, and where a path goes over a road it becomes a marked crossing.
"""
import numpy as np, shapely, shapely.ops

STEP = 1.5
MOST = 5.5                           # no path moves further than this
OUT = 1.75                           # from the edge of the road to the middle of a path
key = lambda p: (round(p[0] * 4), round(p[1] * 4))


def lane(r, right):
    """how wide the cycle lane along a road is on one side, outside the part for cars: 1.6 m, or 2.1 m where it is kept apart"""
    return 0 if not r['bike'] & (1 + right) else 2.1 if r['bike'] & (4 << right) else 1.6


def along(l, d, by=1.):
    """places on a line, and which way it goes there"""
    d = np.clip(d, 0, l.length)
    c = lambda t: shapely.get_coordinates(shapely.line_interpolate_point(l, np.clip(t, 0, l.length)))
    u = c(d + by) - c(d - by)
    return c(d), u / np.maximum(np.hypot(*u.T), 1e-6)[:, None]


def chains(paths):
    """the paths as long lines: joined end to end wherever only two of them meet"""
    seen = {}
    for r in paths:
        for i, p in enumerate(r['p']):
            k = key(p)
            seen[k] = seen.get(k, 0) + (1 if i in (0, len(r['p']) - 1) else 2)
    bits = []
    for r in paths:
        a = 0
        for i in range(1, len(r['p'])):
            if i < len(r['p']) - 1 and seen[key(r['p'][i])] < 3: continue
            if key(r['p'][a]) != key(r['p'][i]) or i - a > 2: bits.append((r, r['p'][a:i + 1]))
            a = i
    ends = {}
    for j, (_, p) in enumerate(bits):
        for e in (0, -1): ends.setdefault(key(p[e]), []).append((j, e))
    used, out = set(), []

    def follow(j, e):
        """on from the end e of piece j"""
        got = []
        while True:
            two = ends[key(bits[j][1][e])]
            nxt = [q for q in two if q != (j, e)]
            if len(two) != 2 or not nxt or nxt[0][0] in used: return got
            j, s = nxt[0]
            used.add(j)
            got.append((bits[j][0], bits[j][1] if s == 0 else bits[j][1][::-1]))
            e = -1 if s == 0 else 0
    for j, (r, p) in enumerate(bits):
        if j in used: continue
        used.add(j)
        on = follow(j, -1)
        back = [(q, x[::-1]) for q, x in follow(j, 0)][::-1]
        out.append(back + [(r, p)] + on)
    return out, {k for k, v in ends.items() if len(v) > 2}


def rounded(p, reach=5.):
    """the same line with its corners cut to curves"""
    out = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        u, v = b - a, c - b
        l, m = np.hypot(*u), np.hypot(*v)
        turn = abs(np.arctan2(u[0] * v[1] - u[1] * v[0], u @ v))
        if turn < .15: out.append(b); continue
        t = min(reach * np.tan(min(turn, 2.4) / 2), .48 * l, .48 * m, 6)
        s, e = b - u / l * t, b + v / m * t
        for w in np.linspace(0, 1, 2 + int(np.ceil(turn / .35))): out.append(s * (1 - w) ** 2 + 2 * b * w * (1 - w) + e * w * w)
    return np.array(out + [p[-1]])


def lay(roads, frozen):
    """roads, with the paths in it (bike 32 or more) laid anew. Those that frozen says yes to stay as they are"""
    stay = [r for r in roads if r['bike'] < 32 or frozen(r)]
    held = {key(p) for r in stay if r['bike'] >= 32 or r['k'] < 9 for p in r['p']}
    cars = [r for r in stay if r['k'] < 7 or r['k'] == 8]
    car = [shapely.LineString(r['p']) for r in cars]
    tree = shapely.STRtree(car)
    lines, forks = chains([r for r in roads if r['bike'] >= 32 and not frozen(r)])

    def beside(p, u, every=False):
        """for each place on a path: the roads near it, how far to the right of each it is, and which way right is"""
        for i, j in zip(*tree.query(shapely.buffer(shapely.points(p), 10))):
            r, c, q = cars[j], car[j], shapely.Point(p[i])
            if r['k'] == 8 and not every: continue
            e = c.project(q)
            if e < .01 or e > c.length - .01: continue
            o, v = along(c, np.array([e]))
            v = v[0]
            side = np.array([-v[1], v[0]])
            yield i, j, abs(u[i] @ v), (p[i] - o[0]) @ side, side

    laid = []
    for parts in lines:
        p = np.concatenate([x if not i else x[1:] for i, (_, x) in enumerate(parts)])
        l = shapely.LineString(p)
        if l.length < .5: continue
        stops = np.cumsum([shapely.LineString(x).length for _, x in parts])
        d = np.linspace(0, l.length, max(2, round(l.length / STEP) + 1))
        q, u = along(l, d, 2)
        laid.append(dict(parts=parts, stops=stops, d=d, q=q, u=u, go=np.zeros_like(q), ends=(key(p[0]), key(p[-1]))))

    # the side of a road that each path is on: where it runs down the middle, the side it is mostly on near there
    for c in laid:
        near = {}
        for i, j, turn, off, side in beside(c['q'], c['u']):
            if turn > .87: near.setdefault(j, []).append((i, off, side))
        c['near'] = [(i, j, off, side, (np.sign(off) if abs(off) > 1 else np.sign(sum(o for k, o, _ in v if abs(k - i) < 12)) or 1)) for j, v in near.items() for i, off, side in v]
        # where it comes to an end that stays, it slants in towards it
        from_end = [c['d'], c['d'][-1] - c['d']]
        c['free'] = {i for k, far in zip(c['ends'], from_end) if k in held for i in np.flatnonzero(far < 11)}
    g = np.exp(-.5 * (np.arange(-9, 10) * STEP / 4.5) ** 2)
    for turn in range(8):
        node = {}
        for c in laid:
            need = [[] for _ in c['q']]
            for i, j, off, side, s in c['near']:
                r = cars[j]
                more = r['w'] / 2 + lane(r, s > 0) + OUT - s * (off + c['go'][i] @ side)
                if more > .03 and i not in c['free']: need[i].append(side * s * more)
            add = np.zeros_like(c['go'])
            for i, v in enumerate(need):
                if not v: continue
                add[i] = max(v, key=lambda a: a @ a)
                against = [a for a in v if a @ add[i] < 0]
                if against: add[i] = add[i] / 2 + max(against, key=lambda a: a @ a) / 2  # between two roads: in the middle
            n = len(add)
            w = np.pad(add, ((9, 9), (0, 0)), 'edge')
            top = np.array([(w[i:i + 19] * g[:, None])[np.argmax(np.hypot(*w[i:i + 19].T) * g)] for i in range(n)])
            t = np.pad(top, ((9, 9), (0, 0)), 'edge')
            soft = np.stack([np.convolve(t[:, x], g / g.sum(), 'valid') for x in (0, 1)], 1)
            c['go'] += soft
            c['go'] *= np.minimum(1, MOST / np.maximum(np.hypot(*c['go'].T), 1e-6))[:, None]
            for e, k in zip((0, -1), c['ends']): node.setdefault(k, []).append(c['go'][e])
        for c in laid:
            for e, k in zip((0, -1), c['ends']):
                want = np.zeros(2) if k in held else max(node[k], key=lambda a: a @ a)
                far = c['d'] if e == 0 else c['d'][-1] - c['d']
                f = np.clip(1 - far / min(14, c['d'][-1]), 0, 1)
                c['go'] += (want - c['go'][e]) * (f * f * (3 - 2 * f))[:, None]

    out = []
    for c in laid:
        # each corner of the real line stays a corner, and the bends between are smooth
        l = shapely.LineString(c['q'] + c['go']).simplify(.3)
        l = shapely.LineString(rounded(np.asarray(l.coords))).simplify(.06)
        if l.length < 1: continue
        d = np.linspace(0, l.length, max(2, round(l.length / .5) + 1))
        q, u = along(l, d)
        over = np.zeros(len(d), bool)
        for i, j, turn, off, side in beside(q, u, True):
            if turn < .8 and abs(off) < cars[j]['w'] / 2 + lane(cars[j], off > 0): over[i] = True
        share = c['stops'] / c['stops'][-1]
        which = np.minimum(np.searchsorted(share, d / l.length), len(share) - 1)
        runs, a = [], 0
        for i in range(1, len(d) + 1):
            if i == len(d) or over[i] != over[a]: runs.append([a, min(i, len(d) - 1), over[a]]); a = i
        # an island or a kerb of less than 1.5 m is part of the crossing, and so short a crossing is none
        for want in (True, False):
            for i, x in enumerate(runs):
                if x[2] != want and d[x[1]] - d[x[0]] < 1.5 and (0 < i < len(runs) - 1 or not want): x[2] = want
        # a path that ends on a road joins it at the kerb
        joins = []
        for e, k in zip((0, -1), c['ends']):
            on_road = False
            while runs and k in held and k not in forks and (runs[e][2] or any(x[2] for x in runs) and d[runs[e][1]] - d[runs[e][0]] < 2.5): on_road = bool(runs.pop(e))
            joins.append(on_road)
        # one that leaves a road and comes straight back, round a bus stop say, is too short to see
        if all(joins) and l.length < 30: continue
        for a, b, cross in runs:
            while a < b:
                r = c['parts'][which[min(a + 1, b)]][0]
                e = a + 1
                while e < b and (cross or c['parts'][which[e + 1]][0]['style'] == r['style']): e += 1
                x = np.asarray(shapely.ops.substring(l, d[a], d[e]).coords)
                if len(x) > 1: out.append(r | dict(p=x, bike=64 if cross else r['style']))
                a = e
    return stay + out


def clear(arrays, roads, unit, skip):
    """nothing stands on a path: trees, lamps and seats move beside it, and walls and fences have a gap. skip: where not to look"""
    ways = [r for r in roads if r['bike'] >= 32 and not skip(r)]
    line = [shapely.LineString(r['p']) for r in ways]
    tree = shapely.STRtree(line)
    cars = shapely.STRtree([shapely.LineString(r['p']).buffer(r['w'] / 2 + .3) for r in roads if r['k'] < 7])
    moved = 0
    for name in ('trees', 'lamps', 'things'):
        p = arrays[name].reshape(-1, 2) / unit
        for i in np.unique(tree.query(shapely.points(p), 'dwithin', 2.4)[0]):
            if name == 'things' and arrays['thingKind'][i] in (2, 3): continue  # lights and crossings belong to the road
            for _ in range(3):
                q = shapely.Point(p[i])
                j = min(tree.query(q, 'dwithin', 2.4), key=lambda j: line[j].distance(q) - ways[j]['w'] / 2, default=None)
                if j is None or line[j].distance(q) > ways[j]['w'] / 2 + .35: break
                e = line[j].project(q)
                o, u = along(line[j], np.array([e]))
                side = np.array([-u[0][1], u[0][0]])
                off = (p[i] - o[0]) @ side
                spots = [o[0] + side * s * (ways[j]['w'] / 2 + .6) for s in ((1, -1) if off > 0 else (-1, 1))]
                p[i] = next((x for x in spots if not len(cars.query(shapely.Point(x), 'intersects'))), spots[0])
                moved += 1
        arrays[name] = np.round(p * unit).astype('<i2').ravel()
    at, n, pts, kinds = 0, [], [], []
    p, gaps = arrays['linePts'].reshape(-1, 2), 0
    for m, k in zip(arrays['lineLen'].tolist(), arrays['lineKind'].tolist()):
        q = p[at:at + m]
        at += m
        whole, l = [q], shapely.LineString(q / unit)
        if k < 4 and len(j := tree.query(l, 'intersects')):
            gaps += 1
            rest = l.difference(shapely.union_all([line[i].buffer(ways[i]['w'] / 2 + .4) for i in j]))
            whole = [np.round(np.asarray(g.coords) * unit) for g in getattr(rest, 'geoms', [rest]) if g.length > 1]
        for w in whole: n.append(len(w)); pts.append(w); kinds.append(k)
    arrays |= dict(lineLen=np.array(n, '<u2'), linePts=np.concatenate(pts).astype('<i2').ravel(), lineKind=np.array(kinds, 'u1'))
    print(moved, 'moves of trees, lamps and seats off paths,', gaps, 'walls and fences opened')
