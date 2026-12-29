// What stands on Preston Road and is painted on it, from Preston Circus to Stanford Avenue: red and yellow lines, parking bays and the cars in
// them, lamps, bollards, planters, hire bicycles and garden walls. Seen in photographs of August 2024. prestondraw.js and londondraw.js draw them.
import { mix } from './city.js';
import { gaps } from './prestonroad.js';

// the middle of the road, from the circus to the park
export const WAY = [[1272, -289], [1258, -308], [1127, -439], [1121, -447], [1115.2, -453.2], [1109.6, -458.6], [1067, -500], [1040, -528.4], [1028.8, -539.6], [992, -575.2]];
const LONG = WAY.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - WAY[i][0], v[1] - WAY[i][1]), 0);
// s: metres up the road from the circus. o: metres to the left of the middle as you go up it, which is west
export function along(s, o = 0) {
  for (let i = 0; i + 1 < WAY.length; i++) {
    const [a, b] = [WAY[i], WAY[i + 1]], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z);
    if (s <= l || i === WAY.length - 2) return { x: a[0] + (x * s + z * o) / l, z: a[1] + (z * s - x * o) / l, dx: x / l, dz: z / l };
    s -= l;
  }
}
const LAMPS = [[30, 1], [58, -1], [86, 1], [116, -1], [146, 1], [176, -1], [206, 1], [246, -1], [284, 1], [318, -1], [352, 1], [382, -1]];
const BAYS = [[52, 76], [84, 122], [132, 200]]; // east side: from, to
const FAST = 344; // red lines as far as Dyke Road Drive, yellow ones after it
const BOLLARDS = [238, 246, 254, 262, 300, 330, 362, 374];
const PLANTERS = [[53, 8.6], [56.5, 8.6], [59.5, 8.6], [62.5, 8.6]], BIKES = [396, 7, 6.6]; // the first one, how many, how far west

export function prestonStreet(C) {
  const M = C.preston, put = (sort, q, more) => M.at.push({ sort, ...q, ...more }), u = 1 / C.unit;
  // the same, but from the middle of the road as the map has it
  const on = (s, o) => { const p = along(s), q = C.road(p.x, p.z, 6); if (!q || !M.mid.has(q.road)) return along(s, o); const k = q.dx * p.dx + q.dz * p.dz > 0 ? 1 : -1; return { x: q.x + q.dz * k * o, z: q.z - q.dx * k * o, dx: q.dx * k, dz: q.dz * k }; };
  const half = q => { const r = C.road(q.x, q.z, 6); return r && M.mid.has(r.road) ? C.roadWide[r.road] / 20 : 0; };
  const mouth = (s, side) => { const w = half(along(s)), p = on(s, side * (w + 1.2)); return !w || C.road(p.x, p.z, 9)?.d < 0.2; }; // a side road opens here
  const kerb = (x, z) => C.raise(x, z) > 0.06 && !C.indoors(x, z);
  // lines along both kerbs
  for (const side of [1, -1]) for (let s = 8; s < LONG - 6; s += 4) {
    const m = s + 2;
    if (mouth(m, side) || mouth(s, side) || mouth(s + 4, side) || (side < 0 && BAYS.some(b => m > b[0] - 1 && m < b[1] + 1))) continue;
    const [a, b] = [on(s, side * (half(along(s)) - 0.3)), on(s + 4, side * (half(along(s + 4)) - 0.3))], l = Math.hypot(b.x - a.x, b.z - a.z);
    put('edge', { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l, side }, { long: l, red: side > 0 && m < FAST });
  }
  // bays marked with white dashes, and most of them taken
  for (const [from, to] of BAYS) {
    const n = Math.floor((to - from) / 5.8);
    for (let i = 0; i < n; i++) {
      const s = from + (i + 0.5) * 5.8, q = on(s, -4.1);
      if (mouth(s, -1)) continue;
      put('bay', on(s, 0), { off: -3.02, wide: 2.05, long: 5.8, first: !i, last: i === n - 1 });
      if (mix(i * 7 + from, 9) < 7) M.cars.push({ x: q.x, z: q.z, h: Math.atan2(q.dx, -q.dz) + (mix(i + from, 9) - 4) / 260, sort: mix(i * 5 + from, 10) < 6 ? 0 : mix(i * 5 + from, 10) < 9 ? 1 : 2, tint: ((i + from) * 0.618) % 1 });
    }
  }
  for (const [s, side] of LAMPS) for (const d of [0, 3, -3, 6]) { const q = on(s + d, side * (half(along(s + d)) + 0.6)); if (kerb(q.x, q.z) && !mouth(s + d, side)) { put('lamp', q, { side }), C.post(q.x, q.z, 0.1); break; } }
  for (const s of BOLLARDS) { const q = on(s, half(along(s)) + 0.5); if (kerb(q.x, q.z)) put('bollard', q), C.post(q.x, q.z, 0.12); }
  for (const [s, o] of PLANTERS) { const q = on(s, o); put('planter', q), C.barriers.push([q.x - q.dx * 1.2, q.z - q.dz * 1.2, q.x + q.dx * 1.2, q.z + q.dz * 1.2, 0.3]); }
  for (let i = 0; i < BIKES[1]; i++) { const q = on(BIKES[0] - i * 0.85, BIKES[2]); if (kerb(q.x, q.z)) put('hire', q); }
  // the bus stop by the shop of the same corner: the words lie on the road beside it
  for (const s of [92]) put('words', on(s, 3.1), { side: 1 });
  // its crossings have signals: rows of dots, not stripes. The striped one by the park stays
  for (let i = 0; i < C.thingKind.length; i++) if (C.thingKind[i] === 3) {
    const x = C.things[i * 2] * u, z = C.things[i * 2 + 1] * u, q = x > 990 && x < 1290 && z < -285 && z > -560 ? C.road(x, z, 5) : null;
    if (q && M.mid.has(q.road)) C.goneThings.add(i), put('dots', { x: q.x, z: q.z, dx: q.dx, dz: q.dz }, { half: C.roadWide[q.road] / 20 });
  }
  // the lamps of the map would stand beside these
  for (let i = 0; i < C.lamps.length; i += 2) { const q = C.road(C.lamps[i] * u, C.lamps[i + 1] * u, 9); if (q && M.mid.has(q.road)) C.lamps[i] = C.lamps[i + 1] = -32000; }
  // garden walls stop a car
  for (const [b, f] of C.own) if (f.swept === 7) for (const g of f.parts ?? [f]) {
    if (!g.plot) continue;
    const at = C.buildAt[b], n = C.buildLen[b], pt = i => (g.p ? g.p[i % g.p.length] : [C.buildPts[(at + (i % n)) * 2] * u, C.buildPts[(at + (i % n)) * 2 + 1] * u]), a = pt(g.main), q = pt(g.main + 1), l = Math.hypot(q[0] - a[0], q[1] - a[1]), dx = (q[0] - a[0]) / l, dz = (q[1] - a[1]) / l, o = g.plot[0];
    for (const [t0, t1] of gaps(l, g.plot[4])) C.barriers.push([a[0] + dx * t0 + dz * o, a[1] + dz * t0 - dx * o, a[0] + dx * t1 + dz * o, a[1] + dz * t1 - dx * o, 0.12]);
  }
}
