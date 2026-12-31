// What stands on Kemptown's main streets and is painted on them: lamps, bus stops, cycle stands, black bollards, the 20 in a ring, words where a side
// street has no way in, and the flint wall of the old convent. Seen in photographs, most of August 2024. Only where things are: londondraw.js draws them.

import { NORTHSTREETS } from './northstreet.js';
import { NEWSTREETS } from './newenglandstreet.js';
import { LEWESSTREETS, lewesLines } from './lewesstreet.js';
import { DITCHLINGSTREETS, ditchlingLines } from './ditchlingstreet.js';

// the middle of the road from Old Steine to Eaton Place: St James's Street, Upper St James's Street, Bristol Road, St George's Road
export const WAY = [[1436.6, 1099.6], [1444.6, 1101], [1457, 1104.6], [1510.4, 1113.6], [1539, 1117], [1554.4, 1119.6], [1573.4, 1123.8], [1613.4, 1132.8], [1675.2, 1145.2], [1701.2, 1150.6], [1727, 1156.8], [1751.2, 1163.8], [1753.6, 1164.4], [1774, 1170.6], [1789.2, 1175], [1799.2, 1178], [1816.4, 1183.6], [1838.6, 1188.4], [1844.2, 1188.6], [1852.4, 1188], [1888.8, 1197.4], [1901.4, 1203.4], [1949.2, 1217.2], [1970.2, 1223.4], [1975.2, 1226], [1978.6, 1229.4], [1985.8, 1238.8], [1993.2, 1246.6], [1999.8, 1251.2], [2005.8, 1254.2], [2017.2, 1257.8], [2035.2, 1262.2], [2051.8, 1267], [2088.8, 1278], [2101.2, 1282.2], [2131, 1290.6], [2148.6, 1296.6], [2168, 1303], [2195.6, 1311.8], [2219.4, 1318.6], [2230, 1320.2], [2238.4, 1319.6], [2244.2, 1318.2], [2248.2, 1316.8], [2256.2, 1313.2], [2265.2, 1307.4], [2280.4, 1295.6], [2287.2, 1292.4], [2293, 1290.4], [2297.4, 1289.8], [2300.8, 1289.8], [2304.6, 1290], [2307.8, 1290.6], [2328.6, 1298.6], [2364.2, 1314], [2410, 1334], [2416.8, 1338.8], [2423.6, 1346.4], [2426.6, 1350.6], [2430.6, 1353.8], [2509.8, 1388.6], [2534, 1398.4], [2565.8, 1412], [2601.4, 1425.2], [2622.2, 1433.4], [2669, 1453], [2699.6, 1465.6], [2701.6, 1466.4], [2759.6, 1489.2], [2800.2, 1506.6], [2808, 1509.2], [2813.6, 1510.6], [2834.8, 1512.6], [2850.6, 1512.2], [2854.4, 1512.6]];
// and of Edward Street and Eastern Road, from Old Steine to where the Sussex Square side begins
export const EAST = [[1466.2, 898.2], [1489.2, 904.9], [1547.5, 919.3], [1602, 931.8], [1621.5, 936.5], [1640.9, 941.1], [1675.9, 949.8], [1738.3, 963.9], [1781.1, 974], [1823.9, 984.1], [1851, 991.2], [1893.8, 1001.4], [1950.4, 1014.1], [1981.5, 1021.8], [2008.6, 1028.6], [2094.2, 1049], [2102, 1050.9], [2159.1, 1069.2], [2203.8, 1086.8], [2207.3, 1088.5], [2213.4, 1093.6], [2216.6, 1095.8], [2235.8, 1101.6], [2258.1, 1110.4], [2321.9, 1134], [2351.7, 1145.6], [2355.6, 1146.6], [2370.1, 1153.1], [2428.4, 1179.6], [2509.3, 1214.1], [2523.7, 1221.1], [2599, 1258.3], [2651.5, 1287.3], [2673.2, 1297.6], [2753.5, 1333.6], [2819.3, 1362.9], [2855.8, 1379.1], [2935.9, 1415.5], [2961.3, 1427.4], [3001.1, 1446.2], [3041.2, 1464.2], [3089.3, 1484.1], [3100.5, 1488.4]];
export const RUN = { james: [24, 560], upper: [560, 727], bristol: [727, 902], george: [902, 1505] };
// s: metres along from Old Steine. o: metres to the left of the middle as you go that way, which is north
export function along(s, o = 0, way = WAY) {
  for (let i = 0; i + 1 < way.length; i++) {
    const [a, b] = [way[i], way[i + 1]], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z);
    if (s <= l || i === way.length - 2) return { x: a[0] + (x * s + z * o) / l, z: a[1] + (z * s - x * o) / l, dx: x / l, dz: z / l };
    s -= l;
  }
}
// in all of these: how far along, and which side, 1 for north. stops: the last number is 1 for a shelter, 0 for a post only. shut: NO ENTRY across the
// mouth of these side streets. lanes: BUS LANE. walls: corners as [how far along, how far to the left], then what londondraw.js wants to know
const ONE = {
  way: WAY, names: /^(St\. James's Street|Upper St\. James's Street|Bristol Road|St Georges Road)$/, lanes: [],
  lamps: [[38, 1], [66, -1], [94, 1], [118, -1], [150, 1], [170, -1], [200, 1], [226, -1], [256, 1], [286, -1], [310, 1], [338, -1], [376, 1], [404, -1], [436, 1], [490, -1], [512, 1], [544, -1], [576, 1], [600, -1], [630, 1], [660, -1], [694, 1], [716, -1], [742, 1], [776, -1], [806, 1], [838, -1], [868, 1], [890, -1], [930, 1], [958, -1], [992, 1], [1024, -1], [1060, 1], [1090, -1], [1120, 1], [1154, -1], [1186, 1], [1220, -1], [1254, 1], [1286, -1], [1322, 1], [1362, -1], [1396, 1], [1428, -1], [1452, 1], [1490, -1]],
  stops: [[838, 1, 1], [872, -1, 1], [1084, -1, 1], [1108, 1, 1], [1262, 1, 0], [1238, -1, 0], [1436, 1, 0], [1448, -1, 0]],
  hoops: [[204, 4, -1], [352, 3, 1], [612, 3, -1], [1000, 4, 1], [1192, 5, 1], [1330, 3, -1]],
  rings: [[596, 1], [740, -1], [918, -1], [1070, 1], [1212, -1], [1330, 1], [1492, 1]],
  posts: [[974, 1], [983, 1], [1040, 1], [1051, 1], [1139, 1], [1148, 1], [1198, -1], [1210, -1], [1237, 1], [1248, 1], [1310, -1], [1321, -1], [1310, 1], [1321, 1], [1460, 1], [1470, 1], [722, -1], [732, -1]],
  shut: [[1143, 1], [418, -1]],
  walls: [[[[806, 7.4], [820, 7.3], [826, 7.2]]], [[[830, 7.2], [868, 7.2], [878, 7.6]]]], // the convent's, with its gateway between
};
const TWO = {
  way: EAST, names: /^(Edward Street|Eastern Road)$/, shut: [],
  lanes: [[312, -1], [352, -1], [398, -1]],
  lamps: Array.from({ length: 56 }, (_, i) => [36 + i * 30.5, i % 2 ? 1 : -1]),
  stops: [[1404, 1, 1]],
  hoops: [[1384, 5, 1], [1420, 6, 1], [1434, 6, 1], [252, 2, 1]],
  rings: [[104, 1], [230, -1], [640, 1], [905, -1], [1150, 1], [1300, -1], [1590, 1]],
  posts: Array.from({ length: 8 }, (_, i) => [1451 + i * 2.6, 1]),
  walls: [
    // Brighton College: flint and brick with a hedge behind, open at the gate and at the tower
    [[[934, 7.4], [946, 7.4], [958, 7.4], [970, 7.4]], { plain: 1, tall: 0.8, hedge: 1, brick: 1, side: -1 }], [[[975, 7.4], [987, 7.4], [999, 7.4], [1008, 7.4]], { plain: 1, tall: 0.8, hedge: 1, brick: 1, side: -1 }],
    // its white wall by the playing field
    [[[1088, 7.2], [1098, 7.2], [1108, 7.2], [1118, 7.2]], { plain: 1, tall: 1.9, c: '#e9e7e0' }],
    // flint walls on both sides at the east end
    [[[1642, 6.6], [1652, 6.6], [1662, 6.6], [1673, 6.6]], { plain: 1, tall: 2.1, brick: 1 }],
    [[[1646, -7.2], [1658, -7.2], [1670, -7.2], [1682, -7.2], [1694, -7.2], [1706, -7.2], [1718, -7.2], [1730, -7.2], [1742, -7.2]], { plain: 1, tall: 1.8 }],
  ],
};

export function kempStreet(C) {
  C.kemp = { at: [], red: new Set(), verge: new Set(), mid: new Set(), walls: [], gone: [] };
  lewesLines(C);
  ditchlingLines(C);
  for (const list of [ONE, TWO, ...NORTHSTREETS, ...NEWSTREETS, ...LEWESSTREETS, ...DITCHLINGSTREETS]) furnish(C, list);
}
function furnish(C, { way, names, lamps, stops, hoops, rings, posts, shut, lanes, walls, cycle }) {
  const u = 1 / C.unit, K = C.kemp, on = (s, o) => along(s, o, way), put = (sort, q, more) => K.at.push({ sort, ...q, ...more });
  const mine = q => q && names.test(C.names[C.roadName[q.road]]);
  // o metres behind the kerb on one side (cycle: a lane for bicycles lies between the road and the kerb), or on the road when that is less than nothing
  const beside = (s, side, o) => { const p = on(s), q = C.road(p.x, p.z, 8); if (!mine(q)) return null; const k = q.dx * p.dx + q.dz * p.dz > 0 ? 1 : -1, e = (C.roadWide[q.road] / 20 + (cycle && o > 0 ? C.lane(q.road, -side * k) : 0) + o) * side; return { x: q.x + q.dz * k * e, z: q.z - q.dx * k * e, dx: q.dx * k, dz: q.dz * k, side }; };
  const kerb = q => q && C.raise(q.x, q.z) > 0.08 && !C.indoors(q.x, q.z);
  // where a thing of the list stands in a side street or a doorway, it moves a few metres along
  const find = (s, side, o) => { for (const d of [0, 3, -3, 6, -6, 9]) { const q = beside(s + d, side, o); if (kerb(q)) return q; } return null; };
  for (const [s, side] of lamps) { const q = find(s, side, 0.55); if (q) put('lamp', q), C.post(q.x, q.z, 0.1); }
  for (const [s, side, shelter] of stops) {
    const q = find(s, side, shelter ? 0.35 : 0.6), w = beside(s, side, -1.5);
    if (q) put('stop', q, { bare: !shelter || C.wallNear(beside(s, side, 1.2)?.x ?? q.x, beside(s, side, 1.2)?.z ?? q.z, 2) < 1.4 });
    if (w) put('words', w);
  }
  for (const [s, m, side] of hoops) for (let i = 0; i < m; i++) { const q = beside(s + i * 1.6, side, 1); if (kerb(q)) put('hoop', q); }
  for (const [s, side] of rings) { const q = beside(s, side, -2.4); if (q) put('round', q); }
  for (const [s, side] of posts) { const q = beside(s, side, 0.45); if (kerb(q)) put('bollard', q), C.post(q.x, q.z, 0.12); }
  for (const [s, side] of shut) { const p = on(s, side * 13); const q = C.road(p.x, p.z, 7); if (q) { const k = Math.sign((q.dx * p.dz - q.dz * p.dx)) * side > 0 ? 1 : -1; put('shut', { x: q.x, z: q.z, dx: q.dx * k, dz: q.dz * k }); } }
  for (const [s, side] of lanes) { const q = beside(s, side, -1.7); if (q) put('lane', q); }
  const mineToo = []; // where these walls stand
  for (const [l, more] of walls) for (let i = 0; i + 1 < l.length; i++) {
    const [a, b] = [on(...l[i]), on(...l[i + 1])], long = Math.hypot(b.x - a.x, b.z - a.z);
    const m = more?.road && on((l[i][0] + l[i + 1][0]) / 2, l[i][1] * 0.7); // on the edge of a cutting: as high as the road is
    put('flint', { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, dx: (b.x - a.x) / long, dz: (b.z - a.z) / long }, { long, ...more, ...(m && { by: [m.x, m.z] }) }), K.walls.push([a.x, a.z, b.x, b.z]), C.barriers.push([a.x, a.z, b.x, b.z, 0.2]), mineToo.push([a, b, long]);
  }
  // the walls and fences that the map has in the same places
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    for (let k = 0; k + 1 < C.lineLen[l]; k++) {
      const [x0, z0, x1, z1] = [0, 1, 2, 3].map(j => C.linePts[(i + k) * 2 + j] * u), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
      if (mineToo.some(([a, b, long]) => { const e = (x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z), o = Math.abs((x - a.x) * (b.z - a.z) - (z - a.z) * (b.x - a.x)) / long; return e > -long && e < long * long + long && o < 1.6 && Math.abs((x1 - x0) * (b.z - a.z) - (z1 - z0) * (b.x - a.x)) < 0.25 * long * Math.hypot(x1 - x0, z1 - z0); })) K.gone.push(i + k);
    }
  }
}
