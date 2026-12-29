// The fronts of the North Laine's shopping streets, worked out one by one from photographs (most of August 2024), both sides. None of the
// photographs is used as a picture here, and names are in plain letters: no logos. No drawing in this file, so that the tests can read it.
// northlaineart.js draws what is painted on the walls, and northlainestreet.js says what stands on the pavements.
import { front } from './steinefronts.js';
import { straight } from './marineparade.js';
import { kempFront } from './kemptown.js';

const WHITE = '#f3f1ea', CREAM = '#efe4ca', BRICK = '#96523f', UMBER = '#7f6048', BLACK = '#26272b', TAUPE = '#6f6455', FATTO = '#2f4a6e';
// a shop: its name (none if we do not know it), what it sells (the numbers of shops.js), the colour of its board and of the letters, what else, and
// then more shops in the same front, from right to left. to: how far along each one goes
const s = (name, sort, paint, ink, more, ...rest) => ({ shop: { paint, ...(ink && { ink }) }, shops: [{ ...(name && { name }), sort, paint, ...(ink && { ink }), striped: false, ...more }, ...rest.map(v => ({ striped: false, ...v }))] });
// Along a front everything is a share counted from the right as you face it, and heights are metres above the pavement (see frontage.js).
// also: the other sides of a corner building that look on a street: [which way, its letters, what is on it]
// a one-storey shop built out in front of an old house that stands 3.6 m behind it
const OUT = { back: 3.6 };
// the posts at the two ends of such a shop
const PILE = c => [[0, 0.045, 0, 3.6, 0.2, c], [0.955, 1, 0, 3.6, 0.2, c]];
// a window that has been walled up, on both upper floors
const BLANK = (f, ...ys) => ys.map(y => [f - 0.12, f + 0.12, y, y + 1.25, 0.04, null]);
// the same windows on several floors: the heights they begin at, then [from, to, how high, and what else]
const G = (ys, ...w) => ys.flatMap(y => w.map(([a, b, h, nx = 2, ny = 1, frame = '#e9e7e0', o = 0.03]) => [a, b, y, y + h, nx, ny, frame, o]));
const up = (n, y, step) => Array.from({ length: n }, (_, i) => y + i * step);

// each: the middle of its outline on the map, which way it looks (degrees), how high, storeys, colour, and the front from left to right as you
// face it: c a slanted bay, r a round one, w a window, d a door, - bare wall (see steinefronts.js)
export const LAINE = [
  // Kensington Gardens, east side from the north. Most shops there are one storey, built out in front of the old houses
  [1309.9, 464.6, 13, 9.3, 3, WHITE, 'ww', { ...s("Fatto a Mano", 1, FATTO, WHITE, { awning: '#4a6da0' }), low: 3.4, flat: 1, bands: 3, also: [[282, '-w', { bands: 3, shops: [{ name: 'Fatto a Mano', sort: 1, paint: FATTO, ink: WHITE, awning: '#4a6da0' }], slabs: [[0.08, 0.3, 4.6, 6, 0.04, '#e2e0da'], [0.08, 0.3, 7, 8.3, 0.04, '#e2e0da']] }], [327, '', { slabs: [[0.1, 0.9, 3.9, 6.8, 0.05, FATTO]], shops: [{ name: '25', sort: 1, paint: '#e8e6e0', ink: FATTO }] }]] }],
  [1309.2, 470, 283, 8.8, 3, WHITE, '', { ...s('Fatto a Mano', 1, FATTO, WHITE, { awning: '#4a6da0' }), low: 3.4, stand: [[0.42, 1, 2, 0, 2]], wins: [[0.42, 2, 1.1]] }],
  [1310.4, 475.1, 281, 7.8, 2, WHITE, 'c-', { ...s('Iydea', 1, '#938c1c', '#f0803a'), ...OUT, low: 3.9, slabs: PILE('#e07038') }], [1310.3, 480.5, 286, 7.6, 2, WHITE, '-w', { ...s('Lucy & Yak', 2, '#d8508c', BLACK), ...OUT, low: 3.9, slabs: PILE('#d8508c') }],
  [1308.5, 484.8, 285, 8, 2, WHITE, 'c-', { ...s('Down to Earth Coffee', 1, '#8d7156', '#3f2a20', { awning: '#33343a' }), ...OUT, low: 4.7 }], [1306.2, 489.3, 282, 8, 2, WHITE, 'c-', { ...s('Banyan Tree', 2, '#6f5a44', '#e0c070', { awning: '#1f9a78' }), ...OUT, low: 4.5, slabs: PILE('#5a3c2a') }],
  [1305.2, 493.7, 285, 7.6, 2, WHITE, '-c', { ...s('Ditto Fabrics', 0, '#5a5346', '#e6e0d2', { awning: '#8f8a76' }), ...OUT, low: 3.8, slabs: PILE('#8d8a86') }], [1304.5, 498.3, 285, 7.6, 2, WHITE, 'c-', { ...s('Specs', 0, '#eceae4', BLACK), ...OUT, low: 3.9, slabs: PILE('#ecebe5') }],
  [1303.3, 502.8, 285, 7.6, 2, WHITE, 'c-', { ...s('The Brighton Requirement', 8, '#2a3550', '#f0d0d0', { awning: '#d8283c' }), ...OUT, low: 3.9, slabs: PILE('#2a3550') }], [1302.8, 507.6, 285, 7.6, 2, CREAM, 'w-', { ...s('Oddballs', 8, '#5f93cc', WHITE, { board: '#b8283a' }), ...OUT, low: 3.9, slabs: PILE('#5f93cc') }],
  [1303.3, 512.9, 285, 7.6, 2, WHITE, '-c', { ...s('Black Pearl', 2, '#dc9a34', '#3a2a20', { awning: '#7a2230' }), ...OUT, low: 4, slabs: PILE('#dc9a34') }], [1295.5, 523.2, 285, 7.4, 2, WHITE, 'cwc', { ...s('Resident', 0, '#44464d', '#d5d6da', { to: 0.56 }, { name: 'Tuff Tarts', sort: 2, paint: '#26242a', ink: '#d8a0c0' }), ...OUT, low: 4 }],
  [1295, 532.8, 283, 7.4, 2, WHITE, '-w', { ...s('Caramella', 8, '#2fae8c', '#f0d060'), ...OUT, low: 3.9 }], [1294.4, 537.8, 286, 7.4, 2, WHITE, 'c-', { ...s('Oxfam Bookshop', 8, '#eceae4', '#3f7a3a'), ...OUT, low: 3.8 }],
  [1293.9, 542.9, 282, 7.4, 2, CREAM, 'c-', { ...s('Crown', 8, '#28282c', '#e8e8e4', { awning: '#33343a' }), ...OUT, low: 4.3, slabs: PILE('#28282c') }], [1292.8, 547.3, 285, 7.4, 2, WHITE, 'w-', { ...s('Abode', 8, '#4a4644', '#c9c6c0'), ...OUT, low: 3.8, slabs: PILE('#4a4644') }],
  [1291.5, 552, 285, 7.8, 2, WHITE, '-c', { ...s('Family Store', 2, '#f0efe9', '#1c1d20'), ...OUT, low: 4, slabs: [...PILE('#1f4fae'), [0, 1, 3.7, 3.95, 0.22, '#1f4fae'], [0, 1, 0, 0.55, 0.06, '#26272b'], [0.3, 0.36, 0.5, 2.9, 0.08, '#1f4fae']] }], [1290.1, 555.8, 287, 7.4, 2, WHITE, 'c-', { ...s('Junior Edition', 2, '#eceae4', '#2f5fb0'), ...OUT, low: 3.8 }],
  [1290.3, 560.9, 284, 8, 2, WHITE, 'c-', { ...s('Jollifes', 1, '#4a5a66', '#f0efe9'), ...OUT, low: 3.7 }], [1289.7, 565.5, 285, 7.8, 2, WHITE, 'c-', { ...s('Kensington', 8, '#7a4630', '#e8dcc0'), ...OUT, low: 3.8 }],
  [1286, 569.5, 283, 7.6, 2, WHITE, 'w-', { ...s('Retrocards', 8, '#2f6f80', '#8fe0e0'), ...OUT, low: 3.8 }], [1285, 573.9, 285, 7.6, 2, WHITE, '-c', { ...s('Boho Bazar', 2, '#4a1f1c', '#e08a4a', { awning: '#d87a5a' }), ...OUT, low: 3.9 }],
  [1283.9, 578.4, 284, 8, 2, WHITE, '-c', { ...s('Taylor-West', 0, '#eceae4', '#a8843a'), ...OUT, low: 4.1, slabs: [...PILE('#ecebe5'), [0.68, 0.9, 0.1, 2.3, 0.08, '#e8b820']] }],
  // Kensington Gardens, west side
  [1299.8, 464.9, 105, 4, 1, TAUPE, '', { ...s('Sensation', 8, TAUPE, '#d8cfc0', { to: 0.6 }, { name: 'Cloud 9', sort: 1, paint: '#d870a0', ink: WHITE }), flat: 1, decks: [[0, 1, 4.1, 0.05, 'iron']], also: [[12, '', { shops: [{ name: 'Sensation', sort: 8, paint: TAUPE, ink: '#d8cfc0' }] }]] }],
  [1289.9, 473.8, 104, 6.8, 2, '#343846', '', { ...s('The White Rabbit', 6, '#2f4038', '#e8e4d8', { awning: '#2c2e34' }), low: 3.7, bay: '#e6e4de', stand: [[0.56, 1, 2, 0, 2.4]], glass: [[0.1, 0.36, 4.7, 5.9, 5, 1, WHITE], [0.76, 0.95, 4.7, 5.9, 4, 1, WHITE]], dormers: [[0.2, 2], [0.55, 1.5], [0.83, 1.5]], roof: '#5a4a44', hedge: [], slabs: [[0, 1, 6.6, 6.85, 0.4, WHITE], [0.05, 0.98, 3.75, 4.2, 0.45, '#e9ece0'], [0.05, 0.98, 3.6, 3.8, 0.5, '#6f8a52']] }],
  [1287.3, 478.5, 102, 6.6, 2, '#b8281f', '', { ...s('To Be Worn Again', 2, '#c8302a', WHITE, { awning: '#c84a50' }), low: 3.6, glass: [[0.3, 0.62, 4.6, 6, 2, 2, '#c8302a']], art: [['mural', 3.8, 6.4, 'flowers', ['#e8823a', '#6f8fd0', '#f0d060', '#e8e4da', '#7fb45a', '#d870a0'], [[0.27, 0.65]]]] }],
  [1285.7, 484, 105, 6, 2, '#e6e9ea', '', { ...s('Hong Kong Siu Mei', 1, '#a5623a', '#1f1c1a', { awning: '#e6e2d8', striped: false }), low: 3.3, glass: [[0.2, 0.62, 4.1, 5.2, 4, 1, '#e8d8a8']] }], [1286.6, 489.8, 105, 6.1, 2, '#e6e9ea', 'ww', { ...s('Two Feathers', 8, '#3fa89e', '#e8dcc0', { board: '#8a2a38' }), low: 3.4 }],
  [1285.5, 494.2, 104, 6.8, 2, '#77796a', 'ww', { ...s("Bert's Homestore", 8, '#57544a', '#e8e0d4'), back: 3, low: 4, tidy: 0 }], [1287.7, 506.1, 105, 6.6, 2, WHITE, 'rw', { ...s("Roly's Fudge Pantry", 8, '#3a2f2a', '#e8c878', { to: 0.36 }, { name: 'Brighton Silver', sort: 8, paint: '#8f8a86', ink: WHITE }), back: 3.5, low: 4 }],
  [1284.7, 517.9, 104, 7, 2, BRICK, 'w-w', { ...s('Snoopers Paradise', 8, '#d8b0a8', '#34448a', { awning: '#e6e2d6' }), low: 3.9 }], [1274.2, 528.9, 104, 7, 2, '#8a6a55', 'w-w', { ...s('Snoopers Paradise', 8, '#d8b0a8', '#34448a', { awning: '#e6e2d6' }), low: 3.9, look: 'brick' }],
  [1271.6, 539.3, 103, 6.8, 2, '#34323c', 'cc', { ...s('Cloth Control', 0, '#eceae4', BLACK, { to: 0.54 }, { name: 'Tattoo & Co', sort: 4, paint: '#3a383f', ink: '#7fd0a0' }), low: 3.7, slabs: [[0.03, 0.13, 4.4, 5.6, 0.06, '#7fb898'], [0.42, 0.5, 4.4, 5.4, 0.06, '#7fb898']] }],
  [1274.3, 549.9, 102, 6.6, 2, WHITE, 'w-ww', { ...s('Hidden', 8, '#f0eee8', BLACK, { front: 3 }), low: 3.9 }], [1273.5, 558.1, 105, 6.8, 2, WHITE, 'cc', { ...s('Jojo', 8, '#33343a', '#e09090', { to: 0.58, awning: '#3f4045' }, { name: 'Guru', sort: 8, paint: '#7f9a80', ink: '#c8e020', awning: '#4a4c46' }), low: 3.6, dormers: [[0.3, 1.1], [0.72, 1.1]] }],
  [1271.8, 565.3, 104, 9.2, 3, WHITE, '-c', { ...s('', 8, '#2a2c30', WHITE, { awning: '#33343a' }), low: 3.6 }], [1270.6, 570.5, 102, 9.2, 3, WHITE, '-c', { ...s('HempWell', 4, '#1f4a48', '#e0e8d8'), low: 3.6 }],
  // Sydney Street, east side from the north
  [1372.3, 332, 287, 7, 2, '#c8382c', 'c', { ...s('To Be Worn Again', 2, '#c8382c', WHITE), low: 3.4, art: [['mural', 3.6, 6.8, 'flowers', ['#e8a080', '#e87038', '#f0d060', '#6f8fd0', '#7f4a9a'], [[0.2, 0.8]]]] }], [1373.1, 336.8, 285, 6.1, 2, '#c8382c', '', { ...s('To Be Worn Again', 2, '#c8382c', WHITE), low: 3.4, glass: [[0.2, 0.4, 4, 5.4, 2, 2, '#9a2a20'], [0.72, 0.88, 4, 5.3, 2, 2, '#9a2a20']], art: [['mural', 3.6, 5.9, 'flowers', ['#e8a080', '#e87038', '#f0d060', '#6f8fd0', '#7f4a9a'], [[0.17, 0.43], [0.69, 0.91]]]] }],
  [1373, 343.7, 285, 5.9, 2, WHITE, '-w-', { ...s('Veebee', 8, '#4a4b50', '#e8e8e4'), low: 3.2 }], [1371.6, 348.3, 287, 6, 2, '#e8e6e0', '-w', { ...s('Smokers Heaven', 8, '#26282a', '#4ab040'), low: 3.3 }],
  [1368.3, 352.1, 283, 6, 2, WHITE, '-w', { ...s('Holler', 2, '#2c2d32', '#e8e8e4'), low: 3.3 }], [1367.1, 356.3, 286, 6.2, 2, '#3f4148', 'w-', { ...s('Pelicano', 1, '#3b3d44', '#f0efe9'), low: 3.2, art: [['bird', 0.26, 3.9]] }],
  [1365.9, 360.7, 288, 6.2, 2, '#45464e', '-w', { ...s("Gaia's Magick", 8, '#8a68a0', '#f0d060'), low: 3.2, slabs: [[0.1, 0.8, 2.4, 2.5, 0.1, '#e0803a']] }], [1364.6, 365.3, 283, 6.2, 2, '#dedace', '-w', { ...s('Wolf & Gypsy', 2, '#efeee8', BLACK), low: 3.3, slabs: [[0.72, 0.8, 0, 2.6, 0.08, '#8fa894'], [0.6, 0.72, 0.1, 2.3, 0.06, '#e8b838']] }],
  [1363.3, 370.1, 288, 9.4, 3, WHITE, '-c', { ...s('Posh Totty Designs', 8, '#3b434c', '#e8d0a0'), low: 3.5, bands: 1 }], [1362, 374.6, 285, 9.4, 3, WHITE, '-c', { ...s('Eclipse', 4, '#d8dc3c', BLACK), low: 3.4 }],
  [1360.6, 379.3, 286, 6.2, 2, WHITE, '-w', { ...s('Goodnews', 7, '#232326', WHITE), low: 3.4 }], [1359.2, 384.1, 288, 6, 2, WHITE, '', { ...s('P & A Leach', 2, '#a8623a', '#c83a2c', { board: '#ece0c4' }), low: 3.3, slabs: [[0, 0.05, 0, 2.7, 0.08, '#ecebe5']], glass: [[0.36, 0.66, 3.9, 5.4, 1, 2, '#9a8266']], art: [['union', 0.38, 0.64, 4, 5.3]] }],
  [1357.8, 388.8, 284, 5.9, 2, WHITE, '', { ...s('Crystals', 8, '#1fa8a0', '#e0f4f0'), low: 3.2, glass: [[0.28, 0.62, 4.1, 5.3, 3, 1, WHITE]] }], [1356.5, 393.6, 286, 6, 2, '#a8c4b8', '-w-', { ...s('The Guarana Company', 1, '#1f6f74', WHITE), low: 3.3, art: [['mural', 3.5, 5.9, 'leaves', ['#4f8a5a', '#6fa06a', '#c878a0', '#3f6f4a'], [[0.3, 0.7]]]] }],
  [1355.2, 398.2, 285, 6, 2, WHITE, 'w-', { ...s('We Love Falafel', 5, '#3f9a78', WHITE), low: 3.3, slabs: [[0, 1, 0, 0.5, 0.06, '#e0703a']] }], [1353.9, 402.9, 286, 6.3, 2, WHITE, 'w-', { ...s('Independent Rag', 2, '#2f7fd8', WHITE), low: 3.4, pilasters: [0.07], bands: 1 }],
  [1355.4, 408.5, 286, 6.4, 2, WHITE, 'ww', { ...s('iO Gallery', 8, '#4f9a92', '#1f3a38', { awning: '#1f4a40' }), low: 3.3, pilasters: [0.95], also: [[193, '', {}]] }],
  [1348.6, 420.8, 287, 6.6, 2, '#373a48', 'w-', { ...s('The Flour Pot Bakery', 1, '#2f3038', '#d8d4c8'), low: 3.5, bands: 1, also: [[12, '', {}]] }], [1349.5, 426.2, 286, 6, 2, '#2a7f94', '-w', { ...s('Clippers', 3, '#267486', '#e8f0ee'), low: 3.4 }],
  [1348.8, 431.1, 286, 8, 3, '#eee6de', '', { ...s('Solera Tapas', 1, '#28282a', '#e8e0c8'), low: 3.2, glass: [[0.35, 0.65, 3.6, 5.1, 2, 2, '#7a4a30'], [0.35, 0.65, 5.9, 7.3, 2, 2, '#7a4a30']], slabs: [[0.78, 0.98, 0.1, 2.7, 0.08, '#ecebe5'], [0.02, 0.1, 0, 2.7, 0.08, '#ecebe5']] }],
  [1347.4, 435.8, 285, 6, 2, '#efe6d0', '', { doors: [[0.8, '#3a2f2a']], glass: [[0.2, 0.52, 1, 2.6, 2, 2, '#c8a040'], [0.2, 0.52, 3.7, 5.3, 2, 2, '#c8a040']] }], [1343.3, 439.3, 285, 6, 2, WHITE, '-w-', { ...s('Brighton Guitars', 0, '#2a3f5a', '#c8e4f4'), low: 3.1, art: [['guitars']] }],
  [1342, 443.6, 285, 6, 2, WHITE, '-w-', { ...s('Bonsai Ko', 1, '#c8303a', WHITE), low: 3.2 }], [1344.8, 448.3, 285, 6, 2, WHITE, '-w', { ...s('Flock', 2, '#454957', '#e8e8e4'), low: 3.2, slabs: [[0.06, 0.24, 0.1, 2.2, 0.07, '#c8303a']] }],
  [1341.4, 452.8, 288, 6, 2, WHITE, '-w-', { ...s('Brighton Dental Care', 4, '#b4ccdc', '#2a4070'), low: 3.2 }], [1336.6, 456.9, 285, 6.2, 2, WHITE, '--', { ...s('Across the Tracks', 8, '#e4e6e6', BLACK), low: 3.6, also: [[196, '-w', { shops: [{ name: 'Across the Tracks', sort: 8, paint: '#e4e6e6', ink: BLACK }] }]] }],
  // Sydney Street, west side
  [1350.3, 340.6, 108, 7.2, 2, '#55565a', '', { ...s('Yum-Yum Oriental Market', 7, '#c8202c', '#f0e020', { front: 1 }), low: 3.6, flat: 1, glass: [[0.06, 0.94, 3.8, 5.7, 6, 1, WHITE]], slabs: [[0.05, 0.95, 5.9, 7.1, 0.06, '#66645f'], [0.6, 0.85, 5.95, 7.05, 0.08, '#e8e6e0']] }],
  [1351.3, 348.1, 105, 6.1, 2, '#66696e', '-w', { ...s('Silversmiths', 8, '#4a4e54', '#d8b060'), low: 3.3 }], [1350.1, 352.7, 107, 6.2, 2, WHITE, '-r', { ...s('Gander', 8, '#b4bc3c', '#2a2c24', { awning: '#d8d4b8' }), low: 3.3 }],
  [1349, 357, 101, 6, 2, '#34463f', '-w-', { ...s('Gunns', 7, '#c09a6a', '#2a241c'), low: 3.3, art: [['mural', 3.6, 5.8, 'hearts', ['#e8e4da', '#d84a4a'], [[0.3, 0.72]]]] }], [1347.9, 361.3, 108, 6.1, 2, '#efeadc', '-w-', { ...s('Sea Gypsy', 2, '#e6e2d6', '#2f7a5a'), low: 3.4 }],
  [1346.5, 365.9, 106, 9.2, 3, WHITE, '-w', { ...s('Sugarhill', 2, '#e8e6e4', BLACK), low: 3.4, wins: [[0.42, 1, 1.5], [0.42, 2, 1.4]] }], [1345.1, 370.6, 107, 9.4, 3, '#f0ede2', '-c', { ...s('Cafe Sixteen', 1, '#2f4470', '#e8eaf0'), low: 3.4 }],
  [1343.8, 375.3, 104, 6, 2, '#e0609c', '-w', { ...s('Books for Amnesty', 8, '#e0609c', BLACK, { board: '#f0eee8' }), low: 3.2, slabs: [[0.62, 0.86, 4, 5.3, 0.05, '#26262a']] }], [1339, 379.1, 107, 6.6, 2, WHITE, '', { ...s('The Roastery', 1, '#3c3e44', '#e0c8a0'), low: 3.6, flat: 1, glass: [[0.08, 0.4, 4.1, 5.9, 2, 1, '#4a4c50'], [0.58, 0.92, 4.1, 5.9, 2, 1, '#4a4c50']], decks: [[0.08, 0.4, 4.1, 0.08, 'iron'], [0.58, 0.92, 4.1, 0.08, 'iron']] }],
  [1337.7, 383.7, 105, 6.6, 2, WHITE, '', { ...s('The Roastery', 1, '#3c3e44', '#e0c8a0'), low: 3.6, flat: 1, glass: [[0.08, 0.4, 4.1, 5.9, 2, 1, '#4a4c50'], [0.58, 0.92, 4.1, 5.9, 2, 1, '#4a4c50']] }], [1340.1, 389.4, 108, 6, 2, WHITE, '-w', { ...s('Si Signore', 1, '#3a3d44', '#e8e6e0', { awning: '#7f8086' }), low: 3.5 }],
  [1338.7, 394.2, 104, 5.9, 2, '#566055', '-w-', { ...s('The Crop', 1, '#2a2f2c', '#d0b070'), low: 3.3 }], [1337.3, 399.1, 106, 6, 2, WHITE, '-w', { ...s('Kerrie Berrie', 8, '#f0eee8', BLACK), low: 3.1, art: [['mural', 3.5, 5.8, 'spots', ['#e87aa8', '#f0a0c0', '#d84a90'], [[0.12, 0.47]]]], slabs: [[0.03, 0.2, 0.1, 2.5, 0.07, '#4ac07a']] }],
  [1335.4, 405.8, 106, 6.6, 2, '#7a8a74', 'wwww', { ...s('The Green Dragon', 6, '#6f7f6a', '#d8c890', { front: 3 }), low: 3.5, bands: 1 }], [1333.4, 412.4, 107, 6.1, 2, '#7d8084', '-w-', { ...s('Frame Factory', 0, '#2c2d31', '#d8dade'), low: 3.4 }],
  [1329.5, 416.3, 105, 6.6, 2, '#a85aa0', '', { ...s('Dirty Harry', 2, '#2a2f5a', WHITE), low: 3.3, flat: 1, glass: [[0.36, 0.6, 4.4, 5.6, 4, 2, '#6a3a80']], art: [['mural', 3.5, 6.4, 'robots', ['#4a3a34', '#b08058', '#6a5040', '#e8e0e8'], [[0.33, 0.63]]]] }],
  [1328.1, 421.1, 108, 7, 2, '#2c2c30', '', { ...s("Dave's Comics", 8, '#c8303a', WHITE), low: 3.3, flat: 1, glass: [[0.52, 0.76, 4.3, 5.8, 2, 2, '#c8303a']], slabs: [[0.04, 0.96, 6.2, 6.85, 0.05, '#c84a40'], [0.055, 0.945, 6.25, 6.8, 0.06, '#26262a']], text: [['The graphic novel shop', 0.5, 6.52, 0.34, '#f0eee8', 0.85, 0.08]], art: [['mural', 3.5, 6.1, 'comics', ['#f0eee8', '#3a3a3f', '#5fa0d0', '#e8b89a'], [[0.5, 0.78]]]] }],
  [1329.3, 426.1, 106, 6, 2, '#efe6d0', '-w', { ...s('Pen to Paper', 8, '#c8303a', '#f0e8d8'), low: 3.4 }], [1327.9, 430.7, 105, 6, 2, '#33343a', '-w-', { ...s("Dave's Comics", 8, '#3a3a40', '#e8e6e0'), low: 3.3, art: [['mural', 3.5, 5.8, 'comics', ['#5fb8d0', '#d83a3a', '#3f6fd0', '#f0eee8', '#2a2a30'], [[0.36, 0.66]]]] }],
  [1326.7, 435.2, 105, 6.1, 2, '#4a494f', '', { ...s('Curiouser & Curiouser', 8, '#2f2f34', '#e0dcd0'), low: 3.4, stand: [[0.34, 1, 2, 0, 1.7]], wins: [] }], [1325.5, 439.5, 108, 6, 2, '#f0e8d4', '', { ...s('Tribal UK', 8, '#e0cfa0', '#8a6a34'), low: 3.4, glass: [[0.3, 0.58, 4, 5.5, 4, 3, '#efeadc']], art: [['mural', 3.5, 5.9, 'rings', ['#b8a890', '#8f8478'], [[0.27, 0.61]]]] }],
  [1325.2, 445, 106, 6.4, 2, '#f0c4b0', '', { ...s('Zoingimage', 8, '#2f8fe0', WHITE), low: 3.6, flat: 1, bands: 1, glass: [[0.06, 0.17, 4.1, 5.7, 2, 2, '#2c2a30'], [0.34, 0.48, 4.1, 5.7, 3, 2, '#2c2a30'], [0.7, 0.82, 4.1, 5.8, 3, 2, '#2c2a30']], art: [['mural', 3.7, 6.2, 'fronds', ['#3f58b8', '#f08a50', '#f0eee8', '#b890d0'], [[0.05, 0.18], [0.33, 0.49], [0.69, 0.83]]]] }],
  [1323.6, 452.4, 188, 6.4, 2, '#f0c4b0', '', { ...s('Cubitts', 0, '#3a3f48', '#e0e0dc'), low: 3.6, flat: 1, glass: [[0.3, 0.7, 4.1, 5.7, 3, 1, '#2c2a30']], art: [['mural', 3.7, 6.2, 'fronds', ['#3f58b8', '#f08a50', '#f0eee8', '#b890d0'], [[0.28, 0.72]]]], also: [[104, '', { shops: [{ name: 'Cubitts', sort: 0, paint: '#3a3f48', ink: '#e0e0dc' }], glass: [[0.15, 0.3, 4.1, 5.7, 2, 1, '#2c2a30'], [0.6, 0.76, 4.1, 5.7, 2, 1, '#2c2a30']], art: [['mural', 3.7, 6.2, 'fronds', ['#3f58b8', '#f08a50', '#f0eee8', '#b890d0'], [[0.13, 0.32], [0.58, 0.78]]]] }]] }],
  // Gardner Street, east side from the north
  [1255, 613, 283, 7.8, 3, UMBER, '-w', { ...s('Bromptons', 0, '#3f2a2a', '#e8e0d0'), low: 3.5, look: 'brick', art: [['specs', 0.2, 0.8, 3.75]] }], [1253.7, 617.9, 285, 7.8, 3, UMBER, '-w', { ...s('Vitas', 8, '#7f8488', WHITE), low: 3.5, look: 'brick' }],
  [1252.5, 622.6, 286, 7.7, 3, '#e9e0c4', '-w', { ...s('Yue', 1, '#2c2a2e', '#2c2a2e', { board: '#e08aa8' }), low: 3.5 }], [1251.1, 627.5, 286, 7.7, 3, '#e9e0c4', 'ww', { ...s('Punktured', 4, '#3fb8b0', '#2a1c2a'), low: 3.5, slabs: [[0, 0.06, 0, 3.3, 0.12, '#e0308c'], [0.94, 1, 0, 3.3, 0.12, '#e0308c']], art: [['squid', 0.5, 3.9]] }],
  [1252.5, 633.1, 285, 7.7, 3, '#8fb0bc', '-w', { ...s('Jump the Gun', 2, '#26272b', '#e8e4d8'), low: 3.5 }], [1251.1, 637.5, 288, 7.7, 3, '#ccd4e4', 'w-', { ...s('', 0, '#d8a888', BLACK), low: 3.5, slabs: BLANK(0.28, 3.9, 6.1) }],
  [1251.1, 642.5, 287, 7.7, 3, '#ccd4e4', '-w', { ...s('North Laine Hair Co', 3, '#7f828c', WHITE), low: 3.5, slabs: BLANK(0.72, 3.9, 6.1) }], [1246.9, 646.4, 286, 7.7, 3, WHITE, 'c-', { ...s('Ollie Quinn', 0, '#e8dcc4', BLACK), low: 3.5, slabs: BLANK(0.17, 3.9, 6.1) }],
  [1249.2, 654.1, 287, 7.7, 3, '#e08cc4', 'c-', { ...s('JoJo Maman Bebe', 2, '#9aa4ae', '#26344f'), low: 3.5 }], [1244.9, 656.3, 286, 7.8, 3, '#4f80c0', '-c', { ...s('Bird & Blend', 8, '#eceae4', '#1f4fb0'), low: 3.5, art: [['mural', 3.6, 7.6, 'clouds', ['#f0f0ec', '#1f4fb0', '#a8c8e4'], [[0.06, 0.67]]]] }],
  [1241.7, 660.2, 287, 7.7, 3, '#dcd6ca', 'c-', { ...s('Nola', 2, '#c9c0aa', BLACK), low: 3.5 }], [1240.3, 664.9, 286, 7.7, 3, WHITE, 'c-', { ...s('', 8, '#c8303a', WHITE), low: 3.5, to: 2, art: [['mural', 3.6, 7.6, 'dots', ['#e8b820', '#3f8fd0', '#d8486a', '#4fa860', '#e07a30'], [[0.33, 0.94]]]] }],
  [1242.4, 678.1, 286, 8.4, 2, '#55585d', '', { shop: { paint: '#2c2d31' }, shops: [{ to: 0.21, name: 'Brod + Wolf', sort: 1, paint: '#2c2d31', ink: '#e8e0d0' }, { to: 0.68, name: 'Gourmet Burger Kitchen', sort: 1, paint: '#c9c6bc', ink: '#8a5a10' }, { name: "Duke's at Komedia", sort: 1, paint: '#26272b', ink: '#f0eee8' }].map(v => ({ striped: false, ...v })), low: 3.8, flat: 1, slabs: [...up(40, 0, 0.025).map(f => [f, f + 0.007, 3.9, 8.3, 0.06, '#66696e']), [0.36, 0.72, 4.8, 6.9, 0.14, '#3a3c40']], text: [['KOMEDIA', 0.54, 5.35, 1.3, '#f2efe6', 0.34, 0.2]], art: [['kick', 0.8]] }],
  [1233.3, 693.6, 286, 6.6, 2, '#c9d2cc', 'c-', { ...s('Medlar', 1, '#26272b', '#e8e0c8'), low: 3.4, bay: '#4a4e50', art: [['clock', 0.22, 5.3]] }], [1231.9, 698.3, 287, 8.6, 3, '#2a857a', 'c-', { ...s('Bao Bun', 1, '#eceae4', '#1c1d20', { board: '#b98a5a' }), low: 3.6, bay: WHITE }],
  [1230.6, 702.9, 284, 8.4, 3, UMBER, '', { ...s('The Gardener', 8, '#b98a5a', '#26341f'), low: 3.6, look: 'brick', slabs: [[0, 1, 3.6, 6.1, 0.03, '#e6e3da']], glass: [[0.2, 0.8, 4.1, 5.5, 4, 1, '#2f6a4a', 0.05], [0.2, 0.8, 6.5, 7.8, 4, 1, '#2f6a4a']] }], [1229.3, 707.6, 287, 8, 3, '#dcd0c4', 'ww', { ...s('New Fabric Fair', 0, '#6a5448', '#f0e8d8', { awning: '#6f5442' }), low: 3.5 }],
  [1226.4, 712, 286, 7.8, 3, '#e6e4de', '-w', { ...s('Lavash', 1, '#4a5260', '#e8d8a8'), low: 3.5 }], [1225, 716.8, 286, 8, 3, '#e4e0d6', '-c', { ...s('Tattoo', 4, '#1f3a30', '#e0c878'), low: 3.5, bay: '#3a4254' }],
  [1225.1, 722, 286, 8, 3, '#d8c8c8', 'c', { ...s('Simply Urban', 2, '#3a3c40', WHITE), low: 3.5 }], [1222.4, 726.4, 287, 8, 3, '#eee4cc', '-c', { ...s('North Laine News & Off Licence', 7, '#4a3a34', '#f0e0b0'), low: 3.5 }],
  [1221.1, 731, 285, 8, 3, '#e6e4de', '-c', { ...s('Kooks', 1, '#2c2d31', '#e8c870'), low: 3.5 }], [1222.9, 736.6, 203, 8, 2, '#efe6d0', 'w-ww-w', { ...s('Reporter', 0, '#eee6d4', '#8a1f28', { awning: '#b8303a' }), low: 3.8, attic: 2.6, roof: '#3f4248', bands: 1, also: [[285, '', { shops: [{ name: '', sort: 0, paint: '#eee6d4', ink: BLACK, awning: '#b8303a' }] }]] }],
  // Gardner Street, west side
  [1237.8, 606.6, 107, 9, 3, '#eadfc8', '-w', { ...s('', 0, '#e4dcc8', BLACK), low: 3.7 }], [1236.5, 611.2, 105, 9, 3, '#e4dccc', '-w', { ...s('Teas & Coffees', 1, '#26272b', '#f0e8d0'), low: 3.7 }],
  [1235.2, 615.8, 107, 9, 3, '#e6decb', '-c', { ...s('Eden', 2, '#f0eee8', BLACK), low: 3.7, to: 2 }], [1233.8, 620.5, 106, 9, 3, '#2f4a58', '-w', { ...s('Starfish', 8, '#26343c', '#e8d8b0'), low: 3.7 }],
  [1232.5, 625.1, 105, 9, 3, '#8fc4e4', '-w', { ...s('Cornish Pasty Shop', 5, '#26272b', '#f0c84a'), low: 3.7, art: [['mural', 3.8, 8.8, 'stripes', ['#2f6fc0', '#f0f0ec'], [[0.12, 0.48]]], ['bird', 0.76, 6.6]] }], [1231.1, 629.9, 108, 9, 3, '#d9d8d3', '-w', { ...s('', 8, '#e8dcc0', BLACK), low: 3.7, art: [['bell', 0.8, 5.2]] }],
  [1229.7, 634.8, 105, 9, 3, WHITE, '-c', { ...s('Photomatic', 0, '#a8d4e0', '#5a3420'), low: 3.7, bay: '#d8384a' }], [1228.4, 639.4, 107, 9, 3, '#eee4cc', '-c', { ...s('JFil Fil', 1, '#2a4a3c', '#e05a4a'), low: 3.7 }],
  [1227, 643.9, 108, 9, 3, WHITE, '-c', { ...s("Pandora's Box", 8, '#eceae4', '#3a2a4a'), low: 3.7 }], [1225.6, 648.6, 106, 9, 3, WHITE, '-c', { ...s('Marrakech House', 8, '#eceae4', '#8a4a20'), low: 3.7 }],
  [1224.2, 653.5, 106, 9, 3, '#7a5aa8', '-c', { ...s('Kissing Fish', 8, '#2fa0bc', WHITE), low: 3.7, bay: '#7a5236' }], [1222.8, 658.3, 107, 9, 3, '#c9d0dc', '-c', { ...s('Luigi', 2, '#c0a078', BLACK), low: 3.7 }],
  [1221.5, 662.7, 106, 9, 3, '#9aa0ac', '-c', { ...s('Simon Webster Hair', 3, '#26272b', WHITE), low: 3.7, bay: '#4a4e58' }], [1220.3, 666.9, 106, 9, 3, '#ece2b4', '-c', { ...s('Wideye', 0, '#4a342a', '#e8dcc0'), low: 3.7 }],
  [1219, 671.3, 107, 9, 3, WHITE, '-c', { ...s('', 8, '#2a4054', WHITE), low: 3.7 }], [1217.7, 676, 105, 9, 3, '#c4c0d0', '-c', { ...s('', 8, '#8f9298', WHITE), low: 3.7 }],
  [1216.3, 681.1, 106, 9, 3, '#eceae5', 'www', { ...s('Vegetarian Shoes', 2, '#26272b', '#6fc04a'), low: 3.7, slabs: [[0, 1, 2.7, 2.8, 0.1, '#4a9a3a']] }], [1214.8, 686.2, 107, 9, 3, '#2f6fd0', '-w', { ...s('Toby Tiger', 2, '#2f6fd0', '#f0e020'), low: 3.7, art: [['mural', 3.8, 8.8, 'sticks', ['#e8302a', '#f0c020', '#4fb84a', '#f0f0ec', '#e87aa8'], [[0.14, 0.5]]]] }],
  [1213.4, 690.8, 107, 9, 3, '#f0c01e', '', { ...s('The Spice Shop', 7, '#d8a818', '#8a1f1c'), low: 3.7, glass: G([4.2, 6.8], [0.2, 0.44, 1.6, 2, 2, '#b8281f'], [0.6, 0.84, 1.6, 2, 2, '#b8281f']) }], [1212, 695.7, 105, 11.5, 4, '#efe6d2', 'c', { ...s('Whirligig', 8, '#eceae4', '#c8303a'), low: 3.7, to: 2, bands: 1 }],
  [1210.5, 700.5, 107, 9, 3, '#eee4cc', '-c', { ...s('Red Eye', 2, '#26272b', '#e04a40'), low: 3.7 }], [1209.1, 705.1, 107, 9, 3, '#c9c6d4', '-c', { ...s('Akimoto', 1, '#c08a4a', '#26201a'), low: 3.7 }],
  [1207.7, 709.9, 106, 9, 3, '#8fd4d8', '-w', { ...s('Daisy Daisy', 2, '#eceae4', '#2a8f94'), low: 3.7, art: [['mural', 3.8, 8.8, 'daisies', ['#f4f2ea', '#f0c020'], [[0.12, 0.5]]]] }], [1206.3, 714.5, 108, 9, 3, '#eee6da', '-c', { ...s('Pearls', 8, '#c8283c', WHITE), low: 3.7, bay: '#c8283c' }],
  [1205, 719.2, 105, 9, 3, '#e6e2d8', 'ww', { ...s('The Deli', 7, '#3a3c44', '#e8dcc0'), low: 3.7 }], [1202.5, 723.9, 106, 9, 3, '#e4e0d8', '-c', { ...s('Mammoth Vintage', 2, '#3a3c44', '#e8c878'), low: 3.7, bay: '#3a3c44' }],
  [1200.9, 729.2, 106, 9, 3, '#7f9688', 'ww', { ...s('Gelato Gusto', 1, '#6f8a78', '#f4e8e0', { awning: '#d8606a' }), low: 3.7, bands: 1, also: [[194, '--w', { shops: [{ to: 0.55, name: 'Gelato Gusto', sort: 1, paint: '#6f8a78', ink: '#f4e8e0', awning: '#d8606a' }, { name: 'Gelato Gusto', sort: 1, paint: '#6f8a78', ink: '#f4e8e0' }], art: [['cone', 0.72, 5.2]] }]] }],
  // Bond Street, west side from the north
  [1193.7, 749.6, 107, 9.6, 3, '#34313a', 'w-w-w', { ...s('Gresham Blake', 2, '#2b2830', '#d8b060'), low: 3.9, roof: '#7a4a3c', bands: 1, art: [['emblem', 0.5, 6.2]], also: [[21, 'w-w-w', { shops: [{ name: 'Gresham Blake', sort: 2, paint: '#2b2830', ink: '#d8b060' }] }]] }],
  [1191.6, 756.5, 107, 8.5, 3, '#e6e4de', '', { ...s('Taylors of Bond St', 8, '#23282c', '#e0c070'), low: 3.6, wins: [[0.28, 1, 1.4], [0.28, 2, 1.4], [0.76, 2, 0.8]] }], [1190.3, 761, 108, 8.2, 2, '#4a4c50', '', { ...s('Dead Wax Social', 1, '#d8202c', '#f0eee8', { front: 1 }), low: 3.9, wins: [[0.5, 1, 1.3]], arches: [[0.5, 3.9, 1.1, '#d8202c', 0]] }],
  [1189, 764.9, 108, 8.4, 3, '#eee6d4', '-w', { ...s('Jaba Yard', 1, '#a9a89e', BLACK), low: 3.6 }], [1185, 769.1, 110, 8.4, 3, '#eee6d4', '', { ...s('Jaba Yard', 1, '#a9a89e', BLACK), low: 3.6, wins: [[0.3, 1, 1.4], [0.3, 2, 1.4]], rails: [[0.3, 1, 1.7, 0.4], [0.3, 2, 1.7, 0.4]] }],
  [1185.8, 774.8, 108, 8.6, 3, '#a8684a', '-c', { ...s('Lavender Room', 8, '#3a404e', '#e0d0e8'), low: 3.6, look: 'brick', bay: '#33353a' }], [1186.2, 780.1, 106, 8.6, 3, '#a8684a', '-c', { ...s('Bond Street Coffee', 1, '#1f4a78', '#f0eee8'), low: 3.6, look: 'brick', bay: WHITE }],
  [1181.3, 784.8, 107, 8.8, 3, '#3a4668', 'ww', { ...s('Hold', 2, '#2c3654', '#e0c070'), low: 3.6, bands: 1, art: [['ring', 0.5, 6]] }],
  [1174.9, 794.8, 107, 8.8, 3, UMBER, '-cc-c', { shop: { paint: '#26272b' }, shops: [{ to: 0.4, name: 'Enter Gallery', sort: 0, paint: '#1f2024', ink: '#f0eee8' }, { to: 0.7, name: 'Enter Gallery', sort: 0, paint: '#26272b', ink: '#f0eee8' }, { name: 'Ace & Tate', sort: 0, paint: '#eceae4', ink: '#26272b' }].map(v => ({ striped: false, ...v })), low: 3.8, look: 'brick', bays: '#eceae5', slabs: [[0, 0.4, 3.75, 4.05, 0.45, '#1f2024']] }],
  [1173.8, 812.5, 108, 8.2, 2, '#e6e6e2', '', { shop: { paint: '#2350b0' }, shops: [{ to: 0.5, name: 'Clarkes', sort: 0, paint: '#2350b0', ink: WHITE }, { name: 'Pretty Eccentric', sort: 2, paint: '#a9a79c', ink: BLACK }].map(v => ({ striped: false, ...v })), low: 3.7, slabs: [[0.5, 1, 3.75, 8.05, 0.03, '#5f6468']], glass: G([4.7], [0.1, 0.2, 2, 2, 2], [0.31, 0.41, 2, 2, 2], [0.6, 0.7, 2, 2, 2, WHITE, 0.05], [0.81, 0.91, 2, 2, 2, WHITE, 0.05]), dormers: [[0.28, 1.5], [0.74, 1.5]] }],
  [1169.3, 824.3, 108, 8.8, 3, '#96523f', '', { shop: { paint: '#eceae4' }, shops: [{ to: 0.6, name: 'Shakeaway', sort: 1, paint: '#eceae4', ink: '#c8308a' }, { name: 'Hugo Morris', sort: 2, paint: '#3f6f56', ink: '#f0e8d0' }].map(v => ({ striped: false, ...v })), low: 3.7, quoins: '#e6dcc4', slabs: [[0.6, 1, 3.75, 8.7, 0.05, '#eee4cc']], stand: [[0.3, 1, 2, 0, 2.6], [0.8, 1, 3, 0, 1.9]], glass: G([6.8], [0.18, 0.28, 1.4, 1, 2], [0.36, 0.46, 1.4, 1, 2]) }],
  [1162.3, 835.4, 109, 8.6, 3, '#f0e8c4', '', { shop: { paint: '#6f8a74' }, shops: [{ to: 0.5, name: 'Bagelman', sort: 5, paint: '#26272b', ink: '#f0c84a' }, { sort: 9, paint: '#6f8a74' }].map(v => ({ striped: false, ...v })), low: 3.7, slabs: [[0, 0.5, 3.75, 8.5, 0.03, '#e2e4e4']], glass: G([4.4, 6.7], [0.18, 0.34, 1.5, 2, 2, '#2c2d31', 0.05], [0.66, 0.82, 1.5, 2, 2]) }],
  [1165.9, 847, 107, 9, 3, WHITE, 'rr', { shop: { paint: '#4a2a50' }, shops: [{ to: 0.5, name: 'Loyfar', sort: 2, paint: '#26344f', ink: '#f0eee8' }, { name: 'Porta', sort: 1, paint: '#4a2a50', ink: '#e0c070' }].map(v => ({ striped: false, ...v })), low: 3.7, bands: 1 }],
  [1160.1, 855.2, 112, 9, 3, '#e4d8b8', 'www', { ...s('Route One', 2, '#2f3a44', WHITE), low: 3.7, bands: 1 }], [1157.2, 861.7, 117, 9, 3, '#eee4cc', 'ww', { ...s('', 9, '#26344f', WHITE), low: 3.7, bands: 1 }],
  // Bond Street, east side
  [1212.9, 760.1, 287, 7.6, 2, '#2f4c5c', 'w-w-w', { ...s('William the Fourth', 6, '#26404e', '#e0c070', { front: 3 }), low: 3.8, roof: '#7a4a3c', slabs: [[0.02, 0.14, 4.1, 7.3, 0.08, '#6a5648'], [0.86, 0.98, 4.1, 7.3, 0.08, '#6a5648']], also: [[21, 'w-w-w', { shops: [{ name: 'William the Fourth', sort: 6, front: 3, paint: '#26404e', ink: '#e0c070' }] }]] }],
  [1211.9, 768.2, 289, 5.8, 2, '#6f5560', '-w', { ...s('Tribeca', 2, '#5f4852', '#f0e0e0'), low: 3.4, roof: '#7a4a3c', dormers: [[0.6, 1.4]], slabs: [[0.05, 0.22, 0.1, 2.4, 0.08, '#e07a30']] }], [1210.6, 773.1, 285, 8.3, 3, WHITE, 'c', { ...s('Embassy London', 2, '#26344f', '#f0eee8'), low: 3.6 }],
  [1209, 778.5, 287, 8.4, 3, '#f0ebdc', '-c', { ...s('', 9, '#8f9298', WHITE), low: 3.6 }], [1207.3, 784.1, 289, 8.8, 3, '#eee4cc', '-c', { ...s('Flint Owl Bakery', 1, '#1f2a38', '#e8dcc0'), low: 3.7 }],
  [1205.8, 789.5, 281, 8.8, 3, '#8f9298', 'c', { ...s('Badger', 2, '#6f747c', '#f0eee8'), low: 3.7 }], [1207.5, 794.7, 288, 9, 3, '#7c8088', '', { ...s('Badger', 2, '#6f747c', '#f0eee8'), low: 3.7, bands: 1, glass: G([4.4, 7], [0.14, 0.34, 1.6, 1, 2], [0.4, 0.6, 1.6, 1, 2], [0.66, 0.86, 1.6, 1, 2]) }],
  [1202.9, 800.5, 287, 7.6, 2, WHITE, 'ww', { ...s('Sass & Belle', 8, '#6f9a80', '#f0eee8'), low: 3.8, attic: 2.4, bands: 1, text: [['THE WHEAT SHEAF INN', 0.5, 7, 0.36, '#3a3a3c', 0.85]] }],
  [1201.2, 805.9, 284, 8, 2, WHITE, '', { shop: { paint: '#26272b' }, shops: [{ to: 0.5, name: 'Collectif', sort: 2, paint: '#26272b', ink: '#f0eee8' }, { name: 'This Is Not a Butchers', sort: 1, paint: '#2fa03a', ink: '#f0eee8' }].map(v => ({ striped: false, ...v })), low: 3.8, glass: G([4.7], [0.08, 0.42, 1.9, 4, 2], [0.58, 0.92, 1.9, 4, 2]) }],
  [1198.6, 817.1, 286, 7.4, 2, '#96523f', 'wwwww', { shop: { paint: '#26344f' }, shops: [{ to: 0.65, name: 'Silverado', sort: 8, paint: '#26344f', ink: '#d8dade' }, { sort: 9, paint: '#3a3c40' }].map(v => ({ striped: false, ...v })), low: 3.7 }],
  [1193.8, 825.4, 288, 8.8, 3, '#ece2c8', 'cc', { ...s('Costa', 1, '#8a1f34', WHITE), low: 3.8, attic: 2.4, bands: 2 }],
  [1210.4, 839.5, 287, 5.3, 2, '#e4e2dc', '', { low: 3.7, shop: { paint: '#e4e2dc' }, shops: [{ to: 0.17, sort: 8, paint: '#e884b0' }, { to: 0.36, sort: 8, paint: '#eceae4' }, { to: 0.56, name: 'Stage One', sort: 2, paint: '#3c3d42', ink: '#e04a40' }, { to: 0.76, name: 'Theatre Royal Stage Door', sort: 9, paint: '#b8283a', ink: WHITE }, { name: 'Malarkey', sort: 0, paint: '#c3d2da', ink: '#b88a10' }].map(v => ({ striped: false, ...v })), roof: '#7a4a3c' }],
  [1181.6, 852.3, 290, 10.5, 3, '#efe6d0', 'w-c-', { ...s('Caffe Nero', 1, '#26272b', '#a8d0f0', { awning: '#5f9fd0' }), low: 3.9, attic: 2.4, bands: 2 }], [1183, 861.9, 287, 8.8, 3, WHITE, 'c-', { ...s('Laines Master Cobbler', 8, '#6f747c', '#f0eee8'), low: 3.7, quoins: 1 }],
  [1178.7, 870.7, 299, 9.5, 3, UMBER, 'wwww', { shop: { paint: '#eceae4' }, shops: [{ to: 0.5, name: 'OG Kicks', sort: 2, paint: '#eceae4', ink: '#26272b' }, { name: 'Stay In Your Lane', sort: 2, paint: '#26272b', ink: '#f08ab8' }].map(v => ({ striped: false, ...v })), low: 3.8, look: 'brick', attic: 2.4, bands: 1 }],
];

export const SWEPT = 21;
// what house.js wants, for a front this long
export function laineFront(f, long) {
  const { also, ...more } = f[7] ?? {}, o = kempFront([...f.slice(0, 7), more], long);
  // the bays of these narrow houses are narrow too
  if (!more.stand) for (const v of o.bays) v[4] = Math.min(v[4], 2.6);
  // the house behind a built-out shop has storeys of its own height
  if (o.back) o.step = o.high / o.floors;
  o.swept = SWEPT;
  return o;
}
// finds them on the map and gives each its height, its kind and its names. What is not found comes back
export function northLaine(C) {
  const u = 1 / C.unit, left = [...LAINE], deg = Math.PI / 180;
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s, x0 = C.buildPts[s * 2] * u, z0 = C.buildPts[s * 2 + 1] * u;
    if (x0 < 1020 || x0 > 1480 || z0 < 320 || z0 > 960 || C.byHand.has(b)) continue;
    const p = Array.from({ length: n }, (_, k) => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u]), x = p.reduce((m, v) => m + v[0] / n, 0), z = p.reduce((m, v) => m + v[1] / n, 0), i = left.findIndex(f => Math.hypot(x - f[0], z - f[1]) < 0.4);
    if (i < 0 || C.own.has(b)) continue;
    const f = left.splice(i, 1)[0], also = f[7]?.also ?? [], way = f[2] * deg, wall = (k, m = (k + 1) % n) => Math.hypot(p[m][0] - p[k][0], p[m][1] - p[k][1]), looks = (k, w, m = (k + 1) % n) => ((p[m][1] - p[k][1]) * Math.sin(w) + (p[m][0] - p[k][0]) * Math.cos(w)) / (wall(k, m) || 1), d = [Math.sin(way), -Math.cos(way)];
    let keep = straight(p, way), main = 0;
    const [a, q] = [p[keep[0]], p[keep[1]]], line = (a[0] * d[0] + a[1] * d[1] + q[0] * d[0] + q[1] * d[1]) / 2, yard = also.length || wall(keep[0], keep[1]) < 3 || p.some((v, k) => !keep.includes(k) && v[0] * d[0] + v[1] * d[1] < line - 2.2);
    if (yard) {
      // it keeps its corners, but not the points in the middle of a wall
      keep = p.map((_, k) => k).filter(k => { const j = (k + n - 1) % n, m = (k + 1) % n, e = [p[m][0] - p[j][0], p[m][1] - p[j][1]]; return Math.abs((p[k][0] - p[j][0]) * e[1] - (p[k][1] - p[j][1]) * e[0]) / (Math.hypot(...e) || 1) > 0.12; });
      const N = keep.length, best = w => keep.reduce((m, k, j) => { const e = keep[(j + 1) % N], v = looks(k, w, e) > 0.8 ? wall(k, e) : 0; return v > m[0] ? [v, j] : m; }, [0, 0])[1];
      main = best(way);
      for (const v of also) v.at = best(v[0] * deg);
    }
    const N = keep.length, to = j => keep[(j + 1) % N], long = wall(keep[main], to(main)), sides = keep.map((k, j) => (j === main || (yard && looks(k, way, to(j)) > 0.8) ? 1 : C.wallSide[s + k])), party = [];
    sides.forEach((v, j) => { if (v === 2) party.push(j), (sides[j] = 0); });
    const o = { ...laineFront(f, long), main, keep, sides, party };
    for (const [w, units, more, j = also.find(v => v[0] === w).at] of also) {
      const r = laineFront([0, 0, w, o.high, o.floors, o.color, units, { ...more, shop: more.shops && o.shop, ...(more.low ?? o.low) && { low: more.low ?? o.low } }], wall(keep[j], to(j))), { cols, wins, bays, doors, bands, slabs, glass, shops, art, text, arches, pilasters } = r;
      (o.walls ??= {})[j] = { cols, wins, bays, doors, bands, slabs, glass, art, text, arches, pilasters, ...(shops ? { shops: shops.map(v => ({ striped: false, ...v })) } : { store: 0 }) }, (sides[j] = 1), (o.party = o.party.filter(k => k !== j));
    }
    C.own.set(b, o), (C.buildTall[b] = Math.round(o.high * 2));
    C.buildLook[b] = (C.buildLook[b] & ~47) | C.looks.indexOf(o.look) | (o.shop ? 32 : 0);
    // the names are in the list above, not those of the map
    C.signsOn.delete(b), (C.wallSide[s + keep[main]] = 1);
    for (const w of [o, ...Object.values(o.walls ?? {})]) for (const t of [...(w.shops || []).map(v => v.name), ...(w.text || []).map(v => v[0])]) if (t) C.signs.push([b, keep[main], 50, 1, t]);
  }
  // the wall between two houses is not drawn on the map, because next door stands against it. Where next door is lower or further back it has to be
  const cell = (x, z) => Math.round(x / 16) * 4096 + Math.round(z / 16), by = new Set();
  for (const [b, o] of C.own) if (o.swept === SWEPT) for (const v of [-1, 0, 1]) for (const h of [-1, 0, 1]) by.add(cell(C.buildPts[C.buildAt[b] * 2] * u + v * 16, C.buildPts[C.buildAt[b] * 2 + 1] * u + h * 16));
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b];
    if (C.own.has(b) || C.byHand.has(b) || !by.has(cell(C.buildPts[s * 2] * u, C.buildPts[s * 2 + 1] * u))) continue;
    for (let k = s; k < s + C.buildLen[b]; k++) if (C.wallSide[k] === 2) C.wallSide[k] = 0;
  }
  return left;
}
