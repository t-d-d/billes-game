#!/usr/bin/env python3
"""Builds the people and the rider (data/rider.bin, data/people.bin and data/people/*.webp) from MakeHuman's bodies, clothes, hair and skins.

All of it is CC0 1.0 (see data/LICENSES.md). Get the npm package ara3d-data 1.4.0, unpack it, then:
    python3 -I tools/people.py path/to/package/assets data
Needs numpy, pillow and meshoptimizer. The browser gets few triangles, one picture for each person, and only the skin that
the clothes leave free."""
import gzip, json, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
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


def target(name, k, P):
    o, n, s = TM['targets'][name]
    d = [np.cumsum((T[a + 'lo'][o:o + n].astype('i8') | (T[a + 'hi'][o:o + n].astype('i8') << 8))).astype('i2') for a in 'xyz']
    P[T['idx'][o:o + n]] += np.stack(d, 1) * s * k


def body(sex, race='caucasian', age=0.0, weight=0.0, muscle=0.0, tall=0.0, face=()):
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
    return dict(p=o['p'][key[:, 0]], n=n[key[:, 0]], w=o['w'][key[:, 0]], uv=o['uv'][key[:, 1]], ix=ix.reshape(-1, 3))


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
        x = y = row = 0; out = []
        for i in sorted(range(len(pieces)), key=lambda i: -(pieces[i][4][1] - pieces[i][3][1]) * pieces[i][5]):
            _, _, _, lo, hi, k = pieces[i]; w, h = np.maximum(2, np.ceil((hi - lo) * k * s)).astype(int) + gap * 2
            if x + w > W: x, y, row = 0, y + row, 0
            if w > W or y + h > H: return None
            out.append((i, x, y, w, h)); x += w; row = max(row, h)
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


def fewer(t, many):
    ix = t['ix'].astype('u4').ravel()
    if len(ix) // 3 <= many: return t['ix']
    p = t['p'].astype('f4').copy(order='C'); at = np.concatenate([t['n'], t['uv'] * 4, t['w'][:, :0]], 1).astype('f4').copy(order='C')
    out = np.zeros(len(ix), 'u4')
    n = mo.simplify_with_attributes(out, ix, p, at, np.array(([0.15] * 3 + [0.35] * 2) if t.get('sharp') else ([0.04] * 3 + [0.12] * 2), 'f4'), vertex_lock=t.get('keep') if many > 400 else None, options=0, target_index_count=int(many) * 3, target_error=0.5)
    f = out[:n].reshape(-1, 3)
    # drop the odd face that got pulled across a gap: large on the body, next to nothing on the picture
    c = lambda q: np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1)
    flat = c(np.concatenate([t['uv'], np.zeros((len(p), 1))], 1)[f]); big = c(t['p'][f]); k = np.median(big / np.maximum(flat, 1e-12))
    return f[big < np.maximum(flat, 1e-12) * k * 14]


def gather(parts, counts, zones=True):
    P, N, U, J, K, Z, I, o = [], [], [], [], [], [], [], 0
    for t, many in zip(parts, counts):
        if not many: continue
        ix = fewer(t, many); v, ix = np.unique(ix, return_inverse=True); ix = ix.reshape(-1, 3)
        w = t['w'][v]; j = np.argsort(-w, 1)[:, :4]; k = np.take_along_axis(w, j, 1); k /= k.sum(1, keepdims=True)
        P.append(t['p'][v]); N.append(t['n'][v]); U.append(t['new'][v]); J.append(j); K.append(k); Z.append(t['zone'][v]); I.append(ix + o); o += len(v)
    return [np.concatenate(q) for q in (P, N, U, J, K, Z, I)]


blob, head = bytearray(), {'bones': BONES, 'parent': PARENT, 'people': []}


def store(a, kind):
    while len(blob) % 4: blob.append(0)
    r = [len(blob), a.size, kind]; blob.extend(a.astype(kind).tobytes()); return r


def make(name, sex, outfit, shoes, hair=None, skin='young_caucasian_male', eyes='brown', brow='eyebrow001', size=(512, 1024), top='solid', legs='diffuse', levels=((1500, 1700, 500, 900, 220, 60), (250, 420, 90, 200, 0, 0)), bare=False, folds=0.9, normal=False, hairtex='dye', build={}, strip=False, stature=None, extra=None, rough=0, puff=1, cut=0.6):
    if ONLY and name not in ONLY: return
    P = body(sex, **build); drop = np.zeros(NV, bool)
    parts = []
    O = item('outfits', outfit); cloth = fit(O['file'], P, drop); S = item('shoes', shoes); shoe = fit(S['file'], P, drop)
    fv, fu = B['faceVerts'].reshape(-1, 4), B['faceUVs'].reshape(-1, 4)
    see = ~drop[fv].all(1)
    if strip: see &= ~(W0[fv].mean(1)[:, 4] > 0.5)  # no head: it is inside a helmet
    sk = dict(p=P, w=W0 / W0.sum(1, keepdims=True), fv=fv[see], fu=fu[see], uv=B['uvs'].reshape(-1, 2).astype('f8'))
    t = tris(sk)
    M = item('skins', skin)['material']; t['im'] = picture(M['bare' if bare else 'diffuse']); t['zone'] = np.zeros(len(t['p']))
    face = t['w'][:, 4] > 0.5
    parts.append(t); t['name'] = 'skin'; t['fine'] = 1.0
    # the face gets more of the picture than its size says
    if not strip:
        q = {k: v for k, v in t.items()}; f = face[t['ix']].all(1); q['ix'] = t['ix'][f]; t['ix'] = t['ix'][~f]; q['fine'] = 2.6; q['name'] = 'face'; parts.append(q)
        # not the inside of the mouth and behind the eyes: those have places of their own on the picture
        isl = islands(q); of = isl[q['ix'][:, 0]]; g, n = np.unique(of, return_counts=True); q['ix'] = q['ix'][of == g[n.argmax()]]
    t = tris(cloth); m = O['material']; im, up = picture(m.get(legs) or m['diffuse']), picture(m.get(top) or m['diffuse'])
    isl = islands(t); z = np.zeros(len(isl)); hip = P[BM['joints']['upperleg01.L____head']].mean(0)[1]
    for g in np.unique(isl): v = isl == g; z[v] = 1 if t['p'][v, 1].mean() > hip + cut else 2
    t['zone'] = z
    if m.get('normal'):
        t['nm'] = picture(m['normal'])
        if folds: im, up = crease(im, m['normal'], folds), crease(up, m['normal'], folds)
    if extra: up = extra(up)
    if rough: up, t['nm1'] = rumple(up, rough, len(name) + ord(name[-1]))
    t['im1'] = up
    t['im'] = im; t['name'] = 'cloth'; t['fine'] = 1.15; parts.append(t)
    t = tris(shoe); m = S['material']; im = picture(m['diffuse']); t['zone'] = np.full(len(t['p']), 3.0)
    if m.get('normal'): t['nm'] = picture(m['normal']); im = crease(im, m['normal'], 0.6)
    t['im'] = im; t['name'] = 'shoes'; t['fine'] = 1.1; parts.append(t)
    # skin near cloth goes in a little, so that it never shows through
    q = parts[0]; c = np.concatenate([t['p'] for t in parts if t['name'] in ('cloth', 'shoes')])
    away = np.concatenate([np.sqrt(((q['p'][i:i + 500, None] - c[None]) ** 2).sum(-1)).min(1) for i in range(0, len(q['p']), 500)])
    q['p'] = q['p'] - q['n'] * (np.clip(1 - away / 0.35, 0, 1) * 0.13)[:, None]
    if hair:
        h = item('hair', hair); o = fit(h['file'], P); t = tris(o); t['p'] = t['p'] + t['n'] * 0.05 * puff; m = h['material']; t['im'] = picture(m.get(hairtex) or m['diffuse']); t['holes'] = True; t['zone'] = np.full(len(t['p']), 4.0); t['name'] = 'hair'; t['fine'] = 1.2; parts.append(t)
    if not strip:
        t = tris(fit(CAT['eyeMesh'], P)); t['im'] = picture(item('eyes', eyes)['material']['diffuse']); t['zone'] = np.zeros(len(t['p'])); t['name'] = 'eyes'; t['fine'] = 3.5
        # only the front of the eyeball
        a = np.asarray(t['im'])[..., 3]; at = t['uv'][t['ix']].mean(1); on = a[np.clip(((1 - at[:, 1]) * a.shape[0]).astype(int), 0, a.shape[0] - 1), np.clip((at[:, 0] * a.shape[1]).astype(int), 0, a.shape[1] - 1)] > 128
        t['ix'] = t['ix'][(t['n'][t['ix']].mean(1)[:, 2] > 0.2) & on]; parts.append(t)
        # the lids stay as they are when the face gets fewer triangles
        q = next(o for o in parts if o['name'] == 'face'); mid = [t['p'][t['ix']].reshape(-1, 3)[lambda_ > 0].mean(0) for lambda_ in (t['p'][t['ix']].reshape(-1, 3)[:, 0], -t['p'][t['ix']].reshape(-1, 3)[:, 0])]
        q['keep'] = np.array(np.min([np.linalg.norm(q['p'] - m, axis=1) for m in mid], 0) < 0.15, 'u1')
        b = item('eyebrows', brow); t = tris(fit(b['file'], P)); t['im'] = picture(b['material']['diffuse']); t['holes'] = True; t['zone'] = np.zeros(len(t['p'])); t['name'] = 'brow'; t['fine'] = 2; parts.append(t)
    for t in parts: t['new'] = np.zeros_like(t['uv'])
    W, H = size; pieces, spots = arrange(parts, W, H)
    sheet = paint(parts, pieces, spots, W, H)
    os.makedirs(os.path.join(OUT, 'people'), exist_ok=True)
    sheet.save(os.path.join(OUT, 'people', name + '.webp'), quality=84, alpha_quality=80, method=6)
    if normal: paint(parts, pieces, spots, W, H, 'nm', (128, 128, 255, 255)).convert('RGB').save(os.path.join(OUT, 'people', name + '-n.webp'), quality=82, method=6)
    low = shoe['p'][:, 1].min(); high = P[fv, 1].max(); k = SCALE * (stature / ((high - low) * SCALE) if stature else 1)
    place = lambda q: np.stack([-q[:, 0], q[:, 1] - low, -q[:, 2]], 1) * k  # the game looks along -z
    joint = []
    for b in BONES:
        s = b[-1] if b[-1] in 'LR' else ''; joint.append(P[BM['joints'][HEAD[b[:-1] if s else b] + ('.' + s if s else '') + '____head']].mean(0))
    rec = {'name': name, 'sex': sex, 'tall': round(float((high - low) * k), 3), 'joints': np.round(place(np.array(joint)), 4).tolist(), 'levels': []}
    order = {'skin': 0, 'cloth': 1, 'shoes': 2, 'hair': 3, 'eyes': 4, 'brow': 5, 'face': 6}
    for lv in levels:
        many = [lv[order[t['name']]] if t['name'] != 'face' else lv[6] if len(lv) > 6 else 1400 if lv[0] > 1000 else 170 for t in parts]
        for t in parts: t['sharp'] = lv is levels[0]
        p, n, u, j, w, z, ix = gather(parts, many)
        p = place(p); n = np.stack([-n[:, 0], n[:, 1], -n[:, 2]], 1)
        lo, hi = p.min(0), p.max(0); q = np.round((p - lo) / (hi - lo) * 65535)
        ww = np.round(w * 255); ww[:, 0] += 255 - ww.sum(1)
        ix = mo.optimize_vertex_cache if False else ix
        rec['levels'].append({'n': len(p), 'lo': np.round(lo, 5).tolist(), 'hi': np.round(hi, 5).tolist(), 'p': store(q, 'u2'), 'nz': store(np.concatenate([np.round(n * 127), z[:, None]], 1), 'i1'), 'uv': store(np.round(np.clip(u, 0, 1) * 65535), 'u2'), 'j': store(j, 'u1'), 'w': store(ww, 'u1'), 'i': store(ix, 'u2')})
        print(name, len(ix), 'triangles', len(p), 'corners', [(t['name'], m) for t, m in zip(parts, many)])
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
