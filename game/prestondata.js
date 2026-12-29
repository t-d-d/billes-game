// Preston Park: what of it the car and the tests need to know. Which paths there are and how wide, the velodrome's banked track, the grass
// terraces and all stairs, what stops a car, the trees, and which buildings are drawn by hand. The outlines are in prestonmap.js and come from
// OpenStreetMap; the rest was worked out by eye from photographs, none of which is used as a picture here.
// No drawing in this file: prestonpark.js (grounds) and prestonhouses.js (buildings) do that.
import { away, inside } from './pavgardendata.js';
import { COURTS, FENCES, GATES, BEDS, BINS, PARK, PLAY, ROCKERY, ROSES, SEATS, STAKES, TRACK_OUT, WALLED, YARD } from './prestonmap.js';
export { away, inside };
const mix = (h, n) => { h = Math.imul(h ^ (h >>> 15), 2654435761); h ^= h >>> 13; return ((h = Math.imul(h, 1597334677)) >>> 0) % n; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, closed = p => [...p, p[0]];

// the grounds of the Manor and the old church, up to the hedges and walls along the streets
export const MANOR = [[427, -1204], [424, -1240], [423, -1290], [425, -1345], [470, -1371], [527, -1387], [583, -1397], [596, -1394], [590, -1374.5], [601, -1337], [623.6, -1275], [592.4, -1266], [562, -1264], [570, -1238], [540, -1221], [518, -1219], [475, -1214]];
export const near = (x, z) => x > 372 && x < 1000 && z > -1450 && z < -606;
const within = (x, z) => near(x, z) && (inside(PARK, x, z) || inside(ROCKERY, x, z) || inside(MANOR, x, z));

// buildings drawn by hand, each by the first corner of its outline
export const HOUSES = { cafe: [683, -1086.2], tower: [862.2, -1062.4], octagon: [768.6, -936.4], bowls: [918.2, -869.2], whoops: [913.4, -756.4], rotunda: [940.4, -752.4], manor: [473.4, -1281], church: [524.8, -1263.2], stand: [629, -1277], shelter: [429.8, -1016.6], hut: [563.8, -1211.2], shed: [545.2, -1246], cricket: [599.2, -1387.4], toilets: [945.2, -765.2] };
const GONE = [[554.6, -1322.4]]; // stands where a tennis court is now
export const TOWER = [858.4, -1059], ROUND = [940.6, -724.2];

// ---- the velodrome: a ring of tar 7 m wide, a little higher outside than inside, most of all in its bends
export const TRACK = 7;
const STEP = 3.6, LIP = 0.7; // how far apart its sections are, and how far outside it the bank comes down
export const TERRACE = [2.9, 8.5, 14.1, 19.7]; // where the grass steps in the corner begin, in metres outside the track
const ENDS = 9, STAIR = 1.7, RUN = 1.7;
export class Velodrome {
  constructor(C) {
    const ring = closed(TRACK_OUT), s = [0];
    ring.forEach((p, i) => i && s.push(s[i - 1] + Math.hypot(p[0] - ring[i - 1][0], p[1] - ring[i - 1][1])));
    const n = (this.n = Math.round(s.at(-1) / STEP)), at = t => { t = ((t % 1) + 1) % 1 * s.at(-1); let i = 0; while (i < s.length - 2 && s[i + 1] < t) i++; const k = (t - s[i]) / (s[i + 1] - s[i] || 1); return [0, 1].map(j => lerp(ring[i][j], ring[i + 1][j], k)); };
    let P = Array.from({ length: n }, (_, i) => at(i / n));
    const get = (l, i) => l[((i % n) + n) % n];
    for (let k = 0; k < 4; k++) P = P.map((p, i) => [0, 1].map(j => (get(P, i - 1)[j] + 2 * p[j] + get(P, i + 1)[j]) / 4)); // rounder than the map's corners
    const way = P.map((p, i) => { const a = get(P, i - 2), b = get(P, i + 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    const side = inside(P, P[3][0] - way[3][1], P[3][1] + way[3][0]) ? 1 : -1;
    this.out = P;
    this.normal = way.map(d => [d[1] * side, -d[0] * side]); // away from the middle
    this.in = P.map((p, i) => [p[0] - this.normal[i][0] * TRACK, p[1] - this.normal[i][1] * TRACK]);
    // how much it turns within 25 m says how high its outer edge is
    let H = P.map((_, i) => { const a = get(way, i - 4), b = get(way, i + 4); return 0.3 + 0.75 * clamp(Math.abs(Math.asin(clamp(a[0] * b[1] - a[1] * b[0], -1, 1))) / 0.75); });
    for (let k = 0; k < 6; k++) H = H.map((h, i) => (get(H, i - 1) + 2 * h + get(H, i + 1)) / 4);
    this.high = H;
    // the steps of grass in the north-east corner: level from the track outwards, each as high as the ground at its far edge
    const spot = q => P.reduce((b, p, i) => (Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(P[b][0] - q[0], P[b][1] - q[1]) ? i : b), 0), a = spot([729, -1423]), e = spot([785, -1348]), long = (e - a + n) % n;
    this.turn = long < n / 2 ? 1 : -1, this.from = a, this.long = this.turn > 0 ? long : n - long;
    this.levels = P.map((p, i) => TERRACE.map(d => C.ground0(p[0] + this.normal[i][0] * d, p[1] + this.normal[i][1] * d)));
    this.bins = new Map();
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, far = this.along(i) > -1 && this.along(i) < this.long + 1 ? TERRACE[3] + 0.5 : LIP + 0.1, q = [this.in[i], this.in[j], ...[i, j].map(k => [P[k][0] + this.normal[k][0] * far, P[k][1] + this.normal[k][1] * far])];
      const x = q.map(v => v[0]), z = q.map(v => v[1]);
      for (let X = Math.floor(Math.min(...x) / 8); X <= Math.floor(Math.max(...x) / 8); X++) for (let Z = Math.floor(Math.min(...z) / 8); Z <= Math.floor(Math.max(...z) / 8); Z++) { const k = X * 4096 + Z; this.bins.has(k) ? this.bins.get(k).push(i) : this.bins.set(k, [i]); }
    }
  }
  // how far along the terraces a section is, in sections; below 0 or over `long`: not there
  along(s) { const v = ((((s - this.from) * this.turn) % this.n) + this.n) % this.n; return v > (this.n + this.long) / 2 ? v - this.n : v; }
  // where a spot is: s in sections round the track, d in metres outside its outer edge (below 0 on it)
  at(x, z) {
    const l = this.bins.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8));
    if (!l) return null;
    for (const i of l) {
      const j = (i + 1) % this.n, a = this.in[i], b = this.in[j], m = this.normal[i], k = this.normal[j], u = m[0] * (z - a[1]) - m[1] * (x - a[0]), v = k[0] * (z - b[1]) - k[1] * (x - b[0]);
      if (u * v > 0) continue;
      const t = u / (u - v || 1), N = [lerp(m[0], k[0], t), lerp(m[1], k[1], t)], d = ((x - lerp(a[0], b[0], t)) * N[0] + (z - lerp(a[1], b[1], t)) * N[1]) / Math.hypot(...N);
      if (d > -0.01 && d < TRACK + TERRACE[3] + 1) return { s: i + t, d: d - TRACK };
    }
    return null;
  }
  mid(list, s, k) { const i = Math.floor(s) % this.n, j = (i + 1) % this.n, t = s - Math.floor(s), v = q => (k === undefined ? list[q] : list[q][k]); return lerp(v(i), v(j), t); }
  // how much higher than the ground a spot is. y: the ground there
  rise(x, z, y) {
    const q = this.at(x, z);
    if (!q) return 0;
    const h = this.mid(this.high, q.s);
    if (q.d <= 0) return h * (1 + q.d / TRACK);
    let up = q.d < LIP ? h * (1 - q.d / LIP) : 0;
    const a = this.along(q.s);
    if (a <= 0 || a >= this.long || q.d > TERRACE[3]) return up;
    // at both ends the steps run out into the slope
    const fade = clamp((Math.min(a, this.long - a) * STEP) / ENDS), k = q.d < TERRACE[0] ? -1 : q.d < TERRACE[1] ? 0 : q.d < TERRACE[2] ? 1 : 2;
    const stair = Math.abs(a - this.long / 2) * STEP < STAIR && k < 2 && q.d > TERRACE[k + 1] - RUN;
    const level = i => (i < 0 ? this.mid(this.levels, q.s, 0) : Math.max(this.mid(this.levels, q.s, i), this.mid(this.levels, q.s, i + 1)));
    if (stair) { const lo = k < 0 ? y : level(k), hi = level(k + 1), n = Math.max(1, Math.round((hi - lo) / 0.16)); return Math.max(up, lerp(lo, hi, Math.ceil(((q.d - TERRACE[k + 1] + RUN) / RUN) * n) / n) - y); }
    return k < 0 ? up : Math.max(up, (level(k) - y) * fade);
  }
  spot(s, d) { s = ((s % this.n) + this.n) % this.n; const i = Math.floor(s), j = (i + 1) % this.n, t = s - i, N = [0, 1].map(k => lerp(this.normal[i][k], this.normal[j][k], t)), l = Math.hypot(...N), r = d + TRACK; return [0, 1].map(k => lerp(this.in[i][k], this.in[j][k], t) + (N[k] / l) * r); }
}

// ---- how wide the ways are, and what they are of. The map's kinds: 7 streets of the park, 8 drives, 11 footways, 12 small paths
const WIDE = { 11: 2.8, 12: 2.4 }, HIDDEN = [6189, 6190, 6198, 6199, 6186, 6414], ALONG = 6461;
// the Rockery: a hill of rocks with the waterfall, which the map's ground has not got, and stone stairs up both sides of it
export const HILL = { x: 420, z: -984, flat: 3.4, foot: 11, up: 2.7 };
export const POND = [[445.6, -999.2], [446.6, -1001.6], [449.4, -1002.4], [452.4, -1001.2], [454.4, -998.8], [454, -996], [451.6, -994.6], [448.6, -995], [446.4, -996.6]];
export const STREAM = [[427.2, -989.8], [431, -993.4], [436, -996.4], [441, -996.6], [447, -998.4]];
const ray = (x, z) => { const l = Math.hypot(x - HILL.x, z - HILL.z), at = r => [HILL.x + ((x - HILL.x) * r) / l, HILL.z + ((z - HILL.z) * r) / l]; return [at(HILL.foot + 0.6), at(HILL.flat - 0.3)]; };
const CLIMBS = [[420.6, -1002.8], [414, -969]]; // where each stair meets a path
export const smooth = t => t * t * (3 - 2 * t);

// Before the map is sorted into squares
export function preston(C) {
  const u = 1 / C.unit, P = C.roadPts, g = (C.parkland = { has: false, paths: new Map(), looks: new Map(), gone: new Set(), stairs: [], hand: {}, lawn: () => false, rise: () => 0, track: () => false, paved: () => false, solid: () => {} });
  const found = {};
  for (let b = 0, i = 0; b < C.buildLen.length; i += C.buildLen[b++]) {
    const x = C.buildPts[i * 2] * u, z = C.buildPts[i * 2 + 1] * u;
    if (!near(x, z)) continue;
    for (const [k, q] of Object.entries(HOUSES)) if (Math.hypot(q[0] - x, q[1] - z) < 0.5) found[k] = b;
    if (GONE.some(q => Math.hypot(q[0] - x, q[1] - z) < 0.5)) C.byHand.add(b), (C.buildLook[b] |= 16);
  }
  if (!('tower' in found)) return;
  g.has = true, g.hand = found;
  for (const b of Object.values(found)) C.byHand.add(b);
  // what else stands in the grounds is low: the tennis club and sheds
  for (let b = 0, i = 0; b < C.buildLen.length; i += C.buildLen[b++]) if (!C.byHand.has(b) && inside(MANOR, C.buildPts[i * 2] * u, C.buildPts[i * 2 + 1] * u)) C.buildTall[b] = Math.min(C.buildTall[b], 7);
  for (const k of ['shelter']) if (k in found) C.buildLook[found[k]] |= 16; // open in front, so its walls are given below

  // ---- paths
  // the footway along the grandstand ran along its wall in the map: 1.3 m towards the track
  for (let r = 0, i = 0; r < C.roadLen.length; i += C.roadLen[r++]) if (r === ALONG) { for (let j = i; j < i + C.roadLen[r]; j++) { const x = P[j * 2] * u, z = P[j * 2 + 1] * u; if (x > 600 && x < 632 && z > -1326 && z < -1274) (P[j * 2] = Math.round((x + 1.5) * C.unit)), (P[j * 2 + 1] = Math.round((z - 0.5) * C.unit)); } }
  for (let r = 0, i = 0; r < C.roadLen.length; i += C.roadLen[r++]) {
    const kind = C.roadKind[r] & 31, p = Array.from({ length: C.roadLen[r] }, (_, j) => [P[(i + j) * 2] * u, P[(i + j) * 2 + 1] * u]), m = p[p.length >> 1];
    if ((kind !== 7 && kind !== 8 && kind !== 11 && kind !== 12) || !p.some(q => near(...q)) || !(within(...m) || within((m[0] + p[0][0]) / 2, (m[1] + p[0][1]) / 2)) || C.roadBike[r] > 31) continue;
    const rock = inside(ROCKERY, ...m), rose = inside(ROSES, ...m), wall = inside(WALLED, ...m) || away(closed(WALLED), ...m) < 1, foot = kind > 8;
    const wide = r === ALONG ? 1.6 : !foot ? C.roadWide[r] / 10 : rock ? 1.8 : wall ? 1.4 : rose ? 2.2 : WIDE[kind];
    g.paths.set(r, { p, wide, foot }), g.looks.set(r, rock || wall ? 'stone' : rose ? 'buff' : foot ? 'path' : 'tar');
    if (foot) C.roadWide[r] = Math.round(wide * 10);
  }
  for (const [r, q] of g.paths) if (HIDDEN.includes(r) && q.foot) g.gone.add(r);
  const top = C.ground0(HILL.x, HILL.z) + HILL.up;
  g.more = CLIMBS.map(q => { const [a, b] = ray(...q); g.stairs.push([...a, ...b, 1.1, C.ground0(...a), top]); return { p: [q, a], wide: 1.8, foot: true }; });
  g.hill = (x, z, y) => { const e = Math.hypot(x - HILL.x, z - HILL.z); return e < HILL.foot ? (top - y) * smooth(clamp((HILL.foot - e) / (HILL.foot - HILL.flat))) : 0; };
  // pieces of path by squares of 8 m, so that asking how far the nearest one is costs little
  const cells = new Map(), put = (k, v) => (cells.has(k) ? cells.get(k).push(v) : cells.set(k, [v]));
  for (const [r, { p, wide, foot }] of [...g.paths, ...g.more.map(q => [-1, q])]) {
    if (g.gone.has(r)) continue;
    for (let j = 0; j + 1 < p.length; j++) { const [a, b] = p[j], [c, d] = p[j + 1], m = wide / 2 + 3; for (let X = Math.floor((Math.min(a, c) - m) / 8); X <= Math.floor((Math.max(a, c) + m) / 8); X++) for (let Z = Math.floor((Math.min(b, d) - m) / 8); Z <= Math.floor((Math.max(b, d) + m) / 8); Z++) put(X * 4096 + Z, [a, b, c, d, wide / 2, foot ? 0 : 1]); }
  }
  // how far a spot is outside the nearest path: below 0 on it, and never over 3. room: how much more a drive is given than a footway
  const gap = (g.gap = (x, z, room = 0) => { let d = 3; for (const [a, b, c, e, w, drive] of cells.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)) || []) { const X = c - a, Z = e - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1)); d = Math.min(d, Math.hypot(x - a - X * t, z - b - Z * t) - w - drive * room); } return d; });
  const courts = COURTS.filter(c => c[0] !== 'bowls' && c[0] !== 'nets').map(c => c[1]), court = (x, z) => courts.find(q => Math.abs(q[0][0] - x) < 40 && Math.abs(q[0][1] - z) < 40 && inside(q, x, z));
  const velo = (g.velo = new Velodrome(C));
  g.lawn = within, g.yard = YARD;
  g.track = (x, z) => { if (x < 585 || x > 805 || z < -1432 || z > -1230) return false; const q = velo.at(x, z); return !!q && q.d < 0; };
  g.court = court;
  g.paved = (x, z) => near(x, z) && (gap(x, z) < 0.1 || (x > 700 && !!court(x, z)) || Math.hypot(x - TOWER[0], z - TOWER[1]) < 6.5 || Math.hypot(x - ROUND[0], z - ROUND[1]) < 7);
  g.rise = (x, z, y) => {
    if (!near(x, z)) return 0;
    if (z < -1230 && x > 585) return x < 806 && z > -1445 ? velo.rise(x, z, y) : 0;
    if (x > 435 || z > -970 || z < -998) return 0;
    for (const q of g.stairs) { const t = onStair(q, x, z), n = Math.round((q[6] - q[5]) / 0.17); if (t !== null) return lerp(q[5], q[6], Math.min(1, (Math.floor(t * n) + 1) / n)) - y; }
    return g.hill(x, z, y);
  };

  // ---- the ground is grass, and the trees: each its kind, none on a path, a court, the track or in a building
  for (let j = Math.floor((-1450 - C.z0) / C.cell); j < (-606 - C.z0) / C.cell; j++) for (let i = Math.floor((372 - C.x0) / C.cell); i < (1000 - C.x0) / C.cell; i++) if (within(C.x0 + i * C.cell, C.z0 + j * C.cell)) C.cover[j * C.nx + i] = 2;
  const blocks = [], SORTS = [5, 6, 11, 11, 10, 9, 13, 12, 6, 14]; // the untold ones: what the park has most of
  for (let b = 0, i = 0; b < C.buildLen.length; i += C.buildLen[b++]) { const p = Array.from({ length: C.buildLen[b] }, (_, j) => [C.buildPts[(i + j) * 2] * u, C.buildPts[(i + j) * 2 + 1] * u]); if (near(...p[0])) blocks.push(p); }
  const bad = (x, z) => { const q = velo.at(x, z); return gap(x, z) < 0.55 || (q && (q.d < 1.2 || (velo.along(q.s) > 0 && velo.along(q.s) < velo.long && q.d < TERRACE[2] + 2.5))) || COURTS.some(c => inside(c[1], x, z) || away(closed(c[1]), x, z) < 1) || inside(PLAY, x, z) || Math.hypot(x - HILL.x, z - HILL.z) < HILL.foot + 0.6 || inside(POND, x, z) || away(STREAM, x, z) < 1.4 || away(closed(POND), x, z) < 1 || Math.hypot(x - TOWER[0], z - TOWER[1]) < 8 || Math.hypot(x - ROUND[0], z - ROUND[1]) < 8 || blocks.some(p => Math.abs(p[0][0] - x) < 60 && Math.abs(p[0][1] - z) < 60 && (inside(p, x, z) || away(closed(p), x, z) < 1.2)); };
  g.moved = g.lost = 0;
  for (let i = 0; i < C.trees.length; i += 2) {
    let x = C.trees[i] * u, z = C.trees[i + 1] * u;
    if (!within(x, z)) continue;
    if (!(C.treeKind[i / 2] & 31)) C.treeKind[i / 2] = (C.treeKind[i / 2] >> 5 || 2 + mix(i + 3, 3)) * 32 + SORTS[mix(i * 5 + 1, SORTS.length)];
    const X = x, Z = z;
    for (let k = 0; k < 40 && bad(x, z); k++) (x = X + Math.cos(k * 2.4) * k * 0.1), (z = Z + Math.sin(k * 2.4) * k * 0.1);
    if (bad(x, z)) { C.trees[i] = C.trees[i + 1] = -32000, g.lost++; continue; }
    if (x !== X) (C.trees[i] = Math.round(x * C.unit)), (C.trees[i + 1] = Math.round(z * C.unit)), g.moved++;
  }
}
// how far up a stair a spot is, from 0 to 1, or null beside it
export const onStair = ([a, b, c, d, w], x, z) => { const X = c - a, Z = d - b, l = Math.hypot(X, Z), s = ((x - a) * X + (z - b) * Z) / l / l; return s < 0 || s > 1 || Math.abs((x - a) * Z - (z - b) * X) / l > w ? null : s; };

// After it: what stops a car, and which lines of the map are drawn by hand
export const THICK = { rail: 0.05, bow: 0.05, mesh: 0.05, hedge: 0.45, 'low hedge': 0.35, flint: 0.2, brick: 0.2, stone: 0.2, wood: 0.06 };
export function prestonWalls(C) {
  const g = C.parkland, u = 1 / C.unit;
  if (!g.has) return;
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    const p = Array.from({ length: C.lineLen[l] }, (_, j) => [C.linePts[(i + j) * 2] * u, C.linePts[(i + j) * 2 + 1] * u]);
    if (!near(...p[0]) || C.lineKind[l] > 4) continue;
    // those on the outer line belong to the streets round the park (parkroads.js)
    if (FENCES.some(([, q]) => p.every(v => away(q, ...v) < 0.6))) C.goneLines.add(l);
  }
  // fences and hedges stop where a path goes through, and at gates
  g.fences = [];
  const foot = g.velo.spot(g.velo.from + (g.velo.turn * g.velo.long) / 2, 0), stair = [15, 16, 17, 18, 19, 20, 21, 22].map(d => g.velo.spot(g.velo.from + (g.velo.turn * g.velo.long) / 2, d)).sort((a, b) => Math.min(...FENCES.filter(f => f[0] === 'hedge').map(f => away(f[1], ...a))) - Math.min(...FENCES.filter(f => f[0] === 'hedge').map(f => away(f[1], ...b))))[0]; // the hedge is open where the grass stair comes up
  for (const [kind, p] of FENCES) {
    const on = g.velo.at(...p[0]), velo = !!on && Math.abs(on.d) < 1;
    const wide = THICK[kind] + (kind.includes('hedge') ? 0.25 : 0.12), open = (x, z) => (velo ? g.gap(x, z) < -0.35 || Math.hypot(x - foot[0], z - foot[1]) < 1.7 : g.gap(x, z, 0.8) < wide) || Math.hypot(x - stair[0], z - stair[1]) < 2 || GATES.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.35) || (kind.includes('hedge') && g.court(x, z));
    let run = [];
    const end = () => { if (run.length > 1 && Math.hypot(run.at(-1)[0] - run[0][0], run.at(-1)[1] - run[0][1]) > 0.5) g.fences.push([kind, run]); run = []; };
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3));
      for (let k = i ? 1 : 0; k <= n; k++) {
        const q = [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)];
        if (open(...q)) { end(); continue; }
        // only the corners stay
        if (run.length > 1) { const [o, m] = run.slice(-2); if (Math.abs((m[0] - o[0]) * (q[1] - o[1]) - (m[1] - o[1]) * (q[0] - o[0])) < 0.02 * Math.hypot(q[0] - o[0], q[1] - o[1])) run.pop(); }
        run.push(q);
      }
    }
    end();
  }
  const cells = new Map(), walls = (g.walls = []);
  const wall = (a, b, w, from = -1e9, to = 1e9) => { const v = [...a, ...b, w, from, to], m = w + 2.5; walls.push(v); for (let X = Math.floor((Math.min(a[0], b[0]) - m) / 16); X <= Math.floor((Math.max(a[0], b[0]) + m) / 16); X++) for (let Z = Math.floor((Math.min(a[1], b[1]) - m) / 16); Z <= Math.floor((Math.max(a[1], b[1]) + m) / 16); Z++) { const k = X * 4096 + Z; cells.has(k) ? cells.get(k).push(v) : cells.set(k, [v]); } };
  g.wall = wall;
  g.solid = (x, z, r, hit, y = null) => {
    for (const [a, b, c, d, w, from, to] of cells.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16)) || []) {
      if ((y ?? from) < from || (y ?? to) > to) continue;
      const X = c - a, Z = d - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1)), nx = x - a - X * t, nz = z - b - Z * t, e = Math.hypot(nx, nz);
      if (e < r + w && e > 1e-6) hit(nx / e, nz / e, r + w - e);
    }
  };
  for (const [kind, p] of g.fences) for (let i = 0; i + 1 < p.length; i++) wall(p[i], p[i + 1], THICK[kind]);
  // nobody rides up the front of a grass step, but down it goes
  const v = g.velo;
  for (let k = 0; k < 3; k++) for (let a = 0; a < v.long; a++) {
    const m = (a + 0.5 - v.long / 2) * STEP, s = v.from + v.turn * a, y = Math.max(v.levels[(s + v.n) % v.n][k], v.levels[(s + v.n) % v.n][k + 1]);
    if (k < 3 && Math.abs(m) < STAIR + STEP * 0.75) continue;
    if ((Math.min(a, v.long - a - 1) * STEP) / ENDS < 0.75 || y - v.levels[(s + v.n) % v.n][k] < 0.45) continue;
    wall(v.spot(s, TERRACE[k] + 0.1), v.spot(s + v.turn, TERRACE[k] + 0.1), 0.05, -1e9, y - 0.2);
  }
  for (const [a, d] of [[-1, 1], [1, 1]]) for (let k = 0; k < 3; k++) { const s = v.from + v.turn * (v.long / 2 + (a * (STAIR + 0.15)) / STEP); g.rails = [...(g.rails || []), [v.spot(s, TERRACE[k] - RUN), v.spot(s, TERRACE[k])]]; }

  // ---- things that stand about: each moved off the path if it has to
  const off = (x, z, h, r) => { const a = (h * Math.PI) / 180; for (let k = 0; k < 30 && g.gap(x, z) < r; k++) (x -= Math.sin(a) * 0.12), (z += Math.cos(a) * 0.12); return [x, z]; };
  g.seats = SEATS.map(([x, z, h]) => [...off(x, z, h, 0.6), h]).filter(([x, z]) => g.gap(x, z) > 0.4 && !g.track(x, z));
  for (const [x, z, h] of g.seats) { const a = (h * Math.PI) / 180, d = [Math.cos(a) * 0.75, Math.sin(a) * 0.75]; wall([x - d[0], z - d[1]], [x + d[0], z + d[1]], 0.25); }
  g.bins = BINS.map(([x, z]) => { for (let k = 0; k < 40 && g.gap(x, z) < 0.5; k++) (x += Math.cos(k * 2.4) * k * 0.08), (z += Math.sin(k * 2.4) * k * 0.08); return [x, z]; }).filter(q => g.gap(...q) > 0.4);
  for (const [x, z] of g.bins) C.post(x, z, 0.3);
  // the round stone columns south of the Rotunda, where no path goes through
  g.columns = [];
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.28319, x = ROUND[0] + Math.sin(a) * 8.4, z = ROUND[1] + Math.cos(a) * 8.4; if (g.gap(x, z) > 0.6 && !C.indoors(x, z)) g.columns.push([x, z]), C.post(x, z, 0.28); }
  // the Rockery's shelter has a wall at its back only
  for (let i = 0; i < 10; i++) if (Math.sin(i * 0.62832 + 0.314) < 0.35) { const at = a => [427.8 + 0.9285 * Math.sin(a) * 5.6 - 0.3714 * Math.cos(a) * 5.6, -1014.6 + 0.3714 * Math.sin(a) * 5.6 + 0.9285 * Math.cos(a) * 5.6]; wall(at(i * 0.62832), at((i + 1) * 0.62832), 0.2); }
  // wooden posts along the grass. Set wider apart than the real ones, so that a car gets between two of them
  g.stakes = [];
  for (const p of STAKES) { let left = 1; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = left; for (; t < l; t += 3.4) { const q = [lerp(a[0], b[0], t / l), lerp(a[1], b[1], t / l)]; if (g.gap(...q) > 0.35) g.stakes.push(q); } left = t - l; } }
  for (const [x, z] of g.stakes) C.post(x, z, 0.09);
}
