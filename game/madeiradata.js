// Madeira Drive under Marine Parade, as numbers: the iron arches of Madeira Terrace with a deck on top, the stone colonnade with its shops, the
// old hall and the lift tower beside it, and the stairs between them. Read from photographs of October 2020 and August 2024. It all stands
// against the wall of Marine Parade, which is in seawalldata.js: s is metres along that wall, out is metres in front of it.
import { WALLS } from './seawalldata.js';

const M = 'marine';
export const TERRACE = { from: 1862.4, to: 2611, out: 7, up: '+6.4', bay: 5.6 }; // by x
export const COLONNADE = { from: 1693.5, to: 1791, out: 5.8, up: '+4.6', bay: 4.25 };
export const HALL = [[2391, 1521.8], [2408, 1527], [2407.2, 1529.4], [2435.4, 1538.2], [2436.2, 1536], [2452.4, 1541], [2455.6, 1530.8], [2393.6, 1512]], HALLTOP = 7.7;
// what the wall of brick below the ramp has in it: x, and 0 dark doors or 1 a painting
export const BRICKARCHES = [[1817, 0], [1823, 1], [1829, 0], [1835, 0], [1841, 1], [1847, 0], [1853, 0]];
// the front of the aquarium, from west to east, and two kiosks with pointed roofs at its way in: x, z, and the colour of the roof
export const AQUARIUM = [[1512.8, 1277.8], [1536.2, 1281], [1536, 1284], [1551.2, 1286], [1551.4, 1284.4], [1553.4, 1282.6], [1566.4, 1284.2], [1567.6, 1286.2], [1567.6, 1288.2], [1681.4, 1303.1]], KIOSKS = [[1549, 1291, '#e07a34'], [1571.5, 1293.6, '#3f78a8']], KIOSK = 1.7;
// ivy on the wall: x, how long, how far down, and how far out from the wall
export const IVY = [[1886, 7, 3, 0.1], [1922, 5, 2.4, 0.1], [1957, 9, 3.2, 0.1], [2013, 6, 3.4, 0.1], [2068, 10, 3, 0.1], [2124, 6, 2.2, 0.1], [2178, 8, 3.3, 0.1], [2213, 11, 4.6, 2.4], [2224, 12, 4.8, 2.42], [2281, 9, 3.4, 0.1], [2342, 6, 2.6, 0.1], [2376, 9, 3.6, 0.1], [2486, 8, 3, 0.1], [2531, 11, 3.8, 0.1], [2590, 7, 3, 0.1]];
export const LOW = { from: 2770, to: 2840, bay: 4 }; // the row of low arches under Duke's Mound
export const BOLLARDS = [1702, 1766, 3.4, 8.9]; // from x to x, how far apart, out
const stairs = (...path) => ({ kind: 'stairs', look: 'stone', wide: 2.1, path: path.map(q => [M, ...q]) }), D = TERRACE.up, R = COLONNADE.up;
export const STAIRS = [
  stairs([1774, 6.8, 0], [1787.5, 6.8, R], [1789.7, 6.8, R], [1789.7, 5.7, R]), // to the flat roof of the colonnade
  stairs([1783, 1, R], [1794.5, 1, 1], [1797, 1, 1]), // and on to Marine Parade
  stairs([1966, 1, D], [1978, 1, 1], [1980.5, 1, 1]),
  stairs([2091.5, 1, 1], [2094, 1, 1], [2106, 1, D]),
  stairs([2201, 1, D], [2217, 1, 1], [2221, 1, 1], [2237, 1, D]),
  stairs([2239, 8, 0], [2257, 8, D], [2259.4, 8, D], [2259.4, 6.9, D]), // from Madeira Drive to the deck
];
const deck = ({ from, to, out, up }) => ({ kind: 'deck', ends: 0, wide: out, path: [from, ...WALLS.marine.line.map(q => q[0]).filter(x => x > from + 3 && x < to - 3), to].map(x => [M, x, out / 2, up]) });

export function madeira(C) {
  const S = C.shore, w = S.wall.marine, u = C.unit, P = C.buildPts, near = (i, x, z) => Math.hypot(P[i * 2] / u - x, P[i * 2 + 1] / u - z) < 3;
  const T = (C.terrace = { shelters: [], ends: [], fences: [] });
  for (let b = 0; b < C.buildLen.length; b++) {
    const i = C.buildAt?.[b] ?? (b ? T.at : 0), n = C.buildLen[b];
    T.at = i + n;
    const x = P[i * 2] / u, z = P[i * 2 + 1] / u;
    // the aquarium lies below the road: nothing of it stands on the pavement above, nor on the stone stairs at its end
    if (Math.hypot(x - 1514, z - 1257.2) < 0.5) {
      C.byHand.add(b), (T.aquarium = b);
      for (let k = i; k < i + n; k++) { const X = Math.min(1681.4, P[k * 2] / u), Z = Math.max(P[k * 2 + 1] / u, w.at(w.byX(X), 0.1)[2]); (P[k * 2] = Math.round(X * u)), (P[k * 2 + 1] = Math.round(Z * u)); }
      continue;
    }
    if (x < 1690 || x > 2460 || z < 1280 || z > 1545) continue;
    const pts = Array.from({ length: n }, (_, k) => [P[(i + k) * 2] / u, P[(i + k) * 2 + 1] / u]), has = (X, Z) => pts.some(q => Math.hypot(q[0] - X, q[1] - Z) < 0.5), move = f => pts.forEach((q, k) => { const [a, c] = f(...q); (P[(i + k) * 2] = Math.round(a * u)), (P[(i + k) * 2 + 1] = Math.round(c * u)); });
    // the colonnade is a deck here, and not a block. Its outline goes off the map
    if (has(1779, 1322) && has(1790.8, 1327.2)) { C.byHand.add(b), move((_, y) => [C.x0 - 50 - (y % 7), C.z0 - 50 - (y % 5)]); (T.colonnade = b), (C.buildLook[b] &= ~32); }
    else if (has(2394, 1510.6)) C.byHand.add(b), move((x, z) => (Math.hypot(x - 2456, z - 1529.4) < 0.5 ? HALL[6] : Math.hypot(x - 2394, z - 1510.6) < 0.5 ? HALL[7] : [x, z])), (T.hall = b); // its back a little further out, for the same reason as the lift
    // the lift tower stands a little further from the wall, so that there is a way past it on the deck
    else if (has(2423, 1516.8)) C.byHand.add(b), move((x, z) => [x - 0.309 * 4, z + 0.951 * 4]), (T.tower = pts.map(([x, z]) => [x - 0.309 * 4, z + 0.951 * 4]));
    // the shelters with seats on the deck
    else if (n === 4 && x > 1880 && x < 2170 && Math.abs(w.find(x, z).out) < 5) {
      const f = pts.map(q => w.find(...q)), s = f.map(q => q.s);
      C.byHand.add(b), T.shelters.push([Math.min(...s), Math.max(...s)]);
      const back = f.reduce((m, q) => Math.min(m, q.out), 9) - 0.15;
      move((x, z) => { const q = w.find(x, z), v = w.at(q.s, q.out - back); return [v[0], v[2]]; });
    }
  }
  // the map has a fence along the arches, one across the deck, and a low wall in front of the ramp: the mesh and the railings are drawn instead
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    if (!C.lineKind[l]) continue;
    const m = i + (C.lineLen[l] >> 1), x = C.linePts[m * 2] / u, z = C.linePts[m * 2 + 1] / u;
    if (x < 1690 || x > 2640 || z < 1285 || z > 1610) continue;
    const { out } = w.find(x, z);
    if (out > -0.5 && out < 19) T.fences.push(l);
  }
  // paving, not grass, from the arches to the road
  for (let j = Math.floor((1285 - C.z0) / C.cell); j < (1615 - C.z0) / C.cell; j++) for (let i = Math.floor((1690 - C.x0) / C.cell); i < (2640 - C.x0) / C.cell; i++) { const { out } = w.find(C.x0 + i * C.cell, C.z0 + j * C.cell); if (out > -2 && out < 22 && C.cover[j * C.nx + i] === 0) C.cover[j * C.nx + i] = 1; }
  T.deck = S.way(deck(TERRACE)), T.roof = S.way(deck(COLONNADE));
  for (const q of STAIRS) S.way(q);
  for (const [x, z] of KIOSKS) S.stop(x - KIOSK / 2, z, x + KIOSK / 2, z, KIOSK / 2 + 0.2);
  // nobody drives in or out at the ends of the decks, but for the ramp and the stairs, nor in between the columns below
  const end = (x, a, b) => { const s = w.byX(x), [p, , q] = w.at(s, a), [r, , t] = w.at(s, b); S.stop(p, q, r, t), T.ends.push([p, q, r, t]); };
  end(TERRACE.from, 4.25, TERRACE.out), end(TERRACE.to, 3.6, TERRACE.out), end(COLONNADE.from, 0.1, COLONNADE.out), end(COLONNADE.to, 2.4, COLONNADE.out);
  for (const [{ from, to, out }, a, b] of [[COLONNADE, 1786.5, COLONNADE.to], [TERRACE, 2256, 2261]]) for (let s = w.byX(from); s < w.byX(to); s += 3) {
    const e = Math.min(w.byX(to), s + 3), [x, , z] = w.at(s, out), [X, , Z] = w.at(e, out);
    if (X < a || x > b) S.stop(x, z, X, Z);
  }
}
