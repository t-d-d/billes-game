// The houses and shops that look at The Level across its streets: what each front is like, worked out by eye from photographs. None of
// them is used as a picture here. The outlines come from OpenStreetMap; this says how high a house is, its colours, its bays and
// balconies. house.js draws them. No drawing in this file, so that the tests can read it.
//
// A house is found by the middle of its outline. high: metres to the eaves. floors. cols: windows side by side, 0 for a plain wall.
// bays: [how far along from the right, as you face it; first storey; last storey; 1 if round]. doors: [along, colour]. wins: [along, storey]
// bands: [storey line, colour, how high, how far out]. lower: [storeys, their colour]. slim: the outline itself has the bay in it
import { HOUSES } from './crescentdata.js';
const WHITE = '#ecebe5', CREAM = '#efe8d6', GREIGE = '#bdb9af', GREY = '#8d8c83', INK = '#24262a', LIME = '#cfd7ba', STUCCO = '#e9e2d0', TAN = '#b5a686', RED = '#a8282c', NIGHT = '#1f2124', TILED = '#7d6655', TERRA = '#cf9870';
const dark = { paint: NIGHT, ink: '#efece2', awning: null }, balcony = { rail: 1 }, hood = { rail: 1, hood: '#5d6f68' }, black = { rail: 1, hood: INK };
const villa = { look: 'cream', color: LIME, high: 6.6, floors: 2, roof: '#5f6266' }, terrace = { look: 'cream', color: CREAM, high: 8, floors: 2, cols: 3, balcony, attic: 1.5, bands: [[1.72, CREAM, 0.16, 0.16], [2, CREAM, 0.3, 0.4]], doors: [[0.86, INK]] };
const tall = { look: 'cream', color: STUCCO, high: 12.6, floors: 4, cols: 1, flat: 1, balcony: black, bands: [[3.05, STUCCO, 0.16, 0.2], [4, STUCCO, 0.28, 0.35]], doors: [[0.84, INK]] };
const bowed = { look: 'cream', plain: 1, color: TAN, high: 11, floors: 3, flat: 1, lower: [1, STUCCO], bands: [[1, STUCCO, 0.22, 0.14], [2, STUCCO, 0.12, 0.08], [3, STUCCO, 0.5, 0.25]] };

export const FACING = [
  // Ditchling Road, from Viaduct Road down to Francis Street
  [1580, -58, { color: WHITE, high: 6.4, floors: 2, cols: 2, roof: '#8a4a38', shop: { paint: '#2a2421', ink: '#e9d9b0', awning: null } }],
  [1580, -53, { color: WHITE, high: 6.4, floors: 2, cols: 0, bays: [[0.4, 1, 2]], wins: [[0.85, 1]], roof: TILED, shop: { ...dark } }],
  [1580, -46, { color: WHITE, high: 6.4, floors: 2, cols: 0, bays: [[0.4, 1, 2]], wins: [[0.82, 1]], roof: TILED, shop: { ...dark, ink: '#c9a54a' } }],
  [1580, -40, { color: WHITE, high: 6, floors: 2, cols: 1, roof: TILED, doors: [[0.12, RED]] }],
  [1581, -28, { color: WHITE, high: 7.4, floors: 2, cols: 0, flat: 1, bands: [[2, WHITE, 0.25, 0.12]], panel: [0.5, '#36428c'], shop: { paint: '#e4e0d4', ink: INK, awning: null } }],
  [1578, -25, { color: '#aaa8b1', high: 6.9, floors: 2, cols: 0, bays: [[0.42, 1, 2]], roof: TILED, shop: { paint: '#d9623c', ink: '#f6e7c8', awning: null } }],
  [1580, -20, { color: '#96939a', high: 6.9, floors: 2, cols: 2, roof: '#4c5056', attic: 1.7, shop: { paint: '#d9623c', ink: '#f6e7c8', awning: null } }],
  [1581, -17, { color: GREIGE, high: 7.4, floors: 2, cols: 0, flat: 1, bays: [[0.34, 0, 2]], wins: [[0.8, 1]], doors: [[0.8, RED]], bands: [[1.92, '#50545b', 0.6, 0.22]] }],
  [1581, -11, { color: GREIGE, high: 7.4, floors: 2, cols: 0, flat: 1, bays: [[0.34, 0, 2]], wins: [[0.8, 1]], doors: [[0.8, RED]], bands: [[1.92, '#50545b', 0.6, 0.22]] }],
  [1580, -7, { color: GREIGE, high: 7.6, floors: 2, cols: 0, attic: 2.5, bays: [[0.5, 0, 2]], bands: [[1.92, '#50545b', 0.6, 0.3]] }],
  // from the blue pub to Kingswood's corner
  [1574, 20, { color: GREY, high: 9, floors: 3, cols: 0, flat: 1, bays: [[0.62, 0, 3]], doors: [[0.13, INK]], bands: [[2.95, GREY, 0.3, 0.18]] }],
  [1573, 25, { color: GREY, high: 8.2, floors: 3, cols: 0, bays: [[0.6, 0, 3, 1]], doors: [[0.13, INK]], roof: TILED }],
  [1575, 30, { color: WHITE, high: 9.2, floors: 3, cols: 0, flat: 1, slim: 1, bands: [[2.95, WHITE, 0.25, 0.12]] }],
  [1571, 34, { color: WHITE, high: 9.2, floors: 3, cols: 0, flat: 1, bays: [[0.62, 0, 3]], doors: [[0.13, '#dcdad2']], bands: [[2.95, WHITE, 0.25, 0.12]] }],
  [1566, 41, { look: 'brick', color: '#96432f', high: 11, floors: 3, cols: 4, flat: 1, balcony, bands: [[2, '#efe9dc', 0.14, 0.1], [2.9, '#efe9dc', 0.2, 0.16]], only: 1, shop: { paint: '#b0252a', ink: '#f3e6cc', awning: null } }],
  [1571, 48, { color: '#cac2b3', high: 8.6, floors: 3, cols: 0, bays: [[0.45, 1, 3]], roof: TILED, shop: { ...dark } }],
  [1566, 54, { color: WHITE, high: 8.6, floors: 3, cols: 0, bays: [[0.55, 1, 3, 1]], shop: { paint: '#efeee9', ink: '#1f2328', awning: null } }],
  [0, 67, { near: [1574, 67], look: 'terrace', color: '#e6e5df', high: 13.2, floors: 4, cols: 5, flat: 1, boxes: [[0.1, 0.38, 1, 3], [0.62, 0.9, 1, 3]], bands: [[1, '#6b737b', 0.25, 0.12], [3.95, '#6b737b', 0.3, 0.4]], shop: { paint: '#2d3237', ink: '#efece2', awning: null } }],
  [1565, 86, { color: WHITE, high: 8.4, floors: 3, cols: 0, bays: [[0.5, 1, 3]], shop: { ...dark } }],
  [1565, 90, { color: '#cfc6b5', high: 6, floors: 2, cols: 0, attic: 1.8, bays: [[0.36, 0, 2]], doors: [[0.84, '#2f6f86']] }],
  [1562, 95, { color: '#c4bcb1', high: 8.6, floors: 3, cols: 0, bays: [[0.5, 1, 3, 1]], shop: { paint: '#2b2036', ink: '#c9d65a', awning: null } }],
  [1562, 100, { color: STUCCO, high: 8.4, floors: 3, cols: 0, bays: [[0.4, 0, 3, 1]], doors: [[0.86, '#dcdad2']] }],
  // the white row with the long balcony
  [1561, 108, { color: WHITE, high: 10.6, floors: 3, cols: 0, bays: [[0.38, 0, 2]], wins: [[0.38, 2]], doors: [[0.85, '#e4e2da']] }],
  [1560, 112, { color: WHITE, high: 10.6, floors: 3, cols: 0, bays: [[0.62, 0, 2]], wins: [[0.62, 2]], doors: [[0.15, '#e4e2da']] }],
  [1558, 115, { color: WHITE, high: 9.7, floors: 3, cols: 1, balcony, doors: [[0.86, '#2d6a4a']] }],
  [1559, 120, { color: WHITE, high: 9.7, floors: 3, cols: 1, balcony: hood, doors: [[0.86, INK]] }],
  [1558, 125, { color: WHITE, high: 9.7, floors: 3, cols: 1, balcony: hood, pediment: 7.6, doors: [[0.14, '#26357c']] }],
  [1558, 129, { color: WHITE, high: 9.7, floors: 3, cols: 1, balcony, doors: [[0.14, RED]] }],
  [1557, 134, { color: WHITE, high: 8.2, floors: 3, cols: 1, balcony: black, doors: [[0.86, RED]] }],
  [1559, 138, { color: WHITE, high: 7.8, floors: 3, cols: 0, slim: 1 }],
  [1557, 143, { color: WHITE, high: 7.8, floors: 3, cols: 0, bays: [[0.45, 0, 2]], wins: [[0.45, 2]], doors: [[0.86, '#2550b0']] }],
  [1557, 165, { look: 'cream', color: WHITE, high: 12, floors: 4, cols: 4, flat: 1, bays: [[0.3, 0, 4, 1]], bands: [[4, WHITE, 0.2, 0.2]] }],
  // Richmond Terrace: pale green villas, the round-fronted house, the cream row
  [1765, 81, { ...villa, cols: 3, bays: [[0.2, 0, 1], [0.8, 0, 1]], doors: [[0.5, INK]] }],
  [0, 0, { near: [1766, 69], ...villa, cols: 2 }],
  [0, 0, { near: [1771, 64], ...villa, cols: 2 }],
  [1750, 95, { look: 'cream', color: '#efece2', high: 13, floors: 4, flat: 1, bands: [[1, '#efece2', 0.18, 0.12], [4, '#efece2', 0.35, 0.35]] }],
  [1747, 102, { ...terrace, color: '#ead9a9', balcony: null, bands: [[1.72, '#ead9a9', 0.16, 0.16], [2, '#ead9a9', 0.3, 0.4]] }],
  [1742, 107, terrace], [1738, 113, terrace], [1733, 118, terrace],
  // the old Municipal Technical College: red brick over pale terracotta, with a tower in the middle
  [1738, 152, { look: 'brick', color: '#9f4a35', high: 14.6, floors: 4, cols: 16, flat: 1, lower: [2, TERRA], bands: [[1, TERRA, 0.2, 0.14], [2, TERRA, 0.35, 0.3], [3, TERRA, 0.14, 0.08], [3.85, TERRA, 0.5, 0.4]], tower: [0.5, 9, 7.5], wings: [[0.36, 5], [0.64, 5]], trim: TERRA }],
  [1690, 172, { look: 'cream', color: CREAM, high: 8.2, floors: 2, cols: 3, flat: 1, piers: 4, bands: [[1.82, CREAM, 0.5, 0.4]] }],
  // St Peter's Place
  [1683, 177, tall], [1680, 181, { ...tall, cols: 2 }], [1676, 185, tall],
  [1671, 190, bowed], [1666, 197, bowed], [1659, 205, bowed], [1656, 211, bowed],
  [1628, 241, { look: 'works', color: '#b5b1a7', high: 16, floors: 5, flat: 1, ribbon: 1, bands: [[5, '#b5b1a7', 0.4, 0.15]], shop: { paint: '#2b2d30', ink: '#efece2', awning: null } }],
  ...HOUSES,
];

// The long flint wall along Richmond Terrace, from the lodge to the bend: panels of dark flints in frames of pale brick
export const FLINT = [[1778, 47], [1820, -2], [1833, -17], [1850, -35], [1867, -51]];
// trees behind it: how far along and how far in
export const SCREEN = Array.from({ length: 18 }, (_, i) => [9 + i * 5.9 + ((i * 7) % 5) * 0.5, 2.6 + ((i * 11) % 7) * 0.8]);
export function behind(s, o) {
  for (let i = 0; i + 1 < FLINT.length; i++) {
    const [a, b] = [FLINT[i], FLINT[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    if (s <= l || i + 2 === FLINT.length) return [a[0] + d[0] * s - d[1] * o, a[1] + d[1] * s + d[0] * o];
    s -= l;
  }
}

// finds them on the map and gives each its height and kind. Their side walls are all drawn, because the ones next door are not as high
export function facing(C) {
  const u = 1 / C.unit, own = new Map(), left = FACING.map(([x, z, f]) => [f.near ?? [x, z], f]);
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], e = C.buildAt[b + 1], x0 = C.buildPts[s * 2] * u, z0 = C.buildPts[s * 2 + 1] * u;
    if (x0 < 1500 || x0 > 1910 || z0 < -80 || z0 > 280 || C.byHand.has(b)) continue;
    let x = 0, z = 0;
    for (let i = s; i < e; i++) x += (C.buildPts[i * 2] * u) / (e - s), z += (C.buildPts[i * 2 + 1] * u) / (e - s);
    // the middle of a front was easier to read off for some
    const front = [];
    for (let i = s; i < e; i++) if (C.wallSide[i] === 1) { const j = i + 1 < e ? i + 1 : s; front.push([((C.buildPts[i * 2] + C.buildPts[j * 2]) * u) / 2, ((C.buildPts[i * 2 + 1] + C.buildPts[j * 2 + 1]) * u) / 2]); }
    const i = left.findIndex(([[X, Z], f]) => (f.near ? front.some(q => Math.hypot(q[0] - X, q[1] - Z) < 1) : Math.hypot(x - X, z - Z) < 1.3));
    if (i < 0) continue;
    const f = left.splice(i, 1)[0][1];
    // which of its walls stand against next door
    own.set(b, { ...f, party: Array.from({ length: e - s }, (_, k) => k).filter(k => C.wallSide[s + k] === 2) }), (C.buildTall[b] = Math.round(f.high * 2));
    if (f.look) C.buildLook[b] = (C.buildLook[b] & ~15) | C.looks.indexOf(f.look);
    if (f.shop) C.buildLook[b] |= 32;
    if (f.only) C.signsOn.set(b, (C.signsOn.get(b) || []).filter(q => !/grub/i.test(q[4])));
    for (let k = s; k < e; k++) if (C.wallSide[k] === 2) C.wallSide[k] = 0;
  }
  C.own = own;
  return left;
}
// which of the map's lines is the flint wall
export function flint(C) {
  const u = 1 / C.unit;
  for (let l = 0; l < C.lineLen.length; l++) for (let i = C.lineAt[l]; i < C.lineAt[l + 1]; i++) if (Math.hypot(C.linePts[i * 2] * u - 1820, C.linePts[i * 2 + 1] * u + 2) < 1.5) return l;
  return -1;
}
