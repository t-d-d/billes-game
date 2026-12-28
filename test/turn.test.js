import test from 'node:test';
import assert from 'node:assert/strict';
import { up, angles } from '../game/tilt.js';
import { between, begin, Upright, spot, css } from '../game/turn.js';

const D = Math.PI / 180;
// the sensor's two numbers for a phone held in landscape (pic), leaning back by pitch, turned right by roll like a wheel
function held(pic, roll, pitch = 50) {
  const s = Math.sin(pitch * D), x = -s * Math.sin(roll * D), y = s * Math.cos(roll * D), side = pic === 90 ? y : -y, long = pic === 90 ? -x : x, b = Math.asin(long);
  return [b / D, Math.atan2(-side, Math.cos(pitch * D)) / D];
}
test('steering right over never turns the picture, and tilt keeps its meaning', () => {
  for (const pic of [90, 270]) {
    const u = new Upright();
    u.pic = pic;
    for (let t = 1; t < 20000; t += 16) {
      const roll = 80 * Math.sin(t / 900), r = held(pic, roll);
      assert.equal(u.see(up(...r), t), false);
      const want = Math.asin(Math.sin(50 * D) * Math.sin(roll * D)) / D;
      assert.ok(Math.abs(angles(up(...r, u.pic)).roll - want) < 0.01);
    }
  }
});
test('turned round for good, the picture follows once', () => {
  const u = new Upright();
  let turns = 0;
  for (let t = 1; t < 3000; t += 16) turns += u.see(up(...held(270, 5)), t);
  assert.equal(turns, 1);
  assert.equal(u.pic, 270);
});
test('it starts the way the phone is held', () => {
  assert.equal(begin(90, null), 90);
  assert.equal(begin(270, null), 270);
  assert.equal(begin(0, null), 90);
  assert.equal(begin(0, up(...held(90, 0))), 90);
  assert.equal(begin(0, up(...held(270, 0))), 270);
  assert.equal(begin(0, null, 0), 0);
});
test('places and the turned picture agree', () => {
  const [w, h] = [390, 844];
  for (const rel of [0, 90, 180, 270]) for (const [sx, sy] of [[0, 0], [100, 30]]) {
    const m = css(rel, w, h).match(/translate\((\d+)(?:px)?,(\d+)(?:px)?\) rotate\((-?\d+)deg/), [tx, ty, a] = m ? m.slice(1).map(Number) : [0, 0, 0], c = Math.cos(a * D), s = Math.sin(a * D);
    const back = spot(rel, tx + sx * c - sy * s, ty + sx * s + sy * c, w, h);
    assert.ok(Math.hypot(back[0] - sx, back[1] - sy) < 1e-6, `${rel}`);
  }
  assert.equal(between(90, 0), 90);
  assert.equal(between(90, 90), 0);
  assert.equal(between(90, 270), 180);
});
