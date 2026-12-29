import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hidden } from '../game/hidden.js';

const wall = [[0, 0, 100, 0, 6]]; // along x, 6 m high; the sea is towards +z
test('behind the wall only what is below the line of sight over it is hidden', () => {
  // the eye 2 m high and 10 m in front: 10 m behind the wall that line is twice as far, less half a metre to spare
  assert.ok(Math.abs(hidden(wall, 50, 2, 10, 50, -10) - 9) < 1e-9);
  assert.ok(hidden(wall, 50, 2, 10, 50, -90) > 30);
});
test('nothing is hidden in front of the wall, past its end, or from above it', () => {
  for (const [x, y, z, a, b] of [[50, 2, 10, 50, 5], [50, 2, 10, 300, -10], [50, 6.5, 10, 50, -10], [50, 2, -5, 50, -40]]) assert.equal(hidden(wall, x, y, z, a, b), -Infinity);
});
