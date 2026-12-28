import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { Traffic, SORTS } from '../game/traffic.js';
import { Parked } from '../game/parked.js';
import { Marks } from '../game/marks.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));
let seed = 3;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const parked = new Parked(city), home = (() => {
  // a side street with plenty of parked cars
  let best = null, n = 0;
  for (let k = 300; k < city.roadChunks.nx * city.roadChunks.nz; k += 7) { const l = parked.in(k); if (l.length > n) (n = l.length), (best = l[l.length >> 1]); }
  return best;
})();

test('parked cars stand along side streets, clear of junctions, houses and each other, and are always the same', () => {
  const l = parked.near(home.x, home.z, 200), again = new Parked(city).near(home.x, home.z, 200);
  assert.ok(l.length > 40, `${l.length}`);
  assert.deepEqual(l.map(c => [c.x, c.z, c.sort]), again.map(c => [c.x, c.z, c.sort]));
  for (const c of l) {
    assert.ok(!city.indoors(c.x, c.z));
    const r = city.road(c.x, c.z);
    assert.ok([4, 5].includes(city.roadKind[r.road] & 31));
    for (const o of l) if (o !== c) assert.ok(Math.hypot(o.x - c.x, o.z - c.z) > 4.3, 'two in one place');
  }
});
test('traffic, buses too, gets past them without touching', () => {
  const me = new Car(city), routes = JSON.parse(readFileSync(new URL('../data/buses.json', import.meta.url)));
  me.put(home.x, home.z + 900, 0);
  const t = new Traffic(city, 90, random, routes);
  let least = 9, close = 0, seen = 0;
  for (let i = 0; i < 1500; i++) {
    if (i % 300 === 0) me.put(home.x + (i / 300) * 150, home.z, 0), t.fill(me.x, me.z, 20);
    t.update(1 / 20, me);
    if (i % 4) continue;
    for (const c of t.cars) if (!c.loose) for (const p of parked.near(c.x, c.z, 6)) {
      const s = SORTS[c.sort], dx = p.x - c.x, dz = p.z - c.z, side = Math.abs(dx * Math.cos(p.h) + dz * Math.sin(p.h)) - s.wide / 2 - SORTS[p.sort].wide / 2, along = Math.abs(dx * Math.sin(p.h) - dz * Math.cos(p.h)) - (s.long + SORTS[p.sort].long) / 2;
      if (Math.abs(Math.sin(c.h - p.h)) > 0.1 || along > 0) continue;
      seen++;
      least = Math.min(least, side);
      if (side < 0) close++;
    }
  }
  assert.ok(seen > 200, `${seen}`);
  assert.ok(close / seen < 0.01, `${close} of ${seen}, least ${least}`);
});
test('a parked car stops a slow player and is shoved by a fast one', () => {
  for (const [v, moved] of [[1.5, false], [18, true]]) {
    const me = new Car(city), t = new Traffic(city, 0, random, [], new Parked(city)), fx = Math.sin(home.h), fz = -Math.cos(home.h), c0 = t.parked.near(home.x, home.z, 1)[0];
    me.put(home.x - fx * 5.2, home.z - fz * 5.2, home.h);
    for (const c of t.parked.near(me.x, me.z, 9)) if (c !== c0) c.gone = true;
    me.vx = fx * v; me.vz = fz * v;
    let hit = 0;
    for (let i = 0; i < 90; i++) hit || moved || ((me.vx = fx * v), (me.vz = fz * v)), me.update(1 / 60, { gas: 0, steer: 0 }), t.update(1 / 60, me), (hit = Math.max(hit, t.hit));
    assert.ok(hit > 0);
    assert.equal(c0.gone, moved, `at ${v}`);
    if (moved) assert.ok(Math.hypot(t.cars[0].x - home.x, t.cars[0].z - home.z) > 0.5);
  }
});
test('markings are drawn on the roads, on the side of whoever has to wait', () => {
  const m = new Marks(city), count = {};
  let off = 0, all = 0;
  for (const [k, l] of m.by) {
    for (const q of l) count[q.sort] = (count[q.sort] || 0) + 1;
    m.draw(k, q => { for (const [x, z] of q) all++, (Number.isFinite(x) && city.road(x, z, 20)?.d < 0.4) || off++; });
  }
  assert.ok(count.give > 2000 && count.stop > 100 && count.box > 10, JSON.stringify(count));
  assert.ok(off / all < 0.02, `${off} of ${all}`);
});
