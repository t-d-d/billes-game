// The North Gate with its green dome, the house beside it, and the long yellow brick walls of the Museum, the Dome, the Corn Exchange and
// the theatre. Made by looking at photographs, which are not used as pictures here: bricks, arches and windows are painted below.
// Heights were measured from those photographs, to about half a metre. The frame of a and b is explained in estatedata.js.
import { thin } from './lean.js';
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';
import { ALONG, GATE, MIDDLE, spot } from './estatedata.js';

const SIZE = 1024, AWAY = 230, TILE = {
  brick: [0, 0, 256, 256], stone: [256, 0, 256, 256], upper: [512, 0, 160, 256], blind: [672, 0, 160, 256], slit: [832, 0, 96, 256], copper: [928, 0, 96, 256],
  big: [0, 256, 256, 384], street: [256, 256, 192, 512], lower: [512, 256, 160, 256], door: [672, 256, 160, 256], lancet: [832, 256, 64, 256], setts: [896, 256, 128, 128], clock: [896, 384, 128, 128],
  gate: [0, 640, 256, 384], wing: [512, 512, 160, 192], glass: [672, 512, 160, 192], leaf: [832, 512, 96, 192], front: [928, 512, 96, 192],
  loops: [512, 704, 256, 64], scallop: [512, 768, 256, 64], rim: [512, 832, 256, 64], iron: [768, 704, 256, 128], entry: [256, 896, 256, 128], words: [256, 768, 256, 64], garden: [256, 832, 256, 64], name: [512, 896, 512, 48], low: [512, 944, 512, 80], slate: [768, 832, 256, 64],
};
function picture() {
  const [A, M] = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = c.height = SIZE; return c.getContext('2d', { willReadFrequently: true }); });
  A.fillStyle = '#efe6d2', M.fillStyle = '#fff'; // M is black where there is a hole
  for (const g of [A, M]) g.fillRect(0, 0, SIZE, SIZE);
  let r = 23;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const at = (name, f, holes) => { const [x, y, w, h] = TILE[name]; for (const g of [A, M]) g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), g.translate(x, y); if (holes) (M.fillStyle = '#000'), M.fillRect(0, 0, w, h); f(w, h); for (const g of [A, M]) g.restore(); };
  const box = (c, x, y, w, h, g = A) => ((g.fillStyle = c), g.fillRect(x, y, w, h)), shape = (c, f, g = A) => ((g.fillStyle = c), g.beginPath(), f(g), g.fill()), line = (c, w, f, g = A) => ((g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), f(g), g.stroke());
  const CREAM = '#eadfca', PALE = '#f6eedd', SHADE = 'rgba(70,54,30,', PANE = '#38424a', DUSK = '#c9bb9f';
  const bricks = (w, h, y0 = 0, k = 1) => {
    box('#c3b48e', 0, y0, w, h);
    for (let i = 0, y = y0; y < y0 + h; i++, y += 6.4) for (let x = i % 2 ? -10 : 0; x < w; x += 20) box(`hsl(${41 + rnd() * 6} ${34 + rnd() * 16}% ${(69 + rnd() * 13) * k}%)`, x + 0.6, y + 0.6, 18.8, 5.2);
    for (let i = 0; i < 26; i++) box(`${SHADE}${rnd() * 0.06})`, rnd() * w, y0 + rnd() * h - 40, 4 + rnd() * 20, 30 + rnd() * 120);
  };
  // the outline of an arch from its left foot round to its right one: bulging sides, a point at the top, and n round bites along it
  const arch = (cx, foot, half, spring, top, n = 0, bite = 0) => {
    const o = [[cx - half, foot]], P = t => { const u = Math.abs(t), s = Math.sign(t), y = spring - (spring - top) * Math.pow(1 - Math.pow(u, 2.3), 0.62) * (0.86 + 0.14 * Math.pow(1 - u, 3)); return [cx + s * half * Math.pow(u, 0.94), y]; };
    if (!n) for (let i = 0; i <= 40; i++) o.push(P(i / 20 - 1));
    else { // evenly along its length
      const q = Array.from({ length: 201 }, (_, i) => P(i / 100 - 1)), L = [0];
      q.forEach((v, i) => i && L.push(L[i - 1] + Math.hypot(v[0] - q[i - 1][0], v[1] - q[i - 1][1])));
      for (let i = 0, j = 0; i <= n * 8; i++) { const s = (L[200] * i) / (n * 8); while (j < 199 && L[j + 1] < s) j++; const k = q[j], m = q[j + 1], l = Math.hypot(m[0] - k[0], m[1] - k[1]) || 1, b = bite * Math.abs(Math.sin((i / 8) * Math.PI)); o.push([k[0] + ((m[1] - k[1]) / l) * b, k[1] - ((m[0] - k[0]) / l) * b]); }
    }
    o.push([cx + half, foot]);
    return g => o.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v)));
  };
  const frame = (x, y, w, h, c = CREAM) => { box(SHADE + '.45)', x - 1, y - 1, w + 5, h + 5), box(PALE, x, y, w, h), box(SHADE + '.28)', x + 5, y + 5, w - 10, h - 5), box(c, x + 8, y + 8, w - 16, h - 8); };
  // a moulded arch round something: outer rolls first
  const moulded = (cx, foot, half, spring, top, n, inside) => { shape(SHADE + '.4)', arch(cx + 2, foot, half + 13, spring, top - 17, n, 7)), shape(PALE, arch(cx, foot, half + 11, spring, top - 17, n, 7)), shape(SHADE + '.35)', arch(cx, foot, half + 3, spring, top - 4, n, 5)), shape(DUSK, arch(cx, foot, half + 1, spring, top - 2, n, 5)); if (inside) shape(inside, arch(cx, foot, half - 5, spring, top + 4)); };
  const panes = (x, y, w, h, nx, ny, c = '#e9e3d2', t = 2.4) => { for (let i = 0; i <= nx; i++) box(c, x + (w * i) / nx - t / 2, y, t, h); for (let i = 0; i <= ny; i++) box(c, x, y + (h * i) / ny - t / 2, w, t); };
  const within = (f, g) => { A.save(), A.beginPath(), f(A), A.clip(), g(), A.restore(); };

  at('brick', (w, h) => bricks(w, h));
  at('stone', (w, h) => { box('#ede3cd', 0, 0, w, h); for (let y = 0; y < h; y += 28.4) { box(SHADE + '.13)', 0, y, w, 1.6); for (let x = (y / 28.4) % 2 ? 0 : 40; x < w; x += 80) box(SHADE + '.1)', x, y, 1.4, 28), box(`rgba(${rnd() < 0.5 ? '120,100,66' : '255,250,235'},${rnd() * 0.1})`, x, y, 80, 28); } for (let i = 0; i < 60; i++) box(`${SHADE}${rnd() * 0.07})`, rnd() * w, rnd() * h - 50, 2 + rnd() * 12, 40 + rnd() * 160); });
  const wallTile = (name, f) => at(name, (w, h) => (bricks(w, h), f(w, h)));
  for (const [name, glass] of [['upper', PANE], ['blind', '#e6dac2']]) wallTile(name, (w, h) => { frame(14, 14, w - 28, h - 14); moulded(w / 2, h, 38, 128, 66, 9, glass); if (glass === PANE) within(arch(w / 2, h, 33, 128, 70), () => panes(w / 2 - 33, 60, 66, 200, 4, 9)); });
  wallTile('slit', (w, h) => { frame(16, 14, w - 32, h - 14); shape(SHADE + '.4)', arch(w / 2, h, 21, 104, 56)), shape('#e2d6bd', arch(w / 2 + 2, h, 18, 106, 62)); });
  wallTile('lower', (w, h) => { frame(14, 14, w - 28, h - 30); box(PALE, 6, h - 20, w - 12, 12); shape(PANE, arch(w / 2, h - 22, 42, 112, 46)), within(arch(w / 2, h - 22, 42, 112, 46), () => { panes(w / 2 - 42, 116, 84, h - 138, 3, 4, '#e9e3d2', 5); for (const x of [-28, 0, 28]) line('#e9e3d2', 5, arch(w / 2 + x, 200, 13, 104, 62)); }); line(PALE, 7, arch(w / 2, h - 22, 45, 112, 42, 7, 4)); });
  wallTile('door', (w, h) => { moulded(w / 2, h, 46, 88, 30, 9, '#e4d9c0'); for (const s of [0, 1]) { const x = w / 2 - 41 + s * 42; box(SHADE + '.5)', x, 100, 40, h), box('#ded2b8', x + 1.5, 102, 37, h); for (const y of [112, 184]) line(SHADE + '.4)', 2, arch(x + 20, y + 60, 13, y + 22, y + 4)); } });
  wallTile('big', (w, h) => { // the great windows
    frame(6, 6, w - 12, h - 6); moulded(w / 2, h, 92, 168, 48, 13, PANE);
    within(arch(w / 2, h, 87, 168, 54), () => { panes(w / 2 - 87, 40, 174, h - 40, 10, 17, '#d9d6c9', 2.2); for (const y of [170, 268]) box('#e9e3d2', 30, y, 200, 8); for (const x of [98, 154]) box('#e9e3d2', x, 40, 5, h); for (let i = 0; i < 9; i++) shape(`rgba(190,214,226,${rnd() * 0.3})`, g => g.rect(41 + rnd() * 160, 60 + rnd() * 300, 17, 20)); });
  });
  wallTile('street', (w, h) => { // Church Street: a blind arch over a carved band, and a tall window under it
    frame(10, 10, w - 20, h - 20); moulded(w / 2, 212, 54, 118, 56, 11, '#e9dec6'); box(PALE, 22, 196, w - 44, 34); for (let x = 30; x < w - 34; x += 12) shape(SHADE + '.35)', g => g.ellipse(x + 4, 213, 4, 9, 0, 0, 7));
    box(SHADE + '.4)', 32, 236, w - 64, h - 262), box(PANE, 36, 242, w - 72, h - 270), panes(36, 330, w - 72, h - 358, 3, 3, '#e6dcc4', 7); for (let i = 0; i < 3; i++) line('#e6dcc4', 7, arch(56 + i * 40, 340, 19, 274, 244)); box(PALE, 18, h - 28, w - 36, 16);
  });
  at('lancet', (w, h) => { box('#d8ccb4', 0, 0, w, h); shape('#3a454b', arch(w / 2, h, 20, 40, 14)); within(arch(w / 2, h, 20, 40, 14), () => { for (let i = -2; i < 12; i++) for (const s of [1, -1]) line('#d9d4c4', 3, g => (g.moveTo(w / 2 - 22, i * 28), g.lineTo(w / 2 + 22, i * 28 + s * 44))); }); });
  at('setts', (w, h) => { box('#5d574e', 0, 0, w, h); for (let y = 0, i = 0; y < h; y += 8, i++) for (let x = i % 2 ? -6 : 0; x < w; x += 12) box(`hsl(${30 + rnd() * 20} ${6 + rnd() * 8}% ${40 + rnd() * 22}%)`, x + 1, y + 1, 10, 6); });
  at('clock', (w, h) => { box('#e9dec6', 0, 0, w, h); shape(SHADE + '.4)', g => g.arc(64, 65, 52, 0, 7)), shape(PALE, g => g.arc(64, 64, 50, 0, 7)), shape('#e7efee', g => g.arc(64, 64, 36, 0, 7)); for (let i = 0; i < 12; i++) line('#3a3f45', 3, g => (g.moveTo(64 + Math.cos(i * 0.5236) * 28, 64 + Math.sin(i * 0.5236) * 28), g.lineTo(64 + Math.cos(i * 0.5236) * 34, 64 + Math.sin(i * 0.5236) * 34))); line('#2b2f35', 4, g => (g.moveTo(80, 50), g.lineTo(64, 64), g.lineTo(50, 40))); });
  at('copper', (w, h) => { box('#a9dcc6', 0, 0, w, h); for (let i = 0; i < 40; i++) box(`rgba(${rnd() < 0.5 ? '96,150,128' : '206,240,222'},${rnd() * 0.18})`, rnd() * w, rnd() * h - 40, 3 + rnd() * 12, 40 + rnd() * 120); for (const [x, s] of [[0, 1], [w, -1]]) box('#cdeedd', s > 0 ? 0 : w - 7, 0, 7, h), box('rgba(50,96,78,.35)', s > 0 ? 7 : w - 11, 0, 4, h); });
  // the gate's own arch: a hole with a scalloped edge in a pale marble panel, inside two frames of twisted rope
  at('gate', (w, h) => {
    box('#ddd2bb', 0, 0, w, h), box(PALE, 6, 8, w - 12, h), box(SHADE + '.3)', 14, 16, w - 28, h), box('#efe8d9', 18, 20, w - 36, h);
    for (let y = 24; y < h; y += 14) for (const x of [6, w - 14]) line(SHADE + '.3)', 3, g => (g.moveTo(x, y), g.lineTo(x + 8, y - 8)));
    for (let i = 0; i < 24; i++) box(`${SHADE}${rnd() * 0.05})`, 20 + rnd() * (w - 60), 22 + rnd() * 60, 20 + rnd() * 30, 2);
    line(SHADE + '.35)', 8, arch(w / 2 + 1, h, 104, 190, 62, 15, 7)), line('#fbf5e8', 9, arch(w / 2, h, 103, 190, 60, 15, 7)), line(SHADE + '.3)', 4, arch(w / 2, h, 97, 190, 70, 15, 7)), line('#fbf5e8', 6, arch(w / 2, h, 93, 190, 76, 15, 7));
    shape(PALE, g => (g.ellipse(w / 2, 40, 13, 19, 0, 0, 7))), line(SHADE + '.4)', 2, g => (g.moveTo(w / 2 - 7, 28), g.lineTo(w / 2, 56), g.lineTo(w / 2 + 7, 28)));
    shape('#000', arch(w / 2, h + 2, 90, 192, 84, 13, 9), M);
  });
  for (const [name, glass] of [['wing', '#ece2cc'], ['glass', PANE]]) at(name, (w, h) => {
    box('#ddd2bb', 0, 0, w, h), box(PALE, 5, 5, w - 10, h), box(SHADE + '.3)', 11, 11, w - 22, h), box('#efe8d9', 15, 15, w - 30, h);
    moulded(w / 2, h, 36, 104, 58, 9, glass), shape(PALE, g => g.ellipse(w / 2, 30, 6, 9, 0, 0, 7));
    if (glass === PANE) within(arch(w / 2, h, 31, 104, 62), () => panes(w / 2 - 31, 100, 62, h, 5, 5)), within(arch(w / 2, h, 31, 104, 62), () => { for (let i = 0; i < 5; i++) line('#e9e3d2', 3, g => g.arc(w / 2 - 25 + i * 12.4, 100, 8, Math.PI, 0)); });
    else shape(SHADE + '.14)', arch(w / 2 + 3, h, 25, 112, 72)), shape('#ece2cc', arch(w / 2 + 5, h, 22, 114, 78));
  });
  at('leaf', (w, h) => { box('#1f2f2b', 0, 0, w, h); for (let y = 6; y < h; y += 31) for (const x of [6, w / 2 + 3]) box('#33483f', x, y, w / 2 - 9, 25), box('#16221f', x + 4, y + 4, w / 2 - 17, 17); });
  at('front', (w, h) => { box('#d8ccb0', 0, 0, w, h), box(PANE, 8, 44, w - 16, h - 60), panes(8, 44, w - 16, h - 60, 2, 3, '#e6dcc4', 6); box('#5c5a48', 0, 8, w, 22), box(SHADE + '.3)', 0, 30, w, 5); });
  // edges: a row of open loops, a row of round tops, and the rim of the canopy
  at('loops', (w, h) => { for (let i = 0; i < 8; i++) { shape('#fff', g => (g.rect(i * 32 + 3, 18, 26, h), g.moveTo(i * 32 + 29, 18), g.ellipse(i * 32 + 16, 18, 13, 15, 0, 0, 7)), M); shape('#000', g => (g.moveTo(i * 32 + 22, 46), g.lineTo(i * 32 + 21, 22), g.arc(i * 32 + 16, 20, 5.5, 0, Math.PI, true), g.lineTo(i * 32 + 10, 46)), M); box(SHADE + '.25)', i * 32 + 24, 8, 5, 48); } box('#fff', 0, 50, w, 14, M), box(SHADE + '.3)', 0, 48, w, 3); }, true);
  at('scallop', (w, h) => { box('#dfd3b8', 0, 0, w, h); for (let i = 0; i < 6; i++) { const x = i * 42.67; shape('#fff', g => (g.rect(x + 3, 24, 37, h), g.moveTo(x + 40, 24), g.arc(x + 21.3, 24, 18.6, 0, 7)), M); line(SHADE + '.35)', 3, g => (g.moveTo(x + 9, 50), g.lineTo(x + 9, 26), g.arc(x + 21.3, 26, 12, Math.PI, 0), g.lineTo(x + 33, 50))); } box('#fff', 0, 48, w, 16, M), box(PALE, 0, 50, w, 6), box(SHADE + '.4)', 0, 56, w, 3); }, true);
  at('rim', (w, h) => { box('#ece2cc', 0, 0, w, h); for (let i = 0; i < 6; i++) { const x = i * 42.67 + 21.3; for (const [q, c] of [[19, SHADE + '.4)'], [17, PALE], [11, SHADE + '.3)'], [8, PALE]]) shape(c, g => g.arc(x, 34, q, 0, 7)); } box(PALE, 0, 0, w, 8), box(SHADE + '.4)', 0, 8, w, 3), box(PALE, 0, 57, w, 7); });
  at('iron', (w, h) => { A.fillStyle = '#eceae2', A.fillRect(0, 0, w, h); for (let i = 0; i <= 16; i++) box('#fff', (i * (w - 5)) / 16, i % 8 ? 14 + 10 * Math.sin((i / 8) * Math.PI) ** 2 : 2, i % 8 ? 4 : 8, h, M); for (const y of [26, 74, 112]) box('#fff', 0, y, w, 6, M); }, true);
  at('entry', (w, h) => { bricks(w, h); for (const x of [0, 128]) { shape('#a4604c', arch(x + 64, h, 56, 66, 8)), shape(PALE, arch(x + 64, h, 44, 66, 20)), shape(PANE, g => (g.moveTo(x + 24, 58), g.arc(x + 64, 58, 36, Math.PI, 0))); for (let i = 1; i < 6; i++) line(PALE, 3, g => (g.moveTo(x + 64, 58), g.lineTo(x + 64 - Math.cos(i * 0.5236) * 40, 58 - Math.sin(i * 0.5236) * 40))); box('#d9cdb2', x + 28, 62, 72, h), box(PANE, x + 34, 68, 28, 44), box(PANE, x + 66, 68, 28, 44), box(SHADE + '.6)', x + 63, 62, 2, h); } });
  const text = (s, x, y, size, c, gap = 0) => { A.font = `${size}px Georgia, serif`, A.fillStyle = c, A.textAlign = 'center', A.letterSpacing = gap + 'px'; A.fillText(s, x, y), (A.letterSpacing = '0px'); };
  at('words', (w, h) => (box('#ece2cb', 0, 0, w, h), text('W R IIII', w / 2, 26, 19, '#6a5f4c', 4), text('A D MDCCCXXXII', w / 2, 52, 19, '#6a5f4c', 3))), at('garden', (w, h) => (box('#ece2cb', 0, 0, w, h), text('A D MDCCCXXXII', w / 2, 40, 20, '#6a5f4c', 3)));
  at('name', (w, h) => (box('#ece2cc', 0, 0, w, h), text('BRIGHTON MUSEUM & ART GALLERY', w / 2, 34, 25, '#3b3631', 1.5)));
  at('low', (w, h) => { bricks(w, h); for (let i = 0; i < 5; i++) { const x = 60 + i * 98; shape(PALE, arch(x, h - 8, 32, 40, 6)), shape(PANE, arch(x, h - 12, 25, 42, 14)), box(PALE, x - 2, 14, 4, h - 26); } });
  at('slate', (w, h) => { box('#868d8e', 0, 0, w, h); for (let x = 0; x < w; x += 32) box('#a5abaa', x, 0, 4, h), box('rgba(20,26,28,.35)', x + 4, 0, 3, h); });

  const a = A.getImageData(0, 0, SIZE, SIZE).data, m = M.getImageData(0, 0, SIZE, SIZE).data;
  for (let i = 3; i < a.length; i += 4) a[i] = m[i - 1];
  const t = thin(new THREE.DataTexture(new Uint8Array(a.buffer), SIZE, SIZE));
  t.colorSpace = THREE.SRGBColorSpace, (t.magFilter = THREE.LinearFilter), (t.minFilter = THREE.LinearMipmapLinearFilter), (t.generateMipmaps = true), (t.anisotropy = 8), (t.needsUpdate = true);
  return t;
}

const WHITE = [255, 255, 255], CREAM = col('#fbf4e4'), STONE = col('#f3e8d2'), BUFF = col('#f2ddb0'), LEAD = col('#a9aaa6'), SLATE = col('#9aa0a2'), DARK = col('#b9ad90'), RED = col('#c98a74'), STUCCO = col('#f4ead2');

function build(near, floor) {
  const P = new Pen(true), y = (a, b) => floor(...spot(a, b));
  // four corners [a, h, b]: the first two at the foot, from left to right as one sees it from outside
  const quad = (p, n, tile, color = WHITE, k = 1, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => {
    const [x, t, w, h] = TILE[tile], T = [[u0, v1], [u1, v1], [u1, v0], [u0, v0]].map(([u, v]) => [(x + 1 + u * (w - 2)) / SIZE, (t + 1 + v * (h - 2)) / SIZE]), e = [0, 1, 2].map(i => p[1][i] - p[0][i]), f = [0, 1, 2].map(i => p[2][i] - p[0][i]), c = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const i of c[0] * n[0] + c[1] * n[1] + c[2] * n[2] > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) P.v(...p[i], ...n, color, k, ...T[i]);
  };
  const side = (p, q) => { const x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1; return { l, d: [x / l, z / l], n: [-z / l, 0, x / l], at: (t, o = 0) => [p[0] + (x / l) * t - (z / l) * o, p[1] + (z / l) * t + (x / l) * o] }; };
  const sheet = (p, q, h0, h1, tile, color, k, u0 = 0, u1 = 1, v0 = 0, v1 = 1, n = side(p, q).n) => quad([[p[0], h0, p[1]], [q[0], h0, q[1]], [q[0], h1, q[1]], [p[0], h1, p[1]]], n, tile, color, k, u0, u1, v0, v1);
  // a wall of bricks or blocks, 3.2 m of them in the picture
  const wall = (p, q, h0, h1, tile = 'brick', color = WHITE, k = 1) => {
    const s = side(p, q), m = near ? Math.ceil(s.l / 3.2) : 1, r = near ? Math.ceil((h1 - h0) / 3.2) : 1;
    for (let i = 0; i < m; i++) for (let j = 0; j < r; j++) sheet(s.at((s.l * i) / m), s.at((s.l * (i + 1)) / m), h0 + ((h1 - h0) * j) / r, h0 + ((h1 - h0) * (j + 1)) / r, tile, color, k, 0, Math.min(1, s.l / m / 3.2), 1 - Math.min(1, (h1 - h0) / r / 3.2), 1);
  };
  const put = (s, t, w, h0, h1, tile, color, o = 0.05, k = 1) => sheet(s.at(t - w / 2, o), s.at(t + w / 2, o), h0, h1, tile, color, k); // on a wall
  const edge = (p, q, h, high, tile, each, color = WHITE, o = 0) => { const s = side(p, q), m = Math.max(1, Math.round(s.l / each)); if (!near) return void sheet(p, q, h, h + high * 0.8, 'stone', color); for (let i = 0; i < m; i++) { const [a, b] = [s.at((s.l * i) / m, o), s.at((s.l * (i + 1)) / m, o)]; sheet(a, b, h, h + high, tile, color, 1), sheet(a, b, h, h + high, tile, color, 0.8, 0, 1, 0, 1, s.n.map(v => -v)); } };
  // a course of stone that stands out from a wall
  const course = (p, q, h, high, o, color = CREAM) => { const s = side(p, q), [a, b, c, d] = [s.at(0), s.at(s.l), s.at(s.l, o), s.at(0, o)], V = (v, h) => [v[0], h, v[1]]; sheet(d, c, h, h + high, 'stone', color, 1, 0, 1, 0.5, 0.6), quad([V(d, h + high), V(c, h + high), V(b, h + high), V(a, h + high)], [0, 1, 0], 'stone', color, 1, 0, 1, 0.5, 0.6), quad([V(d, h), V(c, h), V(b, h), V(a, h)], [0, -1, 0], 'stone', color, 0.6, 0, 1, 0.5, 0.6); };
  // the sides of a block, each from left to right as seen from outside: north, east, south, west
  const ring = (a0, a1, b0, b1) => [[[a1, b0], [a0, b0]], [[a1, b1], [a1, b0]], [[a0, b1], [a1, b1]], [[a0, b0], [a0, b1]]];
  const flat = (a0, a1, b0, b1, h, color = LEAD, up = 1) => quad([[a0, h, b1], [a1, h, b1], [a1, h, b0], [a0, h, b0]], [0, up, 0], 'stone', color, up > 0 ? 1 : 0.6);
  const block = (a0, a1, b0, b1, h0, h1, tile, color, top = LEAD) => { for (const [p, q] of ring(a0, a1, b0, b1)) wall(p, q, h0, h1, tile, color); if (top) flat(a0, a1, b0, b1, h1, top); };
  // a round or eight-sided thing from its outline: [radius, height] from bottom to top
  const turned = (a, b, h, line, color, n = 8, tile = 'stone', twist = 0) => {
    if (!near && n > 5) n = Math.max(5, n >> 1);
    const [X, Y, W, H] = TILE[tile], s = [0]; line.forEach((v, i) => i && s.push(s[i - 1] + Math.hypot(v[0] - line[i - 1][0], v[1] - line[i - 1][1])));
    for (let i = 0; i + 1 < line.length; i++) {
      const [r0, h0] = line[i], [r1, h1] = line[i + 1], l = Math.hypot(r1 - r0, h1 - h0) || 1, out = (h1 - h0) / l, up = (r0 - r1) / l;
      for (let j = 0; j < n; j++) { const V = (k, e, f) => { const t = ((e + twist) * 6.28319) / n, g = n > 8 || tile === 'copper' ? t : ((j + 0.5 + twist) * 6.28319) / n, [r, y] = line[k]; P.v(a + Math.sin(t) * r, h + y, b + Math.cos(t) * r, Math.sin(g) * out, up, Math.cos(g) * out, color, 1, (X + 2 + (tile === 'copper' ? f : f * 0.2) * (W - 4)) / SIZE, (Y + 2 + (1 - s[k] / s.at(-1)) * (H - 4)) / SIZE); }; if (r0 > 0.01) V(i, j, 0), V(i, j + 1, 1), V(i + 1, j, 0); if (r1 > 0.01) V(i + 1, j, 0), V(i, j + 1, 1), V(i + 1, j + 1, 1); }
    }
  };
  // the brick shafts between the bays, eight-sided, with a stone foot, a collar and an onion on top
  const shaft = (a, b, h0, top, r = 0.62, tall = 2.6) => {
    turned(a, b, h0 - 0.4, [[r * 1.35, 0], [r * 1.35, 0.9], [r * 1.1, 1.15]], STONE, 8, 'stone', 0.5);
    turned(a, b, h0 + 0.7, [[r, 0], [r, (top - h0) * 0.62 - 0.7]], WHITE, 8, 'brick', 0.5), turned(a, b, h0 + (top - h0) * 0.62, [[r, 0], [r * 1.25, 0.12], [r * 1.25, 0.42], [r * 0.86, 0.6]], STONE, 8, 'stone', 0.5);
    turned(a, b, h0 + (top - h0) * 0.62 + 0.55, [[r * 0.86, 0], [r * 0.86, (top - h0) * 0.38 + 0.2]], WHITE, 8, 'brick', 0.5);
    turned(a, b, top + 0.7, [[r * 0.86, 0], [r * 1.35, 0.3], [r * 1.35, 0.5], [r * 1.05, 0.62], [r * 0.95, 0.95], [r * 0.3, 1.25], [r * 0.22, 1.4], [r * 0.5, 1.6], [r * 0.18, 1.9], [0, tall]], DARK, 8, 'stone', 0.5);
  };
  const roof = (q, h) => { const v = q.map(p => new THREE.Vector2(...p)); for (const t of THREE.ShapeUtils.triangulateShape(v, [])) quad([...t, t[2]].map(i => [q[i][0], h, q[i][1]]), [0, 1, 0], 'stone', LEAD); };
  // a pitched slate roof along a or along b
  const ridge = (a0, a1, b0, b1, h, up, along = 'a') => { const V = along === 'a' ? (s, t, y) => [a0 + (a1 - a0) * s, y, b0 + (b1 - b0) * t] : (s, t, y) => [a0 + (a1 - a0) * t, y, b0 + (b1 - b0) * s], w = (along === 'a' ? b1 - b0 : a1 - a0) / 2, l = Math.hypot(w, up), m = near ? Math.ceil((along === 'a' ? a1 - a0 : b1 - b0) / 8) : 1; for (const t of [0, 1]) { const s = t ? 1 : -1, n = along === 'a' ? [0, w / l, (s * up) / l] : [(s * up) / l, w / l, 0]; for (let i = 0; i < m; i++) quad([V(i / m, t, h), V((i + 1) / m, t, h), V((i + 1) / m, 0.5, h + up), V(i / m, 0.5, h + up)], n, 'slate', SLATE); } for (const s of [0, 1]) quad([V(s, 0, h), V(s, 1, h), V(s, 0.5, h + up), V(s, 0.5, h + up)], along === 'a' ? [s * 2 - 1, 0, 0] : [0, 0, s * 2 - 1], 'brick'); };

  // ==== the North Gate ====
  {
    const { long: L, deep: D, way: W } = GATE, g = y(0, 0), T = 12, c = 3.45;
    for (const e of [-1, 1]) { // the two broad sides: -1 to Church Street
      const F = (a0, a1) => (e > 0 ? [[a0, D], [a1, D]] : [[a1, -D], [a0, -D]]), [p, q] = F(-2.62, 2.62), s = side(p, q);
      sheet(p, q, g - 0.1, g + 10.2, 'gate', CREAM), sheet(p, q, g + 0.2, g + 10.1, 'gate', DARK, 0.6, 0, 1, 0, 1, s.n.map(v => -v));
      for (const x of [-1, 1]) wall(...F(...(x < 0 ? [-3.6, -2.6] : [2.6, 3.6])), g - 0.5, g + 10.2, 'stone', CREAM);
      wall(...F(-3.6, 3.6), g + 10.2, g + T, 'stone', CREAM), put(side(...F(-3.6, 3.6)), 3.6, 4.4, g + 10.25, g + 11.2, e > 0 ? 'garden' : 'words', CREAM, 0.05);
      course(...F(-3.2, 3.2), g + 10.12, 0.14, 0.12), course(...F(-3.4, 3.4), g + 11.75, 0.25, 0.42);
      if (near) for (let i = 0; i < 16; i++) { const t = s.at(-0.4 + i * 0.4, 0.2); turned(...t, g + 11.35, [[0.02, 0], [0.13, 0.14], [0.13, 0.4]], CREAM, 4); }
      edge(...F(-3.2, 3.2), g + T, 0.85, 'loops', 3.2, CREAM, 0.38);
      for (const x of [-1, 1]) { // the low wings
        const f = F(...(x < 0 ? [-L, -4] : [4, L])), s = side(...f);
        wall(...f, g - 0.5, g + 6, 'stone', CREAM), put(s, s.l / 2 + (x * e) * -0.35, 2.75, g + 0.1, g + 4.7, 'wing', CREAM, 0.07), course(...f, g - 0.3, 0.75, 0.1), course(...f, g + 5.15, 0.12, 0.08), course(...f, g + 5.85, 0.2, 0.14), edge(...f, g + 6.05, 0.8, 'loops', 2.6, CREAM, 0.1);
      }
    }
    for (const x of [-1, 1]) {
      const F = a => (x > 0 ? [[a, D], [a, -D]] : [[-a, -D], [-a, D]]), s = side(...F(L));
      wall(...F(L), g - 0.5, g + 6, 'stone', CREAM), put(s, D, 3, g + 0.4, g + 4.8, 'glass', CREAM, 0.07), course(...F(L), g + 5.15, 0.12, 0.08), course(...F(L), g + 5.85, 0.2, 0.14), edge(...F(L), g + 6.05, 0.8, 'loops', 2.6, CREAM, 0.1);
      for (const t of [-2.35, 2.35]) put(s, D + t, 0.9, g + 0.9, g + 4.7, 'lancet', CREAM, 0.06);
      wall(...F(4.05), g + 6, g + T, 'stone', CREAM), course(...F(4.05), g + 11.75, 0.25, 0.35), edge(...F(4.05), g + T, 0.85, 'loops', 3.2, CREAM, 0.3);
      flat(...(x > 0 ? [4, L] : [-L, -4]), -D, D, g + 6);
    }
    flat(-4.05, 4.05, -D, D, g + T, STONE);
    // inside: walls, and a pointed vault
    const V = [[W, -0.3], [W, 5], [W * 0.97, 5.9], [W * 0.82, 6.9], [W * 0.5, 7.7], [0, 8.3]];
    for (const x of [-1, 1]) for (let i = 0; i + 1 < V.length; i++) { const [p, q] = [V[i], V[i + 1]], n = [-(q[1] - p[1]) * x, q[0] - p[0], 0], l = Math.hypot(...n), k = Math.max(3, Math.min(3, 3)); for (let j = 0; j < k; j++) { const [b0, b1] = [j, j + 1].map(t => -D + (2 * D * t) / k); quad([[p[0] * x, g + p[1], b0], [p[0] * x, g + p[1], b1], [q[0] * x, g + q[1], b1], [q[0] * x, g + q[1], b0]], n.map(v => v / l), 'stone', STONE, i ? 0.55 : 0.7); } }
    for (let i = -2; i < 2; i++) for (const j of [0, 1]) quad([[i, y(i, j * 3.6 - 3.6) + 0.13, j * 3.6], [i + 1, y(i + 1, j * 3.6 - 3.6) + 0.13, j * 3.6], [i + 1, y(i + 1, j * 3.6) + 0.13, j * 3.6 - 3.6], [i, y(i, j * 3.6) + 0.13, j * 3.6 - 3.6]], [0, 1, 0], 'setts');
    for (const x of [-1, 1]) { // the doors stand open against the walls: dark ones to the street, white iron ones to the garden
      for (const s of [-1, 1]) sheet([x * (W - 0.12), -3], [x * (W - 0.12), -1.15], g + 0.15, g + 4.6, 'leaf', WHITE, 1, 0, 1, 0, 1, [s, 0, 0]), sheet([x * (W - 0.16), 1.2], [x * (W - 0.16), 3.1], g + 0.15, g + 2.3, 'iron', WHITE, 1, 0, 0.5, 0, 1, [s, 0, 0]);
      for (const e of [-1, 1]) {
        turned(x * c, e * 3.2, g - 0.5, [[1.15, 0], [1.15, 1], [1, 1.2], [0.95, 1.4], [0.92, 6.3], [1.04, 6.4], [1.04, 6.7], [0.92, 6.85], [0.88, 11.7], [1.02, 11.9], [1.02, 12.2], [0.82, 12.4], [0.78, 13.2], [1, 13.5], [1.38, 13.95], [1.42, 14.15], [0.66, 14.2]], CREAM, 8, 'stone', 0.5);
        if (near) for (let i = 0; i < 8; i++) { const t = (i + 0.5) * 0.7854; turned(x * c + Math.sin(t) * 0.58, e * 3.2 + Math.cos(t) * 0.58, g + 13.7, [[0.11, 0], [0.09, 1.25]], CREAM, 4), turned(x * c + Math.sin(t) * 1.3, e * 3.2 + Math.cos(t) * 1.3, g + 13.6, [[0.12, 0], [0.16, 0.25], [0, 0.5]], CREAM, 4); }
        turned(x * c, e * 3.2, g + 13.7, [[0.3, 0], [0.3, 1.3]], DARK, 6);
        turned(x * c, e * 3.2, g + 14.9, [[0.5, 0], [0.86, 0.06], [0.86, 0.22], [0.6, 0.3], [0.7, 0.55], [0.66, 0.9], [0.45, 1.25], [0.16, 1.5], [0.12, 1.65], [0.22, 1.8], [0.08, 2], [0, 2.4]], STONE, 10);
        turned(x * 8.8, e * 3.3, g - 0.5, [[0.72, 0], [0.72, 1], [0.6, 1.2], [0.56, 6.6], [0.82, 7], [0.82, 7.25], [0.42, 7.45], [0.34, 7.7], [0.3, 10], [0.44, 10.25], [0.44, 10.4], [0.2, 10.5], [0.34, 10.9], [0.3, 11.3], [0.14, 11.6], [0.3, 11.75], [0.06, 11.95], [0, 12.2]], CREAM, 8, 'stone', 0.5);
      }
    }
    turned(0, 0, g + 11.9, [[2.85, 0], [2.85, 0.6], [2.7, 0.75]], STONE, 16);
    turned(0, 0, g + 12.6, [[2.65, 0], [2.68, 0.6], [2.5, 1.3], [2.1, 2], [1.5, 2.65], [0.9, 3.15], [0.5, 3.6], [0.26, 4.2], [0.2, 4.6]], WHITE, 16, 'copper');
    turned(0, 0, g + 17.1, [[0.2, 0], [0.5, 0.1], [0.2, 0.25], [0.42, 0.6], [0.36, 0.95], [0.1, 1.15], [0.24, 1.35], [0.06, 1.6], [0, 2.1]], DARK, 8);
  }
  // ==== the house beside it, its lodge in Church Street, and the wall between ====
  {
    const [a0, a1, b0, b1] = [-20.1, -10.6, -0.9, 10.1], g = y(-15, 4), H = g + 8.6;
    for (const [i, f] of ring(a0, a1, b0, b1).entries()) {
      const s = side(...f);
      wall(...f, g - 0.5, H, 'stone', STUCCO), course(...f, g + 7.9, 0.14, 0.1), edge(...f, H, 0.7, 'scallop', 3.4, STUCCO);
      for (const t of [0.24, 0.5, 0.76]) put(s, s.l * t, 1.9, g + 4.6, g + 7.6, i % 2 ? 'glass' : 'wing', STUCCO), (i === 0 && t !== 0.5) || put(s, s.l * t, 1.6, g + 0.9, g + 3.6, 'glass', STUCCO);
      if (i % 2 === 0) for (const [w, h] of [[6, 1.5], [3.4, 2.7]]) { const p = s.at(s.l / 2 - w / 2, -0.2), q = s.at(s.l / 2 + w / 2, -0.2); wall(p, q, H, H + h, 'stone', STUCCO), wall(q, p, H, H + h, 'stone', STUCCO), edge(p, q, H + h, 0.65, 'scallop', 3.4, STUCCO); }
      turned(...f[0], g - 0.5, [[0.6, 0], [0.55, 1.2], [0.5, 10.2], [0.68, 10.5], [0.68, 10.8], [0.45, 10.9], [0.5, 11.5], [0, 11.6]], STUCCO, 10);
    }
    flat(a0, a1, b0, b1, H - 0.3);
    const l = y(-17, -4);
    for (const f of ring(-19.6, -14.6, -3.9, b0).slice(0, 4)) wall(...f, l - 0.5, l + 4.6), course(...f, l + 4.3, 0.2, 0.12), edge(...f, l + 4.6, 0.7, 'scallop', 2.8);
    flat(-19.6, -14.6, -3.9, b0, l + 4.6), put(side([-14.6, -3.9], [-19.6, -3.9]), 2.5, 2, l, l + 3.6, 'door', DARK, 0.06);
    for (const a of [-19.6, -14.6]) turned(a, -3.9, l - 0.4, [[0.45, 0], [0.4, 1], [0.36, 5.6], [0.6, 5.9], [0.3, 6], [0.2, 6.4], [0.45, 6.6], [0.15, 6.8], [0.28, 7.1], [0, 7.7]], STONE, 8);
    block(-14.4, -11.4, -3.5, -3.15, l - 0.4, l + 1.9, 'brick', RED, STONE);
    for (const a of [-11.3, -9.9]) turned(a, -3.3, l - 0.4, [[0.24, 0], [0.22, 3], [0.32, 3.15], [0.14, 3.3], [0.24, 3.6], [0, 3.95]], CREAM, 8);
    for (const s of [-1, 1]) sheet([-11.2, -3.3], [-10, -3.3], l, l + 2.4, 'iron', DARK, 0.3, 0, 0.5, 0, 1, [0, 0, s]);
  }
  // ==== the long brick walls ====
  // one side: where the shafts are, which pictures between them, and how high. bays: [middle, width, from, to, picture]
  const front = (p, q, high, bays = [], shafts = [], o = {}) => {
    const s = side(p, q), g = Math.min(y(...p), y(...q));
    wall(p, q, g - 0.6, g + high), course(p, q, g - 0.4, 0.9, 0.1, STONE), course(p, q, g + high - 0.15, 0.22, 0.2, STONE), edge(p, q, g + high, 0.95, 'scallop', 4.4, WHITE, 0.1);
    if (o.band) course(p, q, g + o.band, 0.16, 0.12, STONE);
    for (const [t, w, h0, h1, tile, out = 0.06] of bays) put(s, t, w, g + h0, g + h1, tile, WHITE, out);
    for (const t of shafts) shaft(...s.at(t, 0.25), g, g + high, o.r ?? 0.6, o.tall);
    return s;
  };
  // two rows of windows, with a narrow blind one between each two. low says which picture is downstairs
  const rows = (l, n, low = i => 'lower', up = () => 'upper') => { const o = [], w = l / n; for (let i = 0; i < n; i++) { const t = w * (i + 0.5); o.push([t, 2.2, 4.35, 7.2, up(i)], [t, 2.2, 0.5, 3.95, low(i)]); if (i) o.push([w * i, 0.95, 4.5, 7.1, 'slit'], [w * i, 0.95, 0.9, 3.8, 'slit']); } return o; };
  { // Church Street, from the Corn Exchange to the Museum: one bay after another, and the old library's door under a clock
    const p = [-20, -4.2], q = [-120.2, -4.6], l = side(p, q).l, bays = [], shafts = [0.3], door = 26;
    for (let t = 0.3; t < l - 2; ) { const w = Math.abs(t + 3 - door) < 2.2 ? 6 : 3.95; w > 5 ? bays.push([t + w / 2, 5.2, 0.4, 9.6, 'big', 0.05], [t + w / 2, 1.7, 7.4, 9.1, 'clock', 0.1]) : bays.push([t + w / 2, 2.75, 0.5, 9.4, 'street']); shafts.push((t = Math.min(l - 0.3, t + w))); }
    front(p, q, 11, near ? bays : bays.filter((_, i) => i % 2 || bays[i][4] === 'big').concat(bays.filter((_, i) => i % 2 === 0 && bays[i][4] !== 'big')), shafts, { r: 0.5 });
    const g = y(-60, 0);
    wall([-20, 10.5], [-20, -4.2], g - 1, g + 11), edge([-20, 10.5], [-20, -4.2], g + 11, 0.95, 'scallop', 4.4), wall([-120.2, 12], [-20, 10.5], g + 6, g + 11);
    roof([[-20, 10.5], [-120.2, 12], [-120.2, -4.6], [-20, -4.2]], g + 10.7), ridge(-58, -23, -2.5, 9, g + 10.7, 2.4), ridge(-119, -103, -3.5, 48, g + 10.3, 3.4, 'b');
  }
  { // the Museum towards the drive
    const g = y(-30, 30), wide = 28.4, n = 9;
    front([-26.7, 14.5], [-26.6, 10.5], 7.1), front([-33.2, 14.4], [-26.7, 14.5], 7.1, rows(6.5, 2), []);
    front([-33.8, 43], [-33.2, 14.4], 7.1, rows(wide, n, i => (i % 4 === 3 ? 'blind' : 'lower'), () => 'blind'), [0.2], { band: 4.05 });
    block(-52, -35.5, 12, 46, g + 7, g + 9.4, 'stone', DARK, null), ridge(-53, -34.8, 11.5, 46.5, g + 9.4, 1.6, 'b');
    // the wall behind the canopy, higher, with doors in red arches
    const [p, q] = [[-33.9, 52], [-33.8, 43]], e = y(-31, 47);
    front(p, q, 8.6, [[2.6, 3.4, 5.4, 8.2, 'blind'], [6.4, 3.4, 5.4, 8.2, 'blind'], [4.4, 7.6, 0, 3.9, 'entry']], [0]);
    // the canopy: a flat roof with a carved rim, on eight-sided white columns with arms
    const [a0, a1, b0, b1] = [-33.8, -29.4, 42.8, 51.2];
    flat(a0, a1, b0, b1, e + 4, CREAM, -1), flat(a0, a1, b0, b1, e + 5.1);
    for (const [i, f] of ring(a0, a1, b0, b1).entries()) { if (i === 3) continue; const s = side(...f); sheet(...f, e + 4, e + 4.75, 'stone', CREAM, 1, 0, 1, 0.5, 0.7), i === 1 && put(s, s.l / 2, 7.6, e + 4.05, e + 4.72, 'name', CREAM, 0.03), course(...f, e + 4.72, 0.5, 0.3), edge(...f, e + 4.72, 0.5, 'rim', 2.8, CREAM, 0.32), edge(...f, e + 5.2, 0.55, 'scallop', 2.8, CREAM, 0.2); }
    for (const b of [43.4, 46.9, 50.5]) {
      turned(-29.9, b, e - 0.4, [[0.5, 0], [0.5, 0.9], [0.4, 1.1], [0.44, 1.4], [0.33, 1.6], [0.27, 3.5], [0.42, 3.65], [0.42, 3.8], [0.3, 3.9], [0.55, 4.4]], CREAM, 8, 'stone', 0.5);
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (near) quad([[-29.9 + u * 0.2, e + 3.3, b + v * 0.2], [-29.9 + u * 0.9, e + 4, b + v * 0.9], [-29.9 + u * 0.2, e + 4, b + v * 0.2], [-29.9 + u * 0.2, e + 4, b + v * 0.2]], [v, 0, u], 'stone', STONE), quad([[-29.9 + u * 0.2, e + 3.3, b + v * 0.2], [-29.9 + u * 0.9, e + 4, b + v * 0.9], [-29.9 + u * 0.2, e + 4, b + v * 0.2], [-29.9 + u * 0.2, e + 4, b + v * 0.2]], [-v, 0, -u], 'stone', STONE);
    }
  }
  { // round the Dome: the great window of its hall, then two rows of windows, and the stage door
    const A = [-34, 52.1], B = [-56.4, 51.4], C = [-67.9, 63.6], D = [-84.6, 62.8], E = [-101.9, 48.7];
    front(B, A, 9.6, [[9, 8.6, 0.2, 9.3, 'big'], [2.4, 2.2, 5, 7.9, 'upper'], [2.4, 2.2, 0.6, 4.05, 'lower'], [17.8, 2.2, 5, 7.9, 'upper'], [17.8, 2.2, 0.6, 4.05, 'door']], [0.2, 4.2, 13.8, 21.9], { r: 0.75, band: 0 });
    front(C, B, 8.4, rows(side(C, B).l, 4, i => (i % 2 ? 'door' : 'lower')), [0.1], { band: 4.1, r: 0.85 });
    front(D, C, 8.4, [[3.3, 4.6, 0.1, 7.8, 'big'], ...rows(10.2, 3, i => (i === 1 ? 'door' : 'lower')).map(v => [v[0] + 6.2, ...v.slice(1)])], [0.1, 6], { r: 0.85 });
    front(E, D, 8.4, rows(side(E, D).l, 6, i => (i % 3 === 1 ? 'door' : 'lower')), [], { band: 4.1 });
    roof([[-20.2, 10.8], [-26.6, 10.4], [-26.7, 14.5], [-33.2, 14.4], [-33.8, 42.9], A, B, C, D, E, [-101.9, 10]], y(-60, 40) + 7);
    roof([B, C, D, E, [-101.9, 10], [-57, 10]], y(-80, 60) + 8.1);
  }
  { // the south end of the Corn Exchange: three great windows
    front([-120.1, 48.8], [-101.9, 48.7], 10.4, [[3.4, 4.3, 0.2, 8.6, 'big'], [9.1, 4.9, 0.2, 9.6, 'big'], [14.8, 4.3, 0.2, 8.6, 'big']], [0.3, 6.3, 11.9, 17.9], { r: 0.7 });
    const g = y(-110, 48);
    wall([-101.9, 48.7], [-101.9, 10], g + 6, g + 10.4), wall([-120.1, 10], [-120.1, 48.8], g + 4, g + 10.4);
  }
  { // the theatre on New Road, of the 1930s: a stair tower like a castle's, and five small arched windows
    const W = -140.7, g = y(-141, 42);
    front([-139.2, 48.9], [-120.1, 48.8], 6.4, [[4, 3.6, 3.6, 5, 'low'], [11, 3.6, 3.6, 5, 'low'], [4, 3.6, 0.9, 2.3, 'low'], [11, 3.6, 0.9, 2.3, 'low']]);
    const s = front([W, 28.3], [W, 41.2], 8.2, [[6.8, 9.4, 5, 6.9, 'low']]);
    for (let i = 0; i < 6; i++) put(s, 1.3 + i * 2.05, 1.9, g, g + 3.4, 'front', WHITE, 0.08);
    course([W, 28.3], [W, 45.2], g + 3.4, 0.3, 0.25, STONE);
    block(W - 0.1, W + 4.4, 41.2, 45.2, g - 1, g + 11, 'brick'), block(W, W + 1.8, 28.3, 30.1, g + 8, g + 9.8, 'brick');
    for (const [r, h] of [[ring(W - 0.1, W + 4.4, 41.2, 45.2), 11], [ring(W, W + 1.8, 28.3, 30.1), 9.8]]) for (const f of r) edge(...f, g + h, 0.95, 'scallop', 3, WHITE, 0.12), course(...f, g + h - 0.2, 0.2, 0.14, STONE);
    const t = side([W - 0.1, 41.2], [W - 0.1, 45.2]);
    put(t, 2, 0.9, g + 5.2, g + 7.1, 'lancet'), put(t, 2, 1.9, g, g + 2.7, 'leaf', DARK, 0.06);
    front([-139.3, 45.2], [-139.2, 48.9], 6.2, [[1.8, 2, 3.7, 5.1, 'low'], [1.8, 2.6, 0, 3.2, 'front']]);
    roof([[W, 28.3], [W, 41.2], [-139.2, 48.9], [-120.1, 48.8], [-120.1, 28.2]], g + 6), roof([[W, 28.3], [W, 41.2], [-126, 41.2], [-126, 28.3]], g + 8), wall([-126, 41.2], [-126, 28.3], g + 5, g + 8), wall([W, 41.2], [-126, 41.2], g + 5, g + 8);
  }
  return P;
}

export function estate(city, scene) {
  if (city.estate.gate === undefined) return null;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, map: picture(), alphaTest: 0.5 }), lod = new THREE.LOD(), f = (x, z) => city.floor(x, z);
  // its shady side, towards Church Street, is never very dark
  mat.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.08, .074, .062);'));
  const mid = spot(-60, 25);
  for (const [near, from] of [[true, 0], [false, AWAY]]) {
    const m = build(near, f).mesh(mat);
    m.castShadow = m.receiveShadow = true;
    // counted from the middle of all of it, not from the gate
    const g = new THREE.Group(); g.add(m), lod.addLevel(g, from, 0.05);
  }
  lod.addLevel(new THREE.Object3D(), 2600);
  lod.position.set(mid[0], 0, mid[1]), (lod.rotation.y = -Math.atan2(ALONG[1], ALONG[0]));
  for (const { object } of lod.levels) object.position.set(60, 0, -25), object.children[0] && (object.children[0].matrixAutoUpdate = true);
  lod.updateMatrixWorld(true);
  lod.name = 'estate';
  scene.add(lod);
  return lod;
}
