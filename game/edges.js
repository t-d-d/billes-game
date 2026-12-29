// What stands along the edges of The Level: black iron railings behind the pavements of Union Road and Richmond Terrace, benches along
// the stone wall, bins, bicycle stands, lockers for bicycles, a flag, and the hedge behind the playground. Made by looking at
// photographs; none of them is used as a picture here. The railings give way, like all the others in town.
import { col, cols, mix } from './paint.js';
import { BIG_BINS, BINS, FLAG_AT, HOOPS, LOCKERS, MAP_AT, STUBS, TURN, lines, wallSeats, worn } from './edgedata.js';
import { PIT, PLAY } from './leveldata.js';
import { toST, within } from './skate.js';

const EARTH = cols('#8d8160', '#968a66', '#857b59'), POST = col('#8f9394'), RED = col('#c23a30'), BLUE = col('#23548f'), COAL = col('#2d3033'), SLATE = col('#2b3034'), GREEN = col('#8fbfa0'), IRON = col('#24282a'), SLAT = cols('#5d4a39', '#69543f', '#524131'), BIN = col('#3b3e40'), LID = col('#5a5e60'), HOOP = col('#a9b0b4'), LOCKER = cols('#8a4a33', '#7f4330', '#955239'), PLATE = col('#e9e6dc'), POLE = col('#eceeec'), FLAG = cols('#b4d4b0', '#bfdcbb'), BUSH = cols('#3f6430', '#4b7238', '#375a2a');

export function* edges({ C, S, piece, leafy, brick, beam, round }) {
  const Y = (x, z) => C.floor(x, z);
  for (const [p, q] of lines(C)) {
    const A = [p[0], Y(...p), p[1]], B = [q[0], Y(...q), q[1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l, 0, (q[0] - p[0]) / l], at = (t, h) => A.map((v, i) => v + (B[i] - v) * t + (i === 1 ? h : 0));
    for (const h of [0.15, 0.98]) beam(at(0, h), at(1, h), 0.03, 0.045, IRON);
    S.box(p[0], A[1] - 0.1, p[1], 0.06, 1.3, 0.06, IRON);
    const e = 0.011 / l, bar = q => { for (const f of [1, -1]) piece(S, q, n.map(v => v * f), IRON); };
    for (let k = 1; k < 13; k++) { const t = k / 13; bar([at(t - e, 0.05), at(t + e, 0.05), at(t + e, 1.08), at(t - e, 1.08)]); }
    // the bars join in pairs at the top, in round bows
    for (let k = 1; k < 13; k += 2) { const t = k / 13, w = 1 / 26, o = [[t, 1.08], [t + w * 0.35, 1.145], [t + w, 1.17], [t + w * 1.65, 1.145], [t + 2 * w, 1.08]]; for (let j = 0; j < 4; j++) bar([at(...o[j]), at(...o[j + 1]), at(o[j + 1][0], o[j + 1][1] + 0.022), at(o[j][0], o[j][1] + 0.022)]); }
  }
  yield;

  // ---- benches with backs, on the grass with the wall behind them
  for (const { x, z, d, n } of wallSeats(C)) {
      const y = Y(x, z), P = (u, v, h) => [x + d[0] * u + n[0] * v, y + h, z + d[1] * u + n[1] * v];
      for (const v of [-0.02, 0.15, 0.32]) beam(P(-0.85, v, 0.43), P(0.85, v, 0.43), 0.13, 0.05, SLAT[mix(v * 50 + 9, 3)]);
      for (const h of [0.6, 0.78]) beam(P(-0.85, -0.16, h), P(0.85, -0.16, h), 0.045, 0.13, SLAT[mix(h * 10, 3)]);
      for (const u of [-0.7, 0.7]) beam(P(u, -0.19, -0.1), P(u, 0.36, -0.1), 0.07, 0.54, SLAT[2]), beam(P(u, -0.19, 0.4), P(u, -0.12, 0.4), 0.07, 0.5, SLAT[2]);
  }
  yield;

  // ---- bare earth under the big trees
  worn(C).forEach(([x, z, r], i) => {
    const P = k => { const g = (k / 11) * 6.2832, q = r * (0.72 + mix(i * 13 + (k % 11) * 7, 9) / 32), X = x + Math.cos(g) * q, Z = z + Math.sin(g) * q; return [X, Y(X, Z) + 0.03, Z]; };
    for (let k = 0; k < 11; k++) S.tri([x, Y(x, z) + 0.05, z], P(k + 1), P(k), EARTH[i % 3]);
  });
  // ---- short round posts by Ditchling Road, with a red band
  for (const [x, z] of STUBS) round(x, Y(x, z) - 0.1, z, 0.95, 0.09, 0.09, POST, 8), round(x, Y(x, z) + 0.83, z, 0.09, 0.1, 0.1, RED, 8);
  // ---- the big bins on wheels at the corner of Union Road
  BIG_BINS.forEach(([x, z], i) => {
    const y = Y(x, z), d = [0.984, 0.18], P = (u, v, h) => [x + d[0] * u - d[1] * v, y + h, z + d[1] * u + d[0] * v], c = i === 1 ? COAL : BLUE, low = [[-0.85, -0.42], [0.85, -0.42], [0.85, 0.42], [-0.85, 0.42]], N = [[d[1], -d[0]], [d[0], d[1]], [-d[1], d[0]], [-d[0], -d[1]]];
    for (let k = 0; k < 4; k++) { const [a, b] = [low[k], low[(k + 1) % 4]]; piece(S, [P(...a, 0.16), P(...b, 0.16), P(b[0] * 1.08, b[1] * 1.2, 1.18), P(a[0] * 1.08, a[1] * 1.2, 1.18)], [N[k][0], 0, N[k][1]], c, k % 2 ? 0.9 : 1), S.box(...P(a[0] * 0.8, a[1] * 0.7, 0).map((v, j) => (j === 1 ? v - 0.02 : v)), 0.08, 0.2, 0.16, COAL); }
    piece(S, [P(-0.95, -0.54, 1.18), P(0.95, -0.54, 1.18), P(0.95, 0.54, 1.3), P(-0.95, 0.54, 1.3)], [0, 1, 0], COAL, 1.2);
    for (const f of [-0.54, 0.54]) beam(P(-0.95, f, f > 0 ? 1.25 : 1.15), P(0.95, f, f > 0 ? 1.25 : 1.15), 0.05, 0.07, COAL);
  });
  // ---- square bins near the ways in and where paths meet
  for (const [x, z] of BINS) {
    const [s, t] = toST(x, z);
    brick(s, t, -0.1, 0.62, 1.05, 0.62, BIN), brick(s, t, 0.95, 0.7, 0.1, 0.7, LID), brick(s, t, 0.62, 0.42, 0.2, 0.635, LID, 0.45);
  }
  // ---- a dark board with a plan of the park, by the way in at the north-west corner
  {
    const [s, t] = toST(...MAP_AT);
    for (const e of [-1, 1]) brick(s + e * 0.6, t, -0.1, 0.09, 2.2, 0.09, BIN);
    brick(s, t, 0.7, 1.12, 1.35, 0.06, SLATE);
    for (const f of [-1, 1]) brick(s, t + f * 0.035, 1.82, 0.9, 0.12, 0.01, PLATE), brick(s, t + f * 0.035, 0.85, 0.66, 0.85, 0.01, GREEN), brick(s - f * 0.12, t + f * 0.042, 0.95, 0.24, 0.3, 0.01, PLATE), brick(s + f * 0.05, t + f * 0.042, 1.36, 0.42, 0.05, 0.01, PLATE);
  }
  // ---- stands for bicycles by the hedge of the skatepark
  for (const [x, z] of HOOPS) {
    const P = g => [x + 0.36 * Math.cos(g), Y(x, z) + 0.5 + 0.35 * Math.sin(g), z + 0.18 * Math.cos(g)];
    for (let k = 0; k < 6; k++) beam(P((k / 6) * 3.1416), P(((k + 1) / 6) * 3.1416), 0.05, 0.05, HOOP);
    for (const g of [0, 3.1416]) { const p = P(g); S.box(p[0], p[1] - 0.5, p[2], 0.05, 0.52, 0.05, HOOP); }
  }
  // ---- lockers for bicycles, red-brown, in a row by the crossing
  for (let i = 0; i < 5; i++) {
    const [x, z] = LOCKERS[i], a = TURN;
    const y = Y(x, z), c = Math.cos(a), n = Math.sin(a), V = (p, q, h) => [x + p * c - q * n, y + h, z + p * n + q * c], w = 0.42, l = 0.98;
    const top = [V(-w, -l, 1.05), V(w, -l, 1.22), V(w, l, 1.22), V(-w, l, 1.05)], low = [V(-w, -l, -0.1), V(w, -l, -0.1), V(w, l, -0.1), V(-w, l, -0.1)];
    piece(S, top, [0, 1, 0], LOCKER[i % 3], 1.15);
    for (let k = 0; k < 4; k++) { const m = (k + 1) % 4, N = [[n, -c], [c, n], [-n, c], [-c, -n]][k]; piece(S, [low[k], low[m], top[m], top[k]], [N[0], 0, N[1]], LOCKER[(i + 1) % 3], 0.95); }
    piece(S, [V(-0.12, -0.7, 1.16), V(0.12, -0.7, 1.21), V(0.12, -0.45, 1.21), V(-0.12, -0.45, 1.16)], [0, 1, 0], PLATE);
  }
  // ---- a white pole with a plain green flag, where the walk meets the paving
  {
    const [x, z] = FLAG_AT, y = Y(x, z), F = (u, h) => [x - u * 1.6, y + 6.6 + h * 0.95 - u * u * 0.25, z + Math.sin(u * 5) * 0.14];
    round(x, y - 0.2, z, 8, 0.06, 0.035, POLE, 7);
    for (let i = 0; i < 6; i++) for (const f of [1, -1]) piece(S, [F(i / 6, 0), F((i + 1) / 6, 0), F((i + 1) / 6, 1), F(i / 6, 1)], [0.2, 0.1, f], FLAG[i % 2], f > 0 ? 1.05 : 0.9);
  }
  // ---- the hedge behind the playground, on the side of Ditchling Road
  for (let i = 0, k = 0; i < PLAY.length; i++) {
    const a = PLAY[i], b = PLAY[(i + 1) % PLAY.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = 0; t < l; t += 0.62, k++) { const x = a[0] + ((b[0] - a[0]) * t) / l, z = a[1] + ((b[1] - a[1]) * t) / l; if (x < 1606 && z > 104 && z < 146 && within(PIT, x, z) > 1.4) leafy(x, Y(x, z) - 0.15, z, 0.66 + mix(k * 5, 9) / 90, 12, BUSH[mix(k * 7, 3)]); }
  }
  yield;
}
