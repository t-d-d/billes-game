import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { FENCE, FLOOR, OUT, PLATFORMS, WEST, columns, ends, street } from '../game/stationdata.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), S = city.station;

// rides from spot to spot, slowly enough to turn. Returns the hardest knock on the way
function ride(kind, way, v = 4.5, c = city) {
  const car = new Car(c);
  car.become(kind);
  car.put(...way[0], Math.atan2(way[1][0] - way[0][0], way[0][1] - way[1][1]));
  let worst = 0, t = 0;
  for (const [x, z] of way.slice(1)) {
    for (t = 0; Math.hypot(x - car.x, z - car.z) > 1.6 && t < 60; t += 1 / 60) {
      const to = Math.atan2(x - car.x, car.z - z), off = Math.atan2(Math.sin(to - car.h), Math.cos(to - car.h));
      car.update(1 / 60, { steer: Math.max(-1, Math.min(1, off * 2.5)), gas: car.along < v ? 0.6 : 0, brake: car.along > v + 1.5 ? 0.4 : 0 });
      worst = Math.max(worst, car.bump);
    }
    assert.ok(t < 60, `${kind} never got to ${x}, ${z}: it is at ${car.x.toFixed(1)}, ${car.z.toFixed(1)}`);
  }
  return worst;
}
// the way from the hall round the end of the last track, along the old cab road and out
const BACK = [[1152, 216.4], [1162, 217.7], [1166.6, 214.6], [1167.6, 210], [1168.8, 185], [1168, 165], [1165.2, 142], [1163.2, 130], [1165, 122.3], [1169, 113], [1173, 96], [1174, 84]];
const WAYS = {
  'the wide passage': [[1101, 264], [1103.6, 249], [1104.2, 238], [1104.6, 231.5], [1109, 227.6], [1119, 227.6], [1124.6, 225], [1126, 219.6], [1132, 218.4], [1143, 217.4], ...BACK],
  'the middle arch': [[1108, 266], [1112.4, 249], [1112.6, 238], [1112.6, 233], [1112.8, 228.4], [1115, 226.6], [1119, 227.6], [1124.6, 225], [1126, 219.6], [1132, 218.4], [1143, 217.4], ...BACK],
  'the old cab road': [[1104, 266], [1108, 250], [1120, 250.6], [1138, 253], [1143.6, 246], [1144, 226], [1146, 217.5], ...BACK],
};
for (const kind of ['scooter', 'dirt', 'car']) for (const [name, way] of Object.entries(WAYS)) {
  if (kind === 'car' && name !== 'the old cab road') continue;
  test(`the ${kind} goes in at the front by ${name}, out at the back, and in again the other way`, () => {
    assert.equal(ride(kind, way), 0);
    assert.equal(ride(kind, [...way].reverse()), 0);
  });
}
test('the bikes can ride along every platform', () => {
  for (const [w, e] of PLATFORMS) {
    const mid = l => l.filter(p => p[1] > 66 && p[1] < 205), [a, b] = [mid(w), mid(e)], at = (l, z) => { const i = Math.max(1, l.findIndex(p => p[1] >= z)), p = l[i - 1], q = l[i]; return p[0] + ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]); }, z0 = Math.max(a[0][1], b[0][1]) + 2, z1 = Math.min(a.at(-1)[1], b.at(-1)[1]) - 2;
    // round the columns, on the side with more room
    const way = [], cs = columns().filter(([x, z]) => z > z0 && z < z1 && x > at(a, z) && x < at(b, z));
    const west = Math.min(9, ...cs.map(([x, z]) => x - at(a, z))) > Math.min(9, ...cs.map(([x, z]) => at(b, z) - x));
    for (let z = z1; z > z0; z -= 5) {
      const l = at(a, z), r = at(b, z), c = cs.filter(q => Math.abs(q[1] - z) < 8).map(q => q[0]);
      way.push([c.length ? (west ? (l + Math.min(...c)) / 2 : (r + Math.max(...c)) / 2) : (l + r) / 2, z]);
    }
    assert.ok(ride('dirt', way) < 0.1);
  }
});
test('nothing falls onto the tracks, or gets through a wall of the station', () => {
  let seed = 3;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const kind of ['scooter', 'dirt', 'car']) for (const [x, z] of [[1108, 221], [1114, 180], [1130.6, 190], [1150, 180], [1168.5, 170]]) for (let k = 0; k < 6; k++) {
    const car = new Car(city);
    car.become(kind);
    car.put(x, z, random() * 6.28);
    for (let t = 0; t < 8; t += 1 / 60) {
      car.update(1 / 60, { steer: Math.sin(t * 1.3 + k) * 0.6, gas: 1, brake: 0 });
      if (car.z < 58 || !S.inside(car.x, car.z)) break;
      assert.equal(car.y, FLOOR + (car.y - FLOOR < 2 ? car.y - FLOOR : 9));
      const on = PLATFORMS.some(([w, e]) => { const at = l => { const i = l.findIndex(p => p[1] >= car.z); if (i < 1) return null; const p = l[i - 1], q = l[i]; return p[0] + ((q[0] - p[0]) * (car.z - p[1])) / (q[1] - p[1]); }, [a, b] = [at(w), at(e)]; return a !== null && b !== null && car.x > a && car.x < b; });
      const east = (() => { const n = FENCE.findIndex(p => p[1] >= car.z), i = n < 0 ? FENCE.length : n; return i > 0 && car.x > FENCE[i - 1][0] - 0.5; })();
      assert.ok(on || east || car.z > ends(car.x) - 0.1, `${kind} on the tracks at ${car.x.toFixed(1)}, ${car.z.toFixed(1)}`);
      assert.ok(!S.solid(car.x, car.z), 'in a building');
    }
  }
});
test('the floor is level, and meets the street and the car park without a step', () => {
  assert.equal(city.floor(1120, 224), FLOOR);
  assert.equal(city.floor(1168, 180), FLOOR);
  for (let x = 1086; x < 1112; x += 2) assert.ok(Math.abs(city.floor(x, street(x) - 0.05) - city.floor(x, street(x) + 0.05)) < 0.06, `front ${x}`);
  for (const [a, b] of [[[1159, 98], [1161, 97.4]], [[1162, 113], [1163.8, 112.6]], [[1164.4, 124], [1166.4, 123.6]]]) assert.ok(Math.abs(city.floor(...a) - city.floor(...b)) < 0.2, `back ${b} ${city.floor(...b)}`);
});
test('trains have room beside every platform, and columns stand on platforms', () => {
  // the middles of the eight tracks at z 150 and at 190
  for (const [z, ...xs] of [[150, 1089, 1097.6, 1105.4, 1120.4, 1123.6, 1134.7, 1137.1, 1161.5], [190, 1090.5, 1100.1, 1107.5, 1121.4, 1125.3, 1136.4, 1139, 1163.2]]) for (const x of xs) {
    const near = Math.min(...S.walls.filter(w => Math.min(w[1], w[3]) < z + 4 && Math.max(w[1], w[3]) > z - 4).map(([a, b, c, d, w]) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) - w; }), ...columns().map(q => Math.hypot(q[0] - x, q[1] - z) - 0.5));
    assert.ok(near > 1.4, `${x} ${z} ${near.toFixed(2)}`);
  }
});
test('streets beside it stay open, and the old block from the map is gone', () => {
  assert.ok([...city.byHand].some(b => Math.hypot(city.buildPts[city.buildAt[b] * 2] / city.unit - 1086, city.buildPts[city.buildAt[b] * 2 + 1] / city.unit - 191.6) < 1));
  assert.ok(OUT.length > 20 && WEST.length > 5);
  for (let r = 0; r < city.roadLen.length; r++) if ((city.roadKind[r] & 31) < 6) for (let i = city.roadAt[r]; i < city.roadAt[r + 1] - 1; i++) for (const t of [0, 0.25, 0.5, 0.75]) {
    const [x, z] = [0, 1].map(c => (city.roadPts[i * 2 + c] + (city.roadPts[i * 2 + 2 + c] - city.roadPts[i * 2 + c]) * t) / city.unit);
    if (S.near(x, z, 8)) assert.ok(S.edge(x, z) < -city.roadWide[r] / 20 + 0.6, `${city.names[city.roadName[r]]} ${x} ${z} ${S.edge(x, z).toFixed(2)}`);
  }
});
test('with the railway: trains have room inside, and one can ride from every platform out past the end of the roof and back', async () => {
  const railway = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])), await unpack(new Blob([readFileSync(new URL('../data/railway.bin', import.meta.url))])));
  const gap = ([a, b, c, d, w], x, z) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) - w; };
  let seen = 0;
  for (const t of railway.rail.tracks) for (const [x, , z] of t) if (z < 200 && railway.station.inside(x, z)) {
    seen++;
    for (const w of railway.station.walls) assert.ok(gap(w, x, z) > 1.5, `track at ${x.toFixed(1)}, ${z.toFixed(1)}: ${gap(w, x, z).toFixed(2)}`);
  }
  assert.ok(seen > 50);
  for (const [w, e] of PLATFORMS) {
    const mid = k => [(w[k][0] + e[k][0]) / 2, (w[k][1] + e[k][1]) / 2], [a, b] = [mid(0), mid(2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let s = 6; s > -14; s -= 0.5) {
      const [x, z] = [a[0] + dir[0] * s, a[1] + dir[1] * s];
      assert.ok(Math.abs(railway.surface(x, z, FLOOR + 1) - FLOOR) < 0.1, `${x.toFixed(1)}, ${z.toFixed(1)}: ${railway.surface(x, z, FLOOR + 1).toFixed(2)}`);
    }
    const out = [[b[0] + dir[0] * 3, b[1] + dir[1] * 3], b, a, [a[0] - dir[0] * 12, a[1] - dir[1] * 12]].map(([x, z]) => (e[0][0] < 1102 && e[0][0] > 1100 ? [x + dir[1] * 1.25, z - dir[0] * 1.25] : [x, z])); // the third has its columns down the middle
    assert.ok(ride('scooter', out, 4.5, railway) < 0.1);
    assert.ok(ride('dirt', out.reverse(), 4.5, railway) < 0.1);
  }
});
