import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { STEINE, front, steineFronts } from '../game/steinefronts.js';
import { FOUNTAIN, MAZDA, OBELISK, COLUMNS, RAILS, FLAGS, CAFE, KIOSKS, BENCHES, by } from '../game/steinedata.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit;
// how close a wall that nothing gets through comes to this spot
const wall = (x, z) => Math.min(...city.barriers.map(([a, b, c, d, w]) => { const l = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) - w; }));

test('every front along the gardens is found on the map, once, and looks at them', () => {
  const own = [...city.own].filter(([, f]) => f.main !== undefined && f.swept === 1);
  assert.equal(own.length, STEINE.length);
  for (const [b, f] of own) {
    assert.ok(Math.abs(city.buildTall[b] / 2 - f.high) <= 0.25 && city.looks[city.buildLook[b] & 15] === f.look, `${b}`);
    assert.equal(city.wallSide[city.buildAt[b] + f.main], 1);
    assert.ok(f.high / f.floors > 2.3 && f.high / f.floors < 4.6, `storeys of ${b}`);
    for (const [at, from, to] of f.bays) assert.ok(at > 0 && at < 1 && from < to && to <= f.floors, `bay of ${b}`);
    assert.ok(!city.byHand.has(b));
    // doors, windows and bays do not stand in each other
    const s = city.buildAt[b], n = city.buildLen[b], at = k => [city.buildPts[(s + (k % n)) * 2] * u, city.buildPts[(s + (k % n)) * 2 + 1] * u], [p, q] = [at(f.main), at(f.main + 1)], long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const parts = [...f.bays.map(v => [v[0] * long, v[4] / 2, v[1], v[2]]), ...f.wins.map(v => [v[0] * long, 0.65, v[1], v[1] + 1]), ...(f.cols ? [] : f.doors.map(v => [v[0] * long, 0.54, 0, 1]))];
    for (const [i, a] of parts.entries()) for (const c of parts.slice(i + 1)) if (a[2] < c[3] && c[2] < a[3]) assert.ok(Math.abs(a[0] - c[0]) > a[1] + c[1] - 0.25, `${b} ${long} ${a} ${c}`);
  }
});

test('a front is read from left to right as you face it', () => {
  const o = front([0, 0, 12, 4, '#f3f1ea', 'cd', {}, 1], 5);
  assert.ok(o.bays[0][0] > 0.5 && o.doors[0][0] < 0.5 && o.bays[0][2] === 4);
});

test('the monuments are drawn by hand, and the fountains stop a vehicle', () => {
  assert.equal(city.steine.kiosks.length, KIOSKS.length);
  assert.ok(city.steine.cafe.length > 8 && city.steine.tufts.length > 800 && city.steine.lamps.length > 8);
  for (const at of [OBELISK.at, CAFE]) assert.ok([...city.byHand].some(b => Math.hypot(city.buildPts[city.buildAt[b] * 2] * u - at[0], city.buildPts[city.buildAt[b] * 2 + 1] * u - at[1]) < 9));
  for (const [q, r] of [[FOUNTAIN.at, FOUNTAIN.pool], [MAZDA.at, MAZDA.rim]]) for (let a = 0; a < 6.28; a += 0.3) assert.ok(wall(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r) < 0.6);
});

test('roads and paths beside them stay open', () => {
  const things = [...COLUMNS.map(q => by(...q)), ...RAILS.flat(), ...FLAGS, ...BENCHES, ...city.steine.lamps];
  for (const [x, z] of things) assert.ok((city.road(x, z, 8)?.d ?? 9) > 0.2, `${x} ${z}`);
  // the path round the old fountain, and the way in beside the memorial's pool
  for (let a = 0; a < 6.28; a += 0.2) assert.ok(wall(FOUNTAIN.at[0] + Math.cos(a) * 11.5, FOUNTAIN.at[1] + Math.sin(a) * 11.5) > 1, `${a}`);
  assert.ok(wall(...by(0, 16.5)) > 1.2 && wall(...by(-6.6, 0.8)) > 0.6);
  assert.deepEqual(steineFronts({ ...city, buildLen: [] }).length, STEINE.length);
});
