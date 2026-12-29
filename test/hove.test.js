import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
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
