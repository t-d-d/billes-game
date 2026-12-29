// What stands in the North Laine's streets and is painted on them: black lamp posts, bunting from house to house, bollards at the corners, cycle
// stands, benches, a pillar box, and NO ENTRY where Gloucester Road is one way. Seen in photographs, most of August 2024.
// Only where things are: northlainedraw.js draws them.

const OURS = { x0: 1020, x1: 1480, z0: 320, z1: 960 };
// red brick on the ground: from wall to wall in the first, on the pavements in the others
const BRICK = ['Kensington Gardens'], RED = ['Gloucester Road', 'Bond Street', 'Church Street'];
// a lamp every so many metres, on one side and then the other
const LAMPS = { 'Gloucester Road': 27, 'Sydney Street': 24, 'Gardner Street': 26, 'Bond Street': 26, 'Church Street': 29, 'Jubilee Street': 30, 'Tichborne Street': 34, 'Upper Gardner Street': 34, 'Kensington Street': 34, 'Regent Street': 34 };
// bunting: a point in the street, and what hangs on the line: flags or cut paper
const LINES = [[1208, 435], [1222, 438, 1], [1236, 441], [1250, 444, 1], [1264, 447], [1298, 455], [1351, 420], [1345, 440], [1301, 470], [1296, 490], [1290, 510], [1233, 640], [1227, 662], [1221, 684], [1215, 706]];
// bollards on both sides of the way in: a point in the street, and how far from the middle
const POSTS = [[1303.4, 461.5, 2.6], [1318.5, 460.5, 2.5], [1331, 469, 2.9], [1281, 584, 2.6]];
// the rest: a point near the wall it stands at
const HOOPS = [[1208, 600, 5], [1304, 640, 5], [1299, 662, 4], [1130, 741, 3], [1245, 768, 4], [1420, 482, 2]];
const BENCHES = [[1418, 478], [1424, 479], [1371, 466], [1262, 791], [1266, 793]];
const BOX = [1269.7, 777.4, 0.93, 0.36];
// where the words stand, and which way the driver goes who has to read them
const SHUT = [[1199, 433, 1], [1340, 466, 1]];

// from Trafalgar Street to North Street and from Queen's Road to the gardens of the Steine there is hardly any grass: what the map does not know is
// yards and paving. Corners in turn
const TOWN = [[1070, 250], [1190, 272], [1340, 300], [1514, 340], [1522, 465], [1498, 545], [1462, 640], [1430, 685], [1397, 800], [1400, 838], [1262, 790], [1240, 840], [1225, 885], [1190, 908], [1100, 866], [1010, 838], [950, 815], [995, 662], [1030, 545], [1066, 437], [1072, 300]];
export const inTown = (x, z) => TOWN.reduce((s, a, i) => { const b = TOWN[(i + 1) % TOWN.length]; return a[1] > z !== b[1] > z && x < a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) ? !s : s; }, false);

export function northLaineStreet(C) {
  for (let z = Math.ceil((250 - C.z0) / C.cell); z <= (910 - C.z0) / C.cell; z++) for (let x = Math.ceil((950 - C.x0) / C.cell); x <= (1524 - C.x0) / C.cell; x++) if (!C.cover[z * C.nx + x] && inTown(C.x0 + x * C.cell, C.z0 + z * C.cell)) C.cover[z * C.nx + x] = 1;
  const u = 1 / C.unit, S = (C.laine = { at: [], red: new Set(), brick: new Set() }), roads = [], put = (sort, q, more) => S.at.push({ sort, ...q, ...more });
  const near = (x, z) => x > OURS.x0 && x < OURS.x1 && z > OURS.z0 && z < OURS.z1;
  for (let r = 0; r < C.roadLen.length; r++) {
    const name = C.names[C.roadName[r]], i = C.roadAt[r], j = C.roadAt[r + 1] - 1, kind = C.roadKind[r] & 31;
    if (!near((C.roadPts[i * 2] + C.roadPts[j * 2]) * u * 0.5, (C.roadPts[i * 2 + 1] + C.roadPts[j * 2 + 1]) * u * 0.5)) continue;
    if (BRICK.includes(name)) S.brick.add(r);
    if (RED.includes(name)) S.red.add(r), kind === 7 && S.brick.add(r);
    if (LAMPS[name] && kind < 8) roads.push([r, name]);
  }
  // from a point in a street straight out to the wall on one side: how far that is, 9 if there is none
  const wall = (q, side) => { for (let o = 1; o < 9; o += 0.1) if (C.indoors(q.x + q.dz * side * o, q.z - q.dx * side * o)) return o; return 9; };
  const mid = (x, z) => C.road(x, z, 12), beside = (q, side, o) => ({ x: q.x + q.dz * side * o, z: q.z - q.dx * side * o, dx: q.dx, dz: q.dz, side });
  // the side of the street that a point is on
  const sideOf = (q, x, z) => ((x - q.x) * q.dz - (z - q.z) * q.dx > 0 ? 1 : -1);
  const run = {}, free = (x, z, r) => !C.indoors(x, z) && C.wallNear(x, z, 2) > r;
  for (const [r, name] of roads) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) {
    const [ax, az, bx, bz] = [0, 1, 2, 3].map(k => C.roadPts[i * 2 + k] * u), l = Math.hypot(bx - ax, bz - az), k = (run[name] ??= { left: 9, side: 1 });
    let t = k.left;
    for (; t < l; t += LAMPS[name]) {
      const q = { x: ax + ((bx - ax) * t) / l, z: az + ((bz - az) * t) / l, dx: (bx - ax) / l, dz: (bz - az) / l };
      // at the kerb, where the pavement leaves room for it
      for (const side of [k.side, -k.side]) {
        const p = beside(q, side, C.roadWide[r] / 20 + 0.35), on = C.road(p.x, p.z, 6);
        if (near(p.x, p.z) && free(p.x, p.z, 0.5) && C.raise(p.x, p.z) > 0.08 && on?.road === r) { put('gaslamp', p), C.post(p.x, p.z, 0.08), (k.side = -side); break; }
      }
    }
    k.left = t - l;
  }
  for (const [x, z, paper = 0] of LINES) { const q = mid(x, z); if (q) { const [a, b] = [wall(q, 1), wall(q, -1)]; if (a < 8.9 && b < 8.9) put('bunting', { x: q.x, z: q.z, dx: q.dx, dz: q.dz }, { a, b, paper }); } }
  for (const [x, z, o] of POSTS) { const q = mid(x, z); if (q) for (const side of [-1, 1]) { const p = beside(q, side, o); if (free(p.x, p.z, 0.15)) put('ringed', p), C.post(p.x, p.z, 0.1); } }
  // against the wall: benches, cycle stands
  const byWall = (x, z, o) => { const q = mid(x, z); if (!q) return null; const side = sideOf(q, x, z), w = wall(q, side); return w > 8.9 ? null : beside(q, side, w - o); };
  for (const [x, z, n] of HOOPS) for (let i = 0; i < n; i++) { const q = mid(x, z); if (!q) continue; const p = byWall(x + q.dx * i * 0.9, z + q.dz * i * 0.9, 1); if (p && free(p.x, p.z, 0.3)) put('hoop', p); }
  for (const [x, z] of BENCHES) { const p = byWall(x, z, 0.45); if (p && !C.indoors(p.x, p.z)) put('plank', p); }
  { const [x, z, dx, dz] = BOX; put('pillar', { x, z, dx, dz, side: -1 }), C.post(x, z, 0.25); }
  for (const [x, z, east] of SHUT) { const q = mid(x, z); if (q) { const k = q.dx * east > 0 ? 1 : -1; put('shut', { x: q.x, z: q.z, dx: q.dx * k, dz: q.dz * k }); } }
}
