// The fronts round Preston Park, worked out one by one from photographs of August 2024: the villas and flats of Preston Park Avenue, Stanford
// Avenue up to Beaconsfield Villas, the terraces of Preston Drove, and the west side of Preston Road from the new towers to the village shops.
// None of the photographs is used as a picture here, and no logos are drawn. No drawing in this file, so that the tests can read it.
import { front } from './steinefronts.js';
import { paradeFront, straight } from './marineparade.js';

const WHITE = '#f3f1ea', CREAM = '#efe4ca', PALE = '#e4e2da', BRICK = '#96523f', BUFF = '#a58a6a', DASH = '#ddd2bb', TILE = '#7d4635', SLATE = '#4b4d53', RUST = '#a8603f', BLACK = '#26272b', NAVY = '#26344f';
const w = n => 'w'.repeat(n);
// Along a front everything is a share counted from the right as you face it, and heights are metres above the pavement (see frontage.js).
// Edwardian villas built for two: a pair of gables with white boards and a balcony in each, wide windows under them, and an arch over the door
const TWIN = (h, more) => { const s = h / 2, o = []; for (const y of [0.95, s + 0.85]) for (const f of [0.07, 0.65]) o.push([f, f + 0.28, y, y + 1.95, 3, 2]); for (const f of [0.14, 0.72]) o.push([f, f + 0.14, h + 0.95, h + 2.05, 2, 1, WHITE, 0.37]);
  return ['-d-', { glass: o, gables: [0.21, 0.79].map(f => [f, 4.7, 3.5, WHITE, 0.35, '#e9e2d4']), decks: [0.06, 0.64].map(f => [f, f + 0.3, h, 0.8, '#f3f1ea']), slabs: [[0.4, 0.6, 2.75, 3.05, 0.5, WHITE], [0.4, 0.6, s + 0.05, s + 0.9, 0.55, WHITE]], bands: 2, roof: TILE, ...more }]; };
// a house of the terraces on Preston Drove: a bay, and on top of it a balcony of white fretwork in a white gable. back: the door is on the left
const TERRACE = (h, back, more) => { const f = back ? 0.328 : 0.672; return [back ? 'dc' : 'cd', { gables: [[f, 3.9, 2.5, WHITE, 0.45, '#efece3']], decks: [[f - 0.27, f + 0.27, h - 0.02, 0.85, '#f3f1ea']], glass: [[f - 0.12, f + 0.12, h + 0.98, h + 1.75, 2, 1, WHITE, 0.47]], slabs: [[f > 0.5 ? 0.02 : 0.62, f > 0.5 ? 0.38 : 0.98, 2.7, 2.95, 0.75, WHITE]], bays: '#f0ede4', bands: 2, roof: TILE, ...more }]; };
// a house of about 1935: a round bay hung with tiles under one big gable. back: the gable is on the right
const SEMI = (back, more) => { const f = back ? 0.3 : 0.7; return [back ? 'wdr' : 'rdw', { gables: [[f, 5, 2.7, WHITE, 0.7, '#eae4d6']], bays: '#c08a70', broad: 3.4, hip: 1, roof: TILE, slabs: [[f - 0.22, f + 0.22, 5.2, 5.45, 1, WHITE]], ...more }]; };
// red brick over a white basement, a flight of steps, a bay with a balcony on it and a gable
const VILLA = (h, back, more) => { const f = back ? 0.3 : 0.7; return [back ? 'dwc' : 'cwd', { lower: [1, WHITE], up: 1, door: '#2f4a3c', gables: [[f, 4.2, 3, WHITE, 0.4]], decks: [[f - 0.17, f + 0.17, h - 0.05, 0.9, '#f3f1ea']], bands: 3, bays: WHITE, roof: TILE, ...more }]; };

// each: the middle of its outline, which way it looks (degrees), how high, storeys, colour, and the front from left to right as you face it (see marineparade.js)
export const ROUND = [
  // Preston Park Avenue, from Preston Drove down
  [820.5, -1437.0, 256, 7, 2, BRICK, 'cdw', { hip: 1, roof: TILE, gables: [[0.77, 3.8, 2.4, TILE, 0.5]], decks: [[0.05, 0.55, 3.6, 0.9, '#f3f1ea']], bays: WHITE }],
  [830.9, -1425.5, 254, 6.5, 2, BRICK, 'cdw', { bays: WHITE, gables: [[0.77, 4.2, 2.6, WHITE, 0.4, WHITE]], slabs: [[0.56, 1, 3.4, 6.5, 0.04, WHITE]], decks: [[0.36, 0.54, 3.3, 0.8, '#f3f1ea']], roof: TILE }],
  [839.9, -1415.8, 254, 6.5, 2, BRICK, 'wdc', { bays: WHITE, gables: [[0.25, 4.2, 2.6, WHITE, 0.4]], roof: TILE }],
  [840.1, -1400.1, 253, 8.5, 2, BRICK, 'cDc', { lower: [1, WHITE], bays: WHITE, hip: 1, roof: SLATE, bands: 2 }],
  [844.5, -1384.8, 254, 8.5, 2, BRICK, 'cDc', { lower: [1, WHITE], bays: WHITE, hip: 1, roof: SLATE, bands: 2, gables: [[0.5, 3.6, 1.6, WHITE, 0.3, '#96523f', 2]], slabs: [[0.36, 0.64, 8.4, 10.6, 0.3, BRICK]], glass: [[0.41, 0.59, 9, 10.3, 3, 1, WHITE, 0.32]] }],
  [849.0, -1369.0, 254, 8.5, 2, BRICK, 'cDc', { bays: WHITE, hip: 1, roof: SLATE, bands: 2, gables: [[0.5, 3.6, 1.6, WHITE, 0.3, '#96523f', 2]], slabs: [[0.36, 0.64, 8.4, 10.6, 0.3, BRICK]], glass: [[0.41, 0.59, 9, 10.3, 3, 1, WHITE, 0.32]] }],
  [854.5, -1353.2, 254, 8.5, 2, BRICK, 'cDc', { bays: WHITE, hip: 1, roof: SLATE, bands: 2 }],
  [858.4, -1336.9, 254, 8, 2, BRICK, ...TWIN(8)], [863.5, -1321.0, 254, 8, 2, BRICK, ...TWIN(8, { lower: [1, CREAM] })], [868.4, -1305.4, 254, 8, 2, BRICK, ...TWIN(8)], [872.0, -1290.3, 254, 8, 2, BRICK, ...TWIN(8)], [877.4, -1273.4, 254, 8, 2, BRICK, ...TWIN(8)],
  [877.4, -1258.5, 253, 6.3, 2, '#cdb48c', 'cd', { lower: [1, BRICK], bays: RUST, gables: [[0.68, 4, 2.4, WHITE, 0.6, RUST]], hip: 1, roof: TILE }],
  [879.5, -1251.2, 254, 6.3, 2, '#cdb48c', 'dc', { lower: [1, BRICK], bays: RUST, gables: [[0.32, 4, 2.4, WHITE, 0.6, RUST]], hip: 1, roof: TILE }],
  [884.5, -1239.0, 254, 8, 2, BRICK, 'cd', { bays: WHITE, gables: [[0.68, 4.6, 3, WHITE, 0.4]], decks: [[0.5, 0.86, 7.9, 0.85, '#f3f1ea']], bands: 2, roof: TILE }],
  [886.8, -1231.2, 254, 8, 2, BRICK, 'dc', { bays: WHITE, gables: [[0.32, 4.6, 3, WHITE, 0.4]], decks: [[0.14, 0.5, 7.9, 0.85, '#f3f1ea']], bands: 2, roof: TILE }],
  [889.1, -1216.5, 254, 8.4, 3, DASH, 'wdw', { lower: [2, BRICK], gables: [[0.25, 5, 3.2, '#3a2c26', 0.45, '#efe9da'], [0.75, 5, 3.2, '#3a2c26', 0.45, '#efe9da']], slabs: [[0.06, 0.3, 0.1, 2.3, 0.03, '#e8e6de'], [0.7, 0.94, 0.1, 2.3, 0.03, '#e8e6de'], ...[0.12, 0.25, 0.38, 0.62, 0.75, 0.88].map(f => [f - 0.008, f + 0.008, 8.4, 9.6, 0.47, '#3a2c26'])], roof: TILE }],
  [902.2, -1197.6, 254, 11.4, 4, '#e6dcc4', w(8), { bands: 4, hip: 1, roof: '#6b4a3a', slabs: [2.8, 5.6, 8.4].map(y => [0, 1, y - 0.2, y + 0.45, 0.06, '#7a5a46']), door: '#5a4034' }],
  [908.7, -1162.2, 252, 14.6, 5, BRICK, w(7), { attic: 2.3, roof: SLATE, decks: [1, 2, 3, 4].flatMap(s => [[0.02, 0.17, s * 2.92, 0.7, 'iron'], [0.83, 0.98, s * 2.92, 0.7, 'iron']]), bands: 5, tidy: 1 }],
  [916.8, -1137.2, 254, 8.5, 2, BRICK, 'cdr', { bays: '#565b61', gables: [[0.76, 4.6, 3, WHITE, 0.4]], bands: 2, roof: TILE }], [923.4, -1123.3, 254, 11, 3, BRICK, 'cdc', { bays: WHITE, bands: 3, hip: 1, roof: SLATE }],
  [929.4, -1104.8, 254, 7.4, 2, BRICK, 'cwdwc', { bays: WHITE, door: '#a8282c', gables: [[0.13, 4.4, 3, WHITE, 0.4], [0.87, 4.4, 3, WHITE, 0.4]], bands: 2, roof: TILE }],
  [945.4, -1074.9, 255, 13, 4, '#b39a78', w(9), { look: 'flats', flat: 1, bands: 4, decks: [1, 2, 3].flatMap(s => [[0.1, 0.24, s * 3.25, 0.9, '#e4e2da'], [0.76, 0.9, s * 3.25, 0.9, '#e4e2da']]) }],
  ...[[942.3, -1045.2, 254], [950.5, -1005.5, 253]].map(p => [...p, 8.5, 2, BRICK, 'cdc', { bays: WHITE, gables: [[0.24, 4, 3, WHITE, 0.45, '#efece3'], [0.76, 4, 3, WHITE, 0.45, '#efece3']], bands: 2, roof: TILE }]),
  [948.6, -1025.4, 254, 7.7, 2, CREAM, 'cDc', { attic: 2.6, roof: RUST, bands: 2 }],
  ...[[971.7, -973.4, 254], [988.0, -920.7, 254]].map(p => [...p, 23.2, 8, '#8a6a4c', w(9), { look: 'flats', flat: 1, decks: [1, 2, 3, 4, 5, 6, 7].map(s => [0.01, 0.99, s * 2.9, 1.1, '#e9e7de']), slabs: [[0.42, 0.58, 0, 27, 0.5, '#7a5a40']] }]),
  [989.2, -886.0, 260, 9.4, 3, BRICK, ...VILLA(9.4)], [988.6, -869.6, 261, 9.4, 3, BRICK, ...VILLA(9.4, 1)], [993.5, -852.0, 262, 9.2, 3, BRICK, ...VILLA(9.2)], [993.5, -840.2, 262, 9.2, 3, BRICK, ...VILLA(9.2, 1)], [994.5, -821.2, 261, 9, 3, BRICK, ...VILLA(9)], [995.6, -807.6, 261, 9, 3, BRICK, ...VILLA(9, 1, { bays: '#f7f5ee', door: '#a8282c' })],
  [999.4, -785.4, 261, 8.6, 3, BRICK, ...VILLA(8.6)], [1003.8, -776.5, 262, 8.6, 3, BRICK, ...VILLA(8.6, 1, { door: NAVY })], [1006.1, -757.9, 262, 8.8, 3, BRICK, ...VILLA(8.8)], [1006.1, -744.4, 261, 8.8, 3, CREAM, ...VILLA(8.8, 1, { lower: [2, BRICK] })],
  [1010.8, -716.3, 262, 8, 3, BRICK, 'wcwdwcw', { bays: WHITE, gables: [[0.22, 5, 3.4, WHITE, 0.4, RUST], [0.78, 5, 3.4, WHITE, 0.4, RUST]], bands: 3, roof: TILE }],
  [1028.8, -690.4, 264, 13, 4, '#b5573f', w(14), { look: 'flats', flat: 1, slabs: [[0.8, 1, 0, 13.3, 0.12, '#ecebe5'], [0, 1, 12.9, 13.3, 0.3, '#d9d8d2']], decks: [1, 2, 3].flatMap(s => [0.08, 0.3, 0.52, 0.84].map(f => [f, f + 0.11, s * 3.25, 1.2, 'glass'])) }],
  [1048.8, -722.1, 124, 7.6, 3, '#c9b08e', 'ww', { roof: TILE }],
  // Stanford Avenue, the side that looks south-east, then the other one, both from the park up
  [1062.4, -734.9, 129, 8.6, 3, '#b39a78', 'wwwwdwwwww', { attic: 2.4, roof: SLATE, bands: 3 }],
  [1078.7, -753.5, 128, 9.5, 3, CREAM, 'cdc', { balcony: { rail: 1 }, bands: 3, door: '#33505a', hip: 1, slabs: [[0.4, 0.6, 9.4, 12, 0.25]], arches: [[0.45, 10.2, 0.45], [0.55, 10.2, 0.45]] }], [1087.7, -765.4, 127, 9.5, 3, WHITE, 'cdc', { balcony: { rail: 1 }, bands: 3, hip: 1, slabs: [[0.4, 0.6, 9.4, 12, 0.25]], arches: [[0.45, 10.2, 0.45], [0.55, 10.2, 0.45]] }],
  [1095.6, -776.9, 126, 9.5, 3, WHITE, 'cwd', { rail: 1, bands: 3, hip: 1 }], [1103.5, -786.5, 127, 7.6, 2, CREAM, 'cd', { rail: 1, bands: 2, hip: 1 }], [1110.8, -796.9, 126, 7.6, 2, CREAM, 'cwd', { rail: 1, bands: 2, hip: 1 }],
  [1035.4, -611.6, 307, 13.5, 4, CREAM, 'cdc-', { bands: 4, flat: 1, balus: [[0, 1, 13.5, 0.9, 0.15]], porch: 1 }], [1045.8, -625.6, 307, 13.5, 4, CREAM, 'cwdc', { bands: 4, flat: 1, balus: [[0, 1, 13.5, 0.9, 0.15]], porch: 1 }],
  [1055.1, -637.0, 307, 10.6, 3, BRICK, 'cwd', { lower: [1, WHITE], bays: WHITE, gables: [[0.74, 4.4, 3, WHITE, 0.4]], bands: 3, roof: TILE }], [1063.6, -649.1, 306, 10.6, 3, BRICK, 'dwc', { lower: [1, WHITE], bays: WHITE, gables: [[0.26, 4.4, 3, WHITE, 0.4]], bands: 3, roof: TILE }],
  [1084.0, -662.7, 307, 11.2, 4, '#7d5a45', w(6), { look: 'flats', flat: 1, slabs: [1, 2, 3, 4].flatMap(s => [[0.04, 0.46, s * 2.8 - 0.6, s * 2.8 - 0.02, 0.05, '#e6e4dc'], [0.54, 0.96, s * 2.8 - 0.6, s * 2.8 - 0.02, 0.05, '#e6e4dc']]) }],
  [1090.5, -686.1, 307, 9, 3, CREAM, 'cwd', { bands: 3, hip: 1, rail: 1 }], [1100.0, -697.9, 306, 8.5, 3, CREAM, 'cdw', { attic: 2.2, bands: 3 }],
  [1111.1, -709.8, 306, 11, 4, CREAM, 'cwd', { bands: 4, gables: [[0.74, 3.4, 2, WHITE, 0.4], [0.3, 2.6, 1.6, WHITE, 0.2]], arches: [[0.13, 2.65, 0.6]], porch: 1 }], [1119.8, -721.6, 307, 11, 4, CREAM, 'dwc', { bands: 4, gables: [[0.26, 3.4, 2, WHITE, 0.4], [0.7, 2.6, 1.6, WHITE, 0.2]], arches: [[0.87, 2.65, 0.6]], porch: 1 }],
  [1130.6, -739.1, 305, 8, 2, BRICK, 'cwdwc', { bays: WHITE, gables: [[0.14, 4.6, 3.2, WHITE, 0.4], [0.86, 4.6, 3.2, WHITE, 0.4]], bands: 2, roof: TILE }],
  // Preston Drove, which looks south at the park
  [483.8, -1401.8, 170, 5.5, 2, DASH, ...SEMI(0, { lower: [1, BRICK] })], [497.3, -1408.0, 172, 5.5, 2, WHITE, ...SEMI(1, { lower: [1, BRICK] })], [512.6, -1406.5, 171, 5.5, 2, DASH, ...SEMI(0)], [526.4, -1414.5, 172, 5.5, 2, DASH, ...SEMI(1, { lower: [1, BRICK] })], [540.5, -1419.3, 173, 5.5, 2, '#eee9dc', ...SEMI(0, { lower: [1, BRICK] })], [552.1, -1422.4, 173, 5.5, 2, DASH, ...SEMI(1, { lower: [1, BRICK] })],
  [565.6, -1425.8, 172, 5.5, 2, WHITE, 'rd', { lower: [1, BRICK], hip: 1, roof: TILE, bays: '#f0ede4' }], [574.0, -1428.2, 172, 5.5, 2, WHITE, 'dr', { lower: [1, BRICK], hip: 1, roof: TILE, bays: '#f0ede4', slabs: [[0.76, 0.98, 0.05, 2.3, 0.04, '#3f6f9c']] }],
  [587.1, -1431.8, 173, 5.6, 2, WHITE, '', { timber: [[0.3, 4.6, 2.6]], roof: TILE, door: '#3b2a20' }], [622.6, -1442.1, 177, 5.5, 2, DASH, 'rd', { lower: [1, BRICK], gables: [[0.68, 4.8, 2.8, '#2a2322', 0.7, WHITE]], slabs: [0.5, 0.6, 0.7, 0.8, 0.88].map(f => [f - 0.01, f + 0.01, 5.5, 6.4, 0.72, '#2a2322']), roof: TILE }],
  [638.1, -1447.4, 163, 5.5, 2, DASH, 'rdw', { bays: WHITE, hip: 1, roof: TILE }], [655.2, -1453.4, 178, 8, 2, BRICK, ...TWIN(8)],
  ...[[665.1, -1460.5, 176], [677.4, -1463.0, 176], [689.2, -1465.3, 176]].map(p => [...p, 8, 2, BRICK, ...TERRACE(8)]), ...[[671.8, -1460.9, 176], [683.9, -1463.5, 176], [695.7, -1465.8, 176]].map(p => [...p, 8, 2, BRICK, ...TERRACE(8, 1)]),
  ...[[714.6, -1469.4, 177], [726.2, -1470.2, 176], [737.1, -1471.1, 176], [748.8, -1472.1, 173], [760.8, -1474.4, 160], [777.0, -1478.8, 138]].map(p => [...p, 8.6, 2, BRICK, ...TERRACE(8.6)]), ...[[721.1, -1469.8, 177], [732.2, -1470.7, 176], [743.4, -1471.6, 176], [755.5, -1473.2, 168], [767.0, -1476.6, 155]].map(p => [...p, 8.6, 2, BRICK, ...TERRACE(8.6, 1)]),
  [845.0, -1483.2, 179, 7.5, 2, BRICK, 'wcwdwcw', { bays: WHITE, hip: 1, roof: '#b0603c', bands: 2 }],
  // the terraces east of the pub: white ones, then red
  [860.9, -1477.9, 176, 7.2, 2, WHITE, 'cd', { gables: [[0.68, 3.4, 2.2, WHITE, 0.45, RUST]], bays: WHITE, roof: TILE }], [866.9, -1478.5, 176, 7.2, 2, WHITE, 'dc', { gables: [[0.32, 3.4, 2.2, WHITE, 0.45, RUST]], bays: WHITE, roof: TILE }],
  [872.1, -1479.1, 176, 7.2, 2, WHITE, 'cd', { gables: [[0.68, 3.4, 2.2, WHITE, 0.45, WHITE]], bays: WHITE, roof: TILE }], [878.2, -1479.8, 178, 7.2, 2, BRICK, 'cd', { gables: [[0.68, 3.4, 2.2, WHITE, 0.45, RUST]], bays: WHITE, roof: TILE }],
  [883.2, -1479.8, 178, 7.2, 2, BRICK, 'dc', { gables: [[0.32, 3.4, 2.2, WHITE, 0.45, RUST]], bays: WHITE, roof: TILE }], [889.3, -1480.3, 176, 7.2, 2, BRICK, 'cd', { gables: [[0.68, 3.4, 2.2, WHITE, 0.45, RUST]], bays: WHITE, roof: TILE }],
  // on the park's side of Preston Drove: flats, a garage made into a little office, and the brick hall behind the flint wall
  [861.4, -1444.2, 344, 12.4, 4, '#8a5340', w(3), { look: 'flats', flat: 1 }], [850.9, -1439.4, 345, 2.7, 1, WHITE, '', { gables: [[0.5, 4.4, 2, WHITE, 0.15]], slabs: [[0.32, 0.68, 0, 2.6, 0.06, '#2f6f66']], roof: TILE }],
  // Preston Road, the side that looks at the park, going north
  [863.8, -628.0, 39, 15, 5, '#8c3a34', w(20), { look: 'flats', flat: 1, bands: 5 }], [810.4, -656.2, 41, 14, 5, '#6b4f3f', '', { look: 'flats', ribbon: 1, calm: 1, flat: 1, bands: 5 }],
  [791.7, -678.1, 41, 9, 3, '#6f4f3e', 'wwwdwww', { attic: 2.4, roof: SLATE, bands: 3, porch: 1 }], [762.9, -708.4, 39, 20.2, 7, '#b9b3a6', w(9), { look: 'flats', flat: 1, bands: 7 }],
  [734.0, -736.5, 40, 20, 7, '#8a5340', w(8), { look: 'flats', flat: 1, decks: [1, 2, 3, 4, 5, 6].flatMap(s => [[0.05, 0.3, s * 2.857, 1, '#e4e2da'], [0.7, 0.95, s * 2.857, 1, '#e4e2da']]) }],
  [706.1, -754.7, 41, 26, 9, '#7a5442', w(8), { look: 'flats', flat: 1, slabs: [[0.42, 0.58, 0, 27.6, 0.3, '#d8d2c4'], ...[1, 2, 3, 4, 5, 6, 7, 8].map(s => [0.02, 0.4, s * 2.889 - 0.35, s * 2.889 + 0.35, 0.05, '#e2dfd6'])] }],
  [641.9, -798.5, 40, 14, 5, '#c4a596', w(10), { look: 'flats', flat: 1, bands: 5 }], [600.8, -802.1, 40, 14, 5, '#8b9094', '', { look: 'flats', ribbon: 1, flat: 1, slabs: [[0.3, 0.42, 3, 11.2, 0.2, '#d9772f'], [0.68, 0.74, 3, 11.2, 0.2, '#d9772f']], bands: 5 }],
  [593.4, -826.8, 41, 17, 6, '#b9c6bd', w(5), { look: 'flats', flat: 1, decks: [1, 2, 3, 4, 5].map(s => [0.55, 0.95, s * 2.83, 1.1, 'glass']) }], [565.8, -872.0, 42, 11.4, 4, '#b08a66', w(13), { look: 'flats', flat: 1, bands: 4, decks: [1, 2, 3].flatMap(s => [0.1, 0.36, 0.62, 0.85].map(f => [f, f + 0.08, s * 2.85, 1, '#e9e7de'])) }],
  [523.1, -912.8, 51, 31, 11, '#b0906c', w(9), { look: 'flats', flat: 1, decks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap(s => [[0.05, 0.28, s * 2.818, 1.1, '#efede6'], [0.72, 0.95, s * 2.818, 1.1, '#efede6']]) }],
  ...[[418.2, -1107.3], [416.5, -1112.9], [415.0, -1117.4], [413.2, -1122.8], [411.5, -1127.3], [409.4, -1132.9], [407.9, -1137.3], [406.0, -1142.7]].map((p, i) => [...p, 72, 8.8, 3, '#a08462', i % 2 ? 'wd' : 'dw', { bands: 2, roof: '#5b4438' }]),
  [381.3, -1241.8, 77, 4, 1, PALE, '', { flat: 1, glass: [[0.06, 0.94, 0.3, 2.7, 9, 1]], slabs: [[0, 1, 3.05, 3.95, 0.12, '#d8b02c'], [0, 1, 3.05, 3.2, 0.14, '#b8322c']] }],
  [406.3, -1067.8, 66, 8.6, 3, '#a08462', w(8), { look: 'flats', gables: [0.125, 0.375, 0.625, 0.875].map(f => [f, 5.6, 2.8, '#3a2f2a', 0.2]), roof: '#5b4438', bands: 3 }], [415.4, -1098.9, 72, 8.6, 3, '#a08462', w(3), { gables: [[0.5, 5.6, 2.8, '#3a2f2a', 0.2]], roof: '#5b4438', bands: 3 }],
  [382.5, -1276.5, 86, 6.4, 2, WHITE, '', { timber: [[0.5, 6, 3.2]], roof: TILE, door: '#3b2a20' }], [384.7, -1288.0, 85, 6.6, 2, '#8d8c86', 'wwdww', { roof: SLATE, quoins: BRICK, bands: 0 }],
  [379.5, -1299.0, 86, 7, 2, BRICK, 'c-', { shop: { paint: '#e9e6dc', ink: '#33373b' }, bays: WHITE, gables: [[0.5, 6, 3, WHITE, 0.4, '#efece3']], roof: TILE }], [381.2, -1305.5, 89, 7, 2, BRICK, 'c-', { shop: { paint: '#33505a' }, bays: WHITE, gables: [[0.5, 5.4, 3, WHITE, 0.4, '#efece3']], roof: TILE }], [379.7, -1310.5, 87, 7, 2, BRICK, '-c', { shop: { paint: '#26344f' }, bays: WHITE, gables: [[0.5, 5.4, 3, WHITE, 0.4, '#efece3']], roof: TILE }],
  [384.8, -1326.6, 84, 6.6, 2, WHITE, 'cc', { shop: { paint: '#e4e2da', ink: '#26344f' }, roof: SLATE, slabs: [4, 4.6, 5.2, 5.8].map(y => [0, 1, y, y + 0.03, 0.03, '#c9c7bf']) }], [381.5, -1333.9, 83, 6.8, 2, '#d8d3c4', 'ww', { shop: { paint: NAVY }, roof: SLATE }],
  [371.0, -1350.8, 81, 8, 2, '#2c2d31', 'wwwww', { shop: { paint: BLACK, ink: '#e8c83c' }, art: [['flowers', 4.2, 7.6]], attic: 1.8, roof: SLATE }], [376.1, -1358.7, 84, 7, 2, BRICK, 'ww', { shop: { paint: '#e8e6de', ink: '#33505a' }, attic: 1.9, roof: TILE }],
  [375.3, -1367.1, 83, 7, 2, '#f1ecdf', 'ww', { shop: { paint: '#f3f1ea', ink: '#33373b' }, art: [['timber', 3.6, 7, 0.75, '#2a2826']], gables: [[0.5, 6.6, 3.4, '#2a2322', 0.35, '#f1ecdf']], slabs: [0.2, 0.35, 0.5, 0.65, 0.8].map(f => [f - 0.012, f + 0.012, 7, 7.9, 0.37, '#2a2322']), text: [['1894', 0.5, 8.6, 0.42, '#2a2322', 0.4, 0.4]], roof: TILE }],
  [374.4, -1373.3, 83, 7, 2, BRICK, 'c-', { shop: { paint: '#2f6fa8' }, bays: WHITE, roof: TILE }], [370.4, -1379.5, 82, 7, 2, '#d9d2c0', 'ww', { shop: { paint: '#e4e2da', ink: '#a8282c' }, roof: TILE }], [372.4, -1385.5, 82, 7, 2, '#7fa3bf', 'c', { shop: { paint: '#e9f0f4', ink: '#2f6fa8' }, bays: WHITE, roof: SLATE }],
  [368.9, -1391.2, 82, 8, 2, CREAM, 'cwc', { shop: { paint: '#6d2430' }, gables: [[0.5, 3.6, 2.4, CREAM, 0.3]], roof: TILE, bands: 2 }],
].map(([x, z, way, ...r]) => ({ x, z, way: (way * Math.PI) / 180, r: [x, z, ...r] }));
// the three new towers on the low red block: the middle of each, how wide along the road and across, how high and how many storeys, colour. They were still going up in 2024
// a house on the map that has been pulled down: there is open ground behind a flint wall
const GONE = [405.4, -1186.3];
export const TOWERS = [[884, -611, 19, 17, 54, 18, '#8c8f93'], [862, -632, 19, 17, 48, 16, '#a5433a'], [841, -655, 19, 17, 45, 15, '#8c8f93']], LOOKS = (40 * Math.PI) / 180;

export function roundFront(f, long) {
  const { x, z, r } = f, [, , high, floors, color, units, { lower, ...more } = {}] = r, plain = !/[DGcr]/.test(units), o = plain ? front([x, z, high, floors, color, units, { ...more, lower }], long) : paradeFront({ r: [x, z, high, floors, color, units, { ...more, lower }] }, long);
  o.swept = 9;
  if (o.lower === undefined) delete o.lower;
  return o;
}
// finds them on the map and gives each its height and kind. What is not found comes back. A front that the map draws round its bays is made
// straight; one with a yard in it keeps its corners, and the longest wall that looks at the road is the front
// box: west, east, north, south, where such a building begins. mark: a number that tells one list from another's
export function placeRound(C, list, box, mark = 9) {
  const u = 1 / C.unit, left = [...list];
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s, x0 = C.buildPts[s * 2] * u, z0 = C.buildPts[s * 2 + 1] * u;
    if (x0 < box[0] || x0 > box[1] || z0 < box[2] || z0 > box[3] || C.byHand.has(b) || C.own.has(b)) continue;
    if (Math.hypot(x0 - GONE[0], z0 - GONE[1]) < 15 && n === 4) { C.byHand.add(b), C.buildPts.fill(-32000, s * 2, (s + n) * 2); continue; }
    const p = Array.from({ length: n }, (_, k) => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u]), x = p.reduce((m, v) => m + v[0] / n, 0), z = p.reduce((m, v) => m + v[1] / n, 0), i = left.findIndex(f => Math.hypot(x - f.x, z - f.z) < 0.4);
    if (i < 0) continue;
    const f = left.splice(i, 1)[0], d = [Math.sin(f.way), -Math.cos(f.way)], wall = k => { const a = p[k], q = p[(k + 1) % n]; return Math.hypot(q[0] - a[0], q[1] - a[1]); }, looks = k => { const a = p[k], q = p[(k + 1) % n]; return ((q[1] - a[1]) * d[0] - (q[0] - a[0]) * d[1]) / (wall(k) || 1); };
    let keep = straight(p, f.way), main = 0;
    const [a, q] = [p[keep[0]], p[keep[1]]], line = (a[0] * d[0] + a[1] * d[1] + q[0] * d[0] + q[1] * d[1]) / 2, yard = Math.hypot(q[0] - a[0], q[1] - a[1]) < 5 || p.some((v, k) => !keep.includes(k) && v[0] * d[0] + v[1] * d[1] < line - 2.2);
    if (yard) (keep = p.map((_, k) => k)), (main = keep.reduce((m, k) => (looks(k) > 0.8 && wall(k) > (m < 0 ? 0 : wall(m)) ? k : m), -1));
    const long = Math.hypot(p[keep[(main + 1) % keep.length]][0] - p[keep[main]][0], p[keep[(main + 1) % keep.length]][1] - p[keep[main]][1]), sides = keep.map((k, j) => (j === main ? 1 : yard && looks(k) > 0.8 ? 1 : C.wallSide[s + k])), party = [];
    sides.forEach((v, j) => { if (v === 2) party.push(j), (sides[j] = 0); });
    const o = { ...roundFront(f, long), swept: mark, main, keep, sides, party };
    C.own.set(b, o), (C.buildTall[b] = Math.round(o.high * 2));
    C.buildLook[b] = (C.buildLook[b] & ~47) | C.looks.indexOf(o.look) | (o.shop ? 32 : 0);
  }
  return left;
}
export function parkRoads(C) { return placeRound(C, ROUND, [340, 1160, -1510, -570]); }
