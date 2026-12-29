// The Lanes from photographs: every front is found on the map, and one can ride through every alley, both ways, on the scooter and on the electric bike.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { LANES, SWEPT } from '../game/lanes.js';
import { BRICKED, bricked } from '../game/lanesground.js';
import { Car } from '../game/car.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit;

test('every front of the list stands on the map, once, with all its sides', () => {
  assert.deepEqual(city.lanesLeft, []);
  assert.equal(city.laneFronts.size, LANES.length);
  for (const [b, f] of city.laneFronts) {
    const o = city.own.get(b);
    assert.equal(o.swept, SWEPT), assert.ok(o.high > 2.9 && o.high < 16 && o.floors >= 1 && o.floors <= 5, `${f}`);
    for (const w of [o, ...Object.values(o.walls || {})]) {
      let last = 0;
      for (const s of w.shops || []) assert.ok((s.to ?? 1) > last && (s.to ?? 1) <= 1 && /^#[0-9a-f]{6}$/.test(s.paint), `${f}`), (last = s.to ?? 1);
      for (const g of w.glass || []) assert.ok(g[0] < g[1] && g[2] < g[3] && g[3] <= o.high + 3, `${f.slice(0, 5)} ${g}`);
    }
  }
});

test('the hotel on North Street stands there once, and its canopy is above a head', () => {
  const at = [...city.laneFronts].find(([, f]) => f[7]?.shops?.some(s => s.name === 'Premier Inn'));
  assert.ok(at && city.byHand.has(at[0] + 1) && !city.signs.some(s => s[0] === at[0] + 1));
  for (const s of at[1][7].slabs) assert.ok(s[4] < 0.5 || s[2] > 4);
});

test('the brick areas have no dents, and lie in the alleys but not on North Street', () => {
  for (const q of BRICKED) q.forEach((a, i) => { const b = q[(i + 1) % q.length], c = q[(i + 2) % q.length]; assert.ok((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0, `${b}`); });
  for (const [x, z] of [[1138, 980], [1157, 1034], [1168, 1001], [1200, 1030], [1190, 975]]) assert.ok(bricked(x, z), `${x} ${z}`);
  for (const [x, z] of [[1180, 905], [1257, 985], [1120, 872], [1300, 1034]]) assert.ok(!bricked(x, z), `${x} ${z}`);
});

// each way as one rides it, from the open street at one end to that at the other
const RIDES = {
  'Meeting House Lane, North Street to Union Street': [[1177.5, 913.5], [1156, 946], [1148, 962], [1138, 980], [1133, 987]],
  'Meeting House Lane, Union Street to Prince Albert Street': [[1134, 986], [1130, 995], [1141.5, 1000], [1137, 1010], [1131, 1028], [1124, 1052], [1119, 1059]],
  'Meeting House Lane to Brighton Place': [[1133, 1020.5], [1148, 1027.3], [1165, 1034.7], [1182, 1041.6], [1190, 1045]],
  'Union Street': [[1083, 967], [1094, 968], [1100, 970.6], [1132, 985]],
  'the covered way to Brighton Square': [[1141, 1000], [1146.5, 1000], [1157, 1004.6], [1162, 1006.8]],
  'the north way to Brighton Square': [[1143, 973.5], [1146.5, 978.3], [1155, 983.8], [1158, 987.6], [1163, 990.3], [1176.5, 995.8]],
  'Brighton Square, west side': [[1164, 991.5], [1158, 1004]], 'Brighton Square, east side': [[1177, 996], [1173.2, 1003.5], [1170, 1009.6]],
  'Brighton Square to Meeting House Lane': [[1161, 1009], [1157.6, 1016.6], [1153.4, 1015], [1148.2, 1026.4]],
  'Brighton Square to Brighton Place': [[1162, 1007], [1184, 1016], [1193, 1020], [1199, 1023]],
  'Hanningtons Lane': [[1157, 946.4], [1184, 968], [1198, 980], [1206, 986.4], [1205, 993.5], [1206.6, 997], [1199.6, 1011]],
  'Hanningtons Lane, North Street': [[1229, 951.5], [1214, 966.8], [1201, 981.5]], 'Hanningtons Lane to Brighton Square': [[1190, 973], [1182.4, 987], [1177.6, 995.6]],
  'Brighton Place': [[1193, 1060], [1190, 1048], [1201, 1021], [1203, 1014.6], [1237, 1030]], 'Market Street': [[1195, 1063], [1239, 1031], [1258, 1029.5], [1274, 1032]],
  'Market Street, south': [[1195, 1064], [1198, 1069], [1217, 1074.6], [1222, 1078.8], [1242, 1085], [1259, 1092]], 'the way behind East Street': [[1232.5, 1057], [1236, 1050], [1238, 1048], [1238.4, 1046.3], [1240.3, 1044.8], [1244.3, 1045.9], [1245.6, 1047.4], [1244, 1056], [1245, 1061], [1250, 1068], [1267, 1073.4]],
  'Nile Street': [[1121, 1070], [1162, 1081], [1181, 1083]], 'Poplar Place': [[1141, 885], [1133, 902], [1121.5, 924], [1123, 928.4], [1136, 935], [1155, 945.4]],
  'Dukes Lane': [[1082, 984], [1066, 978.2], [1056, 977.6], [1025, 968.2]], 'Ship Street Court': [[1078, 948], [1089, 949], [1097, 953], [1106, 952]],
};
const clear = (x, z, r) => { let hit = city.indoors(x, z); city.solid(x, z, r, () => (hit = true), city.surface(x, z)); return !hit; };
function ride(kind, path) {
  const car = new Car(city), at = path[0], q = path[1];
  car.become(kind);
  car.put(at[0], at[1], Math.atan2(q[0] - at[0], -(q[1] - at[1])));
  // the next point that is 2.5 m ahead on the way
  let leg = 0, s = 0;
  const point = d => { let i = leg, t = s + d; for (;;) { const [a, b] = [path[i], path[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (t <= l || i === path.length - 2) return [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l]; (t -= l), i++; } };
  for (let t = 0; t < 70; t += 1 / 60) {
    const [a, b] = [path[leg], path[leg + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    s = Math.max(s, ((car.x - a[0]) * (b[0] - a[0]) + (car.z - a[1]) * (b[1] - a[1])) / l);
    if (s >= l - 0.8) { if (leg === path.length - 2) return true; leg++, (s = 0); continue; }
    const [x, z] = point(2.2), turn = Math.atan2(x - car.x, -(z - car.z)) - car.h;
    car.update(1 / 60, { gas: car.along < 3.2 ? 0.7 : 0, steer: Math.max(-1, Math.min(1, Math.atan2(Math.sin(turn), Math.cos(turn)) * 2.6)) });
  }
  return [leg, +s.toFixed(1), +car.x.toFixed(1), +car.z.toFixed(1)];
}
for (const kind of ['scooter', 'dirt']) test(`the ${kind} rides every alley from end to end, both ways`, () => {
  for (const [name, path] of Object.entries(RIDES)) for (const p of [path, [...path].reverse()]) assert.equal(`${ride(kind, p)}`, 'true', `${kind}, ${name}${p === path ? '' : ', back'}`);
});
test('the car drives where it fits', () => {
  for (const name of ['Brighton Place', 'Market Street', 'Nile Street', 'Union Street', 'Hanningtons Lane', 'Poplar Place']) for (const p of [RIDES[name], [...RIDES[name]].reverse()]) assert.equal(`${ride('car', p)}`, 'true', `${name}`);
});

test('what stands in Brighton Square leaves a way round it and through it', () => {
  for (const path of [RIDES['Brighton Square, west side'], RIDES['Brighton Square, east side']]) for (let t = 0; t <= 1; t += 0.05) { const [a, b] = path; assert.ok([-0.4, -0.2, 0, 0.2, 0.4].some(o => clear(a[0] + (b[0] - a[0]) * t + o * 0.9, a[1] + (b[1] - a[1]) * t + o * 0.4, 0.5))); }
  assert.ok(!clear(1163.5, 996, 0.3), 'the plants stop you');
});
