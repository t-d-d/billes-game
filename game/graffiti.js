// Graffiti for the skatepark, painted on one sheet when the game starts. All of it is our own: plain cheerful words, faces and lines.
import { thin } from './lean.js';
import * as THREE from 'three';

// letters as strokes on a grid 4 wide and 6 high
const G = {
  A: [[0, 6, 2, 0, 4, 6], [1, 4, 3, 4]], B: [[0, 6, 0, 0, 2.6, 0, 3.4, 1.4, 2.4, 2.8, 0.4, 2.8], [2.4, 2.8, 3.8, 4.4, 2.8, 6, 0, 6]], C: [[4, 1, 2.6, 0, 0.8, 0.6, 0, 3, 0.8, 5.4, 2.6, 6, 4, 5]], D: [[0, 0, 0, 6, 2.4, 6, 4, 4.2, 4, 1.8, 2.4, 0, 0, 0]], E: [[4, 0, 0, 0, 0, 6, 4, 6], [0, 3, 3, 3]],
  F: [[4, 0, 0, 0, 0, 6], [0, 3, 3, 3]], G: [[4, 1, 2.6, 0, 0.8, 0.6, 0, 3, 0.8, 5.4, 2.6, 6, 4, 5, 4, 3.2, 2.4, 3.2]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]], I: [[2, 0, 2, 6]], K: [[0, 0, 0, 6], [4, 0, 0.4, 3.2, 4, 6]], L: [[0, 0, 0, 6, 3.8, 6]], M: [[0, 6, 0.4, 0, 2, 3.6, 3.6, 0, 4, 6]],
  N: [[0, 6, 0, 0, 4, 6, 4, 0]], O: [[2, 0, 0.4, 1, 0, 3, 0.4, 5, 2, 6, 3.6, 5, 4, 3, 3.6, 1, 2, 0]], P: [[0, 6, 0, 0, 2.8, 0, 4, 1.6, 2.8, 3.4, 0, 3.4]], R: [[0, 6, 0, 0, 2.8, 0, 3.8, 1.5, 2.8, 3.1, 0, 3.1], [1.8, 3.1, 4, 6]], S: [[3.8, 0.8, 2.2, 0, 0.4, 0.8, 0.6, 2.4, 3.4, 3.6, 3.8, 5.2, 2, 6, 0.2, 5.2]],
  T: [[0, 0, 4, 0], [2, 0, 2, 6]], U: [[0, 0, 0, 4.6, 1.2, 6, 2.8, 6, 4, 4.6, 4, 0]], V: [[0, 0, 2, 6, 4, 0]], W: [[0, 0, 0.8, 6, 2, 2.4, 3.2, 6, 4, 0]], Y: [[0, 0, 2, 3, 4, 0], [2, 3, 2, 6]], Z: [[0, 0, 4, 0, 0, 6, 4, 6]],
};
export const COLS = 4, ROWS = 8;
const W = 512, H = 256;
// which squares hold what
export const BIG = [...Array(20).keys()], TAGS = [20, 21, 22, 23], WAVE = [24, 25], FACES = [26, 27], SCRAWL = [28, 29, 30, 31];
const WORDS = ['WAVES', 'GULL', 'PIER', 'ZOOM', 'CHIPS', 'PEBBLE', 'SURF', 'LOOPS', 'FIZZ', 'BOUNCE', 'SUNNY', 'ROLLY', 'SALTY', 'KITES', 'SPLASH', 'TURBO', 'DIZZY', 'COMET', 'MINTY', 'RIPPLE'], SMALL = ['HOP', 'WHEELIE', 'SKIM', 'TIDE'];
// inside, inside lower down, outline, glow round it
const INKS = [['#ffffff', '#cfeaff', '#1d5fd0', '#8fd3ff'], ['#ffe34a', '#fff6b8', '#1b8fc4', '#ffffff'], ['#ff7a1c', '#ff5a10', '#241a18', '#e9e4da'], ['#f7b8d8', '#8fdcc6', '#20202a', '#f3e27a'], ['#ffffff', '#f3f3f3', '#17171c', '#e64a9b'], ['#38c6e6', '#1a86d8', '#101828', '#ffffff'], ['#ff5fa8', '#ffb0d0', '#3b1147', '#ffffff'], ['#b8f06a', '#3fbf6a', '#12301f', '#fff7c2'], ['#c79bff', '#7f5be0', '#1d1238', '#ffffff'], ['#ffd23c', '#ff7f2a', '#7a1420', '#ffffff']];

export function graffiti() {
  let s = 4242;
  const rnd = (a = 1, b = 0) => b + (a - b) * ((s = (s * 16807) % 2147483647) / 2147483647), pick = l => l[Math.floor(rnd() * l.length)];
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = COLS * W;
  c.height = ROWS * H;
  const at = (i, draw) => { g.save(); g.beginPath(); g.rect((i % COLS) * W + 2, Math.floor(i / COLS) * H + 2, W - 4, H - 4); g.clip(); g.translate((i % COLS) * W, Math.floor(i / COLS) * H); draw(); g.restore(); };
  // a patch of roller paint with ragged edges, for the words to stand on
  // the paint runs right to the ends, so that one patch carries on into the next along a wall
  const patch = color => { g.fillStyle = color; g.globalAlpha = 0.55; g.fillRect(0, 26, W, H - 40); for (let i = 0; i < 60; i++) { const x = rnd(W, -60), y = rnd(50, 2); g.globalAlpha = 0.3 + rnd(0.4); g.fillRect(x, y, rnd(170, 40), H - y - rnd(34, 0)); } g.globalAlpha = 1; };
  const drips = color => { g.strokeStyle = color; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = rnd(W - 60, 60), y = rnd(190, 150); g.lineWidth = rnd(5, 2); g.beginPath(), g.moveTo(x, y), g.lineTo(x + rnd(2, -2), y + rnd(56, 20)), g.stroke(); } };
  const word = (text, { x = 40, y = 52, w = W - 80, h = 150, fat = 30, lean = 0, jump = 10, square = false, layers }) => {
    const n = text.length, step = w / n, wide = step * 0.74, L = [...text].map((ch, i) => ({ ch, x: x + step * i + step * 0.13, y: y + rnd(jump, -jump), k: 0.88 + rnd(0.24), r: rnd(0.12, -0.12) }));
    g.lineJoin = square ? 'miter' : 'round';
    g.lineCap = square ? 'butt' : 'round';
    for (const [grow, color, dx = 0, dy = 0] of layers) {
      g.strokeStyle = color;
      g.lineWidth = Math.max(1.5, fat + grow);
      for (const l of L) {
        g.save();
        g.translate(l.x + wide / 2 + dx, l.y + h / 2 + dy);
        g.transform(1, 0, -lean, 1, 0, 0);
        g.rotate(l.r);
        for (const q of G[l.ch] || []) {
          g.beginPath();
          for (let i = 0; i < q.length; i += 2) { const X = (q[i] / 4 - 0.5) * wide * l.k, Y = (q[i + 1] / 6 - 0.5) * h * l.k; i && !square && i + 2 < q.length ? g.quadraticCurveTo(X, Y, ((q[i] + q[i + 2]) / 8 - 0.5) * wide * l.k, ((q[i + 1] + q[i + 3]) / 12 - 0.5) * h * l.k) : i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
          g.stroke();
        }
        g.restore();
      }
    }
  };
  const scrawl = (n, colors, a) => { for (let i = 0; i < n; i++) { g.globalAlpha = a * rnd(1, 0.5); g.strokeStyle = pick(colors); g.lineWidth = rnd(5, 1.5); g.lineCap = g.lineJoin = 'round'; let x = rnd(W - 60, 30), y = rnd(H - 60, 40); g.beginPath(), g.moveTo(x, y); for (let k = 0, m = 3 + rnd(6); k < m; k++) { const q = x + rnd(70, -30), r = y + rnd(50, -50); g.quadraticCurveTo(q + rnd(30, -30), r + rnd(30, -30), (x = q), (y = r)); } g.stroke(); } g.globalAlpha = 1; };

  BIG.forEach(i => at(i, () => {
    const [a, b, o, glow] = INKS[i % INKS.length], fill = g.createLinearGradient(0, 40, 0, 210), square = i % 5 === 2, fat = Math.min(40, 200 / WORDS[i].length);
    fill.addColorStop(0, a), fill.addColorStop(0.45, a), fill.addColorStop(0.55, b), fill.addColorStop(1, b);
    // the first twelve are for walls, on a painted patch; the others go straight on the concrete of a bank
    if (i < 12) patch(i % 5 === 3 ? '#23242a' : i % 2 ? '#e8e6de' : '#dde1e2');
    scrawl(i < 12 ? 9 : 14, ['#7fb8d8', '#d88fb0', '#9a9a94', '#e0c060', '#6f7fc0'], i < 12 ? 0.6 : 0.5);
    word(WORDS[i], { fat, square, lean: rnd(0.25, -0.1), layers: [[26, glow], [14, o, 5, 6], [13, o], [0, fill]] });
    // shine, in the same places as the strokes, but thin and up to the left
    g.globalAlpha = 0.8;
    for (let k = 0; k < 9; k++) { const x = rnd(W - 70, 60), y = rnd(110, 70); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(), g.arc(x, y, rnd(12, 5), 3.4, 4.6), g.stroke(); }
    g.globalAlpha = 1;
    if (i % 2) drips(o);
  }));
  TAGS.forEach((i, k) => at(i, () => { patch(k === 3 ? '#26272c' : '#ecebe6'); word(SMALL[k], { fat: 9, lean: 0.35, jump: 20, y: 60, h: 120, layers: [[0, ['#15151a', '#c8281e', '#1a1a20', '#7fe0f0'][k]]] }); scrawl(4, ['#202026', '#2b74c8', '#c8281e'], 0.8); }));
  WAVE.forEach(i => at(i, () => {
    g.fillStyle = '#17181c'; g.fillRect(0, 0, W, H);
    scrawl(5, ['#30333c', '#3a4654'], 0.8);
    for (const [w, color] of [[30, '#2f7fa8'], [16, '#7fd8f2'], [5, '#e8fbff']]) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let x = 0; x <= W; x += 8) { const y = 128 + Math.sin((x / W) * 6.2832 * 2) * 38 + Math.sin((x / W) * 6.2832 * 5) * 16; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  }));
  FACES.forEach((i, k) => at(i, () => {
    patch('#e9e8e2');
    for (let q = 0; q < 3; q++) {
      const x = 90 + q * 165, y = 130 + rnd(16, -16), r = 58 + rnd(12), a = ['#ffffff', '#bfe8ff', '#ffd9ea', '#fff3a8', '#c9f2c0', '#ffffff'][q + k * 3];
      g.fillStyle = a; g.strokeStyle = '#1a1a20'; g.lineWidth = 8;
      g.beginPath();
      for (let t = 0; t <= 24; t++) { const h = (t / 24) * 6.2832, R = r * (1 + 0.08 * Math.sin(h * (3 + q))); t ? g.lineTo(x + Math.cos(h) * R, y + Math.sin(h) * R) : g.moveTo(x + R, y); }
      g.fill(), g.stroke();
      g.fillStyle = '#1a1a20';
      for (const e of [-1, 1]) g.beginPath(), g.ellipse(x + e * r * 0.32, y - r * 0.2, 7, 12, 0, 0, 7), g.fill();
      g.lineWidth = 6; g.beginPath(), g.arc(x, y + r * 0.05, r * 0.5, 0.35, 2.8), g.stroke();
      if (q === 1) g.fillStyle = '#ff6f91', g.beginPath(), g.ellipse(x + 8, y + r * 0.62, 11, 15, 0, 0, 7), g.fill(), g.stroke();
    }
  }));
  SCRAWL.forEach(i => at(i, () => { scrawl(16, ['#5aa0c8', '#c86a94', '#8a8a86', '#d8a838', '#6f6ab8', '#3a3a40'], 0.75); word(pick(SMALL), { x: 120, w: 240, y: 70, h: 100, fat: 6, lean: 0.3, layers: [[0, pick(['#3a3a40', '#c05a86', '#3f86b4'])]] }); }));
  // people go over each other's lines: thin ones on all the walls
  for (let i = 0; i < 28; i++) if (i < 12 || i > 23) at(i, () => { scrawl(i > 23 && i < 26 ? 1 : 3, ['#1c1c22', '#2b74c8', '#c8281e', '#1fa7b8', '#7a4fb0'], 0.85); });
  // worn by weather and wheels
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9000; i++) { g.globalAlpha = rnd(0.6, 0.15); g.fillRect(rnd(c.width), rnd(c.height), rnd(7, 1), rnd(3, 1)); }
  const t = thin(new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
