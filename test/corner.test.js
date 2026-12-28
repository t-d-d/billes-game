import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, KERB, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { BED, GREEN, LOWRAIL, offTar, shelter, slip } from '../game/cornerdata.js';
import { Traffic } from '../game/traffic.js';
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
test('railings and crash barriers are known, and still count as fences', () => {
  const by = k => [...city.metal.values()].filter(v => v === k).length;
  assert.ok(by(8) > 100 && by(7) > 20, `${by(8)} ${by(7)}`);
  for (const l of city.metal.keys()) assert.equal(city.lineKind[l], 2);
});
test('a bus pulls into the bay, stops there, and leaves without going over the kerb', () => {
  const routes = JSON.parse(readFileSync(new URL('../data/buses.json', import.meta.url))), me = new Car(city), u = 1 / city.unit;
  let seed = 3, seen = 0;
  me.put(1560, -180, 0);
  for (const bus of routes.filter(b => ['26', '46', '49'].includes(b.n))) {
    const t = new Traffic(city, 0, () => (seed = (seed * 16807) % 2147483647) / 2147483647, [bus]), A = t.routes[0].at;
    let i = 0; // some way before the corner, for those that go south past it
    for (let k = 4; k * 4 < A.length - 4; k++) if (Math.hypot(A[k * 4] * u - 1602.2, A[k * 4 + 1] * u + 70.2) < 2 && A[k * 4 + 5] > A[k * 4 + 1]) i = k - 4;
    if (!i) continue;
    const c = { sort: 3, bus: t.routes[0], way: 1, i, s: 0, lane: 0, mood: 1, tint: 0.2, vx: 0, vz: 0, spin: 0, loose: 0, seen: false, gap: 99, roll: 0, brake: 0, stands: 0, stop: 0 };
    c.stop = c.bus.stops.findIndex(m => m > c.bus.long[i] + 5);
    t.begin(c, 3), t.cars.push(c);
    let stood = 0, worst = 9;
    for (let q = 0; q < 60 * 60 && c.z < -30; q++) {
      t.update(1 / 60, me, []);
      if (c.stands && c.z > -75) stood = Math.max(stood, c.shift);
      if (c.z > -80 && c.z < -35) for (const [a, b] of [[5.4, -1.2], [2, -1.2], [-2, -1.2], [-5.4, -1.2]]) {
        const x = c.x + c.dx * a - c.dz * b, y = c.z + c.dz * a + c.dx * b;
        if (y > -72 && y < -47.5) worst = Math.min(worst, -Math.min(offTar(x, y), ...[...city.kerbBins.in(city.kerbBins.cell(x, y))].map(j => city.beside(j, x, y))));
      }
    }
    seen++;
    assert.ok(c.z >= -30, bus.n + ' ' + c.z), assert.ok(stood > 1.5, `${bus.n} ${stood}`), assert.ok(worst > 0, `${bus.n} over the kerb ${worst}`);
  }
  assert.ok(seen > 2, String(seen));
});
