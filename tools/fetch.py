"""Download the real roads, buildings, water, trees and piers of Brighton and Hove.

They come from Overture Maps, which republishes OpenStreetMap (and fills gaps from other open sources).
Only the parts of its files that cover the box below are read. Heights of the ground come from AWS Terrain Tiles.

    pip install pyarrow requests numpy shapely pillow
    python tools/fetch.py        writes raw/, which git ignores. Then run tools/build.py
"""
import concurrent.futures as cf, io, math, pathlib, re, sys, requests
import pyarrow as pa, pyarrow.parquet as pq, pyarrow.compute as pc
from PIL import Image

RELEASE = '2026-12-16.0'
BUCKET = 'https://overturemaps-us-west-2.s3.amazonaws.com'
W, S, E, N = -0.232, 50.796, -0.082, 50.866
RAW = pathlib.Path(__file__).parent.parent / 'raw'
KINDS = ['buildings/type=building', 'transportation/type=segment', 'base/type=water', 'base/type=land',
         'base/type=land_use', 'base/type=infrastructure', 'places/type=place']
web = requests.Session()


class Remote(io.RawIOBase):
    """a file on the web, of which only the asked for parts are read"""
    def __init__(self, url, size):
        self.url, self.n, self.at = url, size, 0
    def readable(self): return True
    def seekable(self): return True
    def tell(self): return self.at
    def seek(self, o, how=0):
        self.at = o + (0, self.at, self.n)[how]
        return self.at
    def read(self, n=-1):
        if n is None or n < 0: n = self.n - self.at
        if not n: return b''
        for attempt in range(4):
            r = web.get(self.url, headers={'Range': f'bytes={self.at}-{self.at + n - 1}'}, timeout=120)
            if r.status_code == 206: break
        r.raise_for_status()
        self.at += len(r.content)
        return r.content


def files(kind):
    token = ''
    while True:
        x = web.get(BUCKET, params={'list-type': 2, 'prefix': f'release/{RELEASE}/theme={kind}/',
                                    **({'continuation-token': token} if token else {})}, timeout=60).text
        yield from ((k, int(n)) for k, n in re.findall(r'<Key>([^<]*)</Key>.*?<Size>(\d+)</Size>', x))
        t = re.search(r'<NextContinuationToken>([^<]*)', x)
        if not t: return
        token = t[1]


def part(key, size):
    f = pq.ParquetFile(Remote(f'{BUCKET}/{key}', size))
    m = f.metadata
    col = {m.schema.column(i).path: i for i in range(m.num_columns)}
    lo = lambda g, c: m.row_group(g).column(col[f'bbox.{c}']).statistics.min
    hi = lambda g, c: m.row_group(g).column(col[f'bbox.{c}']).statistics.max
    want = [g for g in range(m.num_row_groups)
            if lo(g, 'xmin') < E and hi(g, 'xmax') > W and lo(g, 'ymin') < N and hi(g, 'ymax') > S]
    if not want: return None
    t = f.read_row_groups(want)
    b = t['bbox'].combine_chunks()
    q = lambda c: b.field(c)
    return t.filter(pc.and_(pc.and_(pc.less(q('xmin'), E), pc.greater(q('xmax'), W)),
                            pc.and_(pc.less(q('ymin'), N), pc.greater(q('ymax'), S))))


def ground(z=14):
    x = lambda lon: (lon + 180) / 360 * 2 ** z
    y = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** z
    x0, x1, y0, y1 = int(x(W)), int(x(E)), int(y(N)), int(y(S))
    sheet = Image.new('RGB', ((x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256))
    for i in range(x0, x1 + 1):
        for j in range(y0, y1 + 1):
            r = web.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{i}/{j}.png', timeout=60)
            r.raise_for_status()
            sheet.paste(Image.open(io.BytesIO(r.content)).convert('RGB'), ((i - x0) * 256, (j - y0) * 256))
    sheet.save(RAW / f'ground_{z}_{x0}_{y0}.png')
    print('ground', sheet.size)


if __name__ == '__main__':
    RAW.mkdir(exist_ok=True)
    ground()
    for kind in sys.argv[1:] or KINDS:
        with cf.ThreadPoolExecutor(12) as p:
            got = [t for t in p.map(lambda a: part(*a), files(kind)) if t is not None and len(t)]
        t = pa.concat_tables(got, promote_options='default')
        pq.write_table(t, RAW / (kind.split('=')[1] + '.parquet'))
        print(kind, len(t))
