// The face of the sea wall from the Bandstand to the i360, made by looking at photographs, which are not used as pictures here: a plain
// wall with low white half-round windows and boards for posters behind the paddling pool, then red brick arches with doors and shops in
// them, and round the i360 a long front of glass. The wall itself, its coping and its railings are seawall.js.
import { col, cols } from './paint.js';
import { PARTS } from './hovedata.js';

const WIDE = 4.35; // from one arch to the next
// what is in the arches, from west to east, and again: a pair of doors, a shop with things outside, a window with a counter, or closed shutters
const INSIDE = ['doors', 'doors', 'shop', 'doors', 'counter', 'shut', 'doors', 'shop', 'doors', 'counter', 'doors', 'shut'];

const CREAM = col('#eadfc6'), RED = col('#8e3f2e'), DARK = col('#2c3236'), WHITE = col('#f3f1ea'), PALE = col('#b9d3dc'), PANE = col('#5b7886'), STONE = col('#d8d2c4'), FRAME = col('#e9eceb'), DOORS = cols('#3d6f8c', '#7d2f2b', '#2f5d4c', '#d9a53a', '#4a4f55'), GOODS = cols('#d8584a', '#e6b73c', '#4aa3b5', '#7fae5a', '#c777a5', '#eee9dc'), POSTER = cols('#d63f7f', '#f0b429', '#3aa7c9', '#6a4fa3', '#e2643c', '#4f9d5b', '#e9e4d6', '#c3342f');
// S: a pen for plain colours. F: one for the brick in the picture of seawall.js, which is 8 m long and 2 m high
export function wallFronts(C, S, F) {
  const w = C.shore.wall.kings, W = C.hove.wall, P = (s, o, y) => { const q = w.at(s, o); return [q[0], y, q[2]]; };
  const pane = (s0, s1, y0, y1, o, c, k) => S.quad(P(s0, o, y0), P(s1, o, y0), P(s1, o, y1), P(s0, o, y1), c, k);
  const block = (s0, s1, y0, y1, o, c) => { pane(s0, s1, y0, y1, o, c), S.quad(P(s0, o, y1), P(s1, o, y1), P(s1, 0, y1), P(s0, 0, y1), c), S.quad(P(s0, 0, y0), P(s0, o, y0), P(s0, o, y1), P(s0, 0, y1), c, 0.8), S.quad(P(s1, o, y0), P(s1, 0, y0), P(s1, 0, y1), P(s1, o, y1), c, 0.8), S.quad(P(s0, 0, y0), P(s1, 0, y0), P(s1, o, y0), P(s0, o, y0), c, 0.6); };
  // half of a circle, or a ring round it
  const round = (m, y, r, o, c, r1 = 0, up = 1) => { for (let i = 0; i < 10; i++) { const at = (k, q) => P(m - Math.cos((k / 10) * Math.PI) * q, o, y + Math.sin((k / 10) * Math.PI) * q * up); r1 ? S.quad(at(i + 1, r), at(i, r), at(i, r1), at(i + 1, r1), c) : S.tri(P(m, o, y), at(i + 1, r), at(i, r), c); } };
  const bricks = (s0, s1, o, y0, y1) => { const n = P(s0, 1, 0), z = P(s0, 0, 0), N = [n[0] - z[0], n[2] - z[2]]; for (let y = y1; y > y0; y -= 2) { const b = Math.max(y0, y - 2), v = [[s0, b], [s1, b], [s1, y], [s0, y]].map(([s, h]) => [...P(s, o, h), s / 8, 0.752 + ((h - (y - 2)) / 2) * 0.246]); for (const j of [0, 1, 2, 0, 2, 3]) F.v(...v[j].slice(0, 3), N[0], 0, N[1], [255, 255, 255], 1, v[j][3], v[j][4]); } };

  // low white half-round windows, and boards with posters over them
  { const [a, b] = PARTS.low.map(x => w.byX(x)), n = Math.round((b - a) / 5.4), step = (b - a) / n;
    for (let i = 0; i < n; i++) { const m = a + step * (i + 0.5), y = w.foot(m) + 0.25; if (w.top(m) - y < 2) continue; round(m, y, 1.45, 0.03, WHITE, 0, 0.95), round(m, y, 1.45, 0.05, STONE, 1.62, 0.95), pane(m - 0.42, m + 0.42, y + 0.15, y + 0.85, 0.05, DARK), pane(m - 1.62, m + 1.62, y - 0.14, y, 0.05, STONE); }
    for (const q of PARTS.boards) { const [c, d] = q.map(x => w.byX(x)), k = Math.round((d - c) / 2.6); for (let i = 0; i < k; i++) { const s = c + ((d - c) * (i + 0.04)) / k, e = c + ((d - c) * (i + 0.96)) / k, y1 = w.top((s + e) / 2) - 0.35, y0 = y1 - 1.5, t = (u, v) => [s + (e - s) * u, y0 + (y1 - y0) * v], h = i * 5 + Math.round(c); block(s, e, y0, y1, 0.07, FRAME); pane(t(0.04, 0)[0], t(0.96, 0)[0], y0 + 0.08, y1 - 0.08, 0.085, POSTER[h % 8]), pane(t(0.12, 0)[0], t(0.6, 0)[0], t(0, 0.5)[1], t(0, 0.86)[1], 0.1, POSTER[(h + 3) % 8]), pane(t(0.3, 0)[0], t(0.88, 0)[0], t(0, 0.16)[1], t(0, 0.3)[1], 0.1, POSTER[(h + 6) % 8]); } }
  }

  // the arches: brick, with a cream wall set back in each
  { const [a, b] = W.arches, n = Math.round((b - a) / WIDE), step = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const s0 = a + i * step, s1 = s0 + step, m = (s0 + s1) / 2, y = w.foot(m), top = w.top(m), r = step / 2 - 0.55, H = top - y, sp = Math.max(0.9, Math.min(1.75, H - r * 0.8 - 0.75)), k = 0.8, kind = INSIDE[i % INSIDE.length], c = DOORS[(i * 3) % 5];
      bricks(s0, s1, 0, y - 0.5, top - 0.1);
      // the wall inside, in shade, and what is in it
      pane(m - r, m + r, y, y + sp, 0.02, CREAM, 0.84), round(m, y + sp, r, 0.02, CREAM, 0, k);
      round(m, y + sp + 0.12, r * 0.72, 0.035, kind === 'shut' ? c : PANE, 0, k), round(m, y + sp + 0.12, r * 0.72, 0.045, WHITE, r * 0.8, k), pane(m - 0.03, m + 0.03, y + sp + 0.12, y + sp + r * 0.72 * k, 0.05, WHITE);
      if (kind === 'doors') for (const e of [-0.42, 0.42]) pane(m + e - 0.4, m + e + 0.4, y + 0.03, y + sp - 0.02, 0.04, c), pane(m + e - 0.27, m + e + 0.27, y + sp * 0.5, y + sp - 0.16, 0.05, PANE);
      if (kind === 'doors') for (const e of [-1, 1]) pane(m + e * (r - 0.4) - 0.24, m + e * (r - 0.4) + 0.24, y + 0.75, y + sp - 0.1, 0.045, PANE);
      if (kind === 'shop') { pane(m - r * 0.9, m + r * 0.9, y + 0.05, y + sp - 0.03, 0.04, DARK); for (let j = 0; j < 9; j++) { const u = m - r * 0.82 + ((j + 0.5) * r * 1.64) / 9; pane(u - 0.13, u + 0.13, y + 0.5 + ((j * 7) % 3) * 0.2, y + sp - 0.2 - ((j * 5) % 3) * 0.1, 0.05, GOODS[(i + j) % 6]); } for (const e of [-1, 1]) block(m + e * (r - 0.25) - 0.4, m + e * (r - 0.25) + 0.4, y, y + 0.85, 0.9, GOODS[(i + (e > 0 ? 2 : 4)) % 6]); }
      if (kind === 'counter') { pane(m - r * 0.85, m + r * 0.85, y + 0.95, y + sp - 0.03, 0.04, DARK), block(m - r * 0.9, m + r * 0.9, y, y + 0.95, 0.12, c), block(m - r * 0.95, m + r * 0.95, y + 0.95, y + 1.03, 0.4, WHITE), S.quad(P(m - r, 1.3, y + sp - 0.15), P(m + r, 1.3, y + sp - 0.15), P(m + r, 0.06, y + sp + 0.3), P(m - r, 0.06, y + sp + 0.3), GOODS[(i * 5) % 6]), S.quad(P(m + r, 1.3, y + sp - 0.15), P(m - r, 1.3, y + sp - 0.15), P(m - r, 0.06, y + sp + 0.3), P(m + r, 0.06, y + sp + 0.3), GOODS[(i * 5) % 6], 0.6); }
      if (kind === 'shut') { pane(m - r * 0.85, m + r * 0.85, y + 0.03, y + sp - 0.02, 0.04, c); for (let j = 1; j < 9; j++) pane(m - r * 0.85, m + r * 0.85, y + (sp * j) / 9, y + (sp * j) / 9 + 0.03, 0.05, c, 0.6); }
      // the ring, the piers on both sides with a pale foot and head, and a shelf under the road
      round(m, y + sp, r, 0.16, RED, r + 0.3, k), block(m - 0.13, m + 0.13, y + sp + r * k - 0.02, y + sp + (r + 0.36) * k, 0.22, CREAM);
      block(s0 - 0.42, s0 + 0.42, y - 0.4, y + sp, 0.16, RED), block(s0 - 0.48, s0 + 0.48, y + sp - 0.04, y + sp + 0.14, 0.22, CREAM), block(s0 - 0.46, s0 + 0.46, y - 0.4, y + 0.35, 0.2, STONE);
      block(s0, s1, top - 0.42, top - 0.2, 0.3, CREAM);
    }
  }

  // the glass front round the i360
  for (let i = 0; i + 1 < W.corners.length; i++) {
    const [a, b] = [W.corners[i], W.corners[i + 1]], n = Math.max(1, Math.round((b - a) / 2.5));
    for (let j = 0; j < n; j++) {
      const e = 0.02, s0 = a + e + ((b - a - 2 * e) * j) / n, s1 = a + e + ((b - a - 2 * e) * (j + 1)) / n, m = (s0 + s1) / 2, y = w.foot(m), t = w.top(m), h = t - y;
      pane(s0, s1, y - 0.6, y + 0.5, 0.06, STONE), pane(s0, s1, y + 0.5, t - Math.min(1.1, h * 0.3), 0, PANE, 0.62 + ((i * 3 + j * 5) % 4) * 0.12), pane(s0, s1, t - Math.min(1.1, h * 0.3), t + 0.1, 0.05, PALE);
      block(s0 - 0.05, s0 + 0.05, y + 0.5, t + 0.15, 0.1, FRAME), pane(s0, s1, t - Math.min(1.1, h * 0.3) - 0.05, t - Math.min(1.1, h * 0.3) + 0.05, 0.08, FRAME);
    }
  }
}
