// The fronts that a sweep along the streets has read, one by one: colour, windows, bays, door, how high. They come with the map
// (tools/fronts.py), a few numbers a house, and here they become the same kind of list that facing.js writes by hand. What is written
// by hand wins. No drawing in this file, so that the tests can read it.
import { straight } from './marineparade.js';
const DOORS = ['#ecebe5', '#e6dcc6', '#c2b9aa', '#a9adb0', '#7d8086', '#3a3f47', '#1f2226', '#50657f', '#9dbdd8', '#3a86bd', '#1f4a9c', '#79c4c6', '#2b8088', '#a9bf9f', '#3f8a55', '#2c4a38', '#e3cf86', '#dba92c', '#e0a870', '#d4622c', '#dfa9ac', '#c23f78', '#ab9ccb', '#50378c', '#a8282c', '#7b3a2b', '#7a5a3e', '#8f6a45', '#9b9184', '#9ccb45', '#c4ab88'];
const WHITE = '#ecebe5';
// the game's light makes colours deeper than a photograph does, blue ones above all, and its shade is blue: so a wall gets a lighter
// paint than was read, a blue one a softer paint and a yellow or red one a warmer paint
const soft = v => {
  const grey = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11, warm = v[0] - v[2], k = warm > 8 ? 0 : 0.24, lift = warm > 8 ? [44, 36, 26] : [38, 38, 38];
  return '#' + v.map((p, i) => Math.round(Math.min(240, 4 + (p * (1 - k) + grey * k) * 0.84 + lift[i])).toString(16).padStart(2, '0')).join('');
};
const hex = c => soft([(c >> 11) << 3, ((c >> 5) & 63) << 2, (c & 31) << 3]), DOOR = DOORS.map(d => soft([1, 3, 5].map(i => parseInt(d.slice(i, i + 2), 16))));

// what was read of building b, or null
export function front(C, b) {
  const m = C.frontMade?.[b];
  if (!C.frontHigh?.[b]) return null;
  const kind = 'kfcr'[m & 3], n = (m >> 2) & 7, up = (m >> 5) & 1, side = (m >> 6) & 3, floors = (m >> 8) & 7, brick = (m >> 11) & 1;
  return { kind, n, up, side, floors, brick, color: brick ? ['#96523f', '#cfa878'][C.frontWall[b]] : hex(C.frontWall[b]), attic: (m >> 12) & 1, gable: (m >> 13) & 1, flat: (m >> 14) & 1, shop: (m >> 15) & 1, balcony: C.frontDoor[b] >> 5, door: C.frontDoor[b] & 31 ? DOOR[(C.frontDoor[b] & 31) - 1] : null, high: C.frontHigh[b] / 4 };
}
// the same as house.js wants it. long: how long the front is. How far along is counted from the right, as you face it
export function spec(f, long, shop) {
  const o = { seat: 1, swept: 1, look: f.brick ? 'brick' : 'terrace', color: f.color, high: f.high, floors: f.floors, cols: 0, bays: [], wins: [], doors: [], bands: [] }, wide = long > (f.kind === 'c' || f.kind === 'r' ? 8.2 : 6.6), all = [...Array(f.floors).keys()], low = shop ? 1 : 0;
  // the window side of a narrow house, and its door on the other
  const at = wide ? (f.side === 2 ? 0.27 : 0.73) : f.side === 2 ? 0.37 : 0.63, far = wide ? 0.5 : f.side === 2 ? 1 - Math.min(0.2, 0.68 / long) : Math.min(0.2, 0.68 / long);
  if (f.flat) o.flat = 1;
  if (f.attic) o.attic = 1.7;
  if (f.kind === 'c' || f.kind === 'r') {
    const a = Math.max(low, f.up ? 1 : 0), e = Math.max(a + 1, f.up ? 2 : Math.min(f.n, f.floors));
    for (const x of wide ? [0.27, 0.73] : [at]) {
      o.bays.push([x, a, e, f.kind === 'r' ? 1 : 0]);
      for (const s of all) if (s >= low && (s < a || s >= e)) o.wins.push([x, s]);
    }
    if (wide || long > 5.4) for (const s of all) if (s) o.wins.push([wide ? 0.5 : f.side === 2 ? 0.82 : 0.18, s]);
    o.bands.push([f.floors - 0.05, WHITE, 0.13, 0.24]);
  } else if (f.kind === 'f' && f.n < 3 && f.floors < 3) {
    const two = f.n === 2 || wide;
    for (const s of all) if (s >= low) for (const x of two ? [0.26, 0.74] : [at]) if (s || wide || !two || x < 0.5) o.wins.push([x, s]);
  } else if (f.kind === 'f') {
    o.cols = Math.min(Math.max(f.n, Math.round(long / 3.4)), Math.max(1, Math.floor(long / 1.25)));
    // with a door the ground floor is laid out by hand: the door takes one column, windows the others
    const mine = f.side === 2 ? o.cols - 1 : 0;
    if (!shop && f.door && o.cols > 1 && o.cols < 9) for (let k = 0; k < o.cols; k++) k === mine ? o.doors.push([(k + 0.5) / o.cols, f.door]) : o.wins.push([(k + 0.5) / o.cols, 0]);
  }
  // a balcony goes round the bay, or all along a flat front. A gable stands on the bay, or is as wide as a flat front
  const w = Math.min(2.5, long * 0.56), bay = o.bays.filter(([, a, e]) => a < 2 && e > 1);
  if (f.balcony && f.floors > 1) bay.length ? (o.rails = bay.map(([x]) => [x, 1, Math.min(w + 0.7, long * (wide ? 0.46 : 0.7)), 1.3])) : (o.balcony = { rail: 1, out: 0.8 });
  if (f.gable && !f.attic) o.gables = o.bays.length ? o.bays.map(([x]) => [Math.max((w + 0.7) / 2 / long, Math.min(1 - (w + 0.7) / 2 / long, x)), w + 0.3, 1.5, WHITE, 0.75]) : [[0.5, long - 0.5, Math.min(2.8, long * 0.32), WHITE, 0.06]];
  if (!shop && (f.door || f.kind !== 'k') && !o.cols) o.doors.push([f.kind === 'f' && f.n === 2 && !wide ? 1 - Math.min(0.2, 0.68 / long) : far, f.door ?? DOOR[0]]);
  return o;
}
// gives each its height and kind. The walls between houses that were read are drawn, because the one next door may be lower
export function fronts(C) {
  if (!C.frontHigh) return;
  const u = 1 / C.unit, spot = b => [C.buildPts[C.buildAt[b] * 2] * u, C.buildPts[C.buildAt[b] * 2 + 1] * u], swept = new Set();
  for (let b = 0; b < C.buildLen.length; b++) {
    if (!C.frontHigh[b] || C.own.has(b) || C.byHand.has(b)) continue;
    const f = front(C, b), s = C.buildAt[b], e = C.buildAt[b + 1], party = [];
    let long = 0, sx = 0, sz = 0, all = 0, walls = 0;
    for (let i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s;
      if (C.wallSide[i] === 1) {
        const x = (C.buildPts[j * 2] - C.buildPts[i * 2]) * u, z = (C.buildPts[j * 2 + 1] - C.buildPts[i * 2 + 1]) * u, l = Math.hypot(x, z);
        (long = Math.max(long, l)), (sx += x), (sz += z), (all += l), walls++;
      }
      if (C.wallSide[i] === 2) party.push(i - s);
    }
    if (!long) continue;
    // an outline that follows its bay: the front is drawn straight and gets the bay that was read, as on Marine Parade
    const chord = Math.hypot(sx, sz);
    let flatly = null;
    if (walls > 1 && chord > long * 1.25 && chord > all * 0.75) {
      const at = i => [C.buildPts[(s + i) * 2] * u, C.buildPts[(s + i) * 2 + 1] * u], keep = straight(Array.from({ length: e - s }, (_, i) => at(i)), Math.atan2(sz, sx));
      const [p, q] = [at(keep[0]), at(keep[1])], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (keep.length > 3 && l > chord * 0.8 && l < chord * 1.2) (long = l), (party.length = 0), (flatly = { keep, sides: keep.map((k, j) => { const v = j ? C.wallSide[s + k] : 1; if (v === 2) party.push(j); return v === 2 ? 0 : v; }) });
    }
    // a shop stays one if it was seen to be one, or has a name on the map
    const shop = f.shop || (C.buildLook[b] & 32 && (C.signsOn.get(b) || []).some(q => q[4]));
    const o = { ...spec(f, long, shop), party, ...flatly };
    C.own.set(b, o), (C.buildTall[b] = Math.round(o.high * 2)), (C.buildLook[b] = (C.buildLook[b] & 16) | C.looks.indexOf(o.look) | (shop ? 32 : 0));
    const [x, z] = spot(b), i = Math.round(x / 16), j = Math.round(z / 16);
    for (const v of [-1, 0, 1]) for (const w of [-1, 0, 1]) swept.add((i + v) * 4096 + j + w);
  }
  // the neighbours that nobody has read show their side walls too
  for (let b = 0; b < C.buildLen.length; b++) {
    const [x, z] = spot(b);
    if (C.own.has(b) || C.byHand.has(b) || !swept.has(Math.round(x / 16) * 4096 + Math.round(z / 16))) continue;
    for (let i = C.buildAt[b]; i < C.buildAt[b + 1]; i++) if (C.wallSide[i] === 2) C.wallSide[i] = 0;
  }
}
