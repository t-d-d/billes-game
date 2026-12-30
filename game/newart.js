// The few things between the station and London Road that no other street has. frontage.js calls these with the wall they belong to: P(along, out, up)
// gives a point.
import { col } from './paint.js';
import { CELL, SINGLE } from './walls.js';

const SLATE = col('#6d6f76'), STONE = col('#cfc5ae'), RED = col('#8d4a36'), GLASS = col('#2b343c'), LEAD = col('#8f9290');
export const NEWART = {
  // the roof of St Bartholomew's: its ridge runs away from this wall, with a brick gable at both ends. rise: how high above the walls, deep: how long
  nave(p, rise, deep, c) {
    const { P, S, W, l, top, d, n } = p, brick = col(c), out = 0.5, m = l / 2;
    for (const [o, s] of [[0, 1], [-deep, -1]]) {
      W.tag = [...CELL.blank, p.seed, SINGLE];
      const q = [P(s > 0 ? l : 0, o, top - 0.05), P(s > 0 ? 0 : l, o, top - 0.05), P(m, o, top + rise)];
      q.forEach((v, i) => W.v(...v, n[0] * s, 0, n[1] * s, brick, 1, [1, 0, 0.5][i], i > 1 ? 1 : 0));
    }
    W.tag = [...CELL.tiles, p.seed, SINGLE];
    const h = Math.hypot(m, rise), v = h / 4;
    for (const s of [1, -1]) {
      const a = s > 0 ? l + out : -out, y = top - (out * rise) / m, N = [d[0] * s * (rise / h), m / h, d[1] * s * (rise / h)];
      const q = s > 0 ? [P(a, -deep + 0.2, y), P(a, -0.2, y), P(m, -0.2, top + rise), P(m, -deep + 0.2, top + rise)] : [P(a, -0.2, y), P(a, -deep + 0.2, y), P(m, -deep + 0.2, top + rise), P(m, -0.2, top + rise)], uv = [[0, 0], [deep / 4, 0], [deep / 4, v], [0, v]];
      for (const i of [0, 1, 2, 0, 2, 3]) W.v(...q[i], ...N, SLATE, 1, ...uv[i]);
      // the stone edge of the gable, front and back
      for (const e of [0.1, -deep - 0.1]) { const u = [P(a - s * out, e, top), P(m, e, top + rise + 0.25), P(m, e - 0.5 * Math.sign(e + 1), top + rise + 0.25), P(a - s * out, e - 0.5 * Math.sign(e + 1), top)]; S.quad(...u, STONE), S.quad(...[...u].reverse(), STONE); }
    }
    // the cross on the front
    const x = m, y = top + rise;
    p.flat(x - 0.35, x + 0.35, y, y + 0.7, 0.05, STONE), p.flat(x - 0.09, x + 0.09, y + 0.6, y + 2.3, 0.05, STONE), p.flat(x - 0.5, x + 0.5, y + 1.5, y + 1.7, 0.05, STONE);
    S.quad(P(x - 0.09, 0.02, y + 0.6), P(x + 0.09, 0.02, y + 0.6), P(x + 0.09, 0.02, y + 2.3), P(x - 0.09, 0.02, y + 2.3), STONE);
  },
  // a round window in a ring of red brick, with spokes: how far along, how high, how big
  rose(p, f, y0, r) {
    const x = f * p.l, y = p.base + y0, at = (k, r) => [x + Math.cos((k * Math.PI) / 12) * r, y + Math.sin((k * Math.PI) / 12) * r];
    for (let k = 0; k < 24; k++) p.shape([at(k, r), at(k + 1, r), at(k + 1, r * 1.14), at(k, r * 1.14)], 0.12, RED), p.shape([at(k, r * 0.94), at(k + 1, r * 0.94), at(k + 1, r), at(k, r)], 0.1, STONE), p.shape([[x, y], at(k, r * 0.94), at(k + 1, r * 0.94)], 0.08, GLASS);
    for (let k = 0; k < 24; k += 3) p.line([at(k, r * 0.3), at(k, r * 0.94)], 0.13, 0.11, STONE);
    for (let k = 0; k < 24; k++) p.shape([at(k, r * 0.26), at(k + 1, r * 0.26), at(k + 1, r * 0.33), at(k, r * 0.33)], 0.11, STONE);
  },
  // our own leaves and round flowers on a painted wall: from and to along it, foot and top
  jungle(p, f0, f1, y0, y1, back = '#3f7a4a') {
    const t0 = f0 * p.l, t1 = f1 * p.l, B = p.base, G = ['#5fa04e', '#2f5f3c', '#8cb84f', '#3f8a86'].map(col), D = ['#e8b83c', '#d86a4a', '#5a9ad0', '#c868a8'].map(col);
    p.flat(t0, t1, B + y0, B + y1, 0.03, col(back));
    for (let i = 0, m = Math.round((t1 - t0) / 1.1); i < m; i++) {
      const x = t0 + ((i + 0.5) * (t1 - t0)) / m, h = (y1 - y0) * (0.55 + ((i * 7) % 5) * 0.08), w = Math.min(0.5, (t1 - t0) / m / 2), y = B + y0;
      if (i % 4 === 2) p.shape(Array.from({ length: 7 }, (_, k) => [x + Math.cos((k * 6.2832) / 7) * w, y + h * 0.7 + Math.sin((k * 6.2832) / 7) * w]), 0.045, D[(i >> 2) % 4]);
      else p.shape([[x - w * 0.2, y + 0.05], [x + w * 0.2, y + 0.05], [x + w, y + h * 0.6], [x + w * 0.1, y + h], [x - w, y + h * 0.5]], 0.04, G[i % 4]);
    }
  },
  // a white pergola on a flat roof: from and to along the wall, how deep
  pergola(p, f0, f1, deep) {
    const t0 = f0 * p.l, t1 = f1 * p.l, m = Math.max(2, Math.round((t1 - t0) / 3)), y = p.top;
    for (let i = 0; i <= m; i++) { const t = t0 + ((t1 - t0) * i) / m; p.S.box(...p.P(t, -0.5, y), 0.12, 1.3, 0.12, LEAD); p.S.quad(p.P(t + 0.06, 0.2, y + 1.3), p.P(t - 0.06, 0.2, y + 1.3), p.P(t - 0.06, -deep, y + 1.5), p.P(t + 0.06, -deep, y + 1.5), LEAD), p.S.quad(p.P(t - 0.06, 0.2, y + 1.3), p.P(t + 0.06, 0.2, y + 1.3), p.P(t + 0.06, -deep, y + 1.5), p.P(t - 0.06, -deep, y + 1.5), LEAD, 0.7); }
    p.flat(t0, t1, y + 1.25, y + 1.42, 0.2, LEAD), p.flat(t1, t0, y + 1.25, y + 1.42, 0.17, LEAD);
  },
};
