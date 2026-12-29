import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { ARCHES, KIOSKS, TABLES, BOATS, SHELTERS } from '../game/archesdata.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), w = C.shore.wall.kings;

test('the arches in the sea wall stand side by side and fit under its top', () => {
  for (const out of [0, 2.81, 4.8]) {
    const row = ARCHES.filter(a => (a[3].out ?? 0) === out).map(([x, wide, , o]) => ({ x, s: w.byX(x), wide, o })).sort((a, b) => a.s - b.s);
    assert.ok(row.length > 5);
    row.forEach((a, i) => {
      assert.ok(w.top(a.s) - w.foot(a.s) > 2.4, `the wall is high enough at ${a.x}`);
      if (i) assert.ok(a.s - row[i - 1].s >= (a.wide + row[i - 1].wide) / 2 - 0.1, `${row[i - 1].x} and ${a.x} overlap`);
    });
  }
});

test('what is under a ramp or stairs is at a ramp or stairs', () => {
  for (const [x, , , { out }] of ARCHES) if (out) {
    const [px, , pz] = w.at(w.byX(x), out - 1.2);
    assert.ok(C.shore.ways.some(q => (q.high(px, pz) ?? -99) > w.foot(w.byX(x)) + 1.2), `nothing over the arch at ${x}`);
  }
});

test('Shelter Hall and the old shelters are found on the map', () => {
  assert.ok(C.byHand.has(C.hall));
  assert.equal(C.shelters.length, SHELTERS.length);
});

test('boats and parasols stand on the lower promenade, clear of the wall, and stop a vehicle', () => {
  for (const [x, o] of [...TABLES, ...BOATS, ...KIOSKS.map(k => [(k[0] + k[1]) / 2, k[2]])]) {
    const s = w.byX(x), [px, , pz] = w.at(s, o);
    assert.ok(Math.abs(C.floor(px, pz) - w.foot(s)) < 0.9, `the ground at ${x}, ${o}`);
    let hit = false; C.shore.solid(px + 0.2, pz + 0.1, 0.6, () => (hit = true)); assert.ok(hit, `${x}, ${o}`);
  }
});
