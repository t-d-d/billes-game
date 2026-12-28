// Every wall in the city is made of squares, one window wide and one floor high, from one sheet of 8 by 8 pictures.
// Close to, photographs of brick and plaster lie over it, and behind the glass there is a room, worked out for each dot.
// Which picture goes where is worked out for each dot on the screen, so a wall is only two triangles however many windows it has.
import * as THREE from 'three';
import { GRIT } from './ground.js';

const N = 256;
// columns of the first five rows: a street's kind of house. Rows: 0 door, 1 ground floor window, 2 first floor, 3 floors above, 4 top floor
export const STYLE = { regency: 0, terrace: 1, brick: 2, suburb: 3, flats: 4, back: 5, works: 6, pavilion: 7 };
// what a wall is, besides houses: a number for the shader
export const PLAIN = 0, SHOP = 1, SINGLE = 2; // SINGLE: one picture all over, column in the first number, row in the second
export const CELL = { shop: [0, 5], bow: [0, 6], bay: [2, 6], suburbBay: [4, 6], tallBay: [6, 6], blank: [0, 7], hut: [1, 7], church: [2, 7], garage: [3, 7], brickwork: [4, 7], tiles: [5, 7], glass: [6, 7], arches: [7, 7] };

function sheets() {
  const pair = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = N * 8; return c.getContext('2d', { willReadFrequently: true }); }), [A, B] = pair;
  // second sheet: 255 takes the wall's colour, 100 keeps its own colour, 170 is brick, 0 is a door, painted differently at each house, 60 is glass
  B.fillStyle = '#fff';
  B.fillRect(0, 0, N * 8, N * 8);
  A.fillStyle = '#f2f0ec';
  A.fillRect(0, 0, N * 8, N * 8);
  let r = 17;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const cell = (c, w, f) => {
    for (const g of pair) { g.save(); g.beginPath(); g.rect(c * N, w * N, N, N); g.clip(); g.translate(c * N, w * N); }
    const box = (color, x, y, a, b, kind = 100) => { A.fillStyle = color; A.fillRect(x, y, a, b); if (kind !== null) (B.fillStyle = `rgb(${kind},${kind},${kind})`), B.fillRect(x, y, a, b); };
    const path = (color, p, kind = 100) => { for (const g of pair) { g.beginPath(); p(g); } A.fillStyle = color; A.fill(); if (kind !== null) (B.fillStyle = `rgb(${kind},${kind},${kind})`), B.fill(); };
    const shade = (x, y, a, b, k = 0.25) => box(`rgba(20,16,12,${k})`, x, y, a, b, null);
    const light = (x, y, a, b, k = 0.5) => box(`rgba(255,255,255,${k})`, x, y, a, b, null);
    const glass = (x, y, a, b) => {
      const g = A.createLinearGradient(0, y, 0, y + b);
      g.addColorStop(0, '#2c363d');
      g.addColorStop(1, '#0e1215');
      A.fillStyle = g;
      A.fillRect(x, y, a, b);
      // set back in the wall: the sun leaves the top and one side in shadow
      const t = Math.min(16, b * 0.16), u = Math.min(9, a * 0.12);
      for (let i = 0; i < 4; i++) (A.fillStyle = 'rgba(3,4,6,.22)'), A.fillRect(x, y, a, (t * (i + 1)) / 4), A.fillRect(x, y, (u * (i + 1)) / 4, b);
      B.fillStyle = 'rgb(60,60,60)';
      B.fillRect(x, y, a, b);
    };
    // a sash window: frame, two panes of glass, bars, curtains
    const sash = (x, y, a, b, { bars = 1, rows = 1, arch = 0, sill = true, frame = '#efece4' } = {}) => {
      shade(x - 9, y - 10, a + 18, 6);
      box(frame, x - 6, y - 6, a + 12, b + 12);
      glass(x, y, a, b);
      box(frame, x, y + b / 2 - 4, a, 8);
      for (let i = 1; i <= bars; i++) box(frame, x + (a * i) / (bars + 1) - 1.5, y, 3, b);
      for (let i = 0; i < rows; i++) for (const o of [0, b / 2]) if (rows > 1 && i) box(frame, x, y + o + (b / 2 / rows) * i - 1.5, a, 3);
      if (arch) shade(x - 6, y - 6, a + 12, 5, 0.2);
      if (sill) box('#d8d3c7', x - 14, y + b + 6, a + 28, 8), light(x - 14, y + b + 6, a + 28, 2, 0.6), shade(x - 14, y + b + 14, a + 28, 7, 0.42), shade(x - 10, y + b + 21, a + 20, 5, 0.18), shade(x - 6, y + b + 26, 3, 30, 0.12), shade(x + a + 2, y + b + 26, 3, 24, 0.12);
    };
    const bricks = () => box('#ffffff', 0, 0, N, N, 170);
    const stucco = () => { for (let i = 0; i < 26; i++) box(`rgba(${rnd() < 0.6 ? '70,60,45' : '255,255,255'},${rnd() * 0.05})`, rnd() * N, rnd() * N - 40, 3 + rnd() * 26, 30 + rnd() * 160, null); };
    const joints = () => { for (let y = 0; y < N; y += 42) shade(0, y, N, 4, 0.22), light(0, y + 4, N, 2, 0.4); };
    const door = (x, y, a, { step = true, fan = true, hood = '#e9e4d8' } = {}) => {
      box(hood, x - 16, y - 22, a + 32, N - y + 22);
      shade(x - 20, y - 26, a + 40, 6, 0.3);
      if (fan) glass(x, y - 14, a, 26);
      box('#ffffff', x, y + 16, a, N - y - 16, 0);
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) shade(x + 8 + i * (a / 2 - 2), y + 30 + j * 84, a / 2 - 14, 70, 0.22), shade(x + 12 + i * (a / 2 - 2), y + 34 + j * 84, a / 2 - 22, 62, 0.12);
      box('#d9b65a', x + a - 12, y + 112, 6, 6);
      box('#c9a552', x + a / 2 - 12, y + 104, 24, 6), shade(x + a / 2 - 10, y + 106, 20, 2, 0.6);
      box('#c9a552', x + a / 2 - 3, y + 50, 6, 11);
      box('#e9e6da', x + a / 2 - 6, y + 34, 12, 9), box('#26282b', x + a / 2 - 3, y + 36, 2, 5), box('#26282b', x + a / 2 + 1, y + 36, 3, 5);
      box('#1f2123', x + a + 5, y + 92, 5, 9), box('#e8e4d8', x + a + 6, y + 94, 3, 3);
      if (step) box('#c9c3b6', x - 20, N - 12, a + 40, 12), shade(x - 20, N - 13, a + 40, 2);
    };
    f({ box, path, shade, light, glass, sash, bricks, stucco, joints, door });
    for (const g of pair) g.restore();
  };
  const grid = (t, x, y) => { t.box('#6d4a3a', x, y, 20, 11); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) t.box('#1b1412', x + 2 + i * 3.6, y + 2 + j * 5, 2, 3); };
  const flue = (t, x, y) => { t.shade(x - 2, y + 9, 15, 12, 0.3); t.box('#d9d9d6', x, y, 11, 11); t.box('#33363a', x + 3, y + 3, 5, 5); };
  // 0 regency: stucco, cut like stone at the bottom, tall windows on the first floor
  cell(0, 0, t => (t.stucco(), t.joints(), t.door(86, 62, 84)));
  cell(0, 1, t => (t.stucco(), t.joints(), t.sash(78, 58, 100, 150, { bars: 2, rows: 2 })));
  cell(0, 2, t => (t.stucco(), t.light(0, 236, N, 20, 0.5), t.shade(0, 250, N, 6), t.box('#ece8dd', 58, 16, 140, 14), t.shade(58, 30, 140, 6, 0.3), t.sash(76, 42, 104, 200, { bars: 2, rows: 3, sill: false })));
  cell(0, 3, t => (t.stucco(), t.sash(80, 54, 96, 150, { bars: 2, rows: 2 })));
  cell(0, 4, t => (t.stucco(), t.sash(82, 100, 92, 104, { bars: 2, rows: 1 }), t.box('rgba(255,255,255,.6)', 0, 0, N, 26, null), t.shade(0, 26, N, 9, 0.35), t.shade(0, 52, N, 4, 0.2)));
  // 1 painted terrace
  cell(1, 0, t => (t.stucco(), t.door(88, 60, 80), t.shade(0, 250, N, 6)));
  cell(1, 1, t => (t.stucco(), grid(t, 22, 226), t.sash(70, 62, 116, 138), t.shade(0, 250, N, 6)));
  for (const w of [2, 3]) cell(1, w, t => (t.stucco(), t.shade(0, 248, N, 4, 0.18), t.sash(82, 60, 92, 134), t.light(62, 36, 132, 12, 0.6), t.shade(62, 48, 132, 4)));
  cell(1, 4, t => (t.stucco(), t.sash(82, 66, 92, 124), t.box('#e6e1d6', 0, 0, N, 16), t.shade(0, 16, N, 8, 0.35)));
  // 2 brick
  cell(2, 0, t => (t.bricks(), t.door(88, 60, 80)));
  for (const w of [1, 2, 3]) cell(2, w, t => (t.bricks(), w === 1 && grid(t, 20, 228), t.box('#d9d0bd', 66, 36, 124, 18), t.sash(78, 62, 100, 136)));
  cell(2, 4, t => (t.bricks(), t.box('#d9d0bd', 66, 42, 124, 18), t.sash(78, 68, 100, 126), t.box('#e6e1d6', 0, 0, N, 12), t.shade(0, 12, N, 8, 0.4)));
  // 3 suburb: brick below, white render above, wide windows
  const wide = t => { t.shade(24, 62, 208, 6); t.box('#f2f1ec', 28, 66, 200, 128); for (let i = 0; i < 3; i++) t.glass(36 + i * 65, 74, 56, 32), t.glass(36 + i * 65, 112, 56, 74); t.box('#d5d0c4', 20, 194, 216, 9); t.shade(20, 203, 216, 6); };
  cell(3, 0, t => (t.bricks(), t.door(80, 60, 96, { fan: false })));
  cell(3, 1, t => (t.bricks(), grid(t, 118, 226), wide(t)));
  for (const w of [2, 3]) cell(3, w, t => (t.stucco(), wide(t)));
  cell(3, 4, t => (t.stucco(), wide(t), t.shade(0, 0, N, 12, 0.35)));
  // 4 flats: bands of concrete and glass, some with balconies
  // the balconies are deep and dark behind their fronts, inside a grid of concrete
  const band = (t, balcony) => {
    t.box('#c9c5bb', 0, 0, N, N, 255);
    t.shade(0, 0, N, 3, 0.35);
    t.shade(0, 20, N, 3, 0.3);
    if (!balcony) { t.box('#d9d9d4', 14, 44, 228, 140); for (let i = 0; i < 3; i++) t.glass(22 + i * 73, 52, 66, 124); t.shade(14, 184, 228, 8, 0.4); return; }
    t.box('#4a4a48', 12, 26, 232, 214);
    for (let i = 0; i < 6; i++) t.shade(12, 26, 232, 14 * (i + 1), 0.2), t.shade(12, 26, 7 * (i + 1), 214, 0.12);
    t.box('#b9bab6', 52, 58, 150, 182);
    t.glass(58, 64, 66, 176);
    t.glass(130, 64, 66, 176);
    t.box('rgba(214,204,186,.5)', 58, 64, 20, 176, null);
    t.box('#8fa0a6', 8, 160, 240, 74, 60);
    t.light(8, 160, 240, 74, 0.12);
    for (const x of [8, 86, 166, 244]) t.box('#6d7272', x, 156, 4, 80);
    t.box('#e4e3de', 6, 152, 244, 7);
    t.shade(8, 159, 240, 5, 0.4);
    t.box('#d3cfc5', 0, 234, N, 22, 255);
    t.shade(0, 252, N, 4, 0.4);
  };
  cell(4, 0, t => (band(t, false), t.box('#3b4348', 70, 60, 116, 196), t.glass(78, 70, 46, 186), t.glass(132, 70, 46, 186)));
  cell(4, 1, t => band(t, false));
  for (const w of [2, 3, 4]) cell(4, w, t => band(t, true));
  // 5 backs and sides: few small windows
  cell(5, 0, t => (t.stucco(), t.sash(90, 90, 70, 100)));
  cell(5, 1, t => t.stucco());
  for (const w of [2, 3]) cell(5, w, t => (t.stucco(), w === 2 && flue(t, 196, 118), t.sash(94, 76, 66, 104)));
  cell(5, 4, t => (t.stucco(), t.sash(98, 90, 58, 84)));
  // 6 works: sheet metal
  for (let w = 0; w < 5; w++) cell(6, w, t => { for (let x = 0; x < N; x += 16) t.shade(x, 0, 6, N, 0.13), t.light(x + 6, 0, 3, N, 0.25); if (w === 0) t.box('#5d6a70', 40, 50, 176, 206), [0, 1, 2, 3, 4, 5].forEach(i => t.shade(40, 60 + i * 33, 176, 4)); else if (w < 3) t.box('#e4e4e0', 20, 70, 216, 70), t.glass(28, 78, 200, 54); });
  // 7 the Royal Pavilion: pointed windows between slim columns, under pierced stone
  const pointed = (t, y, b) => { t.path('#cdbf9f', g => (g.moveTo(66, y + b), g.lineTo(66, y + 60), g.quadraticCurveTo(70, y + 22, 128, y - 8), g.quadraticCurveTo(186, y + 22, 190, y + 60), g.lineTo(190, y + b)), 255); t.path('#1c2328', g => (g.moveTo(80, y + b), g.lineTo(80, y + 64), g.quadraticCurveTo(84, y + 34, 128, y + 10), g.quadraticCurveTo(172, y + 34, 176, y + 64), g.lineTo(176, y + b)), 60); t.box('#e9dfc6', 125, y + 16, 6, b - 16); t.box('#e9dfc6', 80, y + 96, 96, 5); };
  const pillars = t => { for (const x of [0, 236]) t.light(x, 0, 20, N, 0.5), t.shade(x + 16, 0, 5, N, 0.25); };
  for (let w = 0; w < 3; w++) cell(7, w, t => (t.stucco(), pointed(t, 40, 216), pillars(t), t.shade(0, 0, N, 5)));
  for (const w of [3, 4]) cell(7, w, t => { t.stucco(); pointed(t, 100, 156); t.box('#d9ccac', 0, 0, N, 70, 255); for (let x = 8; x < N; x += 24) for (const y of [12, 40]) t.path('#4d4636', g => (g.moveTo(x + 8, y), g.lineTo(x + 16, y + 10), g.lineTo(x + 8, y + 20), g.lineTo(x, y + 10)), 100); t.shade(0, 70, N, 10, 0.35); pillars(t); });
  // row 5: shop fronts
  // Each takes two squares: the left one has the door. The board above gets its colour and its name in the shader
  for (let c = 0; c < 8; c++) cell(c, 5, t => {
    const b = '#ffffff', entry = c % 2 === 0, tiles = c > 5;
    t.box(b, 0, 0, N, N, 0);
    t.shade(0, 66, N, 10, 0.5), t.light(0, 10, N, 4, 0.3), t.shade(0, 62, N, 3, 0.25);
    if (tiles) for (let y = 218; y < N; y += 9) for (let x = 0; x < N; x += 18) t.box(`rgb(${190 + rnd() * 30},${186 + rnd() * 30},${172 + rnd() * 30})`, x + 1, y + 1, 16, 7);
    const pane = (x, w) => {
      t.box('#d8d5cb', x - 4, 80, w + 8, 140), t.glass(x, 84, w, 132);
      if (w > 200) t.box('#d8d5cb', x + w / 2 - 2, 84, 4, 132);
      t.box('#d8d5cb', x, 108, w, 3);
      // a poster, opening times and stickers in the corner of the glass
      if (rnd() < 0.7) t.box(`hsl(${rnd() * 360},55%,52%)`, x + w - 34, 124, 22, 30), t.box('#f0ece0', x + w - 31, 130, 16, 4), t.box('#f0ece0', x + w - 31, 138, 11, 3);
      t.box('#e9e6da', x + 5, 196, 10, 13);
    };
    if (entry) pane(12, 138), t.box('#d8d5cb', 166, 80, 78, 176), t.glass(172, 84, 66, 164), t.box('#d8d5cb', 172, 108, 66, 4), t.box('#c9b06a', 176, 160, 4, 34), t.box('#d8d5cb', 172, 228, 66, 20), t.box('#8f8b82', 160, 250, 90, 6);
    else pane(12, 232);
  });
  // row 6: the fronts of bow and bay windows
  cell(0, 6, t => (t.stucco(), t.shade(0, 246, N, 6), t.sash(40, 36, 176, 182, { bars: 3, rows: 2, sill: true })));
  cell(1, 6, t => (t.stucco(), t.sash(40, 50, 176, 160, { bars: 3, rows: 2 })));
  cell(2, 6, t => (t.stucco(), t.box('#e9e4d9', 14, 36, 228, 12), t.shade(14, 48, 228, 5), t.sash(38, 62, 180, 130, { bars: 0 }), t.box('rgba(255,255,255,.25)', 0, 212, N, 44, null), t.shade(0, 208, N, 4)));
  cell(3, 6, t => (t.bricks(), t.box('#e2d9c6', 14, 36, 228, 16), t.shade(14, 52, 228, 5), t.sash(38, 66, 180, 126, { bars: 0 })));
  cell(4, 6, t => { t.stucco(); t.box('#f2f1ec', 10, 54, 236, 136); for (let i = 0; i < 3; i++) t.glass(20 + i * 74, 62, 66, 34), t.glass(20 + i * 74, 102, 66, 80); for (let y = 196; y < N; y += 15) for (let x = (y & 1) * 10; x < N; x += 20) t.box('#7b4332', x, y, 18, 13), t.shade(x, y + 11, 18, 3, 0.4); });
  // row 7: the rest
  cell(0, 7, t => t.stucco());
  cell(1, 7, t => { for (let y = 0; y < N; y += 20) t.shade(0, y, N, 3, 0.2); t.box('#f3efe4', 40, 30, 176, 226); t.box('#ffffff', 50, 42, 75, 214, 0); t.box('#ffffff', 131, 42, 75, 214, 0); for (let x = 50; x < 206; x += 15) t.shade(x, 42, 2, 214, 0.18); });
  cell(2, 7, t => { t.bricks(); t.path('#d8cfbb', g => (g.moveTo(78, 236), g.lineTo(78, 90), g.quadraticCurveTo(84, 40, 128, 14), g.quadraticCurveTo(172, 40, 178, 90), g.lineTo(178, 236))); t.path('#222b33', g => (g.moveTo(90, 226), g.lineTo(90, 94), g.quadraticCurveTo(96, 54, 128, 32), g.quadraticCurveTo(160, 54, 166, 94), g.lineTo(166, 226)), 60); t.box('#d8cfbb', 125, 34, 6, 192); });
  cell(3, 7, t => { t.stucco(); t.box('#ffffff', 28, 50, 200, 206, 0); for (let y = 66; y < N; y += 26) t.shade(28, y, 200, 4, 0.25); });
  cell(4, 7, t => t.bricks());
  cell(5, 7, t => { for (let y = 0; y < N; y += 16) t.shade(0, y, N, 4, 0.3), t.light(0, y + 4, N, 2, 0.12); for (let i = 0; i < 90; i++) t.shade(Math.floor(rnd() * 16) * 16, Math.floor(rnd() * 16) * 16, 15, 15, rnd() * 0.2); });
  cell(6, 7, t => { t.glass(0, 0, N, N); for (let i = 0; i < 4; i++) t.box('#e4e6e4', i * 64, 0, 6, N), t.box('#e4e6e4', 0, i * 64, N, 6); });
  cell(7, 7, t => (t.bricks(), t.path('#15181b', g => (g.moveTo(30, N), g.lineTo(30, 130), g.arc(128, 130, 98, Math.PI, 0), g.lineTo(226, N)), 100)));
  const a = A.getImageData(0, 0, N * 8, N * 8), b = B.getImageData(0, 0, N * 8, N * 8);
  for (let i = 3; i < a.data.length; i += 4) a.data[i] = b.data[i - 1];
  const t = new THREE.DataTexture(new Uint8Array(a.data.buffer), N * 8, N * 8);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// what stands on the boards of the shops: plain words, no real shop
const NAMES = ['BAKERY', 'CAFÉ', 'BARBER', 'BOOKS', 'FLOWERS', 'FISH & CHIPS', 'NEWSAGENT', 'PHARMACY', 'LAUNDERETTE', 'OPTICIAN', 'TOYS & GAMES', 'CYCLES', 'RECORDS', 'SHOE REPAIRS', 'VINTAGE', 'PIZZA'];
function names() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 1024; c.height = 512;
  g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const F = ['bold 50px Georgia, serif', 'bold 48px Arial, sans-serif', 'italic bold 52px Georgia, serif', '600 46px "Trebuchet MS", sans-serif', 'bold 46px "Courier New", monospace'];
  NAMES.forEach((n, i) => { g.font = F[(i * 3) % 5]; g.fillText(i % 3 ? n : n[0] + n.slice(1).toLowerCase(), 256 + 512 * (i % 2), 34 + 64 * (i >> 1), 440); });
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
const photo = (n, colour) => { const t = new THREE.TextureLoader().load(import.meta.resolve(`data/walls/${n}.webp`)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (colour) t.colorSpace = THREE.SRGBColorSpace; return t; };
export const DETAIL = { get value() { return (this.t ??= photo('detail')); } };

export const PLAINER = { value: 0 }; // 1 on phones that cannot keep up: no rooms behind the glass, no relief

export function wallMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: sheets(), roughness: 1, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { grit: { value: GRIT }, detail: { value: DETAIL.value }, brick: { value: photo('brick', true) }, names: { value: names() }, plainer: PLAINER });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cell; varying vec4 vCell; varying vec3 vOn, vOut;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvCell = cell; vOn = (modelMatrix * vec4(position, 1.)).xyz; vOut = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec4 vCell; varying vec3 vOn, vOut; float shine, bump; vec3 seen; uniform sampler2D grit, detail, brick, names; uniform float plainer;
float luck(float a, float b) { return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }
float in_(float x, float a, float b) { float w = fwidth(x) + .001; return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
// the room behind a window. p: place in it, z into the house; d: the way one looks; big: its size
vec3 room(vec3 p, vec3 d, vec3 big, float a, float b) {
  vec3 i = 1. / (abs(d) + 1e-4) * sign(d + 1e-6), t = (step(0., d) * big - p) * i;
  float o = min(t.x, min(t.y, t.z)); vec3 e = p + d * o, c = .16 + .3 * vec3(luck(a, 3.), luck(a, 3.) * .5 + luck(b, 4.) * .45, luck(b, 5.) * .8);
  if (o == t.y) c = d.y > 0. ? vec3(.5) : vec3(.12, .08, .05) * (.7 + .3 * step(.5, fract(e.x * 5.)));
  else if (o == t.z) { // the far wall: a picture, a shelf or a door
    vec2 w = e.xy - vec2(big.x * (.3 + .4 * luck(b, 6.)), 1.55);
    if (abs(w.x) < .45 && abs(w.y) < .32) c = abs(w.x) < .4 && abs(w.y) < .27 ? .3 * vec3(luck(a, 7.), luck(b, 8.), luck(a, 9.)) : vec3(.03);
    if (e.x > big.x - .95 && e.x < big.x - .15 && e.y < 2.) c = vec3(.34, .32, .28);
    if (e.y < .8 && abs(e.x - big.x * .35) < .9) c = .22 * vec3(luck(b, 1.), luck(a, 2.), luck(b, 3.));
  }
  float lit = step(.84, luck(a, 11. + b));
  return c * mix(vec3(.5, .55, .6) * exp(-e.z * .42), vec3(1.5, 1.1, .68), lit * .75) * (.35 + .65 * smoothstep(0., .5, min(min(e.x, big.x - e.x), e.y)));
}
// the colour of a thing on a shelf: mostly cream, brown, dark and blue, now and then a bright one
vec3 wares(float h) { float g = .1 + .7 * luck(h, 1.); vec3 c = vec3(g, g * (.72 + .28 * luck(h, 2.)), g * (.45 + .5 * luck(h, 3.))); return luck(h, 4.) > .78 ? (luck(h, 5.) > .5 ? vec3(.6, .09, .07) : vec3(.08, .2, .45)) : c; }
// the inside of a shop: goods on shelves round the walls, a counter, strips of light
vec3 shop(vec3 p, vec3 d, float a) {
  vec3 big = vec3(6., 2.75, 5.), i = 1. / (abs(d) + 1e-4) * sign(d + 1e-6), t = (step(0., d) * big - p) * i;
  float o = min(t.x, min(t.y, t.z)); vec3 e = p + d * o, c, tone = .3 + .45 * luck(a, 3.) + .22 * vec3(luck(a, 4.), luck(a, 5.) * .8, luck(a, 6.) * .6);
  if (o == t.y) c = d.y > 0. ? vec3(.42) + vec3(2.2, 2.1, 1.9) * step(abs(fract(e.x / 2.) - .5), .05) * step(.2, fract(e.z / 1.6)) : vec3(.3, .27, .23) * (.75 + .25 * mod(floor(e.x * 2.) + floor(e.z * 2.), 2.));
  else {
    vec2 w = o == t.z ? e.xy : e.zy; float row = floor(w.y / .42), n = floor(w.x / .17 + row * .37), h = luck(n, row + a), up = fract(w.y / .42);
    c = tone * .5;
    if (w.y < 2.1) { c = vec3(.09, .07, .05); if (up < .05) c = vec3(.45, .4, .33); else if (up < .35 + .5 * h && fract(w.x / .17 + row * .37) > .1) c = mix(tone, wares(h), .75) * (.5 + .5 * step(.3, fract(up * 3. + h))); }
  }
  float k = (2.6 - p.z) * i.z; vec3 q = p + d * k; // the counter, and things to look at in the window
  if (k > 0. && k < o && q.y < 1.05 && abs(q.x - 4.1) < 1.3) { c = mix(tone, vec3(.4, .3, .2), .6) * (q.y > .98 ? 1.6 : .7); o = k; }
  k = (.45 - p.z) * i.z; q = p + d * k;
  if (k > 0. && k < o && p.x < 6.) { float n = floor(q.x / .5), h = luck(n, a + 2.), f = abs(fract(q.x / .5) - .5); if (f < .2 + .25 * h && q.y < .75 + .5 * h) c = .85 * wares(h + .3) * (.6 + .4 * step(f, .16)); if (q.y < .55) c = vec3(.35, .3, .24); }
  return c * vec3(1., .93, .8) * .62;
}`)
      .replace('#include <map_fragment>', `
// vCell: column, floors in the wall (or row), house number, sort of wall
vec4 q = floor(vCell + .5); vec2 at = floor(vMapUv), in1 = fract(vMapUv); float col = q.x, row, two = floor(at.x / 2.), sort = luck(q.z, two + 7.);
if (q.w > 1.5) row = q.y;
else if (at.y < .5) { if (q.w > .5) { row = 5.; col = floor(luck(q.z, two) * 4.) * 2. + mod(at.x, 2.); } else row = mod(at.x + q.z, 3.) < .5 ? 0. : 1.; }
else row = at.y > q.y - 1.5 ? 4. : at.y < 1.5 ? 2. : 3.;
vec2 to = (vec2(col, 0.) + clamp(vec2(in1.x, 1. - in1.y), .006, .994) + vec2(0., row)) / 8.;
vec2 gx = dFdx(vMapUv) / 8., gy = dFdy(vMapUv) / 8.;
vec4 tx = textureGrad(map, to, vec2(gx.x, -gx.y), vec2(gy.x, -gy.y));
bool isShop = row == 5. && q.w < 1.5, isRoof = q.w > 1.5 && row == 7. && col == 5.;
float isDoor = smoothstep(.1, .04, tx.a), who = luck(at.x + q.z * 3.1, at.y * 7.7 + q.z), down = luck(at.y + q.z, at.x * 5.3);
vec3 paintOf = .06 + .5 * pow(isShop ? vec3(luck(q.z, two + 1.), luck(q.z, two + 2.), luck(q.z, two + 3.)) : vec3(luck(q.z, 1.), luck(q.z, 2.), luck(q.z, 3.)), vec3(2.2));
if (isShop) { paintOf *= .5; paintOf = mix(vec3(dot(paintOf, vec3(.4, .45, .15))), paintOf, .5) * vec3(1.05, 1., .92); }
diffuseColor.rgb = tx.rgb * mix(vec3(1.), paintOf, isDoor);
float tint = smoothstep(.72, .92, tx.a), glassy = tx.a > .12 && tx.a < .3 ? 1. : 0., bricks = (row < 5. && (col == 2. || (col == 3. && row < 2.))) || (row == 6. && col == 3.) || (row == 7. && (col == 2. || col == 4. || col == 7.)) ? smoothstep(.09, .03, abs(tx.a - .667)) : 0.;
if (tint > .5 && vColor.r > vColor.b * 2.1 && vColor.r < .45 && !isRoof) bricks = tint; // a wall in the colour of brick is brick
if (bricks > 0. && tint > 0.) tint *= 1. - bricks;
shine = mix(.92, .05, glassy); seen = vec3(0.); bump = 0.;
vec3 out_ = normalize(vOut), side_ = normalize(vec3(out_.z, 0., -out_.x) + 1e-5), look = vOn - cameraPosition; float far = length(look), close = 1. - smoothstep(30., 90., far);
vec2 on = vec2(dot(vOn, side_), vOn.y); if (abs(out_.y) > .7) on = vOn.xz; // the underside of an arch
// the shop's name
if (isShop) {
  vec2 n = vec2((mod(at.x, 2.) + in1.x) * .5, (1. - in1.y) * 256.);
  float k = floor(sort * 16.), w = texture2D(names, vec2((clamp((n.x - .5) * 1.25 + .5, .02, .98) + mod(k, 2.)) * .5, 1. - (floor(k / 2.) + clamp((n.y - 16.) / 48., .03, .97)) / 8.)).r * in_(n.y, 16., 64.) * in_(n.x, .1, .9);
  diffuseColor.rgb = mix(diffuseColor.rgb, dot(paintOf, vec3(.33)) > .2 ? vec3(.02) : vec3(.8, .74, .58), w);
}
// brick and plaster, from photographs
vec4 fine = texture2D(detail, on * .42);
if (bricks > 0.) {
  vec3 b = texture2D(brick, on * vec2(.8, .86)).rgb; float lots = texture2D(grit, on * .09 + q.z * .17).g;
  diffuseColor.rgb = mix(diffuseColor.rgb, b * mix(vec3(.62, .55, .56), vec3(1.12, .98, .84), luck(q.z, 9.)) * (.72 + .6 * lots), bricks);
  bump = texture2D(detail, on * vec2(.8, .86)).b * .012 * bricks;
}
diffuseColor.rgb *= mix(1., .42 + fine.r, tint * (.35 + .65 * close));
bump += fine.r * .006 * tint;
if (isRoof) {
  // rows of tiles, each over the one below, some darker, some slipped, with moss low down on them
  vec2 u = vMapUv * vec2(4. / .21, 4. / .17); float line = floor(u.y); u.x += .5 * mod(line, 2.); vec2 n = vec2(floor(u.x), line), f = fract(u);
  float h = luck(n.x * .37 + q.z, n.y * 1.7), slip = step(.985, h) * .3, e = fwidth(u.y), near_ = 1. - smoothstep(.25, .8, e);
  float gap = max(1. - smoothstep(.02, .06 + fwidth(u.x), min(f.x, 1. - f.x)), 1. - smoothstep(.0, .13 + e, f.y - slip));
  float moss = smoothstep(.5, .72, texture2D(grit, on * .13 + q.z).g) * luck(q.z, 5.);
  diffuseColor.rgb = vec3(.9) * mix(1., (.68 + .5 * h) * (1. - .62 * gap), near_ + (1. - near_) * .0) * (.6 + .5 * fine.r);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .5, .25) * (.5 + fine.g), moss * .7);
  bump = (1. - f.y) * .02 * near_ + h * .004 * near_; tint = 1.;
}
// weather: grit, stains that run down, and splashes along the bottom
float grit1 = texture2D(grit, vMapUv * .8 + q.z * .137).r, runs = texture2D(grit, vMapUv * vec2(.42, .05) + q.z * .31).g;
float worn = (.86 + .28 * grit1) * (1.08 - .42 * smoothstep(.4, .9, runs));
if (q.w < 1.5) worn *= 1. - .34 * smoothstep(.45, .0, vMapUv.y) * (.6 + .8 * fine.r);
diffuseColor.rgb *= mix(worn, 1., glassy);
if (glassy > .5) {
  vec3 d = vec3(dot(look, side_), look.y, -dot(look, out_)) / far, c; float bright = dot(tx.rgb, vec3(.33)), x = in1.x - .5;
  if (plainer > .5 || far > 140.) c = isShop ? vec3(.2, .17, .13) * (.6 + .8 * luck(floor(in1.x * 9.), floor(in1.y * 7.) + sort)) : vec3(.07, .075, .085) + .3 * step(.7, who) * step(down, in1.y);
  else if (isShop) c = shop(vec3((1. - (mod(at.x, 2.) + in1.x) * .5) * 6., in1.y * 3., 0.), d, sort * 97.);
  else {
    c = room(vec3((1. - in1.x) * 3., in1.y * 2.9, 0.), d, vec3(3., 2.6, 3. + 2. * down), q.z + at.y, at.x + 1.);
    // curtains, a blind, or a net over the lower half
    float half_ = q.w > 1.5 ? .36 : col == 3. ? .4 : col == 4. ? .44 : .2, k = abs(x) / half_, open = .45 + .5 * luck(who, 2.), fold = .62 + .38 * sin(k * 40. * half_ / .2 + who * 20.);
    vec3 cloth = who < .5 ? vec3(.62, .58, .5) : .14 + .3 * luck(who, 4.) + .16 * vec3(luck(who, 5.), luck(who, 6.) * .8, luck(who, 7.));
    float hang = smoothstep(open - .02, open + .02, k + .05 * in1.y) * step(.18, down), blind = step(.72, who) * step(1. - down * .5, in1.y + .1), net = step(who, .28) * step(in1.y, .52) * .7;
    c = mix(c, vec3(.5, .52, .52) * (.7 + .3 * fold), net); c = mix(c, vec3(.55, .53, .48) * (.8 + .2 * step(.35, fract(in1.y * 40.))), blind); c = mix(c, cloth * fold, hang);
    c *= .9;
  }
  c += vec3(.34, .43, .52) * (.05 + .75 * pow(1. - abs(d.z), 3.)) * (.6 + .4 * who); // the sky in the glass
  // set back in the wall: the sheet has the shadow of that
  seen = mix(c * smoothstep(.0, .035, bright), tx.rgb * .5, smoothstep(.12, .3, bright));
  diffuseColor.rgb = vec3(.012);
}`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= mix(vec3(min(1., max(vColor.r, max(vColor.g, vColor.b)) + .35)), vColor, tint);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = shine;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if (close > 0. && plainer < .5) { vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(bump) * r1 + dFdy(bump) * r2); normal = normalize(abs(det) * normal + g * close); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += seen;');
  };
  return m;
}
