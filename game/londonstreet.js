// What stands on London Road and is painted on it: tall grey lamps, bus shelters, cycle stands, the dots of its signal crossings, words on the road.
// Seen in photographs of August 2024. Only where things are: londondraw.js draws them.
// the middle of the road, from Preston Circus to St Peter's Church
const WAY = [[1290, -272], [1301.4, -256.8], [1324, -226.8], [1371.4, -160.4], [1404.4, -113.6], [1433.2, -64.6], [1440.6, -51.6], [1449.6, -32.4], [1459, -5.4], [1468, 26.8], [1472.2, 45.6], [1482.4, 95], [1486.8, 115.2], [1500.2, 168.6]];
// s: metres down the road from the circus. o: metres to the left of the middle as you go down it, which is east
const LAMPS = [[24, -1], [52, 1], [80, -1], [104, 1], [132, -1], [164, 1], [196, -1], [222, 1], [244, -1], [283, -1], [289, 1], [318, -1], [332, 1], [352, -1], [377, 1], [398, -1], [424, 1], [448, 1], [462, -1], [486, 1]];
const HOOPS = [[172, 6, 1], [228, 7, -1], [340, 3, -1], [447, 8, -1]]; // the first one, how many, which side
const WORDS = [[214, 1], [300, -1], [402, -1], [418, 1], [436, -1]]; // bus stops: where the words start, which side
const ROUND = [[196, -1], [346, 1]]; // 20 in a ring
// bus shelters that the map draws as small buildings, and the stops that have a post only
export const YORK = [1508.5, 283.3]; // this one is further on, in York Place, where London Road ends
const SHELTERS = [[1343.4, -185.2], [1470.7, 83], [1478.6, 114.7], YORK], BARE = [[1428.4, -86.8], [1353.6, -173.2], [1474.8, 85.6], [1481.4, 116.6]];

export function along(s, o = 0) {
  for (let i = 0; i + 1 < WAY.length; i++) {
    const [a, b] = [WAY[i], WAY[i + 1]], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z);
    if (s <= l || i === WAY.length - 2) return { x: a[0] + (x * s + z * o) / l, z: a[1] + (z * s - x * o) / l, dx: x / l, dz: z / l };
    s -= l;
  }
}
export const near = (x, z, far = 14) => WAY.some((a, i) => { const b = WAY[i + 1]; if (!b) return false; const X = b[0] - a[0], Z = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z))); return Math.hypot(x - a[0] - X * t, z - a[1] - Z * t) < far; });

// puts it on the map: which roads have red lines, and what stops a car
export function londonStreet(C) {
  const u = 1 / C.unit, name = r => C.names?.[C.roadName[r]], L = (C.london = { red: new Set(), at: [] });
  for (let r = 0; r < C.roadLen.length; r++) { const i = C.roadAt[r] * 2, j = C.roadAt[r + 1] * 2 - 2; if (name(r) === 'London Road' && (C.roadKind[r] & 31) < 5 && near(C.roadPts[i] * u, C.roadPts[i + 1] * u, 12) && near(C.roadPts[j] * u, C.roadPts[j + 1] * u, 12)) L.red.add(r); }
  // o metres behind the kerb, on one side
  const beside = (s, side, o) => { const p = along(s), q = C.road(p.x, p.z, 8); if (!q || !L.red.has(q.road)) return null; const e = (C.roadWide[q.road] / 20 + C.lane(q.road, -side) + o) * side, k = q.dx * p.dx + q.dz * p.dz > 0 ? 1 : -1; return { x: q.x + q.dz * k * e, z: q.z - q.dx * k * e, dx: q.dx * k, dz: q.dz * k, side }; };
  const put = (sort, q, more) => q && L.at.push({ sort, ...q, ...more });
  const kerb = q => q && C.raise(q.x, q.z) > 0.08;
  for (const [s, side] of LAMPS) for (const d of [0, 3, -3, 6, -6]) { const q = beside(s + d, side, 0.65); if (kerb(q)) { put('lamp', q), C.post(q.x, q.z, 0.1); break; } }
  for (const [s, m, side] of HOOPS) for (let i = 0; i < m; i++) { const q = beside(s + i * 1.9, side, 1.5); if (kerb(q)) put('hoop', q); }
  for (const [s, side] of WORDS) put('words', beside(s, side, -1.75));
  for (const [s, side] of ROUND) put('round', beside(s, side, -2.3));
  for (const s of [226, 284]) for (const o of [-1.1, 1.1]) put('zigzag', along(s), { off: o, long: 30 });
  const by = (l, x, z, far) => l.some(q => Math.hypot(q[0] - x, q[1] - z) < far);
  for (let i = 0; i < C.thingKind.length; i++) {
    const x = C.things[i * 2] * u, z = C.things[i * 2 + 1] * u, kind = C.thingKind[i];
    if ((kind !== 1 && kind !== 3) || !near(x, z)) continue;
    const q = C.road(x, z, 20);
    if (!q) continue;
    C.goneThings.add(i);
    const side = Math.sign((x - q.x) * q.dz - (z - q.z) * q.dx) || 1, half = C.roadWide[q.road] / 20;
    if (kind === 3) half > 2.4 && put('dots', { x: q.x, z: q.z, dx: q.dx, dz: q.dz }, { half });
    // the shelter stands where the map has it: at the kerb, or a small building further back
    else put('stop', { x, z, dx: q.dx, dz: q.dz, side }, { bare: by(BARE, x, z, 1) });
  }
  for (let b = 0; b < C.buildLen.length; b++) {
    const i = C.buildAt[b], n = C.buildLen[b];
    if (n !== 4) continue;
    const p = [0, 1, 2, 3].map(k => [C.buildPts[(i + k) * 2] * u, C.buildPts[(i + k) * 2 + 1] * u]), x = (p[0][0] + p[2][0]) / 2, z = (p[0][1] + p[2][1]) / 2;
    if (!by(SHELTERS, x, z, 1)) continue;
    const q = C.road(x, z, 30), l = [0, 1].map(k => Math.hypot(p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1])), k = l[0] > l[1] ? 0 : 1;
    C.byHand.add(b), put('stop', { x, z, dx: (p[k + 1][0] - p[k][0]) / l[k], dz: (p[k + 1][1] - p[k][1]) / l[k] }, { long: l[k], deep: l[1 - k], roof: 1, face: q ? [q.x - x, q.z - z] : [1, 0] });
  }
}
