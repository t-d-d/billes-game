// The fronts of Freshfield Road from Eastern Road to Elm Grove, both sides, and of Montague Street and Montague Place, worked out one by one
// from photographs of August 2024 (parts of Montague Place: May 2023). Queen's Park, the corners on Eastern Road and St George's Road, and
// the houses of the side streets are written down elsewhere. None of the photographs is used as a picture here, and no logos are drawn. No
// drawing in this file, so that the tests can read it. The street itself is in freshfieldstreet.js.
import { placeRound } from './parkroads.js';
import { front } from './steinefronts.js';
import { REDEND } from './kemptown.js';

const WHITE = '#f3f1ea', CREAM = '#efe4ca', BRICK = '#96523f', RED = '#a85a40', BROWN = '#5e4a40', TILE = '#7d4635', SLATE = '#5f6469', OLD = '#7a6a58', BLACK = '#26272b', NAVY = '#26344f', IRON = 'iron';
// Along a front everything is a share counted from the right as you face it, and heights are metres above the pavement (see frontage.js). wall:
// what stands in front of it on the pavement's edge (freshfieldstreet.js), and the ways in: how far along and how wide, or none for one at each door
const bay = u => (u.replace('w', '')[0] === 'd' ? 0.328 : 0.672), at = (f, back) => (back ? 1 - f : f);
// off-white houses near Southdown Mews, three storeys, a bay on the upper two and a small gable over it
const mews = (p, u, wall = 'hedged', more) => [...p, 7.4, 3, '#e6e4de', u, { up: 1, bays: WHITE, gables: [[bay(u), 1.9, 1, WHITE, 0.8]], roof: OLD, wall, ...more }];
// the painted terrace of about 1890: two tall storeys with a slanted bay, a ledge under the roof, and for some a room in the roof (along, how wide, colour)
const old = (p, u, high = 8.4, color = WHITE, door = '#33373b', room, wall = 'chalky', more) => [...p, high, 2, color, u, { door, bands: 2, roof: BROWN, ...(room ? { dormers: [room] } : {}), wall, ...more }];
// red brick of about 1930 with white bays
const brick = (p, u, door = '#33373b', wall = 'low', more) => [...p, 5.3, 2, '#9c5340', u, { bays: '#e9e6dc', door, roof: '#6d5346', wall, ...more }];
// Edwardian: a bay under a white gable with brown between its boards, and a balcony over the door
const gabled = (p, u, color = RED, rail = IRON, door = '#33373b', more = {}) => {
  const f = bay(u), h = more.high ?? 6.5, w = more.gable ?? 3.4, r = w * 0.56;
  return [...p, h, 2, color, u, { door, bays: '#efece3', gables: [[f, w, r, WHITE, 0.95, more.face ?? '#7d5f4e']], slabs: [-0.62, 0, 0.62].map((e, i) => [f + e / 5.3 - 0.009, f + e / 5.3 + 0.009, h, h + r * (i === 1 ? 0.86 : 0.52), 0.98, WHITE]), ...(rail ? { decks: [[f > 0.5 ? 0.03 : 0.68, f > 0.5 ? 0.32 : 0.97, h / 2 + 0.05, 0.85, rail]] } : {}), bands: 0, roof: '#6a4a3e', wall: 'cream', ...more }];
};
// the same with a smaller gable, a tiled roof over the door and slates, further up
const porch = (p, u, color = RED, door = '#33373b', wall = 'low', more = {}) => { const f = bay(u); return [...p, 5.9, 2, color, u, { door, bays: '#efece3', gables: [[f, 2.8, 1.1, WHITE, 0.95, '#e6e1d6']], slabs: [[f > 0.5 ? 0.03 : 0.66, f > 0.5 ? 0.34 : 0.97, 2.55, 2.85, 0.8, '#7d4635']], roof: '#6c7076', wall, ...more }]; };
// brown brick of the 1970s
const seventies = (p, more) => [...p, 5.4, 2, '#a0604a', 'dw', { door: WHITE, roof: '#6a4e40', wall: 'low', ...more }];
// council houses built two by two: two windows over one, the door at the outer end. back: the other way round
const pair = (p, back, color, door = WHITE, wall = 'green', high = 5.8, more = {}) => [...p, high, 2, color, '', {
  glass: [...[0.42, 0.17].map(f => [f, high - 2.05, 1.25]), [0.38, 0.95, 1.4]].map(([f, y, h], i) => { const w = i === 2 ? 0.3 : 0.2, c = at(f - (i === 2 ? 0.06 : 0), back); return [c - w / 2, c + w / 2, y, y + h, 2, 1, WHITE]; }), doors: [[at(0.76, back), door]], slabs: [[at(0.76, back) - 0.13, at(0.76, back) + 0.13, 2.35, 2.5, 0.7, WHITE]], hip: 1, roof: '#6b564a', bands: 0, wall, ...more }];
// houses built two by two below the road: its pavement is nearly level with their upper floor, and hedges hide the lower one
const sunk = (p, color, wall = 'hedge', more = {}) => [...p, 3.9, 1, color, '', { glass: [[0.15, 0.36], [0.65, 0.86]].flatMap(([a, b]) => [[a, b, 2.35, 3.6, 2, 1, WHITE], [a, b, 0.05, 0.95, 2, 1, WHITE]]), hip: 1, roof: '#77685c', bands: 0, wall, ...more }];
// 1930s: red brick below, white above, red tiles between the windows of the bay
const tiled = (p, u, more = {}) => [...p, 5.6, 2, WHITE, u, { lower: [1, BRICK], bays: '#a04a3a', roof: '#705040', bands: 0, wall: 'low', ...more }];
const capped = (p, u, more) => tiled(p, u, { gables: [[bay(u), 3.2, 1.6, WHITE, 0.95, '#efece3']], ...more });
// red brick of about 1905 with white bays, and tiles over the doors
const edward = (p, u, high = 6.2, color = RED, more = {}) => [...p, high, 2, color, u, { bays: '#efece3', door: '#3b3f45', bands: 2, roof: '#6a4a3e', slabs: [[bay(u) > 0.5 ? 0.03 : 0.66, bay(u) > 0.5 ? 0.34 : 0.97, 2.6, 2.9, 0.85, '#7d4635']], wall: 'chalk', ...more }];
const big = (f, w, h, face = '#efece3', board = WHITE) => ({ gables: [[f, w, h, board, 0.95, face]] });
const small = (n, y0, y1, w = 0.05, frame = WHITE) => Array.from({ length: n }, (_, i) => { const f = (i + 0.5) / n; return [f - w / 2, f + w / 2, y0, y1, 1, 1, frame]; });

// the light in the game washes pale paint out, so it is made a little stronger here
const BRICKS = [RED, BRICK, '#9c5340', '#9a5140', '#b0674c', '#a84a34', '#8d4a3a', '#b5603f', '#a5573f', '#a5694a', '#a0604a', '#a8553a', '#7d4436', '#8f4f3e', '#7b6a58', '#9b8a70', '#8a6a52', '#8f745a', '#9a7f60', '#9a6650', '#8f7055', '#8d7355', '#a8705a', '#a8725c', '#8a7055', '#b0806a', '#b58a72', '#7d6650', '#6f5044', '#a58a6a', '#9a6a50'];
const vivid = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), m = (v[0] + v[1] + v[2]) / 3; return m < 170 ? h : '#' + v.map(c => Math.round(Math.max(0, Math.min(255, m + (c - m) * 1.7))).toString(16).padStart(2, '0')).join(''); };
// each: the middle of its outline, which way it looks (degrees), how high, storeys, colour, and the front from left to right as you face it (see marineparade.js)
export const FRESH = [
  // Freshfield Road, the west side, from Eastern Road up
  [2217.4, 1007.9, 106, 12.8, 3, '#8f8a80', '', { look: 'flats', flat: 1, glass: [0.7, 4.7, 8.7].flatMap(y => [0, 1, 2, 3, 4, 5, 6].map(i => [0.17 + i * 0.118, 0.27 + i * 0.118, y + 0.4, y + 2.5, 3, 2, '#dcd8cc'])), slabs: [[0, 0.13, 0, 13.2, 0.25, '#e8e6de'], ...[4.05, 8.05, 12.4].map(y => [0.13, 1, y, y + 0.4, 0.18, '#d5d1c5'])], door: '#4a5258', wall: 'rail' }],
  mews([2261.3, 976.2, 116], 'wc'), mews([2263.5, 971.7, 117], 'cw'), mews([2265.7, 967.3, 117], 'dc', 'picket'), mews([2267.8, 963.0, 115], 'cd'), mews([2269.9, 958.6, 116], 'dc', 'picket'), mews([2272.0, 954.2, 115], 'cd'), mews([2274.2, 949.6, 117], 'cw'), mews([2277.0, 944.4, 117], 'cww', 'hedged', { gables: [[0.79, 1.9, 1, WHITE, 0.8]] }),
  [2277.0, 938.6, 66, 6, 2, '#e6e4de', 'wwww', { gables: [[0.5, 3, 1.5, WHITE, 0.2]], roof: OLD, wall: 'green' }],
  old([2289.9, 916.0, 113], 'dc', 9.2, '#efe6d8', WHITE), old([2288.7, 909.8, 116], 'cd', 8.7, WHITE, WHITE, [0.3, 2]), old([2291.1, 904.3, 110], 'dc', 8.6, WHITE, '#e3bcb4', [0.4, 2.6], 'chalk'), old([2293.0, 900.1, 115], 'cd', 8.2, '#ecdfcd', '#4a3a30', [0.3, 2.2]), old([2295.3, 894.5, 113], 'dc', 8.7, '#dfe6f0', '#3f86c8', [0.5, 2]), old([2297.2, 890.0, 115], 'cd', 8.8, '#dde6f2'),
  old([2300.5, 882.3, 113], 'dccd', 8.4, '#dce6f2', '#a8232c'),
  // past South Avenue
  old([2310.9, 856.9, 114], 'cd', 8, '#ece6da', NAVY), old([2313.2, 851.2, 116], 'dc', 8.4, '#cfdcec', BLACK), old([2316.2, 846.8, 112], 'cd', 8.4, '#e4e2de', BLACK, 0, 'chalk'), old([2319.1, 841.0, 117], 'dc', 8, '#ead296', BLACK, [0.35, 1.6]), old([2322.7, 835.4, 129], 'cd', 8, '#cfdfe0'), old([2326.4, 830.4, 128], 'dc', 8.6, '#e3e8ec', '#3b4348'),
  old([2329.4, 826.5, 128], 'cd', 8.4, '#dfe3e8', BLACK, [0.3, 1.4], 'chalk'), old([2333.0, 821.8, 126], 'dc', 8.3, '#f0e2d8', NAVY, [0.35, 1.4]), old([2336.2, 817.9, 128], 'cd', 8.3, '#c9d4e8', '#4a1c20', [0.35, 1.9]), old([2340.1, 813.1, 129], 'dc', 8, WHITE, '#33373b', [0.4, 2.4], 'white'), old([2343.8, 809.4, 128], 'cd', 8.4, WHITE, '#cdb8cc'),
  old([2346.9, 804.5, 126], 'dc', 8.4, WHITE, '#9cc0b0', 0, 'chalk'), old([2349.4, 800.0, 129], 'cd', 8.4, WHITE, NAVY, [0.3, 1.4]), old([2353.6, 795.7, 127], 'dc', 8.4, '#e9eef6', '#5a4034'), old([2356.3, 792.1, 128], 'cd', 8.4, '#eaf0f8', '#33373b', [0.4, 3.4, '#6b2f2c'], 'white'), old([2360.5, 786.9, 129], 'dc', 8.4, '#e4ebf4'), old([2364.0, 783.2, 126], 'cd', 8.4, '#edf0f4', '#7d8288'),
  old([2367.1, 778.4, 129], 'dc', 8.4, '#e8edf4', '#33373b', [0.4, 2.2]), old([2370.0, 774.6, 127], 'cd', 8.4, '#e8edf4', '#33373b', [0.3, 2.2], 'chalk'), old([2373.7, 769.9, 128], 'dc', 8.4, WHITE, BLACK), old([2377.4, 766.0, 129], 'cd'), old([2380.6, 761.1, 127], 'dc', 8.4, WHITE, '#33373b', 0, 'white'), old([2384.1, 757.4, 129], 'cd', 8.4, '#dfe3ec', '#33373b', [0.6, 2.6]), old([2387.4, 753.0, 126], 'cd', 8.4, WHITE, '#33373b', [0.4, 2]),
  old([2390.5, 748.2, 128], 'dc', 8.4, WHITE, '#b01c28', [0.4, 2.2, '#7a3a30'], 'chalk'), old([2393.5, 744.3, 127], 'cd', 8.4, WHITE, '#33373b', [0.3, 1.4]), old([2397.1, 739.5, 129], 'dc', 8.4, '#e6eef4', '#33373b', [0.7, 1.5]), old([2400.1, 735.8, 129], 'cd', 8.4, '#c9d3ea', NAVY), old([2403.5, 731.3, 127], 'dc', 8.4, WHITE, '#c9a4b0', 0, 'white'), old([2407.4, 727.4, 128], 'cd', 8.4),
  // past Evelyn Terrace
  old([2428.2, 705.9, 128], 'cd', 9.3, '#b9bcbb', '#33373b', 0, 'chalk'), old([2431.9, 701.1, 128], 'dc', 8.4, '#b9d8ee', '#33373b', 0, 'chalk'), brick([2435.4, 696.4, 127], 'cd'), brick([2439.3, 691.5, 127], 'dc', '#a8232c'), brick([2443.0, 686.7, 128], 'cd', '#33373b', 'hedged'), brick([2447.0, 681.6, 128], 'dc'), brick([2450.9, 676.4, 127], 'cd'), brick([2454.8, 671.5, 129], 'dc', '#3b3b35', 'hedged'), brick([2458.4, 666.9, 129], 'cd'),
  [2491.0, 625.2, 123, 9, 3, WHITE, '-ww', { decks: [[0.05, 0.68, 6.2, 0.7, IRON]], bands: 3, roof: SLATE, wall: 'chalk' }],
  [2514.2, 594.7, 128, 5.5, 2, '#a5694a', 'cdw', { bays: WHITE, door: NAVY, hip: 1, roof: '#6f5f50', wall: 'cream' }],
  gabled([2517.0, 586.7, 128], 'cd', '#9a8d80', 0), gabled([2520.7, 581.8, 126], 'dc'), gabled([2523.7, 578.0, 129], 'cd', '#8e97a8'), gabled([2527.4, 573.3, 127], 'dc'), gabled([2529.7, 568.9, 129], 'cd', RED, 0), gabled([2534.0, 564.7, 126], 'dc'), gabled([2537.0, 560.9, 129], 'cd', RED, WHITE), gabled([2540.7, 556.6, 128], 'dc', RED, WHITE), gabled([2544.3, 551.4, 127], 'cd', RED, 0), gabled([2547.9, 546.8, 129], 'dc', WHITE), gabled([2550.9, 543.0, 127], 'cd', RED, 0),
  gabled([2554.5, 538.3, 128], 'dc', '#d9dce2', 0), gabled([2557.4, 534.6, 129], 'cd', '#e8ecee', 0, '#3f7a68', { wall: 'chalk' }), gabled([2561.0, 530.0, 128], 'dc', WHITE, 0, '#7d8288', { wall: 'chalk' }), gabled([2564.4, 526.1, 129], 'cd', '#ece4cc', 0), gabled([2567.7, 521.5, 129], 'dc', '#dcdcd8', 0), gabled([2571.1, 517.0, 129], 'cd', '#ebe6d6', 0), gabled([2574.7, 512.4, 127], 'dc', '#c3d0e2', 0, '#33373b', { wall: 'chalk' }), gabled([2577.6, 508.7, 129], 'cd', '#e9ebf0'), gabled([2580.7, 503.5, 127], 'dc', '#d3ecd8', 0, '#2f6b48'),
  gabled([2584.1, 500.3, 127], 'cd', '#cfdbe4', 0), gabled([2587.7, 495.5, 128], 'dc', '#a9b4c2'), gabled([2590.7, 491.7, 127], 'cd', WHITE, IRON, '#2f6b48', { wall: 'chalk' }), gabled([2594.4, 487.1, 129], 'dc', RED, 0), gabled([2597.3, 483.2, 127], 'cd', RED, 0), gabled([2601.7, 478.0, 129], 'dc', RED, 0),
  gabled([2606.2, 472.4, 128], 'cd', '#cfd6de', 0, '#33373b', { high: 6.2, wall: 'chalk' }), gabled([2620.2, 454.0, 129], 'dc', '#b5603f', 0, '#5f86a8'), gabled([2623.7, 449.2, 128], 'dc', '#c4c3be', IRON, BLACK), gabled([2626.1, 446.1, 128], 'cd', '#e3e3de', 0), gabled([2629.5, 441.8, 128], 'dc', WHITE, 0, BLACK, { wall: 'chalk' }), gabled([2632.3, 438.5, 129], 'cd', RED, WHITE, '#d99a3a'), gabled([2635.8, 434.0, 128], 'dc', RED, WHITE, '#d9b43a'),
  gabled([2638.4, 430.7, 129], 'cd', '#e6e8e6', WHITE), gabled([2642.0, 426.2, 128], 'dc', WHITE, '#4a78b8', '#4a78b8', { face: '#4a78b8' }), gabled([2644.3, 423.1, 130], 'cd', WHITE, IRON, '#33373b', { gables: [], slabs: [] }), gabled([2646.9, 418.1, 127], 'dc', '#c9d0da'), gabled([2650.4, 415.4, 130], 'cd', WHITE, 0), gabled([2654.0, 410.8, 127], 'dc', '#e8edf2', 0),
  porch([2656.3, 407.7, 128], 'cd', '#e8ecf0'), porch([2659.0, 402.8, 128], 'dc', '#a84a34', '#33373b', 'low', { dormers: [[0.4, 1.8]] }), porch([2662.2, 400.1, 128], 'cd', CREAM, '#33373b', 'white', { dormers: [[0.5, 3]] }), porch([2665.3, 395.2, 125], 'dc', '#b4b9c8'), porch([2668.9, 390.4, 128], 'cd', '#8d4a3a', '#2f4f8f'), porch([2672.4, 386.1, 128], 'dc'), porch([2676.4, 381.8, 129], 'cd', RED, WHITE), porch([2679.5, 377.6, 129], 'dc', RED, '#7d8288'),
  seventies([2686.3, 373.7, 127]), seventies([2690.9, 370.2, 126], { slabs: [[0.15, 0.85, 5.55, 5.62, 0.1, '#26303f']] }), seventies([2695.1, 366.6, 127]),
  // past Down Terrace
  [2715.9, 344.8, 114, 6.5, 2, '#8a6a52', '-w', { roof: '#6a4e40', wall: 'tall' }], [2726.1, 343.6, 147, 6.3, 2, WHITE, 'dw', { hip: 1, roof: '#6b564a', wall: 'hedged' }], [2731.3, 340.3, 148, 5.6, 2, '#cdbd9c', 'wwd', { hip: 1, roof: '#6b564a', wall: 'hedged' }],
  [2764.5, 330.2, 133, 6.2, 2, WHITE, '', { glass: [[0.6, 0.7, 3.6, 4.7, 1, 1]], roof: '#6b564a', wall: 'hedge' }], [2774.4, 326.8, 159, 6.2, 2, '#8a6a52', 'ww', { roof: '#6a4e40', wall: 'low' }], [2780.2, 324.7, 161, 6.2, 2, '#8a6a52', 'ww', { roof: '#6a4e40', wall: 'low' }], [2787.4, 318.0, 192, 6.5, 2, '#8f745a', '-w-', { hip: 1, roof: '#6b564a', wall: ['tall', []] }], [2816.2, 307.0, 158, 6.5, 2, '#8f745a', '-w-', { hip: 1, roof: '#6b564a', wall: ['tall', []] }],
  pair([2827.3, 311.3, 165], 0, '#9a7f60', WHITE, 'low', 6.2), pair([2833.2, 309.7, 165], 1, '#9a7f60'), pair([2841.7, 307.4, 165], 0, '#9a6650'), pair([2847.6, 305.8, 165], 1, '#8f7055', WHITE, 'low'), pair([2856.2, 303.7, 167], 0, '#eef0f2', '#7d8288', 'low'), pair([2862.1, 302.1, 165], 1, WHITE, '#3f7a58'), pair([2870.7, 300.2, 169], 0, '#8d7355', '#5a7078'), pair([2876.8, 299.0, 169], 1, '#8d7355', WHITE, 'low'), pair([2885.2, 295.7, 167], 0, WHITE, '#a8232c'), pair([2891.3, 294.4, 169], 1, '#a8705a'),
  pair([2900.0, 294.6, 169], 0, '#a8725c', WHITE, 'low'), pair([2906.0, 293.4, 171], 1, '#a8725c'), pair([2914.7, 291.8, 171], 0, '#8a7055', '#5c6b78'), pair([2920.9, 290.8, 171], 1, '#b0806a'), pair([2929.6, 289.6, 173], 0, '#b58a72', WHITE, 'tall'), pair([2935.8, 288.8, 173], 1, '#b58a72', WHITE, 'tall'),
  [2982.6, 273.0, 96, 5.1, 2, '#b5b2a6', '-w-', { hip: 1, roof: '#6b564a', wall: ['green6', []] }], pair([2987.6, 258.4, 111], 0, '#7d6650', WHITE, 'green', 5.2), pair([2989.8, 252.7, 111], 1, '#7d6650', WHITE, 'green', 5.2), pair([2992.5, 244.3, 109], 0, '#6f5044', WHITE, 'green', 5.2), pair([2994.4, 238.5, 107], 1, '#6f5044', WHITE, 'green', 5.2),
  // the old hospital behind its flint wall, past Pankhurst Avenue
  [3023.8, 101.6, 83, 10.2, 3, '#a39a88', '', { glass: [0.15, 0.29, 0.58, 0.72].flatMap(f => [[f - 0.025, f + 0.025, 4.3, 6, 2, 2, WHITE], [f - 0.025, f + 0.025, 7.5, 9.3, 2, 2, WHITE]]), decks: [[0.4, 0.48, 4.2, 1.3, IRON], [0.4, 0.48, 7.4, 1.3, IRON]], slabs: [[0.43, 0.47, 4.25, 6.3, 0.05, '#3f4a44'], [0.43, 0.47, 7.45, 9.5, 0.05, '#3f4a44']], bands: 0, hip: 1, roof: SLATE }],
  [3058.0, 51.5, 109, 3.5, 1, '#a8a294', '', { slabs: Array.from({ length: 13 }, (_, i) => [i / 12.4, i / 12.4 + 0.012, 0, 3.4, 0.14, '#8c5a48']), bands: 0, roof: '#665448' }],
  [3053.2, 13.8, 136, 6.3, 2, '#a8a294', '', { glass: small(6, 3.6, 5.2, 0.035), bands: 0, roof: SLATE }],
  [3105.7, -78.0, 110, 2.8, 1, '#8f8a80', '', { flat: 1, art: [['cubes', 0.3, 2.5]], bands: 0 }],
  [3126.2, -120.5, 170, 5, 2, WHITE, 'ww', { lower: [1, '#8a2c2c'], door: '#8a2c2c', gables: [[0.5, 4.2, 2, WHITE, 0.2, '#8a2c2c']], text: [['FOX ON THE DOWNS', 0.5, 2.75, 0.32, '#efe4ca', 0.9]], roof: TILE }], [3117.6, -117.1, 168, 5, 2, WHITE, 'wd', { roof: SLATE }],
  // the east side, from the racecourse down: white stables
  [3033.0, 249.6, 299, 6, 2, '#a0604a', '', { hip: 1, bands: 0, roof: '#7a5444' }], [3013.2, 267.5, 291, 3.8, 1, '#efece4', '', { glass: small(9, 1.6, 2.4, 0.022, '#6b4a3a'), slabs: Array.from({ length: 6 }, (_, i) => [i / 6 + 0.02, i / 6 + 0.06, 0, 2.2, 0.03, '#6b4a3a']), bands: 0, hip: 1, roof: '#8a5444' }], [3006.7, 295.5, 290, 3.8, 1, '#efece4', '', { glass: small(4, 1.6, 2.4, 0.05, '#6b4a3a'), bands: 0, hip: 1, roof: '#8a5444' }],
  sunk([2965.2, 319.9, 352], '#dcd7cc'), sunk([2959.3, 320.6, 354], '#dcd7cc', 'green'), sunk([2951.9, 321.4, 350], '#c9bfa8'), sunk([2946.3, 324.3, 352], '#8a6f58', 'low'), sunk([2938.5, 323.6, 352], '#a9a49c'), sunk([2932.7, 324.5, 351], '#b5b0a8', 'green'), sunk([2925.1, 325.8, 352], '#cbbf9f', 'low'), sunk([2919.3, 326.7, 351], '#a39684'), sunk([2906.7, 328.8, 350], '#e2e2e0', 'green'), sunk([2901.0, 329.9, 350], '#e0ddd6'), sunk([2893.2, 331.6, 348], '#b5a78c', 'low'), sunk([2887.8, 333.9, 348], '#eef0f2'), sunk([2880.2, 334.3, 348], '#ddd9d4', 'chalk'), sunk([2874.5, 335.5, 348], '#e9e6e2', 'green'),
  sunk([2866.8, 337.4, 346], '#8f8070'), sunk([2861.2, 338.8, 346], '#c9c1b4', 'low'), sunk([2854.2, 341.8, 346], '#e2e3e6'), sunk([2848.3, 341.9, 344], '#ece4d0', 'green'), sunk([2840.7, 343.8, 344], '#e3e0d8'), sunk([2835.1, 345.4, 344], '#e3e0d8', 'low'), sunk([2828.5, 349.6, 342], '#ddd9d2'), sunk([2822.0, 349.5, 342], '#d8dadc', 'green'), sunk([2815.1, 354.8, 340], '#e6e6e4', 'low'), sunk([2809.1, 353.7, 342], '#e4e4e4'), sunk([2802.4, 357.6, 340], '#e6dccb', 'fence'), sunk([2796.6, 360.4, 342], '#e6dccb', 'fence'), sunk([2789.4, 360.5, 340], '#b5aeb0', 'fence'), sunk([2783.8, 362.5, 340], WHITE, 'fence'),
  [2772.4, 371.5, 337, 2, 1, '#d8d0c0', '', { bands: 0, hip: 1, roof: '#96523f', wall: ['fence', []] }], [2759.0, 374.2, 337, 2, 1, '#d8d0c0', '', { glass: small(2, 0.6, 1.6, 0.2), bands: 0, roof: '#96523f', wall: 'fence' }], [2751.6, 377.4, 336, 2, 1, WHITE, '', { glass: small(2, 0.6, 1.6, 0.22), dormers: [[0.5, 1.4]], bands: 0, roof: '#96523f', wall: 'hedge' }],
  [2741.8, 384.3, 333, 4.1, 1, WHITE, 'wdw', { slabs: [[0, 1, 0, 1, 0.03, BRICK]], hip: 1, roof: '#77604f', bands: 0, wall: 'low' }],
  [2729.1, 397.8, 337, 5.9, 2, '#9b8a70', '', { gables: [[0.6, 5.4, 4.6, WHITE, 0.5, '#e4dcc6']], glass: [[0.12, 0.4, 0.9, 2.5, 4, 2, WHITE], [0.58, 0.9, 0.9, 2.5, 4, 2, WHITE], [0.18, 0.34, 3.7, 5, 2, 1, WHITE], [0.5, 0.7, 3.7, 5, 3, 1, WHITE, 0.5]], doors: [[0.49, '#2f4a3c']], slabs: [[0, 1, 2.9, 3.2, 0.25, '#3f6b50'], [0.38, 0.82, 6.4, 7.25, 0.52, '#2f4a3c']], text: [['FRESHFIELD INN', 0.6, 6.82, 0.42, '#efe4ca', 0.42, 0.56]], roof: '#8a4c3a', bands: 0 }],
  [2718.2, 397.9, 324, 5.5, 2, WHITE, 'wdw', { slabs: [[0.36, 0.64, 2.5, 2.7, 0.9, WHITE]], roof: '#77604f', bands: 0, wall: 'low' }],
  capped([2709.2, 403.9, 313], 'dc', { high: 6.2, door: '#a8232c' }), tiled([2705.7, 407.6, 312], 'cd', { color: '#8fb8e6', lower: undefined, decks: [[0.03, 0.34, 2.85, 0.8, IRON]] }), tiled([2702.2, 411.6, 309], 'dc'), tiled([2698.8, 415.6, 312], 'cd', { lower: undefined }), tiled([2696.6, 420.4, 310], 'dc'), tiled([2694.4, 425.3, 308], 'cd', { bays: '#efece3' }), tiled([2690.0, 430.7, 308], 'dc'), capped([2686.0, 434.5, 309], 'dc', { lower: undefined }), tiled([2683.3, 439.1, 308], 'cd', { lower: undefined, bays: '#efece3' }), tiled([2677.8, 441.8, 309], 'dc', { lower: undefined, wall: 'chalk' }),
  tiled([2674.4, 446.2, 306], 'cd', { lower: undefined, door: '#d03a2c' }), tiled([2671.0, 450.6, 309], 'dc', { color: '#b9bcc4', lower: undefined, door: '#3fa89a' }), tiled([2667.7, 454.9, 306], 'cd', { bays: '#8a5a3a' }), tiled([2664.2, 459.3, 309], 'dc'), capped([2660.8, 463.6, 307], 'cd', { door: '#3f78b0', wall: 'fence' }), tiled([2657.4, 468.0, 308], 'dc'), tiled([2653.9, 472.4, 308], 'cd', { color: '#c9b78f', high: 5.3 }), tiled([2650.3, 477.7, 309], 'dc', { door: '#5f8fd0' }),
  [2647.2, 481.6, 308, 5.2, 2, '#cbbf9f', 'dw', { hip: 1, roof: '#705040', bands: 0, wall: 'low' }], [2642.3, 486.4, 308, 5.4, 2, '#a6cfd8', 'wdw', { roof: '#705040', bands: 0, wall: 'chalk' }], tiled([2639.3, 491.3, 308], 'dc', { high: 5.4 }), tiled([2633.3, 499.8, 308], 'cd', { high: 5.5 }), [2629.2, 510.0, 308, 5, 2, WHITE, 'cdw', { hip: 1, roof: '#705040', bands: 0, wall: 'green' }],
  [2614.8, 526.2, 308, 5, 2, '#a5573f', 'cdw', { bays: '#e9e6dc', hip: 1, roof: '#6d5346', bands: 0, wall: 'hedged' }], [2607.5, 534.1, 308, 4.3, 1, '#4a3a34', 'cd', { bays: WHITE, roof: '#3f3632', bands: 0, wall: 'hedged' }],
  edward([2604.0, 541.7, 308], 'cd', 6.5, WHITE), edward([2600.0, 546.8, 307], 'dc', 6.5, WHITE), edward([2598.6, 553.6, 310], 'dc', 6.5, WHITE, big(0.35, 4.2, 2.8)), edward([2595.5, 557.6, 308], 'dc', 6.5, WHITE, { lower: [1, BRICK] }), edward([2589.6, 560.6, 307], 'cd', 6.5, WHITE, { bays: BRICK, gables: [[0.65, 4.4, 3.3, WHITE, 0.95, BRICK]], glass: [[0.56, 0.74, 7, 8.1, 2, 1, WHITE, 0.98]] }), edward([2585.4, 566.1, 308], 'dc', 6.8, WHITE, big(0.37, 4.4, 3.3, WHITE, BLACK)),
  edward([2581.1, 572.3, 309], 'cd', 7, RED, { dormers: [[0.4, 2]] }), edward([2576.8, 577.9, 307], 'dc', 7, RED, { dormers: [[0.6, 2]] }), edward([2572.4, 584.3, 307], 'cd', 7.6, '#9a5140'), edward([2568.4, 589.6, 306], 'dc', 7.6, '#9a5140'), edward([2563.8, 595.3, 307], 'dc', 6.9, '#5a4640', { door: WHITE, dormers: [[0.35, 2.6]] }),
  edward([2558.4, 601.9, 309], 'dc', 6), edward([2550.6, 604.9, 308], 'cd', 6, '#b0674c'), edward([2549.1, 612.7, 308], 'dc', 6), edward([2542.1, 615.7, 308], 'cd', 6, '#b0674c'), [2540.5, 622.9, 308, 6, 2, RED, 'wdw', { roof: '#6a4a3e', bands: 0, slabs: [[0.36, 0.64, 2.55, 2.85, 0.85, '#7d4635']], wall: 'low' }],
  // past Dawson Terrace
  [2521.1, 643.3, 308, 5.3, 2, '#e8dfc8', 'cd', { roof: '#705040', bands: 0, slabs: [[0.05, 0.32, 2.5, 2.75, 0.9, '#6b4a3a']], wall: 'cream' }], [2516.0, 649.9, 307, 5.3, 2, '#e8dfc8', 'dc', { roof: '#705040', bands: 0, slabs: [[0.68, 0.95, 2.5, 2.75, 0.9, '#6b4a3a']], wall: 'cream' }], [2512.3, 658.3, 306, 5.5, 2, '#8a93a0', 'wd', { gables: [[0.5, 5.6, 2.1, '#2c2f36', 0.4, '#2c2f36']], roof: '#3a3d42', bands: 0, wall: 'low' }],
  [2494.7, 673.8, 306, 5.9, 2, WHITE, 'wdw', { hip: 1, roof: SLATE, bands: 0, door: '#2f5f92', slabs: [[0.08, 0.92, 2.6, 3.15, 0.1, '#2f5f92']], text: [['COMMUNITY HUB', 0.5, 2.87, 0.34, '#f3f1ea', 0.8, 0.13]] }],
  // past Cuthbert Road
  [2482.6, 691.3, 308, 6, 2, WHITE, '-c', { roof: '#6a4a3e', wall: 'chalk' }], [2476.8, 693.6, 307, 6, 2, '#dde6ec', 'wwd', { flat: 1, wall: 'chalk' }], [2473.6, 697.9, 308, 6, 2, '#e3e8ee', 'dc', { roof: '#6a4a3e', wall: 'chalk' }], [2472.7, 704.1, 308, 5.9, 2, '#6a6d72', 'cd', { roof: '#6a4a3e', wall: 'low' }], [2469.2, 708.8, 306, 5.9, 2, '#e6e9ec', 'dc', { roof: '#6a4a3e', wall: 'chalk' }], [2466.5, 712.7, 308, 5.9, 2, '#c3d6ea', 'cd', { door: NAVY, roof: '#6a4a3e', wall: 'chalk' }],
  [2459.1, 720.5, 307, 6.2, 2, '#eee8dc', 'wwcw', { hip: 1, roof: '#6b564a', slabs: [[0.06, 0.2, 0, 2.2, 0.03, '#d8d8d4']], wall: ['white', [[0.13, 3], [0.6, 1.4]]] }], ...[[2427.1, 764.3, 331], [2421.3, 767.5, 331]].map(p => [...p, 4.9, 2, '#e4ddcc', 'wd', { roof: '#6b564a', slabs: [[0.55, 1, 2.6, 4.7, 0.03, '#96523f']], bands: 0, wall: 'low' }]), ...[[2413.1, 775.4, 309, '#e9e4d4'], [2408.9, 780.7, 308, '#e6e0cc']].map(p => [...p.slice(0, 3), 4.7, 2, p[3], 'wd', { roof: '#6b564a', bands: 0, wall: 'green' }]),
  // the big hall by Eastern Road: brick with stone columns, pale panels, a dark blue edge
  // Montague Place, the east side, from St George's Road up
  [2308.3, 1265.3, 293, 6.4, 2, '#ecebe6', 'dw', { roof: SLATE, bands: 0 }],
  [2329.6, 1259.7, 294, 5.2, 1, '#7b6a58', '', { flat: 1, gables: [[0.5, 19, 3.3, WHITE, 0.1, '#7b6a58']], slabs: [[0.06, 0.24, 0, 3.6, 0.04, '#7a1f2c'], [0.4, 0.6, 0, 3.6, 0.04, '#7a1f2c'], [0.76, 0.94, 0, 3.6, 0.04, '#7a1f2c'], [0.28, 0.72, 3.7, 4.6, 0.1, WHITE]], text: [['1ST CLASS GARAGE', 0.5, 4.15, 0.6, '#7a1f2c', 0.42, 0.14]], bands: 0 }],
  [2330.5, 1240.1, 293, 4.8, 1, WHITE, '', { gables: [[0.5, 6, 1.6, '#b01c28', 0.1, WHITE]], slabs: [[0.2, 0.8, 0, 3.2, 0.04, '#8d9193']], bands: 0, roof: SLATE }], [2335.5, 1234.5, 293, 4.8, 1, WHITE, '', { gables: [[0.5, 7.6, 1.9, '#b01c28', 0.1, WHITE]], slabs: [[0.12, 0.45, 0, 3.3, 0.04, '#8d9193'], [0.55, 0.88, 0, 3.3, 0.04, '#8d9193'], [0.1, 0.9, 3.65, 4.4, 0.1, '#b01c28']], text: [['GRANTS GARAGE', 0.5, 4.02, 0.5, WHITE, 0.75, 0.13]], bands: 0, roof: SLATE }],
  [2326.3, 1223.9, 293, 6.9, 3, WHITE, 'c', { up: 1, to: 2, doors: [[0.17, '#7d8288']], roof: SLATE }], [2327.9, 1220.1, 292, 6.9, 3, WHITE, 'c', { up: 1, to: 2, doors: [[0.17, '#a8232c']], roof: SLATE }], [2329.5, 1216.3, 294, 6.9, 3, WHITE, 'c', { up: 1, to: 2, doors: [[0.17, NAVY]], roof: SLATE }], [2331.2, 1212.5, 292, 6.9, 3, WHITE, 'c', { up: 1, to: 2, shop: { paint: '#e4e2da', ink: '#33373b' }, roof: SLATE }],
  // past College Street
  [2336.8, 1200.4, 294, 8.4, 3, WHITE, 'dw', { door: '#33373b', roof: SLATE }], [2338.9, 1195.7, 292, 8.4, 3, '#dcdce4', 'wd', { lower: [1, BRICK], door: '#a8232c', roof: SLATE }], [2341.1, 1190.6, 295, 8.4, 3, '#dcdce4', 'dw', { lower: [1, BRICK], door: '#d99aa8', roof: SLATE }],
  [2367.8, 1177.6, 294, 9.7, 3, '#8f4f3e', 'wwcwwcwwcwwcww', { attic: 2.8, roof: SLATE, bays: '#ecebe4', dormers: [0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.93].map(f => [f, 1.7]), bands: 0, door: '#33373b' }],
  // Montague Place, the west side: buff flats, the day centre, the tall block
  [2298.0, 1194.8, 108, 3.4, 1, '#9a6a50', 'wwdww', { flat: 1, slabs: [[0, 1, 2.85, 3.5, 0.3, WHITE]], bands: 0, wall: ['low', [[0.5, 3]]] }],
  [2287.7, 1214.2, 106, 56, 20, '#efe4c4', 'wwwcwww', { look: 'flats', flat: 1, bays: '#cfd4d6', lower: [1, WHITE], bands: 0, decks: Array.from({ length: 19 }, (_, i) => (i + 1) * 2.8).flatMap(y => [[0.02, 0.2, y, 1, '#e4dcc4'], [0.8, 0.98, y, 1, '#e4dcc4']]) }],
  // Montague Street: the cream block and its low front on the north side
  [2197.5, 1203.1, 198, 45, 16, '#efe4c4', 'wwwwww', { look: 'flats', flat: 1, bands: 0, decks: Array.from({ length: 15 }, (_, i) => [0.3, 0.7, (i + 1) * 2.81, 1, '#e4dcc4']), wall: ['hedged', [[0.5, 3]]] }], [2215.4, 1213.9, 199, 3, 1, '#e4dcc8', 'wwwww', { look: 'flats', flat: 1, bands: 0, wall: ['bars', [[0.5, 2]]] }],
  // the south side: the old school, the white studio, a garage. The rest of it is the backs of St George's Terrace, behind walls
  [2168.9, 1228.1, 18, 11, 3, '#7d4436', '', { glass: [0.17, 0.5, 0.83].flatMap(f => [-0.055, 0.055].flatMap(e => [[f + e - 0.045, f + e + 0.045, 1.4, 4.2, 1, 3, '#e4dcc8'], [f + e - 0.045, f + e + 0.045, 6.4, 9.2, 1, 3, '#e4dcc8']])), arches: [0.17, 0.5, 0.83].map(f => [f, 9.25, 0.75, '#b0523c']), slabs: [[0, 1, 4.8, 5.1, 0.06, '#b0523c'], [0, 1, 5.5, 5.8, 0.06, '#b0523c']], gables: [[0.5, 4.6, 2.6, '#c9bfa8', 0.1, '#7d4436']], roof: SLATE, bands: 0 }],
  [2189.2, 1228.3, 18, 6.3, 2, WHITE, '', { flat: 1, glass: [0.12, 0.3, 0.72, 0.9].map(f => [f - 0.05, f + 0.05, 4.3, 5.2, 2, 1, BLACK]), art: [['flowers', 0.3, 3.6, 0.55, 0.95]], slabs: [[0, 1, 5.9, 6.4, 0.12, BLACK], [0.06, 0.4, 2.7, 3.3, 0.08, BLACK]], doors: [[0.23, BLACK]], text: [['YOGA STUDIO', 0.23, 3, 0.32, '#f3f1ea', 0.3, 0.11]], bands: 0 }],
  [2199.9, 1231.3, 17, 4, 1, '#3a3d42', '', { flat: 1, bands: 0 }], [2175.2, 1234.6, 20, 5, 1, '#a8a59c', '', { flat: 1, slabs: [[0.1, 0.9, 0, 3, 0.04, '#7a5a42']], bands: 0 }],
  // the brick church that is now a school's theatre: its side on Montague Place and its end on Montague Street
  [2285.2, 1264.8, 108, 9.5, 3, '#a8553a', '', { glass: [0.14, 0.26, 0.44, 0.56, 0.74, 0.86].map(f => [f - 0.036, f + 0.036, 2.6, 6.2, 2, 4, '#d8cdb8']), arches: [0.14, 0.26, 0.44, 0.56, 0.74, 0.86].map(f => [f, 6.2, 0.6, '#c98a6c']), slabs: [[0, 1, 8.6, 8.9, 0.15, '#c98a6c'], ...[0.03, 0.35, 0.65, 0.97].map(f => [f - 0.02, f + 0.02, 0, 8.4, 0.35, '#a8553a'])], roof: SLATE, bands: 0, wall: ['spikes', []] }],
  [2290.6, 1244.1, 198, 9.5, 3, '#a8553a', '', { glass: [0.3, 0.7].map(f => [f - 0.09, f + 0.09, 2.6, 6, 2, 4, '#d8cdb8']), arches: [0.3, 0.7].map(f => [f, 6, 0.56, '#c98a6c']), gables: [[0.5, 5.8, 3.4, '#c98a6c', 0.1, '#a8553a']], roof: SLATE, bands: 0 }],
].map(([x, z, way, ...r]) => { const { wall, ...more } = r[4] ?? {}; if (more.high) (r[0] = more.high), delete more.high; if (more.color) (r[2] = more.color), delete more.color; delete more.gable, delete more.face; if (!more.lower) delete more.lower; if (BRICKS.includes(r[2])) more.look ??= 'brick'; return { x, z, way: (way * Math.PI) / 180, r: [x, z, r[0], r[1], r[2] === WHITE ? WHITE : vivid(r[2]), r[3], more], wall }; });

// finds them on the map and gives each its height and kind (see parkroads.js). What is not found comes back
export const MARK = 14;
// the long side on Montague Place of the pub at the corner of St George's Road (its front is in kemptown.js): an old dairy, with its name in raised letters
const DAIRY = [2304.3, 1274.9], SIDE = { lower: [1, BLACK], bands: 2, gables: [[0.5, 4, 2.2, '#e4dcc8', 0.15, '#a08a78'], [0.14, 3, 1.7, '#e4dcc8', 0.15, BRICK]], slabs: [[0.3, 0.7, 6.15, 6.75, 0.1, '#e4dcc8']], text: [['SUSSEX DAIRY CO', 0.5, 6.45, 0.4, '#7a4a38', 0.4, 0.13]] };
// Three blocks at the corners of Eastern Road have their main front there, in kemptown.js, and one has its end there. Here are their other fronts, by the way they look
const ROUND = [
  [2196.6, 1044.8, 107, '#e9e0c8', '', { slabs: [[0, 1, 6, 21, 0.03, '#e9e0c8']], glass: Array.from({ length: 7 }, (_, i) => [0.18, 0.5, 0.82].map(f => [f - 0.08, f + 0.08, i * 2.95 + 1, i * 2.95 + 2.4, 2, 1])).flat() }, 'rail'],
  [2292.3, 1081.0, 293, '#d9d6cc', '', { slabs: [[0, 1, 3.7, 7.3, 0.02, '#d9d6cc'], [0, 1, 6.2, 6.6, 0.2, '#8f959a'], ...Array.from({ length: 12 }, (_, i) => [i * 0.0895, i * 0.0895 + 0.012, 0, 6.2, 0.3, '#cfc8b8'])], glass: Array.from({ length: 11 }, (_, i) => [i * 0.0895 + 0.02, i * 0.0895 + 0.08, 4.2, 5.9, 3, 1]) }],
  [2367.8, 1177.6, 24, '#8f4f3e', '', REDEND],
  [2326.0, 1169.4, 110, '#a58a6a', 'wwwwww', { bands: 0, door: '#33505a' }, ['low', [[0.5, 2]]]],
];
export function freshfield(C) {
  const left = placeRound(C, FRESH, [2120, 3160, -150, 1330], MARK), u = 1 / C.unit;
  // each keeps its wall, for freshfieldstreet.js
  for (const [b, o] of C.own) {
    if (o.swept !== MARK && !ROUND.some(f => Math.hypot(C.buildPts[C.buildAt[b] * 2] * u - f[0], C.buildPts[C.buildAt[b] * 2 + 1] * u - f[1]) < 60) && !(o.shops?.length && Math.hypot(C.buildPts[C.buildAt[b] * 2] * u - DAIRY[0], C.buildPts[C.buildAt[b] * 2 + 1] * u - DAIRY[1]) < 12)) continue;
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s;
    let x = 0, z = 0;
    for (let k = 0; k < n; k++) (x += (C.buildPts[(s + k) * 2] * u) / n), (z += (C.buildPts[(s + k) * 2 + 1] * u) / n);
    const r = ROUND.find(f => Math.hypot(f[0] - x, f[1] - z) < 0.4);
    if (r) {
      const at = j => { const k = s + o.keep[j % o.keep.length]; return [C.buildPts[k * 2] * u, C.buildPts[k * 2 + 1] * u]; }, long = j => Math.hypot(at(j + 1)[0] - at(j)[0], at(j + 1)[1] - at(j)[1]);
      const turn = j => Math.cos(Math.atan2(at(j + 1)[1] - at(j)[1], at(j + 1)[0] - at(j)[0]) - (r[2] * Math.PI) / 180), i = o.keep.reduce((m, _, j) => (j !== o.main && turn(j) > 0.95 && long(j) > (m < 0 ? 0 : long(m)) ? j : m), -1);
      const { cols, wins, bays, doors, bands, slabs, glass } = front([0, 0, o.high, o.floors, r[3], r[4], r[5]], long(i));
      (o.walls = { ...o.walls, [i]: { cols, wins, bays, doors, bands, slabs, glass } }), (o.sides[i] = 1);
      if (o.swept !== MARK) (o.wall = r[6]), (o.beside = i);
      if (o.swept !== MARK) continue;
    }
    if (o.swept !== MARK) {
      if (Math.hypot(DAIRY[0] - x, DAIRY[1] - z) > 0.4) continue;
      const at = j => { const k = s + (o.keep ?? [0, 1, 2, 3])[j % n]; return [C.buildPts[k * 2] * u, C.buildPts[k * 2 + 1] * u]; }, i = [0, 1, 2, 3].reduce((m, j) => (at(j + 1)[1] - at(j)[1] < at(m + 1)[1] - at(m)[1] ? j : m), 0), [a, q] = [at(i), at(i + 1)];
      const { cols, wins, bands, gables, slabs, text, lower } = front([0, 0, o.high, o.floors, '#a08a78', 'wwwww', SIDE], Math.hypot(q[0] - a[0], q[1] - a[1]));
      o.walls = { ...o.walls, [i]: { cols, wins, bands, gables, slabs, text, lower, store: 0 } }, o.sides && (o.sides[i] = 1);
      continue;
    }
    const f = FRESH.find(f => Math.hypot(f.x - x, f.z - z) < 0.4);
    if (f?.wall) o.wall = f.wall;
  }
  return left;
}
