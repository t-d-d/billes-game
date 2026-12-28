// The way in to The Level from St Peter's Place: a folded metal arch, curved cream walls with lamps, a stone lodge and a kiosk. Made
// by looking at a photograph, which is not used as a picture here. Everything is measured from the middle of the arch's foot line:
// b to the right as you come in, a into the park.
import * as THREE from 'three';
import { col, cols, mix } from './paint.js';
import { toST } from './skate.js';
import { ARM, BOLLARDS, LEGS, doorway } from './city.js';

const CREAM = col('#f1ead8'), CREAM2 = col('#dcd3bf'), PLATE = cols('#4a4642', '#6a625a', '#37342f', '#7d7265'), EDGE = col('#c9cdd0'), FLAGS = cols('#e2dccb', '#d9d2c0', '#e8e2d2', '#d3ccbb'), GRIT = col('#cdb596'), WALK = col('#aba499'), WALK2 = col('#b9b2a6'), BLACK = col('#1b1d1f'), BRONZE = col('#5d5344'), GLOBE = col('#f2efe2'),
  RUBBLE = cols('#b3aca0', '#a29b8f', '#c3bcae', '#958e84', '#b9ae9c', '#aaa294'), SLATE = cols('#5a5e65', '#5f636a', '#555960'), DOOR = col('#e3ad3c'), DOOR2 = col('#f1efe8'), PANE = col('#3a4850'), KIOSK = cols('#25282b', '#1c1f22'), TRIM = col('#8a8f93'), COUNTER = col('#a5815a'), GLOW = col('#ffe2a0'), TIMBER = cols('#8b6a48', '#7a5c3e', '#967451'), POST = cols('#8f7c5e', '#7f6e54'),
  BUSH = cols('#4d7a33', '#5d8a3b', '#6d9545', '#3f6a2c'), HOOP = col('#a7adb1'), FENCE = cols('#4a4543', '#554f4b', '#403c3b'), LOCKER = col('#dfe3df'), LILAC = cols('#b48fd0', '#c8aade', '#a47fc4');

export function* entrance({ C, S, piece, leafy, group, brick, round, beam }) {
  const P = (b, a, h = 0) => { const [x, z] = doorway(b, a); return [x, C.floor(x, z) + h, z]; }, dir = (b, a) => { const p = doorway(0, 0), q = doorway(b, a); return [q[0] - p[0], q[1] - p[1]]; }, y0 = P(0, 0)[1];
  const o = toST(...doorway(0, 0)), e = toST(...doorway(1, 0)), TURN = Math.atan2(e[1] - o[1], e[0] - o[0]), N = (b, a, u = 0) => { const [x, z] = dir(b, a); return [x, u, z]; };
  // a block with its middle at b, a; and a flat shape at a height of its own
  const block = (b, a, h, w, tall, d, color, k = 1, turn = 0, y = y0) => brick(...toST(...doorway(b, a)), h, w, tall, d, color, k, TURN - turn, y), V = (b, a, h) => { const [x, z] = doorway(b, a); return [x, y0 + h, z]; };

  // ---- the ground: large pale slabs outside, gravel with a smooth strip between the walls, and a wide path in
  const flat = (b0, b1, a0, a1, lift, color, k) => piece(S, [[b0, a0], [b1, a0], [b1, a1], [b0, a1]].map(([b, a]) => { const [x, z] = doorway(b, a); return [x, C.floor(x, z) + C.raise(x, z) * 1.2 + lift, z]; }), [0, 1, 0], color, k);
  // the slabs stop at the kerb of the road
  const near = [];
  for (let r = 0; r < C.roadLen.length; r++) if ((C.roadKind[r] & 31) < 6) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) { const q = [0, 1, 2, 3].map(k => C.roadPts[i * 2 + k] / C.unit); if (Math.min(Math.hypot(q[0] - 1601, q[1] - 200), Math.hypot(q[2] - 1601, q[3] - 200)) < 60) near.push([...q, C.roadWide[r] / 20]); }
  const kerb = (b, a) => { const [x, z] = doorway(b, a); return Math.min(...near.map(([p, q, u, v, w]) => { const dx = u - p, dz = v - q, t = Math.min(1, Math.max(0, ((x - p) * dx + (z - q) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - p - dx * t, z - q - dz * t) - w; })); };
  for (let j = 0; j < 9; j++) for (let i = -1; i < 30; i++) {
    const a = -1.3 - j * 0.8, p = Math.max(-13, -13 + i + (j % 2) * 0.5), q = Math.min(16, -12 + i + (j % 2) * 0.5);
    if (q - p < 0.1) continue;
    const deep = [p, q].map(b => { let d = 0.79; while (d > 0 && kerb(b, a - d) < 0.32) d -= 0.05; return d; });
    if (Math.max(...deep) < 0.1) continue;
    piece(S, [[p + 0.012, a - 0.012], [q - 0.012, a - 0.012], [q - 0.012, a - Math.max(0.012, deep[1])], [p + 0.012, a - Math.max(0.012, deep[0])]].map(([b, a]) => { const [x, z] = doorway(b, a); return [x, C.floor(x, z) + C.raise(x, z) * 1.2 + 0.19, z]; }), [0, 1, 0], FLAGS[mix(i * 7 + j * 3 + 9, 4)], 0.97 + mix(i + j * 5 + 1, 6) / 100);
  }
  for (let j = 0; j < 7; j++) { // it narrows with the walls
    const a = [-1.3, -0.8, -0.2, 0.4, 1, 1.5, 1.9, 2.3], w = a => ARM.reduce((v, p) => (Math.abs(p[1] - a) < Math.abs(v[1] - a) ? p : v))[0], [p, q] = [a[j], a[j + 1]], u = w((p + q) / 2);
    for (const s of [1, -1]) flat(...(s > 0 ? [0.65, u] : [-u, -0.65]), p, q, 0.18, GRIT, 1);
    flat(-0.65, 0.65, p, q, 0.18, WALK2, 1);
  }
  for (let a = 2.3; a < 27; a += 1.3) for (const s of [-1, 0, 1]) flat(s * 1.45 - 0.725, s * 1.45 + 0.725, a, a + 1.3, 0.16, s ? WALK : WALK2, 0.97 + mix(Math.round(a * 10) + s, 7) / 110);
  yield;

  // ---- the arch: folded plates, dark with a pale edge
  {
    const L = LEGS, rim = [[-L, -0.2], [-L - 0.1, 1.15], [-L + 0.02, 2.3], [-L + 0.32, 2.9], [-1.62, 3.42], [-1.34, 3.4], [-1.08, 3.98], [-0.52, 4.42], [0.06, 4.86], [0.62, 4.66], [1.24, 4.36], [1.7, 3.72], [2.36, 3.12], [L - 0.12, 2.42], [L + 0.1, 1.3], [L, -0.2]], n = rim.length;
    const at = (i, inn, a) => { const p = rim[i], q = [rim[Math.max(0, i - 1)], rim[Math.min(n - 1, i + 1)]], t = [q[1][0] - q[0][0], q[1][1] - q[0][1]], l = Math.hypot(...t); return V(p[0] + (t[1] / l) * inn, a, p[1] - (t[0] / l) * inn); };
    for (let i = 0; i + 1 < n; i++) {
      const m = [(rim[i][0] + rim[i + 1][0]) / 2, (rim[i][1] + rim[i + 1][1]) / 2 - 1.8], l = Math.hypot(...m), up = m[1] / l, out = m[0] / l, deep = j => 0.14 + mix(j * 5 + 3, 7) / 20, F = 1.9, B = 2.8, M = j => 2.15 + mix(j * 3, 5) / 9;
      const both = (q, nn, c, k = 1) => { piece(S, q, nn, c, k), piece(S, q, nn.map(v => -v), c, k * 0.8); };
      both([at(i, 0, F), at(i + 1, 0, F), at(i + 1, deep(i + 1), M(i + 1)), at(i, deep(i), M(i))], N(-out * 0.5, -0.8, -up * 0.5), PLATE[mix(i * 7, 4)]);
      both([at(i, deep(i), M(i)), at(i + 1, deep(i + 1), M(i + 1)), at(i + 1, 0, B), at(i, 0, B)], N(-out * 0.6, 0.6, -up * 0.6), PLATE[mix(i * 5 + 2, 4)]);
      both([at(i, -0.02, F), at(i + 1, -0.02, F), at(i + 1, -0.02, B), at(i, -0.02, B)], N(out, 0, up), PLATE[mix(i * 3 + 1, 4)]);
      for (const a of [F - 0.015, B + 0.015]) both([at(i, -0.04, a), at(i + 1, -0.04, a), at(i + 1, 0.04, a), at(i, 0.04, a)], N(0, a < 2.3 ? -1 : 1), EDGE);
    }
    for (const s of [1, -1]) for (const a of [2.1, 2.5]) C.post(...doorway(s * L, a), 0.14);
  }
  // two short posts in the path, wide enough apart for a car
  for (const s of [1, -1]) { const [x, y, z] = P(s * BOLLARDS, 3.9); round(x, y - 0.1, z, 0.95, 0.12, 0.11, POST[0], 8), round(x, y + 0.85, z, 0.05, 0.11, 0.03, POST[1], 8, 1.1), C.post(x, z, 0.12); }

  // ---- the cream walls, like open arms, with an ornate lamp half way
  for (const s of [1, -1]) {
    const n = ARM.length, tall = i => (i < n * 0.42 || i > n * 0.62 ? 0.95 : 0.62);
    // one smooth face along each side, with a coping on top and a plinth at the foot
    const out = ARM.map((p, i) => { const u = ARM[Math.max(0, i - 1)], v = ARM[Math.min(n - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }), at = (i, o, h) => V((ARM[i][0] + out[i][0] * o) * s, ARM[i][1] + out[i][1] * o, h), way = (i, f) => N(out[i][0] * s * f, out[i][1] * f);
    for (let i = 0; i + 1 < n; i++) {
      const h = tall(i), face = (o, lo, hi, c, k) => { for (const f of [1, -1]) { const [x, y] = s * f > 0 ? [i, i + 1] : [i + 1, i]; piece(S, [at(x, o * f, lo), at(y, o * f, lo), at(y, o * f, hi), at(x, o * f, hi)], [way(x, f), way(y, f), way(y, f), way(x, f)], c, k); } }, lid = (o, y, up) => piece(S, [at(i, o, y), at(i + 1, o, y), at(i + 1, -o, y), at(i, -o, y)], [0, up, 0], CREAM, up > 0 ? 1.05 : 0.7);
      face(0.18, -0.2, h, CREAM, 0.97), face(0.25, h, h + 0.11, CREAM, 1.02), lid(0.25, h + 0.11, 1), lid(0.25, h, -1), face(0.22, -0.2, 0.16, CREAM2, 1), lid(0.22, 0.16, 1);
      C.post(...doorway(((ARM[i][0] + ARM[i + 1][0]) / 2) * s, (ARM[i][1] + ARM[i + 1][1]) / 2), 0.24);
    }
    // square posts at the ends, and beside the lamp
    for (const [i, h, w] of [[0, 1.02, 0.56], [Math.floor(n * 0.42), 0.98, 0.42], [Math.ceil(n * 0.62), 0.98, 0.42], [n - 1, 1.12, 0.62]]) {
      const [b, a] = ARM[i];
      block(b * s, a, -0.2, w, h + 0.2, w, CREAM, 1), block(b * s, a, h, w + 0.16, 0.12, w + 0.16, CREAM, 1.06), block(b * s, a, -0.2, w + 0.1, 0.38, w + 0.1, CREAM2);
      if (w > 0.5) block(b * s, a, 0.3, w + 0.03, h - 0.45, w * 0.56, CREAM2, 1.03), block(b * s, a, 0.3, w * 0.56, h - 0.45, w + 0.03, CREAM2, 1.03);
      C.post(...doorway(b * s, a), w * 0.6);
    }
    const [b, a] = ARM[Math.round(n * 0.52)], [x, , z] = P(b * s, a);
    block(b * s, a, -0.2, 0.62, 0.95, 0.62, CREAM), block(b * s, a, 0.75, 0.76, 0.1, 0.76, CREAM, 1.05);
    for (const [h, d, r0, r1, c] of [[0.85, 0.1, 0.27, 0.25, BRONZE], [0.95, 0.24, 0.24, 0.12, BRONZE], [1.19, 0.2, 0.13, 0.19, BRONZE], [1.39, 0.18, 0.19, 0.09, BRONZE], [1.57, 0.08, 0.13, 0.13, BLACK], [1.65, 2.1, 0.075, 0.05, BLACK], [2.55, 0.09, 0.1, 0.1, BLACK], [3.75, 0.1, 0.06, 0.15, BLACK], [3.85, 0.42, 0.13, 0.22, GLOBE], [4.27, 0.05, 0.26, 0.26, BLACK], [4.32, 0.2, 0.25, 0.05, BLACK], [4.52, 0.16, 0.03, 0.01, BLACK]]) round(x, y0 + h, z, d, r0, r1, c, 8);
    for (const f of [1, -1]) beam(V(b * s, a, 3.45), V(b * s + f * 0.36, a, 3.45), 0.035, 0.035, BLACK);
  }
  yield;

  // ---- the lodge on the left: rough stone, cream edges, a slate roof and two doors in its end
  {
    const b0 = -13.7, b1 = -6.9, a0 = 0.35, a1 = 14.1, mid = (b0 + b1) / 2, low = 2.5, high = 4.75, roofAt = b => low + (high - low) * (1 - Math.abs(b - mid) / ((b1 - b0) / 2));
    // stones in rows; those in the gable are cut off by the roof
    const wall = (p, q, n, top, w, tall, seed) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), on = (u, h) => V(p[0] + ((q[0] - p[0]) * u) / l, p[1] + ((q[1] - p[1]) * u) / l, h);
      for (let h = -0.25, r = 0; h < high; h += tall, r++) for (let u = -(r % 2) * w * 0.5, i = 0; u < l; i++) {
        const v = u + w * (0.7 + mix(seed + r * 31 + i * 7, 10) / 16), A = Math.max(0, u), B = Math.min(l, v), t = [Math.min(h + tall, top(A)), Math.min(h + tall, top(B))];
        if (B > A && (t[0] > h || t[1] > h)) piece(S, [on(A, h), on(B, h), on(B, Math.max(h, t[1])), on(A, Math.max(h, t[0]))], n, RUBBLE[mix(seed + r * 13 + i * 5, 6)], 0.9 + mix(seed + i * 3 + r, 9) / 50);
        u = v;
      }
    };
    wall([b0, a0], [b1, a0], N(0, -1), u => roofAt(b0 + u), 0.5, 0.27, 3), wall([b0, a1], [b1, a1], N(0, 1), u => roofAt(b0 + u), 0.8, 0.45, 9);
    wall([b1, a0], [b1, a1], N(1, 0), () => low, 0.7, 0.36, 21), wall([b0, a0], [b0, a1], N(-1, 0), () => low, 0.9, 0.45, 40);
    yield;
    for (const b of [b0, b1]) for (let h = 0, i = 0; h < low - 0.2; h += 0.34, i++) block(b, a0, h, i % 2 ? 0.36 : 0.56, 0.32, i % 2 ? 0.56 : 0.36, CREAM, 0.98);
    // the roof hangs over, with a broad cream board along each slope of the gable
    const over = 0.4, slope = (high - low) / ((b1 - b0) / 2);
    for (const s of [1, -1]) {
      const E = mid + s * ((b1 - b0) / 2 + over), eh = low - over * slope + 0.08, n = N(s * slope, 0, 1), m = 12;
      for (let i = 0; i < m; i++) for (let j = 0; j < 6; j++) { const a = k => a0 - over + ((a1 - a0 + over * 2) * k) / m, r = k => [E + (mid - E) * (k / 6), eh + (high + 0.08 - eh) * (k / 6)]; piece(S, [[r(j), i], [r(j), i + 1], [r(j + 1), i + 1], [r(j + 1), i]].map(([v, k]) => V(v[0], a(k), v[1])), n, SLATE[mix(i * 5 + j * 11, 3)], 0.96 + (j % 2) * 0.07); }
      for (const [f, a] of [[-1, a0 - over - 0.02], [1, a1 + over + 0.02]]) piece(S, [V(E, a, eh - 0.24), V(mid, a, high - 0.18), V(mid, a, high + 0.14), V(E, a, eh + 0.06)], N(0, f), CREAM, 1.04);
      piece(S, [V(E, a0 - over, eh - 0.02), V(mid, a0 - over, high - 0.02), V(mid, a0, high - 0.02), V(E, a0, eh - 0.02)], [0, -1, 0], CREAM2, 0.7);
      piece(S, [V(E, a0 - over, eh - 0.16), V(E, a1 + over, eh - 0.16), V(E, a1 + over, eh + 0.06), V(E, a0 - over, eh + 0.06)], N(s, 0), CREAM2);
    }
    block(mid, (a0 + a1) / 2, high, 0.24, 0.14, a1 - a0 + over * 2, SLATE[0], 1.1);
    // the doors: yellow and white, with arched panes, a dark light above and a cream frame
    const D = (b, h, w, tall, out, c, k = 1) => piece(S, [V(b - w / 2, a0 - out, h), V(b + w / 2, a0 - out, h), V(b + w / 2, a0 - out, h + tall), V(b - w / 2, a0 - out, h + tall)], N(0, -1), c, k), c = mid + 0.5;
    block(c, a0 - 0.02, 0, 2.9, 2.72, 0.16, CREAM, 1), D(c, 0.08, 2.4, 2.45, 0.11, DOOR2), D(c, 2.2, 2.3, 0.28, 0.12, PANE, 0.7);
    for (const [b, color] of [[-0.88, DOOR2], [-0.3, DOOR], [0.3, DOOR], [0.88, DOOR2]]) {
      D(c + b, 0.1, 0.54, 2.02, 0.125, color), D(c + b, 0.22, 0.38, 0.62, 0.135, color, 0.9), D(c + b, 1, 0.36, 0.72, 0.135, PANE);
      piece(S, Array.from({ length: 7 }, (_, i) => V(c + b + Math.cos((i / 6) * 3.1416) * 0.18, a0 - 0.135, 1.72 + Math.sin((i / 6) * 3.1416) * 0.18)), N(0, -1), PANE);
    }
    for (const a of [4, 8, 11.6]) for (const s of [1, -1]) { const b = s > 0 ? b1 : b0; for (const [w, h, t, d, color] of [[1.2, 0.95, 1.25, 0.1, CREAM], [0.95, 1.07, 1, 0.14, PANE], [0.05, 1.07, 1, 0.17, DOOR2]]) block(b, a, h, d, t, w, color); }
  }
  yield;

  // ---- the kiosk on the right: dark boards, a canopy with small lights, tables outside. Its name is in the open map data
  {
    const b0 = 6.4, b1 = 13.9, a0 = 8.5, a1 = 12.4, mid = (b0 + b1) / 2, m = (a0 + a1) / 2, top = 2.95;
    block(mid, m, -0.2, b1 - b0, top + 0.2, a1 - a0, KIOSK[0]);
    for (let h = 0.2; h < top; h += 0.3) block(mid, m, h, b1 - b0 + 0.03, 0.035, a1 - a0 + 0.03, KIOSK[1], 0.75);
    block(mid, m, top, b1 - b0 + 0.3, 0.16, a1 - a0 + 0.3, TRIM, 0.9);
    block(11.7, a0, 1.02, 3.3, 1.25, 0.08, GLOW, 1.05), block(11.7, a0 - 0.24, 0.94, 3.6, 0.07, 0.55, COUNTER);
    for (const b of [10.05, 11.15, 12.25, 13.35]) block(b, a0 - 0.02, 1.02, 0.07, 1.25, 0.1, KIOSK[1]);
    for (let i = 0; i < 9; i++) block(10.4 + i * 0.32, a0 - 0.01, 1.5 + (i % 2) * 0.32, 0.12, 0.22, 0.12, [COUNTER, BUSH[1], DOOR][i % 3]); // jars and bottles
    piece(S, [V(9.7, a0 - 1.5, 2.35), V(13.9, a0 - 1.5, 2.35), V(13.9, a0, 2.72), V(9.7, a0, 2.72)], N(0, -0.25, 1), TRIM, 1.1), piece(S, [V(9.7, a0 - 1.5, 2.33), V(13.9, a0 - 1.5, 2.33), V(13.9, a0, 2.7), V(9.7, a0, 2.7)], [0, -1, 0], KIOSK[0], 0.8);
    piece(S, [V(9.7, a0 - 1.51, 2.2), V(13.9, a0 - 1.51, 2.2), V(13.9, a0 - 1.51, 2.37), V(9.7, a0 - 1.51, 2.37)], N(0, -1), KIOSK[1]);
    for (const b of [9.8, 13.8]) beam(V(b, a0 - 1.42, 0), V(b + 0.001, a0 - 1.42, 2.3), 0.07, 0.05, KIOSK[1]), block(b, a0 - 1.42, 0, 0.07, 2.3, 0.07, KIOSK[1]);
    // small warm lights under the edge of the roof
    for (let i = 0; i < 7; i++) { const [x, y, z] = V(7 + i * 1.08, a0 - 0.14, 2.84); round(x, y, z, 0.1, 0.05, 0.06, GLOW, 5, 1.25); }
    for (let i = 0; i < 14; i++) piece(S, [V(9.72 + i * 0.3, a0 - 1.49, 2.362), V(9.87 + i * 0.3, a0 - 1.49, 2.362), V(9.87 + i * 0.3, a0 - 0.02, 2.725), V(9.72 + i * 0.3, a0 - 0.02, 2.725)], N(0, -0.25, 1), KIOSK[0], 1.3); // the stripes of the awning
    const table = (b, a, t) => { // with benches
      block(b, a, 0.72, 1.8, 0.06, 0.75, TIMBER[0], 0.8, t);
      const c = Math.cos(t), n = Math.sin(t);
      for (const f of [1, -1]) block(b - n * 0.68 * f, a + c * 0.68 * f, 0.42, 1.8, 0.05, 0.28, TIMBER[1], 0.8, t), block(b + c * 0.62 * f, a + n * 0.62 * f, 0, 0.09, 0.72, 0.7, TIMBER[2], 0.7, t), block(b + c * 0.62 * f, a + n * 0.62 * f, 0.34, 0.08, 0.08, 1.5, TIMBER[2], 0.7, t);
      for (const f of [-0.6, 0, 0.6]) C.post(...doorway(b + c * f, a + n * f), 0.6);
    };
    table(9.9, 3.4, 0.1), table(12, 4.6, -0.12), table(15.1, 4.6, 0.35);
    // the terrace: a low dark fence of upright boards, with plants along the top
    const T0 = 8.7, T1 = 13.7;
    for (let b = T0; b < T1; b += 0.155) block(b, 0.1, 0.02, 0.125, 0.72 + mix(Math.round(b * 40), 4) / 60, 0.04, FENCE[mix(Math.round(b * 13), 3)]);
    for (let a = 0.2; a < 2.6; a += 0.155) block(T0, a, 0.02, 0.04, 0.74, 0.125, FENCE[mix(Math.round(a * 17), 3)]);
    block((T0 + T1) / 2, 0.35, 0.3, T1 - T0, 0.34, 0.4, FENCE[1], 0.8);
    for (let b = T0 + 0.3, i = 0; b < T1; b += 0.36, i++) { const [x, , z] = P(b, 0.36); leafy(x, y0 + 0.5, z, 0.2 + mix(i, 3) / 22, 7, BUSH[mix(i * 3, 4)]); }
    for (let b = T0; b <= T1; b += 0.5) C.post(...doorway(b, 0.2), 0.25);
    // narrow tables and round stools on the pavement side, and a board that stands like an A
    for (const b of [9.9, 12.3]) { block(b, -0.3, 0.72, 0.8, 0.05, 0.4, TIMBER[2]); for (const f of [1, -1]) block(b + f * 0.33, -0.3, 0, 0.04, 0.72, 0.34, BLACK); }
    for (const b of [9.1, 10.75, 11.5, 13.1]) { const [x, , z] = P(b, -0.35); round(x, y0 + 0.44, z, 0.05, 0.18, 0.18, TIMBER[0], 9), piece(S, Array.from({ length: 9 }, (_, i) => [x + Math.cos(i * 0.698) * 0.18, y0 + 0.49, z + Math.sin(i * 0.698) * 0.18]), [0, 1, 0], TIMBER[2], 1.05), round(x, y0, z, 0.44, 0.17, 0.05, BLACK, 5), C.post(x, z, 0.18); }
    for (const f of [1, -1]) for (const [w, g, c] of [[0.31, 0, TIMBER[1]], [0.26, 0.012, BLACK]]) piece(S, [V(14.15 - w, -0.15 + f * (0.28 + g), 0.03 + (0.31 - w)), V(14.15 + w, -0.15 + f * (0.28 + g), 0.03 + (0.31 - w)), V(14.15 + w, -0.15 + f * (0.02 + g), 0.98 - (0.31 - w)), V(14.15 - w, -0.15 + f * (0.02 + g), 0.98 - (0.31 - w))], N(0, f, 0.25), c);
    C.post(...doorway(14.15, -0.15), 0.3);
    // a planter made of boards, and a post with a bicycle leaning on it
    for (let i = 0; i < 4; i++) block(15.6, 1.7, i * 0.2, 1, 0.18, 0.8, FENCE[i % 3], 1.1);
    { const [x, , z] = P(15.6, 1.7); leafy(x, y0 + 0.65, z, 0.42, 14, BUSH[2]), C.post(x, z, 0.6); }
    { const [x, , z] = P(16.3, 0.2), wheel = b => { const R = 0.34, at = k => V(b + Math.cos(k * 0.5236) * R, -0.05, 0.36 + Math.sin(k * 0.5236) * R); for (let k = 0; k < 12; k++) beam(at(k), at(k + 1), 0.035, 0.035, BLACK); }, tube = (p, q, c = HOOP) => beam(V(p[0], -0.05, p[1]), V(q[0], -0.05, q[1]), 0.035, 0.035, c);
      round(x, y0 - 0.1, z, 2.9, 0.04, 0.04, HOOP, 6), round(x, y0 + 2.35, z, 0.05, 0.05, 0.05, HOOP, 6), block(16.3, 0.14, 2.2, 0.42, 0.42, 0.03, HOOP, 1.15);
      wheel(15.8), wheel(16.85), tube([15.8, 0.36], [16.08, 0.8]), tube([16.08, 0.8], [16.62, 0.84]), tube([16.08, 0.8], [16.25, 0.34]), tube([16.25, 0.34], [16.62, 0.84]), tube([15.8, 0.36], [16.25, 0.34]), tube([16.85, 0.36], [16.6, 0.98]), block(16.05, -0.05, 0.92, 0.26, 0.05, 0.13, BLACK), block(16.05, -0.05, 0.8, 0.03, 0.14, 0.03, HOOP), block(16.6, -0.05, 0.98, 0.05, 0.04, 0.5, BLACK), C.post(x, z, 0.2); }
    // a tall pale cabinet on the pavement
    block(7.5, -1.75, 0, 0.8, 1.62, 0.5, LOCKER), block(7.5, -1.75, 1.62, 0.86, 0.06, 0.56, LOCKER, 1.05), block(7.5, -1.78, 0.1, 0.02, 1.45, 0.5, HOOP), C.post(...doorway(7.5, -1.75), 0.45);
    const name = C.names.includes('Pelicano') || C.signs.some(s => s[4] === 'Pelicano') ? 'Pelicano' : '';
    if (name) {
      const board = document.createElement('canvas'), g = board.getContext('2d');
      board.width = 512, board.height = 128, g.fillStyle = '#25282b', g.fillRect(0, 0, 512, 128), g.fillStyle = '#e9ecee', g.font = '600 84px system-ui, sans-serif', g.textAlign = 'center', g.textBaseline = 'middle', g.fillText(name, 256, 52, 480), g.font = '500 26px system-ui, sans-serif', g.fillText('coffee', 256, 108);
      const map = new THREE.CanvasTexture(board), at = [V(6.55, a0 - 0.05, 1.45), V(9.55, a0 - 0.05, 1.45), V(9.55, a0 - 0.05, 2.2), V(6.55, a0 - 0.05, 2.2)], f = new THREE.BufferGeometry();
      map.colorSpace = THREE.SRGBColorSpace, map.anisotropy = 4;
      f.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(i => at[i]), 3)), f.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)), f.computeVertexNormals();
      group.add(new THREE.Mesh(f, new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide })));
    }
  }
  yield;

  // ---- bushes behind the walls, low hooped railings, and black lamps along the path
  const bush = (b, a, r, i) => { const [x, y, z] = P(b, a); leafy(x, y - 0.1, z, r, 14, BUSH[mix(i, 4)]); };
  [[-3.7, 3.1, 0.8], [-4.6, 2.5, 0.9], [-5.6, 1.7, 0.95], [-6.2, 0.4, 0.8], [-5.2, 3.4, 1.1], [-6.1, 2.6, 1.1], [-5.8, 4.6, 1], [-4.9, 5.6, 0.8], [-5.7, 7.4, 0.9], [-5.6, 10.2, 0.8], [3.8, 3.2, 0.6], [4.7, 2.6, 0.7], [5.7, 1.9, 0.75], [6.9, 0.3, 0.55], [7.2, 1.7, 0.8], [7.7, 3, 0.9], [8.1, 1.9, 0.6], [5.4, 8, 0.8], [5.3, 10.5, 0.8], [5.3, 13, 0.9]].forEach(([b, a, r], i) => bush(b, a, r, i * 3 + 1));
  { // one in flower
    const [x, y, z] = P(7.9, 0.4), r = 0.72;
    leafy(x, y - 0.1, z, r, 22, BUSH[2]);
    for (let i = 0; i < 130; i++) { const a = i * 2.4, h = (i + 0.5) / 130, o = Math.sqrt(1 - (h * 1.25 - 0.3) ** 2) * r * 1.02, X = x + Math.cos(a) * o, Z = z + Math.sin(a) * o, Y = y + h * r * 1.75, w = 0.045 + mix(i, 5) / 160; for (const f of [1, -1]) piece(S, [[X - Math.sin(a) * w, Y, Z + Math.cos(a) * w], [X + Math.sin(a) * w, Y, Z - Math.cos(a) * w], [X + Math.cos(a) * w, Y + w * 2.6, Z + Math.sin(a) * w]], [Math.cos(a) * f, 0.5 * f, Math.sin(a) * f], LILAC[mix(i * 3, 3)]); }
  }
  const hoops = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 0.32), at = (i, h) => V(p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n, h); for (const h of [0.12, 0.34]) beam(at(0, h), at(n, h), 0.025, 0.025, HOOP); for (let i = 0; i < n; i++) { const [x, y, z] = at(i, 0); round(x, y, z, 0.44, 0.012, 0.012, HOOP, 4); beam(at(i, 0.44), at(i + 0.5, 0.54), 0.02, 0.02, HOOP), beam(at(i + 0.5, 0.54), at(i + 1, 0.44), 0.02, 0.02, HOOP); } };
  hoops([6.75, -0.75], [8.55, -0.75]), hoops([8.7, 2.7], [8.9, 7.6]), hoops([-6.75, -0.9], [-8.2, -0.8]);
  for (const [b, a] of [[-2.75, 8.5], [2.75, 8.5], [-2.75, 16], [2.75, 16], [-2.75, 23.5], [2.75, 23.5]]) {
    const [x, y, z] = P(b, a);
    for (const [h, d, r0, r1, c] of [[-0.2, 0.9, 0.12, 0.09, BLACK], [0.7, 2.8, 0.055, 0.045, BLACK], [3.5, 0.08, 0.05, 0.13, BLACK], [3.58, 0.38, 0.11, 0.18, GLOBE], [3.96, 0.2, 0.22, 0.04, BLACK]]) round(x, y + h, z, d, r0, r1, c, 6);
    C.post(x, z, 0.13);
  }
  yield;
}
