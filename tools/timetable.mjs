// Finds starting times for the trains, so that no two of them are ever in the same place, and writes them into game/rail.js.
// Run it after tools/railway.py, or after a change to how trains drive:  node tools/timetable.mjs
import { readFileSync as read, writeFileSync as write } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { ROUND, Trains, COACH } from '../game/rail.js';

const file = f => new URL('../' + f, import.meta.url), city = new City(await unpack(new Blob([read(file('data/city.bin'))])), await unpack(new Blob([read(file('data/railway.bin'))])));
// what runs in a quarter of an hour, and about when each would like to start: way, coaches, seconds in Brighton
const WANT = [['north 4', 8, 150, 0], ['north 5', 12, 170, 225], ['north 3', 8, 150, 450], ['north 6', 12, 170, 675], ['west 1', 4, 130, 60], ['west 2', 4, 130, 360], ['west 1', 4, 130, 660],
  ['east 7', 4, 130, 120], ['east 8', 4, 130, 420], ['east 7', 4, 130, 720], ['spur west', 4, 0, 330], ['spur north', 4, 0, 780]];
const STEP = 2, CLOSE = 2.75, base = new Trains(city.rail, []), line = n => city.rail.lines.find(l => l.name === n), o = [0, 0, 0];
// everywhere a trip is, by the second of the round: points every 5 m along the train
const trace = trip => {
  const out = Array.from({ length: ROUND / STEP }, () => []), T = new Trains(city.rail, []);
  T.trips = [{ ...trip, start: 0 }];
  for (let i = 0; i < out.length; i++) for (const t of T.when(i * STEP)) { const l = []; for (let s = t.s - t.coaches * COACH - 6; s <= t.s + 6; s += 5) t.line.spot(s, o), l.push([o[0], o[2]]); out[i].push(l); }
  return out;
};
const boxed = l => l.map(p => ({ p, x0: Math.min(...p.map(q => q[0])), x1: Math.max(...p.map(q => q[0])), z0: Math.min(...p.map(q => q[1])), z1: Math.max(...p.map(q => q[1])) }));
const meet = (a, b) => !(a.x0 > b.x1 + 3 || b.x0 > a.x1 + 3 || a.z0 > b.z1 + 3 || b.z0 > a.z1 + 3) && a.p.some(p => b.p.some(q => Math.abs(p[0] - q[0]) < CLOSE && Math.abs(p[1] - q[1]) < CLOSE && Math.hypot(p[0] - q[0], p[1] - q[1]) < CLOSE));
const N = ROUND / STEP, clash = (a, sa, b, sb) => { for (let i = 0; i < N; i++) for (const p of a[(i - sa + 2 * N) % N]) for (const q of b[(i - sb + 2 * N) % N]) if (meet(p, q)) return true; return false; };
const T = WANT.map(([way, coaches, stay], n) => trace(base.trip(line, way, coaches, stay, 0, n)).map(boxed)), at = [];
for (let n = 0; n < WANT.length; n++) {
  let k = 0;
  for (; k < N; k++) { const s = ((Math.round(WANT[n][3] / STEP) + (k % 2 ? 1 : -1) * Math.ceil(k / 2)) % N + N) % N; if (!at.some((q, m) => clash(T[n], s, T[m], q))) { at[n] = s; break; } }
  if (at[n] === undefined) throw new Error('no time for ' + WANT[n]);
  console.log(WANT[n][0], WANT[n][1], 'coaches, wanted', WANT[n][3], 'starts', at[n] * STEP);
}
const plan = WANT.map(([w, c, s], n) => [w, c, s, at[n] * STEP]), src = read(file('game/rail.js'), 'utf8');
write(file('game/rail.js'), src.replace(/\/\* plan \*\/.*?\/\* end \*\//, `/* plan */${JSON.stringify(plan)}/* end */`));
