// Draws the London Road car park (carpark.js): concrete fins in two rows on brown pebble concrete, a railing round the roof, and the way up to it.
import { col } from './paint.js';
import { DECK, EDGE, MOUTH, UP, spot, deckAt, ears } from './carpark.js';

const PEBBLE = col('#8a7a66'), FIN = col('#a5a49e'), VOID = col('#1f2325'), RAIL = col('#7d8285'), TAR = col('#5c5d5f'), PAVE = col('#a59a8a'), KERB = col('#c4c0b6'), LINE = col('#dcdad2'), BRICK = col('#7f5a45'), PANEL = col('#c9cac6'), BLUE = col('#2458b0'), WHITE = col('#eceae3'), IVY = col('#5a7a3c'), GLASS = col('#46525a');
export function drawCarPark(C, X, Z, { S, T, letters }) {
  const at = ([x, z], y) => [x - X, y, z - Z];
  EDGE.forEach((a, i) => {
    const b = EDGE[(i + 1) % EDGE.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], n = [d[1], -d[0]], P = (t, o, y) => [a[0] + d[0] * t + n[0] * o - X, y, a[1] + d[1] * t + n[1] * o - Z];
    if (i === MOUTH) return;
    const ground = t => C.ground0(a[0] + d[0] * t + n[0] * 0.8, a[1] + d[1] * t + n[1] * 0.8);
    // seen from outside a wall runs from its far end to its near one
    const flat = (t0, t1, y0, y1, o, c, k = 1) => S.quad(P(t1, o, y0), P(t0, o, y0), P(t0, o, y1), P(t1, o, y1), c, k);
    const block = (t0, t1, y0, y1, o, c) => (flat(t0, t1, y0, y1, o, c), S.quad(P(t1, 0, y0), P(t1, o, y0), P(t1, o, y1), P(t1, 0, y1), c, 0.85), S.quad(P(t0, o, y0), P(t0, 0, y0), P(t0, 0, y1), P(t0, o, y1), c, 0.85), S.quad(P(t1, o, y1), P(t0, o, y1), P(t0, 0, y1), P(t1, 0, y1), c, 1.05));
    const low = Math.min(...[0, 0.25, 0.5, 0.75, 1].map(f => ground(f * long))) - 0.4;
    flat(0, long, low, DECK, 0, VOID);
    // the parapet of the roof, seen from both sides, with a pale panel and a rail on it
    block(0, long, DECK - 0.9, DECK + 0.55, 0.22, PEBBLE), S.quad(P(0, -0.12, DECK), P(long, -0.12, DECK), P(long, -0.12, DECK + 0.55), P(0, -0.12, DECK + 0.55), PEBBLE), S.quad(P(long, 0.05, DECK + 0.55), P(0, 0.05, DECK + 0.55), P(0, -0.12, DECK + 0.55), P(long, -0.12, DECK + 0.55), PEBBLE);
    for (const y of [0.85, 1.15]) flat(0, long, DECK + y, DECK + y + 0.05, 0.05, RAIL), S.quad(P(0, 0, DECK + y), P(long, 0, DECK + y), P(long, 0, DECK + y + 0.05), P(0, 0, DECK + y + 0.05), RAIL);
    for (let t = 0.1; t < long; t += 2.4) S.box(...P(t, 0.02, DECK + 0.5), 0.06, 0.7, 0.06, RAIL);
    const doors = i === 2 ? [[78, 85.4]] : i === 4 ? [[34.6, 42.4]] : [], open = t => doors.some(([p, q]) => t > p - 0.3 && t < q + 0.3), tall = DECK - 0.9 - low;
    // two rows of fins where the wall is high, one where the street comes nearly up to the roof
    if (i === 4) { for (let t = 0; t < long; t += 1.5) if (!open(t + 0.7)) block(t, Math.min(long, t + 1.5), ground(t) - 0.4, DECK - 1 + Math.sin(t * 2.1) * 0.3, 0.3 + 0.12 * Math.sin(t * 1.7), IVY); }
    else if (i > 5) for (let t = 0; t < long; t += 3) block(t, Math.min(long, t + 3), ground(t) - 0.5, ground(t) + 1.1, 0.25, PEBBLE), block(t, t + 0.35, ground(t), DECK - 0.8, 0.12, FIN);
    else {
      const mid = low + 0.4 + (tall - 0.4) * 0.52;
      for (let t = 0; t < long; t += 4) { const e = Math.min(long, t + 4); if (!open((t + e) / 2)) block(t, e, low, Math.max(ground(t), ground(e)) + 0.7, 0.24, t > 40 && i === 2 ? BRICK : PEBBLE); }
      block(0, long, mid - 0.35, mid + 0.35, 0.26, PEBBLE);
      for (let t = 0.25; t < long; t += 0.72) for (const [y0, y1] of [[ground(t) + 0.6, mid - 0.3], [mid + 0.3, DECK - 0.85]]) { if (y1 - y0 < 0.4 || (y1 < mid && open(t))) continue; flat(t - 0.17, t + 0.17, y0, y1, 0.2, FIN), S.quad(P(t + 0.17, 0, y0), P(t + 0.17, 0.2, y0), P(t + 0.17, 0.2, y1), P(t + 0.17, 0, y1), FIN, 0.75), S.quad(P(t - 0.17, 0.2, y0), P(t - 0.17, 0, y0), P(t - 0.17, 0, y1), P(t - 0.17, 0.2, y1), FIN, 0.75); }
    }
    // the ways in for cars, each two lanes under a board with the name, shut
    for (const [p, q] of doors) {
      const g = ground((p + q) / 2), y = Math.min(DECK - 1, g + 2.7), m = (p + q) / 2;
      flat(p, q, low, y, 0.05, VOID, 1.4);
      for (const t of [p, m, q]) block(t - 0.2, t + 0.2, low, y, 0.3, KERB);
      for (let t = p + 0.4; t < q - 0.3; t += 0.35) if (Math.abs(t - m) > 0.3) flat(t - 0.03, t + 0.03, g, y, 0.12, RAIL);
      block(p - 0.3, q + 0.3, y, y + 0.85, 0.4, WHITE), letters.write(T, 'London Road Car Park', P(m, 0.43, y + 0.42), [-d[0], -d[1]], n, 0.42, q - p - 0.6, col('#24282c'));
      const s = q + 1.4; block(s - 0.6, s + 0.6, y - 0.2, y + 1.2, 0.45, BLUE), letters.write(T, 'P', P(s, 0.48, y + 0.5), [-d[0], -d[1]], n, 0.85, 1, WHITE);
    }
  });
  // the roof: a grid of squares, those in the outline whole and the ones on its edge cut to it
  const cut = (poly, a, b) => { const out = [], side = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], s = side(p), t = side(q); if (s >= 0) out.push(p); if (s >= 0 !== t >= 0) out.push([p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)]); }); return out; };
  // pieces with no dents: beside the way up on both sides, and all the rest
  const R0 = spot(0, UP.half), R1 = spot(UP.long, UP.half), L0 = spot(0, -UP.half), L1 = spot(UP.long, -UP.half), far = (s, o) => spot(s, o);
  const zones = [[far(UP.long, -90), far(UP.long + 95, -90), far(UP.long + 95, 110), far(UP.long, 110)], [far(-8, UP.half), far(UP.long, UP.half), far(UP.long, 110), far(-8, 110)], [far(-8, -90), far(UP.long, -90), far(UP.long, -UP.half), far(-8, -UP.half)]];
  // the outline in triangles, each cut to those
  for (const [a, b, c] of ears(EDGE)) for (const z of zones) { let q = [a, b, c]; for (let i = 0; i < 4 && q.length; i++) q = cut(q, z[i], z[(i + 1) % 4]); for (let i = 1; i + 1 < q.length; i++) S.tri(at(q[0], DECK), at(q[i + 1], DECK), at(q[i], DECK), PAVE, 0.92); }
  // the way up, with a wall on both sides, and the road round the court
  for (let i = 0, m = 8; i < m; i++) {
    const s0 = (UP.long * i) / m - (i ? 0 : 0.5), s1 = (UP.long * (i + 1)) / m, y = s => deckAt(C, ...spot(Math.min(s, UP.long - 0.01), 0)) + 0.03, q = [spot(s0, -UP.half), spot(s0, UP.half), spot(s1, UP.half), spot(s1, -UP.half)];
    S.quad(at(q[1], y(s0)), at(q[2], y(s1)), at(q[3], y(s1)), at(q[0], y(s0)), TAR);
    for (const k of [-1, 1]) { const o = k * UP.half, a = spot(s0, o), b = spot(s1, o); S.quad(...(k < 0 ? [at(a, y(s0) - 0.2), at(b, y(s1) - 0.2), at(b, DECK), at(a, DECK)] : [at(b, y(s1) - 0.2), at(a, y(s0) - 0.2), at(a, DECK), at(b, DECK)]), PEBBLE); }
  }
  for (const k of [-1, 1]) { const o = k * (UP.half + 0.25); for (let s = 0.6; s <= 14.7; s += 2) S.box(...at(spot(s, o), DECK), 0.06, 1.05, 0.06, RAIL); const a = spot(0.6, o), b = spot(14.6, o); for (const y of [0.5, 1]) S.quad(at(a, DECK + y), at(b, DECK + y), at(b, DECK + y + 0.05), at(a, DECK + y + 0.05), RAIL), S.quad(at(b, DECK + y), at(a, DECK + y), at(a, DECK + y + 0.05), at(b, DECK + y + 0.05), RAIL); }
  const strip = (a, b, w, y, c) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (-(b[1] - a[1]) / l) * w * 0.5, z = ((b[0] - a[0]) / l) * w * 0.5; S.quad(at([a[0] + x, a[1] + z], y), at([b[0] + x, b[1] + z], y), at([b[0] - x, b[1] - z], y), at([a[0] - x, a[1] - z], y), c); };
  for (const [a, b, w] of COURT) strip(a, b, w, DECK + 0.03, TAR);
  for (const [a, d, n] of BAYS) for (let i = 0; i <= n; i++) { const p = [a[0] + d[0] * i * 2.6, a[1] + d[1] * i * 2.6]; strip(p, [p[0] - d[1] * 4.6, p[1] + d[0] * 4.6], 0.1, DECK + 0.05, LINE); }
}
// the road on the roof, as the map has it: to the end of the ramp and round the corner between the houses
export const COURT = [[spot(UP.long - 0.1, 0), [1325.6, -85.4], 7.4], [[1322.2, -86.4], [1341.5, -60.8], 6], [[1361.2, -69.9], [1373.2, -53.9], 5]], BAYS = [[[1356, -46], [0.6, 0.8], 6]];
