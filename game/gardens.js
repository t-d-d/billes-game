// What stands in The Level outside the skatepark: the fountain with its stone columns, the flower beds, the café, the signs and the
// way in to the playground. Made by looking at photographs; none of them is used as a picture here. s runs along the hedges of the
// skatepark and t away from them, as in skate.js.
import * as THREE from 'three';
import { col, cols, mix } from './paint.js';
import { HUTS, OVAL, PLAY, PARK } from './leveldata.js';
import { toST, toXZ, within } from './skate.js';
import { BOARDED, BRIDGES, MIDDLE } from './city.js';
import { jets as places, plaza } from './plaza.js';
import { entrance } from './entrance.js';
import { unionRoad } from './unionroad.js';
import { circle } from './circle.js';
import { pitWall } from './pitwall.js';

const GRANITE = cols('#dccbc0', '#d0bfb5', '#e6d6cb'), BEAM = cols('#7a6654', '#85705d', '#6e5c4d'), CREAM = col('#f3ecd9'), CREAM2 = col('#ddd4bf'), VINE = cols('#a9c04a', '#8fb040', '#c0cf5e'), SOIL = col('#57432f'),
  MINT = cols('#958cd2', '#a79fe0', '#857bc6', '#b4a9e4'), UNDER = cols('#8a86b8', '#7d8a86', '#918cc4', '#7a8578'), GREEN = cols('#5d8a35', '#4f7a30', '#72983f', '#86a34a'), HAY = cols('#c9a66e', '#b98f62', '#c7a48a', '#8fa256'), RED = cols('#d2402a', '#e0562f'), BLACK = col('#1b1d1f'), MAST = col('#8a939a'), HEAD = col('#3a3e42'),
  PAINT = cols('#587c5a', '#517453', '#608462'), MOSSY = cols('#6d9138', '#7a9c40', '#62862f', '#86a549'), HOARD = cols('#378a68', '#328061', '#3c926f'), DIM = col('#235643'), BRICKS = cols('#8b8f8c', '#7f8481', '#979a96'), WOOD = cols('#a87f50', '#9b7347', '#b58b5a'), SHINGLES = cols('#a98256', '#9a744b', '#b48e60', '#8d6a45'), PANEL = col('#1c2c52'), FRAME = col('#b9c2cc'), GLASS = col('#566c78'), PALE = col('#dbd4c6'), STEPS = col('#b9ae98'), WALL = col('#ece9df'), DOOR = cols('#cfd1cb', '#c6c9c4'), TILES = cols('#7a6148', '#86704a', '#8f7d48', '#6f5a47', '#94864c'), LINE = col('#8f948f'), STONE = cols('#b5a68a', '#a3957b', '#c0b295', '#978b74'), SIGN = col('#2aa84a'), YELLOW = col('#eab52a'), RAIL = col('#7c8388'), BOARD = col('#2f7a4c'), WHITE = col('#eef0ee');

export function* gardens({ C, S, F, piece, fill, tuft, leafy, slab, turn, group, around, rim, mural }) {
  const G = (s, t, h = 0) => { const [x, z] = toXZ(s, t); return [x, C.floor(x, z) + h, z]; };
  // a block that stands square to the park, or turned by a; with foot it stands at a height of its own
  const brick = (s, t, h, w, tall, d, color, k = 1, a = 0, foot) => {
    const c = Math.cos(a), n = Math.sin(a), y = (foot ?? G(s, t)[1]) + h, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]) => { const p = (e * w) / 2, r = (f * d) / 2, [x, z] = toXZ(s + p * c - r * n, t + p * n + r * c); return [x, z]; });
    piece(S, q.map(v => [v[0], y + tall, v[1]]), [0, 1, 0], color, k);
    q.forEach((v, i) => { const r = q[(i + 1) % 4], m = [(v[0] + r[0]) / 2 - (q[0][0] + q[2][0]) / 2, (v[1] + r[1]) / 2 - (q[0][1] + q[2][1]) / 2], l = Math.hypot(...m) || 1; piece(S, [[v[0], y, v[1]], [r[0], y, r[1]], [r[0], y + tall, r[1]], [v[0], y + tall, v[1]]], [m[0] / l, 0, m[1] / l], color, k * 0.92); });
  };
  const round = (x, y, z, h, r0, r1, color, n = 8, k = 1) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map(j => (j / n) * 6.2832), A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)]; piece(S, [[x + A[0] * r0, y, z + A[1] * r0], [x + B[0] * r0, y, z + B[1] * r0], [x + B[0] * r1, y + h, z + B[1] * r1], [x + A[0] * r1, y + h, z + A[1] * r1]], [[A[0], 0.05, A[1]], [B[0], 0.05, B[1]], [B[0], 0.05, B[1]], [A[0], 0.05, A[1]]], color, k); } };
  const beam = (p, q, w, h, color) => { const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, nx = ((q[2] - p[2]) / l) * w / 2, nz = (-(q[0] - p[0]) / l) * w / 2; for (const s of [1, -1]) piece(S, [[p[0] + nx * s, p[1], p[2] + nz * s], [q[0] + nx * s, q[1], q[2] + nz * s], [q[0] + nx * s, q[1] + h, q[2] + nz * s], [p[0] + nx * s, p[1] + h, p[2] + nz * s]], [nx * s, 0, nz * s], color, 0.9); for (const [o, s] of [[h, 1], [0, -1]]) piece(S, [[p[0] + nx, p[1] + o, p[2] + nz], [q[0] + nx, q[1] + o, q[2] + nz], [q[0] - nx, q[1] + o, q[2] - nz], [p[0] - nx, p[1] + o, p[2] - nz]], [0, s, 0], color, s > 0 ? 1 : 0.55); };
  // a soft cushion of leaves with spikes of flowers on it
  const cushion = (x, z, r, tall, leaf, bloom, seed = 0) => {
    const y = C.floor(x, z), n = 7, P = (i, j) => { const a = (i / n) * 6.2832 + seed, w = r * [1, 0.88, 0.5][j] * (0.86 + mix(seed * 7 + i * 3 + j, 10) / 34); return [x + Math.cos(a) * w, y + tall * [0, 0.5, 0.86][j], z + Math.sin(a) * w]; };
    const N = (i, j) => { const a = (i / n) * 6.2832 + seed, u = [0.25, 0.75, 1.6][j], l = Math.hypot(1, u); return [Math.cos(a) / l, u / l, Math.sin(a) / l]; }, base = bloom === MINT ? UNDER : leaf;
    for (let i = 0; i < n; i++) { for (const j of [0, 1]) piece(S, [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], [N(i, j), N(i + 1, j), N(i + 1, j + 1), N(i, j + 1)], base[mix(seed + i + j, base.length)], j ? 1 : 0.72); piece(S, [P(i, 2), P(i + 1, 2), [x, y + tall, z]], [N(i, 2), N(i + 1, 2), [0, 1, 0]], base[mix(seed + i, base.length)], 1.02); }
    // spikes all over it: flowers, or the tips of its leaves
    const many = bloom === MINT ? 84 : 34;
    for (let i = 0; i < many; i++) { const a = i * 2.4 + seed, u = Math.sqrt((i + 0.5) / many), o = u * r, X = x + Math.cos(a) * o, Z = z + Math.sin(a) * o, Y = y + tall * (1 - 0.72 * u * u) - 0.08, w = (bloom === MINT ? 0.022 : 0.05) + r * 0.016, e = (bloom === MINT ? 0.15 : 0.12) + mix(i + seed, 8) / 70, ca = Math.cos(a + 1.57 + (i % 5) * 0.4) * w, sa = Math.sin(a + 1.57 + (i % 5) * 0.4) * w, tip = [X + Math.cos(a) * e * u * 0.8, Y + e, Z + Math.sin(a) * e * u * 0.8], c = bloom && (bloom === MINT ? i % 6 : i % 3 === 0) ? bloom[mix(i + seed, bloom.length)] : leaf[mix(i, leaf.length)], m = [Math.cos(a) * u * 0.7, 0.75, Math.sin(a) * u * 0.7]; for (const q of [[[X - ca, Y, Z - sa], [X + ca, Y, Z + sa], tip], [[X + ca, Y, Z + sa], [X - ca, Y, Z - sa], tip]]) q.forEach((v, h) => S.v(...v, ...m, c, h === 2 ? 1.12 : 0.78)); }
  };
  const lampPost = (s, t) => { // tall and grey, with one flat arm
    const [x, y, z] = G(s, t);
    round(x, y - 0.2, z, 6.4, 0.075, 0.05, MAST, 6), brick(s + 0.3, t, 6.2, 0.4, 0.07, 0.1, MAST), brick(s + 0.55, t, 6.22, 0.62, 0.08, 0.46, HEAD), C.post(x, z, 0.14);
  };

  yield* plaza({ C, S, piece, fill, around, rim, brick });
  // ---- the fountain. Stone columns in two rows follow its edge, with dark beams across them and leaves over the top
  const at = [];
  OVAL.forEach((p, i) => {
    const q = OVAL[(i + 1) % OVAL.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 0.05) return;
    let n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
    if (within(OVAL, (p[0] + q[0]) / 2 + n[0] * 0.2, (p[1] + q[1]) / 2 + n[1] * 0.2) > 0) n = [-n[0], -n[1]];
    for (let d = 0; d < l; d += 0.25) { const x = p[0] + ((q[0] - p[0]) * d) / l, z = p[1] + ((q[1] - p[1]) * d) / l, [s, t] = toST(x, z); at.push({ x, z, n, s, t, up: n[0] * 0.4297 + n[1] * -0.903 }); }
  });
  let run = 9, last = null;
  for (const a of at) {
    // not in front of the way in from the skatepark, and only on the side of it
    const hut = a.s < 9 || a.s > 55.6;
    if ((!hut && a.up < -0.12) || Math.abs(a.s - 33.5) < 5 || a.t < -72 || (a.t < -56.5 && a.s > 12 && a.s < 52)) { run = 9; last = null; continue; }
    if ((run += 0.25) < 2.7) continue;
    run = 0;
    const row = (hut ? [-2.1] : [0.35, 2.5]).map(o => [a.x + a.n[0] * o, C.floor(a.x, a.z), a.z + a.n[1] * o]);
    row.forEach(([x, y, z], i) => {
      const c = GRANITE[mix(Math.round(x * 3 + z), 3)];
      round(x, y - 0.2, z, 0.42, 0.34, 0.34, c, 10, 0.9), round(x, y + 0.22, z, 2.3, 0.25, 0.21, c, 10), round(x, y + 2.5, z, 0.22, 0.24, 0.33, c, 10, 1.05), C.post(x, z, 0.3);
    });
    const top = row.map(([x, y, z]) => [x, y + 2.72, z]), o = 0.7, far = hut ? [top[0][0] + a.n[0] * 1.9, top[0][1], top[0][2] + a.n[1] * 1.9] : [top[1][0] + a.n[0] * o, top[1][1], top[1][2] + a.n[1] * o], over = [[top[0][0] - a.n[0] * o, top[0][1] + 0.2, top[0][2] - a.n[1] * o], [far[0], far[1] + 0.2, far[2]]];
    beam(...over, 0.16, 0.2, BEAM[at.indexOf(a) % 3]);
    if (last && Math.hypot(last[0][0] - top[0][0], last[0][2] - top[0][2]) < 5.6) {
      for (const k of last[1] && top[1] ? [0, 1] : [0]) beam(last[k], top[k], 0.17, 0.22, BEAM[k]);
      const m = [0, 1, 2].map(k => (last[0][k] + top[0][k]) / 2), w = hut ? [m[0] + a.n[0] * 1.9, m[1], m[2] + a.n[1] * 1.9] : [m[0] + a.n[0] * 2.6, m[1], m[2] + a.n[1] * 2.6];
      beam([m[0] - a.n[0] * o, m[1] + 0.2, m[2] - a.n[1] * o], [w[0], w[1] + 0.2, w[2]], 0.11, 0.16, BEAM[2]);
      if (!hut) leafy((m[0] + w[0]) / 2, m[1] + 0.1, (m[2] + w[2]) / 2, 0.85, 11, VINE[mix(Math.round(m[2] * 3), 3)]);
    }
    last = top;
  }
  yield;
  // The two arch bridges at its sides: broad steps go up and over between solid humped walls, and a low round arch goes through
  // underneath. What wheels ride on is City.bridge; the steps are drawn along it
  for (const [s, e] of [[BRIDGES[0], 1], [BRIDGES[1], -1]]) {
    const y = G(s, MIDDLE)[1], hump = d => 0.62 + 1.78 * Math.sqrt(Math.max(0, 1 - (d / 4.35) ** 2)), arch = d => (Math.abs(d) < 2 ? 1.22 * Math.sqrt(1 - (d / 2) ** 2) : -0.25), V = (o, d, h) => { const [x, z] = toXZ(s + o, MIDDLE + d); return [x, y + h, z]; }, N = turn(1, 0), n = (f, u = 0) => [N[0] * f, u, N[1] * f];
    for (let i = 0; i < 28; i++) {
      const [a, b] = [i, i + 1].map(k => -5.6 + (k * 11.2) / 28), A = Math.abs(a + b) / 2 < 2, [p, q] = [a, b].map(d => (A ? Math.max(0, arch(d)) : -0.25));
      for (const o of [-1.78, 1.78]) for (const f of [1, -1]) {
        piece(S, [V(o + f * 0.2, a, p), V(o + f * 0.2, b, q), V(o + f * 0.2, b, hump(b)), V(o + f * 0.2, a, hump(a))], n(f), CREAM);
        if (o * f < 0) continue;
        // a moulding under the top, and another round the arch
        for (const [g, k, w] of [[hump, -0.3, 0.09], [hump, -0.14, 0.05]]) piece(S, [V(o + f * 0.235, a, g(a) + k), V(o + f * 0.235, b, g(b) + k), V(o + f * 0.235, b, g(b) + k + w), V(o + f * 0.235, a, g(a) + k + w)], n(f, 0.2), CREAM2);
      }
      for (const o of [-1.78, 1.78]) { piece(S, [V(o - 0.29, a, hump(a)), V(o + 0.29, a, hump(a)), V(o + 0.29, b, hump(b)), V(o - 0.29, b, hump(b))], [0, 1, 0], CREAM, 1.06); for (const f of [1, -1]) piece(S, [V(o + f * 0.29, a, hump(a) - 0.09), V(o + f * 0.29, b, hump(b) - 0.09), V(o + f * 0.29, b, hump(b)), V(o + f * 0.29, a, hump(a))], n(f), CREAM); }
    }
    for (let i = 0; i < 12; i++) {
      const [a, b] = [i, i + 1].map(k => Math.PI * (k / 12)), P = (o, w, g = 1) => V(o, -Math.cos(w) * 2 * g, Math.sin(w) * 1.22 * g), m = (a + b) / 2, D = turn(0, Math.cos(m));
      piece(S, [P(-1.98, a), P(-1.98, b), P(1.98, b), P(1.98, a)], [D[0], -Math.sin(m), D[1]], CREAM2, 0.55);
      for (const f of [1, -1]) piece(S, [P(f * 2.03, a), P(f * 2.03, b), P(f * 2.03, b, 1.13), P(f * 2.03, a, 1.13)], n(f), CREAM, 1.08);
    }
    // the ground under the arch is always in the shade
    piece(S, [V(-1.9, -1.9, 0.05), V(1.9, -1.9, 0.05), V(1.9, 1.9, 0.05), V(-1.9, 1.9, 0.05)], [0, 1, 0], CREAM2, 0.4);
    brick(s, MIDDLE, 1.26, 3.2, 0.29, 4.6, STEPS, 1, 0, y);
    for (const f of [1, -1]) {
      for (let i = 0; i < 7; i++) brick(s, MIDDLE + f * (4.95 - i * 0.386 - 0.19), -0.2, 3.2, 0.2 + 0.13 + (i + 0.55) * 0.2, 0.39, STEPS, 0.93 + (i % 2) * 0.05, 0, y);
      // square end posts with a panel on each side, and low walls that lead away
      for (const o of [-1.78, 1.78]) { const d = MIDDLE + f * 5.7; brick(s + o, d, -0.2, 0.62, 1.15, 0.62, CREAM, 1, 0, y), brick(s + o, d, 0.95, 0.76, 0.1, 0.76, CREAM, 1.06, 0, y), brick(s + o, d, 0.2, 0.66, 0.55, 0.36, CREAM2, 1, 0, y), brick(s + o, d, 0.2, 0.36, 0.55, 0.66, CREAM2, 1, 0, y), C.post(...toXZ(s + o, d), 0.32); }
      brick(s + e * 3.3, MIDDLE + f * 5.7, -0.2, 2.5, 0.95, 0.34, CREAM, 0.97, 0, y), brick(s + e * 3.3, MIDDLE + f * 5.7, 0.75, 2.5, 0.09, 0.46, CREAM, 1.06, 0, y), brick(s + e * 4.7, MIDDLE + f * 5.7, -0.2, 0.55, 1.1, 0.55, CREAM, 1, 0, y);
      for (const q of [2.4, 3.2, 4, 4.7]) C.post(...toXZ(s + e * q, MIDDLE + f * 5.7), 0.25);
    }
    for (let d = -5.2; d < 5.3; d += 0.45) for (const o of [-1.8, 1.8]) C.post(...toXZ(s + o, MIDDLE + d), 0.26);
  }
  yield;

  // behind each bridge a low white hut that curves with the paving: wide pale doors between white pillars, a mossy tiled roof with
  // sloping ends, and a round window in its end wall
  for (const q of HUTS.slice(1, 3)) {
    const y = Math.min(...q.map(v => C.floor(...v))), n = q.length, e = 2.65, M = 12, IN = [], OUT = [];
    // its two short ends part the outline into the front, which touches the paving, and the back
    const st = q.map(v => toST(...v)), short = q.map((v, i) => [Math.hypot(v[0] - q[(i + 1) % n][0], v[1] - q[(i + 1) % n][1]), i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(v => v[1]).sort((a, b) => a - b);
    const part = [q.slice(short[0] + 1, short[1] + 1), [...q.slice(short[1] + 1), ...q.slice(0, short[0] + 1)].reverse()], nearer = l => l.reduce((v, p) => v + Math.abs(within(OVAL, ...p)), 0) / l.length;
    if (nearer(part[0]) > nearer(part[1])) part.reverse();
    const go = (l, k) => { const d = [0]; l.forEach((v, i) => i && d.push(d[i - 1] + Math.hypot(v[0] - l[i - 1][0], v[1] - l[i - 1][1]))); const w = k * d.at(-1); let i = 1; while (i < l.length - 1 && d[i] < w) i++; const f = (w - d[i - 1]) / (d[i] - d[i - 1] || 1); return [0, 1].map(c => l[i - 1][c] + (l[i][c] - l[i - 1][c]) * f); };
    for (let i = 0; i <= M; i++) IN.push(go(part[0], i / M)), OUT.push(go(part[1], i / M));
    const out = (a, b, c) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], f = m[0] * ((a[0] + b[0]) / 2 - c[0]) + m[1] * ((a[1] + b[1]) / 2 - c[1]) > 0 ? 1 : -1; return [m[0] * f, 0, m[1] * f]; }, side = (a, b, h0, h1, m, o, color, k) => piece(S, [[a[0] + m[0] * o, y + h0, a[1] + m[2] * o], [b[0] + m[0] * o, y + h0, b[1] + m[2] * o], [b[0] + m[0] * o, y + h1, b[1] + m[2] * o], [a[0] + m[0] * o, y + h1, a[1] + m[2] * o]], m, color, k), mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    for (let i = 0; i < M; i++) {
      const c = mid(mid(IN[i], IN[i + 1], 0.5), mid(OUT[i], OUT[i + 1], 0.5), 0.5), f = out(IN[i], IN[i + 1], c);
      side(OUT[i], OUT[i + 1], -0.3, e, out(OUT[i], OUT[i + 1], c), 0, WALL), side(IN[i], IN[i + 1], -0.3, e, f, 0, WALL);
      // four pairs of doors, three pieces of the curve each
      side(IN[i], IN[i + 1], 0.12, 2.2, f, 0.03, DOOR[i % 2]), side(IN[i], IN[i + 1], 0.12, 0.42, f, 0.045, LINE, 1.1);
      for (const k of [0.04, 0.5]) side(mid(IN[i], IN[i + 1], k), mid(IN[i], IN[i + 1], k + 0.035), 0.12, 2.2, f, 0.05, LINE);
      if (i % 3 === 0 || i === M - 1) { const p = i === M - 1 && i % 3 ? IN[M] : IN[i], [s, t] = toST(p[0] + f[0] * 0.08, p[1] + f[2] * 0.08), F2 = Math.atan2(toST(p[0] + f[0], p[1] + f[2])[1] - toST(...p)[1], toST(p[0] + f[0], p[1] + f[2])[0] - toST(...p)[0]); brick(s, t, -0.2, 0.42, e + 0.1, 0.5, WALL, 1.02, F2, y), brick(s, t, 2.2, 0.52, 0.12, 0.6, WALL, 1.05, F2, y), brick(s, t, -0.2, 0.5, 0.45, 0.58, WALL, 0.96, F2, y); }
    }
    const wide = 0.12, L = IN.map((p, i) => mid(p, OUT[i], -wide)), R = OUT.map((p, i) => mid(p, IN[i], -wide));
    for (const [k, j] of [[0, 1], [M, M - 1]]) { // the ends hang over a little too
      const c = mid(IN[j], OUT[j], 0.5), m = out(IN[k], OUT[k], c), w = mid(IN[k], OUT[k], 0.5), l = Math.hypot(OUT[k][0] - IN[k][0], OUT[k][1] - IN[k][1]), d = [(OUT[k][0] - IN[k][0]) / l, (OUT[k][1] - IN[k][1]) / l];
      side(IN[k], OUT[k], -0.3, e, m, 0, WALL);
      for (const [r, o, color] of [[0.52, 0.03, WALL], [0.42, 0.045, LINE], [0.34, 0.06, GLASS]]) piece(S, Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.2832; return [w[0] + d[0] * Math.cos(a) * r + m[0] * o, y + 1.6 + Math.sin(a) * r, w[1] + d[1] * Math.cos(a) * r + m[2] * o]; }), m, color);
      for (const a of [0, 1.05, 2.09]) { const p = [Math.cos(a) * 0.34, Math.sin(a) * 0.34], x = [-Math.sin(a) * 0.02, Math.cos(a) * 0.02]; piece(S, [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([u, v]) => [w[0] + d[0] * (p[0] * u + x[0] * v) + m[0] * 0.075, y + 1.6 + p[1] * u + x[1] * v, w[1] + d[1] * (p[0] * u + x[0] * v) + m[2] * 0.075]), m, WALL); }
      for (const X of [L, R]) (X[k][0] += m[0] * 0.45), (X[k][1] += m[2] * 0.45);
    }
    // the tiles, in rows up to the ridge; at the ends the roof slopes too
    const top = i => { const k = Math.min(M - 1.6, Math.max(1.6, i)), a = Math.floor(k), p = mid(L[a], R[a], 0.5), r = mid(L[Math.min(M, a + 1)], R[Math.min(M, a + 1)], 0.5), w = mid(p, r, k - a); return [w[0], y + e + 1.35, w[1]]; }, eave = p => [p[0], y + e - 0.02, p[1]], ln = (a, b, k) => a.map((c, i) => c + (b[i] - c) * k), roof = (a, b, c, d, seed) => { for (let h = 0; h < 5; h++) { const w = [ln(a, d, h / 5), ln(b, c, h / 5), ln(b, c, (h + 1) / 5), ln(a, d, (h + 1) / 5)], C2 = mid([a[0], a[2]], [b[0], b[2]], 0.5), T2 = [d[0], d[2]], m = [C2[0] - T2[0], C2[1] - T2[1]], z = Math.hypot(...m) || 1; if (h < 4 || Math.hypot(c[0] - d[0], c[2] - d[2]) > 0.01) piece(S, w, [(m[0] / z) * 0.55, 0.83, (m[1] / z) * 0.55], TILES[mix(seed * 7 + h * 3, 5)], 0.94 + (h % 2) * 0.08); else piece(S, [w[0], w[1], d], [(m[0] / z) * 0.55, 0.83, (m[1] / z) * 0.55], TILES[mix(seed, 5)]); } };
    for (let i = 0; i < M; i++) for (const [X, k] of [[L, 0], [R, 40]]) roof(eave(X[i]), eave(X[i + 1]), top(i + 1), top(i), i + k);
    for (const k of [0, M]) roof(eave(L[k]), eave(R[k]), top(k), top(k), k + 90);
    for (const X of [L, R]) for (let i = 0; i < M; i++) beam([X[i][0], y + e - 0.16, X[i][1]], [X[i + 1][0], y + e - 0.16, X[i + 1][1]], 0.1, 0.15, LINE);
  }
  yield;

  // ---- flower beds along both sides of the wide walk
  for (const [t0, t1] of [[-7.35, -4.7], [-15.4, -12.65]]) for (const [a, b] of [[-12, 30], [37.8, 91]]) fill([1600, 0, 1722, 80], slab(a, b, t0, t1), 0.06, SOIL, undefined, 2.5);
  for (let s = -11.5, i = 0; s < 90.5; s += 0.95, i++) {
    if (s > 29.4 && s < 38.4) continue;
    for (const e of [1, -1]) {
      const id = i * 2 + (e > 0 ? 1 : 0), put = (d, w) => toXZ(s + (mix(id * 5 + w, 10) - 5) / 14, -10 + e * d), patch = mix((i >> 2) * 7 + (e > 0 ? 3 : 0), 10);
      // purple cushions lean out over the path in long drifts
      if (patch < 6) { const p = put(3.0 + mix(id, 5) / 12, 1); cushion(...p, 0.62 + mix(id, 6) / 22, 0.5 + mix(id + 2, 5) / 30, UNDER, MINT, id % 40); }
      else cushion(...put(3.1, 1), 0.5, 0.38, GREEN, null, id % 40);
      cushion(...put(3.95, 2), 0.6 + mix(id + 4, 6) / 20, 0.62 + mix(id + 1, 6) / 18, [GREEN[mix(id >> 1, 4)], GREEN[mix(id, 4)]], mix(id, 7) === 0 ? RED : null, id % 37);
      const g = put(4.7, 3);
      if (patch % 3 !== 1) tuft(...g, 1 + mix(id + 3, 10) / 18, HAY[mix(i >> 2, 4)]);
    }
    if (i % 40 === 0) yield;
  }
  // black lamps with a bent neck
  for (const [s, e] of [[-6, 1], [8, -1], [22, 1], [44, -1], [58, 1], [72, -1], [86, 1]]) {
    const [x, y, z] = G(s, -10 + e * 2.95), d = turn(0, -e), arm = k => [x + d[0] * k, z + d[1] * k];
    round(x, y - 0.2, z, 0.8, 0.11, 0.08, BLACK, 6), round(x, y + 0.6, z, 3.7, 0.055, 0.045, BLACK, 6);
    for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map(k => (k / 6) * 3.1416), P = a => { const [X, Z] = arm(0.35 - Math.cos(a) * 0.35); return [X, y + 4.3 + Math.sin(a) * 0.35, Z]; }; beam(P(a), P(b), 0.05, 0.05, BLACK); }
    const [X, Z] = arm(0.7);
    round(X, y + 4.02, Z, 0.2, 0.27, 0.06, BLACK, 8), round(X, y + 3.78, Z, 0.24, 0.1, 0.24, WHITE, 8);
    C.post(x, z, 0.14);
  }
  for (const [s, t] of [[36.9, -20], [30.9, -34], [20.5, -44], [47, -44], [22, -88], [47, -90], [36, -104], [23, -112]]) lampPost(s, t);

  // ---- the café: a long timber building painted green, with a pitched roof and its glass end towards the path
  {
    const y = G(60, -22)[1], s0 = 40.2, s1 = 80, a = -17.6, b = -27.2, m = -22.4, low = 2.75, high = 4.9, V = (s, t, h) => { const [x, z] = toXZ(s, t); return [x, y + h, z]; }, N = (s, t) => { const n = turn(s, t); return [n[0], 0, n[1]]; };
    // boards on the far side and the back end
    for (let s = s0; s < s1 - 0.01; s += 0.6) piece(S, [V(s, a, -0.4), V(s + 0.6, a, -0.4), V(s + 0.6, a, low), V(s, a, low)], N(0, 1), BRICKS[mix(Math.round(s * 10), 3)]);
    for (let t = b; t < a - 0.01; t += 0.6) { const h = q => low + (high - low) * (1 - Math.abs(q - m) / 4.8), e = Math.min(a, t + 0.6); piece(S, [V(s1, t, -0.4), V(s1, e, -0.4), V(s1, e, h(e)), V(s1, t, h(t))], N(1, 0), PAINT[mix(Math.round(t * -10), 3)]); piece(S, [V(s0, t, -0.4), V(s0, e, -0.4), V(s0, e, h(e)), V(s0, t, h(t))], N(-1, 0), BRICKS[mix(Math.round(t * -10), 3)]); }
    // posts and rails in front of the glass
    for (let i = 0; i <= 4; i++) { const t = b + ((a - b) * i) / 4, h = low + (high - low) * (1 - Math.abs(t - m) / 4.8); brick(s0 - 0.06, t, 0, 0.16, h, 0.2, PAINT[2], 1.05, 0, y); }
    brick(s0 - 0.06, m, 2.45, 0.18, 0.26, 9.7, PAINT[0], 1, 0, y);
    // the long side: glass doors between timber posts, boards at the far part
    for (let i = 0; i < 13; i++) { const s = s0 + i * 3.06, open = i < 9; piece(S, [V(s, b, -0.4), V(s + 3.06, b, -0.4), V(s + 3.06, b, low), V(s, b, low)], N(0, -1), open ? GLASS : PAINT[i % 3], open ? 1 + (i % 3) * 0.12 : 1); brick(s, b - 0.05, 0, 0.22, low, 0.18, PAINT[2], 1.05, 0, y); if (open) brick(s + 1.53, b - 0.03, 0, 0.07, low, 0.08, PAINT[1], 1, 0, y), brick(s + 1.53, b - 0.03, 2.1, 3.06, 0.08, 0.08, PAINT[1], 1, 0, y); }
    // shingles, with the ends hanging over
    const rows = 6, long = 21;
    for (const [e, n] of [[b - 0.55, -1], [a + 0.55, 1]]) for (let i = 0; i < long; i++) for (let j = 0; j < rows; j++) { const [p, q] = [i, i + 1].map(k => s0 - 0.8 + ((s1 - s0 + 1.4) * k) / long), T = k => e + ((m - e) * k) / rows, H = k => low - 0.2 + ((high + 0.1 - low + 0.2) * k) / rows; const w = N(0, n * 0.42); piece(S, [V(p, T(j) + 0.1 * n, H(j) - 0.01), V(q, T(j) + 0.1 * n, H(j) - 0.01), V(q, T(j + 1), H(j + 1)), V(p, T(j + 1), H(j + 1))], [w[0], 0.9, w[2]], MOSSY[mix(i * 7 + j * 3 + n, 4)], 0.94 + mix(i + j * 5, 5) / 40); }
    for (const e of [b - 0.55, a + 0.55]) { const p = V(s0 - 0.82, e, low - 0.32), q = V(s0 - 0.82, m, high - 0.02); beam(p, q, 0.12, 0.24, PAINT[0]); }
    for (const [e, n] of [[b - 0.55, -1], [a + 0.55, 1]]) piece(S, [V(s0 - 0.8, e, low - 0.23), V(s1 + 0.6, e, low - 0.23), V(s1 + 0.6, m, high + 0.07), V(s0 - 0.8, m, high + 0.07)], [0, -1, 0], PAINT[1], 0.75);
    // sun panels on the sunny side
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const P = (u, v) => { const f = 0.14 + v * 0.8, w = N(0, -1); return V(s0 + 1.2 + (i + u * 0.95) * 1.62, b - 0.55 + (m - b + 0.55) * f, low - 0.2 + (high + 0.3 - low) * f + 0.1); }, w = N(0, -0.42), q = [P(0, j / 2), P(1, j / 2), P(1, j / 2 + 0.48), P(0, j / 2 + 0.48)]; piece(S, q, [w[0], 0.9, w[2]], PANEL, 1 + ((i + j) % 2) * 0.12); piece(S, [q[0], q[1], ...[1, 0].map(k => q[k].map((c, z) => c + (q[k ? 2 : 3][z] - c) * 0.03 + (z === 1 ? 0.01 : 0)))], [w[0], 0.9, w[2]], FRAME); }
    // closed: green boards all round this end, and paint on the wall along the walk and in the gable
    for (let i = 0; i + 1 < BOARDED.length; i++) {
      const [p, q] = [BOARDED[i], BOARDED[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 1.22), at = k => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n], o = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
      for (const f of [1, -1]) for (let k = 0; k < n; k++) piece(S, [V(...at(k), -0.4), V(...at(k + 1), -0.4), V(...at(k + 1), 2.6), V(...at(k), 2.6)], N(o[0] * -f, o[1] * -f), HOARD[mix(k * 3 + i, 3)], f > 0 ? 1 : 0.8);
      for (let k = 0; k <= n; k++) { const [s, t] = at(k); brick(s, t, 0, 0.05, 2.62, 0.05, DIM, 1, 0, y); }
      brick((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 2.56, Math.abs(q[0] - p[0]) + 0.14, 0.09, Math.abs(q[1] - p[1]) + 0.14, DIM, 1.1, 0, y);
    }
    for (let i = 0; i < 12; i++) mural([0, 7, 14, 3, 11, 18, 5, 9, 16, 1, 12, 8][i], [s1 - 3.1 - i * 3.1, a + 0.01], [s1 - i * 3.1, a + 0.01], y + 0.1, y + 2.45);
    mural(31, [36.85, -23.6], [36.85, -20.5], y + 0.7, y + 1.9, 0.9), mural(29, [36.85, -28.6], [36.85, -26], y + 0.8, y + 1.8, 0.9), mural(28, [47, -31.36], [44.4, -31.36], y + 0.8, y + 1.8, 0.9);
    mural(4, [s0 - 0.12, m + 0.05], [s0 - 0.12, m + 2.3], y + 2.85, y + 3.85), mural(13, [s0 - 0.12, m - 2.3], [s0 - 0.12, m - 0.05], y + 2.85, y + 3.85);
    brick(66, -20.2, 3.4, 0.22, 1.1, 0.22, WHITE, 1, 0, y), brick(66, -20.2, 4.5, 0.36, 0.1, 0.36, WHITE, 1, 0, y);
    // the canopy on thin posts, along the side and round the end
    const roof = (p, q, r, t) => { brick((p + q) / 2, (r + t) / 2, 2.62, q - p, 0.09, t - r, PAINT[1], 1.05, 0, y); };
    roof(37.3, 68, -31.2, b - 0.1), roof(37.3, s0 - 0.1, b - 0.1, a);
    for (let s = 37.5; s < 68.2; s += 3.36) brick(s, -31, 0, 0.09, 2.62, 0.09, PAINT[0], 0.9, 0, y);
    for (const t of [-24, -20.5, -17.8]) brick(37.5, t, 0, 0.09, 2.62, 0.09, PAINT[0], 0.9, 0, y);
  }
  yield;
  // tall grasses with red and purple flowers round the lawn in front of it
  for (let i = 0; i < 210; i++) {
    const side = i % 3, s = side === 0 ? 38.6 + mix(i * 7, 30) / 10 : side === 1 ? 41 + mix(i * 11, 180) / 10 : 26.6 + mix(i * 13, 25) / 10, t = side === 1 ? -41 + mix(i * 5, 28) / 10 : -39 + mix(i * 5, 150) / 10, [x, z] = toXZ(s, side === 0 ? Math.min(-34.5, t) : t);
    i % 4 === 0 ? cushion(x, z, 0.5, 0.55, GREEN, i % 8 ? RED : MINT, i) : tuft(x, z, 0.9 + mix(i, 10) / 11, i % 5 ? HAY[i % 3] : GREEN[i % 4]);
  }
  yield;

  // ---- the way in from Union Road, at the north-east corner: a green sign on the left, and rough stones along the path. No other
  // way in has them
  const board = document.createElement('canvas'), g = board.getContext('2d');
  board.width = 512, board.height = 288;
  g.fillStyle = '#2aa84a', g.fillRect(0, 0, 512, 288);
  g.fillStyle = '#8fd14a', g.beginPath(), g.moveTo(512, 176), g.lineTo(512, 288), g.lineTo(330, 288), g.fill();
  g.fillStyle = '#1f8a3a', g.beginPath(), g.moveTo(512, 226), g.lineTo(512, 288), g.lineTo(410, 288), g.fill();
  g.fillStyle = '#ffffff', g.font = '600 46px system-ui, sans-serif', g.fillText('Welcome to', 40, 82), g.font = '800 88px system-ui, sans-serif', g.fillText('The Level', 36, 170);
  // three plain pictures: a tree, a skateboard and a drop of water
  g.beginPath(), g.arc(62, 218, 19, 0, 7), g.fill(), g.fillRect(58, 230, 8, 28), g.fillRect(112, 226, 74, 9), g.beginPath(), g.arc(128, 246, 8, 0, 7), g.arc(171, 246, 8, 0, 7), g.fill(), g.beginPath(), g.moveTo(230, 200), g.quadraticCurveTo(254, 238, 230, 256), g.quadraticCurveTo(206, 238, 230, 200), g.fill();
  const face = new THREE.CanvasTexture(board), flat = [], pic = [];
  face.colorSpace = THREE.SRGBColorSpace, face.anisotropy = 4;
  {
    const a = [-75, 153], b = [41, 40];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1], d[0]], ins = q => within(PARK, ...toXZ(a[0] + d[0] * q, a[1] + d[1] * q));
    let from = 0;
    while (from < 40 && ins(from) < 5.5) from += 0.5;
    const P = (q, o) => [a[0] + d[0] * q + n[0] * o, a[1] + d[1] * q + n[1] * o], ang = Math.atan2(d[1], d[0]);
    // facing whoever comes in
    const [s, t] = P(from, -4.6), y = G(s, t)[1];
    for (const o of [-1.02, 1.02]) { const p = [s + n[0] * o, t + n[1] * o]; brick(...p, -0.2, 0.09, 3.15, 0.09, SIGN, 1, ang, y), C.post(...toXZ(...p), 0.12); }
    brick(s, t, 1.72, 0.05, 1.12, 1.98, SIGN, 1, ang, y);
    for (const f of [1, -1]) { const V = (o, h) => { const [x, z] = toXZ(s + n[0] * o - d[0] * 0.04 * f, t + n[1] * o - d[1] * 0.04 * f); return [x, y + h, z]; }, e = 0.97 * f; const q = [V(e, 1.74), V(-e, 1.74), V(-e, 2.82), V(e, 2.82)], A = q[1].map((c, i) => c - q[0][i]), N = turn(-d[0] * f, -d[1] * f), right = A[2] * -1 * N[0] + A[0] * N[1] > 0; const u = right ? [0, 1, 1, 0] : [1, 0, 0, 1], o = right ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const i of o) flat.push(...q[i]), pic.push(u[i], i > 1 ? 1 : 0); }
    for (let q = from - 2; q < from + 26; q += 0.72) for (const e of [1, -1]) { const i = Math.round(q * 10) + (e > 0 ? 500 : 0), p = P(q, e * 2.5); if (mix(i, 14)) brick(...p, -0.15, 0.6 + mix(i, 10) / 50, (e > 0 ? 0.42 : 0.24) + mix(i + 3, 10) / 45, 0.34 + mix(i + 1, 8) / 50, STONE[mix(i, 4)], 0.92 + mix(i, 5) / 40, ang + (mix(i, 11) - 5) / 28); }
  }
  { const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3)), m.setAttribute('uv', new THREE.Float32BufferAttribute(pic, 2)), m.computeVertexNormals(); const M = new THREE.Mesh(m, new THREE.MeshLambertMaterial({ map: face, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: face, emissiveIntensity: 0.35 })); M.castShadow = false; group.add(M); }

  // ---- the way in to the playground: grey railings, an open yellow gate and green boards, with boulders and grasses behind
  const rail = PLAY.map(p => toST(...p)).slice(8, 32), GATE = 32;
  let gap = [];
  rail.forEach((p, i) => {
    const q = rail[i + 1];
    if (!q) return;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(l / 1.9));
    for (let k = 0; k < m; k++) {
      const [a, b] = [k / m, (k + 1) / m].map(u => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]);
      if (Math.min(a[0], b[0]) < GATE + 1.5 && Math.max(a[0], b[0]) > GATE - 1.5) { gap.push(a, b); continue; }
      brick(...a, -0.1, 0.07, 1.25, 0.07, RAIL);
      for (let h = 0; h < 6; h++) { const A = G(...a, 0.2 + h * 0.19), B = G(...b, 0.2 + h * 0.19); beam(A, B, 0.025, 0.03, RAIL); }
    }
  });
  gap.sort((a, b) => a[0] - b[0]);
  if (gap.length) {
    const a = gap[0], b = gap.at(-1);
    for (const p of [a, b]) brick(...p, -0.1, 0.16, 1.5, 0.16, RAIL, 0.9), C.post(...toXZ(...p), 0.15);
    // swung open, so that anybody can ride in
    for (const [p, e] of [[a, 1], [b, -1]]) for (const [u, w] of [[0.05, 0.09], [1.35, 0.09]]) { const f = [p[0] + e * 0.25 * u, p[1] - u]; brick(...f, 0.05, 0.06, 1.2, w, YELLOW); }
    for (const [p, e] of [[a, 1], [b, -1]]) { const f = u => [p[0] + e * 0.25 * u, p[1] - u]; for (const h of [0.12, 1.15]) beam(G(...f(0.05), h), G(...f(1.35), h), 0.05, 0.07, YELLOW); for (let u = 0.2; u < 1.3; u += 0.16) brick(...f(u), 0.15, 0.03, 1, 0.03, YELLOW); }
    for (const [p, e, w] of [[a, -1, 1.1], [b, 1, 0.8]]) brick(p[0] + e * (0.2 + w / 2), p[1] + 0.1, 0.55, w, 0.75, 0.04, BOARD), brick(p[0] + e * (0.2 + w / 2), p[1] + 0.125, 1.1, w * 0.7, 0.07, 0.02, WHITE), brick(p[0] + e * (0.2 + w / 2), p[1] + 0.125, 0.9, w * 0.5, 0.05, 0.02, WHITE);
  }
  const rock = (s, t, r, i) => { const [x, y, z] = G(s, t, -0.1), n = 7, P = (k, j) => { const a = (k / n) * 6.2832 + i, w = r * [1, 1.05, 0.55][j] * (0.8 + mix(i * 9 + (k % n) * 5 + j, 10) / 26); return [x + Math.cos(a) * w, y + r * [0, 0.55, 1.05][j], z + Math.sin(a) * w * 0.8]; }; for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * 6.2832 + i; for (const j of [0, 1]) piece(S, [P(k, j), P(k + 1, j), P(k + 1, j + 1), P(k, j + 1)], [Math.cos(a) * 0.8, 0.2 + j * 0.6, Math.sin(a) * 0.8], STONE[mix(k + i + j, 4)], 0.95); piece(S, [P(k, 2), P(k + 1, 2), [x, y + r * 1.12, z]], [0, 1, 0], STONE[mix(i, 4)]); } C.post(x, z, r * 0.8); };
  [[26, -90], [23.6, -92.4], [43.4, -91.8], [40.8, -94], [44.8, -89.6], [21, -98], [42, -99.5], [23, -104], [38.6, -106], [46.5, -96]].forEach(([s, t], i) => rock(s, t, 0.5 + mix(i, 5) / 9, i));
  for (let i = 0; i < 90; i++) { const c = [[24, -88], [28, -89], [36.6, -89], [41, -88.5], [47, -87], [20, -95], [43, -96.5], [30.5, -96]][i % 8], [x, z] = toXZ(c[0] + (mix(i * 3, 20) - 10) / 9, c[1] + (mix(i * 5, 20) - 10) / 11); tuft(x, z, 0.75 + mix(i, 8) / 14, i % 3 ? HAY[i % 4] : GREEN[i % 4]); }
  // the lookout: a small wooden tower with a pointed roof
  {
    const [s, t] = [39.6, -91.7], y = G(s, t)[1];
    for (const a of [-1, 1]) for (const b of [-1, 1]) brick(s + a, t + b, -0.1, 0.16, 3.5, 0.16, BEAM[0], 1.2, 0, y), C.post(...toXZ(s + a, t + b), 0.15);
    brick(s, t, 1.35, 2.3, 0.14, 2.3, WOOD[1], 0.9, 0, y);
    for (const [a, b, w, d] of [[0, 1, 2, 0.05], [1, 0, 0.05, 2], [-1, 0, 0.05, 2]]) for (const h of [1.7, 2, 2.3]) brick(s + a, t + b, h, w, 0.16, d, WOOD[mix(h * 10, 3)], 0.85, 0, y);
    const V = (a, b, h) => { const [x, z] = toXZ(s + a, t + b); return [x, y + h, z]; }, q = [[-1.55, -1.55], [1.55, -1.55], [1.55, 1.55], [-1.55, 1.55]];
    q.forEach((p, i) => { const r = q[(i + 1) % 4], n = turn((p[0] + r[0]) / 3, (p[1] + r[1]) / 3); piece(S, [V(...p, 3.3), V(...r, 3.3), V(0, 0, 4.7)], [n[0], 0.8, n[1]], BEAM[i % 3], 1.25), piece(S, [V(...p, 3.3), V(...r, 3.3), V(0, 0, 4.7)], [-n[0], -0.8, -n[1]], BEAM[1], 0.6); });
    for (let i = 0; i < 6; i++) brick(s, t - 1.2 - i * 0.28, 1.2 - i * 0.22, 1, 0.07, 0.24, WOOD[2], 0.9, 0, y);
  }
  yield;
  yield* unionRoad({ C, S, piece, tuft, leafy, group, brick, round, beam });
  yield* entrance({ C, S, piece, leafy, group, brick, round, beam });
  yield* circle({ C, S, piece, fill, tuft, leafy, group, brick, round, beam });
  yield* pitWall({ C, S, piece, tuft, group });
  return fountain(C, group);
}

// ---- water: jets of drops that rise and fall in the graphics chip, and a wet shine on the paving
const MID = [32.3, -62.6], HALF = [5.2, 16.2];
function fountain(C, group) {
  const jets = places(), pos = [], jet = [], uv = [];
  const spots = jets.map(q => toXZ(...q)), DROPS = 26;
  spots.forEach(([x, z], n) => { const y = C.floor(x, z) + 0.16; for (let i = 0; i < DROPS; i++) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) pos.push(x, y, z), jet.push(n * 0.37, i / DROPS, (i * 0.618) % 1), uv.push(a, b); });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute('jet', new THREE.Float32BufferAttribute(jet, 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const U = { t: { value: 0 }, car: { value: new THREE.Vector3(0, 0, 1e9) } };
  const water = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 jet; uniform float t; uniform vec3 car; varying vec2 q; varying float a;
void main() {
  // every jet breathes on its own; one that something rides over is pressed flat and sprays wide
  float near = 1. - smoothstep(.7, 1.7, distance(position.xz, car.xz)), high = (1.15 + .95 * sin(t * .55 + jet.x * 2.3) * sin(t * .21 + jet.x)) * mix(1., .4, near) + .25;
  float speed = 1. / sqrt(high * .82), k = fract(t * .5 * speed + jet.y), side = jet.z * 6.2832;
  vec3 p = position;
  p.y += high * 4. * k * (1. - k);
  p.xz += vec2(cos(side), sin(side)) * (.03 + k * k * (.16 + near * 1.1) * (.4 + jet.z));
  vec4 v = viewMatrix * vec4(p, 1.);
  float size = .028 + .035 * k, fast = abs(1. - 2. * k);
  v.xy += uv * vec2(size, size * (1.2 + 4.5 * fast));
  q = uv; a = mix(.8, .45, k) * (1. - smoothstep(60., 130., -v.z));
  gl_Position = projectionMatrix * v;
}`,
    fragmentShader: `varying vec2 q; varying float a;
void main() { float d = dot(q, q); if (d > 1.) discard; gl_FragColor = vec4(vec3(.86, .91, .95), a * (1. - d * .7));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  water.frustumCulled = true;
  // the wet part of the floor, in rings so that it follows the ground
  const w = [], shape = (a, r) => { const c = Math.cos(a), s = Math.sin(a), e = 1 / (Math.abs(c) ** 2.6 + Math.abs(s) ** 2.6) ** (1 / 2.6); return [MID[0] + c * e * HALF[0] * r, MID[1] + s * e * HALF[1] * r]; };
  const P = (a, r) => { const [x, z] = toXZ(...shape(a, r)); return [x, C.floor(x, z) + 0.2, z, r]; };
  for (let i = 0; i < 40; i++) for (let j = 0; j < 4; j++) { const [a, b] = [i, i + 1].map(k => (k / 40) * 6.2832), q = [P(a, j / 4), P(b, j / 4), P(b, (j + 1) / 4), P(a, (j + 1) / 4)]; for (const k of [0, 2, 1, 0, 3, 2]) w.push(q[k]); }
  const f = new THREE.BufferGeometry();
  f.setAttribute('position', new THREE.Float32BufferAttribute(w.flatMap(v => v.slice(0, 3)), 3)), f.setAttribute('edge', new THREE.Float32BufferAttribute(w.map(v => v[3]), 1));
  const wet = new THREE.Mesh(f, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: 'attribute float edge; varying vec3 p; varying float e; void main() { p = position; e = edge; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t; varying vec3 p; varying float e;
float h(vec2 v) { return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 v) { vec2 i = floor(v), f = fract(v); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main() {
  float w = n(p.xz * .55) * .6 + n(p.xz * 1.7) * .4, wet = smoothstep(.1, .45, w + (1. - e) * .9 - .32);
  vec3 to = normalize(cameraPosition - p);
  vec2 r = vec2(n(p.xz * 5. + t * 1.3), n(p.zx * 5. - t * 1.1)) - .5;
  float up = clamp(to.y + r.x * .12, 0., 1.), shine = pow(1. - up, 3.) * .75 + .04;
  vec3 sky = mix(vec3(.62, .72, .82), vec3(.24, .42, .68), clamp(up * 1.6 + r.y * .3, 0., 1.));
  gl_FragColor = vec4(mix(vec3(.035, .034, .032), sky, shine), wet * .5);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  wet.renderOrder = 1, water.renderOrder = 2;
  group.add(wet, water);
  // t in seconds, and where the player is. Says how many jets are being ridden through
  return (t, x, z) => { U.t.value = t % 1000; U.car.value.set(x, 0, z); return Math.abs(x - 1644) + Math.abs(z - 90) < 60 && spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 0.95); };
}
