// The pictures for the pier, painted when the game starts: planks, and one sheet with everything that has holes in it or letters on it.
import { paint } from './paint.js';

const S = 2048, T = 1024;
// where each picture is on the sheet: x, y, wide, high
export const ART = {
  rail: [0, 0, 512, 224], crest: [512, 0, 512, 128], truss: [1024, 0, 512, 192], cross: [1536, 0, 256, 256], clock: [1792, 0, 256, 256],
  name: [0, 256, 1024, 384], side: [0, 640, 1024, 128], hotel: [0, 768, 1024, 128], mouse: [0, 896, 1024, 128],
  board: [1024, 256, 512, 96], stars: [1024, 352, 512, 192], flag: [1536, 256, 256, 128], checks: [1536, 384, 512, 64],
  bar: [1024, 544, 512, 80], fun: [1024, 624, 512, 80], ice: [1024, 704, 512, 80], chips: [1024, 784, 512, 80], sweets: [1024, 864, 512, 80], turbo: [1024, 944, 512, 80],
  dodgem: [1536, 448, 512, 96], helter: [1536, 544, 512, 80], doors: [1536, 624, 512, 256], scallop: [1536, 880, 512, 72], coffee: [1536, 952, 512, 72],
};
// the corners of one of them: from u0, v0 (left, foot) to u1, v1
export const uv = k => { const [x, y, w, h] = ART[k]; return [(x + 1.5) / S, 1 - (y + h - 1.5) / T, (x + w - 1.5) / S, 1 - (y + 1.5) / T]; };

export const sheet = () => paint(S, T, g => {
  const at = (k, f) => { const [x, y, w, h] = ART[k]; g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), g.translate(x, y), f(w, h), g.restore(); };
  const line = (w, c, ...p) => { g.lineWidth = w, g.strokeStyle = c, g.beginPath(), p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))), g.stroke(); };
  const ring = (x, y, r, w, c, a = 0, b = 7) => { g.lineWidth = w, g.strokeStyle = c, g.beginPath(), g.arc(x, y, r, a, b), g.stroke(); };
  const words = (text, x, y, size, wide, font = 'Georgia, "Times New Roman", serif', weight = 900) => { g.font = `${weight} ${size}px ${font}`, g.textAlign = 'center', g.textBaseline = 'middle'; g.fillText(text, x, y, wide); };
  g.clearRect(0, 0, S, T);
  g.lineCap = 'round';
  // cast iron, white: two rows of rings and petals in a panel with a heavier middle
  at('rail', (w, h) => {
    const c = '#fff', step = w / 8;
    line(13, c, [0, 10], [w, 10]), line(13, c, [0, h - 9], [w, h - 9]);
    for (let j = 0; j < 3; j++) for (let i = 0; i <= 8; i++) { const x = (i + (j % 2) / 2) * step, y = 46 + j * 64; ring(x, y, 25, 9, c), line(8, c, [x - 32, y], [x - 24, y]), line(8, c, [x + 24, y], [x + 32, y]); if (j < 2) line(8, c, [x + 13, y + 22], [x + 19, y + 42]), line(8, c, [x - 13, y + 22], [x - 19, y + 42]); }
    ring(w / 2, h / 2, 62, 11, c), ring(w / 2, h / 2, 34, 10, c), line(10, c, [w / 2, 40], [w / 2, h - 40]);
  });
  // scrolls and spikes along the edge of a roof
  at('crest', (w, h) => {
    const c = '#fff';
    line(14, c, [0, h - 8], [w, h - 8]);
    for (let i = 0; i < 4; i++) { const x = (i + 0.5) * 128; ring(x - 32, h - 40, 23, 10, c), ring(x + 32, h - 40, 23, 10, c), line(11, c, [x, h - 8], [x, 26]), ring(x, 34, 15, 9, c), line(9, c, [x, 20], [x, 2]), line(10, c, [x - 64, h - 8], [x - 64, h - 62]), ring(x - 14, h - 72, 12, 8, c), ring(x + 14, h - 72, 12, 8, c); }
  });
  // the iron girder below the deck, and what braces the legs
  at('truss', (w, h) => { const c = '#fff'; line(30, c, [0, 14], [w, 14]), line(30, c, [0, h - 14], [w, h - 14]); for (let i = 0; i < 4; i++) line(18, c, [i * 128, h - 10], [i * 128 + 64, 10], [i * 128 + 128, h - 10]), line(16, c, [i * 128, 0], [i * 128, h]); });
  at('cross', (w, h) => { const c = '#fff'; line(13, c, [0, 0], [w, h]), line(13, c, [0, h], [w, 0]), line(15, c, [0, 8], [w, 8]), line(15, c, [0, h - 8], [w, h - 8]), ring(w / 2, h / 2, 17, 12, c); });
  at('clock', (w, h) => {
    g.fillStyle = '#17191b', g.fillRect(0, 0, w, h), g.fillStyle = '#f3f0e2', g.beginPath(), g.arc(128, 128, 108, 0, 7), g.fill();
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; line(i % 3 ? 9 : 15, '#17191b', [128 + Math.sin(a) * 78, 128 - Math.cos(a) * 78], [128 + Math.sin(a) * 95, 128 - Math.cos(a) * 95]); }
    line(13, '#17191b', [128, 128], [88, 104]), line(9, '#17191b', [128, 128], [142, 48]);
  });
  // letters on a frame. Bulbs go along the middle of each stroke
  const sign = (text, x, y, size, wide, face, edge, bulb, font) => {
    g.lineJoin = 'round', g.strokeStyle = edge, g.lineWidth = size * 0.08, g.font = `900 ${size}px ${font || 'Georgia, "Times New Roman", serif'}`, g.textAlign = 'center', g.textBaseline = 'middle', g.strokeText(text, x, y, wide);
    g.fillStyle = face, g.fillText(text, x, y, wide);
    if (bulb) g.save(), (g.globalCompositeOperation = 'source-atop'), (g.strokeStyle = bulb), (g.lineWidth = size * 0.03), g.setLineDash([size * 0.03, size * 0.09]), g.strokeText(text, x, y, wide), g.restore();
  };
  at('name', (w, h) => { // two rows, the upper one bent into an arch
    const top = 'BRIGHTON', n = top.length;
    for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / n, x = w / 2 + a * w * 0.72; g.save(), g.translate(x, 98 + a * a * 330), g.rotate(a * 0.62), sign(top[i], 0, 0, 158, 118, '#e27a35', '#6b2f1c', '#ffd98a'), g.restore(); }
    sign('PALACE PIER', w / 2, 290, 150, w - 60, '#e27a35', '#6b2f1c', '#ffd98a');
    line(9, '#6a4636', [20, h - 10], [w - 20, h - 10]);
  });
  at('side', (w, h) => { sign('BRIGHTON PIER', w / 2, h / 2 + 2, 124, w - 30, '#7fc4f2', '#2b5f94', '#ffffff'), line(8, '#8a9298', [8, h - 5], [w - 8, h - 5]); });
  at('hotel', (w, h) => sign('HORROR HOTEL', w / 2, h / 2 + 4, 122, w - 30, '#d3201c', '#5c0f0d', null, 'Papyrus, Impact, "Arial Black", sans-serif'));
  at('mouse', (w, h) => { sign('CRAZY MOUSE', w / 2, h / 2 + 2, 118, w - 30, '#f4c81e', '#9a6d10', '#fffbe0', '"Arial Black", Impact, sans-serif'), line(8, '#e9e4d2', [8, h - 5], [w - 8, h - 5]); });
  // a painted board round the top of a ride
  at('board', (w, h) => {
    g.fillStyle = '#7d1f22', g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8b93e', g.fillRect(0, 0, w, 9), g.fillRect(0, h - 9, w, 9);
    for (let i = 0; i < 4; i++) { const x = 64 + i * 128; g.fillStyle = i % 2 ? '#2d5f96' : '#2f7a56', g.beginPath(), g.ellipse(x, h / 2, 40, 28, 0, 0, 7), g.fill(), ring(x, h / 2, 34, 5, '#f3d98a'), ring(x - 64, h / 2, 16, 6, '#e8b93e'), ring(x - 64, h / 2, 6, 5, '#fff2c4'); }
    g.fillStyle = '#fff6cf'; for (let i = 0; i < 32; i++) g.beginPath(), g.arc(8 + i * 16, 5, 4, 0, 7), g.arc(8 + i * 16, h - 5, 4, 0, 7), g.fill();
  });
  at('stars', (w, h) => {
    const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#10153a'), f.addColorStop(1, '#2b2f7c'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) {
      const x = 128 + i * 256;
      for (let k = 0; k < 16; k += 2) { const a = (k / 16) * Math.PI * 2; g.fillStyle = '#7d86d8', g.beginPath(), g.moveTo(x, h), g.lineTo(x + Math.cos(a) * 300, h + Math.sin(a) * 300), g.lineTo(x + Math.cos(a + 0.2) * 300, h + Math.sin(a + 0.2) * 300), g.fill(); }
      for (const [r, c] of [[88, '#e23a2c'], [40, '#f8d24a']]) { g.fillStyle = c, g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, q = k % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * q, h * 0.58 + Math.sin(a) * q); } g.fill(); }
    }
  });
  at('flag', (w, h) => {
    g.fillStyle = '#1f3f8f', g.fillRect(0, 0, w, h), g.lineCap = 'butt';
    for (const [k, c] of [[26, '#fff'], [10, '#c8202c']]) line(k, c, [0, 0], [w, h]), line(k, c, [0, h], [w, 0]);
    for (const [k, c] of [[44, '#fff'], [26, '#c8202c']]) line(k, c, [w / 2, 0], [w / 2, h]), line(k, c, [0, h / 2], [w, h / 2]);
    g.lineCap = 'round';
  });
  at('checks', (w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) (g.fillStyle = (i + j) % 2 ? '#f0c528' : '#23348f'), g.fillRect(i * 64, j * 32, 64, 32); });
  const board = (k, text, back, ink) => at(k, (w, h) => { g.fillStyle = back, g.fillRect(0, 0, w, h), (g.strokeStyle = ink), (g.lineWidth = 4), g.strokeRect(7, 7, w - 14, h - 14), (g.fillStyle = ink), words(text, w / 2, h / 2 + 3, h * 0.62, w - 40, '"Trebuchet MS", system-ui, sans-serif', 800); });
  board('bar', 'BAR', '#e9e8df', '#1f5b43'), board('fun', 'AMUSEMENTS', '#8e1f2c', '#ffe08a'), board('ice', 'ICE CREAM', '#f2a7bd', '#ffffff'), board('chips', 'FISH & CHIPS', '#1f5f96', '#ffffff'), board('sweets', 'DOUGHNUTS', '#f0c93c', '#8e1f2c'), board('coffee', 'COFFEE  ICE CREAM', '#b3222a', '#ffffff');
  board('turbo', 'TURBO', '#17306b', '#ffd23a'), board('dodgem', 'DODGEMS', '#c4242b', '#fff1b8'), board('helter', 'HELTER SKELTER', '#b3222a', '#fff1b8');
  at('doors', (w, h) => { // a row of glass doors in white frames, dim inside with coloured lamps
    g.fillStyle = '#e9e9e4', g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 84, f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#3a4550'), f.addColorStop(0.5, '#1c2229'), f.addColorStop(1, '#2c2a2c'), (g.fillStyle = f), g.fillRect(x, 14, 74, h - 34);
      for (let k = 0; k < 9; k++) (g.fillStyle = ['#ff5d7a', '#ffd257', '#5dc8ff', '#b77bff'][(i * 5 + k * 3) % 4]), (g.globalAlpha = 0.65), g.fillRect(x + 8 + ((i * 31 + k * 23) % 56), 60 + ((i * 47 + k * 37) % 120), 7, 5 + (k % 3) * 5), (g.globalAlpha = 1);
      g.fillStyle = 'rgb(200 222 235 / .16)', g.beginPath(), g.moveTo(x + 10, 14), g.lineTo(x + 44, 14), g.lineTo(x + 14, h - 20), g.lineTo(x, h - 20), g.fill();
    }
  });
  at('scallop', (w, h) => { for (let i = 0; i < 8; i++) (g.fillStyle = i % 2 ? '#f4d23c' : '#3f8a4a'), g.beginPath(), g.moveTo(i * 64, 0), g.lineTo(i * 64 + 64, 0), g.lineTo(i * 64 + 64, h * 0.5), g.arc(i * 64 + 32, h * 0.5, 32, 0, Math.PI), g.fill(); });
}, false);

// boards laid across the pier, grey from the sea, with dark gaps, nails and a few that are newer
export const planks = () => paint(1024, 512, (g, w, h) => {
  let r = 7;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, n = 16, b = h / n;
  for (let j = 0; j < n; j++) for (let x = -rnd() * 500; x < w; ) {
    const long = 420 + rnd() * 420, l = 41 + rnd() * 13, y = j * b;
    g.fillStyle = `hsl(${28 + rnd() * 10} ${5 + rnd() * 7}% ${l + 3}%)`, g.fillRect(x, y, long, b);
    for (let k = 0; k < 26; k++) (g.fillStyle = `rgb(${rnd() < 0.5 ? '30 24 20' : '205 195 180'} / ${0.05 + rnd() * 0.12})`), g.fillRect(x + rnd() * long, y + rnd() * b, 40 + rnd() * 190, 1 + rnd() * 1.6);
    g.fillStyle = '#231f1c', g.fillRect(x, y, long, 3.5), g.fillRect(x, y, 3, b);
    for (const e of [9, long - 9]) for (const v of [0.3, 0.72]) g.beginPath(), g.arc(x + e, y + b * v, 2, 0, 7), g.fill();
    x += long;
  }
});
