import test from 'node:test';
import assert from 'node:assert/strict';
import { MIRROR, MOUNT, fov, spot } from '../game/roof.js';
import { RIDES } from '../game/car.js';

test('the mirrors end where the car touches things, to within 5 cm, by cars and by walls', () => {
  assert.ok(Math.abs(MIRROR.x - RIDES.car.half) <= 0.05);
  assert.ok(Math.abs(MIRROR.x - RIDES.car.wall) <= 0.05);
});
test('every vehicle has a camera fixed to it', () => assert.deepEqual(Object.keys(MOUNT).sort(), Object.keys(RIDES).sort()));
// an iPhone 13 on its side, 844 by 390, with its edges kept clear: Stop ends at 171 from the left, Go begins at 673
test('both ends of the mirrors and bars are between Stop and Go, at rest and at top speed', () => {
  for (const [name, m] of Object.entries(MOUNT)) for (const more of [0, 6, 7.8]) {
    const [x, y] = spot(m, 844 / 390, m.mark, fov(m, 844 / 390) + more), px = 422 + x * 422;
    assert.ok(px < 673 - 8 && px > 422 + 60, `${name} ${px}`);
    assert.ok(y > -0.8 && y < 0.5, `${name} ${y}`);
  }
});
test('the bonnet is in the picture and the road ahead is above it', () => {
  const a = 844 / 390, nose = spot(MOUNT.car, a, { x: 0, y: 0.6, z: -2.1 }), far = spot(MOUNT.car, a, { x: 0, y: 1.6, z: -500 });
  assert.ok(nose[1] > -0.6 && nose[1] < 0, `${nose}`);
  assert.ok(far[1] > nose[1] + 0.3 && far[1] < 0.6);
});
test('the picture stays wide but never bends out of all shape on other screens', () => {
  for (const a of [0.46, 1, 4 / 3, 16 / 9, 2.4]) for (const m of Object.values(MOUNT)) { const f = fov(m, a); assert.ok(f >= 60 && f <= 100); }
});
