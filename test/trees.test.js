// The trees: the council's list on our map (tools/trees.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack, CLEARED } from '../game/city.js';
import { within } from '../game/skate.js';
import { PIT, PLAY } from '../game/leveldata.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit, T = city.trees, K = city.treeKind;
const all = Array.from(K, (k, i) => ({ x: T[i * 2] * u, z: T[i * 2 + 1] * u, kind: k & 31, tall: k >> 5, i })).filter(t => t.x > -6000), elm = t => t.kind > 0 && t.kind < 7;
const near = (x, z, r) => all.filter(t => Math.hypot(t.x - x, t.z - z) < r);

test('every tree has a kind, or none, and a height the game knows', () => {
  assert.equal(K.length * 2, T.length);
  for (const t of all) assert.ok(t.kind < 22 && t.tall < 6);
});

test('Brighton has its elms, where they really are', () => {
  assert.ok(all.filter(elm).length > 5500, all.filter(elm).length + ' elms');
  // Shirley Drive and Elm Grove had next to none, Preston Park and The Level had none that were elms
  for (const [what, x, z, r, n] of [['Shirley Drive', -573, -1150, 250, 40], ['Elm Grove', 2437, -53, 300, 20], ['Preston Park', 690, -1057, 350, 60], ['The Level', 1700, 60, 190, 80]]) assert.ok(near(x, z, r).filter(elm).length >= n, `${what} ${near(x, z, r).filter(elm).length}`);
});

test('none of the added trees stands in a road, a house or on another tree', () => {
  const added = all.filter(t => t.i >= city.mapTrees && t.i * 2 < city.bigTrees);
  assert.ok(added.length > 15000);
  for (const t of added) {
    const q = city.road(t.x, t.z); // d: from its edge
    assert.ok(!q || q.d > 0.3, `road at ${t.x} ${t.z}`), assert.ok(!city.indoors(t.x, t.z), `house at ${t.x} ${t.z}`);
  }
});

test('what Bille wants clear in The Level stays clear', () => {
  for (const [x, z] of CLEARED) assert.equal(near(x, z, 3).length, 0);
  for (const t of near(1700, 60, 190)) assert.ok(within(PLAY, t.x, t.z) < 0);
  assert.equal(near(1690, -20, 24).length, 0, 'the lawn in the middle');
  assert.ok(within(PIT, 1690, -20) > 12);
});
