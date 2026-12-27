"""Lay the bus routes that buses.py found along the game's own roads. build.py calls this and writes data/buses.json.

A route is a list of roads in order. The way between the middle of one and the middle of the next is looked for on the
map, which prefers the route's own roads, so small gaps close themselves. At a long gap, or where a route leaves the
map, it is cut and the longest part is kept.
"""
import collections, heapq, json, math, re

# In OpenStreetMap, but not on the list of services at buses.co.uk on 27 December 2026
GONE = {'12A', '14A', '14B', '14C', '16B', '18', '21A', '50', '70'}
# The last stop, by the name that people know it by
SHORT = {'Imperial Arcade': 'Churchill Square', 'Old Steine South': 'Old Steine', 'County Hospital': 'County Hospital', 'Eastbourne Bus Garage': 'Eastbourne',
         'Devils Dyke': "Devil's Dyke", 'Cardinal Newman School': 'Newman School', 'Horsham Station': 'Horsham', 'Horsham Bus Station': 'Horsham',
         'Brighton University Falmer': 'Falmer', 'Whitehawk Bus Garage': 'Whitehawk'}
# How often each comes by, against the others. A guess: only that town services run more than country and school ones
OFTEN = {**dict.fromkeys('1 5 7 25 49'.split(), 5), **dict.fromkeys('2 5A 5B 6 12 14 21 22 24 26 27 46 48'.split(), 3), **dict.fromkeys('72 72A 73 2B 59 59A 29X 77'.split(), .4), '17': .25}


def where(r):
    t = re.split(r'→| to ', r['name'])[-1] if re.search(r'→| to ', r['name']) else r['to']
    t = re.sub(r' (via .*|stopping service)$', '', t).strip()
    if t == 'Brighton': t = r['to']
    return SHORT.get(t, t)


def passing(pts, L, order, nodes):
    """how far along the route each stop is, for those that it passes on the left, in order"""
    stops, frm = [], 0
    for s in order:
        g, hit = nodes.get(s), None
        if not g: continue
        for i in range(1, len(pts)):
            (ax, az), (bx, bz), l = pts[i - 1][:2], pts[i][:2], L[i] - L[i - 1]
            if L[i] < frm or not l: continue
            dx, dz = (bx - ax) / l, (bz - az) / l
            t = min(l, max(0, (g[0] - ax) * dx + (g[1] - az) * dz))
            d = math.dist(g, (ax + dx * t, az + dz * t))
            left = (g[0] - ax) * dz - (g[1] - az) * dx
            if d < 16 and left > -1 and (hit is None or d < hit[0] - 1): hit = d, L[i - 1] + t
            elif hit and L[i] > hit[1] + 400: break
        if hit and hit[1] > frm:
            stops.append(round(hit[1]))
            frm = hit[1] + 15
    return stops


def fit(roads, nodes, routes, out, unit):
    key = lambda p: (round(p[0] * 4), round(p[1] * 4))
    spot, graph, own = {}, collections.defaultdict(list), collections.defaultdict(list)
    for n, r in enumerate(roads):
        for w in r['osm']: own[w].append(n)
        for p, q in zip(r['p'], r['p'][1:]):
            a, b, d = key(p), key(q), math.dist(p, q)
            if a == b: continue
            spot[a], spot[b] = p, q
            graph[a].append((b, d, n, 1))
            graph[b].append((a, d, n, -1))

    def way(a, b, mine, far=3000):
        """the shortest way, where a road that is not the route's counts eight times"""
        best, back, todo = {a: 0}, {}, [(0, a)]
        while todo:
            d, k = heapq.heappop(todo)
            if k == b: break
            if d > best[k] or d > far: continue
            for m, l, n, side in graph[k]:
                # buses may go against some one-way streets, but only where the route says so
                w = d + l * (1 if n in mine else 8) * (6 if side < 0 and roads[n]['one'] else 1)
                if w < best.get(m, 1e9):
                    best[m], back[m] = w, (k, n, side)
                    heapq.heappush(todo, (w, m))
        if b not in back and a != b: return None
        o, k = [], b
        while k != a:
            o.append((k, back[k][1], back[k][2]))
            k = back[k][0]
        return o[::-1]

    def lay(r):
        mine = {n for w in r['ways'] for n in own.get(w, ())}
        parts, now, last = [], [], None
        for w in r['ways']:
            ns = own.get(w)
            if not ns: continue
            ends = [key(roads[n]['p'][i]) for n in ns for i in (0, -1)]
            if len(ends) == 2 and ends[0] == ends[1]: continue      # a whole roundabout: only part of it is used
            p = roads[ns[len(ns) // 2]]['p']
            k = key(p[len(p) // 2]) if len(p) > 2 or len(ns) > 1 else None
            if k is None:
                # a straight piece has no point in the middle: the end that is further along
                a, b = key(p[0]), key(p[1])
                k = b if last is None or roads[ns[0]]['one'] else max((a, b), key=lambda q: math.dist(spot[q], spot[last]))
            if k == last: continue
            step = way(last, k, mine) if last else None
            if step is None:
                if last: gaps.append((r['number'], w, tuple(round(v) for v in spot[last]), tuple(round(v) for v in spot[k])))
                if len(now) > 1: parts.append(now)
                now = [(k, None, 1)]
            else: now += step
            last = k
        if len(now) > 1: parts.append(now)
        size = lambda p: sum(math.dist(spot[a[0]], spot[b[0]]) for a, b in zip(p, p[1:]))
        if not parts: return None, 0, 0
        p = max(parts, key=size)
        # up a road and straight back down it: the point was a little too far
        i = 1
        while i < len(p) - 1:
            if p[i - 1][0] == p[i + 1][0]:
                del p[i:i + 2]
                i = max(1, i - 1)
            else: i += 1
        return p, size(p), sum(map(size, parts))

    gaps = []
    best = {}
    for r in routes:
        if r['number'] in GONE or r['number'][0] == 'N': continue
        p, long, whole = lay(r)
        if not p or long < 900: continue
        k = r['number'], where(r)
        if k not in best or long > best[k][1]: best[k] = r, long, whole, p
    done = []
    for (number, to), (r, long, whole, p) in sorted(best.items(), key=lambda b: (int(re.match(r'\d+', b[0][0])[0]), b[0])):
        pts, L = [], [0]
        for i, (k, n, side) in enumerate(p):
            q = roads[p[1][1] if n is None else n]
            pts.append((*spot[k], q['w'], q['one'], side if n is not None else p[1][2]))
            if i: L.append(L[-1] + math.dist(pts[i][:2], pts[i - 1][:2]))
        # some routes list their stops backwards
        stops = max(passing(pts, L, r['stops'], nodes), passing(pts, L, r['stops'][::-1], nodes), key=len)
        # points: x, z, how wide the road is (tenths of a metre) and 0 two-way, 1 one-way, 2 against a one-way street
        flat = [v for x, z, w, one, side in pts for v in (round(x * unit), round(z * unit), round(w * 10), (1 if side > 0 else 2) if one else 0)]
        kind = 'coast' if number in ('17', '700') else 'north' if len(number) == 3 else 'town'
        done.append(dict(n=number, to=to, kind=kind, often=OFTEN.get(number, 1), at=flat, stops=stops))
        print(f"{number:>4} {to:28} {long / 1000:5.1f} km of {whole / 1000:5.1f} {len(stops):3} stops  {r['seen']}  {r['who']}")
    for g in sorted(set(gaps)): print('gap', *g)
    out.write_text(json.dumps(done, separators=(',', ':'), ensure_ascii=False))
    print(len(done), 'bus routes,', len({d['n'] for d in done}), 'numbers,', round(out.stat().st_size / 1e6, 2), 'MB')
