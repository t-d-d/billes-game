// Draws what northlainestreet.js puts in the North Laine. londondraw.js calls these: P(a, b, up) is a point a metres along the street, b to its left
import { col } from './paint.js';

const IRON = col('#1c1e21'), LIGHT = col('#f4ecd2'), RED = col('#b3242a'), WHITE = col('#ecebe5'), WOOD = col('#8a6a48'), FLAGS = ['#d83a4a', '#f0c040', '#3f8fd0', '#4fae6a', '#e87aa8', '#f3f1ea', '#e8823a'].map(col);
export const LAINEDRAW = {
  // an old street lamp: a black post with a lantern on it
  gaslamp(q, { bar, P, S }) {
    bar(P(0, 0, -0.1), P(0, 0, 0.9), 0.1, IRON), bar(P(0, 0, 0.9), P(0, 0, 3.9), 0.05, IRON), bar(P(-0.3, 0, 3.5), P(0.3, 0, 3.5), 0.025, IRON);
    const box = (r, y) => [[r, r], [-r, r], [-r, -r], [r, -r]].map(([a, b]) => P(a, b, y)), low = box(0.13, 3.95), high = box(0.22, 4.4), top = P(0, 0, 4.68);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(low[i], low[j], high[j], high[i], LIGHT), S.quad(low[j], low[i], high[i], high[j], LIGHT), S.tri(high[i], high[j], top, IRON), S.tri(high[j], high[i], top, IRON), bar(low[i], high[i], 0.014, IRON); }
    bar(top, P(0, 0, 4.85), 0.03, IRON);
  },
  // little flags on a line from one house to the other, or squares of cut paper
  bunting({ a, b, paper }, { bar, P, S }) {
    const n = Math.round((a + b) / 0.42), at = i => { const f = i / n; return [f * (a + b) - b, 5.4 - Math.sin(f * Math.PI) * 0.55]; };
    for (let i = 0; i < n; i++) {
      const [u, y] = at(i), [v, w] = at(i + 1), c = FLAGS[(i * 3 + (paper ? 2 : 0)) % 7], e = v - 0.06, m = (u + e) / 2;
      bar(P(0, u, y), P(0, v, w), 0.008, WHITE);
      if (paper) S.quad(P(0, u, y - 0.32), P(0, e, w - 0.32), P(0, e, w), P(0, u, y), c), S.quad(P(0, e, w - 0.32), P(0, u, y - 0.32), P(0, u, y), P(0, e, w), c);
      else S.tri(P(0, u, y), P(0, m, y - 0.36), P(0, e, w), c), S.tri(P(0, m, y - 0.36), P(0, u, y), P(0, e, w), c);
    }
  },
  // a black bollard with red and white round its top
  ringed(q, { bar, P }) { bar(P(0, 0, -0.1), P(0, 0, 0.72), 0.075, IRON), bar(P(0, 0, 0.72), P(0, 0, 0.8), 0.08, WHITE), bar(P(0, 0, 0.8), P(0, 0, 0.88), 0.08, RED), bar(P(0, 0, 0.88), P(0, 0, 1), 0.085, IRON); },
  plank(q, { bar, P }) { for (const o of [-0.12, 0.12]) bar(P(-0.8, o, 0.45), P(0.8, o, 0.45), 0.05, WOOD); for (const a of [-0.65, 0.65]) bar(P(a, 0, 0), P(a, 0, 0.42), 0.07, WOOD); },
  // a red pillar box
  pillar(q, { P, S }) {
    const wall = (r0, y0, r1, y1, c) => { for (let i = 0; i < 10; i++) { const v = (k, r, y) => P(Math.cos(k * 0.6283) * r, Math.sin(k * 0.6283) * r, y); S.quad(v(i + 1, r0, y0), v(i, r0, y0), v(i, r1, y1), v(i + 1, r1, y1), c), S.quad(v(i, r0, y0), v(i + 1, r0, y0), v(i + 1, r1, y1), v(i, r1, y1), c); } };
    wall(0.25, 0, 0.25, 0.18, IRON), wall(0.22, 0.18, 0.22, 1.38, RED), wall(0.26, 1.38, 0.26, 1.46, RED), wall(0.26, 1.46, 0.02, 1.6, RED);
    const s = -q.side; S.quad(...[[-0.09, 1.2], [0.09, 1.2], [0.09, 1.25], [-0.09, 1.25]].map(([a, y]) => P(a, s * 0.225, y)), IRON), S.quad(...[[0.09, 1.2], [-0.09, 1.2], [-0.09, 1.25], [0.09, 1.25]].map(([a, y]) => P(a, s * 0.225, y)), IRON);
  },
};
