"""Look up what OpenStreetMap says about the main roads and the paths of Brighton and Hove, for their cycle lanes.

Overture leaves out which side of a road has a cycle lane. OpenStreetMap's planet file has it, but no index. Its ways are
in order of number, so each one asked for is found by halving. It reads a few GB, and keeps only the tags.

    python tools/lanes.py        after fetch.py: writes raw/lanes.json. Then run tools/build.py
"""
import concurrent.futures as cf, json, sys, threading, osmium, pyarrow.parquet as pq, requests
from buses import PLANET, RAW, blocks, fields, get, kind, opened

LEAF = 1 << 20
MAIN = {'trunk', 'primary', 'secondary', 'tertiary', 'unclassified'}
WAYS = MAIN | {'residential', 'living_street', 'pedestrian', 'path', 'footway', 'bridleway', 'cycleway'}
WANT = ('cycleway', 'bicycle', 'segregated', 'oneway', 'lanes', 'busway', 'width', 'highway', 'surface', 'lit', 'footway', 'est_width')


def first(at, hi):
    """where the first whole block after a place starts, and the number of its first way"""
    for n in (3 << 18, 3 << 20, 24 << 20):
        for s, _, blob in blocks(get(at, min(hi, at + n) + 4096)):
            for k, v in fields(opened(blob)):
                if k == 2:
                    for j, w in fields(v):
                        if j == 3: return at + s, next(x for q, x in fields(w) if q == 1)
                        if j == 4: return at + s, 1 << 60
                        return at + s, 0
        if at + n >= hi: return None


def hunt(lo, hi, ids, pool, leaves, open_, done):
    try:
        while hi - lo > LEAF:
            got = first((lo + hi) // 2, hi)
            if not got or got[0] >= hi: break
            at, f = got
            left, right = [i for i in ids if i < f], [i for i in ids if i >= f]
            if left and right:
                with open_['lock']: open_['n'] += 1
                pool.submit(hunt, at, hi, right, pool, leaves, open_, done)
                hi, ids = at, left
            elif left: hi = at
            else: lo = at
        leaves.append((lo, hi))
    except Exception as e: open_['bad'].append(repr(e))
    finally:
        with open_['lock']:
            open_['n'] -= 1
            if not open_['n']: done.set()


if __name__ == '__main__':
    size = int(requests.head(PLANET, timeout=60).headers['content-length'])
    t = pq.read_table(RAW / 'segment.parquet').select(['class', 'subtype', 'sources']).to_pylist()
    kinds = MAIN if 'main' in sys.argv else WAYS
    ids = sorted({int(q['record_id'][1:].split('@')[0]) for r in t if r['subtype'] == 'road' and r['class'] in kinds for q in r['sources'] or [] if (q['record_id'] or '')[:1] == 'w'})
    lo, hi = 0, size
    while hi - lo > 1 << 24:
        m = (lo + hi) // 2
        lo, hi = (m, hi) if kind(m) == 'n' else (lo, m)
    start = lo
    lo, hi = start, size
    while hi - lo > 1 << 24:
        m = (lo + hi) // 2
        lo, hi = (m, hi) if kind(m) in 'nw' else (lo, m)
    print(len(ids), 'ways to find in', round((hi - start) / 1e9, 1), 'GB', flush=True)
    leaves, open_, done = [], dict(n=1, lock=threading.Lock(), bad=[]), threading.Event()
    with cf.ThreadPoolExecutor(48) as pool:
        pool.submit(hunt, start, hi, ids, pool, leaves, open_, done)
        while not done.wait(20): print(len(leaves), 'found,', open_['n'], 'open', flush=True)
    print(len(leaves), 'places', open_['bad'][:3], flush=True)
    n = int.from_bytes((b := get(0, 1 << 20))[:4], 'big')
    head = b[:4 + n + dict(fields(b[4:4 + n]))[3]]
    want, out = set(ids), {}

    def leaf(a):
        lo, hi = a
        b = get(max(0, lo - 64), min(size, hi + (2 << 20)))
        kept, last = [], 0
        for s, e, _ in blocks(b):
            if s + max(0, lo - 64) >= hi: break
            kept.append(b[s:e])
        return b''.join(kept)

    with cf.ThreadPoolExecutor(16) as pool:
        for data in pool.map(leaf, leaves):
            for w in osmium.FileProcessor(osmium.io.FileBuffer(head + data, 'pbf'), osmium.osm.WAY).with_filter(osmium.filter.IdFilter(want)):
                out[str(w.id)] = {k: v for k, v in w.tags if k.split(':')[0] in WANT}
    (RAW / 'lanes.json').write_text(json.dumps(out))
    print(len(out), 'of', len(ids), 'ways kept')
