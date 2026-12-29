// The sea front from the i360 to the end of Hove Lawns: what each front on King's Road, Brunswick Terrace, Adelaide Crescent and Kingsway is
// like, worked out by eye from photographs. None of them is used as a picture here, and no logos are drawn. No drawing in this file, so
// that the tests can read it.
//
// each: the middle of its wall on the street, metres to the top of the wall, storeys, colour, and the front from left to right as you face it: c a bay
// with slanted sides, r a round one, w windows, d the front door, - bare wall. Then whatever else it has, as in steinefronts.js,
// house.js and frontage.js, where a place along the front is a share counted from the right.
import { front } from './steinefronts.js';

const WHITE = '#efede6', CREAM = '#f0e6cd', IVORY = '#f1ebdc', BUTTER = '#efe2b4', STONE = '#e6dfcd', BLACK = '#24272a', SLATE = '#474b52', FROST = '#dfe3e2';
const row = (m, f) => Array.from({ length: m }, (_, i) => f((i + 0.5) / m, i)).flat();
// one balcony on each of these storeys, this high each
const tiers = (from, to, h, f0, f1, out, kind) => Array.from({ length: to - from + 1 }, (_, i) => [f0, f1, (from + i) * h, out, kind]);
// a verandah of iron two storeys high
const verandah = (y, h, hood = '#3a4245', f0 = 0.02, f1 = 0.98) => [[f0, f1, y, 1.3, 'iron', y ? null : hood], [f0, f1, y + h, 1.3, 'iron', hood]];
const many = (m, h, frame = '#e9e7e0', w = 0.3) => Array.from({ length: m }, (_, s) => [w, h * s + h * 0.3, h * s + h * 0.85, frame]);
// rows of plain windows: so many along, on these storeys, each as wide as this share of its place
const panes = (m, from, to, h, wide = 0.6, nx = 2, frame = '#e9e7e0') => row(m, t => Array.from({ length: to - from }, (_, s) => [t - (wide * 0.5) / m, t + (wide * 0.5) / m, (from + s) * h + h * 0.28, (from + s) * h + h * 0.84, nx, 1, frame]));

// Brunswick Terrace, of 1825: a rusticated ground floor, a long iron balcony, tall windows between flat columns with leaves at the top, a deep
// cornice and low windows over it. grand: round columns, and a higher top storey. door: which of the three
const YARD = 1.9; // how far out the railings stand
const terrace = ({ door = 0, grand = 0, name, top = grand ? 19.6 : 18.2, long = 0 } = {}) => {
  const f = 3, cut = [0, 1, 2, 3].map(k => 0.025 + (k / 3) * 0.95), dark = '#d3c594';
  return [top, 4, BUTTER, '', {
    slabs: [...[0.55, 1.15, 1.75, 2.35, 2.95, 3.55].map(y => [0, 1, y, y + 0.06, 0.004, dark]), [0, 1, 4.05, 4.35, 0.2], ...(grand ? [] : cut.map(t => [t - 0.025, t + 0.025, 4.4, 14, 0.16])), ...(grand ? [] : cut.map(t => [t - 0.036, t + 0.036, 13.1, 14, 0.27])),
      [0, 1, 14, 14.35, 0.25], [0, 1, 14.75, 15.1, 0.6], [0, 1, top - 0.4, top, 0.35], ...(grand && !name ? [[0, 1, top - 1.1, top - 0.75, 0.12]] : [])],
    columns: grand ? cut.map(t => [Math.min(0.94, Math.max(0.06, t)), 4.4, 14, 0.42]) : [],
    glass: row(f, (t, i) => [...(i === door ? [] : [[t - 0.075, t + 0.075, 1.2, 3.4, 2, 2]]), [t - 0.08, t + 0.08, 4.5, 8.5, 2, 4], [t - 0.075, t + 0.075, 10, 12.5, 2, 2], [t - 0.07, t + 0.07, 15.6, 17.1, 2, 2]]),
    arches: [[(door + 0.5) / 3, 2.6, 0.55]], doors: [[(door + 0.5) / 3, BLACK]],
    decks: [[0.005, 0.995, 4.35, 0.95, 'iron']], yard: [YARD, [(door + 0.5) / 3]], flat: 1, text: name ? [[name, 0.5, 14.42, 0.36, '#4a4638', 0.95, 0.3]] : [],
  }];
};
// its far west end, with a whole storey over the cornice and a balustrade in front of the roof
const west = door => { const [, , c, u, m] = terrace({ door, top: 18.6 }); return [18.6, 4, c, u, { ...m, slabs: m.slabs.filter(s => s[3] !== 18.6), balus: [[0, 1, 17.75, 0.95, 0.3]] }]; };
const bow = (h, n, c = BUTTER) => [h, n, c, 'r', { yard: [YARD, []], decks: verandah(h / n + 0.4, h / n, BLACK), flat: 1, slabs: [[0, 1, h - 0.5, h, 0.35]] }];
// Adelaide Crescent and its neighbours
const crescent = (h, u, { color = IVORY, ...more } = {}) => { const m = u.length, y = h / 5; return [h, 5, color, '', {
  glass: row(m, (t, i) => [...(u[m - 1 - i] === 'd' ? [] : [[t - 0.22 / m, t + 0.22 / m, 1, 2.6, 2, 2]]), [t - 0.22 / m, t + 0.22 / m, y + 0.5, y * 2 - 0.5, 2, 4], ...[2, 3, 4].map(s => [t - 0.2 / m, t + 0.2 / m, y * s + 0.8, y * (s + 1) - 0.7, 2, 2])]),
  arches: row(m, (t, i) => (u[m - 1 - i] === 'd' ? [] : [[t, 2.6, 0.5]])), doors: row(m, (t, i) => (u[m - 1 - i] === 'd' ? [[t, BLACK]] : [])), porch: u.includes('d') ? 1 - (u.indexOf('d') + 0.5) / m : undefined,
  slabs: [[0, 1, y - 0.15, y + 0.1, 0.18], [0, 1, h - 1.1, h - 0.6, 0.6], [0, 1, h - 0.3, h, 0.3], ...row(m, t => [2, 3].map(s => [t - 0.3 / m, t + 0.3 / m, y * (s + 1) - 0.62, y * (s + 1) - 0.45, 0.24]))],
  flat: 1, ...more }]; };
// King's Gardens and round it: yellow brick with stone bays
const YELLOW = '#c4ab78', gardens = (h, u, more = {}) => [h, 5, YELLOW, u, { look: 'brick', bays: '#efe9d8', attic: 2.5, roof: SLATE, bands: 2, decks: [[0.02, 0.98, h / 5, 1.3, 'iron', '#e9e7e0', h / 5 - 0.2]], iron: '#e9e7e0', porch: 1, ...more }];
const white = u => [12, 3, WHITE, u, { decks: [[0.02, 0.98, 4, 1.3, 'iron', '#30383a']], attic: 1.6, roof: SLATE }];
const kiosk = on => { const side = { cols: 0, arches: [[0.2, 2.9, 0.6, WHITE], [0.5, 2.9, 0.75, WHITE], [0.8, 2.9, 0.6, WHITE]], glass: [[0.2 - 0.065, 0.265, 0.9, 2.9, 2, 2], [0.42, 0.58, 0.4, 2.9, 2, 2], [0.735, 0.865, 0.9, 2.9, 2, 2]], slabs: [[0, 1, 4.1, 4.4, 0.3], [0, 1, 4.9, 5.4, 0.55], [0, 0.06, 0, 4.1, 0.15], [0.94, 1, 0, 4.1, 0.15], [0.33, 0.37, 0, 4.1, 0.12], [0.63, 0.67, 0, 4.1, 0.12]] }; return [5.4, 1, '#f3e9cf', '', { hip: 1, roof: '#8c979a', ...side, walls: Object.fromEntries([0, 1, 2, 3].filter(k => k !== (on ? 0 : 3)).map(k => [k, side])) }]; };
const flats = (h, n, c, m, more = {}) => [h, n, c, '', { flat: 1, glass: panes(m, 0, n, h / n), ...more }];

export const HOVE = [
  // the two kiosks beside the i360, copies of the West Pier's toll houses: arched windows on every side under a roof of lead
  [398.6, 1056, ...kiosk(0)], [459.8, 1067.5, ...kiosk(1)],
  // King's Road, from the i360 going west
  [403.3, 1010.2, 18.5, 5, CREAM, 'wwr', { low: 4, shop: { paint: '#8f2026', ink: '#f3e7c8', awning: '#7c1c22' }, shops: [{ name: 'Regency Restaurant', sort: 1, paint: '#8f2026', ink: '#f3e7c8', awning: '#7c1c22' }], decks: [[0.02, 0.98, 4.4, 1.1, 'iron']], flat: 1, bands: 1, walls: { 5: { cols: 3, shops: [{ sort: 1, paint: '#8f2026', awning: '#7c1c22' }] } } }],
  [394.7, 1007.3, 11.5, 2, CREAM, '', { low: 4.2, shop: { paint: '#e9e0c8', ink: '#5a5c5c' }, shops: [{ name: 'Pinello', sort: 1, paint: '#e9e0c8', ink: '#5a5c5c' }], glass: [[0.08, 0.92, 5.6, 8.4, 7, 2, '#f1efe8']], slabs: [[0, 1, 10.9, 11.5, 0.35], [0.04, 0.96, 9.4, 9.6, 0.1]], attic: 3.4, roof: '#d9d2c0' }],
  [384.8, 999.8, 26, 8, '#6e4d3d', 'cwwc', { look: 'brick', low: 4, bays: '#dcd6c6', lower: null, shop: { paint: '#33373c', ink: '#eceae4' }, shops: [{ to: 0.5, name: 'The New Club', sort: 1, paint: '#33373c', ink: '#eceae4' }, { name: 'West Pier News', sort: 7, paint: '#a3262c', ink: '#f4f1e8' }], slabs: [[0, 1, 4, 7.1, 0.05, '#dcd6c6'], [0, 1, 25.4, 26, 0.3, '#dcd6c6']], flat: 1, walls: { 7: { cols: 5, shops: [{ sort: 7, paint: '#a3262c' }, ] } } }],
  [385.5, 973, 18, 5, '#6e4d3d', 'wwwwww', { look: 'brick', low: 4, shop: { paint: '#a3262c', ink: '#f0d9a0' }, shops: [{ to: 0.5, name: 'China Garden', sort: 1, paint: '#a3262c', ink: '#f0d9a0' }, { sort: 1, paint: '#e6e2d6' }], flat: 1, bands: 1 }],
  [355.7, 999.8, 20, 5, '#5d7782', 'rwr', { back: 5, low: 4.2, shop: { paint: '#1f2f38', ink: '#e8eaea' }, shops: [{ name: 'West Beach Hotel', sort: 1, paint: '#1f2f38', ink: '#e8eaea' }], flat: 1, bands: 2, slabs: [[0, 1, 3.9, 4.2, 0.2, '#2b3f49']], upper: [[0, 1, 19.3, 20, 0.4, '#e4e6e4'], [0, 1, 7.9, 8.1, 0.15, '#33474f']], walls: { 0: { cols: 7, store: 0 }, 2: { cols: 9, store: 0 } } }],
  [327.6, 979.4, 10.5, 3, WHITE, '', { flat: 1, glass: panes(8, 1, 3, 3.5, 0.8, 3), slabs: [[0, 1, 9.9, 10.5, 0.4], [0.02, 0.98, 0, 3.3, 0.6, '#343b42'], [0, 1, 3.3, 3.7, 0.9, '#24292e']], text: [['Holiday Inn', 0.4, 3.5, 0.3, '#f0f0ec', 0.3, 0.95]], walls: { 7: { cols: 12 }, 9: { cols: 3 }, 11: { cols: 9 } } }],
  [267.7, 965.2, 35, 11, '#57443c', '', { look: 'brick', flat: 1, glass: [...panes(1, 1, 11, 3.18, 0.14, 2, '#ecebe5')], decks: [...tiers(1, 10, 3.18, 0.37, 0.63, 1.1, FROST)], slabs: [[0.05, 0.3, 3.1, 34.6, 0.9, '#ecebe5'], [0.7, 0.95, 3.1, 34.6, 0.9, '#ecebe5'], [0, 1, 34.4, 35, 0.2, '#ecebe5'], [0, 1, 0, 3, 0.06, '#3b3330']], art: [['glazed', 0.05, 0.3, 11, 3.18], ['glazed', 0.7, 0.95, 11, 3.18]], walls: { 7: { cols: 3 } } }],
  [244, 964.4, 17.6, 4, CREAM, 'cwdwc', { attic: 2.6, roof: SLATE, porch: 1, decks: [[0.02, 0.98, 4.4, 1.2, 'iron']], bands: 2, text: [['Kings Hotel', 0.5, 4.05, 0.36, '#2b2d30', 0.4, 1.26]], walls: { 7: { cols: 6 } } }],
  [210.7, 949.7, 20, 7, WHITE, '', { flat: 1, glass: panes(3, 1, 7, 2.86, 0.7, 3), decks: [...tiers(1, 6, 2.86, 0.34, 0.66, 1, WHITE)], art: [['glazed', 0.03, 0.3, 7, 2.86], ['glazed', 0.7, 0.97, 7, 2.86]], slabs: [[0.03, 0.3, 0, 19.6, 0.9], [0.7, 0.97, 0, 19.6, 0.9], [0, 1, 19.5, 20.4, 0.3], [0.36, 0.64, 20.4, 21, 0.3]], walls: { 0: { cols: 7 }, 2: { cols: 7 } } }],
  [194.8, 936.7, 15, 4, '#efe3bd', 'cwwc', { attic: 2.2, roof: SLATE, bands: 1, slabs: [[0.02, 0.98, 0, 3.4, 1.6, '#ecebe5']], glass: [[0.05, 0.95, 0.9, 2.9, 9, 2, '#ecebe5', 1.64]], walls: { 7: { cols: 5, slabs: [[0.02, 0.98, 0, 3.4, 1.6, '#ecebe5']], glass: [[0.05, 0.95, 0.9, 2.9, 9, 2, '#ecebe5', 1.64]] }, 1: { cols: 6 } } }],
  ...['137.1, 924.7', '131.2, 922.8', '125.2, 920.7'].map((at, i) => [...at.split(',').map(Number), 12.4, 4, i ? WHITE : '#efeae0', 'c', { decks: [[0.02, 0.98, 3.1, 1.3, 'iron', '#5a6462']], flat: 1, bands: 1, face: 1, columns: [[0.04, 0, 3, 0.12], [0.96, 0, 3, 0.12]] }]),
  [111.3, 919.4, 20, 6, '#eee6d0', '', { attic: 3.4, roof: SLATE, glass: panes(4, 1, 6, 3.33, 0.5), decks: tiers(1, 3, 3.33, 0.02, 0.98, 1, 'iron'), slabs: [[0, 1, 19.3, 20, 0.5, '#dcbfae'], [0.02, 0.98, 0, 3, 2.2, '#3a3f42']], art: [['lounge', 2.24]], text: [['Mercure Hotel', 0.5, 17.9, 0.5, '#7a3a6a', 0.7, 0.12]], face: 1, walls: { 2: { glass: panes(2, 1, 6, 3.33, 0.5), decks: tiers(1, 3, 3.33, 0.02, 0.98, 1, 'iron'), slabs: [[0, 1, 19.3, 20, 0.5, '#dcbfae']] } } }],
  [89.9, 908.7, 11.5, 3, '#f0e3b4', 'cwc', { attic: 2.6, roof: SLATE, decks: [[0.02, 0.98, 3.85, 1.6, 'iron']], columns: [[0.04, 0, 3.7, 0.14], [0.35, 0, 3.7, 0.14], [0.65, 0, 3.7, 0.14], [0.96, 0, 3.7, 0.14]], bands: 1 }],
  [81.5, 906.8, 15, 4, CREAM, 'cd', { flat: 1, bands: 1 }],
  [72.4, 906.6, 18, 5, WHITE, 'cdc', { flat: 1, bands: 1, decks: tiers(1, 4, 3.6, 0.02, 0.98, 1.15, 'iron') }],
  // Embassy Court, of 1935: long rows of windows between smooth white balconies
  [30, 894.7, 34, 11, '#ece8da', '', { flat: 1, ribbon: 1, calm: 1, decks: tiers(1, 10, 3.09, 0.15, 1, 1.2, '#ece8da'), walls: { 1: { cols: 1, ribbon: 0, glass: panes(1, 0, 11, 3.09, 0.9, 4) }, 3: { ribbon: 1, calm: 1, decks: tiers(1, 10, 3.09, 0, 1, 1.2, '#ece8da') }, 18: { ribbon: 1, calm: 1, decks: [...tiers(1, 10, 3.09, 0.82, 1, 1.2, '#ece8da'), ...tiers(1, 10, 3.09, 0.3, 0.55, 1.2, '#ece8da')] } } }],
  // Brunswick Terrace, the piece east of Brunswick Square
  [21.4, 892.7, ...terrace({ door: 1, grand: 1, top: 18.5 })], [15.5, 891.4, ...bow(19, 5)], [9.5, 890, ...terrace({ door: 2, grand: 1, top: 21 })], [3.1, 888.5, ...terrace({ door: 0, grand: 1, top: 21 })], [-3.2, 887.1, ...bow(18, 4)], [-9.6, 885.7, ...terrace({ door: 1, top: 19 })],
  // between the square and Waterloo Street
  [-30.9, 880.7, ...terrace({ door: 1, grand: 1 })], [-38.5, 878.9, ...terrace()], [-46, 877.1, ...terrace()], [-53.4, 875.4, ...terrace()], [-60.8, 873.7, ...terrace({ grand: 1 })], [-68.4, 871.9, ...terrace({ grand: 1, name: 'BRUNSWICK TERRACE' })], [-75.8, 870.2, ...terrace({ grand: 1 })],
  [-83.3, 868.5, ...terrace()], [-90.8, 866.8, ...terrace()], [-98.1, 865.2, ...terrace()], [-105.4, 863.6, ...terrace()], [-112.4, 862, ...terrace()], [-120.2, 860.2, ...terrace({ door: 1, grand: 1 })],
  // west of the square
  [-304.2, 818.3, ...terrace({ door: 1, grand: 1 })], [-296.4, 819.3, ...terrace()], [-289, 821, ...terrace()], [-281.5, 822.7, ...terrace()], [-273.9, 824.4, ...terrace()], [-266.7, 826.8, ...terrace({ grand: 1 })], [-259.4, 828.5, ...terrace({ grand: 1, name: 'BRUNSWICK' })], [-252.1, 830.3, ...terrace({ grand: 1, name: 'TERRACE' })],
  [-244.5, 831.5, ...terrace({ grand: 1 })], [-237.2, 833.3, ...terrace()], [-229.9, 835, ...terrace()], [-222.6, 836.7, ...terrace()], [-215.3, 838.5, ...terrace({ door: 1, grand: 1 })],
  [-394.6, 798.8, ...west(1)], [-382, 801.7, ...west(0)], [-376, 803.2, ...west(0)], [-369.7, 804.6, ...west(0)], [-363.5, 805.9, ...west(0)], [-357.6, 807.3, ...west(0)], [-351.6, 808.8, ...west(0)], [-345.5, 810.2, ...west(0)], [-339.2, 811.7, ...west(1)],
  // Adelaide Crescent, and the four west of it
  [-443.1, 789, ...crescent(19, 'wdw', { balus: [[0.02, 0.98, 3.9, 0.9, 1]] })], [-431.8, 791.6, ...crescent(19, 'wwwww', { pediment: 9, balus: [[0.02, 0.98, 3.9, 0.9, 1]] })], [-420.1, 794.3, ...crescent(19, 'wdw', { balus: [[0.02, 0.98, 3.9, 0.9, 1]] })],
  [-574.9, 761.2, ...crescent(17.5, 'wdw', { color: CREAM, decks: [[0.02, 0.98, 3.6, 1, 'iron']] })], [-583.4, 759.3, ...crescent(17.5, 'wwd', { color: CREAM, decks: [[0.02, 0.98, 3.6, 1, 'iron']] })], [-591.3, 757.5, ...crescent(17.5, 'wdw', { color: CREAM, decks: [[0.02, 0.98, 3.6, 1, 'iron']] })], [-600.3, 755.6, ...crescent(17.5, 'wdw', { color: CREAM, decks: [[0.02, 0.98, 3.6, 1, 'iron']] })],
  [-625.5, 751.3, 20, 5, CREAM, 'cwdc', { flat: 1, bands: 2, porch: 1, decks: verandah(4, 4), slabs: [[0, 1, 19.4, 20, 0.45]] }], [-641.6, 748.7, 20, 5, CREAM, 'cwdc', { flat: 1, bands: 2, porch: 1, decks: verandah(4, 4), slabs: [[0, 1, 19.4, 20, 0.45]] }],
  // Kingsway Court
  [-723.9, 736.4, 26, 9, '#b4683e', '', { look: 'brick', flat: 1, glass: panes(4, 0, 9, 2.89, 0.62, 3), decks: tiers(1, 8, 2.89, 0.3, 0.7, 1.2, '#4c3d35'), slabs: [[0, 0.06, 0, 26, 0.1, '#5d4336'], [0.94, 1, 0, 26, 0.1, '#5d4336']], walls: { 10: { glass: panes(4, 0, 9, 2.89, 0.62, 3), decks: tiers(1, 8, 2.89, 0.3, 0.7, 1.2, '#4c3d35') }, 9: { cols: 6 }, 15: { cols: 6 }, 5: { cols: 4 }, 7: { cols: 2 }, 17: { cols: 2 }, 19: { cols: 2 } } }],
  // King's House
  [-787.2, 725.1, 19.7, 5, '#c9a463', '', { look: 'brick', roof: SLATE, hip: 1, glass: panes(17, 0, 5, 3.94, 0.46), decks: [[0.13, 0.87, 3.94, 1.4, 'iron', null], [0.13, 0.87, 7.88, 1.4, 'iron', '#e9e7e0', 3.5]], iron: '#e9e7e0', slabs: [[0, 1, 3.6, 3.9, 0.15, STONE], [0, 1, 15.4, 15.7, 0.2, STONE], [0, 1, 19.1, 19.7, 0.5, STONE], [0.015, 0.1, 0, 15.6, 0.9, STONE], [0.9, 0.985, 0, 15.6, 0.9, STONE], [0.47, 0.53, 0, 3.4, 1.6, WHITE]], art: [['glazed', 0.015, 0.1, 4, 3.94], ['glazed', 0.9, 0.985, 4, 3.94]], walls: { 0: { cols: 9 }, 14: { cols: 4 }, 16: { cols: 5 } } }],
  // King's Gardens, from its east end
  [-915.3, 702.5, 16, 4, '#f1eedd', 'cw', { attic: 3, roof: '#7d4635', bays: '#f1eedd', bands: 2, quoins: 1, quoin: '#d9b64a', decks: [[0.02, 0.98, 4, 1.3, 'iron', '#e9e7e0']] }], [-931.1, 699.8, 16, 4, '#b04a48', 'cw', { gables: [[0.6, 5, 3.4, '#ecebe5']], roof: '#7d4635', bays: '#ecebe5', bands: 2, decks: [[0.02, 0.98, 4, 1.3, 'iron', '#e9e7e0']] }],
  [-940.9, 698.4, 16, 4, '#e3a9a0', 'cw', { gables: [[0.6, 5, 3, '#ecebe5']], roof: '#7d4635', bays: '#ecebe5', bands: 2, decks: [[0.02, 0.98, 4, 1.3, 'iron', '#e9e7e0']] }], [-956.3, 695.5, 16, 4, '#a5553f', 'wc', { look: 'brick', attic: 3, roof: '#7d4635', bays: '#e4cf94', bands: 3, decks: [[0.02, 0.98, 4, 1.3, 'iron', '#e9e7e0']] }],
  // Queen's Gardens
  [-995.7, 688.9, ...gardens(17, 'cd')], [-1004.2, 687.5, ...gardens(17, 'cd')], [-1011.7, 686.2, ...gardens(17, 'cd')], [-1019.6, 684.9, ...gardens(17, 'cd')], [-1028.1, 683.6, ...gardens(17, 'cd')], [-1036.1, 682.3, ...gardens(17, 'cd')], [-1044.3, 680.8, ...gardens(17, 'cd')],
  [-1078.8, 678.5, 18.5, 5, YELLOW, 'c', { look: 'brick', bays: '#efe9d8', flat: 1, bands: 2, walls: { 2: { cols: 1 }, 4: { cols: 1 }, 6: { cols: 1 }, 13: { cols: 3 } } }], [-1098.1, 674.4, 18.5, 5, YELLOW, 'c', { look: 'brick', bays: '#efe9d8', flat: 1, bands: 2 }],
  [-1104.8, 672.6, ...white('cd')], [-1111.2, 671.4, ...white('cd')], [-1117.4, 670.1, ...white('cd')], [-1123.2, 669, ...white('cd')],
  [-1166, 660.6, 21.5, 7, '#a5613f', '', { look: 'brick', flat: 1, glass: panes(6, 0, 7, 3.07, 0.6, 3), slabs: [1, 2, 3, 4, 5, 6].map(s => [0, 1, s * 3.07 - 0.15, s * 3.07 + 0.15, 0.05, WHITE]), decks: tiers(1, 6, 3.07, 0.36, 0.64, 1.1, WHITE), walls: { 7: { glass: panes(3, 0, 7, 3.07, 0.6, 3), slabs: [1, 2, 3, 4, 5, 6].map(s => [0, 1, s * 3.07 - 0.15, s * 3.07 + 0.15, 0.05, WHITE]) } } }],
  [-1199.4, 653.9, 22.5, 7, '#a5805e', '', { look: 'brick', flat: 1, glass: panes(6, 0, 7, 3.2, 0.6, 3), decks: [...tiers(1, 6, 3.2, 0.02, 0.26, 1.2, WHITE), ...tiers(1, 6, 3.2, 0.74, 0.98, 1.2, WHITE)], slabs: [[0.1, 0.9, 24.4, 24.7, 0.2, WHITE], [0.1, 0.12, 22.5, 24.4, 0.2, WHITE], [0.88, 0.9, 22.5, 24.4, 0.2, WHITE]], walls: { 7: { cols: 4 }, 11: { cols: 1 }, 13: { cols: 2 } } }],
];
// whole buildings of which only the height, the colour and the kind of windows are written down: the middle of the outline, height, storeys, colour, kind
export const PLAIN = [
  [-1140.9, 731.1, 28, 9, '#a9583c', 'brick'], [-1090.4, 728.9, 25, 8, '#a98a66', 'brick', { lower: [1, WHITE] }], [-795.6, 662.2, 22, 7, '#8d8b88', 'flats'], [-760.6, 677.7, 21, 6, '#8d8b88', 'flats'], [-904.9, 660.6, 30, 10, '#7d4433', 'flats'],
  [-1205.3, 703.8, 14, 4, WHITE, 'regency'], [-1212.1, 702.6, 15, 4, CREAM, 'regency'], [-1196.2, 704.9, 15, 4, WHITE, 'regency'], [-1183, 698.3, 15, 4, CREAM, 'regency'], [-1175.4, 703.3, 16, 4, WHITE, 'regency'], [-1165, 701.9, 14, 4, WHITE, 'regency'],
  [256.5, 1038.4, 3.2, 1, '#eee3bd', 'terrace', { flat: 0, roof: '#8fa79a' }], [313.6, 1044.1, 4.4, 1, '#c9cdd0', 'terrace'], // the huts by the pool, and the Beach Club
  [-1262.1, 629.1, 14, 4, '#9c5440', 'brick'], [293, 937.3, 15, 4, WHITE, 'regency'],
];
const GONE = [[-550.3, 759.5]]; // on the map, and grass in the photographs

// finds them on the map, and gives each its height, its kind and its front. The walls next door are drawn too, because a neighbour may be lower
export function hoveFronts(C) {
  const u = 1 / C.unit, left = HOVE.slice(), plain = PLAIN.slice(), B = C.buildPts, near = [], by = new Set(), cell = (x, z) => Math.round(x / 16) * 4096 + Math.round(z / 16);
  const set = (b, o) => { C.own.set(b, o), (C.buildTall[b] = Math.round(o.high * 2)), (C.buildLook[b] = (C.buildLook[b] & 16) | C.looks.indexOf(o.look) | (o.shop ? 32 : 0)); };
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s, at = k => [B[(s + (k % n)) * 2] * u, B[(s + (k % n)) * 2 + 1] * u], [x0, z0] = at(0);
    if (x0 < -1260 || x0 > 460 || z0 < 560 || z0 > 1080 || C.byHand.has(b) || C.own.has(b)) continue;
    let i = -1, main = -1, long = 0, x = 0, z = 0;
    for (let k = 0; k < n; k++) {
      const p = at(k), q = at(k + 1);
      (x += p[0] / n), (z += p[1] / n);
      if (i < 0 && (i = left.findIndex(r => Math.hypot(r[0] - (p[0] + q[0]) / 2, r[1] - (p[1] + q[1]) / 2) < 0.6)) >= 0) (main = k), (long = Math.hypot(q[0] - p[0], q[1] - p[1]));
    }
    const is = q => Math.hypot(q[0] - x, q[1] - z) < 0.6, party = [...Array(n).keys()].filter(k => C.wallSide[s + k] === 2 && k !== main);
    if (i >= 0) {
      const r = left.splice(i, 1)[0], more = r[6] || {}, o = { ...front([...r.slice(0, 6), more], long), swept: 5, tidy: 1, main, party };
      if (more.porch && !r[5]) o.porch = more.porch;
      for (const k of [main, ...Object.keys(more.walls || {}).map(Number)]) C.wallSide[s + k] = 1;
      set(b, o);
      if (more.yard) { // nobody rides through its railings, but there is a way to the door
        const [p, q] = [at(main), at(main + 1)], d = [(q[0] - p[0]) / long, (q[1] - p[1]) / long], g = d[0] > 0 ? 1 : -1, e = t => [p[0] + d[0] * t - d[1] * g * YARD, p[1] + d[1] * t + d[0] * g * YARD], cut = [0, ...more.yard[1].flatMap(f => [f * long - 0.72, f * long + 0.72]), long];
        for (let k = 0; k < cut.length; k += 2) if (cut[k + 1] - cut[k] > 0.3) C.barriers.push([...e(cut[k]), ...e(cut[k + 1]), 0.06]);
      }
      C.signsOn.set(b, (C.signsOn.get(b) || []).filter(q => q[1] !== main && !more.walls?.[q[1]] && q[3] === 0 && o.shop));
      for (const t of [...(more.shops || []).map(q => q.name), ...(more.text || []).map(q => q[0])]) if (t) C.signs.push([b, main, 50, 1, t]);
    } else if (plain.some(is)) {
      const r = plain.splice(plain.findIndex(is), 1)[0];
      set(b, { swept: 5, tidy: 1, high: r[2], floors: r[3], color: r[4], look: r[5], flat: 1, party, ...r[6] });
    } else if (GONE.some(is)) { C.byHand.add(b), C.gone?.add?.(b); continue; } else { near.push([b, x0, z0]); continue; }
    for (const v of [-16, 0, 16]) for (const w of [-16, 0, 16]) by.add(cell(x0 + v, z0 + w));
  }
  for (const [b, x, z] of near) if (by.has(cell(x, z))) for (let k = C.buildAt[b]; k < C.buildAt[b + 1]; k++) if (C.wallSide[k] === 2) C.wallSide[k] = 0;
  return [...left, ...plain];
}
