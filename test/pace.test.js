import test from 'node:test';
import assert from 'node:assert/strict';
import { Pace } from '../game/pace.js';

const run = (p, n, ms) => { for (let i = 0; i < n; i++) p.next(ms(p.level)); return p.level; };
test('a phone that is too slow gets a plainer picture until it keeps up', () => {
  assert.equal(run(new Pace(0), 40, l => (l < 4 ? 40 : 17)), 4);
  assert.equal(run(new Pace(0), 40, () => 60) >= 8, true);
});
test('a phone that shows only 30 pictures a second keeps a good picture', () => {
  assert.ok(run(new Pace(1), 60, () => 33.3) <= 1);
  assert.ok(run(new Pace(7), 60, () => 33.3) <= 1); // and gets it back
  assert.ok(run(new Pace(7), 90, l => (l < 3 ? 45 : 33.3)) >= 3); // but no better than it can do at 30
});
test('back at 60 a second it goes by that again', () => {
  const p = new Pace(1);
  run(p, 20, () => 33.3);
  assert.equal(run(p, 40, l => (l < 3 ? 28 : 17)), 3);
});
test('with time to spare the picture gets better, but not where it was too much', () => {
  assert.equal(run(new Pace(6), 60, () => 17), 0);
  assert.equal(run(new Pace(0), 90, l => (l < 2 ? 30 : 17)), 2);
});
