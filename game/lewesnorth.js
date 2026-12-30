// The fronts of Lewes Road north of the Gyratory, up to the universities: the old tram offices, the terrace, the student halls, Moulsecoomb. Worked out
// from photographs (most of August 2024) in the same way as lewesroad.js; none of them is a picture here, and names are in plain letters.
// No drawing in this file, so that the tests can read it. lewesnorthart.js draws the few things that no other street has.
import { place } from './northroad.js';
import { read } from './lewesroad.js';

export const SWEPT = 25;
// the footbridge from the student halls over the road: its feet on the far pavement, in metres from the front it starts at
export const FEET = { along: [18.3, 21.7], out: [30.8, 32.6] };
const WHITE = '#eceae3', PALEBRICK = '#ece6da', DARK = '#2b2d30', RED = '#96523f', GOLD = '#cfa878', TILE = '#7a5a4c', BLUE = '#2f5f9a', BROWN = '#8c6249', BRONZE = '#a5834a', STONE = '#d8d4c8';
const R = (x, z, way, high, floors, color, more) => [x, z, way, high, floors, color, '', long => read(long, floors, high, typeof more === 'function' ? more(long) : more)];
const line = (y, c = WHITE, o = 0.14, h = 0.16) => [0, 0, y, +(y + h).toFixed(2), o, c], plain = { store: 0 }, r2 = v => +v.toFixed(2), look = c => (c === BROWN || c === RED || c === GOLD ? 'brick' : 'terrace');
// one part of a long front, from a to b metres from the left as you face it
const part = (long, a, b, high, floors, color, more) => [Math.max(0, r2(1 - b / long)), r2(1 - a / long), high, floors, color, '', read(b - a, floors, high, more)];
// the little houses of the terrace: two storeys, a bay under a pointed gable on one side, a door on the other. side: where the bay is
const HOUSE = (side, color, { shop, board = WHITE } = {}) => {
  const m = side === 'L' ? 1.45 : 3.15, d = 4.6 - m;
  return { ...(shop ? { shop: { paint: shop[2], ink: shop[3] }, shops: [{ name: shop[0], sort: shop[1], paint: shop[2], ink: shop[3], striped: false }], low: 3.1 } : plain), look: look(color), roof: TILE, stack: 1, bays: color === RED ? STONE : color,
    up: shop ? `b${m}/2.3@1 w${r2(d)}/0.8@1` : `b${m}/2.3@01 w${r2(d)}/0.8@1`, doors: shop ? [] : [[r2(d), ['#3a3d44', WHITE, '#7a2f33', '#2f4f7a'][(color.charCodeAt(3) + color.charCodeAt(5)) % 4]]], gables: [[m, 2.7, 1.7, board, 0.75, color === RED ? STONE : color]], art: [['strips', m, 2.7, 1.7, board === WHITE ? '#cfcabd' : DARK, 0.78]] };
};
// the council's houses of the 1920s by The Highway: brown brick, a round window over the door, white windows
const COTTAGE = (door = WHITE, hedge) => l => ({ ...plain, look: 'brick', roof: TILE, stack: 1, up: `w${r2(l * 0.18)}/1.25 w${r2(l * 0.82)}/1.25`, doors: [[l / 2, door]], slabs: [[l / 2, 1.7, 2.35, 2.5, 0.55, WHITE]], art: [['eye', l / 2, 3.9, 0.42]], ...(hedge && { hedge: [[l * 0.22, l * 0.44, 4.6, 0.9, 1.3], [l * 0.84, l * 0.3, 4.6, 0.9, 1.3]] }) });
// the same with a small window there. end: half of the front is a pointed gable of brick
const SEMI = (door = WHITE, { hedge, end } = {}) => l => ({ ...plain, roof: TILE, stack: 1, up: `w${r2(l * 0.2)}/1.4 s${r2(l * 0.52)}/0.6@1 w${r2(l * 0.8)}/1.4`, doors: [[l * 0.52, door]], slabs: [[l * 0.52, 1.5, 2.3, 2.42, 0.6, WHITE], ...(end ? [[l * 0.2, l * 0.4, 0, 5.3, 0.06, '#8c6249']] : [])], ...(end && { gables: [[l * 0.2, l * 0.4, 1.7, '#8c6249', 0.08, '#8c6249']] }), ...(hedge && { hedge: [[l * 0.2, l * 0.38, 4.2, 0.8, 1.2], [l * 0.84, l * 0.3, 4.2, 0.8, 1.2]] }) });
// a pointed end that stands forward, and beside it the rest of the house with the door
const POINT = (rest, back) => l => ({ ...plain, roof: TILE, stack: 1, up: `w${r2(l / 2)}/1.4`, gables: [[l / 2, l - 0.1, r2(l * 0.45), WHITE, 0.05]], side: back.map(([way, w]) => [way, w, { up: `w${r2(w * 0.65)}/1@1`, doors: [[w * 0.55, WHITE]], slabs: [[0, 0, 0, 5.3, 0.02, rest]] }]) });
// red flats of three storeys with white balconies, one every eleven metres
const FLATS = () => l => {
  const n = Math.max(1, Math.round(l / 11)), k = l / n, at = f => Array.from({ length: n }, (_, i) => r2((i + f) * k)), few = l < 9.6;
  if (few) return { ...plain, look: 'brick', roof: TILE, up: `W${r2(l * 0.3)}/1.7 w${r2(l * 0.75)}/1.1`, slabs: [line(2.7, STONE, 0.05, 0.1), line(5.5, STONE, 0.05, 0.1)] };
  return { ...plain, look: 'brick', roof: TILE, stack: 1, up: [...at(0.13).map(m => `w${m}/1.5`), ...at(0.86).map(m => `w${m}/1.5`), ...at(0.5).map(m => `W${m}/3@12`), ...at(0.5).map(m => `W${m}/3.6@0`)].join(' '), slabs: at(0.5).map(m => [m, 4, 0, 0.9, 0.15, '#e4e2da']), decks: at(0.5).flatMap(m => [2.9, 5.7].map(y => [r2(1 - (m + 2.1) / l), r2(1 - (m - 2.1) / l), y, 1.1, '#e4e2da'])) };
};
// the student halls: white brick, small windows with a bronze shutter beside each, and two tall storeys of bronze and glass at the pavement
const HALL = (l, rows, y1, y0 = 7.2) => ({ art: [['grid', 0.8, l - 0.8, Math.round(l / 3), y0, y1, rows, 1.05, 1.75, { shut: BRONZE }], ['grid', 0.8, l - 0.8, Math.round(l / 3), 0, 7, 2, 1.5, 3, { frame: BRONZE, foot: 0 }]], slabs: [[0, 0, 3.05, 3.9, 0.03, BRONZE], line(r2(y1 - 0.05), WHITE, 0.06, 0.3)] });
// dark shiny tiles instead
const DIM = (l, rows, y1, y0) => ({ art: [['shiny', 0, l, y0, y1], ['grid', 0.6, l - 0.6, Math.round(l / 3.3), y0, y1, rows, 0.9, 2.2, { shut: DARK, o: 0.05 }]] });
const both = (ways, f) => ways.map(([way, l]) => [way, l, f(l)]);
// a long low shed with one name on it
const STORE = (high, ...signs) => l => ({ ...plain, flat: 1, look: 'works', slabs: [[0, 0, r2(high - 0.9), high, 0.15, '#3c4148'], [0, 0, 0, 2.7, 0.05, '#7b4a3a'], ...signs.map(([, m, w, c]) => [m * l, w, r2(high - 3), r2(high - 1.2), 0.12, c])], glass: [[l * 0.5, Math.min(12, l * 0.5), 0.2, 2.6, 6, 1, DARK, 0.08]], text: signs.map(([n, m, w, , ink]) => [n, m * l, r2(high - 2.1), 0.95, ink, w - 0.6, 0.18]) });

// each: the middle of its outline on the map, which way it looks, how high to the eaves, storeys, colour, and the rest
export const LEWESNORTH = [
  // EAST SIDE, going north. The offices of the tram depot, now music studios: red brick with stone, a clock over the way in, painted boards in the windows
  R(2378.17, -851.23, 297, 9, 2, RED, { split: [
    part(48.6, 0, 6.2, 6.2, 1, RED, { ...plain, look: 'brick', roof: TILE, arches: [[3.1, 2.9, 1.7, STONE]], glass: [[3.1, 3.2, 0.9, 2.9, 4, 2, WHITE]], gables: [[3.1, 6.2, 2.7, STONE, 0.1]], slabs: [line(5.6, STONE, 0.1, 0.25), line(0.75, STONE, 0.05, 0.15)] }),
    part(48.6, 6.2, 15, 5, 1, RED, { ...plain, look: 'brick', roof: TILE, slabs: [line(4.6, STONE, 0.15, 0.25), line(0.75, STONE, 0.05, 0.15), ...[1.6, 4.4, 7.2].map(m => [m, 2.3, 0.9, 3.7, 0.06, STONE])], art: [1.6, 4.4, 7.2].map(m => ['quilt', m, 1.9, 1.1, 3.5]) }),
    part(48.6, 15, 33.6, 9, 2, RED, { ...plain, look: 'brick', flat: 1, stone: STONE, up: 'h2/1.4@1 h4.6/1.4@1 h7.4/1.1@1 h11.2/1.1@1 h14/1.4@1 h16.6/1.4@1', arches: [[9.3, 2.5, 1.25, STONE]], doors: [[9.3, '#3a3d44']], slabs: [line(4.7, STONE, 0.12, 0.3), line(8.5, STONE, 0.25, 0.3), line(6, STONE, 0.03, 0.14), line(7.2, STONE, 0.03, 0.14), [0.6, 1.2, 0, 10, 0.12, RED], [18, 1.2, 0, 10, 0.12, RED], [9.3, 4.4, 8.8, 10.4, 0.2, RED], ...[2, 4.6, 14, 16.6].map(m => [m, 2, 0.9, 3.9, 0.06, STONE])], gables: [[9.3, 4.6, 2.3, STONE, 0.22, RED, 1.4]], text: [['BRIGHTON ELECTRIC', 9.3, 4.2, 0.4, '#3a3d44', 5]], art: [['tramclock', 9.3, 10.6, 0.75, 0.26], ...[2, 4.6, 14, 16.6].map(m => ['quilt', m, 1.6, 1.1, 3.7])] }),
    part(48.6, 33.6, 42.4, 5, 1, RED, { ...plain, look: 'brick', roof: TILE, slabs: [line(4.6, STONE, 0.15, 0.25), line(0.75, STONE, 0.05, 0.15), ...[1.6, 4.4, 7.2].map(m => [m, 2.3, 0.9, 3.7, 0.06, STONE])], art: [1.6, 4.4, 7.2].map(m => ['quilt', m, 1.9, 1.1, 3.5]) }),
    part(48.6, 42.4, 48.6, 6.2, 1, RED, { ...plain, look: 'brick', roof: TILE, arches: [[3.1, 2.9, 1.7, STONE]], art: [['quilt', 3.1, 3.2, 0.9, 2.9]], gables: [[3.1, 6.2, 2.7, STONE, 0.1]], slabs: [line(5.6, STONE, 0.1, 0.25), line(0.75, STONE, 0.05, 0.15)] }),
  ] }),
  R(2389.13, -881.93, 304, 5.9, 2, '#eceae3', HOUSE('R', '#eceae3', { shop: ['Groundswell Surf', 8, '#26272b', '#eceae3'], board: '#a0683c' })),
  R(2391.6, -886.6, 298, 5.9, 2, '#a9c8d8', HOUSE('L', '#a9c8d8')),
  R(2394.93, -892.25, 298, 5.9, 2, '#e6dcc2', { shop: { paint: '#dfe6ea', ink: BLUE }, shops: [{ name: 'Click Clean Clothes', sort: 9, paint: '#dfe6ea', ink: BLUE, striped: false }], low: 3.1, roof: TILE, stack: 1, up: 'w1.4/1.5@1 w4.75/0.9@1 w8.1/1.5@1', gables: [[1.4, 2.6, 1.6, WHITE, 0.3, '#e6dcc2'], [8.1, 2.6, 1.6, WHITE, 0.3, '#e6dcc2']] }),
  R(2397.67, -898.27, 298, 5.9, 2, '#eceae3', HOUSE('L', '#eceae3', { board: DARK })),
  R(2400.13, -902.97, 297, 5.9, 2, '#e6dcc2', HOUSE('R', '#e6dcc2')),
  R(2401.9, -906.37, 297, 5.9, 2, '#ecdfc4', HOUSE('L', '#ecdfc4')),
  R(2404.33, -911.03, 298, 5.9, 2, '#7a3f4a', HOUSE('R', '#7a3f4a')),
  R(2407, -914, 299, 5.9, 2, '#eceae3', HOUSE('L', '#eceae3')),
  R(2408.53, -918.93, 298, 5.9, 2, '#b04a3c', HOUSE('R', '#b04a3c')),
  R(2410.33, -922.43, 297, 5.9, 2, '#eceae3', HOUSE('L', '#eceae3')),
  R(2413.1, -926.87, 300, 5.9, 2, '#a9adb0', HOUSE('R', '#a9adb0')),
  R(2414.7, -930.67, 295, 5.9, 2, '#e6dcc2', HOUSE('L', '#e6dcc2')),
  R(2417.03, -935.27, 299, 5.9, 2, '#96523f', HOUSE('R', '#96523f', { shop: ['Sussex Curtain & Blind Co', 8, '#eceae3', '#2f5f9a'] })),
  R(2418.87, -938.57, 299, 5.9, 2, '#eceae3', HOUSE('L', '#eceae3')),
  R(2421.9, -942.77, 297, 5.9, 2, '#a9adb0', HOUSE('R', '#a9adb0')),
  R(2423.07, -946.67, 298, 5.9, 2, '#b04a3c', HOUSE('L', '#b04a3c')),
  R(2425.47, -951.23, 297, 5.9, 2, '#b4b6b6', HOUSE('R', '#b4b6b6')),
  R(2425.3, -956.05, 299, 5.9, 2, '#e6dcc2', HOUSE('L', '#e6dcc2')),
  R(2427.5, -960.1, 299, 5.9, 2, '#e6dcc2', HOUSE('R', '#e6dcc2')),
  R(2431.57, -962.8, 299, 5.9, 2, '#e6dcc2', HOUSE('L', '#e6dcc2')),
  R(2433.97, -967.4, 295, 5.9, 2, '#96523f', HOUSE('R', '#96523f')),
  R(2435.9, -971.23, 299, 5.9, 2, '#e6dcc2', HOUSE('L', '#e6dcc2', { shop: ['Nandzo Peri Peri', 5, '#26272b', '#5fae4a'] })),
  R(2438.27, -975.7, 298, 5.9, 2, '#eceae3', HOUSE('R', '#eceae3')),
  R(2440.1, -979.13, 297, 5.9, 2, '#96523f', HOUSE('L', '#96523f')),
  R(2442.47, -983.6, 299, 5.9, 2, '#a9adb0', HOUSE('R', '#a9adb0', { shop: ['China Kitchen', 5, '#b08a4a', '#26272b'] })),
  R(2444.4, -987.23, 298, 5.9, 2, '#a8443a', HOUSE('L', '#a8443a')),
  R(2446.83, -991.87, 298, 5.9, 2, '#5a5d62', HOUSE('R', '#5a5d62', { shop: ['Kebab Knight', 5, '#b8342f', '#eceae3'] })),
  R(2448.67, -995.4, 299, 5.9, 2, '#96523f', HOUSE('L', '#96523f', { shop: ['Pizza Knight', 5, '#b8342f', '#eceae3'] })),
  R(2451.13, -999.97, 299, 5.9, 2, '#96523f', HOUSE('R', '#96523f', { shop: ['The Terrace Barbers', 3, '#2b2d30', '#eceae3'] })),
  R(2453, -1003.6, 297, 5.9, 2, '#b04a3c', HOUSE('L', '#b04a3c', { shop: ['Red Dragon', 5, '#c8502a', '#e8c83a'] })),
  R(2455.33, -1008, 299, 5.9, 2, '#eceae3', HOUSE('R', '#eceae3', { shop: ['Binta\'s Cuisine', 5, '#26272b', '#eceae3'] })),
  R(2457.37, -1011.77, 298, 5.9, 2, '#eceae3', HOUSE('L', '#eceae3')),
  R(2459.37, -1016.3, 297, 5.9, 2, '#e6dcc2', HOUSE('R', '#e6dcc2')),
  R(2459.15, -1021.15, 297, 5.9, 2, '#96523f', HOUSE('L', '#96523f')),
  R(2463.57, -1024.3, 297, 5.9, 2, '#eceae3', HOUSE('R', '#eceae3', { shop: ['paydens', 9, '#e4eee6', '#2f7a5a'] })),
  R(2465.33, -1027.73, 298, 5.9, 2, '#eceae3', HOUSE('L', '#eceae3', { shop: ['pharmacy', 9, '#2f6fae', '#eceae3'] })),
  R(2467.93, -1032.37, 300, 5.9, 2, '#eceae3', HOUSE('R', '#eceae3')),
  R(2469.87, -1035.77, 298, 5.9, 2, '#b4c4d0', HOUSE('L', '#b4c4d0')),
  R(2472.47, -1040.53, 299, 5.9, 2, '#a8443a', HOUSE('R', '#a8443a')),
  R(2474.23, -1043.97, 297, 5.9, 2, '#eceae3', HOUSE('L', '#eceae3')),
  R(2475.9, -1048.6, 298, 5.9, 2, '#a9adb0', HOUSE('R', '#a9adb0')),
  // the long white building behind the terrace where people keep their things: only what one sees over the roofs
  R(2482.85, -1002.3, 298, 14.4, 4, WHITE, l => ({ ...plain, flat: 1, slabs: [line(13.7, STONE, 0.2, 0.7), ...[0, 1, 2, 3, 4, 5, 6].map(i => [r2(1 + i * (l - 2) / 6), 1.1, 6, 14.4, 0.25, RED])], art: [['grid', 2, l - 2, 18, 7, 13.6, 2, 3, 2.3, { frame: '#d9c9a0', bars: 3 }]], text: [['SELF STORAGE', l * 0.3, 10.2, 1, '#e8c83a', 12, 0.3]], side: [[28, 27.4, { slabs: [line(13.7, STONE, 0.2, 0.7), [1, 1.1, 0, 14.4, 0.25, RED], [13.7, 1.1, 0, 14.4, 0.25, RED], [26.4, 1.1, 0, 14.4, 0.25, RED], [13.7, 12, 3, 4.2, 0.3, '#3a3f38']], art: [['grid', 2, 25.4, 6, 0.5, 13.6, 4, 3, 2.2, { frame: '#d9c9a0', bars: 3 }]], text: [['SELF STORAGE', 13.7, 3.6, 0.8, '#e8c83a', 11, 0.34]] }]] })),
  // flats of yellow brick with black panels on the corner of Coombe Road, a carpet shop below
  R(2498.66, -1073.04, 299, 14.6, 5, GOLD, { ...plain, look: 'brick', flat: 1, art: [['grid', 5, 23, 5, 2.9, 14.4, 4, 1.7, 1.6, {}], ['grid', 29, 36, 2, 2.9, 14.4, 4, 1.7, 1.6, {}]], slabs: [[0, 0, 0, 2.9, 0.03, '#4a4d52'], [2.4, 3.8, 3, 11.4, 0.05, '#34363b'], [26, 5, 3, 13.6, 0.05, '#34363b'], line(14.2, STONE, 0.1, 0.3)], up: 'K2.4/2.4@123 K24.8/1.7@1234 K27.3/1.7@1234 K38.6/3@1234', decks: [[0.02, 0.1, 5.8, 1.1, 'iron'], [0.02, 0.1, 8.7, 1.1, 'iron'], [0.02, 0.1, 11.6, 1.1, 'iron'], [0.02, 0.1, 2.9, 1.1, 'iron']], glass: [[33, 13, 0.3, 2.5, 7, 1, DARK, 0.06], [12, 14, 0.3, 2.5, 7, 1, DARK, 0.06]], text: [['Carpetright', 34, 2.65, 0.42, WHITE, 8, 0.1]], side: [[209, 21.5, { up: 'K2.6/2.6@1234 K7/1.7@1234 K11/1.7@1234 K15/1.7@1234 K19/1.7@1234', slabs: [[0, 0, 0, 2.9, 0.03, '#4a4d52'], line(14.2, STONE, 0.1, 0.3)], decks: [[0.78, 0.98, 2.9, 1.1, 'iron'], [0.78, 0.98, 5.8, 1.1, 'iron'], [0.78, 0.98, 8.7, 1.1, 'iron'], [0.78, 0.98, 11.6, 1.1, 'iron']], glass: [[5, 8, 0.3, 2.5, 4, 1, DARK, 0.06]] }]] }),
  // halls of grey-brown brick with two pale bands
  R(2536.09, -1133.93, 296, 19.4, 6, '#8d7b6f', { ...plain, look: 'brick', flat: 1, art: [['grid', 0.8, 57.4, 17, 6.7, 15.8, 3, 1.15, 1.75, { frame: '#3a332e' }], ['grid', 0.8, 57.4, 17, 16.2, 19.2, 1, 1.15, 1.75, { frame: '#3a332e' }], ['grid', 29, 57.4, 8, 0.3, 6.1, 2, 1.5, 2, { frame: '#3a332e' }], ['panes', 0.5, 28, 0.2, 6, 18]], slabs: [line(6.3, STONE, 0.12, 0.35), line(15.9, STONE, 0.1, 0.25), line(19.1, STONE, 0.08, 0.3), [14.2, 27.6, 2.9, 3.6, 0.09, '#a9b3a4']], text: [['Student Castle', 9, 14.4, 1, WHITE, 12, 0.12]],
    side: [[210, 14.3, { art: [['grid', 0.8, 13.5, 4, 0.3, 19.2, 6, 1.15, 1.75, { frame: '#3a332e' }]], slabs: [line(6.3, STONE, 0.12, 0.35), line(15.9, STONE, 0.1, 0.25)] }], ...[[32, 12.2], [23, 7.6]].map(([way, l]) => [way, l, { art: [['grid', 0.8, l - 0.8, Math.round(l / 3), 6.7, 19.2, 4, 1.15, 1.75, { frame: '#3a332e' }], ['panes', 0.5, l - 0.5, 0.2, 6, Math.round(l / 1.6)]], slabs: [line(6.3, STONE, 0.12, 0.35), line(15.9, STONE, 0.1, 0.25)] }])] }),
  // the university's halls and what stands between them
  R(2556.75, -1170.5, 298, 25, 8, PALEBRICK, l => ({ ...plain, look: 'brick', flat: 1, ...HALL(l, 6, 24.6), side: both([[207, 20], [28, 20.4]], w => HALL(w, 6, 24.6)) })),
  R(2564.53, -1184.6, 299, 7.6, 2, '#565b61', { ...plain, flat: 1, up: 'K2/1.3@1 K5/1.3@1 K8/1.3@1 K11/1.3@1', slabs: [[0, 0, 0, 3.3, 0.02, '#33363a'], [1, 0.9, 0, 3.4, 0.1, STONE], [12, 0.9, 0, 3.4, 0.1, STONE], line(3.3, '#a9adb0', 0.15, 0.2)], glass: [[6.5, 9, 0.1, 3, 5, 1, DARK, 0.05]] }),
  R(2570.55, -1201.35, 298, 28.5, 9, PALEBRICK, l => ({ ...plain, look: 'brick', flat: 1, ...HALL(l, 7, 28.2, 7.8), slabs: [line(28.1, WHITE, 0.06, 0.3), [4.2, 5, 0, 7.3, 0.04, '#3a332e'], [11.6, 5, 0, 7.3, 0.04, '#3a332e'], [17.9, 3, 0, 7.3, 0.04, '#3a332e']], art: [HALL(l, 7, 28.2, 7.8).art[0]], glass: [[4.2, 4.4, 0.2, 5.6, 3, 1, DARK, 0.06], [11.6, 4.4, 0.2, 5.6, 3, 1, DARK, 0.06]], side: both([[209, 20.3], [29, 20.6]], w => HALL(w, 7, 28.2, 7.8)) })),
  R(2579.7, -1214.65, 300, 7.8, 2, '#4a4e54', { ...plain, flat: 1, up: 'K2/1.2@1 K5.5/1.2@1 K9/1.2@1', glass: [[5.5, 9, 0.2, 2.9, 5, 1, DARK, 0.05]], slabs: [line(3.3, '#a9adb0', 0.15, 0.2)], text: [['STUDENTS\' UNION', 5.5, 3.75, 0.4, WHITE, 8]] }),
  R(2588.3, -1229.7, 300, 18.5, 6, PALEBRICK, l => ({ ...plain, look: 'brick', flat: 1, ...HALL(l, 4, 18.3), side: both([[209, 23.6], [29, 23.4]], w => HALL(w, 4, 18.3)) })),
  R(2588.44, -1229.84, 299, 28.5, 9, PALEBRICK, { ...plain, look: 'brick', flat: 1, art: [['grid', 0.8, 11.8, 4, 18.7, 28.2, 3, 1.05, 1.75, { shut: BRONZE }]], side: [[347, 16.4, { art: [['grid', 0.8, 15.6, 5, 18.7, 28.2, 3, 1.05, 1.75, { shut: BRONZE }]] }], [209, 23.6, { art: [['grid', 0.8, 22.8, 7, 18.7, 28.2, 3, 1.05, 1.75, { shut: BRONZE }]] }]] }),
  R(2614.45, -1282.5, 299, 18.5, 6, '#5a4c4a', l => ({ ...plain, flat: 1, ...DIM(l, 4, 18.4, 6.6), glass: [[l / 2, l - 2, 0.3, 5.8, 9, 2, BRONZE, 0.06]], side: both([[209, 23.4], [29, 23.5]], w => DIM(w, 5, 18.4, 3.4)) })),
  R(2614.48, -1282.48, 299, 31, 10, '#5a4c4a', { ...plain, flat: 1, ...DIM(11.6, 4, 30.8, 18.6), side: both([[345, 16.6], [209, 23.4], [29, 11.6]], w => DIM(w, 4, 30.8, 18.6)) }),
  R(2624.05, -1296.3, 300, 7, 2, '#33302d', { ...plain, flat: 1, glass: [[5, 9.2, 3.6, 5.4, 5, 1, DARK, 0.05], [5, 9.2, 0.3, 2.8, 5, 1, DARK, 0.05]], slabs: Array.from({ length: 11 }, (_, i) => [0.3 + i * 0.95, 0.12, 0, 7, 0.12, '#5a5044']) }),
  R(2634.2, -1309.95, 299, 25.5, 8, PALEBRICK, l => ({ ...plain, look: 'brick', flat: 1, ...HALL(l, 6, 25.2), art: [...HALL(l, 6, 25.2).art, ['crossing']], side: both([[209, 24.4], [29, 24.5]], w => HALL(w, 6, 25.2)) })),
  // houses: The Highway and the crescents of Moulsecoomb
  R(2658.5, -1352.9, 303, 5.2, 2, BROWN, COTTAGE(WHITE)),
  R(2652.6, -1346.67, 303, 5.2, 2, BROWN, COTTAGE('#2f4f7a', 1)),
  R(2665.62, -1359.68, 304, 5.2, 2, BROWN, COTTAGE('#7a2f33', 1)),
  R(2667.03, -1368.53, 305, 5.2, 2, BROWN, COTTAGE(WHITE)),
  R(2675.6, -1376.73, 305, 5.2, 2, BROWN, COTTAGE('#2f5a45', 1)),
  R(2679.2, -1385.85, 305, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2691.35, -1389.35, 307, 5.2, 2, BROWN, COTTAGE('#b8342f')),
  R(2697.1, -1396.8, 308, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2704.15, -1405.55, 307, 5.2, 2, BROWN, COTTAGE('#2f4f7a', 1)),
  R(2709.85, -1413, 307, 5.2, 2, BROWN, COTTAGE('#7a2f33')),
  R(2717.05, -1422.6, 307, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2722.75, -1430, 308, 5.2, 2, BROWN, COTTAGE('#2f5a45', 1)),
  R(2722.9, -1442.5, 307, 5.2, 2, BROWN, COTTAGE(WHITE)),
  R(2728.8, -1450.05, 309, 5.2, 2, BROWN, COTTAGE('#b8342f', 1)),
  R(2739.25, -1462.4, 312, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2745.45, -1469.2, 313, 5.2, 2, BROWN, COTTAGE('#2f4f7a')),
  R(2755.25, -1475.8, 286, 5.2, 2, BROWN, COTTAGE('#7a2f33', 1)),
  R(2764.25, -1473.25, 284, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2778.1, -1475.7, 311, 5.2, 2, BROWN, COTTAGE('#2f5a45')),
  R(2784.15, -1482.5, 312, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2790.1, -1489.2, 311, 5.2, 2, BROWN, COTTAGE('#b8342f', 1)),
  R(2796.1, -1496, 312, 5.2, 2, BROWN, COTTAGE(WHITE)),
  R(2803, -1505.1, 307, 5.2, 2, BROWN, COTTAGE('#2f4f7a', 1)),
  R(2810.4, -1511.03, 307, 5.2, 2, BROWN, COTTAGE('#7a2f33', 1)),
  R(2815, -1521.55, 307, 5.2, 2, BROWN, COTTAGE(WHITE)),
  R(2822.2, -1527.65, 305, 5.2, 2, BROWN, COTTAGE('#2f5a45', 1)),
  R(2829.2, -1537.33, 306, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2833.68, -1543.78, 307, 5.2, 2, BROWN, COTTAGE('#b8342f')),
  R(2838.43, -1556.43, 301, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2844.35, -1563.35, 300, 5.2, 2, BROWN, COTTAGE('#2f4f7a', 1)),
  R(2848.95, -1571.35, 299, 5.2, 2, BROWN, COTTAGE('#7a2f33')),
  R(2851.47, -1578.93, 302, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2847.7, -1600.6, 329, 5.2, 2, BROWN, COTTAGE('#2f5a45', 1)),
  R(2852.5, -1592.8, 239, 5.2, 2, BROWN, COTTAGE(WHITE)),
  R(2850.9, -1612, 295, 5.2, 2, BROWN, COTTAGE('#b8342f', 1)),
  R(2854.95, -1620.6, 295, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2859.7, -1630.85, 299, 5.2, 2, BROWN, COTTAGE('#2f4f7a')),
  R(2864.4, -1639.15, 300, 5.2, 2, BROWN, COTTAGE('#7a2f33', 1)),
  R(2872.58, -1645.65, 325, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2880.35, -1653.5, 325, 5.2, 2, BROWN, COTTAGE('#2f5a45')),
  R(2891.9, -1659.5, 352, 5.2, 2, BROWN, COTTAGE(WHITE, 1)),
  R(2901.4, -1660.9, 352, 5.2, 2, BROWN, COTTAGE('#b8342f', 1)),
  R(2981.55, -1751.1, 277, 5.2, 2, BROWN, SEMI(WHITE, {  })),
  R(2980.45, -1741.3, 276, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(2988.6, -1772, 322, 5.2, 2, BROWN, SEMI('#b8342f', { hedge: 1 })),
  R(2996.5, -1778, 323, 5.2, 2, BROWN, SEMI('#7a2f33', {  })),
  R(3017.4, -1794.25, 324, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3025.4, -1800.15, 323, 5.2, 2, BROWN, SEMI('#2f4f7a', { hedge: 1 })),
  R(3038.49, -1811.91, 321, 5.2, 2, BROWN, SEMI('#2f5a45', {  })),
  R(3011.8, -1758.2, 321, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3033.85, -1774.55, 321, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3045, -1806.7, 322, 5.2, 2, BROWN, SEMI('#b8342f', {  })),
  R(3054.9, -1799, 1, 5.2, 2, BROWN, SEMI('#7a2f33', { hedge: 1 })),
  R(3062.9, -1798.85, 1, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3075.48, -1804.43, 321, 5.2, 2, BROWN, SEMI('#2f4f7a', {  })),
  R(3079.95, -1811.05, 322, 5.2, 2, BROWN, SEMI('#2f5a45', { hedge: 1 })),
  R(3090.75, -1818.35, 320, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3097.55, -1823.95, 321, 5.2, 2, BROWN, SEMI(WHITE, {  })),
  R(3105, -1830, 321, 5.2, 2, BROWN, SEMI('#b8342f', { hedge: 1 })),
  R(3112.35, -1836, 320, 5.2, 2, BROWN, SEMI('#7a2f33', { hedge: 1 })),
  R(3119.7, -1842, 321, 5.2, 2, BROWN, SEMI(WHITE, {  })),
  R(3128.3, -1846.47, 320, 5.2, 2, BROWN, SEMI('#2f4f7a', { hedge: 1 })),
  R(3137.45, -1854.88, 322, 5.2, 2, BROWN, SEMI('#2f5a45', { hedge: 1 })),
  R(3141.7, -1861.6, 322, 5.2, 2, BROWN, SEMI(WHITE, {  })),
  R(3151.5, -1870, 287, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3156.47, -1876, 286, 5.2, 2, BROWN, SEMI('#b8342f', { hedge: 1 })),
  R(3149.35, -1889.55, 326, 5.2, 2, BROWN, SEMI('#7a2f33', {  })),
  R(3145.94, -1897.09, 277, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3151.9, -1903.65, 321, 5.2, 2, BROWN, SEMI('#2f4f7a', { hedge: 1 })),
  R(3165.65, -1920.05, 304, 5.2, 2, BROWN, SEMI('#2f5a45', {  })),
  R(3172, -1926.66, 302, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3179.95, -1923.65, 306, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3195.25, -1922.25, 306, 5.2, 2, BROWN, SEMI('#b8342f', {  })),
  R(3200.75, -1930.15, 304, 5.2, 2, BROWN, SEMI('#7a2f33', { hedge: 1 })),
  R(3210.9, -1939.93, 303, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3213.9, -1947.4, 304, 5.2, 2, BROWN, SEMI('#2f4f7a', {  })),
  R(3219.2, -1955.35, 304, 5.2, 2, BROWN, SEMI('#2f5a45', { hedge: 1 })),
  R(3226.75, -1961.08, 303, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3232.83, -1972.8, 303, 5.2, 2, BROWN, SEMI(WHITE, {  })),
  R(3235.55, -1981.45, 303, 5.2, 2, BROWN, SEMI('#b8342f', { hedge: 1 })),
  R(3228.83, -1997.9, 303, 5.2, 2, BROWN, SEMI('#7a2f33', { hedge: 1 })),
  R(3223.55, -2001.9, 302, 5.2, 2, BROWN, SEMI(WHITE, {  })),
  R(3229, -2013.05, 303, 5.2, 2, BROWN, SEMI('#2f4f7a', { hedge: 1 })),
  R(3234.1, -2020.75, 304, 5.2, 2, BROWN, SEMI('#2f5a45', { hedge: 1 })),
  R(3326.2, -2243.5, 284, 5.2, 2, BROWN, SEMI(WHITE, {  })),
  R(3334.1, -2245.55, 284, 5.2, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3346.45, -2403.45, 285, 5.3, 2, WHITE, SEMI(WHITE, {  })),
  R(3348.55, -2411.55, 284, 5.3, 2, WHITE, SEMI('#7a2f33', { hedge: 1 })),
  R(3351.7, -2422.7, 285, 5.3, 2, '#dcd3bf', SEMI('#2f5a45', {  })),
  R(3353.8, -2430.8, 284, 5.3, 2, '#a9a9a4', SEMI('#b8342f', {  })),
  R(3361.65, -2440.75, 327, 5.3, 2, '#a9a9a4', SEMI('#2f4f7a', {  })),
  R(3368.7, -2445.3, 327, 5.3, 2, '#dcd3bf', SEMI(WHITE, { hedge: 1 })),
  R(3376.9, -2450.7, 327, 5.3, 2, '#dcd3bf', SEMI(WHITE, {  })),
  R(3383.9, -2455.25, 328, 5.3, 2, '#a9a9a4', SEMI(WHITE, {  })),
  R(3373.67, -2483.87, 239, 5.3, 2, '#dcd3bf', SEMI('#7a2f33', {  })),
  R(3368.92, -2491.98, 327, 5.3, 2, WHITE, SEMI('#2f5a45', { hedge: 1 })),
  R(3390.85, -2493.85, 328, 5.3, 2, '#a9a9a4', SEMI('#b8342f', {  })),
  R(3372.82, -2504.05, 294, 5.3, 2, WHITE, POINT(WHITE, [[293, 3.0], [295, 3.3]])),
  R(3375.97, -2515.77, 291, 5.3, 2, '#a9a9a4', POINT('#a9a9a4', [[291, 3.4]])),
  R(3380.33, -2524.53, 293, 5.3, 2, BROWN, POINT(WHITE, [[294, 3.5]])),
  R(3384.8, -2531.5, 293, 5.3, 2, WHITE, SEMI(WHITE, {  })),
  R(3387.8, -2538.6, 293, 5.3, 2, '#a9a9a4', SEMI('#7a2f33', {  })),
  R(3391, -2545.53, 295, 5.3, 2, BROWN, POINT('#a9a9a4', [[292, 3.7]])),
  R(3394.9, -2554.95, 292, 5.3, 2, WHITE, SEMI('#b8342f', { hedge: 1 })),
  R(3398, -2562.55, 293, 5.3, 2, WHITE, SEMI('#2f4f7a', {  })),
  R(3401.1, -2570.1, 292, 5.3, 2, '#dcd3bf', SEMI(WHITE, {  })),
  R(3406.15, -2576.73, 291, 5.3, 2, WHITE, SEMI(WHITE, {  })),
  R(3410.84, -2586.84, 315, 5.3, 2, BROWN, POINT('#dcd3bf', [[310, 3.4]])),
  R(3415.58, -2592.57, 311, 5.3, 2, BROWN, POINT(WHITE, [[315, 3.4]])),
  R(3419.33, -2601.8, 292, 5.3, 2, BROWN, POINT(BROWN, [[294, 3.5]])),
  R(3422.1, -2608.77, 293, 5.3, 2, BROWN, POINT(BROWN, [[292, 3.2]])),
  R(3424.87, -2618.47, 275, 5.3, 2, BROWN, POINT('#dcd3bf', [[273, 3.6]])),
  R(3425.67, -2625.97, 277, 5.3, 2, BROWN, POINT('#dcd3bf', [[273, 3.4]])),
  R(3429.9, -2636.4, 294, 5.3, 2, '#dcd3bf', SEMI(WHITE, {  })),
  R(3433.1, -2643.9, 293, 5.3, 2, '#dcd3bf', SEMI(WHITE, {  })),
  R(3437.77, -2649.63, 294, 5.3, 2, '#dcd3bf', SEMI('#7a2f33', { hedge: 1 })),
  R(3439.45, -2658.6, 294, 5.3, 2, WHITE, SEMI('#2f5a45', {  })),
  R(3442.07, -2668.5, 292, 5.3, 2, BROWN, POINT('#dcd3bf', [[292, 3.7]])),
  R(3448.68, -2674.12, 293, 5.3, 2, '#a9a9a4', SEMI('#2f4f7a', {  })),
  R(3449.75, -2682.6, 292, 5.3, 2, WHITE, SEMI(WHITE, { hedge: 1 })),
  R(3451.43, -2690.4, 294, 5.3, 2, WHITE, POINT('#a9a9a4', [[294, 3.5]])),
  R(3456.67, -2698.87, 295, 5.3, 2, WHITE, POINT(WHITE, [[294, 3.5]])),
  R(3458.6, -2708.27, 292, 5.3, 2, BROWN, POINT(WHITE, [[297, 3.6]])),
  R(3463.33, -2717, 300, 5.3, 2, BROWN, POINT('#dcd3bf', [[298, 3.8]])),
  R(3467.23, -2723.87, 297, 5.3, 2, BROWN, POINT('#dcd3bf', [[298, 3.4]])),
  R(3475.5, -2731.5, 325, 5.3, 2, BROWN, SEMI('#2f4f7a', {  })),
  R(3483.3, -2737.1, 324, 5.3, 2, BROWN, SEMI(WHITE, {  })),
  R(3491.33, -2741.73, 327, 5.3, 2, BROWN, POINT(BROWN, [[0, 4.4]])),
  R(3499.1, -2741.47, 268, 5.3, 2, BROWN, SEMI(WHITE, {  })),
  R(3525, -2804.25, 322, 5.3, 2, '#a9a9a4', SEMI('#7a2f33', {  })),
  R(3531.4, -2809.3, 322, 5.3, 2, '#a9a9a4', SEMI('#2f5a45', { end: 1 })),
  R(3541.3, -2814.1, 326, 5.3, 2, BROWN, SEMI('#b8342f', { hedge: 1 })),
  R(3548.1, -2818.7, 326, 5.3, 2, '#dcd3bf', SEMI('#2f4f7a', {  })),
  R(3554.95, -2823.4, 325, 5.3, 2, '#a9a9a4', SEMI(WHITE, {  })),
  R(3561.8, -2828.05, 327, 5.3, 2, BROWN, SEMI(WHITE, { end: 1 })),
  R(3570.4, -2833.6, 328, 5.3, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3577.35, -2838, 328, 5.3, 2, BROWN, SEMI('#7a2f33', {  })),
  R(3586.1, -2843.1, 328, 5.3, 2, BROWN, SEMI('#2f5a45', {  })),
  R(3593.05, -2847.45, 328, 5.3, 2, BROWN, SEMI('#b8342f', {  })),
  R(3600.05, -2851.85, 327, 5.3, 2, BROWN, SEMI('#2f4f7a', { end: 1 })),
  R(3609, -2857.6, 328, 5.3, 2, BROWN, SEMI(WHITE, {  })),
  R(3615.95, -2862, 328, 5.3, 2, BROWN, SEMI(WHITE, {  })),
  R(3624.35, -2866.6, 336, 5.3, 2, BROWN, SEMI(WHITE, { end: 1 })),
  R(3631.85, -2870.05, 335, 5.3, 2, '#a9a9a4', SEMI('#7a2f33', { hedge: 1 })),
  R(3639.4, -2873.55, 335, 5.3, 2, '#a9a9a4', SEMI('#2f5a45', {  })),
  R(3646.9, -2876.9, 337, 5.3, 2, BROWN, SEMI('#b8342f', { end: 1 })),
  R(3656.85, -2880.3, 346, 5.3, 2, '#dcd3bf', SEMI('#2f4f7a', {  })),
  R(3664.8, -2882.3, 346, 5.3, 2, '#a9a9a4', SEMI(WHITE, { hedge: 1 })),
  R(3672.8, -2884.35, 345, 5.3, 2, WHITE, SEMI(WHITE, {  })),
  R(3680.85, -2886.35, 347, 5.3, 2, '#dcd3bf', SEMI(WHITE, {  })),
  R(3691.3, -2888.5, 350, 5.3, 2, BROWN, SEMI('#7a2f33', { end: 1 })),
  R(3699.45, -2889.9, 350, 5.3, 2, '#a9a9a4', SEMI('#2f5a45', { hedge: 1 })),
  R(3707.6, -2891.3, 350, 5.3, 2, '#a9a9a4', SEMI('#b8342f', {  })),
  R(3715.75, -2892.7, 350, 5.3, 2, BROWN, SEMI('#2f4f7a', { end: 1 })),
  R(3737.65, -2888, 28, 5.3, 2, BROWN, SEMI(WHITE, { end: 1 })),
  R(3743.75, -2878.2, 350, 5.3, 2, BROWN, SEMI(WHITE, { hedge: 1 })),
  R(3769.9, -2882.5, 353, 5.3, 2, '#a9a9a4', SEMI(WHITE, {  })),
  R(3769.3, -2894.9, 306, 5.3, 2, '#dcd3bf', SEMI('#7a2f33', {  })),
  R(3774.1, -2901.6, 305, 5.3, 2, BROWN, SEMI('#2f5a45', {  })),
  R(3730.4, -2891.9, 28, 5.3, 2, '#a9a9a4', SEMI('#b8342f', { hedge: 1 })),
  R(3788, -2903.8, 359, 5.3, 2, WHITE, SEMI('#2f4f7a', {  })),
  R(3796.3, -2904.05, 359, 5.3, 2, '#d2694a', SEMI(WHITE, {  })),
  R(3805, -2904.35, 357, 5.3, 2, '#a9a9a4', SEMI(WHITE, {  })),
  R(3813.2, -2904.6, 359, 5.3, 2, '#a9a9a4', SEMI(WHITE, { hedge: 1 })),
  R(3822.65, -2904.75, 357, 5.3, 2, BROWN, SEMI('#7a2f33', {  })),
  R(3830.85, -2905.05, 359, 5.3, 2, BROWN, SEMI('#2f5a45', {  })),
  R(3841.75, -2905.25, 359, 5.3, 2, BROWN, SEMI('#b8342f', { end: 1 })),
  R(3850, -2905.6, 357, 5.3, 2, '#a9a9a4', SEMI('#2f4f7a', { hedge: 1 })),
  R(3858.4, -2905.95, 357, 5.3, 2, '#a9a9a4', SEMI(WHITE, {  })),
  R(3866.65, -2906.25, 359, 5.3, 2, BROWN, SEMI(WHITE, { end: 1 })),
  R(3875.8, -2908.45, 359, 5.3, 2, BROWN, SEMI(WHITE, {  })),
  R(3884, -2908.7, 359, 5.3, 2, WHITE, SEMI('#7a2f33', { hedge: 1 })),
  // Moulsecoomb Primary School, red brick with white windows and a row of arches upstairs
  R(3325.17, -2153.65, 291, 7.6, 2, '#8f5444', { ...plain, look: 'brick', roof: TILE, stack: 1, up: Array.from({ length: 12 }, (_, i) => `g${r2(1.7 + i * 3.25)}/1.9${i > 4 && i < 8 ? '@0' : ''}`).join(' '), arches: [5, 6, 7].map(i => [r2(1.7 + i * 3.25), 6, 1, WHITE]), gables: [[5, 7, 2.2, WHITE, 0.15], [34, 7, 2.2, WHITE, 0.15]], glass: [5, 6, 7].map(i => [r2(1.7 + i * 3.25), 2, 4.6, 6, 2, 2, WHITE]), side: [[201, 26.1, { up: 'g3/1.9 g7/1.9 g11/1.9 g15/1.9 g19/1.9 g23/1.9' }], [291, 26.1, { up: 'g3/1.9 g8/1.9 g13/1.9 g18/1.9 g23/1.9' }]] }),
  // new flats by the viaduct, buff brick with a round corner
  R(3356.49, -2313.78, 259, 19.4, 6, GOLD, l => ({ ...plain, look: 'brick', flat: 1, art: [['grid', 0.8, l - 4.5, 7, 3.4, 19.2, 5, 1.7, 1.8, { frame: '#6a6258' }], ['fins', l - 4, l, 3.4, 20.2]], glass: [[l / 2, l - 3, 0.3, 2.9, 10, 1, DARK, 0.06]], slabs: [line(3.1, STONE, 0.1, 0.2), line(19.1, STONE, 0.1, 0.3)], side: [[169, 40.3, { art: [['grid', 5, 39.5, 10, 0.3, 19.2, 6, 1.7, 1.8, { frame: '#6a6258' }], ['fins', 0, 4, 3.4, 20.2]], slabs: [line(3.1, STONE, 0.1, 0.2), line(19.1, STONE, 0.1, 0.3)] }], [351, 10.9, { art: [['grid', 0.8, 10, 3, 0.3, 19.2, 6, 1.7, 1.8, { frame: '#6a6258' }]] }]] })),
  // the shops at the Wild Park: brown brick with flats over them
  ...[[3513.25, -2795.6, 283, 'Wild Park Local', 7, '#2f7a45', WHITE], [3510.7, -2784.55, 283, 'The Shell', 9, '#4a4266', '#e4c8dc'], [3508.5, -2775.15, 283, 'Monroes', 3, '#26272b', '#d9b45a'], [3510, -2764.9, 252, undefined, 9, '#e4e2da', DARK]].map(([x, z, way, name, sort, paint, ink]) => R(x, z, way, 5.9, 2, BROWN, l => ({ look: 'brick', roof: TILE, stack: 1, shop: { paint, ink }, shops: [{ name, sort, paint, ink, striped: false }], low: 3.1, up: `w${r2(l * 0.2)}/1.4 w${r2(l * 0.5)}/1 w${r2(l * 0.8)}/1.4` }))),
  R(3900.6, -2900.95, 35, 8, 3, BROWN, { ...plain, look: 'brick', roof: TILE, up: 'w2.5/1.4 w6/1.4 w10/1.4 w14/1.4' }),
  R(4076.5, -2915.4, 144, 7, 2, '#d8d9d6', { ...plain, flat: 1, look: 'works', slabs: [[0, 0, 6, 7, 0.1, '#6a7076']] }),
  R(4172.17, -2975.93, 139, 10.5, 3, '#c9b491', { ...plain, flat: 1, slabs: [line(5.2, '#8a8078', 0.05, 0.2), line(10, '#8a8078', 0.1, 0.4)], up: 'K6/3@1 K14/3@1 K22/3@1 K30/3@1' }),

  // WEST SIDE, going north
  R(2362.75, -944.48, 118, 8.6, 3, RED, l => ({ ...plain, look: 'brick', roof: TILE, stack: 1, up: 'w2/1.3 w5/1.3 w8/1.3 w11.5/1.3', side: [[118, 10.6, { up: 'w2/1.3 w5.3/1.3 w8.6/1.3' }], [28, 9, { up: 'w2.5/1.3 w6.5/1.3' }]] })),
  // the church hall: a wide gable over a storey that stands out
  R(2384.06, -978.46, 118, 5.4, 2, '#85543f', { ...plain, look: 'brick', roof: '#4f443f', frame: '#3f62a8', up: 'w1.6/1.4 w4.2/1.4 w6.8/1.4', slabs: [line(2.8, '#4f443f', 0.45, 0.25)], gables: [[4.2, 8.4, 4.2, WHITE, 0.4]], text: [['CHURCH', 4.2, 6.4, 0.8, WHITE, 6, 0.46]] }),
  // the retail park on its terrace
  R(2375.4, -1039.52, 119, 4.2, 1, '#8a4a3c', l => ({ ...plain, flat: 1, glass: [[l / 2, l - 2, 0.2, 2.8, 6, 1, DARK, 0.06]], slabs: [line(3.3, '#6a2f38', 0.12, 0.8)], text: [['COSTA', l / 2, 3.7, 0.55, WHITE, 5, 0.16]] })),
  R(2380.6, -1062.7, 119, 7.6, 1, '#c4c8ca', STORE(7.6, ['ALDI', 0.7, 6.4, '#24407f', WHITE])),
  R(2391, -1081.85, 118, 7.6, 1, '#c4c8ca', STORE(7.6, ['hobbycraft', 0.4, 9, '#5a2a4f', WHITE])),
  R(2401.9, -1102, 118, 7.6, 1, '#c4c8ca', STORE(7.6, ['halfords', 0.4, 9, '#2b2d30', '#e8822c'])),
  R(2453.15, -1172.03, 119, 8, 1, '#c4c8ca', STORE(8, ['B&Q', 0.35, 7, '#e07a2a', WHITE])),
  // new flats at the barracks: pale brick, tall dark windows
  ...[[2519.63, -1221.5, 120, 25, 8, [[199, 14.8], [39, 15.4], [310, 15.1]]], [2491.6, -1234.43, 107, 26, 9, [[17, 20.1], [220, 19.9], [130, 25.4]]], [2516.42, -1279.13, 106, 24, 8, [[196, 19.8], [16, 19.8]]], [2566.05, -1376.4, 118, 22, 8, [[209, 20], [29, 19.9]]]].map(([x, z, way, high, floors, more]) => { const F = l => ({ art: [['grid', 0.8, l - 0.8, Math.max(2, Math.round(l / 4)), 3.6, high - 0.3, floors - 1, 1.9, 2.3, { shut: '#4a5562', frame: '#4a5562' }], ['grid', 0.8, l - 0.8, Math.max(2, Math.round(l / 4)), 0.2, 3.3, 1, 2.6, 2.5, { frame: DARK }]], slabs: [line(3.3, STONE, 0.08, 0.2), line(high - 0.3, STONE, 0.06, 0.3)] }); return R(x, z, way, high, floors, '#bdb0a0', l => ({ ...plain, look: 'brick', flat: 1, ...F(l), side: more.map(([w, m]) => [w, m, F(m)]) })); }),
  // offices with a dark frame and stripes of grey and yellow
  R(2559.19, -1282.53, 106, 24, 7, '#3a3e44', l => ({ ...plain, flat: 1, art: [['stripes', 0, l, 24]], side: [[106, 7.1, { art: [['stripes', 0, 7.1, 24]] }], [196, 16, { art: [['stripes', 0, 16, 24]] }], [16, 11.2, { art: [['stripes', 0, 11.2, 24]] }], [112, 3.2, { art: [['stripes', 0, 3.2, 24]] }], [86, 2.8, { slabs: [[0, 0, 0, 6, 0.1, '#d9ae2e']] }]] })),
  // the business school: white brick, and bronze mesh towards the crossing
  R(2581.9, -1329.5, 132, 20, 6, PALEBRICK, l => { const F = (w, c) => ({ art: [['grid', 0.8, w - 0.8, Math.round(w / 3.4), 4.3, 19.7, 4, 1.5, 2.8, { shut: c, frame: DARK }]], glass: [[w * 0.6, w * 0.7, 0.3, 3.7, 8, 1, DARK, 0.06]], slabs: [line(19.6, c, 0.1, 0.4), [w * 0.12, w * 0.22, 0, 4, 0.05, BRONZE]] }), G = w => { const f = F(w, BRONZE); return { ...f, art: [...f.art, ['ribs', w * 0.01, w * 0.23, 0, 4]] }; }; return { ...plain, look: 'brick', flat: 1, ...F(l, BRONZE), slabs: [[0, 0, 0, 20, 0.03, BRONZE], line(19.6, BRONZE, 0.1, 0.4)], art: [['ribs', 0, l, 0, 20], ['grid', 0.8, l - 0.8, 8, 4.3, 19.7, 4, 1.5, 2.8, { frame: DARK, o: 0.1 }]], glass: [], side: [[105, 26.5, G(26.5)], [195, 19.5, G(19.5)], [42, 19.7, { slabs: [[0, 0, 0, 20, 0.03, BRONZE]], art: [['ribs', 0, 19.7, 0, 20], ['grid', 0.8, 18.9, 6, 4.3, 19.7, 4, 1.5, 2.8, { frame: DARK, o: 0.1 }]] }]] }; }),
  R(2541.07, -1327.48, 106, 24, 8, PALEBRICK, l => { const F = w => ({ art: [['grid', 0.8, w - 0.8, Math.round(w / 3), 3.6, 20.6, 6, 1.2, 1.9, { shut: BRONZE }]], slabs: [[0, 0, 20.8, 24, 0.06, BRONZE], line(3.2, STONE, 0.06, 0.2)] }); return { ...plain, look: 'brick', flat: 1, ...F(l), side: both([[196, 16], [16, 18.1]], F) }; }),
  // Elm House: white metal with holes in it over two storeys of glass
  R(2628.3, -1428.05, 125, 19, 5, '#d9dcdd', l => ({ ...plain, flat: 1, art: [['lace', 0, l, 6.8, 18.6]], slabs: [[0, 0, 0, 6.6, 0.03, '#3a4046'], line(6.6, '#b9bdbf', 0.5, 0.25), line(18.6, '#b9bdbf', 0.1, 0.4), ...Array.from({ length: 9 }, (_, i) => [3 + i * 6.35, 0.7, 0, 6.6, 0.5, '#c4c7c8'])], glass: [[l / 2, l - 4, 0.4, 3, 18, 1, DARK, 0.06], [l / 2, l - 4, 3.6, 6.2, 18, 1, DARK, 0.06]], side: both([[214, 28.5], [36, 28.5]], w => ({ art: [['lace', 0, w, 6.8, 18.6]], slabs: [[0, 0, 0, 6.6, 0.03, '#3a4046'], line(6.6, '#b9bdbf', 0.5, 0.25)], glass: [[w / 2, w - 3, 0.4, 6, 9, 2, DARK, 0.06]] })) })),
  R(2591.1, -1434.8, 125, 15, 5, '#cfd4cf', l => ({ ...plain, flat: 1, art: [['slats', 0, l, 15]], side: both([[215, 30.3], [34, 32.2]], w => ({ art: [['slats', 0, w, 15]] })) })),
  R(2633.42, -1492.28, 124, 15.5, 4, '#dfe0de', l => ({ ...plain, flat: 1, slabs: [[0, 0, 0, 7, 0.3, '#4e4642'], line(15, '#c4c7c8', 0.15, 0.5)], up: 'K3/0.9@01 K8/0.9@01 K13/0.9@01 K18/0.9@01 K23/0.9@01 K28/0.9@01', side: both([[34, 33.7], [214, 34.4]], () => ({ slabs: [[0, 0, 0, 7, 0.3, '#4e4642']] })) })),
  R(2668.7, -1516.82, 125, 8, 2, '#3a3a3c', l => ({ ...plain, flat: 1, slabs: [[0, 0, 3.2, 8, 0.8, '#b3a578']], glass: [[l / 2, l - 3, 0.3, 2.8, 9, 1, DARK, 0.06], [l * 0.6, l * 0.5, 4.2, 5.8, 8, 1, DARK, 0.84]], side: both([[34, 23], [215, 22.9]], w => ({ slabs: [[0, 0, 3.2, 8, 0.8, '#b3a578']], glass: [[w / 2, w - 4, 0.3, 2.8, 8, 1, DARK, 0.06]] })) })),
  // the Cockcroft Building: a low front of dark brick and white, and a tall white slab with its narrow end to the road
  R(2719.24, -1590.66, 125, 4.6, 1, '#4e4642', l => ({ ...plain, flat: 1, slabs: [line(4, WHITE, 0.2, 0.6), [32, 9, 0.2, 4, 0.05, WHITE], [16, 9, 0.2, 4, 0.05, WHITE]], glass: [[32, 8, 1.2, 3.7, 6, 2, WHITE, 0.08], [16, 8, 1.2, 3.7, 6, 2, WHITE, 0.08]], text: [['UNIVERSITY', 5, 2.1, 0.55, '#d9d9d6', 7], ['OF BRIGHTON', 5, 1.3, 0.55, '#d9d9d6', 7]], art: [['cockcroft']], side: [[125, 37.5, { slabs: [line(4, WHITE, 0.2, 0.6)], glass: Array.from({ length: 5 }, (_, i) => [4 + i * 7.4, 6, 0.8, 3.7, 4, 2, WHITE, 0.06]) }]] })),
  // the Aldrich Library: bands of grey-green glass
  R(2776.98, -1634.06, 104, 14.5, 4, '#8f9c98', l => { const F = w => ({ slabs: [0.2, 3.5, 7.2, 10.8, 13.9].map(y => line(y, '#b4bdb8', 0.18, 0.7)), art: [['panes', 0.4, w - 0.4, 1.4, 3.4, Math.round(w / 1.8)], ['panes', 0.4, w - 0.4, 4.6, 7, Math.round(w / 1.8)], ['panes', 0.4, w - 0.4, 8.2, 10.6, Math.round(w / 1.8)], ['panes', 0.4, w - 0.4, 11.8, 13.7, Math.round(w / 1.8)]] }); return { ...plain, flat: 1, ...F(l), side: both([[195, 13.1], [124, 8.5], [13, 5.3], [36, 6.2]], F) }; }),
  // the little library, and the hall with its copper lantern
  R(2890.6, -1778.95, 144, 4.2, 1, '#d9cfb0', l => ({ ...plain, flat: 1, slabs: [line(3.5, WHITE, 0.4, 0.7)], glass: [[l * 0.6, l * 0.6, 0.6, 3.2, 10, 2, WHITE, 0.06]], text: [['LIBRARY', l * 0.15, 2.4, 0.5, DARK, 5]] })),
  R(2911.84, -1781.2, 145, 6.4, 2, BROWN, { ...plain, look: 'brick', roof: TILE, hip: 1, slabs: [[3.8, 3.4, 0, 6.2, 0.12, '#cfc09a'], line(6.1, WHITE, 0.3, 0.3)], glass: [[3.8, 1.8, 3.9, 5.6, 3, 3, WHITE, 0.15]], doors: [[3.8, '#3a3f58']], up: 'g1/0.9 g6.6/0.9', art: [['lantern', 3.8, -7]], side: [[53, 9.3, { up: 'g2/1.2 g6/1.2' }], [234, 21.6, { up: 'g3/1.2 g7/1.2 g11/1.2 g15/1.2 g19/1.2' }]] }),
  // flats with long balconies in stone-coloured brick
  R(2955.52, -1813.72, 142, 20.4, 7, '#a3947c', l => { const F = (w, n) => ({ up: Array.from({ length: n }, (_, i) => `K${r2((i + 0.5) * w / n)}/${r2(w / n - 1.6)}`).join(' '), decks: Array.from({ length: n }, (_, i) => i).flatMap(i => [2.9, 5.8, 8.7, 11.6, 14.5, 17.4].map(y => [r2((i * w / n + 0.7) / w), r2(((i + 1) * w / n - 0.7) / w), y, 1.2, '#8f8068'])), slabs: Array.from({ length: n + 1 }, (_, i) => [Math.min(w - 0.5, Math.max(0.5, i * w / n)), 1, 0, 20.4, 1.3, '#a3947c']) }); return { ...plain, look: 'brick', flat: 1, ...F(l, 3), glass: [[l / 2, 3, 0.2, 19.6, 2, 7, DARK, 0.08]], side: [[173, 6.8, F(6.8, 1)], [113, 6.7, F(6.7, 1)]] }; }),
  R(2933.37, -1828, 146, 6, 2, '#9a4f3c', { ...plain, look: 'brick', roof: TILE, up: 'w3/1.5 w7/1.5 w11/1.5 w15/1.5' }),
  R(2984.75, -1833.8, 144, 8.4, 3, '#9a4f3c', FLATS()),
  R(3007.9, -1846.2, 144, 8.4, 3, '#9a4f3c', FLATS()),
  R(3026.6, -1864.75, 144, 8.4, 3, '#9a4f3c', FLATS()),
  R(3113.15, -1941.65, 137, 8.4, 3, '#9a4f3c', FLATS()),
  R(3141.4, -2005.9, 132, 8.4, 3, '#9a4f3c', FLATS()),
  R(3182.5, -2058.5, 127, 8.4, 3, '#9a4f3c', FLATS()),
  R(3175.1, -2063.65, 125, 8.4, 3, '#9a4f3c', FLATS()),
  R(3189.85, -2087.65, 123, 8.4, 3, '#9a4f3c', FLATS()),
  R(3197.6, -2095.83, 122, 8.4, 3, '#9a4f3c', FLATS()),
  R(3183.1, -2077.3, 122, 8.4, 3, '#9a4f3c', FLATS()),
  R(3226.65, -2162.1, 124, 8.4, 3, '#9a4f3c', FLATS()),
  R(3229.35, -2173.1, 127, 8.4, 3, '#9a4f3c', FLATS()),
  R(3234.1, -2179.3, 128, 8.4, 3, '#9a4f3c', FLATS()),
  R(3238.85, -2185.55, 128, 8.4, 3, '#9a4f3c', FLATS()),
  R(3243.55, -2191.85, 126, 8.4, 3, '#9a4f3c', FLATS()),
  ...[[3064.1, -1936.3, 142, 9], [3050, -1924.5, 142, 9], [3021.8, -1901.1, 142, 9], [3035.9, -1912.8, 142, 9]].map(([x, z, way, high]) => R(x, z, way, high - 0.6, 3, '#9a4f3c', { ...plain, look: 'brick', roof: TILE, up: 'w2.6/1.3 w6.4/1.3' })),
  R(3233, -2208.4, 104, 7.6, 3, '#a4523c', { ...plain, look: 'brick', roof: '#6a6e74', hip: 1, up: 'K2.4/1.1 K6/1.1' }),
  R(3251.4, -2218.4, 102, 7.6, 3, '#a4523c', { ...plain, look: 'brick', roof: '#6a6e74', hip: 1, up: 'K4.4/0.9' }),
  // the car wash in what was a police box
  R(3285.45, -2375.05, 102, 3, 1, '#3f6fb4', { ...plain, flat: 1, slabs: [[0, 0, 2.5, 3, 0.06, '#26272b'], [6.4, 4, 3, 4.2, 0.1, '#6fb4dc']], glass: [[2.4, 1.6, 1.1, 2.2, 2, 1, WHITE, 0.05]], text: [['WASH & GO', 6.4, 3.6, 0.6, '#24407f', 3.6, 0.14], ['HAND CAR WASH', 5.8, 2.15, 0.34, WHITE, 5, 0.1]] }),
  R(3731.2, -2987.87, 171, 8.6, 3, '#9a5a44', { ...plain, look: 'brick', roof: TILE, up: 'w2.4/1.5 w5.6/1.1', side: [[81, 39.3, FLATS()(39.3)]] }),
  R(3764.67, -2963.4, 171, 5.6, 2, '#9a5a44', { ...plain, look: 'brick', roof: TILE, up: 'w2/1.3 w5.4/1.3', side: [[81, 13.8, { up: 'w2/1.3 w7/1.3 w11.6/1.3' }]] }),
];
// small buildings on the map that are really bus shelters (glass ones stand there now, see lewesstreet.js), or stand on the pavement and are not there
const SHEDS = [[2482, -1116.4], [2504.8, -1120.6], [2808.6, -1571.2], [2837.2, -1658.4], [3676.6, -2907], [3705.6, -2942.8], [3485.8, -2823.6], [3464.8, -2770], [2931.4, -1783.8], [3177.4, -1993.2], [3249.6, -2146.8], [3255.6, -2107.8], [3359.4, -2584.6]];
// two of them stand on the road on the map: nothing solid is left of those
export const strays = (x, z) => [SHEDS[3], SHEDS[9]].some(q => Math.hypot(x - q[0], z - q[1]) < 0.3);
export function lewesNorth(C) {
  const u = 1 / C.unit, left = place(C, LEWESNORTH, SWEPT, [2300, 4300, -3200, -800]);
  for (let b = 0; b < C.buildLen.length; b++) if (SHEDS.some(q => Math.hypot(C.buildPts[C.buildAt[b] * 2] * u - q[0], C.buildPts[C.buildAt[b] * 2 + 1] * u - q[1]) < 0.3)) C.byHand.add(b), (C.buildLook[b] |= 16);
  return left;
}
