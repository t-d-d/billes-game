import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { FACING, FLINT, SCREEN, behind } from '../game/facing.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit;

test('every front round The Level is found on the map, once', () => {
  const own = [...city.own].filter(([b, f]) => !f.swept && !city.pavGarden.south.has(b));
  assert.equal(own.length, FACING.length);
  for (const [b, f] of own) {
    assert.ok(Math.abs(city.buildTall[b] / 2 - f.high) <= 0.25, `${b}`);
    assert.ok(!f.look || city.looks[city.buildLook[b] & 15] === f.look);
    assert.ok(f.high / f.floors > 2.3 && f.high / f.floors < 4.6, `storeys of ${b}`);
    for (const [at, from, to] of f.bays || []) assert.ok(at > 0 && at < 1 && from < to && to <= f.floors, `bay of ${b}`);
  }
});

test('the blue pub keeps its own drawing', () => {
  for (const b of city.own.keys()) assert.ok(!city.byHand.has(b));
});

test('the flint wall is on the map, and the trees behind it stand off the road', () => {
  assert.ok(city.flint >= 0);
  for (const q of SCREEN) { const [x, z] = behind(...q); assert.ok((city.road(x, z, 8)?.d ?? 9) > 3, `${x} ${z}`); }
  const [a, b] = FLINT; let near = 1e9;
  for (let i = city.lineAt[city.flint]; i < city.lineAt[city.flint + 1]; i++) near = Math.min(near, Math.hypot(city.linePts[i * 2] * u - b[0], city.linePts[i * 2 + 1] * u - b[1]));
  assert.ok(near < 1 && a[0] < b[0]);
});
