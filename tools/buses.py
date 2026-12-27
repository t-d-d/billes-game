"""Download the real bus routes of Brighton and Hove from OpenStreetMap.

They are relations, which sit at the end of OpenStreetMap's planet file. The start of that part is looked for,
and only the blocks that mention the city are kept. It reads about 1 GB.

    pip install osmium pyarrow requests
    python tools/fetch.py        first: it says which roads are in the map
    python tools/buses.py        writes raw/buses.json. Then run tools/build.py
"""
import concurrent.futures as cf, json, pathlib, struct, zlib, osmium, pyarrow.parquet as pq, requests

PLANET = 'https://osm-planet-eu-central-1.s3.eu-central-1.amazonaws.com/planet/pbf/2026/planet-261221.osm.pbf'
RAW = pathlib.Path(__file__).parent.parent / 'raw'
MARK = b'\x0a\x07OSMData'
STEP = 32 << 20


def get(a, b):
    for _ in range(5):
        try:
            r = requests.get(PLANET, headers={'Range': f'bytes={a}-{b - 1}'}, timeout=120)
            if r.status_code == 206: return r.content
        except requests.RequestException: pass
    raise OSError('no answer')


def number(b, i):
    v = s = 0
    while True:
        c = b[i]; i += 1
        v |= (c & 127) << s; s += 7
        if c < 128: return v, i


def fields(b):
    i = 0
    while i < len(b):
        k, i = number(b, i)
        if k & 7 == 0: v, i = number(b, i)
        elif k & 7 == 2:
            n, i = number(b, i)
            v, i = b[i:i + n], i + n
        elif k & 7 == 5: v, i = b[i:i + 4], i + 4
        else: v, i = b[i:i + 8], i + 8
        yield k >> 3, v


def blocks(b, start=0):
    """each whole block in some bytes: where it starts, where it ends, and what is in it"""
    i = b.find(MARK, start)
    while i >= 4 and i + 4 < len(b):
        n = struct.unpack('>I', b[i - 4:i])[0]
        if n > 200: i = b.find(MARK, i + 1); continue
        size = dict(fields(b[i:i + n]))[3]
        end = i + n + size
        if end > len(b): return
        yield i - 4, end, b[i + n:end]
        i = end + 4


def opened(blob):
    f = dict(fields(blob))
    return zlib.decompress(f[3]) if 3 in f else f[1]


def kind(at):
    """whether the first block after a place holds nodes, ways or relations"""
    for _, _, blob in blocks(get(at, at + (8 << 20))):
        for k, v in fields(opened(blob)):
            if k == 2:
                g = {k for k, _ in fields(v)}
                return 'r' if 4 in g else 'w' if 3 in g else 'n'


def scan(at):
    size = int(requests.head(PLANET, timeout=60).headers["content-length"])
    b = get(at, min(size, at + STEP + (20 << 20)))
    out = []
    for s, e, blob in blocks(b):
        if s >= STEP: break
        t = opened(blob)
        if b'Brighton' in t and b'bus' in t: out.append((at + s, b[s:e]))
    return out


def read(path):
    """the bus routes that use at least eight of the map's roads"""
    ours = {q['record_id'][1:].split('@')[0] for r in pq.read_table(RAW / 'segment.parquet')['sources'].to_pylist() for q in r if (q['record_id'] or '')[:1] == 'w'}
    out = []
    for r in osmium.FileProcessor(str(path), osmium.osm.RELATION).with_filter(osmium.filter.TagFilter(('route', 'bus'))):
        t = dict(r.tags)
        ways = [str(m.ref) for m in r.members if m.type == 'w' and m.role in ('', 'forward', 'backward')]
        if t.get('type') != 'route' or not t.get('ref') or sum(w in ours for w in ways) < 8: continue
        out.append(dict(id=r.id, number=t['ref'], name=t.get('name', ''), to=t.get('to', ''), who=t.get('operator', ''), seen=str(r.timestamp)[:10],
                        ways=ways, stops=[str(m.ref) for m in r.members if m.type == 'n']))
    return out


if __name__ == '__main__':
    size = int(requests.head(PLANET, timeout=60).headers['content-length'])
    lo, hi = size // 2, size
    while hi - lo > STEP:
        mid = (lo + hi) // 2
        if kind(mid) == 'r': hi = mid
        else: lo = mid
    print('relations are the last', round((size - lo) / 1e9, 2), 'GB', flush=True)
    first = get(0, 1 << 20)
    n = struct.unpack('>I', first[:4])[0]
    head = first[:4 + n + dict(fields(first[4:4 + n]))[3]]
    with cf.ProcessPoolExecutor(8) as p: kept = sorted(sum(p.map(scan, range(lo, size, STEP)), []))
    RAW.mkdir(exist_ok=True)
    (RAW / 'buses.osm.pbf').write_bytes(head + b''.join(b for _, b in kept))
    print(len(kept), 'blocks kept')
    got = read(RAW / 'buses.osm.pbf')
    (RAW / 'buses.json').write_text(json.dumps(got, ensure_ascii=False))
    print(len(got), 'routes, one for each direction and variant')
