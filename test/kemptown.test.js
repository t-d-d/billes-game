import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { KEMP, SWEPT } from '../game/kemptown.js';
import { along, EAST, RUN } from '../game/kempstreet.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), u = 1 / C.unit, mine = [...C.own].filter(q => q[1].swept === SWEPT);

test('every front of the main streets of Kemptown is on the map, once', () => {
  assert.deepEqual(C.kempLeft.map(f => f.slice(0, 2)), []);
  assert.equal(mine.length, KEMP.length);
});

test('those fronts have a sane size, and what is on them fits', () => {
  for (const [b, f] of mine) {
    const s = C.buildAt[b], at = k => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u], [p, q] = [at(f.keep[f.main]), at(f.keep[(f.main + 1) % f.keep.length])], long = Math.hypot(q[0] - p[0], q[1] - p[1]), who = `${f.shops?.[0].name ?? ''} at ${p.map(Math.round)}`;
    assert.ok(Math.abs(C.buildTall[b] / 2 - f.high) <= 0.25 && C.looks[C.buildLook[b] & 15] === f.look, who);
    assert.ok(long > 2.5 && f.high / f.floors > 2.2 && f.high / f.floors < (f.floors > 1 ? 6 : 14), `${who}: ${long} long, storeys of ${f.high / f.floors}`);
    assert.ok(f.sides[f.main] === 1 && f.sides.length === f.keep.length, who);
    let to = 0;
    for (const v of f.shops || []) { assert.ok((v.to ?? 1) > to && (v.to ?? 1) <= 1, who); assert.match(v.paint, /^#[0-9a-f]{6}$/, who); to = v.to ?? 1; }
    for (const v of [...(f.glass || []), ...(f.slabs || []), ...(f.decks || [])]) assert.ok(v[0] >= 0 && v[1] <= 1 && v[0] < v[1], `${who}: ${v}`);
    const parts = [...f.bays.map(v => [v[0] * long, v[4] / 2, v[1], v[2]]), ...f.wins.map(v => [v[0] * long, (v[2] ?? 1.1) / 2, v[1], v[1] + 1]), ...(f.cols ? [] : f.doors.map(v => [v[0] * long, 0.54, 0, 1]))];
    for (const [i, a] of parts.entries()) for (const c of parts.slice(i + 1)) if (a[2] < c[3] && c[2] < a[3]) assert.ok(Math.abs(a[0] - c[0]) > a[1] + c[1] - 0.31, `${who} ${long}: ${a} / ${c}`);
  }
});

test('nothing stands in the way on those streets, and what is beside them is on the pavement', () => {
  for (let s = RUN.james[0] + 6; s < RUN.george[1]; s += 1) for (const o of [-2.6, -1, 1, 2.6]) { const p = along(s, o); let n = 0; C.solid(p.x, p.z, 0.75, () => n++); assert.equal(n, 0, `something solid ${o} m from the middle at ${s} m`); }
  for (let s = 8; s < 1740; s += 1) for (const o of [-2.6, -1, 1, 2.6]) { const p = along(s, o, EAST); let n = 0; C.solid(p.x, p.z, 0.75, () => n++); assert.equal(n, 0, `Edward Street and Eastern Road: something solid ${o} m from the middle at ${s} m`); }
  const n = k => C.kemp.at.filter(q => q.sort === k);
  assert.ok(n('lamp').length > 80 && n('stop').length > 4 && n('bollard').length > 10 && n('flint').length > 20 && n('lane').filter(q => q.z > 0).length === 3); // Lewes Road, north of z 0, has its own bus lanes
  for (const q of [...n('lamp'), ...n('stop'), ...n('hoop'), ...n('bollard')]) assert.ok(C.road(q.x, q.z, 9).d > 0, `${q.sort} at ${q.x}, ${q.z}`);
  for (const q of [...n('words'), ...n('round'), ...n('shut'), ...n('lane')]) assert.ok(C.road(q.x, q.z, 9).d < 0, `${q.sort} at ${q.x}, ${q.z}`);
});
