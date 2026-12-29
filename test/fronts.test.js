// The fronts that a sweep has read (tools/fronts.csv, tools/fronts.py): every one is on the map, and what is made by hand wins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { front, spec } from '../game/fronts.js';

const read = f => readFileSync(new URL('../' + f, import.meta.url)), city = new City(await unpack(new Blob([read('data/city.bin')]))), u = 1 / city.unit;
const rows = read('tools/fronts.csv').toString().trim().split('\n').slice(1).map(l => l.split(','));

test('every front that was read is in the map. If not, run tools/fronts.py after tools/build.py', () => {
  const have = [...city.frontHigh].filter(Boolean).length;
  assert.equal(have, rows.length);
  assert.ok(have > 1000);
});

test('a front stands at its own house', () => {
  let same = 0;
  for (let b = 0; b < city.buildLen.length; b++) {
    if (!city.frontHigh[b]) continue;
    let x = 0, z = 0;
    const s = city.buildAt[b], n = city.buildLen[b];
    for (let i = s; i < s + n; i++) (x += (city.buildPts[i * 2] * u) / n), (z += (city.buildPts[i * 2 + 1] * u) / n);
    const near = rows.find(r => Math.hypot(r[1] - x, r[2] - z) < 0.2);
    assert.ok(near, `${x} ${z}`);
    if (Math.abs(front(city, b).high - near[8]) < 0.01 && front(city, b).floors === +near[6]) same++;
  }
  assert.equal(same, rows.length);
});

test('doors, windows and bays fit on the front, and do not stand in each other', () => {
  for (const [b, o] of city.own) {
    if (o.swept !== 1 || o.main !== undefined) continue; // those of steinefronts.js and londonroad.js have their own tests
    const f = front(city, b), shop = !!(city.buildLook[b] & 32);
    assert.ok(o.high / o.floors > 2.2 && o.high / o.floors < 3.7, `${b}`);
    for (const long of [4.4, 5, 6, 9]) {
      const g = spec(f, long, shop), w = Math.min(2.5, long * 0.56), parts = [...g.bays.map(([x, s]) => [x * long, w / 2, s]), ...g.wins.map(([x, s]) => [x * long, 0.65, s]), ...g.doors.map(([x]) => [x * long, 0.54, 0])];
      for (const [i, p] of parts.entries()) for (const q of parts.slice(i + 1)) if (p[2] === q[2]) assert.ok(Math.abs(p[0] - q[0]) > p[1] + q[1] - 0.25, `${b} ${long} ${JSON.stringify(g)}`);
      for (const [, s, e] of g.bays) assert.ok(s < e && e <= g.floors);
    }
  }
});

test('fronts made by hand stay as they are', () => {
  let hand = 0;
  for (const o of city.own.values()) if (!o.swept) hand++;
  assert.ok(hand > 70);
  for (const b of city.byHand) assert.ok(!city.own.get(b)?.swept);
});

test('balconies and gables fit the front they are on, and a door is on the ground floor of a wide front', () => {
  let rails = 0, gables = 0, doors = 0;
  for (const [b, o] of city.own) {
    if (o.swept !== 1 || o.main !== undefined || !city.frontHigh[b]) continue;
    const f = front(city, b), shop = !!(city.buildLook[b] & 32);
    for (const long of [4.4, 5, 6, 7.5, 9, 14]) {
      const g = spec(f, long, shop);
      for (const [x, s, w] of g.rails || []) assert.ok(s < f.floors && x * long - w / 2 > -0.2 && x * long + w / 2 < long + 0.2, `${b} ${long} balcony ${x} ${w}`);
      for (const [x, w, high] of g.gables || []) assert.ok(x * long - w / 2 > -0.2 && x * long + w / 2 < long + 0.2 && high > 0, `${b} ${long} gable ${x} ${w}`);
      if (g.cols > 1 && g.cols < 9 && f.door && !shop) assert.equal(g.doors.length + g.wins.filter(q => q[1] === 0).length, g.cols), doors++;
    }
    if (o.rails || o.balcony) rails++;
    if (o.gables) gables++;
  }
  assert.ok(rails > 200 && gables > 400 && doors > 100, `${rails} ${gables} ${doors}`);
});

test('a front whose outline follows its bay is drawn straight, and keeps its corners in order', () => {
  let n = 0;
  for (const [b, o] of city.own) {
    if (o.swept !== 1 || !o.keep || !city.frontHigh[b] || o.main !== undefined) continue;
    n++;
    assert.ok(o.keep.length > 3 && o.sides.length === o.keep.length && o.sides[0] === 1, `${b}`);
    assert.ok(o.keep.every(k => k < city.buildLen[b]) && new Set(o.keep).size === o.keep.length, `${b}`);
  }
  assert.ok(n > 60, `${n}`);
});
