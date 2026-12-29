import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { PRESTON } from '../game/prestonroad.js';

const C = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))]))), mine = [...C.own].filter(q => q[1].swept === 7);

test('every front on Preston Road is on the map, once', () => {
  assert.deepEqual(C.preston.left.map(q => q.slice(0, 2)), []);
  assert.equal(mine.length, PRESTON.length);
});

test('the fronts have a sane size, and what is on them fits', () => {
  for (const [x, z, f] of PRESTON) {
    const who = `${f.shops?.[0].name} at ${x}, ${z}`;
    assert.ok(f.high >= 3 && f.high <= 60 && f.floors >= 1 && f.high / f.floors > 2.4, who);
    let at = 0;
    for (const s of f.shops || []) { const to = s.to ?? 1; assert.ok(to > at && to <= 1, who); assert.match(s.paint, /^#[0-9a-f]{6}$/, who); at = to; }
    for (const p of f.parts || []) assert.ok(p.p.length === p.side.length && p.side[p.main ?? 0] === 1, who);
    for (const w of [f, ...(f.parts || []), ...Object.values(f.walls || {})]) for (const [a, b, y0, y1] of [...(w.glass || []), ...(w.slabs || [])]) assert.ok(a >= -0.03 && b <= 1.03 && a < b && y0 < y1 && y1 <= (w.high ?? f.high) + 7.2, `${who}: ${[a, b, y0, y1]}`);
  }
});

test('the road is wide enough for two lanes beside the parked cars', () => {
  const wide = [...C.preston.mid].filter(q => q[1].dash);
  assert.ok(wide.length >= 1);
  for (const [r, m] of wide) for (const o of m.lanes) assert.ok(o + 1 < C.roadWide[r] / 20 && o - 1 > -3.05, 'a lane runs through the parked cars');
});

test('lamps and bollards stand on the pavement, lines lie on the road, and garden walls keep off both', () => {
  const n = s => C.preston.at.filter(q => q.sort === s);
  assert.ok(n('lamp').length > 8 && n('bollard').length > 4 && n('bay').length > 15 && n('edge').length > 80);
  for (const q of [...n('lamp'), ...n('bollard')]) assert.ok(C.raise(q.x, q.z) > 0.05 && C.road(q.x, q.z, 9).d > 0, `${q.sort} at ${q.x}, ${q.z}`);
  for (const q of n('edge')) assert.ok(C.road(q.x, q.z, 9).d < 0, `line at ${q.x}, ${q.z}`);
  for (const [ax, az, bx, bz] of C.barriers) { const x = (ax + bx) / 2, z = (az + bz) / 2, q = C.road(x, z, 14); if (q && C.preston.mid.has(q.road)) assert.ok(q.d > 1, `wall at ${x}, ${z} is ${q.d} from the road`); }
});
