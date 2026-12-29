import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { LAINE, SWEPT } from '../game/northlaine.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / C.unit, mine = [...C.own].filter(q => q[1].swept === SWEPT);
const STREETS = ['Kensington Gardens', 'Sydney Street', 'Gardner Street', 'Bond Street', 'Gloucester Road', 'Kensington Street', 'Upper Gardner Street', 'Regent Street', 'Jubilee Street', 'Orange Row', 'Jew Street', 'Church Street', 'Tichborne Street'];

test('every front of the North Laine is on the map, once', () => {
  assert.deepEqual(C.laineLeft.map(f => f.slice(0, 2)), []);
  assert.equal(mine.length, LAINE.length);
});

test('those fronts have a sane size, and what is on them fits', () => {
  for (const [b, f] of mine) for (const [i, w] of [[f.main, f], ...Object.entries(f.walls ?? {}).map(([i, w]) => [+i, w])]) {
    const s = C.buildAt[b], at = k => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u], [p, q] = [at(f.keep[i]), at(f.keep[(i + 1) % f.keep.length])], long = Math.hypot(q[0] - p[0], q[1] - p[1]), who = `${w.shops?.[0].name ?? ''} at ${p.map(Math.round)}`;
    if (w === f) assert.ok(Math.abs(C.buildTall[b] / 2 - f.high) <= 0.25 && C.looks[C.buildLook[b] & 15] === f.look && long > 2.5, who);
    assert.ok(f.high / f.floors > 2.2 && f.high / f.floors < 6, `${who}: ${long} long, storeys of ${f.high / f.floors}`);
    assert.ok(f.sides[i] === 1 && f.sides.length === f.keep.length, who);
    let to = 0;
    for (const v of w.shops || []) { assert.ok((v.to ?? 1) > to && (v.to ?? 1) <= 1, who); assert.match(v.paint, /^#[0-9a-f]{6}$/, who); to = v.to ?? 1; }
    if (w.shops) assert.equal(to, 1, who);
    for (const v of [...(w.glass || []), ...(w.slabs || []), ...(w.decks || [])]) assert.ok(v[0] >= 0 && v[1] <= 1.001 && v[0] < v[1], `${who}: ${v}`);
    const parts = [...(w.bays || []).map(v => [v[0] * long, v[4] / 2, v[1], v[2]]), ...(w.wins || []).map(v => [v[0] * long, (v[2] ?? 1.1) / 2, v[1], v[1] + 1]), ...(w.cols ? [] : (w.doors || []).map(v => [v[0] * long, 0.54, 0, 1]))];
    for (const [i, a] of parts.entries()) for (const c of parts.slice(i + 1)) if (a[2] < c[3] && c[2] < a[3]) assert.ok(Math.abs(a[0] - c[0]) > a[1] + c[1] - 0.4, `${who} ${long}: ${a} / ${c}`);
  }
});

test('the shopping streets of the North Laine can be ridden and driven from end to end', () => {
  const seen = new Set();
  for (let r = 0; r < C.roadLen.length; r++) {
    const name = C.names[C.roadName[r]];
    if (!STREETS.includes(name) || (C.roadKind[r] & 31) > 10) continue;
    for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) {
      const [a, b, x, z] = [0, 1, 2, 3].map(k => C.roadPts[i * 2 + k] * u), l = Math.hypot(x - a, z - b);
      if (a < 1000 || a > 1500 || b < 270 || b > 980) continue;
      seen.add(name);
      for (let t = 0; t < l; t += 0.5) { let n = 0; const p = [a + ((x - a) * t) / l, b + ((z - b) * t) / l]; C.solid(...p, 0.95, () => n++, C.surface(...p)); assert.equal(n, 0, `${name}: something solid at ${p.map(Math.round)}`); }
    }
  }
  assert.deepEqual([...seen].sort(), [...STREETS].sort());
});

test('what stands in the North Laine streets stands beside the way, not in it', () => {
  const N = {};
  for (const q of C.laine.at) {
    N[q.sort] = (N[q.sort] ?? 0) + 1;
    if (q.sort === 'shut') continue;
    if (q.sort === 'bunting') { assert.ok(q.a + q.b > 4 && q.a + q.b < 16, `a line of ${q.a + q.b}`); continue; }
    assert.ok(!C.indoors(q.x, q.z), `${q.sort} at ${[q.x, q.z].map(Math.round)} is in a house`);
    if (q.sort === 'gaslamp') assert.ok(C.raise(q.x, q.z) > 0.08, `a lamp in the road at ${[q.x, q.z].map(Math.round)}`);
  }
  assert.ok(N.gaslamp > 35 && N.bunting > 8 && N.hoop > 15 && N.ringed > 4 && N.pillar === 1 && N.shut === 2, JSON.stringify(N));
  // red brick from wall to wall in Kensington Gardens
  assert.ok([...C.laine.brick].some(r => C.names[C.roadName[r]] === 'Kensington Gardens'));
});

test('no stray grass in the North Laine: its streets and yards are paved, and Pelham Square is still green', () => {
  for (const { x, z, what } of [{ x: 1279, z: 757, what: 'the Waggon and Horses' }, { x: 1256, z: 765, what: 'Church Street' }, { x: 1290, z: 712, what: 'Jubilee Street' }, { x: 1196, z: 712, what: 'Orange Row' }, { x: 1305, z: 700, what: 'the square by the library' }, { x: 1240, z: 655, what: 'Gardner Street' }]) assert.equal(C.kindAt(x, z), 1, what);
  assert.equal(C.kindAt(1425, 350), 2);
});
