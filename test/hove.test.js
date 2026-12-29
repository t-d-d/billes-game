import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { HOVE, PLAIN } from '../game/hovefronts.js';
import { BANDSTAND, STATUE, SHELTERS, STUMPS, RUSTIC, UPSIDE } from '../game/hovedata.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), mine = [...C.own].filter(q => q[1].swept === 5);

test('every front from the i360 to Hove Lawns is on the map, once', () => {
  assert.equal(mine.length, HOVE.length + PLAIN.length);
  assert.ok(mine.length > 100);
  assert.equal(new Set([...HOVE, ...PLAIN].map(q => q[0] + ' ' + q[1])).size, mine.length);
});

test('the fronts have a sane size, and what is on them fits', () => {
  for (const [x, z, high, floors, color, , more = {}] of HOVE) {
    const who = `front at ${x}, ${z}`;
    assert.ok(high >= 5 && high <= 36 && floors >= 1 && floors <= 11, who);
    assert.match(color, /^#[0-9a-f]{6}$/, who);
    for (const w of [more, ...Object.values(more.walls || {})]) {
      for (const [a, b, y0, y1] of [...(w.glass || []), ...(w.slabs || [])]) assert.ok(a >= -0.02 && b <= 1.02 && a < b && y0 < y1 && y1 <= high + 2.5, `${who}: ${[a, b, y0, y1]}`);
      for (const [a, b, y] of w.decks || []) assert.ok(a >= 0 && b <= 1 && a < b && y > 2 && y < high, `${who}: a balcony at ${y}`);
    }
  }
});

test('the lawns have their railings and benches, and the huts look at the sea', () => {
  assert.equal(C.hove.rails.length, 5);
  assert.ok(C.hove.benches.length > 15 && C.hove.huts > 100);
  assert.equal(C.hove.hand.size, 3 + SHELTERS.length);
  for (const q of [...C.hove.benches, STATUE, BANDSTAND.at, UPSIDE.at, ...STUMPS, ...RUSTIC]) assert.ok((C.road(...q, 8)?.d ?? 9) > 0, `on a road: ${q}`);
});

test('the face of the wall has its arches and its glass, and the wall is high enough for them', () => {
  const w = C.shore.wall.kings, { arches: [a, b], glass: [c, d] } = C.hove.wall;
  assert.ok(b - a > 95 && b - a < 120 && d - c > 100 && c > b);
  for (const [p, q] of [[a, b], [c, d]]) for (let s = p + 1; s < q; s += 2) assert.ok(!w.bare(s)), assert.ok(w.top(s) - w.foot(s) > 2.2, `only ${w.top(s) - w.foot(s)} m at ${w.at(s)}`);
});

test('the bikes ride down both flights of steps from the lawns, and up again', () => {
  assert.equal(C.hove.steps.length, 2);
  for (const { p, seg } of C.hove.steps) {
    assert.ok(p[1][2] - p[2][2] > 0.4 && p[1][2] - p[2][2] < 1.2, `${p[1][2] - p[2][2]} m high`);
    const g = seg[1], out = [p[2][0] + g.dx * 3, p[2][1] + g.dz * 3], top = [p[0][0] - g.dx * 0.5, p[0][1] - g.dz * 0.5];
    for (const kind of ['scooter', 'dirt']) for (const [a, b] of [[top, out], [out, top]]) {
      const car = new Car(C);
      car.become(kind), car.put(...a, Math.atan2(b[0] - a[0], a[1] - b[1]));
      let t = 0;
      for (; Math.hypot(b[0] - car.x, b[1] - car.z) > 1.2 && t < 15; t += 1 / 60) car.update(1 / 60, { steer: 0, gas: car.along < 4 ? 0.7 : 0, brake: 0 });
      assert.ok(t < 15, `${kind} stuck at ${car.x}, ${car.z}`);
    }
  }
});

test('the railings of Brunswick Terrace leave a way to every door, and keep off the road', () => {
  const yards = mine.filter(q => q[1].yard);
  assert.ok(yards.length > 30);
  for (const [, o] of yards) assert.ok(o.yard[0] < 2.5 && o.yard[1].every(f => f > 0 && f < 1));
});
