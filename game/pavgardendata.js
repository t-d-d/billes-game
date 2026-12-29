// The Royal Pavilion's garden: where its paths, beds, railings, trees, lamps and seats are, and what of that stops a car. The paths and
// outlines come from OpenStreetMap; the rest was worked out by eye from photographs, none of which is used as a picture here.
// No drawing in this file, so that the car and the tests can read it: pavgarden.js draws it. The buildings round it are in estatedata.js.
const mix = (h, n) => { h = Math.imul(h ^ (h >>> 15), 2654435761); h ^= h >>> 13; return ((h = Math.imul(h, 1597334677)) >>> 0) % n; };
export const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [e, f] = p[j]; if (b > z !== f > z && x < ((e - a) * (z - b)) / (f - b) + a) c = !c; } return c; };
// how far a spot is from a line of points
export const away = (p, x, z) => { let d = 1e9; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], X = p[i + 1][0] - a, Z = p[i + 1][1] - b, t = Math.min(1, Math.max(0, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1))); d = Math.min(d, Math.hypot(x - a - X * t, z - b - Z * t)); } return d; };

// the black railings along Pavilion Parade, and the whole garden
export const PARADE = [[1427.5, 852], [1433, 859.5], [1435.3, 869], [1431, 897], [1430, 904], [1430, 932], [1425.5, 947], [1423.3, 971], [1414.5, 990.5], [1398, 1015], [1385, 1031]];
export const GARDEN = [[1224.4, 904], [1238.8, 862], [1236, 833], [1262, 836], [1279, 843], [1289, 862], [1304, 869], [1320, 862], [1340, 871], [1349, 864], [1356, 837], [1369, 841], [1384, 835], [1399, 842.5], [1404, 847], ...PARADE, [1374, 1026.5], [1352, 1017], [1330, 985], [1313, 973], [1296, 948], [1281, 943], [1265, 934], [1250, 922]];
export const OVAL = [[1326.4, 946.2], [1327.8, 943.6], [1330.2, 941], [1332.4, 939.2], [1334.6, 938.6], [1336.2, 939.2], [1337.4, 941.2], [1338, 943.8], [1337.6, 946.8], [1333.8, 955], [1331.4, 957.8], [1330, 958.4], [1327, 958.8], [1325.4, 957.8], [1324.8, 956], [1324.8, 951.2]];
export const POND = [[1409.2, 981], [1408.4, 980.8], [1406.4, 983.4], [1405.6, 985.2], [1405.2, 988], [1405.8, 988.4], [1405.6, 989.8], [1406.4, 990.4], [1407.2, 990.4], [1407.8, 989.8], [1408.6, 989.8], [1411.4, 985.6], [1411.8, 982.4], [1411.2, 981.8], [1411.4, 980.6], [1410.2, 980]];
// hard ground beside the paths, each between two lines: the drive by the long bed, the court of the Dome, the Museum's door, the front of the
// Pavilion, the way to the India Gate. Then the paved place east of the North Gate, and that of the café
const DRIVE = [[1388.4, 844], [1371.8, 854.8], [1366, 856.8], [1345.4, 873.6]], COURT = [[1342.8, 876.8], [1324, 869.2], [1315, 867.4], [1301.8, 870], [1287.2, 864], [1283, 854.6], [1279.4, 850.4], [1274.8, 847.4], [1262, 841]];
export const GRIT = [
  [DRIVE, [[1389, 848.2], [1378.6, 858.8], [1364, 862], [1346, 884]], 0], [COURT, [[1345, 871.5], [1327, 865.4], [1320, 862.4], [1304.6, 869], [1289.6, 862], [1284, 851.4], [1281, 846.4], [1278.8, 842.6], [1262, 836]], 0],
  [[[1354, 898.4], [1376.8, 903], [1402, 915.8]], [[1363.5, 903.6], [1384, 913], [1396, 919.5]], 0], [[[1340.5, 938.5], [1341.5, 945], [1337, 956]], [[1346.5, 941], [1346.5, 948], [1342, 958]], 0], [[[1323, 958], [1318, 972]], [[1331, 961.5], [1323.5, 975]], 0],
  [[[1402.3, 831], [1433.6, 844.1], [1446, 849]], [[1398.6, 842], [1424, 851], [1440, 857]], 1], [[[1384, 842], [1396.5, 847]], [[1387, 846.5], [1396.8, 850]], 0],
];
// the grass that is not real, by the India Gate
export const TURF = [[1303.5, 946.5], [1309, 951], [1316.5, 957.5], [1322.3, 961.5], [1317.5, 971], [1312.5, 971.5], [1307.5, 961]];
export const TERRACE = [[1234.5, 875], [1240, 871], [1249, 868.5], [1256.5, 871], [1254, 878.5], [1249.5, 889], [1250, 900], [1240, 900], [1230.5, 893.5]];
const WIDE = { 7: 5.8, 8: 5.6 };

// planted strips: a line, how far to each side, how many to a metre, how high from and to, and what grows there. 0 flowers, 1 shrubs, 2 dark evergreens
export const BEDS = [
  [[[1352.4, 864], [1357.5, 856.5], [1364, 850.5], [1371, 847.5], [1384.5, 839.5]], 2.6, 2.4, 0.7, 1.5, 0], [[[1350.5, 861], [1358, 843], [1368.5, 844.5]], 1.8, 1, 1.2, 2.2, 1],
  [[[1391.5, 851.5], [1384.5, 858], [1376.5, 862.5], [1366.5, 865], [1360.5, 870.5], [1355, 879.5], [1349.5, 885.8]], 2.5, 2.7, 0.6, 1.6, 0], [[[1381.5, 868.5], [1376, 875.5], [1366, 877.8]], 1.7, 1.3, 1, 2, 1],
  // the west lawn: evergreens along its north side, flowers beside its paths
  [[[1339.5, 880.5], [1324, 873.8], [1312, 871.8], [1301, 874.4], [1290, 870.8], [1282, 860], [1277, 853.4], [1262, 846.5]], 2, 1.6, 1.3, 2.7, 2], [[[1338.5, 883.3], [1324, 879], [1312, 876.5], [1301.5, 878.6]], 1.1, 1.8, 0.6, 1.3, 1],
  [[[1301.5, 886.5], [1300.8, 891], [1301.4, 895]], 2, 3, 0.6, 1.5, 0], [[[1303, 899.6], [1303.4, 904], [1304, 908]], 1.4, 3, 0.6, 1.4, 0],
  // the lawn before the porch, all along its edge
  [[[1336, 890.8], [1323, 894.6], [1314.8, 898.4], [1311.2, 904], [1311, 910.5], [1314.6, 917], [1326, 932.2]], 1.6, 2.2, 0.6, 1.5, 1], [[[1338.5, 892.5], [1346, 901], [1355, 904.6]], 1.4, 2, 0.6, 1.3, 0],
  // both sides of the path to the café, and the trees' own ground by New Road
  [[[1246.5, 854], [1255, 860.5], [1268, 863.5]], 2.4, 1.3, 0.8, 1.7, 1], [[[1241, 860], [1235.5, 876.5], [1228.5, 896]], 2.2, 1.7, 1.2, 2.4, 2], [[[1259.5, 870], [1255.5, 885], [1253, 897]], 1.6, 1.6, 0.6, 1.4, 1], [[[1226, 899.5], [1237, 906.5], [1251, 916]], 1.6, 1.6, 0.9, 1.8, 1],
  // the south side: a high green edge against the backs of the houses
  [[[1266, 932.4], [1271, 936.6]], 1.4, 1.6, 1.4, 2.6, 2], [[[1282, 940], [1292, 943.6], [1299, 949], [1308, 961], [1313.5, 970]], 2.2, 1.7, 1.3, 2.6, 2], [[[1273, 916.8], [1284, 912.5], [1295, 905.4]], 1, 1.2, 0.5, 1, 0], [[[1276.5, 926.6], [1291, 936], [1304.5, 948]], 1, 1.7, 0.6, 1.4, 1], [[[1296, 918], [1304.5, 929.5], [1314, 940.5]], 2, 1.3, 0.7, 1.7, 1],
  // the east side: a belt of shrubs behind the railings, and smaller beds on the big lawn
  [[[1430, 861.5], [1432.6, 870], [1428.6, 895], [1427.4, 905], [1427.4, 931], [1423.6, 944.5]], 1.6, 2.2, 1.4, 2.8, 2], [[[1421.2, 970], [1419.5, 981], [1412.8, 992], [1401, 1009], [1388, 1024]], 1.1, 1.8, 1, 2, 1],
  [[[1402, 854.5], [1411, 856.5], [1420, 862.8], [1424, 868]], 1.6, 1.9, 0.7, 1.6, 0], [[[1396.5, 861.5], [1389.5, 868], [1383.5, 878]], 1.6, 1.4, 0.8, 1.8, 1], [[[1413.5, 901], [1412, 914], [1414.6, 925], [1412.6, 936]], 1.6, 1.3, 0.7, 1.7, 1], [[[1399, 921.5], [1392.5, 937], [1390.5, 946]], 1.1, 1.5, 0.6, 1.2, 0], [[[1386, 1008.6], [1377, 1016.6]], 1.5, 1.2, 0.7, 1.4, 1], [[[1376, 1022], [1360, 1015.5]], 1.2, 1.6, 0.8, 1.6, 1],
];
export const LAMPS = [[1362.5, 865.6], [1348.6, 878.2], [1396.8, 862.4], [1322, 887.6], [1357.4, 888.8], [1303.2, 940.6], [1239, 906.2], [1263, 919], [1316.4, 954.8], [1331.6, 933.6], [1404.6, 848.8], [1283.3, 873.7], [1299.8, 901.2], [1375.7, 848.4], [1261, 867.6], [1291.8, 869.5], [1425.6, 882], [1415.6, 940]];
// green iron seats: x, z, and which way one looks when sitting there
export const SEATS = [[1396.6, 843.6, 200], [1370, 850.6, 150], [1360.4, 856.8, 145], [1328.9, 886.3, 170], [1313, 890.6, 170], [1375, 885.2, 160], [1423.6, 871, 270], [1420.4, 902, 270], [1421.9, 930, 265], [1310.8, 924.6, 235], [1285, 931.4, 40], [1295.9, 940.2, 40], [1401.6, 994.7, 30]];
export const BINS = [[1370.5, 864], [1255, 902.4], [1345.9, 887.9], [1318.8, 957.6], [1402.8, 849.4]];
export const PALMS = [[1414.8, 978.2, 4.6], [1402.7, 992.9, 3.4], [1390.2, 852.8, 3]];
export const GEORGE = [1417.4, 846], MILLER = [1249.3, 849], FOUNTAIN = [1408.7, 829.9];
// the long wooden seat that follows New Road, with its back to the garden
export const LONG = [[1237.3, 852.9], [1233.6, 864.5], [1228.8, 878], [1222.2, 895.9]];
export const FENCE = [[1267.6, 935.8], [1281, 943.6], [1291.6, 947.2]]; // boards, behind the green edge
// the café: its walls, and the edge of its roof
export const CAFE = [[1233.8, 882.4], [1235.4, 878.4], [1243.2, 881.4], [1244.6, 880.8], [1245.8, 881.4], [1246.2, 882.8], [1244.4, 887], [1242.8, 887.4], [1241.6, 886.4], [1241.6, 885.4]];
export const TABLES = [[1248.6, 873.6, 1], [1244.4, 872.6, 0], [1240.4, 874.2, 1], [1252.4, 873, 0], [1248.5, 877.4, 0], [1238, 886.6, 0], [1234.6, 886.8, 1], [1236.6, 890.4, 0], [1240.6, 890.2, 1], [1243.3, 890.9, 0], [1238.8, 894.4, 1], [1243, 894.6, 0], [1244, 897.8, 1], [1235, 894, 0], [1241.4, 898, 0], [1246.6, 877.2, 1], [1233, 890.6, 0], [1254.6, 878.4, 1]];

// the houses on the garden's south side, found by the first corner of their outline and described in the way of facing.js: the tall workshop
// of dark red brick, the brown brick house with its round-headed shop windows, and the long cream block of shops by the India Gate
const CREAMY = '#e9e2d0', SOUTH = [
  [1266.4, 958.4, { look: 'brick', color: '#7d4a3c', high: 16.5, floors: 5, flat: 1, bands: [[5, '#6d4034', 0.3, 0.12]] }],
  [1296.4, 959.2, { look: 'brick', color: '#8d7558', high: 10.6, floors: 3, flat: 1, bands: [[2.8, '#8d7558', 0.25, 0.3]] }], [1271.8, 986.4, { look: 'brick', color: '#8d7558', high: 11.4, floors: 3, flat: 1 }],
  [1265, 979.6, { look: 'brick', color: '#94705a', high: 10.4, floors: 3 }], [1292.2, 946.8, { look: 'brick', color: '#94705a', high: 9.4, floors: 3 }],
  [1339.8, 985, { look: 'cream', color: CREAMY, high: 12.6, floors: 4, flat: 1, bands: [[1, CREAMY, 0.3, 0.3], [2, CREAMY, 0.14, 0.12], [4, CREAMY, 0.45, 0.5]] }],
];

// what each tree is: [x, z, kind, how tall]. The numbers are those of tools/trees.py. All the others are taken from the list below
const KNOWN = [[1343.2, 901, 7, 3], [1336.6, 891.4, 7, 2], [1313.6, 884.6, 4, 3], [1332, 880.8, 13, 3], [1328, 878.2, 1, 3], [1315.6, 870.6, 13, 2], [1317, 873.2, 13, 3], [1300.8, 877.6, 13, 2], [1286.8, 874, 17, 2], [1357.8, 847.6, 13, 3], [1371.2, 845, 1, 4], [1354.2, 858.4, 20, 1], [1392.6, 893, 19, 3], [1399.2, 904.8, 1, 3], [1405, 894, 5, 4], [1402.6, 941, 13, 2], [1406.8, 937.8, 13, 3], [1412, 980.2, 0, 0], [1390.2, 851.6, 0, 0], [1312.2, 883.8, 0, 0], [1369.4, 867.6, 13, 2], [1370.6, 861.6, 0, 0], [1324.6, 918, 12, 3], [1319.4, 921.6, 5, 3], [1311.2, 940.8, 13, 3], [1318.8, 935.2, 1, 3], [1403.8, 852.6, 0, 0]];
const SORTS = [1, 5, 6, 10, 1, 13, 8, 1, 11, 6, 14, 13];

const near = (x, z) => x > 1218 && x < 1448 && z > 822 && z < 1042;
// Before the map is sorted into squares
export function pavGarden(C) {
  const u = 1 / C.unit, P = C.roadPts, at = i => [P[i * 2] * u, P[i * 2 + 1] * u], g = (C.pavGarden = { paths: new Map(), hand: new Set(), lawn: (x, z) => near(x, z) && inside(GARDEN, x, z), has: C.estate?.gate !== undefined });
  if (!g.has) return;
  // its paths are of pale grit, and as wide as they are in the photographs
  for (let r = 0, i = 0; r < C.roadLen.length; i += C.roadLen[r++]) {
    const k = C.roadKind[r] & 31, p = Array.from({ length: C.roadLen[r] }, (_, j) => at(i + j));
    if (k < 8 || k > 11 || !p.every(q => near(...q))) continue;
    const mid = p.filter(q => inside(GARDEN, ...q) || away(GARDEN, ...q) < 3).length;
    if (mid < p.length * 0.7) continue;
    const wide = k === 8 ? WIDE[p.length > 8 ? 7 : 8] - (p.length < 8 ? 1.7 : 0) : 3;
    g.paths.set(r, { p, wide }), (C.roadWide[r] = Math.round(wide * 10));
  }
  const all = [...g.paths.values()], gap = (g.gap = (x, z) => Math.min(...all.map(q => away(q.p, x, z) - q.wide / 2)));
  // the trees: each its kind, and none on a path
  for (let i = 0; i < C.trees.length; i += 2) {
    let x = C.trees[i] * u, z = C.trees[i + 1] * u;
    if (!near(x, z) || C.treeKind[i / 2] || !(inside(GARDEN, x, z) || away(GARDEN, x, z) < 3)) continue;
    const q = KNOWN.find(q => Math.hypot(q[0] - x, q[1] - z) < 0.5);
    if (q && !q[2]) { C.trees[i] = C.trees[i + 1] = -32000; continue; }
    C.treeKind[i / 2] = q ? q[3] * 32 + q[2] : (mix(i + 7, 10) < 6 ? 3 : mix(i + 7, 10) < 8 ? 2 : 4) * 32 + SORTS[mix(i * 5 + 1, SORTS.length)];
    for (let k = 0; k < 24 && (gap(x, z) < 0.9 || away([...TERRACE, TERRACE[0]], x, z) < 0.3); k++) (x += Math.cos(k * 2.4) * k * 0.09), (z += Math.sin(k * 2.4) * k * 0.09);
    if (gap(x, z) < 0.6 || hard(x, z)) { C.trees[i] = C.trees[i + 1] = -32000; continue; }
    (C.trees[i] = Math.round(x * C.unit)), (C.trees[i + 1] = Math.round(z * C.unit));
  }
  for (let b = 0, i = 0; b < C.buildLen.length; i += C.buildLen[b++]) { const x = C.buildPts[i * 2] * u, z = C.buildPts[i * 2 + 1] * u; if (Math.hypot(x - 1243.2, z - 881.4) < 0.5 || Math.hypot(x - 1279.8, z - 934.4) < 0.5) C.byHand.add(b), g.hand.add(b); }
}
// is it one of the hard places beside the paths?
export const hard = (x, z) => GRIT.some(([a, b]) => inside([...a, ...[...b].reverse()], x, z)) || inside(CAFE, x, z);
// After it: what stops a car, and which lines of the map are drawn by hand
export function pavGardenWalls(C) {
  const g = C.pavGarden, u = 1 / C.unit;
  if (!g.has) return;
  g.rails = [], g.south = new Set();
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], e = C.buildAt[b + 1], x = C.buildPts[s * 2] * u, z = C.buildPts[s * 2 + 1] * u, f = near(x, z) && !C.byHand.has(b) && SOUTH.find(q => Math.hypot(q[0] - x, q[1] - z) < 0.3)?.[2];
    if (!f) continue;
    g.south.add(b), C.own.set(b, { ...f, party: Array.from({ length: e - s }, (_, k) => k).filter(k => C.wallSide[s + k] === 2) }), (C.buildTall[b] = Math.round(f.high * 2)), (C.buildLook[b] = (C.buildLook[b] & ~15) | C.looks.indexOf(f.look));
    for (let k = s; k < e; k++) if (C.wallSide[k] === 2) C.wallSide[k] = 0;
  }
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    const p = Array.from({ length: C.lineLen[l] }, (_, j) => [C.linePts[(i + j) * 2] * u, C.linePts[(i + j) * 2 + 1] * u]);
    if (!p.every(q => near(...q))) continue;
    if (C.metal.get(l) === 8 && inside(GARDEN, ...p[0])) g.rails.push(p), C.goneLines.add(l); // low bows, not the railings of a street
    if (Math.hypot(p[0][0] - 1224.4, p[0][1] - 904) < 0.5) C.goneLines.add(l); // the long seat
    if (p.length > 9 && Math.hypot(p[0][0] - POND[0][0], p[0][1] - POND[0][1]) < 0.5) C.goneLines.add(l);
  }
  const ring = (p, w, closed = true) => { for (let i = 0; i + (closed ? 0 : 1) < p.length; i++) C.barriers.push([...p[i], ...p[(i + 1) % p.length], w]); };
  ring(LONG, 0.3, false), ring(POND, 0.12), ring(FENCE, 0.08, false);
  for (const [x, z] of LAMPS) C.post(x, z, 0.13);
  for (const [x, z] of BINS) C.post(x, z, 0.3);
  for (const [x, z] of PALMS) C.post(x, z, 0.2);
  for (const [x, z, h] of SEATS) { const a = (h * Math.PI) / 180, d = [Math.cos(a) * 0.7, Math.sin(a) * 0.7]; C.barriers.push([x - d[0], z - d[1], x + d[0], z + d[1], 0.25]); }
  C.post(...GEORGE, 1.25), C.post(...MILLER, 0.6);
  for (const [x, z] of TABLES) C.post(x, z, 0.4);
}
