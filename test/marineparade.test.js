import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { PARADE, paradeFront, straight, marineParade } from '../game/marineparade.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit;

test('every front along Marine Parade is found on the map, once, and looks the right way', () => {
  const own = [...city.own].filter(([, f]) => f.swept === 3);
  assert.equal(own.length, PARADE.length);
  for (const [b, f] of own) {
    assert.ok(Math.abs(city.buildTall[b] / 2 - f.high) <= 0.25 && city.looks[city.buildLook[b] & 15] === f.look, `${b}`);
    assert.ok(f.high / f.floors > 2.3 && f.high / f.floors < 4.7, `storeys of ${b}: ${f.high / f.floors}`);
    assert.ok(f.keep.length >= 3 && f.sides.length === f.keep.length && f.sides[0] === 1, `${b}`);
    const s = city.buildAt[b], at = k => [city.buildPts[(s + k) * 2] * u, city.buildPts[(s + k) * 2 + 1] * u], [p, q] = [at(f.keep[0]), at(f.keep[1])], long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    // bays, windows and doors do not stand in each other
    const parts = [...f.bays.map(v => [v[0] * long, v[4] / 2, v[1], v[2]]), ...f.wins.map(v => [v[0] * long, 0.5, v[1], v[1] + 1]), ...(f.cols ? [] : f.doors.map(v => [v[0] * long, 0.54, 0, 1]))];
    for (const [i, a] of parts.entries()) for (const c of parts.slice(i + 1)) if (a[2] < c[3] && c[2] < a[3]) assert.ok(Math.abs(a[0] - c[0]) > a[1] + c[1] - 0.3, `${b} ${city.buildPts[s * 2] * u} long ${long}: ${a} / ${c}`);
  }
});

test('a bay on the map is left out of the drawn outline, and the corners stay', () => {
  // a house ten wide that looks south, with a bay in the middle, its corners in the order the map has them
  const p = [[0, 0], [10, 0], [10, 10], [7, 10], [6, 11], [4, 11], [3, 10], [0, 10]];
  assert.deepEqual(straight(p, Math.PI).map(k => p[k].join()), ['10,10', '0,10', '0,0', '10,0']);
});

test('a front is read from left to right as you face it, and a porch has its door', () => {
  const o = paradeFront({ r: [0, 0, 14, 4, '#f3f1ea', 'rG', {}] }, 7);
  assert.ok(o.bays[0][0] > 0.5 && o.doors[0][0] < 0.5 && Math.abs(o.porticos[0][0] - o.doors[0][0]) < 0.02 && o.porticos[0][1] === 1);
  assert.equal(marineParade({ ...city, buildLen: [] }).length, PARADE.length);
});
