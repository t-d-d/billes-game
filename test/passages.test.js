// The ways that go under a house (game/passages.js): one can ride through each, and what the map has as roads but lies deep below is gone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { PASSAGES } from '../game/passages.js';
import { cutWays } from '../game/waycut.js';
import { Car } from '../game/car.js';

const city = new City(await unpack(new Blob([readFileSync(new URL('../data/city.bin', import.meta.url))])));
const stopped = (x, z, r) => { let hit = city.indoors(x, z); city.solid(x, z, r, () => (hit = true), city.surface(x, z)); return hit; };

test('every way under a house is found, and a car gets through it from the street to the yard', () => {
  assert.equal(city.ways.length, PASSAGES.length);
  for (const w of city.ways) for (let t = -4; t <= w.l + 4; t += 0.5) {
    let free = false;
    for (let o = -1; o <= 1 && !free; o += 0.1) free = !stopped(w.x + w.dx * t - w.dz * o, w.z + w.dz * t + w.dx * o, w.narrow ? 0.45 : 1); // the narrow ones of The Lanes are for bikes
    assert.ok(free, `${w.name} ${t}`);
  }
});

test('each of the three vehicles rides through, both ways, without a knock', () => {
  for (const w of city.ways) for (const kind of w.narrow ? ['scooter', 'dirt'] : ['car', 'scooter', 'dirt']) for (const back of [0, 1]) {
    const car = new Car(city), s = back ? -1 : 1, t0 = back ? w.out + 3 : w.in - 3, along = () => ((car.x - w.x) * w.dx + (car.z - w.z) * w.dz - t0) * s;
    car.become(kind);
    car.put(w.x + w.dx * t0, w.z + w.dz * t0, Math.atan2(w.dx * s, -w.dz * s));
    for (let t = 0; t < 8 && along() < w.out - w.in + 5; t += 1 / 60) car.update(1 / 60, { gas: car.along < 5 ? 1 : 0 });
    assert.ok(along() >= w.out - w.in + 5, `${w.name} ${kind} ${back}: ${along().toFixed(1)} of ${(w.out - w.in + 5).toFixed(1)}`);
  }
});

test('beside the way the house still stands', () => {
  for (const w of city.ways) for (const s of [-1, 1]) { const t = (w.in + w.out) / 2, o = s * w.half; assert.ok(stopped(w.x + w.dx * t - w.dz * o, w.z + w.dz * t + w.dx * o, 0.4), `${w.name} ${s}`); }
});

test('the closed railway tunnel is no road through the gardens', () => {
  for (const [x, z] of [[2502, 560], [2465, 769], [2470, 250]]) assert.ok((city.road(x, z)?.d ?? 9) > -2 || city.names[city.roadName[city.road(x, z).road]] !== 'Kemp Town Branch Line');
  for (let r = 0; r < city.roadLen.length; r++) if (city.names[city.roadName[r]] === 'Kemp Town Branch Line') assert.ok(city.roadPts[city.roadAt[r] * 2] / city.unit < city.x0);
});

test('a wall is cut open where the way goes, and nowhere else', () => {
  const pen = { n: 0, p: [], m: [], c: [], v(x, y, z, a, b, c, col) { this.p.push(x, y, z), this.m.push(a * 127, b * 127, c * 127), this.c.push(...col), this.n++; } };
  const q = [[-5, 0, 0], [5, 0, 0], [5, 8, 0], [-5, 8, 0]];
  for (const j of [0, 1, 2, 0, 2, 3]) pen.v(...q[j], 0, 0, -1, [9, 9, 9]);
  const w = { x: 0, z: -1, dx: 0, dz: 1, in: 1, out: 6, half: 1.5, top: 3 };
  const run = { ...pen, set n(v) { if (v === 0) (this.p = []), (this.m = []), (this.c = []); this.k = v; }, get n() { return this.k ?? 6; } };
  cutWays(run, 0, [w], 0, 0);
  let area = 0;
  for (let i = 0; i < run.p.length; i += 9) area += Math.abs((run.p[i + 3] - run.p[i]) * (run.p[i + 7] - run.p[i + 1]) - (run.p[i + 6] - run.p[i]) * (run.p[i + 4] - run.p[i + 1])) / 2;
  assert.ok(Math.abs(area - (80 - 9)) < 0.01, `${area}`);
});
