import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), [X, Z] = city.places.pavilion;

test('the Royal Pavilion and the India Gate are drawn by hand, and only one of them is the Pavilion', () => {
  const others = new Set([...Object.values(city.estate), ...city.pavGarden.hand, ...city.steine.hand]), mine = [...city.byHand].filter(b => !others.has(b)).filter(b => { const i = city.buildAt[b] * 2; return Math.hypot(city.buildPts[i] / city.unit - X, city.buildPts[i + 1] / city.unit - Z) < 85; });
  assert.equal(mine.length, 2);
  assert.equal(mine.filter(b => city.looks[city.buildLook[b] & 15] === 'pavilion').length, 1);
});
test('its garden has railings and a balustrade, and other gardens keep their fences', () => {
  const near = l => { const i = city.lineAt[l] * 2; return Math.hypot(city.linePts[i] / city.unit - X, city.linePts[i + 1] / city.unit - Z) < 130; };
  assert.ok(city.stone.size > 2 && [...city.stone].every(l => near(l) && city.lineKind[l] === 1));
  assert.ok([...city.metal].filter(([l, k]) => k === 8 && near(l)).length > 4);
});
test('its walls stop a car that drives at it over the lawn', () => {
  const car = new Car(city), d = [0.914, 0.406];
  car.put(X + d[0] * 40, Z + d[1] * 40, Math.atan2(-d[0], d[1]));
  for (let t = 0; t < 5; t += 1 / 60) car.update(1 / 60, { gas: 1 });
  assert.ok((car.x - X) * d[0] + (car.z - Z) * d[1] > 14 && !city.indoors(car.x, car.z));
});
for (const kind of ['scooter', 'dirt'])
  test(`the ${kind} goes through the India Gate, and its corners are solid`, () => {
    const { middle: m, corners: c } = city.indiaGate, side = [(c[0][0] + c[1][0]) / 2 - m[0], (c[0][1] + c[1][1]) / 2 - m[1]], l = Math.hypot(...side), d = side.map(v => v / l), bike = new Car(city, kind);
    bike.put(m[0] + d[0] * 3.6, m[1] + d[1] * 3.6, Math.atan2(-d[0], d[1]));
    for (let t = 0; t < 4 && (bike.x - m[0]) * d[0] + (bike.z - m[1]) * d[1] > -3.4; t += 1 / 60) bike.update(1 / 60, { gas: bike.along < 5 ? 1 : 0 }), assert.ok(!bike.bump, 'touched it');
    assert.ok((bike.x - m[0]) * d[0] + (bike.z - m[1]) * d[1] <= -3.4);
    for (const [x, z] of c) { let hit = 0; city.solid(x + 0.5, z, 0.3, () => hit++); assert.ok(hit); }
  });
