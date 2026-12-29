import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { LONDON } from '../game/londonroad.js';
import { near, YORK } from '../game/londonstreet.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), mine = [...C.own].filter(q => q[1].swept === 2);

test('every front on London Road is on the map, once', () => {
  assert.equal(mine.length, LONDON.length);
  assert.equal(new Set(LONDON.map(q => q[0] + ' ' + q[1])).size, LONDON.length);
});

test('the fronts have a sane size, and what is on them fits', () => {
  for (const [x, z, f] of LONDON) {
    const who = `${f.shops?.[0].name} at ${x}, ${z}`;
    assert.ok(f.high >= 4 && f.high <= 18 && f.floors >= 1 && f.floors <= 5, who);
    if (f.low) assert.ok(f.low >= 2.9 && f.low <= f.high, who);
    if (f.back) assert.ok(f.back <= 5 && f.low, who);
    let at = 0;
    for (const s of f.shops || []) { const to = s.to ?? 1; assert.ok(to > at && to <= 1, who); assert.match(s.paint, /^#[0-9a-f]{6}$/, who); at = to; }
    for (const w of [f, ...Object.values(f.walls || {})]) {
      for (const [a, b, y0, y1] of [...(w.glass || []), ...(w.slabs || [])]) assert.ok(a >= -0.02 && b <= 1.02 && a < b && y0 < y1 && y1 <= f.high + 2, `${who}: ${[a, b, y0, y1]}`);
      for (const [t, i] of w.wins || []) assert.ok(t > 0 && t < 1 && i < f.floors, who);
    }
  }
});

test('the street has its red lines, lamps and shelters, on the pavement and not on the road', () => {
  const at = C.london.at, n = s => at.filter(q => q.sort === s).length;
  assert.ok(C.london.red.size > 5 && n('lamp') > 15 && n('dots') > 8 && n('hoop') > 12);
  assert.equal(at.filter(q => q.sort === 'stop' && !q.bare).length, 6);
  for (const r of C.london.red) assert.equal(C.names[C.roadName[r]], 'London Road');
  for (const q of at) assert.ok(near(q.x, q.z, 20) || Math.hypot(q.x - YORK[0], q.z - YORK[1]) < 1, q.sort);
  for (const q of at) if (q.sort === 'lamp' || q.sort === 'hoop') assert.ok(C.raise(q.x, q.z) > 0.08 && C.road(q.x, q.z, 9).d > 0, `${q.sort} at ${q.x}, ${q.z}`);
});
