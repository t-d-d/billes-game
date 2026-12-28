// Other cars. They keep left, follow the real roads, turn at junctions and slow down behind each other. Numbers only, no drawing.
import { clamp } from './tilt.js';

export const SORTS = [
  { name: 'hatch', long: 4.1, wide: 1.8, often: 0.53 },
  { name: 'suv', long: 4.6, wide: 1.92, often: 0.3 },
  { name: 'van', long: 5.4, wide: 2.05, often: 0.17 },
  { name: 'bus', long: 11, wide: 2.55, often: 0 }, // only on real routes,
];
const NEAR = 130, FAR = 460;
const WEIGHT = [1, 1, 0.8, 0.6, 0.06, 0.3]; // how busy each kind of road is

const BUSES = 9, SQUARE = 64;

export class Traffic {
  // routes: data/buses.json. Each has n, its number, to, where it goes, at, its points, and stops, in metres along it
  constructor(city, want = 64, random = Math.random, routes = [], parked = null) {
    Object.assign(this, { city, want, random, parked, still: [], cars: [], passed: [], hit: 0, routes, by: new Map() });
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
  // the car is between point i and point i + way
  leg(c) {
    if (c.bus) return this.busLeg(c);
    const [ax, az] = this.pt(c.i), [bx, bz] = this.pt(c.i + c.way);
    c.len = Math.hypot(bx - ax, bz - az) || 0.01;
    c.dx = (bx - ax) / c.len;
    c.dz = (bz - az) / c.len;
    c.ax = ax;
    c.az = az;
    const r = this.city.roadOf[c.i], w = this.city.roadWide[r] / 10, kind = this.city.roadKind[r] & 31;
    c.one = this.city.roadKind[r] & 32;
    // wide roads have two lanes each way
    const lanes = w > 10 || (c.one && w > 6.8) ? 2 : 1;
    c.want = c.one ? (lanes === 2 ? (c.lane ? 0.25 : -0.25) * w : 0) : lanes === 2 ? (c.lane ? 0.125 : 0.375) * w : this.narrow(kind, w) ? 1.06 : Math.min(w * 0.25, 2.2);
    if (c.one) c.want = -c.want;
    c.limit = (kind < 2 ? 15.5 : kind < 4 ? 13 : 9) * c.mood;
  }
  // side streets have parked cars on both sides, so everyone keeps near the middle
  narrow(kind, w) { return (kind === 4 || kind === 5) && w >= 7 && w <= 8; }
  busLeg(c) {
    const { at, long } = c.bus, u = 1 / this.city.unit, i = c.i * 4, bend = k => { const a = Math.atan2(at[k + 4] - at[k], at[k + 5] - at[k + 1]), b = Math.atan2(at[k + 8] - at[k + 4], at[k + 9] - at[k + 5]); return Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))); };
    c.ax = at[i] * u;
    c.az = at[i + 1] * u;
    c.len = long[c.i + 1] - long[c.i] || 0.01;
    c.dx = (at[i + 4] * u - c.ax) / c.len;
    c.dz = (at[i + 5] * u - c.az) / c.len;
    const w = at[i + 6] / 10, one = at[i + 7];
    c.one = one;
    // always the lane by the kerb. Against a one-way street it has a lane of its own there
    c.want = one === 1 ? (w > 6.8 ? 0.25 * w : 0) : one ? Math.max(0, w / 2 - 1.6) : w > 10 ? 0.375 * w : w < 8 ? 1.1 : Math.min(w * 0.25, 2.2);
    // in a side street with parked cars it stops where it is
    c.kerb = w < 8 ? c.want : Math.max(c.want, w / 2 - 1.5);
    c.limit = 12 * c.mood;
    // slows down for the corners just ahead
    for (let k = c.i; k + 2 < long.length && long[k + 1] - long[c.i + 1] < 12; k++) if (bend(k * 4) > 0.6) c.limit = Math.min(c.limit, 6);
  }
  // a bus on one of the real routes that come by here
  spawnBus(px, pz, near = NEAR, h = null) {
    const a = h !== null && this.random() < 0.65 ? h - Math.PI / 2 + (this.random() - 0.5) * 1.1 : this.random() * 6.283, d = near + this.random() * (FAR - 40 - near), here = this.by.get(this.square(px + Math.cos(a) * d, pz + Math.sin(a) * d));
    if (!here) return;
    let s = this.random() * here.reduce((n, [r]) => n + this.routes[r].often, 0);
    const [n, i] = here.find(([r]) => (s -= this.routes[r].often) <= 0) || here[0], bus = this.routes[n];
    // the same one does not come twice
    if (this.cars.some(q => q.bus === bus && Math.abs(q.i - i) < 1e4 && Math.abs(bus.long[q.i] - bus.long[i]) < 700)) return;
    const c = { sort: 3, bus, way: 1, i, s: 0, lane: 0, mood: 0.85 + this.random() * 0.25, tint: this.random(), vx: 0, vz: 0, spin: 0, loose: 0, seen: false, gap: 99, roll: 0, brake: 0, stands: 0 };
    this.leg(c);
    c.stop = bus.stops.findIndex(m => m > bus.long[i] + 5);
    if (c.stop < 0) c.stop = bus.stops.length;
    c.off = c.want;
    c.v = c.limit;
    c.h = Math.atan2(c.dx, -c.dz);
    this.place(c);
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
    const c = { sort, way, i: way > 0 ? i : i + 1, s: 0, lane: this.random() < 0.5 ? 0 : 1, mood: 0.85 + this.random() * 0.35, tint: this.random(), vx: 0, vz: 0, spin: 0, loose: 0, seen: false, gap: 99, roll: 0, brake: 0 };
    this.leg(c);
    c.s = this.random() * c.len;
    c.off = c.want;
    c.v = c.limit;
    c.h = Math.atan2(c.dx, -c.dz);
    this.place(c);
    const o = Math.hypot(c.x - px, c.z - pz);
    if (o < near * 0.8 || o > FAR || this.cars.some(q => Math.hypot(q.x - c.x, q.z - c.z) < 14)) return;
    this.cars.push(c);
  }
  place(c) {
    // off is how far to the left of the middle
    c.x = c.ax + c.dx * c.s + c.dz * c.off;
    c.z = c.az + c.dz * c.s - c.dx * c.off;
  }
  next(c) {
    if (c.bus) return c.i + 2 < c.bus.long.length && (c.i++, true);
    const end = c.i + c.way, r = this.city.roadOf[end], A = this.city.roadAt;
    const goesOn = c.way > 0 ? end + 1 < A[r + 1] : end > A[r];
    if (goesOn) return (c.i = end), true;
    const P = this.city.roadPts, opts = [];
    let sum = 0;
    for (const i of this.meet.get(P[end * 2] * 65536 + P[end * 2 + 1]) || [])
      for (const way of [1, -1]) {
        const q = this.city.roadOf[i];
        if ((way < 0 && this.city.roadKind[q] & 32) || (way > 0 ? i + 1 >= A[q + 1] : i <= A[q])) continue;
        const [ax, az] = this.pt(i), [bx, bz] = this.pt(i + way), l = Math.hypot(bx - ax, bz - az) || 1, cos = ((bx - ax) * c.dx + (bz - az) * c.dz) / l;
        if (cos < -0.5) continue;
        const w = (cos + 0.6) ** 3 * WEIGHT[this.city.roadKind[q] & 31];
        opts.push([i, way, w]);
        sum += w;
      }
    if (!opts.length) return false;
    let s = this.random() * sum;
    const o = opts.find(q => (s -= q[2]) <= 0) || opts[0];
    [c.i, c.way] = o;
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
        c.h += c.spin * dt;
        if (c.loose > 12 && far > 90) c.dead = true;
      } else {
        // slows for whatever is in front, in its own lane
        let room = 60;
        const look = (x, z, l) => {
          const dx = x - c.x, dz = z - c.z, a = dx * c.dx + dz * c.dz, b = Math.abs(dx * c.dz - dz * c.dx);
          if (a > 0 && a < 60 && b < 1.9) room = Math.min(room, a - (l + size.long) / 2);
        };
        for (const q of this.cars) if (q !== c && Math.abs(q.x - c.x) < 60 && Math.abs(q.z - c.z) < 60 && (q.loose || q.dx * c.dx + q.dz * c.dz > -0.3)) look(q.x, q.z, SORTS[q.sort].long);
        for (const p of people) if (p.onRoad && Math.abs(p.x - c.x) < 40 && Math.abs(p.z - c.z) < 40) look(p.x, p.z, 1);
        if (me.vx * c.dx + me.vz * c.dz > -3) look(me.x, me.z, 4.6);
        let want = c.want;
        if (c.bus) {
          // a bus pulls in at its stops, and waits there for people to get on. At the end of its route it stays until nobody sees it go
          const { long, stops } = c.bus, last = c.stop >= stops.length, end = (last ? long.at(-1) - 6 : stops[c.stop]) - long[c.i] - c.s;
          if (end < 45) want = c.kerb;
          if (end < 60) room = Math.min(room, Math.max(0, end) * 0.6 + 3);
          if (end < 1.5) {
            if (last) { c.done = true; if (far > 220) { c.dead = true; continue; } }
            else if ((c.stands += dt) > 4 + c.tint * 5) c.stop++, (c.stands = 0);
          }
        }
        const v = Math.min(c.limit, Math.max(0, (room - 3) * 0.7)), dv = clamp(v - c.v, -9 * dt, 2.5 * dt);
        c.brake = dv < -3 * dt ? 1 : 0;
        c.v = Math.max(0, c.v + dv);
        c.s += c.v * dt;
        let lost = false;
        while (c.s > c.len) {
          c.s -= c.len;
          if (!this.next(c)) { lost = true; break; }
          this.leg(c);
        }
        if (lost) { c.dead = true; continue; }
        c.off += clamp(want - c.off, -1.5 * dt, 1.5 * dt);
        // corners are rounded off by following the line loosely
        const ox = c.x, oz = c.z;
        this.place(c);
        const f = 1 - Math.exp(-7 * dt);
        if (Math.hypot(c.x - ox, c.z - oz) < 12) (c.x = ox + (c.x - ox) * Math.max(f, 0.12)), (c.z = oz + (c.z - oz) * Math.max(f, 0.12));
        const to = Math.atan2(c.dx, -c.dz), turn = Math.atan2(Math.sin(to - c.h), Math.cos(to - c.h));
        c.h += turn * (1 - Math.exp(-5 * dt));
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
