import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { LEWES, SWEPT } from '../game/lewesroad.js';
import { LEWESNORTH, SWEPT as NORTH } from '../game/lewesnorth.js';
import { LEWESSTREETS } from '../game/lewesstreet.js';
import { along } from '../game/kempstreet.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / C.unit, mine = [...C.own].filter(q => q[1].swept === SWEPT || q[1].swept === NORTH);
const long = w => w.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - w[i][0], v[1] - w[i][1]), 0);

test('every front of Lewes Road is on the map, once', () => {
  assert.deepEqual(C.lewesLeft.map(f => f.slice(0, 2)), []);
  assert.equal(mine.length, LEWES.length + LEWESNORTH.length);
});

test('those fronts have a sane size, and what is on them fits', () => {
  for (const [b, f] of mine) {
    const s = C.buildAt[b], at = k => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u], who = `${f.shops?.[0].name ?? ''} at ${at(f.keep[f.main]).map(Math.round)}`;
    assert.ok(Math.abs(C.buildTall[b] / 2 - f.high) <= 0.25 && C.looks[C.buildLook[b] & 15] === f.look, who);
    for (const o of f.parts ?? [f]) {
      assert.ok(o.high / o.floors > 2.2 && o.high / o.floors < (o.floors > 1 ? 7 : 14), `${who}: storeys of ${o.high / o.floors}`);
      for (const w of [o, ...Object.values(o.walls || {})]) {
        let to = 0;
        for (const v of w.shops || []) { assert.ok((v.to ?? 1) > to && (v.to ?? 1) <= 1, who); assert.match(v.paint, /^#[0-9a-f]{6}$/, who); to = v.to ?? 1; }
        for (const v of [...(w.glass || []), ...(w.slabs || []), ...(w.decks || [])]) assert.ok(v[0] >= 0 && v[1] <= 1 && v[0] < v[1], `${who}: ${v}`);
      }
    }
    assert.ok(f.sides[f.main] === 1 && f.sides.length === f.keep.length, who);
  }
});

// the end of a pier of the railway viaduct at Moulsecoomb: it was there before, stands a little into the near lane, and leaves room beside it
const PIER = [3297, -2301];

test('nothing stands in the way on Lewes Road and round the Gyratory, and what is beside them is on the pavement', () => {
  for (const { way, names, lamps } of LEWESSTREETS) if (lamps.length) for (let s = 4; s < long(way) - 3; s += 1) for (const o of [-2.1, -1, 1, 2.1]) { const p = along(s, o, way); if (Math.hypot(p.x - PIER[0], p.z - PIER[1]) < 2.2) continue; let n = 0; C.solid(p.x, p.z, 0.75, () => n++); assert.equal(n, 0, `${names}: something solid ${o} m from the middle at ${s} m, ${p.x}, ${p.z}`); }
  // measured from where each lamp should be, because the pieces of the wide road are up to 80 m long
  const up = C.kemp.at.filter(q => q.sort === 'lamp');
  for (const { way, lamps } of LEWESSTREETS) assert.ok(lamps.filter(([s]) => { const p = along(s, 0, way); return up.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 12); }).length >= lamps.length * 0.85, 'lamps are missing');
});
