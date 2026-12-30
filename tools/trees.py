"""Download the trees that Brighton & Hove City Council looks after: along the streets, in parks, by council homes and in cemeteries.

They come from the council's public map server (City_Parks, "Tree Risk Zones"). Each tree has a place, a Latin name and a height, and many
have an age. Trees in private gardens and in other people's woods are not in it.

    pip install requests numpy scipy shapely
    python tools/trees.py            writes raw/trees.json, which git ignores
    python tools/trees.py plant      puts them into data/city.bin. Run it after every build.py; it can be run again

Most trees of OpenStreetMap have a place and nothing else. A council tree close to one of them is taken to be the same tree and gives it its kind
and height; the others are added. One that would stand on a road, a path or a house of our map moves beside it, and if that is too far it is left out.
In the file, treeKind has a number for each tree: how tall (0 not known, then the council's five steps) times 32, plus its place in KINDS.
"""
import collections, gzip, json, math, pathlib, re, sys, requests

LAYERS = 'https://gis.brighton-hove.gov.uk/server/rest/services/City_Parks/CityParks_TreeRiskZones_Sep26/MapServer/%d/query'
W, S, E, N = -0.250, 50.796, -0.082, 50.877
RAW = pathlib.Path(__file__).parent.parent / 'raw'


def layer(i):
    at = 0
    while True:
        r = requests.get(LAYERS % i, dict(where='1=1', outFields='Species,Height,Age', outSR=4326, orderByFields='OBJECTID', resultOffset=at,
                                          resultRecordCount=2000, f='json'), timeout=120)
        r.raise_for_status()
        got = r.json()['features']
        for t in got:
            p, a = t.get('geometry') or {}, t['attributes']
            if isinstance(p.get('x'), float) and W < p['x'] < E and S < p['y'] < N:
                yield [round(p['x'], 7), round(p['y'], 7), (a['Species'] or '').strip().upper(), a['Height'] or '', a['Age'] or '', i]
        at += len(got)
        if not got: return


# the first that fits. The game (game/trees.js) knows them by their number in this list. Elms come first: Brighton is known for them
KINDS = [
    ('unknown', r'^$|OTHER|VARIOUS|MIXED'),
    ('elm', None),                 # broad at the top like a fan: Huntingdon and Dutch elms, and those the council does not name
    ('narrow elm', r'ULMUS.*(SARNIENSIS|CORNUBIENSIS|LOBEL|COLUMNELLA|DODOENS|PLANT[IY]JN|EXONIENSIS|NEW HORIZON|LUTECE|REBONA|HOMESTEAD|DAMPIERI|FIORENTE)'),
    ('golden elm', r'ULMUS.*(WREDEI|AUREA|LUTESCENS)'),
    ('weeping elm', r'ULMUS.*(CAMPERDOWN|HORIZONTALIS|PENDULA)'),
    ('wych elm', r'ULMUS GLABRA'),
    ('English elm', r'ULMUS (PROCERA|MINOR|CARPINI?FOLIA)'),
    ('elm', r'ULMUS'),
    ('purple', r'PURPUREA|NIGRA|CRIMSON|ATROPUNICEA|ROYAL RED|PISSARDII'),
    ('maple', r'^ACER'),
    ('plane', r'^PLATANUS'),
    ('lime', r'^TILIA'),
    ('horse chestnut', r'^(AESCULUS|CASTANEA)'),
    ('ash', r'^(FRAXINUS|ROBINIA|GLEDITSIA|JUGLANS|AILANTHUS|SOPHORA|PTEROCARYA)'),
    ('evergreen', r'^(QUERCUS ILEX|ILEX|LAURUS|TAXUS|LIGUSTRUM|OLEA|ARBUTUS|EUCALYPTUS|PRUNUS (LAUROCERASUS|LUSITANICA)|PITTOSPORUM|MAGNOLIA GRANDIFLORA)'),
    ('beech or oak', r'^(FAGUS|QUERCUS|CARPINUS|OSTRYA|CORYLUS|LIRIODENDRON|LIQUIDAMBAR|ZELKOVA|CELTIS)'),
    ('birch', r'^BETULA'),
    ('pine', r'^(PINUS|CEDRUS)'),
    ('cone', r'^(CUPR|CHAMAE?CY|CHAMEA|THUJA|PICEA|ABIES|SEQUOIA|METASEQUOIA|TAXODIUM|LARIX|JUNIPERUS|PSEUDOTSUGA|TSUGA|ARAUCARIA|CRYPTOMERIA|CALOCEDRUS)'),
    ('tall and thin', r'^(POPULUS|GINKGO|ALNUS|PYRUS CALLERYANA)'),
    ('willow', r'^SALIX'),
    ('small', r'^[A-Z]'),          # cherries, apples, whitebeams, rowans, hawthorns and the like
]
NAMES = list(dict.fromkeys(k for k, _ in KINDS))
TALL = {'': 0, '00 To 03.5m': 1, '03.5 To 08m': 2, '08 To 15m': 3, '15 To 20m': 4, 'Over 20m': 5}


def kind(latin):
    # Prunus cerasifera Nigra has purple leaves; Pinus nigra, Sambucus nigra and Populus nigra do not
    if re.search('NIGRA', latin) and not re.search('PRUNUS|PURPUREA', latin): latin = latin.replace('NIGRA', '')
    return next(NAMES.index(k) for k, r in KINDS if r and re.search(r, latin.strip()))


def plant():
    import numpy as np, shapely, shapely.ops
    from scipy.spatial import cKDTree
    file = RAW.parent / 'data/city.bin'
    raw = gzip.decompress(file.read_bytes())
    n = 4 + int.from_bytes(raw[:4], 'little')
    head = json.loads(raw[4:n])
    A = {k: (t, np.frombuffer(raw, t if t[-1] == '1' else '<' + t, c, n + o)) for k, t, o, c in head['arrays']}
    get, U = {k: a for k, (_, a) in A.items()}, head['unit']
    split = lambda pts, size: np.split(get[pts].reshape(-1, 2) / U, np.cumsum(get[size])[:-1])
    old = get['trees'].reshape(-1, 2)[:head.get('mapTrees')] / U
    head['mapTrees'] = len(old)
    at = lambda lon, lat: ((lon + 0.157) * 111320 * math.cos(math.radians(50.831)), (50.831 - lat) * 111200)  # as in build.py
    T = json.loads((RAW / 'trees.json').read_text())
    P = np.array([at(t[0], t[1]) for t in T])
    code = np.array([kind(t[2]) + 32 * TALL[t[3]] for t in T], 'u1')
    # some are written down twice
    keep = np.ones(len(P), bool)
    for a, b in sorted(cKDTree(P).query_pairs(1.2)):
        if keep[a]: keep[b] = False
    P, code = P[keep], code[keep]
    # the same tree in both: each is the nearest one left for the other
    new, mine = np.zeros(len(old), 'u1'), np.full(len(P), -1)
    while True:
        a, b = np.where(mine < 0)[0], np.where(new == 0)[0]
        d, j = cKDTree(old[b]).query(P[a], distance_upper_bound=7)
        back = cKDTree(P[a]).query(old[b])[1]
        ok = [i for i in range(len(a)) if d[i] < 7 and back[j[i]] == i]
        if not ok: break
        for i in ok: mine[a[i]] = b[j[i]]; new[b[j[i]]] = code[a[i]] or 255
    new[new == 255] = 0
    # the others, clear of what our map has in their way
    block = [shapely.LineString(p).buffer(w / 20 + (.7 if k & 31 < head['drive'] else .5)) for p, w, k in zip(split('roadPts', 'roadLen'), get['roadWide'], get['roadKind']) if len(p) > 1]
    block += [g.buffer(.9) for g in map(shapely.Polygon, split('buildPts', 'buildLen')) for g in [g.buffer(0)] if not g.is_empty]
    find, there = shapely.STRtree(block), cKDTree(old)
    more, kinds, moved, lost = [], [], 0, 0
    X, Z = -head['x0'] - 20, -head['z0'] - 20
    for i in np.where(mine < 0)[0]:
        p = shapely.Point(P[i])
        if abs(p.x) > X or abs(p.y) > Z or there.query(P[i])[0] < 2: lost += 1; continue
        if len(find.query(p, 'intersects')):
            all_ = shapely.union_all([block[j] for j in find.query(p.buffer(9), 'intersects')])
            edge = shapely.ops.nearest_points(all_.boundary, p)[0]
            if edge.distance(p) > 4.5: lost += 1; continue
            p, moved = edge, moved + 1
        more.append((p.x, p.y)); kinds.append(code[i])
    get['trees'] = np.round(np.r_[old, np.array(more)] * U).astype('<i2').ravel()
    get['treeKind'] = np.r_[new, np.array(kinds, 'u1')]
    types = {k: t for k, (t, _) in A.items()} | {'treeKind': 'u1'}
    body, head['arrays'] = b'', []
    for k, a in sorted(get.items(), key=lambda q: types[q[0]][-1] == '1'):
        head['arrays'].append([k, types[k], len(body), len(a)])
        body += a.tobytes()
    h = json.dumps(head, separators=(',', ':'), ensure_ascii=False).encode()
    h += b' ' * (-len(h) % 4)
    file.write_bytes(gzip.compress(len(h).to_bytes(4, 'little') + h + body, 9, mtime=0))
    print(len(old), 'trees from the map,', (mine >= 0).sum(), 'of them found in the council list;', len(more), 'added,', moved, 'of those moved a little,', lost, 'left out')
    print(collections.Counter(NAMES[k & 31] for k in get['treeKind']).most_common())


if __name__ == '__main__':
    if sys.argv[1:] == ['plant']: plant(); sys.exit()
    RAW.mkdir(exist_ok=True)
    trees = [t for i in range(4) for t in layer(i)]
    (RAW / 'trees.json').write_text(json.dumps(trees))
    print(len(trees), 'trees,', sum('ULMUS' in t[2] for t in trees), 'of them elms')
