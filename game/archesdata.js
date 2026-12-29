// The shops, bars and doors in the face of the sea wall, from the i360 to the pier, read from photographs of June 2019 and September 2025.
// Where the wall itself runs, and how high it is, comes from seawalldata.js. arches.js draws them. No drawing in this file.
const WHITE = '#f1efe8', CREAM = '#ece2c2', STONE = '#8f8a80', DARK = '#33373b', BLACK = '#1d1f22', NAVY = '#1f2d45', MINT = '#b9e2cf', TEAL = '#2f8fa8', RED = '#b8322c', BLUE = '#2a63b8', GREEN = '#2f7d55';
// each: x of its middle, how wide, what fills it (a picture in arches.js), and the rest. rim: the stone round it. paint: colour of what fills it.
// sign, board, ink: the words, on what, in which colour. awning. high: its top, if lower than usual. out: how far in front of the wall, for what is
// under a ramp (4.8) or under stairs (2.81). flat: a square opening instead of a round one
const row = (x0, x1, n, w, fill, o) => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), w, fill, o]);
const ramp = o => ({ out: 4.8, ...o }), stairs = o => ({ out: 2.81, ...o });
export const ARCHES = [
  // the long row of white doors beside the i360
  ...row(471, 538, 21, 2, 'door', { rim: WHITE, high: 2.9 }),
  // under the first two ramps
  [571.5, 3.2, 'shop', ramp({ rim: WHITE, paint: '#f0a9b8', sign: 'Café', board: '#d85f80' })], [577.5, 4, 'doors', ramp({ rim: WHITE })], [583, 4.2, 'shutter', ramp({ rim: WHITE, paint: '#3f78c4' })], [588.7, 4.2, 'doors', ramp({ rim: WHITE })],
  [595.5, 4.2, 'doors', ramp({ rim: WHITE })], [601.5, 4, 'shutter', ramp({ rim: STONE, paint: '#aeb4b8' })], [607.2, 3.4, 'doors', ramp({ rim: STONE, paint: '#cfd3d2' })],
  [650, 4.2, 'doors', { rim: WHITE, paint: CREAM, sign: 'Brighton Sailing Club', board: WHITE, ink: NAVY }],
  // under the double stairs
  ...row(659.2, 665.6, 3, 2.1, 'door', stairs({ rim: WHITE, high: 2.6 })), [670.5, 4, 'shop', stairs({ rim: WHITE, paint: WHITE, high: 3.6, sign: 'World Famous Pump Room', board: RED, awning: RED, flat: 1 })], [676.5, 2.4, 'shop', stairs({ rim: WHITE, paint: WHITE, high: 2.6 })],
  [699.4, 1.8, 'door', { rim: WHITE, high: 3 }], [703.5, 4.3, 'shutter', { rim: '#55585c', paint: BLUE, sign: 'Beach Bar', board: '#e9c23c', ink: NAVY }], [708.7, 4.3, 'shutter', { rim: '#55585c', paint: '#a8483a', sign: 'Rock & Roll', board: DARK }],
  [713.9, 4.3, 'shop', { rim: '#55585c', paint: DARK, sign: 'Brighton Music Hall', board: BLACK, ink: '#e8c15a' }], [719.1, 4.3, 'bar', { rim: '#55585c', sign: 'Winter Warmer Bar', board: RED, awning: '#a02c28' }], [724.4, 4.3, 'shop', { rim: '#55585c', paint: '#d8d4c8', sign: 'Café', board: '#2f6b5c' }], [729.7, 4.3, 'glass', { rim: '#55585c' }], [735, 4.3, 'bar', { rim: '#55585c' }],
  [747.5, 1.6, 'door', stairs({ rim: '#55585c', high: 2.3 })],
  // from the lifeguards to Shelter Hall
  [761.4, 3.2, 'doors', { rim: CREAM, paint: CREAM, sign: 'Lifeguards', board: CREAM, ink: '#6b5a3a' }], [765, 4.4, 'shop', { rim: '#24483a', paint: '#24483a', sign: 'Riddle & Finns', board: '#1f3f33', ink: '#e2d4a2' }], [770.4, 4.4, 'office', { rim: CREAM, paint: CREAM }], [775.8, 4.4, 'office', { rim: CREAM, paint: CREAM, sign: 'Seafront Office', board: WHITE, ink: '#2f8b84' }],
  [781, 4.2, 'shop', { rim: WHITE, paint: WHITE, sign: 'Ice Cream', board: WHITE, ink: RED, awning: RED }], [785.9, 4.2, 'bar', { rim: WHITE, sign: 'The Copper Clam', board: BLACK, ink: '#e0a878' }], [790.8, 4.2, 'bar', { rim: WHITE, sign: 'The Copper Clam', board: BLACK, ink: '#e0a878' }],
  [795.8, 4.3, 'shop', { rim: WHITE, paint: WHITE, sign: 'Beadazzled', board: WHITE, ink: '#b83c94', awning: BLUE }], [800.9, 4.2, 'shop', { rim: WHITE, paint: DARK, sign: 'Fish & Chips', board: BLACK }], [806, 4.2, 'doors', { rim: WHITE }], [811.1, 4.2, 'glass', { rim: STONE }],
  // from Shelter Hall to the brick block
  [868, 4, 'bar', { rim: '#d9b52c', sign: 'Fortune of War', board: BLACK, ink: '#e8c53c' }], [872.6, 4, 'bar', { rim: '#d9b52c' }], [877.4, 4.4, 'shop', { rim: BLUE, paint: WHITE, sign: 'Fish & Chips', board: BLUE, awning: BLUE }], [882.4, 4.3, 'glass', { rim: WHITE, sign: 'Tempest Inn', board: '#5a3328', ink: '#efe6d2' }],
  [892.6, 3, 'bar', stairs({ rim: STONE, high: 3.4 })], [898.3, 3.4, 'glass', { rim: STONE }], [903.4, 4.2, 'shop', { rim: WHITE, paint: WHITE, sign: 'Lazy Fin', board: '#e6e3da', ink: DARK, awning: WHITE }],
  [908, 4, 'bar', { rim: NAVY, sign: 'Atelier', board: NAVY, ink: '#ecdcc0', awning: '#58c3cf' }], [912.4, 4, 'bar', { rim: NAVY, sign: 'Atelier', board: NAVY, ink: '#ecdcc0', awning: '#58c3cf' }], [916.8, 4, 'bar', { rim: NAVY }],
  [921.4, 4.2, 'doors', { rim: DARK, sign: 'Painting Studio', board: WHITE, ink: '#8a8a84' }], [926.2, 4.2, 'shop', { rim: TEAL, paint: WHITE, sign: 'The Open Studios', board: TEAL }], [931, 4.2, 'shop', { rim: WHITE, paint: DARK, sign: 'Pottery & Prints', board: BLACK }],
  [937.2, 5, 'doors', { rim: WHITE }], [943.7, 5, 'doors', { rim: WHITE }], ...[['', 950.3], ['Coalition', 956.9], ['', 963.5]].map(([sign, x]) => [x, 5.4, 'club', { rim: WHITE, ...(sign && { sign, board: NAVY }) }]),
  // behind the long ramps: what stands on the lower level first, then the tops of dark arches above the ramp
  [990.2, 4.6, 'shop', { rim: WHITE, paint: '#8a6a4c', sign: 'Water Sports', board: '#6a4c34' }], [995.6, 4.6, 'bar', { rim: WHITE, sign: 'The Buccaneer', board: BLACK, ink: '#e8c53c' }], [1001.2, 4.6, 'shutter', { rim: DARK, paint: '#3a3d40' }], [1006.8, 4.6, 'bar', { rim: DARK, sign: 'The Arch', board: BLACK }],
  ...row(1012.4, 1029.2, 4, 4.6, 'shutter', { rim: DARK, paint: '#3a3d40' }), ...row(1089.5, 1099.6, 2, 6.6, 'glass', { rim: '#4a4d50' }), [1110.6, 7, 'shutter', { rim: '#3a3c3f', paint: '#2c2e31', sign: 'Shooshh', board: BLACK }],
  // the front of the ramps: deckchairs, workshops and the Fishing Museum
  [1019.5, 3.2, 'lattice', ramp({ rim: STONE })], [1024.2, 3.6, 'shop', ramp({ rim: STONE, paint: CREAM, sign: 'Smokehouse', board: '#c9ccc4', ink: DARK })], [1029.8, 4.2, 'lattice', ramp({ rim: STONE })], [1035.8, 4.6, 'lattice', ramp({ rim: STONE })],
  [1042.9, 6, 'museum', ramp({ rim: STONE })], [1050.4, 6, 'museum', ramp({ rim: STONE, sign: 'Fishing Museum', board: RED, ink: '#f4e8c8' })], [1057.9, 6, 'museum', ramp({ rim: STONE })], [1065.2, 4.8, 'lattice', ramp({ rim: STONE })], [1071.4, 4.2, 'lattice', ramp({ rim: STONE })], [1077.2, 3.6, 'lattice', ramp({ rim: STONE })], [1082.4, 2.8, 'door', ramp({ rim: STONE, paint: CREAM })],
  [1121.5, 5, 'club', { rim: '#4b5570', flat: 1, high: 3.4 }], [1127.6, 5, 'club', { rim: '#4b5570', flat: 1, high: 3.4, sign: 'Horizon', board: NAVY, ink: '#8fd4ea' }], [1133.7, 5, 'club', { rim: '#4b5570', flat: 1, high: 3.4 }],
  // carousels, ice cream and the artists
  [1157.4, 4.4, 'shop', { rim: '#e3dfb6', paint: GREEN, sign: 'Ice Cream', board: GREEN, awning: '#2f9a78' }], [1162.2, 3.8, 'shop', { rim: '#e3dfb6', paint: CREAM, sign: 'Carousels', board: GREEN, ink: '#f0d873' }], [1167.4, 3.2, 'bar', stairs({ rim: '#e3dfb6', high: 3.4, sign: 'Lounge Bar', board: GREEN, ink: '#f0d873' })], [1172, 2.8, 'bar', stairs({ rim: '#e3dfb6', sign: 'Old Time Amusements', board: GREEN, ink: '#f0d873' })],
  [1187, 3.8, 'shop', { rim: WHITE, paint: CREAM, sign: 'Café', board: '#d9d0b4', ink: DARK, awning: '#e6dcc0' }], [1191.7, 4, 'glass', { rim: WHITE, sign: '229 Studio', board: NAVY }], [1196.4, 4, 'doors', { rim: WHITE }], [1201.1, 4, 'art', { rim: WHITE }],
];
// stretches of the wall that are painted: from, to, colour, how far in front of the wall, and how high (all of it if not given)
export const PAINTED = [[757.2, 762.2, WHITE], [762.4, 767.6, '#2c5244'], [767.8, 778.4, WHITE], [793.4, 803.4, '#3a3d40'], [865.6, 875, BLACK], [875.1, 879.8, WHITE], [900.9, 905.8, WHITE], [905.9, 919, MINT], [923.8, 928.6, WHITE], [928.7, 933.4, WHITE], [934.4, 966.6, WHITE, 0.03, 1.4], [1118, 1137, NAVY], [1155, 1168.6, '#a04434']];
// under the rising road: white columns with the shops of painters behind them. x of the columns
export const COLUMNS = Array.from({ length: 6 }, (_, i) => 1205 + i * 5.1);
// small buildings against the wall: from, to, how far out, how high, colour, sign
export const KIOSKS = [[688, 697.4, 3.4, 3, '#ecd65c', 'Ice Cream & Doughnuts', '#e06a8c']];
// parasols with a table: x, how far out, colour. Boats: x, how far out, colours
export const TABLES = [['#a8322c', 666, 8], ['#a8322c', 673, 9], ['#24483a', 762.5, 5.5], ['#24483a', 767.5, 6.5], ['#3a3d40', 784.5, 6], ['#3a3d40', 789.5, 7.5], ['#3a3d40', 794, 6], ['#3a3d40', 866, 9], ['#3a3d40', 871, 11], ['#2f5f9a', 879, 9], ['#3a3d40', 884, 7], ['#e8e4d8', 905, 8.5], ['#e8e4d8', 992, 8], ['#e8e4d8', 997, 9.5], ['#e8e4d8', 1158, 6], ['#e8e4d8', 1163, 7], ['#2f7d55', 1167, 9]].map(([c, x, o]) => [x, o, c]);
export const BOATS = [[1039, 11.5, '#eeece4', '#8c2f2a'], [1061, 11, '#b8783a', '#2f6a8c'], [1073, 11.5, '#d8802c', '#2a4a78']];
// Shelter Hall: eight sides over the lower promenade, brick below and a pavilion above. Its outline is on the map
export const HALL = { at: [839.3, 1188.6], first: [859.2, 1191], n: 14 };

// the old shelters with benches on the upper promenade. The first corner of each on the map
export const SHELTERS = [[587.4, 1093.2], [675, 1118.2], [1046.2, 1221]];
// this shed of the map is one of the arches
const INSIDE = [1187, 1276.4];
export const FACE = [464.9, 1250]; // from here to here arches.js draws the brick of the wall too

export function arches(C) {
  if (!C.shore) return;
  const u = 1 / C.unit, w = C.shore.wall.kings, spot = (x, o) => { const q = w.at(w.byX(x), o); return [q[0], q[2]]; };
  for (let b = 0, i = 0; b < C.buildLen.length; i += C.buildLen[b++]) if (C.buildLen[b] === HALL.n && Math.hypot(C.buildPts[i * 2] * u - HALL.first[0], C.buildPts[i * 2 + 1] * u - HALL.first[1]) < 0.5) C.byHand.add(b), (C.hall = b);
  C.shelters = [];
  for (let b = 0, i = 0; b < C.buildLen.length; i += C.buildLen[b++]) {
    const x = C.buildPts[i * 2] * u, z = C.buildPts[i * 2 + 1] * u, near = q => Math.hypot(x - q[0], z - q[1]) < 0.5;
    if (SHELTERS.some(near)) C.byHand.add(b), C.shelters.push(Array.from({ length: 4 }, (_, k) => [C.buildPts[(i + k) * 2] * u, C.buildPts[(i + k) * 2 + 1] * u]));
    if (near(INSIDE)) C.byHand.add(b), (C.buildLook[b] |= 16);
    // huts and kiosks on the beach are sheds, not houses with chimneys
    if (x > FACE[0] && x < 1300 && z > 1080 && C.buildLen[b] < 12 && !C.byHand.has(b) && C.looks[C.buildLook[b] & 15] === 'terrace' && w.find(x, z)?.out > 15) C.buildLook[b] = (C.buildLook[b] & ~15) | C.looks.indexOf('shed');
  }
  w.front(w.byX(FACE[0]), w.byX(FACE[1]));
  for (const [x, o] of TABLES) { const q = spot(x, o); C.shore.stop(...q, ...q, 0.45); }
  for (const [x, o] of BOATS) C.shore.stop(...spot(x - 3, o), ...spot(x + 3, o), 0.9);
  for (const [a, b, o] of KIOSKS) C.shore.stop(...spot(a, o), ...spot(b, o)), C.shore.stop(...spot(a, 0), ...spot(a, o)), C.shore.stop(...spot(b, 0), ...spot(b, o));
}
