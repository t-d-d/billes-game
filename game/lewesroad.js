// The fronts of Lewes Road, from The Level to the Gyratory and round it, worked out one by one from photographs (most of August 2024). None of the
// photographs is used as a picture here, and names are in plain letters: no logos.
// No drawing in this file, so that the tests can read it. lewesart.js draws the few things that no other street has.
import { place } from './northroad.js';

export const SWEPT = 24;
// the posts and pumps under the roof of the petrol station, in metres seen from the front of its shop
export const PUMPS = { along: [-8.5, -16.5], out: [-9, -16] };
const WHITE = '#eceae3', CREAM = '#e6dcc2', PALE = '#d9d8d2', GREY = '#a9adb0', DARK = '#2b2d30', RED = '#96523f', GOLD = '#cfa878', SLATE = '#55585e', TILE = '#7a5a4c', BLUE = '#2f5f9a', GREEN = '#2f6b52';
const r3 = v => +v.toFixed(3), clip = v => Math.max(0, Math.min(1, r3(v)));
// what one window looks like: panes across, panes up, its frame, and how much of the storey it takes
const PANES = { w: [2, 2, WHITE], h: [2, 2, WHITE], a: [2, 2, WHITE], g: [3, 4, WHITE], W: [4, 2, WHITE], k: [2, 1, DARK], K: [3, 1, DARK], s: [1, 2, WHITE] };
// A front in words that are easy to read off a photograph: here everything along it is in metres from the LEFT as you face it. m is where the middle is.
// up: the windows and bays: b1.7/2.2 a bay 2.2 m wide whose middle is 1.7 m from the left, r the same but round, w a sash window, h with a stone head, a with a
// round head, g with small panes, W a wide one, k and K with dark frames, s a small one, x a blank panel. @12 at the end: only on those storeys
// low: the top of the shop, or nothing for a house. glass [m, w, from, to, across, up, frame, out], slabs [m, w (0: all of it), from, to, out, colour],
// doors [m, colour], text [words, m, y, size, ink, room in metres, out], arches [m, y, r, frame, open], gables [m, w, h, board, out, colour, up], dormers [m, w, colour]
export function read(long, floors, high, { up = '', low, bays, glass = [], slabs = [], doors = [], text = [], arches = [], gables = [], dormers = [], columns = [], hedge = [], steps, ...more }) {
  const F = m => clip(1 - m / long), S = (m, w) => (w ? [F(m + w / 2), F(m - w / 2)] : [0, 1]), Y = f => (low ? (f ? low + ((high - low) * (f - 1)) / Math.max(1, floors - 1) : 0) : (high * f) / floors), o = { cols: 0, ...more };
  const G = glass.map(([m, w, ...r]) => [...S(m, w), ...r]), B = slabs.map(([m, w, ...r]) => [...S(m, w), ...r]), A = arches.map(([m, ...r]) => [F(m), ...r]), stand = [];
  for (const q of up.split(' ').filter(Boolean)) {
    const [, kind, m, w, at] = /^([a-zA-Z])([\d.]+)\/([\d.]+)(?:@(\d+))?$/.exec(q), on = at ? [...at].map(Number) : Array.from({ length: floors }, (_, f) => f).slice(low ? 1 : 0), M = +m, D = +w;
    if (kind === 'b' || kind === 'r') { stand.push([F(M), on[0], on.at(-1) + 1, kind === 'r' ? 1 : 0, D]); continue; }
    for (const f of on) {
      const h = Y(f + 1) - Y(f), tall = kind === 's' ? Math.min(1.1, h * 0.4) : Math.min(1.9, h * 0.56), y0 = r3(Y(f) + h * (kind === 's' ? 0.42 : 0.26)), y1 = r3(y0 + tall);
      if (kind === 'x') { B.push([...S(M, D), y0, y1, 0.05, more.panel ?? PALE]); continue; }
      const [nx, ny, frame] = PANES[kind], round = kind === 'a' ? D / 2 : 0;
      G.push([...S(M, D), y0, r3(y1 - round), nx, ny, more.frame ?? frame]);
      if (round) A.push([F(M), r3(y1 - round), r3(round), more.stone ?? WHITE]);
      if (kind === 'h') B.push([...S(M, D + 0.3), r3(y1 + 0.1), r3(y1 + 0.32), 0.12, more.stone ?? WHITE], [...S(M, D + 0.2), r3(y0 - 0.16), r3(y0 - 0.04), 0.1, more.stone ?? WHITE]);
    }
  }
  delete o.panel, delete o.frame, delete o.stone;
  if (low) o.low = low;
  if (stand.length) (o.stand = stand), (o.bays = bays ?? WHITE);
  if (G.length) o.glass = G;
  if (B.length) o.slabs = B;
  if (A.length) o.arches = A;
  o.doors = doors.map(([m, c]) => [F(m), c]);
  if (text.length) o.text = text.map(([s, m, y, size, ink, room = long * 0.9, out = 0.06]) => [s, F(m), y, size, ink, clip(room / long), out]);
  if (gables.length) o.gables = gables.map(([m, ...r]) => [F(m), ...r]);
  if (dormers.length) o.dormers = dormers.map(([m, ...r]) => [F(m), ...r]);
  if (columns.length) o.columns = columns.map(([m, ...r]) => [F(m), ...r]);
  if (hedge.length) o.hedge = hedge.map(([m, w, ...r]) => [...S(m, w), ...r]);
  if (steps) (o.stairs = steps.map(([m, h, c]) => [F(m), h, c]));
  if (o.plot) o.plot = [...o.plot.slice(0, 4), (o.plot[4] || []).map(F)];
  // the sides of a house on a corner, each by how long it is on the map
  if (o.side) o.side = o.side.map(([way, size, w]) => [way, '', read(size, floors, high, w)]);
  return o;
}
const R = (x, z, way, high, floors, color, more) => [x, z, way, high, floors, color, '', long => read(long, floors, high, more)];
// one shop: its name, what it sells (see frontage.js), the colour of its board, the letters on it
const s = (name, sort, paint, ink, low = 3.2, more = {}) => ({ shop: { paint, ink }, shops: [{ name, sort, paint, ink, striped: false, ...more }], low });
const line = (y, c = WHITE, o = 0.14, h = 0.16) => [0, 0, y, r3(y + h), o, c];
const plain = { store: 0 };
// the tall houses of Gladstone Terrace, behind their gardens: yellow brick with red lines, a bay, and a door with a round head up some steps
const TALL = (door, color = GOLD, more = {}) => ({ look: color === GOLD ? 'brick' : 'terrace', roof: SLATE, stack: 1, up: 'b1.8/2.7@01 w1.2/0.9@2 w2.4/0.9@2 w4.4/0.9@12', bays: '#e4dfd0', steps: [[4.4, 1.1, door]], arches: [[4.4, 3.35, 0.55, WHITE]], slabs: [[0, 0, 3.75, 3.95, 0.04, RED], [0, 0, 7.7, 7.9, 0.04, RED], [0, 0, 11.4, 11.7, 0.25, WHITE]], plot: [5.6, 0.9, color === GOLD ? '#b5946c' : PALE, null, [4.4]], hedge: [[1.8, 2.6, 4.9, 0.9, 1.3]], ...more });
// the pairs of three storeys south of the Gyratory: bays on the first floor, two sashes over them
const TRIO = (shop, more = {}) => ({ ...shop, roof: SLATE, stack: 1, up: 'b1.8/2.5@1 w4.3/0.9@1 h1.5/0.9@2 h4/0.9@2', slabs: [line(9.5, WHITE, 0.25, 0.25)], ...more });
// the little houses with a shop below and one bay
const DUO = (shop, bay = 1.7, win = 4.1, more = {}) => ({ ...shop, roof: TILE, up: `b${bay}/2.3 w${win}/0.9`, ...more });

export const LEWES = [
  // WEST SIDE, from Park Crescent to the church
  R(1897.15, -124.62, 129, 9.6, 2, WHITE, { ...plain, flat: 1, up: 'w1.8/1.5 w4.6/1.5@1 w9.4/1.4 w12/1.4 w14.6/1.4 w17.2/1.4', slabs: [line(8.8, WHITE, 0.4, 0.3), line(4.6, PALE), line(0, '#c9c7c0', 0.1, 0.8), [6.4, 2.2, 0, 3.2, 0.2, '#d5cfbf'], [4.9, 6.6, 9.1, 9.5, 0.3, WHITE], [1.1, 0.7, 1.4, 2.1, 0.06, BLUE]], doors: [[6.4, BLUE]], arches: [[6.4, 3.2, 0.95, '#d5cfbf', 0]], art: [['segment', 4.9, 6.6, 1.9]], attic: 1.6, roof: SLATE, text: [['PARK CRESCENT', 13, 7.9, 0.26, '#3a4a6a', 5], ['HEALTH CENTRE', 13, 7.5, 0.26, '#3a4a6a', 5]], side: [[285, 26.3, { up: 'w3/1.4 w7/1.4 w11/1.4 w15/1.4 w19/1.4 w23/1.4', slabs: [line(8.8, WHITE, 0.4, 0.3)] }]] }),
  R(1906.65, -145.05, 129, 8.8, 2, WHITE, { ...s('Kamsons Pharmacy', 0, WHITE, '#b03a3a', 3.6), flat: 1, up: 'w2.2/1.5 w5.4/1.5 w8.6/1.5', slabs: [line(8.4, WHITE, 0.2, 0.3)], art: [['loft', 0.8, 10, 2.4]], side: [[285, 11.4, { up: 'w3/1.2@1 w8/1.2@1' }]] }),
  R(1916.1, -148.05, 128, 8.3, 2, CREAM, { ...s("Lily's Cafe", 1, '#4a3428', '#e8d8a8', 3.6, { awning: '#6a4a38' }), roof: SLATE, up: 'h1.6/1 b4.2/2.4', slabs: [line(7.9, CREAM, 0.3, 0.3)], dormers: [[3.2, 2.4]] }),
  R(1917.6, -154.45, 132, 8.5, 2, '#ece2b4', { ...s('Swallow House', 5, '#b8342f', '#f0d060', 3.6), flat: 1, up: 'b1.7/2.4 h4.2/0.95', slabs: [line(8.1, WHITE, 0.25, 0.3)] }),
  R(1921.85, -157.95, 128, 8.4, 2, CREAM, { ...s('Pamir', 5, '#3a3d42', '#d9423a', 3.6), flat: 1, up: 'h1.4/0.95 W3.9/1.7', slabs: [line(8, CREAM, 0.25, 0.3)] }),
  R(1925.95, -161.65, 129, 8.4, 2, CREAM, { ...s('Chicks', 5, '#b8342f', WHITE, 3.6), flat: 1, panel: '#d5c9ae', up: 'x1.5/0.95 h4/0.95', slabs: [line(8, CREAM, 0.25, 0.3), [2.7, 5, 0, 0.7, 0.06, '#d9803c']] }),
  R(1929.2, -165.65, 130, 8.4, 2, '#e4d8bc', { ...s('Post Office', 8, '#b8342f', '#f0d060', 3.6), flat: 1, up: 'h1.4/0.95 h3.7/0.95', slabs: [line(8, CREAM, 0.25, 0.3)] }),
  R(1932.23, -169.97, 129, 8.3, 2, '#e8e4d6', { ...s('WineMeUp', 7, WHITE, '#a8322c', 3.6, { awning: '#7a2c30' }), flat: 1, up: 'h1.3/0.95 b3.8/2.3', slabs: [line(7.9, WHITE, 0.25, 0.3)] }),
  R(1937.55, -172.35, 127, 8.3, 2, '#cfd9dc', { ...s('Nika Convenience Store', 7, '#2f7a58', WHITE, 3.6), flat: 1, up: 'b1.6/2.3 h4.2/0.95', slabs: [line(7.9, WHITE, 0.25, 0.3)] }),
  R(1940.8, -176.3, 130, 8.3, 2, CREAM, { ...s('Al-Amin Exotic Foods', 7, '#e2d2a0', '#8a3a2a', 3.6, { awning: '#b8342f' }), flat: 1, up: 'h1.2/0.95 b3.6/2.2', slabs: [line(7.9, CREAM, 0.25, 0.3)], art: [['crates', 0.5, 4.3]] }),
  // one painting over three houses
  R(1939.8, -183.65, 129, 8.2, 2, '#26282b', { ...s(undefined, 4, '#e4e4e0', '#e4e4e0', 3.5), flat: 1, frame: DARK, up: 'w1.4/0.95 w3.8/0.95', art: [['leaves', 3.7, 8.1, 1]] }),
  R(1942.83, -188.73, 128, 8.2, 2, '#26282b', { ...s('Kendrick Property Services', 4, '#e4e4e0', '#4a5058', 3.5), flat: 1, frame: DARK, up: 'w1.3/0.95 w3.6/0.95', art: [['leaves', 3.7, 8.1, 2]] }),
  R(1945.57, -191.8, 131, 8.2, 2, '#26282b', { ...s(undefined, 4, '#e4e4e0', '#e4e4e0', 3.5), flat: 1, frame: DARK, up: 'w1.5/0.95 w4.1/0.95', art: [['leaves', 3.7, 8.1, 3]] }),
  R(1951.53, -194.23, 129, 8.2, 2, '#303236', { ...s('No.13 Coffee', 1, DARK, WHITE, 3.5, { awning: DARK }), flat: 1, up: 'w3.7/1', slabs: [[1.4, 1.7, 4.6, 6.6, 0.06, '#d8d4c8'], line(7.8, '#3c3f44', 0.25, 0.3)], text: [['No.13', 1.4, 5.7, 0.42, DARK, 1.5, 0.08], ['COFFEE', 1.4, 5.1, 0.28, DARK, 1.5, 0.08]] }),
  R(1954.43, -197.9, 129, 8.1, 2, '#d6d2c6', { ...s('Boom! Bird', 5, '#2f8f94', WHITE, 3.5), flat: 1, up: 'h2.6/1.2', slabs: [line(7.7, WHITE, 0.25, 0.3)] }),
  R(1957.75, -205.8, 130, 8.1, 2, '#4a4d52', { ...s('Pelicano', 1, DARK, '#e4e2da', 3.6), flat: 1, stone: '#5a5d62', up: 'h1.8/1 h5.3/1 h8.9/1', slabs: [line(7.7, '#5a5d62', 0.25, 0.3)] }),
  R(1967, -208.4, 129, 8.2, 2, CREAM, { ...s("Black L'amour", 3, DARK, '#e0b8c8', 3.6), flat: 1, up: 'b3.6/2.3', slabs: [line(7.8, CREAM, 0.25, 0.3)] }),
  R(1966.03, -218.47, 129, 8.4, 2, '#dedbd0', { ...s('Arthur Denyer', 4, '#6a2c34', WHITE, 3.5), flat: 1, panel: '#cbc7ba', up: 'w1.5/1.2 x4/1.2 w6.5/1.2 x9/1.2', slabs: [line(7.9, WHITE, 0.3, 0.3)], side: [[39, 20.6, { ...s('Funeral Directors', 4, '#6a2c34', WHITE, 3.5), up: 'w3/1.2@1 w7/1.2@1 w12/1.2@1 w17/1.2@1' }]] }),
  // St Martin's church: the walls and roofs over its low side are drawn by hand
  R(1990.12, -250.69, 129, 6.5, 1, GOLD, { ...plain, look: 'brick', flat: 1, slabs: [line(0, '#8a8478', 0.12, 0.7), line(3.1, RED, 0.03, 0.4), line(5.9, RED, 0.06, 0.25), line(6.3, '#6f9a86', 0.3, 0.2)], art: [['martin']] }),
  R(2013.7, -281.5, 129, 6, 2, RED, { ...plain, look: 'brick', roof: SLATE, slabs: [[4.9, 2.9, 4.2, 6.6, 0.05, '#cfc4a8'], [1.4, 1.7, 1, 2.9, 0.05, '#cfc4a8'], [8.4, 1.7, 1, 2.9, 0.05, '#cfc4a8'], [4.9, 2.6, 0, 2.7, 0.08, '#cfc4a8'], line(5.6, '#cfc4a8', 0.12, 0.25)], glass: [[4.9, 2.5, 4.4, 6.4, 4, 2, '#cfc4a8', 0.07], [1.4, 1.4, 1.2, 2.7, 2, 2, '#cfc4a8', 0.07], [8.4, 1.4, 1.2, 2.7, 2, 2, '#cfc4a8', 0.07]], doors: [[4.9, '#5a3c2c']], arches: [[4.9, 2.7, 1.2, '#cfc4a8']], art: [['wagner', 4.9, 5.2, 8.6]], text: [['WAGNER HALL', 4.9, 7.1, 0.3, '#e4dcc8', 3.2, 0.12]] }),
  // the houses with the wooden front of a grill
  [2029.13, -291.67, 129, 7.7, 2, WHITE, '', { split: [
    [0, 0.33, 6.4, 2, WHITE, '', { roof: TILE, shop: { paint: '#8a5a34', ink: '#f0e0b8' }, shops: [{ name: 'Saigon Kitchen', sort: 5, paint: '#8a5a34', ink: '#f0e0b8', striped: false, awning: '#3a6a9a' }], low: 3.1, stand: [[0.5, 1, 2, 0, 2.4]], bays: WHITE }],
    [0.33, 0.64, 7.7, 2, WHITE, '', { flat: 1, store: 0, slabs: [[0.04, 0.96, 0, 3.3, 0.1, '#8a5a34'], [0, 1, 7.2, 7.5, 0.3, WHITE], [0.1, 0.9, 2.5, 3.1, 0.16, '#6a4226']], arches: [[0.5, 4.9, 1.3, WHITE]], text: [['GYROS', 0.5, 2.62, 0.4, '#f0e0b8', 0.7, 0.2]] }],
    [0.64, 1, 6.3, 2, WHITE, '', { roof: TILE, shop: { paint: DARK, ink: '#e8d8a8' }, shops: [{ name: 'Brinjals', sort: 5, paint: DARK, ink: '#e8d8a8', striped: false }], low: 3.1, glass: [[0.62, 0.8, 3.9, 5.5, 2, 2, WHITE], [0.2, 0.38, 3.9, 5.5, 2, 2, WHITE]], slabs: [[0.02, 0.16, 0, 2.4, 0.1, '#7a3438']] }],
  ] }],
  R(2038.15, -296.5, 131, 6.2, 2, WHITE, { ...s('Maslen', 4, '#6a6e74', WHITE), roof: TILE, up: 'w2/1.2' }),
  R(2041, -300, 128, 6.2, 2, WHITE, { ...s('Promille Off Licence', 7, WHITE, '#b8342f'), roof: TILE, up: 'w2.2/1.3', slabs: [[2.3, 4.2, 0, 0.7, 0.06, '#b8342f']] }),
  R(2042.2, -305.8, 129, 6.2, 2, CREAM, { ...s('AA Charcoal Grill', 5, '#4a3028', '#e8d8a8'), roof: TILE, up: 'w2.2/1.4', slabs: [[2.2, 4.2, 0, 0.7, 0.06, '#7a3438']], side: [[41, 7.9, { up: 'w2.4/1@1 w5.6/1@1' }]] }),
  R(2056.35, -318.85, 128, 6.3, 2, WHITE, { ...s('Furniture and Beds', 8, WHITE, '#2f7a58', 3.3), roof: TILE, stack: 1, up: 'b2.4/2.4 b7.4/2.4 b12.4/2.4', slabs: [[7.4, 14.6, 0, 0.6, 0.08, '#d9c04a'], [4.9, 1.8, 4.1, 5.1, 0.04, '#5f9a7a']], art: [['sofa', 4.9, 4.2]], side: [[219, 8, { up: 'w4/1@1', text: [['Hotels Lettings', 4, 5.3, 0.4, '#9aa0a0', 5]] }]] }),
  R(2062.55, -326.55, 130, 6.2, 2, WHITE, { ...DUO(s('Fillets', 5, DARK, WHITE), 3.4, 1.1) }),
  R(2065.4, -330.8, 129, 6.6, 2, PALE, { ...s('Conversions', 4, '#b9cdd6', '#3a4a5a'), flat: 1, up: 'w2.7/1.4', side: [[39, 8, { up: 'w4/1@1' }]] }),
  R(2075.7, -341.6, 129, 8, 2, '#5a6f8a', { ...s('First For Flooring', 8, '#dfe4e6', '#2f4fa0', 3.4), flat: 1, up: 'b2.6/2.6', slabs: [line(7.5, '#6f84a0', 0.3, 0.35)], side: [[219, 6.4, { ...s('First For Flooring', 8, '#dfe4e6', '#2f4fa0', 3.4), up: 'w3.2/1.2@1' }]] }),
  R(2076.27, -347.6, 129, 6.3, 2, WHITE, DUO(s('Perfect Pizza Express', 5, '#b8342f', WHITE))),
  R(2079.82, -353.98, 129, 6.3, 2, WHITE, { ...s('King & Chasemore', 4, '#3a3f7a', WHITE), roof: TILE, up: 'b2.4/2.4 b6.9/2.4' }),
  R(2087.1, -357.45, 129, 6.4, 2, '#4a5058', { ...DUO(s('Orienthai', 5, '#ece6e0', '#2f7a58'), 1.7, 4.1), slabs: [[2.5, 5, 3.1, 3.3, 0.2, '#a83248'], [2.5, 5, 0, 0.8, 0.06, DARK]], side: [[39, 8.5, { slabs: [[4.2, 6, 3.4, 6, 0.12, '#3f8f8a'], [4.2, 6.3, 3.3, 3.45, 0.16, DARK]] }]] }),
  R(2096.55, -369.25, 128, 6.3, 2, WHITE, { ...DUO(s('SJ Property Services', 4, DARK, WHITE), 1.8, 4.5), side: [[220, 9.1, { slabs: [[4.5, 8.6, 0, 3, 0.03, '#5f9fc4']], art: [['whale', 4.5, 0.9]] }]] }),
  R(2098.47, -374.97, 128, 6.3, 2, CREAM, { ...DUO(s('Liquor Hut Store', 7, '#d9803c', WHITE), 1.8, 4.5), slabs: [[2.8, 5.4, 0, 0.7, 0.06, '#5f3f7a']] }),
  R(2102.75, -378.45, 126, 4.1, 1, '#a9a4b4', { ...s('The Store', 7, '#7a7288', WHITE, 3.4, { awning: '#7a7288' }), flat: 1, art: [['crates', 0.4, 5.2]] }),
  R(2110.12, -388.46, 119, 9.3, 3, '#e4ddc8', { ...s('Panda Lounge', 1, DARK, '#e08aa8', 3.3), flat: 1, up: 'k2/1.2 k4.4/1.2 k6.6/1.2', slabs: [[2, 1.2, 5.6, 6.3, 0.05, '#7fa4bc'], [4.4, 1.2, 5.6, 6.3, 0.05, '#7fa4bc'], [6.6, 1.2, 5.6, 6.3, 0.05, '#7fa4bc'], line(8.9, WHITE, 0.2, 0.3)], side: [[122, 7.3, { ...s('D&T Nails & Beauty', 3, '#8f9496', WHITE, 3.3), up: 'k2/1.2 k5.3/1.2', slabs: [[2, 1.2, 5.6, 6.3, 0.05, '#7fa4bc'], [5.3, 1.2, 5.6, 6.3, 0.05, '#7fa4bc']] }], [34, 7.2, { up: 'k2/1.2 k5/1.2' }]] }),
  // new flats of pale brick, balconies let into their corner
  R(2118.64, -426.84, 120, 12.5, 4, '#c4b9a8', { ...plain, flat: 1, frame: DARK, up: 'K8.4/1.8@123 K11.6/1.8@123 K15/1.8@123', slabs: [[0, 0, 0, 3, 0.02, '#8f8578']], glass: [[3.6, 5.6, 0.3, 2.7, 5, 1, DARK, 0.05], [10.6, 5.6, 0.3, 2.7, 5, 1, DARK, 0.05]], doors: [[15.6, DARK]], decks: [[0.68, 0.98, 3.5, 0.9, 'steel'], [0.68, 0.98, 6.6, 0.9, 'steel'], [0.68, 0.98, 9.7, 0.9, 'steel']], side: [[214, 34.3, { up: 'K3/1.8@123 K8/1.8@123 K13/1.8@123 K18/1.8@123 K23/1.8@123 K28/1.8@123' }]] }),
  R(2124.23, -422.49, 120, 12.45, 4, '#c4b9a8', { ...plain, flat: 1 }),
  R(2129.64, -435.12, 119, 10.6, 3, PALE, { ...s('Co-op Food', 7, '#3f4a50', '#7fc4dc', 3.8), flat: 1, up: 'K2/1.5 K5/1.5 K12.6/1.5', glass: [[8.8, 1.6, 4, 10.2, 2, 6, '#6a6e74', 0.05]], slabs: [[0.3, 0.6, 0, 3.8, 0.16, RED], [7.3, 0.6, 0, 3.8, 0.16, RED], [14.2, 0.6, 0, 3.8, 0.16, RED], line(10.2, '#8f9496', 0.12, 0.35)] }),
  R(2142.45, -441.9, 119, 10.6, 3, PALE, { ...s('Papa Johns', 5, '#2f6b48', WHITE, 3.8), flat: 1, up: 'K2.4/1.5 K7.2/1.5', slabs: [[0.3, 0.6, 0, 3.8, 0.16, RED], [9.3, 0.6, 0, 3.8, 0.16, RED], line(10.2, '#8f9496', 0.12, 0.35)], side: [[31, 10.8, { ...s('Papa Johns', 5, '#2f6b48', WHITE, 3.8), up: 'K3/1.5 K7.6/1.5' }]] }),
  // from the Co-op up to the Gyratory
  R(2148.65, -460.85, 117, 7.3, 2, PALE, { ...DUO(s('Rhythm & Bikes', 8, '#3c4046', '#e0c04a', 3.4)), slabs: [line(6.9, WHITE, 0.35, 0.3)], side: [[212, 15.4, { up: 'w4/1@1 w9/1@1' }]] }),
  R(2151.05, -465.25, 116, 6.4, 2, WHITE, DUO(s('Betfred', 4, '#d9702c', WHITE))),
  R(2153.8, -470.15, 119, 6.4, 2, WHITE, { ...DUO(s('the bonus king', 4, '#2f4fa0', WHITE), 1.8, 4.5), slabs: [[2.8, 5.5, 0, 0.6, 0.06, '#b8342f']] }),
  R(2158.65, -474, 115, 6.2, 2, CREAM, { ...s("Loro's Cafe", 1, WHITE, DARK, 3.2, { awning: DARK }), attic: 2, roof: SLATE, up: 'b1.8/2.4 s4.5/0.8', art: [['deck', 0.3, 5.4, 2.2]] }),
  R(2161.52, -481.64, 120, 10, 3, '#e8e0c8', { ...s('Subway', 5, '#2f7a48', '#f0d040', 3.4), flat: 1, up: 'r3/2.8 ', slabs: [line(9.5, WHITE, 0.3, 0.3), line(6.5)], side: [[32, 11.3, { ...s('Subway', 5, '#2f7a48', '#f0d040', 3.4), up: 'w3/1 w8/1' }]] }),
  R(2167.25, -498.2, 122, 6.3, 2, CREAM, { ...DUO(s('Bocana', 5, DARK, '#d9423a')), side: [[212, 15.3, { up: 'w4/1@1 w9/1@1' }]] }),
  R(2169.7, -502.6, 112, 6.3, 2, CREAM, DUO(s('Oriental Take Away', 5, WHITE, '#b8342f'), 1.7, 3.9)),
  R(2172.6, -506.97, 117, 6.3, 2, WHITE, DUO(s('Charisma Hair Salon', 3, DARK, WHITE), 1.8, 4.6)),
  R(2175.75, -511.35, 114, 6.3, 2, WHITE, DUO(s('Alif The Barber', 3, '#d4d4ce', DARK), 1.7, 3.9)),
  R(2177.13, -516.17, 119, 6.3, 2, WHITE, DUO(s('Brighton Mini Market', 7, '#e4e8ec', '#2f4fa0'))),
  R(2178.3, -520.97, 118, 6.4, 2, '#3c3f44', { ...DUO(s('Classy Barber', 3, DARK, WHITE), 1.8, 4.4), dormers: [[2.7, 1.7, '#3c3f44']], side: [[31, 14.9, { up: 'w4/1@1 w10/1@1' }]] }),
  R(2186.03, -533.93, 114, 6.3, 2, '#e6d3c4', { ...DUO(s('Archipelagos Gyros', 5, '#7a5236', WHITE), 1.8, 4.4), side: [[211, 12.1, { art: [['disc', 9, 1.8, 1.2]], up: 'w4/1@1' }]] }),
  R(2190.35, -537.25, 117, 6.3, 2, '#e4e0d4', DUO(s('Masalla Kitchen', 5, WHITE, '#b8342f'))),
  R(2190.25, -543, 116, 6.3, 2, WHITE, { ...DUO(s('Windows', 8, '#cfdce2', '#2f4f7a')), bays: '#5a6068', slabs: [[2.5, 4.9, 0, 0.7, 0.06, '#3f6fa4']] }),
  // the stone church and the white building of 1892 beside it
  R(2182.2, -560.86, 115, 9.6, 2, '#978f7c', { ...plain, flat: 1, art: [['stone']], slabs: [line(0, '#8f8878', 0.15, 0.6), line(9.2, '#c4baa0', 0.25, 0.4)] }),
  R(2195.9, -565.15, 117, 7.6, 2, WHITE, { ...plain, flat: 1, slabs: [line(7.2, WHITE, 0.35, 0.4), line(3.4, PALE, 0.15, 0.25), [0.4, 0.6, 0, 7.4, 0.14, WHITE], [8.1, 0.6, 0, 7.4, 0.14, WHITE]], gables: [[4.25, 7.4, 1.8, WHITE, 0.2]], glass: [[3, 0.9, 4.2, 5.7, 1, 3, WHITE], [4.25, 0.9, 4.2, 6, 1, 3, WHITE], [5.5, 0.9, 4.2, 5.7, 1, 3, WHITE], [1.8, 1.5, 0.9, 2.6, 3, 3, WHITE], [6.8, 1.5, 0.9, 2.6, 3, 3, WHITE]], arches: [[3, 5.7, 0.45, WHITE], [4.25, 6, 0.45, WHITE], [5.5, 5.7, 0.45, WHITE]], doors: [[4.25, '#5a6a72']], text: [['1892', 4.25, 7.95, 0.5, '#8f8a80', 1.6, 0.25]] }),
  R(2204.1, -569.55, 115, 6.2, 2, '#7fa9c8', { ...s('Launderette', 8, '#dfe8ee', '#2f5f9a'), roof: TILE, up: 'w1.3/1 w3.4/1' }),
  R(2207.35, -573.8, 117, 6.2, 2, '#ecd2b8', { ...DUO(s('Brighton Barbers', 3, DARK, WHITE), 1.8, 4.5), slabs: [[0.3, 0.3, 0.8, 2.6, 0.14, '#c23a3e'], [5.3, 0.3, 0.8, 2.6, 0.14, '#c23a3e']] }),
  R(2211, -578.15, 117, 6.2, 2, '#cfd1d0', DUO(s('Stop N Fix', 8, '#8f9599', '#c23a3e'), 4.1, 1.2)),
  R(2215.1, -583.67, 115, 6.2, 2, WHITE, { ...s('Albion Vape & Beverage', 7, '#2f7a58', WHITE), roof: TILE, up: 'b1.6/2.2 b4.3/2.2', text: [['BRIGHTON MOTO', 1.6, 3.35, 0.24, DARK, 2.4, 0.1]] }),
  R(2216.9, -591.1, 115, 6.3, 2, '#2e3034', { ...DUO(s('Havana Burger', 5, DARK, '#d8b04a'), 1.6, 3.8), slabs: [[2.35, 4.6, 0, 0.8, 0.06, '#1d1f22']] }),
  R(2216.26, -597.86, 114, 6.2, 2, '#34456a', { ...plain, roof: TILE, up: 'b1.7/2.4@01 w4/0.9@1', doors: [[4, WHITE]], plot: [1.9, 0.8, '#34456a', null, [4]] }),
  R(2217.6, -604.82, 116, 6.6, 2, '#d8d5ca', { ...s('Ladbrokes', 4, '#b8342f', WHITE), roof: TILE, up: 'b2.6/2.4 b7.8/2.4' }),
  R(2225.4, -609.7, 115, 6.3, 2, '#3f8fd0', DUO(s("Irini's", 1, '#d4d8da', '#2f4f7a'), 1.8, 4.5)),
  R(2228.68, -615.84, 115, 6.4, 2, CREAM, { ...DUO(s('The Booze Corner', 7, '#b8342f', WHITE), 1.8, 4.5), hip: 1, side: [[65, 2.9, { ...s('The Booze Corner', 7, '#b8342f', WHITE) }], [25, 5.7, { ...s('The Booze Corner', 7, '#b8342f', WHITE), up: 'b2.8/2.4@1' }]] }),
  // ROUND THE GYRATORY. Sainsbury's: its arches, roofs and clock are drawn by hand
  R(2187.08, -672.97, 94, 10.5, 2, RED, { ...plain, look: 'brick', flat: 1, art: [['sainsbury']], text: [["Sainsbury's", 4, 9.9, 1.1, '#e8822c', 6.5, 0.75]], slabs: [line(10.1, '#c9b89a', 0.3, 0.3)] }),
  R(2247.1, -663.1, 116, 11.5, 4, '#e2dfc4', { ...plain, flat: 1, up: 'b2.6/2.6@12 b8.4/2.6@12 h2/0.9@3 h3.4/0.9@3 h7.8/0.9@3 h9.2/0.9@3 w2.4/1.6@0 w8.6/1.6@0', doors: [[4.8, '#6a4a34'], [6.4, '#6a4a34']], slabs: [line(11, WHITE, 0.4, 0.4), line(2.9)], side: [[209, 9.6, { up: 'w3/0.9@123 w6.6/0.9@123' }], [297, 11, { up: 'w2/1@123 w5.5/1@123 w9/1@123' }]] }),
  R(2239, -663.9, 298, 5.6, 2, '#d8d3bc', { ...plain, flat: 1, up: 'w1.6/0.9@01' }),
  R(2252, -672.9, 116, 11.5, 4, '#e6e0cc', { ...plain, attic: 1.8, roof: DARK, up: 'b2.6/2.6@12 b8/2.6@12 h2/0.9@3 h3.4/0.9@3 h7.4/0.9@3 h8.8/0.9@3 w2.4/1.6@0', doors: [[5, '#6a4a34']], slabs: [line(11, WHITE, 0.4, 0.4), [8.2, 5, 2.4, 3.1, 0.2, '#d9582c'], [8.2, 5, 0, 0.5, 0.1, '#d9582c']], glass: [[8.2, 4.6, 0.5, 2.4, 4, 1, WHITE, 0.08]], text: [['Hair & Cosmetics', 8.2, 2.6, 0.32, '#f4e070', 4.6, 0.24]] }),
  R(2266.35, -717.7, 296, 5.4, 1, WHITE, { ...plain, flat: 1, glass: [[6.8, 9, 0.3, 2.9, 7, 1, '#4a4f54', 0.06]], slabs: [[0, 0, 3.2, 4.3, 0.2, DARK], line(5, '#c4c8c8', 0.35, 0.5)], text: [['M&S FOOD', 6.8, 3.4, 0.6, WHITE, 6, 0.24]], art: [['garage']], side: [[206, 23.3, { slabs: [line(5, '#c4c8c8', 0.35, 0.5)] }], [26, 23.4, {}], [115, 13.5, { text: [['M&S FOOD', 6.8, 3.5, 0.6, '#3a4a3a', 6]], slabs: [line(5, '#c4c8c8', 0.35, 0.5)] }]] }),
  R(2274.68, -739.02, 103, 19, 6, '#a8a196', { ...plain, flat: 1, frame: '#6a5a4a', up: 'k2.4/1.3@12345 k6/1.3@12345 k9.6/1.3@12345 k13.2/1.3@12345', slabs: [[0, 0, 0, 3.1, 0.04, '#5a7a70'], [3.7, 0.9, 4, 18, 0.05, '#8a6f54'], [10.9, 0.9, 4, 18, 0.05, '#8a6f54'], line(18.6, '#8f8a80', 0.1, 0.4)], glass: [[4, 6, 0.2, 2.7, 4, 1, '#3f6a5a', 0.06], [12, 6, 0.2, 2.7, 4, 1, '#3f6a5a', 0.06]], text: [['VOGUE STUDIOS', 8, 3.2, 0.5, WHITE, 6]], side: [[193, 24.7, { up: 'k2.4/1.3@12345 k6.6/1.3@12345 k10.8/1.3@12345 k15/1.3@12345 k19.2/1.3@12345 k22.6/1.3@12345', slabs: [[0, 0, 0, 3.1, 0.04, '#5a7a70'], [4.5, 0.9, 4, 18, 0.05, '#8a6f54'], [12.9, 0.9, 4, 18, 0.05, '#8a6f54'], [20.9, 0.9, 4, 18, 0.05, '#8a6f54']] }], [322, 7.8, { up: 'k2/1.3@12345 k5.6/1.3@12345', slabs: [[0, 0, 0, 3.1, 0.04, '#5a7a70']] }], [336, 6.8, { up: 'k1.8/1.3@12345 k5/1.3@12345', slabs: [[0, 0, 0, 3.1, 0.04, '#5a7a70']] }], [345, 4.6, { up: 'k2.3/1.3@12345', slabs: [[0, 0, 0, 3.1, 0.04, '#5a7a70']] }], [350, 4.5, { up: 'k2.2/1.3@12345', slabs: [[0, 0, 0, 3.1, 0.04, '#5a7a70']] }], [6, 3.6, { up: 'k1.8/1.3@12345', slabs: [[0, 0, 0, 3.1, 0.04, '#5a7a70']] }], [282, 4.9, { up: 'k2.4/1.3@12345' }]] }),
  R(2284.44, -780.58, 100, 6.5, 2, GOLD, { ...plain, look: 'brick', roof: TILE, up: 'a2/1 a4.2/1 a6.4/1', slabs: [line(3.1, RED, 0.04, 0.25), line(6.1, RED, 0.12, 0.3)], side: [[99, 5.1, { up: 'a1.5/1 a3.6/1', slabs: [line(3.1, RED, 0.04, 0.25)] }], [190, 8.1, { up: 'a2/1 a4.2/1 a6.4/1', slabs: [line(3.1, RED, 0.04, 0.25)] }], [189, 6.3, { up: 'a1.6/1 a4.6/1' }], [188, 8.3, { up: 'a2/1 a6/1' }]] }),

  // EAST SIDE, from Elm Grove
  R(1940.28, -129.35, 310, 11.3, 3, RED, { ...s('fox & sons', 4, WHITE, '#b8342f', 3.6), look: 'brick', flat: 1, stone: WHITE, frame: DARK, up: 'h2/1.3 h5.3/1.3 h8.6/1.3', slabs: [line(10.8, WHITE, 0.25, 0.4), line(3.6, WHITE, 0.2, 0.3)], side: [[225, 2.5, { ...s('fox & sons', 4, WHITE, '#b8342f', 3.6), up: 'k1.2/1.2', slabs: [[0, 0, 3.6, 11.2, 0.05, WHITE]] }], [249, 2.8, { ...s(undefined, 4, WHITE, WHITE, 3.6), up: 'k1.4/1.2', slabs: [[0, 0, 3.6, 11.2, 0.05, WHITE]] }], [203, 2.6, { ...s(undefined, 4, WHITE, WHITE, 3.6), up: 'k1.3/1.2' }], [264, 2, { ...s(undefined, 4, WHITE, WHITE, 3.6), slabs: [[0, 0, 3.6, 11.2, 0.05, WHITE]] }]] }),
  R(1945.3, -138.63, 311, 11.3, 3, WHITE, { ...s('Q Estate Agents', 4, '#24443a', WHITE, 3.6), flat: 1, up: 'k1.2/1 k3.2/1 k5.2/1', slabs: [[0, 0, 6.9, 7.8, 0.04, RED], [0, 0, 10.6, 11.2, 0.06, RED]] }),
  R(1948.83, -143.73, 309, 11.3, 3, WHITE, { ...s('Thrive', 4, '#4a4e54', '#e0c84a', 3.6), flat: 1, up: 'k1.4/1 k3.9/1', slabs: [[0, 0, 6.9, 7.8, 0.04, RED], [0, 0, 10.6, 11.2, 0.06, RED]] }),
  R(1957.44, -147.16, 308, 11.3, 3, RED, { ...s('Premier', 7, '#e0c84a', '#2f4fa0', 3.6), look: 'brick', flat: 1, frame: DARK, up: 'h2/1.3 h5.8/1.3 h9.6/1.3', slabs: [line(10.8, WHITE, 0.25, 0.4)] }),
  R(1962.45, -159.2, 310, 10.2, 3, CREAM, { shop: { paint: '#d9b8c4', ink: DARK }, shops: [{ to: 0.44, name: undefined, sort: 8, paint: WHITE, ink: DARK, striped: false }, { to: 0.56, sort: 0, paint: WHITE, ink: DARK, striped: false }, { name: "Jessi's Nails & Spa", sort: 3, paint: '#d9b8c4', ink: DARK, striped: false }], low: 3.4, flat: 1, up: 'b2/2.7 b9.5/2.7 w4.6/0.9 w5.75/0.9 w6.9/0.9', slabs: [line(9.8, WHITE, 0.3, 0.35)], art: [['segment', 5.75, 5, 0.9]] }),
  [1972.2, -166.1, 309, 10, 3, '#b9bcbd', '', { split: [
    [0, 0.52, 10, 3, '#b9bcbd', '', { flat: 1, store: 0, stand: [[0.7, 1, 3, 0, 2.3]], bays: PALE, glass: [[0.12, 0.3, 4.2, 5.4, 1, 2, WHITE], [0.12, 0.3, 7.4, 8.6, 1, 2, WHITE]] }],
    [0.52, 1, 7.5, 2, '#b9bcbd', '', { flat: 1, store: 0, stand: [[0.5, 1, 2, 0, 2.4]], bays: PALE }],
  ] }],
  R(1983.85, -174.35, 312, 11.8, 3, GOLD, TALL('#8a2f35')), R(1987.4, -178.5, 310, 11.8, 3, GOLD, TALL('#3a4a6a')), R(1990.95, -182.75, 308, 11.8, 3, GOLD, TALL('#2b2d30')), R(1994.45, -187.05, 310, 11.8, 3, GOLD, TALL('#c0708a')),
  R(2000.5, -188.8, 308, 11.8, 3, CREAM, TALL('#2f6b52', CREAM)), R(2003.87, -193.1, 310, 11.8, 3, GOLD, TALL('#7a2c34')), R(2006.8, -197.63, 311, 11.8, 3, GOLD, TALL('#2f4f6a')), R(2010.2, -201.8, 308, 11.8, 3, GOLD, TALL('#5f4080')),
  R(2013.47, -205.93, 309, 11.8, 3, GOLD, TALL('#2f8a8a')), R(2016.93, -210.1, 310, 11.8, 3, GOLD, TALL('#e4e2da')), R(2020.37, -214.17, 309, 11.8, 3, GOLD, TALL('#2f6b52')), R(2024.83, -217.53, 309, 11.8, 3, GOLD, TALL('#d08aa4')),
  R(2027, -222.53, 306, 11.8, 3, GOLD, TALL('#2b2d30')), R(2030.43, -226.8, 309, 11.8, 3, GOLD, TALL('#3a3d42')), R(2033.83, -231.1, 309, 11.8, 3, GOLD, TALL('#7a2c34')), R(2037.5, -235.53, 309, 11.8, 3, GOLD, TALL('#2b2d30')), R(2041.33, -240.23, 309, 11.8, 3, GOLD, TALL('#3a4a6a')), R(2044.9, -244.5, 309, 11.8, 3, GOLD, TALL('#2f6b52')),
  R(2048.75, -265.6, 309, 4, 1, '#8f8a80', { ...plain, flat: 1, slabs: [[1.6, 2.4, 0.4, 2.8, 0.05, '#c9803c'], [4.4, 2.2, 0.5, 2.6, 0.05, '#d8d4c8'], [7, 1.8, 0.4, 2.7, 0.05, '#5f7f9a'], line(3.8, '#6a665e', 0.1, 0.2)] }),
  // a pair of grey villas, each with a bay and a pointed top
  R(2059.45, -269.95, 307, 9.4, 3, '#b4b6b4', { ...plain, roof: SLATE, stack: 1, bays: '#c4c6c4', up: 'b2/2.7@01 w5/0.9@1 a2/1.1@2', gables: [[2.2, 4, 2.4, WHITE, 0.3]], steps: [[5, 0.9, '#3a3d42']], slabs: [[5, 2.2, 3.5, 4.3, 1.1, PALE], [4.1, 0.25, 0, 3.6, 1.1, PALE], [5.9, 0.25, 0, 3.6, 1.1, PALE]], yard: [2.6, [0.2]] }),
  R(2062.3, -276.27, 310, 9.4, 3, '#a9aaa8', { ...plain, roof: SLATE, bays: '#b9bbb8', up: 'b4/2.7@01 w1.1/0.9@1 a4/1.1@2', gables: [[3.9, 4, 2.4, WHITE, 0.3]], steps: [[1.1, 0.9, '#8a7a64']], slabs: [[1.1, 2.1, 3.5, 4.3, 1.1, PALE], [0.2, 0.25, 0, 3.6, 1.1, PALE], [2.1, 0.25, 0, 3.6, 1.1, PALE]], yard: [2.6, [0.8]] }),
  ...[[2064.35, -282.05, 312, '#e6d6d2', '#3a4a6a'], [2067.9, -285.9, 313, WHITE, '#2b2d30'], [2073.03, -287.3, 312, CREAM, '#7a2c34']].map(([x, z, way, c, door]) => R(x, z, way, 11.4, 4, c, { ...plain, roof: SLATE, stack: 1, bays: c, up: 'b1.7/2.5@012 w4.2/0.85@123 w1.7/1.4@3', dormers: [[2.5, 1.6]], steps: [[4.2, 1.3, door]], slabs: [line(11, WHITE, 0.3, 0.3)], yard: [2.4, [0.16]], ...(way === 312 && z < -285 ? { side: [[45, 13.9, { up: 'w4/0.9@123 w9/0.9@123' }]] } : {}) })),
  // little houses with a bay on both floors, behind low walls
  ...[[2079.7, -297, 308, '#d8c8ac', '#3a4a6a'], [2082.77, -300.83, 309, '#e8e2d2', '#2b2d30'], [2086.2, -305.07, 309, WHITE, '#5a4030'], [2090.42, -306.96, 310, '#dc9a54', '#2f4f6a'], [2092.27, -312.47, 308, '#a4564c', WHITE], [2095.1, -315.93, 312, '#ece0b8', '#2f6b52'], [2098.57, -320.1, 307, WHITE, '#5a4030'], [2101.6, -323.33, 310, '#c4c8c8', '#7a2c34'], [2105, -327.57, 307, '#ecdca4', '#2f6fb0'], [2107.5, -331.37, 310, '#4a5468', WHITE]]
    .map(([x, z, way, c, door], i) => R(x, z, way, 6.3, 2, c, { ...plain, roof: TILE, stack: i % 2, bays: /^#(dc|a4|4a)/.test(c) ? WHITE : c, up: 'b1.6/2.3@01 w4/0.85@1', doors: [[4, door]], slabs: [line(5.9, WHITE, 0.2, 0.2)], plot: [2.3, 0.7, c, null, [4]], ...(i ? {} : { side: [[226, 12.3, { slabs: [[6, 11, 0, 3.4, 0.03, '#26282b']], art: [['robot', 6, 0.5]] }]] }) })),
  R(2110.83, -335.3, 310, 6.3, 2, WHITE, { ...DUO(s('Dental Practice', 4, WHITE, '#2f8f94')), slabs: [[1.7, 1.2, 3.3, 3.9, 0.7, '#a0604c']] }),
  R(2113.7, -338.9, 309, 6.3, 2, WHITE, { ...DUO(s('Brighton Pet Spa', 3, '#6a3f8a', WHITE)), art: [['bubbles', 3.5, 4.4]] }),
  R(2117.03, -342.93, 308, 6.3, 2, WHITE, DUO(s('Nila Vape', 7, DARK, '#8fd0d8'), 1.6, 3.9)),
  R(2118.2, -347.6, 308, 6.3, 2, WHITE, { ...s("Bhindi's", 7, '#7a2c34', '#e0d060'), roof: TILE, up: 'w1.6/1.2 w4.2/1.2' }),
  R(2121.23, -352.87, 306, 6.4, 2, WHITE, { ...s('GK Whites', 4, WHITE, '#2f6b52'), flat: 1, up: 'w2.2/1.4', side: [[57, 10, { slabs: [[0, 0, 0, 6.3, 0.03, '#4a4e54']], art: [['disc', 5, 4.6, 0.9]] }]] }),
  R(2135.69, -372.77, 304, 6.6, 2, WHITE, { ...s("St Vincent's", 8, '#2f5f9a', WHITE, 3.3), roof: SLATE, up: 'w2/1.3 w5.2/1.3 w8.4/1.3 w11.6/1.3', side: [[236, 7.5, { up: 'w3.6/1.2@1' }]] }),
  R(2144.48, -384.23, 301, 5.6, 1, '#2f4488', { shop: { paint: '#2f4488', ink: '#d8b04a' }, shops: [{ name: 'co apt', sort: 8, paint: '#2f4488', ink: '#d8b04a', striped: false }], low: 4, roof: SLATE, slabs: [line(5.2, '#24376f', 0.25, 0.35)], side: [[55, 12.6, { slabs: [[6, 8, 0.6, 3, 0.05, '#24376f']] }]] }),
  R(2163.64, -409.16, 298, 7, 2, '#3f8a9a', { ...plain, roof: SLATE, stack: 1, up: 'w1.8/1.1@1 w4.8/1.1@1 w7.6/1.1@1 w10.4/1.1@1 w13.3/1.1@1 a1.8/1.5@0 a4.8/1.5@0 a10.4/1.5@0 a13.3/1.5@0', doors: [[7.6, '#c4c84a']], arches: [[7.6, 2.5, 0.8, WHITE]], slabs: [[7.6, 2.2, 0, 2.6, 0.5, WHITE], [7.6, 6.4, 7.1, 8.3, 0.1, WHITE], line(3.3, WHITE), line(6.7, WHITE, 0.25, 0.25)], text: [['LEWES ROAD INN', 7.6, 7.4, 0.55, '#24525c', 6, 0.14]], art: [['baskets', 3.3, 9, 12]], hedge: [[3, 5, 3.4, 0.7, 1.2], [12, 5, 3.4, 0.7, 1.2]], side: [[294, 2, {}], [209, 5, { up: 'w2.5/1' }], [231, 6.7, { up: 'w3.3/1.2' }]] }),
  R(2167.05, -423.78, 303, 9.5, 3, '#b4b8bc', { ...s('cubitt & west', 4, '#2f4fa0', WHITE, 3.4), roof: SLATE, up: 'b2.4/2.6', slabs: [line(9.1, WHITE, 0.25, 0.3)], side: [[26, 8.7, { up: 'w2.4/0.9 w6/0.9' }]] }),
  R(2176.67, -437.97, 297, 9.8, 3, WHITE, { ...TRIO(s('Co-operative Funeralcare', 4, '#5f4a7a', WHITE, 3.4)), side: [[207, 12.3, { up: 'w4/0.9 w8.6/0.9' }]] }),
  R(2182.28, -441.14, 297, 9.8, 3, WHITE, { ...plain, roof: SLATE, stack: 1, up: 'b1.8/2.6@01 w4.6/0.9@1 h1.5/0.9@2 h4.3/0.9@2', doors: [[4.6, '#3a4a6a']], slabs: [line(9.4, WHITE, 0.25, 0.3)], plot: [2.2, 0.8, WHITE, null, [4.6]] }),
  R(2182.47, -447.33, 297, 9.8, 3, CREAM, TRIO(s('Creative Nails', 3, '#8f9599', WHITE, 3.4))),
  R(2184.07, -452.7, 297, 9.8, 3, '#b9bcbd', TRIO(s('Neil Sutherland', 4, '#3a3d42', WHITE, 3.4))),
  R(2185.9, -458.05, 297, 9.8, 3, PALE, { ...TRIO(s(undefined, 9, '#2f3f6a', WHITE, 3.4)) }),
  R(2190.95, -461.55, 297, 9.8, 3, WHITE, { ...TRIO(s("Tuntun's Cafe", 1, '#2f7a58', WHITE, 3.4)) }),
  R(2193.4, -466.5, 296, 9.8, 3, '#c9cccc', TRIO(s('Mas Haircut', 3, WHITE, DARK, 3.4))),
  R(2193.85, -472.35, 297, 10.6, 3, CREAM, { ...TRIO(s('Mojo Coffee Kitchen & Tap', 1, '#8a8478', WHITE, 3.5)), slabs: [line(10.2, WHITE, 0.3, 0.3), [2.7, 5.2, 0, 0.8, 0.06, DARK]], side: [[27, 13.9, { up: 'w3/0.9 w8/0.9', slabs: [[2.5, 4.4, 0.4, 2.8, 0.06, DARK]] }]] }),
  R(2202.4, -486.27, 296, 10.2, 3, '#b9b4c4', { ...TRIO(s('Kawani Vape', 7, DARK, '#e0d04a', 3.4)), side: [[205, 14.4, { up: 'w4/0.9 w9.6/0.9' }]] }),
  R(2205.8, -490.5, 295, 10.2, 3, WHITE, { ...TRIO(s("Clark's Meat & Poultry", 7, DARK, WHITE, 3.4, { awning: WHITE })), slabs: [line(9.8, WHITE, 0.25, 0.3), [3.1, 5.9, 3.25, 3.45, 0.2, '#e0b83c']] }),
  R(2208.4, -495.85, 297, 10.2, 3, RED, { ...TRIO(s('S.E. Skinner & Sons', 8, '#3fa4a4', WHITE, 3.4)), look: 'brick', side: [[26, 17.5, { up: 'w4/0.9 w12/0.9' }]] }),
  R(2219.85, -511.77, 294, 7.4, 2, WHITE, { ...s('Tech World', 8, DARK, '#d9423a', 3.4), flat: 1, up: 'b2.4/2.6', slabs: [line(7, WHITE, 0.2, 0.3)], side: [[203, 18.5, { up: 'w4/1@1 w10/1@1' }]] }),
  R(2220.35, -518.67, 292, 6.6, 2, WHITE, { ...s('M&A Convenience Store', 7, '#b8342f', WHITE, 3.3), roof: TILE, up: 'b2.5/2.4 b7.5/2.4', dormers: [[2.5, 1.7], [7.5, 1.7]], side: [[23, 13.1, { up: 'w6/1@1' }]] }),
  R(2233.17, -534.4, 297, 6.5, 2, '#d3d6d6', { ...DUO(s('Bedzz Are Us', 8, WHITE, '#2f6fb0', 3.3)), side: [[205, 22.4, { slabs: [[7, 6.2, 2.6, 5.6, 0.12, '#4a9a5a'], [7, 6.5, 2.5, 2.65, 0.16, DARK]] }]] }),
  R(2228.1, -539.7, 296, 6.5, 2, '#d3d6d6', DUO(s('Bedzz Are Us', 8, WHITE, '#2f6fb0', 3.3), 1.8, 4.4)),
  R(2230.3, -544.35, 295, 6.5, 2, WHITE, DUO(s('Black Rain', 1, DARK, WHITE, 3.3), 1.6, 3.8)),
  R(2241.45, -551.55, 296, 6.5, 2, WHITE, { shop: { paint: '#b8342f', ink: WHITE }, shops: [{ to: 0.48, name: 'Pizza Hut Delivery', sort: 5, paint: '#b8342f', ink: WHITE, striped: false }, { name: 'John Hilton', sort: 4, paint: '#a83a34', ink: WHITE, striped: false }], low: 3.3, roof: TILE, up: 'w2/1.2 w5/1.2 w8/1.2 w11/1.2 w14/1.2 w16.2/1', dormers: [[2, 1.2], [4.8, 1.2], [7.5, 1.2], [10.3, 1.2], [13, 1.2], [15.6, 1.2]] }),
  // the big villa that is a community house
  R(2249.7, -562.26, 294, 9.2, 2, CREAM, { ...plain, roof: SLATE, stack: 1, bays: CREAM, up: 'b2/2.9@01 b7.7/2.9@01 w4.85/1.1@1', slabs: [line(4.4, WHITE), line(8.8, WHITE, 0.35, 0.3)], gables: [[1.9, 3.2, 2.7, WHITE, 0.4], [4.85, 2.3, 1.9, WHITE, 0.3], [7.8, 3.2, 2.7, WHITE, 0.4]], steps: [[4.85, 0.7, WHITE]], plot: [4.2, 0.9, '#b9ad94', null, [4.85]], hedge: [[2, 3, 3.4, 0.8, 1.2]] }),
  R(2243.4, -574, 296, 6.5, 2, CREAM, { ...plain, roof: TILE, bays: CREAM, up: 'r1.7/2.6@01 g4/0.9@1', doors: [[4, '#a8322c']], decks: [[0.4, 0.94, 3.5, 1.2, 'iron']], plot: [2.6, 0.8, CREAM, null, [4]] }),
  R(2245.6, -578.6, 296, 7, 2, '#4a8a96', { ...s('Pavilion Properties', 4, '#4a8a96', WHITE, 3.4), flat: 1, up: 'w1.4/1 w3.7/1', slabs: [line(6.6, '#5f9ca8', 0.2, 0.3)] }),
  R(2247.75, -583, 295, 7, 2, '#4a8a96', { ...s('Pavilion Properties', 4, '#4a8a96', WHITE, 3.4), flat: 1, up: 'w1.3/1 w3.4/1', slabs: [line(6.6, '#5f9ca8', 0.2, 0.3)] }),
  R(2249.9, -587.4, 296, 6.8, 2, WHITE, { ...s('Brighton Electrical', 8, DARK, WHITE, 3.4), flat: 1, up: 'w1.4/1 w3.7/1' }),
  R(2255.5, -590.83, 295, 6.8, 2, WHITE, { ...DUO(s('Daratic World Mart', 7, '#d8dcd4', '#2f6b52', 3.4)) }),
  R(2254.55, -596.7, 295, 6.8, 2, CREAM, { ...DUO(s('Dragon Chinese Food Specialists', 7, '#5a6a80', WHITE, 3.4)) }),
  R(2254.93, -601.73, 293, 6.8, 2, '#4a4038', { ...s('Property Management & Student Lets', 4, WHITE, '#b8342f', 3.4), roof: TILE, up: 'w2.5/1.6', slabs: [[2.5, 4.8, 0, 0.6, 0.06, '#b8342f']], side: [[26, 10.5, { up: 'w5/1@1' }]] }),
  R(2270.9, -618.55, 295, 6.5, 2, '#b5523c', { ...plain, flat: 1, up: 'w2.4/1.3@1 w6.7/1.3@1 w11/1.3@1', slabs: [[3.4, 5.2, 0, 2.9, 0.06, '#9a9ea0'], [10, 5.2, 0, 2.9, 0.06, '#9a9ea0'], line(3.1, '#d98a4a', 0.2, 0.5)], side: [[205, 20.2, { up: 'w4/1.3@1 w10/1.3@1 w16/1.3@1' }]] }),
  R(2285.53, -650.63, 288, 7.3, 2, '#e8c83a', { shop: { paint: '#24503e', ink: '#e8d8a0' }, shops: [{ name: 'The Gladstone', sort: 6, paint: '#24503e', ink: '#e8d8a0', striped: false }], low: 3.7, flat: 1, bays: '#e8c83a', up: 'b2.4/2.6 w6/1.1 b9.6/2.6', slabs: [line(6.9, '#24503e', 0.25, 0.3)], art: [['baskets', 1.5, 6, 10.5]] }),
  R(2287.85, -661.05, 288, 6.2, 2, '#dfe1e0', { ...plain, roof: TILE, text: [['Kwik Fit plus', 7, 4.6, 0.7, WHITE, 6, 0.16]], slabs: [[0, 0, 4.3, 5.5, 0.12, '#2f4fa0'], [3.5, 4.6, 0, 3.6, 0.05, '#4a4f54'], [9.5, 4.6, 0, 3.6, 0.05, '#4a4f54']] }),
  // new flats
  R(2303.45, -689.95, 289, 12.5, 4, '#c0ab88', { ...plain, flat: 1, frame: DARK, up: 'K2/1.7 K5.4/1.7 K8.8/1.7 K12.2/1.7 K15.6/1.7 K19/1.7', slabs: [[3.7, 0.9, 3.4, 12, 0.05, '#c9a24a'], [10.5, 0.9, 3.4, 12, 0.05, '#c9a24a'], [17.3, 0.9, 3.4, 12, 0.05, '#c9a24a'], line(12.1, '#8f8a80', 0.1, 0.4)], side: [[197, 18.2, { up: 'K3/1.7 K8/1.7 K13/1.7' }]] }),
  R(2321.47, -720.8, 286, 12.5, 4, WHITE, { ...plain, flat: 1, frame: '#8f9599', up: 'K1.6/2@123 K6/1.8@123 K9.8/2@123', slabs: [[0, 0, 0, 3.1, 0.04, '#6a4a40'], line(12.1, '#a9adb0', 0.1, 0.4)], glass: [[6, 8, 0.3, 2.7, 6, 1, DARK, 0.06]], text: [['SAWMILLS', 6, 3.2, 0.4, '#5a5e64', 5]], side: [[14, 28, { up: 'K3/1.8@123 K9/1.8@123 K15/1.8@123 K21/1.8@123 K26/1.4@123', slabs: [[0, 0, 0, 3.1, 0.04, '#6a4a40']] }]] }),
  R(2323.9, -746.23, 296, 6.8, 2, CREAM, { ...s(undefined, 9, '#d8d4c8', DARK, 3.4), flat: 1, up: 'w2/1.2 w6/1.2 w10/1.2', slabs: [line(6.4, WHITE, 0.2, 0.3)], side: [[3, 13.4, { ...s(undefined, 9, '#d8d4c8', DARK, 3.4), up: 'w3/1.2 w7/1.2 w11/1.2' }], [191, 18.5, { up: 'w5/1.2@1 w12/1.2@1' }]] }),
  // The Bear: brick over a grey ground floor, with black and white gables
  R(2330.97, -767.12, 298, 7.6, 2, RED, { ...plain, look: 'brick', roof: TILE, stack: 1, quoins: 1, up: 'w2.4/1.8@1 w8/1.8@1 a2.4/1.8@0 a8/1.8@0', slabs: [[0, 0, 0, 3.5, 0.03, '#8f959a'], line(3.5, WHITE, 0.2, 0.25)], gables: [[2.4, 4.2, 2.6, DARK, 0.4, WHITE], [8, 4.2, 2.6, DARK, 0.4, WHITE]], doors: [[5.2, '#2b2d30']], text: [['THE BEAR', 5.2, 3, 0.36, WHITE, 3.4]], side: [[207, 5.6, { up: 'w2.8/1.6@1 a2.8/1.6@0', slabs: [[0, 0, 0, 3.5, 0.03, '#8f959a'], line(3.5, WHITE, 0.2, 0.25)] }], [181, 13.4, { up: 'w3/1.6@1 w9/1.6@1 a3/1.6@0 a9/1.6@0', slabs: [[0, 0, 0, 3.5, 0.03, '#8f959a'], line(3.5, WHITE, 0.2, 0.25)] }], [243, 6.1, { up: 'w3/1.6@1', slabs: [[0, 0, 0, 3.5, 0.03, '#8f959a']] }]] }),
  R(2343.07, -782.4, 294, 13, 5, '#cdb8bc', { ...plain, flat: 1, up: 'K2/1.7@1234 K10.8/1.7@1234', slabs: [[6.4, 4, 0, 11, 0.06, '#a0764e'], line(10.6, '#e4dcdc', 0.12, 0.3)], decks: [[0.02, 0.32, 3, 1, 'steel'], [0.02, 0.32, 5.6, 1, 'steel'], [0.02, 0.32, 8.2, 1, 'steel'], [0.68, 0.98, 3, 1, 'steel'], [0.68, 0.98, 5.6, 1, 'steel'], [0.68, 0.98, 8.2, 1, 'steel']], glass: [[6.4, 2.4, 0.2, 2.6, 2, 1, DARK, 0.08]] }),
  R(2350.6, -806.8, 298, 8.5, 3, '#3f78b4', { ...plain, flat: 1, slabs: [[17.2, 5, 0, 8.4, 0.4, '#a0764e'], line(8.1, '#d8dcde', 0.15, 0.35)], glass: [[17.2, 4.4, 0.3, 7.6, 4, 5, DARK, 0.44], ...[[2, 1.2, 5.6], [4.6, 0.9, 3.4], [6, 1.4, 6], [8.4, 1, 1.2], [10, 1.2, 4.2], [12.4, 0.9, 6.2], [13, 1.4, 2], [21.4, 1.2, 5.4], [23, 0.9, 3], [25.4, 1.3, 4.6], [27, 1, 1.4], [29, 1.2, 5.6], [31, 1, 3.6], [32.8, 1.1, 5.6]].map(([m, w, y]) => [m, w, y, r3(y + 1.1), 1, 1, WHITE])], text: [['Brighton & Hove', 25.4, 7.3, 0.55, WHITE, 8]] }),
];
// small buildings on the map that are really bus shelters: glass ones stand there now (lewesstreet.js)
const SHEDS = [[1966.4, -176.4], [2322, -823.4], [2335.2, -796.6]];
export function lewesRoad(C) {
  const u = 1 / C.unit, left = place(C, LEWES, SWEPT, [1840, 2420, -880, -90]);
  for (let b = 0; b < C.buildLen.length; b++) if (SHEDS.some(q => Math.hypot(C.buildPts[C.buildAt[b] * 2] * u - q[0], C.buildPts[C.buildAt[b] * 2 + 1] * u - q[1]) < 0.3)) C.byHand.add(b), (C.buildLook[b] |= 16);
  return left;
}
