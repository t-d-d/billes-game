import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { GATE, spot } from '../game/estatedata.js';
import { CAFE, GARDEN, LAMPS, POND, SEATS, TABLES, inside } from '../game/pavgardendata.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit;
const hits = (x, z, r = 0.3) => { let n = city.indoors(x, z) ? 1 : 0; city.solid(x, z, r, () => n++); return n; };

test('the buildings round the garden are found on the map and drawn by hand', () => {
  assert.deepEqual(Object.keys(city.estate).sort(), ['corn', 'dome', 'gate', 'house', 'museum', 'studio']);
  for (const b of Object.values(city.estate)) assert.ok(city.byHand.has(b));
  assert.equal(city.pavGarden.south.size, 6);
  assert.ok(city.pavGarden.rails.length >= 6 && city.pavGarden.paths.size >= 10);
});
for (const kind of ['car', 'dirt'])
  for (const way of [1, -1])
    test(`the ${kind} goes ${way > 0 ? 'into' : 'out of'} the garden through the North Gate without a touch`, () => {
      const c = kind === 'car' ? new Car(city) : new Car(city, kind), [x, z] = spot(0, -9 * way), [X, Z] = spot(0, 9 * way), l = Math.hypot(X - x, Z - z), d = [(X - x) / l, (Z - z) / l];
      c.put(x, z, Math.atan2(d[0], -d[1]));
      for (let t = 0; t < 8 && (c.x - X) * d[0] + (c.z - Z) * d[1] < 0; t += 1 / 60) c.update(1 / 60, { gas: c.along < 5 ? 1 : 0 }), assert.ok(!c.bump, 'touched it');
      assert.ok((c.x - X) * d[0] + (c.z - Z) * d[1] >= 0);
    });
test('both halves of the North Gate are solid', () => {
  for (const a of [-6, -3.4, 3.4, 6, 8.4]) for (const b of [-GATE.deep + 0.3, 0.2, GATE.deep - 0.3]) assert.ok(hits(...spot(a, b)), `${a} ${b}`);
});
test('nothing stands on a path, and people can walk all of them', () => {
  const g = city.pavGarden;
  for (let i = 0; i < city.trees.length; i += 2) { const x = city.trees[i] * u, z = city.trees[i + 1] * u; if (inside(GARDEN, x, z)) assert.ok(g.gap(x, z) > 0.3, `tree ${x} ${z}`); }
  for (const [x, z] of [...LAMPS, ...SEATS, ...TABLES]) assert.ok(g.gap(x, z) > 0.1, `${x} ${z} ${g.gap(x, z).toFixed(2)}`);
});
test('the café and the pond stop a car', () => {
  const mid = p => [0, 1].map(i => p.reduce((s, q) => s + q[i], 0) / p.length);
  assert.ok(hits(...mid(CAFE)));
  POND.forEach((a, i) => { const b = POND[(i + 1) % POND.length]; assert.ok(hits((a[0] + b[0]) / 2 + 0.05, (a[1] + b[1]) / 2 + 0.05)); });
});
test('every tree in the garden has a kind', () => {
  for (let i = 0; i < city.trees.length; i += 2) if (inside(GARDEN, city.trees[i] * u, city.trees[i + 1] * u)) assert.ok(city.treeKind[i / 2] & 31);
});
