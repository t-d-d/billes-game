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

test('traffic fills the streets, stays on the road, keeps left and keeps moving', () => {
  const me = new Car(city), t = new Traffic(city, 64, random);
  me.put(at[0], at[1] + 60, 0); // stands out of the way
  for (let i = 0; i < 60 * 60; i++) t.update(1 / 60, me);
  assert.ok(t.cars.length > 55, t.cars.length);
  let off = 0, right = 0, two = 0, moving = 0, pairs = 0;
  for (const c of t.cars) {
    const r = city.road(c.x, c.z, 32);
    if (r.d > 1.5) off++;
    if (!c.one) two++, (c.off < 0 ? right++ : 0);
    if (c.v > 3) moving++;
    for (const q of t.cars) if (q !== c && Math.hypot(q.x - c.x, q.z - c.z) < 2) pairs++;
  }
  assert.ok(off <= 2, `${off} off the road`);
  assert.ok(right <= 3, right); // a car or two may be changing sides after a one-way street
  assert.ok(moving > t.cars.length * 0.6, `${moving} moving`);
  assert.ok(pairs <= 4, `${pairs} inside each other`);
});
const setUp = (side, sort = 0) => {
  const me = new Car(city), t = new Traffic(city, 0, random), h = 0.7;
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
