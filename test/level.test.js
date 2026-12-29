import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ARM, BED, BOLLARDS, BRIDGES, City, LEGS, MIDDLE, RAILS, WALLED, doorway, hedgerow, seats, roadside, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { DEEP, POOL, RIM, height, pipeAt, toST, toXZ, within } from '../game/skate.js';
import { edgePosts, lines } from '../game/edgedata.js';
import { PARK, PIT, PLAY, RAMPS } from '../game/leveldata.js';

const bytes = await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])), city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), S = city.skate, u = 1 / city.unit;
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

test('the jump button turns the bikes half round in the air and puts them back on the same ramp', () => {
  const from = [];
  POOL.forEach((p, i) => { if (i % 3) return; const q = POOL[(i + 1) % POOL.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], k = within(POOL, m[0] + n[0] * 0.3, m[1] + n[1] * 0.3) > 0 ? 3.5 : -3.5, a = [m[0] + n[0] * k, m[1] + n[1] * k]; if (within(POOL, ...a) > 2.3) from.push([a, m]); });
  for (const u of [2, 4, 6]) from.push([pipeAt(u, 3.6), pipeAt(u, 0)]);
  assert.ok(from.length > 15);
  for (const what of ['dirt', 'scooter']) for (const speed of [3, 8]) for (const [a, b] of from) {
    const [x, z] = toXZ(...a), [X, Z] = toXZ(...b), h = Math.atan2(X - x, z - Z), car = new Car(city), why = `${what} ${speed} ${a}`;
    car.become(what), car.put(x, z, h), (car.vx = Math.sin(h) * speed), (car.vz = -Math.cos(h) * speed);
    let f = null, top = -9;
    for (let t = 0; t < 300 && !car.landed; t++) car.update(1 / 60, { gas: 0.5, jump: t === 0 }), car.flight && ((f ??= { h: car.flight.h, x: car.x, y: car.y, z: car.z }), (top = Math.max(top, car.y)));
    assert.ok(car.landed && f, why + ' never jumped');
    assert.ok(top - f.y > 0.5, why + ' too low'), assert.ok(Math.cos(car.h - f.h) < -0.98, why + ' did not turn round'), assert.ok(Math.hypot(car.x - f.x, car.z - f.z) < 3, why + ' landed elsewhere');
    car.update(0.2, { gas: 0.5 }), assert.ok(car.along > 3, why + ' stopped');
  }
  const road = new Car(city);
  road.become('dirt'), road.rescue(0, 0, 0), road.update(1 / 60, { gas: 1, jump: true }), assert.ok(!road.air && !road.armed, 'only in the skatepark');
});

test('nothing stands in the skatepark that belongs in a street', () => {
  for (const l of [city.trees, city.lamps, city.things]) for (let i = 0; i < l.length; i += 2) assert.ok(!S.inside(l[i] * u, l[i + 1] * u));
});

test('the fountain can be ridden through from end to end, and the way in to the playground is open', () => {
  for (const [s0, t0, t1] of [[32.3, -42, -80], [36, -42, -78], [33, -80, -91]]) {
    const car = new Car(city), [x, z] = toXZ(s0, t0), [X, Z] = toXZ(s0, t1), h = Math.atan2(X - x, z - Z);
    car.become('dirt'), car.put(x, z, h), (car.vx = Math.sin(h) * 9), (car.vz = -Math.cos(h) * 9);
    for (let t = 0; t < 600 && Math.hypot(car.x - x, car.z - z) < Math.abs(t1 - t0); t++) car.update(1 / 60, { gas: 0.4 }), assert.ok(car.bump < 1, `${s0} ${t0}`);
  }
});

test('both arch bridges can be ridden over from either end, and never throw anything high', () => {
  for (const s of BRIDGES) for (const what of ['dirt', 'scooter', 'car']) for (const speed of [4, 9, 18, 28]) for (const w of [1, -1]) for (const o of [-0.5, 0, 0.5]) {
    const car = new Car(city), [x, z] = toXZ(s + o, MIDDLE + 9 * w), [X, Z] = toXZ(s + o, MIDDLE - 9 * w), h = Math.atan2(X - x, z - Z), why = `${s} ${what} ${speed} ${w} ${o}`;
    car.become(what), car.put(x, z, h), (car.vx = Math.sin(h) * speed), (car.vz = -Math.cos(h) * speed);
    let top = -9;
    const y = car.y;
    for (let t = 0; t < 400 && Math.hypot(car.x - x, car.z - z) < 17; t++) car.update(1 / 60, { gas: 0.35 }), (top = Math.max(top, car.y - y)), assert.ok(car.bump < 1, why);
    assert.ok(Math.hypot(car.x - x, car.z - z) >= 17 && top > 1.2 && top < 3, why + ' ' + top);
  }
});

test('every vehicle fits through the arch from St Peter\'s Place, and nothing stands in front of it', () => {
  // the posts are placed when the park is drawn, so the test places the same ones
  const c = new City(bytes);
  for (const s of [1, -1]) {
    for (const a of [2.1, 2.5]) c.post(...doorway(s * LEGS, a), 0.14);
    c.post(...doorway(s * BOLLARDS, 3.9), 0.12);
    for (const p of ARM) c.post(...doorway(p[0] * s, p[1]), 0.35);
  }
  for (const [what, lanes] of [['car', [0, 0.25, -0.25]], ['scooter', [0, 2.06, -2.06]], ['dirt', [0, 2.06, -2.06]]]) for (const b of lanes) for (const w of [1, -1]) for (const speed of [4, 15]) {
    const car = new Car(c), [x, z] = doorway(b, 7.5 - 12 * w), [X, Z] = doorway(b, 7.5 + 12 * w), h = Math.atan2(X - x, z - Z);
    car.become(what), car.put(x, z, h), (car.vx = Math.sin(h) * speed), (car.vz = -Math.cos(h) * speed);
    for (let t = 0; t < 600 && Math.hypot(car.x - x, car.z - z) < 24; t++) car.update(1 / 60, { gas: 0.4 }), assert.ok(car.bump < 0.9, `${what} ${b} ${w} ${speed} ${car.bump}`);
    assert.ok(Math.hypot(car.x - x, car.z - z) >= 24, `${what} ${b} ${w}`);
  }
});

test('nothing gets through the wall along Union Road or its gates, and Park Crescent stays open', () => {
  for (const [what, speeds] of [['car', [10, 40, 85]], ['scooter', [10, 40, 85]], ['dirt', [10, 50]]]) for (const speed of speeds) for (let b = WALLED[0] + 1; b < WALLED[2]; b += 7) for (const way of [1, -1]) {
    if (way < 0 && b < WALLED[1] + 6) continue; // houses stand close behind it there
    const car = new Car(city), from = roadside(b, 4 * way), to = roadside(b, -4 * way), h = Math.atan2(to[0] - from[0], from[1] - to[1]);
    car.become(what), car.put(...from, h), (car.vx = Math.sin(h) * speed), (car.vz = -Math.cos(h) * speed);
    for (let t = 0; t < 60; t++) car.update(1 / 60, { gas: 1 }), assert.ok(((car.z + 92.35) * 0.9886 - (car.x - 1764.7) * 0.1507) * way > 0, `${what} ${speed} ${b} ${way}`);
  }
  const car = new Car(city);
  car.put(1662, -99, 0.1), (car.vx = 0.8), (car.vz = -8);
  for (let t = 0; t < 90; t++) car.update(1 / 60, { gas: 0.3 }), assert.ok(car.bump < 1);
  assert.ok(car.z < -108);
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

const send = (what, x, z, h, speed) => { const car = new Car(city); car.become(what), car.put(x, z, h), (car.vx = Math.sin(h) * speed), (car.vz = -Math.cos(h) * speed); return car; };

test('the middle of The Level lies a metre lower, and the path round it does not', () => {
  const wall = city.pit.wall();
  assert.ok(wall.filter(q => q[2] > 0.99).length / wall.length > 0.8, 'the wall goes nearly all the way round');
  for (const [x, z] of [[1681, -6], [1640, -40], [1760, -30], [1640, 90], [1625, 130], [1690, 75]]) assert.ok(Math.abs(city.ground0(x, z) - city.floor(x, z) - 1) < 1e-6, x + ',' + z);
  const P = city.roadPts;
  for (const r of city.ring) for (let i = city.roadAt[r]; i < city.roadAt[r + 1]; i++) for (let a = 0; a < 6.3; a += 0.5) { const x = P[i * 2] * u + Math.cos(a) * 2.4, z = P[i * 2 + 1] * u + Math.sin(a) * 2.4; assert.equal(city.floor(x, z), city.ground0(x, z)); }
  for (let i = 0; i < city.trees.length; i += 2) assert.ok(within(PLAY, city.trees[i] * u, city.trees[i + 1] * u) < 0, 'no tree in the playground');
});

test('every vehicle rides in and out of the hollow by every path', () => {
  for (const [, q] of RAMPS) for (const what of ['car', 'scooter', 'dirt']) for (const speed of [4, 14]) for (const way of [1, -1]) {
    // straight along the start of the slope, from outside to inside or back
    const [a, b] = [q[0], q.at(-1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = way > 0 ? -2 : 12, why = `${what} ${speed} ${way} ${a}`;
    const car = send(what, a[0] + d[0] * s, a[1] + d[1] * s, Math.atan2(d[0] * way, -d[1] * way), speed), from = car.y;
    let top = -1e9;
    for (let t = 0; t < 400 && Math.hypot(car.x - a[0] - d[0] * s, car.z - a[1] - d[1] * s) < 14; t++) car.update(1 / 60, { gas: 0.4 }), (top = Math.max(top, car.y)), assert.ok(car.bump < 1, why + ' hit something');
    assert.ok(Math.hypot(car.x - a[0] - d[0] * s, car.z - a[1] - d[1] * s) >= 14, why);
    assert.ok(top < Math.max(from, car.y) + 0.25, why + ' thrown up');
  }
});

test('riding off the wall is a drop of a metre, and nothing gets up it', () => {
  const wall = city.pit.wall();
  let spots = 0;
  for (const what of ['car', 'scooter', 'dirt']) for (const speed of [2, 12, 40]) for (let i = 2; i < wall.length; i += 9) {
    const [x, z, d] = wall[i], [X, Z] = wall[i + 1] || wall[0], l = Math.hypot(X - x, Z - z), n = [-(Z - z) / l, (X - x) / l], s = within(PIT, x + n[0] * 0.2, z + n[1] * 0.2) > 0 ? 1 : -1, h = Math.atan2(n[0] * s, -n[1] * s), why = `${what} ${speed} ${i} at ${x.toFixed(1)},${z.toFixed(1)}`;
    if (d < 0.99 || city.posts.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.6) || i + 6 > wall.length) continue;
    spots++;
    const off = send(what, x - n[0] * s * 1.6, z - n[1] * s * 1.6, h, speed), from = off.y;
    let top = -1e9;
    for (let t = 0; t < 150 && within(PIT, off.x, off.z) < 6; t++) off.update(1 / 60, { gas: 0.3 }), (top = Math.max(top, off.y));
    assert.ok(within(PIT, off.x, off.z) > 1, why + ' stuck'), assert.ok(top < from + 0.2, why + ' thrown up ' + (top - from));
    const up = send(what, x + n[0] * s * 5, z + n[1] * s * 5, h + Math.PI, speed);
    for (let t = 0; t < 90; t++) up.update(1 / 60, { gas: 1 }), assert.ok(within(PIT, up.x, up.z) > 0, why + ' got up the wall');
  }
  assert.ok(spots > 200, 'only ' + spots);
});

test('the round path behind the arch is clear, and the gate behind it lets every vehicle into the playground', () => {
  for (let a = 0; a < 6.28; a += 0.1) { const [x, z] = doorway(BED[0] + Math.cos(a) * 4.9, BED[1] + Math.sin(a) * 4.9); city.solid(x, z, 1, () => assert.fail('in the way at ' + a)); }
  const m = (RAILS[0][0][0] + RAILS[1][0][0]) / 2, [x, z] = doorway(m, 43), [X, Z] = doorway(m, 51), h = Math.atan2(X - x, z - Z);
  for (const what of ['car', 'scooter', 'dirt']) for (const speed of [4, 14]) for (const way of [1, -1]) {
    const car = send(what, ...(way > 0 ? [x, z] : [X, Z]), way > 0 ? h : h + Math.PI, speed);
    for (let t = 0; t < 300 && Math.hypot(car.x - (way > 0 ? x : X), car.z - (way > 0 ? z : Z)) < 8; t++) car.update(1 / 60, { gas: 0.4 }), assert.ok(car.bump < 0.9, what);
    assert.ok(Math.hypot(car.x - (way > 0 ? x : X), car.z - (way > 0 ? z : Z)) >= 8, what);
  }
});

test('the rows of shrubs go from the round path to the stone wall on both sides, and stand on no path', () => {
  const row = hedgerow(), rows = [[], []];
  row.forEach((p, i) => rows[i && (rows[1].length || p[2] < row[i - 1][2]) ? 1 : 0].push(p));
  for (const q of rows) {
    assert.ok(q.length > 35 && q.length < 90, 'length ' + q.length);
    assert.ok(within(PIT, ...q.at(-1)) < 1.2 && city.pit.drop(...q.at(-1)) > 0.8, 'reaches the wall where it is a metre high');
    for (const [x, z] of q) for (const [half, line] of RAMPS) for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = line[i], dx = line[i + 1][0] - a, dz = line[i + 1][1] - b, k = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
      assert.ok(Math.hypot(x - a - dx * k, z - b - dz * k) > half + 0.7, `on a path at ${x} ${z}`);
    }
  }
});

test('the round seats where the paths meet leave every path open for the car', () => {
  const all = seats(city);
  assert.ok(all.length >= 6, 'only ' + all.length);
  for (const [x, z, r] of all) assert.ok((city.road(x, z)?.d ?? 9) > r + 0.3, `in the way at ${x} ${z}`);
  for (const h of [0.45, 2.7, 3.6, 5.8]) {
    const car = new Car(city), x = 1681.2 - Math.sin(h) * 3, z = -6.3 + Math.cos(h) * 3;
    car.put(x, z, h);
    for (let t = 0; t < 2; t += 1 / 60) car.update(1 / 60, { steer: 0, gas: 0.6, brake: 0 });
    assert.ok(Number.isFinite(car.x) && Math.hypot(car.x - x, car.z - z) > 3);
  }
});

test('the long benches and the boards round the café stop the car, and the way to the playground gate stays open', () => {
  const go = (from, to, time = 3) => { const car = new Car(city), [x, z] = toXZ(...from), [X, Z] = toXZ(...to); car.put(x, z, Math.atan2(X - x, z - Z)); for (let t = 0; t < time; t += 1 / 60) car.update(1 / 60, { steer: 0, gas: 0.5, brake: 0 }); return toST(car.x, car.z); };
  assert.ok(go([32.1, -72], [32.1, -90])[1] < -86, 'through the middle, out of the fountain and in at the gate');
  assert.ok(go([28.4, -72], [28.4, -90])[1] > -80, 'a bench is solid');
  assert.ok(go([31, -24], [45, -24])[0] < 37, 'the boards are solid');
});

test('nothing solid stands on the paths of the playground', () => {
  const P = city.roadPts;
  for (const r of city.sandy) if (city.roadWide[r] === 30) for (let i = city.roadAt[r]; i + 1 < city.roadAt[r + 1]; i++) {
    const [a, b, c, d] = [0, 1, 2, 3].map(k => P[i * 2 + k] * u);
    if (within(PLAY, a, b) < 1 || within(PLAY, c, d) < 1) continue;
    for (const [x, z, w] of city.posts) { const dx = c - a, dz = d - b, k = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); assert.ok(Math.hypot(x - a - dx * k, z - b - dz * k) > w + 1, `${x} ${z}`); }
  }
});

test('what stands along the edges of the park is solid, and leaves every road and path clear', () => {
  const o = edgePosts(city), L = lines(city);
  assert.ok(o.length > 40 && L.length > 100, `${o.length} ${L.length}`);
  for (const [x, z, r] of o) {
    assert.ok(city.posts.some(p => p[0] === x && p[1] === z), 'a car stops at it');
    assert.ok((city.road(x, z, 8)?.d ?? 9) > r, `${x} ${z} stands in the way`);
  }
  for (const [p, q] of L) assert.ok(city.road(...p, 8).d > 1 && city.road(...q, 8).d > 1, `a railing across a path at ${p}`);
});

test('the lawn beside the flag has no young trees, and the bin there stays', () => {
  for (let i = 0; i < city.trees.length; i += 2) { const [s, t] = toST(city.trees[i] * u, city.trees[i + 1] * u); assert.ok(!(s > 12 && s < 30 && t > -45 && t < -17.5), `${s} ${t}`); }
  assert.ok(city.posts.some(p => p[0] === 1672 && p[1] === 56.5));
});

test('the grass round the skatepark lies as low as the paths there, not over them', () => {
  let n = 0;
  for (let s = -8; s < 76; s += 1.5) for (let t = -20; t < 60; t += 1.5) {
    const [x, z] = toXZ(s, t);
    if (city.skate.inside(x, z) || within(PIT, x, z) < 3) continue;
    n++, assert.ok(Math.abs(city.earth(x, z) - city.floor(x, z)) < 0.02, `${s} ${t}`);
  }
  assert.ok(n > 800);
  // the drawing must take its heights from there: the squares cut along the skatepark once left the hollow out
  assert.match(readFileSync(new URL('../game/chunks.js', import.meta.url), 'utf8'), /holes\)[\s\S]{0,900}C\.earth\(/);
});

test('the wide path between the hedges runs level onto the skatepark', () => {
  let last = null;
  for (let t = -12; t <= -0.6; t += 0.2) {
    const [x, z] = toXZ(34, t), y = city.surface(x, z);
    if (last !== null) assert.ok(Math.abs(y - last) < 0.05, `a step of ${(y - last).toFixed(2)} at ${t}`);
    last = y;
  }
  for (const what of ['car', 'scooter', 'dirt']) {
    const car = new Car(city), [x, z] = toXZ(34, -9), [X, Z] = toXZ(34, 6);
    car.become(what), car.put(x, z, Math.atan2(X - x, z - Z));
    for (let i = 0; i < 400 && toST(car.x, car.z)[1] < 3; i++) car.update(1 / 60, { steer: 0, gas: 0.4, brake: 0 }), assert.ok(!(car.air > 0.05), 'nothing jumps there');
    assert.ok(toST(car.x, car.z)[1] >= 3, what);
  }
});
