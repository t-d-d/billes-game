// How the car drives. Numbers only: metres, seconds, and h, the compass direction it points in (0 north, to the right is more).
import { clamp } from './tilt.js';
import { KERB } from './city.js';

export const TOP = 82; // metres a second: 183 miles an hour
const LET_GO = 1.1, // seconds without gas before a wheelie comes down
  KICK = 1.25, // how hard a kerb throws it up, metres a second
  STEP = 1 / 120;
//                 road  paving grass wood shingle  sea
const GROUND = {
  road: { grip: 8, drag: 0, top: 1 },
  paving: { grip: 6.5, drag: 0.4, top: 0.9 },
  grass: { grip: 3.6, drag: 1.8, top: 0.42 },
  shingle: { grip: 3, drag: 3.2, top: 0.28 },
};
// What can be driven. top is where the pull runs out, in metres a second; half is half its width, ends where its two ends
// touch things; tight is how small a circle it turns when slow with the wheel right over, calm the same for small tilts, climb how high a step it can ride up, hold how hard it corners when fast, slide how loose the back
// gets under hard braking. The scooter reaches 200 miles an hour and the trail
// bike 120, far more than real ones. fade says how late the pull runs out: a high number pulls hard nearly to the top
const MUD = { road: { grip: 8, drag: 0, top: 1 }, paving: { grip: 7.5, drag: 0.1, top: 1 }, grass: { grip: 6.6, drag: 0.4, top: 0.94 }, shingle: { grip: 5, drag: 1.2, top: 0.7 } };
export const RIDES = {
  car: { top: TOP, go: 13, stop: 27, back: 10, half: 0.92, climb: 0.26, wall: 1, ends: [1.3, -1.2], calm: 6, tight: 3.9, hold: 2.3, slide: 0.3, quick: 1, ground: GROUND, weight: 1 },
  scooter: { bike: true, top: 92.6, go: 13.5, fade: 4, stop: 27, back: 2.5, half: 0.4, climb: 0.34, wall: 0.42, ends: [0.72, -0.72], calm: 4.4, tight: 2.8, hold: 2.5, slide: 0.65, quick: 1.15, ground: GROUND, weight: 0.3 },
  dirt: { bike: true, electric: true, top: 55.1, go: 14, fade: 4, stop: 24, back: 2.5, half: 0.36, climb: 0.47, wall: 0.4, ends: [0.68, -0.68], calm: 3.5, tight: 2.2, hold: 2.7, slide: 0.35, quick: 1.35, ground: MUD, weight: 0.2 },
};
const NAMES = ['grass', 'paving', 'grass', 'grass', 'shingle', 'grass'];

export class Car {
  constructor(city) {
    this.city = city;
    this.ride = RIDES.car;
    this.put(0, 0, 0);
  }
  // from: how high it is, for a place on a bridge or in the tunnel of the bypass
  put(x, z, h, from) {
    Object.assign(this, { x, z, h, vx: 0, vz: 0, vy: 0, steer: 0, yaw: 0, hold: 1, wheelie: false, lift: 0, idle: 0, still: 0, slip: 0, bump: 0, wet: 0, air: 0, rate: [0, 0, 0], armed: 0, flight: null, lip: null, left: 0, on: 'road', along: 0, side: 0, gas: 0 });
    // kerbs: how high each wheel stands on a pavement, front left and right, then back; what the springs do with it; and how hard the last knock was
    const up = this.city.raise?.(x, z) || 0;
    Object.assign(this, { wheels: [up, up, up, up], over: [up, up], calmed: [0, 0], rise: up, bob: 0, bobV: 0, tip: 0, tipV: 0, jolt: 0 });
    this.y = this.city.surface(x, z, from) + up;
    this.street ??= '';
    this.safe = { x, z, h, y: this.y };
  }
  // change to another vehicle, on the spot
  become(name) {
    this.ride = RIDES[name] || RIDES.car;
    this.wheelie = false;
    this.lift = 0;
  }
  // The front wheel of a bike comes up and stays up. Only the brake brings it down, or letting go of the gas for too long
  pop() {
    if (!this.ride.bike || this.wet) return;
    this.wheelie = true;
    this.idle = 0;
  }
  // how steeply the ground rises towards h, d metres on
  steepAt(d, h = this.h, r = 0.15) {
    const s = Math.sin(h), c = -Math.cos(h), y = q => this.city.surface(this.x + s * q, this.z + c * q), m = (y(d + r) - y(d - r)) / (2 * r);
    return Math.abs(m) < 5 ? m : 0;
  }
  // The jump button, for the two bikes in the skatepark. It waits for the top of the ramp ahead; there the bike goes up, turns
  // round in the air and comes down the same ramp. With no ramp ahead it is a little hop
  jump() {
    const c = this.city;
    if (!this.ride.bike || this.wet || this.flight || !c.skate?.inside(this.x, this.z)) return;
    // pressed a moment late, just off the top: that ramp still counts
    if (this.air) return void (this.lip && this.air < 0.7 && this.turn(this.lip));
    for (let d = 0, far = Math.max(9, this.along * 2.2); d < far; d += 0.3) if (this.steepAt(d) > 0.4 && this.steepAt(d + 0.3) > 0.3) return void (this.armed = 3.2);
    this.vy = 3.6;
    this.y += 0.07;
    this.air = 0.001;
    this.rate = [0, 0, 0];
  }
  // from the top of a ramp { x, z, h, v }: where on it to come down, how high to go and for how long
  turn({ x, z, h, v }) {
    const c = this.city, s = Math.sin(h), k = -Math.cos(h), at = d => c.surface(x - s * d, z - k * d);
    // the first spot behind the top that is not too steep to ride away from
    let d = 0.3, best = 9;
    for (let q = 0.3; q < 2.4; q += 0.05) { const m = (at(q - 0.15) - at(q + 0.15)) / 0.3, bad = m < 0.35 ? 2 + 0.35 - m : m > 1.2 ? m - 1.2 : 0; if (bad < best - 1e-6) (best = bad), (d = q); }
    const up = Math.max(this.vy, clamp(3.6 + v * 0.32, 4.6, 8)), y = at(d), T = (up + Math.sqrt(up * up + 28 * Math.max(0, this.y - y))) / 14;
    this.flight = { t: 0, T, up, y0: this.y, y1: y, x0: this.x, z0: this.z, x1: x - s * d, z1: z - k * d, h0: this.h, h, way: this.steer < 0 ? -1 : 1, v: clamp(v * 0.95, 5.5, 10), out: clamp(v * 0.2, 0.8, 1.8) };
    this.armed = 0;
    this.wheelie = false;
  }
  fly(dt) {
    const f = this.flight, c = this.city;
    f.t += dt;
    const q = Math.min(1, f.t / f.T), a = q * q * (3 - 2 * q), s = Math.sin(f.h), k = -Math.cos(f.h), o = f.out * q * (1 - q) * (1 - q) * 2.6;
    this.x = f.x0 + (f.x1 - f.x0) * a + s * o;
    this.z = f.z0 + (f.z1 - f.z0) * a + k * o;
    this.vy = f.up - 14 * f.t;
    this.y = Math.max(f.y0 + f.up * f.t - 7 * f.t * f.t, c.surface(this.x, this.z));
    // half a turn, begun and ended softly, that ends exactly the way it came
    const b = Math.min(1, q / 0.92), off = Math.atan2(Math.sin(f.h - f.h0), Math.cos(f.h - f.h0));
    this.h = f.h0 + (off + f.way * Math.PI) * b * b * (3 - 2 * b);
    this.air += dt;
    this.along = f.v;
    this.side = this.slip = this.yaw = 0;
    this.vx = Math.sin(this.h) * f.v;
    this.vz = -Math.cos(this.h) * f.v;
    if (q < 1) return;
    this.h = Math.atan2(Math.sin(f.h + Math.PI), Math.cos(f.h + Math.PI));
    this.vx = -s * f.v;
    this.vz = -k * f.v;
    this.y = c.surface(this.x, this.z);
    this.knock(0.9, -1);
    this.vy = this.air = 0;
    this.rate = [0, 0, 0];
    this.flight = this.lip = null;
    this.landed = (this.landed || 0) + 1;
  }
  // on the nearest road, on the left as in Britain, pointing the way it was going
  rescue(x = this.safe.x, z = this.safe.z, h = this.safe.h) {
    let r = null;
    for (const far of [0, 32, 128, 512, 2048]) if ((r = this.city.road(x, z, far))) break;
    if (!r) return;
    const one = this.city.roadKind[r.road] & 32,
      same = Math.sin(h) * r.dx - Math.cos(h) * r.dz >= 0 || one ? 1 : -1,
      dx = r.dx * same,
      dz = r.dz * same,
      off = one ? 0 : this.city.roadWide[r.road] / 40;
    this.put(r.x + dz * off, r.z - dx * off, Math.atan2(dx, -dz), (this.city.bypass?.level(r.road, r.x, r.z) ?? 1e9) + 1);
  }
  update(dt, inp) {
    this.bump = 0;
    this.jolt = 0;
    if (inp.wheelie) this.pop();
    if (inp.jump) this.jump();
    this.left += Math.min(dt, 0.1);
    while (this.left >= STEP) {
      this.left -= STEP;
      this.step(STEP, inp);
    }
  }
  step(dt, { steer = 0, gas = 0, brake = 0 }) {
    const c = this.city, I = this.ride;
    this.y -= this.rise; // from here on y is the ground, until the kerbs are added at the end
    this.kerbs(dt);
    this.gas = gas;
    if (this.flight) {
      this.fly(dt);
      this.y += this.rise;
      return;
    }
    if (this.armed > 0) {
      this.armed -= dt;
      if (brake > 0.1 || this.wet) this.armed = 0;
    }
    if (this.wheelie) {
      this.idle = gas > 0.1 ? 0 : this.idle + dt;
      if (brake > 0.1 || this.idle > LET_GO || this.wet) this.wheelie = false;
    }
    this.lift += ((this.wheelie ? 1 : 0) - this.lift) * (1 - Math.exp(-(this.wheelie ? 5 : 7) * dt));
    // the wheel goes back to the middle faster than it leaves it
    const turnIn = (Math.abs(steer) < Math.abs(this.steer) || steer * this.steer < 0 ? 7 : 4) * I.quick * dt;
    this.steer += clamp(steer - this.steer, -turnIn, turnIn);
    const fx = Math.sin(this.h), fz = -Math.cos(this.h), rx = -fz, rz = fx;
    let v = this.vx * fx + this.vz * fz,
      s = this.vx * rx + this.vz * rz;
    const road = c.road(this.x, this.z),
      onRoad = c.tarred?.(this.x, this.z) || road && road.d < 0.6 + Math.max(c.lane?.(road.road, 1) || 0, c.lane?.(road.road, -1) || 0),
      deck = this.y > c.pierHigh - 1 && c.onPier(this.x, this.z);
    this.on = onRoad ? 'road' : deck || this.over[0] + this.over[1] > 0.05 || c.parkland?.paved(this.x, this.z) || c.queens?.paved(this.x, this.z) ? 'paving' : NAMES[c.kindAt(this.x, this.z)];
    if (road && road.d < 8 && c.roadName[road.road]) this.street = c.names[c.roadName[road.road]];
    else if (this.z > 900) this.street = c.shore?.street(this.x, this.z) || this.street;
    if (deck) this.street = 'Brighton Palace Pier';
    const skate = !!c.skate?.inside(this.x, this.z);
    if (skate) this.on = 'road', this.street = 'The Level';
    if (c.station?.inside(this.x, this.z)) this.street = 'Brighton station';
    const g = I.ground[this.on];
    if (this.wet) {
      // in the sea
      this.wet += dt;
      this.vx *= 1 - 2.5 * dt;
      this.vz *= 1 - 2.5 * dt;
      this.y = Math.max(this.y - 0.9 * dt, -1.6);
      this.x += this.vx * dt;
      this.z += this.vz * dt;
      this.rise = 0;
      return;
    }
    if (!this.air) {
      const top = I.top * g.top,
        slope = (c.surface(this.x + fx * 2, this.z + fz * 2, this.y + 1) - c.surface(this.x - fx * 2, this.z - fz * 2, this.y + 1)) / 4;
      // speeding up fades towards the top speed; over it, on slower ground, it is held back
      if (gas) v += gas * I.go * (v < 0 ? 1.6 : Math.max(-0.6, 1 - (v / top) ** (I.fade || 2))) * dt;
      if (skate) {
        // banks and bowls: the full pull of a slope, measured close to the wheels
        const m = clamp((c.surface(this.x + fx * 0.3, this.z + fz * 0.3) - c.surface(this.x - fx * 0.3, this.z - fz * 0.3)) / 0.6, -3, 3);
        this.steep = Math.abs(m) < 2.9 ? m : 0;
        v -= (this.steep / Math.hypot(1, this.steep)) * 9.8 * dt;
        // waiting to jump, it always has enough speed to reach the top
        if (this.armed > 0 && this.steep > 0.25 && v > 0) v = Math.max(v, 5.5);
        // the top of a ramp: here it is steep, and just ahead no longer
        if (this.steep > 0.35) {
          this.lip = { x: this.x, z: this.z, h: this.h, v };
          const on = 0.22 + v * 0.03, y = q => c.surface(this.x + fx * q, this.z + fz * q);
          if (this.armed > 0 && this.steepAt(on, this.h, 0.08) < 0.3 && y(0) - y(-1.6) > 0.3) {
            this.along = v;
            this.turn(this.lip);
            this.y += this.rise;
            return;
          }
        } else if (this.lip && Math.hypot(this.x - this.lip.x, this.z - this.lip.z) > 1.5) this.lip = null;
      } else {
        this.steep = 0;
        v -= clamp(slope, -0.4, 0.4) * 5 * dt;
      }
      const roll = (0.5 + 0.012 * Math.abs(v) + g.drag * Math.min(1, Math.abs(v) / 8) + (gas || brake ? 0 : 1.2)) * dt;
      v = Math.abs(v) < roll && !gas ? 0 : v - Math.sign(v) * roll;
      if (brake) {
        if (v > 0.3) {
          v = Math.max(0, v - brake * I.stop * Math.min(1, g.grip / 5) * dt);
          this.still = 0;
        } else if ((this.still += dt) > 0.5) v = Math.max(-I.back * brake, v - brake * 7 * dt);
        else v = Math.min(v, 0);
      } else this.still = 0;
      // turning: tight when slow, and calmer the faster it goes, so that the same tilt never throws it off the road
      const fast = Math.abs(v),
        calm = Math.min(fast / I.calm, (g.grip * I.hold) / Math.max(4, fast) + 0.02),
        // the wheel right over turns much tighter than that, most of all below 45 miles an hour. A small tilt stays calm
        full = Math.min(fast / I.tight, ((g.grip * I.hold) / Math.max(4, fast) + 0.02) * (1.15 + 0.5 * clamp((48 - fast) / 28))),
        most = calm + (full - calm) * Math.abs(this.steer) ** 1.4,
        // braking hard in a bend lets the back slide out; the grip comes back bit by bit, so it can be caught
        slide = brake > 0.4 && Math.abs(this.steer) > 0.45 && v > 12;
      this.hold += clamp((slide ? I.slide : 1) - this.hold, -4 * dt, 1.6 * dt);
      this.yaw += (this.steer * most * Math.sign(v) * (slide ? 1.35 : 1) - this.yaw) * (1 - Math.exp(-11 * dt));
      this.h += this.yaw * dt;
      s *= Math.exp(-g.grip * this.hold * dt);
      // never so far round that it spins
      s = clamp(s, -0.6 * fast - 1, 0.6 * fast + 1);
      // the speed that a slide takes away mostly comes back forwards
      this.slip = Math.abs(s);
      const nx = Math.sin(this.h), nz = -Math.cos(this.h);
      this.vx = fx * v + rx * s;
      this.vz = fz * v + rz * s;
      const v2 = this.vx * nx + this.vz * nz,
        kept = Math.sign(v2) * Math.sqrt(Math.max(0, v2 * v2 + (Math.abs(v) > Math.abs(v2) ? 0.85 * (v * v - v2 * v2) : 0)));
      const s2 = this.vx * -nz + this.vz * nx;
      this.vx = nx * kept - nz * s2;
      this.vz = nz * kept + nx * s2;
      v = kept;
      s = s2;
    } else this.slip = 0;
    this.along = v;
    this.side = s;
    const was = [this.x, this.z, c.indoors(this.x, this.z)];
    // up a steep bank the same speed covers less ground
    const flat = this.air ? 1 : 1 / Math.hypot(1, this.steep || 0);
    this.x += this.vx * dt * flat;
    this.z += this.vz * dt * flat;
    for (const o of I.ends) this.touch(o);
    // something stands at the top, such as a ledge: it jumps in front of it
    if (this.armed > 0 && this.lip && this.bump > 0.2) {
      [this.x, this.z] = was;
      this.along = v;
      this.turn(this.lip);
      this.y += this.rise;
      return;
    }
    // squeezed between two walls it could be pushed into one: then it stays where it was
    if (!was[2] && c.indoors(this.x, this.z)) {
      [this.x, this.z] = was;
      this.bump = Math.max(this.bump, Math.abs(v));
      this.vx *= -0.2;
      this.vz *= -0.2;
    }
    const m = 30;
    if (this.x < c.x0 + m || this.x > c.x1 - m || this.z < c.z0 + m || this.z > c.z1 - m) {
      this.x = clamp(this.x, c.x0 + m, c.x1 - m);
      this.z = clamp(this.z, c.z0 + m, c.z1 - m);
      this.vx *= 0.9;
      this.vz *= 0.9;
      this.edge = true;
    } else this.edge = false;
    // up and down: it follows the ground, and leaves it where the ground drops away faster than it falls
    const f = c.surface(this.x, this.z, this.y + 1);
    this.vy -= 14 * dt;
    const y = this.y + this.vy * dt, up = f - this.y, moved = Math.hypot(this.vx, this.vz) * dt * flat;
    if (skate && up > I.climb + 3.2 * moved) {
      // too high a step: it stops there
      [this.x, this.z] = was;
      this.bump = Math.max(this.bump, Math.abs(v) * 0.7);
      this.vx *= -0.25;
      this.vz *= -0.25;
      this.y = Math.max(y, c.surface(this.x, this.z));
      if (this.y > c.surface(this.x, this.z)) this.air += dt;
    } else if (skate && !this.air && up > 0.07 + 3.2 * moved) {
      // a low ledge or a stair: up it with a knock
      this.y = f;
      this.vy = 0;
      this.rate = [0, 0, 0];
      this.knock(up / KERB, 0);
    } else
    if (y <= f + (this.air ? 0 : 0.06)) {
      if (skate && this.air > 0.12) {
        // coming down on a slope turns the fall into speed along it
        const m = (c.surface(this.x + fx * 0.3, this.z + fz * 0.3) - c.surface(this.x - fx * 0.3, this.z - fz * 0.3)) / 0.6, k = Math.abs(m) < 2.9 ? 1 / Math.hypot(1, m) : 0, now = this.vx * fx + this.vz * fz, to = k ? now * k + this.vy * m * k : now;
        this.vx += fx * (to - now);
        this.vz += fz * (to - now);
        this.knock(Math.min(1.6, -this.vy * 0.16), -1);
      } else if (this.air > 0.25) this.bump = Math.max(this.bump, -this.vy * 0.6);
      // it leaves the ground as fast as the slope before was rising. A step up, such as the edge of the concrete, is over in an
      // instant: it knocks, but it never throws
      const rate = (f - this.y) / dt, sudden = (rate - this.rate[0]) * dt;
      if (!this.air && sudden > 0.03 + 0.5 * moved) this.knock(Math.min(1, sudden / KERB), 1);
      this.vy = this.air ? 0 : clamp(Math.min(rate, Math.max(0, Math.min(...this.rate))), -30, skate ? 10.5 : 9);
      // a gentle bank in the skatepark hardly lifts it: only real ramps do
      if (skate && this.vy > 0) this.vy *= clamp((this.vy * dt / (moved || 1) - 0.1) / 0.3, 0.25, 1);
      this.rate = this.air ? [0, 0, 0] : [rate, this.rate[0], this.rate[1]];
      this.y = f;
      this.air = 0;
    } else {
      if (!this.air && flat < 0.98) (this.vx *= flat), (this.vz *= flat);
      this.y = y;
      this.rate = [0, 0, 0];
      this.air += dt;
    }
    this.y += this.rise;
    if (this.y - this.rise < -0.15 && c.floor(this.x, this.z) < -0.1) this.wet = dt;
    if (onRoad && !this.air && this.y > 0.5) this.safe = { x: this.x, z: this.z, h: this.h, y: this.y };
  }
  // a knock from below: hard is 1 for a kerb at speed
  knock(hard, way = 1) {
    hard = Math.min(1.6, hard * 0.6);
    this.bobV += (way < 0 ? -1 : 1) * hard * KICK;
    this.jolt = Math.max(this.jolt, hard);
  }
  // Up and down kerbs. Each end of the car that goes over one throws it up or drops it, harder the faster it goes. It never turns
  // the car, and only takes a little speed off on the way up
  kerbs(dt) {
    if (!this.city.raise) return;
    const s = Math.sin(this.h), c = -Math.cos(this.h), I = this.ride, half = I.bike ? 0 : 0.75, v = Math.hypot(this.vx, this.vz);
    for (const e of [0, 1]) {
      const o = I.ends[e] * (I.bike ? 0.95 : 1), x = this.x + s * o, z = this.z + c * o, l = this.city.raise(x - c * -half, z + s * -half), r = half ? this.city.raise(x + c * -half, z - s * -half) : l, up = (l + r) / 2, by = up - this.over[e];
      const k = 1 - Math.exp(-45 * dt);
      this.wheels[e * 2] += (l - this.wheels[e * 2]) * k;
      this.wheels[e * 2 + 1] += (r - this.wheels[e * 2 + 1]) * k;
      this.over[e] = up;
      this.calmed[e] = Math.max(0, this.calmed[e] - dt * 5);
      // a slope is climbed bit by bit: only a sudden step knocks. A front wheel in the air misses it
      if (Math.abs(by) < 0.025 || this.air || this.wet || (e === 0 && this.lift > 0.5)) continue;
      const hard = (Math.abs(by) / KERB) * (0.3 + 0.7 * clamp(v / 22)) * (1 - this.calmed[e]);
      this.calmed[e] = 0.8;
      this.bobV += Math.sign(by) * hard * KICK * (I.bike ? 1.15 : 1);
      this.tipV += Math.sign(by) * (e ? -1 : 1) * hard * (I.bike ? 1.5 : 0.9);
      this.jolt = Math.max(this.jolt, hard);
      if (by > 0) (this.vx *= 1 - 0.025 * hard), (this.vz *= 1 - 0.025 * hard);
    }
    this.rise = (this.wheels[0] + this.wheels[1] + this.wheels[2] + this.wheels[3]) / 4;
    this.bobV += (-230 * this.bob - 8 * this.bobV) * dt;
    this.bob += this.bobV * dt;
    this.tipV += (-260 * this.tip - 9 * this.tipV) * dt;
    this.tip += this.tipV * dt;
  }
  touch(o) {
    const c = this.city,
      px = Math.sin(this.h) * o,
      pz = -Math.cos(this.h) * o;
    const hit = (nx, nz, deep) => {
      this.x += nx * deep;
      this.z += nz * deep;
      // the end that hits is pushed round, so that it slides along a wall
      this.h += clamp((px * nz - pz * nx) * deep * 0.35, -0.05, 0.05);
      const n = this.vx * nx + this.vz * nz;
      if (n >= 0) return;
      this.vx -= nx * n * 1.25;
      this.vz -= nz * n * 1.25;
      const rub = 1 - Math.min(0.5, -n * 0.012);
      this.vx *= rub;
      this.vz *= rub;
      this.bump = Math.max(this.bump, -n);
    };
    c.solid(this.x + px, this.z + pz, this.ride.wall, hit, this.y);
    c.rail?.stop(this.x + px, this.z + pz, this.ride.wall, this.y, hit);
    c.pit?.stop(this.x + px, this.z + pz, this.ride.wall, this.y, c.ground0(this.x + px, this.z + pz), hit);
    c.skate?.walls(this.x + px, this.z + pz, this.ride.wall * 0.6, this.y, this.ride.climb, hit);
  }
}
