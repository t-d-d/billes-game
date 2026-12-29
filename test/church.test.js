import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { NAME, spot } from '../game/churchdata.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));

test("St Peter's Church is the one on the map, and is drawn by hand", () => {
  assert.ok(city.byHand.has(city.church));
  assert.equal(city.signsOn.get(city.church)[0][4], NAME);
  // its tower, the five bays of the nave, the high end, the chapels and the hall all stand on the outline that stops a car
  for (const [b, a] of [[0, 0], [7, -7], [-7, -7], [10, 20], [-11, 20], [0, 55], [11, 45], [-21, 34], [-21, 57]]) assert.ok(city.indoors(...spot(b, a)), `${b} ${a}`);
  for (const [b, a] of [[0, -10], [14, 20], [-14, 20], [0, 60], [-26, 45]]) assert.ok(!city.indoors(...spot(b, a)), `${b} ${a}`);
});
for (const kind of ['car', 'scooter', 'dirt'])
  test(`the ${kind} cannot get into it from any side`, () => {
    for (const [b, a] of [[0, -22], [22, 20], [-24, 15], [0, 72], [-34, 45], [24, 40]]) {
      const car = new Car(city, kind), [x, z] = spot(b, a), [X, Z] = spot(Math.max(-10, Math.min(5, b)), Math.max(0, Math.min(45, a)));
      car.become(kind), car.put(x, z, Math.atan2(X - x, -(Z - z)));
      for (let t = 0; t < 240; t++) car.update(1 / 60, { steer: 0, gas: 1, brake: 0 }), assert.ok(!city.indoors(car.x, car.z), `from ${b} ${a}`);
    }
  });
