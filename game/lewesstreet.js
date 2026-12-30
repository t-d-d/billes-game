// What stands on Lewes Road and is painted on it, from Elm Grove to the Gyratory: tall lamps, bus stops, cycle stands, the 20 in a ring, the church's
// wall. Only where things are, as in kempstreet.js, which puts them on the kerbs. The places of the lamps are guessed.
import { PUMPS, SWEPT } from './lewesroad.js';

// the middle of the road, from Elm Grove up to the Gyratory
export const LEWESWAY = [[1915, -121], [1931, -144], [1946, -162], [1957, -176], [1989, -215], [1999, -226], [2029, -263], [2042, -280], [2060, -301], [2082, -329], [2103, -355], [2114, -370], [2125, -388], [2133, -399], [2139, -411], [2158, -444], [2179, -482], [2194, -513], [2205, -537], [2221, -571], [2242, -613], [2245, -619]];
// round the Gyratory: past Sainsbury's, and past the Gladstone and on to Saunders Park
const WEST = [[2245, -619], [2240, -633], [2232, -656], [2229, -666], [2227, -676], [2228, -681], [2230, -690], [2236, -704], [2247, -727], [2253, -738], [2261, -745]];
const EAST = [[2250, -623], [2256, -644], [2260, -652], [2273, -683], [2300, -740], [2308, -758], [2317, -786], [2378, -904]];
// behind the pavement north of Sainsbury's
const CARPARK = [[2232, -722], [2243, -748]];
const none = { stops: [], hoops: [], rings: [], posts: [], shut: [], lanes: [], walls: [], lamps: [] }, ours = /^(Lewes Road|Gladstone Terrace)$/;
// how far along, and which side: 1 for west
export const LEWESSTREETS = [
  { ...none, way: LEWESWAY, names: ours, cycle: 1, lamps: Array.from({ length: 20 }, (_, i) => [16 + i * 30, i % 2 ? 1 : -1]), stops: [[74, -1, 1], [103, 1, 1], [249, -1, 1], [283, 1, 0], [531, 1, 1]], hoops: [[52, 4, 1], [332, 4, 1], [420, 5, 1], [470, 4, -1], [560, 3, -1]], rings: [[205, 1], [214, -1], [390, 1], [500, -1]],
    walls: [[[[137, 8.8], [145, 8.8], [153, 8.8], [161, 8.8], [169, 8.8], [177, 8.8], [183, 8.8]], { plain: 1, tall: 1.5, brick: 1 }]] },
  { ...none, way: WEST, names: ours, cycle: 1, lamps: [[20, 1], [48, 1], [76, 1], [104, 1]], stops: [[36, 1, 1]] },
  { ...none, way: EAST, names: ours, cycle: 1, lamps: Array.from({ length: 9 }, (_, i) => [14 + i * 29, i % 3 ? -1 : 1]), stops: [[196, -1, 1], [213, 1, 1]], hoops: [[84, 6, -1], [118, 5, 1]] },
  { ...none, way: CARPARK, names: ours, walls: [[[[0, 0], [7, 0], [14, 0], [21, 0], [28, 0]], { plain: 1, tall: 4.6, brick: 1, c: '#5a3a32' }]] },
];
// red lines along both kerbs, the map's own lamps and bus stops away (these stand in their place), and something solid under the roof of the petrol station
export function lewesLines(C) {
  const u = 1 / C.unit, near = (x, z) => [LEWESWAY, WEST, EAST].some(w => w.some((q, i) => { const a = w[i - 1]; if (!a) return false; const X = q[0] - a[0], Z = q[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z))); return Math.hypot(x - a[0] - X * t, z - a[1] - Z * t) < 14; }));
  for (let r = 0; r < C.roadLen.length; r++) if ((C.roadKind[r] & 31) < 5 && ours.test(C.names[C.roadName[r]]) && near(C.roadPts[C.roadAt[r] * 2] * u, C.roadPts[C.roadAt[r] * 2 + 1] * u)) C.kemp.red.add(r);
  for (let i = 0; i < C.thingKind.length; i++) if (C.thingKind[i] === 1 && near(C.things[i * 2] * u, C.things[i * 2 + 1] * u)) C.goneThings.add(i);
  // the lamps of the map would stand beside these, and its striped crossings have signals here: rows of dots
  for (let i = 0; i < C.lamps.length; i += 2) if (near(C.lamps[i] * u, C.lamps[i + 1] * u)) C.lamps[i] = C.lamps[i + 1] = -32000;
  for (let i = 0; i < C.thingKind.length; i++) if (C.thingKind[i] === 3 && near(C.things[i * 2] * u, C.things[i * 2 + 1] * u)) {
    const q = C.road(C.things[i * 2] * u, C.things[i * 2 + 1] * u, 5);
    if (q && ours.test(C.names[C.roadName[q.road]])) C.goneThings.add(i), C.kemp.at.push({ sort: 'dots', x: q.x, z: q.z, dx: q.dx, dz: q.dz, half: C.roadWide[q.road] / 20 + C.lane(q.road, 1) });
  }
  for (const [b, o] of C.own) if (o.swept === SWEPT && o.art?.[0][0] === 'garage') {
    const at = k => [C.buildPts[(C.buildAt[b] + k) * 2] * u, C.buildPts[(C.buildAt[b] + k) * 2 + 1] * u], A = at(o.keep[o.main]), B = at(o.keep[(o.main + 1) % o.keep.length]), l = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
    for (const t of PUMPS.along) for (const v of PUMPS.out) C.post(A[0] + e[0] * t + e[1] * v, A[1] + e[1] * t - e[0] * v, 0.9);
  }
}
