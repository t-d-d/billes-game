// The five biggest buildings on King's Road, made by looking at photographs of August and September 2024: the red Metropole, the Grand with
// its balconies, the concrete Brighton Centre, the Odeon under its folded crown and the green glass bays of the Leonardo. The photographs are
// not used here: windows, bricks and balconies are painted below, and there are no logos. Heights were measured from them, to about a metre.
// Each is drawn in its own frame (hoteldata.js): s along the front from the west, h up, d out towards the sea.
import { thin } from './lean.js';
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';
import { HOTELS, spot } from './hoteldata.js';

const SIZE = 1024, AWAY = 260, TILE = {
  mWin: [0, 0, 128, 160], mArch: [128, 0, 128, 160], mAttic: [256, 0, 128, 128], mBig: [384, 0, 192, 192], brick: [576, 0, 128, 128], mNew: [704, 0, 160, 160], mStone: [864, 0, 160, 160],
  gWin: [0, 192, 128, 160], gSash: [128, 192, 128, 160], gTop: [256, 192, 192, 128], gLow: [448, 192, 160, 192], glaze: [608, 192, 192, 192], slope: [800, 192, 128, 64], plain: [800, 256, 128, 128], dome: [928, 192, 96, 96], ornament: [928, 288, 96, 96],
  fin: [0, 384, 128, 192], base: [128, 384, 192, 128], concrete: [320, 384, 128, 128], red: [448, 384, 128, 64], strip: [448, 448, 128, 64], tiles: [576, 384, 128, 128], blue: [704, 384, 128, 64], shops: [704, 448, 192, 96],
  bay: [0, 576, 128, 128], slit: [128, 576, 128, 128], teal: [256, 576, 256, 192], white: [512, 576, 256, 64], iron: [512, 640, 256, 64], fan: [768, 576, 192, 96], back: [768, 672, 128, 128], salt: [896, 672, 128, 128],
  w0: [0, 800, 512, 48], w1: [0, 848, 512, 48], w2: [0, 896, 512, 48], w3: [0, 944, 512, 48], w4: [512, 800, 512, 48], w5: [512, 848, 512, 48],
};
export const WORDS = ['GRAND', 'THE SALT ROOM', 'ODEON', 'METROPOLE', 'BRIGHTON CENTRE', 'LEONARDO ROYAL'];
function picture() {
  const [A, M] = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = SIZE; return c.getContext('2d', { willReadFrequently: true }); });
  A.fillStyle = '#efe6d2', M.fillStyle = '#fff'; // M is black where there is a hole
  for (const g of [A, M]) g.fillRect(0, 0, SIZE, SIZE);
  let r = 31;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const at = (name, f, holes) => { const [x, y, w, h] = TILE[name]; for (const g of [A, M]) g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), g.translate(x, y); if (holes) (M.fillStyle = '#000'), M.fillRect(0, 0, w, h); f(w, h); for (const g of [A, M]) g.restore(); };
  const box = (c, x, y, w, h, g = A) => ((g.fillStyle = c), g.fillRect(x, y, w, h)), line = (c, w, f, g = A) => ((g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), f(g), g.stroke()), shape = (c, f, g = A) => ((g.fillStyle = c), g.beginPath(), f(g), g.fill());
  const dim = (x, y, w, h, k = 0.3) => box(`rgba(30,18,10,${k})`, x, y, w, h), lit = (x, y, w, h, k = 0.4) => box(`rgba(255,250,238,${k})`, x, y, w, h);
  const dirt = (w, h, n, k = 0.06) => { for (let i = 0; i < n; i++) box(`rgba(${rnd() < 0.6 ? '60,46,30' : '255,250,240'},${rnd() * k})`, rnd() * w, rnd() * h - 30, 3 + rnd() * 18, 20 + rnd() * 90); };
  // glass: sky at the top of some panes, dark rooms and pale curtains
  const glass = (x, y, w, h) => { const g = A.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#6f8794'), g.addColorStop(0.35, '#3a4a55'), g.addColorStop(1, '#1c2429'); box(g, x, y, w, h); if (rnd() < 0.7) { box('rgba(226,220,204,.55)', x, y, w * 0.2, h), box('rgba(226,220,204,.55)', x + w * 0.8, y, w * 0.2, h); } dim(x, y, w, 4, 0.5), dim(x, y, 3, h, 0.4); };
  const sash = (x, y, w, h, frame = '#f2efe6', cut = 0.5) => { dim(x - 4, y - 3, w + 11, h + 8, 0.35), box(frame, x - 4, y - 4, w + 8, h + 8), glass(x, y, w, h), box(frame, x, y + h * cut - 2, w, 4); };
  const french = (x, y, w, h, frame = '#f2efe6') => { sash(x, y, w, h, frame, 0.24), box(frame, x + w / 2 - 2.5, y + h * 0.24, 5, h), box(frame, x, y + h * 0.84, w, h * 0.16); };
  const bricks = (w, h, c = [15, 42, 46]) => { box(`hsl(${c[0]} ${c[1] * 0.6}% ${c[2] * 0.86}%)`, 0, 0, w, h); for (let i = 0, y = 0; y < h; i++, y += 5) for (let x = i % 2 ? -7 : 0; x < w; x += 14) box(`hsl(${c[0] + rnd() * 5} ${c[1] + rnd() * 10}% ${c[2] + rnd() * 7}%)`, x + 0.5, y + 0.5, 13, 4); dirt(w, h, 8); };
  const TERRA = '#c98a5c', SAND = '#dba878';
  const stripe = (w, h, ys) => { for (const y of ys) box(TERRA, 0, y, w, 5), lit(0, y, w, 1.5), dim(0, y + 5, w, 2.5, 0.4); };

  // ---- the Metropole: red brick with stripes of terracotta
  at('brick', (w, h) => (bricks(w, h), stripe(w, h, [20, 84])));
  at('mWin', (w, h) => { bricks(w, h), stripe(w, h, [4, 40]), box(TERRA, 24, 24, 80, 136), dim(24, 24, 80, 3), french(34, 32, 60, 128), box(SAND, 20, 18, 88, 9), dim(20, 27, 88, 3, 0.45); });
  at('mArch', (w, h) => { bricks(w, h), stripe(w, h, [64]), shape(SAND, g => (g.moveTo(24, 150), g.lineTo(24, 64), g.arc(64, 64, 40, Math.PI, 0), g.lineTo(104, 150))), shape('#f2efe6', g => (g.moveTo(34, 142), g.lineTo(34, 66), g.arc(64, 66, 30, Math.PI, 0), g.lineTo(94, 142))), A.save(), A.beginPath(), A.moveTo(39, 138), A.lineTo(39, 66), A.arc(64, 66, 25, Math.PI, 0), A.lineTo(89, 138), A.clip(), glass(39, 38, 50, 100), A.restore(), box('#f2efe6', 39, 88, 50, 4), box(TERRA, 14, 142, 100, 8), dim(14, 150, 100, 4, 0.45), box(TERRA, 0, 0, w, 12), dim(0, 12, w, 4, 0.5); for (let x = 3; x < w; x += 12) box('#8f5232', x, 3, 6, 9); });
  at('mAttic', (w, h) => { box('#a55a44', 0, 0, w, h); for (let i = 0, y = 0; y < h; i++, y += 7) for (let x = i % 2 ? -5 : 0; x < w; x += 10) box(`hsl(${9 + rnd() * 6} ${40 + rnd() * 10}% ${43 + rnd() * 7}%)`, x + 0.5, y + 0.5, 9, 6); dim(30, 28, 74, 100, 0.4), shape('#efece4', g => (g.moveTo(24, 34), g.lineTo(64, 12), g.lineTo(104, 34))), box('#efece4', 32, 34, 64, 94), glass(40, 44, 48, 76), box('#efece4', 40, 80, 48, 4), box('#efece4', 62, 44, 4, 76); });
  at('mStone', (w, h) => { box('#b5694a', 0, 0, w, h); for (let y = 0; y < h; y += 20) box(SAND, 0, y, w, 8), dim(0, y + 8, w, 2, 0.35), lit(0, y, w, 1.5, 0.3); for (const [x, b] of [[20, 28], [58, 44], [112, 28]]) sash(x, 34, b, 118); for (const x of [12, 51, 105, 144]) box('#b8714a', x, 26, 5, 134), lit(x, 26, 1.5, 134, 0.3); box(SAND, 8, 16, w - 16, 11), dim(8, 27, w - 16, 4, 0.5); });
  at('mNew', (w, h) => { bricks(w, h, [13, 44, 42]), sash(24, 34, 18, 110), sash(118, 34, 18, 110), french(56, 26, 48, 134), box(TERRA, 0, 0, w, 4); });
  at('mBig', (w, h) => { bricks(w, h), stripe(w, h, [16, 60, 104, 148]); shape(SAND, g => (g.moveTo(22, h), g.lineTo(22, 90), g.arc(96, 90, 74, Math.PI, 0), g.lineTo(170, h))); A.save(), A.beginPath(), A.moveTo(38, h - 6), A.lineTo(38, 92), A.arc(96, 92, 58, Math.PI, 0), A.lineTo(154, h - 6), A.clip(), box('#f4f2ec', 0, 0, w, h); for (let i = 0; i < 4; i++) for (const [y, b] of [[36, 48], [92, 40], [138, 60]]) glass(42 + i * 28.5, y, 24, b); A.restore(); dim(38, h - 7, 116, 7, 0.4); });
  // ---- the Grand: cream plaster
  const cream = (w, h) => { box('#ece2c6', 0, 0, w, h), dirt(w, h, 14, 0.05); };
  const course = (w, y, b = 8) => (box('#f7f0dc', 0, y, w, b), dim(0, y + b, w, 3, 0.3));
  at('plain', (w, h) => { cream(w, h); for (let y = 0; y < h; y += 32) dim(0, y, w, 1.5, 0.1); });
  at('gWin', (w, h) => { cream(w, h), course(w, 0, 6), box('#f7f0dc', 24, 20, 80, 140), box('#f7f0dc', 16, 14, 96, 10), dim(16, 24, 96, 4, 0.35), french(34, 32, 60, 128, '#fbf8ee'), dim(6, 18, 3, 136, 0.12), dim(119, 18, 3, 136, 0.12); });
  at('gSash', (w, h) => { cream(w, h), course(w, 0, 6), box('#f7f0dc', 28, 30, 72, 112), shape('#f7f0dc', g => (g.moveTo(20, 30), g.lineTo(64, 12), g.lineTo(108, 30))), dim(24, 31, 80, 4, 0.35), sash(38, 40, 52, 92, '#fbf8ee'), box('#f7f0dc', 24, 138, 80, 8), dim(24, 146, 80, 4, 0.35); });
  at('gTop', (w, h) => { cream(w, h), course(w, 0, 10), course(w, h - 12, 8); for (let i = 0; i < 3; i++) { const x = 38 + i * 58; shape('#fbf5e4', g => (g.moveTo(x - 26, h - 14), g.lineTo(x - 26, 56), g.arc(x, 56, 26, Math.PI, 0), g.lineTo(x + 26, h - 14))), shape('#36434c', g => (g.moveTo(x - 18, h - 16), g.lineTo(x - 18, 58), g.arc(x, 58, 18, Math.PI, 0), g.lineTo(x + 18, h - 16))), box('#fbf8ee', x - 1.5, 42, 3, 72), box('#fbf8ee', x - 18, 80, 36, 3); } for (let x = 4; x < w; x += 14) box('#c9bd9c', x, 12, 7, 8); });
  at('gLow', (w, h) => { cream(w, h); for (let y = 0; y < h; y += 24) dim(0, y, w, 2, 0.16); box('#f7f0dc', 0, 0, w, 14), dim(0, 14, w, 5, 0.35), box('#f7f0dc', 34, 32, 92, 160), french(44, 40, 72, 152, '#fbf8ee'); });
  at('ornament', (w, h) => { cream(w, h), box('#f9f2df', 0, 0, w, 10); for (let i = 0; i < 5; i++) shape('#cdbf98', g => g.arc(10 + i * 19, 34, 7, 0, 7)), shape('#f9f2df', g => g.arc(9 + i * 19, 32, 4.5, 0, 7)); for (let x = 3; x < w; x += 12) box('#f9f2df', x, 56, 7, 40), dim(x + 7, 56, 3, 40, 0.35); });
  at('glaze', (w, h) => { box('#eef0ea', 0, 0, w, h); for (let i = 0; i < 4; i++) for (const [y, b] of [[8, 34], [48, 102]]) { const g = A.createLinearGradient(0, y, 0, y + b); g.addColorStop(0, '#a9c4c2'), g.addColorStop(1, '#4f6f70'), box(g, 4 + i * 48, y, 41, b); } box('#dfe3dc', 0, 156, w, 36), dim(0, 156, w, 3); for (let i = 0; i < 4; i++) line('#b9c0b8', 2, g => g.rect(8 + i * 48, 164, 33, 22)); });
  at('slope', (w, h) => { box('#7fa39f', 0, 0, w, h); for (let i = 0; i < 4; i++) box(`rgba(${rnd() < 0.5 ? '210,228,228' : '58,88,88'},.35)`, i * 32, 0, 32, h); for (let x = 0; x < w; x += 16) box('#4f8a7a', x, 0, 3.5, h); });
  at('dome', (w, h) => { box('#8d9290', 0, 0, w, h); for (let x = 0; x < w; x += 16) box('#6c7371', x, 0, 3, h), lit(x + 3, 0, 2, h, 0.3); });
  // ---- the Brighton Centre: rough concrete with fins, brown glass
  const rough = (w, h, c = '#b3a998') => { box(c, 0, 0, w, h); for (let i = 0; i < w * h * 0.05; i++) box(`rgba(${rnd() < 0.5 ? '70,62,52' : '236,230,218'},.16)`, rnd() * w, rnd() * h, 2, 2); dirt(w, h, 16, 0.12); };
  at('concrete', (w, h) => (rough(w, h), dim(0, 0, 1.5, h, 0.3), dim(0, 0, w, 1.5, 0.3)));
  at('fin', (w, h) => { rough(w, h), dim(24, 66, 80, 92, 0.4), box('#24282b', 28, 70, 72, 84); const g = A.createLinearGradient(28, 70, 100, 154); g.addColorStop(0, 'rgba(150,170,182,.5)'), g.addColorStop(0.6, 'rgba(60,66,70,.1)'), box(g, 28, 70, 72, 84), box('#1a1d1f', 62, 70, 3, 84), shape('#c6bdac', g => (g.moveTo(0, 0), g.lineTo(10, 0), g.lineTo(16, h), g.lineTo(0, h))), dim(16, 6, 6, h, 0.3), shape('#c6bdac', g => (g.moveTo(w, 0), g.lineTo(w - 6, 0), g.lineTo(w - 10, h), g.lineTo(w, h))), dim(0, h - 6, w, 6, 0.35); });
  at('base', (w, h) => { box('#3a322c', 0, 0, w, h); for (let i = 0; i < 6; i++) { const g = A.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7b6f66'), g.addColorStop(0.5, '#4a4642'), g.addColorStop(1, '#2a2724'), box(g, i * 32 + 2, 4, 28, h - 8); } });
  at('strip', (w, h) => { rough(w, h), box('#262a2d', 0, 8, w, h - 20); for (let i = 0; i < 4; i++) box('rgba(140,160,172,.35)', i * 32 + 2, 10, 28, 16), box('#16181a', i * 32, 8, 2, h - 20); });
  at('red', (w, h) => { box('#b5694a', 0, 0, w, h); for (let x = 0; x < w; x += 8) dim(x, 0, 2, h, 0.16); dirt(w, h, 12, 0.14); });
  // ---- the Odeon: white tiles, blue glass, a dark row of doors
  at('tiles', (w, h) => { box('#e9e6dc', 0, 0, w, h); for (let i = 0; i <= 8; i++) dim(i * 16, 0, 1, h, 0.12), dim(0, i * 16, w, 1, 0.12); dirt(w, h, 14, 0.1); });
  at('blue', (w, h) => { box('#1f3f66', 0, 0, w, h); for (let i = 0; i < 4; i++) box(`rgba(120,160,200,${0.12 + rnd() * 0.25})`, i * 32 + 2, 3, 28, h - 6), box('#122840', i * 32, 0, 2, h); });
  at('shops', (w, h) => { box('#38393c', 0, 0, w, h), box('#8d8c88', 0, 0, w, 14), dim(0, 14, w, 5, 0.5); for (let i = 0; i < 4; i++) glass(6 + i * 47, 24, 40, 64), box('#1d1f22', 25 + i * 47, 24, 3, 72); box('#2448a8', 0, h - 6, w, 6); });
  // ---- the Leonardo: yellow-grey concrete, bays of green glass
  const pane = (x, y, w, h, c0, c1) => { const g = A.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c0), g.addColorStop(1, c1), box(g, x, y, w, h); };
  at('bay', (w, h) => { box('#9fb8a8', 0, 0, w, h); for (let i = 0; i < 3; i++) pane(4 + i * 42, 4, 37, 74, '#a9cfc8', '#3d6b66'), pane(4 + i * 42, 84, 37, 40, '#2d5a48', '#234a3b'); box('rgba(238,240,232,.5)', 6, 6, 14, 70), box('rgba(238,240,232,.5)', 108, 6, 14, 70); });
  at('slit', (w, h) => { rough(w, h, '#b5a98e'), dim(46, 30, 40, 74, 0.4), box('#9fb8a8', 48, 32, 34, 68), pane(52, 36, 26, 60, '#8fbdb4', '#2f5a54'), dim(0, 0, w, 1.5, 0.3), dim(0, 0, 1.5, h, 0.2); });
  at('teal', (w, h) => { box('#a9beae', 0, 0, w, h); for (let i = 0; i < 6; i++) for (const [y, b, k] of [[3, 44, 0], [50, 44, 0], [98, 90, 1]]) pane(3 + i * 42.6, y, 38, b, k ? '#8aa6a4' : '#9fd0c8', k ? '#2a3a3c' : '#3f7a74'); box('#8c9a92', 0, 93, w, 6); });
  at('back', (w, h) => { box('#cfc7b4', 0, 0, w, h), dirt(w, h, 12, 0.1); for (const x of [14, 76]) sash(x, 32, 36, 64); });
  at('salt', (w, h) => { box('#232527', 0, 0, w, h), box('#3a3d40', 0, 0, w, 8); for (let i = 0; i < 2; i++) glass(8 + i * 62, 26, 50, 78), box('#17181a', 32 + i * 62, 26, 3, 78); for (let x = 4; x < w; x += 9) shape(`hsl(${90 + rnd() * 30} 30% ${24 + rnd() * 14}%)`, g => g.ellipse(x, 22 + rnd() * 6, 7, 9 + rnd() * 6, 0, 0, 7)); });
  // the glass roof over the Metropole's door, seen from the front: a half circle
  at('fan', (w, h) => { const f = g => (g.moveTo(2, h), g.arc(96, h, 93, Math.PI, 0)); shape('#fff', f, M), shape('#eef0ec', f), shape('#a7bcc2', g => (g.moveTo(12, h), g.arc(96, h, 83, Math.PI, 0))); for (let i = 1; i < 10; i++) line('#eef0ec', 4, g => (g.moveTo(96, h), g.lineTo(96 + Math.cos((i * Math.PI) / 10) * 93, h - Math.sin((i * Math.PI) / 10) * 93))); line('#eef0ec', 5, g => g.arc(96, h, 40, Math.PI, 0)); }, true);
  // balconies: white ones with rings, black ones with curls
  const holes = (name, f) => at(name, (w, h) => { for (const [g, c] of [[A, '#ffffff'], [M, '#fff']]) f(w, h, g, c); }, true);
  at('white', (w, h) => box('#ffffff', 0, 0, w, h)), at('iron', (w, h) => box('#ffffff', 0, 0, w, h));
  holes('white', (w, h, g, c) => { box(c, 0, 0, w, 9, g), box(c, 0, h - 13, w, 13, g), box(c, 0, 24, w, 4, g); for (let x = 0; x < w; x += 16) box(c, x, 0, 5, h, g), line(c, 4, k => k.arc(x + 10.5, 38, 6, 0, 7), g), line(c, 3, k => (k.moveTo(x + 5, 10), k.lineTo(x + 16, 24)), g); });
  holes('iron', (w, h, g, c) => { box(c, 0, 0, w, 5, g), box(c, 0, h - 5, w, 5, g), box(c, 0, 14, w, 2, g); for (let x = 0; x < w; x += 32) box(c, x, 0, 3, h, g), line(c, 2.2, k => k.arc(x + 11, 36, 7, 0, 7), g), line(c, 2.2, k => k.arc(x + 24, 36, 7, 0, 7), g), line(c, 1.8, k => (k.moveTo(x + 4, 17), k.lineTo(x + 32, 56), k.moveTo(x + 32, 17), k.lineTo(x + 4, 56)), g); });
  // words
  WORDS.forEach((t, i) => at('w' + i, (w, h) => { for (const [g, c] of [[A, '#fff'], [M, '#fff']]) { g.fillStyle = c, g.font = `${i === 0 ? 700 : 600} 44px ${i === 1 || i === 3 ? 'Georgia, serif' : 'Arial, sans-serif'}`, g.textAlign = 'center', g.textBaseline = 'middle', g.fillText(t, w / 2, h / 2 + 2, w - 12); } box('#ffffff', 0, 0, w, h); }, true));

  const a = A.getImageData(0, 0, SIZE, SIZE).data, m = M.getImageData(0, 0, SIZE, SIZE).data;
  for (let i = 3; i < a.length; i += 4) a[i] = m[i - 1];
  const t = thin(new THREE.DataTexture(new Uint8Array(a.buffer), SIZE, SIZE));
  t.colorSpace = THREE.SRGBColorSpace, (t.magFilter = THREE.LinearFilter), (t.minFilter = THREE.LinearMipmapLinearFilter), (t.generateMipmaps = true), (t.anisotropy = 8), (t.needsUpdate = true);
  return t;
}

const WHITE = [255, 255, 255], IRON = col('#2b2d2f'), LEAD = col('#8b8c8a'), CREAM = col('#f6eedb'), SAND = col('#d8a678'), TERRA = col('#c08158'), STONE = col('#b8ae9c'), OCHRE = col('#c2b698'), SMALT = col('#b9bdbf'), GREEN = col('#6fa08f'), SMOKE = col('#3a3d40'), FOLD = col('#fbf5e2'), GOLD = col('#e9dcae'), WARM = col('#fff6ea');

// one building: pen with its own frame. near: with balconies and everything small
function maker(P, near) {
  const quad = (q, n, tile, color = WHITE, k = 1, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => {
    const [X, Y, W, H] = TILE[tile], uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [(X + 1.5 + u * (W - 3)) / SIZE, (Y + H - 1.5 - v * (H - 3)) / SIZE]), e = [0, 1, 2].map(i => q[1][i] - q[0][i]), f = [0, 1, 2].map(i => q[2][i] - q[0][i]);
    const out = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2] > 0;
    for (const i of out ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) P.v(q[i][0], q[i][1], q[i][2], n[0], n[1], n[2], color, k, ...uv[i]);
  };
  const side = (p, q) => { const x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1, n = [-z / l, 0, x / l]; return { l, n, at: (t, o = 0) => [p[0] + (x / l) * t + n[0] * o, p[1] + (z / l) * t + n[2] * o] }; };
  // a piece of wall from p to q, left to right as seen from outside
  const sheet = (p, q, h0, h1, tile, color, k, u0, u1, v0, v1, n = side(p, q).n) => quad([[p[0], h0, p[1]], [q[0], h0, q[1]], [q[0], h1, q[1]], [p[0], h1, p[1]]], n, tile, color, k, u0, u1, v0, v1);
  // the same picture again and again: across every `each` metres, up every `tall` metres
  const wall = (p, q, h0, h1, tile, each = 4, tall = each, color = WHITE, k = 1) => { const s = side(p, q), m = Math.max(1, Math.round(s.l / each)), r = Math.max(1, Math.round((h1 - h0) / tall)); for (let i = 0; i < m; i++) for (let j = 0; j < r; j++) sheet(s.at((s.l * i) / m), s.at((s.l * (i + 1)) / m), h0 + ((h1 - h0) * j) / r, h0 + ((h1 - h0) * (j + 1)) / r, tile, color, k); };
  const flat = (s0, s1, d0, d1, h, color = LEAD, up = 1) => quad(up > 0 ? [[s0, h, d1], [s1, h, d1], [s1, h, d0], [s0, h, d0]] : [[s0, h, d0], [s1, h, d0], [s1, h, d1], [s0, h, d1]], [0, up, 0], 'tiles', color, up > 0 ? 1 : 0.55, 0.05, 0.1, 0.05, 0.1);
  // a ledge along a wall
  const ledge = (p, q, h, high, o, color = CREAM) => { const s = side(p, q), a = s.at(0), b = s.at(s.l), c = s.at(s.l, o), d = s.at(0, o), V = (v, y) => [v[0], y, v[1]], T = [0.05, 0.1, 0.05, 0.1]; sheet(d, c, h, h + high, 'tiles', color, 1, ...T), quad([V(d, h + high), V(c, h + high), V(b, h + high), V(a, h + high)], [0, 1, 0], 'tiles', color, 1, ...T); if (near) quad([V(a, h), V(b, h), V(c, h), V(d, h)], [0, -1, 0], 'tiles', color, 0.5, ...T), sheet(a, d, h, h + high, 'tiles', color, 0.8, ...T), sheet(c, b, h, h + high, 'tiles', color, 0.8, ...T); };
  // a balcony over p to q: floor, and a rail on three sides, seen from in and out
  const balcony = (p, q, h, o, tile, color, floor) => {
    ledge(p, q, h - 0.16, 0.16, o, floor);
    const s = side(p, q), c = [s.at(0), s.at(0, o - 0.05), s.at(s.l, o - 0.05), s.at(s.l)], per = tile === 'white' ? 4 : 3.4;
    for (let i = near ? 0 : 1; i < (near ? 3 : 2); i++) { const e = side(c[i], c[i + 1]), m = Math.max(1, Math.round(e.l / per)), full = e.l > 2; for (let j = 0; j < m; j++) { const a = e.at((e.l * j) / m), b = e.at((e.l * (j + 1)) / m), u = full ? 1 : 0.375; sheet(a, b, h, h + 0.95, tile, color, 1, 0, u), near && sheet(b, a, h, h + 0.95, tile, color, 0.75, u, 0); } }
  };
  const block = (s0, s1, d0, d1, h0, h1, tile, each, tall, color, top = LEAD) => { for (const [p, q] of [[[s0, d1], [s1, d1]], [[s1, d1], [s1, d0]], [[s1, d0], [s0, d0]], [[s0, d0], [s0, d1]]]) wall(p, q, h0, h1, tile, each, tall, color); if (top) flat(s0, s1, d0, d1, h1, top); };
  // points round a corner or a bulge, joined by walls
  const chain = (pts, f) => { for (let i = 0; i + 1 < pts.length; i++) f(pts[i], pts[i + 1], i); };
  // something round: [radius, height] from the bottom up
  const turned = (s, d, line, tile, color, n = 8) => { for (let i = 0; i + 1 < line.length; i++) { const [r0, h0] = line[i], [r1, h1] = line[i + 1], l = Math.hypot(r1 - r0, h1 - h0) || 1; for (let j = 0; j < n; j++) { const [a, b] = [j, j + 1].map(e => ((e + 0.5) * 6.28319) / n), g = (a + b) / 2, V = (r, h, t) => [s + Math.sin(t) * r, h, d + Math.cos(t) * r]; quad([V(r0, h0, a), V(r0, h0, b), V(r1, h1, b), V(r1, h1, a)], [(Math.sin(g) * (h1 - h0)) / l, (r0 - r1) / l, (Math.cos(g) * (h1 - h0)) / l], tile, color); } } };
  return { quad, side, sheet, wall, flat, ledge, balcony, block, chain, turned };
}

const BUILD = {
  metropole(k, near) {
    const { sheet, wall, flat, ledge, balcony, block, chain, quad, side } = k, L = 85.8, BACK = -15, F = [6, 9.5, 12.9, 16.2, 19.4, 22.4, 26]; // where each floor begins
    // the west part, 15 m deep: ground floor, four floors with balconies, one of small arches, and windows in a red roof
    const plain = (s0, s1, bays) => {
      const p = [s0, 0], q = [s1, 0], w = (s1 - s0) / bays;
      wall(p, q, -0.5, 6, 'mBig', (s1 - s0) / Math.max(1, Math.round((s1 - s0) / 5.6)), 9, WARM);
      for (let f = 0; f < 4; f++) wall(p, q, F[f], F[f + 1], 'mWin', w, 9, WARM), balcony(p, q, F[f] + 0.05, 1.15, 'white', WHITE, CREAM);
      wall(p, q, F[4], F[5], 'mArch', w, 9, WARM), ledge(p, q, F[5] - 0.1, 0.45, 0.6, SAND);
      const m = Math.max(1, Math.round((s1 - s0) / 2.6)); // the roof leans back
      for (let i = 0; i < m; i++) { const a = s0 + ((s1 - s0) * i) / m, b = s0 + ((s1 - s0) * (i + 1)) / m; quad([[a, F[5] + 0.3, 0], [b, F[5] + 0.3, 0], [b, 25.6, -0.9], [a, 25.6, -0.9]], [0, 0.26, 0.966], 'mAttic', WARM); }
      ledge([s0, -0.9], [s1, -0.9], 25.5, 0.25, 0.15, CREAM);
    };
    // the parts that stand forward: striped, a little higher, each with a white gable on top
    const proud = (s0, s1, o = 0.9) => {
      const w = s1 - s0, top = 26.2;
      chain([[s0, 0], [s0, o], [s1, o], [s1, 0]], (p, q, i) => {
        if (i === 1) { wall(p, q, -0.5, 6, 'mBig', w, 9, WARM); for (let f = 0; f < 6; f++) wall(p, q, F[f], F[f + 1], f === 4 ? 'mArch' : 'mStone', f === 4 ? w / 2 : w, 9, WARM); for (let f = 0; f < 4; f++) if (near) balcony([(s0 + s1) / 2 - 1.1, o], [(s0 + s1) / 2 + 1.1, o], F[f] + 0.05, 0.8, 'white', WHITE, CREAM); }
        else wall(p, q, -0.5, top, 'brick', 1.5, 3.4, WARM);
        ledge(p, q, F[5] - 0.1, 0.5, 0.5, SAND), ledge(p, q, top - 0.4, 0.4, 0.35, SAND);
      });
      const m = (s0 + s1) / 2, e = w / 2 + 0.5, h = 1.3, d = o + 0.4; // the gable: two white boards and the roof behind them
      quad([[m - e, top, d], [m + e, top, d], [m, top + h, d], [m, top + h, d]], [0, 0, 1], 'white', CREAM, 1, 0, 0.01, 0.9, 1), quad([[m - e, top, d], [m, top + h, d], [m, top + h, -4], [m - e, top, -4]], [-0.5, 0.86, 0], 'tiles', LEAD), quad([[m, top + h, d], [m + e, top, d], [m + e, top, -4], [m, top + h, -4]], [0.5, 0.86, 0], 'tiles', LEAD);
      flat(m - e, m + e, -4, d, top - 0.02, CREAM, -1);
    };
    proud(0, 5.4), plain(5.4, 22, 6), proud(22, 26), proud(34.4, 38.6), plain(38.6, 60.4, 8), proud(60.4, 65.6);
    { // the middle, over the door: three wide arches on every floor
      const p = [26, 0.3], q = [34.4, 0.3];
      wall(p, q, -0.5, 6, 'mBig', 4.2, 9, WARM); for (let f = 0; f < 4; f++) wall(p, q, F[f], F[f + 1], 'mBig', 2.8, 9, WARM), balcony(p, q, F[f] + 0.05, 1.2, 'white', WHITE, CREAM);
      wall(p, q, F[4], F[6], 'mArch', 2.1, 3.3, WARM), ledge(p, q, F[6] - 0.3, 0.5, 0.6, SAND);
      // the glass room on the roof
      wall([24.5, -1.2], [36, -1.2], 26, 28, 'glaze', 4, 9), flat(24, 36.5, -8, -0.6, 28, CREAM), quad([[24, 28, -0.6], [36.5, 28, -0.6], [30.2, 29.9, -0.6], [30.2, 29.9, -0.6]], [0, 0, 1], 'slope', WHITE), wall([24.5, -8], [24.5, -1.2], 25.5, 28, 'glaze', 4, 9), wall([36, -1.2], [36, -8], 25.5, 28, 'glaze', 4, 9);
      quad([[24, 28, -0.6], [30.2, 29.9, -0.6], [30.2, 29.9, -8], [24, 28, -8]], [-0.3, 0.95, 0], 'slope'), quad([[30.2, 29.9, -0.6], [36.5, 28, -0.6], [36.5, 28, -8], [30.2, 29.9, -8]], [0.3, 0.95, 0], 'slope');
    }
    { // the newer east part, plain, and the black glass restaurant in front of it
      const p = [65.6, 0], q = [L, 0];
      wall(p, q, 4, 7, 'brick', 4, 4, WARM); for (let f = 0; f < 4; f++) { wall(p, q, 7 + f * 3.15, 10.15 + f * 3.15, 'mNew', 5.05, 9, WARM); for (let i = 0; i < 4; i++) balcony([66.4 + i * 5.05, 0], [69.9 + i * 5.05, 0], 7.05 + f * 3.15, 0.9, 'white', WHITE, CREAM); }
      wall(p, q, 19.6, 22.4, 'mArch', 2.5, 9, WARM), ledge(p, q, 22.4, 0.2, 0.2, SAND), wall(p, q, 22.6, 25.2, 'mArch', 2.5, 9, WARM), quad([[65.6, 25.2, 0], [L, 25.2, 0], [L, 26.6, -1.2], [65.6, 26.6, -1.2]], [0, 0.6, 0.8], 'strip', WHITE, 1.3), flat(65.6, L, BACK, -1.2, 26.6);
      chain([[64.6, 0], [64.6, 6.6], [83.7, 6.6], [L, 4], [L, 0]], (a, b) => (wall(a, b, -0.6, 3.9, 'salt', 3.2, 9), ledge(a, b, 3.8, 0.35, 0.3, SMOKE))), flat(64.6, L, 0, 5, 4.05), flat(64.6, 83.7, 5, 6.6, 4.05);
      sheet([70, 6.95], [78, 6.95], 3.75, 4.35, 'w1', CREAM, 1, 0.14, 0.86);
    }
    // the ends, the back, and the lower wings behind
    wall([L, 0], [L, BACK], -1, 26, 'brick', 4, 4, WARM), wall([L, BACK], [0, BACK], -1, 25.5, 'mWin', 4.3, 3.8, WARM), wall([0, BACK], [0, 0], -1, 6, 'mBig', 5, 9, WARM), wall([0, BACK], [0, 0], 6, 22.4, 'mWin', 3.8, 3.4, WARM), wall([0, BACK], [0, 0], 22.4, 25.6, 'mAttic', 3, 9, WARM), ledge([0, BACK], [0, 0], 22.3, 0.45, 0.5, SAND), flat(0, 65.6, BACK, -0.9, 25.6);
    block(-5.2, 8.6, -78, -38.6, -3, 11, 'mWin', 4, 3.6, WARM), block(1.3, 63.6, -38.4, -25, -3, 13, 'mWin', 4.5, 3.6, WARM), block(25.8, 54, -25.2, -15.1, -3, 9, 'brick', 4, 4, WARM);
    for (const s of [12, 48, 72]) block(s, s + 1.2, -9, -6, 25, 29, 'brick', 3, 3, WARM);
    { // the way in: a round glass roof on thin white posts, with smaller ones at both sides, and a low wall with a white rail
      const roof = (m, r, d0, d1, h) => { const N = near ? 8 : 5, V = (i, d) => { const t = Math.PI * (1 - i / N); return [m + Math.cos(t) * r, h + Math.sin(t) * r, d]; }; for (let i = 0; i < N; i++) { const t = Math.PI * (1 - (i + 0.5) / N), n = [Math.cos(t), Math.sin(t), 0]; quad([V(i, d1), V(i + 1, d1), V(i + 1, d0), V(i, d0)], n, 'slope', WHITE, 1.15), near && quad([V(i, d0), V(i + 1, d0), V(i + 1, d1), V(i, d1)], n.map(v => -v), 'slope', WHITE, 0.6); } sheet([m - r, d1 + 0.02], [m + r, d1 + 0.02], h, h + r, 'fan'), ledge([m - r, d1], [m + r, d1], h - 0.4, 0.4, 0.1, CREAM), sheet([m - 1.7, d1 + 0.14], [m + 1.7, d1 + 0.14], h - 0.37, h - 0.05, 'w3', SMOKE, 1, 0.2, 0.8); for (const e of [-1, 1]) block(m + e * (r - 0.1) - 0.07, m + e * (r - 0.1) + 0.07, d1 - 0.15, d1, -0.4, h, 'tiles', 9, 9, WHITE, null); };
      roof(29, 2.7, 0.3, 6.9, 3.6), roof(23.2, 1.9, 0.9, 3, 3.4), roof(36.4, 1.9, 0.9, 3, 3.4);
      for (const m of [23.2, 36.4]) wall([m - 1.9, 2.98], [m + 1.9, 2.98], -0.4, 3, 'glaze', 4, 9);
      for (const [a, b] of [[0.5, 21], [38.8, 60]]) { const p = [a, 2.4], q = [b, 2.4]; wall(p, q, -0.6, 0.5, 'brick', 4, 9, WARM), wall(q, p, -0.6, 0.5, 'brick', 4, 9, WARM), sheet(p, q, 0.5, 1.2, 'white', WHITE, 1, 0, 1, 0, 0.1), sheet(q, p, 0.5, 1.2, 'white', WHITE, 0.8, 0, 1, 0, 0.1); }
    }
  },

  grand(k, near) {
    const { sheet, wall, flat, ledge, balcony, block, chain, turned, quad } = k, G = 4.6, H = 2.86, y = f => G + H * f; // seven floors over a high ground floor
    const floors = (p, q, n, w, tile = 'gWin', g = 'gLow') => { wall(p, q, -0.6, G, g, w, 9); for (let f = 0; f < n; f++) wall(p, q, y(f), y(f + 1), tile, w, 9); };
    const sweep = (pts, n, w, o, from = 0) => { for (let f = from; f < n; f++) chain(pts, (p, q) => balcony(p, q, y(f) + 0.02, o, 'iron', IRON, CREAM)); };
    const bulge = (s0, s1, d, o) => [[s0, d], [s0 + (s1 - s0) * 0.22, d + o], [s1 - (s1 - s0) * 0.22, d + o], [s1, d]]; // a front that swells out, in three pieces
    { // the round tower at the west corner with its lead dome: it hangs over the ground floor
      turned(3, 0.6, [[2.4, -0.6], [2.4, 3.6], [3.4, G]], 'plain', WHITE, 8);
      for (let f = 0; f < 7; f++) turned(3, 0.6, [[3.4, y(f)], [3.4, y(f + 1)]], 'gSash', WHITE, 8), near && turned(3, 0.6, [[3.6, y(f) + 0.2], [3.6, y(f) + 1]], 'iron', IRON, 8);
      turned(3, 0.6, [[3.4, y(7)], [3.9, y(7) + 0.3], [3.9, y(7) + 0.6], [3.1, y(7) + 0.7], [3.1, y(7) + 1.1]], 'plain', CREAM, 8), turned(3, 0.6, [[3.1, y(7) + 1.1], [2.9, y(7) + 2.2], [2.1, y(7) + 3.3], [0.8, y(7) + 4], [0.25, y(7) + 4.3], [0, y(7) + 5.4]], 'dome', WHITE, 8);
    }
    { // the west wing: a round bay with balconies, then two bays with slanted sides
      const r = bulge(5.8, 14, 0, 1.3), top = y(7);
      floors([4, 0], [5.8, 0], 7, 1.8, 'plain', 'plain'), chain(r, (p, q, i) => floors(p, q, 7, i === 1 ? 2.3 : 2)), sweep(r, 7, 0, 1), chain(r, (p, q) => ledge(p, q, top - 0.2, 0.45, 0.5));
      for (const [a, b] of [[15.2, 20.4], [22, 27.2]]) { const c = bulge(a, b, 0, 1.1); chain(c, (p, q) => floors(p, q, 7, 2.9, 'gSash')), chain(c, (p, q) => (ledge(p, q, top - 0.2, 0.45, 0.5), balcony(p, q, y(0), 0.9, 'iron', IRON, CREAM))); flat(a, b, 0, 1.1, top + 0.2); }
      for (const [a, b] of [[14, 15.2], [20.4, 22], [27.2, 29.9]]) wall([a, 0], [b, 0], -0.6, top, 'plain', 3, 6), ledge([a, 0], [b, 0], top - 0.2, 0.45, 0.4);
      flat(5.8, 14, 0, 1.3, top + 0.2), flat(4, 29.9, -20, 0, top + 0.2);
    }
    // the middle: two towers, and between them a front that swells out, with a balcony along every floor
    const T = [[29.9, 37.6], [55.4, 63.1]], M = [37.6, 55.4];
    for (const [a, b] of T) {
      const r = bulge(a, b, 0.4, 1.3), top = y(8.05);
      chain(r, (p, q, i) => floors(p, q, 7, i === 1 ? 2.2 : 2)), sweep(r, 7, 0, 1.1), flat(a, b, 0.4, 1.7, y(7), CREAM);
      const p = [a, 0.6], q = [b, 0.6];
      wall(p, q, y(7), top, 'gSash', 2.6, 9), ledge(p, q, top - 0.1, 0.3, 0.5), wall(p, q, top, top + 3, 'gTop', 9, 9), ledge(p, q, top + 2.9, 0.5, 0.8), ledge(p, q, top + 3.7, 0.25, 0.5);
      wall([a, -8], p, y(6.6), top + 3.9, 'plain', 3, 6), wall(q, [b, -8], y(6.6), top + 3.9, 'plain', 3, 6), wall([b, -8], [a, -8], y(6.6), top + 3.9, 'plain', 3, 6), wall(p, q, top + 3.2, top + 3.9, 'plain', 9, 9), flat(a, b, -8, 0.6, top + 3.9);
      if (near) for (const e of [a + 0.3, b - 0.3]) turned(e, 0.4, [[0.3, top + 3.9], [0.3, top + 4.5], [0, top + 4.8]], 'plain', CREAM, 6);
    }
    {
      const [a, b] = M, r = [[a, 0.4], [a + 3, 0.7], [a + 5.6, 1.7], [b - 5.6, 1.7], [b - 3, 0.7], [b, 0.4]];
      chain(r, (p, q) => floors(p, q, 7, 2.3)), sweep(r, 7, 0, 1.2);
      chain(r, (p, q) => (wall(p, q, y(7), y(7) + 1.7, 'ornament', 2, 9), ledge(p, q, y(7) + 1.6, 0.35, 0.55)));
      flat(a, b, 0.4, 1.7, y(7) + 1.9), flat(a, b, -20, 0.4, y(7) + 1.9);
      // the carved gable in the middle, two smaller ones, chimneys and a flag pole
      const gable = (m, w, h, d) => { const V = [[m - w / 2, 0], [m + w / 2, 0], [m + w / 2, h * 0.35], [m + w * 0.27, h * 0.5], [m + w * 0.2, h * 0.8], [m, h], [m - w * 0.2, h * 0.8], [m - w * 0.27, h * 0.5], [m - w / 2, h * 0.35]], b = y(7) + 1.8; for (let i = 1; i + 1 < V.length; i++) for (const s of [1, -1]) { const q = [V[0], V[s > 0 ? i : i + 1], V[s > 0 ? i + 1 : i]].map(v => [v[0], b + v[1], d + s * 0.2]); quad([...q, q[2]], [0, 0, s], 'plain', CREAM, 1, 0.1, 0.2, 0.1, 0.2); } turned(m, d, [[0.3, b + h - 0.1], [0.36, b + h + 0.4], [0, b + h + 0.9]], 'plain', CREAM, 6); };
      gable(46.5, 4.8, 3.6, 1.2), gable(41, 2.4, 2, 0.6), gable(52, 2.4, 2, 0.6);
      for (const s of [43, 50]) block(s - 0.5, s + 0.5, -2, -0.4, y(7) + 1.5, y(7) + 6, 'plain', 3, 6, CREAM), block(s - 0.7, s + 0.7, -2.2, -0.2, y(7) + 5.3, y(7) + 5.6, 'plain', 3, 6, CREAM);
      if (near) turned(46.5, -0.6, [[0.07, y(7) + 1.5], [0.05, y(7) + 9.4]], 'tiles', WHITE, 5);
      // the name in front of a balcony
      sheet([44, 3], [49, 3], y(1) + 0.15, y(1) + 0.95, 'w0', CREAM, 1, 0.33, 0.67), sheet([44, 2.97], [49, 2.97], y(1) + 0.05, y(1) + 1, 'tiles', IRON, 1, 0, 0.1, 0, 0.1);
    }
    { // the narrow white wing in the east
      const a = 63.1, b = 73.3, top = y(6.9);
      floors([a, 0.9], [b, 0.9], 6.9, 2.6, 'gSash'), ledge([a, 0.9], [b, 0.9], top - 0.1, 0.5, 0.5), wall([b, 0.9], [b, -20], -0.6, top + 0.4, 'plain', 3, 6), flat(a, b, -20, 0.9, top + 0.4);
      for (const f of [0, 1, 2]) balcony([a + 0.3, 0.9], [b - 0.3, 0.9], y(f), 1.1, 'iron', IRON, CREAM);
      if (near) for (let i = 0; i < 4; i++) block(a + 0.6 + i * 2.9, a + 1.1 + i * 2.9, 0.9, 1.5, -0.5, G - 0.3, 'plain', 3, 6, CREAM, null);
    }
    { // the long glass room in front, with its green roof, the way in and the small round one
      const p = [29, 3.9], q = [63.8, 3.9], h = 3, lean = (a, b, d1, d0, h0, h1) => { const m = Math.max(1, Math.round((b - a) / 3)); for (let i = 0; i < m; i++) { const u = a + ((b - a) * i) / m, v = a + ((b - a) * (i + 1)) / m; quad([[u, h0, d1], [v, h0, d1], [v, h1, d0], [u, h1, d0]], [0, 0.85, 0.5], 'slope'); } };
      wall(p, q, -0.5, h, 'glaze', 3.9, 9), wall([29, 0], p, -0.5, h, 'glaze', 3.9, 9), wall(q, [63.8, 0.4], -0.5, h, 'glaze', 3.9, 9), ledge(p, q, h - 0.1, 0.2, 0.2), lean(29, 63.8, 4, 1.6, h, G + 0.2);
      const m = 46.4; wall([m - 2.2, 4.5], [m + 2.2, 4.5], -0.5, h, 'glaze', 4.4, 9), quad([[m - 2.6, h, 4.6], [m + 2.6, h, 4.6], [m, h + 1.5, 4.6], [m, h + 1.5, 4.6]], [0, 0, 1], 'slope'), quad([[m - 2.6, h, 4.6], [m, h + 1.5, 4.6], [m, h + 1.5, 2], [m - 2.6, h, 2]], [-0.5, 0.86, 0], 'slope'), quad([[m, h + 1.5, 4.6], [m + 2.6, h, 4.6], [m + 2.6, h, 2], [m, h + 1.5, 2]], [0.5, 0.86, 0], 'slope');
      const c = [[6, 4.5], [7.4, 6.8], [8.8, 8.6], [12.6, 8.6], [14.2, 6.6], [15.8, 4.5]];
      chain([[6, 1], ...c, [15.8, 1]], (p, q) => (wall(p, q, -0.5, 2.9, 'glaze', 3.9, 9), ledge(p, q, 2.8, 0.25, 0.15), quad([[p[0], 3, p[1]], [q[0], 3, q[1]], [10.9, G + 0.2, 3.4], [10.9, G + 0.2, 3.4]], [0, 0.85, 0.5], 'slope', WHITE, 1.3)));
      // the door: a flat white roof on two posts
      ledge([22, 1.1], [26.4, 1.1], 3.2, 0.5, 4.4, CREAM); for (const s of [22.3, 26.1]) block(s - 0.12, s + 0.12, 5, 5.24, -0.4, 3.2, 'tiles', 9, 9, CREAM, null);
      quad([[22, 3.7, 5.5], [26.4, 3.7, 5.5], [24.2, 4.6, 5.5], [24.2, 4.6, 5.5]], [0, 0, 1], 'plain', CREAM);
    }
    // behind: a long wing along Cannon Place, and lower parts
    wall([1.4, -76], [1.4, -2.5], -4, y(7), 'gSash', 3.4, 2.9), wall([1.4, -76], [1.4, -2.5], y(7), y(7) + 0.4, 'plain', 9, 9, CREAM), wall([18, -20], [18, -76], -3, y(7), 'back', 3.8, 2.9), wall([18, -76], [1.4, -76], -4, y(7), 'back', 3.8, 2.9), flat(1.4, 18, -76, -20, y(7) + 0.2), flat(1.4, 4, -20, -2, y(7) + 0.2), wall([73.3, -20], [18, -20], -3, y(7), 'back', 3.8, 2.9);
    block(18, 60.5, -76.5, -20.1, -4, 9, 'back', 4, 3.2);
  },

  centre(k, near) {
    const { sheet, wall, flat, ledge, block, chain, quad } = k, SHELL = [[-6.9, -12], [-6.9, -4.5], [-2.8, -3.2], [0, 0], [43.3, 0], [48.6, -5]];
    // brown glass at the bottom, a floor of windows between concrete fins that lean out, a strip of glass, and a wall set back above
    chain(SHELL, (p, q) => {
      const w = Math.hypot(q[0] - p[0], q[1] - p[1]) > 8 ? 2.06 : 2.3, s = k.side(p, q), m = Math.round(s.l / w), out = 0.7;
      wall(p, q, -0.6, 4.4, 'base', 6, 9);
      for (let i = 0; i < m; i++) { const [a, b] = [s.at((s.l * i) / m), s.at((s.l * (i + 1)) / m)], [c, d] = [s.at((s.l * i) / m, out), s.at((s.l * (i + 1)) / m, out)]; quad([[c[0], 4.4, c[1]], [d[0], 4.4, d[1]], [b[0], 9.4, b[1]], [a[0], 9.4, a[1]]], [s.n[0], 0.14, s.n[2]], 'fin'); }
      ledge(p, q, 4.1, 0.35, out + 0.02, STONE), wall(p, q, 9.4, 10.3, 'concrete', 4, 9), ledge(p, q, 10.2, 0.15, 0.2, STONE);
      const [a, b] = [s.at(0, -0.9), s.at(s.l, -0.9)]; wall(a, b, 10.3, 11.9, 'strip', 4, 9), wall(a, b, 11.9, 15, 'concrete', 4, 9);
    });
    flat(-6.9, 48, -30, -0.8, 15, STONE);
    // the red roof of the hall, behind
    block(-14, 52, -84, -8, -3, 15, 'concrete', 6, 6, WHITE, STONE), wall([-12, -9], [50, -9], 15, 19.4, 'base', 8, 9), wall([-12, -9], [50, -9], 19.4, 22, 'red', 5, 9), block(-12, 50, -82, -9.3, 15, 22, 'red', 6, 4, WHITE, LEAD);
    { // the tower at the east end with its broken white crown
      const c = [[48.6, -14], [48.6, -5], [51, -4.2], [55.8, -4.2], [57.6, -6.2], [57.6, -14]];
      chain(c, (p, q) => (wall(p, q, -0.6, 19.4, 'concrete', 3, 3), wall(p, q, 19.4, 20, 'red', 4, 9)));
      wall([57.6, -14], [48.6, -14], 14, 19.4, 'concrete', 3, 3), flat(48.6, 57.6, -14, -4.2, 20, STONE);
      chain([[49, -13], [49, -7.6], [49.2, -4.8], [51.6, -4], [54, -4], [56.2, -4.3], [57.6, -6.6], [57.6, -13]], (p, q, i) => { const s = k.side(p, q), m = s.at(s.l / 2, 0.8), h = 23.4 + (i % 2) * 0.7, T = [0.05, 0.4, 0.05, 0.4]; for (const [a, b, e] of [[p, m, 1], [m, q, 0.82]]) sheet(a, b, 20, h, 'tiles', WHITE, e, ...T), sheet(b, a, 20, h, 'tiles', WHITE, 0.7, ...T); });
    }
    // the red brick part beside the Odeon
    block(57.7, 65, -86, -9, -3, 15.5, 'red', 4, 4), sheet([59.5, -8.95], [63.2, -8.95], 3, 10, 'strip', SMOKE, 1.6);
    sheet([16, 0.95], [27, 0.95], 4.12, 4.95, 'w4', SMOKE, 1, 0.12, 0.88);
  },

  odeon(k, near) {
    const { sheet, wall, flat, ledge, chain, quad } = k, L = 74.3, D = -47.9, C = [[0, 0], [L, 0], [L, D], [0, D]];
    chain([...C, C[0]], (p, q, i) => {
      const s = k.side(p, q), n = i === 2 || (!near && i === 3) ? 0 : Math.round(s.l / 5.3);
      wall(p, q, -1, 3.9, i < 2 ? 'shops' : 'concrete', 9.3, 9), wall(p, q, 3.9, 11.6, 'tiles', 5, 5), wall(p, q, 11.6, 14.2, 'blue', 6, 9);
      if (!n) return void wall(p, q, 14.2, 18.5, 'tiles', 6, 9, FOLD);
      // the crown: a row of folded roofs. Each has a point at the top that leans out, and a valley between it and the next one
      for (let j = 0; j < n; j++) {
        const t0 = (s.l * j) / n, t1 = (s.l * (j + 1)) / n, m = (t0 + t1) / 2, V = (t, o, h) => { const v = s.at(t, o); return [v[0], h, v[1]]; }, tip = V(m, 1.2, 21), low = V(m, 0.2, 14), a = V(t0, 3.1, 16.8), b = V(t1, 3.1, 16.8), back0 = V(t0, -4, 17.6), back1 = V(t1, -4, 17.6), back = V(m, -4, 20.6);
        const f = (x, y, z, e) => { const ux = y.map((v, g) => v - x[g]), vx = z.map((v, g) => v - x[g]), c = [ux[1] * vx[2] - ux[2] * vx[1], ux[2] * vx[0] - ux[0] * vx[2], ux[0] * vx[1] - ux[1] * vx[0]], l = Math.hypot(...c) || 1; quad([x, y, z, z], c.map(v => v / l), 'tiles', FOLD, e, 0.05, 0.3, 0.05, 0.3); };
        const mid = V(m, 1.6, 16.4);
        f(a, mid, tip, 1.04), f(mid, b, tip, 0.8), f(a, low, mid, 0.72), f(low, b, mid, 0.6), f(V(t0, 0.1, 14.2), low, a, 0.55), f(low, V(t1, 0.1, 14.2), b, 0.55), f(a, tip, back, 1), f(a, back, back0, 1), f(tip, b, back1, 0.92), f(tip, back1, back, 0.92);
      }
      if (i < 2) ledge(p, q, 3.7, 0.4, 1.6, STONE);
    });
    // the crown goes round the corners in one more fold
    for (const [p, q, r] of [[C[3], C[0], C[1]], [C[0], C[1], C[2]]]) {
      const s = k.side(p, q), e = k.side(q, r), V = (v, h) => [v[0], h, v[1]], a = V(s.at(s.l, 3.1), 16.8), b = V(e.at(0, 3.1), 16.8), t0 = V(s.at(s.l, -4), 17.6), t1 = V(e.at(0, -4), 17.6), m = [0, 2].map(i => (a[i] + b[i]) / 2 + (s.n[i] + e.n[i]) * 1), tip = [m[0], 17.4, m[1]], low = V(q, 14.1), n = [s.n[0] + e.n[0], 0, s.n[2] + e.n[2]].map(v => v / 1.42), up = [n[0] * 0.3, 0.95, n[2] * 0.3];
      quad([a, tip, t0, t0], up, 'tiles', FOLD, 1), quad([tip, b, t1, t1], up, 'tiles', FOLD, 0.9), quad([tip, t1, t0, t0], up, 'tiles', FOLD, 0.95), quad([low, tip, a, a], s.n, 'tiles', FOLD, 0.7), quad([low, b, tip, tip], e.n, 'tiles', FOLD, 0.58);
    }
    flat(3, L - 3, D + 3, -3, 17.6, LEAD);
    for (const s of [3.5, 53]) sheet([s, 0.12], [s + 7, 0.12], 7.2, 9, 'w2', SMOKE, 1, 0.33, 0.67);
    const [p, q] = [[L + 0.12, -16], [L + 0.12, -23]]; sheet(p, q, 7.2, 9, 'w2', SMOKE, 1, 0.33, 0.67);
    sheet([25.8, 0.3], [36, 0.3], 5.4, 9.6, 'blue', WHITE, 1.5), ledge([25.6, 0], [36.2, 0], 5.1, 0.3, 0.45, STONE);
  },

  // the Harbour Hotel's round corner with its lead dome
  harbour({ turned }) {
    const r = 1.75, F = 3.55, s = 0.3, d = -0.9;
    turned(s, d, [[r, -0.4], [r, F]], 'plain', SMALT, 8);
    for (let f = 1; f < 6; f++) turned(s, d, [[r, F * f], [r, F * (f + 1)]], 'gSash', WHITE, 8), turned(s, d, [[r + 0.05, F * f - 0.1], [r + 0.22, F * f], [r + 0.22, F * f + 0.14], [r, F * f + 0.2]], 'tiles', CREAM, 8);
    turned(s, d, [[r, F * 6], [r + 0.35, F * 6 + 0.2], [r + 0.35, F * 6 + 0.45], [r - 0.1, F * 6 + 0.5]], 'plain', CREAM, 8), turned(s, d, [[r, F * 6 + 0.5], [r - 0.2, F * 6 + 1.5], [r * 0.45, F * 6 + 2.5], [0.12, F * 6 + 2.9], [0.05, F * 6 + 4.2]], 'dome', LEAD, 8);
  },
  // the glass tower on the corner of the Queens Hotel, over its door
  queens({ turned }) {
    const s = 32.6, d = -1.6, F = 3.4;
    turned(s, d, [[2.1, -0.4], [2.1, 4.2]], 'gLow', WHITE, 8), turned(s, d, [[2.1, 4.1], [2.9, 4.7], [2.9, 5.1]], 'tiles', WHITE, 8);
    for (let f = 0; f < 5; f++) turned(s, d, [[2.9, 5.1 + F * f], [2.9, 5.1 + F * (f + 1)]], 'glaze', WHITE, 8);
    turned(s, d, [[2.9, 22.1], [2.9, 22.9], [0, 23.2]], 'tiles', WHITE, 8);
  },

  leonardo(k, near) {
    const { sheet, wall, flat, ledge, block, chain, quad } = k, L = 68.6, F = 2.72, UP = 6.9, TOP = UP + F * 4 + 0.7, y = f => UP + F * f;
    // concrete, with bays of green glass from the second floor up and a lower front of blue-green glass between two solid ends
    const glassy = [14.5, 53.5];
    const bays = [2.5, 6.2, ...Array.from({ length: 10 }, (_, i) => 16.7 + i * 3.85), 58.2, 64.6];
    wall([0, 0], [L, 0], UP, TOP, 'slit', 3.43, F, WHITE);
    for (const [a, b] of [[0, glassy[0]], [glassy[1], L]]) wall([a, 0], [b, 0], -1.5, UP, 'concrete', 4, 4, OCHRE);
    wall([glassy[0], 0], [glassy[1], 0], -1.5, 4.2, 'teal', 6, 9), wall([glassy[0], 0.02], [glassy[1], 0.02], 4.2, UP, 'teal', 7, 9);
    { // the glass leans out over the door
      const [a, b] = glassy, m = 7; for (let i = 0; i < m; i++) { const u = a + ((b - a) * i) / m, v = a + ((b - a) * (i + 1)) / m; quad([[u, 4.1, 1.7], [v, 4.1, 1.7], [v, UP - 0.2, 0.7], [u, UP - 0.2, 0.7]], [0, 0.35, 0.94], 'teal', WHITE, 1.1, 0, 1, 0.5, 1); } ledge([a, 0], [b, 0], 4, 0.15, 1.72, GREEN);
      sheet([31, 1.76], [38, 1.76], 3.5, 4.1, 'red', WHITE), sheet([31.3, 1.8], [37.7, 1.8], 3.58, 4.02, 'w5', CREAM, 1, 0.1, 0.9), ledge([31, 0], [38, 0], 3.3, 0.2, 1.8, SMOKE);
    }
    for (const s of bays) {
      const w = 1.12, o = 0.85, c = [[s - w, 0], [s - w * 0.62, o], [s + w * 0.62, o], [s + w, 0]], low = s > glassy[0] && s < glassy[1] ? UP - 0.3 : UP;
      chain(c, (p, q, i) => { for (let f = 0; f < 4; f++) sheet(p, q, f ? y(f) : low, y(f + 1), 'bay', WHITE, 1, i === 1 ? 0 : 0.34, i === 1 ? 1 : 0.66); });
      quad([[c[0][0], y(4), 0], [c[1][0], y(4), o], [c[2][0], y(4), o], [c[3][0], y(4), 0]], [0, 1, 0], 'concrete', OCHRE), quad([[c[3][0], low, 0], [c[2][0], low, o], [c[1][0], low, o], [c[0][0], low, 0]], [0, -1, 0], 'concrete', OCHRE, 0.5);
    }
    // the top goes up and down in the middle
    for (let i = 0; i < 4; i++) { const a = 17 + i * 7.7, b = a + 7.7, V = [[a, TOP - 0.1], [b, TOP - 0.1], [b - 2, TOP + 1.3], [a + 2, TOP + 1.3]]; for (const d of [0, -4]) quad((d ? [1, 0, 3, 2] : [0, 1, 2, 3]).map(j => [V[j][0], V[j][1], d]), [0, 0, d ? -1 : 1], 'concrete', OCHRE); quad([[a + 2, TOP + 1.3, 0], [b - 2, TOP + 1.3, 0], [b - 2, TOP + 1.3, -4], [a + 2, TOP + 1.3, -4]], [0, 1, 0], 'concrete', OCHRE), quad([[a, TOP - 0.1, -4], [a, TOP - 0.1, 0], [a + 2, TOP + 1.3, 0], [a + 2, TOP + 1.3, -4]], [-0.6, 0.8, 0], 'concrete', OCHRE), quad([[b, TOP - 0.1, 0], [b, TOP - 0.1, -4], [b - 2, TOP + 1.3, -4], [b - 2, TOP + 1.3, 0]], [0.6, 0.8, 0], 'concrete', OCHRE); }
    // its other sides, down East Street and Black Lion Street, and the back
    const R = [[L, 0], [67.8, -29.9], [84.5, -32], [88.6, -37], [89, -45.4], [59.6, -47], [1.9, -44], [-0.1, -84.3], [23.9, -83.4], [30, -86], [26.8, -102.5], [-19.3, -100.3], [-11.6, -43.5], [-11, -29.3], [-5.5, -29.8], [-7, -5.4], [-3.7, -5.6], [0, 0]];
    chain(R, (p, q) => { wall(p, q, -3.5, 4, 'concrete', 4, 4, OCHRE), wall(p, q, 4, TOP, 'slit', 3.4, F); });
    const S = R.map(v => new THREE.Vector2(...v)); for (const t of THREE.ShapeUtils.triangulateShape(S, [])) { const v = t.map(i => [R[i][0], TOP, R[i][1]]), up = (v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]) > 0; quad(up ? [...v, v[2]] : [v[0], v[2], v[1], v[1]], [0, 1, 0], 'concrete', OCHRE, 0.9, 0.1, 0.5, 0.1, 0.5); }
    sheet([L + 0.1, -5], [L + 0.1, -12], 12, 16.5, 'red', WHITE);
  },
};

export function hotels(city, scene) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: picture(), alphaTest: 0.5 }), made = [];
  mat.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.07, .066, .06);'));
  for (const [name, h] of Object.entries(HOTELS)) {
    if (!h.part && city.hotels[name] === undefined) continue;
    const l = Math.hypot(h.b[0] - h.a[0], h.b[1] - h.a[1]), lod = new THREE.LOD(), mid = spot(h, l / 2, -12), floor = Math.min(...[0.1, 0.5, 0.9].map(t => city.floor(...spot(h, l * t, 2)))) + 0.1;
    for (const [near, from] of [[true, 0], [false, AWAY]]) {
      const P = new Pen(true);
      BUILD[name](maker(P, near), near);
      const m = P.mesh(mat);
      m.castShadow = m.receiveShadow = true, (m.matrixAutoUpdate = true), m.position.set(-l / 2, 0, 12);
      const g = new THREE.Group(); g.add(m), lod.addLevel(g, from, 0.05);
    }
    lod.addLevel(new THREE.Object3D(), 1500);
    lod.position.set(mid[0], floor, mid[1]), (lod.rotation.y = -Math.atan2(h.b[1] - h.a[1], h.b[0] - h.a[0])), lod.updateMatrixWorld(true), (lod.name = name);
    scene.add(lod), made.push(lod);
  }
  return made;
}
