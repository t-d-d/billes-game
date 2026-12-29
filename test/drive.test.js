import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, KERB, unpack } from '../game/city.js';
import { Car, TOP, RIDES } from '../game/car.js';
import { pilot } from './pilot.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));
const LON = -0.157, LAT = 50.831, at = (lon, lat) => [(lon - LON) * 111320 * Math.cos((LAT * Math.PI) / 180), (LAT - lat) * 111200];
const run = (car, s, inp) => { for (let t = 0; t < s; t += 1 / 60) car.update(1 / 60, inp); };

test('the map has the real city in it', () => {
  assert.ok(city.buildLen.length > 80000);
  for (const n of ["King's Road", 'Marine Parade', 'Kingsway', 'London Road', 'Western Road', 'Old Steine', 'Madeira Drive', 'Church Road']) assert.ok(city.names.includes(n), n);
  const along = new Set(city.route.map(([x, z]) => city.names[city.roadName[city.road(x, z, 32).road]]));
  for (const n of ['Kingsway', "King's Road", 'Marine Parade']) assert.ok(along.has(n), [...along].join());
});
test('the town is made of the right kinds of building', () => {
  const near = (lon, lat, far) => { const [x, z] = at(lon, lat), n = {}; for (let b = 0; b < city.buildLen.length; b++) { const i = city.buildAt[b] * 2; if (Math.hypot(city.buildPts[i] / 5 - x, city.buildPts[i + 1] / 5 - z) < far) { const l = city.looks[city.buildLook[b] & 15]; n[l] = (n[l] || 0) + 1; if (city.buildLook[b] & 32) n.shop = (n.shop || 0) + 1; } } return n; };
  assert.ok(near(-0.1585, 50.8237, 110).regency > 20, 'Brunswick Square');
  assert.ok(near(-0.1392, 50.8265, 120).shop > 15, 'North Laine');
  assert.ok(near(-0.185, 50.845, 500).suburb > 50, 'Hangleton side');
  assert.equal(city.wallSide.length, city.buildPts.length / 2);
  assert.ok(Math.max(...Object.values(city.high5)) > 35 && city.lineKind.includes(0));
});
test('hills are inland and the sea is wet', () => {
  assert.ok(city.floor(...at(-0.15, 50.812)) < -2);
  assert.ok(city.floor(...at(-0.1137, 50.8285)) > 80); // the racecourse
});
test('it speeds up to its top speed, stops, and then goes back', () => {
  const flat = { ...open, __proto__: null }, car = new Car(flat);
  run(car, 25, { gas: 1 });
  assert.ok(car.along > TOP * 0.9 && car.along <= TOP, car.along);
  run(car, 4, { brake: 1 });
  assert.ok(car.along <= 0);
  run(car, 2, { brake: 1 });
  assert.ok(car.along < -5);
});
test('steer right turns to the right', () => {
  const car = new Car(open);
  run(car, 1, { gas: 1 });
  run(car, 1, { gas: 0.5, steer: 1 });
  assert.ok(car.h > 0.3 && car.x > 0 && car.z < 0);
});
test('it runs straight as soon as the wheel is let go, at any speed', () => {
  for (const v of [15, 40, 75]) {
    const car = new Car(open);
    car.vz = -v;
    run(car, 1, { gas: 1, steer: 1 });
    run(car, 0.4, { gas: 1 });
    const h = car.h;
    run(car, 1, { gas: 1 });
    assert.ok(Math.abs(car.h - h) < 0.02 && car.slip < 0.5, `${v}: ${car.h - h} ${car.slip}`);
  }
});
test('with the wheel straight it goes straight, on every slope of the real roads', () => {
  for (let i = 0; i < city.route.length; i += 9) {
    const car = new Car(city);
    car.rescue(...city.route[i], 1.6);
    const { h, x, z } = car;
    for (let t = 0; t < 3 && !car.bump; t += 1 / 60) car.update(1 / 60, { gas: 1 });
    if (!car.bump) assert.ok(Math.abs((car.x - x) * Math.cos(h) + (car.z - z) * Math.sin(h)) < 0.01 && Math.abs(car.h - h) < 1e-6);
  }
});
for (const [ride, mph, quick] of [['scooter', 200, 20], ['dirt', 120, 15]]) {
  test(`the ${ride} tops out near ${mph} mph, turns tighter than the car, and stops`, () => {
    const car = new Car(open), big = new Car(open);
    car.become(ride);
    let t = 0;
    for (; car.along * 2.237 < mph * 0.98 && t < 60; t += 1 / 60) car.update(1 / 60, { gas: 1 });
    assert.ok(t < quick, `${t} s to get there`);
    run(car, 20, { gas: 1 });
    assert.ok(car.along * 2.237 > mph - 0.5 && car.along * 2.237 < mph + 1.5, car.along * 2.237);
    console.log(ride, t.toFixed(1), 's', (-car.z).toFixed(), 'm');
    run(car, 5, { brake: 1 });
    assert.ok(car.along <= 0);
    for (const c of [car, big]) c.put(0, 0, 0), (c.vz = -6), run(c, 1, { gas: 0.4, steer: 1 });
    assert.ok(car.h > big.h * 1.15, `${car.h} ${big.h}`);
  });
  test(`the ${ride} cannot go through a building, and can be ridden along the seafront`, () => {
    let tried = 0;
    for (let k = 0; k < 150; k++) {
      const b = (k * 577) % city.buildLen.length, i = city.buildAt[b] * 2, x = city.buildPts[i] / 5, z = city.buildPts[i + 1] / 5, r = city.road(x, z, 32);
      if (!r || city.indoors(r.x, r.z)) continue;
      const car = new Car(city);
      car.become(ride);
      car.put(r.x, r.z, Math.atan2(x - r.x, -(z - r.z)));
      car.vx = Math.sin(car.h) * car.ride.top, car.vz = -Math.cos(car.h) * car.ride.top;
      for (let t = 0; t < 90; t++) car.update(1 / 60, { gas: 1 }), assert.ok(!city.indoors(car.x, car.z), `building ${b}`);
      tried++;
    }
    assert.ok(tried > 100);
    const car = new Car(city);
    car.become(ride);
    const p = pilot(city, car);
    for (let t = 0; t < 500 && !p.done; t += 1 / 60) car.update(1 / 60, p.input());
    assert.ok(p.done, 'gate ' + p.gate);
  });
}
test('a wheelie stays up on gas and bends, and a short lift does not drop it', () => {
  for (const ride of ['scooter', 'dirt']) {
    const car = new Car(open);
    car.become(ride);
    run(car, 1, { gas: 1 });
    car.update(1 / 60, { gas: 1, wheelie: true });
    run(car, 8, { gas: 1, steer: 0.5 });
    assert.ok(car.wheelie && car.lift > 0.95 && car.h > 0.3);
    for (let k = 0; k < 4; k++) run(car, 0.8, {}), run(car, 0.2, { gas: 1 });
    assert.ok(car.wheelie && car.lift > 0.95);
    run(car, 1.3, {});
    assert.ok(!car.wheelie, 'let go for too long');
    run(car, 1, { gas: 1 });
    assert.ok(car.lift < 0.05);
    car.update(1 / 60, { gas: 1, wheelie: true });
    run(car, 1, { gas: 1 });
    car.update(1 / 60, { gas: 1, brake: 1 });
    assert.ok(!car.wheelie, 'the brake');
  }
  const car = new Car(open);
  car.update(1 / 60, { gas: 1, wheelie: true });
  assert.ok(!car.wheelie);
});
test('the dirt bike is the one for grass', () => {
  const by = ride => { const car = new Car({ ...open, road: () => null, kindAt: () => 2 }); car.become(ride); run(car, 15, { gas: 1 }); return car.along / RIDES[ride].top; };
  assert.ok(by('dirt') > 0.75 && by('scooter') < 0.45, `${by('dirt')} ${by('scooter')}`);
});
test('the same steering turns it less the faster it goes', () => {
  const by = v => { const car = new Car(open); car.vz = -v; run(car, 1, { gas: 1, steer: 0.5 }); return car.h; };
  assert.ok(by(15) > by(35) && by(35) > by(75) && by(75) > 0.03);
});
test('braking hard in a bend slides, and letting go catches it', () => {
  const car = new Car(open);
  car.vz = -40;
  let most = 0;
  for (let t = 0; t < 0.9; t += 1 / 60) car.update(1 / 60, { brake: 1, steer: 1 }), (most = Math.max(most, car.slip));
  assert.ok(most > 2, most);
  run(car, 1, { gas: 1 });
  assert.ok(car.slip < 0.6 && car.along > 5, car.slip);
});
test('no speed takes it through a building', () => {
  let tried = 0;
  for (let k = 0; k < 300; k++) {
    const b = (k * 271) % city.buildLen.length, i = city.buildAt[b] * 2, x = city.buildPts[i] / 5, z = city.buildPts[i + 1] / 5, r = city.road(x, z, 32);
    if (!r || city.indoors(r.x, r.z)) continue;
    const car = new Car(city);
    car.put(r.x, r.z, Math.atan2(x - r.x, -(z - r.z)));
    car.vx = Math.sin(car.h) * TOP, car.vz = -Math.cos(car.h) * TOP;
    for (let t = 0; t < 90; t++) {
      car.update(1 / 60, { gas: 1 });
      assert.ok(!city.indoors(car.x, car.z), `building ${b}`);
    }
    tried++;
  }
  assert.ok(tried > 200);
});
test('driving into the sea is noticed, and it can be put back on a road', () => {
  const car = new Car(city);
  car.put(...at(-0.16, 50.8175), Math.PI);
  run(car, 3, { gas: 1 });
  assert.ok(car.wet);
  car.rescue();
  assert.ok(!car.wet && city.road(car.x, car.z).d < 0);
});
test('the pier can be driven on', () => {
  const car = new Car(city), [x0, z0, x1, z1] = city.pierBox, xs = [];
  const z = (z0 + z1) / 2;
  for (let x = x0; x < x1; x++) if (city.onPier(x, z)) xs.push(x);
  car.put(xs[xs.length >> 1], z, 0);
  run(car, 0.5, {});
  assert.equal(car.y, city.pierHigh);
});
test('the whole seafront race can be driven, by the real roads', () => {
  const car = new Car(city), p = pilot(city, car);
  let t = 0, slow = 0;
  for (; t < 400 && !p.done; t += 1 / 60) {
    car.update(1 / 60, p.input());
    slow = Math.abs(car.along) < 1 && t > 3 ? slow + 1 / 60 : 0;
    assert.ok(slow < 5, `stuck at gate ${p.gate}, ${car.street}, ${car.x.toFixed()} ${car.z.toFixed()}`);
    assert.ok(!car.wet);
  }
  assert.ok(p.done, 'gate ' + p.gate);
  console.log(`race driven in ${t.toFixed(0)} s`);
});

// a flat road without end
const open = { x0: -1e6, x1: 1e6, z0: -1e6, z1: 1e6, pierHigh: 99, names: [''], roadName: [0], roadKind: [0], roadWide: [100], indoors: () => false, surface: () => 1, floor: () => 1, onPier: () => false, kindAt: () => 1, solid() {}, road: () => ({ d: -5, road: 0, x: 0, z: 0, dx: 0, dz: -1 }) };
test('the railway goes over the roads: nothing of a bridge stands in the way of a car', () => {
  const u = 1 / city.unit;
  let seen = 0;
  for (let l = 0; l < city.lineLen.length; l++) {
    if (city.lineKind[l] < 5) continue;
    seen++;
    const a = city.lineAt[l], n = city.lineKind[l] === 5 ? city.lineLen[l] : 2;
    for (let i = a; i + 1 < a + n; i++) {
      const [x, z, X, Z] = [0, 1, 2, 3].map(k => city.linePts[i * 2 + k] * u);
      for (let t = 0; t <= 1; t += 0.02) {
        const r = city.road(x + (X - x) * t, z + (Z - z) * t);
        if (!r || r.d > 0 || (city.roadKind[r.road] & 31) > 7) continue;
        let free = true;
        for (const [px, pz, pr] of city.posts) if (pr === 0.9 && Math.hypot(px - r.x, pz - r.z) < pr + 1.6) free = false;
        assert.ok(free, `a pier in the road at ${r.x | 0}, ${r.z | 0}`);
      }
    }
  }
  assert.equal(seen, 10);
});
test('the wheel right over turns in a small circle, and a small tilt stays calm', () => {
  const circle = (ride, mph, steer) => {
    const car = new Car(open), v = mph / 2.237;
    car.become(ride);
    car.vz = -v;
    let turned = 0, gone = 0;
    for (let t = 0; t < 2.5; t += 1 / 60) {
      car.update(1 / 60, { steer, gas: (car.along || v) < v ? 0.8 : 0 });
      if (t > 1) (turned += car.yaw / 60), (gone += Math.hypot(car.vx, car.vz) / 60);
    }
    return gone / turned;
  };
  for (const [ride, slow, mid] of [['car', 4.5, 14.5], ['scooter', 3.4, 13.5], ['dirt', 2.8, 12.5]]) {
    assert.ok(circle(ride, 15, 1) < slow, `${ride} at 15 mph: ${circle(ride, 15, 1)} m`);
    assert.ok(circle(ride, 45, 1) < mid, `${ride} at 45 mph: ${circle(ride, 45, 1)} m`);
    assert.ok(circle(ride, 100, 0.25) > 330, `${ride} at 100 mph with a small tilt: ${circle(ride, 100, 0.25)} m`);
  }
});
test('cycle lanes and paths are where they are in Brighton, and not under a road', () => {
  const u = 1 / city.unit, on = {};
  let far = 0, bad = 0;
  for (let r = 0; r < city.roadLen.length; r++) {
    const name = city.names[city.roadName[r]];
    if (city.lane(r, 1) || city.lane(r, -1)) on[name] = true;
    if (!city.path(r)) continue;
    for (let i = city.roadAt[r]; i + 1 < city.roadAt[r + 1]; i++) {
      const [x, z, X, Z] = [0, 1, 2, 3].map(k => city.roadPts[i * 2 + k] * u), l = Math.hypot(X - x, Z - z);
      for (let d = 2; d < l; d += 4) {
        const q = city.road(x + ((X - x) * d) / l, z + ((Z - z) * d) / l);
        far += 4;
        if (q && q.d < 0.3 && (city.roadKind[q.road] & 31) < 7 && Math.abs((q.dx * (X - x) + q.dz * (Z - z)) / l) > 0.9) bad += 4;
      }
    }
  }
  for (const n of ['Preston Road', 'London Road', 'Lewes Road', 'Old Shoreham Road', 'Dyke Road', 'Ditchling Road', 'Edward Street']) assert.ok(on[n], n);
  assert.ok(far > 30000 && bad / far < 0.05, `${bad} of ${far} m`);
});

test('cycle paths bend gently enough to ride, and go on over the roads they cross', () => {
  const u = 1 / city.unit, P = city.roadPts, ends = new Map(), long = [0, 0, 0, 0];
  let sharp = 0, crossings = 0, loose = 0;
  const key = i => `${P[i * 2]},${P[i * 2 + 1]}`;
  for (let r = 0; r < city.roadLen.length; r++) if (city.roadBike[r] >= 32) for (const i of [city.roadAt[r], city.roadAt[r + 1] - 1]) ends.set(key(i), (ends.get(key(i)) || 0) + 1);
  for (let r = 0; r < city.roadLen.length; r++) {
    const a = city.roadAt[r], b = city.roadAt[r + 1] - 1;
    if (city.roadBike[r] === 64) {
      crossings++;
      if (ends.get(key(a)) < 2 || ends.get(key(b)) < 2) loose++;
    }
    if (!city.path(r)) continue;
    for (let i = a; i < b; i++) {
      const [x, z, X, Z] = [0, 1, 2, 3].map(k => P[i * 2 + k] * u);
      long[city.path(r)] += Math.hypot(X - x, Z - z);
      if (i > a) {
        const w = P[i * 2 - 2] * u, v = P[i * 2 - 1] * u;
        if (Math.min(Math.hypot(x - w, z - v), Math.hypot(X - x, Z - z)) > 1.5 && (x - w) * (X - x) + (z - v) * (Z - z) < 0.5 * Math.hypot(x - w, z - v) * Math.hypot(X - x, Z - z)) sharp++;
      }
    }
  }
  assert.ok(sharp < 6, `${sharp} sharp corners`);
  assert.ok(crossings > 100 && loose / crossings < 0.2, `${loose} of ${crossings} crossings lead nowhere`);
  assert.ok(long[2] + long[3] > 5000, `${long.map(Math.round)} m`);
});

test('shops and other buildings have their real names, on a wall that faces a street', () => {
  const by = {};
  for (const [b, i, t, sort, name] of city.signs) {
    if (!name) continue; // only what it sells is known
    assert.ok(b < city.buildLen.length && i < city.buildLen[b] && t >= 0 && t <= 100 && sort < 2, name);
    assert.ok(name.length > 1 && name.length <= 40, name);
    // nobody's own name or front door. Dr. Martens is a make of boots, with a shop in Ship Street, and Mr Bongo sells records in Gloucester Road
    assert.ok(['Dr. Martens', 'Mr Bongo'].includes(name) || !/^(mr|mrs|ms|miss|dr|prof)\.? |^flat \d+|https?:|www\./i.test(name), name);
    assert.equal(city.wallSide[city.buildAt[b] + i], 1, name + ' faces a street');
    const k = (city.buildAt[b] + i) * 2, r = city.road(city.buildPts[k] / 5, city.buildPts[k + 1] / 5, 32);
    if (r) (by[city.names[city.roadName[r.road]]] ??= new Set()).add(name);
  }
  assert.ok(city.signs.length > 3500);
  for (const [street, ...names] of [['George Street', 'Superdrug', 'Timpson'], ['Gardner Street', 'Vegetarian Shoes', 'Infinity Foods'], ['Church Road', 'Lloyds Bank']]) for (const n of names) assert.ok(by[street]?.has(n), `${n} in ${street}`);
});

test('pavements have a kerb, lowered at crossings, and it knocks the car without turning it', () => {
  // a plain stretch of road with a pavement and nothing in the way beside it
  let spot = null;
  for (let r = 0; r < city.roadLen.length && !spot; r++) {
    if (!city.walks[r] || city.roadBike[r]) continue;
    for (let i = city.roadAt[r]; i + 1 < city.roadAt[r + 1]; i++) {
      const [ax, az, bx, bz] = [0, 1, 2, 3].map(k => city.roadPts[i * 2 + k] / 5), l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, w = city.roadWide[r] / 20;
      if (l < 90) continue;
      const at = o => [(ax + bx) / 2 - dz * o, (az + bz) / 2 + dx * o];
      if ([0.2, 1, 2].every(o => city.raise(...at(w + o)) === KERB) && [-8, 0, 8].every(t => !city.indoors(...at(w + 6).map((v, k) => v + [dx, dz][k] * t)))) { spot = { at, w, h: Math.atan2(-dz, -dx), dx, dz }; break; }
    }
  }
  assert.ok(spot);
  assert.equal(city.raise(...spot.at(0)), 0);
  for (const name of ['car', 'scooter', 'dirt']) {
    const knock = v => {
      const car = new Car(city);
      car.become(name);
      car.put(...spot.at(spot.w - 3), spot.h);
      Object.assign(car, { vx: Math.sin(spot.h) * v, vz: -Math.cos(spot.h) * v });
      let most = 0, bob = 0, up = 0;
      const from = [car.x, car.z];
      for (let q = 0; q < 400 && Math.hypot(car.x - from[0], car.z - from[1]) < 4.2; q++) car.update(1 / 60, { gas: 0.2 }), (up = Math.max(up, car.rise)), (most = Math.max(most, car.jolt)), (bob = Math.max(bob, Math.abs(car.bob)));
      assert.ok(up > KERB * 0.45, name + ' is up on the pavement');
      assert.ok(Math.abs(Math.sin(car.h - spot.h)) < 1e-6, name + ' still points the same way');
      assert.ok(car.along > v * 0.8, name + ' keeps its speed');
      assert.ok(!car.air, name + ' stays on the ground');
      assert.ok(bob < 0.3);
      return most;
    };
    const slow = knock(4), fast = knock(20);
    assert.ok(slow > 0.25 && fast > slow * 1.5, `${name}: ${slow} then ${fast}`);
  }
  // most crossings are level with the road at the kerb
  let low = 0, all = 0;
  for (const [a, b, c, d] of city.cuts.slice(-300)) {
    const l = Math.hypot(c - a, d - b);
    for (const s of [1, -1]) { all++; if (city.raise((a + c) / 2 + ((s * (c - a)) / l) * (l / 2 - 3.9), (b + d) / 2 + ((s * (d - b)) / l) * (l / 2 - 3.9)) < 0.03) low++; }
  }
  assert.ok(low > all * 0.9, low + ' of ' + all);
});
