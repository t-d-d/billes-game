// The London Road car park, which the map does not have: a slab of concrete between New England Street and Providence Place, with the houses of
// Mayflower Square on its roof. A road goes up on to the roof from New England Street, and that can be driven. The inside cannot be seen from the
// street and stays shut. Measured from photographs of August 2024, to about half a metre. No drawing in this file: carparkdraw.js does that.
export const DECK = 28.6; // how high the roof is
// its outline, from the corner on York Hill round by Providence Place
export const EDGE = [[1293.4, -90.9], [1326.6, -115.7], [1330.2, -116.8], [1387, -44.6], [1386.5, -27], [1345.5, -11.6], [1336.4, -12.4], [1324.6, -38.2], [1312.4, -56.4], [1304.2, -62.8], [1298.6, -70.2], [1303, -78]];
// the way up: where it begins, which way it goes, how long and how wide to each side
export const UP = { x: 1300.4, z: -66, dx: 0.794, dz: -0.608, long: 17, half: 3.7 }, MOUTH = 9;
export const inDeck = (x, z) => { let c = false; for (let i = 0, j = EDGE.length - 1; i < EDGE.length; j = i++) if (EDGE[i][1] > z !== EDGE[j][1] > z && x < ((EDGE[j][0] - EDGE[i][0]) * (z - EDGE[i][1])) / (EDGE[j][1] - EDGE[i][1]) + EDGE[i][0]) c = !c; return c; };
// how far up the ramp a spot is and how far to its side
export const onRamp = (x, z) => [(x - UP.x) * UP.dx + (z - UP.z) * UP.dz, (z - UP.z) * UP.dx - (x - UP.x) * UP.dz];
// nobody parks on the way up
export const keepClear = (x, z) => { const [s, o] = onRamp(x, z); return s > -4 && s < UP.long + 3 && Math.abs(o) < 7; };
export const spot = (s, o) => [UP.x + UP.dx * s - UP.dz * o, UP.z + UP.dz * s + UP.dx * o];
// what a car stands on there, or null beside it
export function deckAt(C, x, z) {
  if (x < 1293 || x > 1388 || z < -117 || z > -11) return null;
  const [s, o] = onRamp(x, z);
  if (s > -0.5 && s < UP.long && Math.abs(o) < UP.half + 0.15) { const g = C.ground0(...spot(0, 0)), k = Math.min(1, Math.max(0, s / UP.long)), y = g + (DECK - g) * (k * k * (3 - 2 * k) * 0.4 + k * 0.6); return Math.max(y, C.ground0(x, z)); }
  return inDeck(x, z) ? DECK : null;
}
export function carPark(C) {
  C.deck = 1;
  const wall = (a, b) => C.barriers.push([...a, ...b, 0.2]);
  for (let i = 0; i < EDGE.length; i++) if (i !== MOUTH) wall(EDGE[i], EDGE[(i + 1) % EDGE.length]);
  // beside the way up, and from there to the outer walls
  for (const s of [-1, 1]) wall(spot(0.6, s * (UP.half + 0.25)), spot(14.6, s * (UP.half + 0.25)));
  // what the map has growing or standing there is under the roof
  const u = 1 / C.unit;
  for (let i = 0; i < C.trees.length; i += 2) if (inDeck(C.trees[i] * u, C.trees[i + 1] * u)) C.trees[i] = C.trees[i + 1] = -32000;
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) if (inDeck((C.linePts[i * 2] + C.linePts[(i + C.lineLen[l] - 1) * 2]) * u / 2, (C.linePts[i * 2 + 1] + C.linePts[(i + C.lineLen[l] - 1) * 2 + 1]) * u / 2)) C.goneLines.add(l);
}
// a shape with dents in triangles
export function ears(p) {
  const q = [...p], out = [], turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), way = Math.sign(q.reduce((s, v, i) => s + v[0] * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * v[1], 0));
  for (let guard = 0; q.length > 3 && guard < 200; guard++) for (let i = 0; i < q.length; i++) {
    const a = q[(i + q.length - 1) % q.length], b = q[i], c = q[(i + 1) % q.length];
    if (turn(a, b, c) * way <= 1e-6 || q.some(v => v !== a && v !== b && v !== c && [turn(a, b, v), turn(b, c, v), turn(c, a, v)].every(t => t * way >= 0))) continue;
    out.push(way > 0 ? [a, b, c] : [a, c, b]), q.splice(i, 1);
    break;
  }
  out.push(way > 0 ? q : [q[0], q[2], q[1]]);
  return out;
}
