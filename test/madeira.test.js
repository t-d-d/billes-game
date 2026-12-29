import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { City, unpack } from '../game/city.js';
import { TERRACE, COLONNADE, STAIRS, AQUARIUM } from '../game/madeiradata.js';

// the drawing files ask for three.js by name
registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: new URL('../vendor/three.module.min.js', import.meta.url).href, shortCircuit: true } : next(s, c)) });
const { terrace } = await import('../game/madeira.js');
const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), S = city.shore, w = S.wall.marine, T = city.terrace;
const up = (x, z) => city.surface(x, z, 60); // whoever comes from above stands on a deck
const at = (s, out) => { const q = w.at(s, out); return [q[0], q[2]]; }, hit = (x, z, r) => { let d = 0; city.solid(x, z, r, (a, b, k) => (d = Math.max(d, k)), up(x, z)); return d; };
// along a line in small steps: how much the floor jumps at most, and how deep something solid is in the way
const ride = (a, b, r, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2)) => { let jump = 0, deep = 0, y = null; for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n, h = up(x, z); if (y !== null) jump = Math.max(jump, Math.abs(h - y)); (y = h), (deep = Math.max(deep, hit(x, z, r))); } return { jump, deep }; };

test('the hall, the lift tower, the aquarium, the colonnade and the six shelters are found on the map', () => {
  for (const b of [T.hall, T.colonnade, T.aquarium]) assert.ok(b >= 0 && city.byHand.has(b));
  assert.ok(T.tower.length === 4 && T.shelters.length === 6 && T.fences.length > 0);
});

test('the deck of Madeira Terrace can be ridden from end to end, by a car too', () => {
  for (let s = w.byX(TERRACE.from + 3); s < w.byX(TERRACE.to - 8.5); s += 5) {
    // past the shelters on their sea side, past the stairs and the hall on the other
    const x = at(s, 0)[0], out = x > 2378 && x < 2462 ? 2.1 : 4.6, next = at(s + 5, 0)[0], o2 = next > 2378 && next < 2462 ? 2.1 : 4.6, r = ride(at(s, out), at(s + 5, o2), 0.95);
    assert.ok(r.jump < 0.2 && r.deep < 0.06, `${x} ${JSON.stringify(r)}`);
    assert.ok(up(...at(s, out)) - w.foot(s) > 5.5, `${x}`);
  }
});

test('every flight of stairs can be ridden on a bike, from one level to the other', () => {
  for (const { p } of S.ways.filter(v => STAIRS.some(q => q.path === v.path))) {
    // the landing at the top is left sideways, on to the pavement of Marine Parade
    const top = q => Math.abs(q[2] - w.top(w.find(q[0], q[1]).s)) < 0.4, spots = p.map(q => [q[0], q[1]]), end = p.findIndex((q, i) => i && top(q) && top(p[i - 1]));
    const lines = spots.slice(1).map((q, i) => [spots[i], q]);
    if (end > 0) {
      const m = [(p[end][0] + p[end - 1][0]) / 2, (p[end][1] + p[end - 1][1]) / 2], out = [m, at(w.find(...m).s, -1.5)];
      if (end === p.length - 1) lines[end - 1] = [spots[end - 1], m];
      else if (end === 1) lines[0] = [m, spots[1]];
      lines.push(out);
    }
    for (const [a, b] of lines) { const r = ride(a, b, 0.45); assert.ok(r.jump < 0.42 && r.deep < 0.1, `${a} ${b} ${JSON.stringify(r)}`); }
  }
  assert.equal(S.ways.filter(v => STAIRS.some(q => q.path === v.path)).length, STAIRS.length);
});

test('nothing goes over the edge of a deck, nor in under it', () => {
  for (const { from, to, out } of [TERRACE, COLONNADE]) for (let s = w.byX(from) + 2; s < w.byX(to) - 1; s += 3) {
    const [x, z] = at(s, out + 0.05), stairs = STAIRS.some(q => q.path.some(v => v[2] > out - 0.5) && x > q.path[0][1] - 2 && x < q.path.at(-1)[1] + 2);
    assert.ok(stairs || hit(x, z, 0.8) > 0.3, `${x}`);
  }
  for (const [a, b, c, d] of T.ends) assert.ok(hit((a + c) / 2 + 0.05, (b + d) / 2, 0.5) > 0.3);
});

test('Madeira Drive stays open, and the aquarium is below the pavement of Marine Parade', () => {
  let n = 0;
  for (let r = 0; r < city.roadLen.length; r++) if (city.names[city.roadName[r]] === 'Madeira Drive' && city.car(r)) for (let i = city.roadAt[r]; i + 1 < city.roadAt[r + 1]; i++) {
    const [a, b, c, d] = [0, 1, 2, 3].map(k => city.roadPts[i * 2 + k] / city.unit);
    if (a < 1500 || a > 2640) continue;
    n++, assert.ok(ride([a, b], [c, d], 2, Math.ceil(Math.hypot(c - a, d - b))).deep === 0, `${a} ${b}`);
  }
  assert.ok(n > 5);
  for (let i = 0; i + 1 < AQUARIUM.length; i++) assert.ok(AQUARIUM[i + 1][0] >= AQUARIUM[i][0] - 0.3);
  for (let x = 1540; x < 1680; x += 10) { const s = w.byX(x); assert.equal(hit(...at(s, -3), 0.8), 0, `${x}`); }
});

test('all of it can be drawn, in few enough pieces for a phone', () => {
  let n = 0, most = 0;
  const pen = { v: (x, y, z, a, b, c, color, k, s, t) => { n++; assert.ok(Number.isFinite(x + y + z + a + b + c + s + t + color[0] + k) && x > -60 && x < 316 && z > -60 && z < 316 && y > 0 && y < 50, `${x} ${y} ${z}`); } };
  for (let i = 0; i < city.nx * city.cell; i += 256) for (let j = 0; j < city.nz * city.cell; j += 256) { const was = n; terrace(city, city.x0 + i, city.z0 + j, pen, pen), (most = Math.max(most, (n - was) / 3)); }
  assert.ok(n > 15000 && most < 20000, `${n / 3} triangles, at most ${most} in a square`);
});
