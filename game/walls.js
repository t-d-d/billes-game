// Every wall in the city is made of squares, one window wide and one floor high, from one sheet of 8 by 8 pictures.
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
  // second sheet: 255 takes the wall's colour, 100 keeps its own colour, 0 is a door, painted differently at each house, 60 is glass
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
    const sash = (x, y, a, b, { bars = 1, rows = 1, arch = 0, sill = true, curtain = true, frame = '#efece4' } = {}) => {
      shade(x - 9, y - 10, a + 18, 6);
      box(frame, x - 6, y - 6, a + 12, b + 12);
      glass(x, y, a, b);
      if (curtain) (A.fillStyle = 'rgba(224,214,196,.55)'), A.fillRect(x, y, a * 0.17, b), A.fillRect(x + a * 0.83, y, a * 0.17, b), A.fillRect(x, y, a, b * 0.12);
      box(frame, x, y + b / 2 - 4, a, 8);
      for (let i = 1; i <= bars; i++) box(frame, x + (a * i) / (bars + 1) - 1.5, y, 3, b);
      for (let i = 0; i < rows; i++) for (const o of [0, b / 2]) if (rows > 1 && i) box(frame, x, y + o + (b / 2 / rows) * i - 1.5, a, 3);
      if (arch) shade(x - 6, y - 6, a + 12, 5, 0.2);
      if (sill) box('#d8d3c7', x - 14, y + b + 6, a + 28, 8), light(x - 14, y + b + 6, a + 28, 2, 0.6), shade(x - 14, y + b + 14, a + 28, 7, 0.42), shade(x - 10, y + b + 21, a + 20, 5, 0.18), shade(x - 6, y + b + 26, 3, 30, 0.12), shade(x + a + 2, y + b + 26, 3, 24, 0.12);
    };
    const bricks = (k = 0.16) => {
      for (let y = 0; y < N; y += 8) {
        box(`rgba(235,225,205,${k})`, 0, y, N, 1.6, null);
        for (let x = (y / 8) % 2 ? 0 : 11; x < N; x += 22) box(`rgba(235,225,205,${k})`, x, y, 1.6, 8, null);
      }
      for (let i = 0; i < 240; i++) box(`rgba(${rnd() < 0.5 ? '40,15,5' : '255,200,160'},${rnd() * 0.16})`, Math.floor(rnd() * 12) * 22 + (0), Math.floor(rnd() * 32) * 8, 21, 7, null);
    };
    const stucco = () => { for (let i = 0; i < 26; i++) box(`rgba(${rnd() < 0.6 ? '70,60,45' : '255,255,255'},${rnd() * 0.05})`, rnd() * N, rnd() * N - 40, 3 + rnd() * 26, 30 + rnd() * 160, null); };
    const joints = () => { for (let y = 0; y < N; y += 42) shade(0, y, N, 4, 0.22), light(0, y + 4, N, 2, 0.4); };
    const door = (x, y, a, { step = true, fan = true, hood = '#e9e4d8' } = {}) => {
      box(hood, x - 16, y - 22, a + 32, N - y + 22);
      shade(x - 20, y - 26, a + 40, 6, 0.3);
      if (fan) glass(x, y - 14, a, 26);
      box('#ffffff', x, y + 16, a, N - y - 16, 0);
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) shade(x + 8 + i * (a / 2 - 2), y + 30 + j * 84, a / 2 - 14, 70, 0.22), shade(x + 12 + i * (a / 2 - 2), y + 34 + j * 84, a / 2 - 22, 62, 0.12);
      box('#d9b65a', x + a - 12, y + 112, 6, 6);
      if (step) box('#c9c3b6', x - 20, N - 12, a + 40, 12), shade(x - 20, N - 13, a + 40, 2);
    };
    f({ box, path, shade, light, glass, sash, bricks, stucco, joints, door });
    for (const g of pair) g.restore();
  };
  // 0 regency: stucco, cut like stone at the bottom, tall windows on the first floor
  cell(0, 0, t => (t.stucco(), t.joints(), t.door(86, 62, 84)));
  cell(0, 1, t => (t.stucco(), t.joints(), t.sash(78, 58, 100, 150, { bars: 2, rows: 2 })));
  cell(0, 2, t => (t.stucco(), t.light(0, 236, N, 20, 0.5), t.shade(0, 250, N, 6), t.box('#ece8dd', 58, 16, 140, 14), t.shade(58, 30, 140, 6, 0.3), t.sash(76, 42, 104, 200, { bars: 2, rows: 3, sill: false })));
  cell(0, 3, t => (t.stucco(), t.sash(80, 54, 96, 150, { bars: 2, rows: 2 })));
  cell(0, 4, t => (t.stucco(), t.sash(82, 100, 92, 104, { bars: 2, rows: 1 }), t.box('rgba(255,255,255,.6)', 0, 0, N, 26, null), t.shade(0, 26, N, 9, 0.35), t.shade(0, 52, N, 4, 0.2)));
  // 1 painted terrace
  cell(1, 0, t => (t.stucco(), t.door(88, 60, 80), t.shade(0, 250, N, 6)));
  cell(1, 1, t => (t.stucco(), t.sash(70, 62, 116, 138), t.shade(0, 250, N, 6)));
  for (const w of [2, 3]) cell(1, w, t => (t.stucco(), t.shade(0, 248, N, 4, 0.18), t.sash(82, 60, 92, 134), t.light(62, 36, 132, 12, 0.6), t.shade(62, 48, 132, 4)));
  cell(1, 4, t => (t.stucco(), t.sash(82, 66, 92, 124), t.box('#e6e1d6', 0, 0, N, 16), t.shade(0, 16, N, 8, 0.35)));
  // 2 brick
  cell(2, 0, t => (t.bricks(), t.door(88, 60, 80)));
  for (const w of [1, 2, 3]) cell(2, w, t => (t.bricks(), t.box('#d9d0bd', 66, 36, 124, 18), t.sash(78, 62, 100, 136)));
  cell(2, 4, t => (t.bricks(), t.box('#d9d0bd', 66, 42, 124, 18), t.sash(78, 68, 100, 126), t.box('#e6e1d6', 0, 0, N, 12), t.shade(0, 12, N, 8, 0.4)));
  // 3 suburb: brick below, white render above, wide windows
  const wide = t => { t.shade(24, 62, 208, 6); t.box('#f2f1ec', 28, 66, 200, 128); for (let i = 0; i < 3; i++) t.glass(36 + i * 65, 74, 56, 32), t.glass(36 + i * 65, 112, 56, 74); t.box('#d5d0c4', 20, 194, 216, 9); t.shade(20, 203, 216, 6); };
  cell(3, 0, t => (t.box('#9a604a', 0, 0, N, N), t.bricks(0.12), t.door(80, 60, 96, { fan: false })));
  cell(3, 1, t => (t.box('#9a604a', 0, 0, N, N), t.bricks(0.12), wide(t)));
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
  for (const w of [2, 3]) cell(5, w, t => (t.stucco(), t.sash(94, 76, 66, 104)));
  cell(5, 4, t => (t.stucco(), t.sash(98, 90, 58, 84)));
  // 6 works: sheet metal
  for (let w = 0; w < 5; w++) cell(6, w, t => { for (let x = 0; x < N; x += 16) t.shade(x, 0, 6, N, 0.13), t.light(x + 6, 0, 3, N, 0.25); if (w === 0) t.box('#5d6a70', 40, 50, 176, 206), [0, 1, 2, 3, 4, 5].forEach(i => t.shade(40, 60 + i * 33, 176, 4)); else if (w < 3) t.box('#e4e4e0', 20, 70, 216, 70), t.glass(28, 78, 200, 54); });
  // 7 the Royal Pavilion: pointed windows between slim columns, under pierced stone
  const pointed = (t, y, b) => { t.path('#cdbf9f', g => (g.moveTo(66, y + b), g.lineTo(66, y + 60), g.quadraticCurveTo(70, y + 22, 128, y - 8), g.quadraticCurveTo(186, y + 22, 190, y + 60), g.lineTo(190, y + b)), 255); t.path('#1c2328', g => (g.moveTo(80, y + b), g.lineTo(80, y + 64), g.quadraticCurveTo(84, y + 34, 128, y + 10), g.quadraticCurveTo(172, y + 34, 176, y + 64), g.lineTo(176, y + b)), 60); t.box('#e9dfc6', 125, y + 16, 6, b - 16); t.box('#e9dfc6', 80, y + 96, 96, 5); };
  const pillars = t => { for (const x of [0, 236]) t.light(x, 0, 20, N, 0.5), t.shade(x + 16, 0, 5, N, 0.25); };
  for (let w = 0; w < 3; w++) cell(7, w, t => (t.stucco(), pointed(t, 40, 216), pillars(t), t.shade(0, 0, N, 5)));
  for (const w of [3, 4]) cell(7, w, t => { t.stucco(); pointed(t, 100, 156); t.box('#d9ccac', 0, 0, N, 70, 255); for (let x = 8; x < N; x += 24) for (const y of [12, 40]) t.path('#4d4636', g => (g.moveTo(x + 8, y), g.lineTo(x + 16, y + 10), g.lineTo(x + 8, y + 20), g.lineTo(x, y + 10)), 100); t.shade(0, 70, N, 10, 0.35); pillars(t); });
  // row 5: shop fronts
  const BOARD = ['#1f3b36', '#7a2430', '#1e2f4d', '#d9a62e', '#24242a', '#c9583a', '#3f7f86', '#e5dfd0'];
  for (let c = 0; c < 8; c++) cell(c, 5, t => {
    const b = BOARD[c], entry = c % 2 === 0;
    t.box(b, 0, 0, N, N);
    t.box(b, 0, 14, N, 52);
    t.shade(0, 66, N, 10, 0.45);
    t.light(0, 10, N, 4, 0.35);
    // a name that cannot be read
    for (let i = 0, x = 44 + rnd() * 30; i < 9 && x < 206; i++) { const w = 7 + rnd() * 10; t.box(c === 3 || c === 7 ? '#26262a' : '#f1ead8', x, 30 + (i ? 4 : 0), w, 20 - (i ? 4 : 0)); x += w + 4 + (rnd() < 0.2 ? 10 : 0); }
    const pane = (x, w) => { t.glass(x, 84, w, 132); for (let i = 0; i < 5; i++) t.box(`hsl(${rnd() * 360},${20 + rnd() * 35}%,${30 + rnd() * 35}%)`, x + 6 + rnd() * (w - 30), 150 + rnd() * 30, 10 + rnd() * 18, 60 - rnd() * 24, 100); t.box('rgba(255,225,170,.20)', x, 84, w, 60, null); };
    entry ? (pane(12, 138), t.glass(172, 84, 66, 172), t.box(b, 200, 84, 8, 172), t.box('#d8c27a', 192, 166, 5, 24)) : pane(12, 232);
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
  cell(2, 7, t => { t.bricks(0.1); t.path('#d8cfbb', g => (g.moveTo(78, 236), g.lineTo(78, 90), g.quadraticCurveTo(84, 40, 128, 14), g.quadraticCurveTo(172, 40, 178, 90), g.lineTo(178, 236))); t.path('#222b33', g => (g.moveTo(90, 226), g.lineTo(90, 94), g.quadraticCurveTo(96, 54, 128, 32), g.quadraticCurveTo(160, 54, 166, 94), g.lineTo(166, 226)), 60); t.box('#d8cfbb', 125, 34, 6, 192); });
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

export function wallMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: sheets(), roughness: 1, metalness: 0 });
  m.onBeforeCompile = s => {
    s.uniforms.grit = { value: GRIT };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cell; varying vec4 vCell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvCell = cell;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec4 vCell; float shine; uniform sampler2D grit;
float luck(float a, float b) { return fract(sin(a * 12.9898 + b * 78.233) * 43758.5453); }`)
      .replace('#include <map_fragment>', `
// vCell: column, floors in the wall (or row), house number, sort of wall
vec4 q = floor(vCell + .5); vec2 at = floor(vMapUv), in1 = fract(vMapUv); float col = q.x, row;
if (q.w > 1.5) row = q.y;
else if (at.y < .5) { if (q.w > .5) { row = 5.; col = floor(luck(q.z, floor(at.x / 2.)) * 4.) * 2. + mod(at.x, 2.); } else row = mod(at.x + q.z, 3.) < .5 ? 0. : 1.; }
else row = at.y > q.y - 1.5 ? 4. : at.y < 1.5 ? 2. : 3.;
vec2 to = (vec2(col, 0.) + clamp(vec2(in1.x, 1. - in1.y), .006, .994) + vec2(0., row)) / 8.;
vec2 gx = dFdx(vMapUv) / 8., gy = dFdy(vMapUv) / 8.;
vec4 tx = textureGrad(map, to, vec2(gx.x, -gx.y), vec2(gy.x, -gy.y));
float isDoor = smoothstep(.1, .04, tx.a);
vec3 paintOf = .06 + .5 * pow(vec3(luck(q.z, 1.), luck(q.z, 2.), luck(q.z, 3.)), vec3(2.2));
diffuseColor.rgb = tx.rgb * mix(vec3(1.), paintOf, isDoor);
float tint = smoothstep(.5, .9, tx.a), glassy = tx.a > .12 && tx.a < .3 ? 1. : 0.;
shine = mix(.92, .06, glassy);
// weather: grit, stains that run down, and splashes along the bottom
float grit1 = texture2D(grit, vMapUv * .8 + q.z * .137).r, runs = texture2D(grit, vMapUv * vec2(.42, .05) + q.z * .31).g;
float worn = (.8 + .4 * grit1) * (1.08 - .42 * smoothstep(.4, .9, runs));
if (q.w < 1.5) worn *= 1. - .3 * smoothstep(.45, .0, vMapUv.y);
// behind each window something else: a blind half down, a pale room, or nothing
float who = luck(at.x + q.z * 3.1, at.y * 7.7 + q.z), down = luck(at.y + q.z, at.x * 5.3);
vec3 room = tx.rgb * (.6 + .9 * who) + vec3(.2, .185, .155) * step(.62, who) * step(1. - down * .55, in1.y + .12) + vec3(.05, .035, .015) * step(who, .12) + vec3(.05, .075, .1) * smoothstep(.1, 1., in1.y + .5 * (who - .5));
diffuseColor.rgb = mix(diffuseColor.rgb * worn, room, glassy);`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= mix(vec3(min(1., max(vColor.r, max(vColor.g, vColor.b)) + .35)), vColor, tint);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = shine;');
  };
  return m;
}
