import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { KINGS } from '../game/kingsroad.js';
import { HOTELS, spot } from '../game/hoteldata.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));

test('every front on King\'s Road is on the map, once', () => {
  assert.deepEqual(C.kingsLeft, []);
  assert.equal(new Set(KINGS.map(q => q[0] + ' ' + q[1])).size, KINGS.length);
});

test('the fronts have a sane size, and what is on them fits', () => {
  for (const [x, z, high, floors, color, units, more] of KINGS) {
    const who = `the front at ${x}, ${z}`;
    assert.ok(high >= 12 && high <= 24 && high / floors > 2.6 && high / floors < 4.4, who);
    assert.match(color, /^#[0-9a-f]{6}$/, who), assert.match(units, /^[crwd-]*$/, who);
    for (const [a, b, y0, y1] of [...(more.glass || []), ...(more.slabs || [])]) assert.ok(a >= 0 && b <= 1 && a < b && y0 < y1 && y1 <= high + 2, who);
    for (const [t, s] of more.rails || []) assert.ok(t > 0 && t < 1 && s < floors, who);
  }
});

test('the big buildings that are drawn by hand are on the map, and the map does not draw them too', () => {
  for (const [name, h] of Object.entries(HOTELS)) {
    if (h.part) continue;
    assert.ok(C.byHand.has(C.hotels[name]), name);
    assert.ok(!C.own.has(C.hotels[name]), name);
    // their fronts look at the sea: ten metres in front of the middle there is no building, five metres behind it there is this one
    const l = Math.hypot(h.b[0] - h.a[0], h.b[1] - h.a[1]), [x, z] = spot(h, l / 2, 10);
    assert.ok(z > (h.a[1] + h.b[1]) / 2, name), assert.ok(Math.abs(x - (h.a[0] + h.b[0]) / 2) < 5, name);
  }
});
