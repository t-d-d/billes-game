// Brighton station: where its walls, platforms, columns and ways in stand, and how high the ground is in it. The map gives the outline, the
// platforms and the tracks. The insides of the buildings, the ways through and the lines of columns were worked out from photographs.
// The map's heights are wrong under the big roof, so the whole floor is level here. The roof itself is drawn by station.js.
import { within } from './skate.js';

export const FLOOR = 38, RAIL = 37.05, BED = 36.85; // metres above the sea: platforms and halls, the top of the rails, and the stones under them
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
// Trafalgar Street passes in front. In real life it dives under the forecourt; in the game every street is at ground level
export const street = x => 253 + (x - 1103) * 0.236;
// the two long faces of the white building in front, and the line where the platforms end and the hall begins
export const back = x => 231 + (x - 1097) * 0.12, face = x => 242.8 + (x - 1096.4) * 0.12, ends = x => 210.5 + (x - 1092) * 0.05;

// lines of the roof, from the north end to the south: the west wall, the columns between the first two spans, those between the second and third, the east wall
export const WEST = [[1062, 57.4], [1070.2, 81], [1077, 103.4], [1081.6, 122], [1084.8, 138], [1086.6, 150], [1087.7, 164], [1088.3, 178], [1088.4, 192], [1088, 208], [1087.4, 214], [1086, 232]],
  MIDDLE = [[1099.6, 45], [1108, 68], [1115.5, 90], [1122.4, 115], [1126, 130.5], [1128.4, 146], [1129.6, 161], [1130.2, 182], [1129.6, 203], [1128, 216], [1126, 234.4]],
  INNER = [[1123, 37], [1130.8, 54], [1138.4, 72.6], [1144.4, 90.4], [1149.2, 107], [1153, 122], [1155.7, 139], [1157.4, 155], [1158.5, 173], [1158.6, 187], [1157.8, 202], [1156.4, 216], [1154.4, 237.8]],
  EAST = [[1156.8, 87.4], [1161.6, 107], [1166.8, 131], [1169.4, 145], [1171.4, 163], [1172.2, 184], [1171.6, 202], [1170.2, 218], [1167.6, 239.4]];
const from = (line, z) => line.filter(p => p[1] > z);

// everything that lies on the level floor
export const OUT = [...WEST.slice(0, -1), [1085.5, 226], [1083.8, 240], [1082.8, street(1082.8)], [1149, street(1149)], [1149.2, 263.4], [1162, 265.2], [1163, 257.8], [1172.8, 259.2], [1175, 244.2], [1167.6, 243.2], ...from(EAST, 140).slice(0, -1).reverse(), [1169.4, 133], [1166.8, 131], [1161.6, 107], [1156.8, 87.4], [1145.4, 90.6], [1139.4, 72.2], [1131.8, 53.8], [1123.6, 36.4], [1108.6, 37.6], [1097, 39], [1089.4, 40.4], [1080.2, 44.6], [1067.8, 50.2], [1061, 54.2]];
const X0 = Math.min(...OUT.map(p => p[0])), X1 = Math.max(...OUT.map(p => p[0])), Z0 = Math.min(...OUT.map(p => p[1])), Z1 = Math.max(...OUT.map(p => p[1]));

// platforms, each as its west edge and its east edge from north to south
export const PLATFORMS = [
  [[[1064.6, 53.4], [1069.6, 63.6], [1073.7, 75.4], [1083.4, 107.5], [1086.7, 122.5], [1089.4, 136.1], [1091.3, 149.6], [1092.5, 163.9], [1093, 175.7], [1092.9, 192.2], [1092.1, 212]], [[1067.9, 51.4], [1073.1, 62.4], [1077.7, 75.8], [1086.2, 105.3], [1089.6, 118.6], [1092.9, 133.8], [1097.4, 162.6], [1098.4, 186.4], [1097.4, 212]]],
  [[[1080.6, 46], [1098.9, 104.2], [1103.3, 122], [1107, 140.5], [1109.7, 162.5], [1110.3, 187.4], [1109.6, 205.2], [1108.9, 212.5]], [[1089.4, 41], [1096.2, 63], [1104.3, 88.4], [1111.5, 113.8], [1117.1, 144.2], [1119.3, 168.5], [1119.5, 191.2], [1118.6, 212.8]]],
  [[[1097.4, 40.6], [1113.7, 95.3], [1119.4, 116], [1122.1, 128.4], [1124.9, 144.9], [1126.5, 161.2], [1127.25, 179.1], [1127.3, 201.1], [1125.9, 213]], [[1101.5, 38], [1117.4, 85.9], [1121.7, 98.1], [1128, 122.1], [1132.3, 147.9], [1133.9, 184.4], [1132.8, 202.9], [1131.9, 213.2]]],
  [[[1108.7, 39.5], [1120.2, 69.3], [1127.2, 90.3], [1134.5, 116.7], [1138.1, 136.9], [1141.2, 164.6], [1141.9, 181.1], [1141.4, 199.6], [1140, 213.4]], [[1123.6, 36.6], [1131.8, 53.8], [1139.4, 72.2], [1143.5, 80.7], [1147.1, 91.9], [1150.9, 106.4], [1154.6, 121.8], [1157.3, 139.2], [1159, 154.9], [1160.2, 172.9], [1160.3, 186.9], [1159.6, 201.9], [1158.6, 214]]],
];
// the fence between the last track and the old cab road
export const FENCE = [[1151, 88.8], [1153.3, 97], [1158.8, 118], [1162.2, 137], [1164.1, 154.5], [1165.3, 173], [1165.3, 188], [1164.5, 204], [1164, ends(1164)]];

// the buildings inside: solid blocks, corner by corner, and how high
const row = (a, b) => [[a, back(a)], [b, back(b)], [b, face(b)], [a, face(a)]];
export const WAY = [1102.2, 1106.2], ARCHES = [1108.6, 1116.6], PIERS = [1111.1, 1114.1]; // the wide passage with a sloping floor, and the hall behind three arches
export const BLOCKS = [
  { q: [[1087.4, 214], [1096.4, 215], [1096.4, face(1096.4)], [1083.9, 241.4], [1085.6, 226]], high: 7.6 },
  { q: row(1096.4, WAY[0]), high: 8 },
  { q: row(WAY[1], ARCHES[0]), high: 8 },
  { q: row(ARCHES[1], 1138.5), high: 8 },
  { q: [[1149.6, 219.4], [1169.7, 221.6], [1167.5, 243.2], [1175, 244.2], [1172.8, 259.2], [1163, 257.8], [1162, 265.2], [1148.6, 263.2]], high: 6.2 },
];
export const COFFEE = [1118.5, 221.5, 3.6, 1.7, 0.12]; // the stand in the hall: its middle, half its length and depth, and which way it lies
// the row of ticket gates. The wide ones for bicycles and luggage stand open
export const GATES = [[1098.6, 1109.8], [1113.4, 1124.6], [1128, 1137.4]], gateLine = x => ends(x) + 3.4;
export const SEATS = [[1099.4, 228.4, 1.8], [1119.4, 230.6, 2.2], [1125, 231.2, 2.2], [1131, 231.9, 2.2]];

// a line cut into equal lengths: n + 1 spots
export function along(line, n) {
  const l = [0];
  for (let i = 1; i < line.length; i++) l.push(l[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return Array.from({ length: n + 1 }, (_, k) => {
    const d = (l.at(-1) * k) / n;
    let i = 1;
    while (i < l.length - 1 && l[i] < d) i++;
    const t = (d - l[i - 1]) / (l[i] - l[i - 1]);
    return [0, 1].map(c => line[i - 1][c] + (line[i][c] - line[i - 1][c]) * t);
  });
}
export const BAYS = 20, SIDE_BAYS = 15; // lengths of roof between two arches, and the same over the cab road
// one column of the hall is left out: it would stand in the middle of the way to the cab road
export const columns = () => [...along(MIDDLE, BAYS).slice(1, -1), ...along(INNER, BAYS).slice(1, -1).filter(p => Math.abs(p[1] - 217) > 4), ...along(EAST, SIDE_BAYS).slice(0, 5)];

// The part of City that knows about it
export class Station {
  constructor() {
    this.FLOOR = FLOOR;
    this.RAIL = RAIL;
    const W = (this.walls = []), line = (q, w = 0.12, shut = false) => { for (let i = 0; i + (shut ? 0 : 1) < q.length; i++) W.push([...q[i], ...q[(i + 1) % q.length], w]); };
    line([...WEST.slice(0, -1), [1085.5, 226], [1083.8, 240]], 0.3);
    line([...from(EAST, 140).slice(0, -1).reverse(), [1169.4, 133]].reverse(), 0.25);
    line(FENCE, 0.08);
    for (const { q } of BLOCKS) line(q, 0.05, true);
    for (const x of PIERS) for (const f of [back, face]) W.push([x, f(x) - 0.2, x, f(x) + 0.2, 0.3]);
    // nothing falls off a platform, on either side: the edge stops it
    for (const p of PLATFORMS) for (const q of p) line(q, 0.02);
    // where a track ends, between two platforms
    const gap = (a, b) => W.push([a, ends(a), b, ends(b), 0.12]);
    gap(1088, 1092.2), gap(1097.4, 1109), gap(1118.6, 1126), gap(1131.9, 1140.1), gap(1158.6, 1164);
    for (const [a, b] of GATES) W.push([a, gateLine(a), b, gateLine(b), 0.35]);
    { const [x, z, a, b, h] = COFFEE, c = Math.cos(h), s = Math.sin(h); line([[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]), 0.05, true); }
    for (const [x, z, l] of SEATS) W.push([x - l / 2, z - l * 0.06, x + l / 2, z + l * 0.06, 0.35]);
    // the railings in front, where the street is lower than the forecourt, and the end beside the building in the east
    for (let x = 1114; x < 1148.9; x += 5) W.push([x, street(x) - 0.3, Math.min(1148.9, x + 5), street(Math.min(1148.9, x + 5)) - 0.3, 0.1]);
    // bicycles on their stands, by the back way in
    W.push([1156.2, 97.5, 1160.4, 113, 0.7]);
  }
  near(x, z, r = 0) { return x > X0 - r && x < X1 + r && z > Z0 - r && z < Z1 + r; }
  // how far inside, less than 0 outside. Only right close to it
  edge(x, z) { return this.near(x, z, 12) ? within(OUT, x, z) : -12; }
  inside(x, z) { return this.near(x, z) && within(OUT, x, z) > 0; }
  // is any part of this square on the floor?
  cuts(x, z, w) { return this.near(x + w / 2, z + w / 2, w) && within(OUT, x + w / 2, z + w / 2) > -w * 0.71; }
  // the floor, or null outside. ground: how high the map says that it is. The forecourt comes up or down to meet the street
  floor(x, z, ground) {
    if (!this.inside(x, z)) return null;
    if (x > 1114 || z < 238) return FLOOR;
    const s = clamp((street(x) - z) / 8.5), w = clamp((x - 1083) / 12), k = Math.min(s, w), e = 1 - k * k * (3 - 2 * k);
    return e <= 0 ? FLOOR : FLOOR + (ground(x, z) - FLOOR) * e * clamp((1114 - x) / 3);
  }
  // in one of the buildings, where nobody walks
  solid(x, z) { return this.near(x, z) && BLOCKS.some(b => within(b.q, x, z) > 0); }
}

// before the roads are looked up: level ground at the back way in, and the ways for people on foot through the real doors
export function station(C) {
  const at = (x, z) => Math.round((z - C.z0) / C.cell) * C.nx + Math.round((x - C.x0) / C.cell), S = (C.station = new Station()), u = 1 / C.unit;
  for (const [z, ...h] of [[96, 38, 37.8, 37.5, 37.1], [104, 38, 38, 37.9, 37.4], [112, 38, 38, 37.9, 37.6], [120, 38, 38, 38, 37.8], [128, 38, 38, 38, 37.8], [136, 38, 38, 37.6, 37]]) h.forEach((y, i) => (C.high[at(1160 + i * 8, z)] = y));
  // the squares at the back and in front of it are paved
  for (const [x0, z0, x1, z1] of [[1152, 72, 1192, 144], [1080, 248, 1120, 304]]) for (let z = z0; z <= z1; z += 8) for (let x = x0; x <= x1; x += 8) if (C.cover[at(x, z)] !== 1) C.cover[at(x, z)] = 1;
  C.high[at(1168, 144)] = 37.6, C.high[at(1176, 144)] = 36.6;
  // these ways on the map: its two ends, and where it goes instead
  const ways = [
    [[1076, 240], [1115, 217], [[1104.6, 249], [1104.2, 234], [1104.2, 219]]],
    [[1143, 221], [1091, 307], [[1144, 218], [1143.2, 233], [1142.4, 248.6], [1110, 247], [1107.3, 271], [1105, 284], [1103, 290], [1098, 296], [1091, 307]]],
    [[1091, 224], [1164, 233], [[1099, 224.4], [1143.8, 227]]],
    [[1088, 241], [1092, 214], null],
    [[1167, 104], [1164, 233], [[1167, 104], [1165, 122], [1167, 140], [1168.6, 160], [1168.9, 184], [1168, 205], [1166, 215.8], [1146.6, 215.4], [1144, 218]]],
  ];
  each: for (const [a, b, to] of ways) for (let r = 0; r < C.roadLen.length; r++) {
    const i = C.roadAt[r], n = C.roadLen[r], P = k => [C.roadPts[(i + k) * 2] * u, C.roadPts[(i + k) * 2 + 1] * u], [p, q] = [P(0), P(n - 1)], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    if ((C.roadKind[r] & 31) < 11 || Math.min(d(p, a) + d(q, b), d(p, b) + d(q, a)) > 3) continue;
    // the same number of points as before
    const line = (to ?? [p, p.map(v => v + 0.4)]).map(v => [...v]);
    while (line.length > n) line.splice(1, 1);
    while (line.length < n) { let k = 0; for (let j = 1; j + 1 < line.length; j++) if (d(line[j], line[j + 1]) > d(line[k], line[k + 1])) k = j; line.splice(k + 1, 0, [0, 1].map(c => (line[k][c] + line[k + 1][c]) / 2)); }
    if (d(p, a) > d(q, a)) line.reverse();
    if (to) C.roadWide[r] = Math.max(C.roadWide[r], 45);
    line.forEach((v, k) => { C.roadPts[(i + k) * 2] = Math.round(v[0] * C.unit), C.roadPts[(i + k) * 2 + 1] = Math.round(v[1] * C.unit); });
    continue each;
  }
  for (let i = 0; i < C.things.length; i += 2) if (S.inside(C.things[i] * u, C.things[i + 1] * u)) C.things[i] = C.things[i + 1] = -32000;
}
// the building on the map that this takes the place of
export const ours = (x, z) => Math.hypot(x - 1086, z - 191.6) < 1;
