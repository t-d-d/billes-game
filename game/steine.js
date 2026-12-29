// The gardens from Old Steine up to St Peter's Church, made by looking at photographs, which are not used as pictures here: the Victoria
// Fountain of 1846 with its dolphins, the war memorial and its pool, the Mazda Fountain, the obelisk, the round-ended café, kiosks behind
// green boards, lamps, benches, flags, young trees in cages and strips of tall grasses. Where they stand comes from steinedata.js.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, paint } from './paint.js';
import { DETAIL } from './walls.js';
import { roadMaterial, solidMaterial, APRON } from './ground.js';
import { FOUNTAIN, MAZDA, OBELISK, MEMORIAL, COLUMNS, RAILS, FLAGS, BENCHES, PLAZA, by } from './steinedata.js';

const BRONZE = col('#39443f'), WATER = col('#8fb0ac'), DEEP = col('#3d5a52'), GREY = col('#bab6ab'), RIM = col('#c9bfa6'), ROCK = ['#8d7a62', '#7d6d5a', '#9a8a72', '#6f6353'].map(col), STONE = col('#f1ebdc'), PALE = col('#fbf7ec'), DRUM = col('#25282b'), STEP = col('#8b7766'), BUFF = col('#cdbc98'), CREAM = col('#fff1d0'), BLACK = col('#22262a'), GLASS = col('#3a4a55'), BULB = col('#f4e9c4'), RAIL = col('#2c5148'), BOARD = col('#96cf6e'), TEAL = col('#3c9c86'), WOOD = col('#7d6046'), WHITE = col('#eeeeea'), SOIL = col('#5b4c3b'), PAVING = col('#c0a68c'), SHRUB = col('#5c7a38');
const PIC = { grass: [0, 0, 128, 128], tall: [128, 0, 128, 128], bloom: [0, 128, 128, 128], union: [128, 128, 64, 40], blue: [192, 128, 64, 40], plume: [128, 192, 64, 64] };

// tufts of grass, some with seed heads, some with flowers, and two flags
const sheet = () => paint(256, 256, g => {
  g.clearRect(0, 0, 256, 256);
  let r = 9;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, blade = (x, y, h, lean, w, c) => { g.strokeStyle = c, g.lineWidth = w, g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x + lean * 0.3, y - h * 0.6, x + lean, y - h), g.stroke(); return [x + lean, y - h]; };
  for (const [X, Y, sort] of [[0, 0, 0], [128, 0, 1], [0, 128, 2]]) for (let i = 0; i < 74; i++) {
    const x = X + 34 + rnd() * 60, l = 70 + rnd() * 50, lean = (x - X - 64) * 0.7 + (rnd() - 0.5) * 26, k = rnd(), h = sort === 1 ? l : l * 0.8, [a, b] = blade(x, Y + 127, h, lean, 2.2, sort === 1 ? `rgb(${150 + k * 50} ${140 + k * 40} ${84 + k * 20})` : `rgb(${84 + k * 50} ${112 + k * 48} ${52 + k * 20})`);
    if (sort === 1 && i % 2) { g.fillStyle = '#c9b184', g.beginPath(), g.ellipse(a, b + 7, 3.4, 9, lean / 90, 0, 7), g.fill(); }
    if (sort === 2 && i % 3 === 0) { g.fillStyle = ['#a77fc4', '#e2d9e8', '#d9b43c', '#8f5fb0'][i % 4], g.beginPath(), g.arc(a, b + 4, 5.5, 0, 7), g.fill(); }
  }
  const box = (c, x, y, w, h) => { g.fillStyle = c, g.fillRect(x, y, w, h); }, cross = (c, w) => { g.strokeStyle = c, g.lineWidth = w, g.beginPath(), g.moveTo(128, 128), g.lineTo(192, 168), g.moveTo(192, 128), g.lineTo(128, 168), g.stroke(); };
  g.save(), g.beginPath(), g.rect(128, 128, 64, 40), g.clip(), box('#23366e', 128, 128, 64, 40), cross('#f0f0f0', 8), cross('#b8283a', 3), g.restore();
  box('#f0f0f0', 153, 128, 14, 40), box('#f0f0f0', 128, 141, 64, 14), box('#b8283a', 156, 128, 8, 40), box('#b8283a', 128, 144, 64, 8);
  box('#28407c', 192, 128, 64, 40), box('#d9b23c', 192, 142, 64, 12);
});

export function gardens(C, scene) {
  const parts = [], start = () => ({ S: new Pen(false), F: new Pen(true), R: new Pen(true, true) });
  let S, F, R;
  const fl = (x, z) => C.floor(x, z), part = f => { ({ S, F, R } = start()), f(), parts.push([S, F, R]); };
  const turned = (x, y, z, line, color, n = 16, turn = 0, k = 1) => { for (let i = 0; i + 1 < line.length; i++) for (let a = 0; a < n; a++) { const [u, v] = [a, a + 1].map(j => ((j + turn) / n) * 6.28319), p = (w, [r, h]) => [x + Math.cos(w) * r, y + h, z + Math.sin(w) * r], q = [p(v, line[i]), p(u, line[i]), p(u, line[i + 1]), p(v, line[i + 1])]; if (line[i][0] < 0.01) S.tri(q[0], q[2], q[3], color, k); else if (line[i + 1][0] < 0.01) S.tri(q[0], q[1], q[2], color, k); else S.quad(...q, color, k); } };
  // a bent round bar through these points, each with its own thickness
  const bent = (P, r, color, n = 6) => { const ring = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = [0, 1, 2].map(j => b[j] - a[j]), l = Math.hypot(...d) || 1, e = d.map(v => v / l), s = Math.hypot(e[0], e[2]) > 0.05 ? [-e[2], 0, e[0]].map(v => v / Math.hypot(e[0], e[2])) : [1, 0, 0], t = [e[1] * s[2] - e[2] * s[1], e[2] * s[0] - e[0] * s[2], e[0] * s[1] - e[1] * s[0]]; return [...Array(n + 1).keys()].map(k => { const w = (k / n) * 6.28319, c = Math.cos(w) * r[i], q = Math.sin(w) * r[i]; return [0, 1, 2].map(j => p[j] + s[j] * c + t[j] * q); }); }); for (let i = 0; i + 1 < ring.length; i++) for (let k = 0; k < n; k++) S.quad(ring[i][k], ring[i][k + 1], ring[i + 1][k + 1], ring[i + 1][k], color); };
  const slab = (q, y0, y1, color, k = 1) => { q.forEach((a, i) => { const b = q[(i + 1) % q.length]; S.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color, k); }); for (let i = 1; i + 1 < q.length; i++) S.tri(...[0, i, i + 1].map(j => [q[j][0], y1, q[j][1]]), color, k); };
  const oblong = (x, z, w, d, a) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([p, q]) => [x + (Math.cos(a) * p + Math.sin(a) * q) / 2, z + (-Math.sin(a) * p + Math.cos(a) * q) / 2]);
  const card = (pic, x, y, z, w, h, a, k = 1) => { const [u, v, p, q] = PIC[pic], dx = (Math.cos(a) * w) / 2, dz = (Math.sin(a) * w) / 2; for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) F.v(x + dx * s, y + h * t, z + dz * s, 0, 1, 0, [255, 255, 255], k, (u + (p * (s + 1)) / 2) / 256, 1 - (v + q * (1 - t)) / 256); };
  const lamp = ([x, z]) => { const y = fl(x, z); turned(x, y, z, [[0.2, -0.1], [0.2, 0.5], [0.12, 0.7], [0.07, 0.9], [0.05, 3.3], [0.13, 3.4], [0.05, 3.5]], BLACK, 7), turned(x, y + 3.5, z, [[0.13, 0], [0.24, 0.5]], BULB, 6), turned(x, y + 4, z, [[0.28, 0], [0.12, 0.2], [0.03, 0.42], [0, 0.44]], BLACK, 6), S.box(x, y + 3.1, z, 0.7, 0.04, 0.04, BLACK); };
  const bench = ([x, z, a]) => { const y = fl(x, z), n = [Math.sin(a), Math.cos(a)]; for (let k = 0; k < 4; k++) slab(oblong(x + n[0] * (k * 0.12 - 0.2), z + n[1] * (k * 0.12 - 0.2), 1.6, 0.09, a), y + 0.42, y + 0.46, WOOD); for (let k = 0; k < 3; k++) slab(oblong(x + n[0] * (-0.28 - k * 0.03), z + n[1] * (-0.28 - k * 0.03), 1.6, 0.04, a), y + 0.55 + k * 0.13, y + 0.65 + k * 0.13, WOOD); for (const s of [-0.72, 0.72]) slab(oblong(x + Math.cos(a) * s, z - Math.sin(a) * s, 0.06, 0.55, a), y, y + 0.44, BLACK), slab(oblong(x + Math.cos(a) * s - n[0] * 0.3, z - Math.sin(a) * s - n[1] * 0.3, 0.06, 0.06, a), y, y + 0.95, BLACK); };
  // iron railings with bows along the top
  const hoops = r => { for (let i = 0; i + 1 < r.length; i++) { const [a, b] = [r[i], r[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.32), at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], bar = (s, t, h, w) => { const p = at(s), q = at(t), y = fl(...p) + h, v = fl(...q) + h; S.quad([p[0], y, p[1]], [q[0], v, q[1]], [q[0], v + w, q[1]], [p[0], y + w, p[1]], RAIL); }; for (let k = 0; k < Math.ceil(l / 4); k++) { const m = Math.ceil(l / 4); bar(k / m, (k + 1) / m, 0.16, 0.05), bar(k / m, (k + 1) / m, 0.78, 0.05); } for (let k = 0; k <= n; k++) { const [x, z] = at(k / n), y = fl(x, z), t = k % 8 === 0; t ? S.box(x, y, z, 0.07, 1.08, 0.07, RAIL) : bar(k / n - 0.012 / l, k / n + 0.012 / l, 0.1, 0.82); if (k < n) { const p = at((k + 0.5) / n), q = at((k + 1) / n), y0 = fl(x, z) + 0.9; S.tri([x, y0, z], [q[0], y0, q[1]], [p[0], y0 + 0.13, p[1]], RAIL), S.tri([x + (p[0] - x) * 0.25, y0, z + (p[1] - z) * 0.25], [q[0] + (p[0] - q[0]) * 0.25, y0, q[1] + (p[1] - q[1]) * 0.25], [p[0], y0 + 0.09, p[1]], RAIL); } } } };

  part(() => {
    { // the Victoria Fountain: a wide low pool, a heap of old stones, three dolphins, and two iron dishes one over the other
      const [x, z] = FOUNTAIN.at, y = fl(x, z), r = FOUNTAIN.pool;
      turned(x, y, z, [[r + 0.55, -0.3], [r + 0.5, 0.12], [r + 0.2, 0.14], [r + 0.12, 0.62], [r + 0.22, 0.66], [r + 0.22, 0.8], [r - 0.32, 0.8], [r - 0.32, 0.4]], GREY, 40), turned(x, y, z, [[r + 0.24, 0.68], [r + 0.24, 0.81], [r - 0.34, 0.815]], RIM, 40), turned(x, y, z, [[r - 0.3, 0.5], [0, 0.5]], WATER, 40);
      for (let i = 0; i < 46; i++) { const a = i * 2.4, o = 0.4 + Math.sqrt(i / 46) * 3.6, h = 0.35 + (1 - o / 4) * 1.3, s = 0.55 + ((i * 37) % 11) / 20, X = x + Math.cos(a) * o, Z = z + Math.sin(a) * o, c = ROCK[i % 4]; turned(X, y + h - 0.5, Z, [[s, 0], [s * 0.95, s * 0.5], [s * 0.5, s * 0.95], [0, s * 1.02]], c, 5, (i % 5) / 5); }
      for (let i = 0; i < 3; i++) { const w = i * 2.0944 + 0.4, p = (o, h, t = 0) => [x + Math.cos(w + t) * o, y + h, z + Math.sin(w + t) * o]; bent([p(2.15, 1.55), p(1.85, 1.75), p(1.35, 1.6, 0.1), p(0.85, 1.95, 0.35), p(0.62, 2.7, 0.9), p(0.7, 3.3, 1.5), p(1.05, 3.75, 1.9)], [0.12, 0.34, 0.42, 0.36, 0.25, 0.15, 0.06], BRONZE, 7); for (const s of [-0.28, 0.28]) S.tri(p(0.8, 3.45, 1.7), p(1.25, 3.95, 1.9 + s), p(1.05, 3.6, 1.9 + s * 2), BRONZE), S.tri(p(1.5, 1.95), p(1.2, 2.45, 0.1), p(1, 1.95, 0.25), BRONZE); }
      turned(x, y, z, [[0.45, 1.2], [0.3, 2], [0.26, 3.4], [0.5, 3.7], [1.6, 3.95], [2.2, 4.3], [2.3, 4.5], [2.15, 4.52], [1.5, 4.32], [0.5, 4.3]], BRONZE, 24), turned(x, y, z, [[2.1, 4.44], [0.3, 4.44]], WATER, 24);
      turned(x, y, z, [[0.5, 4.4], [0.55, 4.7], [0.24, 4.95], [0.2, 5.7], [0.36, 5.9], [0.2, 6.1], [0.4, 6.35], [1.2, 6.55], [1.65, 6.85], [1.72, 7], [1.6, 7.02], [0.9, 6.9], [0.3, 6.9]], BRONZE, 20), turned(x, y, z, [[1.56, 6.96], [0.2, 6.96]], WATER, 20);
      turned(x, y, z, [[0.3, 6.95], [0.34, 7.25], [0.14, 7.5], [0.12, 8.2], [0.34, 8.45], [0.42, 8.75], [0.2, 8.95], [0.1, 9.3], [0.16, 9.5], [0, 9.75]], BRONZE, 12);
      for (let i = 0; i < 12; i++) { const w = (i / 12) * 6.283; turned(x + Math.cos(w) * 2.2, y + 4.28, z + Math.sin(w) * 2.2, [[0, 0], [0.12, 0.1], [0.1, 0.24], [0, 0.3]], BRONZE, 5); }
    }
    { // the war memorial: columns on three sides of a paved floor, a tall middle with an urn, and a raised pool in front
      const y = fl(...MEMORIAL.at), bar = (t0, s0, t1, s1, a, b, c, k) => slab([by(t0, s0), by(t1, s0), by(t1, s1), by(t0, s1)], y + a, y + b, c, k), [p0, p1, pw] = MEMORIAL.pool;
      bar(-5.8, -0.8, 5.8, 6.2, -0.4, 0.14, STONE, 0.9);
      for (const [t, s] of COLUMNS) bar(t - 0.32, s - 0.32, t + 0.32, s + 0.32, 0.1, 0.4, PALE), bar(t - 0.23, s - 0.23, t + 0.23, s + 0.23, 0.4, 2.8, PALE), bar(t - 0.31, s - 0.31, t + 0.31, s + 0.31, 2.8, 2.98, PALE);
      for (const e of [-1, 1]) bar(e * 5.1 - 0.42, -0.42, e * 5.1 + 0.42, 5.75, 2.98, 3.42, STONE), bar(e * 5.1 - 0.54, -0.54, e * 5.1 + 0.54, 5.87, 3.42, 3.58, PALE), bar(e * 2.05, -0.42, e * 5.5, 0.42, 2.98, 3.42, STONE), bar(e * 2.05, -0.54, e * 5.6, 0.54, 3.42, 3.58, PALE);
      bar(-1.85, -0.75, 1.85, 0.75, 0.1, 0.5, PALE), bar(-1.65, -0.6, 1.65, 0.6, 0.5, 4.1, STONE), bar(-1.85, -0.78, 1.85, 0.78, 4.1, 4.32, PALE), bar(-1.2, -0.5, 1.2, 0.5, 4.32, 4.75, PALE);
      { const v = by(0, 0); turned(v[0], y + 4.75, v[1], [[0.3, 0], [0.2, 0.15], [0.5, 0.42], [0.55, 0.62], [0.3, 0.8], [0.12, 0.95], [0, 1.1]], STONE, 12); }
      for (let i = 0; i < 9; i++) bar(-1.1 + (i % 2) * 0.12, 0.6, 1.1 - (i % 3) * 0.12, 0.615, 1.4 + i * 0.24, 1.47 + i * 0.24, GREY, 0.75);
      bar(-1.3, 0.6, 1.3, 0.61, 1.2, 3.8, PALE);
      for (const [t0, s0, t1, s1] of [[-pw - 0.25, p0 - 0.25, pw + 0.25, p0 + 0.3], [-pw - 0.25, p1 - 0.3, pw + 0.25, p1 + 0.25], [-pw - 0.25, p0, -pw + 0.3, p1], [pw - 0.3, p0, pw + 0.25, p1]]) bar(t0, s0, t1, s1, -0.3, 0.62, STONE), bar(t0 - 0.06, s0 - 0.06, t1 + 0.06, s1 + 0.06, 0.62, 0.74, PALE);
      bar(-pw + 0.2, p0 + 0.2, pw - 0.2, p1 - 0.2, 0.1, 0.5, WATER), bar(-0.9, p0 + 4.6, 0.9, p0 + 6.4, 0.3, 0.8, STONE);
      for (const e of [-1, 1]) for (let s = p0 + 1.4; s < p1 - 1; s += 2.4) bar(e * (pw + 0.3) - 0.05, s - 0.7, e * (pw + 0.3) + 0.05, s + 0.7, 0.12, 0.52, BRONZE);
      RAILS.forEach(hoops);
      FLAGS.forEach(([X, Z], i) => { const h = fl(X, Z); turned(X, h, Z, [[0.07, -0.1], [0.05, 7.4], [0.1, 7.5], [0, 7.62]], WHITE, 6), card(i % 2 ? 'blue' : 'union', X + 0.62, h + 6.4, Z + 0.35, 1.45, 0.92, 0.5); });
    }
    { // the café with round ends: cream walls, a flat roof that hangs over, wide windows at the ends and doors in the middle of its west side
      const q = C.steine.cafe, n = q.length, m = q.reduce((a, v) => [a[0] + v[0] / n, a[1] + v[1] / n], [0, 0]), y = Math.max(...q.map(v => fl(...v))) + 0.05, wide = q.map(([X, Z]) => { const l = Math.hypot(X - m[0], Z - m[1]); return [m[0] + (X - m[0]) * (1 + 0.7 / l), m[1] + (Z - m[1]) * (1 + 0.7 / l)]; });
      if (n) {
        slab(q, y - 0.7, y + 2.9, CREAM), slab(wide, y + 2.86, y + 3.12, PALE), S.box(m[0] + 0.6, y + 3.1, m[1] - 1, 1.2, 0.5, 1.6, GREY);
        q.forEach((a, i) => {
          const b = q[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let o = [d[1], -d[0]]; if (o[0] * (c[0] - m[0]) + o[1] * (c[1] - m[1]) < 0) o = o.map(v => -v);
          const pane = (s, t, h0, h1, e, color) => S.quad(...[[s, h0], [t, h0], [t, h1], [s, h1]].map(([v, h]) => [a[0] + d[0] * v + o[0] * e, y + h, a[1] + d[1] * v + o[1] * e]), color);
          if (l < 1 || Math.abs((c[0] - m[0]) * 0.545 - (c[1] - m[1]) * 0.838) > 4 || l < 2.4) { if (l > 0.9) pane(0.06, l - 0.06, 0.95, 2.35, 0.03, WHITE), pane(0.14, l - 0.14, 1.03, 2.27, 0.05, GLASS); return; }
          for (const [s, w, h0, h1, c1, c2] of [[0.8, 1.3, 1.1, 2.3, WHITE, GLASS], [l / 2 - 0.9, 0.95, 0.05, 2.25, WHITE, GLASS], [l / 2 + 0.5, 0.95, 0.05, 2.25, WHITE, TEAL], [l - 1.4, 1.2, 1.1, 2.3, WHITE, GLASS]]) if (s - w / 2 > 0.1 && s + w / 2 < l - 0.1) pane(s - w / 2, s + w / 2, h0, h1, 0.03, c1), pane(s - w / 2 + 0.09, s + w / 2 - 0.09, h0 + 0.09, h1 - 0.09, 0.05, c2);
        });
      }
      for (const k of C.steine.kiosks || []) { const h = Math.max(...k.map(v => fl(...v))), c = k.reduce((a, v) => [a[0] + v[0] / k.length, a[1] + v[1] / k.length], [0, 0]); slab(k, h - 0.6, h + 2.5, BOARD), slab(k.map(v => [c[0] + (v[0] - c[0]) * 1.06, c[1] + (v[1] - c[1]) * 1.06]), h + 2.5, h + 2.72, CREAM); }
    }
    for (const [x, z] of C.steine.caged) { const y = fl(x, z); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; S.box(x + Math.cos(a) * 0.36, y, z + Math.sin(a) * 0.36, 0.035, 1.75, 0.035, BLACK); } for (const h of [0.5, 1.1, 1.72]) turned(x, y + h, z, [[0.37, 0], [0.37, 0.05]], BLACK, 12); }
    BENCHES.forEach(bench), C.steine.lamps.filter(q => q[1] > 900).forEach(lamp);
    // buff paving, cut small so that it lies on the slope
    const lay = (a, b, c, deep) => { const e = [[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1])), i = e.indexOf(Math.max(...e)); if (e[i] > 5 && deep) { const [p, q, r] = [[a, b, c], [b, c, a], [c, a, b]][i], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; lay(p, m, r, deep - 1), lay(m, q, r, deep - 1); return; } const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0; for (const v of up ? [a, b, c] : [a, c, b]) { const s = (v[0] - 1401) * 0.83 + (v[1] - 1032) * 0.56, t = 100 - (v[0] - 1401) * 0.56 + (v[1] - 1032) * 0.83; (R.tag = [APRON, 128 + s * 7, 0, t / 0.75]), R.v(v[0], fl(...v) + 0.04, v[1], 0, 1, 0, PAVING, 1, v[0] / 6, v[1] / 6); } };
    for (const t of THREE.ShapeUtils.triangulateShape(PLAZA.map(v => new THREE.Vector2(...v)), [])) lay(...t.map(k => PLAZA[k]), 9);
  });

  part(() => {
    // the Mazda Fountain: a black eight-sided drum under a wide lid, in a pool with steps going down to it
    const [x, z] = MAZDA.at, y = fl(x, z), r = MAZDA.rim;
    turned(x, y, z, [[r + 0.5, -0.3], [r + 0.45, 0.42], [r - 0.35, 0.44], [r - 0.35, 0.32], [r - 0.85, 0.32], [r - 0.85, 0.2], [r - 1.35, 0.2], [r - 1.35, 0.1]], STEP, 8, 0.5), turned(x, y, z, [[r - 1.2, 0.12], [0, 0.12]], DEEP, 8, 0.5);
    turned(x, y, z, [[2.75, 0.05], [2.75, 0.32], [2.3, 0.34], [2.25, 2]], DRUM, 8, 0.5), turned(x, y, z, [[2.8, 0.05], [2.8, 0.3], [2.35, 0.32]], PALE, 8, 0.5), turned(x, y, z, [[2.3, 1.9], [2.95, 2], [2.95, 2.2], [2.4, 2.24], [2.3, 2.12], [0, 2.12]], GREY, 8, 0.5), turned(x, y, z, [[2.3, 2.16], [0, 2.16]], WATER, 8, 0.5);
    C.steine.tufts.forEach(([X, Z, h], i) => { const g = fl(X, Z) - 0.06, s = 0.75 + h * 0.6, k = 0.82 + h * 0.25, pic = i % 7 === 0 || i % 7 === 3 ? 'bloom' : i % 3 ? 'grass' : 'tall'; card(pic, X, g, Z, s * 1.15, s * (pic === 'tall' ? 1.25 : 0.95), h * 3.1, k), card(pic, X, g, Z, s * 1.15, s * (pic === 'tall' ? 1.25 : 0.95), h * 3.1 + 1.57, k); });
    C.steine.lamps.filter(q => q[1] < 900).forEach(lamp);
  });

  part(() => {
    // the obelisk on the lawn in front of the church, with basins on its foot, in a round stone planter
    const [x, z] = OBELISK.at, y = fl(x, z), r = OBELISK.ring;
    turned(x, y, z, [[r + 0.1, -0.3], [r + 0.02, 0.62], [r + 0.14, 0.66], [r + 0.14, 0.82], [r - 0.4, 0.82], [r - 0.4, 0.55]], GREY, 24), turned(x, y, z, [[r - 0.3, 0.6], [0, 0.66]], SOIL, 24);
    for (const a of [0.8, 3.94]) for (const [o, h] of [[r + 0.75, 0.2], [r + 0.45, 0.4]]) { const q = [...Array(7).keys()].map(k => [x + Math.cos(a + (k - 3) * 0.12) * (o + 0.35 * Math.cos((k - 3) * 0.5)), z + Math.sin(a + (k - 3) * 0.12) * (o + 0.35 * Math.cos((k - 3) * 0.5))]); slab([...q, [x + Math.cos(a + 0.36) * r, z + Math.sin(a + 0.36) * r], [x + Math.cos(a - 0.36) * r, z + Math.sin(a - 0.36) * r]], y - 0.2, y + h, GREY); }
    const block = (w0, w1, h0, h1, c) => turned(x, y, z, [[w0 * 0.7071, h0], [w1 * 0.7071, h1], [0, h1]], c, 4, 0.5);
    block(2, 2, 0.5, 1.1, BUFF), block(1.7, 1.5, 1.1, 1.3, BUFF), block(1.35, 1.2, 1.3, 3, BUFF), block(1.55, 1.6, 3, 3.22, BUFF), block(1.15, 0.95, 3.22, 3.6, BUFF), block(0.86, 0.46, 3.6, 8.5, BUFF), block(0.46, 0.02, 8.5, 9, BUFF);
    for (let i = 0; i < 4; i++) { const w = i * 1.5708; turned(x + Math.cos(w) * 1.05, y + 1.3, z + Math.sin(w) * 1.05, [[0.12, 0], [0.16, 0.5], [0.5, 0.75], [0.54, 0.88], [0.44, 0.88], [0, 0.72]], BUFF, 10); }
    for (let i = 0; i < 44; i++) { const w = i * 2.4, o = 1.5 + ((i * 29) % 17) / 10.5, h = ((i * 53) % 31) / 31, s = 0.55 + h * 0.5; for (const t of [0, 1.57]) card(i % 4 ? 'grass' : 'bloom', x + Math.cos(w) * o, y + 0.58, z + Math.sin(w) * o, s * 1.2, s, h * 3 + t, 0.9); }
  });

  const pic = sheet();
  const solid = solidMaterial(DETAIL.value), leaf = new THREE.MeshLambertMaterial({ map: pic, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide }), road = roadMaterial(), group = parts.map(P => { const g = new THREE.Group(); P.forEach((p, i) => { const m = p.mesh([solid, leaf, road][i]); if (m) (m.castShadow = i < 2), (m.receiveShadow = true), g.add(m), g.userData.at ??= m.geometry.boundingSphere.center; }); scene.add(g); return g; });
  solid.side = THREE.DoubleSide;
  // both sides of a leaf are lit from above
  leaf.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;'));
  // water from the top of the Mazda Fountain, and from the lips of both dishes of the old one
  const drops = new Pen(false), jet = (P, r) => { S = drops, bent(P, r, [235, 244, 248], 4); };
  { const [x, z] = MAZDA.at, y = fl(x, z) + 2.15; for (let i = 0; i < 9; i++) { const w = (i / 8) * 6.283, o = i < 8 ? 1.5 : 0, h = i < 8 ? 1.7 : 3.4, p = t => [x + Math.cos(w) * o * (0.25 + t * 0.85), y + h * 4 * t * (1 - t) * (i < 8 ? 1 : 1), z + Math.sin(w) * o * (0.25 + t * 0.85)]; jet(i < 8 ? [0, 0.2, 0.4, 0.6, 0.8, 1].map(p) : [[x, y, z], [x, y + 1.6, z], [x, y + 2.9, z]], i < 8 ? [0.03, 0.05, 0.08, 0.1, 0.1, 0.12] : [0.05, 0.13, 0.03]); } }
  { const [x, z] = FOUNTAIN.at, y = fl(x, z); for (const [o, a, b, n] of [[2.28, 4.45, 0.5, 14], [1.7, 6.95, 4.5, 10]]) for (let i = 0; i < n; i++) { const w = (i / n) * 6.283, p = t => [x + Math.cos(w) * (o + t * 0.35), y + a - (a - b) * t * t, z + Math.sin(w) * (o + t * 0.35)]; jet([0, 0.35, 0.7, 1].map(p), [0.02, 0.035, 0.05, 0.07]); } }
  const spray = drops.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }));
  scene.add(spray);
  return (t, x, z) => { for (const g of group) g.visible = Math.hypot(g.userData.at.x - x, g.userData.at.z - z) < 650; spray.visible = group[0].visible || group[1].visible; };
}
