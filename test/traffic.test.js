import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { Traffic, SORTS } from '../game/traffic.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));
let seed = 3;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const at = city.route[60];

const routes = JSON.parse(readFileSync(new URL('../data/buses.json', import.meta.url)));
const place = (r, i) => [r.at[i * 4] / city.unit, r.at[i * 4 + 1] / city.unit];
test('the real bus routes are there, on the roads that they use', () => {
  const has = new Set(routes.map(r => r.n));
  for (const n of ['1', '2', '5', '5A', '5B', '6', '7', '12', '14', '21', '22', '24', '25', '26', '27', '46', '48', '49']) assert.ok(has.has(n), n);
  const goes = (n, to) => new Set(routes.filter(r => r.n === n && r.to === to).flatMap(r => r.at.filter((_, i) => i % 4 === 0).map((_, i) => city.names[city.roadName[city.road(...place(r, i), 32)?.road]])));
  for (const s of ['Western Road', 'North Street', 'Eastern Road', "St James's Street"].slice(0, 3)) assert.ok(goes('1', 'Whitehawk').has(s), `1: ${s}`);
  for (const s of ['Lewes Road']) assert.ok(goes('25', 'Sussex University').has(s), `25: ${s}`);
  let off = 0, all = 0;
  for (const r of routes) {
    assert.ok(r.n && r.to && r.stops.length, r.n + r.to);
    for (let i = 0; i < r.at.length / 4; i++) all++, (city.road(...place(r, i), 32)?.d < 0.5 || off++);
    for (let i = 1; i < r.at.length / 4; i++) assert.ok(Math.hypot(place(r, i)[0] - place(r, i - 1)[0], place(r, i)[1] - place(r, i - 1)[1]) < 900, `${r.n} ${r.to} has a hole`);
  }
  assert.ok(off / all < 0.005, `${off} of ${all} off the road`);
});
test('buses drive their own route on the left, and stop at its stops', () => {
  const me = new Car(city), t = new Traffic(city, 64, random, routes), stood = new Set(), far = new Map();
  me.put(...[-0.1405, 50.8233].map((v, i) => (i ? (50.831 - v) * 111200 : (v + 0.157) * 111320 * Math.cos((50.831 * Math.PI) / 180))), 0); // Churchill Square
  let off = 0, n = 0, most = 0;
  for (let i = 0; i < 60 * 90; i++) {
    t.update(1 / 60, me);
    const buses = t.cars.filter(c => c.bus && !c.loose);
    most = Math.max(most, buses.length);
    if (i % 30) continue;
    for (const c of buses) {
      const r = city.road(c.x, c.z, 32), on = c.at;
      n++;
      if (!r || r.d > 1.2) off++;
      assert.ok(on >= (far.get(c) ?? 0) - 0.01, 'never backwards'), far.set(c, on);
      if (c.stands) stood.add(c.bus.n);
    }
  }
  assert.ok(most >= 5 && most <= 9, most);
  assert.ok(stood.size >= 3, [...stood].join());
  assert.ok(off / n < 0.06, `${off} of ${n} off the road`);
});
test('a jump to another part of town finds traffic and buses there', () => {
  const t = new Traffic(city, 64, random, routes), near = (x, z) => t.cars.filter(c => Math.hypot(c.x - x, c.z - z) < 460);
  t.fill(...at, 25, 0);
  t.fill(912, 861, 40, 1.4);
  assert.ok(near(912, 861).length > 55 && near(912, 861).length === t.cars.length);
  assert.ok(near(912, 861).filter(c => c.bus).length >= 5);
});
test('traffic fills the streets, stays on the road, keeps left and keeps moving', () => {
  const me = new Car(city), t = new Traffic(city, 64, random);
  me.put(at[0], at[1] + 60, 0); // stands out of the way
  for (let i = 0; i < 60 * 60; i++) t.update(1 / 60, me);
  assert.ok(t.cars.length > 55, t.cars.length);
  let off = 0, right = 0, two = 0, moving = 0, pairs = 0;
  for (const c of t.cars) {
    const r = city.road(c.x, c.z, 32);
    if (r.d > 1.5) off++;
    const road = r.road, P = city.roadPts, u = 1 / city.unit;
    let best = 9, left = 0;
    for (let i = city.roadAt[road]; i + 1 < city.roadAt[road + 1]; i++) {
      const [ax, az, bx, bz] = [P[i * 2] * u, P[i * 2 + 1] * u, P[i * 2 + 2] * u, P[i * 2 + 3] * u], l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, t = (c.x - ax) * dx + (c.z - az) * dz, side = (c.x - ax) * dz - (c.z - az) * dx, with_ = dx * c.dx + dz * c.dz;
      if (t > 0 && t < l && Math.abs(side) < best && Math.abs(with_) > 0.97) (best = Math.abs(side)), (left = side * Math.sign(with_));
    }
    if (best < 9 && !(city.roadKind[road] & 32)) two++, (left < -0.3 ? right++ : 0);
    if (c.v > 3) moving++;
    for (const q of t.cars) if (q !== c && Math.hypot(q.x - c.x, q.z - c.z) < 2) pairs++;
  }
  assert.ok(off <= 2, `${off} off the road`);
  assert.ok(two > 25, two);
  assert.ok(right <= 3, right); // a car or two may be changing sides after a one-way street
  assert.ok(moving > t.cars.length * 0.6, `${moving} moving`);
  assert.ok(pairs <= 4, `${pairs} inside each other`);
});
const setUp = (side, sort = 0, ride = 'car') => {
  const me = new Car(city), t = new Traffic(city, 0, random), h = 0.7;
  me.become(ride);
  me.put(at[0], at[1], h);
  const X = d => at[0] + Math.sin(h) * d + Math.cos(h) * side, Z = d => at[1] - Math.cos(h) * d + Math.sin(h) * side;
  const c = { sort, x: X(9), z: Z(9), h, dx: Math.sin(h), dz: -Math.cos(h), v: 0, vx: 0, vz: 0, loose: 0.01, spin: 0, gap: 99, roll: 0 };
  t.cars.push(c);
  me.vx = Math.sin(h) * 30, me.vz = -Math.cos(h) * 30, me.along = 30;
  let hit = 0;
  const passed = [];
  for (let i = 0; i < 60; i++) { me.x += me.vx / 60; me.z += me.vz / 60; t.update(1 / 60, me); hit = Math.max(hit, t.hit); passed.push(...t.passed); }
  return { me, c, hit, passed };
};
test('a close pass counts once, with how close it was', () => {
  const { hit, passed } = setUp(SORTS[0].wide / 2 + 0.92 + 0.6);
  assert.equal(hit, 0);
  assert.equal(passed.length, 1);
  assert.ok(Math.abs(passed[0].gap - 0.6) < 0.05, passed[0].gap);
});
test('a wide pass does not count', () => assert.equal(setUp(6).passed.length, 0));
test('a crash slows the player and moves the other car, and does not count', () => {
  const { me, c, hit, passed } = setUp(0.3);
  assert.ok(hit > 20, hit);
  assert.equal(passed.length, 0);
  assert.ok(Math.hypot(me.vx, me.vz) < 26 && Math.hypot(c.vx, c.vz) > 3, JSON.stringify([me.vx, me.vz, c.vx, c.vz, hit]));
});
test('a bike fits where the car does not', () => {
  const side = SORTS[0].wide / 2 + 0.65;
  assert.ok(setUp(side).hit > 0);
  for (const ride of ['scooter', 'dirt']) assert.equal(setUp(side, 0, ride).hit, 0), assert.equal(setUp(side, 0, ride).passed.length, 1);
});
test('cars and buses turn only by driving, and signal on the right side well before each corner', () => {
  const me = new Car(city), t = new Traffic(city, 64, random, routes), log = new Map(), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  let spun = 0, turns = 0, good = 0, idle = 0, straight = 0;
  for (const [x, z] of [at, [912, 861]]) {
    me.put(x, z, 0);
    t.fill(x, z, 25, 0);
    log.clear();
    for (let i = 0; i < 30 * 60; i++) {
      t.update(1 / 30, me);
      for (const c of t.cars) {
        if (c.loose) continue;
        const l = log.get(c) || log.set(c, []).get(c), p = l.at(-1);
        l.push([c.h, c.x, c.z, c.side, c.v]);
        if (!p) continue;
        const by = Math.abs(turn(p[0], c.h));
        if (by > 0.004 && by > Math.hypot(c.x - p[1], c.z - p[2]) / 2) spun++;
      }
    }
    for (const l of log.values()) for (let i = 90; i + 120 < l.length; i++) {
      // the middle of a corner: a lot of turning in the four seconds from here, and none in the three before those
      const by = turn(l[i][0], l[i + 120][0]), before = Math.abs(turn(l[i - 90][0], l[i][0]));
      if (Math.abs(by) < 0.1 && before < 0.05 && l[i][4] > 5) straight++, l[i][3] && idle++;
      if (Math.abs(by) < 1.2 || before > 0.1) continue;
      turns++;
      if (l[i][3] === Math.sign(by) && l[i + 15][3] === Math.sign(by)) good++;
      i += 90;
    }
  }
  assert.ok(spun < 10, `${spun} times on the spot`);
  assert.ok(turns > 25, turns);
  assert.ok(good / turns > 0.95, `${good} of ${turns} signalled`);
  assert.ok(idle / straight < 0.3, `${idle} of ${straight} signalling for nothing`);
});
test('there is room for the player to go through the traffic at speed', () => {
  const me = new Car(city), t = new Traffic(city, 64, random), need = me.ride.half * 2 + 1.2;
  // between the two directions, or on the free side of a car on a road with more lanes
  for (const w of [8.5, 9, 9.5]) assert.ok(2 * t.lanes(2, w, 0)[0] - 1.9 > need, `${w} m`);
  for (const w of [11, 14]) { const [out, mid] = t.lanes(1, w, 0); assert.ok(w / 2 - mid - 0.95 > need && out + mid - 1.9 > need, `${w} m`); }
  assert.ok(t.lanes(1, 8, 32)[0] * 2 - 1.9 > need);
  me.put(at[0], at[1] + 60, 0);
  let beside = 0, all = 0;
  t.fill(...at, 25, 0);
  for (let i = 0; i < 30 * 90; i++) {
    t.update(1 / 30, me);
    if (i < 600 || i % 30) continue;
    for (const c of t.cars) if (c.v > 6 && !c.loose) {
      all++;
      if (t.cars.some(q => q !== c && q.v > 6 && q.dx * c.dx + q.dz * c.dz > 0.95 && Math.hypot(q.x - c.x, q.z - c.z) < 12)) beside++;
    }
  }
  assert.ok(all > 1000 && beside / all < 0.03, `${beside} of ${all} have another right beside them`);
});
