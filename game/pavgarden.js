// The Royal Pavilion's garden: grit paths with stone edges, low green railings of bows, flower beds and shrubs, lamps, seats, the pond, the
// café with its tables, the statues and the long wooden seat in New Road. Where it all is stands in pavgardendata.js. Made by looking at
// photographs, which are not used as pictures here. It is drawn in squares of 60 m, and the small things only from near.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, cols, mix } from './paint.js';
import { PATH, PLAIN, SLABS } from './ground.js';
import { rail } from './house.js';
import { BEDS, BINS, CAFE, FENCE, FOUNTAIN, GEORGE, GRIT, LAMPS, LONG, MILLER, OVAL, PALMS, PARADE, POND, SEATS, TABLES, TERRACE, TURF, away, hard, inside } from './pavgardendata.js';

export const GRAVEL = col('#c4ab95');
const SIDE = 60, NEAR = 95, FAR = 520;
const TURFED = col('#4f8a4a'), BUFF = col('#cdbf9f'), TARMAC = col('#97918b'), EDGE = col('#b5aa98'), RAIL = col('#44786a'), LAMP = col('#2c4b41'), GLOBE = col('#f2ecd6'), IRON = col('#1c2022'), SEAT = col('#5c9c8c'), BIN = col('#256a4e'), WOOD = cols('#6b4e37', '#765840', '#5f4632'), BOARD = col('#8b7359'), STONE = col('#c9c0ad'), CREAM = col('#f0e4c8'), ROOF = col('#e9dfc6'), PANE = col('#66747a'), GREENS = cols('#1f5a45', '#26664f', '#1b4f3d'), SHADE_CLOTH = col('#2e6e55'), BRONZE = col('#7b9a90'), DARK_BRONZE = col('#4a4238'), GRANITE = col('#b8b3aa'), WATER = col('#40483a'), LILY = cols('#8a9a45', '#a3a84e', '#6f8a42'), TRUNK = col('#7a6a54'), SPIKE = cols('#5f7f4a', '#6f8c55'), EARTH = col('#5c4a38'), HAY = cols('#b9a866', '#c6b674', '#a89a5c'), IVY = cols('#4c6a35', '#3f5b2e'),
  SHRUB = cols('#5d7f3c', '#6d8a45', '#4f6f35', '#7f9a4c', '#8a9a58', '#66803e'), YEW = cols('#3f5a2e', '#48642f', '#38522b', '#557038'), SOFT = cols('#7f9a50', '#8fa85a', '#6d8a45'), PINKISH = cols('#8a5a5a', '#94684c'), FLOWER = cols('#e3b52e', '#d9992a', '#7d5fb0', '#b8483a', '#e9e4dc', '#c56a9a', '#9a7fc4', '#e6c94a');

export function* pavGarden(C, scene, mats, letters) {
  const G = C.pavGarden, fl = (x, z) => C.floor(x, z), tiles = new Map(), root = new THREE.Group();
  root.name = 'pavilion garden';
  // the pens of the square that a spot is in: R flat things, and S solid and F leaves, each for always and (s, f) for near
  const T = (x, z) => { const k = Math.floor(x / SIDE) * 1000 + Math.floor(z / SIDE); let t = tiles.get(k); if (!t) tiles.set(k, (t = { x: (Math.floor(x / SIDE) + 0.5) * SIDE, z: (Math.floor(z / SIDE) + 0.5) * SIDE, R: new Pen(true, true, true), S: new Pen(false), F: new Pen(true), s: new Pen(false), f: new Pen(true), t: new Pen(true) })); return t; };
  const piece = (P, q, n, color, k = 1) => {
    const [a, b, c] = q, u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => c[i] - a[i]), up = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0;
    for (let i = 1; i + 1 < q.length; i++) for (const j of up ? [0, i, i + 1] : [0, i + 1, i]) P.v(...q[j], ...n, color, k);
  };
  // a beam from a to b, w wide and h high
  const beam = (P, a, b, w, h, c) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, n = [-(b[2] - a[2]) / l, 0, (b[0] - a[0]) / l], V = (p, s, t) => [p[0] + (n[0] * w * s) / 2, p[1] + (h * t), p[2] + (n[2] * w * s) / 2]; for (const s of [1, -1]) piece(P, [V(a, s, 0), V(b, s, 0), V(b, s, 1), V(a, s, 1)], n.map(v => v * s), c, 0.92); piece(P, [V(a, 1, 1), V(b, 1, 1), V(b, -1, 1), V(a, -1, 1)], [0, 1, 0], c, 1.06); };
  const turned = (P, x, y, z, line, c, n = 8) => { for (let i = 0; i + 1 < line.length; i++) { const [r0, h0] = line[i], [r1, h1] = line[i + 1], l = Math.hypot(r1 - r0, h1 - h0) || 1, o = (h1 - h0) / l, up = (r0 - r1) / l; for (let j = 0; j < n; j++) { const V = (r, h, e) => { const t = (e * 6.28319) / n; P.v(x + Math.sin(t) * r, y + h, z + Math.cos(t) * r, Math.sin(t) * o, up, Math.cos(t) * o, c); }; if (r0 > 0.004) V(r0, h0, j), V(r0, h0, j + 1), V(r1, h1, j); if (r1 > 0.004) V(r1, h1, j), V(r0, h0, j + 1), V(r1, h1, j + 1); } } };
  // a block in a frame of its own: u along d, v to the right of that
  const frame = (P, x, z, a, y = fl(x, z)) => { const d = [Math.cos(a), Math.sin(a)], V = (u, v, h) => [x + d[0] * u - d[1] * v, y + h, z + d[1] * u + d[0] * v]; return { V, block: (u0, u1, v0, v1, h0, h1, c, k = 1) => { for (const s of [0, 1]) { const u = s ? u1 : u0, v = s ? v1 : v0, e = s * 2 - 1; piece(P, [V(u0, v, h0), V(u1, v, h0), V(u1, v, h1), V(u0, v, h1)], [-d[1] * e, 0, d[0] * e], c, k * 0.93), piece(P, [V(u, v0, h0), V(u, v1, h0), V(u, v1, h1), V(u, v0, h1)], [d[0] * e, 0, d[1] * e], c, k * 0.93); } piece(P, [V(u0, v0, h1), V(u1, v0, h1), V(u1, v1, h1), V(u0, v1, h1)], [0, 1, 0], c, k), h0 > 0.2 && piece(P, [V(u0, v0, h0), V(u1, v0, h0), V(u1, v1, h0), V(u0, v1, h0)], [0, -1, 0], c, k * 0.6); } }; };
  const bush = (P, x, z, r, c, n = 9, up = 0, tall = 1.5) => { const y = fl(x, z) - 0.05 + up; for (let i = 0; i < n; i++) { const a = i * 2.4 + x, h = (i + 0.5) / n, o = Math.sqrt(1 - (h * 1.1 - 0.35) ** 2) * r * 0.7, X = x + Math.cos(a) * o, Z = z + Math.sin(a) * o, Y = y + h * r * tall + 0.1, w = r * 0.62, ca = Math.cos(a + 1.3), sa = Math.sin(a + 1.3); for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) P.v(X + ca * e * w, Y + f * w * 0.75, Z + sa * e * w, Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6, c, 0.7 + h * 0.45, (mix(i, 2) + (e + 1) / 2) / 2, 0.75 + f / 4); } };
  const spikes = (P, x, z, r, c, up = 0, n = 14) => { const y = fl(x, z) + up; for (let i = 0; i < n; i++) { const a = i * 2.4 + x, e = 0.2 + (i % 5) * 0.2, X = Math.cos(a), Z = Math.sin(a), w = r * 0.06; for (const s of [1, -1]) for (const j of s > 0 ? [0, 1, 2] : [0, 2, 1]) P.v(...[[x - Z * w, y, z + X * w], [x + Z * w, y, z - X * w], [x + X * r * e, y + r * (1.25 - e * 0.7), z + Z * r * e]][j], X * 0.4, 0.8, Z * 0.4, c, j === 2 ? 1.2 : 0.6); } };
  const along = (p, step, f) => { let left = 0, n = 0; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = left; for (; t < l; t += step) f(a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l, (b[0] - a[0]) / l, (b[1] - a[1]) / l, n++); left = t - l; } };
  // flat ground between corners, a little above the grass
  const flat = (q, lift, color, sort = PATH) => { const m = [0, 1].map(i => q.reduce((s, v) => s + v[i], 0) / q.length), { R } = T(...m); let area = 0; q.forEach((v, i) => { const w = q[(i + 1) % q.length]; area += v[0] * w[1] - w[0] * v[1]; }); R.tag = [sort, 128, 0, 0]; for (let i = 1; i + 1 < q.length; i++) for (const j of area > 0 ? [0, i + 1, i] : [0, i, i + 1]) R.v(q[j][0], fl(...q[j]) + lift, q[j][1], 0, 1, 0, color, 1, q[j][0] / 6, q[j][1] / 6); };
  const between = (A, B, lift, color, sort) => { // the ground between two lines
    const run = p => { const s = [0]; p.forEach((v, i) => i && s.push(s[i - 1] + Math.hypot(v[0] - p[i - 1][0], v[1] - p[i - 1][1]))); return t => { t *= s.at(-1); let i = 0; while (i < s.length - 2 && s[i + 1] < t) i++; const k = (t - s[i]) / (s[i + 1] - s[i] || 1); return [0, 1].map(j => p[i][j] + (p[i + 1][j] - p[i][j]) * k); }; };
    const a = run(A), b = run(B), n = 24, m = 4;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) flat([[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([s, t]) => { const p = a(s / n), q = b(s / n); return [0, 1].map(k => p[k] + ((q[k] - p[k]) * t) / m); }), lift, color, sort);
  };
  const clip = (p, size, f) => { // squares of a shape
    const x0 = Math.min(...p.map(v => v[0])), x1 = Math.max(...p.map(v => v[0])), z0 = Math.min(...p.map(v => v[1])), z1 = Math.max(...p.map(v => v[1]));
    for (let x = x0; x < x1; x += size) for (let z = z0; z < z1; z += size) if (inside(p, x + size / 2, z + size / 2)) f(x, z);
  };
  for (const [a, b, paved] of GRIT) between(a, b, paved ? 0.07 : 0.066, paved ? BUFF : GRAVEL, paved ? PLAIN : PATH);
  { const m = [1312, 961.5]; TURF.forEach((a, i) => flat([m, a, TURF[(i + 1) % TURF.length]], 0.055, TURFED, PLAIN)); }
  { const m = [1243, 885]; for (let i = 0; i < TERRACE.length; i++) { const [a, b] = [TERRACE[i], TERRACE[(i + 1) % TERRACE.length]]; for (let k = 0; k < 4; k++) { const [s, t] = [k / 4, (k + 1) / 4], L = (p, t) => [m[0] + (p[0] - m[0]) * t, m[1] + (p[1] - m[1]) * t]; flat(k ? [L(a, s), L(b, s), L(b, t), L(a, t)] : [m, L(b, t), L(a, t)], 0.062, TARMAC); } } }
  yield;

  // ---- along the paths: a stone edge, and railings of bows where the map has none
  const all = [...G.paths.values()], free = (x, z, r = 0.12) => G.gap(x, z) > r && !hard(x, z) && !inside(TERRACE, x, z) && !C.indoors(x, z);
  const hoops = (a, b) => { // one length, from post to post: thin bars that join in pairs in round bows
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) return;
    const { s, S } = T(...a), A = [a[0], fl(...a) + 0.04, a[1]], B = [b[0], fl(...b) + 0.04, b[1]], P = (t, h) => A.map((v, i) => v + (B[i] - v) * t + (i === 1 ? h : 0)), n = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l], m = Math.max(2, Math.round(l / 0.19)), e = 0.009 / l;
    s.box(a[0], A[1] - 0.1, a[1], 0.045, 0.98, 0.045, RAIL);
    for (const f of [1, -1]) { const N = n.map(v => v * f); for (const h of [0.12, 0.62]) piece(S, [P(0, h), P(1, h), P(1, h + 0.03), P(0, h + 0.03)], N, RAIL); for (let k = 1; k < m; k++) piece(s, [P(k / m - e, 0), P(k / m + e, 0), P(k / m + e, 0.66), P(k / m - e, 0.66)], N, RAIL); for (let k = 0; k + 2 <= m; k++) { const c = t => P((k + 1 - Math.cos(t)) / m, 0.64 + Math.sin(t) * 0.17), d = t => P((k + 1 - Math.cos(t) * 0.9) / m, 0.64 + Math.sin(t) * 0.15); for (let j = 0; j < 3; j++) { const [t, u] = [(j * Math.PI) / 3, ((j + 1) * Math.PI) / 3]; piece(s, [d(t), d(u), c(u), c(t)], N, RAIL); } } }
  };
  const lines = [...G.rails], has = (x, z) => lines.some(p => away(p, x, z) < 1.6);
  for (const p of G.rails) { let was = null; const go = (x, z) => { if (was) hoops(was, [x, z]); was = [x, z]; }; along(p, 1.7, go), go(...p.at(-1)); }
  yield;
  for (const { p, wide } of all) {
    if (wide > 4.9 || away(POND, ...p[Math.floor(p.length / 2)]) < 4) continue;
    for (const s of [1, -1]) {
      let was = null, last = null;
      along(p, 1.7, (x, z, dx, dz) => {
        const o = wide / 2 + 0.28, X = x - dz * s * o, Z = z + dx * s * o, ok = free(X, Z) && away(PARADE, X, Z) > 1.2 && G.lawn(X, Z), rails = ok && !has(X, Z) && !(X > 1398 && Z > 938 && Z < 1000) && inside(OVAL, X, Z) === false;
        if (rails && was && Math.hypot(X - was[0], Z - was[1]) < 2.4) hoops(was, [X, Z]);
        if (ok && last) beam(T(X, Z).s, [last[0], fl(...last) - 0.05, last[1]], [X, fl(X, Z) - 0.05, Z], 0.09, 0.15, EDGE);
        (was = rails ? [X, Z] : null), (last = ok ? [X, Z] : null);
      });
    }
    yield;
  }
  // the drive has a kerb of stone on the side of the long bed
  { let was = null; along(GRIT[0][1], 1.8, (x, z) => { const q = [x, fl(x, z) - 0.06, z]; if (was) beam(T(x, z).S, was, q, 0.16, 0.2, EDGE); was = q; }); }

  // ---- beds
  const seen = [];
  for (const [b, [line, half, many, low, high, sort]] of BEDS.entries()) {
    let k = b * 101;
    const step = 1 / many;
    along(line, step, (x, z, dx, dz) => {
      for (let row = -1; row <= 1; row++) {
        k++;
        const o = ((row + (mix(k * 3, 100) - 50) / 130) * half) / 1.25, j = (mix(k * 7, 100) - 50) / 90, X = x - dz * o + dx * j, Z = z + dx * o + dz * j;
        if (!free(X, Z, 0.55)) continue;
        const drift = mix(Math.floor(X / 2.6) * 7 + Math.floor(Z / 2.6) * 13 + b * 31, 24), tall = low + ((high - low) * mix(k * 11, 100)) / 100, { F, f, s } = T(X, Z), back = row === (b % 2 ? 1 : -1);
        if (sort === 2) { if (seen.some(q => Math.hypot(q[0] - X, q[1] - Z) < 0.75)) continue; seen.push([X, Z]), bush(F, X, Z, tall * 0.62, YEW[drift % 4], 12, 0, 2), row && bush(f, X + dx * 0.5, Z + dz * 0.5, 0.5, SHRUB[drift % 6], 7); }
        else if (drift < 1) spikes(s, X, Z, 1.1 + tall * 0.2, SPIKE[k % 2]);
        else if (sort === 1 || drift < 9) { if (seen.some(q => Math.hypot(q[0] - X, q[1] - Z) < 0.5)) continue; seen.push([X, Z]), bush(F, X, Z, tall * 0.58, drift === 3 ? PINKISH[k % 2] : SHRUB[drift % 6], 9, 0, 1.7); }
        else { // flowers in drifts of one colour
          bush(k % 3 ? f : F, X, Z, 0.34 + tall * 0.2, SOFT[drift % 3], 7, 0, 1.8 + tall * 0.6);
          const c = FLOWER[(drift + b) % 8], y = fl(X, Z);
          for (let i = 0; i < 7; i++) { const a = i * 2.4 + k, r = 0.1 + 0.055 * i, h = tall * (0.72 + mix(k + i, 40) / 110), p = [X + Math.cos(a) * r, y + h, Z + Math.sin(a) * r], w = drift % 3 ? 0.055 : 0.035, H = drift % 3 ? 0.06 : 0.2; for (let q = 0; q < 3; q++) { const [m, n] = [q, q + 1].map(t => [p[0] + Math.cos(t * 2.0944) * w, p[1], p[2] + Math.sin(t * 2.0944) * w]); piece(s, [m, n, [p[0], p[1] + H, p[2]]], [Math.cos(q * 2.0944 + 1.05) * 0.7, 0.7, Math.sin(q * 2.0944 + 1.05) * 0.7], c); } }
        }
      }
    });
    if (b % 2) yield;
  }
  // long yellow grass inside the oval before the porch, with its stone edge
  clip(OVAL, 0.62, (x, z) => { const k = Math.round(x * 31 + z * 17), X = x + mix(k, 50) / 90, Z = z + mix(k + 5, 50) / 90; if (inside(OVAL, X, Z) && away([...OVAL, OVAL[0]], X, Z) > 0.35) spikes(T(X, Z).s, X, Z, 0.5 + mix(k, 9) / 30, HAY[k % 3], 0, 9); });
  yield;

  // ---- lamps: a fluted foot, a thin post and a square lantern with a point
  for (const [x, z] of LAMPS) {
    const y = fl(x, z), { S } = T(x, z);
    turned(S, x, y - 0.1, z, [[0.19, 0], [0.19, 0.25], [0.13, 0.32], [0.12, 0.95], [0.15, 1], [0.06, 1.12], [0.05, 3], [0.09, 3.04], [0.05, 3.1]], LAMP, 8), S.box(x, y + 2.7, z, 0.5, 0.035, 0.035, LAMP);
    for (let i = 0; i < 4; i++) { const c = (r, h, j) => [x + r * [1, 1, -1, -1][j % 4], y + h, z + r * [1, -1, -1, 1][j % 4]], n = [[1, 0], [0, -1], [-1, 0], [0, 1]][i]; piece(S, [c(0.17, 3.08, i), c(0.17, 3.08, i + 1), c(0.19, 3.52, i + 1), c(0.19, 3.52, i)], [n[0], -0.1, n[1]], GLOBE), piece(S, [c(0.24, 3.52, i), c(0.24, 3.52, i + 1), c(0.06, 3.74, i + 1), c(0.06, 3.74, i)], [n[0] * 0.7, 0.7, n[1] * 0.7], LAMP); const e = c(0.185, 3.06, i); S.box(e[0], e[1], e[2], 0.035, 0.48, 0.035, LAMP); }
    turned(S, x, y + 3.72, z, [[0.07, 0], [0.09, 0.07], [0.03, 0.12], [0.05, 0.18], [0, 0.3]], LAMP, 6);
  }
  // green iron seats with backs of bows
  for (const [x, z, h] of SEATS) {
    const { S } = T(x, z), { V, block } = frame(S, x, z, (h * Math.PI) / 180), y = 0.02; // u along the seat; one looks towards -v
    for (const v of [-0.24, -0.14, -0.04, 0.06, 0.16]) block(-0.75, 0.75, v, v + 0.06, y + 0.42, y + 0.45, SEAT);
    for (const u of [-0.72, 0.72]) { for (const v of [-0.24, 0.2]) block(u - 0.02, u + 0.02, v - 0.02, v + 0.02, -0.05, v > 0 ? 1 : 0.65, SEAT); block(u - 0.02, u + 0.02, -0.26, 0.22, 0.63, 0.66, SEAT); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const c = t => V(-0.5 + i * 0.5 - Math.cos(t) * 0.24, 0.22, 0.48 + Math.sin(t) * 0.55), [p, q] = [c((j * Math.PI) / 6), c(((j + 1) * Math.PI) / 6)]; for (const f of [1, -1]) piece(S, [p, q, [q[0], q[1] + 0.03, q[2]], [p[0], p[1] + 0.03, p[2]]], [V(0, f, 0)[0] - x, 0, V(0, f, 0)[2] - z], SEAT); }
  }
  for (const [x, z] of BINS) turned(T(x, z).S, x, fl(x, z), z, [[0.27, 0], [0.27, 0.95], [0.31, 0.97], [0.31, 1.03], [0.2, 1.2], [0, 1.24]], BIN, 10);
  // palms with a thick brush of leaves
  for (const [x, z, h] of PALMS) { const y = fl(x, z), { S } = T(x, z); turned(S, x, y - 0.2, z, [[0.17, 0], [0.13, h * 0.6], [0.2, h * 0.75], [0.16, h]], TRUNK, 7), spikes(S, x, z, 1.25, SPIKE[0], h - 0.35, 40); }

  // ---- the railings along Pavilion Parade: black spears, on a low kerb
  { let was = null; const go = (x, z) => { if (was) { const t = T(x, z), y0 = fl(...was), y1 = fl(x, z); beam(t.S, [was[0], y0 - 0.1, was[1]], [x, y1 - 0.1, z], 0.26, 0.28, STONE), rail(t.F, ...was, x, z, y0 + 0.16, y1 + 0.16, 1.25, IRON, 0.255, 0.49, 3.2), t.S.box(x, y1, z, 0.08, 1.6, 0.08, IRON); const l = Math.hypot(x - was[0], z - was[1]); for (let k = 1; k < 14; k++) { const u = k / 14, X = was[0] + (x - was[0]) * u, Z = was[1] + (z - was[1]) * u, Y = y0 + (y1 - y0) * u + 1.38; turned(t.s, X, Y, Z, [[0.03, 0], [0, 0.16]], IRON, 3); } } was = [x, z]; }; along(PARADE, 2.4, go), go(...PARADE.at(-1)); }
  // the board fence behind the houses, and the long seat of New Road: planks that follow the street, with a back
  { let was = null; along(FENCE, 1.8, (x, z) => { const q = [x, fl(x, z) - 0.1, z]; if (was) beam(T(x, z).S, was, q, 0.05, 1.95, BOARD); T(x, z).S.box(x, q[1], z, 0.12, 2.05, 0.12, BOARD), (was = q); }); }
  { let was = null, i = 0; const go = (x, z, dx, dz) => { const v = [-dz, dx]; if (was) for (const [o, h, w, t] of [[0.36, 0.42, 0.16, 0.05], [0.18, 0.42, 0.16, 0.05], [0, 0.42, 0.16, 0.05], [-0.16, 0.6, 0.05, 0.14], [-0.2, 0.8, 0.05, 0.14]]) beam(T(x, z).S, [was[0] + v[0] * o, fl(was[0], was[1]) + h, was[1] + v[1] * o], [x + v[0] * o, fl(x, z) + h, z + v[1] * o], w, t, WOOD[(i + ((o * 9) | 0) + 9) % 3]); for (const o of [-0.16, 0.36]) T(x, z).S.box(x + v[0] * o, fl(x, z) - 0.1, z + v[1] * o, 0.09, o < 0 ? 1.02 : 0.52, 0.09, WOOD[2]); (was = [x, z]), i++; }; along(LONG, 1.5, go); }
  yield;

  // ---- the pond: a broad low rim of pale stone, brown water, and lilies on it
  {
    const { S } = T(...POND[0]), m = [1408.5, 985.3], y = fl(...m), out = (v, k) => [m[0] + (v[0] - m[0]) * k, m[1] + (v[1] - m[1]) * k];
    POND.forEach((a, i) => {
      const b = POND[(i + 1) % POND.length], [A, B] = [out(a, 1.14), out(b, 1.14)], V = (v, h) => [v[0], y + h, v[1]], n = [(a[0] + b[0]) / 2 - m[0], (a[1] + b[1]) / 2 - m[1]], l = Math.hypot(...n), N = [n[0] / l, 0, n[1] / l];
      piece(S, [V(A, -0.2), V(B, -0.2), V(B, 0.34), V(A, 0.34)], N, STONE), piece(S, [V(A, 0.34), V(B, 0.34), V(b, 0.34), V(a, 0.34)], [0, 1, 0], STONE, 1.05), piece(S, [V(a, 0), V(b, 0), V(b, 0.34), V(a, 0.34)], N.map(v => -v), STONE, 0.7), piece(S, [V(a, 0.17), V(b, 0.17), V(m, 0.17)], [0, 1, 0], WATER);
    });
    for (let i = 0; i < 70; i++) { const x = m[0] - 3.2 + mix(i * 7, 100) * 0.064, z = m[1] - 5 + mix(i * 13 + 3, 100) * 0.1, r = 0.12 + mix(i, 10) / 70; if (inside(POND, x, z) && away([...POND, POND[0]], x, z) > r) piece(T(...m).s, Array.from({ length: 7 }, (_, k) => [x + Math.cos(k * 0.9) * r, y + 0.19 + (i % 3) * 0.004, z + Math.sin(k * 0.9) * r]), [0, 1, 0], LILY[i % 3]); }
  }
  // ---- the café, of the 1950s: a counter with windows all round its curved end, under a flat roof that hangs far over
  {
    const { S, t } = T(1240, 883), y = fl(1240, 883), c = [1240, 882.9], n = CAFE.length, wide = CAFE.map(v => { const d = [v[0] - c[0], v[1] - c[1]], l = Math.hypot(...d); return [v[0] + (d[0] / l) * 1.05, v[1] + (d[1] / l) * 1.05]; }), V = (v, h) => [v[0], y + h, v[1]];
    CAFE.forEach((a, i) => {
      const b = CAFE[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]], N = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l], o = N[0] * e[0] + N[2] * e[1] > 0 ? N : N.map(v => -v), glass = i > 1 && i < n - 1, L = (t, h, d = 0) => [a[0] + (b[0] - a[0]) * t + o[0] * d, y + h, a[1] + (b[1] - a[1]) * t + o[2] * d];
      piece(S, [L(0, -0.4), L(1, -0.4), L(1, 2.75), L(0, 2.75)], o, CREAM);
      if (glass) { const k = Math.max(1, Math.round(l / 1.1)); for (let j = 0; j < k; j++) piece(S, [L(j / k + 0.05 / l, 0.95, 0.02), L((j + 1) / k - 0.05 / l, 0.95, 0.02), L((j + 1) / k - 0.05 / l, 2.1, 0.02), L(j / k + 0.05 / l, 2.1, 0.02)], o, PANE, 1 + (j % 3) * 0.3), piece(S, [L(j / k + 0.05 / l, 1.72, 0.03), L((j + 1) / k - 0.05 / l, 1.72, 0.03), L((j + 1) / k - 0.05 / l, 1.77, 0.03), L(j / k + 0.05 / l, 1.77, 0.03)], o, CREAM); piece(S, [L(0, 0.88, 0.2), L(1, 0.88, 0.2), L(1, 0.94, 0.2), L(0, 0.94, 0.2)], o, CREAM), piece(S, [L(0, 0.94, 0), L(1, 0.94, 0), L(1, 0.94, 0.2), L(0, 0.94, 0.2)], [0, 1, 0], CREAM); }
      const [A, B] = [wide[i], wide[(i + 1) % n]];
      piece(S, [V(A, 2.78), V(B, 2.78), V(B, 3.02), V(A, 3.02)], o, ROOF), piece(S, [V(A, 3.02), V(B, 3.02), V(c, 3.12)], [0, 1, 0], ROOF), piece(S, [V(A, 2.78), V(B, 2.78), V(c, 2.72)], [0, -1, 0], ROOF, 0.7);
      if (i === 5 && letters) { const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = L(0.5, 2.42, 0.04), r = -o[2] * d[0] + o[0] * d[1] < 0 ? d : d.map(v => -v); letters.write(t, 'Pavilion Gardens Cafe', m, r, [o[0], o[2]], 0.3, l * 0.92, DARK_BRONZE); }
    });
    for (const [i, [x, z, cloth]] of TABLES.entries()) { // green slatted tables with their chairs, and a parasol over some
      const P = T(x, z).S, q = T(x, z).s, a = mix(i * 5, 60) / 10, { block } = frame(P, x, z, a);
      block(-0.4, 0.4, -0.4, 0.4, 0.7, 0.74, GREENS[i % 3]); for (const u of [-0.3, 0.3]) block(u - 0.02, u + 0.02, -0.3, 0.3, 0, 0.7, GREENS[2], 0.8);
      for (let k = 0; k < 4; k++) { const g = a + k * 1.5708 + (mix(i * 7 + k, 40) - 20) / 60, r = 0.78 + mix(i + k * 3, 20) / 90, e = frame(q, x + Math.cos(g) * r, z + Math.sin(g) * r, g).block; e(-0.21, 0.21, -0.22, 0.22, 0.4, 0.45, GREENS[k % 3]), e(0.18, 0.23, -0.22, 0.22, 0.45, 0.86, GREENS[k % 3]); for (const s of [-0.19, 0.19]) for (const w of [-0.18, 0.18]) e(s - 0.02, s + 0.02, w - 0.02, w + 0.02, 0, 0.42, GREENS[k % 3], 0.8); for (const w of [-0.24, 0.2]) e(-0.2, 0.2, w, w + 0.04, 0.6, 0.64, GREENS[k % 3]); }
      if (cloth) { const y = fl(x, z); turned(P, x, y, z, [[0.025, 0], [0.025, 2.5]], STONE, 5), turned(P, x, y + 2.05, z, [[1.35, 0], [0.7, 0.3], [0, 0.55]], SHADE_CLOTH, 8), turned(P, x, y + 2.04, z, [[0, 0.52], [1.33, 0]], SHADE_CLOTH, 8); }
    }
  }
  { // the toilets under their ivy
    const q = [[1279.8, 934.4], [1271.8, 930.2], [1273.4, 927.2], [1281.4, 931.4]], { S, F } = T(1276, 931), y = fl(1276, 931), m = [1276.6, 930.8];
    q.forEach((a, i) => { const b = q[(i + 1) % 4], n = [(a[0] + b[0]) / 2 - m[0], 0, (a[1] + b[1]) / 2 - m[1]], l = Math.hypot(...n), N = n.map(v => v / l); piece(S, [[a[0], y - 0.4, a[1]], [b[0], y - 0.4, b[1]], [b[0], y + 2.7, b[1]], [a[0], y + 2.7, a[1]]], N, BOARD, 0.9), along([a, b], 0.75, (x, z, dx, dz, k) => { for (const h of [0.4, 1.3, 2.2])  bush(F, x + N[0] * 0.1, z + N[2] * 0.1, 0.6, IVY[k % 2], 6, h); }); });
    piece(S, q.map(v => [v[0], y + 2.7, v[1]]), [0, 1, 0], EARTH);
  }
  yield;

  // ---- statues. A man in a long cloak on a tall block of granite; and a small one in a big hat, laughing
  {
    const [x, z] = GEORGE, { S } = T(x, z), y = fl(x, z), { block } = frame(S, x, z, 0.38), at = frame(S, x, z, 0.38).V;
    for (const [r, h0, h1] of [[1.3, -0.3, 0.25], [1.05, 0.25, 0.5], [0.8, 0.5, 2.9], [0.92, 2.9, 3.1], [0.7, 3.1, 3.3]]) block(-r, r, -r, r, h0, h1, GRANITE);
    turned(S, x, y + 3.3, z, [[0.5, 0], [0.42, 0.5], [0.34, 1.2], [0.4, 1.75], [0.42, 2], [0.28, 2.2], [0.1, 2.28], [0.09, 2.36], [0.15, 2.45], [0.17, 2.6], [0.12, 2.76], [0, 2.82]], BRONZE, 10);
    block(-0.24, -0.04, -0.52, -0.3, 3.3, 4.4, BRONZE), block(0.04, 0.24, -0.46, -0.24, 3.3, 4.4, BRONZE), block(-0.6, -0.4, -0.5, -0.05, 4.5, 4.7, BRONZE), block(0.4, 0.56, -0.12, 0.14, 4.1, 5.1, BRONZE);
    const [u, v] = MILLER, p = T(u, v).S, h = fl(u, v);
    turned(p, u, h - 0.2, v, [[0.6, 0], [0.6, 0.35], [0.5, 0.4], [0.5, 0.65], [0, 0.66]], STONE, 12);
    for (const e of [-0.13, 0.13]) turned(p, u + e, h + 0.45, v, [[0.13, 0], [0.12, 0.8]], DARK_BRONZE, 6);
    turned(p, u, h + 1.15, v, [[0.3, 0], [0.27, 0.35], [0.31, 0.7], [0.1, 0.82], [0.08, 0.88], [0.13, 0.97], [0.12, 1.1], [0.24, 1.12], [0.24, 1.14], [0.12, 1.15], [0.11, 1.27], [0, 1.28]], DARK_BRONZE, 9);
    for (const e of [-1, 1]) beam(p, [u + e * 0.3, h + 1.7, v], [u + e * 0.55, h + 1.45, v + 0.2], 0.12, 0.12, DARK_BRONZE);
    turned(T(...FOUNTAIN).S, FOUNTAIN[0], fl(...FOUNTAIN), FOUNTAIN[1], [[0.3, 0], [0.2, 0.2], [0.16, 0.8], [0.34, 0.95], [0.34, 1.05], [0, 1]], LAMP, 8);
  }
  for (const t of tiles.values()) {
    t.all = new THREE.Group(), t.close = new THREE.Group();
    for (const [pen, mat, cast, g] of [[t.R, mats.road, false, t.all], [t.S, mats.solid, true, t.all], [t.F, mats.leaf, true, t.all], [t.t, letters?.material, false, t.close], [t.s, mats.solid, false, t.close], [t.f, mats.leaf, false, t.close]]) { const m = mat && pen.mesh(mat); if (m) (m.receiveShadow = mat !== mats.leaf), (m.castShadow = cast), g.add(m); }
    t.all.add(t.close), t.all.traverse(o => o.updateMatrix()), root.add(t.all);
    for (const k of ['R', 'S', 'F', 's', 'f', 't']) delete t[k];
    yield;
  }
  root.userData.tick = (x, z) => { for (const t of tiles.values()) { const d = Math.max(Math.abs(x - t.x), Math.abs(z - t.z)); (t.all.visible = d < FAR), (t.close.visible = d < NEAR); } };
  scene.add(root);
  return root;
}
