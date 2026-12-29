// The sea wall from Hove to the Marina, as numbers: where it runs, how high the ground is above and below it, the ways down, and what stops
// a vehicle. The map's ground has a height every 8 m, which makes a wall a slope: here the ground gets an upper and a lower level instead,
// with the line of the wall between them. Lines and most stairs are from OpenStreetMap; which way each goes was seen in photographs.
//
//   C.shore.wall.kings            a wall: kings (King's Road), marine (Marine Parade), mound (Duke's Mound), hove, west and east of the pier: beach, aqua
//     .at(s, out, up)             [x, y, z] of a spot s metres along it from its west end, out metres in front of its face (towards the sea), up metres above its foot
//     .find(x, z)                 { s, out } of a spot
//     .top(s), .foot(s), .long    how high the upper and the lower ground are there, and how long the wall is
//     .front(s0, s1)              from s0 to s1 somebody else draws the face of the wall: it is left out here. It still stops a vehicle
//   C.shore.way({...})            a ramp, stairs, a bridge or a deck (see WAYS)
import { LEVELS } from './seawalllevels.js';

const REACH = 9; // metres in which either level goes over into the ground of the map
// each from west to east, so that the sea is on its right. look: what its face is made of. rail: what stands on it. A third number at a corner: the height of the ground above
export const WALLS = {
  hove: { look: 'concrete', rail: 'green', drop: 1.5, ends: 1, line: [[-1554, 725], [-1485.7, 737], [-1402, 749.3], [-1281, 767.5], [-1239, 773.6], [-1165.3, 783.7], [-1146.6, 784.9], [-1096.6, 782.9], [-1068.2, 783.2], [-966.9, 799.2], [-860.5, 820.4], [-743, 841], [-649, 857], [-597.3, 867], [-530.4, 879.8], [-429.5, 899.8], [-337.6, 918.4], [-234, 939.2], [-182.4, 949.6], [-133, 959.4], [-26.7, 979.3], [-7, 983.6]] },
  kings: { look: 'brick', rail: 'blue', line: [[76, 959], [124.6, 971.8], [151.2, 979.5], [203.6, 993.3], [316.3, 1023.6], [396.3, 1046.1], [398.9, 1052.2, 10.6], [393.1, 1076.6, 10.6], [457.1, 1093.9, 10.6], [461.4, 1078.1, 10.6], [465, 1064.6, 10.6], [469.5, 1065.9], [592.5, 1101], [632.1, 1111.7], [666.7, 1122.2], [704, 1133.6], [754.3, 1149.9], [788.3, 1159.7], [820.7, 1168.8], [864.8, 1180.1], [897.2, 1188.2], [959.1, 1201.8], [999.5, 1211.2], [1047.7, 1222.7], [1057, 1225.5], [1116.4, 1243.9], [1141.5, 1253.6], [1151.6, 1257.3], [1171.4, 1266], [1211.5, 1286.5], [1247.6, 1302.3]] },
  beach: { look: 'concrete', rail: 'blue', drop: 1.3, ends: 1, line: [[1266, 1315.5], [1281.9, 1317], [1311, 1308.9], [1409.2, 1303.2], [1414, 1302.6]] },
  aqua: { look: 'concrete', rail: 'blue', drop: 1.2, ends: 1, line: [[1472.5, 1306.4], [1524.9, 1312.8], [1568.2, 1318.7]] },
  marine: { look: 'concrete', rail: 'blue', ends: 1, line: [[1512, 1279.5], [1600, 1278.5], [1683, 1287], [1712.9, 1293.9], [1761.6, 1309.7], [1802.4, 1323.1], [1865, 1343], [1978.1, 1376.3], [2026.8, 1392], [2092.9, 1413.2], [2131.3, 1425.8], [2176.5, 1440], [2218.9, 1453.3], [2303.5, 1479.1], [2388.7, 1505.9], [2457, 1527.4], [2528.3, 1549.6], [2563.8, 1560.5], [2630.8, 1580.6], [2658.1, 1589], [2774, 1624.8], [2885.6, 1660.6], [3004.2, 1696.4], [3048.9, 1710]] },
  mound: { look: 'concrete', rail: 'blue', ends: 1, line: [[2643.4, 1602.3], [2655.4, 1605.7], [2808.8, 1651.1], [2852.3, 1664.2]] },
};
// kind: ramp, stairs, bridge. path: x, z and how far up, 0 the lower and 1 the upper level, or '+6.4': metres above the lower one. [wall, x, out, up] is a spot
// in front of a wall, found by its x. Stairs are a little wider than in truth, so that the bikes can turn onto them
const K = 'kings', double = (a, b, c, d, out = 1.45) => [[K, a, out, 0], [K, b, out, 1], [K, c, out, 1], [K, d, out, 0]];
export const WAYS = [
  { kind: 'stairs', look: 'iron', wide: 2.6, path: double(116.5, 123.6, 127, 134) },
  { kind: 'bridge', wide: 3, path: [[151.6, 979, 1], [149.4, 986.5, 1]] },
  { kind: 'stairs', look: 'iron', wide: 2.6, path: double(196, 203.4, 208.4, 216) },
  { kind: 'stairs', wide: 2.6, path: double(306.5, 313.6, 321, 328.2) },
  { kind: 'bridge', wide: 3, path: [[317.8, 1023.2, 1], [316, 1032.5, 1]] },
  { kind: 'stairs', wide: 2.6, path: [[396.6, 1046.6, 1], [393.4, 1060, 0]] },
  { kind: 'stairs', wide: 2.6, path: [[467.4, 1065.4, 1], [463.8, 1079, 0]] },
  { kind: 'ramp', wide: 4.7, path: [[K, 541, 2.4, 0], [K, 591.5, 2.4, 1], [K, 600.5, 2.4, 1], [K, 646.5, 2.4, 0]] },
  { kind: 'stairs', wide: 2.6, path: double(654.5, 666, 675, 686) },
  { kind: 'stairs', wide: 2.6, path: [[K, 740.4, 1.45, 0], [K, 754.6, 1.45, 1], [K, 759.5, 1.45, 1]] },
  { kind: 'stairs', wide: 2.6, path: [[822.6, 1188.6, 0], [824.2, 1183.1, 0.36], [819, 1181.7, 0.36], [821.8, 1170, 1], [822.2, 1168.4, 1]] },
  { kind: 'stairs', wide: 2.6, path: [[852.8, 1197.1, 0], [854.7, 1190.8, 0.34], [860.1, 1192.1, 0.34], [862.8, 1181.4, 1], [863.3, 1179, 1]] },
  { kind: 'stairs', wide: 2.6, path: [[K, 885.6, 1.45, 1], [K, 890.5, 1.45, 1], [K, 902, 1.45, 0]] },
  { kind: 'stairs', wide: 2.3, path: [[969, 1203.4, 1], [971.6, 1208.6, 1], [974, 1209.6, 1], [986.5, 1212.8, 0]] },
  { kind: 'ramp', wide: 4.7, path: [[K, 999, 2.4, 0], [K, 1050, 2.4, 1], [K, 1062, 2.4, 1], [K, 1113, 2.4, 0]] },
  { kind: 'stairs', wide: 2.6, path: [[K, 1139.5, 1.45, 0], [K, 1149.6, 1.45, 1], [K, 1154.5, 1.45, 1]] },
  { kind: 'stairs', wide: 2.6, path: [[K, 1165, 1.45, 1], [K, 1170, 1.45, 1], [K, 1181, 1.45, 0]] },
  { kind: 'stairs', look: 'stone', wide: 3.4, path: [[1689.8, 1307, 0], [1689.6, 1301.3, 0.42], [1686.8, 1297.3, 0.7], [1684.6, 1290.8, 1], [1684, 1286, 1]] },
  { kind: 'ramp', wide: 3, path: [['marine', 1799, 2.6, 0], ['marine', 1858, 2.6, '+6.4'], ['marine', 1862.4, 2.6, '+6.4']] },
  { kind: 'stairs', wide: 2.6, path: [['marine', 2611, 2.2, '+6.4'], ['marine', 2626, 1.45, 1], ['marine', 2632, 1.45, 1], [2668.5, 1599.1, 0]] },
  { kind: 'stairs', wide: 2.6, path: [['mound', 2805.6, 1.45, 1], ['mound', 2810.5, 1.45, 1], ['mound', 2823, 1.45, 0]] },
  // from the promenade of Hove to the pebbles
  ...[-1395, -1240, -1095, -965, -858, -742, -648, -595, -527, -427, -335, -197, -133, -12].map(x => ({ kind: 'stairs', wide: 2.6, path: [['hove', x, -0.6, 1], ['hove', x, 0.1, 1], ['hove', x, 3.6, 0]] })),
  { kind: 'stairs', wide: 2.6, path: [['aqua', 1488.4, 1.45, 1], ['aqua', 1483.5, 1.45, 1], ['aqua', 1479.5, 1.45, 0]] },
  { kind: 'stairs', wide: 2.6, path: [['beach', 1405, -0.6, 1], ['beach', 1405, 0.1, 1], ['beach', 1405, 3.4, 0]] },
];
// stairs that lie on a slope of the ground, such as those through the bushes: they are only drawn. x, z, x, z, how wide
export const LAID = [[2848.7, 1673.6, 2846.3, 1680.6, 1.6], [3310.1, 1804, 3342.1, 1816.6, 1.8], [3429.5, 1861.6, 3424.3, 1869.7, 1.8], [3555.7, 1883.4, 3552.7, 1891.1, 1.8], [1262, 1311.5, 1262, 1324, 8], [1606.1, 1326, 1612, 1326.8, 2], [1674.4, 1336.3, 1676.2, 1332.5, 2]];
// the promenade in front of Hove Lawns has only a low wall here
export const PLAIN = [-985, -955];

const soft = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
// a line cut into pieces of up to 4 m, the same for the tool that measures the levels and for the game: x, z, s
export function pieces(line) {
  const o = [[...line[0].slice(0, 2), 0, line[0][2]]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, h] = line[i], [c, d, g] = line[i + 1], l = Math.hypot(c - a, d - b), n = Math.ceil(l / 4), s = o.at(-1)[2];
    for (let k = 1; k <= n; k++) o.push([a + ((c - a) * k) / n, b + ((d - b) * k) / n, s + (l * k) / n, k === n ? g : h && g && h]);
  }
  return o;
}

class Wall {
  constructor(name, def) {
    Object.assign(this, { name, ...def, def, pts: pieces(def.line), fronts: [] });
    const p = this.pts, L = LEVELS[name];
    this.long = p.at(-1)[2];
    [this.up, this.low, this.du, this.dl, this.edge] = L.map(q => q.map(v => v / 100));
    // the way to the land, for each piece and for each corner
    this.n = p.slice(1).map((q, i) => { const l = q[2] - p[i][2]; return [(q[1] - p[i][1]) / l, -(q[0] - p[i][0]) / l]; });
    this.c = p.map((_, i) => { const a = this.n[Math.max(0, i - 1)], b = this.n[Math.min(this.n.length - 1, i)], l = Math.hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; });
  }
  // which piece s is on, and how far along it from 0 to 1
  on(s) {
    const p = this.pts;
    let a = 0, b = p.length - 2;
    while (a < b) { const m = (a + b + 1) >> 1; p[m][2] <= s ? (a = m) : (b = m - 1); }
    return [a, (s - p[a][2]) / (p[a + 1][2] - p[a][2])];
  }
  mix(list, s) { const [i, t] = this.on(s), k = Math.min(1, Math.max(0, t)); return list[i] + (list[i + 1] - list[i]) * k; }
  top(s) { return this.mix(this.up, s); }
  foot(s) { return this.mix(this.low, s); }
  at(s, out = 0, up = 0) { const [i, t] = this.on(s), a = this.pts[i], b = this.pts[i + 1], n = this.n[i]; return [a[0] + (b[0] - a[0]) * t - n[0] * out, this.foot(s) + up, a[1] + (b[1] - a[1]) * t - n[1] * out]; }
  find(x, z) {
    let best = { d: 1e9 };
    for (let i = 0; i + 1 < this.pts.length; i++) { const q = this.near(i, x, z); if (q.d < best.d) best = q; }
    return { s: this.pts[best.i][2] + best.t * (this.pts[best.i + 1][2] - this.pts[best.i][2]), out: -best.side * best.d };
  }
  // from piece i: how far a spot is, and on which side: 1 above, -1 below
  near(i, x, z) {
    const a = this.pts[i], b = this.pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, n = t === 0 ? this.c[i] : t === 1 ? this.c[i + 1] : this.n[i];
    return { i, t, d: Math.hypot(ex, ez), side: ex * n[0] + ez * n[1] >= 0 ? 1 : -1 };
  }
  // s of the spot on it that has this x
  byX(x) { const p = this.pts; for (let i = 0; i + 1 < p.length; i++) if ((p[i][0] - x) * (p[i + 1][0] - x) <= 0) return p[i][2] + ((x - p[i][0]) / (p[i + 1][0] - p[i][0] || 1)) * (p[i + 1][2] - p[i][2]); return x < p[0][0] ? 0 : this.long; }
  front(a, b) { this.fronts.push([a, b]); }
  bare(s) { return !this.fronts.some(([a, b]) => s > a && s < b); }
}

const SIZE = 8;
export class Shore {
  constructor(C) {
    this.C = C;
    this.wall = {};
    this.cells = new Map(); // which pieces of wall are near, for each square of the ground
    this.ways = [];
    this.wayCells = new Map();
    this.stops = new Map(); // what other files add with stop()
    this.rails = new Map();
    const names = Object.keys(WALLS);
    this.walls = names.map(k => (this.wall[k] = new Wall(k, WALLS[k])));
    this.walls.forEach((w, k) => w.pts.slice(1).forEach((b, i) => {
      const a = w.pts[i], r = Math.max(w.du[i], w.du[i + 1], w.dl[i], w.dl[i + 1]) + REACH + 1;
      this.spread(this.cells, Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, k * 4096 + i);
    }));
    for (const w of WAYS) this.way(w);
    // the stone steps beside the aquarium come up through a gap in it. On the map its roof covers them
    const u = C.unit, Q = C.buildPts, b = C.buildAt.findIndex(i => Math.hypot(Q[i * 2] / u - 1514, Q[i * 2 + 1] / u - 1257.2) < 0.5);
    for (let i = C.buildAt[b], n = 0; i < C.buildAt[b + 1]; i++) { const x = Q[i * 2] / u, z = Q[i * 2 + 1] / u; if (x > 1683 && z > 1288 && z < 1294.5) (Q[i * 2] = (1681.4 + n * 0.1) * u), (Q[i * 2 + 1] = (1284.3 + n++ * 2.4) * u); }
    // some houses in the map are bigger than what is drawn there by hand, and stopped you with nothing to be seen: each gets the outline of the drawing.
    // The map's Bandstand had the footbridge to it as well, so nobody could pass below. An outline keeps its number of corners
    const TILT = -0.2736, box = (x, z, a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [x + p * Math.cos(TILT) + q * Math.sin(TILT), z - p * Math.sin(TILT) + q * Math.cos(TILT)]);
    for (const [x, z, to] of [
      [151, 987.8, q => q.map(p => (p[1] < 985 ? [150.2 + (p[0] - 151.2) / 9, 987.6] : p))], // the Bandstand
      [26.4, 968.8, () => box(23.8, 963.6, 4.1, 2.3)], // the shelter by the Peace Statue
      [347, 1058.2, () => box(343.2, 1053.4, 3.7, 4.3)], // the Upside Down House
      [1427.6, 1315, () => [[1431.5, 1302.2], [1429.7, 1308.6], [1429.6, 1314.1], [1431.8, 1319.5], [1435.7, 1319.8], [1434.3, 1314.6], [1434.5, 1309.1], [1435.3, 1302.5]]], // the pier's halls on each side of its way in
      [1458, 1306.8, () => [[1458.7, 1307.8], [1456.5, 1313.2], [1454.2, 1318], [1452.2, 1321.8], [1456.2, 1322.2], [1458.8, 1318.4], [1461.1, 1313.6], [1462.5, 1308.1]]],
    ]) {
      const b = C.buildAt.findIndex(i => Math.hypot(Q[i * 2] / u - x, Q[i * 2 + 1] / u - z) < 0.4), i = C.buildAt[b], n = C.buildAt[b + 1] - i, q = to(Array.from({ length: n || 0 }, (_, k) => [Q[(i + k) * 2] / u, Q[(i + k) * 2 + 1] / u]));
      for (let k = 0; k < n; k++) { const p = q[Math.min(k, q.length - 1)]; (Q[(i + k) * 2] = Math.round(p[0] * u)), (Q[(i + k) * 2 + 1] = Math.round(p[1] * u)); }
    }
    // the line where the lower promenade on King's Road ends and the pebbles begin, from west to east
    const w = this.wall.kings;
    this.brink = [this.wall.hove.pts.at(-1).slice(0, 2)];
    w.pts.forEach((p, i) => { const e = w.edge[i], n = w.c[i], x = p[0] - n[0] * e; if (e > 3 && e < 60 && n[1] < -0.9 && x > (this.brink.at(-1)?.[0] ?? -1e9) + 0.3) this.brink.push([x, p[1] - n[1] * e]); });
    this.brink.push(this.wall.beach.pts[0].slice(0, 2));
  }
  // z of that line, or null where there is none
  shoreline(x) {
    const l = this.brink;
    if (!l.length || x < l[0][0] || x > l.at(-1)[0]) return null;
    let a = 0, b = l.length - 2;
    while (a < b) { const m = (a + b + 1) >> 1; l[m][0] <= x ? (a = m) : (b = m - 1); }
    return l[a][1] + ((l[a + 1][1] - l[a][1]) * (x - l[a][0])) / (l[a + 1][0] - l[a][0]);
  }
  key(x, z) { const C = this.C; return Math.floor((z - C.z0) / SIZE) * 4096 + Math.floor((x - C.x0) / SIZE); }
  spread(map, x0, z0, x1, z1, id) {
    const C = this.C, f = v => Math.floor(v / SIZE);
    for (let j = f(z0 - C.z0); j <= f(z1 - C.z0); j++) for (let i = f(x0 - C.x0); i <= f(x1 - C.x0); i++) { const k = j * 4096 + i, l = map.get(k); l ? l.push(id) : map.set(k, [id]); }
  }
  // the square of the ground that starts here is cut by the wall, or lies beside it
  cuts(x, z) { return this.cells.has(this.key(x + 1, z + 1)); }
  // the nearest wall: { w, i, t, d, side }, or null
  near(x, z) {
    const l = this.cells.get(this.key(x, z));
    if (!l) return null;
    let best = null;
    for (const id of l) { const w = this.walls[id >> 12], q = w.near(id & 4095, x, z); if (!best || q.d < best.d) (best = q), (q.w = w); }
    return best;
  }
  // how high the ground is, without ramps and stairs. y: what the map says. side: the level above (1) or below (-1), for a spot right on the wall
  ground(x, z, y, side = 0) {
    const q = this.near(x, z);
    if (!q) return y;
    const { w, i, t, d } = q, a = side || q.side, at = l => l[i] + (l[i + 1] - l[i]) * t, k = soft((d - at(a > 0 ? w.du : w.dl)) / REACH);
    return k >= 1 ? y : at(a > 0 ? w.up : w.low) * (1 - k) + y * k;
  }
  floor(x, z, y) {
    const l = this.wayCells.get(this.key(x, z)), g = this.ground(x, z, y);
    if (!l) return g;
    let h = g;
    for (const w of l) { if (w.open) continue; const v = w.high(x, z); if (v !== null && v > h) h = v; }
    return h;
  }
  // the same with the bridges and decks, for something that is at the height `from`: it goes over them from above and under them from below
  stand(x, z, y, from) {
    const l = this.wayCells.get(this.key(x, z));
    let h = y;
    if (l) for (const w of l) if (w.open) { const v = w.high(x, z); if (v !== null && v > h && from > v - 1) h = v; }
    return h;
  }
  // the name for the lower promenade and the beach, which have no road of their own: that of the road above
  street(x, z) {
    const w = x < 0 ? null : x < 1262 ? this.wall.kings : x < 1440 ? this.wall.beach : null;
    return w && z > w.at(w.byX(x))[2] - 2 ? (x < 1190 ? "King's Road" : 'Grand Junction Road') : '';
  }
  // what is underfoot: 1 paving, 4 pebbles, or what the map says
  kind(x, z, k) {
    const q = this.near(x, z);
    if (q && q.w.name === 'kings' && q.side < 0) { const e = this.shoreline(x); if (e !== null) return z < e ? 1 : 4; } // the map has bits of park, pebbles and bare earth on the paving, and paving on the beach
    if (!q || k === 2 || k === 3) return k;
    const e = q.w.edge[q.i] + (q.w.edge[q.i + 1] - q.w.edge[q.i]) * q.t;
    if (q.side > 0) return q.d < q.w.du[q.i] + REACH ? 1 : k;
    return e < 0 ? k : q.d < e ? 1 : q.d < e + 14 ? 4 : k;
  }
  // a line on the ground that goes over the edge of a wall
  over(ax, az, bx, bz) {
    const a = this.near(ax, az), b = this.near(bx, bz);
    return !!(a && b && a.w === b.w && a.side !== b.side && Math.min(a.d, b.d) < Math.hypot(bx - ax, bz - az) && a.w.top(a.w.pts[a.i][2]) - a.w.foot(a.w.pts[a.i][2]) > 0.6);
  }
  spot(p) {
    let [x, z, up] = p;
    if (typeof x === 'string') { const w = this.wall[x], q = w.at(w.byX(z), p[2]); (x = q[0]), (z = q[2]), (up = p[3]); }
    const g = this.C.ground0(x, z), low = this.ground(x, z, g, -1), q = this.near(x, z), high = q ? q.w.up[q.i] + (q.w.up[q.i + 1] - q.w.up[q.i]) * q.t : low;
    return [x, z, up < 0 ? up : typeof up === 'string' ? low + +up : up === 0 ? low - 0.02 : low + (high - low) * up];
  }
  // adds a way: a line with a height at each corner, and wide metres across. Between two corners it is even
  way(def) { // before shoreLines, which puts up all railings
    const p = def.path.map(q => this.spot(q)), half = def.wide / 2, seg = p.slice(1).map((b, i) => { const a = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, l, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l }; });
    const w = { ...def, open: def.kind === 'deck' || def.kind === 'bridge', p, seg, half, high: (x, z) => {
      let h = null;
      seg.forEach((g, i) => {
        const s = (x - g.a[0]) * g.dx + (z - g.a[1]) * g.dz, o = (z - g.a[1]) * g.dx - (x - g.a[0]) * g.dz;
        // at a corner two lengths overlap, so that there is no gap on its outside
        if (Math.abs(o) > half || s < (i ? -half : 0) || s > g.l + (i + 1 < seg.length ? half : 0)) return;
        const v = g.a[2] + (g.b[2] - g.a[2]) * Math.min(1, Math.max(0, s / g.l));
        if (h === null || v > h) h = v;
      });
      return h;
    } };
    this.ways.push(w);
    for (const g of seg) this.spread(this.wayCells, Math.min(g.a[0], g.b[0]) - half - 0.5, Math.min(g.a[1], g.b[1]) - half - 0.5, Math.max(g.a[0], g.b[0]) + half + 0.5, Math.max(g.a[1], g.b[1]) + half + 0.5, w);
    return w;
  }
  // low: how high the way is that it stands on. What passes underneath is not stopped
  // size: only what is at least this wide is stopped, half its width in metres
  stop(ax, az, bx, bz, half = 0.12, low = -1e9, size = 0) {
    const b = [ax, az, bx, bz, half, low - 1.5, size];
    this.spread(this.up || this.stops, Math.min(ax, bx) - 1.3, Math.min(az, bz) - 1.3, Math.max(ax, bx) + 1.3, Math.max(az, bz) + 1.3, b);
  }
  // Rails along both sides of a way, except where it is level with the ground beside it. Each is a list of [x, y, z] pairs
  sides(w) {
    const n0 = w.p.length - 1;
    w.rails = [];
    w.seg.forEach((g, i) => {
      const n = Math.max(1, Math.ceil(g.l / 1));
      for (const e of [-1, 1]) for (let k = 0; k < n; k++) {
        const at = (t, o) => [g.a[0] + (g.b[0] - g.a[0]) * t - g.dz * e * o, g.a[1] + (g.b[1] - g.a[1]) * t + g.dx * e * o], h = t => g.a[2] + (g.b[2] - g.a[2]) * t, m = (k + 0.5) / n, [x, z] = at(m, w.half + 0.35), [X, Z] = at(m, w.half - 0.1), y = this.stand(x, z, this.floor(x, z, this.C.ground0(x, z)), h(m) + 1);
        if (y > h(m) - 0.45 || w.seg.some((q, j) => { const s = (X - q.a[0]) * q.dx + (Z - q.a[1]) * q.dz, o = (Z - q.a[1]) * q.dx - (X - q.a[0]) * q.dz; return j !== i && Math.abs(o) < w.half - 0.12 && s > -w.half + 0.12 && s < q.l + w.half - 0.12 && (j > 0 || s > 0) && (j < n0 - 1 || s < q.l); })) continue;
        const a = at(k / n, w.half - 0.06), b = at((k + 1) / n, w.half - 0.06);
        w.rails.push([a[0], h(k / n), a[1], b[0], h((k + 1) / n), b[1]]);
        this.stop(...at(k / n, w.half - 0.02), ...at((k + 1) / n, w.half - 0.02), 0.1, w.open ? h(m) : undefined);
      }
    });
    // a car does not go onto stairs
    if (w.kind === 'stairs') for (const g of w.seg) if (Math.abs(g.b[2] - g.a[2]) > 0.3) for (const p of [g.a, g.b]) this.stop(p[0] - g.dz * w.half, p[1] + g.dx * w.half, p[0] + g.dz * w.half, p[1] - g.dx * w.half, 0.1, undefined, 0.8);
    // and across an end that is up in the air. ends: 0 for a way whose ends are shut by whoever adds it
    for (const [g, p, e] of w.ends === 0 ? [] : [[w.seg[0], w.p[0], -1], [w.seg.at(-1), w.p.at(-1), 1]]) {
      const x = p[0] + g.dx * e * 0.6, z = p[1] + g.dz * e * 0.6;
      if (this.stand(x, z, this.floor(x, z, this.C.ground0(x, z)), p[2] + 1) > p[2] - 0.45) continue;
      const o = w.half - 0.06, a = [p[0] - g.dz * o, p[1] + g.dx * o], b = [p[0] + g.dz * o, p[1] - g.dx * o];
      w.rails.push([a[0], p[2], a[1], b[0], p[2], b[1]]);
      this.stop(...a, ...b, 0.1, w.open ? p[2] : undefined);
    }
  }
  // what stands along the top of each wall, with gaps where a way comes up to it
  // Can be called again when more ways have been added
  barriers() {
    this.up = this.rails = new Map();
    for (const w of this.ways) this.sides(w);
    for (const w of this.walls) {
      w.rails = [];
      for (let s = 0; s + 0.2 < w.long; s += 1) {
        const e = Math.min(w.long, s + 1), m = (s + e) / 2, up = w.top(m), [x, , z] = w.at(m, 0.55);
        if (up - w.foot(m) < 0.45) continue;
        const l = this.wayCells.get(this.key(x, z));
        if (l?.some(q => (q.high(x, z) ?? -99) > up - 0.5)) continue;
        const a = w.at(s), b = w.at(e);
        w.rails.push([s, e]);
        this.stop(a[0], a[2], b[0], b[2]);
      }
    }
    this.up = null;
  }
  solid(x, z, r, hit, y = null) {
    for (const [ax, az, bx, bz, w, low, size] of [...(this.stops.get(this.key(x, z)) || []), ...(this.rails.get(this.key(x, z)) || [])]) {
      if ((y !== null && y < low) || r < size) continue;
      const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), nx = x - ax - dx * t, nz = z - az - dz * t, d = Math.hypot(nx, nz);
      if (d < r + w && d > 1e-6) hit(nx / d, nz / d, r + w - d);
    }
  }
}
// the map's squares of 8 m along the shore. Many between the road and the beach said bare earth or grass where all is paved, and some out on the
// beach said paving, so there were odd patches: from the road to the beach it is paving, and from there on pebbles
function tidy(C) {
  const S = C.shore, W = S.wall, wallZ = x => { const w = x < 1262 ? W.kings : x < 1440 ? W.beach : W.aqua; return w.at(w.byX(x))[2]; };
  for (let i = Math.ceil((-7 - C.x0) / C.cell); C.x0 + i * C.cell < 3300; i++) {
    const x = C.x0 + i * C.cell, cells = [], set = (c, from, to) => { if (from.includes(C.cover[c])) C.cover[c] = to; };
    for (let j = Math.ceil((900 - C.z0) / C.cell); j < Math.min(C.nz, (2100 - C.z0) / C.cell); j++) cells.push([C.z0 + j * C.cell, j * C.nx + i]);
    if (x < 1565) {
      const w = wallZ(x), e = S.shoreline(x) ?? w + 1;
      for (const [z, c] of cells) {
        if (z > e) set(c, [0, 1, 2], 4);
        else if (z > w || (x > 1240 && z > w - 26 && !(C.road(x, z)?.d < 0))) set(c, [0, 2, 3, 4], 1);
        else if (x > 8 && x < 92 && z > 945 + (x - 30) * 0.25) set(c, [0, 2, 3, 4], 1); // the walled garden by the Peace Statue is gravel
      }
    } else {
      // from Madeira Drive to the sea
      let z = cells.at(-1)[0];
      while (z > 1200 && !(C.road(x, z)?.d < 0)) z -= 3;
      let beach = false;
      for (const [y, c] of cells) if (y > z) (beach ||= C.cover[c] === 4), beach ? set(c, [0, 1], 4) : set(c, [0], 1);
    }
  }
}
// the map's own walls and railings where these are drawn instead. Its wooden fences on the upper promenade are railings in truth
export function shoreLines(C) {
  tidy(C);
  C.shore.barriers();
  const u = 1 / C.unit, P = C.linePts;
  C.shore.kerbside = [];
  C.shore.seats = [];
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    const q = Array.from({ length: C.lineLen[l] }, (_, k) => [P[(i + k) * 2] * u, P[(i + k) * 2 + 1] * u]), k = C.lineKind[l];
    if (q[0][1] < 600 || C.goneLines.has(l)) continue;
    if (k === 0) { C.goneLines.add(l); continue; }
    if (q.some((a, i) => { const b = q[i + 1]; if (!b) return false; const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4), e = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let j = 0; j < n; j++) if (C.shore.over(...e(j / n), ...e((j + 1) / n))) return true; return false; })) { C.goneLines.add(l); continue; } // it would climb the wall
    // low walls on the lower promenade are seats of granite; those close to the wall are the sides of its ramps and stairs
    if (k === 1 && q[0][0] > 480 && q[0][0] < 1200 && q[0][1] > 1090 && C.shore.wall.kings.find(...q[0]).out > 3) { C.goneLines.add(l); { const o = C.shore.wall.kings.find(...q[0]).out; if (o < 8 || o > 40) continue; } /* further out it is a groyne, under the pebbles */ C.shore.seats.push(q); for (let i = 0; i + 1 < q.length; i++) C.shore.stop(...q[i], ...q[i + 1], 0.2); continue; }
    const near = q.filter(p => { const n = C.shore.near(...p); return n && n.d < 5.5; }).length;
    if (k === 1 && near > q.length * 0.6 && q[0][0] < 3060) C.goneLines.add(l);
    if (k === 2 && !C.metal.get(l) && q[0][0] > 480 && q[0][0] < 1420 && q[0][1] > 1090 + (q[0][0] - 500) * 0.2 - 60) { C.goneLines.add(l); if (q[0][1] < 1300) C.shore.kerbside.push(q); }
  }
}
