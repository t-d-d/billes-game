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
  test(`picture turned ${turn}: wheel right steers right, leaning away goes, leaning back stops`, () => {
    for (const hold of [20, 45, 70]) {
      const rest = real(hold, 0, turn);
      near(rest.pitch, hold);
      near(rest.roll, 0);
      const still = drive(real(hold, 0, turn), rest);
      near(still.steer, 0), near(still.gas, 0), near(still.brake, 0);
      assert.ok(drive(real(hold, 50, turn), rest).steer > 0.2);
      assert.ok(drive(real(hold, -50, turn), rest).steer < -0.2);
      assert.equal(drive(real(hold - 17, 0, turn), rest).gas > 0.95, true);
      assert.equal(drive(real(hold + 17, 0, turn), rest).brake > 0.95, true);
    }
  });
test('a phone held flat steers by tipping its right side down', () => {
  const a = angles(up(0, 20, 0));
  near(a.roll, 20);
  assert.ok(drive(a, { roll: 0, pitch: 0 }).steer > 0.5);
});
test('steering does not press a pedal', () => {
  const rest = real(45, 0, 90), d = drive(real(45, 25, 90), rest);
  assert.ok(d.gas < 0.25 && d.brake < 0.25);
});
test('passing upright does not jump', () => {
  const rest = real(85, 0, 90);
  assert.ok(drive(real(100, 0, 90), rest).brake > 0.7);
});
