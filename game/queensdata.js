// Queen's Park: what of it the car and the tests need to know. Which paths there are and how wide, the pond that you can wade through, the
// two gateways that the road goes under, what stops a car, the trees, and which buildings are drawn by hand. The outlines are in queensmap.js.
// No drawing in this file: queenspark.js does that. The roads round the park are in queensroads.js and queensedge.js.
import { away, inside } from './pavgardendata.js';
import { ARCHES, BINS, COURTS, DECK, FENCES, FOUNTAIN, GATES, ISLAND, LOW_COURTS, PARK, PLAY, POND, SEATS, STONES, STREAM, TOWER, YOUNG } from './queensmap.js';
export { away, inside };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, closed = p => [...p, p[0]];
const mix = (h, n) => { h = Math.imul(h ^ (h >>> 15), 2654435761); h ^= h >>> 13; return ((h = Math.imul(h, 1597334677)) >>> 0) % n; };

export const near = (x, z) => x > 2005 && x < 2400 && z > 528 && z < 880;
export const WATER = 42.88, DEEP = 0.42, BOARDS = 0.3; // how high the water stands, how far a wheel goes down in it, and how high the deck is above it
// buildings drawn by hand, each by a corner of its outline
export const HOUSES = { egremont: [2016.8, 818.4], street: [2119.8, 863.6], toilets: [2135.4, 744.2], cafe: [2130.2, 760.4], fountain: [2252.8, 641.6], tower: [2306.4, 726.2], club: [2376.4, 655.2] };
// a gateway from its middle outwards, in metres along its front: half the way through, then a pillar, a small way through (wider than the real one, so that a bike fits), a pillar
export const GATE = { road: 2.75, in: 3.75, out: 6.15, end: 6.9, deep: 1.35, thin: 0.85 };
const LANES = [9021]; // the way of flat stones
export const PATHS = 2.8;

// Before the map is sorted into squares
export function queens(C) {
  const u = 1 / C.unit, P = C.roadPts, g = (C.queens = { has: false, red: new Set(), paths: new Map(), hand: {}, lawn: () => false, rise: () => 0, paved: () => false, solid: () => {} });
  const found = {}, blocks = [];
  for (let b = 0, i = 0; b < C.buildLen.length; i += C.buildLen[b++]) {
    const p = Array.from({ length: C.buildLen[b] }, (_, j) => [C.buildPts[(i + j) * 2] * u, C.buildPts[(i + j) * 2 + 1] * u]);
    if (!near(...p[0])) continue;
    blocks.push(p);
    for (const [k, q] of Object.entries(HOUSES)) if (p.some(v => Math.hypot(q[0] - v[0], q[1] - v[1]) < 0.5)) found[k] = b;
  }
  if (!('egremont' in found) || !('tower' in found)) return;
  g.has = true, g.hand = found;
  for (const b of Object.values(found)) C.byHand.add(b);
  for (const k of ['egremont', 'street', 'cafe', 'fountain']) if (k in found) C.buildLook[found[k]] |= 16; // their walls are given below
  const lawn = (g.lawn = (x, z) => near(x, z) && inside(PARK, x, z)), isle = (x, z) => inside(ISLAND, x, z), pond = (x, z) => x > 2146 && x < 2218 && z > 710 && z < 817 && inside(POND, x, z);
  g.pond = pond;

  // ---- the bed of the pond is lower than the map has it, and its lowest bank as high as the water
  const ring = closed(POND);
  for (let j = Math.ceil((695 - C.z0) / C.cell); C.z0 + j * C.cell < 830; j++) for (let i = Math.ceil((2130 - C.x0) / C.cell); C.x0 + i * C.cell < 2235; i++) {
    const x = C.x0 + i * C.cell, z = C.z0 + j * C.cell, k = j * C.nx + i;
    if (pond(x, z)) C.high[k] = Math.min(C.high[k], WATER - 0.6);
    else if (away(ring, x, z) < 11.5) C.high[k] = Math.max(C.high[k], WATER + 0.12);
  }

  // ---- the pavements of the roads round it are of red-brown tar
  for (let r = 0; r < C.roadLen.length; r++) if (/^(West Drive|East Drive|South Avenue)$/.test(C.names[C.roadName[r]]) && near(P[C.roadAt[r] * 2] * u, P[C.roadAt[r] * 2 + 1] * u)) g.red.add(r);

  // ---- paths
  for (let r = 0, i = 0; r < C.roadLen.length; i += C.roadLen[r++]) {
    const kind = C.roadKind[r] & 31, p = Array.from({ length: C.roadLen[r] }, (_, j) => [P[(i + j) * 2] * u, P[(i + j) * 2 + 1] * u]);
    if ((kind !== 11 && kind !== 12) || !near(...p[0]) || p.filter(q => lawn(...q)).length < p.length * 0.6) continue;
    const stone = LANES.includes(r), wide = stone ? 2 : PATHS;
    g.paths.set(r, { p, wide }), C.parkland.looks.set(r, stone ? 'stone' : 'path'), (C.roadWide[r] = Math.round(wide * 10));
  }
  const cells = new Map(), put = (k, v) => (cells.has(k) ? cells.get(k).push(v) : cells.set(k, [v]));
  for (const { p, wide } of [...g.paths.values(), { p: STONES, wide: 2 }]) for (let j = 0; j + 1 < p.length; j++) { const [a, b] = p[j], [c, d] = p[j + 1], m = wide / 2 + 3; for (let X = Math.floor((Math.min(a, c) - m) / 8); X <= Math.floor((Math.max(a, c) + m) / 8); X++) for (let Z = Math.floor((Math.min(b, d) - m) / 8); Z <= Math.floor((Math.max(b, d) + m) / 8); Z++) put(X * 4096 + Z, [a, b, c, d, wide / 2]); }
  // how far a spot is outside the nearest path: below 0 on it, and never over 3
  const gap = (g.gap = (x, z) => { let d = 3; for (const [a, b, c, e, w] of cells.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)) || []) { const X = c - a, Z = e - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1)); d = Math.min(d, Math.hypot(x - a - X * t, z - b - Z * t) - w); } return d; });
  const courts = [...COURTS, ...LOW_COURTS];
  g.paved = (x, z) => near(x, z) && (gap(x, z) < 0.1 || courts.some(q => inside(q, x, z)) || inside(DECK, x, z));
  // how much higher than the map's ground: the deck, the island, and never deeper in the water than a wheel can take
  const shore = closed(ISLAND);
  g.isle = (x, z) => WATER - 0.4 + 0.95 * clamp(away(shore, x, z) / 1.6);
  g.rise = (x, z, y) => {
    if (z > 636 && z < 643 && x > 2247 && x < 2254) { const e = Math.hypot(x - FOUNTAIN[0], z - FOUNTAIN[1]); return e > 2.9 ? 0 : Math.max(0, C.ground0(...FOUNTAIN) + (e > 2.5 ? 0.18 : e > 2.1 ? 0.36 : 0.54) - y); } // its round steps
    if (x < 2146 || x > 2218 || z < 710 || z > 817) return 0;
    if (inside(DECK, x, z)) return Math.max(0, WATER + BOARDS - y);
    if (!pond(x, z)) return 0;
    return Math.max(0, (isle(x, z) ? g.isle(x, z) : WATER - DEEP) - y);
  };

  // ---- the ground is grass, and the trees: none on a path, a court, in the water or in a building
  for (let j = Math.floor((528 - C.z0) / C.cell); j < (880 - C.z0) / C.cell; j++) for (let i = Math.floor((2005 - C.x0) / C.cell); i < (2400 - C.x0) / C.cell; i++) if (lawn(C.x0 + i * C.cell, C.z0 + j * C.cell)) C.cover[j * C.nx + i] = 2;
  for (const [a, b, r] of [[2012, 838, 15], [2117, 876, 14]]) for (let j = Math.floor((b - r - C.z0) / C.cell); j <= (b + r - C.z0) / C.cell; j++) for (let i = Math.floor((a - r - C.x0) / C.cell); i <= (a + r - C.x0) / C.cell; i++) if (!C.cover[j * C.nx + i] && Math.hypot(C.x0 + i * C.cell - a, C.z0 + j * C.cell - b) < r) C.cover[j * C.nx + i] = 1; // the street corners before both gateways are paved, not grass
  const SORTS = [5, 6, 11, 11, 10, 9, 13, 12, 6, 14], fields = [[2350, 573, 2385, 647], [2248, 730, 2306, 802]];
  const bad = (x, z) => gap(x, z) < 0.9 || (pond(x, z) && !(isle(x, z) && away(shore, x, z) > 1)) || (!isle(x, z) && away(ring, x, z) < 0.8) || inside(PLAY, x, z) || away(STREAM, x, z) < 1.3
    || fields.some(([a, b, c, d]) => x > a && x < c && z > b && z < d && FENCES.some(f => f[0] === 'mesh' && f[1].length > 4 && (inside(f[1], x, z) || away(f[1], x, z) < 0.8)))
    || Math.hypot(x - TOWER[0], z - TOWER[1]) < 6 || Math.hypot(x - FOUNTAIN[0], z - FOUNTAIN[1]) < 5.5 || blocks.some(p => Math.abs(p[0][0] - x) < 40 && Math.abs(p[0][1] - z) < 40 && (inside(p, x, z) || away(closed(p), x, z) < 1.2));
  g.moved = g.lost = 0;
  for (let i = 0; i < C.trees.length; i += 2) {
    let x = C.trees[i] * u, z = C.trees[i + 1] * u;
    const gate = ARCHES.some(q => Math.hypot(q.x - x, q.z - z) < 9);
    if (!lawn(x, z) && !gate) continue;
    if (!(C.treeKind[i / 2] & 31)) C.treeKind[i / 2] = (C.treeKind[i / 2] >> 5 || 2 + mix(i + 3, 3)) * 32 + SORTS[mix(i * 5 + 1, SORTS.length)];
    const X = x, Z = z;
    for (let k = 0; k < 50 && bad(x, z); k++) (x = X + Math.cos(k * 2.4) * k * 0.1), (z = Z + Math.sin(k * 2.4) * k * 0.1);
    if (bad(x, z)) { C.trees[i] = C.trees[i + 1] = -32000, g.lost++; continue; }
    if (x !== X) (C.trees[i] = Math.round(x * C.unit)), (C.trees[i + 1] = Math.round(z * C.unit)), g.moved++;
  }
}

// After it: what stops a car, and which lines of the map are drawn by hand
export const THICK = { rail: 0.05, bow: 0.05, mesh: 0.05 };
export const place = (q, s, t) => [q.x + q.d[0] * s - q.d[1] * t, q.z + q.d[1] * s + q.d[0] * t];
export function queensWalls(C) {
  const g = C.queens, u = 1 / C.unit;
  if (!g.has) return;
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    const p = Array.from({ length: C.lineLen[l] }, (_, j) => [C.linePts[(i + j) * 2] * u, C.linePts[(i + j) * 2 + 1] * u]);
    if (near(...p[0]) && C.lineKind[l] < 5 && p.every(v => g.lawn(...v)) && FENCES.some(([, q]) => p.every(v => away(q, ...v) < 0.8))) C.goneLines.add(l);
  }
  // fences stop where a path goes through, and at gates
  g.fences = [];
  for (const [kind, p] of FENCES) {
    const open = (x, z) => g.gap(x, z) < 0.65 || GATES.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.5);
    let run = [];
    const end = () => { if (run.length > 1 && Math.hypot(run.at(-1)[0] - run[0][0], run.at(-1)[1] - run[0][1]) > 0.5) g.fences.push([kind, run]); run = []; };
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3));
      for (let k = i ? 1 : 0; k <= n; k++) {
        const q = [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)];
        if (open(...q)) { end(); continue; }
        if (run.length > 1) { const [o, m] = run.slice(-2); if (Math.abs((m[0] - o[0]) * (q[1] - o[1]) - (m[1] - o[1]) * (q[0] - o[0])) < 0.02 * Math.hypot(q[0] - o[0], q[1] - o[1])) run.pop(); }
        run.push(q);
      }
    }
    end();
  }
  const cells = new Map(), walls = (g.walls = []);
  const wall = (g.wall = (a, b, w) => { const v = [...a, ...b, w], m = w + 2.5; walls.push(v); for (let X = Math.floor((Math.min(a[0], b[0]) - m) / 16); X <= Math.floor((Math.max(a[0], b[0]) + m) / 16); X++) for (let Z = Math.floor((Math.min(a[1], b[1]) - m) / 16); Z <= Math.floor((Math.max(a[1], b[1]) + m) / 16); Z++) { const k = X * 4096 + Z; cells.has(k) ? cells.get(k).push(v) : cells.set(k, [v]); } });
  g.solid = (x, z, r, hit) => {
    for (const [a, b, c, d, w] of cells.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16)) || []) {
      const X = c - a, Z = d - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1)), nx = x - a - X * t, nz = z - b - Z * t, e = Math.hypot(nx, nz);
      if (e < r + w && e > 1e-6) hit(nx / e, nz / e, r + w - e);
    }
  };
  for (const [kind, p] of g.fences) for (let i = 0; i + 1 < p.length; i++) wall(p[i], p[i + 1], THICK[kind]);
  // the pillars of the gateways; between them you ride through
  for (const q of ARCHES) for (const s of [-1, 1]) for (const [a, b, deep] of [[GATE.road, GATE.in, GATE.deep], [GATE.out, GATE.end, GATE.thin]]) { const c = [[a, -deep], [b, -deep], [b, deep], [a, deep]].map(([v, t]) => place(q, v * s, t)); c.forEach((v, i) => wall(v, c[(i + 1) % 4], 0.04)); }
  // the drinking fountain on its steps, and the café
  { const [x, z] = FOUNTAIN, c = [[-1.35, -1.35], [1.35, -1.35], [1.35, 1.35], [-1.35, 1.35]].map(([a, b]) => [x + a * 0.96 + b * 0.28, z - a * 0.28 + b * 0.96]); c.forEach((v, i) => wall(v, c[(i + 1) % 4], 0.05)); }
  if ('cafe' in g.hand) { const s = C.buildAt[g.hand.cafe], p = Array.from({ length: C.buildLen[g.hand.cafe] }, (_, j) => [C.buildPts[(s + j) * 2] * u, C.buildPts[(s + j) * 2 + 1] * u]); p.forEach((v, i) => wall(v, p[(i + 1) % p.length], 0.1)); }

  // ---- things that stand about: each moved off the path if it has to
  const off = (x, z, h, r) => { const a = (h * Math.PI) / 180; for (let k = 0; k < 30 && g.gap(x, z) < r; k++) (x -= Math.sin(a) * 0.12), (z += Math.cos(a) * 0.12); return [x, z]; }, dry = (x, z) => !g.pond(x, z);
  g.seats = SEATS.map(([x, z, h]) => [...off(x, z, h, 0.95), h]).filter(([x, z]) => g.gap(x, z) > 0.8 && dry(x, z));
  for (const [x, z, h] of g.seats) { const a = (h * Math.PI) / 180, d = [Math.cos(a) * 0.75, Math.sin(a) * 0.75]; wall([x - d[0], z - d[1]], [x + d[0], z + d[1]], 0.25); }
  g.bins = BINS.map(([x, z]) => { for (let k = 0; k < 40 && g.gap(x, z) < 0.95; k++) (x += Math.cos(k * 2.4) * k * 0.08), (z += Math.sin(k * 2.4) * k * 0.08); return [x, z]; }).filter(q => g.gap(...q) > 0.85 && dry(...q));
  for (const [x, z] of g.bins) C.post(x, z, 0.3);
  g.young = YOUNG.filter(q => g.gap(...q) > 0.9);
  for (const [x, z] of g.young) C.post(x, z, 0.12);
  // lamps along the paths, dark green, set back from the edge
  g.lamps = [];
  for (const { p } of g.paths.values()) { let left = 9; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = left; for (; t < l; t += 30) for (const s of [1, -1]) { const q = [a[0] + ((b[0] - a[0]) * t) / l - ((b[1] - a[1]) / l) * 2.5 * s, a[1] + ((b[1] - a[1]) * t) / l + ((b[0] - a[0]) / l) * 2.5 * s]; if (g.gap(...q) > 0.9 && dry(...q) && !g.lamps.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 24) && !C.indoors(...q) && !(walls.some(w => away([[w[0], w[1]], [w[2], w[3]]], ...q) < 0.5))) { g.lamps.push(q); break; } } left = t - l; } }
  for (const [x, z] of g.lamps) C.post(x, z, 0.1);
}
