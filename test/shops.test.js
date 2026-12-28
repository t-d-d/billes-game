// The fronts of shops and the roofs: every one can be made, and a name can be read on its board.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { City, unpack } from '../game/city.js';

// the drawing files ask for three.js by name, and paint a few pictures as soon as they are read
registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: new URL('../vendor/three.module.min.js', import.meta.url).href, shortCircuit: true } : next(s, c)) });
const any = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 1 : k === 'data' ? new Uint8ClampedArray(4 << 20) : any), apply: () => any, set: () => true });
globalThis.document ??= { createElement: () => any, createElementNS: () => any };
const { dress, pale, SORT } = await import('../game/shops.js'), { house } = await import('../game/house.js');
const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));

test('the map says what most shops sell. If not, run tools/kinds.py after tools/build.py', () => {
  const fronts = city.signs.filter(s => s[3] === 0);
  assert.ok(fronts.every(s => Number.isInteger(s[5]) && s[5] >= 0 && s[5] < 10));
  assert.ok(new Set(fronts.map(s => s[5])).size >= 9);
  assert.ok(fronts.filter(s => s[5] > 0).length > fronts.length * 0.6);
  const sold = n => fronts.find(s => s[4] === n)?.[5];
  assert.equal(sold('Superdrug'), SORT.shop);
  assert.equal(sold('Vegetarian Shoes'), SORT.clothes);
  assert.equal(sold('Lloyds Bank'), SORT.office);
});

test('letters stand out from their board, and a shop always looks the same', () => {
  for (const s of city.signs) if (s[3] === 0) {
    const d = dress(s[4], s[5], s[0]), light = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 + 13, [a, b] = [light(d.paint), light(d.ink)];
    assert.ok(Math.max(a, b) / Math.min(a, b) > 2.5, `${s[4]} ${Math.max(a, b) / Math.min(a, b)}`);
    assert.equal(pale(d.paint), !pale(d.ink), s[4]);
    assert.deepEqual(d, dress(s[4], s[5], s[0]));
  }
});

test('every building can be drawn: no broken corners, and no more pieces than a phone can take', () => {
  let n = 0, most = 0, bad = 0, all = 0, wrote = 0;
  const v = (x, y, z, a, b, c) => { n++; if (!(Number.isFinite(x + y + z + a + b + c) && Math.abs(x) < 900 && Math.abs(z) < 900 && y > -30 && y < 400)) bad++; };
  const tri = (a, b, c) => { for (const q of [a, b, c]) v(...q, 0, 0, 0); }, quad = (a, b, c, d) => (tri(a, b, c), tri(a, c, d)), pen = { v, tri, quad, box: (x, y, z, w, h, d) => { for (let i = 0; i < 30; i++) v(x + w, y + h, z + d, 0, 0, 0); } };
  const letters = { write: (_, name, m, d, o, big, room) => { wrote++; assert.ok(name && big > 0 && room > 0 && Number.isFinite(m[0] + m[1] + m[2]), name); }, color: () => [1, 1, 1] };
  for (let b = 0; b < city.buildLen.length; b++) {
    const shop = !!(city.buildLook[b] & 32);
    if (!shop && b % 5) continue;
    const s = city.buildAt[b], e = city.buildAt[b + 1], x0 = city.buildPts[s * 2] / 5, z0 = city.buildPts[s * 2 + 1] / 5, p = [], ground = [];
    let lo = 1e9, hi = -1e9;
    for (let i = s; i < e; i++) { const x = city.buildPts[i * 2] / 5, z = city.buildPts[i * 2 + 1] / 5, y = city.surface(x, z); p.push([x - x0, z - z0]); ground.push(y); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    n = 0;
    house({ W: pen, S: pen, F: pen, T: pen, letters }, { b, p, ground, side: city.wallSide.subarray(s, e), lo, hi, look: city.looks[city.buildLook[b] & 15], shop, tall: city.buildTall[b] / 2, signs: city.signsOn.get(b) });
    all++;
    most = Math.max(most, n / 3);
  }
  assert.equal(bad, 0);
  assert.ok(all > 10000 && wrote > 2500);
  assert.ok(most < 12000, `${most} triangles in one building`);
});
