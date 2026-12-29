// The sea front's lawns and promenade from the i360 to the end of Hove Lawns: where everything stands, for the map and for hovedraw.js.
// No drawing in this file, so that the tests can read it.
export const BANDSTAND = { at: [149.2, 992.9], r: 5.8, from: [153.4, 966.5] }; // from: where its bridge begins on the promenade
export const STATUE = [5, 947], UPSIDE = { at: [343.2, 1053.4], hut: [341.6, 1045.7] }, POOL = [238, 1026], CASTLE = [272, 1036];
// shelters: middle, along, deep, how it looks: 0 dark green timber, 1 white with green seats, 2 with a turquoise foot
export const SHELTERS = [[-882, 780.2, 6, 4, 0], [-866, 783.2, 6, 4, 0], [-347, 903.6, 7, 3.4, 1], [23.8, 963.6, 8, 4.4, 2]];
// the rusty columns of the old pier that stand on the beach
export const STUMPS = [0, 1, 2, 3, 4, 5].flatMap(i => [[486 + i * 6.4, 1121 + i * 1.7], [484.6 + i * 6.4, 1126.4 + i * 1.7]]);
// the brown stone wall at the foot of Adelaide Crescent's garden
export const RUSTIC = [[-545, 768.6], [-530, 771.4], [-512, 775], [-495, 778.4], [-476, 782.2], [-466, 784]];
export const DECK = [[393.4, 1076.6], [457, 1093.8], [459.4, 1085], [395.8, 1067.8]]; // the i360's low glass building, which looks at the beach
export const TILT = -0.2736; // the way the shore runs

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
    if (n < 15 || x < -620 || x > -10 || q.at(-1)[0] < -620 || Math.abs(z - (839 + (x + 612) * 0.196)) > 16 || C.lineKind[l] !== 1) continue;
    C.goneLines.add(l), H.rails.push(q);
    for (let k = 1; k + 2 < n; k++) {
      const [a, b] = [q[k], q[k + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), deep = (q[k - 1][1] + q[k + 2][1]) / 2 - (a[1] + b[1]) / 2;
      if (d > 7.5 && d < 9.5 && deep > 1) H.benches.push([(a[0] + b[0]) / 2 - 0.25, (a[1] + b[1]) / 2 + 0.95]);
    }
  }
  for (const [x, z] of H.benches) C.barriers.push([x - 0.95, z - 0.25, x + 0.95, z + 0.25, 0.25]);
  for (const [x, z] of STUMPS) C.post(x, z, 0.3);
  C.post(...STATUE, 1.7), C.post(...POOL, 0.1), C.post(...CASTLE, 3);
  for (let i = 0; i + 1 < RUSTIC.length; i++) C.barriers.push([...RUSTIC[i], ...RUSTIC[i + 1], 0.3]);
  C.barriers.push([...DECK[2], ...DECK[3], 0.3], [...DECK[1], ...DECK[2], 0.3], [...DECK[3], ...DECK[0], 0.3]);
}
