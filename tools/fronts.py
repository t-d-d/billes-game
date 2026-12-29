"""What each house looks like from the street, for those that have been looked at one by one in a sweep. Run after tools/build.py and
tools/kinds.py, every time: it puts tools/fronts.csv into data/city.bin and leaves the rest as it is.

One line a house. It is found by the middle of its outline, so a new map keeps what was read.
  wall     its colour, or brick (red) or stock (yellow brown brick)
  windows  c2r: a bay with sloping sides, two storeys high, on the right as you face it. r is a round one, u one that is only upstairs,
           f2 flat with two windows side by side, k a wall with none
  door     a letter from DOORS, or ? where a car or a hedge was in the way. It is on the side away from the bay
  more     d rooms in the roof, g a gable, f a flat roof, s a shop, b an iron balcony on the first floor
  eaves    metres from the pavement

    python tools/fronts.py        needs only numpy
"""
import csv, gzip, json, pathlib
import numpy as np

HERE = pathlib.Path(__file__).parent.parent
DOORS = 'WCMGHDKSbBNTQgEFyYoOpPlLrnutzea'  # no more than 31
NEW = ['frontWall', 'frontMade', 'frontDoor', 'frontHigh']


def pack(rows, mid):
    """four numbers for each building, all 0 for one that nobody has looked at"""
    n = len(mid)
    wall, made, door, high = np.zeros(n, '<u2'), np.zeros(n, '<u2'), np.zeros(n, 'u1'), np.zeros(n, 'u1')
    lost = 0
    for r in rows:
        d = np.hypot(*(mid - [float(r['x']), float(r['z'])]).T)
        b = int(d.argmin())
        if d[b] > 1.5 or high[b]: lost += 1; continue
        kind, w = 'kfcr'.index(r['windows'][0]), r['windows'][1:]
        up, side = 'u' in w, 2 if w.endswith('r') else 1 if w.endswith('l') else 0
        count = int(next((c for c in w if c.isdigit()), 0))
        c = r['wall']
        if c[0] == '#': v = [int(c[i:i + 2], 16) for i in (1, 3, 5)]; wall[b] = (v[0] >> 3) << 11 | (v[1] >> 2) << 5 | v[2] >> 3
        else: wall[b] = ['brick', 'stock'].index(c)
        # bits: 0 kind, 2 how many, 5 only upstairs, 6 side, 8 storeys, 11 brick, 12 rooms in the roof, 13 gable, 14 flat roof, 15 shop
        made[b] = kind | count << 2 | up << 5 | side << 6 | int(r['storeys']) << 8 | (c[0] != '#') << 11 | sum((k in r['more']) << 12 + i for i, k in enumerate('dgfs'))
        door[b] = (0 if r['door'] == '?' else DOORS.index(r['door']) + 1) | ('b' in r['more']) << 5
        high[b] = round(float(r['eaves']) * 4)
    return dict(zip(NEW, (wall, made, door, high))), lost


if __name__ == '__main__':
    raw = gzip.decompress((HERE / 'data/city.bin').read_bytes())
    n = 4 + int.from_bytes(raw[:4], 'little')
    head = json.loads(raw[4:n])
    A = [(k, t, np.frombuffer(raw, t if t[-1] == '1' else '<' + t, c, n + o)) for k, t, o, c in head['arrays'] if k not in NEW]
    get = {k: a for k, _, a in A}
    at, P = np.r_[0, np.cumsum(get['buildLen'])].astype(int), get['buildPts'].reshape(-1, 2) / head['unit']
    mid = np.add.reduceat(P, at[:-1], 0) / get['buildLen'][:, None]
    rows = list(csv.DictReader(open(HERE / 'tools/fronts.csv')))
    new, lost = pack(rows, mid)
    A += [(k, 'u2' if a.itemsize == 2 else 'u1', a) for k, a in new.items()]
    body, head['arrays'] = b'', []
    for k, t, a in sorted(A, key=lambda a: a[1] == 'u1'):
        head['arrays'].append([k, t, len(body), len(a)])
        body += a.tobytes()
    h = json.dumps(head, separators=(',', ':'), ensure_ascii=False).encode()
    h += b' ' * (-len(h) % 4)
    (HERE / 'data/city.bin').write_bytes(gzip.compress(len(h).to_bytes(4, 'little') + h + body, 9, mtime=0))
    print(len(rows), 'fronts,', lost, 'not found on the map')
