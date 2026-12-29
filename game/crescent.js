// Hanover Crescent: the long flint wall with its piers, the two lodges, the parking bays, the lawn with its beds and white posts, and the
// front gardens. Where it all stands is in crescentdata.js; the houses are drawn by house.js. Made by looking at photographs, which are
// not used as pictures here: the flints and the boards are painted below.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, cols, mix, paint } from './paint.js';
import { TAR, PAINT, PLAIN } from './ground.js';
import { rail } from './house.js';
import { DEEP, ENDS, LODGES, PAVE, TALL, behindWall, piers } from './crescentdata.js';

const STONE = col('#b3aea2'), CAP = col('#a59f92'), WHITE = col('#e4e2da'), RENDER = cols('#e4dfd0', '#ece8dc', '#d9d2bd', '#e8e2cf'), STUCCO = col('#e6dfc9'), PALE = col('#efeade'), IRON = col('#1d2023'), DOOR = col('#23262b'), PANE = col('#4a5a66'), LEAD = col('#7c7a74'), RUST = col('#8a5a3c'), LAMP = col('#3a5148'), GLOBE = col('#e9e6da'), BOX = col('#55605c'), SLAT = col('#6b543c'), EARTH = col('#574736'), GRAVEL = col('#a79a86'), FLAGS = col('#a8a297'), BRICKS = col('#a5795f'), LAWN = col('#7c9455'), TRUNK = col('#7a6a54'),
  BUSH = cols('#4f6f35', '#5d7f3c', '#42602f', '#6d8a45', '#7a9148'), GOLD = cols('#a3a848', '#b3b45a'), RED = cols('#8a5a44', '#9a6a4c'), BOXED = cols('#41602f', '#4a6a35'), SPIKE = cols('#5f7f4a', '#6f8c55'), BLOOM = cols('#c9c2d6', '#d9c7c0', '#c97f8f', '#e6dfc9');
const UNIT = 2.9; // metres of wall in the picture

// pale brick round two panels of flints set in dark mortar, toothed at their ends, and the paler courses at the top
const flints = () => paint(1024, 704, (g, W, H) => {
  let r = 9;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, m = W / UNIT, course = H / 26;
  const brick = (x, y, w, h, top) => { const k = rnd(); g.fillStyle = top ? `hsl(${36 + k * 8} ${34 + k * 12}% ${62 + rnd() * 12}%)` : `hsl(${34 + k * 14} ${14 + k * 16}% ${42 + rnd() * 18}%)`; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); };
  g.fillStyle = '#8a8272', g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) for (let j = -1, w = W / 13; j < 13; j++) brick(j * w + (i % 2 ? w / 2 : 0), i * course, w, course, i < 4);
  // a dark stripe of damp at the foot
  for (const [y0, rows] of [[4, 8], [14, 10]]) for (let i = 0; i < rows; i++) {
    const tooth = Math.floor(i / 2.7) % 2 ? 0.17 : 0.05, x0 = (0.16 + tooth) * m, x1 = W - (0.16 + (Math.floor((i + 1) / 2.7) % 2 ? 0.05 : 0.17)) * m, y = (y0 + i) * course;
    g.fillStyle = '#8a867a', g.fillRect(x0, y, x1 - x0, course + 1);
    for (let x = x0 + 9; x < x1 - 6; x += 17 + rnd() * 5) {
      const a = 6.5 + rnd() * 2.5, b = 9 + rnd() * 3, l = 34 + rnd() * 26, X = x + rnd() * 2, Y = y + course / 2;
      g.fillStyle = '#5d5b54', g.beginPath(), g.ellipse(X + 1.5, Y + 2, a + 1.5, b + 1, 0, 0, 7), g.fill();
      g.fillStyle = `hsl(${205 + rnd() * 30} 7% ${l}%)`, g.beginPath(), g.ellipse(X, Y, a, b, 0, 0, 7), g.fill();
      g.fillStyle = `hsl(210 9% ${l + 24}%)`, g.beginPath(), g.ellipse(X - a * 0.3, Y - b * 0.4, a * 0.34, b * 0.26, 0, 0, 7), g.fill();
    }
  }
  for (let i = 0; i < 60; i++) { const x = rnd() * W, y = rnd() * H, k = 30 + rnd() * 90; for (const o of [-W, 0, W]) { const f = g.createRadialGradient(x + o, y, 0, x + o, y, k), c = i % 3 ? '40 38 28' : '96 108 62'; f.addColorStop(0, `rgb(${c} / .2)`), f.addColorStop(1, `rgb(${c} / 0)`), (g.fillStyle = f), g.fillRect(x + o - k, y - k, 2 * k, 2 * k); } }
});
// one side of a pier, with a niche of flints under a brick arch; the boards; and plain brick for its other sides
const sheet = () => paint(1024, 512, g => {
  let r = 31;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, text = (s, x, y, size, c) => { g.fillStyle = c, g.font = `bold ${size}px Georgia, serif`, g.textAlign = 'center', g.fillText(s, x, y); };
  for (const [x0, niche] of [[0, true], [256, false]]) {
    g.fillStyle = '#82796a', g.fillRect(x0, 0, 256, 512);
    for (let i = 0; i < 28; i++) for (let j = -1; j < 4; j++) { const x = x0 + j * 68 + (i % 2 ? 34 : 0), a = Math.max(x0, x), b = Math.min(x0 + 256, x + 66); g.fillStyle = `hsl(${30 + rnd() * 14} ${20 + rnd() * 16}% ${44 + rnd() * 18}%)`; if (b > a) g.fillRect(a, i * 18.3 + 1.5, b - a, 15.5); }
    if (!niche) continue;
    g.fillStyle = '#807c70', g.beginPath(), g.moveTo(62, 480), g.lineTo(62, 170), g.arc(128, 170, 66, Math.PI, 0), g.lineTo(194, 480), g.fill();
    for (let y = 112; y < 476; y += 22) for (let x = 74; x < 192; x += 21) { if (y < 170 && Math.hypot(x - 128, y - 170) > 56) continue; const l = 34 + rnd() * 26; g.fillStyle = `hsl(210 7% ${l}%)`, g.beginPath(), g.ellipse(x + rnd() * 3, y + 10, 8, 10, 0, 0, 7), g.fill(), (g.fillStyle = `hsl(210 9% ${l + 24}%)`), g.beginPath(), g.ellipse(x - 2, y + 5, 3, 3, 0, 0, 7), g.fill(); }
  }
  // the dark board
  g.fillStyle = '#16263a', g.fillRect(512, 0, 220, 300), g.strokeStyle = '#d9d2b4', g.lineWidth = 5, g.strokeRect(524, 12, 196, 276);
  text('Hanover Crescent', 622, 58, 19, '#e8e2c6'), text('PRIVATE', 622, 110, 36, '#e8e2c6'), text('ROAD', 622, 150, 36, '#e8e2c6'), text('Residents Only', 622, 200, 22, '#e8e2c6'), text('No Parking', 622, 248, 24, '#e8e2c6');
  // no entry
  g.fillStyle = '#c9422e', g.fillRect(740, 0, 280, 90), g.fillStyle = '#fff', g.beginPath(), g.arc(786, 45, 33, 0, 7), g.fill(), (g.fillStyle = '#c9422e'), g.beginPath(), g.arc(786, 45, 28, 0, 7), g.fill(), (g.fillStyle = '#fff'), g.fillRect(767, 38, 38, 13), (g.font = 'bold 36px Arial, sans-serif'), g.fillText('No entry', 918, 58);
  // five miles an hour
  g.fillStyle = '#f2f1ec', g.fillRect(740, 100, 130, 130), (g.fillStyle = '#c9422e'), g.beginPath(), g.arc(805, 165, 58, 0, 7), g.fill(), (g.fillStyle = '#fff'), g.beginPath(), g.arc(805, 165, 44, 0, 7), g.fill(), (g.fillStyle = '#111'), (g.font = 'bold 62px Arial, sans-serif'), g.fillText('5', 805, 187);
  // the names of the lodges
  LODGES.forEach((l, i) => { const x = 880 + i * 0, y = 100 + i * 110; g.fillStyle = '#1c2b26', g.fillRect(740 + 140, y, 140, 100), text('HANOVER', 950, y + 28, 19, '#f0ead2'), text(l.name.split(' ')[0], 950, y + 52, 17, '#f0ead2'), text('LODGE', 950, y + 74, 17, '#f0ead2'), text('CRESCENT', 950, y + 94, 14, '#f0ead2'); });
}, false);

export function* drawCrescent({ C, mats, scene, piece, leafy, tuft }) {
  const K = C.crescent, S = new Pen(false), R = new Pen(true, true, true), F = new Pen(true), D = new Pen(true), Q = new Pen(true), G = new THREE.Group(), fl = (x, z) => C.floor(x, z), FULL = [255, 255, 255];
  const at = (s, o, h = 0) => { const [x, z] = K.at(s, o); return [x, fl(x, z) + h, z]; };
  // an upright block in a frame of its own: m its middle, d which way u runs; v is to the right of that
  const frame = (x, z, d, y = fl(x, z)) => {
    const P = (u, v, h) => [x + d[0] * u - d[1] * v, y + h, z + d[1] * u + d[0] * v], N = (u, v) => [d[0] * u - d[1] * v, 0, d[1] * u + d[0] * v];
    const block = (u0, u1, v0, v1, h0, h1, c, k = 1) => { for (const s of [0, 1]) piece(S, [P(u0, s ? v1 : v0, h0), P(u1, s ? v1 : v0, h0), P(u1, s ? v1 : v0, h1), P(u0, s ? v1 : v0, h1)], N(0, s ? 1 : -1), c, k * 0.94), piece(S, [P(s ? u1 : u0, v0, h0), P(s ? u1 : u0, v1, h0), P(s ? u1 : u0, v1, h1), P(s ? u1 : u0, v0, h1)], N(s ? 1 : -1, 0), c, k * 0.94), piece(S, [P(u0, v0, s ? h1 : h0), P(u1, v0, s ? h1 : h0), P(u1, v1, s ? h1 : h0), P(u0, v1, s ? h1 : h0)], [0, s ? 1 : -1, 0], c, k); };
    return { P, N, block };
  };
  const round = (x, z, y0, y1, r0, r1, c, n = 8, k = 1) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map(j => [Math.cos((j / n) * 6.2832), Math.sin((j / n) * 6.2832)]); piece(S, [[x + a[0] * r0, y0, z + a[1] * r0], [x + b[0] * r0, y0, z + b[1] * r0], [x + b[0] * r1, y1, z + b[1] * r1], [x + a[0] * r1, y1, z + a[1] * r1]], [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]]], c, k); } };
  // a bush, with this sort of leaves
  const bush = (x, z, r, c, n = 11, up = 0) => { const y = fl(x, z) - 0.05 + up; for (let i = 0; i < n; i++) { const a = i * 2.4 + x, h = (i + 0.5) / n, o = Math.sqrt(1 - (h * 1.1 - 0.35) ** 2) * r * 0.7, X = x + Math.cos(a) * o, Z = z + Math.sin(a) * o, Y = y + h * r * 1.5 + 0.1, w = r * 0.62, ca = Math.cos(a + 1.3), sa = Math.sin(a + 1.3); for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) F.v(X + ca * e * w, Y + f * w * 0.75, Z + sa * e * w, Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6, c, 0.7 + h * 0.45, (mix(i, 2) + (e + 1) / 2) / 2, 0.75 + f / 4); } };
  // long pointed leaves that stand up from one spot
  const spikes = (x, z, r, c, up = 0, n = 16) => { const y = fl(x, z) + up; for (let i = 0; i < n; i++) { const a = i * 2.4, e = 0.25 + (i % 5) * 0.2, X = Math.cos(a), Z = Math.sin(a), w = r * 0.07; for (const s of [1, -1]) { const q = [[x - Z * w, y, z + X * w], [x + Z * w, y, z - X * w], [x + X * r * e, y + r * (1.25 - e * 0.7), z + Z * r * e]]; for (const j of s > 0 ? [0, 1, 2] : [0, 2, 1]) S.v(...q[j], X * 0.4, 0.8, Z * 0.4, c, j === 2 ? 1.2 : 0.6); } } };
  const palm = (x, z, h) => { const y = fl(x, z); round(x, z, y - 0.2, y + h, 0.15, 0.11, TRUNK, 6), spikes(x, z, 1.15, SPIKE[0], h - 0.25, 34); };

  // ---- the tar of the bays, in strips along the road, and the white lines between them
  const flat = (q, lift, color, sort) => { let area = 0; q.forEach((v, i) => { const w = q[(i + 1) % q.length]; area += v[0] * w[1] - w[0] * v[1]; }); R.tag = [sort, 128, 0, 0]; for (let i = 1; i + 1 < q.length; i++) for (const j of area > 0 ? [0, i + 1, i] : [0, i, i + 1]) R.v(q[j][0], fl(...q[j]) + lift, q[j][1], 0, 1, 0, color, 1, q[j][0] / 6, q[j][1] / 6); };
  const reach = s => { let o = DEEP; while (o > 1.6 && behindWall(...K.at(s, -o)) < 0.2) o -= 0.1; return o; };
  for (let s = K.s0 + 0.4, e; s < K.s1 - 0.4; s = e) {
    e = Math.min(K.s1 - 0.4, s + 1.5);
    const [a, b] = [reach(s), reach(e)];
    for (let k = 0; k < 4; k++) { const o = (r, t) => -1.6 - (r - 1.6) * t; flat([K.at(s, o(a, k / 4)), K.at(e, o(b, k / 4)), K.at(e, o(b, (k + 1) / 4)), K.at(s, o(a, (k + 1) / 4))], 0.112, STONE, TAR); }
  }
  for (const s of K.bays) { const [nx, nz] = K.side(s), d = [-nz * 0.05, nx * 0.05]; for (let k = 0; k < 3; k++) { const [a, b] = [k, k + 1].map(t => K.at(s, -LINE0 - ((DEEP - 0.3 - LINE0) * t) / 3)); flat([[a[0] - d[0], a[1] - d[1]], [b[0] - d[0], b[1] - d[1]], [b[0] + d[0], b[1] + d[1]], [a[0] + d[0], a[1] + d[1]]], 0.15, WHITE, PAINT); } }
  yield;

  // ---- white posts with a rusty chain between them
  K.posts.forEach(([x, z], i) => {
    const y = fl(x, z), n = K.posts[i + 1];
    round(x, z, y - 0.2, y + 0.78, 0.055, 0.055, PALE, 6), piece(S, [0, 1, 2, 3, 4, 5].map(k => [x + Math.cos(k * 1.0472) * 0.055, y + 0.78, z + Math.sin(k * 1.0472) * 0.055]), [0, 1, 0], LEAD);
    if (n && Math.hypot(n[0] - x, n[1] - z) < 5) for (let k = 0; k < 5; k++) { const p = t => [x + (n[0] - x) * t, y + (fl(...n) - y) * t + 0.66 - t * (1 - t) * 1.3, z + (n[1] - z) * t], a = p(k / 5), b = p((k + 1) / 5), q = [a, b, [b[0], b[1] + 0.035, b[2]], [a[0], a[1] + 0.035, a[2]]]; for (const s of [1, -1]) piece(S, q, [(n[1] - z) * s, 0, -(n[0] - x) * s], RUST); }
  });
  // old lamps with bent necks at the edge of the lawn, one with a grey box beside it
  [38, 78, 112, 142].forEach((s, i) => {
    const [x, z] = K.at(s, -DEEP - 0.9), [nx, nz] = K.side(s), y = fl(x, z), P = (o, h) => [x + nx * o, y + h, z + nz * o];
    round(x, z, y - 0.2, y + 0.9, 0.09, 0.08, LAMP), round(x, z, y + 0.9, y + 3.7, 0.05, 0.04, LAMP, 6);
    const neck = [[0, 3.7], [0.1, 4.05], [0.35, 4.25], [0.65, 4.2], [0.75, 4]];
    for (let k = 0; k < 4; k++) for (const w of [-1, 1]) { const [a, b] = [neck[k], neck[k + 1]], q = [P(...a), P(...b), P(b[0], b[1] + 0.07), P(a[0], a[1] + 0.07)]; piece(S, q, [-nz * w, 0, nx * w], LAMP); }
    const m = P(0.75, 0); round(m[0], m[2], y + 3.92, y + 4.02, 0.24, 0.06, LAMP), round(m[0], m[2], y + 3.76, y + 3.92, 0.1, 0.2, GLOBE);
    C.post(x, z, 0.1);
    if (i % 2) S.box(x + nz * 0.7, y - 0.05, z - nx * 0.7, 0.62, 0.62, 0.5, BOX);
  });
  yield;

  // ---- the beds between the lawn and the wall: evergreens at the back, lower and brighter shrubs in front
  for (let t = 0, W = [ENDS[0], [1849.6, -34.6], [1833.2, -17.2], [1820.2, -2.4], ENDS[1]], i = 0; i + 1 < W.length; i++) {
    const [a, b] = [W[i], W[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let u = 0; u < l; u += 1.15, t++) for (const row of [0, 1, 2]) {
      const o = [3.1, 4.7, 5.8][row] + mix(t * 5 + row, 10) / 11 + Math.sin(t * 0.21) * 0.8, k = u + mix(t * 3 + row, 10) / 12, x = a[0] + d[0] * k + d[1] * o, z = a[1] + d[1] * k - d[0] * o;
      if (C.crescent.bay(x, z) < 2.2 || (row === 2 && t % 2)) continue;
      const id = mix(t * 7 + row * 3, 12);
      if (row === 2 && id < 2) spikes(x, z, 1.1, SPIKE[id]);
      else bush(x, z, [1.15, 0.8, 0.5][row] + mix(t, 9) / 28, row && id < 5 ? (id < 3 ? GOLD[id % 2] : RED[id % 2]) : BUSH[id % 5], [12, 10, 9][row], row === 0 ? 0.4 : 0);
    }
  }
  // and tall ones close to the wall, that look over it into the street
  for (let i = 0, t = 0, W = [ENDS[0], [1849.6, -34.6], [1833.2, -17.2], [1820.2, -2.4], ENDS[1]]; i + 1 < W.length; i++) {
    const [a, b] = [W[i], W[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let u = 0.8; u < l; u += 1.05, t++) {
      const o = 1.25 + mix(t * 7, 9) / 16, x = a[0] + d[0] * u + d[1] * o, z = a[1] + d[1] * u - d[0] * o;
      if (C.crescent.bay(x, z) < 1.1) continue;
      bush(x, z, 1.15 + mix(t * 3, 9) / 30, mix(t, 7) === 0 ? GOLD[0] : BUSH[mix(t * 11, 5)], 13, 0.75 + mix(t * 5, 8) / 11 + Math.sin(t * 0.33) * 0.3), t % 2 && bush(x, z, 1, BUSH[2], 7, -0.1);
    }
  }
  // two benches that look at the lawn
  for (const [s, o] of [[74, -21], [104, -19]]) {
    const [x, z] = K.at(s, o), [nx, nz] = K.side(s), { block } = frame(x, z, [-nz, nx]);
    for (const v of [-0.02, 0.14, 0.3]) block(-0.8, 0.8, -v - 0.06, -v + 0.06, 0.42, 0.46, SLAT);
    for (const h of [0.58, 0.76]) block(-0.8, 0.8, 0.12, 0.16, h, h + 0.11, SLAT);
    for (const u of [-0.7, 0.7]) block(u - 0.03, u + 0.03, 0.1, 0.16, -0.1, 0.9, IRON), block(u - 0.03, u + 0.03, -0.34, -0.28, -0.1, 0.42, IRON);
    C.post(x, z, 0.5);
  }
  yield;

  // ---- the long wall
  {
    const W = [ENDS[0], [1849.6, -34.6], [1833.2, -17.2], [1820.2, -2.4], ENDS[1]];
    let run = 0;
    for (let i = 0; i + 1 < W.length; i++) {
      const [a, b] = [W[i], W[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [d[1], -d[0]], m = Math.ceil(l / 2.9);
      for (let k = 0; k < m; k++) {
        const [p, q] = [k / m, (k + 1) / m].map(t => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return { x, z, y: fl(x, z) + 0.1, u: (run + l * t) / UNIT }; }), V = (e, o, h) => [e.x + n[0] * o, e.y + h, e.z + n[1] * o];
        for (const s of [1, -1]) piece(D, [V(p, 0.15 * s, -0.4), V(q, 0.15 * s, -0.4), V(q, 0.15 * s, TALL - 0.12), V(p, 0.15 * s, TALL - 0.12)], [n[0] * s, 0, n[1] * s], FULL, 1, [[p.u, -0.2], [q.u, -0.2], [q.u, 1], [p.u, 1]].map(([u, v]) => [u, v < 0 ? 0 : v]));
        for (const s of [1, -1]) piece(S, [V(p, 0.22 * s, TALL - 0.12), V(q, 0.22 * s, TALL - 0.12), V(q, 0.22 * s, TALL - 0.03), V(p, 0.22 * s, TALL - 0.03)], [n[0] * s, 0, n[1] * s], CAP), piece(S, [V(p, 0.22 * s, TALL - 0.03), V(q, 0.22 * s, TALL - 0.03), V(q, 0, TALL + 0.03), V(p, 0, TALL + 0.03)], [0, 1, 0], CAP, 1.1);
      }
      run += l;
    }
  }
  // ---- the piers, square with a hipped stone cap
  const picture = (q, n, x0, y0, x1, y1) => { if ((q[1][0] - q[0][0]) * n[2] - (q[1][2] - q[0][2]) * n[0] < 0) q = [q[1], q[0], q[3], q[2]]; piece(Q, q, n, FULL, 1, [[x0, y1], [x1, y1], [x1, y0], [x0, y0]].map(([a, b]) => [a / 1024, 1 - b / 512])); };
  for (const [x, z, a, kind, south] of piers(K)) {
    const d = [Math.cos(a), Math.sin(a)], { P, N, block } = frame(x, z, d, fl(x, z) + 0.05), w = 0.42, H = kind ? 2.1 : 2.22;
    // the road outside is on the side of v
    const road = south ? 1 : -1;
    for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const e = v ? 1 : 0, s = (t, h) => (e ? P(t * v * -1, w * v, h) : P(w * u, t * u, h)); picture([s(-w, -0.3), s(w, -0.3), s(w, H), s(-w, H)], N(u, v), e ? 0 : 256, 0, e ? 256 : 512, 512); }
    block(-0.5, 0.5, -0.5, 0.5, H - 0.12, H + 0.06, CAP), block(-0.55, 0.55, -0.55, 0.55, H + 0.06, H + 0.14, CAP, 1.05);
    for (const [p, q, n] of [[[-1, -1], [1, -1], [0, -1]], [[1, -1], [1, 1], [1, 0]], [[1, 1], [-1, 1], [0, 1]], [[-1, 1], [-1, -1], [-1, 0]]]) { const m = N(...n); piece(S, [P(p[0] * 0.55, p[1] * 0.55, H + 0.14), P(q[0] * 0.55, q[1] * 0.55, H + 0.14), P(0, 0, H + 0.42)], [m[0] * 0.5, 0.8, m[2] * 0.5], CAP, 1.05); }
    if (kind !== 1 && kind !== 2) continue;
    const v = (w + 0.02) * road, side = (u0, u1, h0, h1, ...r) => picture([P(-u0 * road, v, h0), P(-u1 * road, v, h0), P(-u1 * road, v, h1), P(-u0 * road, v, h1)], N(0, road), ...r);
    side(-0.25, 0.25, 0.75, 1.42, 512, 0, 732, 300);
    if (south) side(-0.37, 0.37, 1.66, 1.9, 740, 0, 1020, 90);
    else if (kind === 2) side(-0.24, 0.24, 1.5, 1.98, 740, 100, 870, 230);
  }
  { // north of the gate a short piece of the same wall, and a fence
    const p = piers(K).filter(q => !q[4]), [, , g, e] = p, d = [Math.cos(e[2]), Math.sin(e[2])], { P, N, block } = frame(e[0], e[1], d);
    for (const s of [1, -1]) piece(D, [P(0.4, 0.15 * s, -0.3), P(2.6, 0.15 * s, -0.3), P(2.6, 0.15 * s, 1.7), P(0.4, 0.15 * s, 1.7)], N(0, s), FULL, 1, [[0, 0], [2.2 / UNIT, 0], [2.2 / UNIT, 0.9], [0, 0.9]]);
    block(0.4, 2.65, -0.2, 0.2, 1.7, 1.8, CAP);
    const { block: b2 } = frame(e[0], e[1], [-d[1], d[0]]);
    for (let u = 0.6; u < 4.2; u += 0.16) b2(u, u + 0.09, -0.02, 0.02, 0.05, 1.45, IRON);
    C.barriers.push([e[0], e[1], e[0] + d[0] * 2.6, e[1] + d[1] * 2.6, 0.15], [e[0], e[1], e[0] - d[1] * 4.2, e[1] + d[0] * 4.2, 0.05]);
  }
  yield;

  // ---- the lodges: a porch behind two round columns and two square ones, under a gable
  for (const [i, { a, c, deep }] of LODGES.entries()) {
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]), d = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], y = Math.max(fl(...a), fl(...c)) + 0.12, { P, N, block } = frame(...m, d, y), w = l / 2, H = 2.75, porch = 1.5;
    // v runs away from the front: its outside is to the right of someone who looks along it from c to a
    const V = v => v, back = -1, B = (u0, u1, v0, v1, h0, h1, k, s = 1) => block(u0, u1, Math.min(v0 * -back, v1 * -back), Math.max(v0 * -back, v1 * -back), h0, h1, k, s), X = (u, v, h) => P(u, v * -back, h), M = (u, v) => N(u, v * -back);
    B(-w, w, -0.35, porch, -0.6, 0.02, STONE), B(-w, w, porch, deep, -0.6, H, STUCCO);
    for (const u of [-w + 0.24, w - 0.24]) B(u - 0.22, u + 0.22, 0, 0.44, 0, H, STUCCO), B(u - 0.27, u + 0.27, -0.05, 0.49, H - 0.22, H - 0.1, PALE), B(u - 0.27, u + 0.27, -0.05, 0.49, 0, 0.16, PALE);
    for (const u of [-w * 0.42, w * 0.42]) { const p = X(u, 0.22, 0); round(p[0], p[2], y, y + H - 0.2, 0.21, 0.17, STUCCO, 12), round(p[0], p[2], y + H - 0.2, y + H - 0.08, 0.18, 0.25, PALE, 12); B(u - 0.25, u + 0.25, -0.03, 0.47, H - 0.08, H, PALE); }
    B(-w, w, 0, porch, H - 0.02, H + 0.42, STUCCO), B(-w - 0.16, w + 0.16, -0.16, deep + 0.05, H + 0.42, H + 0.54, PALE);
    // the gable and its roof
    const T = H + 0.54, top = T + w * 0.42;
    piece(S, [X(-w, 0, T), X(w, 0, T), X(0, 0, top - 0.12)], M(0, -1), STUCCO), piece(S, [X(-w, deep, T), X(w, deep, T), X(0, deep, top - 0.12)], M(0, 1), STUCCO);
    for (const s of [-1, 1]) { const e = s * (w + 0.2), n = M(s * 0.4, 0); piece(S, [X(e, -0.2, T), X(e, deep + 0.1, T), X(0, deep + 0.1, top), X(0, -0.2, top)], [n[0], 0.9, n[2]], LEAD); piece(S, [X(e, -0.2, T - 0.02), X(0, -0.2, top - 0.02), X(0, -0.2, top - 0.22), X(e - s * 0.3, -0.2, T - 0.02)], M(0, -1), PALE); piece(S, [X(e, -0.2, T), X(0, -0.2, top - 0.02), X(0, 0, top - 0.02), X(e, 0, T)], [-n[0], -0.9, -n[2]], PALE, 0.7); }
    // its dark door with panes, at the back of the porch, and the name
    B(-0.62, 0.62, porch - 0.07, porch, 0, 2.3, DOOR);
    for (const u of [-0.42, 0, 0.42]) for (const h of [1.05, 1.62]) B(u - 0.17, u + 0.17, porch - 0.085, porch, h, h + 0.5, PANE);
    B(-0.72, 0.72, porch - 0.05, porch, 2.3, 2.42, PALE);
    const k = M(0, -1), s = 0.44, h = T + 0.18, r = [X(-s * 0.9, -0.02, h), X(s * 0.9, -0.02, h), X(s * 0.9, -0.02, h + s * 1.15), X(-s * 0.9, -0.02, h + s * 1.15)];
    picture(r, k, 880, 100 + i * 110, 1020, 200 + i * 110);
    // windows at the side of the crescent, tubs by the columns
    for (const v of [porch + 1.4, deep - 1.2]) for (const e of [-1, 1]) B(e * w - 0.03, e * w + 0.03, v - 0.4, v + 0.4, 0.95, 2.1, PALE), B(e * w - 0.05, e * w + 0.05, v - 0.32, v + 0.32, 1.02, 2.03, PANE);
    for (const e of [-1, 1]) { const p = X(e * w * 0.42, -0.62, 0); round(p[0], p[2], y - 0.3, y + 0.4, 0.17, 0.22, RUST), spikes(p[0], p[2], 0.7, SPIKE[1], 0.45, 12); }
    if (i) for (const [p, q] of [[a, c]]) C.barriers.push([...p, ...q, 0.2]);
  }
  yield;

  // ---- the front gardens
  const ends = o => (s0, s1, y0, y1, half, c, k = 1) => { // a low piece of wall along the pavement
    for (let m = Math.ceil((s1 - s0) / 3), j = 0; j < m; j++) { const [p, q] = [j / m, (j + 1) / m].map(t => s0 + (s1 - s0) * t), [nx, nz] = K.side((p + q) / 2), V = (s, e, h) => at(s, o + e * half, h); for (const e of [1, -1]) piece(S, [V(p, e, y0), V(q, e, y0), V(q, e, y1), V(p, e, y1)], [nx * e, 0, nz * e], c, k * 0.94); piece(S, [V(p, 1, y1), V(q, 1, y1), V(q, -1, y1), V(p, -1, y1)], [0, 1, 0], c, k); }
    for (const [s, e] of [[s0, -1], [s1, 1]]) { const [nx, nz] = K.side(s); piece(S, [at(s, o - half, y0), at(s, o + half, y0), at(s, o + half, y1), at(s, o - half, y1)], [-nz * e, 0, nx * e], c, k * 0.9); }
  };
  const O = PAVE + 0.12, low = ends(O), fence = (p, q, y, tall) => rail(F, p[0], p[2], q[0], q[2], p[1] + y, q[1] + y, tall, IRON, 0.255, 0.49, 4.4);
  for (const { p, q, home } of K.fronts) {
    const c = RENDER[mix(home * 7 + 1, 4)], h = 0.5 + mix(home, 4) * 0.04, open = mix(home * 5 + 2, 5) === 0, flinty = home > 19;
    low(p, q, -0.2, h, 0.12, flinty ? col('#6f7072') : c), low(p, q, h, h + 0.07, 0.16, flinty ? STONE : c, 1.05);
    if (!open) for (let m = Math.ceil((q - p) / 3), j = 0; j < m; j++) fence(at(p + ((q - p) * j) / m, O), at(p + ((q - p) * (j + 1)) / m, O), h + 0.03, 0.85);
    // a hedge or shrubs that look over it
    for (let s = p + 0.35, j = 0; s < q - 0.2; s += 0.62, j++) { const id = mix(home * 11 + j * (mix(home, 3) ? 3 : 0), 10), [x, z] = K.at(s, O + 0.62 + mix(j, 5) / 18); if (id < 6) bush(x, z, 0.42 + mix(home * 3 + j, 8) / 24, id < 1 ? GOLD[0] : id < 2 ? BLOOM[home % 4] : id < 3 ? RED[0] : BUSH[(home + id) % 5], 8, 0.1); }
  }
  yield;
  K.homes.forEach((h, i) => {
    // the ground: earth and lawn, or gravel, and flagstones from the gate to the door
    const ground = [EARTH, LAWN, GRAVEL, EARTH, LAWN, BRICKS][mix(i * 5 + 1, 6)], g = h.gate, deep = h.deep + 0.6, sort = PLAIN;
    for (let s = h.from; s < h.to - 0.05; s += 1.4) { const e = Math.min(h.to, s + 1.4); for (let k = 0; k < 2; k++) { const [o, u] = [k, k + 1].map(t => O + ((deep - O) * t) / 2); flat([K.at(s, o), K.at(e, o), K.at(e, u), K.at(s, u)], 0.17, ground, sort); } }
    for (let k = 0; k < 4; k++) { const [a, b] = [k, k + 1].map(t => PAVE - 0.1 + ((deep - PAVE) * t) / 4); flat([K.at(g - 0.5, a), K.at(g + 0.5, a), K.at(g + 0.5, b), K.at(g - 0.5, b)], 0.19, FLAGS, sort); }
    // the gate stands open, between two iron posts
    for (const s of [g - 0.5, g + 0.5]) { const [x, y, z] = at(s, O); S.box(x, y, z, 0.07, 1.45, 0.07, IRON); }
    fence(at(g - 0.5, O), at(g - 0.42, O + 0.95), 0.18, 1.15);
    // a rail between this garden and the next one
    if (i + 1 < K.homes.length) { const o = Math.min(h.deep, K.homes[i + 1].deep) - 0.1; low2(h.to, O, o); }
    // what grows there
    for (let k = 0; k < 7; k++) {
      const s = h.from + 0.6 + ((h.to - h.from - 1.2) * mix(i * 17 + k * 5, 100)) / 100, o = O + 1.2 + ((h.deep - O - 1.7) * mix(i * 13 + k * 7, 100)) / 100;
      if (Math.abs(s - g) < 0.95) continue;
      const [x, z] = K.at(s, o), id = mix(i * 3 + k * 11, 12);
      if (id < 1) spikes(x, z, 0.75, SPIKE[1], 0.1);
      else if (id < 3) for (let q = 0; q < 2; q++) bush(x, z, 0.5, BOXED[q], 11, q * 0.45);
      else if (id < 5) bush(x, z, 0.34, BLOOM[id % 4], 7, 0.1), bush(x + 0.2, z, 0.4, BUSH[id % 5], 7);
      else bush(x, z, 0.42 + id / 40, id < 7 ? GOLD[id % 2] : BUSH[id % 5], 9);
    }
    // the palms that stand by two of the doors, and the two narrow conifers
    if (i === 6 || i === 12) palm(...K.at(h.to - 0.9, h.deep - 1.5), i === 6 ? 1.9 : 1.3);
    if (i === 6) for (const e of [-0.95, 0.95]) for (let q = 0; q < 5; q++) bush(...K.at(g + e, h.deep - 0.7), 0.42 - q * 0.03, BOXED[0], 8, q * 0.5);
  });
  function low2(s, o0, o1) { if (o1 - o0 > 0.6) fence(at(s, o0), at(s, o1), 0.12, 0.95); }
  yield;

  const wall = new THREE.MeshLambertMaterial({ map: flints() }), boards = new THREE.MeshLambertMaterial({ map: sheet() });
  for (const [pen, mat, cast] of [[R, mats.road, false], [S, mats.solid, true], [F, mats.leaf, true], [D, wall, true], [Q, boards, true]]) { const m = pen.mesh(mat); if (!m) continue; m.receiveShadow = mat !== mats.leaf, m.castShadow = cast, G.add(m); }
  G.traverse(o => o.updateMatrix());
  scene.add(G);
  yield;
}
const LINE0 = 2.4;
