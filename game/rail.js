// The railways, as numbers: where the rails, platforms and bridges are, how the ground is cut and banked for them, and where every train is
// at any moment. tools/railway.py makes data/railway.bin. Nothing here draws: see railview.js and trainview.js.
import { clamp } from './tilt.js';

const TYPES = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array, f4: Float32Array, u1: Uint8Array };
export const COACH = 20, WIDE = 2.8, TALL = 3.8; // metres: a coach with the gap behind it, and how high it stands above the rails
const BALLAST = 0.25; // how far the stones lie above the ground under them
const split = (a, len, w) => { const o = []; let i = 0; for (const n of len) o.push(Array.from({ length: n }, (_, k) => Array.from(a.subarray((i + k) * w, (i + k + 1) * w)))), (i += n); return o; };

export class Rail {
  constructor(buf, city) {
    const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), A = {};
    for (const [k, t, off, size] of h.arrays) A[k] = new TYPES[t](buf, 4 + n + off, size);
    Object.assign(this, { city, decks: h.decks, mouths: h.mouths, foot: h.foot, arches: h.viaducts, level: h.level, names: h.names, own: h.own ?? 1e9, rise: A.rise, sort: A.sort });
    const { nx, nz } = city;
    this.nx = nx;
    // the squares of the ground that have changed: which number each has, and 25 heights in it
    this.square = new Uint16Array(nx * nz);
    for (let i = 0; i < A.squares.length; i += 2) this.square[A.squares[i + 1] * nx + A.squares[i]] = i / 2 + 1;
    this.tracks = split(A.trackPts, A.trackLen, 3).map(t => t.map(([x, z, y]) => [x, y, z]));
    this.slices = split(A.slicePts, A.sliceLen, 3); // x, z, y
    this.rims = Array.from({ length: A.rims.length / 7 }, (_, i) => A.rims.subarray(i * 7, i * 7 + 7));
    this.roofs = Array.from({ length: A.roofs.length / 11 }, (_, i) => A.roofs.subarray(i * 11, i * 11 + 11));
    this.platforms = split(A.platformPts, A.platformLen, 2).map((ring, i) => { const [x, z, ux, uz, lo, step, tops, main] = h.platforms[i]; return { ring, x, z, ux, uz, lo, step, tops, main: !!main }; });
    this.shut = new Set(A.shut);
    // what lies above the ground, by squares of 8 m: platforms, and bridges that can be ridden over
    this.above = new Map();
    const note = (x0, z0, x1, z1, v) => { for (let j = Math.floor((z0 - city.z0) / 8); j <= (z1 - city.z0) / 8; j++) for (let i = Math.floor((x0 - city.x0) / 8); i <= (x1 - city.x0) / 8; i++) { const k = j * nx + i, l = this.above.get(k); l ? l.push(v) : this.above.set(k, [v]); } };
    const round = (l, v, m = 0) => note(Math.min(...l.map(q => q[0])) - m, Math.min(...l.map(q => q[1])) - m, Math.max(...l.map(q => q[0])) + m, Math.max(...l.map(q => q[1])) + m, v);
    for (const p of this.platforms) round(p.ring, { platform: p }, 1);
    this.spans = h.decks.map(([ax, az, bx, bz, half, y]) => ({ a: [ax, az], b: [bx, bz], half, y0: y, y1: y }));
    this.reach = new Map(); // tracks by square of 32 m, for what must keep clear of them
    for (const t of this.tracks) for (let i = 0; i + 1 < t.length; i++) for (let k = 0; k < 3; k++) { const x = t[i][0] + ((t[i + 1][0] - t[i][0]) * k) / 2, z = t[i][2] + ((t[i + 1][2] - t[i][2]) * k) / 2, q = this.cell(x, z); (this.reach.get(q) || this.reach.set(q, new Set()).get(q)).add(t[i]); t[i].next = t[i + 1]; }
    this.round = round;
    this.lines = split(A.routePts, A.routeLen, 3).map((p, i) => new Line(h.routes[i][0], p, h.routes[i][1]));
    this.trains = new Trains(this);
  }
  cell(x, z) { return Math.floor(x / 32) * 4096 + Math.floor(z / 32); }
  // the city is ready: its viaducts carry the line too, bridges stand on something, and nothing grows on the tracks
  join() {
    const C = this.city, u = 1 / C.unit, L = C.linePts;
    let n = 0;
    this.tops = new Map();
    for (let l = 0; l < C.lineLen.length; l++) if (C.lineKind[l] === 5) {
      const y = this.arches[n++], a = C.lineAt[l];
      this.tops.set(l, y);
      for (let i = 0; i + 1 < y.length; i++) this.spans.push({ a: [L[(a + i) * 2] * u, L[(a + i) * 2 + 1] * u], b: [L[(a + i) * 2 + 2] * u, L[(a + i) * 2 + 3] * u], half: 4.4, y0: y[i], y1: y[i + 1], arch: true });
    }
    for (const s of this.spans) {
      const l = (s.long = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1])), dx = (s.dx = (s.b[0] - s.a[0]) / l), dz = (s.dz = (s.b[1] - s.a[1]) / l);
      this.round([s.a, s.b], { span: s }, s.half + 1);
      // its two sides: they stop what is on it, and its ends what is under it
      for (const o of [s.half - 0.1, 0.1 - s.half]) C.barriers.push([s.a[0] - dz * o, s.a[1] + dx * o, s.b[0] - dz * o, s.b[1] + dx * o, 0.15, Math.min(s.y0, s.y1) - 1, 1e9]);
      if (!s.arch) for (const [p, y] of [[s.a, s.y0], [s.b, s.y1]]) C.barriers.push([p[0] - dz * s.half, p[1] + dx * s.half, p[0] + dz * s.half, p[1] - dx * s.half, 0.3, -1e9, y - 1]);
    }
    for (const [ax, az, bx, bz] of this.mouths) C.barriers.push([ax, az, bx, bz, 0.25]);
    this.gates = this.level.map(([x, z, ux, uz, half, road]) => {
      // the arms, one across each way in; down only while a train comes
      const arms = [1, -1].map(s => { const e = s * (half + 2.2), w = road + 1.2, q = [x + ux * e - uz * w, z + uz * e + ux * w, x + ux * e + uz * w, z + uz * e - ux * w, 0.08, 1e9, 1e9]; C.barriers.push(q); return q; });
      return { x, z, ux, uz, half, road, arms, shut: 0, down: 0 };
    });
  }
  // how much higher or lower the ground is here than the map has it. Four corners of 2 m, in the same two flat triangles as City.ground0
  delta(x, z) { return this.read(x, z, false); }
  read(x, z, stones) {
    const C = this.city, a = (x - C.x0) / 8, b = (z - C.z0) / 8, i = a | 0, j = b | 0;
    if (!(a > 0 && b > 0 && i < this.nx)) return 0;
    const s = this.square[j * this.nx + i];
    if (!s) return 0;
    const p = Math.min(3.9999, (a - i) * 4), q = Math.min(3.9999, (b - j) * 4), c = p | 0, d = q | 0, u = p - c, v = q - d, k = (s - 1) * 25 + d * 5 + c;
    const R = this.rise, S = this.sort, g = stones ? n => (S[n] === 1 ? BALLAST : 0) : n => R[n] * 0.02;
    return u + v < 1 ? g(k) + (g(k + 1) - g(k)) * u + (g(k + 5) - g(k)) * v : g(k + 6) + (g(k + 5) - g(k + 6)) * (1 - u) + (g(k + 1) - g(k + 6)) * (1 - v);
  }
  // the number of the changed square that starts here, or 0
  at(x, z) { return this.square[Math.round((z - this.city.z0) / 8) * this.nx + Math.round((x - this.city.x0) / 8)] || 0; }
  // is the ground in changed square no. n more than two flat triangles?
  rough(n) {
    const k = (this.even ??= new Uint8Array(this.sort.length / 25 + 1));
    if (!k[n]) {
      const o = (n - 1) * 25, R = this.rise, S = this.sort, a = R[o], b = R[o + 4], c = R[o + 20], d = R[o + 24];
      k[n] = 1;
      for (let q = 0; q < 25 && k[n] === 1; q++) { const u = (q % 5) / 4, v = ((q / 5) | 0) / 4; if (S[o + q] !== S[o] || Math.abs(R[o + q] - (u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v))) > 2) k[n] = 2; }
    }
    return k[n] === 2;
  }
  // the same for the square that a place is in, and for those within r of it
  bumpy(x, z, r) { const C = this.city; for (const i of [-r, 0, r]) for (const j of [-r, 0, r]) { const n = this.square[(((z + j - C.z0) / 8) | 0) * this.nx + (((x + i - C.x0) / 8) | 0)]; if (n && this.rough(n)) return true; } return false; }
  // what one stands on: stones beside the rails, a platform, or a bridge for somebody who is already as high as that. f: the ground
  stand(x, z, f, from) {
    const C = this.city, a = (x - C.x0) / 8, b = (z - C.z0) / 8, k = (b | 0) * this.nx + (a | 0), l = this.above.get(k);
    if (this.square[k]) f += this.read(x, z, true);
    if (l) for (const { platform: p, span: s } of l) {
      if (p) { const y = this.top(p, x, z); if (y > f && from > y + 0.45 && within(p.ring, x, z)) f = y; }
      else if (from < 1e8) { const t = (x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz, y = s.y0 + (s.y1 - s.y0) * clamp(t / s.long) + 0.1; if (from > y - 0.6 && y > f && t > -3.3 && t < s.long + 3.3 && Math.abs((z - s.a[1]) * s.dx - (x - s.a[0]) * s.dz) < s.half) f = y; }
    }
    return f;
  }
  top(p, x, z) { const t = clamp(((x - p.x) * p.ux + (z - p.z) * p.uz - p.lo) / p.step, 0, p.tops.length - 1.001), i = t | 0; return p.tops[i] + (p.tops[i + 1] - p.tops[i]) * (t - i); }
  // the side of a platform stops whoever comes at it from the track
  stop(x, z, r, y, hit) {
    const l = this.above.get((((z - this.city.z0) / 8) | 0) * this.nx + (((x - this.city.x0) / 8) | 0));
    if (l) for (const { platform: p } of l) {
      if (!p || y > this.top(p, x, z) - 0.4) continue;
      let near = 1e9, nx = 0, nz = 0;
      for (let i = 0, j = p.ring.length - 1; i < p.ring.length; j = i++) {
        const [ax, az] = p.ring[j], dx = p.ring[i][0] - ax, dz = p.ring[i][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)), a = x - ax - dx * t, b = z - az - dz * t, d = Math.hypot(a, b);
        if (d < near) (near = d), (nx = a), (nz = b);
      }
      if (near > r + 1 || near < 1e-6) continue;
      const s = within(p.ring, x, z) ? -1 : 1;
      if (near * s < r) hit((nx / near) * s, (nz / near) * s, Math.min(r - near * s, 0.3));
    }
  }
  // how far it is to the line where one waits for a level crossing that is shutting, for whoever is at x, z and goes along dx, dz
  hold(x, z, dx, dz) {
    for (const g of this.gates) {
      if (!g.shut || Math.abs(x - g.x) > 90 || Math.abs(z - g.z) > 90) continue;
      const to = dx * g.ux + dz * g.uz, a = ((x - g.x) * g.ux + (z - g.z) * g.uz) * Math.sign(to), b = Math.abs((z - g.z) * g.ux - (x - g.x) * g.uz), far = -a - g.half - 3.2;
      if (Math.abs(to) > 0.6 && b < g.road + 4 && far > -1.2) return Math.max(0, far);
    }
    return 99;
  }
  // is this under or right beside a bridge over a street? No grass there
  under(x, z) { return this.spans.some(s => { if (s.arch || Math.abs(x - s.a[0]) > 90 || Math.abs(z - s.a[1]) > 90) return false; const t = (x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz; return t > -4 && t < s.long + 4 && Math.abs((z - s.a[1]) * s.dx - (x - s.a[0]) * s.dz) < s.half + 4; }); }
  // is this in the opening of a tunnel, where the ground would stand like a wall across the line?
  hole(x, z) {
    return this.mouths.some(([ax, az, bx, bz, , , , lo, hi]) => { if (Math.abs(x - ax) > 80 || Math.abs(z - az) > 80) return false; const l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, t = (x - ax) * dx + (z - az) * dz, o = (x - ax) * dz - (z - az) * dx; return t > lo - 0.6 && t < hi + 0.6 && o > -0.6 && o < 7; });
  }
  // is there a platform here, or a track? No fence stands there
  covers(x, z) { return this.near(x, z, 1.9) || !!this.above.get((((z - this.city.z0) / 8) | 0) * this.nx + (((x - this.city.x0) / 8) | 0))?.some(v => v.platform && within(v.platform.ring, x, z)); }
  // is a track closer than r?
  near(x, z, r) {
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const a of this.reach.get(this.cell(x + i * r, z + j * r)) || []) {
      const b = a.next, dx = b[0] - a[0], dz = b[2] - a[2], t = clamp(((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1));
      if (Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) < r) return true;
    }
    return false;
  }
}
const within = (ring, x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (ring[i][1] > z !== ring[j][1] > z && x < ((ring[j][0] - ring[i][0]) * (z - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c; return c; };

// one way that trains go, from end to end, with a point every 8 m
export class Line {
  constructor(name, p, stops) {
    Object.assign(this, { name, p, stops });
    this.d = new Float32Array(p.length);
    for (let i = 1; i < p.length; i++) this.d[i] = this.d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2]);
    this.long = this.d.at(-1);
    this.step = this.long / (p.length - 1);
  }
  // the place s metres along, straight on beyond the ends
  spot(s, o) {
    const P = this.p, i = Math.min(P.length - 2, Math.max(0, Math.floor(s / this.step))), t = s / this.step - i, a = P[i], b = P[i + 1];
    o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * clamp(t); o[2] = a[2] + (b[2] - a[2]) * t;
    return o;
  }
  // when the front of a train is where. from and to: where it starts and ends, halts: where its front stops on the way. Out come its places
  // s and the times t, with the waiting at each halt in between
  run(from, to, halts, fast, wait = 24) {
    const n = Math.ceil((to - from) / 8), S = Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n), V = new Float64Array(n + 1), a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0];
    const home = this.p.at(this.name.endsWith('in') ? -1 : 0), city = /in|out/.test(this.name);
    S.forEach((s, i) => {
      // bends slow it down, and so do the points outside the main station
      this.spot(s - 70, a), this.spot(s, b), this.spot(s + 70, c);
      const turn = Math.abs(Math.atan2((b[0] - a[0]) * (c[2] - b[2]) - (b[2] - a[2]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[2] - a[2]) * (c[2] - b[2])));
      V[i] = Math.min(fast, Math.sqrt(0.9 / (turn / 70 + 1e-5)), city && Math.hypot(b[0] - home[0], b[2] - home[2]) < 420 ? 9 : 99);
    });
    const at = halts.map(h => { let k = 0; while (k < n && S[k + 1] < h) k++; S[k] = h; V[k] = 0; return k; });
    if (this.name.endsWith('in')) V[n] = 0;
    if (this.name.endsWith('out')) V[0] = 0;
    for (let i = 1; i <= n; i++) V[i] = Math.min(V[i], Math.sqrt(V[i - 1] ** 2 + 2 * 0.65 * Math.max(0, S[i] - S[i - 1])));
    for (let i = n - 1; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] ** 2 + 2 * 0.75 * Math.max(0, S[i + 1] - S[i])));
    const s = [S[0]], t = [0], v = [V[0]];
    for (let i = 1, T = 0; i <= n; i++) {
      T += (2 * (S[i] - S[i - 1])) / Math.max(0.3, V[i] + V[i - 1]);
      s.push(S[i]), t.push(T), v.push(V[i]);
      if (at.includes(i)) s.push(S[i]), t.push((T += wait)), v.push(0);
    }
    return { s, t, v, long: t.at(-1) };
  }
}
// where in a run it is after t seconds. Between two points it speeds up or slows down evenly
export function where(r, t) {
  let a = 0, b = r.t.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; r.t[m] <= t ? (a = m) : (b = m); }
  const q = r.t[b] - r.t[a], x = clamp(t - r.t[a], 0, q), l = r.s[b] - r.s[a];
  if (l < 1e-6 || q < 1e-6) return [r.s[a], 0];
  const go = r.v[a] * x + (((r.v[b] - r.v[a]) / q) * x * x) / 2, all = ((r.v[a] + r.v[b]) / 2) * q;
  return [r.s[a] + (all > 0.01 ? go / all : x / q) * l, r.v[a] + ((r.v[b] - r.v[a]) * x) / q];
}

// ---- the trains. They run to a timetable that starts again every quarter of an hour, so where each one is follows from the time alone.
// Nothing here is the real timetable. tools/timetable.mjs has looked for starting times at which no two of them ever meet: run it again
// after a change to anything above or to the map

export const ROUND = 900;
// platform, or which way through; how many coaches; how long it stands in Brighton; and when it comes onto the map
export const PLAN = /* plan */[["north 4",8,150,0],["north 5",12,170,258],["north 3",8,150,450],["north 6",12,170,676],["west 1",4,130,60],["west 2",4,130,358],["west 1",4,130,660],["east 7",4,130,120],["east 8",4,130,420],["east 7",4,130,720],["spur west",4,0,272],["spur north",4,0,780]]/* end */;
const FAST = { north: 34, west: 27, east: 25, spur: 25 }, STOP = 200; // where its front stops in Brighton: this far south, a little before the end of the rails

export class Trains {
  constructor(rail, plan = PLAN) {
    this.rail = rail;
    const line = n => rail.lines.find(l => l.name === n);
    this.trips = plan.map(([way, coaches, stay, start], n) => this.trip(line, way, coaches, stay, start, n));
    // some stand in the sidings all day
    this.idle = rail.lines.filter(l => l.name.startsWith('yard')).map((l, i) => ({ id: 'yard' + i, line: l, s: 104, v: 0, coaches: 5, look: 2 + (i % 2), back: false }));
    this.now = [];
    this.at = -1;
  }
  trip(line, way, coaches, stay, start, n) {
    const [k] = way.split(' '), long = coaches * COACH, look = k === 'north' ? 0 : 1, fast = FAST[k];
    const halts = l => l.stops.filter(([name, a, b]) => b - a > long - 14 && !(k === 'north' && n % 2)).map(([, a, b]) => (a + b + long) / 2).filter(s => s < l.long - 5 && s > long);
    if (k === 'spur') { const l = line(way); return { n, start, coaches, look, parts: [{ line: l, run: l.run(0, l.long + long, halts(l), fast), from: 0 }], long: 0 }; }
    const i = line(way + ' in'), o = line(way + ' out'), short = l => Math.max(...l.p.map(q => q[2])) - STOP, a = i.run(0, i.long - short(i), halts(i), fast), b = o.run(short(o) + long, o.long + long, halts(o), fast);
    return { n, start, coaches, look, parts: [{ line: i, run: a, from: 0 }, { line: o, run: b, from: a.long + stay }] };
  }
  // all that are on the map at a time, each with the way it is on, where its front is and how fast it goes
  when(time) {
    const out = [];
    for (const t of this.trips) {
      const last = t.parts.at(-1), all = last.from + last.run.long;
      for (let q = (((time - t.start) % ROUND) + ROUND) % ROUND, i = Math.floor((time - t.start) / ROUND); q < all; q += ROUND, i--) {
        const p = q >= last.from ? last : t.parts[0], [s, v] = where(p.run, q - p.from);
        out.push({ id: t.n * 1000 + (((i % 1000) + 1000) % 1000), line: p.line, s, v, coaches: t.coaches, look: t.look });
      }
    }
    return out;
  }
  // the middle of coach i, which way it points and how steep it is. A coach hangs between its two bogies
  coach(t, i, o = {}) {
    const m = t.s - (i + 0.5) * COACH, a = t.line.spot(m + 7, A), b = t.line.spot(m - 7, B), dx = a[0] - b[0], dz = a[2] - b[2], l = Math.hypot(dx, dz) || 1;
    o.x = (a[0] + b[0]) / 2; o.y = (a[1] + b[1]) / 2; o.z = (a[2] + b[2]) / 2; o.dx = dx / l; o.dz = dz / l; o.up = (a[1] - b[1]) / l;
    return o;
  }
  // moves them on, shuts the gates, and knocks the player out of the way. The clock runs on by itself
  update(dt, me) {
    this.time = (this.time ?? 0) + dt;
    this.now = this.when(this.time);
    this.hit = 0;
    this.loud = this.bell = 0;
    const o = {};
    for (const g of this.rail.gates) {
      // down when a train is about 11 seconds away, up when the last coach is through
      let shut = false;
      for (const t of this.now) {
        const c = this.over(t.line, g);
        if (c !== null && t.s > c - Math.max(60, t.v * 13) && t.s - t.coaches * COACH < c + 12) shut = true;
      }
      g.shut = shut ? g.shut + dt : 0;
      g.down = clamp(g.down + (g.shut > 3 ? dt : -dt) / 4);
      for (const a of g.arms) a[5] = g.down > 0.7 ? -1e9 : 1e9;
      if (me && shut) this.bell = Math.max(this.bell, clamp(1 - Math.hypot(me.x - g.x, me.z - g.z) / 120));
    }
    if (!me) return;
    for (const t of [...this.now, ...this.idle]) {
      const n = t.coaches * COACH, f = t.line.spot(t.s - n / 2, A);
      if (Math.hypot(f[0] - me.x, f[2] - me.z) > n / 2 + 160) continue;
      for (let i = 0; i < t.coaches; i++) {
        this.coach(t, i, o);
        const x = me.x - o.x, z = me.z - o.z, far = Math.hypot(x, z);
        if (t.v > 0.5) this.loud = Math.max(this.loud, clamp(1 - far / 130) * clamp(0.25 + t.v / 28));
        if (far > 13 || Math.abs(me.y - o.y) > 3) continue;
        this.meet(me, o, t.v);
      }
    }
  }
  meet(me, o, v) {
    const w = WIDE / 2 + (me.ride?.half ?? 0.92), mx = Math.sin(me.h), mz = -Math.cos(me.h);
    for (const e of me.ride?.bike ? [0.7, 0, -0.7] : [1.3, 0, -1.3]) {
      const x = me.x + mx * e - o.x, z = me.z + mz * e - o.z, a = x * o.dx + z * o.dz, b = z * o.dx - x * o.dz, long = COACH / 2 + 0.3;
      if (Math.abs(a) > long || Math.abs(b) > w) continue;
      // out by the nearest side. In front of it one is carried a little, and always ends up beside the line
      const front = long - Math.abs(a) < Math.min(1.2, w - Math.abs(b)), s = b < 0 ? -1 : 1, nx = front ? o.dx * Math.sign(a) : -o.dz * s, nz = front ? o.dz * Math.sign(a) : o.dx * s, deep = front ? long - Math.abs(a) : w - Math.abs(b);
      me.x += nx * deep;
      me.z += nz * deep;
      const rel = (me.vx - o.dx * v) * nx + (me.vz - o.dz * v) * nz;
      if (rel < 0) {
        me.vx -= nx * rel * 1.2, me.vz -= nz * rel * 1.2;
        this.hit = Math.max(this.hit, -rel);
      }
      if (front && v > 1) (me.vx += -o.dz * s * 7), (me.vz += o.dx * s * 7);
    }
  }
  // where a line goes over a level crossing, or null
  over(line, g) {
    const m = (line.gates ??= new Map());
    if (!m.has(g)) { let best = 9, at = null; line.p.forEach((p, i) => { const d = Math.hypot(p[0] - g.x, p[2] - g.z); if (d < best) (best = d), (at = line.d[i]); }); m.set(g, at); }
    return m.get(g);
  }
}
const A = [0, 0, 0], B = [0, 0, 0];
