// Hanover Crescent, beside The Level: its narrow road, the row of parking bays on the side of the shared garden, the piers at both ways
// in, and the walls of the small front gardens. The outlines come from OpenStreetMap; the rest was worked out by eye from photographs,
// none of which is used as a picture here. No drawing in this file, so that the car and the tests can read it: crescent.js draws it.
// the same number always gives the same choice out of n, as in city.js
const mix = (h, n) => { h = Math.imul(h ^ (h >>> 15), 2654435761); h ^= h >>> 13; return ((h = Math.imul(h, 1597334677)) >>> 0) % n; };

// distances from the middle of the road. More than 0 is the side of the houses
export const LANE = 2, PAVE = 4.2, DEEP = 7.3, TALL = 2, GATE = 2.5;
const NAME = 'Hanover Crescent', FROM = [1870, -53.6], TO = [1775.7, 50.4];
// the wall along Richmond Terrace stops at these spots, each a big pier; then a gap to walk through, and the two piers of the gate
export const ENDS = [[1866.3, -50.2], [1779, 46.5]];

const near = (x, z) => x > 1764 && x < 1890 && z > -66 && z < 66;
export class Crescent {
  constructor(C) {
    const u = 1 / C.unit, P = C.roadPts, S = C.roadAt;
    this.road = Array.from(C.roadLen).findIndex((_, r) => C.names[C.roadName[r]] === NAME);
    C.roadWide[this.road] = LANE * 20;
    this.line = [];
    for (let i = S[this.road]; i < S[this.road + 1]; i++) this.line.push([P[i * 2] * u, P[i * 2 + 1] * u]);
    const L = this.line, n = L.length;
    // the houses are on the left of someone who drives in at the north
    const way = i => { const l = Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]); return [(L[i + 1][0] - L[i][0]) / l, (L[i + 1][1] - L[i][1]) / l, l]; };
    this.long = [0];
    this.out = L.map((_, i) => { const a = way(Math.max(0, i - 1)), b = way(Math.min(n - 2, i)), m = [a[1] + b[1], -a[0] - b[0]], l = Math.hypot(...m), k = Math.min(1.3, 2 / l) / l; if (i) this.long.push(this.long[i - 1] + a[2]); return [m[0] * k, m[1] * k]; });
    this.wall = null;
    [this.s0, this.s1] = [FROM, TO].map(p => this.put(...p)[0]);
  }
  // the spot s metres along the road from its north end and o to the side
  at(s, o = 0) {
    const G = this.long;
    let i = 0;
    while (i < G.length - 2 && G[i + 1] < s) i++;
    const t = (s - G[i]) / (G[i + 1] - G[i]), [a, b] = [i, i + 1].map(k => [this.line[k][0] + this.out[k][0] * o, this.line[k][1] + this.out[k][1] * o]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  // which way the houses are, seen from there
  side(s) { const a = this.at(s, 0), b = this.at(s, 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
  // the other way round: s and o of a spot
  put(x, z) {
    let best = [0, 1e9, 1e9];
    for (let i = 0; i + 1 < this.line.length; i++) {
      const [a, b] = [this.line[i], this.line[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l)), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = Math.hypot(ex, ez);
      if (d < best[2]) best = [this.long[i] + t * Math.sqrt(l), ex * dz - ez * dx > 0 ? d : -d, d];
    }
    return best;
  }
  // how far a spot is outside the tar of the bays. They reach as far as the wall where that is close
  bay(x, z) {
    if (!near(x, z)) return 9;
    const [s, o] = this.put(x, z);
    return Math.max(-o - DEEP, o + LANE - 0.5, this.s0 + 0.4 - s, s - this.s1 + 0.4, 0.45 - behindWall(x, z));
  }
  // is it in the garden, or in front of the houses?
  lawn(x, z) { return near(x, z) && behindWall(x, z) > -1 && this.put(x, z)[1] < 4; }
}
// how far behind the wall a spot is
export function behindWall(x, z) {
  let d = 1e9;
  const W = [ENDS[0], [1849.6, -34.6], [1833.2, -17.2], [1820.2, -2.4], ENDS[1]];
  for (let i = 0; i + 1 < W.length; i++) { const [a, b] = [W[i], W[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), t = ((x - a[0]) * dx + (z - a[1]) * dz) / l; if ((i === 0 || t > -1) && (i === W.length - 2 || t < l + 1)) d = Math.min(d, ((x - a[0]) * dz - (z - a[1]) * dx) / l); }
  return d === 1e9 ? 0 : d;
}
// the piers: x, z, how far they are turned, and which: 0 at the end of the wall, 1 and 2 beside the gate, 3 the one further on
export function piers(R) {
  const o = [];
  [R.s0, R.s1].forEach((s, end) => {
    const [x, z] = R.at(s), W = end ? [1820.2, -2.4] : [1849.6, -34.6], e = ENDS[end], l = Math.hypot(e[0] - W[0], e[1] - W[1]), d = [(e[0] - W[0]) / l, (e[1] - W[1]) / l], a = Math.atan2(d[1], d[0]);
    o.push([...e, a, 0, end], [x - d[0] * GATE, z - d[1] * GATE, a, 1, end], [x + d[0] * GATE, z + d[1] * GATE, a, 2, end]);
    if (!end) o.push([x + d[0] * 6.9, z + d[1] * 6.9, a, 3, end]);
  });
  return o;
}

// Before the map is sorted into squares: a narrower road, no trees where cars stand, and the cars in their bays
export function crescent(C) {
  const R = (C.crescent = new Crescent(C)), u = 1 / C.unit;
  for (let i = 0; i < C.trees.length; i += 2) {
    const x = C.trees[i] * u, z = C.trees[i + 1] * u;
    if (!near(x, z)) continue;
    const [s, o] = R.put(x, z);
    if (s > R.s0 - 1 && s < R.s1 + 1 && o > -DEEP - 1 && o < 9) C.trees[i] = C.trees[i + 1] = -32000;
  }
  // one bay after another, 2.6 m wide where the noses of the cars are not yet close
  R.bays = [];
  let was = null;
  for (let s = R.s0, run = 0; s < R.s1; s += 0.05) {
    const p = R.at(s, -4.7);
    run += was ? Math.hypot(p[0] - was[0], p[1] - was[1]) : 0;
    was = p;
    if (run < 2.6 || behindWall(...R.at(s, -DEEP)) < 0.6) continue;
    run = 0, R.bays.push(s);
  }
  C.bays = [];
  for (let i = 0; i + 1 < R.bays.length; i++) {
    if (mix(i * 7 + 3, 100) > 76) continue;
    const s = (R.bays[i] + R.bays[i + 1]) / 2, [nx, nz] = R.side(s), k = mix(i + 41, 100), sort = k < 62 ? 0 : k < 93 ? 1 : 2, [x, z] = R.at(s, sort === 2 ? -4.75 : -4.85 + mix(i + 5, 10) / 40);
    // nose to the garden, most of them
    C.bays.push({ x, z, h: Math.atan2(-nx, nz) + (mix(i * 3, 9) === 0 ? Math.PI : 0) + (mix(i + 2, 100) - 50) / 1600, sort, tint: (i * 0.618 + 0.2) % 1 });
  }
}
// After it: what stops a car, and which lines of the map are drawn by hand
export function fences(C) {
  const R = C.crescent, u = 1 / C.unit, W = [ENDS[0], [1849.6, -34.6], [1833.2, -17.2], [1820.2, -2.4], ENDS[1]];
  for (let i = 0; i + 1 < W.length; i++) C.barriers.push([...W[i], ...W[i + 1], 0.16]);
  for (const [x, z] of piers(R)) C.post(x, z, 0.46);
  // the ends of the garden walls between the houses, and those walls themselves
  R.between = [];
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    if (C.lineKind[l] !== 1) continue;
    const a = [C.linePts[i * 2] * u, C.linePts[i * 2 + 1] * u], e = i + C.lineLen[l] - 1, b = [C.linePts[e * 2] * u, C.linePts[e * 2 + 1] * u];
    if (!near(...a) && !near(...b)) continue;
    const p = R.put(...a), q = R.put(...b), [low, high] = p[1] < q[1] ? [p, q] : [q, p];
    if (low[1] < 3 || low[1] > 5.5 || low[0] < R.s0 || low[0] > R.s1) continue;
    if (high[1] < 14 && C.lineLen[l] === 2) C.goneLines.add(l), R.between.push([low[0], high[1]]);
    else {
      // a wall that runs on behind the houses starts beside them; in the front gardens there are only rails
      const [k, j] = low === p ? [i, i + 1] : [e, e - 1], v = R.put(C.linePts[j * 2] * u, C.linePts[j * 2 + 1] * u);
      if (v[1] < low[1] + 0.5) continue;
      const t = Math.min(0.9, Math.max(0, (9.5 - low[1]) / (v[1] - low[1])));
      R.between.push([low[0], 9.5]);
      for (const c of [0, 1]) C.linePts[k * 2 + c] = Math.round(C.linePts[k * 2 + c] + (C.linePts[j * 2 + c] - C.linePts[k * 2 + c]) * t);
    }
  }
  R.between.sort((a, b) => a[0] - b[0]);
  // the gate of each front garden is opposite its door
  R.homes = [];
  for (const [b, f] of C.own) {
    if (!f.garden) continue;
    const s = C.buildAt[b], n = C.buildLen[b], Q = i => [C.buildPts[(s + (i % n)) * 2] * u, C.buildPts[(s + (i % n)) * 2 + 1] * u];
    let best = null;
    for (let i = 0; i < n; i++) if (C.wallSide[s + i] === 1) { const a = Q(i), c = Q(i + 1), l = Math.hypot(c[0] - a[0], c[1] - a[1]), m = R.put((a[0] + c[0]) / 2, (a[1] + c[1]) / 2); if (m[1] < 14 && (!best || l > best.l)) best = { a, c, l }; }
    const { a, c } = best, t = f.doors?.[0][0] ?? 0.5, door = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], [i, j] = [R.put(...a), R.put(...c)];
    R.homes.push({ b, f, door, gate: R.put(...door)[0], from: Math.min(i[0], j[0]), to: Math.max(i[0], j[0]), deep: Math.min(i[1], j[1]) });
  }
  R.homes.sort((a, b) => a.from - b.from);
  // each garden ends half way to the next, and the walls in front of them stand behind the pavement
  R.fronts = [];
  R.homes.forEach((h, i) => {
    const prev = R.homes[i - 1], next = R.homes[i + 1];
    h.from = prev ? prev.to : h.from - 0.5, h.to = next ? (h.to + next.from) / 2 : h.to + 0.3;
    h.gate = Math.min(h.to - 0.8, Math.max(h.from + 0.8, h.gate));
    for (const [p, q] of [[h.from, h.gate - 0.5], [h.gate + 0.5, h.to]]) if (q - p > 0.3) R.fronts.push({ p, q, home: i });
  });
  for (const { p, q } of R.fronts) for (let m = Math.ceil((q - p) / 4), k = 0; k < m; k++) C.barriers.push([...R.at(p + ((q - p) * k) / m, PAVE + 0.12), ...R.at(p + ((q - p) * (k + 1)) / m, PAVE + 0.12), 0.14]);
  // white posts at the edge of the lawn
  R.posts = [];
  for (let i = 0; i < R.bays.length; i++) { const p = R.at(R.bays[i], -DEEP - 0.25); R.posts.push(p), C.post(...p, 0.07); }
}

// the 24 houses, from the north end to the south, and the white one outside the north gate. Said in the same way as in facing.js, and
// also: pilasters and quoins, small balconies as [how far along, storey, how wide], hip for a slate roof that slopes on every open side
const A = '#ebe3cf', B = '#e6ddc7', D = '#ddd5c4', W = '#ecebe5', INK = '#1f2226', DUSK = '#3d434b';
const home = { look: 'cream', color: A, high: 8.4, floors: 2, hip: 1, garden: 1, bands: [[1.94, A, 0.16, 0.22]] };
export const HOUSES = [
  [1883.3, -42, { ...home, high: 7, hip: 0, flat: 1, garden: 0, bands: [[1.95, A, 0.2, 0.12]] }],
  [1883.8, -34.4, { ...home, high: 9.1, floors: 3, quoins: 1, cone: 1, hip: 0, rails: [[0.5, 1, 2.2]], cols: 2, bands: [[2.94, A, 0.18, 0.3]], doors: [[0.5, INK]], stack: 1 }],
  [1881.2, -28.4, { ...home, high: 9, floors: 3, cols: 2, pediment: 4.4, pilasters: [0.04, 0.5, 0.96], doors: [[0.75, INK]], bands: [[2.9, A, 0.2, 0.2]] }],
  [1878.8, -23.6, { ...home, high: 8.8, floors: 3, cols: 2, quoins: 1, doors: [[0.25, '#7b2a26']], bands: [[2.92, A, 0.18, 0.25]], stack: 1 }],
  [1881.5, -15.1, { ...home, cols: 2, doors: [[0.25, INK]] }],
  [1876.8, -10.5, { ...home, cols: 3, pediment: 5.6, pilasters: [0.03, 0.35, 0.66, 0.97], doors: [[0.833, INK]], stack: 1 }],
  [1874.8, -5.2, { ...home, cols: 1, quoins: 1, doors: [[0.12, INK]], stack: 1 }],
  [1870.2, 0.9, { ...home, high: 7.6, cols: 0, bays: [[0.3, 0, 2, 0, 2.6]], wins: [[0.78, 1]], doors: [[0.78, '#dcdad2']], hood: 0.78, stack: 1 }],
  [1868.2, 7.5, { ...home, high: 7.4, cols: 2, color: B, doors: [[0.25, INK]] }],
  [1864.2, 13.7, { ...home, cols: 0, bays: [[0.66, 0, 2, 1, 4]], wins: [[0.14, 0], [0.14, 1]], quoins: 1, rails: [[0.66, 1, 1.3, 1.5, 1]], doors: [[0.14, INK]] }],
  [1864.7, 21.8, { ...home, hip: 0, cols: 3, attic: 1.9, roof: DUSK, pilasters: [0.03, 0.35, 0.66, 0.97], doors: [[0.833, INK]], stack: 1 }],
  [1856.8, 24.4, { ...home, cols: 0, bays: [[0.64, 0, 2, 1, 4.2]], rails: [[0.64, 1, 3.6, 1.5], [0.14, 1, 1.4]], wins: [[0.14, 1]], doors: [[0.14, INK]] }],
  [1853.2, 32.9, { ...home, color: '#e3d3a6', high: 9.1, cols: 2, balcony: { rail: 1 }, doors: [[0.75, INK]], stack: 1 }],
  [1847, 36, { ...home, color: D, high: 9.1, hip: 0, flat: 1, cols: 4, pediment: 8, pilasters: [0.03, 0.26, 0.5, 0.74, 0.97], doors: [[0.875, '#4a3524']], bands: [[1.9, D, 0.34, 0.3]], stack: 1 }],
  [1843.1, 41.6, { ...home, color: '#e8ded0', high: 8.9, hip: 0, flat: 1, cols: 2, doors: [[0.08, INK]], bands: [[1.96, '#e8ded0', 0.2, 0.16], [1, '#e8ded0', 0.14, 0.06]] }],
  [1835.8, 46, { ...home, color: B, cols: 2, hip: 0, attic: 2.1, roof: DUSK, doors: [[0.75, INK]] }],
  [1829.4, 47.9, { ...home, color: B, cols: 3, hip: 0, attic: 2.1, roof: DUSK, rails: [[0.167, 1, 1.2], [0.5, 1, 1.2], [0.833, 1, 1.2]], doors: [[0.5, '#e9e6dc']], porch: 0.5 }],
  [1825.1, 50.5, { ...home, color: B, cols: 1, doors: [[0.14, INK]], stack: 1 }],
  [1819.9, 57.7, { ...home, cols: 2, doors: [[0.25, INK]] }],
  [1815.8, 64, { ...home, cols: 3, hip: 0, attic: 1.7, roof: DUSK, pediment: 4.6, balcony: { rail: 1 }, pilasters: [0.03, 0.35, 0.66, 0.97], doors: [[0.833, INK]], stack: 1 }],
  [1809.6, 62.3, { ...home, cols: 2, rails: [[0.75, 1, 1.3]], doors: [[0.25, '#2c4a3a']] }],
  [1801.5, 61.2, { ...home, cols: 2, rails: [[0.75, 1, 1.5]], doors: [[0.25, INK]], stack: 1 }],
  [1797.3, 68.4, { ...home, cols: 3, pediment: 5.6, pilasters: [0.03, 0.35, 0.66, 0.97], doors: [[0.833, INK]] }],
  [1788.6, 64.8, { ...home, cols: 2, pilasters: [0.04, 0.96], rails: [[0.25, 1, 1.7], [0.75, 1, 1.7], [0.25, 0, 1.7]], doors: [[0.75, INK]], stack: 1 }],
  [1884.6, -52.8, { look: 'cream', color: '#dfe3e6', high: 9.4, floors: 3, cols: 2, hip: 1, doors: [[0.75, INK]], bands: [[2.95, W, 0.16, 0.35]] }],
  [1891.7, -56.3, { look: 'cream', color: W, high: 9.4, floors: 3, cols: 2, hip: 1, balcony: { rail: 1 }, doors: [[0.25, INK]], bands: [[2.95, W, 0.16, 0.35]], stack: 1 }],
  [1897.3, -59, { look: 'cream', color: W, high: 9.4, floors: 3, cols: 2, hip: 1, balcony: { rail: 1 }, doors: [[0.25, INK]], bands: [[2.95, W, 0.16, 0.35]] }],
];
// the two lodges, each like a small temple: the front from right to left as you face it, and how deep they are
export const LODGES = [{ a: [1875.2, -50], c: [1878, -53.4], deep: 5.2, name: 'NORTH LODGE' }, { a: [1775.2, 60.1], c: [1778.4, 55.9], deep: 8, name: 'SOUTH LODGE' }];
const HAND = [[1879.6, -48.8], [1779.8, 61]];
export function byHand(C, x, z) { return HAND.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.3); }
