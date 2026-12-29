// The skatepark on The Level, as numbers: how high the concrete is at every spot, and which edges are too high to ride up.
// Where things are comes from the map and from photographs; how high they are is judged from the photographs.
// s runs along the hedge from the east corner, t from the hedge to the point by the round plaza, both in metres.
import { SKATE, BOWL } from './leveldata.js';

const O = [1700.5, 47.5], A = [-0.903, -0.4297], B = [0.4297, -0.903];
export const toST = (x, z) => [(x - O[0]) * A[0] + (z - O[1]) * A[1], (x - O[0]) * B[0] + (z - O[1]) * B[1]];
export const toXZ = (s, t) => [O[0] + s * A[0] + t * B[0], O[1] + s * A[1] + t * B[1]];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// how far inside an outline a spot is: less than 0 outside it
export function within(q, x, z) {
  let d = 1e9, c = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [ax, az] = q[i], [bx, bz] = q[j], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1));
    d = Math.min(d, (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2);
    if (az > z !== bz > z && x < (dx * (z - az)) / dz + ax) c = !c;
  }
  return Math.sqrt(d) * (c ? 1 : -1);
}
// how far from a line through several points
const off = (l, s, t) => { let d = 1e9; for (let i = 0; i + 1 < l.length; i++) { const [a, b] = l[i], [c, e] = l[i + 1], x = c - a, y = e - b, k = clamp(((s - a) * x + (t - b) * y) / (x * x + y * y)); d = Math.min(d, Math.hypot(s - a - x * k, t - b - y * k)); } return d; };
// a curved bank: how high it is d metres from its foot, w wide and h high
const curve = (d, w, h) => { const r = (w * w + h * h) / (2 * h); return d <= 0 ? 0 : d >= w ? h : r - Math.sqrt(r * r - d * d); };
// a straight ledge as an outline
const bar = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (-(b[1] - a[1]) / l) * w / 2, y = ((b[0] - a[0]) / l) * w / 2; return [[a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y], [a[0] + x, a[1] + y]]; };

// corners cut twice, so that an outline of straight pieces runs round
const round = (q, n = 2) => (n ? round(q.flatMap((a, i) => { const b = q[(i + 1) % q.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.4 ? [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] : [0.25, 0.75].map(k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }), n - 1) : q);
export const RIM = SKATE.map(q => toST(...q)), POOL = round(BOWL.map(q => toST(...q)));
export const DEEP = 1.65, LIPS = 2.3; // the bowl
const LOW = 0.5, NORTH = 0.9; // the two lower parts
// the half pipe: u along it, q across it from the edge of the deck
const P0 = [18.7, 5.4], U = [0.807, 0.59], Q = [-0.59, 0.807], PIPE = 9.6, DECK = 1.1;
const inPipe = (s, t) => [(s - P0[0]) * U[0] + (t - P0[1]) * U[1], (s - P0[0]) * Q[0] + (t - P0[1]) * Q[1]];
export const pipeAt = (u, q) => [P0[0] + u * U[0] + q * Q[0], P0[1] + u * U[1] + q * Q[1]];
const EAST = [[-3, -4], [19.2, -4], [18.7, 5.4], [14.2, 11.2], [8, 13], [-3, 7]], EASTTOP = [[19.2, -4], [18.7, 5.4]], EASTEND = [[14.2, 11.2], [8, 13], [-3, 7]];
const STEPTOP = [[28.2, 26], [30.4, 22.7], [31.6, 20.8], [33.4, 18.6], [34.6, 19.6]], WESTTOP = [[48.6, 17], [58.5, 14]], DOWN = [...STEPTOP, [39, 24], [46, 18], ...WESTTOP, [60, 34], [27, 34]];
export const STEPS = [[30.4, 22.7], [31.6, 20.8], [33.3, 22.0], [32.2, 24]];
const HILL = [47.9, 7.7];
export const PYR = [[55.8, 2.3], [53.0, 6.7], [57.8, 9.3]], PEAK = [56.4, 5.3], TIP = 0.75;
export const MOON = [57.4, 6.1], MOONS = [4.85, 6.05, 6.5], MOONTALL = 0.9;
const pyr = PYR.map((a, i) => { const b = PYR[(i + 1) % 3], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], c = n[0] * (PEAK[0] - a[0]) + n[1] * (PEAK[1] - a[1]); return [n[0] / c, n[1] / c, -(n[0] * a[0] + n[1] * a[1]) / c]; });
const moonAngle = (s, t) => Math.atan2(t - MOON[1], s - MOON[0]);

// the ground itself, without what stands on it
export function ground(s, t, plain) {
  const pool = within(POOL, s, t);
  if (pool > 0) return -DEEP + curve(LIPS - pool, LIPS, DEEP);
  let h = 0;
  if (within(EAST, s, t) > 0) h = -LOW * Math.min(clamp(off(EASTTOP, s, t) / 2.4), clamp(off(EASTEND, s, t) / 3));
  else if (within(DOWN, s, t) > 0) {
    const a = off(STEPTOP, s, t);
    h = within(STEPS, s, t) > 0 ? -0.3 * Math.min(3, Math.ceil(a / 0.6)) : -NORTH * Math.min(clamp(a / 2.4), clamp(off(WESTTOP, s, t) / 4.5));
  }
  const [u, q] = inPipe(s, t);
  if (u > 0 && u < PIPE && q > 0 && q < 7.1) h = Math.max(h, curve(1.75 - q, 1.75, DECK), curve(q - 5.4, 1.7, 0.95));
  // (it goes on a little way under the deck, so that no gap shows)
  if (u > 0 && u < PIPE) { if (q <= 0 && q > -0.35) h = Math.max(h, DECK - 0.03); }
  // the banks up to the deck, from the hedge side and from the bowls
  const d = -within(DECKS, s, t);
  if (d > 0 && d < 2 && q < 0 && t < 8.9 && s > 18.8) h = Math.max(h, DECK * (1 - d / 2));
  const m = Math.hypot(s - HILL[0], t - HILL[1]);
  if (m < 2.2) h = Math.max(h, 0.3 * (1 + Math.cos((m / 2.2) * Math.PI)));
  if (plain) return h; // the pyramid and the new moon are drawn on their own
  const p = Math.min(...pyr.map(([a, b, c]) => a * s + b * t + c));
  if (p > 0) h = Math.max(h, TIP * p);
  const r = Math.hypot(s - MOON[0], t - MOON[1]);
  if (r > MOONS[0] && r < MOONS[1] && Math.abs(moonAngle(s, t) + 0.17) < 0.82) h = Math.max(h, curve(r - MOONS[0], MOONS[1] - MOONS[0], MOONTALL));
  return h;
}
const DECKS = [[26.5, 11.1], [27.5, 8.9], [25.2, 4.2], [18.9, 4.4], [18.7, 5.4]];
// Everything with upright sides: outline, how high it stands above the ground in its middle, or its own top, and a second top
// for a ledge that slopes from its first two corners to its last two
export const BLOCKS = [
  { q: DECKS, top: DECK, deck: 1 },
  { q: [[8.3, -1.4], [12, -0.8], [12.3, 0.7], [9.1, 0.2]], h: 0.5 },
  { q: [[12, -1.1], [12.3, 0.1], [18.8, -0.7], [18.8, -1.2]], h: 0.5, to: -0.02 },
  { q: [[8.9, 0.5], [12.1, 1.2], [12.4, 4.2], [8.9, 3.2]], h: 0.3 },
  { q: [[8.7, 3.2], [12.4, 4.2], [12.4, 5.2], [9.1, 4.2]], h: 0.52 },
  { q: [[6, 7.4], [7.6, 7.1], [9.6, 9.6], [9, 10.3]], h: 0.45 },
  { q: [[19.7, 1.4], [24.3, 1.4], [24.5, 2.1], [19.8, 2.1]], h: 0.3 },
  { q: [[30.1, -0.4], [32.6, -0.4], [32.7, 0.2], [30.1, 0.2]], h: 0.35 },
  { q: [[39.2, -1.4], [42.8, -1.4], [42.8, -0.2], [39.2, -0.2]], h: 0.45 },
  { q: [[35.1, 1.5], [38.9, 1.5], [38.9, 2.2], [35.1, 2.2]], h: 0.4 },
  { q: [[34.4, 5.15], [38.9, 5.15], [38.9, 5.6], [34.4, 5.6]], h: 0.36 },
  { q: [[46.9, 18.4], [49, 20.6], [53.3, 15.9], [50.2, 16.4]], top: 0.3 },
  { q: bar([46.9, 26.7], [49.3, 24.5], 0.5), h: 0.4 },
  { q: [[24.9, 21], [25.5, 20.1], [29.1, 22.6], [28.6, 23.6]], h: 0.5 },
  { q: bar([31.3, 19.7], [35, 22.7], 0.4), top: 0.4, to: -0.5 },
  { q: bar([28.8, 24.1], [31.3, 26.2], 0.4), top: 0.35, to: -0.55 },
  { q: bar([31.4, 26], [33.7, 27.3], 0.5), h: 0.4 },
  { q: bar([13, 13.3], [18.6, 17], 0.5), h: 0.45 },
  // the wall along the end of the half pipe, and the ledge on top of its far bank
  { q: bar(pipeAt(0.05, 0.1), pipeAt(-0.15, 7.3), 0.4), top: 0.02, wave: 1 },
  { q: [pipeAt(-0.1, 7), pipeAt(PIPE, 7), pipeAt(PIPE, 7.45), pipeAt(-0.1, 7.45)], top: 1.02 },
];
for (const b of BLOCKS) {
  const n = b.q.length, m = [0, 1].map(k => b.q.reduce((s, q) => s + q[k], 0) / n), g = ground(...m);
  if (b.top === undefined) (b.top = g + b.h), b.to !== undefined && (b.to += g);
  // always the same way round
  if (b.q.reduce((s, q, i) => s + q[0] * b.q[(i + 1) % n][1] - b.q[(i + 1) % n][0] * q[1], 0) < 0) b.q = b.to === undefined ? b.q.slice().reverse() : [b.q[1], b.q[0], b.q[3], b.q[2]];
  b.box = [Math.min(...b.q.map(q => q[0])), Math.min(...b.q.map(q => q[1])), Math.max(...b.q.map(q => q[0])), Math.max(...b.q.map(q => q[1]))];
  const mid = (i, j) => [(b.q[i][0] + b.q[j][0]) / 2, (b.q[i][1] + b.q[j][1]) / 2];
  if (b.to !== undefined) {
    // the slope runs along the longer way
    const [a, c] = [b.q[0], b.q[1], b.q[2], b.q[3]].length && Math.hypot(mid(0, 1)[0] - mid(2, 3)[0], mid(0, 1)[1] - mid(2, 3)[1]) > Math.hypot(mid(1, 2)[0] - mid(3, 0)[0], mid(1, 2)[1] - mid(3, 0)[1]) ? [mid(0, 1), mid(2, 3)] : [mid(3, 0), mid(1, 2)];
    b.from = a;
    b.run = [c[0] - a[0], c[1] - a[1]];
    b.l2 = b.run[0] ** 2 + b.run[1] ** 2;
  }
}
export const topOf = (b, s, t) => (b.to === undefined ? b.top : b.top + (b.to - b.top) * clamp(((s - b.from[0]) * b.run[0] + (t - b.from[1]) * b.run[1]) / b.l2));
export function height(s, t) {
  let h = ground(s, t);
  for (const b of BLOCKS) if (s > b.box[0] && s < b.box[2] && t > b.box[1] && t < b.box[3] && within(b.q, s, t) > 0) h = Math.max(h, topOf(b, s, t));
  // the edge round the bowls, where the ground outside is lower
  if (h < -0.02) { const p = within(POOL, s, t); if (p <= 0 && p > -0.4) h = Math.max(h, 0); }
  return h;
}

const WAY = toXZ(34, -4.5);
export class Skatepark {
  constructor(city) {
    // it lies on one flat, slightly sloping plane: the one that fits the ground round its edge best
    const m = [0, 0, 0], M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const [s, t] of RIM) { const y = city.floor(...toXZ(s, t)), v = [s, t, 1]; for (let i = 0; i < 3; i++) { m[i] += v[i] * y; for (let j = 0; j < 3; j++) M[i][j] += v[i] * v[j]; } }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (j !== i) { const k = M[j][i] / M[i][i]; for (let q = 0; q < 3; q++) M[j][q] -= k * M[i][q]; m[j] -= k * m[i]; }
    this.plane = m.map((v, i) => v / M[i][i]);
    const w = SKATE.map(q => q[0]), v = SKATE.map(q => q[1]);
    this.box = [Math.min(...w), Math.min(...v), Math.max(...w), Math.max(...v)];
    // sides that cannot be ridden up
    this.sides = [];
    const side = (a, b, top, step = 9) => { const [ax, az] = toXZ(...a), [bx, bz] = toXZ(...b); this.sides.push({ ax, az, bx, bz, step, top: top + this.flat((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }); };
    for (const b of BLOCKS) b.q.forEach((p, i) => {
      const q = b.q[(i + 1) % b.q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l], c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], top = topOf(b, ...c), step = top - height(c[0] + n[0] * 0.03, c[1] + n[1] * 0.03);
      if (step > 0.2) side(p, q, top, step);
    });
    POOL.forEach((p, i) => {
      const q = POOL[(i + 1) % POOL.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (const k of [1, -1]) { const n = [(k * (q[1] - p[1])) / l, (-k * (q[0] - p[0])) / l], at = (v, d) => [v[0] + n[0] * d, v[1] + n[1] * d], c = at([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 0.6); if (within(POOL, ...c) < 0 && height(...c) < -0.3) side(at(p, 0.4), at(q, 0.4), 0); }
    });
    for (let i = 0; i < 6; i++) { const at = k => { const a = -0.17 + 0.82 * (k / 3 - 1); return [MOON[0] + Math.cos(a) * MOONS[2], MOON[1] + Math.sin(a) * MOONS[2]]; }; side(at(i), at(i + 1), MOONTALL); }
  }
  flat(s, t) { return this.plane[0] * s + this.plane[1] * t + this.plane[2]; }
  inside(x, z) { return x > this.box[0] && x < this.box[2] && z > this.box[1] && z < this.box[3] && within(SKATE, x, z) > 0; }
  // The ground sags a little along the hedges, so the wide path between them comes up to meet the concrete. How much higher the ground
  // is for that, where it would be y: all of it as far as the path is wide, and less and less for three metres beside it
  rise(x, z, y) {
    if (Math.abs(x - WAY[0]) > 11 || Math.abs(z - WAY[1]) > 11) return 0;
    const [s, t] = toST(x, z), k = clamp((t + 9) / 7.2), e = clamp(Math.min(s - 27.4, 40.6 - s) / 3.2), k2 = k * k * (3 - 2 * k) * e * e * (3 - 2 * e);
    return k2 > 0 && t < 1 ? k2 * (this.flat(s, t) - 0.02 - y) : 0;
  }
  edge(x, z) { return within(RIM, ...toST(x, z)); }
  // whether a square of the ground lies under it, all or in part
  cuts(x, z, w) { return x + w > this.box[0] && x < this.box[2] && z + w > this.box[1] && z < this.box[3] && (this.edge(x + w / 2, z + w / 2) > -w * 0.75 || Math.hypot(x + w / 2 - WAY[0], z + w / 2 - WAY[1]) < 8 + w * 0.7); }
  // how high the concrete is, or null away from it
  y(x, z) {
    if (!this.inside(x, z)) return null;
    const [s, t] = toST(x, z);
    return this.flat(s, t) + height(s, t);
  }
  // sides within r that stand more than climb above y: calls hit(nx, nz, depth), like City.solid
  walls(x, z, r, y, climb, hit) {
    if (x < this.box[0] - 2 || x > this.box[2] + 2 || z < this.box[1] - 2 || z > this.box[3] + 2) return;
    for (const w of this.sides) {
      if (w.top - y < climb || w.step < climb) continue;
      const dx = w.bx - w.ax, dz = w.bz - w.az, t = clamp(((x - w.ax) * dx + (z - w.az) * dz) / (dx * dx + dz * dz)), nx = x - w.ax - dx * t, nz = z - w.az - dz * t, d = Math.hypot(nx, nz);
      if (d < r && d > 1e-6) hit(nx / d, nz / d, r - d);
    }
  }
}
