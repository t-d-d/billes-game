// What stands along the edges of The Level: black iron railings behind the pavements of Union Road and Richmond Terrace, benches along
// the stone wall, bins, bicycle stands, lockers for bicycles, a flag, and the hedge behind the playground. Made by looking at
// photographs; none of them is used as a picture here. The railings give way, like all the others in town.
import { col, cols, mix } from './paint.js';
import { BINS, FLAG_AT, HOOPS, LOCKERS, MAP_AT, TURN, lines, wallSeats } from './edgedata.js';
import { PIT, PLAY } from './leveldata.js';
import { toST, within } from './skate.js';

const SLATE = col('#2b3034'), GREEN = col('#8fbfa0'), IRON = col('#24282a'), SLAT = cols('#5d4a39', '#69543f', '#524131'), BIN = col('#3b3e40'), LID = col('#5a5e60'), HOOP = col('#a9b0b4'), LOCKER = cols('#8a4a33', '#7f4330', '#955239'), PLATE = col('#e9e6dc'), POLE = col('#eceeec'), FLAG = cols('#b4d4b0', '#bfdcbb'), BUSH = cols('#3f6430', '#4b7238', '#375a2a');

export function* edges({ C, S, piece, leafy, brick, beam, round }) {
  const Y = (x, z) => C.floor(x, z);
  for (const [p, q] of lines(C)) {
    const A = [p[0], Y(...p), p[1]], B = [q[0], Y(...q), q[1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l, 0, (q[0] - p[0]) / l], at = (t, h) => A.map((v, i) => v + (B[i] - v) * t + (i === 1 ? h : 0));
    for (const h of [0.15, 0.98]) beam(at(0, h), at(1, h), 0.03, 0.045, IRON);
    S.box(p[0], A[1] - 0.1, p[1], 0.06, 1.3, 0.06, IRON);
    for (let k = 1; k < 13; k++) { const t = k / 13, e = 0.011 / l; for (const f of [1, -1]) piece(S, [at(t - e, 0.05), at(t + e, 0.05), at(t + e, 1.14), at(t - e, 1.14)], n.map(v => v * f), IRON); }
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
