// Ways that go under a house and are open in real life: the arch behind St George's Road, car parks under flats, and so on. Each was looked at
// in photographs; those with a gate across (Metway, Arlington Mews, Brighton College and others) stay shut. No drawing here: passagedraw.js does that.
// from, to: the middle of the way at both ends, just outside the walls. half: half its width. high: up to the ceiling. paved: no grass from x, z to x, z. round: how far an arch drops
// at its sides. The walls of the houses stand open there, and the two sides of the way stop a car
export const PASSAGES = [
  { name: 'Hyman Fine House, Burlington Street', from: [2310.6, 1354.7], to: [2301.7, 1352.6], half: 2.2, high: 2.8, wall: '#8a5a48' },
  { name: "Cavendish Court, St George's Road", from: [2697.2, 1459.9], to: [2701.6, 1447.6], half: 2.2, high: 3, wall: '#c4a574', paved: [2688, 1436, 2710, 1462] },
  { name: 'College Place', from: [2445.6, 1296.1], to: [2438.7, 1292.95], half: 1.35, high: 3.3, round: 0.9, wall: '#d99a9e' },
  { name: 'Garnet House', from: [2367.4, 1293.8], to: [2358.4, 1289.75], half: 1.6, high: 3.2, wall: '#7d5647' },
  { name: 'Arundel Road', from: [3492.6, 1676.6], to: [3504.4, 1680.65], half: 1.4, high: 2.7, wall: '#96523f' },
  { name: 'Playden Close', from: [3473.4, 1223.6], to: [3467.6, 1221.7], half: 1.15, high: 2.7, round: 0.5, wall: '#96523f' },
  { name: 'Guildford Street to Upper Gloucester Road', from: [1016.95, 378], to: [1013.3, 390.4], half: 1.35, high: 2.7, wall: '#e4e2da' },
  { name: 'Fleet Street arch', from: [1224.4, 107], to: [1225.2, 87.5], half: 3, high: 3.6, wall: '#c9c9c4' },
  { name: 'Gloucester Passage', from: [1427.05, 437.6], to: [1425, 449.4], half: 1.15, high: 2.3, wall: '#d8d2c2' }, // a doorway of a metre or so in real life
  { name: 'Barrack Yard, North Road', from: [1395.4, 629], to: [1392.9, 641.4], half: 2.3, high: 4, wall: '#d8d2c6' },
  // The Lanes. narrow: too tight for a car, or with something in the way of one on either side
  { name: 'Brighton Square to Brighton Place', from: [1183, 1015.3], to: [1193.2, 1019.8], half: 1.3, high: 2.9, round: 0.5, wall: '#d9cfbb', narrow: 1 },
  { name: 'Poplar Place', from: [1138.8, 889.9], to: [1132.1, 903.2], half: 1.45, high: 3.4, round: 0.8, wall: '#dcd8cc' },
  { name: 'Dukes Lane', from: [1080, 983.2], to: [1066, 978.2], half: 1, high: 2.9, wall: '#e4e2da', narrow: 1 },
];
// tunnels of a railway that closed long ago, deep under the houses: the map has them as roads
const BURIED = 'Kemp Town Branch Line';

export function buried(C) {
  const at = [Math.round((C.x0 - 50) * C.unit), Math.round((C.z0 - 50) * C.unit)];
  for (let r = 0; r < C.roadLen.length; r++) if (C.names[C.roadName[r]] === BURIED) for (let i = C.roadAt[r]; i < C.roadAt[r + 1]; i++) (C.roadPts[i * 2] = at[0]), (C.roadPts[i * 2 + 1] = at[1]);
}
export function passages(C) {
  C.waysOn = new Map(), C.ways = [];
  for (const q of PASSAGES) {
    const [ax, az] = q.from, l = Math.hypot(q.to[0] - ax, q.to[1] - az), dx = (q.to[0] - ax) / l, dz = (q.to[1] - az) / l;
    const w = { ...q, x: ax, z: az, dx, dz, l, in: l, out: 0, top: Math.max(C.ground0(...q.from), C.ground0(...q.to)) + q.high };
    const on = new Set();
    // where the way goes in and comes out, on each of its sides: a wall can stand aslant
    w.ends = [-1, 1].map(s => {
      let e = null;
      for (let t = 0; t <= l; t += 0.03) { const x = ax + dx * t - dz * s * (q.half - 0.02), z = az + dz * t + dx * s * (q.half - 0.02); for (const b of C.wallBins.in(C.wallBins.cell(x, z))) if (within(C, b, x, z)) on.add(b), e ? (e[1] = t) : (e = [t, t]); }
      return e ?? [l / 2, l / 2];
    });
    (w.in = Math.min(w.ends[0][0], w.ends[1][0])), (w.out = Math.max(w.ends[0][1], w.ends[1][1]));
    w.on = on;
    if (!on.size) continue;
    for (const b of on) C.waysOn.has(b) ? C.waysOn.get(b).push(w) : C.waysOn.set(b, [w]);
    C.ways.push(w);
    if (q.paved) { const [a, b, c, d] = q.paved; for (let j = Math.ceil((b - C.z0) / C.cell); j <= (d - C.z0) / C.cell; j++) for (let i = Math.ceil((a - C.x0) / C.cell); i <= (c - C.x0) / C.cell; i++) if ([0, 2].includes(C.cover[j * C.nx + i])) C.cover[j * C.nx + i] = 1; }
    for (const s of [-1, 1]) { const o = s * (q.half + 0.06), P = t => [ax + dx * t - dz * o, az + dz * t + dx * o], e = w.ends[s < 0 ? 0 : 1]; C.barriers.push([...P(e[0]), ...P(e[1]), 0.05]); }
  }
}
function within(C, b, x, z) {
  const u = C.unit, Q = C.buildPts;
  let c = false;
  for (let s = C.buildAt[b], e = C.buildAt[b + 1], i = s, j = e - 1; i < e; j = i++) { const a = Q[i * 2 + 1], d = Q[j * 2 + 1]; if (a > z * u !== d > z * u && x * u < ((Q[j * 2] - Q[i * 2]) * (z * u - a)) / (d - a) + Q[i * 2]) c = !c; }
  return c;
}
// is x, z on the way under building b (or any)? more: how far before and behind it counts too
export function onWay(C, b, x, z, more = 0) {
  for (const w of b === undefined ? C.ways : C.waysOn.get(b) || []) { const X = x - w.x, Z = z - w.z, t = X * w.dx + Z * w.dz; if (t > w.in - more && t < w.out + more && Math.abs(Z * w.dx - X * w.dz) < w.half) return w; }
  return null;
}
