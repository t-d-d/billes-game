import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Traffic } from '../game/traffic.js';
import { Trains, ROUND, COACH, WIDE } from '../game/rail.js';

const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const open = f => unpack(new Blob([read(new URL('../data/' + f, import.meta.url))]));
const city = new City(await open('city.bin'), await open('railway.bin')), rail = city.rail;
const o = [0, 0, 0], tracksAt = (x, z, dx, dz, half) => {
  // how many tracks cross a line through x, z
  let n = 0;
  for (const t of rail.tracks) for (let i = 0; i + 1 < t.length; i++) {
    const [a, b] = [t[i], t[i + 1]], s = p => (p[0] - x) * -dz + (p[2] - z) * dx, l = p => (p[0] - x) * dx + (p[2] - z) * dz, u = s(a), v = s(b);
    if (u > 0 !== v > 0 && Math.abs(l(a) + ((l(b) - l(a)) * u) / (u - v)) < half) n++;
  }
  return n;
};
test('Brighton station has eight tracks, and the lines out of town have two', () => {
  assert.equal(rail.platforms.filter(p => p.main).length > 0, true);
  const ends = rail.lines.filter(l => / in$/.test(l.name)).map(l => l.name.split(' ')[1]);
  assert.deepEqual([...new Set(ends)].sort(), ['1', '2', '3', '4', '5', '6', '7', '8']);
  // across the viaduct at London Road
  const i = [...rail.tops.keys()][0], a = city.lineAt[i] + 12, p = k => [city.linePts[k * 2] / city.unit, city.linePts[k * 2 + 1] / city.unit], [ax, az] = p(a), [bx, bz] = p(a + 1), l = Math.hypot(bx - ax, bz - az);
  assert.equal(tracksAt((ax + bx) / 2, (az + bz) / 2, -(bz - az) / l, (bx - ax) / l, 8), 2);
  assert.deepEqual([...new Set(rail.names)].filter(n => n).sort(), ['Aldrington', 'Falmer', 'Fishersgate', 'Hove', 'London Road', 'Moulsecoomb', 'Portslade', 'Preston Park', 'Southwick']);
});
// how far from the nearest bridge or tunnel mouth. In a tunnel the ground lies above the rails
const cover = (x, z) => Math.min(...rail.mouths.map(([a, b, c, d]) => Math.hypot(x - (a + c) / 2, z - (b + d) / 2) - Math.hypot(a - c, b - d) / 2), ...rail.spans.map(s => Math.hypot(x - (s.a[0] + s.b[0]) / 2, z - (s.a[1] + s.b[1]) / 2) - s.long / 2 - 2));
test('every track lies on the ground, and none is steep', () => {
  const bad = [];
  for (const t of rail.tracks) t.forEach(([x, y, z], i) => {
    if (z > 40 && z < 215 && x > 1040 && x < 1190) return; // inside Brighton station, which has its own floor
    const over = rail.stand(x, z, city.floor(x, z), y + 1) - y;
    if ((over > 0.35 || over < -0.8) && cover(x, z) > 4 && x > city.x0 + 60 && x < city.x1 - 30 && z > city.z0 + 80 && !(over > 0 && city.road(x, z)?.d < 3 && city.bypass.main.has(city.road(x, z).road))) bad.push([x | 0, z | 0, over]);
    const p = t[i - 1], l = p && Math.hypot(x - p[0], z - p[2]);
    if (l > 4) assert.ok(Math.abs(y - p[1]) / l < 0.025, `steep at ${x | 0}, ${z | 0}`);
  });
  assert.deepEqual(bad, []);
});
test('a bus fits under every bridge over a street', () => {
  for (const s of rail.spans) if (!s.arch) for (let t = 0; t < s.long; t++) for (let o = 1 - s.half; o < s.half; o++) {
    const x = s.a[0] + s.dx * t - s.dz * o, z = s.a[1] + s.dz * t + s.dx * o, r = city.road(x, z, 3);
    if (r && r.d < 0 && (city.roadKind[r.road] & 31) < 7) assert.ok(s.y0 - city.floor(x, z) > 4.6, `low at ${x | 0}, ${z | 0}`);
  }
});
test('no two trains ever meet', () => {
  const T = new Trains(rail), c = {};
  for (let t = 0; t < ROUND; t += 3) {
    const all = [];
    for (const n of [...T.when(t), ...T.idle]) for (let i = 0; i < n.coaches; i++) { T.coach(n, i, c); for (const e of [-9, -4.5, 0, 4.5, 9]) all.push([c.x + c.dx * e, c.z + c.dz * e, n.id]); }
    all.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length && all[j][0] - all[i][0] < 2.6; j++) if (all[i][2] !== all[j][2]) assert.ok(Math.hypot(all[i][0] - all[j][0], all[i][1] - all[j][1]) > 2.6, `${all[i]} and ${all[j]} at ${t} s`);
  }
});
test('trains stop at every platform, and before the end of the rails in Brighton', () => {
  const T = new Trains(rail), stops = new Set();
  for (let t = 0; t < ROUND; t += 1) for (const n of T.when(t)) {
    const c = T.coach(n, 0);
    if (n.v === 0) for (const p of rail.platforms) if (!p.main && p.ring.some(([x, z], i) => { const [u, v] = p.ring[(i + 1) % p.ring.length], k = Math.max(0, Math.min(1, ((c.x - x) * (u - x) + (c.z - z) * (v - z)) / ((u - x) ** 2 + (v - z) ** 2 || 1))); return Math.hypot(x + (u - x) * k - c.x, z + (v - z) * k - c.z) < 10; })) stops.add(p);
    if (c.x > 1000 && c.x < 1200) assert.ok(n.line.spot(n.s, o)[2] < 201);
  }
  assert.ok(stops.size >= rail.platforms.filter(p => !p.main).length, `${stops.size} of ${rail.platforms.length}`);
});
test('the gates at Portslade are down whenever a train is on the crossing', () => {
  const T = rail.trains, g = rail.gates[0];
  assert.ok(g);
  let shut = 0;
  T.time = 0;
  for (let t = 0; t < ROUND * 1.3; t += 0.5) {
    T.update(0.5);
    if (g.down > 0.9) shut++;
    if (t > 60) for (const n of T.now) { const at = T.over(n.line, g); if (at !== null && n.s > at - 3 && n.s - n.coaches * COACH < at) assert.ok(g.down > 0.9, `open at ${t} s`); }
  }
  assert.ok(shut / (ROUND * 2.6) < 0.5, 'mostly open');
});
test('the car stands on a platform, and its side stops it from the track', () => {
  const p = rail.platforms.find(p => !p.main), [x, z] = [p.ring[0][0] + 0.01, p.ring[0][1]], y = rail.top(p, x, z);
  let hits = 0;
  rail.stop(x, z, 1, y - 0.9, () => hits++);
  assert.equal(hits, 1);
  rail.stop(x, z, 1, y + 0.1, () => hits++);
  assert.equal(hits, 1);
});
test('cars wait at the level crossing until the train is through', () => {
  const T = rail.trains, g = rail.gates[0], traffic = new Traffic(city, 40, seeded(3)), me = { x: g.x + g.ux * 60, z: g.z + g.uz * 60, h: 0, y: 0, vx: 0, vz: 0, along: 0 };
  T.time = 20;
  traffic.fill(me.x, me.z, 20, 0);
  let crossed = 0, waited = 0;
  for (let t = 0; t < 400; t += 0.1) {
    T.update(0.1);
    traffic.update(0.1, me);
    for (const c of traffic.cars) {
      const a = (c.x - g.x) * g.ux + (c.z - g.z) * g.uz, b = Math.abs((c.z - g.z) * g.ux - (c.x - g.x) * g.uz);
      if (b > g.road || Math.abs(a) > 60) continue;
      if (Math.abs(a) < g.half - 2) { crossed++; assert.ok(!(T.now.some(n => Array.from({ length: n.coaches }, (_, i) => T.coach(n, i)).some(k => Math.abs((c.x - k.x) * k.dx + (c.z - k.z) * k.dz) < 11 && Math.abs((c.x - k.x) * k.dz - (c.z - k.z) * k.dx) < 2))), `a train meets a car at ${t} s`); }
      else if (g.down > 0.9 && c.v < 0.2) waited++;
    }
  }
  assert.ok(crossed > 0 && waited > 0, `${crossed} over, ${waited} waiting`);
});
