// The gardens from Old Steine up to St Peter's Church: where everything in them stands, for the map and for steine.js. No drawing in this
// file, so that the tests can read it.
export const FOUNTAIN = { at: [1384, 1137], pool: 8.5 }; // the Victoria Fountain
export const MAZDA = { at: [1468, 684.2], rim: 8.4, drum: 2.25 };
export const OBELISK = { at: [1546, 415.8], ring: 3.7 };
// the war memorial: the middle of its colonnade, and the way its open side looks. s goes that way, t along the colonnade
export const MEMORIAL = { at: [1410.2, 1067.4], wide: 5.4, deep: 6.6, pool: [2.6, 14.2, 5.2] };
const D = [-0.333, 0.943], T = [0.943, 0.333];
export const by = (t, s) => [MEMORIAL.at[0] + T[0] * t + D[0] * s, MEMORIAL.at[1] + T[1] * t + D[1] * s];
export const COLUMNS = [[-5.1, 0], [-5.1, 1.5], [-5.1, 3.4], [-5.1, 5.3], [-3.5, 0], [-2.1, 0], [2.1, 0], [3.5, 0], [5.1, 0], [5.1, 1.5], [5.1, 3.4], [5.1, 5.3]];
// green railings round its lawn, with ways in at the north and beside the pool
export const RAILS = [[[-9.6, 1.2], [-11.8, 15.8], [-2, 16.4]], [[2, 16.6], [11, 16.8], [10.4, 0.8], [7.6, 0.8]], [[-9.6, 1.2], [-7.6, 0.8]]].map(r => r.map(q => by(...q)));
export const FLAGS = [...Array(6).keys()].map(k => by(9.2, 2.2 + k * 2.4));
export const CAFE = [1365.4, 1111.2], KIOSKS = [[1410.2, 1007.9], [1396, 1026.4], [1381.7, 1044.4]];
const LAMPS = [[1369.6, 1130], [1398.4, 1130.6], [1398.2, 1144.8], [1371.4, 1147.4], [1403.4, 1088.4], [1418.8, 1089.4], [1392.6, 1059.6], [1361, 1122.8], [1409, 1138.6], [1377.4, 1164], [1441.6, 700], [1455, 737.6], [1470.4, 740.6], [1452.6, 768], [1452, 800], [1426, 749.6]];
export const BENCHES = [[1399.4, 1033.6, 0.95], [1402.6, 1029.2, 0.95], [1406.4, 1020.4, 0.95], [1409.4, 1016, 0.95], [1390.2, 1050.2, 0.95], [1387.2, 1054.4, 0.95], [1370.2, 1145, 2.094], [1376, 1123.2, 0.524]];
// young trees in iron cages, and the paved square they stand in
const CAGED = [[1394, 1022], [1386.3, 1031.4], [1420.6, 1027.2], [1412.2, 1038.4], [1393, 1065.4], [1386, 1072.4], [1389.6, 1017]];
export const PLAZA = [[1375.6, 1064], [1385.2, 1043], [1400.6, 1023], [1412.4, 1006], [1420.4, 993], [1423.4, 1006], [1419.2, 1021], [1409.4, 1034.6], [1397.6, 1051.4], [1386, 1068.6], [1380.4, 1075.4]];
const LAWNS = [
  [[1374, 1096], [1392, 1100], [1413, 1105], [1415, 1130], [1412, 1170], [1407, 1198], [1385, 1191], [1347, 1171], [1337, 1156], [1338, 1144], [1350, 1124]],
  [[1398, 1056], [1412, 1036], [1424, 1026], [1425, 1050], [1421, 1086], [1400, 1083], [1385, 1077]],
  [[1532, 356], [1572, 356], [1568, 404], [1557, 454], [1533, 456]],
  [[1441, 676], [1456, 660], [1487, 674], [1486, 706], [1477, 750], [1460, 800], [1449, 820], [1426, 817], [1409, 804], [1408, 790], [1422, 742]],
];
// strips of tall grasses and flowers beside the path for bicycles: a line, and how wide
const BEDS = [[[[1485.2, 690], [1483.8, 710], [1478.4, 738], [1474.6, 752]], 2.6], [[[1471, 766], [1463.6, 786], [1455, 807]], 2.6], [[[1517.6, 516], [1509.2, 543.4], [1496.4, 583], [1484.8, 619]], 2.8]];
const inside = (q, x, z) => { let on = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > z !== q[j][1] > z && x < ((q[j][0] - q[i][0]) * (z - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) on = !on; return on; };

export function steine(C) {
  const u = 1 / C.unit, hand = [FOUNTAIN.at, OBELISK.at, by(0, 2.6), CAFE, ...KIOSKS], ring = (at, r, n, w) => { for (let k = 0; k < n; k++) C.barriers.push([...[k, k + 1].flatMap(j => [at[0] + Math.cos((j / n) * 6.2832) * r, at[1] + Math.sin((j / n) * 6.2832) * r]), w]); };
  C.steine = { cafe: [], lamps: [], caged: [], tufts: [], hand: new Set() };
  // drawn by hand; the outlines on the map still stop a vehicle, except the memorial's
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s, q = [];
    if (Math.abs(C.buildPts[s * 2] * u - 1450) > 130 || Math.abs(C.buildPts[s * 2 + 1] * u - 780) > 400) continue;
    for (let i = s; i < s + n; i++) q.push([C.buildPts[i * 2] * u, C.buildPts[i * 2 + 1] * u]);
    const m = q.reduce((a, v) => [a[0] + v[0] / n, a[1] + v[1] / n], [0, 0]), k = hand.findIndex(h => Math.hypot(h[0] - m[0], h[1] - m[1]) < 1.8);
    if (k < 0) continue;
    C.byHand.add(b), C.steine.hand.add(b);
    if (k === 3) C.steine.cafe = q;
    if (k > 3) (C.steine.kiosks ??= []).push(q);
  }
  // the map's brick rings and hedge round the Mazda Fountain, and boards in St George's Place that are black railings
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    const x = C.linePts[i * 2] * u, z = C.linePts[i * 2 + 1] * u;
    if (Math.hypot(x - MAZDA.at[0], z - MAZDA.at[1]) < 9.6) C.goneLines.add(l);
    if (Math.hypot(x - 1509.2, z - 280.6) < 1) C.goneLines.add(l); // three sides of a bus shelter
    if (x > 1500 && x < 1512 && z > 360 && z < 450) C.metal.set(l, 8);
  }
  ring(FOUNTAIN.at, FOUNTAIN.pool, 16, 0.3), ring(MAZDA.at, MAZDA.rim, 8, 0.25);
  for (const [t, s] of COLUMNS) C.post(...by(t, s), 0.3);
  C.barriers.push([...by(-1.6, 0), ...by(1.6, 0), 0.6]);
  { const [a, b, w] = MEMORIAL.pool, q = [by(-w, a), by(w, a), by(w, b), by(-w, b)]; q.forEach((v, i) => C.barriers.push([...v, ...q[(i + 1) % 4], 0.2])); }
  for (const r of RAILS) for (let i = 0; i + 1 < r.length; i++) C.barriers.push([...r[i], ...r[i + 1], 0.05]);
  for (const f of FLAGS) C.post(...f, 0.08);
  for (const [x, z, a] of BENCHES) C.barriers.push([x - Math.cos(a) * 0.8, z + Math.sin(a) * 0.8, x + Math.cos(a) * 0.8, z - Math.sin(a) * 0.8, 0.25]);
  const clear = (x, z, d) => (C.road(x, z, 8)?.d ?? 9) > d;
  for (const q of LAMPS) if (clear(...q, 0.3)) C.steine.lamps.push(q), C.post(...q, 0.14);
  for (const [x, z] of CAGED) for (let i = 0; i < C.trees.length; i += 2) if (Math.hypot(C.trees[i] * u - x, C.trees[i + 1] * u - z) < 1.6) { C.steine.caged.push([C.trees[i] * u, C.trees[i + 1] * u]); break; }
  for (const [line, w] of BEDS) for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.62);
    for (let k = 0; k < n; k++) for (let j = 0; j < 4; j++) {
      const h = ((k * 73 + j * 151 + i * 37) % 97) / 97, t = (k + h) / n, o = ((j + 0.5 + (h - 0.5) * 0.7) / 4 - 0.5) * w, x = a[0] + (b[0] - a[0]) * t + ((b[1] - a[1]) / l) * o, z = a[1] + (b[1] - a[1]) * t - ((b[0] - a[0]) / l) * o;
      if (clear(x, z, 0.5)) C.steine.tufts.push([x, z, h]);
    }
  }
  // grass where the map has bare town or a wood
  const cell = (q, kind) => { for (let z = 984; z <= 1208; z += 8) for (let x = 1328; x <= 1432; x += 8) set(q, x, z, kind); for (let z = 656; z <= 824; z += 8) for (let x = 1400; x <= 1496; x += 8) set(q, x, z, kind); for (let z = 352; z <= 456; z += 8) for (let x = 1528; x <= 1576; x += 8) set(q, x, z, kind); }, set = (q, x, z, kind) => { if (inside(q, x, z)) C.cover[Math.round((z - C.z0) / 8) * C.nx + Math.round((x - C.x0) / 8)] = kind; };
  for (const q of LAWNS) cell(q, 2);
  cell(PLAZA, 1);
}
