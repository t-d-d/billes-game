#!/usr/bin/env python3
"""Builds the people and the rider (data/rider.bin, data/people.bin and data/people/*.webp) from MakeHuman's bodies, clothes, hair and skins.

All of it is CC0 1.0 (see data/LICENSES.md). Get the npm package ara3d-data 1.4.0, unpack it, then:
    python3 -I tools/people.py path/to/package/assets data
Needs numpy, scipy, pillow and meshoptimizer. The browser gets few triangles, one picture for each person, and only the skin that
the clothes leave free."""
import gzip, json, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
import ctypes as C
import meshoptimizer as mo
from meshoptimizer._loader import lib
# this version of the binding leaves out one argument, the list of corners to keep
u, f, z = C.POINTER(C.c_uint), C.POINTER(C.c_float), C.c_size_t
lib.meshopt_simplifyWithAttributes.argtypes = [u, u, z, f, z, z, f, z, f, z, C.POINTER(C.c_ubyte), z, C.c_float, C.c_uint, f]

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None


def pack(f):
    b = open(os.path.join(SRC, f), 'rb').read()
    if b[:2] == b'\x1f\x8b': b = gzip.decompress(b)
    n = struct.unpack('<I', b[4:8])[0]
    h, d = json.loads(b[8:8 + n]), b[8 + n:]
    T = {'Float32Array': 'f4', 'Uint32Array': 'u4', 'Uint16Array': 'u2', 'Int16Array': 'i2', 'Uint8Array': 'u1'}
    return h['meta'], {a['name']: np.frombuffer(d, T[a['type']], a['length'], a['offset']) for a in h['arrays']}


CAT = json.load(open(os.path.join(SRC, 'catalog.json')))
BM, B = pack('base.pack')
TM, T = pack('targets.pack')
item = lambda kind, i: next(o for o in CAT[kind] if o['id'] == i)

# the bones the game uses, and which of MakeHuman's 163 go with each
BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'clavL', 'clavR', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'fingL', 'fingR', 'tipL', 'tipR', 'thumbL', 'thumbR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR', 'toeL', 'toeR']
PARENT = [-1, 0, 1, 2, 3, 2, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 11, 12, 0, 0, 19, 20, 21, 22, 23, 24]
HEAD = {'hips': 'root', 'spine': 'spine04', 'chest': 'spine02', 'neck': 'neck01', 'head': 'head', 'clav': 'clavicle', 'arm': 'upperarm01', 'fore': 'lowerarm01', 'hand': 'wrist', 'fing': 'finger3-1', 'tip': 'finger3-2', 'thumb': 'finger1-1', 'leg': 'upperleg01', 'shin': 'lowerleg01', 'foot': 'foot', 'toe': 'toe2-1'}


def group(n):
    s = n[-1] if n.endswith(('.L', '.R')) else ''
    b = n[:-2] if s else n
    for k, l in (('hips', ['root', 'pelvis', 'spine05']), ('spine', ['spine04', 'spine03']), ('chest', ['spine02', 'spine01', 'breast']), ('neck', ['neck'])):
        if any(b.startswith(q) for q in l): return BONES.index(k)
    for k, l in (('clav', ['clavicle', 'shoulder']), ('arm', ['upperarm']), ('fore', ['lowerarm']), ('hand', ['wrist', 'metacarpal']), ('thumb', ['finger1']), ('leg', ['upperleg']), ('shin', ['lowerleg']), ('foot', ['foot']), ('toe', ['toe'])):
        if any(b.startswith(q) for q in l): return BONES.index(k + s)
    if b.startswith('finger'): return BONES.index(('fing' if b.endswith('-1') else 'tip') + s)
    return BONES.index('head')


GROUP = np.array([group(b['name']) for b in BM['bones']])
NV = BM['vertexCount']
W0 = np.zeros((NV, len(BONES)), 'f4')
np.add.at(W0, (np.repeat(np.arange(NV), np.diff(B['wOff'])), GROUP[B['wBone']]), B['wVal'])


f = B['faceVerts'].reshape(-1, 4); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); e = np.concatenate([e, e[:, ::-1]])
EDGES = e, np.maximum(np.bincount(e[:, 0], minlength=NV), 1)[:, None]


def gentle(W, times=14):
    e, n = EDGES
    much = np.clip(W[:, [BONES.index(b) for b in ('clavL', 'clavR', 'armL', 'armR', 'chest', 'spine')]].sum(1) * 1.5 - 0.5, 0, 1)[:, None]; W = W.copy()
    for _ in range(times):
        q = np.zeros_like(W); np.add.at(q, e[:, 0], W[e[:, 1]]); W += (q / n - W) * much * 0.7
    return W


def target(name, k, P):
    o, n, s = TM['targets'][name]
    d = [np.cumsum((T[a + 'lo'][o:o + n].astype('i8') | (T[a + 'hi'][o:o + n].astype('i8') << 8))).astype('i2') for a in 'xyz']
    P[T['idx'][o:o + n]] += np.stack(d, 1) * s * k


def body(sex, race='caucasian', age=0.0, weight=0.0, muscle=0.0, tall=0.0, broad=0.0, face=()):
    """age, weight, muscle and height run from -1 to 1; age 0 is young, 1 is old"""
    P = B['positions'].reshape(-1, 3).astype('f8').copy()
    for a, k in (('young', 1 - max(0, age)), ('old', max(0, age))):
        if k <= 0: continue
        target(f'macrodetails/{race}-{sex}-{a}', k, P)
        for m, km in (('averagemuscle', 1 - abs(muscle)), ('maxmuscle' if muscle > 0 else 'minmuscle', abs(muscle))):
            for w, kw in (('averageweight', 1 - abs(weight)), ('maxweight' if weight > 0 else 'minweight', abs(weight))):
                if km * kw <= 0: continue
                target(f'macrodetails/universal-{sex}-{a}-{m}-{w}', k * km * kw, P)
                if tall: target(f'macrodetails/height/{sex}-{a}-{m}-{w}-{"max" if tall > 0 else "min"}height', k * km * kw * abs(tall), P)
                target(f'macrodetails/proportions/{sex}-{a}-{m}-{w}-idealproportions', k * km * kw * 0.5, P)
    for n, k in face: target(n, k, P)
    # a few corners in the package's shapes are far off: they go where the ones around them go
    D = P - B['positions'].reshape(-1, 3); e, n = EDGES
    for _ in range(12):
        q = np.zeros_like(D); np.add.at(q, e[:, 0], D[e[:, 1]]); q /= n; far = np.linalg.norm(D - q, axis=1); bad = far > 0.05
        # the worst of a group first: those around it only look wrong because of it
        w = np.zeros(NV); np.maximum.at(w, e[:, 0], far[e[:, 1]]); bad &= far >= w * 0.8; D[bad] = q[bad]
    P = B['positions'].reshape(-1, 3) + D
    if broad:  # wider shoulders, and thicker arms than the package goes to
        x, y = abs(P[:, 0]), P[:, 1]; P[:, 0] += np.sign(P[:, 0]) * broad * 0.26 * soft(x, 0.3, 1.5) * soft(y, 1.8, 4.4) * (1 - soft(y, 5.9, 6.3) * (x < 1))
        f = B['faceVerts'].reshape(-1, 4); n = np.zeros_like(P); c = np.cross(P[f[:, 2]] - P[f[:, 0]], P[f[:, 3]] - P[f[:, 1]])
        for i in range(4): np.add.at(n, f[:, i], c)
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        k = sum(W0[:, BONES.index(b + s)] * m for s in 'LR' for b, m in (('arm', 0.17), ('fore', 0.11), ('clav', 0.09))); e, m = EDGES
        for _ in range(4): q = np.zeros(NV); np.add.at(q, e[:, 0], k[e[:, 1]]); k = q / m[:, 0]
        P += n * (k * broad)[:, None]
    return P


def fit(f, P, drop=None):
    """a piece of clothing or hair on this body: corners, faces (four corners each) and how it bends"""
    m, a = pack(f)
    R, w = a['refs'].reshape(-1, 3), a['weights'].reshape(-1, 3)
    s = np.array([abs(P[q[0], i] - P[q[1], i]) / q[2] if q else 1 for i, q in enumerate(m['scale'])])
    p = (P[R] * w[..., None]).sum(1) + a['offsets'].reshape(-1, 3) * s
    ww = (W0[R] * np.clip(w, 0, 1)[..., None]).sum(1)
    if drop is not None: drop[a['deleteVerts']] = True
    fv, fu = quads(a)
    return dict(p=p, w=ww / np.maximum(ww.sum(1, keepdims=True), 1e-6), fv=fv, fu=fu, uv=a['uvs'].reshape(-1, 2).astype('f8'))


def quads(a):
    if 'faceSizes' not in a: return a['faceVerts'].reshape(-1, 4), a['faceUVs'].reshape(-1, 4)
    v, u, at = [], [], 0
    for n in a['faceSizes'].tolist():
        q, t = a['faceVerts'][at:at + n], a['faceUVs'][at:at + n]
        for i in range(1, n - 1, 2): v.append([q[0], q[i], q[i + 1], q[min(i + 2, n - 1)]]); u.append([t[0], t[i], t[i + 1], t[min(i + 2, n - 1)]])
        at += n
    return np.array(v), np.array(u)


def tris(o):
    """three-cornered faces, with a corner for each place on the picture"""
    f = np.concatenate([o['fv'][:, [0, 1, 2]], o['fv'][:, [0, 2, 3]]]); u = np.concatenate([o['fu'][:, [0, 1, 2]], o['fu'][:, [0, 2, 3]]])
    ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])
    f, u = f[ok], u[ok]
    # smooth normals over the whole piece
    n = np.zeros_like(o['p']); c = np.cross(o['p'][f[:, 1]] - o['p'][f[:, 0]], o['p'][f[:, 2]] - o['p'][f[:, 0]])
    for i in range(3): np.add.at(n, f[:, i], c)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    key, ix = np.unique(np.stack([f.ravel(), u.ravel()], 1), axis=0, return_inverse=True)
    return dict(p=o['p'][key[:, 0]], n=n[key[:, 0]], w=o['w'][key[:, 0]], uv=o['uv'][key[:, 1]], v=key[:, 0], ix=ix.reshape(-1, 3))


def islands(t):
    r = np.arange(len(t['p']))
    # corners at one place of the picture belong together
    _, same = np.unique(np.round(t['uv'] * 8192), axis=0, return_inverse=True)
    for _ in range(400):
        q = r.copy()
        for a, b in ((0, 1), (1, 2), (2, 0)):
            np.minimum.at(q, t['ix'][:, a], r[t['ix'][:, b]]); np.minimum.at(q, t['ix'][:, b], r[t['ix'][:, a]])
        g = np.full(same.max() + 1, 1 << 30); np.minimum.at(g, same.ravel(), q); q = g[same.ravel()]
        if (q == r).all(): break
        r = q
    return r


SCALE = 0.1  # MakeHuman works in decimetres


def picture(f, size=None):
    im = Image.open(os.path.join(SRC, 'textures', f)).convert('RGBA')
    return im


def crease(im, f, k=0.9):
    """draws the folds of a normal map into the picture, as if lit from above"""
    n = np.asarray(Image.open(os.path.join(SRC, 'textures', f)).convert('RGB').resize(im.size), 'f4') / 127.5 - 1
    a = np.asarray(im, 'f4').copy()
    up = n[..., 1] * 0.8 + n[..., 0] * 0.25
    wide = np.asarray(Image.fromarray(np.uint8(np.clip(n[..., 2], 0, 1) * 255)).filter(ImageFilter.GaussianBlur(5)), 'f4') / 255
    a[..., :3] *= np.clip(1 + up[..., None] * k, 0.35, 1.7) * (0.55 + 0.45 * np.clip(wide[..., None] * 1.05, 0, 1))
    return Image.fromarray(np.uint8(np.clip(a, 0, 255)))


def rumple(im, k=1.0, seed=3, along=(1.0, 0.35)):
    """soft folds for plain cloth: long ridges that run into each other. Gives the picture and its normal map"""
    r = np.random.default_rng(seed); W, H = im.size; h = np.zeros((H, W), 'f4')
    for cells, much in ((7, 1.0), (13, 0.7), (27, 0.35)):
        for turn_ in (0.45, -0.6, 0.1):
            y, x = np.mgrid[0:H, 0:W].astype('f4') / W; c, s = np.cos(turn_), np.sin(turn_)
            u, v = (x * c + y * s) * cells * along[1], (-x * s + y * c) * cells * along[0]
            g = r.random((64, 64)).astype('f4'); i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
            q = lambda di, dj: g[(j + dj) % 64, (i + di) % 64]
            n = (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b
            h += much * (1 - np.abs(n * 2 - 1)) ** 2 / cells * 7
    gy, gx = np.gradient(h); e = W / 7 * k
    nx, ny = -gx * e, gy * e
    a = np.asarray(im, 'f4').copy(); a[..., :3] *= np.clip(1 + ny * 0.34 + nx * 0.1, 0.45, 1.6)[..., None] * (0.8 + 0.12 * h)[..., None]
    l = np.sqrt(nx * nx + ny * ny + 4); nm = np.stack([nx / l, ny / l, 2 / l, np.ones_like(l)], -1) * 127.5 + 127.5
    return Image.fromarray(np.uint8(np.clip(a, 0, 255))), Image.fromarray(np.uint8(np.clip(nm, 0, 255)))


def arrange(parts, W, H, gap=3):
    """puts every used piece of every picture on one sheet"""
    pieces = []
    for pi, t in enumerate(parts):
        isl = islands(t)
        for g in np.unique(isl[t['ix'][:, 0]]):
            v = np.where(isl == g)[0]; f = t['ix'][isl[t['ix'][:, 0]] == g]
            lo, hi = t['uv'][v].min(0), t['uv'][v].max(0)
            area = np.linalg.norm(np.cross(t['p'][f[:, 1]] - t['p'][f[:, 0]], t['p'][f[:, 2]] - t['p'][f[:, 0]]), axis=1).sum() / 2
            e = t['uv'][f]; ua = abs((e[:, 1, 0] - e[:, 0, 0]) * (e[:, 2, 1] - e[:, 0, 1]) - (e[:, 1, 1] - e[:, 0, 1]) * (e[:, 2, 0] - e[:, 0, 0])).sum() / 2
            k = np.sqrt(area / max(ua, 1e-9)) * t.get('fine', 1)
            pieces.append([pi, v, f, lo, hi, k])
    def shelf(s):
        # the largest first, each as high up on the sheet as it goes, beside or below the ones before it
        top = np.zeros(W, int); out = []
        size = [np.maximum(2, np.ceil((q[4] - q[3]) * q[5] * s)).astype(int) + gap * 2 for q in pieces]
        for i in sorted(range(len(pieces)), key=lambda i: -size[i][0] * size[i][1] - size[i].max() * 40):
            w, h = size[i]
            if w > W or h > H: return None
            y = np.lib.stride_tricks.sliding_window_view(top, w).max(1); x = int(y.argmin()); y = int(y[x])
            if y + h > H: return None
            top[x:x + w] = y + h; out.append((i, x, y, w, h))
        return out
    a, b = 1, 4000
    for _ in range(24):
        m = (a + b) / 2
        if shelf(m): a = m
        else: b = m
    return pieces, shelf(a)


def paint(parts, pieces, spots, W, H, key='im', back=(90, 84, 78, 0)):
    sheet = Image.new('RGBA', (W, H), back)
    done = {}
    for i, x, y, w, h in spots:
        pi, v, f, lo, hi, k = pieces[i]; t = parts[pi]; im = (t.get(key + '1') if t['zone'][v[0]] == 1 else None) or t.get(key)
        if im is None: continue
        iw, ih = im.size; g = 3
        # only what lies under the faces: the rest of a skin is never published
        box = np.array([lo[0] * iw, (1 - hi[1]) * ih, hi[0] * iw, (1 - lo[1]) * ih]); sx, sy = (box[2] - box[0]) / (w - 2 * g), (box[3] - box[1]) / (h - 2 * g)
        big = (box[0] - g * sx, box[1] - g * sy, box[2] + g * sx, box[3] + g * sy)
        cut = im.transform((w, h), Image.EXTENT, big, Image.BICUBIC) if max(sx, sy) <= 1.2 else im.crop([int(np.floor(q)) for q in big[:2]] + [int(np.ceil(q)) for q in big[2:]]).resize((w, h), Image.LANCZOS)
        mask = Image.new('L', (w * 2, h * 2), 0); d = ImageDraw.Draw(mask)
        for tr in t['uv'][f]: d.polygon([(((q[0] - lo[0]) * iw / sx + g) * 2, (((hi[1] - q[1]) * ih) / sy + g) * 2) for q in tr], fill=255)
        mask = mask.filter(ImageFilter.MaxFilter(9)).resize((w, h))
        if not t.get('holes'):
            flat = cut.convert('RGB'); flat.putalpha(255); cut = flat
        sheet.paste(cut, (x, y), mask)
        if i in done: continue
        done[i] = 1
        if key == 'im': t['new'][v] = np.stack([(x + g + (t['uv'][v, 0] - lo[0]) * iw / sx) / W, 1 - (y + g + (hi[1] - t['uv'][v, 1]) * ih / sy) / H], 1)
    return sheet


def places(parts, W, H):
    """for each dot of the sheet: where on the body it is, and which part it belongs to (-1: none)"""
    at, who = np.zeros((H, W, 5), 'f4'), np.full((H, W), -1)
    for k, t in enumerate(parts):
        if t['name'] in ('hair', 'cap'): continue
        p = np.concatenate([t['p'], t.get('dent', np.zeros((len(t['p']), 2)))], 1)
        for f in t['ix']:
            q = np.stack([t['new'][f, 0] * W - 0.5, (1 - t['new'][f, 1]) * H - 0.5], 1); lo, hi = np.maximum(np.floor(q.min(0)).astype(int), 0), np.ceil(q.max(0)).astype(int) + 1
            x, y = np.meshgrid(np.arange(lo[0], min(hi[0], W)), np.arange(lo[1], min(hi[1], H))); (a, b, c) = q
            d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(d) < 1e-9: continue
            v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d; w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; u = 1 - v - w
            on = (u > -0.05) & (v > -0.05) & (w > -0.05)
            at[y[on], x[on]] = u[on, None] * p[f[0]] + v[on, None] * p[f[1]] + w[on, None] * p[f[2]]; who[y[on], x[on]] = k
    for _ in range(4):  # a little beyond the edges
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            a, b = np.roll(at, (dy, dx), (0, 1)), np.roll(who, (dy, dx), (0, 1)); on = (who < 0) & (b >= 0); at[on], who[on] = a[on], b[on]
    return at[..., :3], who, [t['name'] for t in parts], at[..., 3:]


def soft(x, a, b): q = np.clip((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q)


class Vest:
    """A tight vest with bare arms, white shorts that show above the jeans, a belt, wide jeans and hair cut very short.
    None of these exist as clothes in the package, so they are drawn onto the body and stand out from it a little."""
    def __init__(s, P, cloth):
        J = lambda b: P[BM['joints'][b + '____head']].mean(0)
        s.eyes = fit(CAT['eyeMesh'], P)['p'].mean(0) * [0, 1, 1]; s.neck, s.arm, s.waist, s.hip, s.head = J('neck01'), J('upperarm01.L'), J('spine04'), J('upperleg01.L'), J('head')
        p = cloth['p']; q = np.unique(cloth['fv']); s.mid = s.hip[2]
        s.top = np.full(48, s.hip[1] + 0.9); s.hair = fit(item('hair', 'short04')['file'], P)['p']
    def angle(s, p): return (np.arctan2(p[..., 0], p[..., 2] - s.mid) / (2 * np.pi) * 48) % 48
    def rim(s, p): return np.interp(s.angle(p), np.arange(49), np.append(s.top, s.top[0]))
    def under(s, P): return P[:, 1] < s.hip[1] + 0.35  # skin that the jeans hide
    def hem(s, p): a = s.angle(p) / 48 * 2 * np.pi; return s.rim(p) + 0.62 + 0.09 * np.sin(a * 3 + 1) + 0.05 * np.sin(a * 7) - 0.12 * np.cos(a)
    def vest(s, p):
        """above nought where the vest is: how far inside its edge"""
        x, y, z = abs(p[..., 0]), p[..., 1], p[..., 2] - s.arm[2]
        side = s.arm[0]; high = s.arm[1]
        # the armholes: the edge runs down from the shoulder and out to the side below the arm
        edge = side - 0.42 + np.clip((high - 0.55 - y) / 0.9, 0, 1) ** 1.6 * 1.6; edge = np.minimum(edge, side + 0.3)
        # the neck: a deep round cut in front, less behind
        low = np.where(z > 0, 0.6, 0.3) ; n = 1 - np.sqrt((x / 0.95) ** 2 + (np.minimum(0, y - high - 0.5) / (low + 0.35)) ** 2)
        return np.minimum(np.minimum(edge - x, -n * 0.8), y - s.hem(p))
    def move(s, t):
        p, n = t['p'], t['n']
        if t['name'] == 'cloth':
            use = np.unique(t['ix']); a = np.round(s.angle(p[use])).astype(int) % 48; s.top = np.array([max([p[use][np.minimum(abs(a - k), 48 - abs(a - k)) <= 2][:, 1].max(initial=-99)]) for k in range(48)])
            leg = 1 - soft(p[:, 1], s.hip[1] - 1.6, s.hip[1] + 0.2); t['p'] = p + n * (leg * 0.16 + 0.03 + 0.03 * soft(p[:, 1], s.rim(p) - 0.4, s.rim(p) - 0.32))[:, None]
        if t['name'] in ('face', 'scalp'): t['p'] = p + n * (0.045 * soft(-s.crop(p), -0.35, -0.1) * soft(p[:, 1], s.eyes[1] - 0.3, s.eyes[1] + 0.2))[:, None]
    def late(s, t):
        if t['name'] != 'skin': return
        p, n = t['p'], t['n']; body = abs(p[:, 0]) < s.arm[0] + 0.9
        h = p[:, 1] - s.hem(p); v = soft(s.vest(p), -0.05, 0.12); w = (h < 0.05) * soft(p[:, 1], s.hip[1], s.hip[1] + 0.3)
        t['p'] = p + n * (body * (v * (0.07 + 0.1 * (1 - soft(h, 0, 1.1))) + w * 0.12))[:, None]
    def crop(s, p):
        """how far from the hair of the package: near it the head has stubble"""
        q = p.reshape(-1, 3); return np.concatenate([np.sqrt(((q[i:i + 2000, None] - s.hair[None]) ** 2).sum(-1)).min(1) for i in range(0, len(q), 2000)]).reshape(p.shape[:-1])
    def hairy(s, p):
        """how much hair grows here, from 0 to 1: not on the forehead, the cheeks and the ears"""
        e = s.eyes; x, y, z = abs(p[..., 0]), p[..., 1], p[..., 2]; lift = 0.35 * soft(y, e[1] + 0.1, e[1] + 0.62)
        c = s.crop(p); k = np.where(z < e[2] - 1.3, 1 - soft(c, 0.3, 0.75), 1 - soft(c, 0.14, 0.3)) * np.where(y > e[1] + 0.74, 1, 1 - soft(z, e[2] - 0.94 + lift, e[2] - 0.84 + lift))
        k = k * np.where(z < e[2] - 1.3, soft(y, e[1] - 0.5, e[1] + 0.2), soft(y, e[1] - 0.42, e[1] - 0.2))  # it fades out down the neck
        return k * (1 - soft(x, 0.70, 0.76) * (y < s.head[1] + 0.75))
    def root(s, sheet, where):
        a = np.asarray(sheet).copy(); on = np.isin(where[1], [where[2].index('face'), where[2].index('scalp')]); a[on, 3] = (255 - 120 * s.thick[on]).astype('u1'); return Image.fromarray(a)
    def paint(s, sheet, bumps, where):
        at, who, names, _ = where; W, H = sheet.size; a = np.asarray(sheet, 'f4').copy()
        b = np.asarray(bumps, 'f4').copy(); r = np.random.default_rng(4); flat = np.asarray([128, 128, 255], 'f4')
        grain = np.asarray(Image.fromarray(np.uint8(r.integers(0, 255, (H, W)))).filter(ImageFilter.GaussianBlur(0.7)), 'f4')[..., None] / 127.5
        def over(k, colour, bump=None):
            k = k[..., None]; a[..., :3] = a[..., :3] * (1 - k) + np.clip(colour, 0, 255) * k
            if bump is not None: b[...] = b * (1 - k) + bump * k
        skin, jeans, face = (who == names.index('skin')), (who == names.index('cloth')), (who == names.index('face')) | (who == names.index('scalp'))
        a[skin | face, :3] = np.clip(a[skin | face, :3] * [1.38, 1.3, 1.25], 0, 235); a[jeans, :3] *= 0.74
        shoe = who == names.index('shoes'); a[shoe, :3] = (108 + 0.52 * a[shoe, :3].mean(1, keepdims=True)) * [1, 0.985, 0.95]
        body = skin & (abs(at[..., 0]) < s.arm[0] + 0.9) & (at[..., 1] < s.neck[1] + 0.5)
        # it hangs tight over the chest and gathers above the hem
        h = at[..., 1] - s.hem(at); ang = s.angle(at) / 48 * 2 * np.pi
        gather = 1 + 0.5 * np.sin(ang * 34 + 3 * np.sin(ang * 5))[..., None] * (1 - soft(h, 0, 0.7))[..., None] * 0.6
        v = s.vest(at); y = at[..., 1]
        # folds that run round the waist and up to the shoulders, worked out from the place on the body
        f = sum(m * (1 - abs(np.sin(y * k + np.sin(ang * q + e) * w + e * 2))) ** 3 for k, q, w, e, m in ((2.6, 2, 1.3, 0.4, 1), (4.1, 3, 0.9, 2.1, 0.8), (1.7, 5, 1.6, 4.0, 0.7)))[..., None] * (1 - 0.75 * soft(h, 1.2, 2.6))[..., None]
        shade = np.asarray([19, 20, 22], 'f4') * (0.85 + 0.35 * f) * (0.8 + 0.4 * grain) * gather
        rib = np.where((v < 0.13)[..., None], 1.25 - 0.5 * (abs(v - 0.13) < 0.025)[..., None], 1)  # a sewn edge
        white = body & (h < 0.08)
        over(np.where(body, np.exp(-np.clip(-v, 0, 9) / 0.09) * 0.45 * (h > -0.05), 0), a[..., :3] * 0.35)
        pleat = 0.86 + 0.14 * np.sin(ang * 60 + 2 * np.sin(ang * 9))[..., None]
        band = np.asarray([222, 220, 212], 'f4') * pleat * (0.62 + 0.38 * soft(-h, 0.0, 0.2))[..., None] * (0.9 + 0.1 * grain)
        over(white * 1.0, band, flat)
        over(np.where(body, soft(v, -0.012, 0.012), 0), shade * rib, flat)
        # the belt, with a buckle in front, loops, and the seams beside it
        d = s.rim(at) - at[..., 1]; on = jeans & (d < 0.4)
        belt = np.asarray([62, 36, 22], 'f4') * (0.75 + 0.5 * grain) * (1 - 0.45 * (abs(d - 0.2) > 0.165)[..., None])
        over(on * 1.0, belt, flat)
        x = at[..., 0]; front = at[..., 2] > s.mid
        over((on & front & (abs(x) < 0.27)) * 1.0, np.asarray([150, 146, 136], 'f4') * (1 - 0.6 * ((abs(x) < 0.17) & (abs(d - 0.2) < 0.1))[..., None]))
        for q in (0.75, 1.3): over((jeans & (d < 0.46) & (abs(abs(x) - q) < 0.05)) * 1.0, np.asarray([44, 58, 84], 'f4') * (0.8 + 0.4 * grain))
        # hair cut very short, thinner towards its edge
        k = np.zeros(who.shape, 'f4'); k[face] = s.hairy(at[face]); q = r.standard_normal((H, W)); q = gaussian_filter(q, 0.8); q /= q.std()
        s.thick = k = np.clip(k * (1 + 0.55 * (1 - k) * q), 0, 1); g = gaussian_filter(q, 0.6) * 1.6
        over(k * 0.95, np.asarray([30, 25, 23], 'f4') * np.clip(1 + 0.42 * g, 0.3, 2.2)[..., None])
        gy, gx = np.gradient(g); on = face & (k > 0.2); b[on] = np.stack([128 - gx * 60 * k, 128 + gy * 60 * k, np.full((H, W), 215.0)], -1)[on]
        q = np.full(who.shape, 9.0, 'f4'); q[face] = np.sqrt(((at[face][:, None] - s.brow[None]) ** 2).sum(-1)).min(1)
        over(np.where(face, (1 - soft(q, 0.02, 0.07)) * 0.75 * soft(at[..., 1], s.brow[:, 1].min() + 0.02, s.brow[:, 1].min() + 0.08), 0) * np.clip(0.55 + 0.45 * grain[..., 0], 0, 1), np.asarray([20, 14, 12], 'f4'))
        return Image.fromarray(np.uint8(np.clip(a, 0, 255))), Image.fromarray(np.uint8(np.clip(b, 0, 255)))


def dents(P):
    """how hollow the body is at each corner: small folds such as the lids and the lips, and wide ones such as the eye sockets"""
    e, m = EDGES; f = B['faceVerts'].reshape(-1, 4); n = np.zeros_like(P); c = np.cross(P[f[:, 2]] - P[f[:, 0]], P[f[:, 3]] - P[f[:, 1]])
    for i in range(4): np.add.at(n, f[:, i], c)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    def even(q, k):
        for _ in range(k): r = np.zeros_like(q); np.add.at(r, e[:, 0], q[e[:, 1]]); q = r / m
        return q
    return np.stack([((even(P, k) - P) * n).sum(1) for k in (2, 14)], 1)


def rims(parts, eyes):
    """the edges of the holes that the eyes and the mouth leave: three lists of pairs of places"""
    p = np.concatenate([t['p'][t['ix']] for t in parts]); q = np.round(p * 2000).astype('i8')
    _, k = np.unique(q.reshape(-1, 3), axis=0, return_inverse=True); k = k.reshape(-1, 3); at = np.zeros((k.max() + 1, 3)); at[k.ravel()] = p.reshape(-1, 3)
    e = np.sort(np.concatenate([k[:, [0, 1]], k[:, [1, 2]], k[:, [2, 0]]]), 1); e, n = np.unique(e, axis=0, return_counts=True); e = e[n == 1]
    r = np.arange(len(at))
    for _ in range(300):
        o = r.copy(); np.minimum.at(r, e[:, 0], r[e[:, 1]]); np.minimum.at(r, e[:, 1], r[e[:, 0]])
        if (o == r).all(): break
    out = [at[e[r[e[:, 0]] == g]] for g in np.unique(r[e[:, 0]])]
    return [o for o in out if len(o) > 7 and np.ptp(o.reshape(-1, 3), 0).max() < 1 and abs(o.reshape(-1, 3).mean(0) - eyes).max() < 0.9]


def cap(rim, deep=0.12):
    """something dark behind a hole, so that the sky never shows through the lips or beside an eye"""
    p = rim.reshape(-1, 3); mid = p.mean(0) - [0, 0, deep]; n = len(rim); q = np.concatenate([p, mid[None]])
    return dict(p=q, n=np.tile([0.0, 0, 1], (len(q), 1)), w=np.tile(np.eye(len(BONES))[BONES.index('head')], (len(q), 1)), uv=np.clip((q[:, :2] - mid[:2]) * 0.4 + 0.5, 0, 1), ix=np.array([[i * 2, i * 2 + 1, n * 2] for i in range(n)]), zone=np.zeros(len(q)), name='cap', fine=0.35, im=Image.new('RGBA', (32, 32), (46, 18, 15, 255)))


def dots(t, step=0.012):
    """places all over a piece of hair, with how much hair is there"""
    p, u = t['p'][t['ix']], t['uv'][t['ix']]; a = np.asarray(t['im'])[..., 3]; r = np.random.default_rng(1)
    n = np.clip(np.linalg.norm(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), axis=1) / 2 / step ** 2, 3, 400).astype(int); i = np.repeat(np.arange(len(p)), n); k = np.sqrt(r.random(len(i))); q = r.random(len(i)); w = np.stack([1 - k, k * (1 - q), k * q], 1)[..., None]
    uv = (u[i] * w).sum(1); return (p[i] * w).sum(1), a[np.clip(((1 - uv[:, 1]) * a.shape[0]).astype(int), 0, a.shape[0] - 1), np.clip((uv[:, 0] * a.shape[1]).astype(int), 0, a.shape[1] - 1)] / 255


def features(sheet, where, P, holes, sex, brow=None, hair=None, beard=0, bald=False, light=1, seed=1):
    """Paints what makes a face: shadow in the folds, lashes, brows, the root of the hair and a beard. Hair on the skin goes into the
    see-through channel (255 none, 135 full), because everybody has a colour of their own."""
    at, who, names, dent = where; H, W = who.shape; a = np.asarray(sheet, 'f4').copy(); r = np.random.default_rng(seed)
    noise = lambda b: (lambda q: (q - q.mean()) / q.std())(gaussian_filter(r.random((H, W)), b))
    skin = np.isin(who, [i for i, n in enumerate(names) if n in ('skin', 'face', 'scalp')]); head = np.isin(who, [i for i, n in enumerate(names) if n in ('face', 'scalp')]); p = at[head]
    if light != 1: a[skin, :3] = np.clip(a[skin, :3] * light, 0, 245)
    J = lambda b: P[BM['joints'][b + '____head']].mean(0)
    mouth = min(holes, key=lambda h: h[..., 1].mean()); eyes = [h for h in holes if h is not mouth]; m = mouth.reshape(-1, 3).mean(0); e = np.concatenate(eyes).reshape(-1, 3).mean(0)
    x, y, z = abs(p[:, 0]), p[:, 1], p[:, 2]
    # hollows are darker and redder, ridges a little lighter
    d = dent[head]; k = np.exp(-np.clip(d[:, 0], 0, 1) * 16 - np.clip(d[:, 1], 0, 1) * 3.2) * (1 + np.clip(-d[:, 0], 0, 0.02) * 4)
    c = a[head, :3] * np.clip(k, 0.35, 1.1)[:, None] ** np.array([0.85, 1.05, 1.1])
    # blood under the skin of the cheeks and the nose
    warm = np.exp(-(((x - 0.45) / 0.28) ** 2 + ((y - (e[1] * 0.5 + m[1] * 0.5)) / 0.22) ** 2)) * (z > e[2] - 0.6) + 0.8 * np.exp(-((x / 0.2) ** 2 + ((y - m[1] - 0.38) / 0.16) ** 2)) * (z > e[2])
    c *= 1 + warm[:, None] * np.array([0.05, -0.05, -0.045]) * min(1, c.mean() / 160); c *= (1 + noise(1.0)[head] * 0.012 + noise(4)[head] * 0.012)[:, None]
    along = lambda rim: (rim[:, None, 0] + (rim[:, None, 1] - rim[:, None, 0]) * np.linspace(0, 1, 12)[None, :, None]).reshape(-1, 3)
    for h in eyes:
        l = along(h); far, i = cKDTree(l).query(p); mid = l.mean(0); up = soft(l[i][:, 1] - mid[1], -0.02, 0.04); w = 0.024 if sex == 'female' else 0.016
        c *= (1 - (1 - soft(far, w * 0.5, w * 1.8)) * (0.25 + 0.6 * up))[:, None]; c *= (1 - 0.16 * np.exp(-(far / 0.1) ** 2))[:, None]
    far, _ = cKDTree(along(mouth)).query(p); c *= (1 - 0.6 * (1 - soft(far, 0.006, 0.03)))[:, None]; lip = far
    k = np.zeros(len(p))
    if brow is not None:
        q, h = dots(brow, 0.006); far, i = cKDTree(q).query(p, k=6); w = np.exp(-(far / 0.012) ** 2) + 1e-9; k = np.maximum(k, np.clip((h[i] * w).sum(1) / w.sum(1) * (1 - soft(far[:, 0], 0.03, 0.06)) * 1.9, 0, 1) * (0.88 + 0.12 * noise(0.6)[head].clip(-1, 1)))
    if hair is not None:
        q, h = dots(hair, 0.03); far, _ = cKDTree(q[h > 0.45]).query(p); front = z > e[2] - 0.45; edge = far + noise(1.0)[head] * np.where(front, 0.004, 0.012); k = np.maximum(k, (1 - soft(edge, np.where(front, 0.02, 0.07), np.where(front, 0.12, 0.17))) * np.where(front, 0.6, 1))
    if bald:  # only a band of short hair, from ear to ear round the back
        q = J('head'); band = (1 - soft(y, e[1] + 0.35, e[1] + 0.75)) * (1 - soft(z, e[2] - 1.15, e[2] - 0.8)) * soft(y, e[1] - 0.75, e[1] - 0.4); ear = soft(x, 0.74, 0.8) * (z > q[2] - 0.35) * (y < e[1] + 0.25); k = np.maximum(k, band * (1 - ear) * (0.72 + 0.12 * noise(0.8)[head]).clip(0, 1))
    if beard:
        lipy = m[1]; tache = soft(y, lipy + 0.03, lipy + 0.08) * (1 - soft(y, lipy + 0.2, lipy + 0.27)) * (1 - soft(x, 0.3, 0.46))
        line = lipy + 0.02 + 0.75 * soft(x, 0.38, 0.78); jaw = (1 - soft(y, line - 0.06, line + 0.05)) * soft(y, lipy - 0.95, lipy - 0.62) * soft(z, e[2] - 1.02, e[2] - 0.86) * (1 - soft(x, 0.74, 0.8) * (y > lipy + 0.1))
        k = np.maximum(k, np.maximum(tache, jaw) * soft(lip, 0.07, 0.13) * (z > e[2] - 1.1) * np.clip(beard * (1 + (0.3 - 0.2 * beard) * noise(0.55)[head]), 0, 1))
    a[head, :3] = c; a[head, 3] = 255 - 120 * np.clip(k, 0, 1); a[~head & skin, 3] = 255
    # the eyes: in the shade of the lid, less white, and with a gleam
    on = np.isin(who, [i for i, n in enumerate(names) if n == 'eyes']); q = at[on]
    if len(q):
        g = np.ones(len(q)); c = a[on, :3]; s = np.zeros(len(q), bool)
        for h in eyes:
            l = h.reshape(-1, 3); mid = l.mean(0); o = (q[:, 0] > 0) == (mid[0] > 0); s |= o & (np.hypot(q[:, 0] - mid[0] - 0.028, q[:, 1] - mid[1] - 0.026) < 0.0095)
            far, i = cKDTree(along(h)).query(q[:, :3]); up = soft(along(h)[i][:, 1] - mid[1], -0.02, 0.03); g[o] = (0.97 * (1 - np.exp(-(far / 0.045) ** 2) * (0.22 + 0.4 * up)))[o]
        c = c * g[:, None]; c[s] = 215; a[on, :3] = c
    return Image.fromarray(np.uint8(np.clip(a, 0, 255)))


def fewer(t, many):
    ix = t['ix'].astype('u4').ravel()
    if len(ix) // 3 <= many: return t['ix']
    p = t['p'].astype('f4').copy(order='C'); at = np.concatenate([t['n'], t['uv'] * 4, t['w'][:, :0]], 1).astype('f4').copy(order='C')
    out = np.zeros(len(ix), 'u4')
    n = mo.simplify_with_attributes(out, ix, p, at, np.array(([0.15] * 3 + [0.35] * 2) if t.get('sharp') else ([0.04] * 3 + [0.12] * 2), 'f4'), vertex_lock=t.get('keep') if many > 240 else None, options=0, target_index_count=int(many) * 3, target_error=0.5)
    f = out[:n].reshape(-1, 3)
    # drop the odd face that got pulled across a gap: large on the body, next to nothing on the picture
    c = lambda q: np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1)
    flat = c(np.concatenate([t['uv'], np.zeros((len(p), 1))], 1)[f]); big = c(t['p'][f]); k = np.median(big / np.maximum(flat, 1e-12))
    return f[big < np.maximum(flat, 1e-12) * k * 14]


def gather(parts, counts, zones=True):
    P, N, U, J, K, Z, I, o = [], [], [], [], [], [], [], 0
    for t, many in zip(parts, counts):
        if not many: continue
        ix = fewer(t, many)
        if t.get('shells'):  # the same skin again a little further out each time: the game leaves gaps in it, so that it looks like short hair
            g = ix[t['fuzz'][ix].max(1) > 0.05]
            for j in range(1, t['shells'] + 1):
                v, i = np.unique(g, return_inverse=True); w = t['w'][v]; q = np.argsort(-w, 1)[:, :4]; k = np.take_along_axis(w, q, 1); k /= k.sum(1, keepdims=True)
                P.append(t['p'][v] + t['n'][v] * (t['deep'] * j / t['shells'] * t['fuzz'][v])[:, None]); N.append(t['n'][v]); U.append(t['new'][v]); J.append(q); K.append(k); Z.append(np.full(len(v), 4.0 + j)); I.append(i.reshape(-1, 3) + o); o += len(v)
        v, ix = np.unique(ix, return_inverse=True); ix = ix.reshape(-1, 3)
        w = t['w'][v]; j = np.argsort(-w, 1)[:, :4]; k = np.take_along_axis(w, j, 1); k /= k.sum(1, keepdims=True)
        P.append(t['p'][v]); N.append(t['n'][v]); U.append(t['new'][v]); J.append(j); K.append(k); Z.append(t['zone'][v]); I.append(ix + o); o += len(v)
    return [np.concatenate(q) for q in (P, N, U, J, K, Z, I)]


blob, head = bytearray(), {'bones': BONES, 'parent': PARENT, 'people': []}


def store(a, kind):
    while len(blob) % 4: blob.append(0)
    r = [len(blob), a.size, kind]; blob.extend(a.astype(kind).tobytes()); return r


def make(name, sex, outfit, shoes, hair=None, skin='young_caucasian_male', eyes='brown', brow='eyebrow001', size=(1024, 512), beard=0, bald=False, light=1, top='solid', legs='diffuse', levels=(), bare=False, folds=0.9, normal=False, hairtex='dye', build={}, strip=False, stature=None, extra=None, rough=0, puff=1, cut=0.6, dress=None):
    if ONLY and name not in ONLY: return
    P = body(sex, **build); drop = np.zeros(NV, bool)
    parts = []
    O = item('outfits', outfit); cloth = fit(O['file'], P, drop); S = item('shoes', shoes); shoe = fit(S['file'], P, drop)
    fv, fu = B['faceVerts'].reshape(-1, 4), B['faceUVs'].reshape(-1, 4)
    if dress:
        # bare shoulders bend over a wider stretch than a sleeve
        global W0; keep = W0; W0 = gentle(W0); cloth['w'] = fit(O['file'], P)['w']; dress = dress(P, cloth); dress.brow = fit(item('eyebrows', brow)['file'], P)['p']; drop &= dress.under(P)
    see = ~drop[fv].all(1)
    if strip: see &= ~(W0[fv].mean(1)[:, 4] > 0.5)  # no head: it is inside a helmet
    sk = dict(p=P, w=W0 / W0.sum(1, keepdims=True), fv=fv[see], fu=fu[see], uv=B['uvs'].reshape(-1, 2).astype('f8'))
    t = tris(sk)
    M = item('skins', skin)['material']; t['im'] = picture(M['bare' if bare else 'diffuse']); t['zone'] = np.zeros(len(t['p']))
    face = t['w'][:, 4] > 0.5; t['dent'] = dents(P)[t['v']]
    if dress: W0 = keep
    parts.append(t); t['name'] = 'skin'; t['fine'] = 1.0
    # the face gets more of the picture than its size says
    if not strip:
        q = {k: v for k, v in t.items()}; f = face[t['ix']].all(1); q['ix'] = t['ix'][f]; t['ix'] = t['ix'][~f]; q['fine'] = 1.5; q['name'] = 'scalp'; parts.append(q)
        # not the inside of the mouth and behind the eyes: those have places of their own on the picture
        isl = islands(q); of = isl[q['ix'][:, 0]]; g, n = np.unique(of, return_counts=True); out = of != g[n.argmax()]
        # but what joins the neck stays
        near = np.isin(np.round(t['p'][q['ix']] * 1e4).view([('', 'f8')] * 3)[..., 0], np.unique(np.round(t['p'][np.unique(t['ix'])] * 1e4).view([('', 'f8')] * 3))).any(1)
        back = out & np.isin(of, np.unique(of[out & near])); t['ix'] = np.concatenate([t['ix'], q['ix'][back]]); q['ix'] = q['ix'][~out]
        # the front of the face is seen most, so it gets a place of its own, larger
        u = q['uv'][q['ix']].mean(1); on = (u[:, 0] > 0.755) & (abs(1 - u[:, 1] - 0.512) < 0.094); f = {k: v for k, v in q.items()}; f['ix'] = q['ix'][on]; q['ix'] = q['ix'][~on]; f['fine'] = 3.4; f['name'] = 'face'; parts.append(f)
        gaze = fit(CAT['eyeMesh'], P)['p'].mean(0); holes = rims([t, q, f], gaze)
    t = tris(cloth); m = O['material']; im, up = picture(m.get(legs) or m['diffuse']), picture(m.get(top) or m['diffuse'])
    isl = islands(t); z = np.zeros(len(isl)); hip = P[BM['joints']['upperleg01.L____head']].mean(0)[1]
    for g in np.unique(isl): v = isl == g; z[v] = 1 if t['p'][v, 1].mean() > hip + cut else 2
    t['zone'] = z
    if dress: t['ix'] = t['ix'][z[t['ix'][:, 0]] == 2]
    if m.get('normal'):
        t['nm'] = picture(m['normal'])
        if folds: im, up = crease(im, m['normal'], folds), crease(up, m['normal'], folds)
    if extra: up = extra(up)
    if rough: up, t['nm1'] = rumple(up, rough, len(name) + ord(name[-1]))
    t['im1'] = up
    t['im'] = im; t['name'] = 'cloth'; t['fine'] = 0.95; parts.append(t)
    t = tris(shoe); m = S['material']; im = picture(m['diffuse']); t['zone'] = np.full(len(t['p']), 3.0)
    if m.get('normal'): t['nm'] = picture(m['normal']); im = crease(im, m['normal'], 0.6)
    t['im'] = im; t['name'] = 'shoes'; t['fine'] = 1.1; parts.append(t)
    # skin near cloth goes in a little, so that it never shows through
    q = parts[0]; c = np.concatenate([t['p'] for t in parts if t['name'] in ('cloth', 'shoes')])
    away = np.concatenate([np.sqrt(((q['p'][i:i + 500, None] - c[None]) ** 2).sum(-1)).min(1) for i in range(0, len(q['p']), 500)])
    q['p'] = q['p'] - q['n'] * (np.clip(1 - away / 0.35, 0, 1) * 0.13)[:, None]
    if dress:
        for t in parts: dress.move(t)
    if dress:
        for t in parts: dress.late(t)
        for t in parts:
            if t['name'] in ('face', 'scalp'): t.update(fuzz=dress.hairy(t['p']), shells=5, deep=0.075)
    if hair:
        h = item('hair', hair); o = fit(h['file'], P); t = tris(o); t['p'] = t['p'] + t['n'] * 0.05 * puff; m = h['material']; t['im'] = picture(m.get(hairtex) or m['diffuse']); t['holes'] = True; t['zone'] = np.full(len(t['p']), 4.0); t['name'] = 'hair'; t['fine'] = 1.7; parts.append(t)
    if not strip:
        t = tris(fit(CAT['eyeMesh'], P)); t['im'] = picture(item('eyes', eyes)['material']['diffuse']); t['zone'] = np.zeros(len(t['p'])); t['name'] = 'eyes'; t['fine'] = 3.5
        # only the front of the eyeball
        a = np.asarray(t['im'])[..., 3]; at = t['uv'][t['ix']].mean(1); on = a[np.clip(((1 - at[:, 1]) * a.shape[0]).astype(int), 0, a.shape[0] - 1), np.clip((at[:, 0] * a.shape[1]).astype(int), 0, a.shape[1] - 1)] > 128
        t['ix'] = t['ix'][(t['n'][t['ix']].mean(1)[:, 2] > 0.2) & on]; parts.append(t)
        b = item('eyebrows', brow); hairs = tris(fit(b['file'], P)); hairs['im'] = picture(b['material']['diffuse'])
    if not strip:
        for t in parts:
            if t['name'] not in ('skin', 'face', 'scalp'): continue
            e = np.sort(np.concatenate([t['ix'][:, [0, 1]], t['ix'][:, [1, 2]], t['ix'][:, [2, 0]]]), 1); e, n = np.unique(e, axis=0, return_counts=True)
            t.setdefault('keep', np.zeros(len(t['p']), 'u1'))[e[n == 1]] = 1
        if dress:
            for t in parts: t['fine'] = {'skin': 1.6, 'scalp': 1.9, 'face': 3.2}.get(t['name'], t['fine'])
        parts += [cap(h) for h in rims([t for t in parts if t['name'] in ('skin', 'face', 'scalp')], gaze)]
    for t in parts: t['new'] = np.zeros_like(t['uv'])
    W, H = size; pieces, spots = arrange(parts, W, H)
    sheet = paint(parts, pieces, spots, W, H)
    bumps = paint(parts, pieces, spots, W, H, 'nm', (128, 128, 255, 255)).convert('RGB') if normal else None
    if not strip:
        where = places(parts, W, H)
        if dress: sheet, bumps = dress.paint(sheet, bumps, where)
        sheet = features(sheet, where, P, holes, sex, None if dress else hairs, next((t for t in parts if t['name'] == 'hair'), None), beard, bald, light, len(name) + ord(name[0]))
        if dress: sheet = dress.root(sheet, where)
    os.makedirs(os.path.join(OUT, 'people'), exist_ok=True)
    sheet.save(os.path.join(OUT, 'people', name + '.webp'), quality=86, alpha_quality=90, method=6, exact=True)
    if normal: bumps.save(os.path.join(OUT, 'people', name + '-n.webp'), quality=82, method=6)
    low = shoe['p'][:, 1].min(); high = P[fv, 1].max(); k = SCALE * (stature / ((high - low) * SCALE) if stature else 1)
    place = lambda q: np.stack([-q[:, 0], q[:, 1] - low, -q[:, 2]], 1) * k  # the game looks along -z
    joint = []
    for b in BONES:
        s = b[-1] if b[-1] in 'LR' else ''; joint.append(P[BM['joints'][HEAD[b[:-1] if s else b] + ('.' + s if s else '') + '____head']].mean(0))
    rec = {'name': name, 'sex': sex, 'tall': round(float((high - low) * k), 3), 'joints': np.round(place(np.array(joint)), 4).tolist(), 'levels': []}
    for lv in levels:
        parts_ = parts
        if 'head' in lv:  # far away the face and the rest of the head are one piece again
            two = [t for t in parts if t['name'] in ('scalp', 'face')]; use = [np.unique(t['ix']) for t in two]; n = len(use[0])
            both_ = {k: np.concatenate([t[k][v] for t, v in zip(two, use)]) for k in ('p', 'n', 'w', 'uv', 'new', 'zone')}
            parts_ = [t for t in parts if all(t is not q for q in two)] + [dict(both_, name='head', ix=np.concatenate([np.searchsorted(v, t['ix']) + j for t, v, j in zip(two, use, (0, n))]))]
        many = [lv.get(t['name'], 0) for t in parts_]
        for t in parts_: t['sharp'] = lv is levels[0]
        p, n, u, j, w, z, ix = gather(parts_, many)
        p = place(p); n = np.stack([-n[:, 0], n[:, 1], -n[:, 2]], 1)
        lo, hi = p.min(0), p.max(0); q = np.round((p - lo) / (hi - lo) * 65535)
        ww = np.round(w * 255); ww[:, 0] += 255 - ww.sum(1)
        ix = mo.optimize_vertex_cache if False else ix
        rec['levels'].append({'n': len(p), 'lo': np.round(lo, 5).tolist(), 'hi': np.round(hi, 5).tolist(), 'p': store(q, 'u2'), 'nz': store(np.concatenate([np.round(n * 127), z[:, None]], 1), 'i1'), 'uv': store(np.round(np.clip(u, 0, 1) * 65535), 'u2'), 'j': store(j, 'u1'), 'w': store(ww, 'u1'), 'i': store(ix, 'u2')})
        print(name, len(ix), 'triangles', len(p), 'corners', [(t['name'], m) for t, m in zip(parts_, many)])
    head['people'].append(rec)


def save(name):
    global blob
    if head['people']:
        j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
        open(os.path.join(OUT, name + '.bin'), 'wb').write(struct.pack('<I', len(j)) + j + bytes(blob))
        print(name, len(j) + len(blob))
    blob, head['people'] = bytearray(), []


exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cast.py')).read())
print({f: os.path.getsize(os.path.join(OUT, 'people', f)) for f in os.listdir(os.path.join(OUT, 'people'))})
