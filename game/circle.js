// The round path behind the arch at St Peter's Place: a low bed of soft grasses and lavender in the middle, grey paving up to it, a
// dark board that welcomes people, and behind it the second yellow gate into the playground, with swings on log frames inside. Made
// by looking at a photograph, which is not used as a picture here. b and a are measured from the arch, as in entrance.js.
import * as THREE from 'three';
import { col, cols, mix } from './paint.js';
import { toST } from './skate.js';
import { BED, RAILS, doorway, hedgerow } from './city.js';

const FLAGS = cols('#a3a19c', '#989691', '#aeaca6', '#9e9b94'), GREY = col('#9b9994'), EARTH = col('#4a3c30'), GRASS = cols('#9aa07e', '#aba588', '#868f6c', '#b7ad8c', '#7c8765', '#a2a78a'), DRY = cols('#c4b48c', '#b3a27a'), SILVER = cols('#a3ab93', '#b0b69f', '#959f84'), LAVENDER = cols('#8a84a4', '#9890b2', '#7a7492'),
  BUSH = cols('#35592a', '#2c4c24', '#42692f', '#4f7a37', '#3a6130'), ROCK = cols('#a89d88', '#978c78', '#b7ad98', '#8b8272'), BLACK = col('#1a1c1e'), MAST = col('#8a939a'), RAIL = col('#7c8388'), YELLOW = col('#eab52a'), BOARD = col('#2f7a4c'), WHITE = col('#eef0ee'), LOG = cols('#8c7355', '#7d664b', '#9a8162'), ROPE = col('#3c3f42'), SEAT = col('#24282b');

export function* circle({ C, S, piece, fill, tuft, leafy, group, brick, round, beam }) {
  const P = (b, a, h = 0) => { const [x, z] = doorway(b, a); return [x, C.floor(x, z) + h, z]; }, o = doorway(0, 0), way = (b, a) => { const q = doorway(b, a); return [q[0] - o[0], q[1] - o[1]]; }, N = (b, a, u = 0) => { const [x, z] = way(b, a); return [x, u, z]; };
  const s0 = toST(...o), s1 = toST(...doorway(1, 0)), TURN = Math.atan2(s1[1] - s0[1], s1[0] - s0[0]), block = (b, a, h, w, tall, d, color, k = 1, turn = 0) => brick(...toST(...doorway(b, a)), h, w, tall, d, color, k, TURN - turn);
  const [B, A, R] = BED, [cx, cz] = doorway(B, A), box = r => [cx - r, cz - r, cx + r, cz + r], far = (x, z) => Math.hypot(x - cx, z - cz);

  // ---- the ground: paving slabs that get wider towards the ring, the ring itself, and the earth of the bed
  fill(box(R + 3.2), (x, z) => Math.min(R + 2.75 - far(x, z), far(x, z) - R + 0.1), 0.17, GREY, undefined, 0.7);
  fill(box(R + 0.4), (x, z) => R - far(x, z), 0.06, EARTH, undefined, 0.8);
  const side = a => [-2.2 - 0.9 * Math.min(1, (a - 25.6) / 4) - 0.1 * (a - 25.6), 2.2 + 0.4 * Math.min(1, (a - 25.6) / 4)];
  for (let j = 0, a = 25.6; a < A - R - 0.4; a += 0.62, j++) for (let i = -5; i < 6; i++) {
    const [l, r] = side(a), p = Math.max(l, i * 0.92 + (j % 2) * 0.46), q = Math.min(r, (i + 1) * 0.92 + (j % 2) * 0.46);
    if (q - p < 0.08) continue;
    const m = [[p + 0.008, a + 0.008], [q - 0.008, a + 0.008], [q - 0.008, a + 0.612], [p + 0.008, a + 0.612]];
    if (m.every(v => far(...doorway(...v)) < R + 2.6)) continue;
    piece(S, m.map(v => P(...v, 0.185)), [0, 1, 0], FLAGS[mix(i * 7 + j * 3 + 90, 4)], 0.92 + mix(i * 5 + j * 11 + 90, 9) / 70);
  }
  for (let a = 25.6; a < A - R - 2.7; a += 0.62) for (let i = 0; i < 6; i++) { const at = (a, k) => side(a)[0] + ((side(a)[1] - side(a)[0]) * k) / 6; piece(S, [[at(a, i), a], [at(a, i + 1), a], [at(a + 0.62, i + 1), a + 0.62], [at(a + 0.62, i), a + 0.62]].map(v => P(...v, 0.165)), [0, 1, 0], GREY, 0.62); }
  yield;

  // ---- the bed: tufts close together, low at the edge, with lavender between them and thin dry stems in the middle
  const n = 250;
  for (let i = 0; i < n; i++) {
    const g = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * (R - 0.25), x = cx + Math.cos(g) * r, z = cz + Math.sin(g) * r, k = r / R, kind = mix(i * 7 + 3, 12);
    if (kind < 3) leafy(x, C.floor(x, z) - 0.12, z, 0.36 + mix(i, 5) / 40, 9, SILVER[mix(i, 3)]);
    tuft(x, z, (kind === 5 ? 0.78 : 0.6) + mix(i * 3, 9) / 40 - k * 0.08, kind === 5 ? LAVENDER[i % 3] : kind === 6 ? DRY[i % 2] : GRASS[mix(i * 5, 6)]);
  }
  for (let i = 0; i < 26; i++) { const g = i * 2.4 + 1, r = 0.25 + mix(i * 3, 10) / 8, [x, y, z] = [cx + Math.cos(g) * r, C.floor(cx, cz), cz + Math.sin(g) * r], h = 0.85 + mix(i * 5, 9) / 14, e = [x + Math.cos(g * 3) * 0.14, y + h, z + Math.sin(g * 3) * 0.14]; beam([x, y, z], e, 0.014, 0.014, DRY[i % 2]), S.box(e[0], e[1], e[2], 0.035, 0.12, 0.035, i % 3 ? DRY[i % 2] : LAVENDER[i % 3]); }
  yield;

  // ---- dark shrubs at both corners of the paving and round the outside of the ring, with a few rough stones set on edge
  const off = (x, z) => Math.min(...[[-1, 42, -0.8, 52], [-1, 24, -1, 36], [...toDoor(1630, 170), ...toDoor(1590, 155.9)], [...toDoor(1603, 163), ...toDoor(1590, 168)]].map(([p, q, u, v]) => { const [b, a] = toDoor(x, z), t = Math.min(1, Math.max(0, ((b - p) * (u - p) + (a - q) * (v - q)) / ((u - p) ** 2 + (v - q) ** 2))); return Math.hypot(b - p - (u - p) * t, a - q - (v - q) * t); }));
  for (let i = 0; i < 100; i++) {
    const g = i * 0.0628 + mix(i, 9) / 90, r = R + 3.8 + (i % 2) * 0.85, x = cx + Math.cos(g) * r, z = cz + Math.sin(g) * r, big = 0.68 + mix(i * 5, 9) / 90, [b, a] = toDoor(x, z);
    if (a > 43 || off(x, z) < 1.7 + big || (a < A - 3 && Math.abs(b + 0.3) < 4.3 + big)) continue;
    leafy(x, C.floor(x, z) - 0.12, z, big, 14, BUSH[mix(i * 7, 5)]);
  }
  // from there an even row of the same shrubs goes on, on each side, up to the stone wall. They give way, like the others
  for (const [x, z, i] of hedgerow()) leafy(x, C.floor(x, z) - 0.12, z, 0.68 + mix(i * 5, 9) / 90, 14, BUSH[mix(i * 7, 5)]);
  for (const s of [1, -1]) {
    const e = s > 0 ? 3.1 : -4.2;
    fill([...[0, 1].map(k => doorway(e + s * 1.2, 32.4)[k] - 2.2), ...[0, 1].map(k => doorway(e + s * 1.2, 32.4)[k] + 2.2)], (x, z) => { const [b, a] = toDoor(x, z); return 1 - Math.hypot((b - e - s * 1.3) / 1.5, (a - 32.3) / 1.7); }, 0.05, EARTH, undefined, 0.5);
    for (const [b, a, r] of [[1.7, 32.6, 0.85], [2.4, 31.6, 0.75], [2.7, 33.2, 0.95], [1.5, 33.6, 0.7]]) { const [x, y, z] = P(e + s * b, a); leafy(x, y - 0.12, z, r, 16, BUSH[mix(b * 10, 5)]); }
    for (let i = 0; i < 8; i++) block(e + s * (0.35 + (i % 2) * 0.07), 31.1 + i * 0.24, -0.12, 0.42 + mix(i + s, 6) / 40, 0.5 + mix(i * 5 + s * 3 + 9, 9) / 32, 0.17 + mix(i, 4) / 40, ROCK[mix(i * 3 + s + 1, 4)], 0.92 + mix(i, 5) / 30, (mix(i * 7, 9) - 4) / 16);
    for (const [b, a] of [[0.25, 33.25], [0.75, 30.85]]) block(e + s * b, a, -0.06, 0.42, 0.24, 0.32, ROCK[2], 1, b * 2);
  }
  yield;

  // ---- the board on the left: dark, on two posts
  {
    const c = document.createElement('canvas'), g = c.getContext('2d'), [b, a] = [-4.15, 28.9];
    c.width = 512, c.height = 860;
    g.fillStyle = '#25272a', g.fillRect(0, 0, 512, 860), g.fillStyle = '#43474b', g.fillRect(0, 0, 512, 150);
    g.fillStyle = '#e9ece8', g.font = '500 40px system-ui, sans-serif', g.fillText('Welcome to', 34, 58), g.font = '700 66px system-ui, sans-serif', g.fillText('The Level', 32, 124);
    // a map, two posters and a warning, all made up
    g.fillStyle = '#c9bd9d', g.fillRect(44, 180, 424, 470);
    g.fillStyle = '#8fae78', g.beginPath(), g.moveTo(80, 214), g.lineTo(226, 206), g.lineTo(128, 372), g.closePath(), g.fill();
    g.strokeStyle = '#f2ecd9', g.lineWidth = 5, g.beginPath(), g.moveTo(84, 220), g.lineTo(170, 296), g.moveTo(222, 212), g.lineTo(100, 300), g.stroke();
    g.fillStyle = '#eceae2', g.fillRect(262, 200, 180, 178), g.fillStyle = '#7b8791'; for (let i = 0; i < 9; i++) g.fillRect(278, 218 + i * 17, 148 - (i % 3) * 26, 6);
    g.fillStyle = '#f2f1ec', g.fillRect(66, 420, 160, 206), g.fillStyle = '#c0503e', g.fillRect(66, 420, 160, 46), g.fillStyle = '#5b93c0', g.fillRect(82, 484, 128, 66), g.fillStyle = '#7b8791'; for (let i = 0; i < 3; i++) g.fillRect(82, 566 + i * 17, 128 - i * 22, 7);
    g.fillStyle = '#efc52c', g.fillRect(266, 440, 172, 186), g.fillStyle = '#1b1b1b', g.beginPath(), g.moveTo(352, 458), g.lineTo(424, 588), g.lineTo(280, 588), g.closePath(), g.fill(), g.fillStyle = '#efc52c', g.beginPath(), g.moveTo(352, 482), g.lineTo(404, 577), g.lineTo(300, 577), g.closePath(), g.fill();
    g.fillStyle = '#1b1b1b', g.fillRect(346, 512, 12, 36), g.fillRect(346, 555, 12, 12), g.fillRect(286, 602, 132, 9);
    g.fillStyle = '#e9ece8', g.beginPath(), g.arc(72, 736, 20, 0, 7), g.fill(), g.fillRect(68, 748, 8, 28), g.fillRect(124, 748, 66, 8), g.beginPath(), g.arc(138, 766, 7, 0, 7), g.arc(176, 766, 7, 0, 7), g.fill(), g.beginPath(), g.moveTo(236, 714), g.quadraticCurveTo(260, 752, 236, 772), g.quadraticCurveTo(212, 752, 236, 714), g.fill();
    const map = new THREE.CanvasTexture(c), y = P(b, a)[1], V = (d, e, h) => { const [x, z] = doorway(b + d, a + e); return [x, y + h, z]; };
    map.colorSpace = THREE.SRGBColorSpace, map.anisotropy = 4;
    for (const d of [-0.72, 0.72]) block(b + d, a, -0.2, 0.11, 2.75, 0.11, BLACK), C.post(...doorway(b + d, a), 0.12);
    block(b, a, 0.5, 1.33, 2, 0.07, BLACK, 1.1), block(b, a, 2.5, 1.55, 0.05, 0.13, BLACK, 1.2);
    const f = new THREE.BufferGeometry(), q = [V(-0.64, -0.045, 0.54), V(0.64, -0.045, 0.54), V(0.64, -0.045, 2.46), V(-0.64, -0.045, 2.46)];
    f.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(i => q[i]), 3)), f.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)), f.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill(N(0, -1)).flat(), 3));
    group.add(new THREE.Mesh(f, new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.18 })));
  }
  for (const [b, a, s] of [[-6.6, 41.5, 1], [6.4, 41.5, -1]]) { const [x, y, z] = P(b, a); round(x, y - 0.2, z, 6.4, 0.075, 0.05, MAST, 6), block(b + s * 0.3, a, 6.2, 0.4, 0.07, 0.1, MAST), block(b + s * 0.55, a, 6.22, 0.62, 0.08, 0.46, BLACK), C.post(x, z, 0.14); }
  yield;

  // ---- grey railings, and the second yellow gate into the playground, open like the first
  const edge = RAILS;
  for (const line of edge) for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(l / 1.9)), at = k => [p[0] + ((q[0] - p[0]) * k) / m, p[1] + ((q[1] - p[1]) * k) / m];
    for (let k = 0; k < m; k++) { block(...at(k + 1), -0.1, 0.07, 1.25, 0.07, RAIL); for (let h = 0; h < 6; h++) beam(P(...at(k), 0.2 + h * 0.19), P(...at(k + 1), 0.2 + h * 0.19), 0.025, 0.03, RAIL); }
  }
  for (const [e, p] of edge.map((q, i) => [i ? -1 : 1, q[0]])) {
    block(...p, -0.1, 0.16, 1.5, 0.16, RAIL, 0.9), C.post(...doorway(...p), 0.15);
    const f = u => [p[0] + e * 0.25 * u, p[1] + u];
    for (const [u, w] of [[0.05, 0.09], [1.35, 0.09]]) block(...f(u), 0.05, 0.06, 1.2, w, YELLOW);
    for (const h of [0.12, 1.15]) beam(P(...f(0.05), h), P(...f(1.35), h), 0.05, 0.07, YELLOW);
    for (let u = 0.2; u < 1.3; u += 0.16) block(...f(u), 0.15, 0.03, 1, 0.03, YELLOW);
    block(p[0] - e * 0.75, p[1] - 0.1, 0.55, 1, 0.7, 0.04, BOARD), block(p[0] - e * 0.75, p[1] - 0.125, 1.05, 0.7, 0.07, 0.02, WHITE), block(p[0] - e * 0.75, p[1] - 0.125, 0.85, 0.5, 0.05, 0.02, WHITE);
  }
  yield;

  // ---- swings on frames of logs, one on each side of the path
  const log = (p, q, r, color, k = 1) => {
    const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d), u = d.map(v => v / l), w = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], m = Math.hypot(...x), X = x.map(v => v / m), Y = [u[1] * X[2] - u[2] * X[1], u[2] * X[0] - u[0] * X[2], u[0] * X[1] - u[1] * X[0]];
    const ring = [...Array(8)].map((_, i) => { const g = (i / 8) * 6.2832; return X.map((v, j) => v * Math.cos(g) + Y[j] * Math.sin(g)); }), at = (c, n) => c.map((v, j) => v + n[j] * r);
    ring.forEach((n, i) => { const o = ring[(i + 1) % 8]; piece(S, [at(p, n), at(p, o), at(q, o), at(q, n)], n.map((v, j) => (v + o[j]) / 2), color, k * (0.92 + mix(i * 3, 5) / 30)); });
    for (const [c, s] of [[p, -1], [q, 1]]) piece(S, ring.map(n => at(c, n)), u.map(v => v * s), LOG[2], 1.15);
  };
  for (const [b, a, g] of [[-8.6, 52.5, 0.25], [7.6, 53, -0.3]]) {
    const y = P(b, a)[1], c = Math.cos(g), s = Math.sin(g), V = (u, v, h) => { const [x, z] = doorway(b + u * c - v * s, a + u * s + v * c); return [x, y + h, z]; };
    for (const u of [-2.3, 2.3]) { const e = Math.sign(u) * 0.35; log(V(u + e, -1.35, -0.2), V(u, 0.12, 3.15), 0.12, LOG[0]), log(V(u + e, 1.35, -0.2), V(u, -0.12, 3.15), 0.12, LOG[1]); for (const v of [-1.35, 1.35]) { const p = V(u + e, v, 0); C.post(p[0], p[2], 0.18); } }
    log(V(-2.9, 0, 3), V(2.9, 0, 3), 0.13, LOG[2]);
    for (const u of [-1.05, 1.05]) { for (const d of [-0.24, 0.24]) beam(V(u + d, 0, 0.55), V(u + d + 0.001, 0.001, 2.9), 0.02, 0.02, ROPE); piece(S, [V(u - 0.27, -0.13, 0.57), V(u + 0.27, -0.13, 0.57), V(u + 0.27, 0.13, 0.57), V(u - 0.27, 0.13, 0.57)], [0, 1, 0], SEAT), piece(S, [V(u - 0.27, -0.13, 0.5), V(u + 0.27, -0.13, 0.5), V(u + 0.27, 0.13, 0.5), V(u - 0.27, 0.13, 0.5)], [0, -1, 0], SEAT); for (const v of [-0.13, 0.13]) piece(S, [V(u - 0.27, v, 0.5), V(u + 0.27, v, 0.5), V(u + 0.27, v, 0.57), V(u - 0.27, v, 0.57)], N(-s * Math.sign(v), c * Math.sign(v)), SEAT); }
  }
  yield;
}
// a spot on the map, measured from the arch
const toDoor = (x, z) => { const X = x - 1601.2, Z = z - 189.2; return [X * 0.9104 + Z * 0.4137, X * 0.4137 - Z * 0.9104]; };
