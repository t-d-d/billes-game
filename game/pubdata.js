// The Bat & Ball, the blue pub where Oxford Street meets Ditchling Road: where its walls, paving and tables are, in metres from the
// middle of the map. The walls come from OpenStreetMap; the rest was placed by looking at photographs. pub.js draws it.
import { within } from './skate.js';

// its outline: the back, the yard side, Oxford Street, the corner with the door, Ditchling Road
export const WALLS = [[1580.6, 18.8], [1569.6, 17.2], [1568.4, 11.6], [1580.4, 8.8], [1582.2, 10.8]];
// a wall by its number: how long it is, and a spot t along it and o out from it
export function wall(i) {
  const a = WALLS[i], b = WALLS[(i + 1) % WALLS.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], n = [d[1], -d[0]];
  return { long, d, n, at: (t, o = 0) => [a[0] + d[0] * t + n[0] * o, a[1] + d[1] * t + n[1] * o] };
}
export const STREET = wall(2), DOOR = wall(3), FRONT = wall(4);
// all of the ground in front of it is paved: right over the kerbs, where it is cut off, and in under the walls
export const PAVED_HERE = [[1567.6, 13], [1567.4, 6], [1582, 1], [1594, -1], [1594, 10], [1590, 29.5], [1580.4, 29.5], [1580.6, 24.6], [1581.2, 19.6], [1580, 18], [1581.2, 11.2], [1579.8, 9.8]];
export const byPub = (x, z) => x > 1567 && x < 1595 && z > -2 && z < 30;
export const onForecourt = (x, z) => within(PAVED_HERE, x, z);
// wooden tables with a bench on each side, along the wall: their middles. Stands for bicycles by the kerb, and what else is at the corner
export const TABLES = [2.4, 5].map(t => FRONT.at(t, 1.65)), STANDS = [18, 19.3, 20.6].map(z => [1590.95 - (z - 7) * 0.179 - 1.15, z]);
export const POST = [1588.5, 5.5], BOLLARD = [1589.5, 7.3];
// who sits there: how far along the wall, on which bench, facing the table
export const SEATS = [[0, -0.42, 1], [0, 0.45, -1], [1, -0.4, -1], [1, 0.4, 1]].map(([k, along, side]) => {
  const [x, z] = TABLES[k], { d, n } = FRONT, X = x + d[0] * along + n[0] * side * 0.62, Z = z + d[1] * along + n[1] * side * 0.62;
  return { x: X, z: Z, h: Math.atan2(-n[0] * side, n[1] * side) };
});

// Fits the map to it: the pub is not drawn like other houses, and what is at the corner stops cars
export function pub(C) {
  const u = C.unit;
  for (let b = 0; b < C.buildLen.length; b++) { const i = C.buildAt[b] * 2, q = [C.buildPts[i] / u, C.buildPts[i + 1] / u]; if (WALLS.some(w => Math.hypot(w[0] - q[0], w[1] - q[1]) < 0.4) && C.signsOn.get(b)?.some(s => /bat (and|&) ball/i.test(s[4]))) C.byHand.add(b); }
  // the map has a lamp right in front of its door
  for (let i = 0; i < C.lamps.length; i += 2) if (byPub(C.lamps[i] / u, C.lamps[i + 1] / u)) C.lamps[i] = C.lamps[i + 1] = -32000;
  for (const [x, z] of TABLES) for (const s of [-0.6, 0, 0.6]) C.post(x + FRONT.d[0] * s, z + FRONT.d[1] * s, 0.75);
  for (const [x, z] of STANDS) for (const s of [-0.35, 0.35]) C.post(x + s, z, 0.08);
  C.post(...POST, 0.22), C.post(...BOLLARD, 0.2);
  C.seats = SEATS;
}
