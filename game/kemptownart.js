// The few things on Kemptown's main streets that no other street has: a copper roof like a tent, a bell turret, a cross.
// frontage.js calls these with the wall they belong to: P(along, out, up) gives a point.
import { col } from './paint.js';

const COPPER = col('#6f9f8e'), WHITE = col('#ecebe5'), LEAD = col('#8a8d90'), GOLD = col('#a8894a');
// a block with four walls and a flat top: along, how far behind the wall it begins and ends, how high
function block(p, t0, t1, o0, o1, y0, y1, c, k = 1) {
  const P = p.P, S = p.S; S.quad(P(t1, o1, y0), P(t0, o1, y0), P(t0, o1, y1), P(t1, o1, y1), c, k), S.quad(P(t0, o0, y0), P(t1, o0, y0), P(t1, o0, y1), P(t0, o0, y1), c, k * 0.9);
  S.quad(P(t1, o0, y0), P(t1, o1, y0), P(t1, o1, y1), P(t1, o0, y1), c, k * 0.86), S.quad(P(t0, o1, y0), P(t0, o0, y0), P(t0, o0, y1), P(t0, o1, y1), c, k * 0.94), S.quad(P(t1, o1, y1), P(t0, o1, y1), P(t0, o0, y1), P(t1, o0, y1), c, k * 1.04);
}
const RED = col('#80544a'), SAND = col('#d6c39a'), PANE = col('#4f6272'), PALE = col('#d9d9d3'), TILE = col('#8a5236'), GILT = col('#e0b040'), BLUE = col('#7f9aa8'), DARK = col('#2b2d30'), GREY = col('#8f9496');
// something round that stands on the roof: its middle, how many sides, and [how wide, how high] from the foot up
export function turned(p, t, o, n, rings, c) {
  const Q = (k, r, y) => p.P(t + Math.cos((k * 6.2832) / n) * r, o + Math.sin((k * 6.2832) / n) * r, y);
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) p.S.quad(Q(k, rings[i][0], rings[i][1]), Q(k + 1, rings[i][0], rings[i][1]), Q(k + 1, rings[i + 1][0], rings[i + 1][1]), Q(k, rings[i + 1][0], rings[i + 1][1]), c, k % 2 ? 0.92 : 1.04);
}
export const KEMPART = {
  // the tent of copper on what was once a family's tomb and is now a cabaret
  dome(p) {
    const y = p.top, t = p.l / 2;
    turned(p, t, -5.4, 16, [[4.6, y - 0.4], [4.6, y + 0.5], [4.9, y + 0.7]], WHITE);
    turned(p, t, -5.4, 16, [[4.9, y + 0.7], [3.9, y + 1.5], [2.7, y + 2.6], [1.7, y + 3.9], [0.95, y + 5.2], [0.45, y + 6.3], [0.2, y + 6.9]], COPPER);
    turned(p, t, -5.4, 6, [[0.2, y + 6.9], [0.42, y + 7.2], [0.2, y + 7.5], [0.05, y + 8.4]], GOLD);
  },
  cupola(p, f) {
    const y = p.top, t = f * p.l;
    turned(p, t, -4, 8, [[1.3, y - 0.2], [1.3, y + 0.6], [1, y + 0.7], [1, y + 2], [1.25, y + 2.1], [1.25, y + 2.3]], WHITE);
    turned(p, t, -4, 8, [[1.2, y + 2.3], [0.95, y + 2.9], [0.4, y + 3.3], [0.05, y + 3.4]], LEAD), turned(p, t, -4, 4, [[0.06, y + 3.3], [0.06, y + 4.3]], GOLD);
  },
  cross(p, f, up) { const t = f * p.l, y = p.top + up; for (const o of [0.5, 0.42]) p.flat(o > 0.45 ? t - 0.09 : t + 0.09, o > 0.45 ? t + 0.09 : t - 0.09, y, y + 1.5, o, WHITE), p.flat(o > 0.45 ? t - 0.45 : t + 0.45, o > 0.45 ? t + 0.45 : t - 0.45, y + 0.85, y + 1.05, o, WHITE); },
  // Brighton College: the tower over its gate, with a clock, battlements and a lead turret with a glass lantern
  college(p, f0, f1) {
    const t0 = f0 * p.l, t1 = f1 * p.l, m = (t0 + t1) / 2, b = p.base, o = 1.7, n = 5;
    block(p, t0, t1, -5, o, b, b + 16, RED);
    for (const y of [4, 7.6, 11, 15.4]) block(p, t0 - 0.12, t1 + 0.12, -5.1, o + 0.12, b + y, b + y + 0.3, SAND);
    for (const t of [t0, t1]) block(p, t - 0.5, t + 0.5, o - 0.6, o + 0.45, b, b + 16.6, RED), block(p, t - 0.55, t + 0.55, o - 0.65, o + 0.5, b + 16.6, b + 17, SAND);
    for (let i = 0; i < n; i++) { const t = t0 + ((t1 - t0) * (i + 0.5)) / n; block(p, t - 0.36, t + 0.36, o - 0.35, o + 0.05, b + 16, b + 16.9, SAND), block(p, t - 0.36, t + 0.36, -5, -4.6, b + 16, b + 16.9, SAND); }
    p.flat(m - 1.5, m + 1.5, b + 8.2, b + 10.6, o + 0.02, PANE), p.flat(m - 1.5, m + 1.5, b + 4.7, b + 7.1, o + 0.02, PANE);
    for (let i = 0; i <= 4; i++) for (const y of [4.6, 8.1]) p.flat(m - 1.5 + i * 0.75 - 0.07, m - 1.5 + i * 0.75 + 0.07, b + y, b + y + 2.6, o + 0.05, SAND);
    p.flat(m - 1, m + 1, b + 11.8, b + 14.6, o + 0.03, SAND), p.flat(m - 0.75, m + 0.75, b + 12.6, b + 14.1, o + 0.06, WHITE), p.flat(m - 0.05, m + 0.05, b + 13.3, b + 14, o + 0.08, DARK), p.flat(m - 0.45, m, b + 13.3, b + 13.4, o + 0.08, DARK);
    p.flat(m - 1.2, m + 1.2, b, b + 3.3, o + 0.03, SAND), p.flat(m - 0.9, m + 0.9, b, b + 2.8, o + 0.06, DARK);
    turned(p, m, -1.7, 8, [[1.5, b + 16], [1.5, b + 17.6], [1.15, b + 17.8]], LEAD), turned(p, m, -1.7, 8, [[1.1, b + 17.8], [1.1, b + 19.4]], BLUE);
    turned(p, m, -1.7, 8, [[1.35, b + 19.4], [1.1, b + 20.1], [0.5, b + 20.7], [0.12, b + 21.4]], LEAD), turned(p, m, -1.7, 4, [[0.07, b + 21.3], [0.07, b + 23]], GILT);
  },
  // a tall brick chimney behind the ridge
  stacks(p, f) { const t = f * p.l, y = p.top; block(p, t - 1.1, t + 1.1, -4.6, -3.4, y + 1.2, y + 5.6, RED), block(p, t - 1.25, t + 1.25, -4.75, -3.25, y + 5.2, y + 5.6, TILE); },
  // the glass room on the corner of the college's music school
  lantern(p, f0, f1, y0, y1) {
    const t0 = f0 * p.l, t1 = f1 * p.l, b = p.base; block(p, t0, t1, -6, 0.9, b + y0, b + y1, WHITE), block(p, t0 - 0.8, t1 + 0.8, -6.6, 1.7, b + y1, b + y1 + 0.3, GREY);
    for (let i = 0; i < 6; i++) { const e = (t1 - t0) / 6; p.flat(t0 + i * e + e * 0.22, t0 + (i + 1) * e - 0.05, b + y0 + 1, b + y1 - 0.3, 0.93, PANE); }
  },
  // the ward blocks of the hospital that rise behind its long front
  wards(p) {
    const b = p.base;
    for (const [f0, f1] of [[0.16, 0.33], [0.43, 0.6], [0.71, 0.88]]) {
      const t0 = f0 * p.l, t1 = f1 * p.l, n = 5, e = (t1 - t0 - 3) / n; block(p, t0, t1, -44, -13, b + 13, b + 38, PALE), block(p, t0 + 2, t1 - 2, -40, -17, b + 38, b + 40.5, GREY);
      p.flat(t1 - 2.4, t1 - 0.5, b + 14.5, b + 37.4, -12.95, BLUE);
      for (let s = 0; s < 7; s++) for (let i = 0; i < n; i++) { const x = t0 + 0.6 + i * e, y = b + 15 + s * 3.3, k = (s * 5 + i * 3) % 7; p.flat(x + 0.15, x + e - 0.15, y, y + 2, -12.95, PANE, 1 + ((s + i) % 3) * 0.1), k < 3 && p.flat(x + e * 0.62, x + e - 0.15, y, y + 2, -12.93, k ? SAND : GILT); }
    }
  },
  // the old Out-patients' Department: a white front that sweeps up to a round top, with an arched door
  patients(p, f0, f1) {
    const t0 = f0 * p.l, t1 = f1 * p.l, m = (t0 + t1) / 2, b = p.base, o = 1.6, h = (t1 - t0) / 2, F = o + 0.03;
    block(p, t0, t1, -0.5, o, b, b + 5.3, WHITE);
    for (const [a, r] of [[t0, t0 + 0.5], [t1 - 0.5, t1]]) block(p, a, r, -0.6, o + 0.12, b, b + 5.5, WHITE);
    // each half goes up in a curve to the shoulder, and a half circle sits on top
    const side = [[h, 5.3], [h * 0.82, 5.5], [h * 0.68, 6], [h * 0.58, 6.8], [h * 0.52, 7.9], [h * 0.5, 8.6]], cap = Array.from({ length: 9 }, (_, i) => [Math.cos((i * 3.1416) / 8) * h * 0.4, 8.6 + Math.sin((i * 3.1416) / 8) * 2.2]);
    for (let i = 0; i + 1 < side.length; i++) { const [u, v] = [side[i], side[i + 1]], q = [[-u[0], u[1]], [u[0], u[1]], [v[0], v[1]], [-v[0], v[1]]].map(([x, y]) => [m + x, b + y]); p.shape(q, o, WHITE), p.S.quad(...q.map(([t, y]) => p.P(t, o - 0.5, y)), WHITE, 0.9); for (const s of [1, -1]) { const e = [[m + s * u[0], b + u[1]], [m + s * v[0], b + v[1]]], w = [p.P(e[0][0], o, e[0][1]), p.P(e[0][0], o - 0.5, e[0][1]), p.P(e[1][0], o - 0.5, e[1][1]), p.P(e[1][0], o, e[1][1])]; p.S.quad(...w, WHITE), p.S.quad(...w.reverse(), WHITE); } }
    p.shape(cap.map(([x, y]) => [m + x, b + y]), o, WHITE), p.S.quad(p.P(m - h * 0.4, o - 0.5, b + 8.6), p.P(m + h * 0.4, o - 0.5, b + 8.6), p.P(m + h * 0.3, o - 0.5, b + 10.2), p.P(m - h * 0.3, o - 0.5, b + 10.2), WHITE, 0.9);
    for (let i = 0; i < 8; i++) { const [u, v] = [cap[i], cap[i + 1]], w = [p.P(m + u[0], o + 0.12, b + u[1]), p.P(m + u[0], o - 0.5, b + u[1]), p.P(m + v[0], o - 0.5, b + v[1]), p.P(m + v[0], o + 0.12, b + v[1])]; p.S.quad(...w, WHITE), p.S.quad(...w.reverse(), WHITE); }
    block(p, m - h * 0.56, m + h * 0.56, o - 0.5, o + 0.18, b + 8.45, b + 8.7, WHITE), block(p, t0, t1, o, o + 0.06, b + 4.15, b + 4.9, WHITE), turned(p, m, o - 0.2, 6, [[0.3, b + 10.7], [0.3, b + 11.1], [0.12, b + 11.3], [0.2, b + 11.7], [0.04, b + 12.3]], WHITE);
    const arch = (x, w, y, c, e) => { p.flat(m + x - w, m + x + w, b + (e > 0.04 ? 0.1 : 0), b + y, o + e, c); p.shape(Array.from({ length: 7 }, (_, i) => [m + x + Math.cos((i * 3.1416) / 6) * w, b + y + Math.sin((i * 3.1416) / 6) * w]), o + e, c); };
    arch(0, 1.35, 2.6, LEAD, 0.03), arch(0, 1.05, 2.6, DARK, 0.06);
    for (const s of [-1, 1]) { p.flat(m + s * h * 0.66 - 0.45, m + s * h * 0.66 + 0.45, b + 1.2, b + 3, F, PANE), p.shape(Array.from({ length: 7 }, (_, i) => [m + s * h * 0.66 + Math.cos((i * 3.1416) / 6) * 0.45, b + 3 + Math.sin((i * 3.1416) / 6) * 0.45]), F, PANE), p.flat(m + s * 0.85 - 0.28, m + s * 0.85 + 0.28, b + 6, b + 7.6, F, DARK); }
  },
};
