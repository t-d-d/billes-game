import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { DITCHLING, SWEPT } from '../game/ditchling.js';
import { DITCHLINGSTREETS, DITCHWAY, DOWNWAY, FRONT } from '../game/ditchlingstreet.js';
import { along } from '../game/kempstreet.js';
import { Car } from '../game/car.js';
import { pilot } from './pilot.js';

const file = f => unpack(new Blob([readFileSync(new URL('../data/' + f, import.meta.url))])), C = new City(await file('city.bin'), await file('railway.bin')), u = 1 / C.unit, mine = [...C.own].filter(q => q[1].swept === SWEPT);
const long = w => w.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - w[i][0], v[1] - w[i][1]), 0);

test('every front of Ditchling Road is on the map, once, and so is the house behind every front wall', () => {
  assert.deepEqual(C.ditchlingLeft.map(f => f.slice(0, 2)), []);
  assert.equal(mine.length, DITCHLING.length);
  for (const f of FRONT) assert.ok(DITCHLING.some(r => Math.hypot(r[0] - f[0], r[1] - f[1]) < 0.4), `${f[0]} ${f[1]}`);
});

test('those fronts have a sane size, and what is on them fits', () => {
  for (const [b, f] of mine) {
    const s = C.buildAt[b], who = `${f.shops?.[0].name ?? ''} at ${[0, 1].map(k => Math.round(C.buildPts[(s + f.keep[f.main]) * 2 + k] * u))}`;
    assert.ok(Math.abs(C.buildTall[b] / 2 - f.high) <= 0.25 && C.looks[C.buildLook[b] & 15] === f.look, who);
    assert.ok(f.high / f.floors > 2.2 && f.high / f.floors < 5, `${who}: storeys of ${f.high / f.floors}`);
    for (const w of [f, ...Object.values(f.walls || {})]) for (const v of [...(w.glass || []), ...(w.slabs || []), ...(w.decks || []), ...(w.balus || [])]) assert.ok(v[0] >= 0 && v[1] <= 1 && v[0] < v[1], `${who}: ${v}`);
    for (const v of [...(f.stand || []), ...(f.gables || []), ...(f.doors || []), ...(f.stairs || [])]) assert.ok(v.every(q => q === undefined || typeof q === 'string' || Number.isFinite(q)) && v[0] >= 0 && v[0] <= 1, `${who}: ${v}`);
    assert.ok(f.sides[f.main] === 1 && f.sides.length === f.keep.length, who);
  }
});

// from -4205 on the road is the bridge over the bypass: it is driven over further down
test('nothing stands in the way from The Level to the bypass', () => {
  const ways = [DITCHWAY, DOWNWAY], bad = [];
  for (const way of ways) for (let s = 4; s < long(way) - 3; s += 1) for (const o of [-3, -1.5, 0, 1.5, 3]) { const p = along(s, o, way); if (p.z < -4205) continue; let n = 0; C.solid(p.x, p.z, 0.75, () => n++); if (n) bad.push(`${p.x.toFixed(1)} ${p.z.toFixed(1)}`); }
  assert.deepEqual(bad, []);
});

test('the front walls stand on neither a road nor in a house, and the lamps and bus stops are there', () => {
  assert.ok(C.ditchling.walls.length > 400);
  for (const w of C.ditchling.walls) for (const t of [0.05, 0.5, 0.95]) { const x = w.a[0] + (w.b[0] - w.a[0]) * t, z = w.a[1] + (w.b[1] - w.a[1]) * t; assert.ok((C.road(x, z)?.d ?? 9) > 0.4 && !C.indoors(x, z), `${w.name} ${x.toFixed(1)} ${z.toFixed(1)}`); }
  for (const { way, lamps, stops } of DITCHLINGSTREETS) for (const [list, sort] of [[lamps, 'lamp'], [stops, 'stop']]) assert.ok(list.filter(([s]) => { const p = along(s, 0, way); return C.kemp.at.some(q => q.sort === sort && Math.hypot(q.x - p.x, q.z - p.z) < 13); }).length >= list.length * 0.85, sort);
});

test('a car gets over the bridge at the bypass, both ways, without a step', () => {
  const far = long(DOWNWAY), up = [];
  for (let s = 5; s < far - 3; s += 6) { const p = along(s, -1.8, DOWNWAY); if (p.z < -4000) up.push([p.x, p.z]); }
  const down = []; for (let s = far - 5; s > 3; s -= 6) { const p = along(s, 1.8, DOWNWAY); if (p.z < -4000) down.push([p.x, p.z]); }
  for (const route of [up, down]) {
    assert.ok(route.length > 20, route.length);
    const car = new Car(C), me = pilot({ route, gates: [route.at(-1)] }, car);
    car.put(car.x, car.z, car.h, 1e8);
    let y = car.y, t = 0;
    for (; t < 60 * 60 && !me.done; t++) { car.update(1 / 60, me.input()); assert.ok(Math.abs(car.y - y) < 0.5, `a step at ${car.x | 0}, ${car.z | 0}: ${y} to ${car.y}`); y = car.y; }
    assert.ok(me.done, `stuck at ${car.x | 0}, ${car.z | 0}`);
  }
});
