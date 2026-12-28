"""Find the shops, pubs, cafes, hotels and so on that OpenStreetMap has a name for in Brighton and Hove.

They are nodes, and OpenStreetMap's planet file has no index of places, so all of its nodes are read, about 65 GB, once.
That takes about 20 minutes. Only what stands inside the map and has a name is kept, and shops without one, because their kind is known.

    python tools/shops.py        writes raw/shops.json. Then run tools/build.py
"""
import concurrent.futures as cf, json, sys, time, osmium, requests
from buses import PLANET, RAW, blocks, fields, get, kind
from fetch import W, S, E, N

KEYS = ('shop', 'amenity', 'tourism', 'leisure', 'office', 'craft', 'healthcare', 'club')
STEP = 48 << 20


def head():
    b = get(0, 1 << 20)
    n = int.from_bytes(b[:4], 'big')
    return b[:4 + n + dict(fields(b[4:4 + n]))[3]]


def scan(a):
    at, size, top = a
    b = get(at, min(size, at + STEP + (6 << 20)))
    out = []
    kept = [b[s:e] for s, e, _ in blocks(b) if s < STEP]
    del b
    if not kept: return out
    for n in osmium.FileProcessor(osmium.io.FileBuffer(top + b''.join(kept), 'pbf'), osmium.osm.NODE).with_filter(osmium.filter.KeyFilter(*KEYS)):
        if W < n.lon < E and S < n.lat < N and ('name' in n.tags or 'shop' in n.tags): out.append(dict(id=n.id, lon=n.lon, lat=n.lat, seen=str(n.timestamp)[:10], **{'tags': dict(n.tags)}))
    return out


if __name__ == '__main__':
    size = int(requests.head(PLANET, timeout=60).headers['content-length'])
    lo, hi = 0, size
    while hi - lo > 1 << 24:
        m = (lo + hi) // 2
        lo, hi = (m, hi) if kind(m) == 'n' else (lo, m)
    top, t, got = head(), time.time(), []
    jobs = [(at, size, top) for at in range(0, hi, STEP)]
    with cf.ProcessPoolExecutor(10) as p:
        for i, out in enumerate(p.map(scan, jobs)):
            got += out
            if i % 40 == 0: print(f'{i} of {len(jobs)}, {len(got)} found, {time.time() - t:.0f} s', flush=True)
    (RAW / 'shops.json').write_text(json.dumps(got, ensure_ascii=False))
    print(len(got), 'places')
