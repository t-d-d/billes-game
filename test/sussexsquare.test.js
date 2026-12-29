import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { SQUARE } from '../game/sussexsquare.js';
import { GATES, ARCH } from '../game/squareedge.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit;
const ends = (b, f, k) => { const s = city.buildAt[b], at = i => [city.buildPts[(s + f.keep[i % f.keep.length]) * 2] * u, city.buildPts[(s + f.keep[i % f.keep.length]) * 2 + 1] * u], [p, q] = [at(k), at(k + 1)]; return { p, q, long: Math.hypot(q[0] - p[0], q[1] - p[1]) }; };
const stuck = (x, z, r) => { let m = 0; city.solid(x, z, r, (a, b, d) => (m = Math.max(m, d))); return m; };

test('every front of Sussex Square and the streets behind is found on the map, once, and nothing on it stands in anything else', () => {
  assert.deepEqual(city.squareLeft.map(f => f.r.slice(0, 2)), []);
  const own = [...city.own].filter(([, f]) => f.swept === 10);
  assert.equal(own.length, SQUARE.length);
  assert.ok(own.length > 150);
  for (const [b, f] of own) {
    assert.ok(Math.abs(city.buildTall[b] / 2 - f.high) <= 0.25 && city.looks[city.buildLook[b] & 15] === f.look, `${b}`);
    assert.ok(f.keep.length >= 3 && f.sides.length === f.keep.length && f.sides[f.main] === 1, `${b}`);
    const whole = ends(b, f, f.main).long, parts = f.parts ? f.parts.map(o => [o, whole / f.parts.length]) : [[f, whole], ...Object.entries(f.walls || {}).map(([k, o]) => [{ high: f.high, floors: f.floors, ...o }, ends(b, f, +k).long])];
    for (const [o, long] of parts) {
      assert.ok(o.high / o.floors > 2.3 && o.high / o.floors < 4.7, `storeys of ${b}: ${o.high / o.floors}`);
      assert.ok(long > 2.6, `${b} is ${long} long`);
      for (const v of [...(o.glass || []), ...(o.slabs || []), ...(o.decks || [])]) assert.ok(v[0] >= 0 && v[1] <= 1 && v[0] < v[1], `${b}: ${v}`);
      const on = [...o.bays.map(v => [v[0] * long, v[4] / 2, v[1], v[2]]), ...o.wins.map(v => [v[0] * long, 0.5, v[1], v[1] + 1]), ...(o.cols ? [] : (o.doors || []).map(v => [v[0] * long, 0.54, 0, 1]))];
      for (const [i, a] of on.entries()) for (const c of on.slice(i + 1)) if (a[2] < c[3] && c[2] < a[3]) assert.ok(Math.abs(a[0] - c[0]) > a[1] + c[1] - 0.3, `${b} ${long}: ${a} / ${c}`);
    }
  }
});

test('a house of the square has railings round its yard, and you can ride up to its door', () => {
  let n = 0;
  for (const [b, f] of city.own) {
    if (!f.yard || f.parts || (f.swept !== 10 && f.swept !== 3)) continue;
    const { p, q, long } = ends(b, f, f.main), d = [(q[0] - p[0]) / long, (q[1] - p[1]) / long], out = [d[1], -d[0]], at = (t, o) => [p[0] + d[0] * t + out[0] * o, p[1] + d[1] * t + out[1] * o];
    assert.ok(city.road(...at(long / 2, f.yard[0]), 20).d > 0.8, `the yard of ${b} is in the road`);
    for (const t of f.yard[1]) assert.ok(stuck(...at(t * long, f.yard[0]), 0.35) < 0.05, `the way to a door of ${b} is shut`);
    n++;
  }
  assert.ok(n > 60, `${n}`);
});

test('the walls stand clear of the roads, and the gardens, the mews and the pumps are open', () => {
  const E = city.squareEdge;
  assert.ok(E.church && E.pumps && E.walls.length > 80 && E.gates.length === GATES.length, `${E.gates.length} gates`);
  for (const w of E.walls) for (const p of [w.a, w.b, [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2]]) assert.ok(p.every(Number.isFinite) && city.road(...p).d > 0.2, `${w.name} at ${p}`);
  for (const [x, z] of GATES) { assert.ok(stuck(x, z, 0.9) < 0.05, `the gate at ${x}, ${z}`); for (const w of E.walls) { const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], t = Math.min(1, Math.max(0, ((x - w.a[0]) * dx + (z - w.a[1]) * dz) / (dx * dx + dz * dz))); assert.ok(Math.hypot(x - w.a[0] - dx * t, z - w.a[1] - dz * t) > 0.9, `${w.name} shuts the gate at ${x}, ${z}`); } }
  for (const [x, z, what] of [[ARCH.x, ARCH.z, 'the arch'], [E.pumps.x + 2, E.pumps.z, 'under the roof at the pumps'], [3143, 1496, 'the way to the church'], [3352, 1650, 'Arundel Place']]) assert.ok(stuck(x, z, 1) < 0.05, what);
});
