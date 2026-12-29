// The fronts along King's Road and Grand Junction Road, from the i360 to the pier, worked out one by one from photographs of August 2024.
// The five biggest are drawn by hand in hotels.js. No drawing in this file, so that the tests can read it.
import { front } from './steinefronts.js';

const WHITE = '#f3f1ea', CREAM = '#f0e5c8', PINK = '#ead9c6', TILES = '#2b2b2e', TRIM = '#ecebe5', BLACK = '#26282b', GREY = '#5f6b75', BLUE = '#1f4fa8', RED = '#c03a34';
const shop = (name, paint, ink = TRIM, more) => ({ shop: { name, paint, ink, ...more } });
// a small balcony on each of these storeys: how far along (from the right), how wide
const rails = (f, w, ...storeys) => storeys.map(s => [f, s, w, 0.9]);
// each: the middle of its wall on the street, how high, storeys, colour, the front from left to right as in steinefronts.js, and the rest.
// sides: more walls that can be seen from the road, by their number in the outline, written the same way
export const KINGS = [
  [480.9, 1026.3, 24, 9, '#d6c6a4', '', { ribbon: 1, calm: 1, flat: 1, bands: 9 }],
  [496.6, 1030.6, 18, 6, WHITE, '-w', { flat: 1, rails: rails(0.35, 3.2, 1, 2, 3, 4, 5) }],
  [502.2, 1032.1, 16, 5, WHITE, '', { ribbon: 1, calm: 1, flat: 1, bands: 5, rails: rails(0.5, 5, 3, 4) }],
  [507.8, 1033.6, 17, 5, CREAM, 'r', { balcony: { rail: 1 }, bands: 2 }],
  [518.9, 1036.6, 17, 5, CREAM, 'rcc', { balcony: { rail: 1 }, bands: 2 }],
  [530.2, 1039.6, 14.5, 4, CREAM, 'www', { ...shop('Fish & Chips', '#f1eee6', RED), rails: rails(0.5, 3.4, 1, 2, 3), sides: { 2: 'w-w-w-w' } }],
  [878, 1155.3, 21.5, 6, WHITE, 'cwcw', { up: 1, lower: [1, '#b4b8ba'], bands: 6, door: BLUE, flat: 1, gables: [[0.55, 5.4, 3.2, TRIM, 0.2]], rails: [...rails(0.4, 3, 2, 3)], text: [['HARBOUR HOTEL', 0.62, 3.75, 0.42, '#4d5a66', 0.6]], sides: { 1: 'w-c-w-c-w' } }],
  [891.5, 1158.3, 18, 5, WHITE, 'cccc', { ...shop('Harbar Kitchen', '#5b7386'), flat: 1 }],
  [901.3, 1160.3, 14, 4, WHITE, 'c', shop('Bar', '#5b7386')],
  [906, 1161.4, 14.5, 4, CREAM, 'c', shop('Fancy That', '#24519c', TRIM, { awning: '#1d4ea6' })],
  [910.6, 1162.5, 15, 4, CREAM, 'ww', { ...shop('Primal', BLACK), rails: rails(0.5, 3, 1, 2) }],
  [916, 1163.7, 16.5, 5, CREAM, 'c', shop('Brighton Rock', RED, TRIM, { awning: '#b8342f' })],
  [921.9, 1165.1, 16.5, 5, CREAM, 'c', shop('S.V. News', RED)],
  [938.4, 1168.9, 20.5, 7, '#eadfc3', 'cwwwdwwwc', { bands: 7, flat: 1, sides: { 2: 'cwwc', 3: 'w' } }],
  [971.3, 1173.2, 17, 5, CREAM, 'c', { ...shop('Malika', BLACK, '#e6d6a4'), flat: 1 }],
  [978.8, 1175.5, 14, 4, WHITE, 'c-c', { ...shop('Restaurant & Cafe', BLACK, '#e6d6a4'), slabs: [[0, 1, 14, 14.5, 0.12, '#2b2b2e']] }],
  [988.7, 1179, 16.5, 5, WHITE, 'wwww', { ...shop('Burger King', '#f1eee8', '#c8322b'), bands: 4, flat: 1, slabs: [0.125, 0.375, 0.625, 0.875].map(f => [f - 0.09, f + 0.09, 6.45, 6.65, 0.22]) }],
  [996.1, 1182.6, 16, 5, TILES, 'c', { ...shop('Burger King', '#f1eee8', '#c8322b'), bays: WHITE }],
  [1001.4, 1184.3, 16, 5, WHITE, 'c', { ...shop('Sea View', '#2c6f9e', TRIM, { awning: '#2f6fc0' }), quoins: 1 }],
  [1008.1, 1187.5, 16.5, 5, CREAM, 'cwc', shop('King of Rock', '#b8406a', TRIM, { awning: '#1f59b8' })],
  [1019.3, 1189.2, 16.5, 5, CREAM, 'wcw', { ...shop('Fish & Chips', BLUE, TRIM, { awning: '#2350b0' }), quoins: 1, bands: 5, flat: 1, gables: [[0.5, 3, 1.5, TRIM, 0.15]] }],
  [1050.3, 1188.5, 14.8, 4, PINK, 'cwwdwwcwc', { porch: 1, bands: 4, flat: 1 }],
  [1072.5, 1194.3, 18, 6, CREAM, 'cwdwc', { bands: 6, flat: 1, door: BLACK }],
  [1086.4, 1197.8, 21, 7, '#f1ece0', 'wwww', { flat: 1, bands: 2, rails: [0.375, 0.625, 0.875].flatMap(f => rails(f, 2.5, 2, 3, 4, 5)), slabs: [[0.06, 0.94, 20.9, 22, 0.1]], text: [['OLD SHIP HOTEL', 0.5, 21.45, 0.8, '#57503f', 0.8, 0.13]] }],
  [1194, 1226, 12.5, 4, CREAM, 'cc', { ...shop('Star & Garter', '#e9ddc0', '#8a6d2c'), bays: '#dfe3cf', flat: 1 }],
  [1203.8, 1226.8, 14.5, 4, CREAM, 'cwc', shop('Seaside Kebab', '#c84a34')],
  [1214, 1227.7, 14, 4, WHITE, 'cwd', { rail: 1 }],
  [1222.5, 1228.4, 14, 4, CREAM, 'cc', shop('', '#4a5560')],
  [1228.6, 1229.4, 14.5, 4, WHITE, 'c', shop('Lipstick & Gunpowder', BLACK)],
  [1243.4, 1228.3, 12.5, 4, WHITE, 'c', shop('The Bok Shop', '#31353a')],
  [1236.1, 1266.6, 24, 7, CREAM, 'ccdccc', { up: 1, lower: [1, WHITE], bands: 7, flat: 1, porch: 1, slabs: [[0.03, 0.97, 16.9, 18.1, 0.8]], text: [['QUEENS', 0.7, 17.5, 0.85, '#4c4436', 0.3, 0.83], ['HOTEL', 0.28, 17.5, 0.85, '#4c4436', 0.3, 0.83]], sides: { 3: 'wwwww', 4: 'wwwww', 12: 'w', 13: 'ww', 14: 'w', 15: 'ww', 16: 'ww', 18: 'w', 19: 'ww', 20: 'cwc' } }],
  [1278, 1279, 18, 5, '#efdfb2', 'www-w', { ...shop('media group', '#77828b'), flat: 1, bands: 5, rails: [...rails(0.9, 1.9, 2), ...rails(0.5, 2, 3)], sides: { 1: 'w', 2: 'w', 3: 'w', 4: 'wwwwww' } }],
  [1298.1, 1273.8, 21.5, 6, '#efede6', '', { flat: 1, bands: 1, glass: [[0.1, 0.9, 0.5, 3.6, 6, 1, '#2c2e31'], ...[0.41, 0.5, 0.59].flatMap(f => [[f - 0.03, f + 0.03, 6.6, 9.4, 1, 2, '#3b3f42'], [f - 0.03, f + 0.03, 10.4, 14.4, 1, 3, '#3b3f42'], [f - 0.03, f + 0.03, 15.4, 17, 1, 1, '#3b3f42']]), ...[0.1, 0.9].flatMap(f => [[f - 0.025, f + 0.025, 6.8, 9, 1, 2, '#3b3f42'], [f - 0.025, f + 0.025, 11, 14.4, 1, 3, '#3b3f42'], [f - 0.025, f + 0.025, 15.4, 17, 1, 1, '#3b3f42']])], slabs: [[0.18, 0.82, 4, 5.4, 1.5, '#f4f2ec'], [0.18, 0.82, 3.86, 4, 1.56, '#3b3f42'], [0.18, 0.82, 5.4, 5.52, 1.56, '#3b3f42'], ...[0.03, 0.17, 0.3, 0.355, 0.455, 0.545, 0.645, 0.7, 0.83, 0.97].map(f => [f - 0.012, f + 0.012, 5.6, 18.6, 0.14]), [0.3, 0.7, 21.5, 22.4, 0.1], [0.42, 0.58, 22.4, 23, 0.1]], text: [['PIER NINE', 0.5, 4.95, 0.62, '#3b3f42', 0.5, 1.53], ['CASINO', 0.5, 4.3, 0.34, '#3b3f42', 0.3, 1.53], ['PIER NINE', 0.5, 19.6, 0.75, '#8d8678', 0.5]] }],
  [1306.4, 1273.1, 19.5, 6, CREAM, 'w', { flat: 1, lower: [1, WHITE], bands: 6, balcony: { rail: 1 }, sides: { 10: 'ww', 9: 'ww', 8: 'ww', 7: 'w', 6: 'w', 5: 'w-w-w', 4: 'www' }, text: [['HOSTEL', 0.5, 12.2, 0.4, '#b06a48', 0.6]] }],
  [1380.5, 1271.7, 18, 5, CREAM, 'wwwwdwwww', { flat: 1, bands: 5, porch: 1, balcony: { rail: 1 }, sides: { 22: 'cc', 20: 'ww', 19: 'ww', 18: 'www', 17: 'w' } }],
];
export function kingsRoad(C) {
  const u = 1 / C.unit, left = KINGS.slice(), B = C.buildPts;
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s, at = k => [B[(s + (k % n)) * 2] * u, B[(s + (k % n)) * 2 + 1] * u], [x0, z0] = at(0), had = C.own.get(b);
    if (x0 < 440 || x0 > 1430 || z0 < 980 || z0 > 1300 || C.byHand.has(b)) continue;
    let i = -1, main = -1;
    for (let k = 0; k < n && i < 0; k++) { const p = at(k), q = at(k + 1); (i = left.findIndex(r => Math.hypot(r[0] - (p[0] + q[0]) / 2, r[1] - (p[1] + q[1]) / 2) < 0.6)), (main = k); }
    if (i < 0) continue;
    const r = left.splice(i, 1)[0], { sides = {}, ...more } = r[6], long = k => Math.hypot(at(k + 1)[0] - at(k)[0], at(k + 1)[1] - at(k)[1]), party = [];
    for (let k = 0; k < n; k++) if (C.wallSide[s + k] === 2) sides[k] || k === main || party.push(k), (C.wallSide[s + k] = 0);
    const o = { ...front([...r.slice(0, 6), more], long(main)), swept: had?.swept ?? 4, main, party };
    for (const [k, units] of Object.entries(sides)) {
      const { cols, bays, wins, bands } = front([...r.slice(0, 5), units, { bands: more.bands, ...(more.shop && { shop: more.shop }) }], long(+k));
      ((o.walls ??= {})[k] = { cols, bays, wins, bands, doors: [], rails: [], ...(more.balcony && { balcony: more.balcony }), ...(more.shop && { shops: [{ ...more.shop, name: '' }] }) }), (C.wallSide[s + +k] = 1);
    }
    C.wallSide[s + main] = 1;
    if (o.shop) o.shops = [o.shop];
    C.own.set(b, o), (C.buildTall[b] = Math.round(o.high * 2)), (C.buildLook[b] = (C.buildLook[b] & 16) | C.looks.indexOf(o.look) | (o.shop ? 32 : 0));
    // its names come from here: those of the map stay only on its other sides
    C.signsOn.set(b, (C.signsOn.get(b) || []).filter(q => q[1] !== main && o.shop && !o.walls?.[q[1]]));
    for (const t of [o.shop?.name, ...(o.text || []).map(q => q[0])]) if (t) C.signs.push([b, main, 50, 1, t]);
  }
  return left;
}
