import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, KERB, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { People } from '../game/people.js';
import { FRONT, DOOR, SEATS, STREET, TABLES, WALLS } from '../game/pubdata.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));
let s = 5;
const random = () => (s = (s * 16807) % 2147483647) / 2147483647;

test('the pub on the corner of Oxford Street is the one on the map, and is drawn by hand', () => {
  const b = city.signs.find(q => /bat (and|&) ball/i.test(q[4]))[0], at = city.buildAt[b], u = 1 / city.unit;
  assert.ok(city.byHand.has(b));
  WALLS.forEach((w, i) => assert.ok(Math.hypot(city.buildPts[(at + i) * 2] * u - w[0], city.buildPts[(at + i) * 2 + 1] * u - w[1]) < 0.4, i));
  assert.ok(city.indoors(1575, 14));
});
test('the ground in front of it is all paved, up to the kerbs', () => {
  for (const [x, z] of [FRONT.at(3, 1), FRONT.at(3, 4), DOOR.at(1.3, 1), DOOR.at(1.3, 4), STREET.at(6, 0.8), [1586, 24]]) assert.ok(Math.abs(city.raise(x, z) - KERB) < 0.03, `${x} ${z} ${city.raise(x, z)}`);
  assert.equal(city.raise(1595, 10), 0), assert.equal(city.raise(1580, 2.4), 0);
});
test('people sit at its tables, get up when a vehicle comes, and are never run over', () => {
  for (const what of ['car', 'scooter', 'dirt']) {
    const me = new Car(city), t = new People(city, 60, random);
    me.become(what), me.put(1590, 60, 0), t.fill(me.x, me.z, 8, 0);
    assert.equal(t.all.filter(p => p.sits).length, SEATS.length);
    for (const p of t.all) if (p.sits) assert.ok(!city.indoors(p.x, p.z));
    for (let i = 0; i < 60; i++) t.update(1 / 60, me);
    assert.equal(t.all.filter(p => p.sits).length, SEATS.length);
    // straight through where they sit, as if the tables were not there
    let up = false;
    for (let i = 0; i < 260; i++) {
      const [x, z] = [SEATS[2].x + (130 - i) * 0.03, SEATS[2].z + (130 - i) * 0.12];
      (me.h = Math.atan2(-0.03, 0.12)), (me.vx = -1.8), (me.vz = -7.2), (me.x = x), (me.z = z);
      t.update(1 / 60, me);
      for (const q of t.all) { const X = q.x - me.x, Z = q.z - me.z, a = X * Math.sin(me.h) - Z * Math.cos(me.h), b = X * Math.cos(me.h) + Z * Math.sin(me.h); assert.ok(Math.abs(a) > (me.ride.bike ? 1.05 : 2.3) || Math.abs(b) > me.ride.half || q.over > 0, what); }
      up ||= t.all.filter(p => p.sits).length < SEATS.length;
    }
    assert.ok(up);
  }
});
test('its tables stop a car, and there is room to ride past them', () => {
  let hits = 0;
  city.solid(...TABLES[0], 0.9, () => hits++);
  assert.ok(hits);
  for (const z of [12, 15, 18, 22]) city.solid(1585.9, z, 0.9, () => assert.fail(`something at ${z}`));
});
test('no path for people on foot is drawn over a road: a zebra crossing has only its white stripes', () => {
  for (const x of [1590.8, 1592, 1594, 1596, 1597]) assert.ok(city.crossed(x, 13.4), x);
  for (const p of [[1599.5, 14.4], [1605, 15.5], [1587, 14]]) assert.ok(!city.crossed(...p), p.join());
  // a street of shops where nobody drives is still drawn
  const r = city.roadName.findIndex((n, r) => city.names[n] === 'Gardner Street' && (city.roadKind[r] & 31) === 7);
  if (r >= 0) { const i = city.roadAt[r], u = 0.5 / city.unit, P = city.roadPts; assert.ok(!city.crossed((P[i * 2] + P[i * 2 + 2]) * u, (P[i * 2 + 1] + P[i * 2 + 3]) * u)); }
});
test('shops are as solid as houses', () => {
  let shops = 0;
  for (let b = 0; b < city.buildLen.length; b += 1) {
    if ((city.buildLook[b] & 48) !== 32) continue;
    const i = city.buildAt[b] * 2, u = 1 / city.unit, [x, z] = [0, 1].map(k => ((city.buildPts[i + k] + city.buildPts[i + k + 2]) / 2) * u);
    let hit = 0;
    city.solid(x + 0.0173, z + 0.0041, 0.9, () => hit++);
    assert.ok(hit, `shop ${b}`), shops++;
  }
  assert.ok(shops > 3000);
});
