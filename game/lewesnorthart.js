// The few things on Lewes Road north of the Gyratory that no other street has: rows of windows for the tall student halls, the painted boards and the
// clock of the old tram offices, round windows, the footbridge, the tall slab of the university. frontage.js calls these with the wall they belong to:
// P(along from the right, out, up) gives a point. What comes in from lewesnorth.js is in metres from the left.
import { col, mix } from './paint.js';
import { CELL, SINGLE } from './walls.js';
import { FEET } from './lewesnorth.js';

const DARK = col('#2b2d30'), WHITE = col('#eceae3'), STONE = col('#d8d4c8'), GLASS = col('#50626c'), BLACK = col('#35353a'), PEBBLE = col('#7d7c79'), COPPER = col('#6f9a86'), LEAD = col('#a9adb0'), RED = col('#96523f');
const left = (p, m) => p.l - m;
function box(p, t0, t1, o0, o1, y0, y1, c, k = 1) {
  const { P, S } = p; S.quad(P(t1, o1, y0), P(t0, o1, y0), P(t0, o1, y1), P(t1, o1, y1), c, k), S.quad(P(t0, o0, y0), P(t1, o0, y0), P(t1, o0, y1), P(t0, o0, y1), c, k * 0.9), S.quad(P(t1, o0, y0), P(t1, o1, y0), P(t1, o1, y1), P(t1, o0, y1), c, k * 0.86), S.quad(P(t0, o1, y0), P(t0, o0, y0), P(t0, o0, y1), P(t0, o1, y1), c, k * 0.86), S.quad(P(t1, o1, y1), P(t0, o1, y1), P(t0, o0, y1), P(t1, o0, y1), c, k * 1.04);
}
// a pane that shows what the glass of every other window here shows
function pane(p, t0, t1, y0, y1, o) {
  const { P, W } = p, v = [P(t1, o, y0), P(t0, o, y0), P(t0, o, y1), P(t1, o, y1)], uv = [[0.04, 0.04], [0.235, 0.04], [0.235, 0.24], [0.04, 0.24]], a = P(0, 0, 0), b = P(0, 1, 0), n = [b[0] - a[0], b[2] - a[2]];
  W.tag = [...CELL.glass, (p.seed + Math.round(t0 * 7 + y0 * 13)) % 251, SINGLE];
  for (const j of [0, 1, 2, 0, 2, 3]) W.v(...v[j], n[0], 0, n[1], [255, 255, 255], 1, ...uv[j]);
}
// the other sides of a box from t0 to t1 that reaches from o0 to o1: the same measures, for someone who faces that side
const turned = (p, t, o, s) => { const P = (a, e, y) => (s > 0 ? p.P(t + e, o - a, y) : p.P(t - e, o + a, y)); return { ...p, P, flat: (t0, t1, y0, y1, e, c, k = 1) => p.S.quad(P(t1, e, y0), P(t0, e, y0), P(t0, e, y1), P(t1, e, y1), c, k) }; };
const ring = (t, y, r, n = 10) => Array.from({ length: n }, (_, i) => [t + Math.cos((i * 6.2832) / n) * r, y + Math.sin((i * 6.2832) / n) * r]);
const BRIGHT = ['#e85a9a', '#f0a03c', '#f2d53c', '#26272b', '#e8543a', '#3fa8b8', '#eceae3'].map(col), STRIPE = ['#8f959b', '#c4c8ca', '#c4c8ca', '#a9aeb2', '#d9ae2e', '#b8923a'].map(col), LEAFY = ['#c4d4bc', '#dfe4dc', '#7fae6a', '#cfd8cc', '#9fc48a'].map(col);

export const LEWESNORTHART = {
  // rows of the same window: n across, rows up. shut: a shutter beside each. foot: how far above the floor. frame: round the glass. bars: how many uprights
  grid(p, m0, m1, n, y0, y1, rows, w, h, { shut, frame = '#3a3d42', foot = 0.28, bars = 0, o = 0.02 } = {}) {
    const k = (m1 - m0) / n, r = (y1 - y0) / rows, f = col(frame), s = shut && col(shut), e = shut ? w * 0.24 : 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
      const t = left(p, m0 + (i + 0.5) * k), a = Math.max(0.05, t - w / 2), b = Math.min(p.l - 0.05, t + w / 2), y = p.base + y0 + r * j + Math.max(0.12, (r - h) * (foot ? 0.5 + foot * 0.4 : 0.1)), z = y + h;
      p.flat(a - 0.07, b + 0.07, y - 0.07, z + 0.07, o, f), pane(p, a + e, b, y, z, o + 0.02);
      if (s) p.flat(a, a + e * 1.6, y, z, o + 0.03, s);
      for (let q = 1; q <= bars; q++) p.flat(a + ((b - a) * q) / (bars + 1) - 0.03, a + ((b - a) * q) / (bars + 1) + 0.03, y, z, o + 0.035, f);
    }
  },
  // a wall of glass between thin dark uprights
  panes(p, m0, m1, y0, y1, n) { const b = p.base, k = (m1 - m0) / n; p.flat(left(p, m1), left(p, m0), b + y0, b + y1, 0.03, DARK); for (let i = 0; i < n; i++) pane(p, left(p, m0 + (i + 1) * k) + 0.05, left(p, m0 + i * k) - 0.05, b + y0 + 0.06, b + y1 - 0.06, 0.05); },
  // boards in a window, painted in bright shapes
  quilt(p, m, w, y0, y1) {
    const t0 = left(p, m) - w / 2, b = p.base + y0, h = y1 - y0, n = Math.max(2, Math.round(w / 0.8)), k = w / n, r = h / 3;
    p.flat(t0 - 0.05, t0 + w + 0.05, b - 0.05, b + h + 0.05, 0.075, DARK);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const x = t0 + i * k, y = b + j * r, c = mix(p.seed + Math.round(m) * 5 + i * 3 + j * 11, 7), q = (i + j) % 2; p.shape(q ? [[x, y], [x + k, y], [x, y + r]] : [[x, y], [x + k, y], [x + k, y + r]], 0.085, BRIGHT[c]), p.shape(q ? [[x + k, y], [x + k, y + r], [x, y + r]] : [[x, y], [x + k, y + r], [x, y + r]], 0.085, BRIGHT[(c + 1 + (i % 3)) % 7]); }
  },
  tramclock(p, m, y, r, o) { const t = left(p, m), v = p.base + y; p.shape(ring(t, v, r * 1.2, 12), o, STONE), p.shape(ring(t, v, r, 12), o + 0.02, WHITE), p.line([[t, v], [t, v + r * 0.75]], 0.07, o + 0.04, DARK), p.line([[t, v], [t + r * 0.45, v - r * 0.2]], 0.07, o + 0.04, DARK); },
  // strips of wood on a pointed gable
  strips(p, m, w, h, c, o) { const t = left(p, m), y = p.top, k = col(c); for (const e of [-0.28, 0, 0.28]) p.flat(t + e * w - 0.06, t + e * w + 0.06, y + 0.05, y + h * (1 - Math.abs(e) * 2) - 0.12, o, k); p.flat(t - w / 2 + 0.1, t + w / 2 - 0.1, y, y + 0.12, o, k); },
  // a round window in a ring of red brick
  eye(p, m, y, r) { const t = left(p, m), v = p.base + y; p.shape(ring(t, v, r * 1.3), 0.02, RED), p.shape(ring(t, v, r), 0.035, WHITE), p.shape(ring(t, v, r * 0.8), 0.045, GLASS), p.flat(t - 0.025, t + 0.025, v - r * 0.8, v + r * 0.8, 0.055, WHITE), p.flat(t - r * 0.8, t + r * 0.8, v - 0.025, v + 0.025, 0.055, WHITE); },
  // shiny tiles, some browner than others
  shiny(p, m0, m1, y0, y1) { const n = Math.round((m1 - m0) / 1.7), k = (m1 - m0) / n; for (let i = 0; i < n; i++) for (let j = 0; j < (y1 - y0) / 1.5; j++) { const v = mix(p.seed + i * 17 + j * 29, 5); if (v < 3) p.flat(left(p, m0 + (i + 1) * k), left(p, m0 + i * k), p.base + y0 + j * 1.5, Math.min(p.base + y1, p.base + y0 + (j + 1) * 1.5), 0.012, TILES[v]); } },
  // storey after storey: a band of windows and a band of stripes, between dark uprights
  stripes(p, m0, m1, high) {
    const b = p.base, l = m1 - m0; p.flat(left(p, m1), left(p, m0), b + 0.3, b + 6.6, 0.02, DARK);
    for (let i = 0, n = Math.max(1, Math.round(l / 2.2)); i < n; i++) for (const y of [0.4, 3.6]) pane(p, left(p, m0 + ((i + 1) * l) / n) + 0.06, left(p, m0 + (i * l) / n) - 0.06, b + y, b + y + 2.8, 0.04);
    for (let j = 0; j < 5; j++) { const y = b + 6.8 + j * 3.4; for (let i = 0, n = Math.max(1, Math.round(l / 2.2)); i < n; i++) { const [t0, t1] = [left(p, m0 + ((i + 1) * l) / n), left(p, m0 + (i * l) / n)]; p.flat(t0, t1, y, y + 1.6, 0.05, STRIPE[mix(p.seed + i * 13 + j * 31, 6)]), pane(p, t0 + 0.05, t1 - 0.05, y + 1.66, y + 3.34, 0.03); } }
    for (let i = 0, n = Math.max(1, Math.round(l / 6.5)); i <= n; i++) { const t = Math.max(0.2, Math.min(p.l - 0.2, left(p, m0 + (i * l) / n))); box(p, t - 0.2, t + 0.2, 0, 0.3, b, b + high, DARK); }
  },
  ribs(p, m0, m1, y0, y1) { for (let m = m0 + 0.35; m < m1; m += 0.7) p.flat(left(p, m) - 0.05, left(p, m) + 0.05, p.base + y0, p.base + y1, 0.07, RIB); },
  // rounded uprights of bronze over a corner
  fins(p, m0, m1, y0, y1) { for (let m = m0 + 0.25; m < m1; m += 0.5) box(p, left(p, m) - 0.07, left(p, m) + 0.07, 0, 0.3, p.base + y0, p.base + y1, RIB); },
  // white metal with groups of small holes
  lace(p, m0, m1, y0, y1) { for (let m = m0 + 1.2; m < m1; m += 1.2) p.flat(left(p, m) - 0.03, left(p, m) + 0.03, p.base + y0, p.base + y1, 0.02, LEAD); for (let i = 0; i < (m1 - m0) / 6; i++) for (let j = 0; j < 3; j++) if (mix(p.seed + i * 7 + j * 5, 3)) for (let a = 0; a < 4; a++) for (let e = 0; e < 4; e++) { const t = left(p, m0 + 1.2 + i * 6 + a * 0.9), y = p.base + y0 + 1 + j * 3.8 + e * 0.6; if (t > 0.4) p.flat(t - 0.17, t + 0.17, y, y + 0.32, 0.03, HOLE); } },
  // the car park: tall slats in white and greens, a dark gap at each floor
  slats(p, m0, m1, high) { const n = Math.round((m1 - m0) / 1.5), k = (m1 - m0) / n; for (let j = 0; j < 5; j++) { const y = p.base + j * (high / 5); for (let i = 0; i < n; i++) p.flat(left(p, m0 + (i + 1) * k) + 0.05, left(p, m0 + i * k) - 0.05, y + 0.5, y + high / 5, 0.08, LEAFY[mix(p.seed + i * 3 + j * 19, 5)]); p.flat(left(p, m1), left(p, m0), y, y + 0.5, 0.02, DARK); } },
  // the footbridge over the road: a dark beam that is deepest at its ends, on two pillars here and a lift on the far side
  crossing(p) {
    const { P, S } = p, b = p.base, t0 = 17.6, t1 = 22.4, y = [[0, 6.3], [6, 7.1], [27, 7.1], [33.2, 6.3]], hi = b + 10.2;
    for (let i = 0; i < 3; i++) { const [[o0, u0], [o1, u1]] = [y[i], y[i + 1]].map(v => [v[0], b + v[1]]); S.quad(P(t1, o0, u0), P(t1, o1, u1), P(t1, o1, hi), P(t1, o0, hi), BLACK, 0.86), S.quad(P(t0, o1, u1), P(t0, o0, u0), P(t0, o0, hi), P(t0, o1, hi), BLACK, 0.86), S.quad(P(t0, o0, u0), P(t0, o1, u1), P(t1, o1, u1), P(t1, o0, u0), BLACK, 0.65), S.quad(P(t1, o1, hi), P(t0, o1, hi), P(t0, o0, hi), P(t1, o0, hi), BLACK, 1.1); }
    S.quad(P(t1, 33.2, b + 6.3), P(t0, 33.2, b + 6.3), P(t0, 33.2, hi), P(t1, 33.2, hi), BLACK);
    for (const s of [1, -1]) { const q = turned(p, s > 0 ? t1 : t0, s > 0 ? 31 : 2, s); for (let i = 0; i < 9; i++) q.flat(0.3 + i * 3.2, 3.2 + i * 3.2, b + 8.2, b + 9.6, 0.03, GLASS); }
    for (const t of [t0 + 0.6, t1 - 0.6]) box(p, t - 0.45, t + 0.45, 0.05, 1.1, b, b + 6.6, STONE);
    box(p, FEET.along[0], FEET.along[1], FEET.out[0], FEET.out[1], b - 0.4, b + 6.7, LEAD, 0.6);
  },
  cockcroft(p) {
    const b = p.base, T0 = -15.8, T1 = 0.1, O0 = -68, O1 = 6.3, y0 = b + 4.7, y1 = b + 31;
    box(p, T0, T1, O0, O1, y0, y1, WHITE), box(p, T0 + 3, T1 - 3, O0 + 8, O1 - 12, y1, y1 + 2.6, LEAD), box(p, T0, T1, O1 - 1, O1 + 0.02, b, y0, STONE);
    for (let i = 0; i < 5; i++) pane(p, T0 + 1.2 + i * 2.8, T0 + 3.7 + i * 2.8, b + 0.2, y0 - 0.4, O1 + 0.05);
    // panels of pebbles on its narrow end, storey over storey, and long rows of windows down its sides
    for (let j = 0; j < 8; j++) for (const [a, e] of [[0.7, 7.6], [8.3, 15.2]]) p.flat(T0 + a, T0 + e, y0 + 0.6 + j * 3.25, y0 + 3 + j * 3.25, O1 + 0.05, PEBBLE);
    for (const s of [1, -1]) { const q = turned(p, s > 0 ? T1 : T0, s > 0 ? O1 : O0, s), l = O1 - O0; for (let j = 0; j < 8; j++) { const y = y0 + 1.1 + j * 3.25; pane(q, 0.8, l - 0.8, y, y + 1.7, 0.03); for (let i = 0; i <= 24; i++) q.flat(0.6 + (i * (l - 1.4)) / 24, 0.95 + (i * (l - 1.4)) / 24, y, y + 1.7, 0.2, WHITE); } }
  },
  // a lantern of copper and white in the middle of a roof
  lantern(p, m, o) { const t = left(p, m), y = p.top + 3; for (const [r, a, z, c] of [[0.85, -1.4, 0.5, COPPER], [0.65, 0.5, 1.7, WHITE], [0.9, 1.7, 1.85, COPPER], [0.5, 1.85, 2.5, COPPER], [0.12, 2.5, 3.6, DARK]]) box(p, t - r, t + r, o - r, o + r, y + a, y + z, c); },
};
const TILES = ['#6e5450', '#4a3f42', '#7a6050'].map(col), RIB = col('#8a6c3c'), HOLE = col('#8d9396');
