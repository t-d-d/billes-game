// The Royal Pavilion, made by hand: the big dome over its round front, four smaller onion domes, two tent roofs, the minarets, the stone
// lattice between the columns, and the towers and the porch on the garden side. Made by looking at photographs, which are not used as
// pictures here: windows, ribs and lattice are painted below. Where things stand was measured from those photographs, to about a metre.
// Everything is in metres from the middle of the building: a along it, towards the south, b towards the lawn in the east, h above its floor.
import { thin } from './lean.js';
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';

export const MID = 6.6; // the big dome: the lawn front is the same on both sides of this
export const TENTS = [-28.9, 42.7], DOMES = [[-4.9, 3.2], [-14.7, 3], [18.1, 3.2], [27.9, 3]];
export const TOWERS = [[-12.5, -15.5, 3.3, 3.4], [26.4, -16.8, 3.3, 3.4], [-43.4, -16, 3.9, 3.4], [-42.3, 12.4, 3.6, 4.2]]; // middle, and half of each side
export const AWAY = 330; // from here on a simpler one is drawn

const SIZE = 1024, TILE = {
  stone: [0, 0, 256, 256], lattice: [256, 0, 256, 384], tall: [512, 0, 128, 448], ribs: [640, 0, 128, 512], onion: [768, 0, 128, 512], low: [896, 0, 128, 512],
  round: [0, 256, 96, 256], upper: [96, 256, 80, 160], ogee: [176, 256, 80, 160], oriel: [0, 512, 96, 128], door: [96, 416, 160, 256], tent: [512, 512, 128, 512],
  frieze: [640, 512, 256, 64], battle: [640, 576, 256, 64], petal: [640, 640, 256, 64], rail: [640, 704, 256, 64], hang: [640, 768, 256, 64], rings: [640, 832, 256, 64],
};
function picture() {
  const [A, M] = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = SIZE; return c.getContext('2d', { willReadFrequently: true }); });
  // A is the colour, which is there behind the holes too, so that their edges are not dark. M is white where there is something
  A.fillStyle = M.fillStyle = '#fff';
  A.fillRect(0, 0, SIZE, SIZE), M.fillRect(0, 0, SIZE, SIZE);
  let r = 11;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const at = (name, f) => { const [x, y, w, h] = TILE[name]; for (const g of [A, M]) g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), g.translate(x, y); f(w, h); for (const g of [A, M]) g.restore(); };
  const box = (c, x, y, w, h) => ((A.fillStyle = c), A.fillRect(x, y, w, h));
  const shape = (g, c, f) => ((g.fillStyle = c), g.beginPath(), f(g), g.fill());
  const line = (g, c, w, f) => ((g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), f(g), g.stroke());
  const ring = (x, y, q) => g => (g.moveTo(x + q, y), g.arc(x, y, q, 0, 7));
  const GLASS = '#39424a', BLIND = '#b9b8ae', FRAME = '#f1ead8', DARK = 'rgba(66,52,30,';
  at('stone', (w, h) => { // rain has run down it, and it is built of blocks
    for (let i = 0; i < 90; i++) box(`rgba(${rnd() < 0.7 ? '96,78,48' : '255,255,255'},${rnd() * 0.07})`, rnd() * w, rnd() * h - 60, 2 + rnd() * 16, 40 + rnd() * 180);
    for (let y = 0; y < h; y += 32) box(DARK + '.1)', 0, y, w, 1.5);
  });
  // an arch with a scalloped edge, cut out of a lattice of crossing curves
  at('lattice', (w, h) => {
    shape(M, '#000', g => g.rect(0, 0, w, h));
    for (const [g, c] of [[A, '#fff'], [M, '#fff']]) for (let k = -14; k < 26; k++) for (const s of [1, -1]) line(g, c, 11, g => { for (let y = 0; y <= h; y += 6) g.lineTo(k * 42.67 + s * (y * 0.7 + 7 * Math.sin(y * 0.1031)), y); });
    const hole = [], n = 60;
    for (let i = 0; i <= n; i++) { const t = (i / n) * 2 - 1, u = Math.abs(t), y = 196 + 170 * Math.pow(u, 2.6) - 26 * Math.pow(1 - u, 5), x = w / 2 + t * (w / 2 - 14 - 10 * (1 - u)); hole.push([x, y]); }
    const cut = g => { g.moveTo(14, h + 2); for (const [x, y] of hole) g.lineTo(x, y); g.lineTo(w - 14, h + 2); };
    line(M, '#fff', 30, g => { for (const [x, y] of hole) g.lineTo(x, y); });
    line(A, DARK + '.14)', 26, g => { for (const [x, y] of hole) g.lineTo(x, y); });
    shape(M, '#000', cut);
    for (let i = 2; i < n - 1; i += 4) shape(M, '#fff', ring(...hole[i], 9));
    box('#fff', 0, 0, w, 12), shape(M, '#fff', g => (g.rect(0, 0, w, 12), g.rect(0, 0, 8, h), g.rect(w - 8, 0, 8, h)));
  });
  const arched = (x, y, w, h) => g => (g.moveTo(x, y + h), g.lineTo(x, y + w / 2), g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0), g.lineTo(x + w, y + h));
  const lights = (x, y, w, h, glass, rows) => { // two round-headed lights side by side
    for (const o of [0, 1]) { shape(A, glass, arched(x + o * (w / 2) + 3, y, w / 2 - 6, h)); for (let i = 1; i < rows; i++) box(FRAME, x + o * (w / 2), y + (h * i) / rows, w / 2, 3); }
    box(DARK + '.18)', x, y + 4, 5, h);
  };
  const wall = (w, h) => box('#f3ecdc', 0, 0, w, h);
  at('tall', (w, h) => { // behind the columns: pale blinds, and a dark round light at the top
    wall(w, h), shape(A, '#dccfb0', g => (g.moveTo(8, h), g.lineTo(8, 130), g.quadraticCurveTo(6, 50, w / 2, 4), g.quadraticCurveTo(w - 6, 50, w - 8, 130), g.lineTo(w - 8, h)));
    shape(A, GLASS, g => (g.moveTo(22, 118), g.quadraticCurveTo(16, 56, w / 2, 26), g.quadraticCurveTo(w - 16, 56, w - 22, 118)));
    for (let i = 0; i < 8; i++) line(A, '#8a8573', 2, g => (g.moveTo(w / 2, 84), g.lineTo(w / 2 + Math.cos(i * 0.785) * 40, 84 + Math.sin(i * 0.785) * 40)));
    box(FRAME, 14, 116, w - 28, 8), lights(14, 128, w - 28, h - 136, BLIND, 4), box(FRAME, w / 2 - 3, 128, 6, h);
  });
  at('round', (w, h) => (wall(w, h), shape(A, '#dccfb0', arched(6, 8, w - 12, h)), lights(12, 18, w - 24, h - 26, BLIND, 4)));
  at('upper', (w, h) => (wall(w, h), shape(A, '#dccfb0', arched(4, 4, w - 8, h)), lights(9, 14, w - 18, h - 20, '#a9aca8', 3)));
  at('ogee', (w, h) => { // garden side: small panes, dark, under a pointed scalloped head
    wall(w, h);
    const head = o => g => (g.moveTo(o, h), g.lineTo(o, 56), g.quadraticCurveTo(o, 26, w * 0.32, 24), g.quadraticCurveTo(w * 0.42, 22, w / 2, 4 + o), g.quadraticCurveTo(w * 0.58, 22, w * 0.68, 24), g.quadraticCurveTo(w - o, 26, w - o, 56), g.lineTo(w - o, h));
    shape(A, '#d8caa8', head(3)), shape(A, GLASS, head(12));
    for (let i = 1; i < 4; i++) box(FRAME, 12 + ((w - 24) * i) / 4 - 1, 20, i === 2 ? 5 : 2, h);
    for (let y = 56; y < h; y += 20) box(FRAME, 12, y, w - 24, 2);
  });
  at('oriel', (w, h) => { wall(w, h), box(GLASS, 12, 14, w - 24, h - 26); for (let i = 0; i <= 4; i++) box(FRAME, 12 + ((w - 24) * i) / 4 - 1.5, 14, i === 2 ? 6 : 3, h - 26); for (let i = 0; i <= 4; i++) box(FRAME, 12, 14 + ((h - 26) * i) / 4 - 1, w - 24, 3); });
  at('door', (w, h) => { wall(w, h), shape(A, '#d8caa8', arched(10, 6, w - 20, h)), shape(A, '#5a3a24', arched(26, 22, w - 52, h)), shape(A, GLASS, g => (g.moveTo(36, 76), g.arc(w / 2, 76, w / 2 - 36, Math.PI, 0))); box('#3d2616', w / 2 - 2, 80, 4, h); });
  // One gore of a dome, its foot at the bottom. Half of a rib runs down each side
  const rib = (w, h, k) => { for (const [x, s] of [[0, 1], [w, -1]]) { const g = A.createLinearGradient(x, 0, x + s * 30, 0); g.addColorStop(0, '#fffdf6'), g.addColorStop(0.2, '#fffdf6'), g.addColorStop(0.28, DARK + k + ')'), g.addColorStop(1, DARK + '0)'); A.fillStyle = g, A.fillRect(Math.min(x, x + s * 30), 0, 30, h); } };
  at('ribs', (w, h) => { // the big one: pointed windows all round between the ribs
    rib(w, h, '.3');
    const Y = 300, lens = (o, H) => g => (g.moveTo(w / 2, Y - H), g.quadraticCurveTo(w - 6 - o, Y - H * 0.55, w - 6 - o, Y), g.quadraticCurveTo(w - 6 - o, Y + H * 0.55, w / 2, Y + H), g.quadraticCurveTo(6 + o, Y + H * 0.55, 6 + o, Y), g.quadraticCurveTo(6 + o, Y - H * 0.55, w / 2, Y - H));
    line(A, DARK + '.4)', 5, g => (g.moveTo(4, Y - 10), g.quadraticCurveTo(w / 2, Y + 84, w - 4, Y - 10)));
    shape(A, '#fbf5e4', lens(-3, 45)), line(A, DARK + '.5)', 3, lens(-3, 45)), shape(A, '#5b666b', lens(11, 34));
    for (let i = -2; i < 3; i++) for (const s of [1, -1]) line(A, '#b4b19c', 3, g => (g.moveTo(w / 2 + i * 22 - s * 14, Y - 24), g.lineTo(w / 2 + i * 22 + s * 14, Y + 24)));
    shape(A, DARK + '.22)', g => (g.moveTo(0, h - 26), g.lineTo(w / 2, h - 84), g.lineTo(w, h - 26), g.lineTo(w, h), g.lineTo(0, h))), shape(A, '#fffaf0', g => (g.moveTo(8, h), g.lineTo(w / 2, h - 66), g.lineTo(w - 8, h)));
  });
  at('onion', (w, h) => { // the smaller ones: a small rose at the foot of each rib, and pleats under them
    rib(w, h, '.3');
    shape(A, DARK + '.3)', g => (g.moveTo(10, 330), g.quadraticCurveTo(w / 2, 390, w - 10, 330), g.lineTo(w * 0.62, h - 20), g.lineTo(w * 0.38, h - 20)));
    shape(A, '#fbf5e6', g => (g.moveTo(w * 0.3, 340), g.quadraticCurveTo(w / 2, 372, w * 0.7, 340), g.lineTo(w * 0.54, h - 30), g.lineTo(w * 0.46, h - 30)));
    for (const x of [0, w]) shape(A, DARK + '.45)', ring(x, 322, 24)), shape(A, '#fffaf0', ring(x, 319, 20)), shape(A, DARK + '.4)', ring(x, 319, 8));
    box(DARK + '.25)', 0, h - 22, w, 4);
  });
  at('low', (w, h) => { // over the towers and the porch: round windows, and tiles above them
    for (let y = 0; y < 270; y += 27) { box(DARK + '.17)', 0, y, w, 4); for (let i = 0; i < 4; i++) shape(A, DARK + '.13)', g => (g.moveTo(i * 32, y), g.lineTo(i * 32 + 16, y + 18), g.lineTo(i * 32 + 32, y))); }
    rib(w, 280, '.3');
    shape(A, DARK + '.45)', ring(w / 2, 346, 54)), shape(A, '#fffaf0', ring(w / 2, 343, 50)), shape(A, '#77766c', ring(w / 2, 343, 32)), line(A, '#e9e0c8', 5, g => (g.moveTo(w / 2, 311), g.lineTo(w / 2, 375), g.moveTo(w / 2 - 32, 343), g.lineTo(w / 2 + 32, 343)));
    box(DARK + '.3)', 0, 420, w, 6);
  });
  at('tent', (w, h) => { // slate or old copper: ribs and seams
    box('#dfe3da', 0, 0, w, h);
    for (let i = 0; i < 40; i++) box(`rgba(${rnd() < 0.5 ? '40,52,48' : '255,255,250'},${rnd() * 0.16})`, rnd() * w, rnd() * h - 100, 4 + rnd() * 14, 60 + rnd() * 260);
    for (let x = 0; x <= w; x += w / 2) box('rgba(30,38,36,.5)', x + 5, 0, 6, h), box('#fbfdf4', x - 5, 0, 10, h);
  });
  at('frieze', (w, h) => { box('#efe5cc', 0, 0, w, h), box(DARK + '.3)', 0, 0, w, 3); for (let i = 0; i < 4; i++) for (const [o, c] of [[30, '#fbf3df'], [23, '#49606c']]) shape(A, c, g => (g.moveTo(i * 64 + 32, h / 2 - o), g.lineTo(i * 64 + 32 + o, h / 2), g.lineTo(i * 64 + 32, h / 2 + o), g.lineTo(i * 64 + 32 - o, h / 2))); for (let i = 0; i < 4; i++) line(A, '#efe5cc', 3, g => (g.moveTo(i * 64 + 20, h / 2 - 12), g.lineTo(i * 64 + 44, h / 2 + 12), g.moveTo(i * 64 + 44, h / 2 - 12), g.lineTo(i * 64 + 20, h / 2 + 12))); });
  // what has holes in it, or an edge of its own
  const cutOut = (name, f) => at(name, (w, h) => (shape(M, '#000', g => g.rect(0, 0, w, h)), f(w, h)));
  cutOut('battle', (w, h) => { for (let i = 0; i < 8; i++) shape(M, '#fff', g => (g.moveTo(i * 32 + 3, h), g.lineTo(i * 32 + 3, 22), g.quadraticCurveTo(i * 32 + 5, 8, i * 32 + 16, 3), g.quadraticCurveTo(i * 32 + 27, 8, i * 32 + 29, 22), g.lineTo(i * 32 + 29, h))), box(DARK + '.22)', i * 32 + 13, 20, 6, h); shape(M, '#fff', g => g.rect(0, h - 16, w, 16)), box(DARK + '.2)', 0, h - 17, w, 3); });
  cutOut('petal', (w, h) => { for (let i = 0; i < 4; i++) shape(M, '#fff', g => (g.moveTo(i * 64, h), g.quadraticCurveTo(i * 64 + 26, h - 14, i * 64 + 32, 1), g.quadraticCurveTo(i * 64 + 38, h - 14, i * 64 + 64, h))), shape(M, '#fff', ring(i * 64 + 32, 9, 7)); shape(M, '#fff', g => g.rect(0, h - 12, w, 12)); });
  cutOut('rail', (w, h) => { for (let k = -4; k < 20; k++) for (const s of [1, -1]) line(M, '#fff', 6, g => (g.moveTo(k * 16, 0), g.lineTo(k * 16 + s * h, h))); shape(M, '#fff', g => (g.rect(0, 0, w, 12), g.rect(0, h - 12, w, 12), g.rect(0, 0, 7, h), g.rect(w - 7, 0, 7, h))), box(DARK + '.25)', 0, 12, w, 3); });
  cutOut('hang', (w, h) => { shape(M, '#fff', g => g.rect(0, 0, w, 26)); for (let i = 0; i < 8; i++) shape(M, '#fff', g => (g.rect(i * 32 + 2, 20, 28, 22), g.moveTo(i * 32 + 30, 42), g.arc(i * 32 + 16, 42, 14, 0, Math.PI))), box(DARK + '.2)', i * 32 - 1, 18, 3, 34); box(DARK + '.3)', 0, 14, w, 3); });
  at('rings', (w, h) => { box(DARK + '.55)', 0, 0, w, h); for (let i = 0; i < 4; i++) shape(A, '#fffaf0', ring(i * 64 + 32, h / 2, 31)), shape(A, '#8b8a7c', ring(i * 64 + 32, h / 2, 17)), line(A, '#fffaf0', 4, g => (g.moveTo(i * 64 + 14, h / 2), g.lineTo(i * 64 + 50, h / 2), g.moveTo(i * 64 + 32, h / 2 - 18), g.lineTo(i * 64 + 32, h / 2 + 18))); });
  const a = A.getImageData(0, 0, SIZE, SIZE).data, m = M.getImageData(0, 0, SIZE, SIZE).data;
  for (let i = 3; i < a.length; i += 4) a[i] = m[i - 1];
  const t = thin(new THREE.DataTexture(new Uint8Array(a.buffer), SIZE, SIZE));
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

const ROCK = col('#c9ab80'), WORN = col('#9c8b6c'), SAND = col('#f3dcae'), CREAM = col('#fbf1da'), BUFF = col('#f1e1bd'), PALE = col('#fffaec'), WHITE = col('#ffffff'), SLATE = col('#b9c2bb'), LEAD = col('#9a9c98'), OCHRE = col('#b8954f'), STEP = col('#c8c0ae');

function build(near, gate) {
  const P = new Pen(true);
  // a flat piece, seen from the side that n points to: four corners [a, h, b] round it, the first and second at its foot
  const quad = (p, n, tile, color, k = 1, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => {
    const [x, y, w, h] = TILE[tile], T = [[u0, v1], [u1, v1], [u1, v0], [u0, v0]].map(([u, v]) => [(x + 1.5 + u * (w - 3)) / SIZE, (y + 1.5 + v * (h - 3)) / SIZE]);
    const e = [0, 1, 2].map(i => p[1][i] - p[0][i]), f = [0, 1, 2].map(i => p[2][i] - p[0][i]), c = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const i of c[0] * n[0] + c[1] * n[1] + c[2] * n[2] > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) P.v(...p[i], ...n, color, k, ...T[i]);
  };
  // a wall from p to q, both [a, b]. One that runs from south to north has its outside in the east
  const side = (p, q) => { const x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1; return { l, d: [x / l, z / l], n: [z / l, 0, -x / l] }; };
  const wall = (p, q, h0, h1, color = CREAM, k = 1, tile = 'stone', each = 0, both = false) => {
    const { l, n } = side(p, q), m = each ? Math.max(1, Math.round(l / each)) : 1;
    for (let i = 0; i < m; i++) {
      const [a, b] = [i / m, (i + 1) / m].map(t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]), w = tile === 'stone' ? Math.min(1, l / 8) : 1, f = [[a[0], h0, a[1]], [b[0], h0, b[1]], [b[0], h1, b[1]], [a[0], h1, a[1]]];
      quad(f, n, tile, color, k, 0, w, tile === 'stone' ? Math.max(0, 1 - (h1 - h0) / 8) : 0, 1);
      if (both) quad(f, n.map(c => -c), tile, color, k * 0.8, 0, w);
    }
  };
  // a window or a door on a wall, t along it from p
  const window = (p, q, t, w, h0, h1, tile, k = 1) => { const { d, n } = side(p, q), at = s => [p[0] + d[0] * (t + s) + n[0] * 0.05, p[1] + d[1] * (t + s) + n[2] * 0.05]; wall(at(-w / 2), at(w / 2), h0, h1, WHITE, k, tile); };
  const windows = (p, q, m, ...rest) => { const { l } = side(p, q); for (let i = 0; i < m; i++) window(p, q, (l * (i + 0.5)) / m, ...rest); };
  const flat = (a0, a1, b0, b1, h, color = LEAD, up = 1) => quad([[a0, h, b0], [a1, h, b0], [a1, h, b1], [a0, h, b1]], [0, up, 0], 'stone', color, up > 0 ? 1 : 0.62);
  const round = (a0, a1, b0, b1) => [[[a1, b1], [a0, b1]], [[a0, b1], [a0, b0]], [[a0, b0], [a1, b0]], [[a1, b0], [a1, b1]]];
  const block = (a0, a1, b0, b1, h0, h1, color = CREAM, top = LEAD) => { for (const [p, q] of round(a0, a1, b0, b1)) wall(p, q, h0, h1, color); flat(a0, a1, b0, b1, h1, top); };
  // a slab that stands out from a wall all round: a cornice, or eaves
  const slab = (a0, a1, b0, b1, h, thick, color = CREAM) => { block(a0, a1, b0, b1, h, h + thick, color, color); flat(a0, a1, b0, b1, h, color, -1); };
  const edge = (a0, a1, b0, b1, h, high, tile, each) => { for (const [p, q] of round(a0, a1, b0, b1)) wall(p, q, h, h + high, PALE, 1, tile, each, near); };
  // A round thing from its outline: [radius, height] from bottom to top. The picture goes once round every `per` pieces, and from foot to top
  const turned = (a, b, h, line, color, n = 8, tile = 'stone', from = 0, to = 1, part = n) => {
    if (!near && tile === 'stone') n = Math.max(4, n >> 1);
    const dir = line.map((v, i) => { const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; });
    let s = 0;
    const far = line.map((v, i) => (s += i ? Math.hypot(v[0] - line[i - 1][0], v[1] - line[i - 1][1]) : 0)), [X, Y, W, H] = TILE[tile];
    for (let i = 0; i + 1 < line.length; i++) for (let j = 0; j < Math.min(n, part); j++) {
      const V = (k, e) => { const t = from + ((to - from) * e * 6.28319) / n, u = tile === 'stone' ? (e % 2) * 0.3 : e - j; P.v(a + Math.sin(t) * line[k][0], h + line[k][1], b + Math.cos(t) * line[k][0], Math.sin(t) * dir[k][0], dir[k][1], Math.cos(t) * dir[k][0], color, 1, (X + 1.5 + u * (W - 3)) / SIZE, (Y + 1.5 + (1 - far[k] / s) * (H - 3)) / SIZE); };
      if (line[i][0] > 0.01) V(i, j), V(i, j + 1), V(i + 1, j);
      if (line[i + 1][0] > 0.01) V(i + 1, j), V(i, j + 1), V(i + 1, j + 1);
    }
  };
  // what stands on every dome: a ball, saucers and a point
  const spike = (a, b, h, s, color = PALE) => turned(a, b, h, (near ? [[0.36, 0], [0.5, 0.12], [0.24, 0.3], [0.5, 0.75], [0.52, 1.05], [0.2, 1.5], [0.16, 1.8], [0.62, 2.1], [0.62, 2.2], [0.14, 2.45], [0.24, 2.8], [0.1, 3.1], [0, 4.2]] : [[0.36, 0], [0.5, 0.9], [0.15, 1.8], [0.5, 2.1], [0, 4.2]]).map(([r, y]) => [r * s, y * s]), color, 8);
  const minaret = (a, b, h0, h1, r = 0.52) => {
    // the shaft, a gallery on a bracket, a lantern with open sides, and a small dome
    const g = h1 - 4.1;
    turned(a, b, h0, [[r * 1.25, 0], [r * 1.25, 0.8], [r, 1], [r * 0.86, g - h0 - 0.5], [r * 1.7, g - h0], [r * 1.75, g - h0 + 0.3], [r * 0.9, g - h0 + 0.35]], BUFF, 8);
    turned(a, b, g + 0.3, [[r * 0.5, 0], [r * 0.5, 1.3]], col('#6d6552'), 6);
    if (near) for (let i = 0; i < 6; i++) { const t = i * 1.0472; turned(a + Math.sin(t) * r * 0.92, b + Math.cos(t) * r * 0.92, g + 0.3, [[0.085, 0], [0.07, 1.3]], CREAM, 4); }
    turned(a, b, g + 1.6, [[r * 0.6, 0], [r * 1.65, 0.05], [r * 1.6, 0.2], [r * 1.05, 0.3]], BUFF, 8);
    turned(a, b, g + 1.88, [[r * 1.05, 0], [r * 1.12, 0.3], [r * 0.85, 0.65], [r * 0.25, 0.9]], OCHRE, 8);
    turned(a, b, g + 2.75, [[r * 0.2, 0], [r * 0.5, 0.2], [r * 0.15, 0.45], [r * 0.4, 0.6], [r * 0.1, 0.75], [0, 1.35]], OCHRE, 6);
  };
  // one of the big columns along the lawn, with its pinnacle over the parapet
  const column = (a, b, top = 7) => turned(a, b, 0.2, near ? [[0.46, 0], [0.46, 0.4], [0.36, 0.5], [0.44, 0.9], [0.44, 1.5], [0.32, 1.65], [0.28, top - 0.8], [0.62, top - 0.25], [0.64, top - 0.05], [0.3, top], [0.25, top + 1.2], [0.48, top + 1.45], [0.48, top + 1.55], [0.16, top + 1.6], [0.27, top + 1.95], [0.1, top + 2.3], [0, top + 2.7]] : [[0.42, 0], [0.3, 1.8], [0.3, top - 0.8], [0.62, top - 0.1], [0.27, top], [0.3, top + 1.5], [0, top + 2.7]], BUFF, 8);
  const onion = (a, b, h, r) => { // a small dome on its fluted ring
    turned(a, b, h - 1.4, [[r * 1.12, 0], [r * 1.12, 0.6]], CREAM, 16), turned(a, b, h - 0.85, [[r * 1.12, 0], [r * 0.9, 0.12], [r * 0.86, 0.6], [r * 0.95, 0.75], [r * 0.95, 0.9]], PALE, 24);
    turned(a, b, h, [[0.86, 0], [0.96, 0.18], [1, 0.4], [0.985, 0.55], [0.92, 0.72], [0.79, 0.88], [0.6, 1.03], [0.4, 1.17], [0.22, 1.31], [0.12, 1.45]].map(q => q.map(v => v * r)), PALE, near ? 24 : 12, 'onion');
    spike(a, b, h + 1.44 * r, 0.76);
  };

  // --- The front to the lawn. In the middle: seven bays of lattice round half a circle, the drum over them, and the big dome
  const M = MID, C = 10.1, R = 9.2, arc = (t, r) => [M + Math.sin((t * Math.PI) / 180) * r, C + Math.cos((t * Math.PI) / 180) * r], posts = [-63, -45, -27, -9, 9, 27, 45, 63];
  for (let i = 0; i < posts.length; i++) {
    const p = arc(posts[i], R);
    column(...p);
    if (!i) continue;
    const q = arc(posts[i - 1], R), t = (posts[i] + posts[i - 1]) / 2, [e, f] = [arc(posts[i], 7.5), arc(posts[i - 1], 7.5)], g = side(p, q);
    wall([p[0] + g.d[0] * 0.25, p[1] + g.d[1] * 0.25], [q[0] - g.d[0] * 0.25, q[1] - g.d[1] * 0.25], 3.45, 7.1, BUFF, 1.04, 'lattice', 0, near);
    wall(p, q, 7.1, 7.9, PALE, 1, 'battle', 1.6, near);
    wall(e, f, 0.2, 7.3, SAND, 0.72);
    if (Math.abs(t) % 36 < 1) window(e, f, side(e, f).l / 2, 1.55, 0.3, 5.5, 'tall', 0.72);
    quad([[p[0], 7.05, p[1]], [q[0], 7.05, q[1]], [f[0], 7.05, f[1]], [e[0], 7.05, e[1]]], [0, -1, 0], 'stone', CREAM, 0.6);
    quad([[p[0], 0.2, p[1]], [q[0], 0.2, q[1]], [f[0], 0.2, f[1]], [e[0], 0.2, e[1]]], [0, 1, 0], 'stone', STEP);
  }
  turned(M, C, -1.8, [[R + 0.8, 0], [R + 0.8, 2], [R, 2]], STEP, 32, 'stone', -0.2, 0.2, 13), turned(M, C, 7.3, [[R, 0], [8, 0.25], [7.1, 0.7], [6.2, 1.5], [5.5, 2.5], [5.3, 2.9]], PALE, 32, 'low');
  turned(M, C, 10.1, [[5.3, 0], [5.3, 0.5], [5.55, 0.6], [5.55, 0.8], [5.1, 0.9], [5.1, 1.3]], PALE, 32);
  if (near) for (let i = 0; i < 24; i++) { const [p, q] = [i, i + 1].map(e => arc(e * 15, 5.2)); wall(q, p, 10.95, 11.75, PALE, 1, 'petal', 1.4); }
  turned(M, C, 11.2, [[5, 0], [5.15, 0.6], [5.45, 1.7], [5.55, 2.8], [5.5, 3.7], [5.25, 4.7], [4.75, 5.7], [4, 6.6], [3.15, 7.4], [2.35, 8.1], [1.6, 8.9], [1, 9.75], [0.6, 10.5], [0.36, 11.1]], PALE, near ? 32 : 16, 'ribs');
  spike(M, C, 22.2, 1.03);
  // the square tower that carries it, with four minarets and a round stair at each side
  block(M - 7.6, M + 7.6, 1.5, 11, 7, 9.6, CREAM), edge(M - 7.6, M + 7.6, 1.5, 11, 9.6, 0.7, 'battle', 1.6);
  for (const s of [-1, 1]) {
    for (const b of [10.3, 4.6]) block(M + s * 7.1 - 0.75, M + s * 7.1 + 0.75, b - 0.75, b + 0.75, 9.4, 11.3, PALE, PALE), minaret(M + s * 7.1, b, 11.3, 21.7, 0.55);
    turned(M + s * 6.8, 1.6, 7, [[1.75, 0], [1.75, 8.3], [1.95, 8.6], [1.95, 9.2], [1.6, 9.2], [0, 9]], PALE, 14);
  }
  // the two wings: a row of small columns with a balcony on them, and round-fronted rooms under the four domes
  for (const s of [-1, 1]) {
    const A = v => M + s * v, from = 8.2, to = 26.3, ordered = (p, q) => (s > 0 ? [q, p] : [p, q]), E = (p, q, ...r) => wall(...ordered(p, q), ...r);
    E([A(from - 1), 14.2], [A(to), 14.2], 0, 4.4, SAND, 0.76);
    const [p, q] = ordered([A(from), 14.2], [A(to), 14.2]);
    windows(p, q, 10, 1.05, 0.35, 3.45, 'round', 0.8);
    quad([[A(from), 0.2, 14.2], [A(to), 0.2, 14.2], [A(to), 0.2, 15.9], [A(from), 0.2, 15.9]], [0, 1, 0], 'stone', STEP);
    E([A(from), 15.9], [A(to), 15.9], -1.8, 0.2, STEP);
    for (let i = 0; i <= 10; i++) { const a = A(from + 0.1 + ((to - from - 0.2) * i) / 10); turned(a, 15.5, 0.2, near ? [[0.3, 0], [0.3, 0.3], [0.2, 0.4], [0.27, 0.7], [0.19, 1.1], [0.17, 2.6], [0.3, 2.75], [0.18, 2.95], [0.36, 3.45]] : [[0.26, 0], [0.18, 1], [0.32, 3.45]], BUFF, 6), turned(a, 15.6, 4.4, [[0.13, 0], [0.13, 0.35], [0.05, 0.4], [0.12, 0.6], [0, 1]], BUFF, 4); }
    const [i, o] = ordered([A(from), 15.6], [A(to), 15.6]);
    wall(i, o, 3.6, 3.95, CREAM), wall(i, o, 3.95, 4.7, BUFF, 1, 'rail', 1.8, near);
    quad([[A(from), 3.95, 14], [A(to), 3.95, 14], [A(to), 3.95, 15.6], [A(from), 3.95, 15.6]], [0, 1, 0], 'stone', BUFF), quad([[A(from), 3.6, 14], [A(to), 3.6, 14], [A(to), 3.6, 15.6], [A(from), 3.6, 15.6]], [0, -1, 0], 'stone', CREAM, 0.6);
    // upstairs
    const line = [[A(from - 1.4), 13.9]];
    for (const [a, r] of DOMES.filter(d => (d[0] - M) * s > 0)) for (const t of [-66, -33, 0, 33, 66]) line.push([a + s * Math.sin((t * Math.PI) / 180) * r * 1.12, 11.6 + Math.cos((t * Math.PI) / 180) * r * 1.1]);
    line.push([A(to), 13.9]);
    for (let j = 0; j + 1 < line.length; j++) {
      const [p, q] = ordered(line[j], line[j + 1]), l = side(p, q).l;
      wall(p, q, 3.95, 7.2, CREAM);
      if (l > 1.2 && j !== 0) window(p, q, l / 2, 0.95, 4.7, 6.7, 'upper');
      const [e, f] = [p, q].map(v => [v[0], v[1] + 0.18]);
      wall(e, f, 7.05, 7.3, PALE), wall(e, f, 7.3, 8, PALE, 1, 'battle', 1.6, near);
      quad([[p[0], 7.3, p[1] + 0.18], [q[0], 7.3, q[1] + 0.18], [q[0], 7.3, 8], [p[0], 7.3, 8]], [0, 1, 0], 'stone', LEAD);
    }
    for (const [a, r] of DOMES.filter(d => (d[0] - M) * s > 0)) onion(a, 11.2, 8.6, r);
    // The big room at this end, under its tent roof
    const T = TENTS[s > 0 ? 1 : 0], cols = [-9.2, -6.65, -3.99, -1.33, 1.33, 3.99, 6.65, 9.2], F = 15.4, B = 12.3;
    cols.forEach((c, i) => {
      column(T + c, F);
      if (!i) return;
      const m = T + (c + cols[i - 1]) / 2, thin = i === 1 || i === cols.length - 1;
      wall([T + c - 0.25, F], [T + cols[i - 1] + 0.25, F], 3.45, 7.1, BUFF, 1.04, 'lattice', 0, near);
      window([T + c, B], [T + cols[i - 1], B], (c - cols[i - 1]) / 2, thin ? 0.75 : 1.5, 0.3, thin ? 4 : 5.5, thin ? 'round' : 'tall', 0.72);
    });
    wall([T + 9.2, B], [T - 9.2, B], 0, 7.3, SAND, 0.72);
    wall([T + 9.4, F], [T - 9.4, F], 7.1, 7.9, PALE, 1, 'battle', 1.6, near);
    flat(T - 9.3, T + 9.3, B, F, 7.1, CREAM, -1), flat(T - 9.3, T + 9.3, 8, F, 7.2), flat(T - 9.8, T + 9.8, B, F + 0.7, 0.2, STEP), wall([T + 9.8, F + 0.7], [T - 9.8, F + 0.7], -1.8, 0.2, STEP);
    for (const e of [-1, 1]) { const p = [T + e * 9.3, F - 0.2], q = [T + e * 9.3, B]; wall(...(e < 0 ? [p, q] : [q, p]), 3.45, 7.1, BUFF, 1, 'lattice', 0, near), wall(...(e < 0 ? [p, q] : [q, p]), 7.1, 7.9, PALE, 1, 'battle', 1.6, near); }
    block(T - 8.2, T + 8.2, -4.4, 10.6, 7, 11, CREAM);
    for (const [p, q] of round(T - 8.2, T + 8.2, -4.4, 10.6)) { const { l, d } = side(p, q); for (const t of [-1, 0, 1]) { const w = 2, c = l / 2 + t * 3.4; window(p, q, c, w, 8.7, 10, 'frieze'); } if (near) for (let t = 0.8; t < l; t += 1.7) { const n = side(p, q).n, X = p[0] + d[0] * t, Z = p[1] + d[1] * t; for (const o of [-0.08, 0.08]) quad([[X + d[0] * o, 10.2, Z + d[1] * o], [X + d[0] * o, 11, Z + d[1] * o], [X + d[0] * o + n[0] * 1.1, 11, Z + d[1] * o + n[2] * 1.1], [X + d[0] * o + n[0] * 0.1, 10.4, Z + d[1] * o + n[2] * 0.1]], [d[0] * Math.sign(o), 0, d[1] * Math.sign(o)], 'stone', BUFF, 0.8); } }
    slab(T - 9.5, T + 9.5, -5.7, 11.9, 11, 0.22, CREAM);
    block(T - 7.5, T + 7.5, -3.6, 10, 11.2, 12.3, PALE), edge(T - 7.5, T + 7.5, -3.6, 10, 12.3, 0.95, 'petal', 3);
    for (const e of [-1, 1]) for (const b of [-2.9, 9.5]) block(T + e * 7.1 - 0.7, T + e * 7.1 + 0.7, b - 0.7, b + 0.7, 11.2, 13.2, PALE, PALE), minaret(T + e * 7.1, b, 13.2, 23.6, 0.58);
    const m = 3.3, tent = near ? 24 : 12;
    turned(T, m, 12.2, [[6, 0], [4.9, 0.7], [3.9, 1.7], [3.1, 2.8], [2.5, 3.9], [2.15, 4.7]], SLATE, tent, 'tent');
    turned(T, m, 16.6, [[2.2, 0], [2.35, 0.1], [2.3, 0.95], [2.05, 1.05]], WHITE, 12, 'rings');
    turned(T, m, 17.6, [[2, 0], [1.6, 1.5], [1.22, 3.1], [0.95, 4.6], [0.82, 5.5]], SLATE, tent, 'tent');
    turned(T, m, 23.1, [[0.88, 0], [0.9, 0.35], [0.7, 0.75], [0.35, 1.0]], WHITE, 12), spike(T, m, 23.9, 0.85);
    for (const e of [1, 3]) for (let k = 0; k < 5; k++) turned(M + s * (12 + e * 4) + k * 0.6 - 1.2, 3, 7.4, [[0.27, 0], [0.24, 3], [0.36, 3.2], [0.24, 3.3]], PALE, 6); // chimneys
  }
  // --- Behind: the long body of the house, and what it shows to the garden in the west
  block(-46, 51.3, -8, 12.2, -1.8, 7.2, CREAM), wall([51.3, -8], [51.3, 14], 7.2, 7.9, PALE, 1, 'battle', 1.6, near);
  block(51.3, 54.9, -4.2, 10.6, -1.8, 5.5, CREAM), edge(51.3, 54.9, -4.2, 10.6, 5.5, 0.7, 'battle', 1.6), windows([54.9, -4.2], [54.9, 10.6], 4, 1, 1, 3.4, 'ogee');
  block(35.2, 52.2, -8.4, -3, -1.8, 6.2, CREAM), windows([35.2, -8.4], [52.2, -8.4], 6, 1.1, 0.9, 3.4, 'ogee');
  for (const [p, q] of [[[-9.3, -8], [1.4, -8]], [[12.2, -8], [35, -8]]]) windows(p, q, Math.round(side(p, q).l / 2.1), 0.85, 5.4, 6.7, 'oriel'), wall([p[0], p[1] - 0.3], [q[0], q[1] - 0.3], 7.1, 7.35, PALE), wall([p[0], p[1] - 0.3], [q[0], q[1] - 0.3], 7.35, 7.9, PALE, 1, 'battle', 2.6, near);
  for (const [a0, a1] of [[-9.4, 1.4], [12.2, 23.2]]) { // a passage along the wall
    block(a0, a1, -11.5, -8, -1.8, 5, CREAM), wall([a0, -11.5], [a1, -11.5], 5, 5.8, PALE, 1, 'battle', 2.2, near), windows([a0, -11.5], [a1, -11.5], 5, 1.15, 0.9, 3.7, 'ogee');
    for (let i = 0; i <= 5; i++) turned(a0 + ((a1 - a0) * i) / 5, -11.6, -1.8, [[0.24, 0], [0.18, 6.8], [0.3, 7], [0.18, 7.2], [0.2, 7.9], [0, 8.6]], CREAM, 6);
  }
  block(1.3, 12.3, -11.6, -3, -1.8, 8.6, CREAM), slab(0.3, 13.3, -12.6, -3, 8.6, 0.2, CREAM), edge(1.6, 12, -11.3, -3, 8.8, 0.8, 'battle', 2), windows([1.3, -11.6], [12.3, -11.6], 4, 1, 5.6, 7.8, 'ogee');
  for (const a of [2.2, 11.4]) turned(a, -10.6, 8.8, [[0.6, 0], [0.55, 3.4], [0.75, 3.6], [0.5, 3.8], [0.55, 4.3], [0.15, 4.8], [0, 5.6]], PALE, 8);
  block(3.2, 10.1, -19.8, -11.6, -1.8, 4.6, CREAM), edge(3.2, 10.1, -19.8, -11.6, 4.6, 0.7, 'battle', 1.8);
  for (const s of [[[3.2, -12.4], [3.2, -19.4]], [[10.1, -19.4], [10.1, -12.4]]]) windows(...s, 2, 1.1, 0.9, 3.5, 'ogee');
  window([3.2, -19.8], [10.1, -19.8], 3.45, 2.3, 0.1, 3.8, 'door', 0.85);
  { // the porch: pairs of columns at its corners, open on three sides
    const [x, z] = [6.5, -23.9], [w, d] = [4.4, 4];
    for (const e of [-1, 1]) for (const f of [-1, 1]) {
      for (const [o, q] of [[0, 0], [1.3, 0], [0, 1.3]]) turned(x + e * (w - 0.45 - o), z + f * (d - 0.45 - q), -0.5, [[0.42, 0], [0.42, 0.8], [0.3, 0.95], [0.26, 4.5], [0.52, 5.1], [0.52, 5.3]], CREAM, 8);
      const p = [x + e * (w - 1), z + f * (d - 1)];
      turned(...p, 5.4, [[0.55, 0], [0.55, 0.5], [0.42, 0.55], [0.42, 1.5], [0.68, 1.6], [0.6, 1.75], [0.62, 2.1], [0.35, 2.45], [0.1, 2.6], [0, 3.4]], PALE, 8);
    }
    slab(x - w, x + w, z - d, z + d, 4.8, 0.65, CREAM), edge(x - w - 0.05, x + w + 0.05, z - d - 0.05, z + d + 0.05, 4.25, 0.9, 'hang', 2.9);
    for (const [p, q] of round(x - w + 0.2, x + w - 0.2, z - d + 0.2, z + d - 0.2)) for (let i = 0; i < 6; i++) turned(p[0] + ((q[0] - p[0]) * i) / 6, p[1] + ((q[1] - p[1]) * i) / 6, 5.45, [[0.12, 0], [0.3, 0.25], [0.26, 0.5], [0, 1]], PALE, 6);
    turned(x, z, 5.4, [[3.3, 0], [3.4, 0.5], [3.25, 1.2], [2.8, 1.8], [2, 2.3], [1.2, 2.8], [0.6, 3.4], [0.35, 3.9]], PALE, near ? 20 : 10, 'low'), spike(x, z, 9.3, 0.5);
  }
  // the towers: a corner like a minaret at each of the four, a band of diamonds and a low dome
  for (const [a, b, w, d] of TOWERS) {
    block(a - w, a + w, b - d, b + d, -1.8, 8.1, CREAM), block(a - w + 0.3, a + w - 0.3, b - d + 0.3, b + d - 0.3, 8.1, 10.1, CREAM), slab(a - w - 0.35, a + w + 0.35, b - d - 0.35, b + d + 0.35, 7.9, 0.25, CREAM), slab(a - w, a + w, b - d, b + d, 10.0, 0.25, PALE);
    for (const [p, q] of round(a - w, a + w, b - d, b + d)) {
      const l = side(p, q).l, { n, d: e } = side(p, q), I = v => [v[0] - n[0] * 0.27, v[1] - n[2] * 0.27];
      window(I(p), I(q), l / 2, l - 2.4, 8.45, 9.75, 'frieze'), window(p, q, l / 2, 1.35, 0.9, 3.7, 'ogee');
      { // a square bay upstairs, on brackets
        const O = t => [p[0] + e[0] * (l / 2 + t) + n[0] * 0.55, p[1] + e[1] * (l / 2 + t) + n[2] * 0.55], back = v => [v[0] - n[0] * 0.55, v[1] - n[2] * 0.55], [L, G] = [O(-0.95), O(0.95)];
        wall(L, G, 4.5, 7.1, CREAM), window(L, G, 0.95, 1.5, 5, 7, 'oriel'), wall(back(L), L, 4.5, 7.1, CREAM), wall(G, back(G), 4.5, 7.1, CREAM);
        for (const [h, u] of [[7.1, 1], [4.5, -1]]) quad([[...[L[0], h, L[1]]], [G[0], h, G[1]], [back(G)[0], h, back(G)[1]], [back(L)[0], h, back(L)[1]]], [0, u, 0], 'stone', CREAM, u > 0 ? 1 : 0.6);
      }
      for (let i = 1; i < 6; i++) turned(p[0] + e[0] * ((l * i) / 6) - n[0] * 0.3, p[1] + e[1] * ((l * i) / 6) - n[2] * 0.3, 10.25, [[0.12, 0], [0.32, 0.25], [0.26, 0.55], [0, 1]], PALE, 6);
    }
    for (const e of [-1, 1]) for (const f of [-1, 1]) turned(a + e * w, b + f * d, -1.8, [[0.95, 0], [0.95, 1.3], [1.05, 2.1], [0.72, 2.5], [0.66, 8.8], [1, 9.5], [1, 10], [0.5, 10.1]], CREAM, 8), minaret(a + e * w, b + f * d, 8.2, 17.1, 0.46);
    turned(a, b, 10.25, [[2.9, 0], [3.05, 0.6], [2.95, 1.3], [2.6, 1.95], [1.95, 2.5], [1.2, 2.95], [0.62, 3.4], [0.34, 3.9]], PALE, near ? 20 : 10, 'low'), spike(a, b, 14.1, 0.68);
  }
  // the wing beside the south tower, and the verandas between the northern ones
  block(29.7, 34.9, -20.4, -8, -1.8, 6.4, CREAM), windows([29.7, -20.4], [34.9, -20.4], 2, 1.1, 0.9, 3.5, 'ogee'), windows([34.9, -20.4], [34.9, -8], 4, 1.1, 0.9, 3.5, 'ogee');
  block(23.2, 29.7, -13.6, -8, -1.8, 7.2, CREAM), block(-39.5, -9.3, -14.6, -8, -1.8, 7.2, CREAM);
  const veranda = (p, q) => { // p and q: the line of its columns. The wall is 2.6 m behind
    const { l, d, n } = side(p, q), In = (t, o) => [p[0] + d[0] * t - n[0] * o, p[1] + d[1] * t - n[2] * o], m = Math.round(l / 3.3), sheet = (h, o, c, up) => { const [e, f, g, i] = [In(0, 0 - o), In(l, 0 - o), In(l, 2.6), In(0, 2.6)]; quad([e, f, g, i].map(v => [v[0], h, v[1]]), [0, up, 0], 'stone', c, up > 0 ? 1 : 0.6); };
    windows(In(0, 2.6), In(l, 2.6), m, 1.1, 0.7, 3.3, 'ogee', 0.9), windows(In(0, 2.6), In(l, 2.6), m, 0.95, 4.7, 6.4, 'upper', 0.9);
    for (let i = 0; i <= m; i++) turned(...In((l * i) / m, 0.2), -0.5, [[0.4, 0], [0.4, 0.7], [0.24, 1], [0.32, 1.3], [0.2, 1.6], [0.2, 3.6], [0.6, 4.2]], BUFF, 6);
    sheet(3.75, 0, CREAM, -1), sheet(4, 0, BUFF, 1), wall(In(0, 0), In(l, 0), 3.75, 4, CREAM), wall(In(0, 0), In(l, 0), 4, 4.9, BUFF, 1, 'rail', 1.8, near);
    sheet(7.1, 0.3, CREAM, -1), sheet(7.3, 0.3, LEAD, 1), wall(In(0, -0.3), In(l, -0.3), 7.1, 7.3, CREAM);
    if (near) for (let t = 0.4; t < l; t += 0.9) turned(...In(t, 0), 7.3, [[0.1, 0], [0.27, 0.22], [0.2, 0.48], [0, 0.8]], PALE, 5);
  };
  veranda([-39.3, -17.2], [-16, -17.2]), veranda([-48.5, 7.8], [-48.5, -12.4]);
  if (gate) { // the India Gate: carved pillars in the corners, wide eaves and a plain round dome. e and f go along its sides
    const { m: [x, z], e, f, y } = gate, at = (s, t) => [x + e[0] * s + f[0] * t, z + e[1] * s + f[1] * t];
    const slab = (r, h0, h1, c, r1 = r) => { const q = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, V = (k, r, h) => { const p = at(q[k][0] * r, q[k][1] * r); return [p[0], h + y, p[1]]; }, n = at((q[i][0] + q[j][0]) / 2, (q[i][1] + q[j][1]) / 2), k = Math.hypot(1, (r - r1) / (h1 - h0)); quad([V(i, r, h0), V(j, r, h0), V(j, r1, h1), V(i, r1, h1)], [(n[0] - x) / k, (r - r1) / (h1 - h0) / k, (n[1] - z) / k], 'stone', c, 1, 0, 0.8, 0.5); } for (const [h, s, n] of [[h0, r, -1], [h1, r1, 1]]) quad(q.map(v => { const p = at(v[0] * s, v[1] * s); return [p[0], h + y, p[1]]; }), [0, n, 0], 'stone', c, n > 0 ? 1 : 0.55); };
    for (const s of [-1, 1]) for (const t of [-1, 1]) for (const [o, p, r] of [[0, 0, 0.5], [0.62, 0, 0.36], [0, 0.62, 0.36]]) turned(...at(s * (2.1 - o), t * (2.1 - p)), y - 1, [[r * 1.3, 0], [r * 1.3, 1.9], [r, 2.1], [r * 0.85, 5.1], [r * 1.35, 5.5], [r * 1.35, 5.8]], ROCK, 8);
    slab(2.6, 4.75, 5.15, ROCK), slab(3.6, 5.1, 5.3, ROCK, 3.4), slab(3.4, 5.3, 5.9, WORN, 2.6), slab(2.5, 5.85, 6.3, ROCK), slab(2.65, 6.3, 6.45, ROCK);
    turned(x, z, y + 6.4, [[2.15, 0], [2.15, 0.35], [2.05, 0.45], [2, 0.8], [1.75, 1.35], [1.3, 1.8], [0.7, 2.1], [0.2, 2.2], [0.3, 2.4], [0, 2.8]], WORN, 16);
  }
  return P;
}

export function pavilion(city, scene) {
  const [x, z, ax, az] = city.places.pavilion, y = city.floor(x, z) - 0.15, l = Math.hypot(ax, az) || 1, s = az > 0 ? 1 : -1;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: picture(), alphaTest: 0.5 }), lod = new THREE.LOD();
  // pale stone all round it and a wide lawn: its shady side, which is the one people know, is never very dark
  mat.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.1, .092, .075);'));
  // a goes along the building to the south, b to the east of that
  const A = [(ax / l) * s, (az / l) * s], X = new THREE.Vector3(A[0], 0, A[1]), Z = new THREE.Vector3(A[1], 0, -A[0]), G = city.indiaGate;
  let gate = null;
  if (G) {
    const to = (u, v) => [u * A[0] + v * A[1], u * A[1] - v * A[0]], [p, q, r] = G.corners, e = to(q[0] - p[0], q[1] - p[1]), f = to(r[0] - q[0], r[1] - q[1]), unit = v => v.map(c => c / Math.hypot(...v));
    gate = { m: to(G.middle[0] - x, G.middle[1] - z), e: unit(e), f: unit(f), y: city.floor(...G.middle) - y };
  }
  for (const [near, from] of [[true, 0], [false, AWAY]]) {
    const m = build(near, gate).mesh(mat);
    m.castShadow = m.receiveShadow = true;
    lod.addLevel(m, from, 0.05);
  }
  lod.addLevel(new THREE.Object3D(), 2600); // a speck
  lod.matrixAutoUpdate = false;
  lod.matrix.makeBasis(X, new THREE.Vector3(0, 1, 0), Z).setPosition(x, y, z);
  lod.matrixWorldNeedsUpdate = true;
  lod.name = 'pavilion';
  scene.add(lod);
  return lod;
}
