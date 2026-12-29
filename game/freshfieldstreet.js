// What stands on Freshfield Road, Montague Street and Montague Place and is painted on them: front walls and hedges, the long flint wall of the old
// hospital, the fence by the wood, yard walls, lamps, wooden poles, yellow lines, words, and the cars parked nose to the houses under the
// trees. Seen in photographs of August 2024. Only where things are: parkedgedraw.js, londondraw.js and freshdraw.js draw them.
import { mix } from './city.js';
import { MARK } from './freshfield.js';

const RED = '#a0604c', LOOK = {
  low: { b: RED, h: 0.85, cope: '#8f5a48', piers: 4.5 }, white: { b: RED, h: 0.95, cope: '#ecebe4', piers: 4 }, hedged: { b: RED, h: 0.8, cope: '#8f5a48', piers: 4.5, hedge: 1.7 }, green: { b: RED, h: 0.5, piers: 0, hedge: 2.1 },
  chalk: { c: '#ece9e0', h: 1, cope: '#ecebe4', piers: 3.6 }, chalky: { c: '#ece9e0', h: 0.95, cope: '#ecebe4', piers: 4, hedge: 1.7 }, cream: { c: '#e8dcc0', h: 1.05, cope: '#ecebe4', piers: 3.4 }, bars: { b: RED, h: 0.6, cope: '#ecebe4', piers: 3.4, bars: 0.9 }, picket: { boards: '#d8d3c4', h: 1, piers: 0 },
  hedge: { hedge: 1.5 }, tall: { hedge: 3.4, deep: 0.8 }, fence: { boards: '#8b7359', h: 1.6, piers: 0 }, green6: { boards: '#5f7f5c', h: 1.8, piers: 0 }, rail: { rails: 0.75 }, spikes: { c: '#b4afa2', h: 0.3, cope: '#c4bfb2', piers: 0, bars: 1.2 },
  // along the road. solid: it stops a car
  flints: { c: '#cbc4b4', flint: 1, h: 3.1, cope: '#a58d78', piers: 0, solid: 1 }, wood: { boards: '#9c8f78', h: 1.9, piers: 0, hedge: 3.2, deep: 1, back: 1.7, solid: 1 }, course: { rails: 1.15 },
  // the yards behind St George's Terrace
  yardFlint: { c: '#aaa396', flint: 1, h: 2.6, cope: '#8f5a48', piers: 0, solid: 1 }, yardBrick: { b: '#8f5a48', h: 2.7, cope: '#8a857a', piers: 0, solid: 1 }, yardPlain: { c: '#b9b4a8', h: 2.9, cope: '#a8a398', piers: 0, solid: 1 }, yardWhite: { c: '#e6e4dc', h: 2.5, cope: '#c9c6bc', piers: 0, solid: 1 }, yardDark: { c: '#3a3d42', h: 4.3, cope: '#2c2f34', piers: 0, solid: 1 },
};
// the middle of each road as the map has it: Freshfield Road from Eastern Road up, Montague Place from St George's Road up, Montague Street from Upper Bedford Street
export const WAYS = {
  up: ['Freshfield Road', [[2215.8, 1095.6], [2227.4, 1077.4], [2241, 1051.8], [2257.4, 1024.6], [2264.2, 1010.6], [2274, 988], [2300, 930.4], [2324.8, 874.6], [2335.2, 852.8], [2342, 842.4], [2431.4, 726.8], [2474, 672.2], [2514.4, 621.6], [2628.6, 475.2], [2693.6, 392.6], [2700.8, 385.8], [2713.8, 376.4], [2725, 369.8], [2749.6, 356.6], [2777.2, 345.4], [2805.2, 335.6], [2844, 324.6], [2879, 315.2], [2909.8, 309.2], [2974.4, 300]]],
  top: ['Freshfield Road', [[2994, 282.6], [2998.4, 272.6], [3014.8, 225.8], [3037.2, 158.4], [3088.8, 10.8], [3115.6, -62.8], [3124, -81.2], [3121.4, -99.6]]],
  place: ['Montague Place', [[2292.6, 1282.6], [2303.4, 1255.4], [2310.8, 1239.6], [2326.4, 1203.6], [2331.6, 1190.8], [2351.6, 1145.6]]],
  street: ['Montague Street', [[2165.6, 1210.8], [2250.4, 1238.8], [2303.4, 1255.4]]],
};
const MIDDLE = 3.8; // from the middle of the road to where its pavement begins, about
// a spot on a way: s metres along it, o metres to the right of the middle as you go
export function along(p, s, o = 0) {
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z);
    if (s <= l || i === p.length - 2) return { x: a[0] + (x * s - z * o) / l, z: a[1] + (z * s + x * o) / l, dx: x / l, dz: z / l, n: [-z / l, x / l] };
    s -= l;
  }
}
// how far along a way the spot nearest to x, z is, and how far off
export function where(p, x, z) {
  let best = [1e9, 0], s = 0;
  for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l / l)), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < best[0]) best = [d, s + t * l]; s += l; }
  return best;
}
const long = p => p.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - p[i][0], v[1] - p[i][1]), 0);
// long walls and fences: the way, which side (1 is right as you go), from and to as [x, z] near it, how far from the middle, what
const EDGES = [
  ['up', 1, [2280, 1000], [2415, 766], 8.2, 'wood'], ['up', 1, [2222, 1086], [2256, 1026], 8.6, 'rail'],
  ['top', -1, [3032, 172], [3120, -84], 6.6, 'flints'], ['top', 1, [3018, 214], [3114, -62], 9.4, 'course'],
  ['street', 1, [2182, 1217], [2196, 1222], 6.6, 'yardPlain'], ['street', 1, [2196, 1222], [2204, 1224], 6.4, 'yardDark'], ['street', 1, [2204, 1224], [2222, 1230], 6.2, 'yardFlint'], ['street', 1, [2222, 1230], [2231, 1233], 6.2, 'yardWhite'], ['street', 1, [2231, 1233], [2246, 1238], 6.2, 'yardBrick'], ['street', 1, [2246, 1238], [2255, 1240], 6.2, 'yardPlain'], ['street', 1, [2255, 1240], [2270, 1245], 6.2, 'yardFlint'], ['street', 1, [2270, 1245], [2278, 1248], 6.2, 'yardBrick'],
  ['street', -1, [2230, 1232], [2274, 1246], 5.6, 'bars'],
];
// doors in the yard walls: how far along Montague Street, how wide, colour
const DOORS = [[36, 2.4, '#ecebe6'], [44, 1, '#3f5a48'], [52, 1, '#5a4034'], [59, 2.4, '#ecebe6'], [68, 2.4, '#9a6a4c'], [77, 1, '#2f5f92'], [88, 2.4, '#d8d6ce'], [98, 1, '#5a4034'], [109, 1, '#7a1f2c']];
const BAYS = [[2536, 594], [2960, 302]], PITCH = 3, LEAN = 1.02; // cars stand with their noses to the houses here: from, to, metres for each, how far round
const ALONG = [['street', 34, 128], ['place', 74, 112]]; // the way, from, to: on the left as you go
const LAMPS = [['up', 20, 34, 0.7], ['top', 14, 38, 0.7], ['place', 16, 34, 0.6], ['street', 24, 38, 0.6]], POLES = [['up', -1, 190, 640, 52], ['up', 1, 330, 780, 66], ['up', -1, 660, 900, 48], ['street', 1, 46, 130, 38]];
const WORDS = [['up', 112, 'SLOW', 1], ['up', 208, 'SLOW', -1], ['up', 430, '20', 1], ['up', 437, '20', -1], ['up', 905, '20', 1], ['up', 912, '20', -1], ['top', 130, 'STOP', 1], ['top', 318, 'STOP', -1]];
const ISLANDS = [[2462, 687.2], [2504, 634.6]], BEACON = [2481, 664];

export function freshStreet(C) {
  const u = 1 / C.unit, E = (C.fresh = { walls: [], lines: [], poles: [], towers: [], zebra: [], drops: [], canopy: null, at: [], cars: [], out: () => 9, by: () => false, bay: () => false, lined: () => false, box: [2120, 3180, -150, 1330] });
  const kerb = (x, z) => C.raise(x, z) > 0.05 && !C.indoors(x, z), W = Object.fromEntries(Object.entries(WAYS).map(([k, [n, p]]) => [k, { n, p, l: long(p) }]));
  const put = (sort, q, more) => E.at.push({ sort, x: q.x, z: q.z, dx: q.dx, dz: q.dz, ...more });
  const mouth = (w, s, side, o = MIDDLE + 1.4) => { const q = along(w.p, s, side * o), r = C.road(q.x, q.z, 9); return !r || r.d < 0.2; }; // a side road opens here
  // ways for people on foot: a wall stays open for each
  const ways = new Map(), key = (x, z) => Math.floor(x / 16) * 4096 + Math.floor(z / 16), P = C.roadPts;
  for (let r = 0; r < C.roadLen.length; r++) if (!C.car(r)) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) {
    const q = [0, 1, 2, 3].map(k => P[i * 2 + k] * u);
    if (Math.min(q[0], q[2]) > E.box[0] && q[0] < E.box[1] && q[1] > E.box[2] && q[1] < E.box[3]) for (let a = Math.floor((Math.min(q[0], q[2]) - 2) / 16); a <= (Math.max(q[0], q[2]) + 2) / 16; a++) for (let b = Math.floor((Math.min(q[1], q[3]) - 2) / 16); b <= (Math.max(q[1], q[3]) + 2) / 16; b++) { const k = a * 4096 + b; ways.get(k)?.push(q) ?? ways.set(k, [q]); }
  }
  const open = ([x, z], [X, Z]) => (C.road(x, z)?.d ?? 9) < 0.9 || (ways.get(key(x, z)) || []).some(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t) < 1.4 && Math.abs(dx * X + dz * Z) < 0.8 * Math.hypot(dx, dz); });
  // a wall with gaps in it, each [middle, width] in metres along it, and open where a road or a path goes through
  const cut = (at, l, gaps, step, look, seed) => {
    const shut = t => !gaps.some(([m, w]) => Math.abs(t - m) < w / 2) && (v => { const w = at(t + 0.3), m = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1; return !C.indoors(...v) && !open(v, [(w[0] - v[0]) / m, (w[1] - v[1]) / m]); })(at(t)), n = Math.ceil(l / 0.4);
    for (let i = 0, s = -1, c = 0; i <= n + 1; i++) {
      const ok = i <= n && shut((l * i) / n);
      if (ok && s < 0) s = i;
      if (ok || s < 0) continue;
      const a = (l * s) / n, b = (l * (i - 1)) / n;
      s = -1;
      if (b - a > 0.6) for (let k = 0, m = Math.ceil((b - a) / step); k < m; k++) {
        const p = at(a + ((b - a) * k) / m), q = at(a + ((b - a) * (k + 1)) / m);
        E.walls.push({ a: p, b: q, look: LOOK[look], name: look, seed: seed * 40 + c++, first: !k, last: k === m - 1 });
        if (LOOK[look].solid) C.barriers.push([...p, ...q, 0.2]);
      }
    }
  };

  // before the houses, about 3 metres in front of them
  const homes = [];
  for (const [b, o] of C.own) {
    if ((o.swept !== MARK && o.beside === undefined) || !o.wall) continue;
    const s = C.buildAt[b], at = k => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u], i = o.beside ?? o.main, A = at(o.keep[i]), B = at(o.keep[(i + 1) % o.keep.length]), l = Math.hypot(B[0] - A[0], B[1] - A[1]), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const k = Object.keys(W).reduce((a, k) => (where(W[k].p, ...m)[0] < where(W[a].p, ...m)[0] ? k : a), 'up'), w = W[k], [d, mid] = where(w.p, ...m), q = along(w.p, mid), side = (m[0] - q.x) * q.n[0] + (m[1] - q.z) * q.n[1] > 0 ? 1 : -1, sA = where(w.p, ...A)[1], sB = where(w.p, ...B)[1];
    homes.push({ b, o, k, w, d, side, l, sA, sB, lo: Math.min(sA, sB), hi: Math.max(sA, sB) });
  }
  const paves = [];
  for (const h of homes) {
    // up to half way to the next house, if that is near
    const next = homes.filter(g => g !== h && g.k === h.k && g.side === h.side), gap = j => Math.min(1.6, ...next.map(g => (j ? g.lo - h.hi : h.lo - g.hi)).filter(v => v > -2 && v < 9).map(v => Math.max(0, v / 2)));
    const near = [h, ...next.filter(g => Math.abs(g.lo - h.lo) < 22)], off = Math.max(MIDDLE + 2.9, near.reduce((s, g) => s + g.d, 0) / near.length - 3.1), from = h.lo - gap(0), to = h.hi + gap(1), [look, ways] = [h.o.wall].flat();
    const list = ways ?? (h.o.doors?.length ? h.o.doors.map(([f]) => [f, 1.3]) : [[0.5, 1.3]]);
    if (off > h.d - 0.8) continue; // no room for a garden
    paves.push([h.w, h.side, from, to, off]);
    cut(t => { const q = along(h.w.p, from + t, h.side * off); return [q.x, q.z]; }, to - from, list.map(([f, w]) => [h.sA + (h.sB - h.sA) * f - from, w]), 8, look, h.b);
  }
  EDGES.forEach(([k, side, a, b, o, look], j) => {
    const w = W[k], s = where(w.p, ...a)[1], e = where(w.p, ...b)[1];
    cut(t => { const q = along(w.p, s + t, side * o); return [q.x, q.z]; }, e - s, [], 7, look, 9500 + j);
  });
  for (const [s, wide, color] of DOORS) { const q = along(W.street.p, s, 6.05); if (E.walls.some(v => v.look.solid && Math.hypot((v.a[0] + v.b[0]) / 2 - q.x, (v.a[1] + v.b[1]) / 2 - q.z) < 5)) put('yardDoor', q, { wide, color }); }
  // the map's own garden walls close to ours, along these roads, are left out
  C.gonePieces ??= new Set();
  const L = C.linePts, by = new Map(), sq = (x, z) => Math.floor(x / 16) * 4096 + Math.floor(z / 16);
  for (const w of E.walls) { const k = sq((w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2); by.get(k)?.push(w) ?? by.set(k, [w]); }
  const near = (x, z) => [-1, 0, 1].some(i => [-1, 0, 1].some(j => (by.get(sq(x + i * 16, z + j * 16)) || []).some(({ a, b }) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < 4.2; })));
  for (let l = 0; l < C.lineLen.length; l++) {
    if (C.lineKind[l] > 3) continue;
    for (let i = C.lineAt[l]; i + 1 < C.lineAt[l + 1]; i++) {
      const [ax, az, bx, bz] = [0, 1, 2, 3].map(k => L[i * 2 + k] * u), n = Math.hypot(bx - ax, bz - az);
      if (ax < E.box[0] || ax > E.box[1] || az < E.box[2] || az > E.box[3] || n < 0.3) continue;
      if ([0.2, 0.5, 0.8].filter(t => near(ax + (bx - ax) * t, az + (bz - az) * t)).length > 1) C.gonePieces.add(i);
    }
  }

  // cars with their noses to the houses, on tarmac between the trees
  const up = W.up, [from, to] = BAYS.map(p => where(up.p, ...p)[1]), posts = C.posts.filter(p => p[0] > E.box[0] && p[0] < E.box[1] && p[1] > E.box[2] && p[1] < E.box[3] && Object.values(W).some(w => where(w.p, ...p)[0] < 14)), trees = posts, stops = [];
  for (let i = 0; i < C.thingKind.length; i++) if (C.thingKind[i] === 1 || C.thingKind[i] === 3) stops.push([C.things[i * 2] * u, C.things[i * 2 + 1] * u, C.thingKind[i] === 1 ? 11 : 6]);
  const taken = [];
  for (let s = from; s < to; s += PITCH) {
    const q = along(up.p, s, 6.1), tail = along(up.p, s - 1.2, 4.2), nose = along(up.p, s + 1.2, 8), free = [q, tail, nose].every(v => !trees.some(t => Math.hypot(t[0] - v.x, t[1] - v.z) < 1.7));
    if ([-7, -3.5, 0, 3.5, 7].some(e => mouth(up, s + e, 1)) || stops.some(([x, z, r]) => Math.hypot(x - q.x, z - q.z) < r) || !free || C.indoors(nose.x, nose.z)) continue;
    taken.push([s - PITCH / 2, s + PITCH / 2]);
    put('nose', along(up.p, s), { wide: PITCH, lean: 1.2 });
    const id = Math.round(q.x * 7 + q.z * 13), h = Math.atan2(q.dx, -q.dz) + LEAN + (mix(id, 9) - 4) / 120;
    if (mix(id + 3, 10) < 8) E.cars.push({ x: q.x, z: q.z, h: mix(id + 4, 5) ? h : h + Math.PI, sort: mix(id + 1, 10) < 7 ? 0 : 1, tint: (id * 0.618) % 1 });
  }
  // and along the two Montagues, in bays on one side
  for (const [k, a, b] of ALONG) for (let s = a; s < b; s += 5.9) {
    const q = along(W[k].p, s, -(MIDDLE - 0.6)), id = Math.round(q.x * 7 + q.z * 13);
    if ([-6, 0, 6].some(e => mouth(W[k], s + e, -1)) || mix(id, 10) > 7) continue;
    E.cars.push({ x: q.x, z: q.z, h: Math.atan2(q.dx, -q.dz) + (mix(id + 2, 9) - 4) / 300, sort: mix(id + 1, 10) < 6 ? 0 : 1, tint: (id * 0.618) % 1 });
  }
  // tarmac there: no one walks on it, and no other cars stand beside it
  const runs = [];
  for (const [a, b] of taken) runs.length && a - runs.at(-1)[1] < 0.1 ? (runs.at(-1)[1] = b) : runs.push([a, b]);
  const tiles = new Set(), tile = (x, z) => Math.floor(x / 16) * 4096 + Math.floor(z / 16);
  for (const [a, b] of runs) for (let s = a - 9; s < b + 9; s += 4) for (const o of [2, 13]) { const q = along(up.p, s, o); for (const e of [-6, 6]) for (const f of [-6, 6]) tiles.add(tile(q.x + e, q.z + f)); }
  const close = (x, z) => x > 2500 && x < 3000 && z > 270 && z < 640 && tiles.has(tile(x, z));
  // how far a spot is outside the nearest row of bays, less than 0 in one, 9 where there is none near
  const out = (x, z) => {
    if (!close(x, z)) return 9;
    const [d, s] = where(up.p, x, z), q = along(up.p, s);
    if (d > 13 || (x - q.x) * q.n[0] + (z - q.z) * q.n[1] < 0) return 9;
    let o = 9;
    for (const [a, b] of runs) if (s > a - 9 && s < b + 9) o = Math.min(o, Math.max(a - s, s - b, d - 8.6));
    return o;
  };
  C.fresh.by = close, C.fresh.out = out;
  const yellow = (x, z) => x > 2160 && x < 2360 && z > 1000 && z < 1290 && Object.entries(W).some(([k, w]) => { const [d, s] = where(w.p, x, z); return d < 6 && (k !== 'up' || s < 104) && (k !== 'top'); });
  C.fresh.bay = (x, z) => out(x, z) < 0;
  C.fresh.lined = (x, z) => out(x, z) < 0 || yellow(x, z) || (E.islands || []).some(q => Math.hypot(q.x - x, q.z - z) < 9);

  const lamps = [];
  for (let i = 0; i < C.lamps.length; i += 2) { const x = C.lamps[i] * u, z = C.lamps[i + 1] * u; if (x > E.box[0] && x < E.box[1] && z > E.box[2] && z < E.box[3]) lamps.push([x, z]); }
  // slabs from the pavement to the front walls, over the odd bits of grass and grit that the map leaves there
  for (const [w, side, a, b, o] of paves) for (let i = 0, n = Math.ceil((b - a) / 4); i < n; i++) {
    const s0 = a + ((b - a) * i) / n, s1 = a + ((b - a) * (i + 1)) / n, m = along(w.p, (s0 + s1) / 2, side * (MIDDLE + 3)), at = (s, o) => { const q = along(w.p, s, side * o); return [q.x, q.z]; }, inner = C.fresh.bay(m.x, m.z) ? 8.7 : MIDDLE + 1.9;
    if (o - inner > 0.5 && ![s0, s1].some(s => mouth(w, s, side) || mouth(w, s, side, o - 0.5))) put('slabs', along(w.p, (s0 + s1) / 2), { deep: o - inner, p: [at(s0, inner), at(s1, inner), at(s1, o - 0.05), at(s0, o - 0.05)] });
  }
  // lamps, one side and then the other, and wooden poles
  for (const [k, first, step, o] of LAMPS) for (let s = first, j = 0; s < W[k].l - 12; s += step, j++) for (const e of [0, 3, -3, 6, -6]) {
    const side = j % 2 ? 1 : -1, w = W[k], q = along(w.p, s + e, side * (MIDDLE + o));
    if (mouth(w, s + e, side) || !kerb(q.x, q.z) || C.fresh.bay(q.x, q.z) || posts.some(p => Math.hypot(p[0] - q.x, p[1] - q.z) < 1.2) || lamps.some(p => Math.hypot(p[0] - q.x, p[1] - q.z) < 14)) continue;
    put('lamp', q, { side: -side }), C.post(q.x, q.z, 0.1);
    break;
  }
  for (const [k, side, a, b, step] of POLES) for (let s = a; s < b; s += step) { const w = W[k], q = along(w.p, s, side * (MIDDLE + (k === 'street' ? 1.6 : 0.9))); if (!mouth(w, s, side) && kerb(q.x, q.z) && !C.fresh.bay(q.x, q.z) && !E.at.some(p => p.sort === 'lamp' && Math.hypot(p.x - q.x, p.z - q.z) < 7)) E.poles.push([q.x, q.z]), C.post(q.x, q.z, 0.13); }
  // yellow lines: near side roads, at both ends of Freshfield Road, and all along the two Montagues
  for (const k of Object.keys(W)) for (const side of [1, -1]) for (let s = 4; s < W[k].l - 6; s += 4) {
    const w = W[k], m = s + 2, all = k !== 'up' || s < 100;
    if ([s, m, s + 4].some(v => mouth(w, v, side)) || (side < 0 && ALONG.some(([n, a, b]) => n === k && m > a - 4 && m < b + 2)) || (!all && ![-9, -5, 7, 11].some(e => mouth(w, m + e, side)))) continue;
    const half = v => { const p = along(w.p, v), r = C.road(p.x, p.z, 6); return r ? C.roadWide[r.road] / 20 : 3.5; }, a = along(w.p, s, side * (half(s) - 0.3)), b = along(w.p, s + 4, side * (half(s + 4) - 0.3)), l = Math.hypot(b.x - a.x, b.z - a.z);
    put('edge', { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l }, { long: l, side: -side });
  }
  // words on the road. way 1: for those who go up
  for (const [k, s, text, way] of WORDS) { const q = along(W[k].p, s, -way * 1.85), t = { ...q, x: q.x, z: q.z }; text === '20' ? put('round', t, { side: way }) : text === 'STOP' ? put('words', t, { side: way }) : put('slow', t, { way }); }
  // the red strip in the middle by Queen's Park Rise, with an island at each end of it
  E.islands = ISLANDS.map(([x, z]) => along(up.p, where(up.p, x, z)[1]));
  for (const q of E.islands) put('island', q), C.post(q.x + q.dx * 0.9, q.z + q.dz * 0.9, 0.14), C.post(q.x - q.dx * 0.9, q.z - q.dz * 0.9, 0.14);
  for (const q of E.islands) for (const way of [1, -1]) put('hatch', { ...q, x: q.x + q.dx * way * 6.2, z: q.z + q.dz * way * 6.2 }, { way });
  // crossings: one with stripes and round lamps; at the others the kerb is only lowered
  for (let i = 0; i < C.thingKind.length; i++) {
    const x = C.things[i * 2] * u, z = C.things[i * 2 + 1] * u;
    if (C.thingKind[i] !== 3 || x < E.box[0] || x > E.box[1] || z < E.box[2] || z > 1060 || C.goneThings.has(i)) continue;
    const q = C.road(x, z, 8), half = q && C.roadWide[q.road] / 20;
    if (!q || Object.values(W).every(w => where(w.p, x, z)[0] > 14)) continue;
    if (Math.hypot(x - BEACON[0], z - BEACON[1]) < 2) { for (const s of [-1, 1]) E.zebra.push([q.x - q.dz * (half + 0.6) * s, q.z + q.dx * (half + 0.6) * s]); continue; }
    C.goneThings.add(i), E.drops.push([q.x, q.z, q.dx, q.dz, half]);
  }
}
