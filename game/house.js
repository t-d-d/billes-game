// One building: its walls, and whatever makes its street look like Brighton: bow windows, balconies, bays, shop fronts, chimneys and roofs.
import * as THREE from 'three';
import { col, cols, mix } from './paint.js';
import { STYLE, CELL, PLAIN, SHOP, SINGLE } from './walls.js';
import { hash } from './signs.js';

const WALLS = {
  regency: cols('#efe6cf', '#f2ead6', '#eadfc3', '#f3eee0', '#f0e3c2', '#f1ece2'),
  cream: cols('#e9dfc8', '#efe8d8', '#e3d6b8', '#f0ece2', '#dccfae', '#e8e0cf'),
  // the painted streets of Hanover, the North Laine and Kemptown
  terrace: cols('#f0eee6', '#8fc1cf', '#f2c6c0', '#f3de94', '#a9cfae', '#efe6d2', '#c9b3da', '#6fa6bf', '#f0a98f', '#ffffff', '#e8dcc0', '#7fb8a4', '#e58b86', '#dfe8ea', '#f2ead6'),
  brick: cols('#92604e', '#865546', '#9a6a55', '#8b5d4a', '#a67c60'),
  suburb: cols('#eeeae0', '#e6dfd0', '#f3f0e9', '#986a56', '#e9e2d4', '#ddd3bf'),
  flats: cols('#d9d3c6', '#b98f73', '#e9e6de', '#c9b49a', '#dfdcd4'),
  works: cols('#aeb4b4', '#9aa6ac', '#b9ad9a'),
  shed: cols('#b9ab98', '#a4735c', '#cfc8ba'),
  hut: cols('#c8463a', '#2f7fae', '#e2b63a', '#3f9468', '#d9809b', '#f1ede2', '#7461a6', '#d8803a'),
  church: cols('#a89d88', '#8b8478', '#9a6a52'),
  metropole: cols('#ad5a3e'),
  pavilion: cols('#e6d7b4'),
  crescent: cols('#2b2a2c'), // black shiny tiles
};
const SLATE = cols('#5b5d63', '#676566', '#54575f', '#6e6660'), TILE = cols('#80503f', '#70493c', '#87584a', '#665650'), FLAT = cols('#8f8c86', '#a19d95', '#83858a'), LEAD = col('#8a8d90');
const BOARD = cols('#1d2a3a', '#23302a', '#3a1f22', '#26272b', '#2b2438');
const TRIM = col('#f1ece0'), IRON = col('#23272a'), COPPER = col('#5f8f86'), POT = col('#9c6a53'), BRICK = col('#7f5c4e');
const FLOOR = { regency: 3.5, crescent: 3.2, pavilion: 4.6, church: 1e9 };
const BOARDS = cols('#23272a', '#8f2f2a', '#c9972c', '#2f5a46'), LEAFY = col('#4c6a34'), CRATE = col('#8a6a45');
const AWNING = cols('#7d2c2c', '#24483f', '#23395a', '#d9cfb8', '#c08a2c');

// a wall from a to c, its outside to the right of someone looking from c to a
function face(W, ax, az, cx, cz, y0, y1, u0, u1, v0, v1, color, low = 0.8) {
  const dx = cx - ax, dz = cz - az, l = Math.hypot(dx, dz) || 1, x = dz / l, z = -dx / l;
  W.v(cx, y0, cz, x, 0, z, color, low, u0, v0), W.v(ax, y0, az, x, 0, z, color, low, u1, v0), W.v(ax, y1, az, x, 0, z, color, 1, u1, v1);
  W.v(cx, y0, cz, x, 0, z, color, low, u0, v0), W.v(ax, y1, az, x, 0, z, color, 1, u1, v1), W.v(cx, y1, cz, x, 0, z, color, 1, u0, v1);
}
// a shelf along a wall: a cornice, a balcony floor, a shop's fascia. t0 and t1 are how far along, o how far it stands out
function shelf(S, a, d, n, t0, t1, y, high, o, color) {
  const P = (t, e, h) => [a[0] + d[0] * t + n[0] * e, h, a[1] + d[1] * t + n[1] * e], q = [P(t0, 0, y), P(t1, 0, y), P(t1, o, y), P(t0, o, y)], r = q.map(v => [v[0], y + high, v[2]]);
  S.quad(q[2], q[3], r[3], r[2], color);
  S.quad(r[0], r[1], r[2], r[3], color);
  S.quad(q[3], q[2], q[1], q[0], color, 0.7);
  S.quad(q[3], q[0], r[0], r[3], color);
  S.quad(q[1], q[2], r[2], r[1], color);
}
// a rail with holes in it, from the balcony part of the picture
export function rail(F, ax, az, bx, bz, y0, y1, high, color, v0, v1, per) {
  const l = Math.hypot(bx - ax, bz - az), x = (bz - az) / (l || 1), z = -(bx - ax) / (l || 1), u = l / per;
  const p = [[ax, y0, az, 0, v0], [bx, y1, bz, u, v0], [bx, y1 + high, bz, u, v1], [ax, y0, az, 0, v0], [bx, y1 + high, bz, u, v1], [ax, y0 + high, az, 0, v1]];
  for (const q of p) F.v(q[0], q[1], q[2], x * 0.8, 0.6, z * 0.8, color, 1, q[3], q[4]);
}
const BALCONY = [0.012, 0.245];

// a thin round thing seen from outside, as two sides of it: pipes on walls
function pipe(S, x, z, d, n, y0, y1, r, color) {
  const P = (t, o, y) => [x + d[0] * t + n[0] * o, y, z + d[1] * t + n[1] * o];
  S.quad(P(0, 2 * r, y0), P(-r, 0, y0), P(-r, 0, y1), P(0, 2 * r, y1), color, 0.8);
  S.quad(P(r, 0, y0), P(0, 2 * r, y0), P(0, 2 * r, y1), P(r, 0, y1), color, 1.1);
}
// a flat strip seen from both sides
const strip = (S, a, b, w, c) => { const q = [a, b, [b[0] + w[0], b[1] + w[1], b[2] + w[2]], [a[0] + w[0], a[1] + w[1], a[2] + w[2]]]; S.quad(...q, c), S.quad(...q.reverse(), c); };
const DISH = col('#7b7f82'), STEEL = col('#8f9498'), PIPE = cols('#23272a', '#d9d6cc', '#3a3d40', '#6b5a4c'), ALARM = cols('#d8b32a', '#e8e8e4', '#2b57a0', '#b8322c');

// signs: the names on it, each [building, wall, how far along in hundredths, 0 for a shop's board or 1 for letters on the wall, name]
export function house({ W, S, F, T, letters }, { b, p, side, lo, hi, look, shop, tall, ground, signs = [] }) {
  const N = p.length, color = WALLS[look][mix(b * 31 + 7, WALLS[look].length)], seed = mix(b, 251), base = lo - 0.2, top = Math.max(lo + tall, hi + (look === 'hut' ? 1.7 : shop ? 3.4 : 1.8));
  let area = 0;
  const L = p.map((a, i) => { const q = p[(i + 1) % N]; area += (a[0] * q[1] - q[0] * a[1]) / 2; return Math.hypot(q[0] - a[0], q[1] - a[1]); });
  const each = FLOOR[look] || 2.95, floors = Math.max(1, Math.round((top - base) / each)), high = (top - base) / floors;
  const front = STYLE[look === 'cream' ? 'terrace' : look === 'crescent' || look === 'metropole' ? 'regency' : look] ?? STYLE.back;
  const single = look === 'hut' ? CELL.hut : look === 'church' ? CELL.church : look === 'shed' ? CELL.blank : null, all = look === 'flats' || look === 'works' || look === 'pavilion' || look === 'metropole';
  // the longest wall on a street: the front
  let main = -1;
  for (let i = 0; i < N; i++) if (side[i] === 1 && (main < 0 || L[i] > L[main])) main = i;
  for (let i = 0; i < N; i++) {
    if (side[i] === 2) continue; // next door's wall is right against it
    const a = p[i], q = p[(i + 1) % N], l = L[i], d = [(q[0] - a[0]) / l, (q[1] - a[1]) / l], n = [d[1], -d[0]], faces = side[i] === 1;
    const bays = l < 1.7 ? 0 : faces && shop && !single ? Math.max(1, Math.round(l / 6)) * 2 : Math.max(1, Math.round(l / (look === 'regency' ? 2.9 : look === 'flats' ? 4.2 : 3)));
    if (single) {
      W.tag = [...(look === 'hut' && i !== longest(L, 1) ? CELL.blank : single), seed, SINGLE];
      const u = look === 'church' ? Math.max(1, Math.round(l / 4)) : 1;
      face(W, ...a, ...q, base, top, 0, l < 1.4 && look !== 'hut' ? 0.02 : u, 0, look === 'church' ? Math.max(1, Math.round(tall / 9)) : 1, color);
      continue;
    }
    // On a hill the shops go up in steps, each with its floor at the pavement. from, to, floor, and where its upstairs begins
    const level = t => ground[i] + ((ground[(i + 1) % N] - ground[i]) * t) / l, steps = [], upTo = (t, f) => { const s = steps.find(s => t <= s[1]) || steps.at(-1), u = s ? s[3] : base + high; return u + ((top - u) * (f - 1)) / Math.max(1, floors - 1); };
    const mine = signs.filter(s => s[1] === i), boards = mine.filter(s => s[3] === 0).sort((s, t) => s[2] - t[2]);
    W.tag = [faces || all ? front : STYLE.back, floors, seed, PLAIN];
    if (!bays) W.tag = [...CELL.blank, seed, SINGLE];
    if (bays && faces && shop) {
      // the ground floor is shops, one beside the other: each has its own colours, which go with its name
      const ends = [0, ...boards.slice(1).map((s, k) => ((s[2] + boards[k][2]) / 200) * l), l];
      for (let k = 1; k < ends.length - 1; k++) ends[k] = Math.max(ends[k - 1] + 2.4, Math.min(ends[k], l - 2.4 * (ends.length - 1 - k)));
      for (let k = 0; k + 1 < ends.length; k++) {
        const [e, f] = [ends[k], ends[k + 1]], name = boards[k]?.[4], units = Math.max(1, Math.round((f - e) / 6)), P = t => [a[0] + d[0] * t, a[1] + d[1] * t], parts = Math.max(1, Math.min(Math.floor((f - e) / 4), Math.ceil(Math.abs(level(f) - level(e)) / 0.45)));
        let sign = null;
        for (let j = 0; j < parts; j++) {
          const g = e + ((f - e) * j) / parts, h = e + ((f - e) * (j + 1)) / parts, y = Math.max(level(g), level(h)) - 0.12, up = floors > 1 ? y + high : top, wide = Math.max(1, Math.round(units / parts));
          steps.push([g, h, y, up]);
          W.tag = [front, floors, name ? hash(name) % 251 : signs[0] ? hash(signs[0][4]) % 251 : seed, SHOP];
          face(W, ...P(g), ...P(h), y, up, 0, wide * 2, 0, 1, color);
          W.tag = [front, floors, seed, PLAIN];
          if (floors > 1) face(W, ...P(g), ...P(h), up, top, 0, Math.max(1, Math.round((h - g) / 3)), 1, floors, color, 0.9);
          W.tag = [...CELL.blank, seed, SINGLE];
          if (y > base) face(W, ...P(g), ...P(h), base, y, 0, 0.3, 0, 0.1, color, 0.7);
          if (j === parts >> 1) sign = [(g + h) / 2, y + (up - y) * 0.845, h - g, Math.min(0.34, (up - y) * 0.1)];
        }
        // read from outside, the wall runs from its far end to its near one
        if (name) letters.write(T, name, [a[0] + d[0] * sign[0] + n[0] * 0.05, sign[1], a[1] + d[1] * sign[0] + n[1] * 0.05], [-d[0], -d[1]], n, sign[3], sign[2] * 0.86, letters.color(name));
      }
    } else face(W, ...a, ...q, base, top, 0, bays, 0, floors, color);
    for (const s of mine) if (s[3] === 1 && bays) {
      // letters on a dark board, over the door
      const big = Math.min(0.42, l * 0.05 + 0.12), w = Math.min(l * 0.92, s[4].length * big * 0.78 + 0.7), grand = ['regency', 'crescent', 'metropole'].includes(look), t = l / 2, y = floors < 2 ? top - 0.55 : base + high + (grand ? 0.45 : look === 'flats' ? -0.02 : 0), out = grand ? 1.84 : look === 'flats' && floors > 3 ? 0.96 : 0.1; // on the front of the balcony, if there is one
      shelf(S, a, d, n, t - w / 2, t + w / 2, y - big * 0.95, big * 1.9, out, BOARD[hash(s[4]) % BOARD.length]);
      letters.write(T, s[4], [a[0] + d[0] * t + n[0] * (out + 0.03), y, a[1] + d[1] * t + n[1] * (out + 0.03)], [-d[0], -d[1]], n, big, w - 0.4, letters.color(s[4]));
    }
    if (l > 3 && look !== 'pavilion' && look !== 'church') {
      // what a wall gathers: a pipe down from the gutter, the gutter, a dish, an alarm
      const at = mix(b * 3 + i, 2) ? 0.16 : l - 0.16, c = PIPE[mix(b * 5, 4)], flat = look === 'regency' || look === 'flats' || look === 'crescent' || look === 'metropole';
      if (faces || mix(b + i, 2)) {
        pipe(S, a[0] + d[0] * at, a[1] + d[1] * at, d, n, base, top - (flat ? 0.7 : 0.1), 0.045, c);
        if (!faces && mix(b, 2)) pipe(S, a[0] + d[0] * (at < 1 ? at + 0.5 : at - 0.5), a[1] + d[1] * (at < 1 ? at + 0.5 : at - 0.5), d, n, base, base + high * 1.4, 0.055, c);
      }
      if (!flat && look !== 'works') {
        const P = (t, o, y) => [a[0] + d[0] * t + n[0] * o, y, a[1] + d[1] * t + n[1] * o];
        S.quad(P(l, 0.14, top - 0.1), P(0, 0.14, top - 0.1), P(0, 0.14, top + 0.02), P(l, 0.14, top + 0.02), c), S.quad(P(l, 0, top - 0.12), P(0, 0, top - 0.12), P(0, 0.14, top - 0.1), P(l, 0.14, top - 0.1), c, 0.6);
      }
      if (mix(b * 11 + i, 7) === 0 && !flat) { // a dish that looks up to the south
        const t = at < 1 ? 0.75 : l - 0.75, y = top - 0.75, m = [a[0] + d[0] * t + n[0] * 0.32, y, a[1] + d[1] * t + n[1] * 0.32], R = 0.3, A = [n[0] * 0.8 + d[0] * 0.5, n[1] * 0.8 + d[1] * 0.5], ring = q => { const u = Math.cos(q * 0.7854) * R, v = Math.sin(q * 0.7854) * R; return [m[0] - A[1] * u - A[0] * v * 0.35, m[1] + v, m[2] + A[0] * u - A[1] * v * 0.35]; };
        for (let q = 0; q < 8; q++) S.tri(ring(q + 1), ring(q), m, DISH), S.tri(ring(q), ring(q + 1), m, DISH, 0.6);
        strip(S, [m[0] - n[0] * 0.32, y - 0.1, m[2] - n[1] * 0.32], m, [0, 0.05, 0], STEEL);
        strip(S, [m[0], y - 0.2, m[2]], [m[0] + A[0] * 0.3, y + 0.02, m[2] + A[1] * 0.3], [0, 0.03, 0], STEEL);
      }
      if (faces && shop && mix(b * 17, 3) === 0) S.box(a[0] + d[0] * l * 0.8 + n[0] * 0.06, base + high * 1.32, a[1] + d[1] * l * 0.8 + n[1] * 0.06, 0.26, 0.34, 0.26, ALARM[mix(b, 4)]);
    }
    if (!faces || l < 3) continue;
    if (shop) {
      for (const [g, h, y, up] of steps) shelf(S, a, d, n, g, h, y + (up - y) * 0.98, 0.18, 0.35, TRIM);
      for (let t = 0.3, k = 0; t + 2.6 < l; t += 6, k++)
        if (mix(b + k * 7, 5) < 2) { // an awning, let down over the pavement
          const c = AWNING[mix(b + k, AWNING.length)], w = Math.min(4.6, l - t - 0.3), P = (s, o, y) => [a[0] + d[0] * s + n[0] * o, y, a[1] + d[1] * s + n[1] * o], [, , y0, up] = steps.find(s => t + w / 2 <= s[1]) || steps.at(-1), y = y0 + (up - y0) * 0.76;
          for (const f of [[P(t + w, 1.5, y - 0.55), P(t, 1.5, y - 0.55), P(t, 0.05, y), P(t + w, 0.05, y)], [P(t, 0.05, y), P(t, 1.5, y - 0.55), P(t + w, 1.5, y - 0.55), P(t + w, 0.05, y)], [P(t + w, 1.5, y - 0.8), P(t, 1.5, y - 0.8), P(t, 1.5, y - 0.55), P(t + w, 1.5, y - 0.55)]]) S.quad(...f, c);
        }
    }
    if (shop) for (let t = 1.1, k = 0; t < l - 0.8; t += 3.1, k++) {
      // what shops put outside: boards, tubs with plants, bins, crates
      const id = mix(b * 13 + k * 5, 9), P = o => [a[0] + d[0] * t + n[0] * o, level(t), a[1] + d[1] * t + n[1] * o], at = (o, w, h, z, c, up = 0) => { const q = P(o); S.box(q[0], q[1] + up, q[2], w, h, z, c); };
      if (id === 0) at(0.9, 0.5, 0.95, 0.5, BOARDS[mix(b + k, 4)]), at(0.9, 0.52, 0.06, 0.52, TRIM, 0.95);
      if (id === 1 || id === 2) at(0.45, 0.6, 0.45, 0.6, POT), at(0.45, 0.62, 0.65, 0.62, LEAFY, 0.42);
      if (id === 3) at(0.6, 0.5, 1.05, 0.5, IRON), at(0.6, 0.56, 0.1, 0.56, COPPER, 1.05);
      if (id === 4) at(0.5, 1, 0.35, 0.5, CRATE), at(0.5, 0.9, 0.12, 0.42, BOARDS[mix(b + k, 4)], 0.33);
    }
    const from = shop ? 1 : 0;
    if (look === 'regency' || look === 'crescent' || look === 'metropole') {
      shelf(S, a, d, n, 0, l, top - 0.75, 0.32, 0.5, look === 'crescent' ? TRIM : color === undefined ? TRIM : color);
      // bows, one to a house, all the way up
      const count = Math.max(1, Math.round(l / 6.4)), step = l / count, w = Math.min(3.9, step * 0.62), bow = l > 4.4 && floors > 2 && (look !== 'regency' || mix(b * 3 + 1, 5) < 4);
      if (bow)
        for (let k = 0; k < count; k++) {
          const m = step * (k + 0.5) + (step - w) * 0.18, y1 = base + high * (floors - 1), O = [0, 0.75, 1.02, 0.75, 0], pt = O.map((o, j) => { const t = m - w / 2 + w * [0, 0.2, 0.5, 0.8, 1][j]; return [a[0] + d[0] * t + n[0] * o, a[1] + d[1] * t + n[1] * o]; });
          W.tag = [...CELL.bow, seed, SINGLE];
          for (let j = 0; j < 4; j++) face(W, ...pt[j], ...pt[j + 1], base + from * high, y1, 0, 1, from, floors - 1, color);
          for (let j = 1; j < 3; j++) S.tri([pt[0][0], y1, pt[0][1]], [pt[4][0], y1, pt[4][1]], [pt[j][0], y1, pt[j][1]], LEAD), S.tri([pt[4][0], y1, pt[4][1]], [pt[j + 1][0], y1, pt[j + 1][1]], [pt[j][0], y1, pt[j][1]], LEAD);
        }
      // the first floor balcony, with a hood over some
      const y = base + high, o = bow ? 1.75 : 1.15, A = [a[0] + d[0] * 0.15, a[1] + d[1] * 0.15], B = [q[0] - d[0] * 0.15, q[1] - d[1] * 0.15], out = v => [v[0] + n[0] * o, v[1] + n[1] * o];
      shelf(S, a, d, n, 0.15, l - 0.15, y - 0.16, 0.16, o, TRIM);
      rail(F, ...out(A), ...out(B), y, y, 1.02, IRON, ...BALCONY, 3.2);
      rail(F, ...A, ...out(A), y, y, 1.02, IRON, ...BALCONY, 3.2), rail(F, ...B, ...out(B), y, y, 1.02, IRON, ...BALCONY, 3.2);
      if (floors > 2 && mix(b * 5, 3) === 0) {
        const P = (v, h) => [v[0], h, v[1]], y2 = y + high * 0.9, c = [COPPER, IRON, TRIM][mix(b * 11, 3)], f = [P(out(B), y2 - 0.3), P(out(A), y2 - 0.3), P(A, y2 + 0.15), P(B, y2 + 0.15)];
        S.quad(...f, c), S.quad(...f.reverse(), c, 0.6);
        for (let t = 0.2; t <= l; t += Math.max(2.8, (l - 0.4) / Math.max(1, Math.round(l / 3.2)))) S.box(a[0] + d[0] * t + n[0] * (o - 0.06), y, a[1] + d[1] * t + n[1] * (o - 0.06), 0.07, high * 0.8, 0.07, c);
      }
      if (look === 'metropole') for (let f = 2; f < floors - 1; f++) shelf(S, a, d, n, 0.15, l - 0.15, base + f * high - 0.12, 0.12, 0.9, TRIM), rail(F, ...[A, B].flatMap(v => [v[0] + n[0] * 0.9, v[1] + n[1] * 0.9]), base + f * high, base + f * high, 0.95, IRON, ...BALCONY, 3.2);
    } else if ((look === 'terrace' || look === 'cream' || look === 'brick' || look === 'suburb') && i === main && l < 40 && (!shop || floors > 1) && !mine.some(s => s[3] === 1)) {
      // bay windows, one to a house
      const count = Math.max(1, Math.round(l / 5.6)), step = l / count, w = Math.min(look === 'suburb' ? 3.1 : 2.7, step * 0.6), tallBay = mix(b * 3, 4) > 0 || look === 'suburb' ? Math.min(2, floors) : 1;
      if (l > 3.8 && mix(b * 7 + 2, 8) > 0 && tallBay > from)
        for (let k = 0; k < count; k++) {
          const m = step * (k + (seed % 2 ? 0.36 : 0.64)), y0 = shop ? upTo(m, 1) : base + from * high, y1 = (shop ? upTo(m, tallBay) : base + tallBay * high) - 0.1, o = 0.8, pt = [[0, 0], [0.24, o], [0.76, o], [1, 0]].map(([t, e]) => [a[0] + d[0] * (m - w / 2 + w * t) + n[0] * e, a[1] + d[1] * (m - w / 2 + w * t) + n[1] * e]);
          W.tag = [look === 'suburb' ? 4 : look === 'brick' ? 3 : 2, 6, seed, SINGLE];
          for (let j = 0; j < 3; j++) face(W, ...pt[j], ...pt[j + 1], y0, y1, j === 1 ? 0 : 0.2, j === 1 ? 1 : 0.8, from, tallBay, color);
          const e = pt.map(v => [v[0], y1, v[1]]), c = [a[0] + d[0] * m, y1 + 0.55, a[1] + d[1] * m], rc = look === 'suburb' ? TILE[0] : SLATE[0];
          for (let j = 0; j < 3; j++) S.tri(e[j + 1], e[j], c, rc);
        }
    } else if (look === 'flats' && floors > 3) for (let f = 1; f < floors; f += 1) if (mix(b, 2)) shelf(S, a, d, n, 0.4, l - 0.4, base + f * high - 0.1, 0.14, 0.9, TRIM);
  }
  roofs({ W, S }, { b, p, L, area, look, top, color, main, seed, N });
}
const longest = (L, short) => L.reduce((m, l, i) => (short ? l < L[m] : l > L[m]) ? i : m, 0);

function roofs({ W, S }, { b, p, L, area, look, top, color, main, seed, N }) {
  const pitched = ['terrace', 'cream', 'brick', 'suburb', 'hut', 'church', 'shed'].includes(look), tiles = look === 'suburb' || look === 'brick' ? TILE : SLATE, roof = pitched ? tiles[mix(b * 13 + 5, tiles.length)] : FLAT[mix(b, FLAT.length)];
  const slope = (...q) => { // a sloping side, with rows of tiles on it
    W.tag = [...CELL.tiles, seed, SINGLE];
    const u = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]) / 4, v = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1], q[2][2] - q[1][2]) / 4, a = q[0], c = q[1], e = q[2];
    const x = (c[1] - a[1]) * (e[2] - a[2]) - (c[2] - a[2]) * (e[1] - a[1]), y = (c[2] - a[2]) * (e[0] - a[0]) - (c[0] - a[0]) * (e[2] - a[2]), z = (c[0] - a[0]) * (e[1] - a[1]) - (c[1] - a[1]) * (e[0] - a[0]), l = Math.hypot(x, y, z) || 1, T = [[0, 0], [u, 0], [u, v], [0, v]];
    for (const i of [0, 1, 2, 0, 2, 3]) W.v(...q[i], x / l, y / l, z / l, roof, 1, ...T[i]);
  };
  const gable = (a, c, m) => {
    W.tag = [...(look === 'brick' ? CELL.brickwork : CELL.blank), seed, SINGLE];
    const x = c[2] - a[2], z = a[0] - c[0], l = -Math.hypot(x, z) || 1;
    for (const q of [a, c, m]) W.v(...q, x / l, 0, z / l, color, 1, 0.3, 0.3);
  };
  const flat = y => {
    const t = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), []);
    for (const [a, q, r] of t) {
      const f = (p[q][0] - p[a][0]) * (p[r][1] - p[a][1]) - (p[r][0] - p[a][0]) * (p[q][1] - p[a][1]) > 0;
      for (const i of f ? [a, r, q] : [a, q, r]) S.v(p[i][0], y, p[i][1], 0, 1, 0, FLAT[mix(b, FLAT.length)]);
    }
  };
  const chimney = (x, z, y) => {
    const c = look === 'regency' ? color : BRICK, k = mix(b * 7, 3) + 1;
    S.box(x, y - 1.6, z, 0.75, 2.75, 1.3, c);
    S.box(x, y + 1.15, z, 0.87, 0.12, 1.42, c, 0.85);
    for (let q = 0; q < k; q++) { // its pots
      const Z = z + (q - (k - 1) / 2) * 0.32, tall = 0.36 + mix(b + q, 3) * 0.1;
      for (let e = 0; e < 4; e++) { const [u, v] = [e, e + 1].map(o => [Math.cos(o * 1.5708 + 0.5), Math.sin(o * 1.5708 + 0.5)]), Y = y + 1.27; S.quad([x + v[0] * 0.13, Y, Z + v[1] * 0.13], [x + u[0] * 0.13, Y, Z + u[1] * 0.13], [x + u[0] * 0.1, Y + tall, Z + u[1] * 0.1], [x + v[0] * 0.1, Y + tall, Z + v[1] * 0.1], POT); }
    }
    if (mix(b * 19 + 3, 9) < 2) { // a television aerial, pointing at the mast on the hill
      const h = y + 3, e = 0.5 + mix(b, 10) / 20, ax = Math.cos(e), az = Math.sin(e), X = x + 0.42;
      strip(S, [X, y + 0.3, z], [X, h, z], [0.035, 0, 0], STEEL), strip(S, [X, y + 0.3, z], [X, h, z], [0, 0, 0.035], STEEL);
      strip(S, [X - ax * 0.35, h - 0.1, z - az * 0.35], [X + ax * 0.85, h - 0.1, z + az * 0.85], [0, 0.03, 0], STEEL);
      for (let q = 0; q < 5; q++) { const o = -0.3 + q * 0.26, w = 0.3 - q * 0.03, cx = X + ax * o, cz = z + az * o; strip(S, [cx - az * w, h - 0.08, cz + ax * w], [cx + az * w, h - 0.08, cz - ax * w], [0, 0.025, 0], STEEL); }
    }
  };
  const P = (q, y) => [q[0], y, q[1]];
  if (pitched && N === 4 && area < 900) {
    // terraces have the ridge along the street; anything else along its longer way
    const o = main >= 0 && look !== 'church' && L[main] > 3 ? main % 2 : L[0] + L[2] > L[1] + L[3] ? 0 : 1, at = i => p[(i + o) % 4], short = (L[(1 + o) % 4] + L[(3 + o) % 4]) / 2;
    const y = top + (look === 'church' ? Math.min(9, short * 0.75) : look === 'shed' ? short * 0.2 : Math.min(3.6, short * 0.36)), mid = (a, c) => [(a[0] + c[0]) / 2, y, (a[1] + c[1]) / 2];
    const A = P(at(0), top), B = P(at(1), top), D = P(at(2), top), E = P(at(3), top), m1 = mid(at(1), at(2)), m0 = mid(at(3), at(0));
    slope(B, A, m0, m1);
    slope(E, D, m1, m0);
    gable(D, B, m1);
    gable(A, E, m0);
    if (look !== 'hut' && look !== 'church' && look !== 'shed') chimney(m1[0] * 0.93 + m0[0] * 0.07, m1[2] * 0.93 + m0[2] * 0.07, y);
    if (look === 'church' && area > 160) { // a tower with a spire at one end
      const t = Math.min(6, short * 0.5), h = top + 7, c = m0, q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(v => [c[0] + (v[0] * t) / 2, h, c[2] + (v[1] * t) / 2]);
      S.box(c[0], top - 9, c[2], t, 16, t, color);
      for (let i = 0; i < 4; i++) S.tri(q[i], q[(i + 1) % 4], [c[0], h + t * 2.4, c[2]], SLATE[0]);
    }
    return;
  }
  flat(top);
  if (!pitched) {
    // what stands on flat roofs: a hut for the stairs or the lift, boxes that hum, and a low edge
    const big = longest(L), a = p[big], q = p[(big + 1) % N], mx = p.reduce((s, v) => s + v[0], 0) / N, mz = p.reduce((s, v) => s + v[1], 0) / N, dx = (q[0] - a[0]) / L[big], dz = (q[1] - a[1]) / L[big];
    if (area > 140 && look !== 'regency' && look !== 'crescent' && look !== 'pavilion') {
      S.box(mx, top, mz, 3.4, 2.5, 3, color, 0.85);
      for (let k = 0; k < 3; k++) S.box(mx + dx * (3.4 + k * 2.1) * (seed % 2 ? 1 : -1), top, mz + dz * (3.4 + k * 2.1) * (seed % 2 ? 1 : -1), 1.3, 0.9 + (k % 2) * 0.5, 1.1, LEAD, 0.8);
    }
    if (look === 'regency' || look === 'crescent') { const i = main < 0 ? 0 : main, a = p[i], q = p[(i + 1) % N], n = [(q[1] - a[1]) / L[i], -(q[0] - a[0]) / L[i]]; chimney(a[0] - n[0] * 4, a[1] - n[1] * 4, top + 0.6); }
    return;
  }
  // a house with an extension behind: a pitched roof over the part along the street
  const i = main < 0 ? longest(L) : main, a = p[i], q = p[(i + 1) % N], l = L[i];
  if (l < 3 || area < 30) return;
  const n = [-(q[1] - a[1]) / l, (q[0] - a[0]) / l], deep = Math.min(8.5, (0.85 * area) / l), y = top + Math.min(3.2, deep * 0.36), In = (v, d, h) => [v[0] + n[0] * d, h, v[1] + n[1] * d];
  const A = P(a, top), B = P(q, top), m0 = In(a, deep / 2, y), m1 = In(q, deep / 2, y), D = In(q, deep, top), E = In(a, deep, top);
  slope(B, A, m0, m1);
  slope(E, D, m1, m0);
  gable(D, B, m1);
  gable(A, E, m0);
  chimney(m1[0], m1[2], y);
}
