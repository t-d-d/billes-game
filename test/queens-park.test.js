import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { Car } from '../game/car.js';
import { WATER, away, inside, near, place } from '../game/queensdata.js';
import { ARCHES, COURTS, DECK, LOW_COURTS, PARK, POND } from '../game/queensmap.js';
import { MARK, RING } from '../game/queensroads.js';
import { FRONT } from '../game/queensedge.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / city.unit, g = city.queens, E = city.queensEdge;
const hits = (x, z, r = 0.3) => { let n = city.indoors(x, z) ? 1 : 0; city.solid(x, z, r, () => n++); return n; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// rides along a line of spots. Returns how far it came, the hardest knock and the vehicle
function ride(kind, line, { speed = 5, look = 3, time = 90 } = {}) {
  const c = kind === 'car' ? new Car(city) : new Car(city, kind), s = [0];
  line.forEach((p, i) => i && s.push(s[i - 1] + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])));
  const at = t => { let i = 0; while (i < s.length - 2 && s[i + 1] < t) i++; const k = clamp((t - s[i]) / (s[i + 1] - s[i] || 1), 0, 1); return [0, 1].map(j => line[i][j] + (line[i + 1][j] - line[i][j]) * k); };
  c.put(...line[0], Math.atan2(line[1][0] - line[0][0], -(line[1][1] - line[0][1])));
  let far = 0, bump = 0;
  for (let t = 0; t < time && far < s.at(-1) - 1; t += 1 / 60) {
    while (far < s.at(-1) && Math.hypot(at(far)[0] - c.x, at(far)[1] - c.z) > Math.hypot(at(far + 0.2)[0] - c.x, at(far + 0.2)[1] - c.z)) far += 0.2;
    const [x, z] = at(Math.min(s.at(-1), far + look + c.along * 0.25)), want = Math.atan2(x - c.x, -(z - c.z)), off = Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h)), flew = c.air > 0.2;
    c.update(1 / 60, { gas: c.along < speed ? 1 : 0, brake: c.along > speed + 1.5 ? 0.5 : 0, steer: clamp(off * 2.2, -1, 1) });
    bump = Math.max(bump, flew ? 0 : c.bump);
    if (bump > 1.5) break;
  }
  return { far, long: s.at(-1), bump, c };
}
const good = (r, what) => assert.ok(r.far > r.long - 2 && r.bump < 1.5, `${what}: ${r.far.toFixed(1)} of ${r.long.toFixed(1)} m, knock ${r.bump.toFixed(1)}, at ${r.c.x.toFixed(1)} ${r.c.z.toFixed(1)}`);

test('every house front and every front wall finds its house', () => {
  assert.equal(city.queensLeft.length, 0);
  assert.ok([...city.own.values()].filter(o => o.swept === MARK).length >= RING.length);
  for (const f of FRONT) assert.ok(RING.some(r => Math.hypot(r.x - f[0], r.z - f[1]) < 0.4), `${f[0]} ${f[1]}`);
});
test('no wall or railing stands on a road, on a path of the park or in a house', () => {
  for (const w of E.walls) for (const t of [0.05, 0.5, 0.95]) { const x = w.a[0] + (w.b[0] - w.a[0]) * t, z = w.a[1] + (w.b[1] - w.a[1]) * t; assert.ok((city.road(x, z)?.d ?? 9) > 0.4 && !city.indoors(x, z) && g.gap(x, z) > 0, `${w.name} ${x.toFixed(1)} ${z.toFixed(1)}`); }
});
test('the park is found on the map', () => {
  assert.equal(Object.keys(g.hand).length, 7);
  for (const b of Object.values(g.hand)) assert.ok(city.byHand.has(b));
  assert.ok(g.paths.size > 15 && g.fences.length > 10 && g.seats.length > 25 && g.lamps.length > 30);
});
// a path in pieces, cut where it turns back on itself more sharply than a bike can
const bends = p => p.reduce((o, q, i) => { o.at(-1).push(q); const a = p[i - 1], b = p[i + 1]; if (a && b && (q[0] - a[0]) * (b[0] - q[0]) + (q[1] - a[1]) * (b[1] - q[1]) < 0.5 * Math.hypot(q[0] - a[0], q[1] - a[1]) * Math.hypot(b[0] - q[0], b[1] - q[1])) o.push([q]); return o; }, [[]]).filter(l => l.length > 1 && Math.hypot(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1]) > 4);
test('every path of the park can be ridden from end to end, both ways', () => {
  for (const [r, { p }] of g.paths) for (const q of bends(p)) for (const line of [q, [...q].reverse()]) good(ride('dirt', line, { speed: 2.4, look: 1.3, time: 240 }), `path ${r}`);
});
test('nothing stands on a path', () => {
  for (const [r, { p }] of g.paths) for (let i = 0; i + 1 < p.length; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), n = Math.ceil(l / 0.5); for (let k = 0; k <= n; k++) { const x = p[i][0] + ((p[i + 1][0] - p[i][0]) * k) / n, z = p[i][1] + ((p[i + 1][1] - p[i][1]) * k) / n; assert.equal(hits(x, z, 0.4), 0, `path ${r} at ${x.toFixed(1)} ${z.toFixed(1)}`); } }
});
for (const [i, q] of ARCHES.entries()) for (const kind of ['car', 'dirt'])
  test(`the ${kind} goes under gateway ${i + 1} both ways, and a bike through both its small ways`, () => {
    for (const s of [1, -1]) good(ride(kind, [place(q, 0, 7 * s), place(q, 0, -7 * s)], { speed: 6 }), 'arch');
    if (kind === 'dirt') for (const e of [1, -1]) good(ride(kind, [place(q, 4.95 * e, 5), place(q, 4.95 * e, -5)], { speed: 3, look: 1.5 }), 'small way');
  });
test('the pond can be ridden into and out of, over the island and the deck', () => {
  for (const line of [[[2140, 785], [2197, 799]], [[2197, 799], [2148, 783]], [[2172, 751], [2186, 749.5], [2192, 746], [2203, 748]], [[2204, 771.5], [2196, 767], [2180, 775]]]) good(ride('dirt', line, { speed: 5 }), 'pond');
  const c = city.surface(2165, 785); assert.ok(c < WATER - 0.3 && c > WATER - 0.5);
  for (const [x, z] of [[2197.4, 763.8], [2196.6, 766.4], [2194.6, 769]]) assert.ok(inside(DECK, x, z) && city.surface(x, z) >= WATER);
});
test('the ground of the park is grass, and no tree stands in the water, on a court or on a path', () => {
  for (let x = 2010; x < 2396; x += 5) for (let z = 535; z < 845; z += 5) if (inside(PARK, x, z) && away([...PARK, PARK[0]], x, z) > 9) assert.equal(city.kindAt(x, z), 2, `${x} ${z}`);
  for (let i = 0; i < city.trees.length; i += 2) { const x = city.trees[i] * u, z = city.trees[i + 1] * u; if (near(x, z) && inside(PARK, x, z)) assert.ok(g.gap(x, z) > 0.45 && ![...COURTS, ...LOW_COURTS].some(q => inside(q, x, z)) && (!inside(POND, x, z) || city.surface(x, z) > WATER), `${x} ${z}`); }
});
