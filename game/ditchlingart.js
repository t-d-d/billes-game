// The few things on Ditchling Road that no other street has: the lead dome on the corner by the school, the roof over the petrol pumps, the stair tower of
// the flats, dark posts of wood on white walls, and small ornaments. frontage.js calls these with the wall they belong to: P(along from the right, out, up)
// gives a point. What comes in from ditchling.js is in metres from the left.
import { col, mix } from './paint.js';
import { CELL, SINGLE } from './walls.js';
import { PUMPS } from './ditchling.js';

const LEAD = col('#5d6268'), PEWTER = col('#a9b2b8'), WHITE = col('#eceae3'), RED = col('#c23a34'), BRICK = col('#7a4a3e'), DARK = col('#2b2d30'), PALE = col('#c4c8c8'), CLAY = col('#8f5a48'), GREY = col('#8a8d90');
const left = (p, m) => p.l - m;
// a box: along, how far out it begins and ends, how high
function box(p, t0, t1, o0, o1, y0, y1, c, k = 1) {
  const { P, S } = p;
  S.quad(P(t1, o1, y0), P(t0, o1, y0), P(t0, o1, y1), P(t1, o1, y1), c, k), S.quad(P(t0, o0, y0), P(t1, o0, y0), P(t1, o0, y1), P(t0, o0, y1), c, k * 0.9), S.quad(P(t1, o0, y0), P(t1, o1, y0), P(t1, o1, y1), P(t1, o0, y1), c, k * 0.86);
  S.quad(P(t0, o1, y0), P(t0, o0, y0), P(t0, o0, y1), P(t0, o1, y1), c, k * 0.86), S.quad(P(t1, o1, y1), P(t0, o1, y1), P(t0, o0, y1), P(t1, o0, y1), c, k * 1.05);
}
// rings of n corners over one another round a middle: [[how wide, how high], ...]
function turned(p, t, o, rings, c, n = 8) {
  const at = (j, [r, y]) => p.P(t + Math.cos(((j + 0.5) * 6.2832) / n) * r, o + Math.sin(((j + 0.5) * 6.2832) / n) * r, y);
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) p.S.quad(at(j, rings[i]), at(j + 1, rings[i]), at(j + 1, rings[i + 1]), at(j, rings[i + 1]), c, 0.86 + 0.14 * Math.sin(((j + 0.5) * 6.2832) / n));
}
export const DITCHLINGART = {
  // a dome like a bell, with a spike
  dome(p, m, o, r) { const t = left(p, m), y = p.base + 5.9; turned(p, t, o + 0.4, [[r * 1.2, y - 0.1], [r * 1.25, y + 0.15], [r * 1.02, y + 0.5], [r * 0.95, y + 1.3], [r * 0.72, y + 2], [r * 0.34, y + 2.5], [0.07, y + 2.8], [0.05, y + 3.8], [0.01, y + 3.9]], LEAD); },
  // the same, small and pointed, on the corner of a house
  turret(p, m, o, r) { const t = left(p, m), y = p.base; turned(p, t, o, [[r, y - 0.2], [r, y + 2.9]], CLAY), turned(p, t, o, [[r, y + 2.9], [r, y + 5.9]], WHITE), turned(p, t, o, [[r * 1.15, y + 5.85], [r * 1.15, y + 6], [r * 0.5, y + 7.1], [0.02, y + 7.9]], PEWTER); for (let j = 0; j < 4; j++) { const a = 0.4 + j * 0.78, q = (e, h) => p.P(t + Math.cos(a + e) * r * 0.97, o + Math.sin(a + e) * r * 0.97 + 0.03, y + h); p.S.quad(q(-0.26, 3.9), q(0.26, 3.9), q(0.26, 5.4), q(-0.26, 5.4), DARK), p.S.quad(q(0.26, 3.9), q(-0.26, 3.9), q(-0.26, 5.4), q(0.26, 5.4), DARK); } },
  // the roof over the petrol pumps, beside the shop
  canopy(p) {
    const b = p.base, T0 = 13, T1 = 40, O0 = -17, O1 = 0.5;
    box(p, T0, T1, O0, O1, b + 4.8, b + 5.2, WHITE), box(p, T0 - 0.05, T1 + 0.05, O0 - 0.05, O1 + 0.05, b + 5.2, b + 5.85, RED), p.S.quad(p.P(T0, O0, b + 4.78), p.P(T1, O0, b + 4.78), p.P(T1, O1, b + 4.78), p.P(T0, O1, b + 4.78), WHITE, 0.8);
    for (const t of PUMPS.along) for (const o of PUMPS.out) box(p, t - 1.3, t + 1.3, o - 0.55, o + 0.55, b - 0.2, b + 0.16, PALE), box(p, t - 0.16, t + 0.16, o - 0.16, o + 0.16, b, b + 4.8, WHITE), box(p, t + 0.35, t + 1, o - 0.3, o + 0.3, b + 0.1, b + 1.8, WHITE), box(p, t + 0.34, t + 1.01, o - 0.32, o + 0.32, b + 0.4, b + 1.1, RED);
  },
  // the brick tower of the stairs, with three narrow windows
  tower(p, m, w, h) { const t = left(p, m); box(p, t - w / 2, t + w / 2, -4, 0.9, p.base, p.base + h, BRICK); for (const y of [2, 5.4, 9.2]) p.flat(t - 0.25, t + 0.25, p.base + y, p.base + y + 1.5, 0.93, WHITE), p.flat(t - 0.17, t + 0.17, p.base + y + 0.08, p.base + y + 1.42, 0.95, DARK); },
  // dark posts of wood on a white wall, from one height to another
  posts(p, y0, y1, c) { const n = Math.max(2, Math.round(p.l / 1.25)), k = col(c); for (let i = 0; i <= n; i++) { const t = Math.min(p.l - 0.08, Math.max(0.08, (p.l * i) / n)); p.flat(t - 0.07, t + 0.07, p.base + y0, p.base + y1, 0.022, k); } for (const y of [y0, y1 - 0.14]) p.flat(0, p.l, p.base + y, p.base + y + 0.14, 0.024, k); },
  // red brick downstairs, on a wall that is plaster above
  bricks(p, y0, y1, c = '#96523f') {
    const { P, W, l, base } = p, a = P(0, 0, 0), b = P(0, 1, 0), n = [b[0] - a[0], b[2] - a[2]], o = 0.016, q = [P(l, o, base + y0 - 0.2), P(0, o, base + y0 - 0.2), P(0, o, base + y1), P(l, o, base + y1)], u = l / 2.6, k = col(c);
    W.tag = [...CELL.brickwork, p.seed, SINGLE];
    for (const j of [0, 1, 2, 0, 2, 3]) W.v(...q[j], n[0], 0, n[1], k, 1, j === 0 || j === 3 ? 0 : u, j > 1 ? y1 / 2.6 : 0);
  },
  // small blocks under the edge of the roof
  eaves(p, c, l) { const k = col(c), n = Math.round(l / 0.75); p.block(0, l, p.top - 0.22, p.top + 0.02, 0.28, k); for (let i = 0; i < n; i++) { const t = ((i + 0.5) * l) / n; p.block(t - 0.06, t + 0.06, p.top - 0.5, p.top - 0.22, 0.2, k); } },
  // white curls on a red gable
  swirls(p, m, w, h) { const t = left(p, m), y = p.top + 0.25; for (const [e, v] of [[0, h * 0.5], [-0.2, 0.25], [0.2, 0.25], [0, 0.2]]) { const x = t + e * w, r = 0.2; p.shape(Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.047) * r, y + v + Math.sin(i * 1.047) * r]), 0.8, WHITE), p.shape(Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.047) * r * 0.5, y + v + Math.sin(i * 1.047) * r * 0.5]), 0.81, CLAY); } },
  // chimneys on the wall itself
  stacks(p, ...ms) { for (const m of ms) { const t = left(p, m), c = ms.length > 1 ? WHITE : CLAY, y = p.top + (ms.length > 1 ? 3 : 3.4); box(p, t - 0.6, t + 0.6, -0.9, 0.15, ms.length > 1 ? p.top - 0.3 : p.base, y, c), box(p, t - 0.7, t + 0.7, -1, 0.25, y - 0.3, y, c, 0.92); } },
  // the church: its gable, a long roof behind it, and an eight-sided tower with a spire at its right
  nave(p, l) {
    const { P, S } = p, y = p.top, h = 5.6, D = -27, mid = l / 2, tile = col('#6b4a3e'), red = col('#8f5a48');
    for (const [o, flip] of [[0.02, 0], [D, 1]]) { const q = [P(l, o, y), P(0, o, y), P(mid, o, y + h)]; S.tri(...(flip ? q.reverse() : q), red); }
    S.quad(P(l + 0.3, D, y - 0.2), P(l + 0.3, 0.3, y - 0.2), P(mid, 0.3, y + h + 0.1), P(mid, D, y + h + 0.1), tile), S.quad(P(-0.3, 0.3, y - 0.2), P(-0.3, D, y - 0.2), P(mid, D, y + h + 0.1), P(mid, 0.3, y + h + 0.1), tile);
    for (const s of [0, 1]) p.line([[s ? l : 0, y], [mid, y + h]], 0.3, 0.32, col('#cfc4a8'));
    p.flat(mid - 0.05, mid + 0.05, y + h, y + h + 1.1, 0.1, DARK), p.flat(mid - 0.35, mid + 0.35, y + h + 0.65, y + h + 0.75, 0.1, DARK);
    turned(p, 0.2, -0.6, [[1.35, p.base - 0.3], [1.35, y + 2], [1.5, y + 2.1], [1.5, y + 2.4], [1.25, y + 2.5], [1.25, y + 5]], red), turned(p, 0.2, -0.6, [[1.6, y + 5], [1.45, y + 5.3], [0.04, y + 9.6], [0.02, y + 10.6]], tile);
    for (let j = 0; j < 8; j++) { const a = (j + 0.5) * 0.7854 + 0.3927, q = (e, v) => P(0.2 + Math.cos(a) * 1.18 - Math.sin(a) * e, -0.6 + Math.sin(a) * 1.18 + Math.cos(a) * e, y + v), w = [q(-0.2, 2.8), q(0.2, 2.8), q(0.2, 4.6), q(-0.2, 4.6)]; S.quad(...w, DARK), S.quad(...w.reverse(), DARK); }
  },
  // baskets of flowers
  baskets(p, ...ms) { for (const m of ms) { const t = left(p, m), y = p.base + 2.7; for (let i = 0; i < 9; i++) { const id = mix(p.seed + i * 13 + Math.round(m), 97) / 97, e = (id - 0.5) * 0.6, v = ((i % 3) - 1) * 0.2, c = col(['#c8486a', '#5d7f3e', '#d98a3c', '#668a46'][i % 4]); box(p, t + e - 0.14, t + e + 0.14, 0.15, 0.5, y + v - 0.12, y + v + 0.14, c); } } },
  // a little tower with a pointed roof on the ridge of the school
  clocktower(p, m) { const t = left(p, m) + 4, y = p.top + 3.2; turned(p, t, -7, [[0.7, y - 2], [0.7, y + 0.8]], WHITE), turned(p, t, -7, [[0.95, y + 0.8], [0.4, y + 1.8], [0.05, y + 2.7], [0.02, y + 3.6]], LEAD); },
  // a tall thin pole for telephones
  mast(p, m) { const t = left(p, m); turned(p, t, -1.5, [[0.22, p.base], [0.18, p.base + 13], [0.3, p.base + 13.1], [0.3, p.base + 15.6], [0.02, p.base + 15.7]], GREY); },
};
