// The sea front's lawns and promenade from the i360 to the end of Hove Lawns: where everything stands, for the map and for hovedraw.js.
// No drawing in this file, so that the tests can read it.
export const BANDSTAND = { at: [149.2, 992.9], r: 5.8, from: [152, 977] }; // from: where its bridge begins on the promenade
export const STATUE = [5, 947], UPSIDE = { at: [343.2, 1053.4], hut: [341.6, 1045.7] }, POOL = [238, 1026], CASTLE = [272, 1036];
// shelters: middle, along, deep, how it looks: 0 dark green timber, 1 white with green seats, 2 with a turquoise foot
export const SHELTERS = [[-882, 780.2, 6, 4, 0], [-866, 783.2, 6, 4, 0], [-347, 903.6, 7, 3.4, 1], [23.8, 963.6, 8, 4.4, 2]];
// the rusty columns of the old pier that stand on the beach
export const STUMPS = [0, 1, 2, 3, 4, 5].flatMap(i => [[486 + i * 6.4, 1121 + i * 1.7], [484.6 + i * 6.4, 1126.4 + i * 1.7]]);
// the brown stone wall at the foot of Adelaide Crescent's garden
export const RUSTIC = [[-545, 768.6], [-530, 771.4], [-512, 775], [-495, 778.4], [-476, 782.2], [-466, 784]];
// the two broad flights of stone steps from the lawns down to the promenade: the middle of the lowest step, how wide, how far back the level
// ground above them begins, how long the steps are
export const LAWN_STEPS = [[-871, 797.4, 17, 11.6, 2.2], [-759.6, 811.6, 8.6, 11, 2.8]];
export const TILT = -0.2736; // the way the shore runs
const TILT_LAWN = 0.176; // and beside Hove's lawns, where it bends

// along King's Road's wall, by the x where each part begins and ends
export const PARTS = { low: [166, 288], arches: [291, 395.5], boards: [[177, 188], [232, 262]] };
// where each side of the i360's glass front begins and ends
export const GLASSED = [[398.9, 1052.2], [393.1, 1076.6], [457.1, 1093.9], [461.4, 1078.1], [465, 1064.6]];

// for the map: these lengths of the wall are drawn here
function hoveWall(C) {
  const w = C.shore?.wall.kings;
  if (!w) return;
  const s = GLASSED.map(q => w.find(...q).s), a = PARTS.arches.map(x => w.byX(x));
  C.hove.wall = { arches: a, glass: [s[0], s.at(-1)], corners: s };
  w.front(...a), w.front(s[0], s.at(-1));
}

const HUTS = ['#d8443a', '#2f6fae', '#e9b93a', '#e58a2e', '#d8689a', '#7a56a4', '#3a9ec0', '#f2efe6', '#79b089', '#24395e'], MINT = '#a9d3bf';
export function hove(C) {
  const u = 1 / C.unit, B = C.buildPts, H = (C.hove = { hand: new Set(), rails: [], benches: [], huts: 0 });
  const hand = [[148.7, 989.2], UPSIDE.at, UPSIDE.hut, ...SHELTERS];
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s, x0 = B[s * 2] * u, z0 = B[s * 2 + 1] * u;
    if (x0 < -1260 || x0 > 480 || z0 < 700 || z0 > 1110) continue;
    const q = [...Array(n).keys()].map(k => [B[(s + k) * 2] * u, B[(s + k) * 2 + 1] * u]), xs = q.map(v => v[0]), zs = q.map(v => v[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2;
    if (hand.some(h => Math.hypot(h[0] - x, h[1] - z) < 2.6)) { C.byHand.add(b), H.hand.add(b); continue; }
    if (C.looks[C.buildLook[b] & 15] !== 'hut' || z < 740 || x > -600) continue;
    // Hove's huts are all the same green, with a dark red foot, and each has a door of its own colour that looks at the sea
    let face = 0;
    for (let k = 1; k < n; k++) if (q[k][1] + q[(k + 1) % n][1] > q[face][1] + q[(face + 1) % n][1]) face = k;
    C.own.set(b, { look: 'hut', swept: 6, tidy: 1, high: C.buildTall[b] / 2, main: face, party: [], color: MINT, roof: '#8fbfa9', face, leaf: HUTS[(b * 7 + (b >> 3)) % HUTS.length] }), H.huts++;
  }
  // the low walls that go in and out along the edge of the lawns: stone kerbs with green railings on them, and a bench in every hollow
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    const n = C.lineLen[l], q = [...Array(n).keys()].map(k => [C.linePts[(i + k) * 2] * u, C.linePts[(i + k) * 2 + 1] * u]), [x, z] = q[0];
    // the court for ball games beside the Upside Down House is open: the map has a fence round it
    if ([[383, 1067], [330, 1048], [385, 1050]].some(p => Math.hypot(p[0] - x, p[1] - z) < 1.5)) C.goneLines.add(l);
    if (n < 15 || x < -620 || x > -10 || q.at(-1)[0] < -620 || Math.abs(z - (839 + (x + 612) * 0.196)) > 16 || C.lineKind[l] !== 1) continue;
    C.goneLines.add(l), H.rails.push(q);
    for (let k = 1; k + 2 < n; k++) {
      const [a, b] = [q[k], q[k + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), deep = (q[k - 1][1] + q[k + 2][1]) / 2 - (a[1] + b[1]) / 2;
      if (d > 7.5 && d < 9.5 && deep > 1) H.benches.push([(a[0] + b[0]) / 2 - 0.25, (a[1] + b[1]) / 2 + 0.95]);
    }
  }
  // round the paddling pool and the playground it is all paved, and not grass
  for (let z = 984; z <= 1064; z += 8) for (let x = 168; x <= 296; x += 8) if (z > 984 + (x - 168) * 0.27) { const k = Math.round((z - C.z0) / 8) * C.nx + Math.round((x - C.x0) / 8); if (C.cover[k] === 2 || C.cover[k] === 3) C.cover[k] = 1; }
  for (const [x, z] of H.benches) C.barriers.push([x - 0.95, z - 0.25, x + 0.95, z + 0.25, 0.25]);
  for (const [x, z] of STUMPS) C.post(x, z, 0.3);
  C.post(...STATUE, 1.7), C.post(...POOL, 0.1), C.post(...CASTLE, 3);
  for (let i = 0; i + 1 < RUSTIC.length; i++) C.barriers.push([...RUSTIC[i], ...RUSTIC[i + 1], 0.3]);
  hoveWall(C);
  const c = Math.cos(TILT_LAWN), s = Math.sin(TILT_LAWN), back = (x, z, v) => [x + s * v, z - c * v];
  if (C.shore) H.steps = LAWN_STEPS.map(([x, z, wide, from, long]) => { const a = back(x, z, from), y = C.floor(...a) + 0.04, up = q => '+' + (y - C.floor(...q)), b = back(x, z, long); return Object.assign(C.shore.way({ kind: 'stairs', wide, path: [[...a, up(a)], [...b, up(b)], [x, z, '+0.02']] }), { kind: 'deck' }); }); // hovedraw.js draws them, and not seawall.js
}
