// The front walls of the houses round Preston Park, the park's own edge (flint walls, hedges, a low kerb, balustrades, hoops, and the gaps where
// you can really go in), and what stands on those roads or is painted on them. Seen in photographs of August 2024. Only where things are:
// parkedgedraw.js draws them.
import { ROUND, TOWERS } from './parkroads.js';

const AVENUE = 'Preston Park Avenue', DROVE = 'Preston Drove', ROAD = 'Preston Road', STANFORD = 'Stanford Avenue';
// what a wall is like: b bricks of this colour, c plain, h how high, cope the stone on top, piers how far apart its posts are, hedge how high a hedge
// behind it, bars iron rails on it, boards a fence on it. A look with only a hedge has no wall
const RED = '#a0604c';
export const LOOK = {
  low: { b: RED, h: 0.75, cope: '#8f5a48', piers: 0 }, white: { b: RED, h: 0.95, cope: '#ecebe4', piers: 4 }, piers: { b: RED, h: 1.05, cope: '#8f5a48', piers: 3.2 }, hedged: { b: RED, h: 0.9, cope: '#8f5a48', piers: 4.5, hedge: 1.75 },
  green: { b: RED, h: 0.6, piers: 0, hedge: 2.3 }, chalk: { c: '#ece9e0', h: 1, cope: '#ecebe4', piers: 4 }, chalky: { c: '#ece9e0', h: 0.95, cope: '#ecebe4', piers: 4.5, hedge: 2 }, iron: { c: '#e9e6dc', h: 0.55, cope: '#ecebe4', piers: 3, bars: 0.85 },
  bars: { b: RED, h: 0.7, cope: '#ecebe4', piers: 3.4, bars: 0.8 }, cream: { c: '#e8dcc0', h: 1.05, cope: '#ecebe4', piers: 3.6 }, creamy: { c: '#e8dcc0', h: 0.9, cope: '#ecebe4', piers: 4, hedge: 1.7 }, panel: { b: RED, h: 1.25, cope: '#8f5a48', piers: 2.6, flint: 1 },
  picket: { boards: '#e6e4dc', h: 0.95, piers: 0 }, wood: { b: RED, h: 0.5, piers: 0, boards: '#8b7359', up: 0.95 },
  // the park's own
  flints: { c: '#b1aa9a', flint: 1, h: 2.2, cope: '#a58d78', piers: 0, solid: 1 }, stub: { c: '#b1aa9a', flint: 1, h: 0.5, cope: '#b9b3a4', piers: 0 }, kerb: { c: '#b4afa2', h: 0.35, cope: '#c4bfb2', piers: 0 }, trim: { hedge: 1.2 }, tall: { hedge: 1.5 }, bush: { hedge: 2.7, deep: 0.9 }, stone: { stone: 1, solid: 1 }, hoops: { hoops: 0.8 },
};
// before each house: the middle of its outline, its wall, and the gaps in it: how far along (a share from the right as you face the house) and how wide
const PATH = [0.5, 1.4], drive = f => [f, 3];
const FRONT = [
  [820.5, -1437.0, 'chalky', [drive(0.1)]], [830.9, -1425.5, 'chalky', [[0.45, 1.4]]], [839.9, -1415.8, 'chalky', [[0.5, 1.4]]], [840.1, -1400.1, 'hedged', [PATH]], [844.5, -1384.8, 'hedged', [PATH]], [849.0, -1369.0, 'hedged', [PATH]], [854.5, -1353.2, 'piers', [PATH, drive(0.9)]], [858.4, -1336.9, 'low', [PATH]], [863.5, -1321.0, 'chalky', [PATH]], [868.4, -1305.4, 'iron', [PATH]], [872.0, -1290.3, 'chalky', [PATH]], [877.4, -1273.4, 'hedged', [PATH]],
  [877.4, -1258.5, 'picket', [[0.3, 1.4]]], [879.5, -1251.2, 'picket', [[0.7, 1.4]]], [884.5, -1239.0, 'green', [[0.2, 1.4]]], [886.8, -1231.2, 'green', [[0.8, 1.4]]], [889.1, -1216.5, 'panel', [[0.5, 1.4], drive(0.85)]], [908.7, -1162.2, 'low', [[0.5, 2]]], [916.8, -1137.2, 'piers', [PATH]], [923.4, -1123.3, 'white', [PATH]], [929.4, -1104.8, 'low', [PATH]], [945.4, -1074.9, 'low', [[0.5, 2], [0.95, 4]]], [942.3, -1045.2, 'white', [PATH]], [950.5, -1005.5, 'white', [PATH]], [948.6, -1025.4, 'hedged', [PATH, drive(0.92)]],
  [971.7, -973.4, 'low', [[0.5, 2.4], [0.98, 4.5]]], [988.0, -920.7, 'low', [[0.5, 2.4], [0.02, 4.5]]], [989.2, -886.0, 'low', [[0.25, 1.4]]], [988.6, -869.6, 'white', [[0.75, 1.4]]], [993.5, -852.0, 'hedged', [[0.25, 1.4]]], [993.5, -840.2, 'white', [[0.75, 1.4]]], [994.5, -821.2, 'wood', [[0.25, 1.4]]], [995.6, -807.6, 'wood', [[0.75, 1.4]]], [999.4, -785.4, 'white', [[0.25, 1.4]]], [1003.8, -776.5, 'white', [[0.75, 1.4]]], [1006.1, -757.9, 'low', [[0.25, 1.4]]], [1006.1, -744.4, 'hedged', [[0.75, 1.4]]], [1010.8, -716.3, 'low', [PATH, [0.12, 4]]], [1028.8, -690.4, 'hedged', [[0.5, 3]]],
  [1062.4, -734.9, 'low', [[0.55, 2]]], [1078.7, -753.5, 'cream', [PATH]], [1087.7, -765.4, 'iron', [PATH]], [1095.6, -776.9, 'chalk', [[0.2, 1.4]]], [1103.5, -786.5, 'iron', [[0.25, 1.4]]], [1110.8, -796.9, 'hedged', [[0.2, 1.4]]], [1035.4, -611.6, 'bars', [PATH]], [1045.8, -625.6, 'bars', [PATH]], [1055.1, -637.0, 'low', [[0.15, 1.4]]], [1063.6, -649.1, 'low', [[0.85, 1.4]]], [1084.0, -662.7, 'low', [[0.5, 2], [0.95, 3.4]]], [1090.5, -686.1, 'chalk', [[0.2, 1.4]]], [1100.0, -697.9, 'cream', [PATH]], [1111.1, -709.8, 'creamy', [[0.2, 1.4]]], [1119.8, -721.6, 'creamy', [[0.8, 1.4]]], [1130.6, -739.1, 'low', [PATH]],
  [483.8, -1401.8, 'piers', [[0.15, 2.8]]], [497.3, -1408.0, 'hedged', [[0.85, 2.8]]], [512.6, -1406.5, 'piers', [[0.15, 2.8]]], [526.4, -1414.5, 'hedged', [[0.85, 2.8]]], [540.5, -1419.3, 'piers', [[0.15, 2.6]]], [552.1, -1422.4, 'piers', [[0.85, 2.6]]], [565.6, -1425.8, 'green', [[0.2, 1.4]]], [574.0, -1428.2, 'low', [[0.85, 2.8]]], [587.1, -1431.8, 'green', [[0.6, 1.4]]], [622.6, -1442.1, 'low', [[0.25, 1.4]]], [638.1, -1447.4, 'low', [[0.5, 1.4]]], [655.2, -1453.4, 'piers', [PATH]],
  ...[[665.1, -1460.5], [677.4, -1463.0], [689.2, -1465.3], [714.6, -1469.4], [726.2, -1470.2], [737.1, -1471.1], [748.8, -1472.1], [760.8, -1474.4], [777.0, -1478.8]].map((p, i) => [...p, ['piers', 'hedged', 'low'][i % 3], [[0.2, 1.2]]]), ...[[671.8, -1460.9], [683.9, -1463.5], [695.7, -1465.8], [721.1, -1469.8], [732.2, -1470.7], [743.4, -1471.6], [755.5, -1473.2], [767.0, -1476.6]].map((p, i) => [...p, ['hedged', 'piers', 'piers', 'low'][i % 4], [[0.8, 1.2]]]),
  [860.9, -1477.9, 'iron', [[0.2, 1.2]]], [866.9, -1478.5, 'iron', [[0.8, 1.2]]], [872.1, -1479.1, 'hedged', [[0.2, 1.2]]], [878.2, -1479.8, 'low', [[0.2, 1.2]]], [883.2, -1479.8, 'low', [[0.8, 1.2]]], [889.3, -1480.3, 'low', [[0.2, 1.2]]], ...[[418.2, -1107.3], [416.5, -1112.9], [415.0, -1117.4], [413.2, -1122.8], [411.5, -1127.3], [409.4, -1132.9], [407.9, -1137.3], [406.0, -1142.7]].map(p => [...p, 'green', []]),
  [810.4, -656.2, 'low', [[0.5, 5]]], [791.7, -678.1, 'low', [[0.5, 3]]], [565.8, -872.0, 'low', [[0.5, 4]]], [523.1, -912.8, 'low', [[0.5, 3]]], [406.3, -1067.8, 'green', [[0.5, 3]]], [415.4, -1098.9, 'green', [PATH]],
];
// along the park: the road, which way along it is counted, which side of it, from, to, how far behind its kerb, what, and the gaps: where and how wide
export const EDGE = [
  [DROVE, 0, 1, 500, 560, 3.1, 'stub', []], [DROVE, 0, 1, 577, 775, 4.1, 'flints', []],
  [AVENUE, 1, -1, -1438, -1402, 3.2, 'tall', []], [AVENUE, 1, -1, -1400, -742, 3.1, 'kerb', [[-1251, 16], [-1176, 8], [-903, 8]]], [AVENUE, 1, -1, -740, -652, 3.4, 'trim', [[-735, 3.4]]],
  [ROAD, 1, 1, -1202, -1166, 7.4, 'hoops', [[-1190, 2.4], [-1175, 3.4]]], [ROAD, 1, 1, -1300, -1204, 7.6, 'bush', [[-1245, 3]]],
  [ROAD, 1, -1, -1214, -1166, 5.5, 'flints', []],
];
// balustrades: four at the south end, round the rose garden's way in, and two at Lime Tree Walk; and a wall round the pub's yard
const CURVES = [[[953.5, -618.9], [951.1, -630.7], 1.6], [[989.4, -628.3], [981.2, -638.5], -1.6], [[960.4, -636.3], [960.1, -646.9], 1.2], [[966.9, -648.8], [972.5, -640.3], 1.2], [[443.5, -1146.5], [441.6, -1153.6], 0.6], [[436.6, -1168], [434.6, -1172], -0.4]];
export const YARD = [837.4, -1472.6];
// lamps, wooden poles, words for buses, 20 in a ring, crossings with lights
const SIGNALS = [[562.2, -938.6], [402.6, -1255.6], [414.6, -1242.4], [712.8, -811], [418, -1359.6], [404.2, -1377.8]], ZEBRA = [852.4, -1457.2];
const LIGHTS = [[ROAD, 1, -1392, -668, 31]], POLES = [[AVENUE, 1, -1, -1420, -680, 46]];

// What puts walls along roads, for one part of the town: names, its roads; box, west, east, north, south; E, where the walls go; more, spots
// where walls stay open besides those with a path
export function edging(C, E, names, box, more = () => false) {
  const u = 1 / C.unit, P = C.roadPts, pieces = {}, within = q => q[0] > box[0] && q[0] < box[1] && q[1] > box[2] && q[1] < box[3];
  for (let r = 0; r < C.roadLen.length; r++) {
    const name = C.names?.[C.roadName[r]];
    if (!names.includes(name) || (C.roadKind[r] & 31) > 7) continue;
    for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) { const q = [0, 1, 2, 3].map(k => P[i * 2 + k] * u); if (within(q)) (pieces[name] ??= []).push([...q, r]); }
  }
  const wide = (r, dx, dz, n) => C.roadWide[r] / 20 + (C.lane(r, Math.sign(-dz * n[0] + dx * n[1]) || 1) || 0);
  // a spot beside a road: v is its x (axis 0) or z (axis 1), side 1 is the side with the greater of the other one, d metres behind the kerb
  const beside = (name, axis, side, v, d) => {
    let best = null;
    for (const [ax, az, bx, bz, r] of pieces[name]) {
      const a = axis ? az : ax, b = axis ? bz : bx;
      if (v < Math.min(a, b) - 0.01 || v > Math.max(a, b) + 0.01 || a === b) continue;
      const t = (v - a) / (b - a), x = ax + (bx - ax) * t, z = az + (bz - az) * t, o = (axis ? x : z) * side;
      if (best && o < best.o) continue;
      const l = Math.hypot(bx - ax, bz - az), k = Math.sign(b - a), dx = ((bx - ax) / l) * k, dz = ((bz - az) / l) * k, n = (axis ? dz : dx) * side > 0 ? (axis ? [dz, -dx] : [-dz, dx]) : axis ? [-dz, dx] : [dz, -dx], e = wide(r, (bx - ax) / l, (bz - az) / l, n) + d;
      best = { o, x: x + n[0] * e, z: z + n[1] * e, dx, dz, n, r };
    }
    return best;
  };
  const off = (name, x, z) => { let m = 1e9; for (const [ax, az, bx, bz, r] of pieces[name]) { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t) - C.roadWide[r] / 20); } return m; };
  const wall = (a, b, look, seed, first = true, last = true) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 0.35) E.walls.push({ a, b, look: LOOK[look], name: look, seed, first, last }), LOOK[look].solid && C.barriers.push([...a, ...b, 0.2]); };
  // ways for people on foot, so that a wall stays open for each
  const ways = [];
  for (let r = 0; r < C.roadLen.length; r++) if (!C.car(r)) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) { const q = [0, 1, 2, 3].map(k => P[i * 2 + k] * u); if (within(q)) ways.push(q); }
  const bin = new Map(), key = (x, z) => Math.floor(x / 16) * 4096 + Math.floor(z / 16);
  for (const q of ways) for (let i = Math.floor((Math.min(q[0], q[2]) - 2) / 16); i <= (Math.max(q[0], q[2]) + 2) / 16; i++) for (let j = Math.floor((Math.min(q[1], q[3]) - 2) / 16); j <= (Math.max(q[1], q[3]) + 2) / 16; j++) { const k = i * 4096 + j; bin.get(k)?.push(q) ?? bin.set(k, [q]); }
  const open = ([x, z], [X, Z]) => (C.road(x, z)?.d ?? 9) < 1.2 || more(x, z) || (bin.get(key(x, z)) || []).some(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t) < 1.4 && Math.abs(dx * X + dz * Z) < 0.85 * Math.hypot(dx, dz); });
  // a line with gaps in it, each [middle, width] in metres along it, and open where a road or a path goes through
  const cut = (at, l, gaps, step, look, seed) => {
    const shut = t => !gaps.some(([m, w]) => Math.abs(t - m) < w / 2) && (v => { const w = at(t + 0.3), m = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1; return !open(v, [(w[0] - v[0]) / m, (w[1] - v[1]) / m]); })(at(t)), n = Math.ceil(l / 0.4);
    for (let i = 0, s = -1, c = 0; i <= n + 1; i++) {
      const ok = i <= n && shut((l * i) / n);
      if (ok && s < 0) s = i;
      if (ok || s < 0) continue;
      const a = (l * s) / n, b = (l * (i - 1)) / n;
      s = -1;
      if (b - a > 0.7) for (let k = 0, m = Math.ceil((b - a) / step); k < m; k++) wall(at(a + ((b - a) * k) / m), at(a + ((b - a) * (k + 1)) / m), look, seed * 40 + c++, k === 0, k === m - 1);
    }
  };

  // before the houses: list is as FRONT above (with the road's name last where it is not the nearest), mark as in placeRound. Their own walls from the map, along these roads, are left out
  const before = (list, mark) => {
  const homes = [];
  for (const [b, o] of C.own) {
    if (o.swept !== mark) continue;
    const s = C.buildAt[b], at = k => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u], n = C.buildLen[b], c = [0, 0];
    for (let k = 0; k < n; k++) (c[0] += at(k)[0] / n), (c[1] += at(k)[1] / n);
    const f = list.find(f => Math.hypot(f[0] - c[0], f[1] - c[1]) < 0.4);
    if (!f) continue;
    const A = at(o.keep[o.main]), B = at(o.keep[(o.main + 1) % o.keep.length]), l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], w = [d[1], -d[0]];
    const name = f[4] ?? Object.keys(pieces).reduce((m, k) => (off(k, (A[0] + B[0]) / 2 + w[0] * 12, (A[1] + B[1]) / 2 + w[1] * 12) < off(m, (A[0] + B[0]) / 2 + w[0] * 12, (A[1] + B[1]) / 2 + w[1] * 12) ? k : m));
    let back = 0, front = 0;
    for (let k = 0; k < n; k++) { const t = (at(k)[0] - A[0]) * d[0] + (at(k)[1] - A[1]) * d[1]; (back = Math.min(back, t)), (front = Math.max(front, t)); }
    homes.push({ b, f, A, d, w, l, name, from: back, to: front });
  }
  const put = homes.map(h => {
    // up to half way to the next house, if that is near
    const ends = [h.from, h.to].map((t, j) => { const x = h.A[0] + h.d[0] * t, z = h.A[1] + h.d[1] * t; let near = 1.6; for (const g of homes) if (g !== h && g.name === h.name && g.w[0] * h.w[0] + g.w[1] * h.w[1] > 0.7) for (const v of [g.from, g.to]) { const X = g.A[0] + g.d[0] * v - x, Z = g.A[1] + g.d[1] * v - z, a = (X * h.d[0] + Z * h.d[1]) * (j ? 1 : -1), o = Math.abs(X * h.w[0] + Z * h.w[1]); if (a > -0.6 && a < 9 && o < 12) near = Math.max(0, a / 2); } return t + (j ? near : -near); });
    const at = t => { const x = h.A[0] + h.d[0] * t, z = h.A[1] + h.d[1] * t; let o = 0; for (let k = 0, g; k < 40 && o < 75 && (g = off(h.name, x + h.w[0] * o, z + h.w[1] * o) - 4) > 0.05; k++) o += g; return [x + h.w[0] * o, z + h.w[1] * o]; };
    return { h, a: at(ends[0]), b: at(ends[1]), ends };
  });
  for (const { h, a, b, ends } of put) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = t => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
    cut(at, l, (h.f[3] || []).map(([f, w]) => [((f * h.l - ends[0]) / (ends[1] - ends[0])) * l, w]), 8, h.f[2], h.b);
  }
  };
  // along a park: list is as EDGE above
  const along = (list, seed) => list.forEach(([name, axis, side, from, to, d, look, gaps], j) => {
    const step = 6, at = v => { const q = beside(name, axis, side, v, d); return q && [q.x, q.z]; };
    const k = (q => Math.abs(axis ? q.dz : q.dx))(beside(name, axis, side, (from + to) / 2, d));
    cut(t => at(from + t * k), (to - from) / k, gaps.map(([m, w]) => [(m - from) / k, w]), step, look, seed + j);
  });
  // the map's own lines there: along a road, close behind its pavement, and one of ours stands in their place
  const tidy = (x0, x1, z0, z1) => {
    const L = C.linePts, near = (x, z) => E.walls.some(({ a, b }) => { if (Math.abs(a[0] - x) > 14 || Math.abs(a[1] - z) > 14) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < 4.5; });
  for (let l = 0; l < C.lineLen.length; l++) {
    if (C.lineKind[l] > 3) continue;
    for (let i = C.lineAt[l]; i + 1 < C.lineAt[l + 1]; i++) {
      const [ax, az, bx, bz] = [0, 1, 2, 3].map(k => L[i * 2 + k] * u), n = Math.hypot(bx - ax, bz - az);
      if (ax < x0 || ax > x1 || az < z0 || az > z1 || n < 0.3) continue;
      const hit = [0.1, 0.3, 0.5, 0.7, 0.9].filter(t => near(ax + (bx - ax) * t, az + (bz - az) * t)).length;
      if (hit < 3 && n > 9) { const x = (ax + bx) / 2, z = (az + bz) / 2, q = C.road(x, z, 20); if (hit < 1 || !q || Math.abs(((bx - ax) * q.dx + (bz - az) * q.dz) / n) < 0.9) continue; }
      if (hit < 1) continue;
      const q = C.road((ax + bx) / 2, (az + bz) / 2, 20);
      if (q && q.d < 9.5 && Math.abs(((bx - ax) * q.dx + (bz - az) * q.dz) / n) > 0.86) C.gonePieces.add(i);
    }
  }
  };
  return { pieces, beside, off, wall, cut, before, along, tidy };
}

export function parkEdge(C) {
  const u = 1 / C.unit, E = (C.edge = { box: [340, 1220, -1520, -560], walls: [], lines: [], poles: [], towers: TOWERS, zebra: [], drops: [], canopy: null });
  C.gonePieces = new Set();
  const { pieces, beside, wall, cut, before, along, tidy } = edging(C, E, [AVENUE, DROVE, ROAD, STANFORD], [340, 1210, -1520, -590], (x, z) => Math.hypot(x - 548, z + 940) < 2);
  if (!pieces[AVENUE]) return;
  before(FRONT, 9), along(EDGE, 9000), tidy(370, 1170, -1500, -600);
  CURVES.forEach(([a, b, bow], j) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], at = t => { const o = bow * 4 * t * (1 - t); return [a[0] + (b[0] - a[0]) * t + n[0] * o, a[1] + (b[1] - a[1]) * t + n[1] * o]; }; for (let k = 0; k < 5; k++) wall(at(k / 5), at((k + 1) / 5), 'stone', 9100 + j * 5 + k); });
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildLen[b];
    if (n !== 6 || Math.abs(C.buildPts[s * 2] * u - YARD[0]) > 20) continue;
    const p = Array.from({ length: n }, (_, k) => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u]), x = p.reduce((m, v) => m + v[0] / n, 0), z = p.reduce((m, v) => m + v[1] / n, 0);
    if (Math.hypot(x - YARD[0], z - YARD[1]) > 0.4) continue;
    C.byHand.add(b), p.forEach((v, k) => wall(v, p[(k + 1) % n], 'piers', 9200 + k)), (E.yard = [x, z]);
  }

  // the roof over the pumps, on posts in front of the petrol station's shop
  for (const [b, o] of C.own) if (o.swept === 9 && o.high === 4 && o.floors === 1) {
    const s = C.buildAt[b], at = k => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u], A = at(o.keep[o.main]), B = at(o.keep[(o.main + 1) % o.keep.length]), l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], w = [d[1], -d[0]], x = (A[0] + B[0]) / 2 + w[0] * 7, z = (A[1] + B[1]) / 2 + w[1] * 7;
    E.canopy = { x, z, d, w, y: C.surface(x, z) };
    for (const a of [-6, 0, 6]) for (const e of [-2.4, 2.4]) C.post(x + d[0] * a + w[0] * e, z + d[1] * a + w[1] * e, 0.2);
  }

  // what stands on the roads, for londondraw.js: x, z and the way along the road
  const T = (E.at = []), clear = (x, z) => C.raise(x, z) > 0.05;
  const item = (sort, q, more) => q && T.push({ sort, x: q.x, z: q.z, dx: q.dx, dz: q.dz, ...more });
  for (const [name, axis, from, to, step] of LIGHTS) for (let v = from, k = 0; v < to; v += step, k++) for (const e of [0, 3, -3, 6, -6]) {
    const side = k % 2 ? 1 : -1, q = beside(name, axis, side, v + e, 0.7);
    if (!q || !clear(q.x, q.z) || C.road(q.x, q.z).d < 0.4) continue;
    item('lamp', q, { side: q.n[0] * q.dz - q.n[1] * q.dx > 0 ? 1 : -1 }), C.post(q.x, q.z, 0.1);
    break;
  }
  for (const [name, axis, side, from, to, step] of POLES) for (let v = from; v < to; v += step) { const q = beside(name, axis, side, v, 0.6); if (q && C.raise(q.x, q.z) > 0.05) E.poles.push([q.x, q.z]), C.post(q.x, q.z, 0.13); }
  for (const [x, z] of [[600, -915], [715, -805], [428, -1183]]) { const q = beside(ROAD, 1, 1, z, -1.7 - (C.lane(C.road(x, z, 20).road, 1) || 0)); item('words', q, { side: 1 }); }
  for (const v of [-1330, -1120, -960, -800]) for (const side of [1, -1]) item('round', beside(AVENUE, 1, side, v + side * 5, -1.9), { side });
  for (const v of [540, 700]) for (const side of [1, -1]) item('round', beside(DROVE, 0, side, v + side * 6, -2.2), { side: -side });
  for (let i = 0; i < C.thingKind.length; i++) {
    const x = C.things[i * 2] * u, z = C.things[i * 2 + 1] * u, kind = C.thingKind[i];
    if ((kind !== 1 && kind !== 3) || x < 370 || x > 1015 || z > -625 || z < -1475 || C.goneThings.has(i)) continue;
    const q = C.road(x, z, 20), name = q && C.names[C.roadName[q.road]];
    if (!pieces[name] || name === STANFORD) continue;
    if (kind === 1) { C.goneThings.add(i), T.push({ sort: 'stop', x, z, dx: q.dx, dz: q.dz, side: Math.sign((x - q.x) * q.dz - (z - q.z) * q.dx) || 1, bare: name === DROVE }); continue; }
    if (Math.hypot(x - ZEBRA[0], z - ZEBRA[1]) < 1) { const h = C.roadWide[q.road] / 20 + 0.6; for (const s of [-1, 1]) E.zebra.push([q.x - q.dz * h * s, q.z + q.dx * h * s]); continue; }
    C.goneThings.add(i);
    const lights = SIGNALS.some(s => Math.hypot(s[0] - x, s[1] - z) < 1), half = C.roadWide[q.road] / 20;
    if (lights) T.push({ sort: 'dots', x: q.x, z: q.z, dx: q.dx, dz: q.dz, half: half + 1.2 });
    else if (q.d < 0) E.drops.push([q.x, q.z, q.dx, q.dz, half]);
  }
  // lines of paint, each a row of spots: double red along Preston Road, and the bays on both sides of the avenue
  const row = (name, axis, side, from, to, d, more) => { const o = []; for (let v = from; ; v = Math.min(to, v + 7)) { const q = beside(name, axis, side, v, d); q && o.push([q.x, q.z]); if (v >= to) break; } E.lines.push({ p: o, ...more }); };
  for (const [from, to] of [[-1400, -1364], [-1345, -1256], [-1236, -948], [-930, -822], [-802, -660]]) for (const side of [1, -1]) for (const d of [-0.18, -0.42]) row(ROAD, 1, side, from, to, d, { red: 1, wide: 0.1 });
  for (const [from, to] of [[-1425, -1266], [-1236, -1186], [-1166, -912], [-892, -668]]) for (const side of [1, -1]) row(AVENUE, 1, side, from, to, -2, { wide: 0.1, dash: 1.2 });
  row(ROAD, 1, -1, -1398, -1290, -1.7, { wide: 3, bus: 1 });
  // rails along the kerb by the shops, a way through at each crossing
  for (const [from, to] of [[-1376, -1338], [-1328, -1290]]) cut(t => { const q = beside(ROAD, 1, -1, from + t, 0.35); return [q.x, q.z]; }, to - from, [], 7, 'guard', 9300 + to);
}
LOOK.guard = { guard: 1 };
