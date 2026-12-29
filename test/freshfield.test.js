import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { FRESH, MARK } from '../game/freshfield.js';
import { WAYS, along } from '../game/freshfieldstreet.js';
import { Parked } from '../game/parked.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit;

test('every front on Freshfield Road and Montague Street and Place is found on the map, once, and looks the right way', () => {
  assert.deepEqual(city.freshLeft.map(f => f.r.slice(0, 2)), []);
  const own = [...city.own].filter(([, f]) => f.swept === MARK);
  assert.equal(own.length, FRESH.length);
  for (const [b, f] of own) {
    assert.ok(Math.abs(city.buildTall[b] / 2 - f.high) <= 0.25 && city.looks[city.buildLook[b] & 15] === f.look, `${b}`);
    if (f.floors > 1) assert.ok(f.high / f.floors > 2.3 && f.high / f.floors < 4.7, `storeys of ${b}: ${f.high / f.floors}`);
    assert.ok(f.keep.length >= 3 && f.sides.length === f.keep.length && f.sides[f.main] === 1, `${b}`);
    const s = city.buildAt[b], at = k => [city.buildPts[(s + k) * 2] * u, city.buildPts[(s + k) * 2 + 1] * u], [p, q] = [at(f.keep[f.main]), at(f.keep[(f.main + 1) % f.keep.length])], long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    assert.ok(long > 3.3, `${b} is ${long} long`);
    // nothing on the wall hangs over its ends, and bays, windows and doors do not stand in each other
    for (const v of [...(f.glass || []), ...(f.slabs || []), ...(f.decks || [])]) assert.ok(v[0] >= 0 && v[1] <= 1 && v[0] < v[1], `${b}: ${v}`);
    const parts = [...f.bays.map(v => [v[0] * long, v[4] / 2, v[1], v[2]]), ...f.wins.map(v => [v[0] * long, 0.5, v[1], v[1] + 1]), ...(f.cols ? [] : f.doors.map(v => [v[0] * long, 0.54, 0, 1]))];
    for (const [i, a] of parts.entries()) for (const c of parts.slice(i + 1)) if (a[2] < c[3] && c[2] < a[3]) assert.ok(Math.abs(a[0] - c[0]) > a[1] + c[1] - 0.3, `${b} ${long}: ${a} / ${c}`);
  }
});

const E = city.fresh, off = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
test('no wall of Freshfield Road or Montague Street stands on a road, and nothing stops a car on the tar but the two islands', () => {
  assert.ok(E.walls.length > 400);
  for (const w of E.walls) for (const p of [w.a, w.b]) assert.ok(p.every(Number.isFinite) && (city.road(...p)?.d ?? 9) > 0.2, `${w.name} at ${p}`);
  const near = city.barriers.filter(b => b[0] > 2100 && b[0] < 3200 && b[1] > -200 && b[1] < 1350), posts = city.posts.filter(p => p[0] > 2100 && p[0] < 3200 && p[1] > -200 && p[1] < 1350);
  for (const [, p] of Object.values(WAYS)) {
    const l = p.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - p[i][0], v[1] - p[i][1]), 0);
    for (let s = 2; s < l; s += 1) for (const o of [-2, 0, 2]) {
      const q = along(p, s, o);
      if (E.islands.some(v => Math.hypot(v.x - q.x, v.z - q.z) < 4)) continue;
      assert.ok(!city.indoors(q.x, q.z) && !near.some(b => off(q.x, q.z, b) < 0.9 + b[4]) && !posts.some(v => Math.hypot(v[0] - q.x, v[1] - q.z) < 0.9 + v[2]), `something stands at ${q.x}, ${q.z}`);
    }
  }
});

test('cars stand nose in on Freshfield Road, on tarmac, clear of the trees, the walls and each other', () => {
  const K = new Parked(city), nose = E.cars.filter(c => city.fresh.bay(c.x, c.z));
  assert.ok(nose.length > 80 && E.cars.length > nose.length);
  for (const c of nose) {
    assert.equal(city.raise(c.x, c.z), 0), assert.ok(city.tarred(c.x, c.z));
    assert.ok(!city.posts.some(p => Math.hypot(p[0] - c.x, p[1] - c.z) < 1.3), `a post in the car at ${c.x}, ${c.z}`);
  }
  for (const c of E.cars) assert.ok(!K.near(c.x, c.z, 2.2).some(b => Math.hypot(b.x - c.x, b.z - c.z) > 0.01) && !city.indoors(c.x, c.z), `two cars at ${c.x}, ${c.z}`);
});

test('lamps and poles there stand on the pavement, on both sides', () => {
  const lamps = E.at.filter(q => q.sort === 'lamp');
  assert.ok(lamps.length > 35 && lamps.some(q => q.side > 0) && lamps.some(q => q.side < 0));
  for (const [x, z] of [...lamps.map(q => [q.x, q.z]), ...E.poles]) assert.ok(city.road(x, z).d > 0.3 && city.raise(x, z) > 0.05, `${x}, ${z}`);
});
