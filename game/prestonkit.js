// What prestonpark.js and prestonhouses.js build with: one sheet of small pictures painted by the game (brick, flint, slates, tiles, windows,
// wire fences and so on), and helpers that put walls, roofs, blocks and round things into squares of the park.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, mix, paint } from './paint.js';
import { PLAIN as FLAT } from './ground.js';

// the pictures, four in a row. A number after a name is how many metres one of them is wide; those without fill what they are put on
export const PLAIN = 0, BRICK = 1, FLINT = 2, SLATE = 3, TILE = 4, BOARD = 5, MESH = 6, CRAZY = 7, SASH = 8, DOOR = 9, TRACERY = 10, ARCH = 11, PANES = 12, CLOCK = 13, BARS = 14, IVY = 15;
const SIZE = [3, 1.2, 1.5, 2, 1.7, 1, 1, 2.6, 1, 1, 1, 1, 1, 1, 1, 1.6];

const sheet = () => paint(1024, 1024, g => {
  let r = 11;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, grey = (v, a = 1) => `rgb(${v} ${v} ${v} / ${a})`;
  g.clearRect(0, 0, 1024, 1024);
  const cell = (n, f) => { g.save(), g.translate((n % 4) * 256, (n >> 2) * 256), g.beginPath(), g.rect(0, 0, 256, 256), g.clip(), f(), g.restore(); };
  const box = (c, x, y, w, h) => ((g.fillStyle = c), g.fillRect(x, y, w, h));
  const speck = (n, lo, hi, s = 3, a = 0.25) => { for (let i = 0; i < n; i++) box(grey(lo + rnd() * (hi - lo), a), rnd() * 256, rnd() * 256, 1 + rnd() * s, 1 + rnd() * s); };
  cell(PLAIN, () => { box(grey(236), 0, 0, 256, 256), speck(900, 190, 255, 6, 0.3); });
  cell(BRICK, () => { box('#cfc6bb', 0, 0, 256, 256); for (let y = 0; y < 16; y++) for (let x = -1; x < 5; x++) { const v = 196 + rnd() * 56; box(`rgb(${v} ${v * 0.97} ${v * 0.94})`, x * 51.2 + (y % 2) * 25.6 + 1.5, y * 16 + 1.5, 48.5, 13); } speck(700, 130, 255, 3, 0.2); });
  cell(FLINT, () => { box('#b9b3a4', 0, 0, 256, 256); for (let y = 0; y < 20; y++) for (let x = 0; x < 17; x++) { const v = rnd() < 0.3 ? 90 + rnd() * 60 : 165 + rnd() * 80, X = (x + (y % 2) / 2 + rnd() * 0.3) * 15.06, Y = (y + 0.5 + rnd() * 0.2) * 12.8; for (const o of [0, 256, -256]) (g.fillStyle = `rgb(${v} ${v} ${v * 1.02})`), g.beginPath(), g.ellipse(X + o, Y, 5 + rnd() * 2, 4 + rnd() * 1.6, rnd() * 3, 0, 7), g.fill(); } });
  for (const [n, rows, across, round] of [[SLATE, 10, 6, 0], [TILE, 12, 10, 1]]) cell(n, () => { box(grey(120), 0, 0, 256, 256); const h = 256 / rows, w = 256 / across; for (let y = 0; y < rows; y++) for (let x = -1; x <= across; x++) { const v = 188 + rnd() * 62; box(grey(v), (x + (y % 2) / 2) * w + 1, y * h, w - 2, h - 2.5), box(grey(255, 0.25), (x + (y % 2) / 2) * w + 1, y * h + h - 6, w - 2, 2), round && box(grey(90, 0.4), (x + (y % 2) / 2) * w + 1, y * h + h - 5, 4, 4); } speck(400, 60, 255, 8, 0.12); });
  cell(BOARD, () => { box(grey(225), 0, 0, 256, 256); for (let i = 0; i < 6; i++) box(grey(205 + rnd() * 45), 0, i * 42.7, 256, 39), box(grey(70, 0.6), 0, i * 42.7 + 39, 256, 3.7); for (let i = 0; i < 160; i++) box(grey(120, 0.1), rnd() * 256, rnd() * 256, 40 + rnd() * 90, 1); });
  cell(MESH, () => { g.strokeStyle = grey(235), g.lineWidth = 3.4; for (let i = -8; i < 16; i++) for (const s of [1, -1]) g.beginPath(), g.moveTo(i * 32, s > 0 ? 0 : 256), g.lineTo(i * 32 + 256, s > 0 ? 256 : 0), g.stroke(); });
  cell(CRAZY, () => { box('#8b867a', 0, 0, 256, 256); const p = []; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) p.push([(x + 0.15 + rnd() * 0.7) * 51.2, (y + 0.15 + rnd() * 0.7) * 51.2, 176 + rnd() * 72]); const im = g.getImageData((CRAZY % 4) * 256, (CRAZY >> 2) * 256, 256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let a = 1e9, b = 1e9, v = 0; for (const q of p) { const X = Math.abs(q[0] - x), Y = Math.abs(q[1] - y), d = Math.hypot(Math.min(X, 256 - X), Math.min(Y, 256 - Y)); d < a ? ((b = a), (a = d), (v = q[2])) : d < b && (b = d); } const i = (y * 256 + x) * 4, e = b - a < 4.5 ? 0.55 : 1; im.data[i] = v * e, im.data[i + 1] = v * e * 0.98, im.data[i + 2] = v * e * 0.93; } g.putImageData(im, (CRAZY % 4) * 256, (CRAZY >> 2) * 256); speck(500, 100, 255, 4, 0.14); });
  const glass = (x, y, w, h) => { const s = g.createLinearGradient(x, y, x + w * 0.4, y + h); s.addColorStop(0, '#8fa0aa'), s.addColorStop(0.4, '#4e5b63'), s.addColorStop(1, '#262d32'), (g.fillStyle = s), g.fillRect(x, y, w, h); };
  cell(SASH, () => { box('#f3f0e8', 0, 0, 256, 256), glass(20, 16, 216, 224), box('#f3f0e8', 20, 122, 216, 12), box('#f3f0e8', 90, 16, 6, 224), box('#f3f0e8', 160, 16, 6, 224), box('#f3f0e8', 20, 68, 216, 5), box('#f3f0e8', 20, 184, 216, 5), box('rgb(0 0 0 / .3)', 20, 16, 216, 8), box('rgb(0 0 0 / .3)', 20, 134, 216, 5); });
  cell(DOOR, () => { box(grey(238), 0, 0, 256, 256); for (const x of [18, 138]) for (const [y, h] of [[16, 60], [90, 70], [174, 66]]) box(grey(120, 0.55), x, y, 100, h), box(grey(225), x + 6, y + 6, 90, h - 9); box(grey(50, 0.7), 126, 0, 4, 256), box('#d8c890', 108, 128, 10, 10); });
  cell(TRACERY, () => { // a narrow pointed window, two lights
    const arch = (x, w, y0, y1) => { g.beginPath(), g.moveTo(x, y1), g.lineTo(x, y0 + w * 0.8), g.quadraticCurveTo(x, y0 + w * 0.25, x + w / 2, y0), g.quadraticCurveTo(x + w, y0 + w * 0.25, x + w, y0 + w * 0.8), g.lineTo(x + w, y1), g.closePath(); };
    arch(4, 248, 2, 256), (g.fillStyle = '#d6cdb8'), g.fill(), g.save(), arch(34, 188, 34, 240), g.clip(), glass(0, 0, 256, 256); for (let i = 0; i < 256; i += 12) box('rgb(10 12 14 / .45)', i, 0, 1.5, 256), box('rgb(10 12 14 / .45)', 0, i, 256, 1.5); box('#d6cdb8', 119, 60, 18, 200), (g.strokeStyle = '#d6cdb8'), (g.lineWidth = 14); for (const x of [34, 128]) arch(x, 94, 90, 260), g.stroke(); g.restore(); });
  cell(ARCH, () => { box(grey(232), 0, 0, 256, 256), speck(600, 180, 255, 5, 0.25); for (const [x, w] of [[14, 104], [138, 104]]) { g.fillStyle = grey(110), g.beginPath(), g.moveTo(x, 246), g.lineTo(x, 90), g.arc(x + w / 2, 90, w / 2, Math.PI, 0), g.lineTo(x + w, 246), g.fill(), (g.fillStyle = grey(172)), g.beginPath(), g.moveTo(x + 12, 246), g.lineTo(x + 12, 94), g.arc(x + w / 2, 94, w / 2 - 12, Math.PI, 0), g.lineTo(x + w - 12, 246), g.fill(); } box(grey(255), 0, 0, 256, 14), box(grey(90, 0.6), 0, 14, 256, 5), box(grey(90, 0.5), 0, 248, 256, 5); });
  cell(PANES, () => { box('#f1eee5', 0, 0, 256, 256); for (let x = 0; x < 3; x++) for (let y = 0; y < 4; y++) glass(x * 85.3 + 6, y * 48 + 8, 73, 42); box('#dcd8cc', 6, 202, 244, 46), box('rgb(0 0 0 / .2)', 6, 200, 244, 3); });
  cell(CLOCK, () => { g.fillStyle = grey(200), g.fillRect(0, 0, 256, 256), (g.fillStyle = '#8b5a42'), g.beginPath(), g.arc(128, 128, 122, 0, 7), g.fill(), (g.fillStyle = '#f0ebdc'), g.beginPath(), g.arc(128, 128, 104, 0, 7), g.fill(), g.translate(128, 128); for (let i = 0; i < 12; i++) g.save(), g.rotate((i * Math.PI) / 6), box('#22242a', -4, -98, i % 3 ? 7 : 11, 26), g.restore(); for (const [a, l, w] of [[0.9, 60, 10], [3.6, 86, 7]]) g.save(), g.rotate(a), box('#22242a', -w / 2, -l, w, l + 12), g.restore(); });
  cell(BARS, () => { for (let i = 0; i < 8; i++) box(grey(230), i * 32 + 12, 12, 7, 244); box(grey(240), 0, 8, 256, 14), box(grey(225), 0, 218, 256, 12); });
  cell(IVY, () => { box('#46513a', 0, 0, 256, 256); for (let i = 0; i < 1500; i++) { const v = 90 + rnd() * 165, x = rnd() * 256, y = rnd() * 256, a = rnd() * 7, s = 4 + rnd() * 5; for (const o of [0, 256, -256]) for (const q of [0, 256, -256]) if (Math.abs(x + o - 128) < 140 && Math.abs(y + q - 128) < 140) (g.fillStyle = `rgb(${v * 0.93} ${v} ${v * 0.72})`), g.beginPath(), g.ellipse(x + o, y + q, s, s * 0.62, a, 0, 7), g.fill(); } });
});
let one = null;
export const sheetMaterial = () => {
  if (one) return one;
  one = new THREE.MeshLambertMaterial({ map: sheet(), vertexColors: true, alphaTest: 0.4 });
  one.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cell; varying float vCell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvCell = cell.x;');
    // each picture is repeated inside its own part of the sheet
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCell;').replace('#include <map_fragment>', `float which = floor(vCell + .5); vec2 dx = dFdx(vMapUv) * .245, dy = dFdy(vMapUv) * .245; float most = max(length(dx), length(dy)) * 1024.; if (most > 24.) { dx *= 24. / most; dy *= 24. / most; }
diffuseColor *= textureGrad(map, (vec2(mod(which, 4.), 3. - floor(which / 4.)) + .01 + .98 * fract(vMapUv)) / 4., dx, dy);`);
  };
  return one;
};

const SIDE = 120, NEAR = 135, FAR = 640;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
export const WHITE = col('#ffffff');

export class Kit {
  constructor(C) { (this.C = C), (this.tiles = new Map()), (this.lift = 0); }
  fl(x, z) { return this.C.ground0(x, z); }
  // what a vehicle stands on
  top(x, z) { return this.C.surface(x, z); }
  // the pens of the square that a spot is in. R lies flat, S is made with the sheet, F is leaves: each for always, and (r, s, f, t) for near
  at(x, z) {
    const i = Math.floor(x / SIDE), j = Math.floor(z / SIDE), k = i * 1000 + j;
    let t = this.tiles.get(k);
    if (!t) this.tiles.set(k, (t = { x: (i + 0.5) * SIDE, z: (j + 0.5) * SIDE, R: new Pen(true, true, true), S: new Pen(true, true), F: new Pen(true), r: new Pen(true, true, true), s: new Pen(true, true), f: new Pen(true), t: new Pen(true) }));
    return t;
  }
  // a flat piece with a picture on it. n: which way it looks (null: up)
  face(P, cell, q, n, color, k = 1) {
    let m = cross(sub(q[1], q[0]), sub(q[2], q[0]));
    if (Math.hypot(...m) < 1e-7 && q.length > 3) m = cross(sub(q[2], q[0]), sub(q[3], q[0]));
    m = unit(m);
    const back = n ? m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < 0 : m[1] < 0, N = n && Math.hypot(...n) > 0.9 ? n : back ? m.map(v => -v) : m;
    const flat = Math.abs(N[1]) > 0.97, t = flat ? [1, 0, 0] : unit([-N[2], 0, N[0]]), b = flat ? [0, 0, 1] : cross(N, t).map(v => v), s = SIZE[cell], up = b[1] < 0 ? -1 : 1;
    if (P.tag) P.tag = [cell, 0, 0, 0];
    for (let i = 1; i + 1 < q.length; i++) for (const j of back ? [0, i + 1, i] : [0, i, i + 1]) P.v(...q[j], ...N, color, k, (q[j][0] * t[0] + q[j][2] * t[2]) / s, (up * (q[j][0] * b[0] + q[j][1] * b[1] + q[j][2] * b[2])) / s);
  }
  // one picture stretched over four corners: from below left, against the clock as one looks at it
  pic(P, cell, q, n, color = WHITE, k = 1, wide = 1, high = 1) { const m = cross(sub(q[1], q[0]), sub(q[2], q[0])), back = m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < 0, e = 0.004, uv = [[e, e], [wide - e, e], [wide - e, high - e], [e, high - e]]; P.tag = [cell, 0, 0, 0]; for (const j of back ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) P.v(...q[j], ...n, color, k, ...uv[j]); }
  // an upright piece between two spots, seen from both sides: wire, railings
  sheer(P, cell, a, b, ya, yb, high, color, per = 1) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l], q = [[a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + high, b[1]], [a[0], ya + high, a[1]]]; for (const s of [1, -1]) this.pic(P, cell, q, n.map(v => v * s), color, s > 0 ? 1 : 0.82, Math.max(1, Math.round(l / per)), cell === MESH ? Math.max(1, Math.round(high / per)) : 1); }
  // a beam from a to b, w wide and h high, a and b at its underside
  beam(P, a, b, w, h, c, cell = PLAIN) { const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, n = [-(b[2] - a[2]) / l, 0, (b[0] - a[0]) / l], V = (p, s, t) => [p[0] + (n[0] * w * s) / 2, p[1] + h * t, p[2] + (n[2] * w * s) / 2]; for (const s of [1, -1]) this.face(P, cell, [V(a, s, 0), V(b, s, 0), V(b, s, 1), V(a, s, 1)], n.map(v => v * s), c, 0.92); this.face(P, cell, [V(a, 1, 1), V(b, 1, 1), V(b, -1, 1), V(a, -1, 1)], null, c, 1.04); }
  // round things: line is [radius, height] from below
  turned(P, x, y, z, line, c, n = 8, cell = PLAIN, turn = 0) {
    if (P.tag) P.tag = [cell, 0, 0, 0];
    for (let i = 0; i + 1 < line.length; i++) {
      const [r0, h0] = line[i], [r1, h1] = line[i + 1], l = Math.hypot(r1 - r0, h1 - h0) || 1, o = (h1 - h0) / l, up = (r0 - r1) / l, s = SIZE[cell];
      for (let j = 0; j < n; j++) { const m = ((j + 0.5) * 6.28319) / n + turn, flat = n < 9, V = (r, h, e) => { const t = (e * 6.28319) / n + turn, w = flat ? m : t; P.v(x + Math.sin(t) * r, y + h, z + Math.cos(t) * r, Math.sin(w) * o, up, Math.cos(w) * o, c, 1, (e * 6.28319 * Math.max(r0, r1)) / n / s, h / s); }; if (r0 > 0.004) V(r0, h0, j), V(r0, h0, j + 1), V(r1, h1, j); if (r1 > 0.004) V(r1, h1, j), V(r0, h0, j + 1), V(r1, h1, j + 1); }
    }
  }
  bush(P, x, z, r, c, n = 9, up = 0, tall = 1.5) { const y = this.fl(x, z) - 0.05 + up; for (let i = 0; i < n; i++) { const a = i * 2.4 + x, h = (i + 0.5) / n, o = Math.sqrt(Math.max(0, 1 - (h * 1.1 - 0.35) ** 2)) * r * 0.7, X = x + Math.cos(a) * o, Z = z + Math.sin(a) * o, Y = y + h * r * tall + 0.1, w = r * 0.62, ca = Math.cos(a + 1.3), sa = Math.sin(a + 1.3); for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) P.v(X + ca * e * w, Y + f * w * 0.75, Z + sa * e * w, Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6, c, 0.7 + h * 0.45, (mix(i, 2) + (e + 1) / 2) / 2, 0.75 + f / 4); } }
  spikes(P, x, z, r, c, up = 0, n = 14) { const y = this.fl(x, z) + up; P.tag = [PLAIN, 0, 0, 0]; for (let i = 0; i < n; i++) { const a = i * 2.4 + x, e = 0.2 + (i % 5) * 0.2, X = Math.cos(a), Z = Math.sin(a), w = r * 0.06; for (const s of [1, -1]) for (const j of s > 0 ? [0, 1, 2] : [0, 2, 1]) P.v(...[[x - Z * w, y, z + X * w], [x + Z * w, y, z - X * w], [x + X * r * e, y + r * (1.25 - e * 0.7), z + Z * r * e]][j], X * 0.4, 0.8, Z * 0.4, c, j === 2 ? 1.2 : 0.6, 0.5, 0.5); } }
  rock(P, x, z, r, h, c, y = this.top(x, z)) { const k = mix(Math.round(x * 31 + z * 17), 997), R = (i, e) => r * e * (0.75 + mix(k + i * 7, 50) / 100), ring = (e, f, o) => Array.from({ length: 6 }, (_, i) => { const a = i * 1.0472 + k + o; return [x + Math.cos(a) * R(i, e), y + h * f * (0.85 + mix(k + i * 13, 30) / 100), z + Math.sin(a) * R(i, e) * 0.8]; }), A = ring(1, -0.25, 0), B = ring(1.02, 0.55, 0.2), D = ring(0.6, 1, 0.3), out = (p, q) => unit([(p[0] + q[0]) / 2 - x, 0.35, (p[2] + q[2]) / 2 - z]).map(v => v * 0.8); for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; this.face(P, PLAIN, [A[i], A[j], B[j], B[i]], out(A[i], A[j]), c, 0.8 + mix(k + i, 30) / 100), this.face(P, PLAIN, [B[i], B[j], D[j], D[i]], out(B[i], B[j]), c, 0.95 + mix(k + i * 3, 30) / 100); } this.face(P, PLAIN, D, null, c, 1.1); }
  along(p, step, f) { let left = 0, n = 0; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = left; for (; t < l; t += step) f(a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l, (b[0] - a[0]) / l, (b[1] - a[1]) / l, n++); left = t - l; } }
  // ground that lies on the ground, cut small enough to follow it. high: null for the bare ground
  slab(q, lift, color, sort = FLAT, near = false, high = null, size = 5) {
    const Y = high || ((x, z) => this.fl(x, z)), tri = THREE.ShapeUtils.triangulateShape(q.map(v => new THREE.Vector2(...v)), []), put = (a, b, c, deep) => {
      const l = [[a, b, c], [b, c, a], [c, a, b]].map(([p, r, o]) => [Math.hypot(p[0] - r[0], p[1] - r[1]), p, r, o]).sort((m, n) => n[0] - m[0])[0];
      if (l[0] > size && deep < 14) { const m = [(l[1][0] + l[2][0]) / 2, (l[1][1] + l[2][1]) / 2]; return void (put(l[1], m, l[3], deep + 1), put(m, l[2], l[3], deep + 1)); }
      const R = this.at((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3)[near ? 'r' : 'R'], up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
      R.tag = [sort, 128, 0, 0];
      for (const v of up ? [a, b, c] : [a, c, b]) R.v(v[0], Y(...v) + lift, v[1], 0, 1, 0, color, 1, v[0] / 6, v[1] / 6);
    };
    for (const [a, b, c] of tri) put(q[a], q[b], q[c], 0);
  }
  strip(a, b, w, lift, color, near = true, sort = FLAT, high = null) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(-(b[1] - a[1]) / l) * w / 2, ((b[0] - a[0]) / l) * w / 2]; this.slab([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], lift, color, sort, near, high); }
  // a frame for a building: u runs from p to q, v to the right of that, h up from y
  frame(p, q, y = this.fl(...p), pens = this.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)) { return new Frame(this, p, q, y, pens); }
  *meshes(root, mats, letters) {
    const stuff = sheetMaterial();
    for (const t of this.tiles.values()) {
      (t.all = new THREE.Group()), (t.close = new THREE.Group());
      for (const [pen, mat, cast, g] of [[t.R, mats.road, false, t.all], [t.S, stuff, true, t.all], [t.F, mats.leaf, true, t.all], [t.r, mats.road, false, t.close], [t.s, stuff, true, t.close], [t.f, mats.leaf, false, t.close], [t.t, letters?.material, false, t.close]]) { const m = mat && pen.mesh(mat); if (m) (m.receiveShadow = mat !== mats.leaf), (m.castShadow = cast), g.add(m); }
      t.all.add(t.close), t.all.traverse(o => o.updateMatrix()), root.add(t.all);
      for (const k of ['R', 'S', 'F', 'r', 's', 'f', 't']) delete t[k];
      yield;
    }
    root.userData.tick = (x, z) => { for (const t of this.tiles.values()) { const d = Math.max(Math.abs(x - t.x), Math.abs(z - t.z)); (t.all.visible = d < FAR), (t.close.visible = d < NEAR); } };
  }
}

class Frame {
  constructor(K, p, q, y, pens) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); Object.assign(this, { K, p, y, l, d: [(q[0] - p[0]) / l, (q[1] - p[1]) / l], P: pens.S, near: pens.s, pens }); }
  V(u, v, h) { return [this.p[0] + this.d[0] * u - this.d[1] * v, this.y + h, this.p[1] + this.d[1] * u + this.d[0] * v]; }
  N(u, v, h = 0) { return [this.d[0] * u - this.d[1] * v, h, this.d[1] * u + this.d[0] * v]; }
  face(cell, q, n, color, k = 1, P = this.P) { this.K.face(P, cell, q.map(v => this.V(...v)), n && this.N(...n), color, k); }
  // a wall from one corner to another: go round the house with the sun as seen from above, and it looks outwards
  wall(a, b) {
    const F = this, l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [d[1], -d[0]], at = (s, h, o = 0) => [a[0] + d[0] * s + n[0] * o, a[1] + d[1] * s + n[1] * o, h];
    const W = { l, at, n,
      fill: (cell, color, h0, h1, s0 = 0, s1 = l, o = 0, k = 1) => (F.face(cell, [at(s0, h0, o), at(s1, h0, o), at(s1, h1, o), at(s0, h1, o)], n, color, k), W),
      // a picture on it, w wide and hh high with its middle at s, and with a sill if asked
      pic: (cell, s, h, w, hh, color = WHITE, { out = 0.03, sill = null, near = false, wide = 1 } = {}) => (F.K.pic(near ? F.near : F.P, cell, [at(s + w / 2, h, out), at(s - w / 2, h, out), at(s - w / 2, h + hh, out), at(s + w / 2, h + hh, out)].map(v => F.V(...v)), F.N(...n), color, 1, wide), sill && W.band(h - 0.1, h, sill, 0.1, s - w / 2 - 0.1, s + w / 2 + 0.1), W),
      row: (cell, count, h, w, hh, color, o = {}) => { const s0 = o.from ?? 0, s1 = o.to ?? l; for (let i = 0; i < count; i++) W.pic(cell, s0 + ((s1 - s0) * (i + 0.5)) / count, h, w, hh, color, o); return W; },
      // a course that stands out of it
      band: (h0, h1, color, o = 0.1, s0 = -o, s1 = l + o, cell = PLAIN) => { F.face(cell, [at(s0, h0, o), at(s1, h0, o), at(s1, h1, o), at(s0, h1, o)], n, color), F.face(cell, [at(s0, h1, 0), at(s1, h1, 0), at(s1, h1, o), at(s0, h1, o)], null, color, 1.05); if (h0 > 1.2) F.face(cell, [at(s0, h0, 0), at(s1, h0, 0), at(s1, h0, o), at(s0, h0, o)], [0, 0, -1], color, 0.6); return W; } };
    return W;
  }
  walls(u0, u1, v0, v1) { return [this.wall([u0, v0], [u1, v0]), this.wall([u1, v0], [u1, v1]), this.wall([u1, v1], [u0, v1]), this.wall([u0, v1], [u0, v0])]; }
  // a block; its walls come back: at v0, u1, v1 and u0
  block(u0, u1, v0, v1, h0, h1, cell, color, k = 1, lid = true, P = this.P) { const was = this.P; this.P = P; const w = this.walls(u0, u1, v0, v1); w.forEach((q, i) => q.fill(cell, color, h0, h1, 0, q.l, 0, k * (i % 2 ? 0.94 : 1))); if (lid) this.face(cell === BRICK || cell === FLINT ? PLAIN : cell, [[u0, v0, h1], [u1, v0, h1], [u1, v1, h1], [u0, v1, h1]], null, color, k * 1.04); this.P = was; return w; }
  // a roof with its ridge along u. in0, in1: how far the ridge starts from each end (0: a gable there, closed with a wall)
  roof(u0, u1, v0, v1, h, rise, { in0 = 0, in1 = 0, over = 0.35, cell = SLATE, color, wall = [PLAIN, WHITE], edge = null } = {}) {
    const m = (v0 + v1) / 2, dip = (over * rise) / ((v1 - v0) / 2), a = u0 - over, b = u1 + over, c = v0 - over, d = v1 + over, r0 = [in0 ? u0 + in0 : a, m, h + rise], r1 = [in1 ? u1 - in1 : b, m, h + rise], E = h - dip;
    this.face(cell, [[a, c, E], [b, c, E], r1, r0], null, color), this.face(cell, [[a, d, E], [b, d, E], r1, r0], null, color, 0.96);
    if (in0) this.face(cell, [[a, c, E], [a, d, E], r0], null, color, 0.92); else this.face(wall[0], [[u0, v0, h], [u0, v1, h], [u0, m, h + rise]], [-1, 0], wall[1]);
    if (in1) this.face(cell, [[b, c, E], [b, d, E], r1], null, color, 0.92); else this.face(wall[0], [[u1, v0, h], [u1, v1, h], [u1, m, h + rise]], [1, 0], wall[1]);
    this.face(PLAIN, [[a, c, E - 0.02], [b, c, E - 0.02], [b, d, E - 0.02], [a, d, E - 0.02]], [0, 0, -1], color, 0.4);
    if (edge) for (const [p, q, n] of [[[a, c], [b, c], [0, -1]], [[a, d], [b, d], [0, 1]], ...(in0 ? [[[a, c], [a, d], [-1, 0]]] : []), ...(in1 ? [[[b, c], [b, d], [1, 0]]] : [])]) this.face(PLAIN, [[...p, E - 0.16], [...q, E - 0.16], [...q, E + 0.03], [...p, E + 0.03]].map(v => [v[0] + n[0] * 0.02, v[1] + n[1] * 0.02, v[2]]), n, edge);
    if (edge) for (const [in_, u, s] of [[in0, a, -1], [in1, b, 1]]) if (!in_) for (const v of [c, d]) this.face(PLAIN, [[u + s * 0.02, v, E - 0.2], [u + s * 0.02, m, h + rise - 0.2], [u + s * 0.02, m, h + rise + 0.05], [u + s * 0.02, v, E + 0.05]], [s, 0], edge);
  }
  // a pointed or round roof on n sides
  turned(u, v, h, line, color, n = 8, cell = PLAIN, turn = 0, P = this.P) { const [x, y, z] = this.V(u, v, h); this.K.turned(P, x, y, z, line, color, n, cell, turn - Math.atan2(this.d[1], this.d[0])); }
  chimney(u, v, h0, h1, w, d, color, pots, pot, cell = BRICK) { this.block(u - w / 2, u + w / 2, v - d / 2, v + d / 2, h0, h1, cell, color), this.block(u - w / 2 - 0.08, u + w / 2 + 0.08, v - d / 2 - 0.08, v + d / 2 + 0.08, h1 - 0.35, h1 - 0.15, cell, color, 0.9); for (let i = 0; i < pots; i++) this.turned(u - w / 2 + (w * (i + 0.5)) / pots, v, h1, [[0.14, 0], [0.11, 0.55], [0.14, 0.6], [0.05, 0.6]], pot, 6); }
}
