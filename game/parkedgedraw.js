// Draws what parkedge.js puts round Preston Park: the houses' front walls, the park's flint walls, hedges and balustrades, wooden poles, the
// lights of the zebra crossing, paint on the roads, the roof of the petrol station, and the three new towers on Preston Road.
import { col, mix } from './paint.js';
import { rail, house } from './house.js';
import { leafy, cope } from './street.js';
import { CELL, SINGLE } from './walls.js';
import { front } from './steinefronts.js';
import { LOOKS } from './parkroads.js';

const kept = new Map(), K = h => kept.get(h) ?? (kept.set(h, col(h)), kept.get(h));
const HEDGE = K('#5f7a40'), IRON = K('#2a2e31'), STONE = K('#d6cdb8'), POLE = K('#6f5a45'), STEEL = K('#8a9294'), WHITE = K('#dcdad2'), RED = K('#b32a30'), BUS = K('#86554d'), TACTILE = K('#a5524a'), BULB = K('#f0a63c'), DARK = K('#22262a'), CREAM = K('#ecebe4');
const FLINT = ['#8b8d8f', '#9d9d9b', '#b3b0a8', '#c4c0b4', '#74777b'].map(K), PIER = K('#8c5443');

// walls, hedges, fences and railings, each from a to b with a look from parkedge.js or squareedge.js
export function edgeWalls(C, list, x0, z0, { W, S, F }, light) {
  const mine = (x, z) => x >= x0 && x < x0 + 256 && z >= z0 && z < z0 + 256, ground = (x, z) => C.surface(x, z) + C.raise(x, z) * 1.2;
  for (const w of list) {
    const mx = (w.a[0] + w.b[0]) / 2, mz = (w.a[1] + w.b[1]) / 2;
    if (!mine(mx, mz)) continue;
    const L = w.look, l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), dx = (w.b[0] - w.a[0]) / l, dz = (w.b[1] - w.a[1]) / l, nx = dz, nz = -dx, A = [w.a[0] - x0, w.a[1] - z0], B = [w.b[0] - x0, w.b[1] - z0], y0 = ground(...w.a), y1 = ground(...w.b), h = L.h || 0;
    const at = t => [A[0] + dx * t, y0 + ((y1 - y0) * t) / l, A[1] + dz * t], c = L.b ? K(L.b) : L.c ? K(L.c) : null, o = 0.12;
    const side = (s, lo, hi) => { // one face of a wall, with bricks on it if it has them
      const P = (e, y) => [(e ? B[0] : A[0]) + nx * o * s, (e ? y1 : y0) + y, (e ? B[1] : A[1]) + nz * o * s], q = s > 0 ? [P(1, lo), P(0, lo), P(0, hi), P(1, hi)] : [P(0, lo), P(1, lo), P(1, hi), P(0, hi)];
      if (!L.b) return S.quad(...q, c, 0.93);
      W.tag = [...CELL.brickwork, w.seed % 251, SINGLE];
      const u = l / 2.6, v = [lo / 2.6 + 0.2, hi / 2.6 + 0.2];
      for (const j of [0, 1, 2, 0, 2, 3]) W.v(...q[j], nx * s, 0, nz * s, c, 0.95, j === 0 || j === 3 ? 0 : u, v[j > 1 ? 1 : 0]);
    };
    if (h && c) {
      side(1, -0.3, h + 0.05), side(-1, -0.3, h + 0.05);
      cope(S, ...A, ...B, y0 + h, y1 + h, nx, nz, 0.17, 0.07, K(L.cope ?? L.b ?? L.c));
      // flints: small stones of many greys that stand out a little
      if (L.flint && !light) for (let i = 0, m = Math.round(l / 0.32), n = Math.max(1, Math.round((h - 0.08) / 0.25)); i < m * n; i++) {
        const id = mix(w.seed * 977 + i * 31, 9973), t = ((i % m) + 0.5 + (id % 13) / 26 - 0.23) * (l / m), v = (Math.floor(i / m) + 0.5 + (id % 11) / 24 - 0.2) * (h / n), r = 0.07 + (id % 5) * 0.013, p = at(t), f = FLINT[id % 7 % 5];
        for (const s of [1, -1]) { const e = o + 0.012, V = (a, b) => [p[0] + dx * a + nx * e * s, p[1] + v + b, p[2] + dz * a + nz * e * s], q = [V(r * 1.5, -r * 0.4), V(r * 0.7, r * 0.9), V(-r * 1.4, r * 0.6), V(-r * 0.6, -r)]; S.quad(...(s > 0 ? q.reverse() : q), f); }
      }
      // posts: always at the ends of a wall, and between
      if (L.piers) { const n = Math.max(1, Math.round(l / L.piers)); for (let i = w.first ? 0 : 1; i <= n; i++) { const p = at(Math.min(l - 0.17, Math.max(0.17, (l * i) / n))), up = h + (L.bars ? L.bars + 0.1 : 0.2); S.box(p[0], p[1] - 0.3, p[2], 0.36, up + 0.3, 0.36, L.pier ? K(L.pier) : L.b ? PIER : c), S.box(p[0], p[1] + up, p[2], 0.46, 0.09, 0.46, K(L.cope)); } }
      if (L.bars) rail(F, ...A, ...B, y0 + h + 0.05, y1 + h + 0.05, L.bars, IRON, 0.255, 0.49, 4.4);
    }
    if (L.boards) {
      const b = K(L.boards), lo = L.up ? h : 0.12, hi = L.up ? h + L.up : h, n = Math.round(l / 0.17);
      for (const y of [lo + 0.12, hi - 0.22]) cope(S, ...A, ...B, y0 + y, y1 + y, nx, nz, 0.03, 0.08, b);
      if (light) for (const s of [1, -1]) { const q = [[1, lo], [0, lo], [0, hi], [1, hi]].map(([e, y]) => [(e ? B : A)[0], (e ? y1 : y0) + y, (e ? B : A)[1]]); S.quad(...(s > 0 ? q : q.reverse()), b, 0.9); }
      else for (let i = 0; i < n; i++) { const p = at(((i + 0.5) * l) / n), r = 0.055; for (const s of [1, -1]) { const q = [[r, lo], [-r, lo], [-r, hi], [r, hi]].map(([a, y]) => [p[0] + dx * a + nx * 0.045 * s, p[1] + y, p[2] + dz * a + nz * 0.045 * s]); S.quad(...(s > 0 ? q : q.reverse()), b); } }
      for (const t of [0.06, l / 2]) { const p = at(t); S.box(p[0], p[1] - 0.2, p[2], 0.1, hi + 0.25, 0.1, b); }
    }
    if (L.hedge) { const e = L.back ?? (h ? 0.62 : 0); const n = Math.max(1, Math.round(l / 8)); for (let q = 0; q < n; q++) { const u = at((l * q) / n), v = at((l * (q + 1)) / n); leafy(F, S, u[0] - nx * e * inward(C, w, nx, nz), u[2] - nz * e * inward(C, w, nx, nz), v[0] - nx * e * inward(C, w, nx, nz), v[2] - nz * e * inward(C, w, nx, nz), u[1], v[1], nx, nz, L.deep ?? 0.42, L.hedge, HEDGE, w.seed + q); } }
    if (L.stone) {
      side2(S, A, B, y0, y1, nx, nz, 0.17, -0.3, 0.24, STONE), rail(F, ...A, ...B, y0 + 0.05, y1 + 0.05, 0.85, STONE, 0.27, 0.42, 5), cope(S, ...A, ...B, y0 + 0.82, y1 + 0.82, nx, nz, 0.2, 0.13, STONE);
      const p = at(0.1); S.box(p[0], p[1] - 0.2, p[2], 0.42, 1.25, 0.42, STONE);
    }
    if (L.hoops) for (let i = 0, n = Math.round(l / 0.55), g = 0.02; i < n; i++) {
      const t = (l * i) / n, w2 = (l / n) * 0.9, f = [[0, 0], [0, 0.55], [0.18, 0.76], [0.5, L.hoops], [0.82, 0.76], [1, 0.55], [1, 0]].map(([a, y]) => { const p = at(t + a * w2); return [p[0], p[1] + y, p[2]]; });
      for (let j = 0; j + 1 < f.length; j++) { const [p, q] = [f[j], f[j + 1]], up = Math.abs(q[1] - p[1]) > 0.4, a = up ? [dx * g, 0, dz * g] : [0, g, 0], m = [[0, 1], [1, 1], [1, -1], [0, -1]].map(([e, s]) => (e ? q : p).map((v, i) => v + a[i] * s)); S.quad(...m, IRON), S.quad(...m.reverse(), IRON); }
    }
    // posts with two rails
    if (L.rails) { const c = K('#8b7a62'); for (const y of L.rails > 1 ? [0.5, L.rails - 0.1] : [L.rails - 0.1]) cope(S, ...A, ...B, y0 + y, y1 + y, nx, nz, 0.04, 0.12, c); for (let i = 0, n = Math.max(1, Math.round(l / 2.4)); i <= n; i++) { const p = at((l * i) / n); S.box(p[0], p[1] - 0.2, p[2], 0.12, L.rails + 0.25, 0.12, c); } }
    if (L.guard) { rail(F, ...A, ...B, y0 + 0.05, y1 + 0.05, 1.05, K('#3d6b52'), 0.255, 0.49, 4.4); for (const t of [0.04, l / 2]) { const p = at(t); S.box(p[0], p[1], p[2], 0.07, 1.1, 0.07, K('#3d6b52')); } }
  }
}
export function drawParkEdge(C, k, x0, z0, pens, R, light, E = C.edge) {
  const { S } = pens, mine = (x, z) => x >= x0 && x < x0 + 256 && z >= z0 && z < z0 + 256;
  if (!E || x0 > E.box[1] || z0 > E.box[3] || x0 + 256 < E.box[0] || z0 + 256 < E.box[2]) return;
  const ground = (x, z) => C.surface(x, z) + C.raise(x, z) * 1.2;
  edgeWalls(C, E.walls, x0, z0, pens, light);
  for (const [x, z] of E.poles) if (mine(x, z)) { const y = ground(x, z); S.box(x - x0, y - 0.2, z - z0, 0.22, 8.4, 0.22, POLE), S.box(x - x0, y + 7.6, z - z0, 0.9, 0.1, 0.1, POLE), S.box(x - x0, y + 7.6, z - z0, 0.1, 0.1, 0.9, POLE); }
  // black and white posts with an orange ball, at the zebra crossing
  for (const [x, z] of E.zebra) if (mine(x, z)) {
    const y = ground(x, z), X = x - x0, Z = z - z0;
    for (let i = 0; i < 6; i++) S.box(X, y + i * 0.42, Z, 0.11, 0.42, 0.11, i % 2 ? CREAM : DARK);
    for (const [h, r, r1] of [[0, 0.06, 0.17], [0.12, 0.17, 0.17], [0.26, 0.17, 0.05]]) for (let i = 0; i < 6; i++) { const P = (j, r, h) => [X + Math.cos(j * 1.0472) * r, y + 2.5 + h, Z + Math.sin(j * 1.0472) * r]; S.quad(P(i + 1, r, h), P(i, r, h), P(i, r1, h + 0.13), P(i + 1, r1, h + 0.13), BULB); }
  }
  // paint
  const flat = (q, c, lift, kind = 3) => { const up = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0; R.tag = [kind, 128, 0, 0]; for (const j of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const [x, z] = q[j]; R.v(x - x0, (kind === 3 ? C.floor(x, z) : ground(x, z)) + lift, z - z0, 0, 1, 0, c, 1, x / 6, z / 6); } };
  for (const o of E.lines) for (let i = 0; i + 1 < o.p.length; i++) {
    const [a, b] = [o.p[i], o.p[i + 1]];
    if (!mine((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) continue;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / l) * o.wide * 0.5, z = ((b[0] - a[0]) / l) * o.wide * 0.5, n = o.dash ? Math.max(1, Math.round(l / o.dash / 2)) : Math.max(1, Math.ceil(l / 1.3)), V = (t, s) => [a[0] + (b[0] - a[0]) * t + x * s, a[1] + (b[1] - a[1]) * t + z * s];
    for (let q = 0; q < n; q++) { const [t, v] = [q / n, (q + (o.dash ? 0.5 : 1)) / n]; flat([V(t, 1), V(v, 1), V(v, -1), V(t, -1)], o.bus ? BUS : o.red ? RED : WHITE, o.bus ? 0.14 : 0.168); }
  }
  // red paving with small bumps where people cross
  for (const [x, z, dx, dz, half] of E.drops) if (mine(x, z)) for (const s of [-1, 1]) { const at = (a, b) => [x + dx * a + dz * b, z + dz * a - dx * b]; if ([-1.2, 1.2].every(a => C.raise(...at(a, s * (half + 0.9))) > 0.05)) flat([at(-1.2, s * (half + 0.3)), at(1.2, s * (half + 0.3)), at(1.2, s * (half + 1.4)), at(-1.2, s * (half + 1.4))], TACTILE, 0.02, 6); }
  for (const [cx, cz, wide, deep, high, floors, color] of E.towers) if (mine(cx, cz)) {
    const f = [Math.sin(LOOKS), -Math.cos(LOOKS)], d = [-f[1], f[0]], P = (a, b) => [cx - x0 + (d[0] * a * wide) / 2 + (f[0] * b * deep) / 2, cz - z0 + (d[1] * a * wide) / 2 + (f[1] * b * deep) / 2], p = [P(-1, 1), P(1, 1), P(1, -1), P(-1, -1)], y = Math.min(...p.map(v => C.surface(v[0] + x0, v[1] + z0)));
    house(pens, { b: 90000 + floors, p, side: [1, 1, 1, 1], lo: y, hi: y, look: 'flats', shop: false, tall: high, ground: [y, y, y, y], own: { ...front([0, 0, high, floors, color, 'wwwww', { look: 'flats', flat: 1 }], wide), swept: 9, main: 0, sides: [1, 1, 1, 1], party: [] }, x: cx, z: cz });
  }
  const G = E.canopy;
  if (G && mine(G.x, G.z)) {
    const P = (a, b, y) => [G.x - x0 + G.d[0] * a + G.w[0] * b, G.y + y, G.z - z0 + G.d[1] * a + G.w[1] * b], slab = (a0, a1, b0, b1, y, h, c) => { const q = [P(a0, b0, y), P(a1, b0, y), P(a1, b1, y), P(a0, b1, y)], r = q.map(v => [v[0], v[1] + h, v[2]]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(q[j], q[i], r[i], r[j], c, 0.95), S.quad(q[i], q[j], r[j], r[i], c, 0.95); } S.quad(...r, c), S.quad(...[...r].reverse(), c), S.quad(...q, c, 0.8), S.quad(...[...q].reverse(), c, 0.8); };
    slab(-9, 9, -4, 4, 4.7, 0.35, K('#d8b02c')), slab(-9.03, 9.03, -4.03, 4.03, 5.05, 0.18, K('#b8322c')), slab(-9, 9, -4, 4, 5.23, 0.35, CREAM);
    for (const a of [-6, 0, 6]) for (const b of [-2.4, 2.4]) { slab(a - 0.14, a + 0.14, b - 0.14, b + 0.14, -0.2, 4.9, CREAM); }
    for (const a of [-3, 3]) slab(a - 1.6, a + 1.6, -0.5, 0.5, -0.1, 0.25, STONE), slab(a - 0.5, a + 0.5, -0.3, 0.3, 0.1, 1.6, K('#d8b02c')), slab(a - 0.45, a + 0.45, -0.33, 0.33, 1.0, 0.45, DARK);
  }
}
// a hedge stands behind its wall, away from the road
const inward = (C, w, nx, nz) => (w.in ??= (() => { const x = (w.a[0] + w.b[0]) / 2, z = (w.a[1] + w.b[1]) / 2, d = s => C.road(x + nx * s, z + nz * s, 20)?.d ?? 0; return d(1) > d(-1) ? -1 : 1; })());
function side2(S, A, B, y0, y1, nx, nz, o, lo, hi, c) { for (const s of [1, -1]) { const P = (e, y) => [(e ? B[0] : A[0]) + nx * o * s, (e ? y1 : y0) + y, (e ? B[1] : A[1]) + nz * o * s], q = [P(1, lo), P(0, lo), P(0, hi), P(1, hi)]; S.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), c); } cope(S, ...A, ...B, y0 + hi, y1 + hi, nx, nz, o, 0.02, c); }
