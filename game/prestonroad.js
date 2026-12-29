// Preston Road from Preston Circus up to Preston Park: what each front is like, worked out by eye from photographs of August 2024. None of them is
// used as a picture here, and no logos are drawn. The outlines come from OpenStreetMap. house.js and frontage.js draw them, and londonroad.js,
// which explains the words, finds them on the map. No drawing in this file, so that the tests can read it.
import { placeFronts } from './londonroad.js';

const WHITE = '#e6e6e3', BUFF = '#c4a574', RED = '#a5563c', DARK = '#7d4a3a', CREAM = '#e6dfc9', GREY = '#8f9294';
const black = { paint: '#1c1d20', ink: '#eceae4' }, pale = { paint: '#e4e3df', ink: '#3a3f45' }, blank = { sort: 9, ...pale };
const along = (m, f) => Array.from({ length: m }, (_, i) => f((i + 0.5) / m)).flat();

// west side, by the circus: two low storeys of painted houses over shops
const small = (color, bay, shop, more) => ({ color, high: 7.6, low: 3.9, floors: 2, roof: '#5c5a58', bays: bay ? [[bay, 1, 2]] : [], shops: [shop], ...more });
// the long terrace of buff brick with red trimmings: a white basement, and stone steps up to the doors between brick piers. side: where the door is, 1 for left
const raised = (side, door, more) => { const d = side ? 0.84 : 0.16, b = side ? 0.38 : 0.62; return { look: 'brick', noShop: 1, color: BUFF, high: 8.3, low: 1.5, floors: 3, roof: '#5d5a56', lower: [1, '#dcd8cc'], bareLow: 1, bay: '#d9d4c6', bays: [[b, 0, 2]], wins: [[b, 2, 1.9], [d, 2, 0.95]], bands: [[1, RED, 0.16, 0.05], [2, RED, 0.24, 0.07], [2.93, RED, 0.24, 0.12]],
  stairs: [[d, 1.5, door]], plot: [2.5, 0.75, '#96523f', 'iron', [d]], slabs: [[d - 0.12, d + 0.12, 4.05, 4.3, 0.12, RED], [0, 0.03, 1.5, 8.3, 0.05, RED]], stack: side, ...more }; };
const painted = { look: 'terrace', lower: null, bay: '#e6dfcd' }, dormer = [[0.5, 1.7]];
// north of Argyle Road, the same houses with no basement to speak of
const north = (side, door, more) => raised(side, door, { high: 8.8, low: 1.4, plot: [3, 0.8, '#96523f', null, [side ? 0.84 : 0.16]], ...more });
// the white terrace opposite the flats
const white = (side, color, door, more) => { const d = side ? 0.84 : 0.16, b = side ? 0.38 : 0.62; return { color, high: 8.2, low: 0.9, floors: 3, roof: '#5f5d5b', bays: [[b, 1, 3]], wins: [[d, 2, 1]], stairs: [[d, 0.9, door]], plot: [4.2, 0.9, '#dedcd4', null, [d]], dormers: [[b, 1.9, '#8a3a30']], bands: [[2.93, color, 0.2, 0.15]], stack: side, noShop: 1, bareLow: 1, ...more }; };
// east side: red brick by the circus, then a long row of painted houses with one bay each over the shops
const red = { look: 'brick', color: '#96432f', high: 8.2, low: 3.5, floors: 3, roof: '#5c5a58', stack: 1, bands: [[2.94, WHITE, 0.18, 0.15]] };
const row = (color, bay, name, sort, paint, ink, more) => ({ color, high: 9.3, low: 3.9, floors: 3, roof: '#5a5b5e', bays: bay ? [[bay, 1, 2]] : [], wins: bay ? [[bay, 2, 1.9]] : [], bands: [[2.95, color, 0.2, 0.18]], shops: [{ name, sort, paint, ink: ink ?? '#f0efea' }], ...more });
const pair = (color, bay, name, sort, paint, ink, more) => ({ color, high: 9.2, low: 3.9, floors: 3, roof: '#5a5b5e', bays: [[bay, 1, 3]], wins: [[bay > 0.5 ? 0.13 : 0.83, 1, 0.8], [bay > 0.5 ? 0.13 : 0.83, 2, 0.8]], bands: [[2.95, color, 0.28, 0.25]], shops: [{ name, sort, paint, ink: ink ?? '#f0efea' }], ...more });
const inland = { color: CREAM, high: 9, floors: 3, roof: '#5c5a58', bays: [[0.62, 0, 2]], wins: [[0.62, 2, 1.7], [0.16, 1, 0.9], [0.16, 2, 0.9]], doors: [[0.16, '#4a3a34']], noShop: 1 };

// the old school of dark red brick: tall windows with round heads below, tall white ones above, and two shaped gables
const L = 45.1, bigWindow = t => [[t - 0.75 / L, t + 0.75 / L, 1.4, 4.2, 2, 4, WHITE, 0.05]], upstairs = t => [[t - 0.6 / L, t + 0.6 / L, 6.9, 9.7, 2, 4, WHITE, 0.05]];
const LOWS = [0.03, 0.075, 0.145, 0.235, 0.29, 0.345, 0.4, 0.455, 0.545, 0.595, 0.645], HIGHS = [0.06, 0.12, 0.235, 0.29, 0.345, 0.4, 0.455, 0.555, 0.63, 0.72, 0.78, 0.84, 0.9, 0.96];
const shaped = (f, w, l) => { const e = v => v / l; return [[f - e(w / 2), f + e(w / 2), 10.4, 12.2, 0.25, DARK], [f - e(w * 0.36), f + e(w * 0.36), 12.2, 13.6, 0.25, DARK], [f - e(w * 0.22), f + e(w * 0.22), 13.6, 15.2, 0.25, DARK], [f - e(w * 0.13), f + e(w * 0.13), 15.2, 16.6, 0.25, DARK], [f - e(w / 2 + 0.1), f + e(w / 2 + 0.1), 12.2, 12.4, 0.32, RED], [f - e(w * 0.36 + 0.1), f + e(w * 0.36 + 0.1), 13.6, 13.8, 0.32, RED], [f - e(w * 0.22 + 0.1), f + e(w * 0.22 + 0.1), 15.2, 15.4, 0.32, RED], [f - e(w / 2 + 0.2), f - e(w / 2 - 0.9), 0, 17, 0.4, DARK], [f + e(w / 2 - 0.9), f + e(w / 2 + 0.2), 0, 17, 0.4, DARK], [f - e(w / 2 + 0.3), f - e(w / 2 - 1), 17, 17.4, 0.5, RED], [f + e(w / 2 - 1), f + e(w / 2 + 0.3), 17, 17.4, 0.5, RED]]; };
const school = { look: 'brick', color: DARK, high: 10.4, low: 5.6, floors: 2, roof: '#6d4b3b', noShop: 1, cols: 0,
  glass: [...LOWS.flatMap(bigWindow), ...HIGHS.flatMap(upstairs), ...[0.72, 0.82, 0.92].map(t => [t - 1.55 / L, t + 1.55 / L, 1.4, 2.9, 5, 2, WHITE, 0.05]), ...[0.09, 0.6].map(t => [t - 0.5 / L, t + 0.5 / L, 11, 12.1, 2, 2, WHITE, 0.3])],
  arches: [...LOWS.map(t => [t, 4.2, 0.75, WHITE]), ...[0.72, 0.82, 0.92].map(t => [t, 2.9, 1.55, WHITE])],
  slabs: [[0, 1, 5.4, 5.65, 0.1, RED], [0, 1, 10.1, 10.4, 0.2, RED], [0, 1, 0, 0.7, 0.12, '#6a4034'], ...shaped(0.09, 7.6, L), ...shaped(0.6, 7.6, L)], plot: [3.4, 0.5, '#7f5140', 'iron', [0.5]], hedge: [[0.03, 0.44, 2.2, 0.8, 1], [0.56, 0.97, 2.2, 0.8, 0.9]],
  walls: { 9: { cols: 0, glass: [[0.18, 0.36, 1.4, 4.2, 2, 4, WHITE, 0.05], [0.62, 0.8, 1.4, 4.2, 2, 4, WHITE, 0.05], [0.4, 0.6, 6.9, 9.7, 2, 4, WHITE, 0.05]], arches: [[0.27, 4.2, 0.72, WHITE], [0.71, 4.2, 0.72, WHITE]], slabs: [[0, 1, 5.4, 5.65, 0.1, RED], [0, 1, 10.1, 10.4, 0.2, RED]] }, 7: { cols: 2 } } };

// the flats by Springfield Road: a buff ground floor, white above, dark timber at the park end, and steel balconies
const FLAT = '#e2cf9c', TIMBER = '#6e5c4c';
const flats = { look: 'flats', noShop: 1, lower: [1, FLAT], bareLow: 1, deck: '#9a9d9f' }, balconies = (l, at, floors, w = 3.2, h = 3.1) => at.flatMap(t => Array.from({ length: floors }, (_, i) => [t - w / 2 / l, t + w / 2 / l, h * (i + 1) + 0.1, 1.5, 'steel']));
const panes = (at, floors, h, from = 0) => at.flatMap(t => Array.from({ length: floors - from }, (_, i) => [t - 0.035, t + 0.035, h * (i + from) + 0.95, h * (i + from) + 2.3, 2, 1, '#8b9094']));
const villas = { ...flats, color: WHITE, high: 15.2, floors: 5, parts: [
  { p: [[1043.4, -569.4], [1058.2, -555.2], [1041.8, -538.2], [1026, -553.2], [1027.2, -554.6]], side: [0, 1, 1, 0, 0], main: 2, party: [4], cols: 0, glass: panes([0.04, 0.15, 0.27, 0.37, 0.48, 0.57, 0.65, 0.76, 0.9], 5, 3.05), decks: balconies(21.8, [0.09, 0.42, 0.68], 4, 3.2, 3.05), slabs: [[0, 1, 14.9, 15.4, 0.25, '#d5d6d6']], plot: [2.7, 1.1, '#e0cda0', null, [0.5]], hedge: [[0.04, 0.45, 1.75, 1.1, 1.5], [0.55, 0.97, 1.75, 1.1, 1.2]], walls: { 1: { cols: 0, glass: panes([0.07, 0.3, 0.38, 0.47, 0.6, 0.7, 0.83, 0.92], 5, 3.05), decks: balconies(23.6, [0.88, 0.5, 0.2], 4, 3.4, 3.05), slabs: [[0, 1, 14.9, 15.4, 0.25, '#d5d6d6']] } } },
  { p: [[1027.2, -554.6], [1020.3, -561.2], [1032, -573.5], [1037.4, -569.2], [1043.4, -569.4]], side: [1, 0, 1, 1, 0], main: 0, party: [4], color: TIMBER, high: 12.4, floors: 4, cols: 0, glass: panes([0.12, 0.3, 0.5, 0.7, 0.88], 4, 3.1), decks: balconies(9.6, [0.75, 0.25], 3), slabs: [[0, 1, 12.3, 13, 0.15, WHITE]], plot: [3.2, 1.1, '#e0cda0', null, []], hedge: [[0.02, 0.98, 2, 1.2, 1.2]] },
  { p: [[1020.3, -561.2], [1013.4, -567.8], [1018, -572.6], [1019.2, -574.8], [1025, -581], [1032, -573.5]], side: [1, 0, 1, 1, 0, 0], main: 0, party: [5], color: TIMBER, high: 9.4, floors: 3, cols: 0, glass: panes([0.18, 0.45, 0.6, 0.78], 3, 3.1), decks: balconies(9.6, [0.62], 2, 4.4), slabs: [[0, 1, 8.9, 9.8, 0.2, WHITE], [0, 0.06, 3, 9, 0.2, WHITE], [0.94, 1, 3, 9, 0.2, WHITE]], plot: [3.2, 1.1, '#e0cda0', null, []], hedge: [[0.02, 0.98, 2, 1.2, 1.1]] },
] };
// the big office of red brick opposite: a long wing of four storeys, and a tower of eight. Every window stands over a dark panel
const lengths = p => p.map((a, i) => { const q = p[(i + 1) % p.length]; return Math.hypot(q[0] - a[0], q[1] - a[1]); });
const desks = (l, floors, h, top, more = []) => ({ cols: 0, slabs: [...along(Math.max(1, Math.round(l / 2.7)), t => [[t - 0.85 / l, t + 0.85 / l, 0.5, top - 0.7, 0.004, '#5c5052'], ...Array.from({ length: floors }, (_, i) => [t - 0.8 / l, t + 0.8 / l, h * i + 1.5, h * i + 3, 0.026, i % 3 ? '#8fa6ba' : '#a3b6c6'])]), [0, 1, top - 0.6, top + 0.5, 0.12, '#7c4236'], ...more] });
// a building all of whose walls are made by the same words
const whole = (p, high, floors, wall, own = {}) => { const all = lengths(p).map((v, i) => [i, wall(v, i)]); return { p, side: p.map(() => 1), main: 0, high, floors, ...own, ...all[0][1], walls: Object.fromEntries(all.slice(1)) }; };
const telecom = { look: 'brick', color: '#a85c48', noShop: 1, flat: 1, party: [], high: 15, floors: 4, parts: [
  whole([[884.8, -577.4], [893.8, -587.6], [898.8, -583.4], [910.4, -596.8], [905.4, -601.2], [914.2, -611.4], [919.2, -607], [921.2, -609.4], [931.6, -600.6], [929.2, -597.8], [899.4, -564.9]], 28.6, 8, (l, i) => desks(l, 8, 3.5, 28.6, i === 7 ? [[0.1, 0.6, 3.1, 3.4, 2.2, '#2c2e31']] : [])),
  whole([[929.2, -597.8], [953.2, -577.2], [945, -567.4], [943.2, -569], [931.6, -555.4], [935.2, -552.4], [926.2, -541.8], [899.4, -564.9]], 15, 4, l => desks(l, 4, 3.55, 15)),
] };
// the tall flats behind Preston Circus, which show over the roofs from all along the road: a grid of pale grey brick on white piers with green tiles between them
const piers = l => ({ cols: Math.round(l / 3), slabs: [...along(Math.max(2, Math.round(l / 4.2)), t => [[t - 0.45 / l, t + 0.45 / l, 0, 7.6, 0.5, '#e2e1dc']]), [0, 1, 7.4, 8.1, 0.55, '#e2e1dc']] });
const elder = { look: 'flats', color: '#c6c5c0', flat: 1, noShop: 1, low: 8, lower: [1, '#44605f'], bareLow: 1, party: [] };
const block = (p, high, floors) => whole(p, high, floors, v => ({ ...(v > 3 ? piers(v) : { cols: 1 }), lower: elder.lower }));
const TOWERS = [
  [1225.5, -186.3, { ...elder, high: 60, floors: 17, parts: [block([[1224.8, -187.4], [1218.6, -197], [1218.6, -203.8], [1235.2, -215.2], [1243.4, -203], [1237.6, -199.4]], 60, 17), block([[1242.4, -168.8], [1235.8, -177.8], [1232.4, -175.6], [1224.8, -187.4], [1237.6, -199.4], [1253.8, -176]], 38, 10)] }],
  [1263.7, -199.8, { ...elder, high: 46, floors: 13, parts: [block([[1246.2, -205], [1255.8, -211.4], [1271.6, -188.2], [1262, -181.6]], 46, 13)] }],
];

export const PRESTON = [
  ...TOWERS,
  // west side, from Preston Circus up
  [1234.3, -316.5, small('#3d9ad8', 0, null, { low: 4.2, glass: [[0.12, 0.86, 4.9, 7.2, 8, 2, '#3d9ad8', 0.5]], shops: [{ to: 0.42, name: 'Team Domenica', sort: 1, ...pale, ink: '#2a5fb0' }, { name: 'Café Domenica', sort: 1, paint: '#1b2234' }] })],
  [1228.3, -322.4, small('#6f7f86', 0.5, { name: 'Kitgum', sort: 1, ...black, ink: '#d8566a' })],
  [1224.4, -326.4, small('#b5b1a6', 0.5, { name: 'Mei Li Chinese Therapy', sort: 3, paint: '#c02a30', ink: '#f2efe8' })],
  [1220.4, -330.3, small('#ddd3bd', 0.66, { name: "Papa John's", sort: 5, paint: '#157a3c' }, { wins: [[0.18, 1, 0.9]] })],
  [1216.5, -334.1, small('#e6e3dc', 0, { name: 'Turkish Delight', sort: 5, paint: '#2f9fd0' }, { glass: [[0.08, 0.92, 5.2, 6.9, 6, 2]] })],
  [1212.7, -337.8, small('#dccfa9', 0.64, { name: 'R & A Global Store', sort: 7, paint: '#c8202c' }, { wins: [[0.15, 1, 0.9]] })],
  [1208.7, -341.6, small('#ecebe6', 0, { name: 'Euronics', sort: 0, paint: '#23318f' }, { wins: [[0.85, 1, 0.8]], glass: [[0.14, 0.52, 4.9, 6.7, 4, 2]] })],
  [1204.7, -345.5, small('#ecebe6', 0, { sort: 0, paint: '#23318f' }, { wins: [[0.13, 1, 0.8]], glass: [[0.44, 0.84, 4.9, 6.7, 4, 2]] })],
  [1195.1, -355.1, { look: 'brick', color: DARK, high: 6, low: 3.9, floors: 2, flat: 1, cols: 0, slabs: [[0.5, 1, 6, 6.5, 0.02, DARK], [0.17, 0.37, 4.6, 6, 0.08, '#23318f'], [0.72, 0.92, 4.6, 6, 0.08, '#23318f']], text: [['Carters', 0.27, 5.5, 0.3, '#eceae4', 0.17, 0.1], ['Carters', 0.82, 5.5, 0.3, '#eceae4', 0.17, 0.1]], shops: [{ name: 'Carters Domestic Appliances', sort: 0, paint: '#23318f' }] }],
  [1185.8, -365.1, { color: '#1f7f8e', high: 6.4, floors: 2, roof: '#45484c', noShop: 1, bays: [[0.38, 0, 2]], doors: [[0.85, '#e6e6e3']], wins: [[0.85, 1, 0.9]], plot: [2.5, 0.8, '#1f7f8e', null, [0.85]] }],
  [1181.7, -369.0, raised(1, '#6a6f74', { dormers: dormer })],
  [1177.7, -372.9, raised(0, '#2b2e33', { ...painted, color: '#e4dcc6', lower: [1, '#cfc6b0'], dormers: dormer })],
  [1173.8, -376.7, raised(1, '#1c1d20', { dormers: dormer })],
  [1169.9, -380.5, raised(0, '#2f5a9a', { dormers: dormer })],
  [1166.2, -384.2, raised(1, '#1c1d20')],
  [1162.4, -388.0, raised(0, '#2f5a46')],
  [1158.5, -392.0, raised(1, '#1c1d20')],
  [1154.6, -395.9, raised(0, '#22304f')],
  [1150.6, -399.7, raised(1, '#6a1f24')],
  [1146.7, -403.5, raised(0, '#1c1d20')],
  [1142.8, -407.3, raised(1, '#22304f')],
  [1138.9, -411.2, raised(0, '#2f5a46')],
  [1135.1, -414.9, raised(1, '#6a3a2c')],
  [1131.2, -418.7, raised(0, '#2f5a46')],
  [1127.2, -422.8, raised(1, '#a02c2c')],
  [1123.4, -426.6, raised(0, '#1c1d20')],
  [1119.5, -430.6, raised(1, '#1c1d20')],
  [1115.4, -434.7, raised(0, '#2f5a9a')],
  [1111.5, -438.5, raised(1, '#6a1f24')],
  [1107.3, -442.7, raised(0, '#1c1d20', { dormers: dormer, walls: { 3: { cols: 0, wins: [[0.3, 1, 1], [0.3, 2, 1], [0.7, 2, 1]] } } })],
  [1093.8, -456.5, north(1, '#1c1d20', { bays: [[0.66, 0, 2]], wins: [[0.66, 2, 1.9], [0.2, 2, 0.95]], stairs: [[0.2, 1.4, '#1c1d20']], plot: [3, 0.8, '#96523f', null, [0.2]], slabs: [], walls: { 5: { cols: 3 } } })],
  [1089.5, -460.7, north(0, '#c9b48a')],
  [1085.6, -464.6, north(1, '#6a6b3c', { ...painted, color: '#e6dcc0', lower: [1, '#d8cdb0'] })],
  [1081.6, -468.4, north(0, '#1c1d20')],
  [1077.7, -472.1, north(1, '#2f5a9a')],
  [1073.8, -475.9, { color: '#e6dfca', high: 8.1, low: 4.6, floors: 2, roof: '#5d5a56', bays: [[0.55, 1, 2, 0, 2.6]], shops: [{ name: 'Pizza 500', sort: 5, ...black }] }],
  [1069.6, -480.0, { color: '#33353a', high: 4.6, low: 4.6, floors: 1, flat: 1, shops: [{ name: 'Car Detailing Brighton', sort: 4, paint: '#26282c' }] }],
  [1039.3, -510.8, school],
  [1005.7, -539.6, white(1, '#e8dfc6', '#3a4045', { shops: null, walls: { 6: { cols: 0, lower: [1, '#e6e6e3'], slabs: [[0, 1, 0, 11.2, 0.03, '#4668ab'], [0.03, 0.97, 2.7, 3.5, 0.12, '#28397a'], [0, 1, 8, 8.25, 0.15, WHITE]], gables: [[0.5, 8.6, 3, WHITE, 0.06, '#4668ab']], glass: [0.16, 0.39, 0.61, 0.84].map(t => [t - 0.05, t + 0.05, 4.6, 6.3, 2, 2, WHITE, 0.06]).concat([0.4, 0.6].map(t => [t - 0.045, t + 0.045, 8.6, 9.6, 2, 1, WHITE, 0.1]), [[0.1, 0.9, 0.6, 2.5, 8, 1, '#28397a', 0.06]]), arches: [0.16, 0.39, 0.61, 0.84].map(t => [t, 6.3, 0.55, WHITE]), text: [['dental', 0.5, 3.1, 0.42, '#eceae4', 0.5, 0.15]] } } })],
  [1000.9, -543.6, white(0, '#e4d9bf', '#2b2e33')],
  [996.7, -547.1, white(1, '#e6dfca', '#22304f')],
  [993.5, -551.2, white(0, WHITE, '#1c1d20', { parts: [{ p: [[990.6, -552.6], [994.6, -548.8], [988.4, -541.8], [984.5, -545.3]], side: [1, 2, 0, 2], main: 0, party: [1, 3] }] })],
  [988.7, -554.3, white(1, WHITE, '#3a4045')],
  [984.7, -557.8, white(0, WHITE, '#a02c2c')],
  [980.5, -561.5, white(1, WHITE, '#2f5a46')],
  [976.4, -565.2, white(0, '#e6dcc0', '#3a4045')],
  [972.3, -569.1, white(1, WHITE, '#22304f')],
  [968.3, -572.9, white(0, WHITE, '#d8d6ce')],
  [964.1, -576.7, white(1, '#e8dfc8', '#3a4045')],
  [926.4, -605.0, telecom],
  // east side, from Preston Circus up
  [1250.4, -325.3, { look: 'brick', color: '#9a5440', high: 6.2, low: 3.2, floors: 2, flat: 1, cols: 0, slabs: [[0.24, 0.76, 6.2, 6.8, 0.05, '#9a5440'], [0.21, 0.26, 3.2, 4.1, 0.1, '#cfc6b2'], [0.74, 0.79, 3.2, 4.1, 0.1, '#cfc6b2'], [0, 1, 6, 6.2, 0.12, '#cfc6b2']], glass: [[0.34, 0.66, 3.5, 5.1, 3, 2, '#8a2a24', 0.05]], arches: [[0.5, 3.6, 1.7, '#cfc6b2', 0]], shops: [{ name: 'Pamir Grocery', sort: 7, paint: '#e4e2da', ink: '#a02c2c', awning: '#b8242c', striped: false }], walls: { 13: { cols: 3, shops: [{ name: 'Pamir Grocery', sort: 7, paint: '#e4e2da', ink: '#a02c2c' }] } } }],
  [1245.8, -330.0, { ...red, bays: [[0.5, 1, 2]], wins: [[0.5, 2, 1.9], [0.13, 1, 0.9], [0.13, 2, 0.9]], slabs: [[0.77, 0.89, 4.2, 5.6, 0.03, WHITE], [0.77, 0.89, 6.4, 7.7, 0.03, WHITE]], shops: [{ name: 'AfrikMark', sort: 7, paint: '#c8202a', ink: '#f0c838' }] }],
  [1241.9, -333.9, { ...red, bays: [[0.7, 1, 2]], wins: [[0.7, 2, 1.7], [0.2, 1, 0.9], [0.2, 2, 0.9]], shops: [{ name: 'Barber Shop', sort: 3, ...black }] }],
  [1238.5, -337.3, { ...red, bays: [[0.34, 1, 2]], wins: [[0.34, 2, 1.7], [0.8, 1, 0.9], [0.8, 2, 0.9]], shops: [{ name: 'Green Kitchen', sort: 1, paint: '#e8e8e2', ink: '#2f7a46', awning: '#2f8a4a', striped: true }] }],
  [1234.3, -341.5, pair('#eceae2', 0.56, 'Local Legend', 7, '#8f1f30', null, { high: 9.6, bays: [[0.56, 1, 3, 0, 3]] })],
  [1229.5, -346.1, pair('#efeadb', 0.6, 'Patisson', 7, '#1f7a44', null, { high: 9.6 })],
  [1225.6, -350.8, row('#ece8dc', 0.47, 'Sunshine Tanning Studio', 3, '#2a62b8')],
  [1221.7, -354.7, row('#ece7d6', 0.48, 'Spice Bros', 5, '#26329a')],
  [1218.2, -358.9, row('#f0e8d4', 0.5, 'Spice Bros', 5, '#26329a')],
  [1214.4, -362.8, row('#c9d0d2', 0.5, 'Zonia & Delia', 3, '#2a78c8')],
  [1211.1, -367.2, row('#7f8ba3', 0.48, undefined, 9, '#7fa9c2')],
  [1207.3, -371.2, row('#e4ddcc', 0.66, 'Korean Barbecue', 1, '#8f1c24')],
  [1203.4, -375.2, row('#8fb38c', 0.36, 'Brighton Antiques', 8, black.paint, '#d07a3a')],
  [1199.3, -379.3, row('#46525e', 0.62, "Zack's Barber", 3, '#3c444c')],
  [1195.4, -383.3, row('#c9c1b6', 0, 'The Training Rooms', 4, '#d8d6ce', '#3a3f45', { wins: [[0.34, 1, 2], [0.34, 2, 2], [0.82, 1, 0.9], [0.82, 2, 0.9]] })],
  [1191.8, -387.0, row('#8f8798', 0, 'BowHaus', 8, '#77797c', '#f0902a', { glass: [[0.36, 0.84, 4.8, 6.5, 4, 2], [0.36, 0.84, 7.3, 8.8, 4, 2]], wins: [[0.13, 1, 0.8], [0.13, 2, 0.8]] })],
  [1188.0, -390.8, row('#6f7d8a', 0.32, 'Preston Mini Market', 7, '#f0a820', '#8a2a1a')],
  [1184.0, -394.7, row('#66747f', 0.6, 'Flames Kebab & Pizza', 5, black.paint, '#f0a040', { wins: [[0.6, 2, 1.9], [0.14, 1, 0.8]] })],
  [1180.1, -398.5, row('#e6e6e4', 0.34, 'Paradiso', 1, '#b9b9b6', '#2a2c30')],
  [1176.3, -402.4, row('#b9bdc4', 0.62, 'Taylor Made Frames', 8, '#3f8f96', '#14282c')],
  [1172.5, -406.2, row('#dedfe2', 0.34, 'Brighton Mouldings', 8, '#1c2c7a')],
  [1168.7, -410.0, row('#ecebe8', 0.62, 'Glam & Glitz Hair Shop', 3, black.paint)],
  [1164.9, -413.9, row('#e4d8bc', 0.34, 'Badlands Guitars', 8, black.paint, '#7fd83a')],
  [1161.1, -417.7, row('#8f949c', 0.62, 'Rust Oven', 1, '#5a2f26', '#d86a2a', { wins: [[0.62, 2, 1.9], [0.13, 1, 0.8]] })],
  [1157.2, -421.6, row('#c9c7be', 0.5, 'Rust', 1, '#3a2a2a', '#c8702a')],
  [1153.4, -425.4, row('#e6e4dc', 0.5, undefined, 9, pale.paint, pale.ink)],
  [1149.6, -429.2, row('#e3dac6', 0.46, 'Cannadines', 0, '#1f3590')],
  [1145.7, -433.1, row('#e0dccf', 0.54, 'Brighton Print Centre', 4, '#2b2a26', '#e0b83a')],
  [1141.8, -436.9, row('#d9d6ca', 0.5, 'Relate', 4, '#5fa3b0')],
  [1138.0, -440.7, row('#e9e8e4', 0.53, undefined, 4, pale.paint, pale.ink)],
  [1131.5, -447.2, row('#5f6b63', 0, 'Cannadines', 0, '#1f35a0', null, { bays: [[0.82, 1, 2], [0.54, 1, 2], [0.21, 1, 2]], wins: [[0.82, 2, 1.8], [0.54, 2, 1.8], [0.21, 2, 1.8]], walls: { 3: { cols: 0, shops: [{ sort: 0, paint: '#1f35a0' }] }, 4: { cols: 2, shops: [{ sort: 0, paint: '#1f35a0' }] } } })],
  [1116.1, -470.5, { ...inland }],
  [1121.6, -472.3, { ...inland, color: '#e9e4d6', doors: [[0.16, '#2f5a46']] }],
  [1126.9, -474.0, { ...inland, doors: [[0.16, '#22304f']] }],
  [1132.4, -475.6, { ...inland, color: '#ded6c0', doors: [[0.16, '#a02c2c']] }],
  [1137.9, -477.3, { ...inland, color: '#e9e4d6' }],
  [1103.6, -472.4, { color: '#e8dfba', high: 8.6, floors: 3, flat: 1, noShop: 1, wins: [0.2, 0.5, 0.8].flatMap(t => [[t, 0, 1.1], [t, 1, 1.1], [t, 2, 1.1]]), bands: [[2.94, '#e8dfba', 0.2, 0.15]], walls: { 1: { wins: [[0.5, 1, 1], [0.5, 2, 1]] }, 8: { wins: [[0.25, 0, 1], [0.25, 1, 1], [0.25, 2, 1], [0.72, 1, 1], [0.72, 2, 1]], doors: [[0.72, '#1c1d20']] } } }],
  [1097.2, -478.4, { color: '#e0a8c0', high: 3.3, low: 3.3, floors: 1, flat: 1, cols: 0, noShop: 1, slabs: [[0.05, 0.95, 2.5, 3.1, 0.1, '#2f7a46']], glass: [[0.15, 0.85, 1, 2.3, 2, 1, '#e6e6e3']], text: [['Jerk Kitchen', 0.5, 2.8, 0.26, '#f0c838', 0.85, 0.13]] }],
  [1093.0, -483.0, { color: '#e6e3d8', high: 7.4, low: 0.9, floors: 3, hip: 1, roof: '#5d5a56', noShop: 1, bays: [[0.82, 1, 3], [0.2, 1, 3]], wins: [[0.51, 2, 1.1]], stairs: [[0.51, 0.9, '#2f5a9a']], columns: [[0.43, 0.9, 3.6, 0.12, WHITE], [0.59, 0.9, 3.6, 0.12, WHITE]], slabs: [[0.4, 0.62, 3.6, 3.9, 0.6, WHITE]] }],
  [1073.5, -502.4, { look: 'brick', color: '#8a5544', high: 3.6, floors: 1, flat: 1, noShop: 1, cols: 0, slabs: [[0, 1, 3.4, 3.65, 0.1, '#cfc6b2']] }],
  [1069.5, -507.5, pair('#e9e8e6', 0.6, 'Alsford Timber', 0, '#d8232c', null, { high: 9.6, bays: [[0.6, 1, 3, 0, 3]], dormers: [[0.6, 2]] })],
  [1065.1, -512.1, pair('#efe3b8', 0.34, 'Hope', 8, WHITE, '#3a6a8a', { high: 9, dormers: [[0.4, 1.9]] })],
  [1061.2, -515.9, pair('#f0e0b0', 0.36, 'Moni News', 7, '#e4eaf0', '#2a55a5', { high: 9 })],
  [1057.3, -519.7, pair('#eae8e0', 0.36, undefined, 9, pale.paint, pale.ink, { high: 9 })],
  [1054.0, -522.9, { color: '#e9dfae', high: 9, low: 3.9, floors: 3, roof: '#5a5b5e', wins: [[0.5, 1, 1.3], [0.5, 2, 1.3]], shops: [{ name: 'Expa Market', sort: 7, paint: '#1c2f8f', awning: '#22283f', striped: false }], walls: { 1: { cols: 0, wins: [[0.5, 1, 1.3], [0.5, 2, 1.3]], shops: [{ sort: 7, paint: '#1c2f8f' }] }, 2: { cols: 4, shops: [{ to: 0.45, name: 'Expa Market', sort: 7, paint: '#1c2f8f' }, { sort: 9, ...pale }] } } }],
  [1033.9, -545.7, villas],
  [1071.3, -568.6, { ...flats, color: WHITE, high: 12.5, floors: 4, cols: 0, glass: panes([0.08, 0.24, 0.36, 0.55, 0.72, 0.9], 4, 3.1), decks: balconies(19.4, [0.8, 0.3], 3), slabs: [[0, 1, 12.2, 12.8, 0.25, '#d5d6d6']], sides: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0], walls: { 9: { cols: 0, glass: panes([0.1, 0.3, 0.5, 0.7, 0.9], 4, 3.1), decks: balconies(18.6, [0.75, 0.25], 3) }, 13: { cols: 0, glass: panes([0.1, 0.35, 0.55, 0.7, 0.9], 4, 3.1), slabs: [[0, 1, 3.1, 12.5, 0.02, TIMBER]], decks: balconies(17.6, [0.75, 0.3], 3) }, 14: { cols: 3 } } }],
  [1009.3, -582.8, { look: 'brick', color: '#9a5f48', high: 8.5, floors: 3, hip: 1, roof: '#6a4f40', noShop: 1, cols: 0, sides: [1, 1, 1, 1], glass: [0.2, 0.5, 0.8].flatMap(t => [[1, 2.3], [3.8, 5.1], [6.6, 7.9]].map(([a, b]) => [t - 0.09, t + 0.09, a, b, 3, 1])), plot: [6, 0.7, '#96523f', null, [0.9]], hedge: [[0.02, 0.82, 5.2, 1.4, 2]], walls: { 0: { cols: 9 }, 2: { cols: 9 }, 3: { cols: 3 } } }],
];

// the road itself is wider than on the map as far as Argyle Road, with parked cars on the east side
export function prestonWide(C) {
  C.preston = { mid: new Map(), at: [], cars: [], left: [] };
  for (let r = 0; r < C.roadLen.length; r++) {
    const x = C.roadPts[C.roadAt[r] * 2] / C.unit, z = C.roadPts[C.roadAt[r] * 2 + 1] / C.unit;
    if (C.names?.[C.roadName[r]] !== 'Preston Road' || (C.roadKind[r] & 63) !== 32 || x < 990 || x > 1280 || z < -545 || z > -285) continue;
    const wide = z > -300;
    C.preston.mid.set(r, wide ? { dash: 1, lanes: [3.1, -0.9] } : { dash: 0 });
    if (wide) C.roadWide[r] = 102;
  }
}
export function prestonRoad(C) { C.preston.left = placeFronts(C, PRESTON, [860, 1290, -630, -165], 7); }
// what is left of a wall l long when it has a way through at each of these shares of it
export const gaps = (l, ways) => { const t = [0, ...ways.map(f => Math.max(0.75, Math.min(l - 0.75, f * l))).sort((a, b) => a - b).flatMap(t => [t - 0.65, t + 0.65]), l], out = []; for (let i = 0; i < t.length; i += 2) if (t[i + 1] - t[i] > 0.3) out.push([t[i], t[i + 1]]); return out; };
