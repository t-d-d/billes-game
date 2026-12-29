// The old wall along Union Road, across from The Level, with the white gateway in its middle. Made by looking at photographs, which
// are not used as pictures here: the bricks are painted below. b runs along the wall from the gateway, east first; a comes out of it
// towards the road.
import { thin } from './lean.js';
import * as THREE from 'three';
import { col, cols, mix } from './paint.js';
import { toST } from './skate.js';
import { GATEWAY, WALLED, roadside } from './city.js';

const CAPS = cols('#cfc8b8', '#c2bbab', '#d8d2c3', '#b8b1a2'), WHITE = col('#efece2'), WHITE2 = col('#dedace'), WORN = cols('#b7a88e', '#9c8a70', '#cfc6b4', '#8d6f55'), LION = cols('#c9bda4', '#bcae94', '#d3c8b0'), IRON = col('#17191b'), BLOCKS = cols('#d2a58c', '#c9997f', '#d9b098', '#c39079', '#d6aa8e'), GROOVE = col('#8f6a58'), BASE = col('#cfc6b6'), DARK = col('#4b4746'),
  LEAF = cols('#4a7430', '#587f38', '#66903f', '#3f6529', '#76994a'), IVY = cols('#3c6228', '#48702f', '#33561f'), PATCH = col('#7d7a76'), EARTH = col('#7a6a54'), YELLOW = col('#d8aa38');
const TALL = 1.95, U = 7.2, H = 2.7;

// 7.2 m of wall, 36 courses high: every brick has its own colour, and the lowest courses are darker and rougher
function bricks() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = (c.width = 2048), T = (c.height = 768), rows = 36, h = T / rows;
  let seed = 7;
  const any = n => mix((seed = (seed * 31 + 17) % 99991), n);
  g.fillStyle = '#8b8073', g.fillRect(0, 0, W, T);
  for (let r = 0; r < rows; r++) {
    const y = T - (r + 1) * h, head = r % 2, n = head ? 64 : 32, w = W / n, up = r * 0.075, rough = up < 0.65 ? 1 : up < 0.85 ? 0.5 : 0;
    for (let i = 0; i < n; i++) {
      const x = i * w + (head ? 0 : w / 4), low = any(10) < rough * 10, hue = low ? 16 + any(20) : 10 + any(13), sat = low ? 7 + any(12) : 17 + any(17), light = low ? 21 + any(19) : 29 + any(15) - (any(7) === 0 ? 11 : 0), j = low ? 3 : 1.4;
      g.fillStyle = `hsl(${hue} ${sat}% ${light}%)`;
      for (const o of [0, -W]) g.fillRect(x + o + 1.3 + any(3) * 0.4, y + 1.6 + any(3) * j * 0.3, w - 3 - any(3) * j * 0.5, h - 3.4 - any(3) * j * 0.3);
      if (any(3) === 0) (g.fillStyle = `hsl(${hue} ${sat}% ${light + (any(2) ? 9 : -8)}% / .6)`), g.fillRect(x + 4 + any(12), y + 3 + any(5), w * 0.4, h * 0.36);
    }
  }
  // damp, soot and pale salt in soft patches; they run round from one end to the other
  for (let i = 0; i < 130; i++) {
    const x = any(W), y = any(T), r = 40 + any(150), pale = i % 3 === 0;
    for (const o of [-W, 0, W]) { const f = g.createRadialGradient(x + o, y, 0, x + o, y, r), k = pale ? '214 204 186' : i % 3 === 1 ? '38 30 26' : '58 62 38'; f.addColorStop(0, `rgb(${k} / ${pale ? 0.2 : 0.22})`), f.addColorStop(1, `rgb(${k} / 0)`), (g.fillStyle = f), g.fillRect(x + o - r, y - r, r * 2, r * 2); }
  }
  for (let i = 0; i < 9000; i++) (g.fillStyle = i % 2 ? 'rgb(255 240 220 / .07)' : 'rgb(20 10 5 / .1)'), g.fillRect(any(W), any(T), 2, 2);
  const t = thin(new THREE.CanvasTexture(c));
  t.wrapS = THREE.RepeatWrapping, t.colorSpace = THREE.SRGBColorSpace, t.anisotropy = 8;
  return t;
}

export function* unionRoad({ C, S, piece, tuft, leafy, group, brick, round, beam }) {
  const floor = (b, a) => C.floor(...roadside(b, a)), P = (b, a, h = 0) => { const [x, z] = roadside(b, a); return [x, C.floor(x, z) + h, z]; }, N = (b, a, u = 0) => { const p = roadside(0, 0), q = roadside(b, a); return [q[0] - p[0], u, q[1] - p[1]]; };
  const o = toST(...roadside(0, 0)), e = toST(...roadside(1, 0)), TURN = Math.atan2(e[1] - o[1], e[0] - o[0]), block = (b, a, h, w, tall, d, color, k = 1, y = floor(b, 0.4)) => brick(...toST(...roadside(b, a)), h, w, tall, d, color, k, TURN, y);
  const [WEST, JOIN, EAST] = WALLED, foot = b => floor(b, 0.4), at = (b, a, h) => { const [x, z] = roadside(b, a); return [x, foot(b) + h, z]; };
  // it curves up to the pillars of the gateway
  const top = b => { const k = Math.min(1, Math.max(0, (GATEWAY + 2.1 - Math.abs(b)) / 1.9)); return TALL + 0.62 * k * k * (3 - 2 * k) * (k > 0.999 ? 1 : 0.98); };

  // ---- the bricks: front, back and ends, on a mesh of their own
  const pos = [], uv = [], nor = [], put = (q, n, t) => { const a = q[0], [u, v] = [q[1], q[2]].map(p => p.map((c, i) => c - a[i])), up = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0; for (const i of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) pos.push(...q[i]), nor.push(...n), uv.push(...t[i]); };
  for (const [from, to] of [[JOIN, -GATEWAY], [GATEWAY, EAST]]) {
    const cuts = [from];
    while (cuts.at(-1) < to - 0.01) { const b = cuts.at(-1), near = Math.abs(Math.abs(b) - GATEWAY) < 2.6; cuts.push(Math.min(to, b + (near ? 0.2 : 1.6))); }
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [p, q] = [cuts[i], cuts[i + 1]], y = [-0.35, -0.35, top(q), top(p)], t = [p, q, q, p].map((b, j) => [b / U, Math.max(0, y[j]) / H]);
      for (const f of [1, -1]) put([p, q, q, p].map((b, j) => at(b, f * 0.17, y[j])), N(0, f), t);
      // the coping
      const c = CAPS[mix(i * 7 + (from > 0 ? 3 : 0), 4)], h = 0.09, w = 0.27, lid = (a0, h0, a1, h1, n, k) => piece(S, [at(p, a0, top(p) + h0), at(q, a0, top(q) + h0), at(q, a1, top(q) + h1), at(p, a1, top(p) + h1)], n, c, k);
      lid(w, h, -w, h, [0, 1, 0], 1.04), lid(w, 0, w, h, N(0, 1), 0.94), lid(-w, 0, -w, h, N(0, -1), 0.94), lid(w, 0, -w, 0, [0, -1, 0], 0.6);
    }
    for (const b of [from, to]) put([[0.17, -0.35], [-0.17, -0.35], [-0.17, top(b)], [0.17, top(b)]].map(([a, h]) => at(b, a, h)), N(b === from ? -1 : 1, 0), [[0, 0], [0.05, 0], [0.05, top(b) / H], [0, top(b) / H]]);
  }
  { // round the corner at the east end
    const [x, z] = roadside(EAST - 0.17, 0), d = [0.258, -0.966], y = foot(EAST), q = [0, 3.4].map(k => [x + d[0] * k, z + d[1] * k]);
    for (const f of [1, -1]) put([[q[0], -0.35], [q[1], -0.35], [q[1], TALL], [q[0], TALL]].map(([p, h]) => [p[0] + 0.966 * 0.17 * f, y + h, p[1] + 0.258 * 0.17 * f]), [0.966 * f, 0, 0.258 * f], [[0, 0], [3.4 / U, 0], [3.4 / U, TALL / H], [0, TALL / H]]);
    piece(S, [[q[0], 1], [q[1], 1], [q[1], -1], [q[0], -1]].map(([p, f]) => [p[0] + 0.966 * 0.27 * f, y + TALL + 0.09, p[1] + 0.258 * 0.27 * f]), [0, 1, 0], CAPS[1]);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)), G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const wall = new THREE.Mesh(G, new THREE.MeshLambertMaterial({ map: bricks() }));
  wall.castShadow = wall.receiveShadow = true, group.add(wall);
  yield;

  // ---- by Park Crescent it is newer: rough pinkish blocks with a dark coping, on a pale base with short piers
  {
    const y = b => foot(b), l = JOIN - WEST;
    for (let b = WEST; b < JOIN - 0.01; b += 1.03) { const w = Math.min(1.03, JOIN - b), m = b + w / 2; block(m, 0, -0.35, w + 0.01, 1.07, 0.4, BASE, 0.94 + mix(Math.round(b * 9), 5) / 60, y(m)), block(m, 0, 0.72, w + 0.01, 0.07, 0.48, BASE, 1.05, y(m)), block(m, 0, 0.72, w + 0.01, TALL - 0.72, 0.26, GROOVE, 0.9, y(m)), block(m, 0, TALL, w + 0.01, 0.12, 0.46, DARK, 1, y(m)); }
    for (let r = 0, h = 0.8; h < TALL - 0.05; h += 0.19, r++) for (let b = WEST + 0.01 - (r % 2) * 0.22; b < JOIN - 0.02; b += 0.44) { const p = Math.max(WEST + 0.01, b), q = Math.min(JOIN, b + 0.425), i = mix(Math.round(b * 50) + r * 13, 5); if (q > p) for (const f of [1, -1]) piece(S, [at(p, f * 0.15, h), at(q, f * 0.15, h), at(q, f * 0.15, h + 0.175), at(p, f * 0.15, h + 0.175)], N((i - 2) * 0.05, f, (i % 3) * 0.06), BLOCKS[i], 0.92 + mix(Math.round(b * 31) + r, 7) / 45); }
    for (let i = 0; i <= 4; i++) { const b = WEST + 0.2 + ((l - 0.4) * i) / 4; block(b, 0.12, -0.3, 0.42, 1.55, 0.5, BASE, 0.9, y(b)), block(b, 0.12, 1.25, 0.46, 0.06, 0.54, BASE, 1.04, y(b)); }
  }
  yield;

  // ---- the gateway: two white pillars with a niche in front, a wide cap, and a lion lying on top
  const egg = (c, r, color, k = 1, tip = 0) => { const n = 14, m = 8, ct = Math.cos(tip), st = Math.sin(tip), V = (i, j) => { const u = (i / n) * 6.2832, v = (j / m) * 3.1416, d = [Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v)], q = [d[0] * r[0], d[1] * r[1], d[2] * r[2]], w = [d[0] / r[0], d[1] / r[1], d[2] / r[2]], l = Math.hypot(...w), f = p => [p[0] * ct - p[1] * st, p[0] * st + p[1] * ct, p[2]], [x, y, z] = f(q), nn = f(w.map(v => v / l)); return [at(c[0] + x, c[1] + z, c[2] + y), N(nn[0], nn[2], nn[1])]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)], f = j === 0 ? [q[0], q[2], q[3]] : j === m - 1 ? [q[0], q[1], q[2]] : q, [A, B, D] = f.map(v => v[0]), u = B.map((c, h) => c - A[h]), w = D.map((c, h) => c - A[h]), up = (u[1] * w[2] - u[2] * w[1]) * f[1][1][0] + (u[2] * w[0] - u[0] * w[2]) * f[1][1][1] + (u[0] * w[1] - u[1] * w[0]) * f[1][1][2] > 0; up && f.reverse(); piece(S, f.map(v => v[0]), f.map(v => v[1]), color, k); } };
  for (const s of [1, -1]) {
    const m = s * (GATEWAY - 0.62), y = floor(m, 0.4), box = (h, w, tall, d, c = WHITE, k = 1) => block(m, 0, h, w, tall, d, c, k, y), V = (b, a, h) => { const [x, z] = roadside(m + b, a); return [x, y + h, z]; };
    box(-0.3, 1.5, 0.66, 1.5), box(0.36, 1.42, 0.08, 1.42, WHITE2), box(2.62, 1.36, 0.06, 1.36, WHITE2, 1.05), box(2.68, 1.3, 0.34, 1.3), box(3.02, 1.42, 0.07, 1.42, WHITE2, 1.04), box(3.09, 1.68, 0.08, 1.68), box(3.17, 1.98, 0.13, 1.98), box(3.3, 1.86, 0.05, 1.86, WHITE2), box(3.35, 1.4, 0.2, 1.4), box(3.55, 1.24, 0.08, 1.24, WHITE2);
    for (const [h, w, k] of [[3.02, 0.71, 0.8], [3.09, 0.84, 0.75], [3.17, 0.99, 0.72]]) piece(S, [V(-w, -w, h), V(w, -w, h), V(w, w, h), V(-w, w, h)], [0, -1, 0], WHITE2, k);
    for (let i = -4; i <= 4; i++) for (const f of [1, -1]) if (Math.abs(i) > 1) block(m + i * 0.13, f * 0.655, 2.74, 0.05, 0.22, 0.02, WHITE2, 0.8, y); // grooves under the cap
    // the shaft, with corners that stand out a little; its front is built round the niche
    const w = 0.62, h0 = 0.44, h1 = 2.62, r = 0.29, sill = 0.98, arch = 1.92, front = (q, k = 1) => piece(S, q.map(([b, h]) => V(b, w, h)), N(0, 1), WHITE, k);
    piece(S, [V(-w, -w, h0), V(w, -w, h0), V(w, -w, h1), V(-w, -w, h1)], N(0, -1), WHITE);
    for (const f of [1, -1]) piece(S, [V(f * w, -w, h0), V(f * w, w, h0), V(f * w, w, h1), V(f * w, -w, h1)], N(f, 0), WHITE), front([[f * w, h0], [f * r, h0], [f * r, h1], [f * w, h1]]), block(m + f * 0.55, 0.61, h0, 0.14, h1 - h0, 0.08, WHITE, 1.03, y);
    front([[-r, h0], [r, h0], [r, sill], [-r, sill]]);
    block(m, 0.62, sill - 0.09, 0.86, 0.08, 0.1, WHITE2, 1.04, y);
    for (let i = 0; i < 10; i++) {
      const [p, q] = [i, i + 1].map(k => Math.PI * (k / 10)), c = k => -Math.cos(k) * r, d = k => w - Math.sin(k) * 0.27, n = N(Math.cos((p + q) / 2), Math.sin((p + q) / 2));
      piece(S, [V(c(p), d(p), sill), V(c(q), d(q), sill), V(c(q), d(q), arch), V(c(p), d(p), arch)], n, WHITE2, 0.86), front([[c(p), arch + Math.sin(p) * r], [c(q), arch + Math.sin(q) * r], [c(q), h1], [c(p), h1]]), piece(S, [V(c(p), w, sill), V(c(q), w, sill), V(c(q), d(q), sill), V(c(p), d(p), sill)], [0, 1, 0], WHITE, 1);
      for (let j = 0; j < 4; j++) { const [u, v] = [j, j + 1].map(k => (k / 4) * 1.5708), X = (k, u) => V(c(k) * Math.cos(u), w - Math.sin(k) * 0.27 * Math.cos(u), arch + Math.sin(u) * r); piece(S, [X(p, u), X(q, u), X(q, v), X(p, v)], n.map((v, i) => (i === 1 ? -0.5 : v)), WHITE2, 0.8); }
    }
    piece(S, [[-0.27, 0], [0.27, 0], [0.25, 0.13], [0.13, 0.22], [-0.13, 0.22], [-0.25, 0.13]].map(([b, h]) => V(b, w - 0.12, sill + h)), N(0, 1), WHITE, 1.06);
    // where the paint has come off
    for (let i = 0; i < 80; i++) { const f = mix(i * 7 + s * 3 + 9, 3), u = (mix(i * 13 + 5, 100) / 100 - 0.5) * 1.12, h = 0.1 + (mix(i * 29 + 11, 100) / 100) ** 1.4 * 2.4, a = 0.025 + mix(i * 5, 9) / 120, b = 0.04 + mix(i * 11, 9) / 75, O = h < 0.4 ? 0.755 : f ? w + 0.004 : 0.654; if (!f && h > 0.4 && Math.abs(u) < 0.42) continue; if (h + b > 0.36 && h - b < 0.46) continue; const e = f === 1 ? 1 : -1; piece(S, [[-a, -b * 0.6], [a * 0.7, -b], [a, b * 0.5], [-a * 0.4, b]].map(([p, q]) => (f ? V(e * O, u + p, h + q) : V(u + p, O, h + q))), f ? N(e, 0) : N(0, 1), WORN[mix(i, 4)], 0.96); }
    for (const [dx, a] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) C.post(...roadside(m + dx, a), 0.34);
    // the lion looks towards the gate
    const L = 3.63, lie = (b, a, h, rb, ra, rh, c = 0, k = 1, tip = 0) => egg([m + b * s, a, L + h + y - foot(m + b * s)], [rb, rh, ra], LION[c], k, tip * s);
    block(m, 0, L, 1.16, 0.06, 0.48, LION[1], 0.95, y);
    lie(0.06, 0, 0.24, 0.42, 0.17, 0.17), lie(0.36, 0, 0.23, 0.2, 0.2, 0.2, 1), lie(-0.26, 0, 0.33, 0.19, 0.19, 0.25, 1, 0.97, 0.25), lie(-0.36, 0, 0.5, 0.16, 0.17, 0.18, 1, 0.93), lie(-0.42, 0, 0.53, 0.12, 0.11, 0.12, 2), lie(-0.53, 0, 0.49, 0.08, 0.07, 0.065, 2);
    for (const f of [1, -1]) lie(-0.45, f * 0.12, 0.09, 0.2, 0.055, 0.05, 0), lie(0.28, f * 0.17, 0.13, 0.2, 0.07, 0.12, 0, 1.03), lie(-0.37, f * 0.1, 0.66, 0.035, 0.03, 0.045, 1), lie(0.12, f * 0.21, 0.08, 0.14, 0.045, 0.04, 2);
    for (let i = 0; i < 5; i++) lie(0.54 - i * 0.07, 0.2 + Math.sin(i) * 0.02, 0.1 - i * 0.004, 0.06, 0.03, 0.03, 1); // its tail
  }
  yield;

  // ---- the gates: tall, black and shut, a little higher in the middle
  {
    const w = GATEWAY - 1.3, y = foot(0), bar = (b, h0, h1, t = 0.022, a = 0) => block(b, a, h0, t, h1 - h0, t, IRON, 1, y), rail = (h, t = 0.045) => block(0, 0, h, w * 2, t, 0.03, IRON, 1, y), high = b => 2.12 + 0.42 * (1 - Math.abs(b) / w) ** 1.5;
    for (const h of [0.08, 0.86, 0.98, 1.88, 2.02]) rail(h);
    for (let i = 0, b = -w + 0.05; b < w; b += 0.108, i++) { const h = high(b); bar(b, 0.1, h), piece(S, [at(b - 0.03, 0, h), at(b + 0.03, 0, h), at(b, 0, h + 0.13)], N(0, 1), IRON), piece(S, [at(b - 0.03, 0, h), at(b + 0.03, 0, h), at(b, 0, h + 0.13)], N(0, -1), IRON), bar(b + 0.054, 0.1, 0.9, 0.016); }
    for (const b of [-w, w, -0.035, 0.035]) bar(b, 0, b * b < 0.01 ? 2.75 : 2.3, 0.055);
    // scrolls between the rails
    const ring = (b, h, r) => { for (let i = 0; i < 8; i++) { const [p, q] = [i, i + 1].map(k => (k / 8) * 6.2832); beam(at(b + Math.cos(p) * r, 0.015, h + Math.sin(p) * r + y - foot(b)), at(b + Math.cos(q) * r + 0.0001, 0.015, h + Math.sin(q) * r + y - foot(b)), 0.016, 0.016, IRON); } };
    for (let b = -w + 0.16; b < w; b += 0.216) ring(b, 0.935, 0.045), ring(b, 1.965, 0.052);
    for (const b of [-0.3, 0.3, -0.62, 0.62]) ring(b, high(b) - 0.2, 0.1);
    block(0, 0.03, 1.02, 0.2, 0.16, 0.05, IRON, 1.1, y);
    // the drive behind them
    for (let i = 0; i < 9; i++) piece(S, [[-1.7, -0.3 - i * 1.6], [1.7, -0.3 - i * 1.6], [1.7, -1.9 - i * 1.6], [-1.7, -1.9 - i * 1.6]].map(([b, a]) => P(b, a, 0.05)), [0, 1, 0], EARTH, 0.95 + mix(i, 4) / 40);
  }
  yield;

  // ---- the pavement goes right up to the wall, and two yellow lines run along the kerb
  const mid = b => { const [x, z] = roadside(b, 0); let best = 99; for (const [p, q, u, v] of road) { const dx = u - p, dz = v - q, t = Math.min(1, Math.max(0, ((x - p) * dx + (z - q) * dz) / (dx * dx + dz * dz))); best = Math.min(best, Math.hypot(x - p - dx * t, z - q - dz * t)); } return best; }, road = [];
  let half = 3.75;
  for (let r = 0; r < C.roadLen.length; r++) if (C.names[C.roadName[r]] === 'Union Road' && (C.roadKind[r] & 31) === 5) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) road.push([0, 1, 2, 3].map(k => C.roadPts[i * 2 + k] / C.unit)), (half = C.roadWide[r] / 20);
  const side = (b, a, lift) => { const [x, z] = roadside(b, a); return [x, C.floor(x, z) + C.raise(x, z) * 1.2 + lift, z]; };
  for (let b = WEST, i = 0; b < EAST; b += 1.5, i++) {
    const q = Math.min(EAST, b + 1.5), [m, n] = [mid(b), mid(q)], edge = [m - half - 2.05, n - half - 2.05], k = 0.94 + mix(i * 5, 7) / 70;
    if (Math.max(...edge) > 0.2) for (let j = 0; j < 3; j++) piece(S, [[b, (edge[0] * j) / 3], [q, (edge[1] * j) / 3], [q, (edge[1] * (j + 1)) / 3], [b, (edge[0] * (j + 1)) / 3]].map(([b, a]) => side(b, Math.max(0.1, a), 0.13)), [0, 1, 0], PATCH, k);
    for (const o of [0.2, 0.42]) piece(S, [[b, m - half + o], [q, n - half + o], [q, n - half + o + 0.09], [b, m - half + o + 0.09]].map(([b, a]) => P(b, a, 0.17)), [0, 1, 0], YELLOW, 0.95);
  }
  yield;

  // ---- weeds at its foot, ivy over the top, and thick green behind
  for (let b = WEST + 0.5, i = 0; b < EAST; b += 0.9 + mix(i * 7, 10) / 9, i++) if (Math.abs(b) > GATEWAY && mix(i, 3)) { const [x, z] = roadside(b, 0.3 + mix(i, 4) / 20); tuft(x, z, 0.16 + mix(i * 3, 5) / 28, LEAF[i % 5]); }
  yield;
  for (let b = JOIN + 2, i = 0; b < EAST - 1; b += 0.42, i++) { // it hangs down in some places and not in others
    const k = Math.sin(b * 0.23) + Math.sin(b * 0.091 + 2) * 0.8 + Math.sin(b * 0.61) * 0.3;
    if (Math.abs(b) < GATEWAY + 1.6 || k < 0.1) continue;
    const down = Math.min(1.25, 0.15 + (k - 0.1) * 0.85);
    for (let h = TALL + 0.05; h > TALL - down - 0.1; h -= 0.3) { const [x, , z] = at(b + mix(i, 5) / 14, 0.2, 0); leafy(x, foot(b) + h - 0.3, z, 0.26 + mix(i + Math.round(h * 9), 4) / 40, 6, IVY[mix(i + Math.round(h * 7), 3)]); }
    if (i % 60 === 0) yield;
  }
  yield;
  for (let b = JOIN - 11, i = 0; b < EAST; b += 1.3, i++) {
    const gate = Math.abs(b) < 3.4, rows = gate ? [-14.5, -15.6] : [-1.15, -2.7];
    for (const [j, a] of rows.entries()) { const r = (j ? 1.35 : 0.95) + mix(i * 7 + j, 8) / 16, B = b + mix(i * 5 + j, 10) / 18, [x, y, z] = P(B, a - mix(i * 3, 6) / 9); leafy(x, y + (j ? 0.7 : 0.35) + mix(i * 11 + j, 9) / 14, z, r, j ? 11 : 9, LEAF[mix(i * 3 + j, 5)]); if (gate) leafy(x, y - 0.1, z, r, 9, LEAF[mix(i + j, 4)]); }
    if (i % 30 === 0) yield;
  }
  for (let a = -2.2, i = 0; a > -14; a -= 1.3, i++) for (const s of [1, -1]) { const [x, y, z] = P(s * (2.7 + mix(i + (s > 0 ? 3 : 0), 5) / 12), a); leafy(x, y - 0.1, z, 1.05, 14, LEAF[mix(i * 3 + s + 1, 5)]), leafy(x, y + 1.1, z, 1.1, 10, LEAF[mix(i + s + 1, 5)]); }
  yield;
}
