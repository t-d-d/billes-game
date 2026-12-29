// Draws what stands along Madeira Drive below Marine Parade: the cast iron arches of Madeira Terrace, painted turquoise and cream and shut off
// with a mesh, the deck on top, the stone colonnade with its shops, the hall with the lift tower and its roof like a pagoda, and arches in the
// brick and under Duke's Mound. One picture painted here holds all of the fronts. Made by looking at photographs, which are not used as
// pictures here; the wall paintings and the shops' boards are our own, and there are no logos. Where it stands is in madeiradata.js.
import * as THREE from 'three';
import { col, paint } from './paint.js';
import { TERRACE, COLONNADE, HALL, HALLTOP, BRICKARCHES, LOW, BOLLARDS, AQUARIUM, KIOSKS, KIOSK, STAIRS, IVY } from './madeiradata.js';

const W = 2048, H = 1024, TURQ = '#4fb5a3', DARK = '#2f7f74', CREAM = '#efe6cc';
// where each front is in the picture, x, y, wide, high, and how big that is in metres
const CELL = { arch: [0, 0, 512, 585, 5.6, 6.4], hall: [520, 0, 336, 608, 4.2, 7.6], tower: [864, 0, 240, 608, 6, 15.2], stone: [1112, 0, 400, 445, 4.5, 5], ivy: [1112, 456, 400, 172, 8, 3.4], low: [1530, 0, 360, 300, 4, 3.4], door: [1530, 306, 180, 300, 2.9, 3.6], art: [1716, 306, 180, 300, 2.9, 3.6], white: [4, 904, 56, 56, 1, 1], ashlar: [72, 900, 500, 120, 5, 1.2], brick: [580, 900, 500, 120, 5, 1.2], tar: [1088, 900, 480, 120, 6, 1.5], shade: [1576, 904, 100, 100, 1, 1] };
for (let i = 0; i < 8; i++) CELL['shop' + i] = [i * 256, 640, 256, 248, 4.25, 4.1];

const sheet = () => paint(W, H, g => {
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, box = (c, x, y, w, h) => { g.fillStyle = c, g.fillRect(x, y, w, h); };
  // draws in a cell, in metres, with 0, 0 at the foot of its left side
  const cell = (k, f) => { const [x, y, w, h, m, n] = CELL[k]; g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), g.translate(x, y + h), g.scale(w / m, -h / n), f(m, n), g.restore(); };
  const line = (c, w, ...p) => { g.strokeStyle = c, (g.lineWidth = w), g.beginPath(), p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))), g.stroke(); };
  const bow = (x, r, y, k = 1) => { g.beginPath(), g.moveTo(x - r, 0), g.lineTo(x - r, y), g.ellipse(x, y, r, r * k, 0, Math.PI, 0, true), g.lineTo(x + r, 0), g.closePath(); };
  const words = (t, x, y, h, c, most) => { g.save(), g.translate(x, y), g.scale(1, -1), (g.font = `bold ${h}px sans-serif`), (g.textAlign = 'center'), (g.textBaseline = 'middle'), (g.fillStyle = c), g.fillText(t, 0, 0, most), g.restore(); };
  const dirt = (w, h, n, a) => { for (let i = 0; i < n; i++) { const x = rnd() * w, l = h * (0.2 + rnd() * 0.6); const q = g.createLinearGradient(0, h, 0, h - l); q.addColorStop(0, `rgba(40,32,24,${a})`), q.addColorStop(1, 'rgba(40,32,24,0)'), box(q, x, h - l, 0.05 + rnd() * 0.3, l); } };
  const stones = (w, h, c, k = 0.4, l = 0.9) => { box('#8f8672', 0, 0, w, h); for (let j = 0; j * k < h; j++) for (let i = -1; i * l < w; i++) { const v = 0.9 + rnd() * 0.16; g.fillStyle = `rgb(${c.map(q => q * v)})`, g.fillRect((i + (j % 2) / 2) * l + 0.01, j * k + 0.01, l - 0.02, k - 0.02); } };
  const bricks = (w, h) => { box('#83766a', 0, 0, w, h); for (let j = 0; j * 0.075 < h; j++) for (let i = -1; i * 0.225 < w; i++) { const v = 0.8 + rnd() * 0.36; g.fillStyle = `rgb(${142 * v},${66 * v},${50 * v})`, g.fillRect((i + (j % 2) / 2) * 0.225 + 0.006, j * 0.075 + 0.006, 0.213, 0.063); } };
  cell('arch', (w, h) => {
    g.clearRect(0, 0, w, h);
    const m = w / 2, r = m - 0.24, y0 = 3.75, k = 0.72;
    box(CREAM, 0, y0 - 0.1, w, h - y0 + 0.1);
    // the lattice beside each arch
    g.save(), g.beginPath(), g.rect(0, y0, w, 2), g.clip();
    for (let i = -14; i < 34; i++) line('rgba(60,96,88,.85)', 0.05, [i * 0.24, y0 - 0.1], [i * 0.24 + 2.2, y0 + 2.1]), line('rgba(60,96,88,.85)', 0.05, [i * 0.24, y0 + 2.1], [i * 0.24 + 2.2, y0 - 0.1]);
    g.restore();
    g.globalCompositeOperation = 'destination-out', bow(m, r, y0, k), g.fill(), (g.globalCompositeOperation = 'source-over');
    for (const [e, c, l] of [[0, DARK, 0.2], [0, TURQ, 0.14], [-0.16, CREAM, 0.07]]) { g.strokeStyle = c, (g.lineWidth = l), g.beginPath(), g.ellipse(m, y0, r + e, (r + e) * k, 0, 0, Math.PI), g.stroke(); }
    // the boss at the top, and the beam with its panels
    g.fillStyle = TURQ, g.beginPath(), g.arc(m, y0 + r * k + 0.02, 0.2, 0, 7), g.fill(), (g.fillStyle = CREAM), g.beginPath(), g.arc(m, y0 + r * k + 0.02, 0.1, 0, 7), g.fill();
    box(TURQ, 0, 5.78, w, 0.62), box(DARK, 0, 5.78, w, 0.05), box(DARK, 0, 6.3, w, 0.04);
    for (let i = 0; i < 8; i++) box(CREAM, i * 0.7 + 0.08, 5.93, 0.54, 0.28), box(DARK, i * 0.7 + 0.14, 5.98, 0.42, 0.05);
    // the mesh that shuts it off
    box('#29332f', 0, 0, w, 3);
    for (let i = -14; i < 26; i++) line('#4d9488', 0.028, [i * 0.22, 0], [i * 0.22 + 3, 3]), line('#4d9488', 0.028, [i * 0.22 + 3, 0], [i * 0.22, 3]);
    for (const x of [0.2, m, w - 0.2]) line(TURQ, 0.09, [x, 0], [x, 3.06]);
    line(TURQ, 0.09, [0, 3], [w, 3]), line(TURQ, 0.07, [0, 0.12], [w, 0.12]);
    for (const x of [0, w]) box(DARK, x - 0.15, 0, 0.3, y0 + 0.2), box(TURQ, x - 0.12, 0, 0.24, y0 + 0.2), box(CREAM, x - 0.22, y0 - 0.25, 0.44, 0.28), box(TURQ, x - 0.2, 0, 0.4, 0.7);
  });
  // ivy that hangs down over the wall, ragged below
  cell('ivy', (w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const x = rnd() * w, far = h * (0.35 + 0.42 * Math.sin((x / w) * Math.PI) + 0.12 * Math.sin(x * 2.3) + 0.08 * Math.sin(x * 5.1)) * Math.min(1, x * 1.4, (w - x) * 1.4), y = h - rnd() * far, k = 0.6 + rnd() * 0.7; g.fillStyle = `rgb(${62 * k},${88 * k},${34 * k})`, g.beginPath(), g.ellipse(x, y, 0.1 + rnd() * 0.08, 0.09, rnd() * 3, 0, 7), g.fill(); }
  });
  const glazed = (m, r, y0) => { // a tall window with a round head
    g.fillStyle = '#24343a', bow(m, r, y0), g.fill(), g.save(), bow(m, r, y0), g.clip();
    for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(170,205,215,${rnd() * 0.3})`; g.fillRect(m - r + rnd() * 2 * r, rnd() * (y0 + r), 0.5, 0.7); }
    for (const e of [-0.5, 0, 0.5]) line(TURQ, 0.08, [m + e * r, 0], [m + e * r, y0 + r]);
    for (let y = 0.9; y < y0 + 0.3; y += 0.95) line(TURQ, 0.07, [m - r, y], [m + r, y]);
    g.restore(), (g.strokeStyle = CREAM), (g.lineWidth = 0.2), bow(m, r + 0.05, y0), g.stroke();
  };
  cell('hall', (w, h) => { bricks(w, h), g.save(), g.translate(0, 0.9), glazed(w / 2, 1.45, 3.9), g.restore(), box('#7d3a2e', 0, 0, w, 0.9), box(CREAM, 0, 0.84, w, 0.14), box(CREAM, 0, h - 0.95, w, 0.2), box(CREAM, 0, h - 0.24, w, 0.24), box('#b9ae92', 0, h - 0.98, w, 0.05), dirt(w, h, 8, 0.12); });
  cell('tower', (w, h) => {
    bricks(w, h);
    for (const x of [0, w - 0.6]) box('#7d3a2e', x, 0, 0.6, h);
    box('#26302f', 2.1, 0, 1.8, 2.7), line(TURQ, 0.14, [2.1, 0], [2.1, 2.75], [3.9, 2.75], [3.9, 0]), line(TURQ, 0.08, [3, 0], [3, 2.7]);
    for (const y of [4.6, 8]) g.save(), g.translate(0, y), glazed(w / 2, 0.7, 1.4), g.restore();
    for (const y of [3.5, 7.2, 10.6, h - 0.35]) box(CREAM, 0, y, w, 0.26);
    for (const x of [1.1, 2.55, 4]) g.save(), g.translate(x + 0.45, 11.4), glazed(0, 0.48, 1.7), g.restore();
  });
  cell('stone', (w, h) => {
    stones(w, h, [226, 214, 184], 0.36, 0.9), glazedStone(w / 2, 1.35, 2.35);
    box('#ddd0ae', 0, h - 1.3, w, 0.16), box('#ddd0ae', 0, h - 0.14, w, 0.14);
    for (let x = 0.12; x < w; x += 0.3) { box('#6d6552', x, h - 1.02, 0.14, 0.76); }
    box('#e9dfc4', 0, h - 1.14, 0.42, 1.14), dirt(w, h, 10, 0.1);
  });
  function glazedStone(m, r, y0) { g.fillStyle = '#2b3a40', bow(m, r, y0, 0.8), g.fill(), g.save(), bow(m, r, y0, 0.8), g.clip(), line('#e9e4d2', 0.09, [m, 0], [m, 9]); for (const e of [-0.5, 0.5]) line('#e9e4d2', 0.06, [m + e * r, 0], [m + e * r, 9]); line('#e9e4d2', 0.08, [0, 2.2], [9, 2.2]), g.restore(), (g.strokeStyle = '#efe6cd'), (g.lineWidth = 0.22), bow(m, r + 0.08, y0, 0.8), g.stroke(); }
  cell('low', (w, h) => {
    stones(w, h, [205, 196, 172], 0.3, 0.7), (g.fillStyle = '#f0eee6'), bow(w / 2, 1.55, 1.5, 0.85), g.fill(), box('#2f6b52', w / 2 - 0.5, 0, 1, 2.05), line('#dfe8e2', 0.05, [w / 2 - 0.5, 0], [w / 2 - 0.5, 2.08], [w / 2 + 0.5, 2.08], [w / 2 + 0.5, 0]);
    g.save(), bow(w / 2, 1.55, 1.5, 0.85), g.clip(), box('#33433f', 0, 2.1, w, 1);
    for (let i = -6; i < 24; i++) line('#e9e6da', 0.04, [i * 0.2, 2.1], [i * 0.2 + 1, 3.1]), line('#e9e6da', 0.04, [i * 0.2 + 1, 2.1], [i * 0.2, 3.1]);
    g.restore(), (g.strokeStyle = '#cbbf9f'), (g.lineWidth = 0.16), bow(w / 2, 1.6, 1.5, 0.85), g.stroke(), box('#d8ccab', 0, h - 0.22, w, 0.22), dirt(w, h, 10, 0.12);
  });
  const mouth = f => (w, h) => { bricks(w, h), g.save(), bow(w / 2, 1.15, 1.7), g.clip(), f(w, h), g.restore(); for (let a = 0; a <= 18; a++) { const v = (a / 18) * Math.PI; g.save(), g.translate(w / 2 + Math.cos(v) * 1.28, 1.7 + Math.sin(v) * 1.28), g.rotate(v), box(a % 2 ? '#7d3a2e' : '#a25a45', -0.13, -0.1, 0.26, 0.2), g.restore(); } };
  cell('door', mouth((w, h) => { box('#222726', 0, 0, w, h), line('#39423f', 0.05, [w / 2, 0], [w / 2, h]); for (const x of [0.5, 0.85, 1.15, 1.75, 2.05, 2.4]) line('#2f3735', 0.03, [x, 0], [x, 2]); line('#4a544f', 0.08, [0, 1.95], [w, 1.95]); }));
  cell('art', mouth((w, h) => {
    box('#1f6f8f', 0, 0, w, h), box('#f0c24a', 0, 0, w, 0.9);
    for (const [x, y, r, c] of [[0.7, 2.1, 0.55, '#ef7f5a'], [2.1, 1.7, 0.7, '#f4e6c8'], [1.45, 2.6, 0.35, '#7fc6b0'], [1.2, 0.9, 0.5, '#d8456a'], [2.35, 0.7, 0.4, '#3fa796']]) g.fillStyle = c, g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(), (g.strokeStyle = '#14323f'), (g.lineWidth = 0.05), g.stroke();
    for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? '#fff4dc' : '#14323f', (g.lineWidth = 0.07), g.beginPath(); for (let x = 0; x < w; x += 0.1) g.lineTo(x, 0.35 + i * 0.16 + Math.sin(x * 4 + i) * 0.1); g.stroke(); }
  }));
  // the shops under the colonnade: what the board says, its colour, the letters, the frame, and what is in the window
  const SHOPS = [['SEAFRONT CAFE', '#b3272d', '#fff', '#b3272d', 0], ['GIFTS & SOUVENIRS', '#22356f', '#fff', '#f0f0ec', 1], ['', '#2f6b4c', '#fff', '#2f6b4c', 2], ['FIRST AID', '#efe6cc', '#1d4d7a', '#efe6cc', 3], ['BEACH GOODS', '#f0c33c', '#a32a2a', '#2c7fa6', 4], ['FISH & CHIPS', '#23507f', '#fff', '#e9e6da', 0], ['ICE CREAM', '#f3b6c4', '#8a2350', '#f6efe4', 5], ['', '#8b8f8c', '#fff', '#8b8f8c', 6]];
  SHOPS.forEach(([t, board, ink, frame, sort], i) => cell('shop' + i, (w, h) => {
    box('#e3d9bd', 0, 0, w, h), box(frame, 0.2, 0, w - 0.4, 3.1), box(board, 0.2, 2.75, w - 0.4, 0.62), t && words(t, w / 2, 3.06, 0.4, ink, w - 0.8);
    if (sort === 2 || sort === 6) { for (let y = 0.1; y < 2.6; y += 0.13) box(y % 0.26 < 0.13 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.16)', 0.4, y, w - 0.8, 0.1); if (sort === 2) line('#1d4a34', 0.05, [w / 2, 0], [w / 2, 2.7]); return; }
    box('#26333a', 0.38, 0.62, 1.95, 2), box('#1e2a30', 2.5, 0, 1.2, 2.62), line(frame, 0.07, [1.35, 0.62], [1.35, 2.62]), box('rgba(200,225,230,.18)', 0.45, 1.4, 0.8, 1.1);
    if (sort === 1) { // the union flag over the window, and postcards
      g.save(), g.beginPath(), g.rect(0.38, 1.5, 1.95, 1.1), g.clip(), box('#23366e', 0, 1.5, 3, 1.1);
      for (const [c, l] of [['#f0f0f0', 0.22], ['#b8283a', 0.09]]) line(c, l, [0.38, 1.5], [2.33, 2.6]), line(c, l, [0.38, 2.6], [2.33, 1.5]);
      box('#f0f0f0', 1.17, 1.5, 0.36, 1.1), box('#f0f0f0', 0.38, 1.88, 1.95, 0.36), box('#b8283a', 1.26, 1.5, 0.18, 1.1), box('#b8283a', 0.38, 1.97, 1.95, 0.18), g.restore();
    }
    const gay = ['#e2574c', '#f2c14e', '#4aa3c7', '#f4f0e6', '#6fbf73', '#e88bb0'];
    if (sort !== 3) for (let k = 0; k < 16; k++) box(gay[(k * 5 + i) % 6], 0.45 + (k % 8) * 0.23, 0.68 + (k >> 3) * 0.32, 0.17, 0.25);
    else box('#fff', 0.9, 1.1, 0.9, 0.9), box('#2f8f5b', 1.25, 1.18, 0.2, 0.74), box('#2f8f5b', 0.98, 1.45, 0.74, 0.2);
    if (sort === 4) for (let k = 0; k < 4; k++) g.fillStyle = gay[k], g.beginPath(), g.arc(2.62 + k * 0.32, 1.9 + (k % 2) * 0.2, 0.17, 0, 7), g.fill();
  }));
  box('#fff', 0, 900, 68, 64), cell('ashlar', (w, h) => (stones(w, h, [228, 217, 190], 0.4, 1), dirt(w, h, 10, 0.08))), cell('brick', bricks);
  cell('tar', (w, h) => { box('#8d8a84', 0, 0, w, h); for (let i = 0; i < 900; i++) box(`rgba(${rnd() > 0.5 ? '255,250,240' : '30,30,30'},${rnd() * 0.14})`, rnd() * w, rnd() * h, 0.03 + rnd() * 0.12, 0.02 + rnd() * 0.05); });
  box('#a3987f', 1572, 900, 108, 108);
});

let mat = null;
export const terraceMaterial = () => (mat ??= new THREE.MeshLambertMaterial({ map: sheet(), vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide }));
const WHITE = [255, 255, 255], IRON = col(TURQ), DEEP = col(DARK), STONE = col('#e6dcc0'), COPPER = col('#5d9484'), TIN = col('#9fb5b0'), WOOD = col('#7a5a3c'), PANE = col('#a9c4c4');
const BLUE = m => 1 - (640 + 160 * (1 - m / 1.25)) / 1024; // the row of railings in the picture of seawall.js

// M: a pen with places in this picture. D: one with those of seawall.js, for its railings
export function terrace(C, x0, z0, M, D, size = 256) {
  if (x0 > 2860 || x0 + size < 1500 || z0 > 1700 || z0 + size < 1240) return;
  const T = C.terrace, S = C.shore, w = S.wall.marine, here = p => p[0] >= x0 && p[0] < x0 + size && p[1] >= z0 && p[1] < z0 + size, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // out metres in front of the wall, with the corners of the wall shared out so that nothing gapes at them
  const along = (w, s, out) => { const [i, t] = w.on(s), k = Math.min(1, Math.max(0, t)), n = [0, 1].map(j => w.c[i][j] * (1 - k) + w.c[i + 1][j] * k), a = w.pts[i], b = w.pts[i + 1]; return [a[0] + (b[0] - a[0]) * k - n[0] * out, a[1] + (b[1] - a[1]) * k - n[1] * out]; }, at = (s, out) => along(w, s, out);
  const put = (pen, q, n, color, k, uv) => { for (const j of [0, 1, 2, 0, 2, 3]) pen.v(q[j][0] - x0, q[j][1], q[j][2] - z0, ...n, color, k, ...uv[j]); };
  const cellUv = (c, u0, u1, v0, v1) => { const [x, y, cw, ch] = CELL[c], e = 1.5, X = t => (x + e + (cw - 2 * e) * t) / W, Y = t => 1 - (y + ch - e - (ch - 2 * e) * t) / H; return [[X(u0), Y(v0)], [X(u1), Y(v0)], [X(u1), Y(v1)], [X(u0), Y(v1)]]; };
  // an upright piece of a cell from a to b, seen from the side of n
  const card = (c, a, b, ya, yb, ta, tb, n, k = 1, color = WHITE, u = [0, 1], v = [0, 1]) => put(M, [[a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], tb, b[1]], [a[0], ta, a[1]]], n, color, k, cellUv(c, ...u, ...v));
  const flat = (q, up, color, k = 1, c = 'white') => put(M, q, [0, up, 0], color, k, cellUv(c, 0, 1, 0, 1));
  const side = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l]; };
  // upright walls of a cell repeated round a list of corners, in the order of the sea on the right
  const wallOf = (c, a, b, y0, y1, color = WHITE, k = 1) => { const [, , , , m, h] = CELL[c], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / m)), r = Math.max(1, Math.round((y1 - y0) / h)), N = side(a, b), p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) card(c, p(i / n), p((i + 1) / n), y0 + ((y1 - y0) * j) / r, y0 + ((y1 - y0) * j) / r, y0 + ((y1 - y0) * (j + 1)) / r, y0 + ((y1 - y0) * (j + 1)) / r, N, k, color); };
  const block = (q, y0, y1, color, k = 1, c = 'white') => { q.forEach((a, i) => { const b = q[(i + 1) % q.length]; card(c, a, b, y0, y0, y1, y1, side(a, b), k * (0.86 + 0.14 * Math.abs(side(a, b)[0])), color); }); if (q.length === 4) flat(q.map(p => [p[0], y1, p[1]]), 1, color, k); };
  const square = (p, r) => [[-r, -r], [-r, r], [r, r], [r, -r]].map(q => [p[0] + q[0], p[1] + q[1]]);
  const round = (p, y0, y1, r, color, n = 8, r1 = r) => { const v = i => [Math.cos((i / n) * 6.2832), Math.sin((i / n) * 6.2832)], uv = cellUv('white', 0, 1, 0, 1); for (let i = 0; i < n; i++) { const a = v(i + 1), b = v(i); put(M, [[p[0] + a[0] * r, y0, p[1] + a[1] * r], [p[0] + b[0] * r, y0, p[1] + b[1] * r], [p[0] + b[0] * r1, y1, p[1] + b[1] * r1], [p[0] + a[0] * r1, y1, p[1] + a[1] * r1]], [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], color, 1, uv); } };
  const rail = (a, b, ya, yb, s0, s1) => put(D, [[a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + 1.24, b[1]], [a[0], ya + 1.24, a[1]]], [0, 0.6, 0.8], WHITE, 1, [[s0 / 8, BLUE(0.01)], [s1 / 8, BLUE(0.01)], [s1 / 8, BLUE(1.24)], [s0 / 8, BLUE(1.24)]]);
  // how high a deck is at s: its middle is where the ground was measured
  const top = (d, s, out) => { let h = null, e = 0; while (h === null && e < 3) { h = d.high(...at(s + e, out / 2)) ?? d.high(...at(s - e, out / 2)); e += 0.2; } return h; }, foot = p => S.ground(...p, C.ground0(...p), -1);
  const bays = ({ from, to, bay }, f) => { const a = w.byX(from), b = w.byX(to), n = Math.round((b - a) / bay); for (let i = 0; i < n; i++) { const s0 = a + ((b - a) * i) / n, s1 = a + ((b - a) * (i + 1)) / n; if (here(at((s0 + s1) / 2, 4))) f(s0, s1, i, n); } };
  // a deck with its edge, seen from above and from below
  const floorOf = (d, out, s0, s1, edge, y0, y1, thick) => {
    const [a, b, c, e] = [at(s0, 0), at(s1, 0), at(s1, out), at(s0, out)];
    flat([[a[0], y0 + 0.04, a[1]], [e[0], y0 + 0.04, e[1]], [c[0], y1 + 0.04, c[1]], [b[0], y1 + 0.04, b[1]]], 1, WHITE, 1, 'tar');
    flat([[a[0], y0 - thick, a[1]], [b[0], y1 - thick, b[1]], [c[0], y1 - thick, c[1]], [e[0], y0 - thick, e[1]]], -1, edge, 1);
  };
  const N = (s0, s1) => side(at(s0, 5), at(s1, 5));

  // Madeira Terrace
  bays(TERRACE, (s0, s1, i, n) => {
    const O = TERRACE.out, y0 = top(T.deck, s0, O), y1 = top(T.deck, s1, O), f = O - 0.12, a = at(s0, f), b = at(s1, f), g0 = foot(at(s0, O + 0.4)), g1 = foot(at(s1, O + 0.4)), nn = N(s0, s1), x = (a[0] + b[0]) / 2;
    floorOf(T.deck, O, s0, s1, STONE, y0, y1, 0.5);
    card('shade', at(s0, 2.2), at(s1, 2.2), g0, g1, y0 - 0.4, y1 - 0.4, nn, 0.8);
    if (x < 2391 || x > 2450) card('arch', a, b, g0 - 0.1, g1 - 0.1, y0 - 0.02, y1 - 0.02, nn);
    // the edge of the deck stands out over the arches; an iron column at each
    const c = at(s0, O + 0.22), e = at(s1, O + 0.22);
    card('white', c, e, y0 - 0.2, y1 - 0.2, y0 + 0.06, y1 + 0.06, nn, 1, IRON), flat([[a[0], y0 - 0.2, a[1]], [b[0], y1 - 0.2, b[1]], [e[0], y1 - 0.2, e[1]], [c[0], y0 - 0.2, c[1]]], -1, DEEP), flat([[a[0], y0 + 0.06, a[1]], [c[0], y0 + 0.06, c[1]], [e[0], y1 + 0.06, e[1]], [b[0], y1 + 0.06, b[1]]], 1, IRON);
    if (x < 2391 || x > 2450) round(at(s0, O + 0.02), g0 - 0.1, g0 + 3.7, 0.12, IRON, 6), block(square(at(s0, O + 0.02), 0.2), g0 - 0.1, g0 + 0.6, IRON), block(square(at(s0, O + 0.02), 0.22), g0 + 3.55, g0 + 3.85, STONE);
  });
  // the stone colonnade: shops at the back, round columns, a square pier with a lantern at every fourth, and a flat roof with stone balusters
  bays(COLONNADE, (s0, s1, i, n) => {
    const O = COLONNADE.out, y0 = top(T.roof, s0, O), y1 = top(T.roof, s1, O), g0 = foot(at(s0, O)), g1 = foot(at(s1, O)), nn = N(s0, s1), y = y0 - 0.62;
    floorOf(T.roof, O, s0, s1, STONE, y0, y1, 0.6);
    card('shop' + (i * 3 % 8), at(s0, 2.4), at(s1, 2.4), g0, g1, y0 - 0.55, y1 - 0.55, nn);
    for (const [o, h0, h1, c] of [[O - 0.1, -0.75, 0.06, STONE], [O + 0.12, -0.14, 0.1, STONE]]) { const a = at(s0, o), b = at(s1, o); card('white', a, b, y0 + h0, y1 + h0, y0 + h1, y1 + h1, nn, 1, c); }
    { const [a, b, c, e] = [at(s0, O - 0.3), at(s1, O - 0.3), at(s1, O + 0.12), at(s0, O + 0.12)]; flat([[a[0], y0 + 0.1, a[1]], [e[0], y0 + 0.1, e[1]], [c[0], y1 + 0.1, c[1]], [b[0], y1 + 0.1, b[1]]], 1, STONE), flat([[e[0], y0 - 0.14, e[1]], [a[0], y0 - 0.14, a[1]], [b[0], y1 - 0.14, b[1]], [c[0], y1 - 0.14, c[1]]], -1, STONE, 0.7); }
    const p = at(s0, O - 0.4), big = i % 4 === 0;
    if (big) block(square(p, 0.36), g0 - 0.1, y, WHITE, 1, 'ashlar'), block(square(p, 0.3), y0, y0 + 1.15, STONE), round(p, y0 + 1.15, y0 + 1.5, 0.05, DEEP, 5), round(p, y0 + 1.5, y0 + 1.95, 0.14, PANE, 6, 0.24), round(p, y0 + 1.95, y0 + 2.2, 0.28, DEEP, 6, 0.02);
    else round(p, g0 - 0.1, y - 0.2, 0.27, STONE, 10, 0.22), block(square(p, 0.34), g0 - 0.1, g0 + 0.25, STONE), block(square(p, 0.33), y - 0.22, y, STONE);
    { const m = at((s0 + s1) / 2, O - 0.4), e = (g0 + g1) / 2; round(m, e - 0.1, (y0 + y1) / 2 - 0.82, 0.27, STONE, 10, 0.22), block(square(m, 0.34), e - 0.1, e + 0.25, STONE), block(square(m, 0.33), y - 0.22, y + 0.02, STONE); }
  });
  // railings, where the way says so: iron along the terrace, balusters along the colonnade
  T.deck.rails.forEach((q, i) => { const a = [q[0], q[2]], b = [q[3], q[5]]; if (here(mid(a, b))) rail(a, b, q[1] + 0.1, q[4] + 0.1, i, i + 1); });
  for (const q of T.roof.rails) {
    const a = [q[0], q[2]], b = [q[3], q[5]], p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], y = q[1];
    if (!here(mid(a, b))) continue;
    for (const t of [0.17, 0.5, 0.83]) round(p(t), y + 0.08, y + 0.5, 0.06, STONE, 5, 0.1), round(p(t), y + 0.5, y + 0.86, 0.1, STONE, 5, 0.06);
    const n = side(a, b), e = 0.13, o = (v, s) => [v[0] + n[0] * e * s, v[1] + n[2] * e * s]; block([o(a, -1), o(a, 1), o(b, 1), o(b, -1)], y + 0.86, y + 1.02, STONE);
  }
  for (const [i, [ax, az, bx, bz]] of T.ends.entries()) {
    const a = [ax, az], b = [bx, bz];
    if (!here(mid(a, b))) continue;
    const d = i < 2 ? T.deck : T.roof, y = d.high(...(i % 2 ? [ax - 0.4, az] : [ax + 0.4, az + 0.3])) ?? d.p[i % 2 ? d.p.length - 1 : 0][2], g = foot(mid(a, b)), full = at(w.find(ax, az).s, 0.05);
    wallOf(i < 2 ? 'brick' : 'ashlar', i % 2 ? b : full, i % 2 ? full : b, g - 0.3, y);
    if (i < 2) rail(a, b, y + 0.1, y + 0.1, 0, 3); else block([a, b, [b[0] + 0.25, b[1]], [a[0] + 0.25, a[1]]], y, y + 1.02, STONE);
  }
  // ivy over the wall, and in front of the double stairs
  for (const [x, long, h, out] of IVY) { const s = w.byX(x), a = at(s - long / 2, out), b = at(s + long / 2, out), y = w.top(s) - 0.1; if (here(mid(a, b))) card('ivy', a, b, y - h, y - h, y, y, N(s - 1, s + 1)); }
  // the end of the landing at the top of the stairs that come up from Madeira Drive
  for (const [q, d, out] of [[STAIRS[0], T.roof, COLONNADE.out], [STAIRS[5], T.deck, TERRACE.out]]) { const s = w.byX(q.path[3][1]) + 1.09, a = at(s, out + 2.02), b = at(s, out - 0.1), c = at(s - 1.3, out + 2.02), y = top(d, s - 2, out); if (here(a)) for (const [p, q] of [[a, b], [c, a]]) card('ashlar', p, q, foot(a) - 0.2, foot(a) - 0.2, y, y, side(p, q), 1, WHITE, [0, 0.4]); }
  // shelters with a seat along the back
  for (const [s0, s1] of T.shelters) {
    if (!here(at((s0 + s1) / 2, 1))) continue;
    const y = top(T.deck, (s0 + s1) / 2, TERRACE.out), q = (a, b, o, e) => [at(a, o), at(a, e), at(b, e), at(b, o)], n = Math.round((s1 - s0) / 3);
    block(q(s0, s1, 0.15, 0.3), y, y + 2.5, STONE), block(q(s0 - 0.2, s1 + 0.2, 0.05, 2.7), y + 2.5, y + 2.68, IRON), block(q(s0 + 0.3, s1 - 0.3, 0.3, 0.85), y + 0.36, y + 0.46, WOOD);
    flat(q(s0 - 0.2, s1 + 0.2, 0.05, 2.7).reverse().map(p => [p[0], y + 2.49, p[1]]), -1, STONE, 0.75);
    for (let i = 0; i <= n; i++) round(at(s0 + ((s1 - s0) * i) / n, 2.45), y, y + 2.5, 0.07, IRON, 6);
  }
  // the hall, with a canopy of tin along its front
  const hy = foot([2421, 1536]);
  if (here([2421, 1530])) {
    const y = hy + HALLTOP, q = HALL;
    q.forEach((a, i) => { const b = q[(i + 1) % q.length], front = i === 0 || i === 2 || i === 4; wallOf(front ? 'hall' : 'brick', a, b, hy - 0.2, y); if (front) { const n = side(a, b), f = (p, o) => [p[0] + n[0] * o, p[1] + n[2] * o], [c, d] = [f(a, 1.7), f(b, 1.7)]; put(M, [[a[0], hy + 3.9, a[1]], [c[0], hy + 3.3, c[1]], [d[0], hy + 3.3, d[1]], [b[0], hy + 3.9, b[1]]], [n[0] * 0.3, 0.95, n[2] * 0.3], TIN, 1, cellUv('white', 0, 1, 0, 1)), card('white', c, d, hy + 3.1, hy + 3.1, hy + 3.32, hy + 3.32, n, 1, IRON); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 4.2)); for (let k = 0; k <= m; k++) { const p = f([a[0] + ((b[0] - a[0]) * k) / m, a[1] + ((b[1] - a[1]) * k) / m], 1.6); round(p, hy - 0.1, hy + 3.2, 0.06, IRON, 5); } } });
    flat([q[0], q[5], q[6], q[7]].map(p => [p[0], y, p[1]]), 1, WHITE, 0.95, 'tar'), flat([q[2], q[3], q[4], q[1]].map(p => [p[0], y, p[1]]), 1, WHITE, 0.95, 'tar');
    // the lift: brick up to Marine Parade, and on it two roofs, one over the other
    const t = T.tower, m = t.reduce((v, p) => [v[0] + p[0] / 4, v[1] + p[1] / 4], [0, 0]), up = w.top(w.byX(2425)) + 4.2, grow = k => t.map(p => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]);
    const sign = side(t[0], t[1]), inwards = (m[0] - t[0][0]) * sign[0] + (m[1] - t[0][1]) * sign[2] > 0, T4 = inwards ? [...t].reverse() : t;
    T4.forEach((a, i) => { const b = T4[(i + 1) % 4]; card('tower', a, b, hy - 0.2, hy - 0.2, up, up, side(a, b)); });
    const roof = (k0, y0, k1, y1, c) => { const p = grow(k0), r = grow(k1); p.forEach((a, i) => { const j = (i + 1) % 4, n = side(p[i], p[j]), e = inwards ? -1 : 1; put(M, [[p[i][0], y0, p[i][1]], [p[j][0], y0, p[j][1]], [r[j][0], y1, r[j][1]], [r[i][0], y1, r[i][1]]], [n[0] * e * 0.6, 0.8, n[2] * e * 0.6], c, 1, cellUv('white', 0, 1, 0, 1)); }); };
    roof(1.5, up - 0.1, 1.05, up + 0.75, COPPER), roof(1.05, up + 0.75, 0.62, up + 1.7, COPPER), roof(0.62, up + 1.7, 0.6, up + 2.5, IRON), roof(0.95, up + 2.45, 0.6, up + 2.95, COPPER), roof(0.6, up + 2.95, 0.05, up + 4.3, COPPER), round(m, up + 4.2, up + 5.6, 0.05, DEEP, 5);
    // the little bridge to it from Marine Parade
    const s = w.find(...m).s, yb = w.top(s), [a, b, c, d] = [at(s - 1, -0.3), at(s + 1, -0.3), at(s + 1, 4.8), at(s - 1, 4.8)];
    flat([a, d, c, b].map(p => [p[0], yb + 0.05, p[1]]), 1, WHITE, 1, 'tar'), flat([a, b, c, d].map(p => [p[0], yb - 0.25, p[1]]), -1, IRON, 0.7);
    for (const [e, f] of [[a, d], [b, c]]) card('white', e, f, yb - 0.25, yb - 0.25, yb + 0.06, yb + 0.06, side(e, f), 1, IRON), rail(e, f, yb + 0.05, yb + 0.05, 0, 4);
  }
  // the aquarium: stone arches with balusters over them, and a flat roof as far as the wall of Marine Parade
  for (let i = 0; i + 1 < AQUARIUM.length; i++) {
    const a = AQUARIUM[i], b = AQUARIUM[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 4.5)), N = side(a, b), p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let k = 0; k < n; k++) {
      const c = p(k / n), d = p((k + 1) / n), m = mid(c, d), g = foot([1600, 1294]), y = g + 5;
      if (!here(m)) continue;
      card(l > 3 ? 'stone' : 'ashlar', c, d, g - 0.2, g - 0.2, y, y, N);
      const e = q => w.at(w.byX(q[0]), 0), [f, h] = [e(d), e(c)];
      flat([[c[0], y - 1.1, c[1]], [d[0], y - 1.1, d[1]], [f[0], y - 1.1, f[2]], [h[0], y - 1.1, h[2]]], 1, WHITE, 1, 'tar');
    }
  }
  for (const [x, z, c] of KIOSKS) {
    if (!here([x, z])) continue;
    const y = C.floor(x, z), q = square([x, z], KIOSK).reverse(), o = square([x, z], KIOSK + 0.35).reverse();
    q.forEach((a, i) => { const b = q[(i + 1) % 4]; card('stone', a, b, y, y, y + 3, y + 3, side(a, b).map(v => -v), 1, WHITE, [0, 1], [0, 0.72]); const e = o[i], f = o[(i + 1) % 4], n = side(e, f); for (const j of [0, 1, 2]) { const v = [[e[0], y + 2.95, e[1]], [f[0], y + 2.95, f[1]], [x, y + 5.6, z]][j]; M.v(v[0] - x0, v[1], v[2] - z0, -n[0] * 0.7, 0.7, -n[2] * 0.7, col(c), 1, 34 / W, 1 - 930 / H); } });
  }
  // arches in the brick below the ramp, and the low ones under Duke's Mound
  for (const [x, art] of BRICKARCHES) {
    const s = w.byX(x), a = at(s - 1.45, 4.16), b = at(s + 1.45, 4.16);
    if (!here(a)) continue;
    const g = foot(at(s, 4.6)), h = Math.min(3.6, (S.floor(...at(s, 2.6), g) - g) * 0.94);
    if (h > 1.6) card(art ? 'art' : 'door', a, b, g - 0.05, g - 0.05, g + h, g + h, N(s - 1, s + 1), 1, WHITE, [0, 1], [0, h / 3.6]);
  }
  { const m = S.wall.mound, a = m.byX(LOW.from), b = m.byX(LOW.to), n = Math.round((b - a) / LOW.bay); for (let i = 0; i < n; i++) { const s = a + ((b - a) * i) / n, e = a + ((b - a) * (i + 1)) / n, p = along(m, s, 0.12), q = along(m, e, 0.12); if (here(mid(p, q)) && m.top(s) - m.foot(s) > 2.2) card('low', p, q, m.foot(s) - 0.05, m.foot(e) - 0.05, Math.min(m.top(s), m.foot(s) + 3.4), Math.min(m.top(e), m.foot(e) + 3.4), side(p, q)); } }
  // stone bollards with a ball on each
  for (let x = BOLLARDS[0]; x < BOLLARDS[1]; x += BOLLARDS[2]) { const p = at(w.byX(x), BOLLARDS[3]), y = C.floor(...p); if (here(p)) round(p, y - 0.1, y + 0.5, 0.2, STONE, 8, 0.15), round(p, y + 0.5, y + 0.68, 0.1, STONE, 8, 0.2), round(p, y + 0.68, y + 0.86, 0.2, STONE, 8, 0.05); }
}
