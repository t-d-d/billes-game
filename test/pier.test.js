import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { BOX, ROUND, ROWS, fromPier, toPier } from '../game/pierdata.js';

const load = f => unpack(new Blob([readFileSync(new URL('../data/' + f, import.meta.url))]));
const city = new City(await load('city.bin'), await load('railway.bin'));
const free = (x, z, r = 1.05) => { let hit = false; city.solid(x, z, r, () => (hit = true), city.pierHigh); return !hit; };

test('places on the pier are the same there and back', () => {
  for (const [s, t] of [[0, 0], [104, -5], [500, 40]]) { const q = toPier(...fromPier(s, t)); assert.ok(Math.hypot(q[0] - s, q[1] - t) < 1e-6); }
});
test('every hall and ride stands on the deck', () => {
  for (const [k, q] of Object.entries(BOX)) if (q.length === 4) for (const s of [q[0], q[1]]) for (const t of [q[2], q[3]]) assert.ok(city.onPier(...fromPier(s + (s === q[0] ? 1 : -1), t + (t === q[2] ? 1 : -1))), k);
  for (const [k, [s, t, r]] of Object.entries(ROUND)) for (let a = 0; a < 6.3; a += 0.5) assert.ok(city.onPier(...fromPier(s + Math.cos(a) * (r - 0.8), t + Math.sin(a) * (r - 0.8))), k);
});
test('a car can go from the street, past everything on both sides, to the far end', () => {
  // every spot on a half metre grid where the car fits, as far as it can be reached from the street
  const seen = new Set(), key = (i, j) => i * 1000 + j, go = [[-30, 0]], far = { west: 0, east: 0 };
  while (go.length) {
    const [i, j] = go.pop();
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      const s = a / 2, t = b / 2, [x, z] = fromPier(s, t);
      if (seen.has(key(a, b + 400)) || s < -16 || !city.onPier(x, z) || !free(x, z)) continue;
      seen.add(key(a, b + 400)), go.push([a, b]);
      if (s > 488 && t < -22) far.west = 1;
      if (s > 487 && t > 28) far.east = 1;
    }
  }
  for (const s of [40, 103.9, 142, 195, 288, 345]) for (const o of [-1, 1]) { let ok = false; for (let j = 1; j < 40; j++) ok ||= seen.has(key(s * 2 | 0, o * j + 400)); assert.ok(ok, `no way past ${o < 0 ? 'west' : 'east'} of the middle at ${s}`); }
  assert.ok(far.west || far.east);
});
test('the halls stop a car, and those on the beach below are not stopped', () => {
  for (const [s, t] of [[73.1, 0], [277.6, 9], [105, 10.9], [416.4, 0]]) assert.ok(!free(...fromPier(s, t)), `${s}, ${t}`);
  const [x, z] = fromPier(75, -9); let hit = false; city.solid(x, z, 1, () => (hit = true), -2); assert.ok(!hit);
  for (const [a, b] of ROWS) assert.ok(!free(...fromPier((a + b) / 2, 0)));
});
test('the step from the paving in the street to the deck is small', () => {
  const car = new Car(city), [x, z] = fromPier(-24, -4), [u, v] = fromPier(20, -5);
  car.put(x, z, Math.atan2(u - x, z - v));
  let was = car.y;
  for (let k = 0; k < 400 && toPier(car.x, car.z)[0] < 12; k++) { car.update(1 / 60, { gas: 0.5, brake: 0, steer: 0 }); assert.ok(Math.abs(car.y - was) < 0.25, `a jump of ${car.y - was}`); was = car.y; }
  assert.ok(toPier(car.x, car.z)[0] > 11, 'got ' + toPier(car.x, car.z)[0]); assert.ok(Math.abs(car.y - city.pierHigh) < 0.05);
});
