import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { BLOCKS, SWEPT } from '../game/newengland.js';
import { NEWSTREETS } from '../game/newenglandstreet.js';
import { DECK, EDGE, MOUTH, UP, deckAt, ears, inDeck, keepClear, spot } from '../game/carpark.js';
import { along } from '../game/kempstreet.js';
import { Parked } from '../game/parked.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), mine = [...C.own].filter(q => q[1].swept === SWEPT);
const long = w => w.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - w[i][0], v[1] - w[i][1]), 0), hits = (x, z, r, y) => { let n = 0; C.solid(x, z, r, () => n++, y); return n; };

test('every big building between the station and London Road is on the map, once', () => {
  assert.deepEqual(C.newLeft.map(f => f.slice(0, 2)), []);
  assert.equal(mine.length, BLOCKS.length);
});

test('what is on their walls fits', () => {
  for (const [b, o] of mine) for (const w of [o, ...Object.values(o.walls)]) {
    const who = `${b} ${JSON.stringify(o.color)}`;
    for (const v of [...w.grid, ...w.slabs, ...w.decks]) assert.ok(v[0] >= 0 && v[1] <= 1.001 && v[0] < v[1] && v.slice(0, 4).every(q => typeof q === 'string' || Number.isFinite(q)), `${who}: ${v}`);
    for (const v of w.grid) assert.ok(v[3] > v[2] && v[4] >= 1 && v[5] >= 1 && v[5] < 20 && v[4] < 60, `${who}: ${v}`);
    for (const v of w.tops) assert.ok(v.f[1] > v.f[0] && v.d[1] > v.d[0] && v.y[1] > v.y[0], `${who}: ${JSON.stringify(v)}`);
  }
  assert.ok(mine.some(([, o]) => o.tops.some(t => t.y[1] > 50)), 'Theobald House is the tallest');
});

test('nothing stands in the way on those streets', () => {
  for (const { way, names } of NEWSTREETS) for (let s = 4; s < long(way) - 3; s += 1) for (const o of [-1.6, -0.8, 0.8, 1.6]) { const p = along(s, o, way); assert.equal(hits(p.x, p.z, 0.75), 0, `${names}: something solid ${o} m from the middle at ${s} m, ${p.x}, ${p.z}`); }
});

test('the car park: a car gets up on the roof from New England Street, and nowhere else on or off it', () => {
  let was = C.surface(...spot(-6, 0));
  for (let s = -6; s < 24; s += 0.25) for (const o of [0, -1.5, 1.5]) {
    const [x, z] = spot(s, o), y = C.surface(x, z);
    if (!o) assert.ok(Math.abs(y - was) < 0.12, `a step of ${y - was} at ${s}`), (was = y);
    assert.equal(hits(x, z, 1, y), 0, `something solid at ${s}, ${o}`);
  }
  assert.ok(Math.abs(was - DECK) < 0.01);
  EDGE.forEach((a, i) => {
    const b = EDGE[(i + 1) % EDGE.length];
    if (i !== MOUTH) for (const f of [0, 0.3, 0.5, 0.7, 1]) assert.ok(hits(a[0] + (b[0] - a[0]) * f + 0.05, a[1] + (b[1] - a[1]) * f + 0.05, 0.8) > 0, `a gap in side ${i}`);
  });
  // the ground is everywhere under the roof, and the houses stand on it
  for (let x = 1293; x < 1388; x += 2) for (let z = -117; z < -11; z += 2) if (inDeck(x, z)) assert.ok(C.ground0(x, z) < DECK - 0.3, `the ground comes through at ${x}, ${z}`);
  assert.equal(deckAt(C, 1400, -40), null);
  const area = l => l.reduce((s, v, i) => s + v[0] * l[(i + 1) % l.length][1] - l[(i + 1) % l.length][0] * v[1], 0) / 2;
  assert.ok(Math.abs(Math.abs(area(EDGE)) - ears(EDGE).reduce((s, t) => s + Math.abs(area(t)), 0)) < 0.01);
  assert.ok(UP.long > 14);
});

test('nobody parks on the way up to the roof', () => {
  const near = new Parked(C).near(UP.x, UP.z, 60);
  assert.ok(near.length > 0);
  for (const c of near) assert.ok(!keepClear(c.x, c.z), `a car at ${c.x}, ${c.z}`);
});
