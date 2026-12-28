import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { People } from '../game/people.js';
import { Traffic } from '../game/traffic.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const at = (lon, lat) => [(lon + 0.157) * 111320 * Math.cos((50.831 * Math.PI) / 180), (50.831 - lat) * 111200];
const LAINE = at(-0.1392, 50.8265);

test('people fill the streets, walk, and keep off the roads and out of the walls', () => {
  const me = new Car(city), t = new People(city, 70, random);
  me.put(...LAINE, 0);
  t.fill(me.x, me.z, 8, 0);
  assert.ok(t.all.length > 60, t.all.length);
  const was = new Map(t.all.map(p => [p, [p.x, p.z]]));
  let road = 0, wall = 0, n = 0;
  for (let i = 0; i < 60 * 40; i++) {
    t.update(1 / 60, me);
    if (i % 60) continue;
    for (const p of t.all) n++, (road += p.onRoad), (wall += city.indoors(p.x, p.z));
  }
  assert.ok(road / n < 0.25, `${road} of ${n} on a road`);
  assert.ok(wall / n < 0.06, `${wall} of ${n} in a wall`);
  const gone = t.all.filter(p => was.has(p)).map(p => Math.hypot(p.x - was.get(p)[0], p.z - was.get(p)[1]));
  assert.ok(gone.filter(d => d > 10).length > gone.length * 0.7);
});
test('there are more people by the shops than in the suburbs', () => {
  const by = p => { const t = new People(city, 1e4, random); for (let i = 0; i < 4000; i++) t.spawn(...p, 8); return t.all.length; };
  assert.ok(by(LAINE) > by(at(-0.185, 50.845)) * 2);
});
for (const ride of ['car', 'scooter', 'dirt'])
  test(`nobody is ever run over by the ${ride}, however it is driven`, () => {
    let near = 0;
    for (const place of [LAINE, at(-0.1475, 50.8214), at(-0.152, 50.8247), at(-0.137, 50.8155)]) for (const speed of [4, 14, 35, 75]) {
      const me = new Car(city), t = new People(city, 70, random);
      me.become(ride);
      me.put(...place, 0);
      t.fill(me.x, me.z, 8, 0);
      const v = Math.min(speed, me.ride.top), half = me.ride.half, long = me.ride.bike ? 1.05 : 2.3;
      // straight at one person after another, and turning after them
      for (let i = 0; i < 60 * 12; i++) {
        const p = t.all.reduce((a, b) => (Math.hypot(b.x - me.x, b.z - me.z) + (b.over || b.wait > 0 ? 99 : 0) < Math.hypot(a.x - me.x, a.z - me.z) + (a.over || a.wait > 0 ? 99 : 0) ? b : a));
        me.h = Math.atan2(p.x - me.x, -(p.z - me.z));
        me.vx = Math.sin(me.h) * v, me.vz = -Math.cos(me.h) * v;
        me.x += me.vx / 60, me.z += me.vz / 60;
        t.update(1 / 60, me);
        for (const q of t.all) {
          const x = q.x - me.x, z = q.z - me.z, a = x * Math.sin(me.h) - z * Math.cos(me.h), b = x * Math.cos(me.h) + z * Math.sin(me.h);
          if (Math.abs(a) < long + 1 && Math.abs(b) < half + 1) near++;
          assert.ok(Math.abs(a) > long || Math.abs(b) > half || q.over > 0, `${ride} at ${v}: ${a.toFixed(2)} ${b.toFixed(2)}`);
        }
      }
    }
    assert.ok(near > 100, near);
  });
test('cars wait for people on the road, and still get on', () => {
  const me = new Car(city), t = new People(city, 100, random), cars = new Traffic(city, 64, random), [x, z] = at(-0.152, 50.8247);
  me.put(x, z + 60, 0);
  cars.fill(me.x, me.z, 25, 0);
  t.fill(me.x, me.z, 8, 0);
  let moving = 0, n = 0;
  for (let i = 0; i < 60 * 60; i++) {
    cars.update(1 / 60, me, t.all);
    t.update(1 / 60, me, cars.cars);
    if (i > 1800 && i % 60 === 0) for (const c of cars.cars) n++, (moving += c.v > 1);
  }
  assert.ok(moving / n > 0.55, `${moving} of ${n} moving`);
});
test('people and the rider stay light enough to draw, and far away they are simpler', () => {
  for (const [file, most] of [['people', [8000, 3400, 2000]], ['rider', [15000]]]) {
    const b = readFileSync(new URL(`../data/${file}.bin`, import.meta.url)), head = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)));
    for (const p of head.people) assert.deepEqual(p.levels.map((l, i) => l.i[1] / 3 < most[i] && l.n < 65536), most.map(() => true), `${p.name}: ${p.levels.map(l => l.i[1] / 3)}`);
  }
});

test('people on bicycles keep to the cycle paths and their crossings', () => {
  const me = new Car(city), t = new People(city, 100, random);
  me.put(...at(-0.1475, 50.8214), 0);
  t.fill(me.x, me.z, 8, 0);
  const u = 1 / city.unit, P = city.roadPts, far = p => { // from the middle of the nearest path
    let best = 99;
    for (let r = 0; r < city.roadLen.length; r++) if (city.roadBike[r] >= 32) for (let i = city.roadAt[r]; i + 1 < city.roadAt[r + 1]; i++) {
      const a = P[i * 2] * u - p.x, b = P[i * 2 + 1] * u - p.z;
      if (Math.abs(a) > 200 || Math.abs(b) > 200) continue;
      const dx = P[i * 2 + 2] * u - p.x - a, dz = P[i * 2 + 3] * u - p.z - b, q = Math.min(1, Math.max(0, -(a * dx + b * dz) / (dx * dx + dz * dz || 1)));
      best = Math.min(best, Math.hypot(a + dx * q, b + dz * q));
    }
    return best;
  };
  let n = 0, off = 0, fast = 0;
  for (let i = 0; i < 60 * 30; i++) {
    t.update(1 / 60, me);
    if (i % 60) continue;
    for (const p of t.all) if (p.bike) n++, (off += far(p) > 2.2), (fast += p.v > 3);
  }
  assert.ok(n > 60 && n <= 30 * t.cyclists, `${n} seen`);
  assert.ok(off / n < 0.03, `${off} of ${n} off the path`);
  assert.ok(fast / n > 0.8, `${fast} of ${n} riding`);
});
