// The fronts round Queen's Park, worked out one by one from photographs of 2015 to 2024: West Drive, South Avenue, East Drive, North Drive,
// Queens Park Terrace, and the streets of flats and small houses behind North Drive. None of the photographs is used as a picture here, and no
// logos are drawn. Where trees or scaffolding hid a front it is like its neighbours. No drawing in this file, so that the tests can read it.
import { placeRound } from './parkroads.js';

const WHITE = '#f3f1ea', CREAM = '#efe4ca', BRICK = '#96523f', TILE = '#7d4635', SLATE = '#4b4d53', RUST = '#a8603f', INK = '#26282b';
// Each style gives colour, storeys and so on for one house. Along a front everything is a share counted from the right as you face it (see
// parkroads.js). back: the bay is on the right and the door on the left
const side = back => (back ? 0.29 : 0.71), span = (f, w) => [Math.max(0.01, f - w), Math.min(0.99, f + w)];
// half of a pair of Edwardian villas: a wide bay under a gable with white boards, and a white balcony over the door
const PAIR = (back, { fill = '#a98a70', ...more } = {}, color = BRICK) => { const f = side(back), g = 1 - f; return [6.4, 2, color, back ? 'dc' : 'cd', { bays: BRICK, gables: [[f, 4, 2.5, WHITE, 0.6, fill]], slabs: [0, -0.13, 0.13].map(o => [f + o - 0.008, f + o + 0.008, 6.6, o ? 7.5 : 8.5, 0.63, WHITE]), decks: [[...span(g, 0.23), 3.15, 0.95, WHITE]], bands: 2, roof: TILE, ...more }]; };
// half of a pair with a glazed white balcony on two storeys, and a flat red end
const GLASSED = back => { const s = (a, b) => (back ? [1 - b, 1 - a] : [a, b]); return [6.4, 2, BRICK, '', { glass: [[...s(0.4, 0.96), 4.5, 6, 8, 2, WHITE, 0.55], [...s(0.45, 0.72), 0.8, 2.4, 4, 2], [...s(0.09, 0.26), 4.1, 5.7, 2, 2], [...s(0.09, 0.26), 1, 2.6, 2, 2]], slabs: [[...s(0.36, 0.99), 3, 4.4, 0.6, WHITE], [...s(0.36, 0.99), 6.05, 6.35, 0.6, WHITE], [...s(0.8, 0.92), 0.1, 2.3, 0.04, '#4a5f4c'], [...s(0, 0.33), 6.3, 7, 0.1, WHITE]], roof: '#8a5a40' }]; };
// about 1930: white above and brick below, a bay hung with red tiles, and a window all along the roof
const HUNG = (back, more) => { const f = side(back); return [5.6, 2, WHITE, back ? 'dc' : 'cd', { lower: [1, BRICK], bays: RUST, attic: 2, roof: TILE, slabs: [[...span(f, 0.24), 5.9, 7.4, 0.3, RUST]], glass: [[...span(f, 0.2), 6.3, 7.2, 5, 1, WHITE, 0.33]], ...more }]; };
const COTTAGE = back => { const f = side(back), g = 1 - f; return [5.4, 2, '#eee8da', back ? 'dw' : 'wd', { lower: [1, BRICK], gables: [[f, 3.8, 2.3, WHITE, 0.25, '#f1ede2']], slabs: [[0, 1, 2.6, 2.75, 0.06, '#b0563f']], decks: [[...span(g, 0.2), 2.75, 0.6, WHITE]], roof: '#a5603f' }]; };
const VERANDA = back => { const f = back ? 0.26 : 0.74, g = 1 - f; return [6.2, 2, WHITE, back ? 'dw' : 'wd', { gables: [[f, 3.8, 2.4, WHITE, 0.3, WHITE]], glass: [[...span(f, 0.2), 3.8, 5.5, 5, 2, WHITE, 0.3]], decks: [[...span(g, 0.24), 3.1, 1.1, WHITE]], slabs: [[...span(g, 0.24), 2.8, 3.05, 1.1, WHITE]], hip: 1, roof: '#6d5038' }]; };
// a tall white head with a cut gable that stands out towards the road
const PROW = (low, high = WHITE) => [6.6, 2, high, '', { lower: [1, low], gables: [[0.5, 5.4, 1.7, WHITE, 0.5, high]], glass: [[0.24, 0.76, 0.9, 2.7, 6, 2, WHITE, 0.12], [0.24, 0.76, 4.1, 5.8, 6, 2, WHITE, 0.12]], bands: 2, roof: '#7a4d33' }];
const ARCHED = back => { const f = side(back), g = 1 - f; return [6.4, 2, BRICK, back ? 'dc' : 'cd', { bays: BRICK, gables: [[f, 4.2, 2.3, WHITE, 0.85, RUST]], arches: [[g, 2.45, 0.6]], bands: 2, door: INK, roof: '#5f4436' }]; };
// about 1935: pebbles on the walls, a bay hung with tiles, a balcony, and doors for a car under it
const DASHED = (back, color) => { const f = back ? 0.24 : 0.76, g = 1 - f; return [5.7, 2, color, '', { glass: [[...span(f, 0.19), 0.8, 2.4, 4, 2, WHITE, 0.45], [...span(f, 0.19), 3.7, 5.1, 4, 2, WHITE, 0.45], [...span(g + (back ? 0.05 : -0.05), 0.13), 3.6, 4.9, 3, 2]], slabs: [[...span(f, 0.21), 2.55, 3.5, 0.44, RUST], [...span(g + (back ? 0.06 : -0.06), 0.15), 0.05, 2.3, 0.04, '#e9e7de'], [0.47, 0.55, 0.05, 2.2, 0.05, '#4c6a63']], decks: [[...span(g, 0.22), 2.9, 0.9, WHITE]], hip: 1, roof: '#6b4a36' }]; };
const LOFT = (back, color) => { const f = back ? 0.36 : 0.64; return [6.8, 2, color, '', { gables: [[f, 4.6, 3.2, WHITE, 0.55, '#d8d5ca']], decks: [[...span(f, 0.3), 6.7, 0.75, WHITE]], glass: [[...span(f, 0.25), 4.1, 5.9, 6, 2, WHITE, 0.14], [...span(f, 0.25), 0.9, 2.5, 6, 2, WHITE, 0.14], [...span(f, 0.12), 7.3, 8.4, 2, 1, WHITE, 0.57]], slabs: [[...span(f, 0.29), 2.9, 3.8, 0.12, color === WHITE ? BRICK : RUST], [...span(1 - f + (back ? 0.12 : -0.12), 0.09), 0.05, 2.2, 0.04, '#3a3f42']], roof: '#8a4f38' }]; };
// white with black timbers, two bays and windows in the roof
const TIMBERED = more => [6.2, 2, WHITE, 'cdc', { bays: WHITE, dormers: [[0.24, 1.6, INK], [0.76, 1.6, INK]], slabs: [[0, 1, 3, 3.16, 0.04, INK], [0, 1, 6, 6.16, 0.04, INK], ...[0.01, 0.42, 0.57, 0.98].map(f => [f - 0.008, f + 0.008, 3.1, 6.1, 0.04, INK])], roof: SLATE, ...more }];
// three storeys of pale brick from about 1970: a white bow, and below it a door and a garage in white wood
const TOWN = i => [8.6, 3, '#a08462', '', { flat: 1, bands: 0, glass: [[0.25, 0.75, 3.7, 5.3, 5, 2, WHITE, 0.5], [0.14, 0.36, 6.5, 7.6, 2, 1], [0.62, 0.84, 6.5, 7.6, 2, 1]], slabs: [[0.03, 0.46, 0.05, 2.35, 0.05, ['#e9e7de', '#2f6b58', '#d9d7cf', '#2f6b58'][i]], [0.6, 0.8, 0.05, 2.2, 0.06, ['#33475f', '#e9e7de', '#2f6b58', '#26282b'][i]], [0.54, 0.86, 2.3, 2.55, 0.16, WHITE], [0, 1, 8.3, 8.6, 0.2, WHITE]] }];
// the terraces of Queens Park Terrace: a bay in bands of brick and white under a gable, and an iron balcony over two doors side by side
const CLIMB = (back, i, more, color = BRICK) => { const f = side(back), g = 1 - f; return [7.2, 2, color, back ? 'dc' : 'cd', { bays: color, gables: [[f, 3.6, 2, WHITE, 0.75, '#b09070']], slabs: [[...span(f, 0.24), 3.1, 3.8, 0.72, WHITE], [0, 1, 0, 0.7, 0.05, WHITE]], decks: [[back ? 0.6 : 0.01, back ? 0.99 : 0.4, 3.5, 0.8, 'iron']], bands: 2, door: ['#2f4f6c', '#3f5f4c', '#26282b', '#7a2c30', '#5f94a8'][i], roof: '#7a5444', ...more }]; };

// each: the middle of its outline, which way it looks (degrees), how high, storeys, colour, and the front from left to right as you face it
export const RING = [
  // West Drive, from the north end down to the Egremont Gate
  [2251.8, 516.4, 164, 5.6, 2, WHITE, 'www', { flat: 1, bands: 0 }],
  [2192.2, 539, 134, ...PAIR(0)],
  [2187.5, 545.3, 135, ...PAIR(1)],
  [2179.6, 553.4, 135, ...PAIR(0)],
  [2173.9, 559.1, 135, ...PAIR(1, { bays: WHITE }, WHITE)],
  [2166.2, 567.2, 136, ...PAIR(0)],
  [2159, 571.4, 134, ...PAIR(1, { gables: [], hip: 1 }, '#c9a596')],
  [2152.9, 580.8, 135, ...PAIR(0, { bays: WHITE }, WHITE)],
  [2126.8, 610.8, 118, 7.4, 2, BRICK, 'cdw', { bays: BRICK, gables: [[0.72, 3.4, 2.2, WHITE, 0.4, RUST]], bands: 2, roof: '#9a5238' }],
  [2114.8, 622, 120, 7.6, 2, BRICK, 'wdw', { gables: [[0.24, 4.4, 3.6, BRICK, 0.1, BRICK], [0.76, 4.4, 3.6, BRICK, 0.1, BRICK]], glass: [[0.2, 0.28, 8.2, 9.4, 1, 2], [0.72, 0.8, 8.2, 9.4, 1, 2]], bands: 2, roof: '#9a5238' }],
  [2103.3, 641.4, 119, 5.9, 2, BRICK, 'wdw', { decks: [[0.08, 0.92, 3, 0.85, WHITE]], slabs: [[0, 1, 3.2, 5.9, 0.04, WHITE]], hip: 1, roof: TILE }],
  [2096.5, 651.4, 120, 7.6, 2, BRICK, 'dc', { bays: BRICK, gables: [[0.3, 3.8, 2.8, WHITE, 0.6, RUST]], glass: [[0.2, 0.4, 8, 9.2, 3, 1, WHITE, 0.63]], decks: [[0.55, 0.97, 3.6, 0.85, WHITE]], bands: 2, roof: TILE }],
  [2093.1, 658.8, 121, 6.4, 2, WHITE, 'dr', { hip: 1, roof: SLATE }],
  [2088, 669.5, 121, 6.4, 2, WHITE, 'rd', { hip: 1, roof: SLATE }],
  [2083.5, 680, 121, ...GLASSED(0)],
  [2079.2, 687.2, 121, ...GLASSED(1)],
  [2073.7, 696.6, 120, 6, 2, WHITE, '', { glass: [[0.07, 0.44, 0.9, 2.4, 6, 2], [0.56, 0.8, 0.9, 2.4, 4, 2], [0.07, 0.46, 3.9, 5.4, 6, 2], [0.54, 0.94, 3.9, 5.4, 6, 2]], slabs: [[0.03, 0.97, 2.9, 3.6, 0.35, WHITE], [0.84, 0.94, 0.1, 2.2, 0.04, '#4a3b30']], hip: 1, roof: '#7a5a3c' }],
  [2069.5, 708.5, 119, ...PAIR(0)],
  [2068.2, 716, 119, ...PAIR(1)],
  [2060.8, 725.8, 120, ...PAIR(0, { bays: WHITE }, WHITE)],
  [2058, 731.6, 123, ...PAIR(1)],
  [2049.7, 743, 120, ...PAIR(0)],
  [2046.3, 748.6, 120, ...PAIR(1)],
  [2035.2, 760.5, 118, ...PAIR(0, { fill: '#8d4b38' })],
  [2031.9, 767.8, 119, ...PAIR(1, { fill: '#8d4b38' })],
  [2021.7, 781.4, 119, ...PAIR(0)],
  [2016.8, 786.2, 120, ...PAIR(1)],
  [2015.4, 797, 121, 3, 1, WHITE, 'dw', { gables: [[0.5, 4, 1.8, WHITE, 0.1, WHITE]], roof: TILE }],
  [2000.9, 804, 121, 6.2, 2, CREAM, 'wdw', { hip: 1, roof: SLATE }],
  // South Avenue, from the Park Street Gate up to East Drive, both sides
  [2142.8, 866.9, 286, 6.6, 2, WHITE, 'wd', { attic: 2, roof: TILE }],
  [2150.8, 854.9, 294, 6, 2, WHITE, '', { glass: [[0.12, 0.3, 3.3, 5.3, 2, 2], [0.62, 0.78, 3.7, 5.2, 2, 2], [0.1, 0.42, 0.1, 2.3, 4, 1], [0.62, 0.86, 0.7, 2.2, 3, 2]], attic: 2, roof: '#d9d7cf', slabs: [[0, 1, 2.75, 2.95, 0.7, WHITE], [0.5, 0.6, 0.1, 2.2, 0.04, '#e9e7de']], decks: [[0.02, 0.98, 3, 1, 'iron']] }],
  [2149.9, 847.9, 293, ...HUNG(0)],
  [2197.9, 853.9, 16, 8.6, 3, '#7c4a3e', 'wwwwdwwww', { bands: 0, decks: [[0.3, 0.42, 3, 0.9, 'iron'], [0.6, 0.72, 3, 0.9, 'iron']], roof: '#4a4744' }],
  [2219, 858, 16, ...COTTAGE(1)],
  [2231.9, 863.1, 14, ...COTTAGE(0)],
  [2243.8, 863.5, 17, ...COTTAGE(1)],
  [2255.6, 866.9, 16, ...COTTAGE(0)],
  [2279.9, 876.4, 16, 8.6, 3, '#a8704a', 'wwwwdwww', { flat: 1, bands: 0 }],
  [2292.9, 846.8, 196, 9, 3, WHITE, 'dc', { lower: [1, BRICK], bays: WHITE, bands: 3, roof: SLATE }],
  [2286.1, 846.3, 197, 9, 3, WHITE, 'cd', { lower: [1, BRICK], bays: WHITE, bands: 3, roof: SLATE }],
  [2310.9, 856.9, 203, 8.4, 3, WHITE, '---', { roof: SLATE, bands: 0 }],
  // East Drive, from North Drive down to South Avenue
  [2425, 547.8, 330, 14.6, 5, '#8a6248', 'wwwwww', { look: 'flats', flat: 1, slabs: [0, 1, 2, 3, 4].map(s => [0.42, 0.58, s * 2.92 + 0.9, s * 2.92 + 2.2, 0.04, '#9a4634']) }],
  [2407.8, 571, 260, 7.8, 2, WHITE, 'cdc', { decks: [[0.4, 0.6, 3.9, 0.9, WHITE]], door: '#b3242c', bays: WHITE, bands: 2, hip: 1, roof: SLATE }],
  [2412.8, 584.6, 260, ...PAIR(1, { porch: 0 })],
  [2414.3, 592, 260, ...PAIR(0)],
  [2416.4, 602.1, 260, ...PAIR(1, { door: '#2f5f92' })],
  [2418.9, 609.3, 260, ...PAIR(0, {}, '#a5654e')],
  [2412.2, 625.7, 282, 6.6, 2, RUST, 'wc', { bays: BRICK, gables: [[0.3, 4, 3.2, WHITE, 0.95, '#3a2f2a']], slabs: [[0.14, 0.46, 3.5, 6, 0.85, WHITE]], glass: [[0.16, 0.44, 3.9, 5.6, 6, 2, WHITE, 0.88]], roof: '#8a5a40' }],
  [2415.3, 643.7, 296, ...VERANDA(1)],
  [2414, 651.9, 296, ...VERANDA(0)],
  [2401.8, 661.8, 296, 7, 2, WHITE, 'c', { bays: BRICK, gables: [[0.5, 5.2, 3.2, WHITE, 0.95, RUST]], roof: '#b0603c' }],
  [2393.2, 677.2, 300, 7.4, 2, '#c9b9a0', 'wdw', { hip: 1, roof: '#b0603c', bands: 1 }],
  [2376.9, 703.4, 308, ...PROW(WHITE)],
  [2370.2, 712.8, 307, ...PROW(BRICK)],
  [2361.1, 718, 307, ...PROW(BRICK)],
  [2355.1, 728.7, 306, 6.2, 2, BRICK, 'cd', { bays: WHITE, decks: [[0.05, 0.46, 3.1, 0.85, WHITE]], hip: 1, roof: TILE }],
  [2347.6, 736.4, 309, ...PROW(BRICK, BRICK)],
  [2344, 746.4, 308, ...ARCHED(1)],
  [2340, 751.6, 308, ...ARCHED(0)],
  [2333.6, 758.7, 309, ...ARCHED(1)],
  [2330.2, 763.2, 308, ...ARCHED(0)],
  [2322.1, 769, 309, ...DASHED(1, '#b39a62')],
  [2316.1, 774, 307, ...DASHED(0, '#e2d9bd')],
  [2310.7, 779.9, 308, ...DASHED(1, '#e4dabf')],
  [2308.2, 788, 307, ...DASHED(0, '#e4dabf')],
  [2303.3, 794.5, 309, 6.6, 2, BRICK, 'wwd', { gables: [[0.7, 4.4, 2.7, WHITE, 0.2, '#7a4434']], bands: 2, door: '#7fa3b5', roof: SLATE }],
  [2298.1, 799.2, 309, 6.6, 2, BRICK, 'dc', { gables: [[0.3, 4, 2.7, WHITE, 0.4, RUST]], bands: 2, roof: SLATE }],
  [2293, 806, 308, ...LOFT(0, WHITE)],
  [2289, 811.1, 309, ...LOFT(1, BRICK)],
  [2283.8, 819.3, 309, ...LOFT(1, BRICK)],
  [2278, 826.7, 307, ...LOFT(0, BRICK)],
  [2267.9, 833.5, 309, ...TIMBERED({ lower: [1, BRICK], decks: [[0.36, 0.66, 3.1, 0.9, '#8d9294']] })],
  [2262.1, 840.7, 309, ...TIMBERED()],
  // the flats and houses on North Drive's far side, and the streets behind them
  [2307.2, 500.4, 13, 11.6, 4, '#7d463a', 'wwwwwwwww', { look: 'flats', hip: 1, roof: '#4a4744' }],
  [2298.2, 442.2, 101, 12, 4, '#8f5f48', 'wwwwwww', { look: 'flats', flat: 1, lower: [1, '#5f4238'], slabs: [[0, 1, 11.4, 12, 0.05, '#8b9097']] }],
  [2338.7, 473.7, 282, ...TOWN(0)],
  [2339.7, 468.9, 282, ...TOWN(1)],
  [2340.7, 464.1, 282, ...TOWN(2)],
  [2341.7, 459.3, 282, ...TOWN(3)],
  [2342.7, 454.4, 279, ...TOWN(0)],
  [2343.6, 449.6, 281, ...TOWN(1)],
  [2344.6, 444.7, 281, ...TOWN(2)],
  [2345.7, 439.7, 283, ...TOWN(3)],
  [2340.3, 527, 103, ...TOWN(1)],
  [2341.4, 522.2, 102, ...TOWN(2)],
  [2342.4, 517.5, 102, ...TOWN(3)],
  [2337.5, 491.8, 283, 6, 2, '#a08462', 'wdw', { roof: '#5b4d44' }],
  [2343.5, 512.6, 282, 6, 2, '#a08462', 'wd', { roof: '#5b4d44' }],
  [2339.2, 532, 191, 6, 2, '#a08462', '---', { gables: [[0.5, 7, 1.8, WHITE, 0.1, '#a08462']], roof: '#5b4d44' }],
  [2366.3, 498.3, 193, 5.4, 2, '#a08462', 'wd', { roof: '#5b4d44' }],
  [2427.5, 502.4, 191, 4.8, 2, '#a08462', 'ww', { roof: '#6d6257' }],
  [2417.3, 465.3, 102, 4.8, 2, '#a08462', 'ww', { roof: '#6d6257' }],
  [2420.9, 476.5, 102, 4.8, 2, '#a08462', 'ww', { roof: '#6d6257' }],
  [2424.7, 487.1, 102, 4.8, 2, '#a08462', 'ww', { roof: '#6d6257' }],
  [2428.4, 497.6, 100, 4.8, 2, '#a08462', 'ww', { roof: '#6d6257' }],
  [2226.8, 494.3, 253, 8.6, 3, WHITE, 'wwDww', { flat: 1, bands: 3 }],
  [2202.8, 503.6, 133, 11, 4, WHITE, 'wwww', { flat: 1, slabs: [[0, 1, 5.7, 5.9, 1.3, WHITE]], decks: [[0.01, 0.99, 2.85, 0.95, 'iron']], bands: 0 }],
  [2204.8, 532.7, 44, 6, 2, WHITE, '---', { flat: 1 }],
  [2248.2, 433.3, 87, 5.6, 2, WHITE, 'cw', { bays: '#4a3328', hip: 1, roof: '#7d4f3c' }],
  [2245.5, 443.2, 89, 5.6, 2, WHITE, 'wwd', { door: '#6fb7bd', slabs: [[0.42, 0.78, 0.1, 2.2, 0.06, '#5fb0ba'], [0, 1, 2.8, 3, 0.5, WHITE]], hip: 1, roof: '#6d4a3a' }],
  // Queens Park Terrace, which climbs round the north-east: pairs of gabled houses, and St Luke's Church is left as the map has it
  [2364, 399.1, 203, ...CLIMB(1, 0)],
  [2368.5, 401.1, 204, ...CLIMB(0, 1)],
  [2374, 403.7, 203, ...CLIMB(1, 2)],
  [2378.4, 405.6, 205, ...CLIMB(0, 3)],
  [2384, 408.2, 204, ...CLIMB(1, 4)],
  [2388.5, 410.2, 203, ...CLIMB(0, 0, { lower: [1, WHITE] })],
  [2393.8, 412.9, 204, ...CLIMB(1, 1)],
  [2398.9, 415.2, 205, ...CLIMB(0, 2)],
  [2404.3, 417.2, 204, ...CLIMB(1, 3)],
  [2408.6, 419.1, 203, ...CLIMB(0, 4)],
  [2414.2, 421.4, 204, ...CLIMB(1, 0)],
  [2418.8, 423.8, 204, ...CLIMB(0, 1)],
  [2424.1, 425.9, 205, ...CLIMB(1, 2)],
  [2428.2, 427.8, 203, ...CLIMB(0, 3)],
  [2433.6, 430.3, 209, ...CLIMB(1, 4)],
  [2437.7, 432.9, 215, ...CLIMB(0, 0)],
  [2442.2, 436.9, 220, ...CLIMB(1, 1)],
  [2446.9, 441.2, 239, ...CLIMB(1, 2)],
  [2450.9, 447.7, 239, ...CLIMB(0, 3)],
  [2453.9, 453, 242, ...CLIMB(1, 4)],
  [2455.9, 456.9, 247, ...CLIMB(0, 0)],
  [2457.9, 462.6, 246, ...CLIMB(1, 1, {}, WHITE)],
  [2460.2, 467, 247, ...CLIMB(0, 2, { lower: [1, WHITE] })],
  [2462.5, 472.6, 245, ...CLIMB(1, 3)],
  [2464.1, 476.9, 252, ...CLIMB(0, 4, {}, WHITE)],
  [2466.3, 482.8, 250, ...CLIMB(1, 0)],
  [2467.6, 487.3, 257, ...CLIMB(0, 1)],
  [2469.4, 493.2, 252, ...CLIMB(1, 2)],
  [2470.5, 497.8, 260, ...CLIMB(0, 3)],
  [2478, 534, 260, 7.4, 2, '#a9a396', 'cd', { look: 'terrace', bays: BRICK, quoins: BRICK, bands: 2, dormers: [[0.68, 1.5, WHITE]], arches: [[0.2, 2.5, 0.6]], roof: TILE }],
  [2446.7, 565, 80, 6, 2, BRICK, 'wdw', { hip: 1, roof: TILE }],
].map(([x, z, way, ...r]) => ({ x, z, way: (way * Math.PI) / 180, r: [x, z, ...r] }));
export const MARK = 11;
export function queensRoads(C) { return placeRound(C, RING, [1990, 2490, 340, 910], MARK); }
