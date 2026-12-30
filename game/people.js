// People on foot. They keep to the pavements, paths, promenade and pier, there are more of them where the shops are, and
// they always get out of the way: nobody can be run over. Some ride bicycles, on the cycle paths. Numbers only, no drawing.
import { clamp } from './tilt.js';

const FAR = 150, SQUARE = 64;
// how busy each kind of way is, before shops are counted: main roads, side roads, squares, paths. None on service roads
const WEIGHT = [0, 0.5, 0.5, 0.45, 0.22, 0.2, 0.5, 2.2, 0, 0, 0, 0.55, 0.3, 0, 0];

export class People {
  constructor(city, want = 100, random = Math.random) {
    Object.assign(this, { city, want, random, all: [], by: new Map(), meet: new Map(), rides: new Map(), joins: new Map(), busy: new Map(), closed: new Map() });
    const u = 1 / city.unit, B = city.buildPts, P = city.roadPts;
    for (let b = 0; b < city.buildLen.length; b++) if (city.buildLook[b] & 32) {
      const i = city.buildAt[b] * 2, k = this.square(B[i] * u, B[i + 1] * u);
      this.busy.set(k, (this.busy.get(k) || 0) + 1);
    }
    // where bicycles go: the pieces of path in each square, and what meets at each point
    const note = (m, k, v) => { const l = m.get(k); l ? l.push(v) : m.set(k, [v]); };
    for (let r = 0; r < city.roadLen.length; r++) if (city.roadBike[r] >= 32) for (let i = city.roadAt[r]; i < city.roadAt[r + 1]; i++) {
      note(this.joins, P[i * 2] * 65536 + P[i * 2 + 1], i);
      if (i + 1 < city.roadAt[r + 1] && city.path(r)) note(this.rides, this.square((P[i * 2] + P[i * 2 + 2]) * 0.5 * u, (P[i * 2 + 1] + P[i * 2 + 3]) * 0.5 * u), i);
    }
    for (let r = 0; r < city.roadLen.length; r++) {
      if (!WEIGHT[city.roadKind[r] & 31]) continue;
      for (let i = city.roadAt[r]; i < city.roadAt[r + 1]; i++) {
        const k = P[i * 2] * 65536 + P[i * 2 + 1], l = this.meet.get(k);
        l ? l.push(i) : this.meet.set(k, [i]);
        if (i + 1 === city.roadAt[r + 1]) continue;
        const [ax, az] = this.pt(i), [bx, bz] = this.pt(i + 1), n = Math.ceil(Math.hypot(bx - ax, bz - az) / 24) || 1;
        for (let j = 0; j < n; j++) {
          const t = (j + 0.5) / n, q = this.square(ax + (bx - ax) * t, az + (bz - az) * t), l = this.by.get(q);
          l ? l.push([i, t]) : this.by.set(q, [[i, t]]);
        }
      }
    }
  }
  square(x, z) { return Math.floor(x / SQUARE) * 4096 + Math.floor(z / SQUARE); }
  pt(i) { const P = this.city.roadPts, u = 1 / this.city.unit; return [P[i * 2] * u, P[i * 2 + 1] * u]; }
  // a way that goes through a building, such as an arcade: not for them. i is its first point
  inside(i) {
    let b = this.closed.get(i);
    if (b === undefined) {
      const [ax, az] = this.pt(i), [bx, bz] = this.pt(i + 1), n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4) + 1;
      b = !!this.city.rail?.shut.has(i); // a path that would run over the rails
      b ||= az < -1600 && !!this.city.bypass?.closed(i, ax, az, bx, bz);
      if (az > 600) for (let k = 0; k < n && !b; k++) b = !!this.city.shore?.over(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n, ax + ((bx - ax) * (k + 1)) / n, az + ((bz - az) * (k + 1)) / n); // over the edge of the sea wall
      for (let k = 0; k <= n && !b; k++) b = this.city.indoors(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n);
      this.closed.set(i, b);
    }
    return b;
  }
  // the person is on the way from point i to point i + way
  leg(p) {
    const [ax, az] = this.pt(p.i), [bx, bz] = this.pt(p.i + p.way), C = this.city, r = C.roadOf[p.i], w = C.roadWide[r] / 10;
    p.len = Math.hypot(bx - ax, bz - az) || 0.01;
    Object.assign(p, { ax, az, dx: (bx - ax) / p.len, dz: (bz - az) / p.len });
    p.ox = p.oz = 0;
    // bicycles keep left
    if (p.bike) { p.side = 1; p.off = w * 0.22; return; }
    if ((C.roadKind[r] & 31) > 6) {
      // a path beside a road that is drawn over it: they keep to the outside. One that crosses it is left alone
      const x = (ax + bx) / 2, z = (az + bz) / 2, q = C.road(x, z);
      if (q && q.d < 0.6 && (C.roadKind[q.road] & 31) < 7 && Math.abs(q.dx * p.dx + q.dz * p.dz) > 0.75) {
        const l = Math.hypot(x - q.x, z - q.z), [nx, nz] = l > 0.3 ? [(x - q.x) / l, (z - q.z) / l] : [q.dz, -q.dx], out = 0.9 + p.keep * 0.6 - q.d;
        (p.ox = nx * out), (p.oz = nz * out);
      }
    }
    p.off = (C.roadKind[r] & 31) < 7 ? w / 2 + 0.7 + p.keep * 1.1 : w * (0.08 + p.keep * 0.3);
    // where a building stands on that: closer in
    const mid = () => { const s = p.s, k = (p.s = p.len / 2, this.aim(p)); p.s = s; return C.indoors(...k); };
    if (this.wrong(p, p.side)) p.side = -p.side;
    if (mid()) { p.off *= 0.6; p.ox *= 0.4; p.oz *= 0.4; if (mid()) p.side = -p.side; if (mid()) p.off = p.ox = p.oz = 0; }
  }
  aim(p, side = p.side) { const o = p.ox || p.oz ? 0 : (p.off + (p.off > 2 ? this.city.lane(this.city.roadOf[p.i], -side * p.way) : 0)) * side; return [p.ax + p.dx * p.s + p.dz * o + p.ox, p.az + p.dz * p.s - p.dx * o + p.oz]; }
  // the half of the way on that side of it is a bay or other road that the map does not have
  wrong(p, side) { const s = p.s, k = (p.s = p.len / 2, this.aim(p, side)); p.s = s; return this.city.tarred(...k); }
  // the side of the way that is nearer, so that nobody crosses a road without need
  choose(p) {
    const d = s => { const [x, z] = this.aim(p, s); return Math.hypot(x - p.x, z - p.z) + (this.city.indoors(x, z) || this.wrong(p, s) ? 30 : 0); };
    p.side = d(1) <= d(-1) ? 1 : -1;
  }
  next(p) {
    const C = this.city, end = p.i + p.way, r = C.roadOf[end], A = C.roadAt, P = C.roadPts;
    if ((p.way > 0 ? end + 1 < A[r + 1] : end > A[r]) && !this.inside(p.way > 0 ? end : end - 1)) { p.i = end; return this.leg(p); }
    const opts = [];
    let sum = 0;
    for (const i of (p.bike ? this.joins : this.meet).get(P[end * 2] * 65536 + P[end * 2 + 1]) || [])
      for (const way of [1, -1]) {
        const q = C.roadOf[i];
        if ((way > 0 ? i + 1 >= A[q + 1] : i <= A[q]) || this.inside(way > 0 ? i : i - 1)) continue;
        const [ax, az] = this.pt(i), [bx, bz] = this.pt(i + way), cos = ((bx - ax) * p.dx + (bz - az) * p.dz) / (Math.hypot(bx - ax, bz - az) || 1);
        if (cos < -0.95) continue;
        const w = (cos + 1.1) ** 2 * (p.bike ? 1 : WEIGHT[C.roadKind[q] & 31]);
        opts.push([i, way, w]);
        sum += w;
      }
    let s = this.random() * sum;
    const o = opts.find(q => (s -= q[2]) <= 0) || opts[0];
    if (o) [p.i, p.way] = o;
    else (p.i = end), (p.way = -p.way), (p.side = -p.side); // the end of a path: back again
    this.leg(p);
    if (o && !p.bike) { const keep = p.s; p.s = Math.min(1, p.len); this.choose(p); p.s = keep; }
  }
  // how many of them may be on bicycles, which come on top of the people on foot
  get cyclists() { return Math.round(this.want * 0.08); }
  cycle(px, pz, near = 70, h = null) {
    const R = this.random, a = h !== null && R() < 0.7 ? h - Math.PI / 2 + (R() - 0.5) * 1.6 : R() * 6.283, d = near + R() * (FAR - 15 - near), here = this.rides.get(this.square(px + Math.cos(a) * d, pz + Math.sin(a) * d));
    if (!here) return;
    const i = here[(R() * here.length) | 0];
    if (this.inside(i)) return;
    const way = R() < 0.5 ? 1 : -1, p = { bike: true, i: way > 0 ? i : i + 1, way, s: 0, side: 1, keep: 0.5, pace: 4.2 + R() * 2.6, look: R(), tall: 0.95 + R() * 0.1, v: 4, phase: R() * 6, up: 0, high: 0, over: 0, run: 0, rx: 0, rz: 0, tick: R(), onRoad: false, x: 0, z: 0, h: 0 };
    this.leg(p);
    p.s = p.len * R();
    [p.x, p.z] = this.aim(p);
    p.h = Math.atan2(p.dx, -p.dz);
    const o = Math.hypot(p.x - px, p.z - pz);
    if (o < near * 0.8 || o > FAR || this.city.indoors(p.x, p.z) || this.all.some(q => q.bike && Math.hypot(q.x - p.x, q.z - p.z) < 12)) return;
    p.y = this.city.surface(p.x, p.z) + this.city.raise(p.x, p.z) * 1.2 + 0.05;
    if (p.y >= 0.4) this.all.push(p);
  }
  // those who sit at the tables outside the pub. Somebody who has jumped up walks away, and the seat is taken again once nobody is near
  sit(px, pz, near) {
    for (const s of this.city.seats || []) {
      const d = Math.hypot(s.x - px, s.z - pz);
      if (d < near || d > FAR - 10 || this.all.some(p => p.sits === s)) continue;
      const R = this.random, p = { sits: s, x: s.x, z: s.z, h: s.h, s: 0, side: 1, keep: R(), pace: 1.05 + R() * 0.55, look: R(), tall: 0.95 + R() * 0.08, v: 0, phase: R() * 6, up: 0, high: 0, over: 0, run: 0, rx: 0, rz: 0, tick: R(), onRoad: false };
      p.y = this.city.surface(p.x, p.z) + this.city.raise(p.x, p.z) * 1.2 + 0.05;
      // where they go from here, if they have to
      if (s.i === undefined) { let best = 1e9; for (const [k] of this.by.get(this.square(s.x, s.z)) || []) { const [ax, az] = this.pt(k), [bx, bz] = this.pt(k + 1), l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = clamp(((s.x - ax) * (bx - ax) + (s.z - az) * (bz - az)) / l), o = Math.hypot(ax + (bx - ax) * t - s.x, az + (bz - az) * t - s.z); if (o < best) (best = o), (s.i = k), (s.t = t); } }
      if (s.i === undefined) continue;
      (p.i = s.i), (p.way = 1), this.leg(p), (p.s = p.len * s.t);
      this.all.push(p);
    }
  }
  spawn(px, pz, near = 70, h = null) {
    const R = this.random, a = h !== null && R() < 0.7 ? h - Math.PI / 2 + (R() - 0.5) * 1.6 : R() * 6.283, d = near + R() * (FAR - 15 - near), k = this.square(px + Math.cos(a) * d, pz + Math.sin(a) * d), here = this.by.get(k);
    if (!here) return;
    const [i, t] = here[(R() * here.length) | 0], w = WEIGHT[this.city.roadKind[this.city.roadOf[i]] & 31];
    if (R() > w * (0.35 + Math.min(1.4, (this.busy.get(k) || 0) * 0.12))) return;
    if (this.inside(i)) return;
    const way = R() < 0.5 ? 1 : -1, p = { i: way > 0 ? i : i + 1, way, s: 0, side: R() < 0.5 ? 1 : -1, keep: R(), pace: 1.05 + R() * 0.55, look: R(), tall: 0.93 + R() * 0.14, v: 0, phase: R() * 6, up: 0, high: 0, over: 0, run: 0, rx: 0, rz: 0, tick: R(), onRoad: false, x: 0, z: 0, h: 0 };
    // some are out for a run
    if (R() < 0.07) (p.jog = true), (p.pace = 2.5 + R() * 0.7);
    this.leg(p);
    p.s = p.len * (way > 0 ? t : 1 - t);
    [p.x, p.z] = this.aim(p);
    p.h = Math.atan2(p.dx, -p.dz);
    const o = Math.hypot(p.x - px, p.z - pz);
    if (o < near * 0.8 || o > FAR || this.city.indoors(p.x, p.z)) return;
    p.y = this.city.surface(p.x, p.z) + this.city.raise(p.x, p.z) * 1.2 + 0.05;
    if (p.y < 0.4) return;
    this.all.push(p);
    // some walk in twos
    if (!p.jog && R() < 0.35 && this.all.length < this.want) {
      const q = { ...p, keep: (p.keep + 0.5) % 1, look: R(), tall: 0.93 + R() * 0.14, phase: R() * 6 };
      this.leg(q);
      [q.x, q.z] = this.aim(q);
      if (!this.city.indoors(q.x, q.z)) this.all.push(q);
    }
  }
  fill(px, pz, near, h) {
    this.all = this.all.filter(p => { const d = Math.hypot(p.x - px, p.z - pz); return d > 6 && d < FAR; });
    this.sit(px, pz, 6);
    for (let i = 0; i < 300 && this.all.reduce((n, p) => n + !!p.bike, 0) < this.cyclists; i++) this.cycle(px, pz, near, h);
    for (let i = 0; i < 1500 && this.all.length < this.want; i++) this.spawn(px, pz, near, h);
  }
  // me: the player's vehicle. cars: the traffic, of which only what has been knocked loose is a danger
  update(dt, me, cars = []) {
    dt = Math.min(dt, 0.1);
    const C = this.city, bike = me.ride?.bike, danger = [{ x: me.x, z: me.z, h: me.h, vx: me.vx, vz: me.vz, half: me.ride?.half ?? 0.92, long: bike ? 1.05 : 2.3 }];
    for (const c of cars) if (c.loose) danger.push({ x: c.x, z: c.z, h: c.h, vx: c.vx, vz: c.vz, half: 1, long: 2.4 });
    if (this.all.reduce((n, p) => n + !!p.bike, 0) < this.cyclists) this.cycle(me.x, me.z, 70, me.h);
    for (let n = 0; n < 6 && this.all.length < this.want; n++) this.spawn(me.x, me.z, 70, me.h);
    this.sit(me.x, me.z, 70);
    for (let k = this.all.length - 1; k >= 0; k--) {
      const p = this.all[k];
      if (Math.hypot(p.x - me.x, p.z - me.z) > FAR || this.all.length > this.want + this.cyclists + 3 + (this.city.seats?.length || 0)) { this.all.splice(k, 1); continue; }
      if (p.sits && (p.run > 0 || p.over > 0 || p.x !== p.sits.x || p.z !== p.sits.z)) p.sits = null; // up and away
      if (p.sits) p.v = 0;
      else if (p.run > 0) {
        // jumping clear
        p.run -= dt;
        const x = p.x + p.rx * dt, z = p.z + p.rz * dt;
        if (!C.indoors(x, z)) (p.x = x), (p.z = z);
        p.high = Math.max(0, Math.sin(Math.min(1, 1 - p.run / p.leap) * Math.PI)) * 0.45;
        p.v = 0;
        if (p.run <= 0) p.wait = p.bike ? 0.4 : 0.8 + p.look, (p.high = 0);
      } else if (p.wait > 0) {
        // looks back at whoever that was
        p.wait -= dt;
        p.v = 0;
        const to = Math.atan2(me.x - p.x, -(me.z - p.z));
        if (!p.bike) p.h += Math.atan2(Math.sin(to - p.h), Math.cos(to - p.h)) * (1 - Math.exp(-6 * dt));
      } else {
        let [tx, tz] = this.aim(p), dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
        for (let n = 0; d < (p.bike ? 2.4 : 1.2) && n < 8; n++) {
          p.s += 0.5;
          if (p.s > p.len) (p.s = Math.max(0, p.s - p.len)), this.next(p);
          [tx, tz] = this.aim(p);
          (dx = tx - p.x), (dz = tz - p.z), (d = Math.hypot(dx, dz));
        }
        // a little quicker over a road, and no further than the gates of a railway
        if (C.rail?.hold(p.x, p.z, dx / (d || 1), dz / (d || 1)) < 0.4) p.v = 0;
        else p.v += clamp(p.pace * (p.onRoad && !p.bike ? 1.35 : 1) - p.v, -3 * dt, 3 * dt);
        p.x += (dx / (d || 1)) * p.v * dt;
        p.z += (dz / (d || 1)) * p.v * dt;
        const to = Math.atan2(dx, -dz);
        p.h += Math.atan2(Math.sin(to - p.h), Math.cos(to - p.h)) * (1 - Math.exp(-7 * dt));
      }
      if (p.over > 0) p.over -= dt, (p.high = Math.sin(clamp(1 - p.over / 0.8) * Math.PI) * 2.7);
      p.phase += p.v * dt * (p.bike ? 1.5 : p.jog ? 3 : 4.4);
      p.up += clamp((p.run > 0 || p.over > 0 ? 1 : p.wait > 0.5 ? 0.8 : 0) - p.up, -3 * dt, 9 * dt);
      if ((p.tick += dt) > 0.3) {
        p.tick = 0;
        const r = C.road(p.x, p.z);
        // the houses come closer than the pavement is wide: nearer to the road here
        if (C.indoors(p.x, p.z)) { p.off *= 0.8; p.ox *= 0.6; p.oz *= 0.6; p.keep *= 0.5; }
        p.onRoad = !!r && r.d < -0.2 && (C.roadKind[r.road] & 31) < 7;
      }
      for (const c of danger) this.flee(p, c);
      // up and down kerbs in one step
      const y = C.surface(p.x, p.z) + C.raise(p.x, p.z) * 1.2 + 0.05;
      p.y += clamp(y - p.y, -0.9 * dt, 0.9 * dt) + (Math.abs(y - p.y) > 0.3 ? y - p.y : 0);
      // both wheels on the ground
      if (p.bike) { const f = Math.sin(p.h) * 0.53, g = -Math.cos(p.h) * 0.53, at = s => C.surface(p.x + f * s, p.z + g * s) + C.raise(p.x + f * s, p.z + g * s) * 1.2; p.tip = (p.tip || 0) + (Math.atan2(at(1) - at(-1), 1.06) - (p.tip || 0)) * Math.min(1, 12 * dt); }
    }
  }
  flee(p, c) {
    const C = this.city, x = p.x - c.x, z = p.z - c.z, v = Math.hypot(c.vx, c.vz);
    if (p.over > 0) return;
    if (v > 2.5) {
      const fx = c.vx / v, fz = c.vz / v, a = x * fx + z * fz, b = x * -fz + z * fx, t = (a - c.long) / v, room = c.half + 1.3;
      if (a > 0 && t < 1.3 && Math.abs(b) < room) {
        const free = s => { for (const m of [0.8, 1.6]) if (C.indoors(c.x + fx * a - fz * s * (c.half + m), c.z + fz * a + fx * s * (c.half + m))) return false; return true; };
        let s = p.run > 0 ? p.goes : b >= 0 ? 1 : -1;
        if (!(p.run > 0) && !free(s)) s = free(-s) ? -s : 0;
        if (s) {
          const need = room + 0.2 - b * s, quick = clamp((need / Math.max(0.12, t)) * 1.3, 3.5, 16);
          if (!(p.run > 0)) p.run = p.leap = clamp(need / quick, 0.3, 0.9);
          p.goes = s;
          p.rx = -fz * s * quick;
          p.rz = fx * s * quick;
          if (!p.bike) p.h = Math.atan2(p.rx, -p.rz);
        } else if (v > 9) {
          // no room on either side: right over the top
          if (t < 0.36) p.over = 0.8, (p.run = 0);
          return;
        }
      }
    }
    // whatever happens, nobody is ever where the vehicle is
    const sx = Math.sin(c.h), sz = -Math.cos(c.h), a = x * sx + z * sz, b = x * -sz + z * sx, w = c.half + 0.32;
    if (Math.abs(a) < c.long + 0.3 && Math.abs(b) < w) {
      const s = b >= 0 ? 1 : -1, to = q => [c.x + sx * a - sz * q * w, c.z + sz * a + sx * q * w];
      let [nx, nz] = to(s);
      if (C.indoors(nx, nz)) { const o = to(-s); if (!C.indoors(...o)) [nx, nz] = o; }
      p.x = nx;
      p.z = nz;
    }
  }
}
