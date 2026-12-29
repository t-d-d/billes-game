// Where things stand along the edges of The Level. No drawing here, so that the car and the tests can use it too.
import { PIT } from './leveldata.js';
import { toXZ, within } from './skate.js';

// where the railings go: beside the middle of these roads, this far out on the park's side
export function lines(C) {
  const P = C.roadPts, u = 1 / C.unit, o = [];
  for (let r = 0; r < C.roadLen.length; r++) {
    const name = C.names[C.roadName[r]];
    if (name !== 'Union Road' && name !== 'Richmond Terrace') continue;
    for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) {
      const [a, b, c, d] = [0, 1, 2, 3].map(k => P[i * 2 + k] * u), l = Math.hypot(c - a, d - b), nx = -(d - b) / l, nz = (c - a) / l, off = C.roadWide[r] / 20 + 2.45;
      if (Math.min(a, c) > 1850 || Math.max(a, c) < 1660 || Math.min(b, d) > 90) continue;
      const s = Math.hypot((a + c) / 2 + nx - 1690, (b + d) / 2 + nz - 20) < Math.hypot((a + c) / 2 - nx - 1690, (b + d) / 2 - nz - 20) ? 1 : -1, n = Math.max(1, Math.round(l / 2));
      for (let k = 0; k < n; k++) { const [p, q] = [k / n, (k + 1) / n].map(t => [a + (c - a) * t + nx * off * s, b + (d - b) * t + nz * off * s]); o.push([p, q]); }
    }
  }
  // from the houses in the west to the corner where the big path comes out, and down to the crossing by Rose Walk
  return o.filter(([p, q]) => [p, q].every(([x, z]) => x > 1676 && z < 74 && Math.hypot(x - 1832, z + 62) > 26 && (C.road(x, z)?.d ?? 9) > 1.2));
}

// the benches along the stone wall: a spot, the way along the bench, and the way it faces
export function wallSeats(C) {
  const o = [];
  let run = 12;
  for (let i = 0; i < PIT.length; i++) {
    const a = PIT[i], b = PIT[(i + 1) % PIT.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let n = [-d[1], d[0]];
    if (within(PIT, (a[0] + b[0]) / 2 + n[0] * 0.3, (a[1] + b[1]) / 2 + n[1] * 0.3) < 0) n = [-n[0], -n[1]];
    for (let t = 0; t < l; t += 1) {
      if ((run += 1) < 24) continue;
      const x = a[0] + d[0] * t + n[0] * 1.5, z = a[1] + d[1] * t + n[1] * 1.5;
      if (within(PIT, x, z) < 1.3 || C.pit.drop(x, z) < 0.99 || z > 100 || (C.road(x, z, 4)?.d ?? 9) < 2.5) continue;
      run = 0, o.push({ x, z, d, n });
    }
  }
  return o;
}
export const BINS = [[1651.5, -53.4], [1690.8, -13], [1716.5, 51.5], [1672, 56.5], [1627, 15.5], [1799, -42.5], [1640.5, 107.6], [1603.6, 171.5]];
// short round posts on the grass beside Ditchling Road, and the big street bins at the corner of Union Road
export const STUBS = [[1599.6, 5], [1599.2, 9], [1597.8, 21.5], [1597.3, 25.5], [1596.9, 29.5], [1596.5, 33.5]];
export const BIG_BINS = [[1636.2, -89.6], [1638.4, -89.2], [1640.6, -88.8]];
export const MAP_AT = [1646, -61];
export const FLAG_AT = toXZ(28.6, -16.8), TURN = 0.654;
export const LOCKERS = Array.from({ length: 5 }, (_, i) => [1717.3 - i * 1.35, 86.4 + i * 1.75]);
export const HOOPS = Array.from({ length: 6 }, (_, i) => [1706.4 - i * 0.35, 49.2 + i * 0.9]);
// what of it stops a car
export function edgePosts(C) {
  const o = BINS.map(p => [...p, 0.36]);
  for (const { x, z, d } of wallSeats(C)) for (const k of [0.45, -0.45]) o.push([x + d[0] * k, z + d[1] * k, 0.35]);
  for (const [x, z] of LOCKERS) for (const k of [0.5, -0.5]) o.push([x - Math.sin(TURN) * k, z + Math.cos(TURN) * k, 0.5]);
  for (const p of STUBS) o.push([...p, 0.12]);
  for (const [x, z] of BIG_BINS) for (const k of [0.45, -0.45]) o.push([x + k, z + k * 0.18, 0.55]);
  o.push([...FLAG_AT, 0.12], [...MAP_AT, 0.4]);
  return o;
}
// bare earth round the foot of the big trees: a spot and how wide, only where it stays off the paths
export function worn(C) {
  const o = [], u = 1 / C.unit;
  for (let i = C.bigTrees; i < C.trees.length; i += 2) {
    const x = C.trees[i] * u, z = C.trees[i + 1] * u, r = Math.min(2.6, (C.road(x, z, 8)?.d ?? 9) - 0.2, Math.abs(within(PIT, x, z)) - 0.5);
    if (r > 0.8 && x > 1570 && x < 1850 && z > -96 && z < 215) o.push([x, z, r]);
  }
  return o;
}
