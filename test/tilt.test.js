import test from 'node:test';
import assert from 'node:assert/strict';
import { up, angles, drive, steady } from '../game/tilt.js';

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
  test(`picture turned ${turn}: tilting right steers right, to the left steers left`, () => {
    for (const hold of [20, 45, 70]) {
      const rest = real(hold, 0, turn);
      near(rest.pitch, hold);
      near(rest.roll, 0);
      near(drive(real(hold, 0, turn), rest).steer, 0);
      assert.ok(drive(real(hold, 15, turn), rest).steer > 0.08);
      assert.ok(drive(real(hold, -15, turn), rest).steer < -0.08);
    }
  });
test('a little tilt steers a little, and it builds up to full lock', () => {
  const rest = real(60, 0, 90), at = d => drive(real(60, d, 90), rest).steer;
  assert.ok(at(3) > 0 && at(3) < 0.1, at(3));
  assert.ok(at(6) > 0.08 && at(6) < 0.3, at(6));
  assert.ok(at(10) > 0.3 && at(10) < 0.55, at(10));
  assert.equal(at(25), 1);
});
test('gentle turns less than normal, and sharp more', () => {
  const at = feel => drive({ roll: 8 }, { roll: 0 }, { feel }).steer;
  assert.ok(at('gentle') < at('normal') && at('normal') < at('sharp'));
});
test('a shake is smoothed away, a real turn of the phone comes through at once', () => {
  let r = 0, most = 0;
  for (let i = 0; i < 120; i++) most = Math.max(most, Math.abs((r = steady(r, i % 4 < 2 ? 1.5 : -1.5, 1 / 60))));
  assert.ok(most < 0.7, most);
  for (let i = 0; i < 9; i++) r = steady(r, 15, 1 / 60);
  assert.ok(r > 12, r);
});
test('leaning the phone away or back does nothing', () => {
  const rest = real(45, 0, 90);
  for (const hold of [10, 30, 60, 85]) assert.deepEqual(Object.keys(drive(real(hold, 0, 90), rest)), ['steer']), near(drive(real(hold, 0, 90), rest).steer, 0);
});
test('a phone held straight goes straight, even with a heavy thumb on a pedal', () => { for (const roll of [-2, -1, 0, 1, 2]) near(drive({ roll }, { roll: 0 }).steer, 0); });
test('any way of holding it can be made straight', () => near(drive({ roll: 31 }, { roll: 30 }).steer, 0));
test('a phone held flat steers by tipping its right side down', () => {
  const a = angles(up(0, 8, 0));
  near(a.roll, 8);
  assert.ok(drive(a, { roll: 0 }).steer > 0.2);
});
