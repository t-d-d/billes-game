import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { PATCHES } from '../game/pavedtown.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));

test('patches that are paved in real life are not grass, and lawns, verges and gardens stay green', () => {
  assert.ok(PATCHES.every(([a, b, c, d]) => a <= c && b <= d));
  for (const [x, z, what] of [[1478, 1222, 'the island at the end of the Steine'], [98, 938, "the forecourts on King's Road"], [1297, -297, 'Preston Circus'], [940, 803, 'the Clock Tower'], [1214, 926, 'North Street']]) assert.equal(C.kindAt(x, z), 1, what);
  for (const [x, z, what] of [[-137, 850, 'Brunswick Square'], [-300, 900, 'Hove Lawns'], [1660, 60, 'The Level'], [1425, 350, 'Pelham Square'], [140, 900, 'the garden of a square by the sea']]) assert.notEqual(C.kindAt(x, z), 1, what);
  for (const [x, z, what] of [[1682, 455, 'flats at Richmond Place'], [2131, 1050, 'flats on Eastern Road']]) assert.notEqual(C.kindAt(x, z), 1, what);
});
