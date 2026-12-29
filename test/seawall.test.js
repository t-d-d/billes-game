import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { WAYS } from '../game/seawalldata.js';

const load = f => unpack(new Blob([readFileSync(new URL('../data/' + f, import.meta.url))]));
const city = new City(await load('city.bin'), await load('railway.bin')), S = city.shore;

// rides from spot to spot: how it ended, for the first that it cannot reach
function ride(kind, way, y0, v = 4) {
  const car = new Car(city);
  car.become(kind);
  car.put(...way[0], Math.atan2(way[1][0] - way[0][0], way[0][1] - way[1][1]));
  if (y0 !== undefined) car.y = y0;
  for (const [x, z, near = 0.9] of way.slice(1)) {
    let t = 0, idle = 0, back = 0;
    for (; Math.hypot(x - car.x, z - car.z) > near && t < 25; t += 1 / 60) {
      const to = Math.atan2(x - car.x, car.z - z), off = Math.atan2(Math.sin(to - car.h), Math.cos(to - car.h)), left = Math.hypot(x - car.x, z - car.z), go = Math.abs(off) > 0.5 || left < 2.5 ? 1.3 : v;
      // caught with the nose against a railing, it backs off for a moment, as anybody would
      if ((idle = Math.hypot(car.vx, car.vz) < 0.15 ? idle + 1 / 60 : 0) > 0.8) back = 1.6;
      if ((back -= 1 / 60) > 0) { car.update(1 / 60, { steer: Math.max(-1, Math.min(1, -off * 2.5)), gas: 0, brake: 1 }); continue; }
      car.update(1 / 60, { steer: Math.max(-1, Math.min(1, off * 2.5)), gas: car.along < go ? 0.8 : 0, brake: car.along > go + 0.4 ? 0.4 : 0 });
    }
    if (t >= 25) return `stuck at ${car.x.toFixed(1)}, ${car.z.toFixed(1)} (${car.y.toFixed(1)} high) on the way to ${x.toFixed(1)}, ${z.toFixed(1)}`;
  }
  return '';
}
const name = w => `${w.kind} at ${w.p[0][0].toFixed(0)}, ${w.p[0][1].toFixed(0)}`;

test('the two levels are metres apart on each side of the wall, and even beside it', () => {
  for (const [k, x, least] of [['kings', 300, 3.5], ['kings', 700, 4.5], ['kings', 1080, 4.5], ['marine', 1900, 8], ['marine', 2400, 11], ['mound', 2720, 4], ['hove', -700, 1.3]]) {
    const w = S.wall[k], s = w.byX(x), [ax, , az] = w.at(s, 0.6), [bx, , bz] = w.at(s, -0.6), [cx, , cz] = w.at(s, -1.6);
    assert.ok(city.base(bx, bz) - city.base(ax, az) > least, `${k} ${x}`);
    assert.ok(Math.abs(city.base(bx, bz) - city.base(cx, cz)) < 0.25);
  }
});
test('away from the wall the ground is as it was', () => {
  let n = 0;
  for (let x = -2400; x < 3900; x += 37) for (let z = -1000; z < 1900; z += 41) {
    if (S.near(x, z)) continue;
    n++;
    assert.equal(city.earth(x, z), (y => (city.skate ? y + city.skate.rise(x, z, y) : y))(city.ground0(x, z) - city.pit.depth(x, z) + city.rail.delta(x, z)));
  }
  assert.ok(n > 8000);
});
test('the bikes can ride up and down every ramp, bridge and staircase, and a car every wide ramp', () => {
  const bad = [];
  S.ways.forEach((w, i) => {
    if (i >= WAYS.length || w.kind === 'bridge') return;
    // from a little before it to a little after it
    const p = w.p.map(q => [q[0], q[1]]), g = w.seg[0], h = w.seg.at(-1), way = [[p[0][0] - g.dx, p[0][1] - g.dz], ...p, [p.at(-1)[0] + h.dx, p.at(-1)[1] + h.dz]];
    // at a landing beside the wall it turns off over the top of the wall. Where the Terrace goes on, it stops just before the end
    for (const end of [0, 1]) {
      const q = w.p.at(-end), e = w.seg.at(-end), way1 = end ? -1 : 1, up = WAYS[i].path.at(-end).at(-1), n = S.near(q[0], q[1]), at = (d, out) => { const [x, , z] = n.w.at(n.w.find(q[0] + e.dx * d * way1, q[1] + e.dz * d * way1).s, out); return [x, z, 1.2]; };
      const along = n && Math.abs(e.dx * n.w.n[n.i][1] - e.dz * n.w.n[n.i][0]) > 0.8; // it runs beside the wall
      const add = up === 1 && n && n.side < 0 ? (along ? [at(2.6, 0.5), at(-3, -2)] : [at(0, -4)]) : typeof up === 'string' ? [[q[0] + e.dx * 2 * way1, q[1] + e.dz * 2 * way1]] : null;
      if (add) end ? way.splice(-2, 2, ...add) : way.splice(0, 2, ...add.reverse());
    }
    for (const kind of w.half > 2 ? ['scooter', 'dirt', 'car'] : ['scooter', 'dirt']) for (const l of [way, [...way].reverse()]) { const e = ride(kind, l); if (e) bad.push(`${name(w)}, ${kind}: ${e}`); }
  });
  assert.deepEqual(bad, []);
});
test('stairs are too narrow for a car, and nothing gets over the railings or through the wall', () => {
  for (const [x, way] of [[700, 1], [250, 1], [2000, 1], [1100, 1], [-700, 1], [700, -1], [2000, -1]]) for (const kind of ['scooter', 'dirt', 'car']) {
    const w = S.wall[x > 1500 ? 'marine' : x < 0 ? 'hove' : 'kings'], s = w.byX(x), [ax, , az] = w.at(s, -4 * way), [bx, , bz] = w.at(s, 4 * way), car = new Car(city);
    car.become(kind);
    car.put(ax, az, Math.atan2(bx - ax, az - bz));
    for (let t = 0; t < 5; t += 1 / 60) { car.update(1 / 60, { steer: 0, gas: 1, brake: 0 }); assert.ok(w.find(car.x, car.z).out * way < 0, `${kind} ${x} ${way}`); }
  }
  const w = S.ways.find(q => q.kind === 'stairs' && q.p[0][0] > 600), [a, b] = w.p, car = new Car(city), before = [a[0] - w.seg[0].dx * 5, a[1] - w.seg[0].dz * 5];
  car.put(...before, Math.atan2(b[0] - a[0], a[1] - b[1]));
  for (let t = 0; t < 6; t += 1 / 60) car.update(1 / 60, { steer: 0, gas: 1, brake: 0 });
  assert.ok(car.y < a[2] + 2, `the car went up the stairs: ${car.x}, ${car.z}, ${car.y}, from ${a}`);
});
test('a bridge is ridden over from above and passed underneath from below', () => {
  const w = S.ways.filter(q => q.kind === 'bridge')[1], [a, b] = w.p, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], low = city.floor(...m);
  assert.ok(city.surface(...m, a[2] + 1) > low + 3);
  assert.equal(city.surface(...m, low + 1), low);
});
