import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { DEEP, POOL, RIM, height, pipeAt, toXZ, within } from '../game/skate.js';
import { PARK } from '../game/leveldata.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), S = city.skate, u = 1 / city.unit;
// rides from one spot in the skatepark towards another and says how high and low the wheels went, and how far
const ride = (what, from, to, gas, time = 4) => {
  const car = new Car(city), [x, z] = toXZ(...from), [X, Z] = toXZ(...to), r = { high: -9, low: 9, air: 0 };
  car.become(what), car.put(x, z, Math.atan2(X - x, z - Z));
  const y = car.y;
  for (let t = 0; t < time; t += 1 / 60) { car.update(1 / 60, { steer: 0, gas, brake: 0 }); r.high = Math.max(r.high, car.y - y), r.low = Math.min(r.low, car.y - y), r.air = Math.max(r.air, car.air); assert.ok(Number.isFinite(car.x + car.y + car.z)); }
  r.far = Math.hypot(car.x - x, car.z - z);
  return r;
};

test('the skatepark has bowls to ride down into, a half pipe and a deck', () => {
  assert.ok(Math.abs(Math.min(...Array.from({ length: 2000 }, (_, i) => height(20 + (i % 50) * 0.8, (i / 50) * 0.7))) + DEEP) < 0.01);
  assert.ok(height(...pipeAt(4, 0.05)) > 0.9 && height(...pipeAt(4, 3)) < 0.05 && height(...pipeAt(4, 6.9)) > 0.5);
  for (const p of POOL) assert.ok(within(RIM, ...p) > 0, 'the bowls lie inside the concrete');
});

test('every vehicle can ride down into the bowls and across the skatepark', () => {
  for (const what of ['car', 'scooter', 'dirt']) {
    const r = ride(what, [31, 4], [33, 15], 0.5);
    assert.ok(r.low < -1.4, what + ' ' + r.low), assert.ok(r.far > 9, what + ' ' + r.far);
  }
});

test('the electric bike jumps off the half pipe', () => {
  const r = ride('dirt', pipeAt(5, 5.2), pipeAt(5, -3), 1, 2);
  assert.ok(r.air > 0.4 && r.high > 1.5, JSON.stringify(r));
});

test('the edge of the concrete never throws anything into the air, in or out, at any speed', () => {
  for (const what of ['car', 'scooter', 'dirt']) for (const speed of [8, 20, 35, 50]) RIM.forEach((p, i) => {
    const q = RIM[(i + 1) % RIM.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
    for (let k = 0.5; k < l; k += 1.5) for (const way of [1, -1]) {
      const [a, b] = [-2, 2].map(d => toXZ(p[0] + ((q[0] - p[0]) * k) / l + n[0] * d * way, p[1] + ((q[1] - p[1]) * k) / l + n[1] * d * way)), h = Math.atan2(b[0] - a[0], a[1] - b[1]), car = new Car(city);
      car.become(what), car.put(...a, h), (car.vx = Math.sin(h) * speed), (car.vz = -Math.cos(h) * speed);
      for (let t = 0; t < 60 && Math.hypot(car.x - a[0], car.z - a[1]) < 3.4; t++) car.step(1 / 120, {}), assert.ok(car.vy < 2, `${what} ${speed} ${a} ${car.vy}`);
    }
  });
});

test('nothing stands in the skatepark that belongs in a street', () => {
  for (const l of [city.trees, city.lamps, city.things]) for (let i = 0; i < l.length; i += 2) assert.ok(!S.inside(l[i] * u, l[i + 1] * u));
});

test('one path goes all the way round The Level, between big trees', () => {
  const P = city.roadPts, pts = [], big = [];
  for (const r of city.ring) for (let i = city.roadAt[r]; i + 1 < city.roadAt[r + 1]; i++) { const [a, b, c, d] = [0, 1, 2, 3].map(k => P[i * 2 + k] * u), n = Math.ceil(Math.hypot(c - a, d - b) / 2); for (let k = 0; k <= n; k++) pts.push([a + ((c - a) * k) / n, b + ((d - b) * k) / n]); }
  for (let i = city.bigTrees; i < city.trees.length; i += 2) big.push([city.trees[i] * u, city.trees[i + 1] * u]);
  const near = (l, x, z) => Math.min(...l.map(q => Math.hypot(q[0] - x, q[1] - z)));
  let far = 0, bare = 0, n = 0;
  PARK.forEach((p, i) => { const q = PARK[(i + 1) % PARK.length], m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5); for (let k = 0; k < m; k++) { const x = p[0] + ((q[0] - p[0]) * k) / m, z = p[1] + ((q[1] - p[1]) * k) / m; n++, (far = Math.max(far, near(pts, x, z))), (bare += near(big, x, z) > 16 ? 1 : 0); } });
  assert.ok(far < 26, 'path ' + far), assert.ok(bare / n < 0.12, 'trees ' + bare / n);
});
