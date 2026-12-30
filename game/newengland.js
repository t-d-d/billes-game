// The big buildings between Brighton station and London Road, worked out one by one from photographs (most of August 2024): the New England Quarter
// with Sainsbury's, the hotels and flats behind the station, New England House, the MET college, St Bartholomew's Church and its school, and the
// houses on the roof of the London Road car park (the car park itself is in carpark.js). None of the photographs is used as a picture here, names are
// in plain letters and the wall paintings are our own. No drawing in this file, so that the tests can read it.
// These buildings stand free and are seen from every side, so every wall gets windows: a pattern that goes on round the corners.
import { NEWSTREETS, WALKS } from './newenglandstreet.js';

export const SWEPT = 27;
const GREY = '#b1aa9d', BUFF = '#a58b58', WOOD = '#7d6c5a', CREAM = '#dcd8cd', YELLOW = '#a38a56', DARK = '#3a3f43', PALE = '#d9d5ca';
// The pattern, from the right as you face a wall. A letter is one window wide and is a colour of `paint`, or one of these; a capital has a balcony
// on every floor. A letter of `blank` has no window
const QUARTER = { step: 2.9, storey: 2.88, first: 3, paint: { g: GREY, b: BUFF }, pat: 'ggBbgG', decks: ['glass', WOOD], out: 1.4, cap: '#8f9290', ground: ['pane', BUFF, 3] };
const SQUARE = { step: 3, storey: 3, first: 3.4, paint: { b: '#a58b62', d: '#54585b' }, pat: 'bDbbDb', decks: ['glass'], out: 1.1, ground: ['tall', '#a58b62', 3.4], kinds: { d: 'tall' } };
const PLACE = { step: 2.9, storey: 3.05, first: 0.2, paint: { y: YELLOW }, pat: 'y', kind: 'sash', cap: '#dcd8cc' };
const HOTEL = { step: 1.72, storey: 2.95, first: 4.6, paint: { w: '#e6e6e2', x: '#e6e6e2', c: '#d8cdb0' }, blank: 'wc', pat: 'wxcxw', ground: ['tall', '#454a4d', 3] };
const SUITES = { step: 2.2, storey: 3.05, first: 3.9, paint: { x: '#8f7a58', o: '#7d694c' }, blank: 'o', pat: 'xxoxx', kind: 'tall', ground: ['tall', '#8f7a58', 2.6] };
const HOMES = { step: 2.05, storey: 2.7, first: 2.9, paint: { w: CREAM, t: '#5a4340' }, blank: 't', pat: 'wwt', ground: ['pane', BUFF, 2.05] };
const COURT = { step: 2.7, storey: 2.95, first: 0.1, paint: { r: '#9a5a3c', w: '#dedbd2' }, pat: 'rwr', kind: 'pane', cap: '#d9d5c9' };
const pavilions = (n, y) => Array.from({ length: n }, (_, i) => [{ f: [(i + 0.12) / n, (i + 0.52) / n], d: [0.5, 5], y: [y, y + 2.9], c: '#5a4340', rc: '#c9c7c0', over: 0.1 }, { f: [(i + 0.52) / n, (i + 0.86) / n], d: [1.2, 4.6], y: [y, y + 2.9], c: '#e3e6e6', k: 'tall', rc: '#c9c7c0', over: 0.9 }]).flat();
const strips = (list, y0, y1, c, w = 0.025, o = 0.25) => list.map(f => [Math.max(0, f - w / 2), Math.min(1, f + w / 2), y0, y1, o, c]);
// each: the middle of its outline on the map, the wall that everything is measured from (its number in the outline), how high, storeys, colour, and the
// rest. at: what single walls have besides or instead, heights from the pavement in front of them. bare: that wall has no windows of its own
export const BLOCKS = [
  // ---- Sainsbury's with its flats, and the flats across the steps
  [1319.55, 27.45, 0, 15.4, 5, GREY, { ...QUARTER, first: 6.5, ground: null, at: {
    0: { grid: [[0.3, 0.62, 0.5, 5.9, 3, 1, 'tall', '#454a4d'], [0.62, 1, 0, 6.2, 4, 1, 'pane', BUFF]], slabs: [[0, 0.3, 0, 6.2, 0.12, '#5f8068'], [0, 1, 6.1, 6.6, 0.6, '#8f8c86'], [0.36, 0.42, 0, 2.6, 0.08, DARK]], text: [["Sainsbury's", 0.43, 5.3, 0.95, '#f06c10', 0.34, 0.16]] },
    3: { slabs: [[0.84, 1, 0, 6.2, 0.12, '#5f8068'], [0, 1, 6.1, 6.6, 0.6, '#8f8c86'], ...strips(Array.from({ length: 13 }, (_, i) => 0.05 + i * 0.062), 0, 6.1, '#93705a', 0.008, 0.2)], grid: [[0, 0.84, 0, 6.1, 14, 1, 'blank', BUFF], [0.02, 0.2, 0.6, 4.6, 4, 1, 'tall', '#454a4d']], text: [["Sainsbury's", 0.93, 5.3, 0.95, '#f06c10', 0.12, 0.16]] },
    1: { grid: [[0, 1, -1, 6.5, 20, 2, 'pane', BUFF]] }, 2: { grid: [[0, 1, 2.2, 6.5, 9, 1, 'pane', BUFF]], slabs: [[0, 0.9, 0, 2.5, 1.4, '#75695c']] } } }],
  [1270.71, 34.23, 1, 14.6, 5, GREY, { ...QUARTER, pat: 'gGbgGg', at: { 2: { grid: [[0, 0.5, 0, 8, 1, 1, 'blank', BUFF]], slabs: [[0.25, 0.32, 1.1, 4.6, 0.05, '#5b86b4'], [0.1, 0.19, 2.4, 5.8, 0.05, '#c98a3c'], [0.11, 0.18, 3.4, 4.6, 0.07, '#e4dfd0']] } } }],
  // houses in rows with little rooms on their roofs
  [1319.1, 115.1, 1, 11, 4, CREAM, { ...HOMES, tops: pavilions(8, 11), at: { 3: { tops: pavilions(8, 11) } } }],
  [1340.8, 118.6, 3, 11, 4, CREAM, { ...HOMES, tops: pavilions(8, 11), at: { 1: { tops: pavilions(8, 11) } } }],
  [1298.89, 125.29, 2, 12.8, 4, GREY, QUARTER],
  [1282.88, 124.75, 9, 14, 5, GREY, { ...QUARTER, first: 2.5, pat: 'gBbggg', at: {
    11: { bare: 1, grid: [[0.05, 0.95, 0.4, 14, 3, 4, 'band', '#8fb8ac']], slabs: [[0, 0.05, 0, 14.8, 0.3, '#c9c5ba'], [0.95, 1, 0, 14.8, 0.3, WOOD]] },
    12: { slabs: [[0.8, 0.99, 2.7, 3.1, 1.8, '#b83a2e'], [0.82, 0.98, 0.1, 2.6, 0.06, DARK]] },
    14: { pat: 'g', long: 1 } } }],
  [1328.68, 86.57, 10, 9.6, 3, '#e0dbd0', { ...QUARTER, paint: { w: '#e0dbd0' }, pat: 'w', ground: ['pane', '#e0dbd0', 3], cap: null, first: 3.2, tops: [{ f: [0, 1], d: [1.2, 8.6], y: [9.6, 12.7], c: '#8a7663', k: 'tall', n: [8, 3, 1], rc: '#a3a19a', over: 1.2 }], at: { 9: { bare: 1, long: 1, decks: ['#d8d3c6'] }, 11: { bare: 1, long: 1, decks: ['#d8d3c6'] }, 10: { slabs: [[0.08, 0.3, 2.6, 3.2, 0.9, '#e0c98a']], grid: [[0.08, 0.3, 0.2, 2.6, 2, 1, 'tall', '#454a4d']] } } }],
  [1332.04, 145.68, 6, 14.7, 5, GREY, { ...QUARTER, first: 2.4, pat: 'gBggbBgg', art: [['pergola', 0.05, 0.4, 8]], at: { 6: { slabs: [[0.35, 0.95, 0, 1.6, 1.2, '#75695c']] } } }],
  [1288.39, -39.03, 11, 14.6, 5, GREY, { ...QUARTER, first: 5.6, pat: 'ggbGbggGb', ground: null, art: [['pergola', 0.35, 0.86, 7]], tops: [{ f: [0, 0.27], d: [0, 13], y: [14.6, 27.2], c: GREY, k: 'pane', n: [4, 4, 4], rc: '#9a978f' }], at: {
    11: { grid: [[0, 0.44, 0.2, 5.1, 14, 2, 'tall', '#454a4d'], [0.44, 1, 0, 5.4, 6, 1, 'blank', BUFF], [0.5, 0.64, 0.6, 4.8, 4, 2, 'tall', '#454a4d']], slabs: [[0.69, 0.79, 0, 4.4, 0.06, '#d5d3cc'], [0, 1, 5.1, 5.6, 0.25, '#8f8c86'], ...strips([0.02, 0.09, 0.17, 0.25, 0.33, 0.41], 0, 5.1, '#7c6550', 0.012, 0.2)], decks: [[0.13, 0.17, 17.6, 1.1, 'glass'], [0.13, 0.17, 20.7, 1.1, 'glass'], [0.13, 0.17, 23.8, 1.1, 'glass'], [0.02, 0.1, 17.6, 1.6, WOOD], [0.02, 0.1, 20.7, 1.6, WOOD], [0.02, 0.1, 23.8, 1.6, WOOD]] },
    0: { bare: 1, long: 1, decks: ['#c9c2b2'] }, 12: { bare: 1, long: 1, decks: ['#c9c2b2'], first: 6 }, 18: { pat: 'g', long: 1 }, 16: { pat: 'gBggbG' } } }],
  // ---- One Brighton and what stands beside it, most of it behind scaffolding that summer
  [1244.76, -62.21, 0, 20.5, 7, PALE, { ...QUARTER, paint: { g: PALE, b: '#c9c2b0' }, pat: 'gGgbgGg', decks: ['glass', '#a56a3c'], ground: ['tall', '#454a4d', 3], first: 3.4, tops: [{ f: [0.62, 1], d: [0, 12], y: [20.5, 37], c: PALE, k: 'pane', n: [4, 4, 5] }, { f: [0.4, 0.62], d: [0, 12], y: [20.5, 28.5], c: '#cfcabd', k: 'pane', n: [2, 4, 3] }] }],
  [1236.2, -113.65, 0, 14, 5, '#d3d0c8', { ...QUARTER, storey: 2.62, first: 3.5, paint: { g: '#d3d0c8', b: '#c2beb4' }, pat: 'gGgbG', decks: ['#a56a3c', '#8a5a3a'], ground: ['band', '#85878a', 4], tops: [{ f: [0.04, 0.96], d: [2.2, 14.5], y: [14, 17], c: '#c2beb4', k: 'tall', n: [14, 4, 1], over: 0.7 }] }],
  [1203.97, -89.83, 3, 12, 4, CREAM, { ...QUARTER, paint: { w: CREAM, z: '#8f979b', t: WOOD }, pat: 'wzWt', first: 3.2, storey: 2.9, decks: ['glass'], ground: ['metal', '#8f979b', 3.2], tops: [{ f: [0, 1], d: [0.4, 10], y: [12, 12.05], c: CREAM, over: 1 }] }],
  [1167.85, -134.8, 1, 8.3, 3, CREAM, { step: 2.55, storey: 2.65, first: 2.95, paint: { w: CREAM, z: '#8f979b' }, pat: 'wwz', ground: ['metal', '#a3a7a6', 2.55], at: { 3: { paint: { w: '#8a8378', z: '#7d776c' }, slabs: [[0, 1, -6, 0.6, 0.2, '#6f675c']], art: [['jungle', 0.05, 0.6, -2.4, 0.5, '#4a5f86']] } } }],
  [1208.2, -150.25, 1, 13, 5, '#e2e0d9', { ...QUARTER, paint: { w: '#e2e0d9', z: '#6a6e71' }, pat: 'wwWz', decks: ['glass'], storey: 2.8, first: 1.4, ground: ['band', '#4a4d50', 3.4], tops: [{ f: [0, 0.4], d: [0.6, 20], y: [13, 16.6], c: '#5a5e61', k: 'tall', n: [6, 6, 1], over: 0.6 }] }],
  // ---- New England House
  [1278.06, -138.57, 7, 24, 7, '#8a8378', { step: 1.85, storey: 3.25, first: 4.5, paint: { n: '#54736b' }, pat: 'n', kind: 'band', cap: '#b5b1a6', ground: ['blank', '#6e716f', 4], at: {
    7: { slabs: strips([0.03, 0.35, 0.66, 0.97], 0, 4.5, '#dcdad2', 0.05, 0.3), grid: [[0.05, 0.95, 0.4, 3.8, 6, 1, 'tall', '#454a4d']] },
    0: { slabs: [[0, 1, 4.1, 4.6, 0.3, '#b5b1a6'], [0.7, 0.76, 0, 3, 0.06, '#2f4f9a'], [0.56, 0.62, 0, 3, 0.06, '#c9c9c6']], art: [['jungle', 0.36, 0.55, 0, 2.6, '#6a7f93']] },
    5: { bare: 1, long: 2, slabs: [[0, 1, 3.9, 4.9, 1.4, '#a8a498'], [0.05, 0.95, 0, 0.5, 1.5, '#d9a62c']], grid: [[0.05, 0.95, 0.5, 3.8, 5, 1, 'metal', '#2b2e30']], text: [['New England House', 0.5, 4.4, 0.62, '#24282a', 0.9, 1.44]] },
    11: { bare: 1, long: 2 }, 6: { bare: 1, long: 2 }, 10: { bare: 1, long: 2 },
    9: { bare: 1, slabs: [[0, 1, 0, 4.4, 0.05, '#2f4f9a'], [0.3, 0.42, 0.1, 2.5, 0.08, '#23303f'], [0.6, 0.72, 0.1, 2.5, 0.08, '#23303f']] },
    13: { bare: 1, slabs: [[0, 1, 0, 4.4, 0.05, '#3fa5a0'], [0.4, 0.55, 0.1, 2.5, 0.08, '#23303f']] } }, wall: '#978670' }],
  // ---- the tall office block that is flats now, and the yards on the hill beside it
  [1186.38, -252.92, 1, 24.6, 8, '#6f5a44', { step: 1.55, storey: 2.55, first: 3.9, paint: { b: '#6f5a44', s: '#9a9b97' }, blank: 'b', pat: 'bs', kind: 'band', over: 3.2, crown: ['#c9c5ba', 3.2, 1.6], ground: ['tall', '#454a4d', 2.6], at: { 1: { slabs: [[0, 1, 2.9, 3.9, 0.15, '#eceae3']], text: [['SERVICE', 0.7, 3.35, 0.42, '#2b2d30', 0.12, 0.2], ['SALES', 0.5, 3.35, 0.42, '#2b2d30', 0.12, 0.2], ['VANTAGE POINT', 0.12, 3.35, 0.42, '#2b2d30', 0.2, 0.2]] } } }],
  [1214.78, -261.12, 4, 10.6, 3, '#dedcd5', { step: 4.4, storey: 3, first: 4.4, paint: { w: '#dedcd5', b: '#dedcd5' }, blank: 'b', pat: 'bw', at: { 4: { slabs: [[0, 1, 0, 4.2, 0.05, '#3a3d42']], art: [['cubes', 0.6, 4, 0, 1]] }, 7: { slabs: [[0, 1, 0, 4.2, 0.05, '#3a3d42']], art: [['cubes', 0.6, 4, 0, 1]] }, 5: { slabs: [[0, 1, 0, 4.2, 0.05, '#3a3d42']] } } }],
  [1238.25, -252.1, 3, 5.4, 1, '#565b5f', { bare: 1, wall: '#565b5f', skin: 'metal', at: { 3: { art: [['cubes', 0.3, 4, 0.05, 0.62]], slabs: [[0.68, 0.94, 0, 3.6, 0.08, '#2b2e31']], text: [['UnBarred', 0.8, 4.5, 0.75, '#f3efe2', 0.36, 0.12]] }, 1: { slabs: [[0.2, 0.4, 0, 3.6, 0.08, '#2b2e31'], [0.6, 0.8, 0, 3.6, 0.08, '#2b2e31']] } } }],
  [1146.8, -245.1, 3, 5.8, 1, '#c9bda6', { bare: 1, at: { 3: { slabs: [[0, 1, 0, 2.2, 0.04, '#7d8286'], [0.35, 0.6, 0, 4.2, 0.08, '#d9b23a']], text: [['GER & Sons', 0.8, 4.6, 0.6, '#2b2d30', 0.34, 0.06]] } } }],
  [1156.1, -223.4, 1, 8.8, 3, '#7a5644', { step: 3, storey: 2.85, first: 0.1, paint: { b: '#7a5644' }, pat: 'b', cap: '#c9c5ba' }],
  [1156, -210.75, 1, 6, 1, '#8c9296', { bare: 1, skin: 'metal', at: { 1: { slabs: [[0.1, 0.9, 0, 4.4, 0.05, '#2b2e31']] }, 3: { slabs: [[0.1, 0.9, 0, 4.4, 0.05, '#2b2e31']] } } }],
  [1177.6, -193.75, { way: 54 }, 7.6, 2, '#7a5644', { step: 3.2, storey: 3.3, first: 0.3, paint: { b: '#7a5644' }, pat: 'b', cap: '#c9c5ba', at: { main: { bare: 1, grid: [[0.33, 0.62, 0.4, 6.9, 4, 2, 'band', '#3f5f86'], [0.02, 0.28, 0.3, 3.4, 3, 1, 'tall', '#454a4d'], [0.66, 0.95, 0.3, 4.2, 3, 1, 'tall', '#454a4d']], slabs: [[0.64, 0.96, 4.9, 6.9, 0.15, '#23305a'], [0, 0.29, 3.8, 5, 0.15, '#2f7a4a']], text: [['Brewers', 0.8, 6.2, 0.8, '#f3efe2', 0.28, 0.2], ['DECORATOR CENTRE', 0.8, 5.35, 0.36, '#f3efe2', 0.28, 0.2], ['enterprise', 0.145, 4.4, 0.6, '#f3efe2', 0.25, 0.2]] } } }],
  // ---- the hotels and offices behind the station
  [1183.55, -51.04, 19, 16.6, 5, '#e6e6e2', { ...HOTEL, tops: [{ f: [0.02, 0.98], d: [2, 12], y: [16.6, 18.2], c: '#4a4e52', rc: '#6d7072' }], at: {
    19: { slabs: [...strips([0.04, 0.2, 0.36, 0.52, 0.68, 0.84, 0.97], 0, 4.5, BUFF, 0.02, 0.15), [0, 1, 4.3, 4.7, 0.2, '#54585b'], [0.9, 0.98, 11, 15, 0.15, '#d8433c'], [0.03, 0.15, 6.6, 14, 0.7, '#54585b']], grid: [[0.04, 0.14, 7, 13.7, 2, 2, 'tall', '#54585b', 0.72]], text: [['LEONARDO', 0.94, 13.4, 0.5, '#ffffff', 0.07, 0.17]] },
    4: { pat: 'wwwwxwwww', slabs: [[0.12, 0.42, 16.8, 21.3, 0.15, '#d8433c']], text: [['LEONARDO', 0.27, 19.2, 0.75, '#ffffff', 0.27, 0.17], ['HOTELS', 0.27, 18, 0.4, '#ffffff', 0.14, 0.17]] },
    3: { slabs: [[0, 0.4, 0, 5.2, 0.12, BUFF], [0.1, 0.3, 0.1, 3.6, 0.16, DARK]] }, 20: { slabs: [[0.1, 0.8, 0, 4.5, 0.12, BUFF], [0.3, 0.5, 1, 2.6, 0.16, DARK]] } } }],
  [1195.13, -2.99, 10, 18.8, 5, '#cfc8ba', { step: 2.7, storey: 3.55, first: 4.2, paint: { s: '#cfc8ba' }, pat: 's', kind: 'tall', ground: ['tall', '#6f8494', 2.7], tops: [{ f: [0, 0.3], d: [0, 12], y: [18.8, 21], c: '#7d9db4', k: 'band', n: [4, 5, 1] }], at: { 10: { slabs: [[0.3, 0.6, 0, 19.6, 0.4, '#aab2b8']], grid: [[0.31, 0.59, 0, 19.4, 4, 7, 'band', '#8494a4', 0.42]] }, 2: { bare: 1, grid: [[0.04, 0.96, 0, 18.6, 7, 6, 'band', '#5f86a8', 0.05]] }, 9: { grid: [[0.32, 0.68, 0, 17.6, 2, 5, 'band', '#5f86a8', 0.05]] }, 3: { grid: [[0, 1, 0, 18.6, 3, 6, 'band', '#5f86a8', 0.05]] } } }],
  [1185.45, 120.7, 1, 7.3, 2, '#e4e4e0', { bare: 1, at: {
    1: { grid: [[0.02, 0.16, 0.2, 3.3, 3, 1, 'tall', '#454a4d'], [0.2, 0.34, 0.2, 3.3, 3, 1, 'tall', '#454a4d'], [0.37, 0.52, 0.2, 3.3, 3, 1, 'tall', '#454a4d'], [0.55, 0.8, 0.2, 3.3, 5, 1, 'tall', '#454a4d'], [0.37, 0.52, 4.3, 6.6, 3, 1, 'tall', '#454a4d'], [0.7, 0.8, 4.3, 6.6, 3, 1, 'tall', '#454a4d'], [0.83, 0.98, 0.2, 6.5, 2, 2, 'tall', '#454a4d']], slabs: [[0, 1, 3.4, 3.9, 0.25, '#f0f0ec'], [0, 1, 6.8, 7.4, 0.25, '#f0f0ec'], ...strips([0.01, 0.18, 0.355, 0.535, 0.815, 0.99], 0, 6.9, '#f0f0ec', 0.018, 0.2)] },
    2: { grid: [[0.04, 0.96, 0.2, 3.3, 6, 1, 'tall', '#454a4d'], [0.04, 0.96, 3.9, 6.6, 6, 1, 'tall', '#454a4d']], slabs: [[0, 1, 3.4, 3.9, 0.25, '#f0f0ec'], [0, 1, 6.8, 7.4, 0.25, '#f0f0ec'], ...strips([0.02, 0.26, 0.5, 0.74, 0.98], 0, 6.9, '#f0f0ec', 0.03, 0.25), [0.06, 0.22, 3.95, 4.9, 0.28, '#d8622e'], [0.55, 0.71, 3.95, 4.9, 0.28, '#d8622e'], [0.78, 0.94, 3.95, 4.9, 0.28, '#d8622e']] },
    0: { grid: [[0.1, 0.9, 0.2, 3.3, 4, 1, 'tall', '#454a4d']] } } }],
  [1210.05, 96.25, 3, 16.9, 5, '#8f7a58', { ...SUITES, pat: 'oxxxx', at: { 0: { bare: 1, grid: [[0.1, 0.9, 0.3, 16, 6, 5, 'tall', '#454a4d', 0.05]], slabs: strips([0.1, 0.26, 0.42, 0.58, 0.74, 0.9], 0, 16, '#4a3a34', 0.02, 0.15) } } }],
  [1233.93, 95.87, 2, 19.2, 6, '#8f7a58', { ...SUITES, pat: 'xxxoxx', tops: [{ f: [0.06, 0.94], d: [1.6, 24], y: [19.2, 21.6], c: '#b9b2a4', k: 'tall', n: [6, 10, 1] }] }],
  // ---- Trafalgar Place, yellow brick with white stone below
  ...[[1221.5, 156.68, 14, [27, 0, 25, 3]], [1216.52, 239.37, 1, [6, 5, 8, 27]]].map(([x, z, main, white]) => [x, z, main, 17.8, 6, YELLOW, { ...PLACE, at: Object.fromEntries(white.map(k => [k, { slabs: [[0, 1, 6.4, 6.75, 0.2, '#e4e0d4'], [0, 1, 9.6, 9.95, 0.15, '#e4e0d4'], [0.1, 0.26, 0, 13, 0.5, '#3d4450'], [0.68, 0.84, 0, 13, 0.5, '#3d4450']], grid: [[0, 1, -1, 9.6, -2.9, 3, 'sash', '#dcd8cc', 0.03], [0.11, 0.25, 0.2, 12.6, 3, 4, 'tall', '#3d4450', 0.52], [0.69, 0.83, 0.2, 12.6, 3, 4, 'tall', '#3d4450', 0.52]], decks: [[0.08, 0.28, 5.2, 1.4, 'iron'], [0.66, 0.86, 5.2, 1.4, 'iron']], least: 12 }])) }]),
  [1270.13, 229.31, 1, 15.6, 5, '#96523f', { step: 2.9, storey: 3.06, first: 0.2, paint: { b: '#96523f' }, pat: 'b', kind: 'sash', cap: '#cfc5ae', belts: [[4.4, '#b4654a'], [8.5, '#b4654a'], [12.5, '#b4654a']] }],
  // ---- the car park in Whitecross Street with the tall brick tower of Theobald House on it, and the garage and workshops next to it
  [1316.06, 254.09, 4, 4.9, 1, '#a39d90', { bare: 1, wall: '#a39d90', openings: 1, tops: [{ at: [1315, 242], size: [17, 16], y: [4.9, 54], c: '#8f5634', k: 'pane', n: [6, 5, 18], rc: '#8a8780' }, { at: [1315, 242], size: [5, 6], y: [54, 57], c: '#8a8780' }, { at: [1315, 242], size: [21, 20], y: [4.9, 7.4], c: '#8f887a' }] }],
  [1316.46, 185.46, 3, 7.7, 2, '#8a5f42', { step: 2.2, storey: 2.9, first: 3.9, paint: { b: '#8a5f42', p: '#8a5f42' }, blank: 'b', pat: 'bp', cap: '#c9c5ba', ground: ['band', '#d5d2c8', 1.7], at: {
    0: { bare: 1, grid: [[0, 1, 4.7, 7.7, 12, 1, 'metal', '#a5aaa8'], [0, 1, 0, 4.7, 10, 1, 'metal', '#6c7074']], slabs: [[0.27, 0.86, 5, 6.1, 0.12, '#23272b'], [0.86, 0.94, 5, 6.1, 0.12, '#e8862e'], [0.62, 0.68, 0, 3.8, 0.1, '#e4e2da'], [0.38, 0.44, 0, 3.8, 0.1, '#e4e2da']], text: [['halfords', 0.9, 5.5, 0.6, '#23272b', 0.075, 0.14], ['autocentre', 0.72, 5.5, 0.62, '#f3efe2', 0.2, 0.14], ['service  repairs  tyres', 0.45, 5.5, 0.42, '#f3efe2', 0.3, 0.14]] },
    1: { bare: 1, grid: [[0, 1, 6, 8.4, 5, 1, 'metal', '#a5aaa8'], [0.1, 0.9, 4.6, 5.7, 5, 1, 'band', '#8a5f42']], slabs: [[0.02, 0.68, 6.2, 7.5, 0.12, '#23272b'], [0.68, 0.98, 6.2, 7.5, 0.12, '#e8862e']], text: [['halfords', 0.83, 6.8, 0.8, '#23272b', 0.26, 0.14], ['autocentre', 0.35, 6.8, 0.8, '#f3efe2', 0.5, 0.14]], art: [['jungle', 0.03, 0.97, 0.2, 3.4, '#8a8f93']] },
    6: { grid: [[0.02, 0.98, 4.3, 6.8, 7, 1, 'tall', '#454a4d']], text: [['IRONWORKS', 0.2, 4, 0.36, '#24282a', 0.25, 0.32]] } } }],
  // ---- the MET college: brown brick, with Pelham Tower standing on it, and the new building beside it
  [1387.12, 203.28, 3, 10, 3, '#6f5a45', { step: 2.6, storey: 3.2, first: 0.4, paint: { b: '#6f5a45', s: '#6f5a45' }, blank: 'b', pat: 'bbsbb', kind: 'wide', cap: '#a8a398', tops: [
    { at: [1401.5, 208], size: [17, 34], y: [10, 44], c: '#c9cbc8', k: 'pane', n: [6, 14, 10], rc: '#a3a5a3', words: [['MET', 'w', 0.24, 42, 3, '#f7f7f4'], ['MET', 'e', 0.8, 42, 3, '#f7f7f4']] },
    { at: [1392.7, 211], size: [0.7, 13], y: [10, 35], c: '#39444c', k: 'band', n: [1, 5, 8], rc: '#39444c' }, { at: [1410.3, 211], size: [0.7, 13], y: [10, 35], c: '#39444c', k: 'band', n: [1, 5, 8], rc: '#39444c' },
    { at: [1401.5, 208], size: [17.6, 34.6], y: [40.7, 41.2], c: '#a3a5a3' }], at: {
    4: { tops: [{ f: [0.64, 0.97], d: [-1.2, 12], y: [8.4, 14.3], c: '#6f5a45', rc: '#8f8c86' }, { f: [0, 0.3], d: [0, 15], y: [10, 17.6], c: '#6f5a45', rc: '#8f8c86' }, { f: [0.32, 0.5], d: [-6, 0.2], y: [4, 6.6], c: '#cfe0e6', k: 'glass', n: [4, 3, 1], peak: 2.6, rc: '#7d97a3' }, { f: [0.97, 1], d: [-0.6, 6], y: [0, 12.6], c: '#8fa6b0', k: 'band', n: [1, 3, 4] }], grid: [[0.7, 0.93, 8.3, 11.6, 3, 1, 'pane', '#6f5a45', 1.23], [0.03, 0.27, 11, 12.2, 8, 1, 'band', '#6f5a45', 0.04]], text: [['MET', 0.43, 5.2, 0.7, '#f3f3ef', 0.1, 6.1]] },
    1: { slabs: [[0.88, 0.94, 6.6, 8, 0.08, '#eceae3']], text: [['MET', 0.91, 7.3, 0.7, '#2b2d30', 0.05, 0.1]] } } }],
  [1388.65, 255.95, 5, 10.2, 3, '#a58b68', { step: 1.55, storey: 4.1, first: 1.6, over: 0.5, paint: { b: '#a58b68', x: '#a58b68' }, blank: 'b', pat: 'bxx', kind: 'tall', at: { 0: { pat: 'bxbbbbbbxb' }, 7: { pat: 'bbx' }, 1: { pat: 'bbx', slabs: [[0.42, 0.56, 0, 7, 0.4, '#17424a'], [0.56, 0.88, 0.2, 3.2, 0.5, '#2f9a94']], text: [['MET', 0.49, 5, 0.9, '#5fd0c4', 0.12, 0.44], ['MET', 0.72, 1.9, 0.9, '#f3f3ef', 0.2, 0.54]] } } }],
  // ---- the flats and small houses round Pelham Street, Cheapside and Blackman Street
  [1454.47, 258.5, 8, 14.6, 5, '#b8ad9c', { step: 2.6, storey: 2.95, first: 0.5, paint: { p: '#b8ad9c', d: '#735e47' }, pat: 'pPpppddDd', decks: ['#5e5e60'], out: 1.5, kind: 'tall' }],
  [1396.6, 148.75, 4, 6.3, 2, '#e6e4dc', { step: 3.4, storey: 3.05, first: 0.1, paint: { w: '#e6e4dc' }, pat: 'w', kind: 'sash', at: { 4: { slabs: [[0.06, 0.11, 0, 2.3, 0.06, '#b8322c']] } } }],
  [1406.08, 156.78, 4, 10.3, 3, '#cfc3a4', { step: 3.1, storey: 3.35, first: 0.2, paint: { c: '#cfc3a4' }, pat: 'c', kind: 'wide', at: { 3: { art: [['jungle', 0.05, 0.95, 0.4, 3.6, '#5a3f78']] }, 4: { slabs: [[0.55, 0.62, 0, 2.7, 0.08, DARK]] } } }],
  ...[[1400.6, 74.1, '#b8322c'], [1401.5, 84.45, '#26345a'], [1402.2, 94.6, '#26345a'], [1403.5, 110.35, '#1f4a3a']].map(([x, z, door]) => [x, z, { way: 86 }, 7, 2, '#e8e6de', { step: 2.5, storey: 3.2, first: 0.4, paint: { w: '#e8e6de' }, pat: 'w', kind: 'sash', belts: [[3.6, '#c9c5ba']], at: { main: { slabs: [[0.13, 0.22, 0, 2.9, 0.05, '#e8e6de'], [0.14, 0.21, 0, 2.2, 0.08, door], [0.63, 0.72, 0, 2.9, 0.05, '#e8e6de'], [0.64, 0.71, 0, 2.2, 0.08, door]] } } }]),
  [1431.36, 29.44, 5, 14.2, 5, '#c9bda2', { step: 2.9, storey: 2.8, first: 3, paint: { c: '#c9bda2', p: '#c9bda2' }, blank: 'c', pat: 'pcp', ground: ['metal', '#8d8a84', 3] }],
  [1465.9, 221.6, { way: 270 }, 9.6, 3, '#96523f', { step: 3, storey: 3.1, first: 0.2, paint: { b: '#96523f' }, pat: 'b', kind: 'sash' }],
  // ---- St Bartholomew's: one plain huge room of brick, higher than any church round here
  [1402.2, 13.85, 0, 26, 1, '#94573a', { bare: 1, wall: '#94573a', keep: 1, art: [['nave', 16.6, 54, '#94573a'], ['rose', 0.5, 28.4, 3.6]], cap: null, at: {
    0: { grid: [[0, 1, 0, 14, 1, 1, 'blank', '#8f7248']], slabs: [[0, 1, 13.8, 14.2, 0.12, '#cfc5ae'], [0, 1, 21.9, 22.2, 0.08, '#cfc5ae'], [0, 1, 24.9, 25.2, 0.08, '#cfc5ae'], [0, 0.09, 0, 31, 0.35, '#7d4a36'], [0.91, 1, 0, 31, 0.35, '#7d4a36'], [0.36, 0.64, 0, 6, 0.5, '#94573a'], [0.41, 0.59, 0, 4.2, 0.54, '#4a3428'], [0.3, 0.7, 34.6, 34.9, 0.1, '#cfc5ae'], [0.38, 0.62, 37.2, 37.45, 0.1, '#cfc5ae'], [0.44, 0.56, 39.4, 39.65, 0.1, '#cfc5ae'], ...[0.39, 0.445, 0.5, 0.555, 0.61].map(f => [f - 0.018, f + 0.018, 35.2, 36.8, 0.07, '#2b2624'])], arches: [[0.5, 4.2, 1.5, '#8f7248', 0], [0.17, 26, 0.6, '#cfc5ae', 1]] },
    1: { church: 1 }, 3: { church: 1 },
    2: { grid: [[0, 1, 0, 26, 1, 1, 'blank', '#8f7248']], slabs: [[0, 0.09, 0, 31, 0.35, '#7d4a36'], [0.91, 1, 0, 31, 0.35, '#7d4a36'], ...strips([0.33, 0.66], 0, 27, '#8f7248', 0.09, 0.45), [0, 1, 29.8, 30.1, 0.1, '#cfc5ae']] } } }],
  // its school, low and in several pieces, with a wall painted green along the pavement
  [1365.13, 26.5, 5, 5.6, 2, '#7a5644', { step: 2.7, storey: 2.7, first: 0.2, paint: { b: '#7a5644', f: '#7a5644' }, blank: 'b', pat: 'fb', kind: 'wide', cap: '#e4e2da', tops: [{ at: [1349.5, 17.5], size: [15, 23], y: [5.6, 6.6], c: '#8f979b', k: 'metal', peak: 6, rc: '#6d6f76', over: 0.6 }, { at: [1372, 34], size: [17, 9], y: [5.6, 8.2], c: '#7a5644', k: 'wide', n: [6, 3, 1], rc: '#e4e2da', over: 0.2 }], at: {
    9: { bare: 1, slabs: [[0, 1, 0, 8, 0.1, '#33363a']], grid: [[0.1, 0.35, 0.6, 3.4, 1, 1, 'tall', '#454a4d', 0.13], [0.6, 0.85, 0.6, 3.4, 1, 1, 'tall', '#454a4d', 0.13]] },
    11: { bare: 1, slabs: [[0, 1, 0, 8.6, 0.1, '#33363a'], [0, 0.18, 5.6, 9.6, 0.3, '#c98f3c']], grid: [[0.2, 0.4, 0.6, 3.8, 1, 1, 'tall', '#454a4d', 0.13], [0.6, 0.8, 0.6, 3.8, 1, 1, 'tall', '#454a4d', 0.13]], text: [["St Bartholomew's", 0.45, 7.3, 0.62, '#c9cbcb', 0.7, 0.14], ['C E Primary School', 0.45, 6.4, 0.55, '#c9cbcb', 0.7, 0.14]] } } }],
  // ---- the houses of Mayflower Square, on the roof of the car park, and the small ones along Providence Place and York Hill
  [1312.33, -93.67, 4, 9, 3, '#9a5a3c', COURT],
  [1340.25, -88.95, 3, 9, 3, '#9a5a3c', COURT],
  [1387.45, -16.5, 1, 8.2, 3, '#8f887a', { bare: 1, wall: '#8f887a', skin: 'metal', at: { 1: { slabs: [[0.1, 0.7, 4.6, 5.9, 0.15, '#eceae3'], [0.2, 0.52, 0, 3.4, 0.05, '#1f2224'], [0.78, 0.98, 4.6, 7.6, 0.2, '#e4e6e6'], [0.8, 0.96, 5.6, 7.4, 0.22, '#2458b0']], text: [['London Road', 0.4, 5.5, 0.4, '#2b2d30', 0.5, 0.17], ['Car Park', 0.4, 5, 0.36, '#2b2d30', 0.5, 0.17], ['P', 0.88, 6.5, 1.3, '#ffffff', 0.15, 0.24]] } } }],
  ...[[1405.5, -37.85, '#c98f86'], [1408.4, -30.25, '#96523f']].map(([x, z, c]) => [x, z, { way: 250 }, 7, 2, c, { step: 2.6, storey: 3, first: 0.3, paint: { b: c }, pat: 'b', kind: 'sash', keep: 1, hip: 1 }]),
  [1347.86, -128.49, { way: 233 }, 9.8, 3, '#96523f', { step: 2.9, storey: 3.1, first: 0.3, paint: { b: '#96523f' }, pat: 'b', kind: 'sash' }],
];

const lin = v => { v = parseInt(v, 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, brick = c => { const r = lin(c.slice(1, 3)), b = lin(c.slice(5, 7)); return r > b * 2.1 && r < 0.45; };
const r2 = v => +v.toFixed(3), up = (list, by, a, b) => (list || []).map(v => v.map((w, i) => (i === a || i === b ? r2(w + by) : w)));
// everything on one wall. l: how long it is, rise: how far the pavement in front of it lies above the foot of the building, high: where the wall ends
export function dress(o, l, rise, high) {
  const { step = 3, storey = 3, first = 3, over = 0.4, paint = {}, blank = '', pat = '', kinds = {}, kind = 'pane', decks = [], out = 1.3, ground, cap, belts = [], long } = o, w = { grid: [], slabs: [], decks: [], text: [], art: [], tops: o.tops ?? [], arches: [] };
  // the lowest row of windows, further down where the ground falls away; one that would be under the ground is left out
  const down = rise < -2.4 ? Math.floor((-rise - 0.4) / storey) : 0, from = first - down * storey, floors = Math.max(1, Math.round((high - over - first) / storey)), rows = floors + down, to = first + floors * storey > high - 0.15 ? high - 0.15 : first + floors * storey, tall = (to - from) / rows;
  if (o.skin) w.grid.push([0, 1, Math.min(0, rise), high, Math.max(1, Math.round(l / 3)), 1, o.skin, o.wall ?? o.color]);
  if (!o.bare && pat && l > 1.6) {
    if (ground && first > 1) w.grid.push([0, 1, r2(Math.min(from - 3.2, rise) + (down ? 0 : 0)), r2(from), Math.max(1, Math.round(l / ground[2])), 1, ground[0], ground[1]]);
    const nx = Math.max(1, Math.round(l / step)), at = i => pat[i % pat.length];
    for (let i = 0, j; i < nx; i = j) {
      const c = at(i), s = c.toLowerCase();
      for (j = i + 1; j < nx && at(j).toLowerCase() === s; ) j++;
      const none = blank.includes(s);
      if (!none || paint[s] !== o.color) w.grid.push([r2(i / nx), r2(j / nx), r2(from), r2(to), none ? 1 : j - i, rows, none ? 'blank' : kinds[s] ?? kind, paint[s] ?? o.color]);
    }
    if (!long && l > 6) for (let i = 0; i < nx; i++) if (at(i) !== at(i).toLowerCase()) for (let k = 0; k < rows; k++) { const y = from + tall * k + 0.05; if (y > rise + 2.2) w.decks.push([r2((i + 0.04) / nx), r2((i + 0.96) / nx), r2(y), out, decks[(i + k) % decks.length]]); }
  }
  // walkways from end to end on every floor, before a dark wall
  if (long) {
    if (o.bare) w.grid.push([0, 1, r2(Math.min(from, rise)), r2(to), Math.max(1, Math.round(l / 2.4)), rows, long === 2 ? 'tall' : 'pane', long === 2 ? '#5a5c5b' : '#6a645a']);
    for (let k = 0; k <= rows - (long === 2 ? 0 : 1); k++) { const y = from + tall * k + 0.05; if (y > rise + 1.5) w.decks.push([0.01, 0.99, r2(y), long === 2 ? 1.2 : out, long === 2 ? '#b5b1a6' : o.bare ? decks[0] : 'glass']); }
  }
  // two rows of narrow windows between flat piers, under a row of small arches
  if (o.church) {
    const n = 8;
    w.grid.push([0, 1, Math.min(0, rise), 14, 1, 1, 'blank', '#8f7248'], [0, 1, 9.6, 13.6, n, 1, 'lancet', '#8f7248', 0.03], [0, 1, 15.6, 22.6, n, 1, 'lancet', '#94573a', 0.03]);
    w.slabs.push([0, 1, 13.8, 14.2, 0.15, '#cfc5ae'], [0, 1, 18.4, 18.55, 0.05, '#cfc5ae'], [0, 1, 24.6, 26, 0.35, '#7d4a36'], [0, 1, 25.8, 26.1, 0.5, '#cfc5ae']);
    for (let i = 0; i <= n; i++) w.slabs.push([Math.max(0, i / n - 0.012), Math.min(1, i / n + 0.012), Math.min(0, rise), 24.7, 0.4, '#7d4a36']);
  }
  // the open sides of a car park
  if (o.openings) w.slabs.push([0, 1, r2(rise + 1.6), r2(Math.max(rise + 1.9, high - 0.9)), 0.03, '#35393b'], ...Array.from({ length: Math.ceil(l / 3.6) }, (_, i) => [r2(i * 3.6 / l), r2(Math.min(1, (i * 3.6 + 0.4) / l)), r2(rise), high, 0.12, '#a39d90']), [0, 1, r2(rise + 2.3), r2(rise + 2.4), 0.08, '#6d7174'], [0, 1, high - 0.1, high + 0.55, 0.1, '#8f887a']);
  if (o.crown) { const [c, h, each] = o.crown, n = Math.max(1, Math.round(l / each / 2)); w.slabs.push([0, 1, high - h, high - 0.9, 0.45, c]); if (l > 4) for (let i = 0; i < n; i++) w.slabs.push([(i + 0.12) / n, (i + 0.88) / n, high - 0.9, high, 0.45, c]); }
  if (cap) w.slabs.push([0, 1, r2(high - 0.12), r2(high + 0.25), 0.4, cap]);
  for (const [y, c] of belts) w.slabs.push([0, 1, y, y + 0.35, 0.1, c]);
  if (o.mine) {
    const m = o.mine;
    w.grid.push(...up(m.grid, rise, 2, 3).map(v => (v[4] < 0 ? [...v.slice(0, 4), Math.max(1, Math.round(((v[1] - v[0]) * l) / -v[4])), ...v.slice(5)] : v))), w.slabs.push(...up(m.slabs, rise, 2, 3)), w.text.push(...up(m.text, rise, 2)), w.arches.push(...up(m.arches, rise, 1)), w.art.push(...(m.art || []).map(([k, ...v]) => (k === 'jungle' ? [k, v[0], v[1], v[2] + rise, v[3] + rise, ...v.slice(4)] : k === 'cubes' ? [k, v[0] + rise, v[1] + rise, ...v.slice(2)] : [k, ...v])));
    if (m.decks?.[0]?.length > 3 && Array.isArray(m.decks[0])) w.decks.push(...up(m.decks, rise, 2));
    if (m.tops) w.tops = [...w.tops, ...m.tops.map(t => ({ ...t, y: t.y.map(v => r2(v + (t.y[0] >= high ? 0 : rise))) }))];
  }
  return w;
}
// finds them on the map and gives each its height, its kind and its names. What is not found comes back
export function newEngland(C) {
  const u = 1 / C.unit, left = [...BLOCKS];
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], N = C.buildAt[b + 1] - s, x0 = C.buildPts[s * 2] * u, z0 = C.buildPts[s * 2 + 1] * u;
    if (x0 < 1110 || x0 > 1510 || z0 < -300 || z0 > 330 || C.byHand.has(b)) continue;
    const p = Array.from({ length: N }, (_, k) => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u]), x = p.reduce((m, v) => m + v[0] / N, 0), z = p.reduce((m, v) => m + v[1] / N, 0), i = left.findIndex(f => Math.hypot(x - f[0], z - f[1]) < 0.4);
    if (i < 0) continue;
    const [, , first, high, floors, color, { at = {}, tops, art, wall, ...more }] = left.splice(i, 1)[0], long = k => Math.hypot(p[(k + 1) % N][0] - p[k][0], p[(k + 1) % N][1] - p[k][1]);
    const main = typeof first === 'number' ? first : p.reduce((m, v, k) => { const q = p[(k + 1) % N], a = (first.way * Math.PI) / 180, on = j => (((p[(j + 1) % N][1] - p[j][1]) * Math.sin(a) + (p[(j + 1) % N][0] - p[j][0]) * Math.cos(a)) / long(j)) ** 5 * long(j); return on(k) > on(m) ? k : m; }, 0);
    const A = p[main], B = p[(main + 1) % N], L = long(main), e = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [e[1], -e[0]], ground = v => C.surface(...v), base = Math.min(ground(A), ground(B)) - 0.05;
    // what stands on the roof and is given by where it is in the world, as shares of the wall that everything is measured from
    const put = t => { if (!t.at) return t; const [w, d] = Math.abs(e[0]) > 0.7 ? t.size : [t.size[1], t.size[0]], q = (t.at[0] - A[0]) * e[0] + (t.at[1] - A[1]) * e[1], o = -((t.at[0] - A[0]) * n[0] + (t.at[1] - A[1]) * n[1]), side = v => { if (typeof v !== 'string') return v; const g = v === 'w' ? [-1, 0] : [1, 0], N4 = [n, [-e[0], -e[1]], [-n[0], -n[1]], e]; return N4.reduce((m, c, j) => (c[0] * g[0] + c[1] * g[1] > N4[m][0] * g[0] + N4[m][1] * g[1] ? j : m), 0); }, k = t.n ?? [1, 1, 1]; return { ...t, f: [(q - w / 2) / L, (q + w / 2) / L], d: [o - d / 2, o + d / 2], n: Math.abs(e[0]) > 0.7 ? k : [k[1], k[0], k[2]], words: (t.words || []).map(([a, j, ...r]) => [a, side(j), ...r]) }; };
    const o = { look: brick(color) ? 'brick' : 'flats', color, high, floors, cols: 0, bays: [], wins: [], doors: [], bands: [], plain: 0, tidy: 1, swept: SWEPT, main, keep: p.map((_, k) => k), sides: p.map(() => 1), party: [], walls: {}, ...(!more.hip && !art?.some(a => a[0] === 'nave') && { flat: 1 }), ...(more.hip && { hip: 1 }) };
    if (art?.some(a => a[0] === 'nave')) o.flat = 1;
    for (let k = 0; k < N; k++) {
      const m = k === main ? { ...at.main, ...at[k] } : at[k], spec = { ...more, color, wall, tops: k === main ? (tops || []).map(put) : [], mine: m }, { bare, long: run, pat, first: from, paint, church, decks } = m ?? {};
      for (const [q, v] of Object.entries({ bare, long: run, pat, first: from, paint, church })) if (v !== undefined) spec[q] = v;
      if (typeof decks?.[0] === 'string') spec.decks = decks;
      const rise = Math.min(ground(p[k]), ground(p[(k + 1) % N])) - 0.05 - base, w = dress(spec, long(k), r2(rise), high);
      if (m?.least && long(k) < m.least) w.decks = [], w.slabs = w.slabs.filter(v => v[1] - v[0] > 0.9), w.grid = w.grid.filter(v => v[8] !== 0.52);
      if (k === main) { w.art.push(...(art || [])), Object.assign(o, w); } else o.walls[k] = w;
      C.wallSide[s + k] = 1;
      for (const t of [...w.text, ...w.tops.flatMap(v => v.words || [])]) if (t[0].length > 1) C.signs.push([b, k, 50, 1, t[0]]);
    }
    C.own.set(b, o), (C.buildTall[b] = Math.min(255, Math.round(high * 2)));
    C.buildLook[b] = (C.buildLook[b] & ~47) | C.looks.indexOf(o.look), C.signsOn.delete(b);
  }
  // ground the map does not know is drawn as grass. In these streets it is paved
  for (const { way, bare } of [...NEWSTREETS, ...WALKS]) if (bare) for (let i = 0; i + 1 < way.length; i++) {
    const [P, Q] = [way[i], way[i + 1]], l = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    for (let t = 0; t <= l; t += C.cell / 2) for (let o = -bare; o <= bare; o += C.cell / 2) {
      const k = Math.round((P[1] + ((Q[1] - P[1]) * t + (Q[0] - P[0]) * o) / l - C.z0) / C.cell) * C.nx + Math.round((P[0] + ((Q[0] - P[0]) * t - (Q[1] - P[1]) * o) / l - C.x0) / C.cell);
      if (!C.cover[k]) C.cover[k] = 1;
    }
  }
  return left;
}
