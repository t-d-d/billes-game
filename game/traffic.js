// Other cars. They keep left, follow the real roads, turn at junctions and slow down behind each other. Numbers only, no drawing.
import { clamp } from './tilt.js';
import { FAST } from './bypass.js';
import { inBay } from './cornerdata.js';

export const SORTS = [
  { name: 'hatch', long: 4.1, wide: 1.8, bend: 5.5, often: 0.53 },
  { name: 'suv', long: 4.6, wide: 1.92, bend: 6, often: 0.3 },
  { name: 'van', long: 5.4, wide: 2.05, bend: 6.5, often: 0.17 },
  { name: 'bus', long: 11, wide: 2.55, bend: 9, often: 0 }, // only on real routes,
];
const NEAR = 130, FAR = 460;
const WEIGHT = [1, 1, 0.8, 0.6, 0.06, 0.3]; // how busy each kind of road is

// Room for the player's car, which is 1.9 m wide, to go between the others at speed: they keep to the kerb, and on roads
// with more lanes they do not drive side by side
const KERB = 1.4, SPACE = 34;
const BUSES = 9, SQUARE = 64;

export class Traffic {
  // routes: data/buses.json. Each has n, its number, to, where it goes, at, its points, and stops, in metres along it
  constructor(city, want = 64, random = Math.random, routes = [], parked = null) {
    Object.assign(this, { city, want, random, parked, still: [], cars: [], passed: [], hit: 0, count: 0, routes, by: new Map() });
    // which routes come by each square of the map, and at which of their points
    routes.forEach((r, n) => {
      const u = 1 / city.unit;
      r.long = new Float32Array(r.at.length / 4);
      for (let i = 0; i < r.long.length; i++) {
        const x = r.at[i * 4] * u, z = r.at[i * 4 + 1] * u;
        if (i) r.long[i] = r.long[i - 1] + Math.hypot(x - r.at[i * 4 - 4] * u, z - r.at[i * 4 - 3] * u);
        const k = this.square(x, z), l = this.by.get(k) || this.by.set(k, []).get(k);
        if (l.at(-1)?.[0] !== n && i + 1 < r.long.length) l.push([n, i]);
      }
    });
    // which roads meet at a point
    this.meet = new Map();
    const P = city.roadPts;
    for (let r = 0; r < city.roadLen.length; r++) {
      if ((city.roadKind[r] & 31) > 5) continue;
      for (let i = city.roadAt[r]; i < city.roadAt[r + 1]; i++) {
        const k = P[i * 2] * 65536 + P[i * 2 + 1], l = this.meet.get(k);
        l ? l.push(i) : this.meet.set(k, [i]);
      }
    }
  }
  square(x, z) { return Math.floor(x / SQUARE) * 4096 + Math.floor(z / SQUARE); }
  pt(i) {
    const P = this.city.roadPts, u = 1 / this.city.unit;
    return [P[i * 2] * u, P[i * 2 + 1] * u];
  }
  // one straight piece of road from point i on: where it starts, which way it goes, and how far left of the middle to drive
  leg(c) {
    if (c.bus) return this.busLeg(c);
    const [ax, az] = this.pt(c.i), [bx, bz] = this.pt(c.i + c.way), len = Math.hypot(bx - ax, bz - az) || 0.01;
    const r = this.city.roadOf[c.i], w = this.city.roadWide[r] / 10, kind = this.city.roadKind[r] & 31, one = this.city.roadKind[r] & 32;
    const lanes = this.city.preston?.mid.get(r)?.lanes ?? this.lanes(kind, w, one, this.lined(r, w, c.way));
    return { ax, az, bx, bz, len, dx: (bx - ax) / len, dz: (bz - az) / len, lanes, off: lanes[c.lane] ?? lanes[0], kerb: 0, one, m: 0, limit: (this.city.bypass?.main.has(r) ? FAST : kind < 2 ? 15.5 : kind < 4 ? 13 : 9) * c.mood };
  }
  // how far left of the middle: by the kerb, and on wide roads by the middle too
  lanes(kind, w, one, lined = true) {
    const out = lined && this.narrow(kind, w) ? w / 2 - 2.3 : Math.max(w / 2 - KERB, 0);
    return one && w > 6.8 ? [out, -out] : !one && w > 10 ? [out, 1.4] : [out];
  }
  // side streets have parked cars, so everyone keeps nearer to the middle
  lined(r, w, way) { return !this.parked || !(this.city.roadKind[r] & 32) && (this.parked.both(r, w) || this.parked.side(r) === way); }
  narrow(kind, w) { return (kind === 4 || kind === 5) && w >= 7 && w <= 8; }
  busLeg(c) {
    const { at, long } = c.bus, u = 1 / this.city.unit, i = c.i * 4, ax = at[i] * u, az = at[i + 1] * u, bx = at[i + 4] * u, bz = at[i + 5] * u, len = Math.hypot(bx - ax, bz - az) || 0.01, w = at[i + 6] / 10, one = at[i + 7];
    // always the lane by the kerb. Against a one-way street it has a lane of its own there
    const kind = this.city.roadKind[this.city.road(ax + (bx - ax) / 2, az + (bz - az) / 2, 32)?.road] & 31, off = one > 1 || one < 0 ? Math.max(0, w / 2 - 1.6) : this.narrow(kind, w) ? w / 2 - 2.4 : Math.max(0, w / 2 - 1.55);
    // in a side street with parked cars it stops where it is
    return { ax, az, bx, bz, len, dx: (bx - ax) / len, dz: (bz - az) / len, lanes: [off], off, kerb: 0, one, m: long[c.i], limit: 12 * c.mood };
  }
  // The line that a car will drive, some way ahead: its lane, with a corner where two pieces of road meet
  begin(c, s) {
    c.n = ++this.count;
    c.g = this.leg(c);
    c.path = [];
    this.put(c, c.g, 0, c.g.off);
    c.s = s;
    c.shift = c.wait = c.push = c.tick = c.signal = c.hold = 0;
    c.cross = [];
    c.dx = c.g.dx;
    c.dz = c.g.dz;
    c.h = Math.atan2(c.dx, -c.dz);
    this.extend(c);
    this.plan(c);
    c.v = Math.min(c.limit, c.safe);
    const [x, z] = this.line(c, s - this.base(c));
    (c.rx = x), (c.rz = z);
    this.place(c);
  }
  base(c) { return SORTS[c.sort].long * 0.58; }
  // a point of the line: a metres along the piece g, off to the left of its middle
  put(c, g, a, off, dx = g.dx, dz = g.dz) {
    const x = g.ax + g.dx * a + g.dz * off, z = g.az + g.dz * a - g.dx * off, p = c.path.at(-1);
    if (p && (x - p.x) * dx + (z - p.z) * dz < 0.3) return;
    c.path.push({ x, z, d: p ? p.d + Math.hypot(x - p.x, z - p.z) : 0, m: g.m + a, limit: g.limit, kerb: g.kerb });
  }
  extend(c) {
    while (!c.end && c.path.at(-1).d < c.s + 65) {
      const g = c.g;
      if (!this.next(c)) { this.put(c, g, g.len, g.off); c.end = c.path.at(-1).d; break; }
      const h = (c.g = this.leg(c)), cross = g.dx * h.dz - g.dz * h.dx, dot = g.dx * h.dx + g.dz * h.dz;
      if (dot < -0.93) { this.put(c, g, g.len, g.off); c.end = c.path.at(-1).d; break; }
      let a = g.off;
      const b = h.off;
      if (Math.abs(cross) < 0.26) {
        const d = Math.abs(a - b) < 0.3 ? 0 : 7;
        if (d) this.put(c, g, g.len - Math.min(d, g.len / 2), a), this.put(c, h, Math.min(d, h.len / 2), b);
        else this.put(c, g, g.len, (a + b) / 2);
        continue;
      }
      // turning: from the right lane, and a little wide when it is to the left, to keep off the kerb
      a = cross > 0.5 ? g.lanes.at(-1) : cross < -0.5 ? g.lanes[0] : a;
      this.put(c, g, g.len - Math.min(a === g.off ? 14 : 32, g.len * 0.6), g.off);
      if (cross < -0.5 && a > 0) a *= c.bus ? 0.35 : 0.62;
      this.put(c, g, g.len + clamp((b - a * dot) / cross, -10, 10), a);
      this.put(c, h, Math.min(12, h.len * 0.6), b);
    }
    while (c.path.length > 2 && c.path[1].d < c.s - 25) c.path.shift();
  }
  // the line at s metres, straight on beyond its ends
  raw(c, s) {
    const P = c.path;
    let i = 0;
    while (i < P.length - 2 && P[i + 1].d < s) i++;
    const a = P[i], b = P[i + 1];
    if (!b) return [a.x + c.g.dx * (s - a.d), a.z + c.g.dz * (s - a.d), a];
    const t = (s - a.d) / (b.d - a.d);
    return [a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, a, t, b];
  }
  // the same with its corners rounded off: the middle of a stretch of it
  line(c, s) {
    const T = SORTS[c.sort].bend;
    let x = 0, z = 0;
    for (let k = -7; k < 8; k += 2) { const p = this.raw(c, s + (k / 8) * T); (x += p[0] / 8), (z += p[1] / 8); }
    return [x, z];
  }
  way(c, s) {
    const T = SORTS[c.sort].bend, a = this.raw(c, s - T), b = this.raw(c, s + T);
    return Math.atan2(b[0] - a[0], a[1] - b[1]);
  }
  // looks along the line: how fast it can be driven, and which way it turns
  plan(c) {
    const at = this.raw(c, c.s)[2], turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
    c.limit = at.limit;
    c.safe = 99;
    let was = this.way(c, c.s - 3);
    for (let a = 0; a < 36; a += 3) {
      const h = this.way(c, c.s + a), k = Math.abs(turn(was, h)) / 3;
      was = h;
      c.safe = Math.min(c.safe, Math.sqrt(Math.max(9, 3.4 / (k + 1e-3)) + 4.4 * Math.max(0, a - 3)));
    }
    let side = 0;
    c.corner = 99;
    for (let a = -4; a < clamp(c.v * 3.4 || 0, 26, 46) && !side; a += 3) {
      const t = turn(this.way(c, c.s + a - 6), this.way(c, c.s + a + 6));
      if (Math.abs(t) > 0.5) (side = Math.sign(t)), (c.corner = a - 6);
    }
    if (side && c.corner < 16) c.cross = [2, 5, 9].map(a => this.line(c, c.s + c.corner + 3 + a));
    if (side) (c.signal = side), (c.hold = 0.7);
    else if ((c.hold -= 0.1) <= 0) c.signal = 0;
  }
  // the front wheels follow the line and the back ones are pulled along behind, as on a real car. So it can only turn by driving
  place(c) {
    const L = this.base(c), h = this.way(c, c.s);
    let [x, z] = this.line(c, c.s);
    x -= Math.cos(h) * c.shift;
    z -= Math.sin(h) * c.shift;
    const dx = x - c.rx, dz = z - c.rz, l = Math.hypot(dx, dz) || 1;
    c.dx = dx / l;
    c.dz = dz / l;
    c.rx = x - c.dx * L;
    c.rz = z - c.dz * L;
    c.x = x - c.dx * L * 0.5;
    c.z = z - c.dz * L * 0.5;
    c.h = Math.atan2(c.dx, -c.dz);
    this.rank(c);
  }
  // Where one road lies over another it matters how high a car is: tier is true there, and c.y is kept up to date
  rank(c) {
    const B = this.city.bypass;
    if (!B?.near(c.x, c.z)) return void (c.tier = false);
    const y = c.tier ? c.y : B.level(c.bus ? this.city.road(c.x, c.z)?.road : this.city.roadOf[c.i], c.x, c.z);
    c.y = this.city.surface(c.x, c.z, (y ?? this.city.floor(c.x, c.z)) + 1.5);
    c.tier = true;
  }
  // is q above or below c, on another road?
  apart(c, q) { return c.tier && Math.abs((q.y ?? c.y) - c.y) > 3; }
  // a bus on one of the real routes that come by here
  spawnBus(px, pz, near = NEAR, h = null) {
    const a = h !== null && this.random() < 0.65 ? h - Math.PI / 2 + (this.random() - 0.5) * 1.1 : this.random() * 6.283, d = near + this.random() * (FAR - 40 - near), here = this.by.get(this.square(px + Math.cos(a) * d, pz + Math.sin(a) * d));
    if (!here?.length) return;
    let s = this.random() * here.reduce((n, [r]) => n + this.routes[r].often, 0);
    const [n, i] = here.find(([r]) => (s -= this.routes[r].often) <= 0) || here[0], bus = this.routes[n];
    // the same one does not come twice
    if (this.cars.some(q => q.bus === bus && Math.abs(q.i - i) < 1e4 && Math.abs(bus.long[q.i] - bus.long[i]) < 700)) return;
    const c = { sort: 3, bus, way: 1, i, s: 0, lane: 0, mood: 0.85 + this.random() * 0.25, tint: this.random(), vx: 0, vz: 0, spin: 0, loose: 0, seen: false, gap: 99, roll: 0, brake: 0, stands: 0 };
    this.begin(c, 0);
    c.stop = bus.stops.findIndex(m => m > bus.long[i] + 5);
    if (c.stop < 0) c.stop = bus.stops.length;
    const o = Math.hypot(c.x - px, c.z - pz);
    if (o < near * 0.8 || o > FAR || this.cars.some(q => Math.hypot(q.x - c.x, q.z - c.z) < 20)) return;
    this.cars.push(c);
  }
  get buses() { return this.cars.reduce((n, c) => n + (c.sort === 3), 0); }
  // everything at once, for a new place
  fill(px, pz, near, h) {
    this.cars = this.cars.filter(c => { const d = Math.hypot(c.x - px, c.z - pz), stay = d > 25 && d < FAR; if (!stay && c.spot) c.spot.gone = false; return stay; });
    for (let i = 0; i < 300 && this.buses < BUSES - 2; i++) this.spawnBus(px, pz, near, h);
    for (let i = 0; i < 900 && this.cars.length < this.want; i++) this.spawn(px, pz, near, h);
  }
  spawn(px, pz, near = NEAR, h = null) {
    if (this.random() < 0.3 && this.buses < BUSES) this.spawnBus(px, pz, near, h);
    if (this.cars.length >= this.want) return;
    // most of it is put ahead, where it will be met
    const C = this.city, a = h !== null && this.random() < 0.65 ? h - Math.PI / 2 + (this.random() - 0.5) * 1.1 : this.random() * 6.283, d = near + this.random() * (FAR - 40 - near), ids = C.roadBins.in(C.roadBins.cell(px + Math.cos(a) * d, pz + Math.sin(a) * d));
    if (!ids.length) return;
    const i = ids[(this.random() * ids.length) | 0], r = C.roadOf[i], kind = C.roadKind[r] & 31;
    if (kind > 5 || this.random() > WEIGHT[kind]) return;
    let s = this.random(), sort = 0;
    while (sort < 2 && (s -= SORTS[sort].often) > 0) sort++;
    const way = C.roadKind[r] & 32 || this.random() < 0.5 ? 1 : -1;
    const c = { sort, way, i: way > 0 ? i : i + 1, s: 0, lane: this.random() < 0.6 ? 0 : 1, mood: 0.85 + this.random() * 0.35, tint: this.random(), vx: 0, vz: 0, spin: 0, loose: 0, seen: false, gap: 99, roll: 0, brake: 0 };
    this.begin(c, this.random() * this.leg(c).len);
    if (c.end) return;
    const o = Math.hypot(c.x - px, c.z - pz);
    if (o < near * 0.8 || o > FAR || this.cars.some(q => Math.hypot(q.x - c.x, q.z - c.z) < (q.dx * c.dx + q.dz * c.dz > 0.9 ? SPACE : 14))) return;
    this.cars.push(c);
  }
  next(c) {
    if (c.bus) return c.i + 2 < c.bus.long.length && (c.i++, true);
    const end = c.i + c.way, r = this.city.roadOf[end], A = this.city.roadAt;
    const goesOn = c.way > 0 ? end + 1 < A[r + 1] : end > A[r];
    if (goesOn) return (c.i = end), true;
    const P = this.city.roadPts, opts = [];
    let sum = 0;
    const e = c.path.at(-1).d, q0 = this.raw(c, e + c.g.len - 16), q1 = this.raw(c, e + c.g.len - 13), back = { x: (q1[0] - q0[0]) / 3, z: (q1[1] - q0[1]) / 3 };
    for (const i of this.meet.get(P[end * 2] * 65536 + P[end * 2 + 1]) || [])
      for (const way of [1, -1]) {
        const q = this.city.roadOf[i];
        if ((way < 0 && this.city.roadKind[q] & 32) || (way > 0 ? i + 1 >= A[q + 1] : i <= A[q])) continue;
        const [ax, az] = this.pt(i), [bx, bz] = this.pt(i + way), l = Math.hypot(bx - ax, bz - az) || 1, cos = ((bx - ax) * c.g.dx + (bz - az) * c.g.dz) / l;
        if (cos < -0.5 || ((bx - ax) * back.x + (bz - az) * back.z) / l < -0.45) continue; // no turning back, in one corner or in two
        // seldom into a dead end, and not round and round the same block
        const far = way > 0 ? A[q + 1] - 1 : A[q], w = (cos + 0.6) ** 3 * WEIGHT[this.city.roadKind[q] & 31] * (this.city.bypass?.main.has(q) ? 4 : 1) * ((this.meet.get(P[far * 2] * 65536 + P[far * 2 + 1]) || []).length < 2 ? 0.003 : 1) * (c.been?.includes(q) ? 0.04 : 1);
        opts.push([i, way, w]);
        sum += w;
      }
    if (!opts.length) return false;
    let s = this.random() * sum;
    const o = opts.find(q => (s -= q[2]) <= 0) || opts[0];
    [c.i, c.way] = o;
    (c.been ||= []).push(this.city.roadOf[c.i]);
    if (c.been.length > 6) c.been.shift();
    return true;
  }
  // me: the player's car
  update(dt, me, people = []) {
    dt = Math.min(dt, 0.1);
    this.passed.length = 0;
    this.hit = 0;
    const mx = Math.sin(me.h), mz = -Math.cos(me.h);
    for (let n = 0; n < 4 && this.cars.length < this.want; n++) this.spawn(me.x, me.z, NEAR, me.h);
    for (let k = this.cars.length - 1; k >= 0; k--) {
      const c = this.cars[k], size = SORTS[c.sort], far = Math.hypot(c.x - me.x, c.z - me.z);
      if (far > FAR || c.dead) { if (c.spot) c.spot.gone = false; this.cars.splice(k, 1); continue; }
      if (c.loose) {
        // it has been hit: it slides and spins to a stop, and stays there
        c.loose += dt;
        const f = Math.exp(-1.6 * dt);
        c.vx *= f; c.vz *= f; c.spin *= f;
        const x = c.x + c.vx * dt, z = c.z + c.vz * dt;
        if (this.city.indoors(x, z)) c.vx = c.vz = 0;
        else (c.x = x), (c.z = z);
        c.h += c.spin * Math.min(1, Math.hypot(c.vx, c.vz) / 3) * dt; // it does not spin where it stands
        if (c.loose > 12 && far > 90) c.dead = true;
      } else {
        // slows for whatever is in front, in its own lane
        const sight = c.v > 17 ? 125 : 60;
        let room = sight, ease = 99;
        const look = (x, z, l) => {
          const dx = x - c.x, dz = z - c.z, a = dx * c.dx + dz * c.dz, b = Math.abs(dx * c.dz - dz * c.dx);
          if (a > 0 && a < sight && b < 1.9) room = Math.min(room, a - (l + size.long) / 2);
        };
        for (const q of this.cars) if (q !== c && Math.abs(q.x - c.x) < sight && Math.abs(q.z - c.z) < sight && !this.apart(c, q)) {
          const along = q.dx * c.dx + q.dz * c.dz;
          // when two wait for each other, the one that was there first goes
          if (q.loose || (along > -0.3 && !(c.push > 0 && along < 0.8 && c.n < q.n))) look(q.x, q.z, SORTS[q.sort].long);
          // and hangs back from whoever drives in front in any lane, so that there is always a way through
          if (along > 0.9 && !q.loose && q.v > 4) {
            const dx = q.x - c.x, dz = q.z - c.z, a = dx * c.dx + dz * c.dz;
            if (a > 0 && a < SPACE && Math.abs(dx * c.dz - dz * c.dx) < 7) ease = Math.min(ease, q.v * (0.55 + (0.45 * a) / SPACE));
          }
          // it waits for a gap before it turns across or into others who go straight on
          if (c.signal && c.corner > -3 && c.corner < 14 && c.push <= 0 && !q.loose && q.v > 2 && !q.signal && along < 0.7) for (const [x, z] of c.cross) {
            const a = (x - q.x) * q.dx + (z - q.z) * q.dz, b = Math.abs((x - q.x) * q.dz - (z - q.z) * q.dx);
            if (a > -3 && a < 6 + q.v * 2.6 && b < 2.4) room = Math.min(room, Math.max(0, c.corner + 3));
          }
        }
        for (const p of people) if (p.onRoad && Math.abs(p.x - c.x) < 40 && Math.abs(p.z - c.z) < 40) look(p.x, p.z, 1);
        if (me.vx * c.dx + me.vz * c.dz > -3 && !this.apart(c, me)) look(me.x, me.z, 4.6);
        if (this.city.rail) room = Math.min(room, this.city.rail.hold(c.x + (c.dx * size.long) / 2, c.z + (c.dz * size.long) / 2, c.dx, c.dz) + 2.5);
        if ((c.tick -= dt) <= 0) (c.tick = 0.1), this.extend(c), this.plan(c);
        let pull = 0, swing = 0.16, side = c.signal;
        if (c.bus) {
          // a bus pulls in at its stops, and waits there for people to get on. At the end of its route it stays until nobody sees it go
          const { long, stops } = c.bus, [, , p, t = 0, q = p] = this.raw(c, c.s), last = c.stop >= stops.length;
          c.at = p.m + (q.m - p.m) * t;
          const end = (last ? long.at(-1) - 6 : stops[c.stop]) - c.at, stay = 4 + c.tint * 5;
          if (end < 45) (pull = c.dz > 0.8 && end < 14 && inBay(c.x + c.dx * end, c.z + c.dz * end) ? 2 : p.kerb), (side ||= pull > 0.3 ? -1 : 0);
          else if (c.shift > 0.3) side ||= 1;
          if (end < 60) room = Math.min(room, Math.max(0, end) * 0.6 + 3);
          if (c.shift + pull > 0.3 && c.dz > 0.8 && inBay(c.x, c.z)) swing = 0.3; // the bay is short
          if (end < 1.5) {
            if (last) { c.done = true; side = 0; if (far > 220) { c.dead = true; continue; } }
            else if ((c.stands += dt) > stay) c.stop++, (c.stands = 0);
            else if (c.stands > stay - 2 && pull > 0.3) side = 1;
          }
        }
        // where the road ends it stops, and is gone when nobody is near
        if (c.end) { room = Math.min(room, Math.max(0, c.end - c.s - 1) * 0.6 + 3); if (c.end - c.s < 2.5 && (far > 160 || (far > 60 && (c.x - me.x) * mx + (c.z - me.z) * mz < 0))) { c.dead = true; continue; } }
        c.side = side;
        const v = Math.min(c.limit, c.safe, ease, Math.max(0, (room - 3) * 0.7), sight > 60 ? Math.sqrt(13 * Math.max(0, room - 5)) + 3 : 99), dv = clamp(v - c.v, -9 * dt, 2.5 * dt);
        c.brake = dv < -1.5 * dt || c.v < 0.2 ? 1 : 0;
        c.v = Math.max(0, c.v + dv);
        c.wait = c.v < 0.4 && !c.stands && !c.done && !this.city.rail?.gates.some(g => g.shut && Math.hypot(g.x - c.x, g.z - c.z) < 90) ? c.wait + dt : 0;
        c.push = c.wait > (c.signal ? 7 : 2.5) ? 3 : c.push - dt;
        c.s += c.v * dt;
        c.shift += clamp(pull - c.shift, -swing * c.v * dt, swing * c.v * dt);
        this.place(c);
        c.vx = c.dx * c.v;
        c.vz = c.dz * c.v;
      }
      c.roll += (c.loose ? 0 : c.v) * dt;
      if (far < 14 && Math.abs((me.y ?? 0) - (c.y ?? me.y ?? 0)) < 3) this.meetPlayer(c, size, me, mx, mz);
      else if (far > 20) c.gap = 99;
    }
    if (this.parked) this.meetParked(me);
  }
  // parked cars close to the player: solid, and shoved along when hit hard enough
  meetParked(me) {
    const mx = Math.sin(me.h), mz = -Math.cos(me.h), was = new Map(this.still.map(c => [c.spot, c]));
    this.still = this.parked.near(me.x, me.z, 32).map(p => was.get(p) || { spot: p, sort: p.sort, x: p.x, z: p.z, y: p.y, h: p.h, tint: p.tint, dx: 0, dz: 0, v: 0, vx: 0, vz: 0, spin: 0, loose: 0, gap: 99, roll: 0, brake: 0 });
    for (const c of this.still) {
      if (Math.hypot(c.x - me.x, c.z - me.z) > 14) continue;
      this.meetPlayer(c, SORTS[c.sort], me, mx, mz);
      if (c.loose) (c.spot.gone = true), this.cars.push(c);
    }
    this.still = this.still.filter(c => !c.loose);
    if (this.still.length !== was.size || this.still.some(c => !was.has(c.spot))) this.shift = (this.shift || 0) + 1;
  }
  // crash into it, or go by: a pass counts when the player leaves it behind, with how close it was
  meetPlayer(c, size, me, mx, mz) {
    const s = Math.sin(c.h), n = -Math.cos(c.h), half = size.long / 2 - size.wide / 2, own = me.ride?.half ?? 0.92, light = me.ride?.weight ?? 1, r = size.wide / 2 + own;
    let least = 99;
    for (const o of me.ride?.bike ? [0.7, 0, -0.7] : [1.25, 0, -1.25]) {
      const px = me.x + mx * o, pz = me.z + mz * o, a = clamp((px - c.x) * s + (pz - c.z) * n, -half, half), dx = px - (c.x + s * a), dz = pz - (c.z + n * a), d = Math.hypot(dx, dz) || 0.01;
      least = Math.min(least, d - r);
      if (d >= r) continue;
      const nx = dx / d, nz = dz / d, rel = (me.vx - c.vx) * nx + (me.vz - c.vz) * nz, heavy = (c.sort === 3 ? 0.12 : c.sort === 2 ? 0.35 : 0.45) * light;
      me.x += nx * (r - d);
      me.z += nz * (r - d);
      if (rel >= 0) continue;
      me.vx -= nx * rel * 1.25 * (1 - heavy);
      me.vz -= nz * rel * 1.25 * (1 - heavy);
      this.hit = Math.max(this.hit, -rel);
      if (-rel * light > 2.5) {
        c.vx += nx * rel * 1.25 * heavy;
        c.vz += nz * rel * 1.25 * heavy;
        c.spin = clamp(a * (nx * n - nz * s) * rel * 0.05 * heavy, -3, 3);
        c.loose ||= 0.01;
      }
    }
    const ahead = (c.x - me.x) * mx + (c.z - me.z) * mz;
    if (this.hit) c.gap = -1;
    else if (c.gap !== -1) c.gap = Math.min(c.gap, least);
    if (ahead > 0) c.front = true;
    else if (c.front && ahead < -size.long / 2) {
      c.front = false;
      const rel = Math.hypot(me.vx - c.vx, me.vz - c.vz);
      if (!c.spot && c.gap > 0 && c.gap < 2 && me.along > 13 && rel > 7) this.passed.push({ gap: c.gap, x: c.x, z: c.z });
      c.gap = 99;
    }
  }
}
