// The buildings on the north side of the Royal Pavilion's garden: the North Gate, the house beside it, the Museum, the Dome, the Corn Exchange
// and the theatre on New Road. All of them stand square to each other, so they share one frame: a goes along Church Street to the
// east and b towards the garden, both in metres from the middle of the North Gate. What they look like is in estate.js. No drawing here.
export const MIDDLE = [1391.4, 835.6], K = Math.hypot(0.9265, 0.3763), ALONG = [0.9265 / K, 0.3763 / K];
export const spot = (a, b) => [MIDDLE[0] + ALONG[0] * a - ALONG[1] * b, MIDDLE[1] + ALONG[1] * a + ALONG[0] * b];
export const local = (x, z) => [(x - MIDDLE[0]) * ALONG[0] + (z - MIDDLE[1]) * ALONG[1], (z - MIDDLE[1]) * ALONG[0] - (x - MIDDLE[0]) * ALONG[1]];
export const GATE = { long: 9, deep: 3.45, way: 1.95 }; // half of each side, and half of the way through
// one spot on the outline of each building, to find it on the map
const FIRST = { house: [1377.8, 841], museum: [1368.6, 838], dome: [1330.8, 821.8], corn: [1278.8, 842.4], studio: [1261.8, 835.6] };

// The North Gate is one of the map's buildings, but it is open. Its outline shrinks to the part west of the way through, and the part
// east of it is a ring of walls. estate.js draws all of these, so house.js must not
export function estate(C) {
  const u = 1 / C.unit;
  C.estate = {};
  for (let b = 0, i = 0; b < C.buildLen.length; i += C.buildLen[b++]) {
    const x = C.buildPts[i * 2] * u, z = C.buildPts[i * 2 + 1] * u;
    if (Math.abs(x - 1330) > 80 || Math.abs(z - 830) > 30) continue;
    for (const [k, q] of Object.entries(FIRST)) if (Math.hypot(q[0] - x, q[1] - z) < 0.5) C.byHand.add(b), (C.estate[k] = b);
    if (C.buildLen[b] === 4 && Math.hypot(x - 1398.4, z - 842.2) < 0.5) {
      C.byHand.add(b), (C.estate.gate = b);
      [[-GATE.way, GATE.deep], [-GATE.long, GATE.deep], [-GATE.long, -GATE.deep], [-GATE.way, -GATE.deep]].forEach((q, k) => spot(...q).forEach((v, j) => (C.buildPts[(i + k) * 2 + j] = Math.round(v * C.unit))));
    }
  }
}
export function estateWalls(C) {
  if (C.estate.gate === undefined) return;
  const wall = (a0, b0, a1, b1, w = 0.2) => C.barriers.push([...spot(a0, b0), ...spot(a1, b1), w]), { long: L, deep: D, way: W } = GATE, w = 0.25;
  wall(W + w, -D + w, L - w, -D + w, w), wall(W + w, D - w, L - w, D - w, w), wall(W + w, -D + w, W + w, D - w, w), wall(L - w, -D + w, L - w, D - w, w), wall(W + 1, 0, L - 1, 0, 1);
  // the corners stand out a little; the lodge and the wall between it and the gate
  for (const s of [-1, 1]) for (const e of [-1, 1]) C.post(...spot(s * 3.45, e * 3.2), 0.95), C.post(...spot(s * 8.8, e * 3.3), 0.55);
  wall(-19.6, -3.8, -14.6, -3.8), wall(-19.6, -3.8, -19.6, -1), wall(-14.6, -3.3, -9, -3.3);
  // the columns in front of the Museum's door
  for (const b of [43.4, 46.9, 50.5]) C.post(...spot(-29.9, b), 0.35);
}
