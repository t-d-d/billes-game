import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { HILL, TERRACE, TRACK, away, inside, near, onStair } from '../game/prestondata.js';
import { PARK, ROCKERY, TRACK_OUT } from '../game/prestonmap.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit, g = city.parkland, v = g.velo;
const hits = (x, z, r = 0.3, y = null) => { let n = city.indoors(x, z) ? 1 : 0; city.solid(x, z, r, () => n++, y); return n; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// rides along a line of spots. Returns how far it came, the hardest knock and the vehicle
function ride(kind, line, { speed = 5, look = 3, time = 60 } = {}) {
  const c = kind === 'car' ? new Car(city) : new Car(city, kind), s = [0];
  line.forEach((p, i) => i && s.push(s[i - 1] + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])));
  const at = t => { let i = 0; while (i < s.length - 2 && s[i + 1] < t) i++; const k = clamp((t - s[i]) / (s[i + 1] - s[i] || 1), 0, 1); return [0, 1].map(j => line[i][j] + (line[i + 1][j] - line[i][j]) * k); };
  c.put(...line[0], Math.atan2(line[1][0] - line[0][0], -(line[1][1] - line[0][1])));
  let far = 0, bump = 0, air = 0, hopped = false;
  for (let t = 0; t < time && far < s.at(-1) - 1; t += 1 / 60) {
    while (far < s.at(-1) && Math.hypot(at(far)[0] - c.x, at(far)[1] - c.z) > Math.hypot(at(far + 0.2)[0] - c.x, at(far + 0.2)[1] - c.z)) far += 0.2;
    const [x, z] = at(Math.min(s.at(-1), far + look + c.along * 0.25)), want = Math.atan2(x - c.x, -(z - c.z)), off = Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h));
    const flew = c.air > 0.2; // coming down hard is not a touch
    c.update(1 / 60, { gas: c.along < speed ? 1 : 0, brake: c.along > speed + 1.5 ? 0.5 : 0, steer: clamp(off * 2.2, -1, 1) });
    bump = Math.max(bump, flew || hopped ? 0 : c.bump), hopped = flew || (hopped && c.bump > 0.5), air = Math.max(air, c.air);
    if (bump > 1.5) break;
  }
  return { far, long: s.at(-1), bump, air, c };
}
const good = (r, what) => assert.ok(r.far > r.long - 2 && r.bump < 1.5, `${what}: ${r.far.toFixed(1)} of ${r.long.toFixed(1)} m, knock ${r.bump.toFixed(1)}, at ${r.c.x.toFixed(1)} ${r.c.z.toFixed(1)}`);
const path = r => g.paths.get(r).p;

test('the park is found on the map', () => {
  assert.equal(Object.keys(g.hand).length, 14);
  for (const b of Object.values(g.hand)) assert.ok(city.byHand.has(b));
  assert.ok(g.paths.size > 90 && g.fences.length > 40 && g.seats.length > 40);
});
for (const kind of ['dirt', 'car'])
  test(`the ${kind} goes once round the velodrome without a touch, and it is banked`, () => {
    const line = Array.from({ length: v.n + 3 }, (_, i) => v.spot(i, -3.2)), r = ride(kind, line, { speed: 15, look: 7, time: 90 });
    good(r, 'lap');
    assert.equal(r.c.on, 'road');
  });
test('the track is higher outside, most of all in the bends, and has no steps in it', () => {
  assert.ok(Math.min(...v.high) > 0.28 && Math.max(...v.high) > 0.9);
  for (let s = 0; s < v.n; s += 0.25) for (const d of [-0.3, -3, -6]) { const a = city.surface(...v.spot(s, d)), b = city.surface(...v.spot(s + 0.1, d)); assert.ok(Math.abs(a - b) < 0.08, `${s} ${d}`); assert.ok(g.track(...v.spot(s, d))); }
});
test('the stair up the grass steps can be ridden both ways, and so can the grass', () => {
  for (const m of [0, -3]) { const s = v.from + v.turn * (v.long / 2) + m, a = v.spot(s, m ? 2.6 : -3), b = v.spot(s, m ? 12 : TERRACE[2] + 2.4) /* the hedge stands along the top, so on the grass only up to it */; good(ride('dirt', [a, b]), 'up'), good(ride('dirt', [b, m ? v.spot(s, 2.6) : a]), 'down'); assert.ok(city.surface(...b) - city.surface(...a) > (m ? 0.45 : 0.8)); }
});
test('the stairs in the Rockery lead over the hill of rocks', () => {
  assert.equal(g.stairs.length, 2);
  const [a, b] = g.stairs, line = [g.more[0].p[0], [a[0], a[1]], [a[2], a[3]], [HILL.x, HILL.z], [b[2], b[3]], [b[0], b[1]]];
  for (const l of [line, [...line].reverse()]) good(ride('dirt', l, { speed: 4, look: 1.5 }), 'stairs');
  assert.ok(city.surface(HILL.x, HILL.z) - city.surface(...line[0]) > 1.8);
  for (const s of g.stairs) assert.ok(onStair(s, (s[0] + s[2]) / 2, (s[1] + s[3]) / 2) > 0.4);
});
// the ways in, as the map's own paths from the street
const IN = { 'Front Road from the south tip': [6306, 1], 'the drive by the Rotunda': [5970, 0], 'The Gallop from Preston Drove': [6226, 0], 'The Gallop from Preston Park Avenue': [5838, 1], 'Front Road from Preston Road': [4465, 1], 'the Manor drive': [6535, 0], 'Lime Tree Walk': [6304, 0] };
for (const [name, [r, back]] of Object.entries(IN)) for (const kind of ['dirt', 'car']) test(`${name}: the ${kind} gets through`, () => { const p = back ? [...path(r)].reverse() : path(r); good(ride(kind, p, { speed: 7, look: 4, time: 160 }), name); });
test('nothing stands on a path', () => {
  for (let i = 0; i < city.trees.length; i += 2) { const x = city.trees[i] * u, z = city.trees[i + 1] * u; if (g.lawn(x, z)) assert.ok(g.gap(x, z) > 0.45, `tree ${x} ${z}`), assert.ok(!g.track(x, z)); }
  let n = 0;
  for (const [r, { p }] of g.paths) if (!g.gone.has(r)) for (let i = 0; i + 1 < p.length; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); for (let t = 0.5; t < l; t += 1) { const x = p[i][0] + ((p[i + 1][0] - p[i][0]) * t) / l, z = p[i][1] + ((p[i + 1][1] - p[i][1]) * t) / l; if ((inside(PARK, x, z) || inside(ROCKERY, x, z)) && hits(x, z, 0.35, city.surface(x, z))) n++, console.log('blocked', r, x.toFixed(1), z.toFixed(1)); } }
  assert.equal(n, 0);
});
test('the ground outside the park is as it was, and inside it only the track, the grass steps and the rocks are raised', () => {
  for (let x = 300; x < 1080; x += 7) for (let z = -1520; z < -560; z += 7) {
    const up = g.rise(x, z, city.floor(x, z)), q = v.at(x, z), rock = Math.hypot(x - HILL.x, z - HILL.z) < HILL.foot + 1;
    if (up) assert.ok(rock || (q && q.d < TERRACE[3] + 0.1), `${x} ${z}`);
    if (!near(x, z)) assert.equal(up, 0), assert.ok(!g.paved(x, z) && !g.track(x, z));
  }
});
test('the buildings are solid, and so are the fences beside the track', () => {
  for (const [x, z] of [[858, -1059], [671, -1092], [484, -1278], [533, -1259], [941, -748], [764, -933.5], [919, -864], [909, -766]]) assert.ok(hits(x, z), `${x} ${z}`);
  let n = 0; for (let s = 0; s < v.n; s++) if (hits(...v.spot(s, 0.1), 0.6)) n++; assert.ok(n > v.n * 0.8);
});
