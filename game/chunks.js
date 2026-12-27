// Turns the map into things to look at, one square of 256 m at a time, near the car. The rest of the city is a rough shape far away.
import * as THREE from 'three';
import { CHUNK } from './city.js';

const col = h => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
const cols = (...a) => a.map(col);
const WALLS = {
  house: cols('#ddd3bf', '#e6e1d6', '#d3c7ab', '#9a6049', '#8b5341', '#d9c19c', '#b4c3c8', '#cda99f', '#c4bfb2', '#d8cd98', '#a9bbae', '#efece6', '#94604c', '#dcd5c6'),
  flats: cols('#d9cfbd', '#c3a68a', '#e6e1d6', '#b98d70', '#cfd2d2'),
  shop: cols('#e9dfc9', '#d5c4a8', '#c98f6e', '#dfe3e2', '#efe9da'),
  works: cols('#b9bdbd', '#a9b3b8', '#c6b8a4'),
  shed: cols('#a98f74', '#b9b2a6', '#8f8a80'),
  hut: cols('#b8483b', '#3b83a6', '#d3aa3a', '#4b8d66', '#c97a93', '#e4e0d5', '#72619f', '#c97b3a'),
  grand: cols('#ece5d2', '#e8dfc6', '#f1eee6', '#e2d7ba', '#eae0c8'),
  church: cols('#a99f8b', '#8f877a', '#b8a88c'),
  metropole: cols('#b9553a'),
};
const ROOF = { house: cols('#6b5a55', '#7d4b3c', '#8a5140', '#5c5b60', '#66646a'), other: cols('#8b8a88', '#9a9791', '#7b7c80'), hut: cols('#4c5a66', '#e9e4d8') };
const GROUND = cols('#83875f', '#a39d92', '#7c8a55', '#56663b', '#b59a74', '#8f915a');
const ASPHALT = col('#78787a'), PAVE = col('#a39d93'), PATH = col('#b5a88f'), WHITE = col('#dcdad2'), YELLOW = col('#c9a338');
const mix = (h, n) => { h = Math.imul(h ^ (h >>> 15), 2654435761); h ^= h >>> 13; return ((h = Math.imul(h, 1597334677)) >>> 0) % n; };

// a picture painted by the game
function paint(w, h, f, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const grain = (lo, n) => paint(128, 128, (g, w, h) => {
  const d = g.createImageData(w, h);
  let r = 7;
  for (let i = 0; i < w * h; i++) {
    r = (r * 16807) % 2147483647;
    const v = 255 - (r % 1000) / 1000 * lo;
    d.data.set([v, v, v, 255], i * 4);
  }
  g.putImageData(d, 0, 0);
  g.globalAlpha = 0.05;
  for (let i = 0; i < n; i++) {
    r = (r * 16807) % 2147483647;
    g.fillStyle = r & 1 ? '#000' : '#fff';
    g.beginPath();
    g.arc(r % w, (r >> 8) % h, 6 + (r % 14), 0, 7);
    g.fill();
  }
});
// 4 windows wide and 8 floors high; the bottom floor has doors. White is where the wall's own colour shows.
// shine: the same again, as how rough it is: glass is smooth, so that the sky is seen in it
const windows = shine => {
  const t = paint(1024, 2048, (g, w, h) => {
    g.scale(2, 2);
    w /= 2;
    h /= 2;
    let r = 11;
    const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, F = (c, x, y, a, b) => { g.fillStyle = shine ? '#f4f4f4' : c; g.fillRect(x, y, a, b); };
    F('#f3f1ec', 0, 0, w, h);
    if (!shine) {
      // weather: streaks and stains
      for (let i = 0; i < 260; i++) (g.fillStyle = `rgba(${rnd() < 0.6 ? '60,50,40' : '255,255,255'},${rnd() * 0.05})`), g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 16, 20 + rnd() * 120);
      for (let y = 0; y < h; y += 4) (g.fillStyle = 'rgba(40,30,20,.05)'), g.fillRect(0, y, w, 0.6);
    }
    for (let f = 0; f < 8; f++)
      for (let i = 0; i < 4; i++) {
        const x = i * 128, y = h - (f + 1) * 128, door = f === 0 && i % 2 === 0;
        F('rgba(60,50,40,.16)', x, y + 125, 128, 3);
        F('rgba(255,255,255,.5)', x, y + 122, 128, 3);
        if (door) {
          F('#ddd8cc', x + 36, y + 20, 56, 108);
          F(['#26393d', '#5b2422'][i >> 1], x + 42, y + 42, 44, 86);
          F('rgba(0,0,0,.25)', x + 47, y + 50, 15, 30), F('rgba(0,0,0,.25)', x + 66, y + 50, 15, 30), F('rgba(0,0,0,.25)', x + 47, y + 88, 15, 32), F('rgba(0,0,0,.25)', x + 66, y + 88, 15, 32);
        } else {
          F('rgba(0,0,0,.28)', x + 31, y + 19, 66, 6);
          F('#e4e0d6', x + 32, y + 23, 64, 80);
        }
        const [gx, gy, gw, gh] = door ? [x + 42, y + 26, 44, 13] : [x + 37, y + 28, 54, 70];
        if (shine) (g.fillStyle = '#1c1c1c'), g.fillRect(gx, gy, gw, gh);
        else {
          const s = g.createLinearGradient(0, gy, 0, gy + gh), k = rnd();
          s.addColorStop(0, '#3f4d57');
          s.addColorStop(1, '#14191d');
          g.fillStyle = s;
          g.fillRect(gx, gy, gw, gh);
          // curtains and blinds
          if (!door && k < 0.35) (g.fillStyle = 'rgba(225,215,195,.5)'), g.fillRect(gx, gy, 10, gh), g.fillRect(gx + gw - 10, gy, 10, gh);
          else if (!door && k < 0.6) (g.fillStyle = 'rgba(230,225,212,.6)'), g.fillRect(gx, gy, gw, gh * (0.2 + k * 0.4));
        }
        if (door) continue;
        F('#ece8de', x + 37, y + 61, 54, 4);
        F('#ece8de', x + 62.5, y + 28, 3, 70);
        F('#cfc9bb', x + 28, y + 102, 72, 5);
        F('rgba(0,0,0,.3)', x + 28, y + 107, 72, 4);
      }
  });
  if (shine) t.colorSpace = THREE.NoColorSpace;
  return t;
};
// two tree tops side by side
const leaves = () => {
  const t = paint(512, 256, (g, w, h) => {
    let r = 5;
    const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 1500; i++) {
        const a = rnd() * 6.283, d = Math.sqrt(rnd()), wob = 0.8 + 0.2 * Math.sin(a * (3 + k * 2) + k), x = 128 + 256 * k + Math.cos(a) * d * 112 * wob, y = 126 + Math.sin(a) * d * 112 * wob * (k ? 0.98 : 0.88), l = 70 + (1 - y / h) * 90 + rnd() * 80 - (1 - d) * 20;
        g.fillStyle = `rgb(${l * 0.86},${l},${l * 0.55})`;
        g.beginPath();
        g.ellipse(x, y, 3 + rnd() * 5, 2 + rnd() * 3, rnd() * 3, 0, 7);
        g.fill();
      }
  }, false);
  return t;
};

// numbers for one mesh, growing as needed
class Pen {
  constructor(uv) {
    this.n = 0;
    this.room = 0;
    this.uvs = uv;
    this.grow(1500);
  }
  grow(n) {
    const g = (o, T, k) => { const a = new T(n * k); if (o) a.set(o); return a; };
    this.p = g(this.p, Float32Array, 3);
    this.m = g(this.m, Int8Array, 3);
    this.c = g(this.c, Uint8Array, 3);
    if (this.uvs) this.t = g(this.t, Float32Array, 2);
    this.room = n;
  }
  v(x, y, z, nx, ny, nz, c, k = 1, s = 0, t = 0) {
    if (this.n === this.room) this.grow(this.room * 2);
    const i = this.n++ * 3;
    this.p[i] = x; this.p[i + 1] = y; this.p[i + 2] = z;
    this.m[i] = nx * 127; this.m[i + 1] = ny * 127; this.m[i + 2] = nz * 127;
    this.c[i] = Math.min(255, c[0] * k); this.c[i + 1] = Math.min(255, c[1] * k); this.c[i + 2] = Math.min(255, c[2] * k);
    if (this.uvs) (this.t[(i / 3) * 2] = s), (this.t[(i / 3) * 2 + 1] = t);
  }
  tri(a, b, c, color, k = 1) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
    for (const q of [a, b, c]) this.v(q[0], q[1], q[2], x / l, y / l, z / l, color, k);
  }
  quad(a, b, c, d, color, k) {
    this.tri(a, b, c, color, k);
    this.tri(a, c, d, color, k);
  }
  // an upright box
  box(x, y, z, w, h, d, color, k = 1) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h;
    this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], color, k);
    this.quad([b, y, e], [a, y, e], [a, t, e], [b, t, e], color, k);
    this.quad([b, y, f], [b, y, e], [b, t, e], [b, t, f], color, k);
    this.quad([a, y, e], [a, y, f], [a, t, f], [a, t, e], color, k);
    this.quad([a, t, f], [b, t, f], [b, t, e], [a, t, e], color, k);
  }
  mesh(mat, index) {
    if (!this.n) return null;
    const g = new THREE.BufferGeometry(), n = this.n, a = (k, d, s, u) => g.setAttribute(k, new THREE.BufferAttribute(d.slice(0, n * s), s, u));
    a('position', this.p, 3);
    a('normal', this.m, 3, true);
    a('color', this.c, 3, true);
    if (this.uvs) a('uv', this.t, 2);
    if (index) g.setIndex(index);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat);
    m.matrixAutoUpdate = false;
    return m;
  }
}

export class World {
  constructor(city, scene) {
    this.city = city;
    this.scene = scene;
    this.live = new Map();
    this.job = null;
    this.reach = 3.4;
    const L = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
    this.mats = {
      ground: L({ map: grain(38, 60), polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 }),
      road: L({ map: grain(46, 30) }),
      wall: new THREE.MeshStandardMaterial({ vertexColors: true, map: windows(false), roughnessMap: windows(true), roughness: 1, metalness: 0, envMapIntensity: 1 }),
      leaf: L({ map: leaves(), alphaTest: 0.45, side: THREE.DoubleSide }),
      solid: L({}),
    };
    // a leaf is lit the same from both sides
    this.mats.leaf.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'));
    this.farMesh();
  }
  key(i, j) {
    return j * this.city.roadChunks.nx + i;
  }
  // called for every picture; ms is how long it may take
  update(x, z, ms, dx = 0, dz = 0) {
    const b = this.city.roadChunks, r = this.reach;
    // looks a little further ahead than behind
    const cx = (x + dx * 90 - b.x0) / CHUNK - 0.5, cz = (z + dz * 90 - b.z0) / CHUNK - 0.5;
    let best = null, near = 1e9, changed = false;
    if (!this.job) {
      for (let j = Math.max(0, Math.floor(cz - r)); j <= Math.min(b.nz - 1, cz + r + 1); j++)
        for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(b.nx - 1, cx + r + 1); i++) {
          const d = Math.hypot(i - cx, j - cz);
          if (d < r && d < near && !this.live.has(this.key(i, j))) (near = d), (best = [i, j]);
        }
      if (best) this.job = { k: this.key(...best), run: this.make(...best) };
      for (const [k, g] of this.live) {
        if (Math.hypot((k % b.nx) - cx, Math.floor(k / b.nx) - cz) < r + 0.8) continue;
        this.scene.remove(g);
        g.traverse(o => o.geometry?.dispose());
        this.live.delete(k);
        changed = true;
      }
    }
    if (this.job) {
      const end = performance.now() + ms;
      let s;
      do s = this.job.run.next();
      while (!s.done && performance.now() < end);
      if (s.done) {
        this.live.set(this.job.k, s.value);
        this.scene.add(s.value);
        this.job = null;
        changed = true;
      }
    }
    if (changed) this.farHoles();
    return !!this.job || !!best;
  }
  *make(ci, cj) {
    const C = this.city, u = 1 / C.unit, x0 = C.x0 + ci * CHUNK, z0 = C.z0 + cj * CHUNK, k = this.key(ci, cj), cell = C.cell, n = CHUNK / cell,
      group = new THREE.Group(), add = (pen, mat, index, cast) => {
        const m = pen.mesh(mat, index);
        if (!m) return;
        m.receiveShadow = mat !== this.mats.leaf;
        m.castShadow = !!cast;
        group.add(m);
      };
    group.position.set(x0, 0, z0);
    // ground
    const G = new Pen(true), ix = [];
    const gi = ci * n, gj = cj * n, hi = (i, j) => C.high[Math.min(C.nz - 1, Math.max(0, j)) * C.nx + Math.min(C.nx - 1, Math.max(0, i))];
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const a = gi + i, b = gj + j, nx = hi(a - 1, b) - hi(a + 1, b), nz = hi(a, b - 1) - hi(a, b + 1), l = Math.hypot(nx, 2 * cell, nz);
        const h = hi(a, b), kind = C.cover[Math.min(C.nz - 1, b) * C.nx + Math.min(C.nx - 1, a)];
        G.v(i * cell, h, j * cell, nx / l, (2 * cell) / l, nz / l, GROUND[kind], h < 0.4 ? 0.8 : 0.94 + mix(a * 7919 + b, 100) / 900, (i * cell) / 8, (j * cell) / 8);
        if (i < n && j < n) {
          const q = j * (n + 1) + i;
          ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2);
        }
      }
    add(G, this.mats.ground, ix);
    yield;
    // roads: flat strips just above the ground, cut into lengths of up to 8 m to follow it
    const R = new Pen(true), P = C.roadPts;
    const strip = (ax, az, bx, bz, w, lift, color, ka = 1, off = 0, parts = 2) => {
      const l = Math.hypot(bx - ax, bz - az) || 1, px = -(bz - az) / l, pz = (bx - ax) / l;
      for (let i = 0; i < parts; i++) {
        const q = [i, i + 1].map(t => off - w / 2 + (w * t) / parts);
        const at = [[ax, az, q[0]], [bx, bz, q[0]], [bx, bz, q[1]], [ax, az, q[1]]].map(([x, z, o]) => { x += px * o; z += pz * o; return [x - x0, C.floor(x, z) + lift, z - z0, x / 6, z / 6]; });
        for (const v of [0, 2, 1, 0, 3, 2].map(i => at[i])) R.v(v[0], v[1], v[2], 0, 1, 0, color, ka, v[3], v[4]);
      }
    };
    const disc = (x, z, r, lift, color) => {
      for (let i = 0; i < 10; i++) {
        const q = [0, i + 1, i].map((a, j) => { const X = x + (j ? Math.cos((a * Math.PI) / 5) * r : 0), Z = z + (j ? Math.sin((a * Math.PI) / 5) * r : 0); return [X, C.floor(X, Z) + lift, Z]; });
        for (const v of q) R.v(v[0] - x0, v[1], v[2] - z0, 0, 1, 0, color, 1, v[0] / 6, v[2] / 6);
      }
    };
    let c = 0;
    for (const i of C.roadChunks.in(k)) {
      const r = C.roadOf[i], kind = C.roadKind[r] & 31, one = C.roadKind[r] & 32, w = C.roadWide[r] / 10, first = i === C.roadAt[r], last = i + 2 === C.roadAt[r + 1];
      const ax = P[i * 2] * u, az = P[i * 2 + 1] * u, bx = P[i * 2 + 2] * u, bz = P[i * 2 + 3] * u, l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(l / 8));
      const car = kind < C.drive, walk = kind > 0 && kind < 6, color = car ? (kind === 7 ? PAVE : ASPHALT) : PATH, lift = car ? (kind > 5 ? 0.1 : 0.13) : 0.08;
      const here = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK;
      for (let q = 0; q < m; q++) {
        const t0 = q / m, t1 = (q + 1) / m, X0 = ax + (bx - ax) * t0, Z0 = az + (bz - az) * t0, X1 = ax + (bx - ax) * t1, Z1 = az + (bz - az) * t1;
        if (!here((X0 + X1) / 2, (Z0 + Z1) / 2)) continue;
        if (walk) strip(X0, Z0, X1, Z1, w + 4.4, 0.06, PAVE, 1, 0, 3);
        strip(X0, Z0, X1, Z1, w, lift, color, kind > 7 ? 1.1 : 1);
        const clear = (!first || q > 0) && (!last || q < m - 1);
        if (car && kind < 6 && clear) {
          const mx = (X0 + X1) / 2, mz = (Z0 + Z1) / 2, f = 0.22;
          if (w > 6.4) strip(mx + (X0 - mx) * f * 2, mz + (Z0 - mz) * f * 2, mx + (X1 - mx) * f * 2, mz + (Z1 - mz) * f * 2, 0.16, 0.16, WHITE, 1, 0, 1);
          if (kind < 4) for (const s of [-1, 1]) strip(X0, Z0, X1, Z1, 0.14, 0.16, YELLOW, 1, s * (w / 2 - 0.4), 1);
          if (kind < 2 && !one) for (const s of [-1, 1]) strip(mx + (X0 - mx) * 0.4, mz + (Z0 - mz) * 0.4, mx + (X1 - mx) * 0.4, mz + (Z1 - mz) * 0.4, 0.1, 0.16, WHITE, 1, (s * w) / 4, 1);
        }
      }
      if (here(ax, az)) disc(ax, az, w / 2, lift, color), walk && disc(ax, az, w / 2 + 2.2, 0.06, PAVE);
      if (last && here(bx, bz)) disc(bx, bz, w / 2, lift, color), walk && disc(bx, bz, w / 2 + 2.2, 0.06, PAVE);
      if (++c % 12 === 0) yield;
    }
    add(R, this.mats.road);
    yield;
    // buildings
    const W = new Pen(true), S = new Pen(false), Q = C.buildPts;
    c = 0;
    for (const b of C.buildChunks.in(k)) {
      const s = C.buildAt[b], e = C.buildAt[b + 1], look = C.looks[C.buildLook[b] & 15], tall = C.buildTall[b] / 2, p = [];
      let lo = 1e9, hi = -1e9, area = 0;
      for (let i = s; i < e; i++) {
        const x = Q[i * 2] * u, z = Q[i * 2 + 1] * u, y = C.surface(x, z);
        lo = Math.min(lo, y);
        hi = Math.max(hi, y);
        p.push([x - x0, z - z0]);
      }
      for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; area += (p[i][0] * q[1] - q[0] * p[i][1]) / 2; }
      const base = lo - 0.2, top = Math.max(lo + tall, hi + 1.8), color = WALLS[look][mix(b * 31 + 7, WALLS[look].length)];
      const floors = Math.max(1, Math.round((top - base) / 3.1)) / 8, blank = look === 'shed' || look === 'hut' || look === 'church', N = p.length;
      for (let i = 0; i < N; i++) {
        const a = p[i], q = p[(i + 1) % N], dx = q[0] - a[0], dz = q[1] - a[1], l = Math.hypot(dx, dz), nx = dz / l, nz = -dx / l;
        const bays = blank || l < 2 ? 0 : Math.max(1, Math.round(l / 3.2)) / 4, o = bays ? mix(b, 4) / 4 : 0;
        const v = (x, z, y, s, t, k) => W.v(x, y, z, nx, 0, nz, color, k, s + o, t);
        v(q[0], q[1], base, 0, 0, 0.78), v(a[0], a[1], base, bays, 0, 0.78), v(a[0], a[1], top, bays, floors, 1);
        v(q[0], q[1], base, 0, 0, 0.78), v(a[0], a[1], top, bays, floors, 1), v(q[0], q[1], top, 0, floors, 1);
      }
      const homely = look === 'house' || look === 'hut' || look === 'church' || look === 'shed', rc = ROOF[look === 'hut' ? 'hut' : homely ? 'house' : 'other'], roof = rc[mix(b * 13 + 5, rc.length)];
      if (N === 4 && homely && area < 700) {
        // a pitched roof along the longer way
        const len = i => Math.hypot(p[(i + 1) % 4][0] - p[i][0], p[(i + 1) % 4][1] - p[i][1]), o = len(0) + len(2) > len(1) + len(3) ? 0 : 1, at = i => p[(i + o) % 4];
        const short = Math.min(len(0) + len(2), len(1) + len(3)) / 2, rise = Math.min(look === 'church' ? 9 : 3.2, short * (look === 'church' ? 0.7 : 0.42)), y = top + rise;
        const mid = (a, c) => [(a[0] + c[0]) / 2, y, (a[1] + c[1]) / 2], A = [at(0)[0], top, at(0)[1]], B = [at(1)[0], top, at(1)[1]], D = [at(2)[0], top, at(2)[1]], E = [at(3)[0], top, at(3)[1]], m1 = mid(at(1), at(2)), m0 = mid(at(3), at(0));
        S.quad(B, A, m0, m1, roof);
        S.quad(E, D, m1, m0, roof);
        for (const f of [[D, B, m1], [A, E, m0]]) {
          const x = f[1][2] - f[0][2], z = f[0][0] - f[1][0], l = -Math.hypot(x, z) || 1;
          for (const q of f) W.v(q[0], q[1], q[2], x / l, 0, z / l, color, 1, 0.01, 0.07);
        }
      } else {
        const t = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), []);
        for (const [a, q, r] of t) {
          const f = (p[q][0] - p[a][0]) * (p[r][1] - p[a][1]) - (p[r][0] - p[a][0]) * (p[q][1] - p[a][1]) > 0;
          for (const i of f ? [a, r, q] : [a, q, r]) S.v(p[i][0], top, p[i][1], 0, 1, 0, roof);
        }
      }
      if (++c % 8 === 0) yield;
    }
    add(W, this.mats.wall, null, true);
    yield;
    // trees: a trunk, and pictures of leaves standing across each other
    c = 0;
    const T = C.trees, F = new Pen(true), bark = col('#5b4c3e'), green = cols('#8b9a5c', '#7c8f55', '#97a062', '#6f8650');
    for (const i of C.treeChunks.in(k)) {
      const x = T[i] * u - x0, z = T[i + 1] * u - z0, y = C.floor(x + x0, z + z0), s = 0.75 + mix(i, 100) / 130, g = green[mix(i + 3, 4)], kind = mix(i + 5, 2) / 2;
      S.box(x, y - 0.3, z, 0.34 * s, 3.6 * s, 0.34 * s, bark);
      for (let q = 0; q < 3; q++) {
        const a = mix(i + 9, 100) / 30 + (q * Math.PI) / 3, dx = Math.cos(a) * 3.5 * s, dz = Math.sin(a) * 3.5 * s, lo = y + 1.5 * s, hi = y + 8.6 * s;
        const v = (e, h) => F.v(x + dx * e, h ? hi : lo, z + dz * e, (dx * e) / (9 * s), h ? 0.85 : 0.35, (dz * e) / (9 * s), g, h ? 1.08 : 0.62, kind + (e + 1) / 4, h);
        v(-1, 0), v(1, 0), v(1, 1), v(-1, 0), v(1, 1), v(-1, 1);
      }
      if (++c % 20 === 0) yield;
    }
    add(F, this.mats.leaf, null, true);
    const iron = col('#2f7f7a'), glow = col('#fff3c8');
    for (const i of C.lampChunks.in(k)) {
      const x = C.lamps[i] * u, z = C.lamps[i + 1] * u, y = C.surface(x, z);
      S.box(x - x0, y - 0.2, z - z0, 0.16, 6.2, 0.16, iron);
      S.box(x - x0, y + 6, z - z0, 0.55, 0.45, 0.55, glow);
    }
    add(S, this.mats.solid, null, true);
    group.traverse(o => o.updateMatrix());
    return group;
  }
  // the whole map in squares of 64 m, a little low, with holes where the real thing stands
  farMesh() {
    const C = this.city, s = 8, nx = (C.nx - 1) / s, nz = (C.nz - 1) / s, P = new Pen(false), town = col('#8e8271'), field = GROUND[5], sand = GROUND[4];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const a = i * s, b = j * s, q = b * C.nx + a, h = C.high[q], g = (x, y) => C.high[Math.min(C.nz - 1, Math.max(0, y)) * C.nx + Math.min(C.nx - 1, Math.max(0, x))];
        const dx = g(a - s, b) - g(a + s, b), dz = g(a, b - s) - g(a, b + s), l = Math.hypot(dx, 128, dz), kind = C.cover[q];
        P.v(C.x0 + a * C.cell, h < 0.5 ? -8 : h - 3, C.z0 + b * C.cell, dx / l, 128 / l, dz / l, kind < 2 ? town : kind === 4 ? sand : kind === 5 ? field : GROUND[kind], 0.94);
      }
    this.farN = [nx, nz];
    this.far = P.mesh(this.mats.solid, [0, 1, 2]);
    this.scene.add(this.far);
    this.farHoles();
  }
  farHoles() {
    const [nx, nz] = this.farN, b = this.city.roadChunks, ix = new Uint32Array(nx * nz * 6);
    let n = 0;
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        if (this.live.has((j >> 2) * b.nx + (i >> 2))) continue;
        const q = j * (nx + 1) + i;
        ix[n++] = q; ix[n++] = q + nx + 1; ix[n++] = q + 1; ix[n++] = q + 1; ix[n++] = q + nx + 1; ix[n++] = q + nx + 2;
      }
    this.far.geometry.dispose();
    this.far.geometry.setIndex(new THREE.BufferAttribute(ix.slice(0, n), 1));
  }
}
export { Pen, col, cols, paint };
