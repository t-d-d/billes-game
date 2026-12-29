// The playground of The Level: soft floors in olive green, dark chippings and sand, a six-sided wooden tower with a steel slide, a tall
// slide of its own, a playhouse, logs to climb on, a spinner, benches, and round shrubs and fox-red grasses. No trees: Bille wants none
// in here. Made by looking at photographs; none of them is used as a picture here. Everything is in metres on the map.
import { col, cols, mix } from './paint.js';
import { PLAIN } from './ground.js';
import { PLAY } from './leveldata.js';
import { within } from './skate.js';
import { LOOKOUT } from './city.js';

const OLIVE = col('#84895f'), CHIPS = col('#56504b'), SAND = col('#cfb898'), TEAL = col('#6f7f74'), WOOD = cols('#7d6a55', '#8b7760', '#6f5d4a', '#947f68'), ROOF = cols('#5b4a3c', '#66543f', '#534437'), STEEL = col('#c3cace'), EDGE = col('#8f989e'), WHITE = col('#ece9e2'), PINK = col('#c58a94'), SLATE = col('#54524e'), YELLOW = col('#e0a92e'), ROPE = col('#7c3d33'),
  BUSH = cols('#4b6b32', '#577a3a', '#43612c', '#648544'), FOX = cols('#a98662', '#99775a', '#b89670', '#8d6d50');

export function* playground({ C, S, piece, fill, tuft, leafy, beam, rock }) {
  const play = (x, z) => within(PLAY, x, z), Y = (x, z) => C.floor(x, z), free = (x, z, r) => play(x, z) > r && (C.road(x, z)?.d ?? 9) > r + 0.3;
  for (const [x, z, r, c, lift] of [[1620, 125, 9, OLIVE, 0.06], [1641.5, 116.5, 8, OLIVE, 0.06], [1625.6, 114.6, 6, CHIPS, 0.07], [1612.5, 120.5, 4.6, TEAL, 0.075], [1609.5, 134.5, 8.5, SAND, 0.07], [1634.5, 136, 6.6, SAND, 0.07]]) fill([x - r * 1.2, z - r * 1.2, x + r * 1.2, z + r * 1.2], (a, b) => Math.min(play(a, b), r * (1 + 0.1 * Math.sin(Math.atan2(b - z, a - x) * 3 + r)) - Math.hypot(a - x, b - z)), lift, c, PLAIN, 0.9);
  yield;
  // a round log from p to q
  const log = (p, q, r0, r1, color) => {
    const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d), u = d.map(v => v / l), w = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], m = Math.hypot(...x), X = x.map(v => v / m), Z = [u[1] * X[2] - u[2] * X[1], u[2] * X[0] - u[0] * X[2], u[0] * X[1] - u[1] * X[0]];
    const ring = Array.from({ length: 7 }, (_, i) => { const g = (i / 7) * 6.2832; return X.map((v, j) => v * Math.cos(g) + Z[j] * Math.sin(g)); }), at = (c, n, r) => c.map((v, j) => v + n[j] * r);
    ring.forEach((n, i) => { const o = ring[(i + 1) % 7]; piece(S, [at(p, n, r0), at(p, o, r0), at(q, o, r1), at(q, n, r1)], n.map((v, j) => (v + o[j]) / 2), color, 0.92 + (i % 3) * 0.05); });
    for (const [c, s, r] of [[p, -1, r0], [q, 1, r1]]) piece(S, ring.map(n => at(c, n, r)), u.map(v => v * s), WOOD[3], 1.15);
  };
  // a steel chute from high up at x, z down along a, with sides
  const slide = (x, z, a, high, long) => {
    const c = Math.cos(a), s = Math.sin(a), y = Y(x, z), prof = [[0, 1], [0.12, 0.97], [0.8, 0.16], [0.9, 0.09], [1, 0.08]], V = (k, w, u) => [x + c * long * k - s * w, y + u, z + s * long * k + c * w];
    for (let i = 0; i + 1 < prof.length; i++) {
      const [[k, h], [m, g]] = [prof[i], prof[i + 1]], n = [c * (h - g) * high, long * (m - k), s * (h - g) * high], l = Math.hypot(...n);
      for (const f of [1, -1]) piece(S, [V(k, -0.3, h * high), V(m, -0.3, g * high), V(m, 0.3, g * high), V(k, 0.3, h * high)], n.map(v => (v / l) * f), STEEL, f > 0 ? 1.1 : 0.7);
      for (const e of [-0.3, 0.3]) for (const f of [1, -1]) piece(S, [V(k, e, h * high), V(m, e, g * high), V(m, e, g * high + 0.22), V(k, e, h * high + 0.22)], [-s * f, 0, c * f], EDGE, 1.05);
    }
    for (const e of [-0.32, 0.32]) beam(V(-0.03, e, high * 0.5), V(-0.029, e, high * 0.5), 0.07, high * 0.5 + 0.9, EDGE);
    C.post(...[0, 2].map(i => V(0.9, 0, 0)[i]), 0.25);
  };

  // ---- the tower
  {
    const [x, z] = LOOKOUT, y = Y(x, z), P = (i, r, h) => { const g = i * 1.0472 + 0.3; return [x + Math.cos(g) * r, y + h, z + Math.sin(g) * r]; }, out = i => [Math.cos(i * 1.0472 + 0.8236), Math.sin(i * 1.0472 + 0.8236)];
    for (let i = 0; i < 6; i++) {
      log(P(i, 1.55, -0.2), P(i, 1.5, 3.35), 0.11, 0.1, WOOD[i % 4]), C.post(P(i, 1.55, 0)[0], P(i, 1.55, 0)[2], 0.14);
      const [a, b] = out(i);
      if (i !== 1) for (const h of [1.75, 2.1, 2.4]) beam(P(i, 1.5, h), P(i + 1, 1.5, h), 0.06, 0.12, WOOD[(i + 1) % 4]);
      for (const [r0, h0, r1, h1] of [[2.35, 3.25, 1.35, 3.85], [1.42, 3.82, 0, 4.75]]) for (const f of [1, -1]) piece(S, [P(i, r0, h0), P(i + 1, r0, h0), P(i + 1, r1, h1), P(i, r1, h1)], [a * 0.5 * f, 0.86 * f, b * 0.5 * f], ROOF[i % 3], f > 0 ? 1.15 : 0.55);
      beam(P(i, 2.35, 3.14), P(i + 1, 2.35, 3.14), 0.06, 0.13, WOOD[2]);
    }
    for (const f of [1, -1]) piece(S, Array.from({ length: 6 }, (_, i) => P(i, 1.5, f > 0 ? 1.45 : 1.32)), [0, f, 0], WOOD[1], f > 0 ? 1 : 0.6);
    for (let i = 0; i < 6; i++) beam(P(i, 1.5, 1.3), P(i + 1, 1.5, 1.3), 0.08, 0.17, WOOD[2]);
    // the slide on one side; on the other a net of ropes to climb up
    slide(x + Math.cos(1.87) * 1.35, z + Math.sin(1.87) * 1.35, 1.87, 1.45, 3.6);
    const a = -1.27, R = (k, w) => [x + Math.cos(a) * (1.35 + k * 2.1) - Math.sin(a) * w, y + 1.45 * (1 - k), z + Math.sin(a) * (1.35 + k * 2.1) + Math.cos(a) * w];
    for (const w of [-0.6, -0.2, 0.2, 0.6]) beam(R(0, w), R(1, w), 0.04, 0.04, ROPE);
    for (let k = 0.15; k < 1; k += 0.17) beam(R(k, -0.6), R(k, 0.6), 0.04, 0.04, ROPE);
  }
  slide(1645.5, 121.5, -2.45, 2.7, 5.2);
  for (const e of [-0.45, 0.45]) log([1646.4 - e * 0.64, Y(1646, 122) - 0.2, 122.3 + e * 0.77], [1645.6 - e * 0.64, Y(1646, 122) + 2.7, 121.6 + e * 0.77], 0.09, 0.08, WOOD[1]);
  yield;

  // ---- the playhouse at the edge of the sand: white posts under a steep dark roof
  {
    const [x, z] = [1605.5, 127.5], y = Y(x, z), w = 1;
    for (const a of [-w, w]) for (const b of [-w, w]) S.box(x + a, y - 0.1, z + b, 0.13, 1.85, 0.13, WHITE), C.post(x + a, z + b, 0.12);
    for (const b of [-w, w]) for (let a = -w + 0.22; a < w - 0.1; a += 0.22) if (b < 0 || Math.abs(a) > 0.4) S.box(x + a, y, z + b, 0.12, 0.75, 0.04, Math.round(a * 9) % 2 ? WHITE : PINK);
    for (const a of [-w, w]) for (let b = -w + 0.22; b < w - 0.1; b += 0.22) S.box(x + a, y, z + b, 0.04, 0.75, 0.12, Math.round(b * 9) % 2 ? WHITE : PINK);
    for (const s of [1, -1]) { for (const f of [1, -1]) piece(S, [[x + s * 1.3, y + 1.6, z - 1.25], [x + s * 1.3, y + 1.6, z + 1.25], [x, y + 2.75, z + 1.25], [x, y + 2.75, z - 1.25]], [s * 0.66 * f, 0.75 * f, 0], SLATE, f > 0 ? 1 : 0.6); piece(S, [[x - 1.1, y + 1.72, z + s * 1.05], [x + 1.1, y + 1.72, z + s * 1.05], [x, y + 2.66, z + s * 1.05]], [0, 0, s], WHITE); }
  }
  // logs: a boat of them in the sand, a great carved trunk, and a pile that leans together like a tent
  { const [x, z] = [1609.5, 133], y = Y(x, z); for (let i = 0; i < 3; i++) for (const e of [-1, 1]) log([x - 1.7 + i * 0.1, y + 0.18 + i * 0.27, z + e * (0.55 + i * 0.14)], [x + 1.5 + i * 0.18, y + 0.18 + i * 0.27, z + e * (0.35 + i * 0.14)], 0.14, 0.13, WOOD[(i + e + 4) % 4]); for (const a of [-1.2, 0.6]) log([x + a, y + 0.85, z - 0.9], [x + a, y + 0.85, z + 0.9], 0.13, 0.13, WOOD[3]); for (const a of [-1.2, 0, 1.2]) C.post(x + a, z, 0.6); }
  { const [x, z] = [1613.4, 140], y = Y(x, z); log([x + 1.3, y - 0.15, z + 1], [x - 1.1, y + 0.85, z - 0.9], 0.34, 0.62, WOOD[1]); C.post(x - 0.6, z - 0.5, 0.6), C.post(x + 0.7, z + 0.5, 0.4); }
  { const [x, z] = [1605, 114.5], y = Y(x, z); for (let i = 0; i < 13; i++) { const g = i * 0.4833, r = 1.9 + mix(i * 3, 5) / 9; log([x + Math.cos(g) * r, y - 0.05, z + Math.sin(g) * r], [x - Math.cos(g) * 0.3, y + 2.5 + mix(i * 7, 6) / 9, z - Math.sin(g) * 0.3], 0.08, 0.06, WOOD[mix(i, 4)]); } C.post(x, z, 1.5); }
  // the spinner
  { const [x, z] = [1612.5, 120.5], y = Y(x, z); log([x, y, z], [x, y + 0.75, z], 0.06, 0.06, EDGE), S.box(x, y + 0.45, z, 0.5, 0.08, 0.5, YELLOW); for (let i = 0; i < 4; i++) { const g = i * 1.5708, X = x + Math.cos(g) * 0.95, Z = z + Math.sin(g) * 0.95; log([X, y, Z], [X, y + 1, Z], 0.025, 0.025, EDGE), beam([X, y + 0.98, Z], [x + Math.cos(g + 1.5708) * 0.95, y + 0.98, z + Math.sin(g + 1.5708) * 0.95], 0.04, 0.04, EDGE); } C.post(x, z, 0.8); }
  yield;

  // ---- thick wooden benches near the paths, each turned to its path
  for (const [x, z] of [[1639, 112.6], [1622.5, 108.5], [1633.2, 124], [1614.8, 126.6], [1628.4, 126.6], [1624.6, 137.8], [1629.5, 131.5], [1622.4, 121]]) {
    if (!free(x, z, 0.5)) continue;
    const e = 0.3, near = (a, b) => C.road(a, b)?.d ?? 9, g = Math.atan2(near(x, z + e) - near(x, z - e), near(x + e, z) - near(x - e, z)) + 1.5708, c = Math.cos(g), s = Math.sin(g), y = Y(x, z);
    for (const o of [-0.17, 0.17]) beam([x - c - s * o, y + 0.4, z - s + c * o], [x + c - s * o, y + 0.4, z + s + c * o], 0.3, 0.12, WOOD[o > 0 ? 0 : 2]);
    for (const k of [-0.7, 0.7]) beam([x + c * k + s * 0.26, y - 0.1, z + s * k - c * 0.26], [x + c * k - s * 0.26, y - 0.1, z + s * k + c * 0.26], 0.26, 0.5, WOOD[1]);
    C.post(x + c * 0.5, z + s * 0.5, 0.35), C.post(x - c * 0.5, z - s * 0.5, 0.35);
  }
  // round shrubs, as high as a child, and clumps of long grass
  for (const [x, z, r] of [[1639.5, 126.5, 1.2], [1641.6, 127.4, 1.1], [1637.6, 128, 0.95], [1616.8, 114.6, 1.15], [1618.4, 116, 1.2], [1615.6, 116.6, 1], [1645, 131, 1.1], [1606, 121, 1.05], [1604.6, 123, 0.9], [1626.5, 143.5, 1.1], [1643.6, 134.6, 1]]) if (free(x, z, 0.9)) leafy(x, Y(x, z) - 0.2, z, r, 30, BUSH[mix(x * 3, 4)]), leafy(x + 0.3, Y(x, z) - 0.2, z - 0.3, r * 0.8, 14, BUSH[mix(x * 5, 4)]);
  for (let i = 0; i < 190; i++) {
    const c = [[1621.5, 139.5], [1624.8, 129.5], [1622.8, 134], [1614.5, 131.5], [1606.6, 139.8], [1631, 128.8], [1616, 143.5], [1640.4, 139]][i % 8], g = i * 2.4, r = Math.sqrt(mix(i * 7 + 1, 100) / 100) * 1.7, x = c[0] + Math.cos(g) * r, z = c[1] + Math.sin(g) * r;
    if (free(x, z, 0.2)) tuft(x, z, 0.55 + mix(i, 9) / 26, i % 6 ? FOX[i % 4] : BUSH[3]);
  }
  for (const [x, z, r] of [[1617.4, 121.6, 0.75], [1616.2, 123.4, 0.62], [1618.8, 123.6, 0.45], [1638.2, 121.4, 0.5]]) if (free(x, z, r)) rock(x, z, r);
  yield;
}
