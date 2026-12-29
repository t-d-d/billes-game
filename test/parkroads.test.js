import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { ROUND } from '../game/parkroads.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit;

test('every front round Preston Park is found on the map, once, and looks the right way', () => {
  assert.deepEqual(city.parkLeft.map(f => f.r.slice(0, 2)), []);
  const own = [...city.own].filter(([, f]) => f.swept === 9);
  assert.equal(own.length, ROUND.length);
  for (const [b, f] of own) {
    assert.ok(Math.abs(city.buildTall[b] / 2 - f.high) <= 0.25 && city.looks[city.buildLook[b] & 15] === f.look, `${b}`);
    assert.ok(f.high / f.floors > 2.3 && f.high / f.floors < 4.7, `storeys of ${b}: ${f.high / f.floors}`);
    assert.ok(f.keep.length >= 3 && f.sides.length === f.keep.length && f.sides[f.main] === 1, `${b}`);
    const s = city.buildAt[b], at = k => [city.buildPts[(s + k) * 2] * u, city.buildPts[(s + k) * 2 + 1] * u], [p, q] = [at(f.keep[f.main]), at(f.keep[(f.main + 1) % f.keep.length])], long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    assert.ok(long > 4, `${b} is ${long} long`);
    // nothing on the wall hangs over its ends, and bays, windows and doors do not stand in each other
    for (const v of [...(f.glass || []), ...(f.slabs || []), ...(f.decks || [])]) assert.ok(v[0] >= 0 && v[1] <= 1 && v[0] < v[1], `${b}: ${v}`);
    const parts = [...f.bays.map(v => [v[0] * long, v[4] / 2, v[1], v[2]]), ...f.wins.map(v => [v[0] * long, 0.5, v[1], v[1] + 1]), ...(f.cols ? [] : f.doors.map(v => [v[0] * long, 0.54, 0, 1]))];
    for (const [i, a] of parts.entries()) for (const c of parts.slice(i + 1)) if (a[2] < c[3] && c[2] < a[3]) assert.ok(Math.abs(a[0] - c[0]) > a[1] + c[1] - 0.3, `${b} ${long}: ${a} / ${c}`);
  }
});

test('no wall round the park stands on a road, and every real way in is open', () => {
  const E = city.edge, off = (x, z, { a, b }) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
  assert.ok(E.walls.length > 350);
  for (const w of E.walls) for (const p of [w.a, w.b, [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2]]) assert.ok(p.every(Number.isFinite) && city.road(...p).d > 0.2, `${w.name} at ${p}`);
  for (const [x, z, room] of [[480, -1378, 2.4], [779, -1452, 3], [826, -1251, 5], [857, -1176, 3], [938, -903, 3], [440, -1161, 2], [548, -940, 1], [700, -830, 4], [800, -745, 4], [965, -630, 3]]) for (const w of E.walls) assert.ok(off(x, z, w) > room, `${w.name} ${w.a} shuts the way in at ${x}, ${z}`);
});

test('what stands beside those roads is on the pavement, and lamps are on both sides', () => {
  const lamps = city.edge.at.filter(q => q.sort === 'lamp');
  assert.ok(lamps.length > 15 && lamps.some(q => q.side > 0) && lamps.some(q => q.side < 0));
  for (const q of lamps) assert.ok(city.road(q.x, q.z).d > 0.3, `${q.x}, ${q.z}`);
  for (const l of city.edge.lines) for (const [x, z] of l.p) assert.ok(city.road(x, z, 20).d < 3.2, `paint off the road at ${x}, ${z}`);
});
