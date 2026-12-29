import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { Traffic, SORTS } from '../game/traffic.js';
import { Parked } from '../game/parked.js';
import { DEEP, ENDS, LODGES, TALL, behindWall, piers } from '../game/crescentdata.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), K = city.crescent;

test('Hanover Crescent has its two gates, 23 front gardens and a row of bays', () => {
  assert.equal(piers(K).length, 7);
  assert.equal(K.homes.length, 23);
  assert.ok(city.bays.length > 25 && K.bays.length > city.bays.length);
  assert.ok(TALL >= 1.9 && TALL <= 2.1);
  assert.equal([...city.byHand].filter(b => LODGES.some(l => { const i = city.buildAt[b] * 2, u = 1 / city.unit; return Math.hypot(city.buildPts[i] * u - l.a[0], city.buildPts[i + 1] * u - l.a[1]) < 12; })).length, 2);
});
for (const kind of ['car', 'scooter', 'dirt'])
  test(`the ${kind} drives in at the north, round, and out at the south, without touching anything`, () => {
    const car = new Car(city, kind), end = K.long.at(-1);
    if (car.kind !== undefined) assert.equal(car.kind, kind);
    const a = K.at(2), b = K.at(14);
    car.put(...a, Math.atan2(b[0] - a[0], -(b[1] - a[1])));
    let s = 0, most = 0;
    for (let t = 0; t < 60 && s < end - 1; t += 1 / 60) {
      const p = K.put(car.x, car.z), g = K.at(Math.min(end, p[0] + 5)), want = Math.atan2(g[0] - car.x, -(g[1] - car.z)), e = Math.atan2(Math.sin(want - car.h), Math.cos(want - car.h));
      s = p[0], most = Math.max(most, p[2]);
      car.update(1 / 60, { steer: Math.max(-1, Math.min(1, e * 3)), gas: car.along < 8 ? 1 : 0, brake: car.along > 10 ? 0.5 : 0 });
      assert.ok(!car.bump, `touched something at ${s.toFixed(1)}`);
    }
    assert.ok(s >= end - 1 && most < 1.2, `${s} ${most}`);
  });
test('the wall stops a car that drives at it from the street', () => {
  const [x, z] = [1826.7, -9.8], n = [0.75, 0.66], car = new Car(city);
  car.put(x - n[0] * 9, z - n[1] * 9, Math.atan2(n[0], -n[1]));
  for (let t = 0; t < 4; t += 1 / 60) car.update(1 / 60, { gas: 1 });
  assert.ok(behindWall(car.x, car.z) < 0, `${car.x} ${car.z}`);
});
test('parked cars stand in the bays, off the lane, out of the walls', () => {
  const parked = new Parked(city).near(...K.at(90), 100);
  for (const c of city.bays) {
    const [, o] = K.put(c.x, c.z), long = SORTS[c.sort].long;
    assert.ok(o + long / 2 < -1.5 && o - long / 2 > -DEEP - 0.6, `${o} ${long}`);
    assert.ok(parked.some(p => p.x === c.x && p.z === c.z) && !city.indoors(c.x, c.z) && behindWall(c.x, c.z) > 1.5);
    for (const q of city.bays) if (q !== c) assert.ok(Math.hypot(q.x - c.x, q.z - c.z) > 2.3);
  }
});
test('every front garden lies between the pavement and its house, with a gate to its door', () => {
  for (const h of K.homes) {
    assert.ok(h.gate > h.from + 0.5 && h.gate < h.to - 0.5 && h.deep > 5, JSON.stringify([h.from, h.gate, h.to, h.deep]));
    for (const { p, q, home } of K.fronts) if (K.homes[home] === h) assert.ok(q <= h.gate - 0.4 || p >= h.gate + 0.4);
  }
});
test('traffic gets through the gates and past the parked cars', () => {
  let seed = 5;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, me = new Car(city), t = new Traffic(city, 90, random);
  let seen = 0;
  me.put(1750, -40, 0);
  for (let i = 0; i < 2400; i++) {
    if (i % 400 === 0) t.cars.length = 0, t.fill(1700 + (i / 400) * 20, -40, 20);
    t.update(1 / 20, me);
    for (const c of t.cars) {
      if (c.bus || c.loose || Math.hypot(c.x - 1840, c.z) > 90) continue;
      const [s, o, d] = K.put(c.x, c.z);
      if (d > 3 || s < 4 || s > K.long.at(-1) - 4) continue;
      seen++;
      for (const [x, z] of piers(K)) { const ex = x - c.x, ez = z - c.z, f = Math.abs(ex * c.dx + ez * c.dz), w = Math.abs(ex * c.dz - ez * c.dx); assert.ok(f > SORTS[c.sort].long / 2 || w > SORTS[c.sort].wide / 2 + 0.42, `pier at ${s.toFixed(1)} ${o.toFixed(1)} ${w.toFixed(2)}`); }
    }
  }
  assert.ok(seen > 0, 'nobody came by');
});
