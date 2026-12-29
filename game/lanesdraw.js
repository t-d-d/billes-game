// Draws what lanesstreet.js puts in The Lanes. P(a, b, up): a along the way, b to its left, up above the ground
import { col, mix } from './paint.js';

const IRON = col('#1f2124'), GLOW = col('#f1e6c4'), RED = col('#b83a34'), LEAF = col('#4c7a38'), LEAF2 = col('#5f8f45'), STONE = col('#d9d4c6'), CEIL = col('#efe6d0'), COPPER = col('#6fae98'), WOOD = col('#6a4a34'), GLASS = col('#9fb2b8'), GREY = col('#3c4043'), SAIL = col('#e6dfcf');
const FLAGS = ['#d8483c', '#e8b03c', '#3f7fc4', '#efe9da', '#5fa35c', '#c85a94'].map(col), BLOOM = ['#d83a6a', '#8a4fb0', '#f0a03c', '#efe9f0', '#c82f3c'].map(col);
const both = (S, a, b, c, k) => (S.tri(a, b, c, k), S.tri(c, b, a, k, 0.8));
const block = (S, P, a0, a1, b0, b1, y0, y1, c) => {
  const V = (a, b, y) => P(a, b, y);
  S.quad(V(a0, b1, y0), V(a0, b1, y1), V(a1, b1, y1), V(a1, b1, y0), c, 0.9), S.quad(V(a1, b0, y0), V(a1, b0, y1), V(a0, b0, y1), V(a0, b0, y0), c, 0.9), S.quad(V(a1, b1, y0), V(a1, b1, y1), V(a1, b0, y1), V(a1, b0, y0), c, 0.8), S.quad(V(a0, b0, y0), V(a0, b0, y1), V(a0, b1, y1), V(a0, b1, y0), c, 0.8);
  S.quad(V(a0, b0, y1), V(a1, b0, y1), V(a1, b1, y1), V(a0, b1, y1), c), S.quad(V(a0, b1, y0), V(a1, b1, y0), V(a1, b0, y0), V(a0, b0, y0), c, 0.62);
};
const bush = (S, P, a, b, y, r, seed, c = LEAF) => {
  const ring = (k, q) => { const t = (k / 6) * 6.2832; return [a + Math.cos(t) * q, b + Math.sin(t) * q]; }, n = 6;
  for (let k = 0; k < n; k++) for (const [y0, q0, y1, q1, s] of [[-0.5, 0.55, 0, 1, 0.75], [0, 1, 0.6, 0.6, 1], [0.6, 0.6, 0.85, 0.02, 1.1]]) S.quad(P(...ring(k, q0 * r), y + y0 * r), P(...ring(k, q1 * r), y + y1 * r), P(...ring(k + 1, q1 * r), y + y1 * r), P(...ring(k + 1, q0 * r), y + y0 * r), mix(seed + k, 3) ? c : LEAF2, s);
};
export const LANEDRAW = {
  flags(q, { bar, P, S }) {
    const y = 4.7 + (q.seed % 3) * 0.3, long = q.left + q.right, n = Math.max(4, Math.round(long / 0.55)), at = i => { const t = i / n; return P(0, q.left - long * t, y - Math.sin(t * Math.PI) * 0.45); };
    for (let i = 0; i < n; i += 2) bar(at(i), at(Math.min(n, i + 2)), 0.008, IRON);
    for (let i = 0; i < n; i++) { const a = at(i + 0.12), b = at(i + 0.88), m = at(i + 0.5); both(S, a, b, [m[0], m[1] - 0.42, m[2]], FLAGS[(q.seed * 5 + i) % 6]); }
  },
  lantern(q, { bar, P, S }) {
    const o = -q.side, y = 3.7;
    bar(P(0, 0, y), P(0, o * 0.62, y), 0.02, IRON), bar(P(0, 0, y - 0.5), P(0, o * 0.55, y), 0.015, IRON);
    const ring = (h, w) => [[-w, -w], [w, -w], [w, w], [-w, w]].map(([a, b]) => P(a, o * 0.62 + b, y + h)), lay = (u, v, c, k) => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(u[i], v[i], v[j], u[j], c, k), S.quad(u[j], v[j], v[i], u[i], c, k); } };
    lay(ring(0.02, 0.1), ring(0.46, 0.19), GLOW, 1), lay(ring(0.46, 0.22), ring(0.66, 0.06), IRON, 1), lay(ring(0.66, 0.05), ring(0.76, 0.02), IRON, 1);
  },
  basket(q, { bar, P, S }) {
    const o = -q.side, y = 3.35;
    bar(P(0, 0, y + 0.55), P(0, o * 0.42, y + 0.55), 0.014, IRON), bar(P(0, o * 0.4, y + 0.55), P(0, o * 0.4, y + 0.2), 0.008, IRON), bush(S, P, 0, o * 0.4, y, 0.3, q.seed);
    for (let i = 0; i < 9; i++) { const t = i * 0.7, r = 0.31, h = y - 0.12 + ((i * 7) % 5) * 0.08, c = BLOOM[(q.seed + i) % 5]; both(S, P(Math.cos(t) * r - 0.07, o * 0.4 + Math.sin(t) * r, h), P(Math.cos(t) * r + 0.07, o * 0.4 + Math.sin(t) * r, h), P(Math.cos(t) * r, o * 0.4 + Math.sin(t) * r * 1.05, h + 0.13), c); }
  },
  bollard(q, { bar, P }) { bar(P(0, 0, -0.1), P(0, 0, 0.82), 0.065, IRON), bar(P(0, 0, 0.82), P(0, 0, 0.9), 0.07, RED), bar(P(0, 0, 0.9), P(0, 0, 0.98), 0.06, IRON); },
  tub(q, { P, S }) {
    const h = q.long / 2;
    block(S, P, -h, h, -0.36, 0.36, -0.1, 0.72, GREY);
    for (let i = 0, n = Math.round(q.long / 0.6); i < n; i++) bush(S, P, -h + 0.32 + (i * (q.long - 0.64)) / (n - 1), 0, 0.95, 0.36 + (i % 2) * 0.07, i);
  },
  parasol(q, { bar, P, S }) {
    bar(P(0, 0, 0), P(0, 0, 2.6), 0.03, WOOD), block(S, P, -0.45, 0.45, -0.45, 0.45, 0.7, 0.75, WOOD);
    for (let k = 0; k < 8; k++) { const e = i => P(Math.cos((i * Math.PI) / 4) * 1.35, Math.sin((i * Math.PI) / 4) * 1.35, 2.2); both(S, e(k), e(k + 1), P(0, 0, 2.75), SAIL); }
    for (const [a, b] of [[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) block(S, P, a - 0.2, a + 0.2, b - 0.2, b + 0.2, 0.42, 0.47, WOOD), block(S, P, a - 0.18, a + 0.18, b - 0.18, b + 0.18, 0, 0.42, GREY);
  },
  // the ceiling of the way from Meeting House Lane, with rooms over it
  roof(q, { P, S }) { const h = q.long / 2; block(S, P, -h, h, -q.half, q.half, q.y, q.y + 0.55, CEIL); for (let i = 0; i < 5; i++) block(S, P, -h + 1.2 + i * 2.5, -h + 1.5 + i * 2.5, -q.half, q.half, q.y - 0.14, q.y, STONE); },
  // the glass bridge over the way in from East Street
  bridge(q, { P, S }) { const h = q.long / 2; block(S, P, -h, h, -q.half, q.half, q.y, q.y + 0.7, STONE), block(S, P, -h + 0.15, h - 0.15, -q.half, q.half, q.y + 0.7, q.y + 2.5, GLASS), block(S, P, -h, h, -q.half, q.half, q.y + 2.5, q.y + 2.75, STONE); for (let i = 0; i < 6; i++) { const b = -q.half + 0.05 + (i * (q.half * 2 - 0.1)) / 5; block(S, P, h - 0.16, h - 0.08, b - 0.04, b + 0.04, q.y + 0.7, q.y + 2.5, STONE); } },
  // the green copper point over the corner of Brighton Square, with a dolphin for a weathervane
  spire(q, { bar, P, S }) {
    const e = (r, y) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => P(a, b, y)), up = [e(1.9, 4.2), e(1.7, 4.9), e(0.9, 6.6), e(0.05, 9)];
    for (let j = 0; j + 1 < up.length; j++) for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; S.quad(up[j][i], up[j + 1][i], up[j + 1][k], up[j][k], COPPER, 0.85 + (i % 2) * 0.15); }
    bar(P(0, 0, 9), P(0, 0, 10.2), 0.03, IRON);
    const D = [[-0.7, 10.2], [-0.35, 10.55], [0.15, 10.6], [0.6, 10.3], [0.15, 10.35], [-0.3, 10.25]].map(([a, y]) => P(a, 0, y));
    for (let i = 1; i + 1 < D.length; i++) both(S, D[0], D[i], D[i + 1], COPPER);
  },
  // a square tower on the corner of a house, with a clock on each side and a pointed top
  tower(q, { bar, P, S }) {
    const [wall, cap, pale] = [q.paint, q.cap, '#e8e4d8'].map(c => col(c)), e = (r, y) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => P(a, b, y)), h = q.half, up = [[e(h, q.from), wall], [e(h, q.to), wall], [e(h + 0.3, q.to), cap], [e(h + 0.3, q.to + 0.4), cap], [e(h * 0.8, q.to + 0.4), cap], [e(h * 0.45, q.to + q.tip * 0.6), cap], [e(0.05, q.to + q.tip), cap]];
    for (let j = 0; j + 1 < up.length; j++) for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; S.quad(up[j][0][i], up[j + 1][0][i], up[j + 1][0][k], up[j][0][k], up[j + 1][1], 0.85 + (i % 2) * 0.15); }
    for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const y = q.to - 1.5, r = h * 0.55, disc = (r, o, c) => { for (let i = 0; i < 12; i++) both(S, ...[null, i, i + 1].map(k => { const s = k === null ? 0 : Math.cos((k * Math.PI) / 6) * r, t = k === null ? 0 : Math.sin((k * Math.PI) / 6) * r; return P(a * (h + o) + b * s, b * (h + o) + a * s, y + t); }), c); };
      disc(r + 0.15, 0.03, cap), disc(r, 0.06, pale);
      for (const [s, t] of [[0, 0.8], [0.5, 0.2]]) bar(P(a * (h + 0.09), b * (h + 0.09), y), P(a * (h + 0.09) + b * s * r, b * (h + 0.09) + a * s * r, y + t * r), 0.035, IRON);
    }
    bar(P(0, 0, q.to + q.tip), P(0, 0, q.to + q.tip + 1.2), 0.04, IRON);
  },
};
