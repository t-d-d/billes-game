import test from 'node:test';
import assert from 'node:assert/strict';
import { up, angles, drive } from '../game/tilt.js';

// A phone described by where it is really turned to, to check the sums against. Starts lying flat, picture facing up,
// top of the picture away from the player; raise lifts the top edge, wheel turns it clockwise like a steering wheel.
const D = Math.PI / 180;
function real(raise, wheel, turn) {
  const s = Math.sin(raise * D), c = Math.cos(raise * D), S = Math.sin(wheel * D), C = Math.cos(wheel * D);
  const u = { x: -s * S, y: s * C, z: c }; // up, seen from the turned screen
  const t = turn * D; // back to the phone's own sides
  const x = u.x * Math.cos(t) + u.y * Math.sin(t), y = -u.x * Math.sin(t) + u.y * Math.cos(t);
  // the angles a browser would give for that
  let beta = Math.asin(y) / D, gamma = Math.atan2(-x, u.z) / D;
  if (Math.abs(gamma) > 90) (beta = Math.sign(beta || 1) * 180 - beta), (gamma -= Math.sign(gamma) * 180);
  return angles(up(beta, gamma, turn));
}
const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);

for (const turn of [0, 90, 180, 270])
  test(`picture turned ${turn}: a nudge to the right steers right, to the left steers left`, () => {
    for (const hold of [20, 45, 70]) {
      const rest = real(hold, 0, turn);
      near(rest.pitch, hold);
      near(rest.roll, 0);
      near(drive(real(hold, 0, turn), rest).steer, 0);
      assert.ok(drive(real(hold, 15, turn), rest).steer > 0.3);
      assert.ok(drive(real(hold, -15, turn), rest).steer < -0.3);
    }
  });
test('five degrees is a real turn and ten is all of it', () => {
  const rest = real(60, 0, 90);
  assert.ok(drive(real(60, 5, 90), rest).steer > 0.35);
  assert.equal(drive(real(60, 11, 90), rest).steer, 1);
});
test('leaning the phone away or back does nothing', () => {
  const rest = real(45, 0, 90);
  for (const hold of [10, 30, 60, 85]) assert.deepEqual(Object.keys(drive(real(hold, 0, 90), rest)), ['steer']), near(drive(real(hold, 0, 90), rest).steer, 0);
});
test('a shaking hand does not steer', () => near(drive({ roll: 0.6 }, { roll: 0 }).steer, 0));
test('a phone held flat steers by tipping its right side down', () => {
  const a = angles(up(0, 8, 0));
  near(a.roll, 8);
  assert.ok(drive(a, { roll: 0 }).steer > 0.5);
});
