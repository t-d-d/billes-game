import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, KERB, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { BED, GREEN, LOWRAIL, shelter, slip } from '../game/cornerdata.js';
import { People } from '../game/people.js';
import { within } from '../game/skate.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));
// drives through these spots, steering for the next one, and says how near the last one it came
const drive = (what, spots, speed) => {
  const car = new Car(city), [a, b] = spots;
  car.become(what), car.put(...a, Math.atan2(b[0] - a[0], a[1] - b[1]));
  let i = 1, near = 99, bump = 0;
  for (let t = 0; t < 60 * 20 && i < spots.length; t++) {
    const [x, z] = spots[i], d = Math.hypot(x - car.x, z - car.z), turn = Math.atan2(x - car.x, car.z - z) - car.h;
    near = d;
    if (d < 1.3) { i++; continue; }
    car.update(1 / 60, { steer: Math.max(-1, Math.min(1, Math.atan2(Math.sin(turn), Math.cos(turn)) * 2.5)), gas: car.along < speed ? 0.5 : 0, brake: car.along > speed + 1 ? 0.5 : 0 });
    bump = Math.max(bump, car.bump);
  }
  return { done: i === spots.length, near, bump, i };
};

test('the bus bay by the Open Market is road, and the pavement beside it is a kerb higher', () => {
  for (const z of [-66, -62, -58, -55]) assert.equal(city.raise(1606.8, z), 0), assert.ok(city.tarred(1606.8, z));
  for (const [a, b] of [[-3.4, 0], [0, 1.4], [0, -2]]) assert.ok(Math.abs(city.raise(...shelter(a, b)) - KERB) < 0.03, `${a} ${b} ${city.raise(...shelter(a, b))}`);
  assert.equal(city.raise(...slip(17, -4)), 0);
  assert.ok(city.raise(1612, -90) > 0.1);
});
test('every vehicle gets from the road past the bus stop to the path round the park, and back', () => {
  const way = [[1602, -52], [1607, -64], [1612.5, -68.5], [1619.3, -65.8], [1626, -62.6]];
  for (const what of ['car', 'scooter', 'dirt']) for (const w of [way, [...way].reverse()]) { const r = drive(what, w, 5); assert.ok(r.done && r.bump < 1, what + JSON.stringify(r)); }
});
test('there is room behind the shelter and along the pavement by the railing', () => {
  for (const what of ['car', 'scooter', 'dirt']) {
    const r = drive(what, [[1611.8, -69.5], [1613.7, -62], [1613.4, -57], [1611.5, -47]], 4), q = drive(what, [slip(19, 4.9), slip(14, 5), slip(8, 5), slip(3, 5)], 4);
    assert.ok(r.done, what + JSON.stringify(r)), assert.ok(q.done, what + JSON.stringify(q));
  }
});
test('the green railings stop a car, the short ones do not', () => {
  for (const [a, b] of GREEN.flatMap(g => g.slice(1).map((p, i) => [g[i], p]))) {
    let n = 0;
    const m = [(a[0] + b[0]) / 2 + 0.2, (a[1] + b[1]) / 2 + 0.3];
    city.solid(...m, 1, () => n++);
    assert.ok(n > 0);
  }
  let n = 0;
  city.solid((LOWRAIL[1][0] + LOWRAIL[2][0]) / 2, (LOWRAIL[1][1] + LOWRAIL[2][1]) / 2, 0.4, () => n++);
  assert.equal(n, 0);
});
test('no footpath goes through the bed or a railing', () => {
  const u = 1 / city.unit, P = city.roadPts, cross = (a, b, c, d) => { const s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b); };
  for (let r = 0; r < city.roadLen.length; r++) if ((city.roadKind[r] & 31) > 10) for (let i = city.roadAt[r]; i + 1 < city.roadAt[r + 1]; i++) {
    const a = [P[i * 2] * u, P[i * 2 + 1] * u], b = [P[i * 2 + 2] * u, P[i * 2 + 3] * u];
    if (Math.hypot(a[0] - 1618, a[1] + 74) > 40) continue;
    for (const l of [LOWRAIL, ...GREEN]) for (let k = 0; k + 1 < l.length; k++) assert.ok(!cross(a, b, l[k], l[k + 1]), `${a} ${b}`);
    for (let t = 0; t <= 1; t += 0.1) assert.ok(within(BED, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) < 0.3, `${a} ${b}`);
  }
});
test('people keep off the added road, but for a few who cross at its end', () => {
  let seed = 5, on = 0, n = 0;
  const me = new Car(city), t = new People(city, 100, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  me.put(1580, -140, 0), t.fill(me.x, me.z, 8, 0);
  for (let i = 0; i < 60 * 60; i++) { t.update(1 / 60, me); if (i % 30 === 0) for (const p of t.all) if (Math.hypot(p.x - 1614, p.z + 74) < 40) n++, (on += city.tarred(p.x, p.z)); }
  assert.ok(n > 50 && on / n < 0.04, `${on} of ${n}`);
});
