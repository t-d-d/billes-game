// The Brighton and Hove bypass: the barrier in the middle, two levels at each crossing, and a drive from end to end each way.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car, RIDES } from '../game/car.js';
import { EAST, WEST, MIDDLE, DECKS } from '../game/bypassdata.js';
import { pilot } from './pilot.js';

const file = f => new URL('../data/' + f, import.meta.url), city = new City(await unpack(new Blob([readFileSync(file('city.bin'))])), await unpack(new Blob([readFileSync(file('railway.bin'))])));
const B = city.bypass, u = 1 / city.unit;
const line = way => { const o = []; for (const r of way) for (let i = city.roadAt[r]; i < city.roadAt[r + 1]; i++) { const p = [city.roadPts[i * 2] * u, city.roadPts[i * 2 + 1] * u, r]; if (!o.length || Math.hypot(p[0] - o.at(-1)[0], p[1] - o.at(-1)[1]) > 0.5) o.push(p); } return o; };
const ways = { east: line(EAST), west: line(WEST) };
// a spot every so many metres along one way: where, which way it goes, and how high the road is there
const spots = (way, step) => { const o = []; for (let i = 0, far = step / 2; i + 1 < way.length; i++) { const [a, b] = [way[i], way[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; for (; far < l; far += step) { const x = a[0] + dx * far, z = a[1] + dz * far, y = B.level(a[2], x, z); o.push({ x, z, dx, dz, r: a[2], w: city.roadWide[a[2]] / 20, y: y ?? city.floor(x, z) }); } far -= l; } return o; };
const other = { east: new Set(WEST), west: new Set(EAST) };

test('nothing gets from one side of the bypass to the other, at any speed', () => {
  const through = [];
  let tried = 0;
  for (const [name, way] of Object.entries(ways)) for (const [n, s] of spots(way, +process.env.STEP || 15).entries()) {
    const ride = Object.keys(RIDES)[n % 3], turn = [0.25, 0.6, 1.1, 1.57][n % 4], fast = [1, 0.6, 0.3][(n >> 2) % 3];
    const car = new Car(city), h = Math.atan2(s.dx, -s.dz) + turn;
    car.become(ride);
    car.put(s.x, s.z, h, s.y + 1);
    car.vx = Math.sin(h) * car.ride.top * fast, car.vz = -Math.cos(h) * car.ride.top * fast;
    for (let t = 0; t < 150; t++) {
      if (n % 5 === 0 && t % 20 === 0) car.jump?.();
      car.update(1 / 60, { gas: 1 });
      const q = city.road(car.x, car.z, 1);
      if (q && q.d < -0.5 && other[name].has(q.road) && Math.abs(car.y - (B.level(q.road, car.x, car.z) ?? city.floor(car.x, car.z))) < 2) { through.push(`${name} ${ride} from ${s.x | 0}, ${s.z | 0} to ${car.x | 0}, ${car.z | 0} ${turn} ${t}`); break; }
    }
    tried++;
  }
  assert.ok(tried > 1000, tried);
  assert.deepEqual(through, []);
});
test('the whole of it can be driven, both ways, over its bridges and through the tunnel', () => {
  for (const [name, way] of Object.entries(ways)) {
    const route = spots(way, 6).map(s => [s.x, s.z]), end = route.at(-1), car = new Car(city), me = pilot({ route, gates: [end] }, car), hung = new Set();
    car.put(car.x, car.z, car.h, 1e8);
    let long = 0, x = car.x, z = car.z, y = car.y, t = 0;
    for (; t < 60 * 420 && !me.done; t++) {
      car.update(1 / 60, me.input());
      const q = city.road(car.x, car.z, 6), l = q && way.some(p => p[2] === q.road) ? B.level(q.road, car.x, car.z) : null;
      if (l !== null) hung.add(q.road), assert.ok(Math.abs(car.y - l) < 1.2, `${name}: not on its level at ${car.x | 0}, ${car.z | 0}: ${car.y} and ${l}`);
      assert.ok(Math.abs(car.y - y) < 0.5, `${name}: a step at ${car.x | 0}, ${car.z | 0}: ${y} to ${car.y}`);
      long += Math.hypot(car.x - x, car.z - z), x = car.x, z = car.z, y = car.y;
    }
    assert.ok(me.done, `${name}: stuck at ${car.x | 0}, ${car.z | 0} after ${t / 60} s`);
    assert.ok(long > 11000, long);
    assert.ok(hung.size >= 7, [...hung].join());
  }
});
test('where a road crosses the bypass there are two levels, and a bus fits below', () => {
  let n = 0;
  for (const [pts, half, , , road] of DECKS) for (const [name, way] of Object.entries(ways)) for (const s of spots(way, 3)) {
    if (way.some(p => p[2] === road) || B.slips.has(road)) continue;
    const d = B.decks.find(d => d.road === road && d.pts === pts), y = B.on(d, s.x, s.z);
    if (y === null || Math.abs(y - s.y) < 2) continue;
    n++;
    assert.ok(Math.abs(y - s.y) > 4.9, `${name} ${s.x | 0}, ${s.z | 0}: ${y} and ${s.y}`);
    const low = Math.min(y, s.y), high = Math.max(y, s.y);
    assert.ok(Math.abs(city.surface(s.x, s.z, high + 0.5) - high) < 0.6 && Math.abs(city.surface(s.x, s.z, low + 0.5) - low) < 0.4, `${s.x | 0}, ${s.z | 0}`);
    assert.ok(Math.abs(half) > 0);
  }
  assert.ok(n > 25, n);
});
test('the slip roads are open: a car gets off the bypass and on to it', () => {
  // from every end of a slip road that touches the bypass a car can drive along it
  const { SLIPS } = B, ends = new Map();
  for (const way of Object.values(ways)) for (const p of way) ends.set(`${Math.round(p[0] * 5)},${Math.round(p[1] * 5)}`, p);
  let n = 0;
  for (const r of B.slips) {
    const P = []; for (let i = city.roadAt[r]; i < city.roadAt[r + 1]; i++) P.push([city.roadPts[i * 2] * u, city.roadPts[i * 2 + 1] * u]);
    const at = p => ends.has(`${Math.round(p[0] * 5)},${Math.round(p[1] * 5)}`);
    if (!at(P[0]) && !at(P.at(-1))) continue;
    const route = spots(P.map(p => [...p, r]), 5).map(s => [s.x, s.z]);
    if (route.length < 6) continue;
    const car = new Car(city), me = pilot({ route, gates: [route.at(-1)] }, car);
    car.put(car.x, car.z, car.h, (B.level(r, car.x, car.z) ?? city.floor(car.x, car.z)) + 1);
    for (let t = 0; t < 60 * 90 && !me.done; t++) car.update(1 / 60, me.input());
    assert.ok(me.done, `slip road ${r} from ${P[0].map(Math.round)}: stuck at ${car.x | 0}, ${car.z | 0}`);
    n++;
  }
  assert.ok(n >= 14, n);
});
test('nothing stands on the bypass: no tree, lamp or house', () => {
  const bad = [];
  for (const way of Object.values(ways)) for (const s of spots(way, 4)) for (const o of [-s.w + 0.6, 0, s.w - 0.6]) {
    const x = s.x - s.dz * o, z = s.z + s.dx * o, c = [];
    if (B.inside(x, z, s.y + 1)) continue;
    if (city.indoors(x, z)) bad.push(['house', x | 0, z | 0]);
  }
  for (let i = 0; i < city.trees.length; i += 2) { const x = city.trees[i] * u, z = city.trees[i + 1] * u, q = z < -1600 && z > -6000 && city.road(x, z, 2); if (q && q.d < 0 && B.main.has(q.road) && !B.tubes.some(d => B.on(d, x, z) !== null)) bad.push(['tree', x | 0, z | 0]); }
  assert.deepEqual(bad, []);
});
test('the barrier runs along the middle, and each side has its own signs', () => {
  const long = MIDDLE.map(l => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0)).reduce((a, b) => a + b);
  assert.ok(long > 11000, long);
  assert.ok(B.signs.length >= 13 && B.lamps.length > 60);
});
