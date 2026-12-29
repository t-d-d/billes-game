// Brighton station, inside and out: the roof of iron arches and glass over the tracks, the hall with its ticket gates, the old cab road along
// the east side, and the white front with its canopy. Where it all stands is in stationdata.js. The rails and trains are not made here.
// Made by looking at photographs. None of them is used as a picture: the walls, boards and lattices are painted below. No railway's or shop's name.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, mix, paint } from './paint.js';
import { GRIT } from './ground.js';
import { BAYS, BED, BLOCKS, COFFEE, EAST, FENCE, FLOOR, GATES, INNER, MIDDLE, OUT, PIERS, PLATFORMS, SEATS, SIDE_BAYS, WAY, ARCHES, WEST, along, back, columns, ends, face, gateLine, street } from './stationdata.js';
import { within } from './skate.js';

const T = FLOOR + 0.13; // wheels stand this much above what the car drives on
const WHITE = [255, 255, 255], IRON = col('#31599c'), NAVY = col('#22325a'), CREAM = col('#d9d2bd'), LEAD = col('#7d838a'), PALE = col('#e6e4dc'), STEEL = col('#9aa0a4'), DARK = col('#23262b'), YELLOW = col('#d8a91e'), GREY = col('#8b8c8a'), WOOD = col('#7a5a3c'), RED = col('#a8332a'), ORANGE = col('#d8672a'), GLOBE = col('#f3efdf'), BLUE = col('#20549b'),
  HALL = col('#c9c2ae'), TARRED = col('#5d5d5e'), PLANK = col('#75604e'), EDGE = col('#d9d7cf'), STONES = col('#6d655b'), BRICKS = col('#97836c'), PLATFORM = col('#6a6a6a'), PAVING = col('#b5a68e');

// ---- the pictures. Sixteen squares of 512: walls in the upper half, boards and signs below
const N = 512, CELLS = { white: [0, 0], yellow: [1, 0], blind: [2, 0], panel: [3, 0], glazed: [0, 1], brick: [1, 1], board: [2, 1], shutter: [3, 1], arch: [0, 2], plain: [1, 2], times: [2, 2], clock: [3, 2], poster: [0, 3], signs: [1, 3], stand: [2, 3], gate: [3, 3] };
const pictures = () => paint(2048, 2048, g => {
  let r = 5;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const at = (name, f) => { const [i, j] = CELLS[name]; g.save(), g.beginPath(), g.rect(i * N, j * N, N, N), g.clip(), g.translate(i * N, j * N), f(), g.restore(); };
  const box = (c, x, y, w, h) => { g.fillStyle = c, g.fillRect(x, y, w, h); };
  const dirt = (k = 0.05) => { for (let i = 0; i < 60; i++) box(`rgba(60,50,40,${rnd() * k})`, rnd() * N - 20, rnd() * N - 60, 4 + rnd() * 60, 40 + rnd() * 240); };
  const bricks = (h, s, l, x0 = 0, y0 = 0, w = N, tall = N, rows = 64) => { box(`hsl(${h} ${s * 0.4}% ${l * 0.86}%)`, x0, y0, w, tall); const b = N / rows, a = N / 20; for (let j = 0; j * b < tall; j++) for (let i = -1; i * a < w; i++) box(`hsl(${h + rnd() * 8 - 4} ${s * (0.7 + rnd() * 0.5)}% ${l * (0.84 + rnd() * 0.3)}%)`, x0 + i * a + (j % 2 ? a / 2 : 0) + 0.7, y0 + j * b + 0.7, a - 1.4, b - 1.4); };
  const pane = (x, y, w, h, frame = '#eceae3', nx = 3, ny = 4, arch = true, deep = '#28323a') => {
    const top = () => { g.beginPath(), arch ? (g.moveTo(x, y + h), g.lineTo(x, y + w / 2), g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0), g.lineTo(x + w, y + h)) : g.rect(x, y, w, h), g.closePath(); };
    g.save(), top(), g.clip();
    const s = g.createLinearGradient(0, y, 0, y + h);
    s.addColorStop(0, '#8fa3ad'), s.addColorStop(0.5, deep), s.addColorStop(1, '#4a463c');
    g.fillStyle = s, g.fillRect(x, y, w, h);
    for (let i = 1; i < nx; i++) box(frame, x + (w * i) / nx - 2.5, y, 5, h);
    for (let i = 1; i < ny; i++) box(frame, x, y + (h * i) / ny - 2.5, w, 5);
    g.restore(), top(), g.lineWidth = 9, g.strokeStyle = frame, g.stroke();
  };
  // the white building: 5 m by 8. Arched windows, a blue foot, a ledge, and small windows above it
  at('white', () => { box('#e9e7df', 0, 0, N, N), dirt(0.05); box('#cfccc2', 0, 190, N, 8), box('#f6f4ee', 0, 176, N, 14), box('#bdb9ae', 0, 198, N, 4); for (const x of [70, 300]) pane(x, 70, 84, 58, '#d8d5ca', 2, 2, false); box('#c9c6bc', 0, 8, N, 7); for (const x of [58, 296]) pane(x, 262, 150, 200, '#f4f2ea', 4, 5); box('#22355c', 0, 466, N, 46), box('#14213c', 0, 462, N, 5); });
  // yellow brick with red trimmings: 5 m by 6.2
  at('yellow', () => { bricks(40, 34, 58); box('#8e3f2c', 0, 150, N, 16), box('#a04a34', 0, 166, N, 6), box('#8e3f2c', 0, 0, N, 14), box('#8e3f2c', 0, 470, N, 10); for (const x of [40, 150, 300, 410]) { box('#9a4532', x - 6, 38, 74, 12), pane(x, 50, 62, 78, '#e9e6dc', 2, 3, false); } for (const x of [56, 300]) { g.lineWidth = 30, g.strokeStyle = '#97432f', g.beginPath(), g.arc(x + 78, 290, 88, Math.PI, 0), g.stroke(), pane(x, 212, 156, 236, '#eeece4', 2, 4), box('#2b62b8', x - 10, 446, 176, 16); } });
  // the brown brick wall beside the first track: a blind arch between flat pillars, 6 m by 8
  at('blind', () => { bricks(18, 30, 36); box('rgba(20,12,8,.32)', 70, 170, 372, 342); g.fillStyle = 'rgba(20,12,8,.32)', g.beginPath(), g.arc(256, 172, 186, Math.PI, 0), g.fill(); g.lineWidth = 26, g.strokeStyle = '#a08a63', g.beginPath(), g.arc(256, 172, 192, Math.PI, 0), g.stroke(); box('#7e3a2c', 0, 176, 66, 14), box('#7e3a2c', 446, 176, 66, 14); box('#b2a684', 0, 0, N, 12); dirt(0.18); });
  // white boards with panels, and posters along them: 5 m by 6
  at('panel', () => { box('#e4e5e6', 0, 0, N, N); for (let x = 0; x < N; x += 32) box('rgba(70,80,95,.2)', x, 0, 2, N); for (const [y, h] of [[14, 150], [184, 128], [356, 130]]) for (const x of [14, 268]) { g.lineWidth = 7, g.strokeStyle = '#c9ccd0', g.strokeRect(x, y, 230, h), g.lineWidth = 2, g.strokeStyle = '#9aa0a8', g.strokeRect(x + 5, y + 5, 220, h - 10); } box('#263f6e', 0, 326, N, 14); for (const [x, c, d] of [[54, '#3f7fae', '#e0b36a'], [200, '#b5653b', '#e9d9a8'], [354, '#3f6f58', '#9fc3d6']]) { box('#23324e', x - 5, 366, 114, 92); const s = g.createLinearGradient(0, 370, 0, 452); s.addColorStop(0, c), s.addColorStop(0.6, d), s.addColorStop(1, '#3c4a4a'), g.fillStyle = s, g.fillRect(x, 371, 104, 82); } });
  // the band of dark windows under the eaves: 5 m by 3
  at('glazed', () => { box('#3c4c62', 0, 0, N, N); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) box(`hsl(${208 + rnd() * 10} 24% ${36 + rnd() * 18}%)`, i * 102.4 + 6, j * 250 + 12, 91, 226); box('#d9d9d4', 0, 0, 9, N); });
  at('brick', () => { bricks(26, 26, 42); dirt(0.16); });
  // cream boards, for the ceilings
  at('board', () => { box('#efe8d4', 0, 0, N, N); for (let y = 0; y < N; y += 32) box('rgba(90,76,50,.34)', 0, y, N, 3); dirt(0.05); });
  at('shutter', () => { box('#efede6', 0, 0, N, N); for (let x = 0; x < N; x += 21) box('rgba(70,70,70,.22)', x, 0, 3, N); dirt(0.12); box('#2f4c7e', 0, 0, N, 10); });
  // the open arches in front, 8 m by 4.6, only used for the wall above them
  at('arch', () => { box('#e9e7df', 0, 0, N, N); dirt(0.05); });
  at('plain', () => box('#ffffff', 0, 0, N, N));
  // trains and times in orange dots. Our own towns down the line, and nothing real about the times
  at('times', () => { box('#0c0d10', 0, 0, N, N); g.textBaseline = 'top'; const to = ['London', 'Hove', 'Lewes', 'Worthing', 'Bedford', 'Hastings', 'Cambridge', 'Seaford']; for (let k = 0; k < 4; k++) { const x = (k % 2) * 256, y = (k >> 1) * 256; box('#2a2d33', x, y, 256, 256), box('#0c0d10', x + 7, y + 7, 242, 242); g.font = 'bold 27px monospace', g.fillStyle = '#ffa733', g.fillText(`${10 + k}:${['04', '17', '32', '49'][k]}  ${k * 2 + 1}`, x + 18, y + 16), g.fillText(to[k * 2], x + 18, y + 48); g.font = '19px monospace', g.fillStyle = '#e08d22'; for (let i = 0; i < 7; i++) g.fillText(to[(k * 3 + i) % 8] + (i % 2 ? ' Road' : ''), x + 18, y + 88 + i * 21); } });
  at('clock', () => { box('#22252b', 0, 0, N, N); g.fillStyle = '#f7f5ea', g.beginPath(), g.arc(256, 256, 226, 0, 7), g.fill(); g.lineWidth = 16, g.strokeStyle = '#1b2f57', g.stroke(); g.translate(256, 256); g.strokeStyle = '#17181a'; for (let i = 0; i < 12; i++) g.lineWidth = i % 3 ? 9 : 17, g.beginPath(), g.moveTo(0, -196), g.lineTo(0, -160), g.stroke(), g.rotate(Math.PI / 6); for (const [a, l, w] of [[-1.05, 112, 17], [0.9, 168, 11]]) g.save(), g.rotate(a), g.lineWidth = w, g.beginPath(), g.moveTo(0, 26), g.lineTo(0, -l), g.stroke(), g.restore(); });
  at('poster', () => { for (let k = 0; k < 4; k++) { const x = (k % 2) * 256, y = (k >> 1) * 256, c = [['#2f7fb0', '#f2d28a'], ['#c44d36', '#f3e7cf'], ['#3f8a63', '#dfe9c9'], ['#5a4a8a', '#f0b8a0']][k]; box('#d9d9d6', x, y, 256, 256), box(c[0], x + 12, y + 12, 232, 232); g.fillStyle = c[1], g.beginPath(), g.arc(x + 90 + k * 24, y + 104, 52, 0, 7), g.fill(), box(c[1], x + 30, y + 190, 180, 14), box(c[1], x + 30, y + 214, 120, 9); } });
  // signs: eight rows
  at('signs', () => { g.textBaseline = 'middle', g.textAlign = 'center'; ['Brighton', 'Tickets', 'Coffee', 'Way out', 'Information', 'Cycle parking'].forEach((s, i) => { const [a, b] = [['#1b2f57', '#fff'], ['#20549b', '#fff'], ['#d8672a', '#fff'], ['#17181a', '#ffc21e'], ['#3a3d42', '#fff'], ['#1c5a41', '#fff']][i]; box(a, 0, i * 64, N, 64), g.fillStyle = b, g.font = 'bold 44px Helvetica, Arial, sans-serif', g.fillText(s, 256, i * 64 + 34); }); for (let i = 0; i < 8; i++) box('#1b2f57', i * 64, 384, 64, 64), g.fillStyle = '#fff', g.font = 'bold 50px Helvetica, Arial, sans-serif', g.fillText(i + 1, i * 64 + 32, 418); for (let i = 0; i < 8; i++) { const x = i * 64; box('#141518', x, 448, 64, 64), g.lineWidth = 9, g.strokeStyle = i % 4 < 2 ? '#25d366' : '#f03a2e', g.beginPath(), i % 4 < 2 ? (g.moveTo(x + 32, 460), g.lineTo(x + 32, 498), g.moveTo(x + 16, 482), g.lineTo(x + 32, 499), g.lineTo(x + 48, 482)) : (g.moveTo(x + 16, 464), g.lineTo(x + 48, 496), g.moveTo(x + 48, 464), g.lineTo(x + 16, 496)), g.stroke(); } });
  at('stand', () => { box('#f1efe9', 0, 0, N, N), box('#d8672a', 0, 0, N, 96), box('#2a241f', 10, 110, N - 20, 176); for (let i = 0; i < 40; i++) box(['#d9b27a', '#a5673a', '#e9e1cf', '#7c8a5a', '#c9c4ba'][i % 5], 22 + (i % 10) * 48, 134 + (i >> 1 & 1) * 76 + rnd() * 20, 26, 40 + rnd() * 18); box('#8f8a80', 0, 286, N, 14), box('#d8672a', 40, 340, 130, 130), box('#d8672a', 340, 340, 130, 130); });
  at('gate', () => { box('#6d7278', 0, 0, N, N), box('#4a4e54', 0, 380, N, 132), box('#c9ccd0', 0, 0, N, 40), box('#22252a', 60, 70, 390, 130), box('#ffc21e', 200, 100, 110, 70); });
}, false);

// lattice for the arches (a strip that repeats), the arch between two columns, and curly iron for the canopy
const lattice = () => paint(1024, 512, (g, w) => {
  g.clearRect(0, 0, w, 512), g.strokeStyle = g.fillStyle = '#fff', g.lineCap = 'round';
  g.fillRect(0, 4, w, 20), g.fillRect(0, 104, w, 20), g.lineWidth = 10;
  for (let i = 0; i < 8; i++) for (const s of [0, 1]) g.beginPath(), g.moveTo(i * 128 + (s ? 128 : 0), 14), g.lineTo(i * 128 + (s ? 0 : 128), 114), g.stroke();
  for (let i = 0; i < 9; i++) g.fillRect(i * 128 - 5, 4, 10, 118);
  // columns stand at both ends of this one
  g.fillRect(0, 144, 512, 22), g.lineWidth = 20, g.beginPath(), g.ellipse(256, 512, 246, 318, 0, Math.PI, 0), g.stroke(), g.lineWidth = 8;
  for (const s of [-1, 1]) for (const [x, y, r] of [[206, 214, 34], [150, 192, 18], [226, 300, 20], [108, 183, 11]]) g.beginPath(), g.arc(256 + s * x, y, r, 0, 7), g.stroke();
  for (let i = 0; i < 6; i++) g.fillRect(i * 100, 150, 7, 26);
  // scrolls, a board with a cut edge above them
  g.fillRect(512, 144, 512, 60);
  for (let i = 0; i < 16; i++) g.beginPath(), g.arc(528 + i * 32, 204, 15, 0, Math.PI), g.fill();
  g.lineWidth = 11;
  for (let i = 0; i < 2; i++) for (const s of [-1, 1]) { const x = 640 + i * 256; for (const [a, b, q] of [[58, 312, 50], [58, 312, 24], [104, 262, 22], [22, 404, 26], [96, 398, 38]]) g.beginPath(), g.arc(x + s * a, b, q, 0, 7), g.stroke(); g.beginPath(), g.moveTo(x, 240), g.quadraticCurveTo(x + s * 122, 372, x + s * 8, 474), g.stroke(); }
  g.fillRect(512, 470, 512, 24);
}, true);
// panes between white bars; you can see through them
const panes = () => paint(256, 256, (g, w) => { g.fillStyle = 'rgba(196,220,236,.36)', g.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.fillStyle = `rgba(225,236,242,${((i * 7 + j * 5) % 4) * 0.05})`, g.fillRect(i * 64, j * 128, 64, 128); g.fillStyle = 'rgba(226,230,230,.95)'; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 6, w); for (let j = 0; j < 2; j++) g.fillRect(0, j * 128, w, 7); });

// what is underfoot: pale speckled stone in the hall, tar, planks, and the stones under the rails. The first number of a corner says which
function floors() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: GRIT });
  m.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', `
vec2 w = vMapUv;
vec4 fine = texture2D(map, w / 1.1), wide = texture2D(map, w / 9.), vast = texture2D(map, w.yx / 31.);
float pale = smoothstep(.36, .5, vColor.r), stones = step(vColor.b * 1.12, vColor.r) * (1. - pale);
vec3 c = vColor * mix(.72 + .5 * fine.r, .9 + .2 * fine.a, pale) * (.8 + .26 * wide.g + .14 * vast.g);
vec2 e = fwidth(w) + .008, j = abs(fract(w / 2.4 + .5) - .5) * 2.4;
c *= 1. - pale * .12 * max(1. - smoothstep(e.x, e.x * 2., j.x), 1. - smoothstep(e.y, e.y * 2., j.y));
c *= mix(1., .5 + fine.r * fine.r * 1.9, stones);
diffuseColor.rgb = c;`));
  return m;
}

export function* drawStation(C, scene, mats) {
  const A = new Pen(true), S = new Pen(false), L = new Pen(true), G = new Pen(true), F = new Pen(true), group = new THREE.Group();
  // a flat piece, seen from the side that n points to
  const piece = (pen, q, n, color, k = 1, uv) => {
    const [a, b, c] = q, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], up = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0;
    for (let i = 1; i + 1 < q.length; i++) for (const j of up ? [0, i, i + 1] : [0, i + 1, i]) pen.v(...q[j], ...n, color, k, ...(uv ? uv[j] : [q[j][0], q[j][2]]));
  };
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); }, lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), flip = n => n.map(c => -c);
  const cell = (name, x0 = 0, y0 = 0, x1 = 1, y1 = 1) => { const [i, j] = CELLS[name], e = 0.003, U = x => (i + e + x * (1 - 2 * e)) / 4, V = y => 1 - (j + e + y * (1 - 2 * e)) / 4; return [[U(x0), V(y1)], [U(x1), V(y1)], [U(x1), V(y0)], [U(x0), V(y0)]]; };
  // a length of wall from a to b (its foot), seen from its right as you go, in tiles about w wide
  const wall = (a, b, y0, y1, name, w = 5, k = 1, cut = [0, 1], color = WHITE) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l], m = Math.max(1, Math.round(l / w)); for (let i = 0; i < m; i++) { const p = lerp(a, b, i / m), q = lerp(a, b, (i + 1) / m); piece(A, [[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], n, color, k, cell(name, 0, cut[0], 1, cut[1])); } };
  const both = (a, b, ...r) => (wall(a, b, ...r), wall(b, a, ...r));
  // an upright block, turned by h
  const block = (x, z, h, u, v, y0, y1, c, k = 1) => { const e = [Math.cos(h), Math.sin(h)], P = (s, t, y) => [x + e[0] * u * s - e[1] * v * t, y, z + e[1] * u * s + e[0] * v * t]; for (const s of [-1, 1]) piece(S, [P(s, -1, y0), P(s, 1, y0), P(s, 1, y1), P(s, -1, y1)], [e[0] * s, 0, e[1] * s], c, k * 0.95), piece(S, [P(-1, s, y0), P(1, s, y0), P(1, s, y1), P(-1, s, y1)], [-e[1] * s, 0, e[0] * s], c, k * 0.95); piece(S, [P(-1, -1, y1), P(1, -1, y1), P(1, 1, y1), P(-1, 1, y1)], [0, 1, 0], c, k); if (y0 > T + 1.6) piece(S, [P(-1, -1, y0), P(1, -1, y0), P(1, 1, y0), P(-1, 1, y0)], [0, -1, 0], c, k * 0.8); };
  const round = (x, z, y0, y1, r0, r1, c, n = 8) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map(j => [Math.cos((j / n) * 6.2832), Math.sin((j / n) * 6.2832)]); piece(S, [[x + a[0] * r0, y0, z + a[1] * r0], [x + b[0] * r0, y0, z + b[1] * r0], [x + b[0] * r1, y1, z + b[1] * r1], [x + a[0] * r1, y1, z + a[1] * r1]], unit([a[0] + b[0], 0, a[1] + b[1]]), c); } };
  // a bar between two spots, square across
  const bar = (a, b, w, c) => { const d = unit(b.map((v, i) => v - a[i])), s = unit(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [-d[2], 0, d[0]]), t = unit([s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]]), P = (o, i, j) => o.map((v, q) => v + (s[q] * i + t[q] * j) * w); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = s.map((v, q) => v * i + t[q] * j), e = i ? [[i, -1], [i, 1]] : [[-1, j], [1, j]]; piece(S, [P(a, ...e[0]), P(b, ...e[0]), P(b, ...e[1]), P(a, ...e[1])], n, c); } };
  // a picture that hangs in the air, on both sides if asked
  const hang = (a, b, y0, y1, name, cut, two = false) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l]; piece(A, [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], n, WHITE, 1, cell(name, ...cut)); if (two) hang(b, a, y0, y1, name, cut); };
  // strips of iron lattice: v0 to v1 is the part of the picture
  const mesh = (q, u0, u1, v0, v1, c = IRON) => { const [a, b, , d] = q, n = unit([(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])]); piece(L, q, n, c, 1, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); };

  // ---- the floor
  const flat = (q, y, c, k = 1) => { for (const t of THREE.ShapeUtils.triangulateShape(q.map(p => new THREE.Vector2(...p)), [])) piece(F, t.map(i => [q[i][0], y, q[i][1]]), [0, 1, 0], c, k); };
  const cut = (line, f) => { const o = []; for (let i = 0; i < line.length; i++) { const p = line[i], q = line[i + 1]; if (f(p) >= 0) o.push(p); if (q && f(p) >= 0 !== f(q) >= 0) o.push(lerp(p, q, f(p) / (f(p) - f(q)))); } return o; };
  const north = p => ends(p[0]) - p[1];
  flat([...WEST.slice(0, 9), [1088, ends(1088)], [1164, ends(1164)], ...FENCE.slice(0, -1).reverse(), [1145.4, 90.6], ...OUT.slice(OUT.findIndex(p => p[1] === 72.2))], BED, STONES);
  PLATFORMS.forEach((p, k) => {
    // the part under the roof; the ends outside are drawn with the rails
    const [w, e] = p.map(l => cut(l, north)), n = Math.max(w.length, e.length) * 2, [a, b] = [along(w, n), along(e, n)];
    for (let i = 0; i < n; i++) {
      flat([a[i], b[i], b[i + 1], a[i + 1]], T, PLATFORM);
      for (const [l, s] of [[a, 1], [b, -1]]) {
        const p = l[i], q = l[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]), m = [((q[1] - p[1]) / d) * s, (-(q[0] - p[0]) / d) * s], o = (v, t) => [v[0] + m[0] * t, v[1] + m[1] * t];
        if (!d) continue;
        for (const [t0, t1, c] of [[0, 0.32, EDGE], [0.8, 0.9, YELLOW]]) flat([o(p, t0), o(q, t0), o(q, t1), o(p, t1)], T + 0.012, c);
        const N = [-m[0], 0, -m[1]];
        piece(F, [[p[0], T - 0.14, p[1]], [q[0], T - 0.14, q[1]], [q[0], T, q[1]], [p[0], T, p[1]]], N, EDGE, 0.8), piece(F, [[p[0] + m[0] * 0.15, BED, p[1] + m[1] * 0.15], [q[0] + m[0] * 0.15, BED, q[1] + m[1] * 0.15], [q[0] + m[0] * 0.15, T - 0.1, q[1] + m[1] * 0.15], [p[0] + m[0] * 0.15, T - 0.1, p[1] + m[1] * 0.15]], N, BRICKS, 0.55);
      }
    }
    void k;
  });
  yield;
  const hall = [[1087.6, ends(1087.6)], [1138.8, ends(1138.8)], [1138.8, face(1138.8)], [1083.9, 241.3], [1085.6, 226]];
  flat(hall, T, HALL);
  // the side of the cab road, down to the last track
  for (let i = 0; i + 1 < FENCE.length; i++) { const [a, b] = [FENCE[i], FENCE[i + 1]], q = [[a[0], BED - 0.1, a[1]], [b[0], BED - 0.1, b[1]], [b[0], T, b[1]], [a[0], T, a[1]]]; piece(F, q, [-1, 0, 0], BRICKS, 0.8); }
  // the cab road: tar between two strips of planks, and tar on through the hall to the front
  const inner = along([...FENCE, [1164, ends(1164)]], 24), outer = along([[1156.8, 87.4], [1161.6, 107], [1166.8, 131], [1169.4, 145], [1171.4, 163], [1172.2, 184], [1171.6, 202], [1171, ends(1171)]], 24);
  for (let i = 0; i < 24; i++) for (const [s, t, c] of [[0, 0.16, PLANK], [0.16, 0.8, TARRED], [0.8, 1, PLANK]]) flat([lerp(inner[i], outer[i], s), lerp(inner[i], outer[i], t), lerp(inner[i + 1], outer[i + 1], t), lerp(inner[i + 1], outer[i + 1], s)], T, c);
  for (const s of [0.16, 0.8]) for (let i = 0; i < 24; i++) { const [a, b] = [i, i + 1].map(j => lerp(inner[j], outer[j], s)); flat([a, [a[0] + 0.09, a[1]], [b[0] + 0.09, b[1]], b], T + 0.012, EDGE); }
  flat([[1138.8, ends(1138.8)], [1171, ends(1171)], [1170, 221.6], [1149.6, 219.4], [1148.8, face(1148.8)], [1138.8, face(1138.8)]], T, TARRED);
  // the forecourt, in small squares where it comes up to meet the street
  { const X = [1083, 1086, 1089, 1092, 1095, 1098, 1101, 1104, 1107, 1110, 1112, 1114, 1120, 1130, 1140, 1149], Z = (x, t) => { const a = x < 1084 ? 241.3 : face(x); return a + (street(x) - a) * t; }, m = 7;
    for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j < m; j++) { const q = [[X[i], j], [X[i + 1], j], [X[i + 1], j + 1], [X[i], j + 1]].map(([x, t]) => { const z = Z(x, t / m); return [x, (C.station.floor(x, z - 0.02, (a, b) => C.ground0(a, b)) ?? C.ground0(x, z)) + 0.13, z]; }); for (const t of [[0, 1, 2], [0, 2, 3]]) piece(F, t.map(k => q[k]), [0, 1, 0], X[i] >= 1114 ? TARRED : BRICKS, 0.95); }
    for (let i = 0; i + 1 < X.length; i++) { const [a, b] = [X[i], X[i + 1]].map(x => [x, street(x)]), y = x => (C.station.floor(x, street(x) - 0.02, (p, q) => C.ground0(p, q)) ?? C.ground0(x, street(x))) + 0.13, lo = ([x, z]) => C.ground0(x, z) - 0.4; if (y(a[0]) - lo(a) < 0.62 && y(b[0]) - lo(b) < 0.62) continue; piece(A, [[a[0], lo(a), a[1]], [b[0], lo(b), b[1]], [b[0], y(b[0]), b[1]], [a[0], y(a[0]), a[1]]], [0.23, 0, 0.97].map((v, k) => (k ? v : -v)), WHITE, 1, cell('brick', 0, 0, 1, 0.5)); } }
  yield;

  // pale paving at the back way in, as far as the car park
  for (let x = 1146; x < 1182; x += 3) for (let z = 76; z < 134; z += 3) { const m = [x + 1.5, z + 1.5]; if (C.station.edge(...m) > -0.3 || C.indoors(...m) || (C.road(...m, 8)?.d ?? 9) < 1.6 || x - 1146 < (90 - z) * 0.6) continue; const q = [[x, z], [x + 3, z], [x + 3, z + 3], [x, z + 3]].map(([a, b]) => [a, C.ground0(a, b) + 0.115, b]); piece(F, q, [0, 1, 0], PAVING); }

  // ---- the walls. Those outside go down to the ground there, which is far below on the east side
  const lowest = (p, q) => Math.min(C.ground0(...p), C.ground0(...q), C.ground0(...lerp(p, q, 0.5))) - 0.5;
  { const w = along([...WEST.slice(0, 10), [1087.4, 214]], 26);
    for (let i = 0; i < 26; i++) { const [a, b] = [w[i], w[i + 1]]; wall(b, a, BED, T + 7.6, 'blind', 6.2); const lo = lowest([a[0] - 1, a[1]], [b[0] - 1, b[1]]); wall([a[0] - 0.35, a[1]], [b[0] - 0.35, b[1]], lo, T + 7.6, 'brick', 6.2, 1, [0, 0.8]); piece(S, [[a[0], T + 7.6, a[1]], [b[0], T + 7.6, b[1]], [b[0] - 0.35, T + 7.6, b[1]], [a[0] - 0.35, T + 7.6, a[1]]], [0, 1, 0], LEAD); } }
  { // the east wall: open at the back way in, white boards inside, and the band of windows above
    const e = along(EAST, SIDE_BAYS);
    e.forEach((a, i) => { const b = e[i + 1]; if (!b || a[1] > 239) return;
      const out = p => [p[0] + 0.3, p[1]], open = i < 5, foot = open ? T + 4 : T;
      wall(a, b, foot, T + (open ? 5.6 : 5.8), open ? 'shutter' : 'panel', 5, 1, open ? [0, 0.6] : [0, 1]), wall(out(b), out(a), foot, T + 5.8, 'shutter', 5);
      if (!open) wall(out(b), out(a), lowest([a[0] + 2, a[1]], [b[0] + 2, b[1]]), T, 'brick', 6);
      both(a, b, T + 5.8, T + 8.6, 'glazed', 5);
      if (open) mesh([[a[0] + 0.3, T + 3.4, a[1]], [b[0] + 0.3, T + 3.4, b[1]], [b[0] + 0.3, T + 4.1, b[1]], [a[0] + 0.3, T + 4.1, a[1]]], 0.5, 0.99, 0.56, 0.72, PALE); }); }
  { // the same beside the car park, where the roof stands on its columns
    const e = along(INNER, BAYS);
    for (let i = 0; i < BAYS && e[i][1] < 88; i++) { const [a, b] = [e[i], e[i + 1]].map(p => [p[0] + 0.5, p[1]]); both(a, b, T + 4.6, T + 6.2, 'shutter', 5, 1, [0, 0.6]), both(a, b, T + 6.2, T + 8.6, 'glazed', 5), wall([b[0] + 0.4, b[1]], [a[0] + 0.4, a[1]], lowest([a[0] + 2, a[1]], [b[0] + 2, b[1]]), T - 0.05, 'brick', 6); } }
  for (const [k, { q, high }] of BLOCKS.entries()) for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), inside = within(OUT, (a[0] + b[0]) / 2 + ((b[1] - a[1]) / l) * 0.6, (a[1] + b[1]) / 2 - ((b[0] - a[0]) / l) * 0.6) > 0;
    // the building in the west is white below and yellow brick above on the side of the hall, and brick towards its street
    const lo = inside ? T : lowest(a, b), name = k === 4 || (k === 0 && (i > 1)) ? 'yellow' : 'white';
    if (k > 0 && k < 4 && l < 13 && l > 11) { wall(b, a, T - 0.1, T + high, 'white', 30, 1, [0.4, 0.94]); continue; } // the plain sides of the ways through
    wall(b, a, T, T + high, name, 5);
    if (lo < T) wall(b, a, lo, T, 'brick', 5);
  }
  for (const { q, high } of BLOCKS) { for (const t of THREE.ShapeUtils.triangulateShape(q.map(p => new THREE.Vector2(...p)), [])) piece(S, t.map(i => [q[i][0], T + high - 0.02, q[i][1]]), [0, 1, 0], LEAD); }
  // over the wide passage and the three arches: the wall goes on above, with a ceiling under it
  for (const [[x0, x1], y, n] of [[WAY, 4.7, 0], [ARCHES, 4.4, 3]]) {
    for (const [f, s] of [[back, -1], [face, 1]]) {
      const P = x => [x, f(x)], w = (a, b, ...r) => (s > 0 ? wall(a, b, ...r) : wall(b, a, ...r));
      w(P(x0), P(x1), T + y, T + 8, 'white', 9, 1, [0, 1 - y / 8]);
      if (!n) continue;
      // piers, and round heads between them
      const X = [x0, PIERS[0], PIERS[1], x1];
      for (const x of PIERS) for (const [dx, dz] of [[0.25, 0.2], [-0.25, 0.2], [0.25, -0.2], [-0.25, -0.2]]) { void dz; const a = [x + dx, f(x) - 0.25], b = [x + dx, f(x) + 0.25]; dx > 0 ? wall(b, a, T, T + 3.2, 'arch') : wall(a, b, T, T + 3.2, 'arch'); }
      for (const x of PIERS) both([x - 0.25, f(x) + s * 0.25], [x + 0.25, f(x) + s * 0.25], T, T + 3.2, 'arch'), block(x, f(x), 0, 0.27, 0.27, T, T + 0.55, NAVY);
      for (let k = 0; k < 3; k++) { const a = X[k] + (k ? 0.25 : 0), b = X[k + 1] - (k < 2 ? 0.25 : 0), c = (a + b) / 2, r = (b - a) / 2, z = f(c) + s * 0.02; for (let i = 0; i < 10; i++) { const [p, q] = [i, i + 1].map(j => [c - Math.cos((j / 10) * Math.PI) * r, T + 3.1 + Math.sin((j / 10) * Math.PI) * Math.min(r, 1.25)]); for (const e of [1, -1]) piece(A, [[p[0], p[1], z], [q[0], q[1], z], [q[0], T + y, z], [p[0], T + y, z]], [0, 0, e], WHITE, 0.98, cell('arch', 0.2, 0.2, 0.4, 0.4)); } }
    }
    for (const [h, d] of [[y, -1], [8, 1]]) piece(d < 0 ? A : S, [[x0, T + h, back(x0)], [x1, T + h, back(x1)], [x1, T + h, face(x1)], [x0, T + h, face(x0)]], [0, d, 0], d < 0 ? WHITE : LEAD, 1, d < 0 ? cell('board') : undefined);
  }
  yield;

  // ---- the roof: three rows of arches. u goes from one side to the other
  const SPAN = [[along(WEST, BAYS), along(MIDDLE, BAYS), 7.6, 8.6, 17.4], [along(MIDDLE, BAYS), along(INNER, BAYS), 8.6, 8.6, 15.6], [null, along(EAST, SIDE_BAYS), 8.6, 8.6, 12.4]];
  SPAN[2][0] = along(INNER.filter(p => p[1] > 89), SIDE_BAYS);
  const PARTS = [0, 0.1, 0.2, 0.32, 0.42, 0.5, 0.58, 0.68, 0.8, 0.9, 1], sort = [1, 1, 0, 0, 1, 1, 0, 0, 1, 1]; // 1 boards, 0 glass
  for (const [w, e, y0, y1, top] of SPAN) {
    const rise = u => T + y0 + (y1 - y0) * u + (top - (y0 + y1) / 2) * (1 - Math.abs(2 * u - 1) ** 1.35), at = (i, u, d = 0) => { const p = lerp(w[i], e[i], u); return [p[0], rise(u) + d, p[1]]; }, n = w.length - 1;
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 10; k++) {
        const [a, b] = [PARTS[k], PARTS[k + 1]], q = [at(i, a), at(i, b), at(i + 1, b), at(i + 1, a)], x = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], z = [q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]];
        let m = unit([x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]]);
        if (m[1] < 0) m = flip(m);
        if (sort[k]) { const c = cell('board'); piece(A, q, flip(m), WHITE, 1, [c[0], c[3], c[2], c[1]]), piece(S, q.map(p => [p[0], p[1] + 0.12, p[2]]), m, LEAD, k === 4 || k === 5 ? 0.9 : 1); }
        else { const l = Math.hypot(...x) / 2.6, r = Math.hypot(...z) / 2.6; piece(G, q.map(p => [p[0], p[1] + 0.06, p[2]]), m, WHITE, 1, [[0, 0], [0, l], [r, l], [r, 0]]); }
      }
      // light bars along it
      for (const u of [0.2, 0.42, 0.58, 0.8]) bar(at(i, u, -0.1), at(i + 1, u, -0.1), 0.05, IRON);
      // a raised ridge that lets the smoke out
      for (const s of [-1, 1]) { const o = u => [at(i, 0.5 + s * u), at(i + 1, 0.5 + s * u)], [a, b] = o(0.045), [c, d] = o(0); const q = [a, b, d, c].map((p, j) => [p[0], p[1] + (j < 2 ? 0.7 : 0.75), p[2]]); piece(S, q, [0, 1, 0], LEAD, 0.85), piece(S, [a, b, q[1], q[0]], [s, 0, 0], PALE, 0.7), piece(S, [a, b, q[1], q[0]], [-s, 0, 0], PALE, 0.7); }
    }
    // an arch of lattice at every column, and a plain one half way
    for (let i = 0; i <= n; i++) {
      const M = 12, deep = 0.95;
      for (let k = 0; k < M; k++) {
        const [a, b] = [k / M, (k + 1) / M], low = u => -0.1 - deep - 2.3 * Math.max(0, 1 - Math.min(u, 1 - u) / 0.17) ** 2, q = [at(i, a, low(a)), at(i, b, low(b)), at(i, b, -0.08), at(i, a, -0.08)];
        mesh(q, k * 0.25, (k + 1) * 0.25, 1 - 126 / 512, 1), k > 0 && k < M - 1 && bar(at(i, a, low(a)), at(i, b, low(b)), 0.06, IRON);
      }
      if (i === n) continue;
      const half = (u, d) => lerp(at(i, u, d), at(i + 1, u, d), 0.5);
      for (let k = 0; k < 8; k++) bar(half(k / 8, -0.16), half((k + 1) / 8, -0.16), 0.08, IRON);
      // lamps under some of them
      if (i % 2 === 0 && top > 13) for (const u of [0.32, 0.68]) { const [x, y, z] = at(i, u, -1), h = T + 7.2; bar([x, h + 0.3, z], [x, y, z], 0.015, DARK), round(x, z, h, h + 0.32, 0.36, 0.08, GLOBE, 8), round(x, z, h - 0.12, h, 0.16, 0.3, GLOBE, 8); }
    }
    yield;
    // both ends are filled with glass between upright bars, over a flat girder
    for (const [i, foot] of [[0, 6.4], [n, top > 13 ? 8.05 : 6.3]]) {
      const M = 24, F0 = T + foot;
      for (let k = 0; k < M; k++) { const [a, b] = [at(i, k / M), at(i, (k + 1) / M)]; if (Math.max(a[1], b[1]) < F0 + 0.1) continue; const q = [[a[0], F0, a[2]], [b[0], F0, b[2]], b, a].map(p => [p[0], Math.max(p[1], F0), p[2]]), l = 1.4; piece(G, q, [0, 0, 1], WHITE, 1, q.map((p, j) => [((j === 1 || j === 2 ? k + 1 : k) * l) / 2.6, (p[1] - F0) / 2.6])); if (k) bar([a[0], F0, a[2]], a, k % 4 ? 0.035 : 0.09, IRON); }
      const [a, b] = [at(i, 0), at(i, 1)], K = 8;
      for (let k = 0; k < K; k++) { const [p, q] = [lerp(a, b, k / K), lerp(a, b, (k + 1) / K)]; mesh([[p[0], F0 - 0.9, p[2]], [q[0], F0 - 0.9, q[2]], [q[0], F0, q[2]], [p[0], F0, p[2]]], k * 0.5, k * 0.5 + 0.5, 1 - 126 / 512, 1); }
      for (const d of [0, -0.9]) bar([a[0], F0 + d, a[2]], [b[0], F0 + d, b[2]], 0.09, IRON);
    }
    yield;
  }
  // the columns, and an arch of curly iron from each to the next
  for (const [x, z] of columns()) {
    const y = T;
    round(x, z, y, y + 0.16, 0.5, 0.5, IRON, 8), round(x, z, y + 0.16, y + 0.9, 0.44, 0.3, IRON, 8), round(x, z, y + 0.9, y + 1.02, 0.36, 0.36, PALE, 8), round(x, z, y + 1.02, y + 1.4, 0.32, 0.3, IRON, 8), round(x, z, y + 1.4, y + 5.6, 0.24, 0.19, IRON, 8), round(x, z, y + 5.6, y + 5.9, 0.2, 0.4, IRON, 8), round(x, z, y + 5.9, y + 8.7, 0.17, 0.17, IRON, 6);
  }
  for (const line of [along(MIDDLE, BAYS), along(INNER, BAYS)]) for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; mesh([[a[0], T + 5.7, a[1]], [b[0], T + 5.7, b[1]], [b[0], T + 8.6, b[1]], [a[0], T + 8.6, a[1]]], 0, 0.5, 0, 1 - 144 / 512); }
  { const e = along(EAST, SIDE_BAYS); for (let i = 5; i < e.length; i++) if (e[i][1] < 239) block(e[i][0] - 0.1, e[i][1], 0, 0.16, 0.2, T, T + 8.5, IRON); }
  yield;

  // ---- what stands inside
  // the fence beside the cab road, with boards of old pictures along part of it
  const railing = (a, b, y0, high, c, step = 0.16, wide = 0.012) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.atan2(b[1] - a[1], b[0] - a[0]), m = Math.ceil(l / 2.4), y = t => (typeof y0 === 'function' ? y0(t) : y0); for (let i = 0; i <= m; i++) { const p = lerp(a, b, i / m); block(...p, h, 0.04, 0.04, y(i / m), y(i / m) + high + 0.08, c); } for (const e of [0.12, high]) bar([a[0], y(0) + e, a[1]], [b[0], y(1) + e, b[1]], 0.022, c); if (step) for (let i = 1, k = Math.round(l / step); i < k; i++) { const p = lerp(a, b, i / k), n = [-Math.sin(h), 0, Math.cos(h)], Y = y(i / k); for (const s of [1, -1]) piece(S, [[p[0] - Math.cos(h) * wide, Y + 0.12, p[1] - Math.sin(h) * wide], [p[0] + Math.cos(h) * wide, Y + 0.12, p[1] + Math.sin(h) * wide], [p[0] + Math.cos(h) * wide, Y + high, p[1] + Math.sin(h) * wide], [p[0] - Math.cos(h) * wide, Y + high, p[1] - Math.sin(h) * wide]], n.map(v => v * s), c); } };
  const fence = along(FENCE, 40);
  for (let i = 0; i < 40; i++) { const [a, b] = [fence[i], fence[i + 1]]; railing(a, b, T, 1.9, BLUE, 0.4); if (i > 15 && i < 36) for (const [t0, t1] of [[0.06, 0.48], [0.52, 0.94]]) { const k = mix(i * 7 + t0 * 100, 4), x = (k % 2) / 2, y = (k >> 1) / 2; for (const s of [-1, 1]) { const o = p => [p[0] + s * 0.05, p[1]], [p, q] = [o(lerp(a, b, t0)), o(lerp(a, b, t1))]; hang(...(s > 0 ? [q, p] : [p, q]), T + 0.3, T + 1.35, 'poster', [x, y, x + 0.5, y + 0.5]); } } }
  // bicycles on their stands, two high
  for (let i = 0; i < 26; i++) { const [x, z] = lerp([1156.2, 97.5], [1160.4, 113], i / 25), h = 0.12; for (const y of [0, 1.15]) { const c = [RED, STEEL, BLUE, DARK, ORANGE, PALE][mix(i * 5 + y * 9, 6)], P = (u, v) => [x + Math.cos(h) * u, T + y + v, z + Math.sin(h) * u]; for (const u of [-0.5, 0.5]) for (let k = 0; k < 7; k++) { const [a, b] = [k, k + 1].map(j => (j / 7) * 6.2832); piece(S, [P(u + Math.cos(a) * 0.32, 0.36 + Math.sin(a) * 0.32), P(u + Math.cos(b) * 0.32, 0.36 + Math.sin(b) * 0.32), P(u + Math.cos(b) * 0.26, 0.36 + Math.sin(b) * 0.26), P(u + Math.cos(a) * 0.26, 0.36 + Math.sin(a) * 0.26)], [0, 0, i % 2 ? 1 : -1], DARK); } for (const [a, b] of [[[-0.5, 0.36], [-0.15, 0.85]], [[-0.15, 0.85], [0.38, 0.88]], [[-0.02, 0.4], [0.38, 0.88]], [[0.5, 0.36], [0.36, 0.98]]]) bar(P(...a), P(...b), 0.02, c); } }
  bar([1156.2, T + 1.15, 97.5], [1160.4, T + 1.15, 113], 0.05, STEEL);
  yield;
  // buffers where the tracks end, painted red
  for (const x of [1090.2, 1099.4, 1106.8, 1120.6, 1124.3, 1135.1, 1138.2, 1162.2]) { const z = ends(x) - 1.3; for (const s of [-0.75, 0.75]) block(x + s, z, 0, 0.12, 0.35, BED, BED + 1.25, DARK); block(x, z - 0.35, 0, 1.15, 0.14, BED + 0.85, BED + 1.25, RED), block(x, z + 1.12, 0, 1.6, 0.16, BED, T + 0.35, PALE); }
  // the railing between the platforms' ends
  for (const [a, b] of [[1088, 1092.2], [1097.4, 1109], [1118.6, 1126], [1131.9, 1140.1], [1158.6, 1164]]) railing([a, ends(a)], [b, ends(b)], T, 1.1, STEEL, 0.14);
  // ticket gates, with a green arrow or a red cross over each
  for (const [x0, x1] of GATES) {
    const n = Math.round((x1 - x0) / 0.93), h = 0.05;
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = gateLine(x), o = [Math.cos(h) * 0.14, Math.sin(h) * 0.14]; block(x, z, h, 0.13, 0.85, T, T + 1.02, STEEL), hang([x - o[0], z + 0.87], [x + o[0], z + 0.87], T + 0.1, T + 1, 'gate', [0, 0, 1, 1]), hang([x + o[0], z - 0.87], [x - o[0], z - 0.87], T + 0.1, T + 1, 'gate', [0, 0, 1, 1]);
      if (i < n) { const c = x + 0.465; for (const s of [-0.2, 0.2]) block(c + s, z, h, 0.17, 0.02, T + 0.25, T + 1.1, BLUE); const k = mix(i + x0, 8) / 8; hang([c - 0.27, z + 0.12], [c + 0.27, z + 0.12], T + 2.75, T + 3.2, 'signs', [k, 0.876, k + 0.124, 0.999]), hang([c + 0.27, z - 0.12], [c - 0.27, z - 0.12], T + 2.75, T + 3.2, 'signs', [k, 0.876, k + 0.124, 0.999]); } }
    block((x0 + x1) / 2, gateLine((x0 + x1) / 2), h, (x1 - x0) / 2, 0.1, T + 2.7, T + 3.26, DARK);
    for (const x of [x0, x1]) block(x, gateLine(x), 0, 0.06, 0.06, T, T + 3.2, DARK);
  }
  // glass between the hall and the last platforms
  railing([1141, ends(1141) + 0.2], [1147.4, ends(1147.4) + 0.2], T, 1.7, STEEL, 0), railing([1152.6, ends(1152.6) + 0.2], [1158.4, ends(1158.4) + 0.2], T, 1.7, STEEL, 0);
  // the platforms' numbers, and the station's name on each
  PLATFORMS.forEach(([w, e], k) => { for (const z of [196, 150, 112]) { const x = [w, e].map(l => cut(l, p => z - p[1]).at(-1)[0]), c = (x[0] + x[1]) / 2, o = k === 2 ? 0.9 : 0; for (const [s, n] of [[-1, k * 2], [1, k * 2 + 1]]) { const X = c + s * 1.1 + o; hang([X - 0.4, z], [X + 0.4, z], T + 3.1, T + 3.9, 'signs', [n / 8, 0.751, (n + 1) / 8, 0.874], true), bar([X, T + 3.9, z], [X, T + 9, z], 0.02, DARK); } for (const s of [-1.6, 1.6]) block(c + s, z - 14, 1.5, 0.05, 0.05, T, T + 2.5, NAVY); hang([c + 1.6, z - 13.9], [c - 1.6, z - 13.9], T + 1.75, T + 2.35, 'signs', [0, 0.002, 1, 0.123], true); } });
  // the coffee stand
  { const [x, z, a, b, h] = COFFEE, c = Math.cos(h), s = Math.sin(h), q = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); for (let i = 0; i < 4; i++) wall(q[(i + 1) % 4], q[i], T, T + 2.7, 'stand', 3.6); block(x, z, h, a + 0.1, b + 0.1, T + 2.7, T + 2.95, PALE); for (const [i, j] of [[0, 1], [2, 3]]) { const p = lerp(q[i], q[j], 0.2), r = lerp(q[i], q[j], 0.8); hang(r, p, T + 2.98, T + 3.7, 'signs', [0.2, 0.252, 0.8, 0.372], true); } }
  for (const [x, z, l] of SEATS) { for (const v of [-0.22, 0, 0.22]) block(x, z + v, 0.12, l / 2, 0.09, T + 0.42, T + 0.47, WOOD); for (const u of [-l / 2 + 0.2, l / 2 - 0.2]) block(x + u, z, 0.12, 0.05, 0.26, T, T + 0.42, DARK); }
  // the boards with the times hang over the gates, a big clock where the cab road comes in
  for (const x of [1104, 1119, 1131]) { const z = gateLine(x) + 0.7; hang([x - 2.6, z], [x + 2.6, z], T + 4, T + 6, 'times', [0, 0, 1, 0.5], false), hang([x + 2.6, z - 0.2], [x - 2.6, z - 0.2], T + 4, T + 6, 'times', [0, 0.5, 1, 1], false); block(x, z - 0.1, 0, 2.7, 0.09, T + 5.98, T + 6.1, DARK); for (const s of [-2.3, 2.3]) bar([x + s, T + 6, z - 0.1], [x + s, T + 10.5, z - 0.1], 0.025, DARK); }
  { const [x, z, y] = [1141.5, 217, T + 6.4], M = 16; bar([x, y + 0.8, z], [x, T + 13.5, z], 0.04, DARK); for (const [i, j] of CELLS.clock.length ? [[0, 1], [0, -1]] : []) { void i; const P = a => [x + Math.cos(a) * 0.85 * j, y + Math.sin(a) * 0.85, z + j * 0.2], [cu, cv] = [(3 + 0.5) / 4, 1 - (2 + 0.5) / 4]; for (let k = 0; k < M; k++) { const [a, b] = [k, k + 1].map(t => (t / M) * 6.2832); piece(A, [[x, y, z + j * 0.2], P(a), P(b)], [0, 0, j], WHITE, 1, [[cu, cv], ...[a, b].map(t => [cu + (Math.cos(t) * 0.47) / 4, cv + (Math.sin(t) * 0.47) / 4])]), piece(S, [[...P(a).slice(0, 2), z - 0.2], [...P(b).slice(0, 2), z - 0.2], [...P(b).slice(0, 2), z + 0.2], [...P(a).slice(0, 2), z + 0.2]], [Math.cos((a + b) / 2) * j, Math.sin((a + b) / 2), 0], IRON); } } }
  // ticket machines by the wall, and signs over the ways through
  for (const x of [1123, 1124.3, 1125.6, 1133.5, 1134.8]) { const z = back(x) - 0.45; block(x, z, 0.12, 0.5, 0.35, T, T + 1.95, BLUE), hang([x + 0.4, z - 0.4], [x - 0.4, z - 0.31], T + 0.8, T + 1.8, 'gate', [0, 0, 1, 0.7]); }
  const over = (x0, x1, f, s, y, row, d = 0.1) => { const [a, b] = [[x0, f(x0) + s * d], [x1, f(x1) + s * d]]; hang(...(s > 0 ? [a, b] : [b, a]), T + y, T + y + (x1 - x0) / 8, 'signs', [0, row / 8 + 0.002, 1, (row + 1) / 8 - 0.002]); };
  over(1102.4, 1106, back, -1, 4.85, 3), over(1110.6, 1114.6, back, -1, 4.6, 3), over(1122.6, 1126.2, back, -1, 2.6, 1), over(1110.4, 1114.8, face, 1, 4.6, 0);
  yield;

  // ---- the canopy in front: a glass strip against the wall, then a pitched roof of glass on iron columns, with a curly edge to the street
  { const X = [1085, 1091, 1097, 1103, 1109, 1115, 1121, 1127, 1133, 1139, 1145, 1148.6], f = x => Math.max(face(x), 241.6), P = (x, t, y) => { const a = f(x), b = street(x) - 0.7; return [x, T + y, a + (b - a) * t]; }, prof = [[0, 5.6], [0.26, 5], [0.63, 7], [1, 5]];
    X.forEach((x, i) => {
      for (const t of [0.26, 0.97]) { const [a, , c] = P(x, t, 0), y = (C.station.floor(a, c, (p, q) => C.ground0(p, q)) ?? FLOOR) + 0.1; if (x > 1139 && x < 1148 && t < 0.5) continue; round(a, c, y, y + 0.7, 0.24, 0.2, NAVY, 8), round(a, c, y + 0.7, T + 4.9, 0.13, 0.1, NAVY, 8); }
      for (let k = 0; k < 3; k++) bar(P(x, ...prof[k]), P(x, ...prof[k + 1]), 0.07, NAVY);
      bar(P(x, 0.26, 4.5), P(x, 1, 4.5), 0.07, NAVY), bar(P(x, 0.63, 4.5), P(x, 0.63, 7), 0.05, NAVY), bar(P(x, 0.44, 4.5), P(x, 0.44, 5.95), 0.04, NAVY), bar(P(x, 0.82, 4.5), P(x, 0.82, 5.95), 0.04, NAVY);
      const x1 = X[i + 1];
      if (!x1) return;
      for (const [a, b, c, d, glass] of [[0, 5.6, 0.26, 5, 1], [0.26, 5, 0.36, 5.55, 0], [0.36, 5.55, 0.55, 6.57, 1], [0.55, 6.57, 0.63, 7, 0], [0.63, 7, 0.71, 6.57, 0], [0.71, 6.57, 0.9, 5.55, 1], [0.9, 5.55, 1, 5, 0]]) { const q = [P(x, a, b), P(x1, a, b), P(x1, c, d), P(x, c, d)], n = unit([0, 6, (b - d) * 6]); glass ? piece(G, q, n, WHITE, 1, [[0, 0], [2.4, 0], [2.4, 1], [0, 1]]) : (piece(A, q, flip(n), WHITE, 0.8, cell('board')), piece(S, q.map(p => [p[0], p[1] + 0.08, p[2]]), n, LEAD)); }
      for (const t of [0.26, 1]) bar(P(x, t, 4.95), P(x1, t, 4.95), 0.08, NAVY);
      mesh([P(x, 1.012, 3.95), P(x1, 1.012, 3.95), P(x1, 1.012, 5.5), P(x, 1.012, 5.5)], 0.502, 0.998, 0.01, 1 - 146 / 512, NAVY), piece(S, [P(x, 1.02, 5), P(x1, 1.02, 5), P(x1, 1.02, 5.5), P(x, 1.02, 5.5)], [0, 0, 1], PALE);
    }); }
  // railings where the street drops away, and posts across the open part
  railing([1114, street(1114) - 0.3], [1148.9, street(1148.9) - 0.3], T, 1.15, DARK, 0.15);
  for (let x = 1087; x < 1113; x += 3.2) { const z = street(x) - 0.4, y = (C.station.floor(x, z, (a, b) => C.ground0(a, b)) ?? C.ground0(x, z)) + 0.1; round(x, z, y, y + 0.95, 0.11, 0.09, DARK, 8), round(x, z, y + 0.78, y + 0.86, 0.105, 0.105, PALE, 8), C.post(x, z, 0.11); }
  yield;

  const M = (map, o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, map, ...o }), art = pictures();
  art.generateMipmaps = true;
  const lit = (m, k) => Object.assign(m, { emissive: new THREE.Color('#ffffff'), emissiveMap: m.map, emissiveIntensity: k });
  // light that comes from everywhere under so much glass
  const iron = M(lattice(), { alphaTest: 0.4, side: THREE.DoubleSide }), glass = new THREE.MeshBasicMaterial({ vertexColors: true, map: panes(), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  for (const [pen, mat, cast] of [[A, lit(M(art), 0.2), true], [S, mats.solid, true], [L, iron, true], [F, floors(), false], [G, glass, false]]) { const m = pen.mesh(mat); m.castShadow = cast, m.receiveShadow = pen !== G && pen !== L; if (cast) m.material.shadowSide = pen === A ? THREE.DoubleSide : null; group.add(m); }
  group.traverse(o => o.updateMatrix());
  scene.add(group);
  yield;
  return group;
}
