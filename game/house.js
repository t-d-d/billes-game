// One building: its walls, and whatever makes its street look like Brighton: bow windows, balconies, bays, shop fronts, chimneys and roofs.
import * as THREE from 'three';
import { col, cols, mix } from './paint.js';
import { STYLE, CELL, PLAIN, SHOP, SINGLE, PAINTED } from './walls.js';
import { hash } from './signs.js';
import { dress, SORT } from './shops.js';
import { extras } from './frontage.js';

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
const CHALK = col('#e9e4d6'), GLASS = col('#1d262d'), PANEL = col('#141c30'), LAMP = col('#2a2d30'), BRASS = col('#b9a26a'), FRUIT = cols('#b8322c', '#d98a1e', '#5f8a2c', '#d9b930', '#7a2f4a'), WOOD = col('#7a5538'), RIDGE = cols('#7d4635', '#5a5552', '#8a5540');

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

// a white column, eight sides, on a square foot and with a square top
function column(S, v, y0, y1, r, c) {
  const V = (i, k, y) => [v[0] + Math.cos(i * 0.7854) * k, y, v[1] + Math.sin(i * 0.7854) * k];
  for (let i = 0; i < 8; i++) S.quad(V(i + 1, r, y0), V(i, r, y0), V(i, r * 0.86, y1), V(i + 1, r * 0.86, y1), c, 0.86 + 0.14 * Math.abs(Math.sin(i * 0.7854 + 0.4)));
  S.box(v[0], y0, v[1], r * 2.4, 0.3, r * 2.4, c), S.box(v[0], y1 - 0.18, v[1], r * 2.5, 0.18, r * 2.5, c);
}
// a thin round thing seen from outside, as two sides of it: pipes on walls
function pipe(S, x, z, d, n, y0, y1, r, color) {
  const P = (t, o, y) => [x + d[0] * t + n[0] * o, y, z + d[1] * t + n[1] * o];
  S.quad(P(0, 2 * r, y0), P(-r, 0, y0), P(-r, 0, y1), P(0, 2 * r, y1), color, 0.8);
  S.quad(P(r, 0, y0), P(0, 2 * r, y0), P(0, 2 * r, y1), P(r, 0, y1), color, 1.1);
}
// a flat strip seen from both sides
const strip = (S, a, b, w, c) => { const q = [a, b, [b[0] + w[0], b[1] + w[1], b[2] + w[2]], [a[0] + w[0], a[1] + w[1], a[2] + w[2]]]; S.quad(...q, c), S.quad(...q.reverse(), c); };
const DISH = col('#7b7f82'), STEEL = col('#8f9498'), PIPE = cols('#23272a', '#d9d6cc', '#3a3d40', '#6b5a4c'), ALARM = cols('#d8b32a', '#e8e8e4', '#2b57a0', '#b8322c');

// signs: the names on it, each [building, wall, how far along in hundredths, 0 for a shop's board or 1 for letters on the wall, name,
// what it sells: a number from shops.js]
export function house({ W, S, F, T, letters, light }, { b, p, side, lo, hi, look, shop, tall, ground, signs = [], own = null, x = 0, z = 0 }) {
  if (own?.back) return setBack(arguments[0], arguments[1]);
  if (own?.parts) return parted(arguments[0], arguments[1]);
  const N = p.length, color = own ? paintOf(own.color) : WALLS[look][mix(b * 31 + 7, WALLS[look].length)], seed = mix(b, 251), ONE = own?.swept && look !== 'brick' ? PAINTED : SINGLE, BARE = look === 'brick' ? CELL.brickwork : CELL.blank;
  let area = 0;
  const L = p.map((a, i) => { const q = p[(i + 1) % N]; area += (a[0] * q[1] - q[0] * a[1]) / 2; return Math.hypot(q[0] - a[0], q[1] - a[1]); });
  // the longest wall on a street: the front. One from facing.js is the longest on the side of The Level
  const faced = i => { const q = p[(i + 1) % N], v = x > 1640 || z > 200 ? [-0.79, -0.61] : [0.99, -0.1]; return own.swept || ((q[1] - p[i][1]) * v[0] - (q[0] - p[i][0]) * v[1]) / (L[i] || 1) > 0.5; };
  let main = own?.main ?? -1;
  if (main < 0) for (let i = 0; i < N; i++) if (side[i] === 1 && (!own || faced(i)) && (main < 0 || L[i] > L[main])) main = i;
  // a front that a sweep has read stands on its own bit of pavement, however far the ground falls away behind it
  const foot = own?.swept && main >= 0 ? Math.min(ground[main], ground[(main + 1) % N]) - 0.05 : null, base = foot ?? lo - 0.2, top = foot !== null ? base + own.high : Math.max(lo + tall, hi + (look === 'hut' ? 1.7 : shop ? 3.4 : 1.8));
  const each = FLOOR[look] || 2.95, floors = own ? own.floors : Math.max(1, Math.round((top - base) / each)), high = own?.low && floors > 1 && !shop ? own.low : (top - base) / floors, ground0 = own?.low ?? high; // how high the ground floor is
  const front = STYLE[look === 'cream' ? 'terrace' : look === 'crescent' || look === 'metropole' ? 'regency' : look] ?? STYLE.back;
  const single = look === 'hut' ? CELL.hut : look === 'church' ? CELL.church : look === 'shed' ? CELL.blank : null, all = look === 'flats' || look === 'works' || look === 'pavilion' || look === 'metropole';
  for (let i = 0; i < N; i++) {
    if (side[i] === 2 && !own?.swept) continue; // next door's wall is right against it
    const a = p[i], q = p[(i + 1) % N], l = L[i], d = [(q[0] - a[0]) / l, (q[1] - a[1]) / l], n = [d[1], -d[0]], faces = side[i] === 1;
    // a building with more than one front on a street can have each of them written down
    const O = own && (i === main ? own : own.walls?.[i] ? { ...own, ...BARER, ...own.walls[i] } : null), store = shop && O?.store !== 0;
    const mineToo = own && faces, bays = mineToo && O && !store && O.cols !== undefined ? O.cols : l < 1.7 ? 0 : faces && store && !single ? Math.max(1, Math.round(l / 6)) * 2 : Math.max(1, Math.round(l / (look === 'regency' ? 2.9 : look === 'flats' ? 4.2 : 3)));
    if (own?.swept) {
      // down to the lowest ground, and the wall that stands against next door
      W.tag = [...BARE, seed, ONE];
      if (own.party.includes(i)) { face(W, ...a, ...q, lo - 0.2, top, 0, 1, 0, 1, color); continue; }
      if (lo < base) face(W, ...a, ...q, lo - 0.2, base, 0, 1, 0, 0.3, color, 0.7);
    }
    if (single) {
      W.tag = [...(look === 'hut' && i !== (own?.face ?? longest(L, 1)) ? CELL.blank : single), seed, SINGLE];
      const u = look === 'church' ? Math.max(1, Math.round(l / 4)) : 1;
      face(W, ...a, ...q, base, top, 0, l < 1.4 && look !== 'hut' ? 0.02 : u, 0, look === 'church' ? Math.max(1, Math.round(tall / 9)) : 1, own?.leaf && i === own.face ? paintOf(own.leaf) : color);
      continue;
    }
    // On a hill the shops go up in steps, each with its floor at the pavement. from, to, floor, and where its upstairs begins
    const level = t => ground[i] + ((ground[(i + 1) % N] - ground[i]) * t) / l, steps = [], upTo = (t, f) => { const s = steps.find(s => t <= s[1]) || steps.at(-1), u = s ? s[3] : base + ground0; return u + ((top - u) * (f - 1)) / Math.max(1, floors - 1); };
    const mine = signs.filter(s => s[1] === i), boards = mine.filter(s => s[3] === 0).sort((s, t) => s[2] - t[2]);
    W.tag = [faces || all ? front : STYLE.back, floors, seed, PLAIN];
    if (!bays || (own?.plain && !faces)) W.tag = own?.swept ? [...BARE, seed, ONE] : [...CELL.blank, seed, SINGLE];
    if (bays && faces && store) {
      // the ground floor is shops, one beside the other: each has its own colours, which go with its name
      const own = O ?? arguments[1].own, list = O?.shops;
      if (list) list.forEach((s, k) => (boards[k] = [b, i, 50, 0, s.name, s.sort])), (boards.length = list.length);
      const ends = list ? [0, ...list.map(s => (s.to ?? 1) * l)] : [0, ...boards.slice(1).map((s, k) => ((s[2] + boards[k][2]) / 200) * l), l];
      for (let k = 1; k < ends.length - 1; k++) ends[k] = Math.max(ends[k - 1] + 2.4, Math.min(ends[k], l - 2.4 * (ends.length - 1 - k)));
      for (let k = 0; k + 1 < ends.length; k++) {
        const [e, f] = [ends[k], ends[k + 1]], name = boards[k]?.[4], H = list?.[k] ?? own?.shop, D = H ? { ...dress(name, boards[k]?.[5], b * 3 + k), blade: false, lamps: false, ...H, paint: paintOf(H.paint), ...(H.board && { board: paintOf(H.board) }), ink: paintOf(H.ink ?? '#f4f3ee'), awning: Array.isArray(H.awning) ? H.awning : H.awning ? paintOf(H.awning) : null } : dress(name, boards[k]?.[5], b * 3 + k), units = Math.max(1, Math.round((f - e) / 6)), P = t => [a[0] + d[0] * t, a[1] + d[1] * t], parts = Math.max(1, Math.min(Math.floor((f - e) / 4), Math.ceil(Math.abs(level(f) - level(e)) / 0.45)));
        let sign = null;
        for (let j = 0; j < parts; j++) {
          const g = e + ((f - e) * j) / parts, h = e + ((f - e) * (j + 1)) / parts, y = Math.max(level(g), level(h)) - 0.12, up = floors > 1 ? y + ground0 : top, wide = Math.max(1, Math.round(units / parts));
          steps.push([g, h, y, up, D]);
          W.tag = [D.kind, D.front, D.seed, SHOP];
          face(W, ...P(g), ...P(h), y, up, 0, wide * 2, 0, 1, D.paint, 0.9);
          shopfront(W, S, a, d, n, g, h, y, up, D, j === 0, j === parts - 1, !!name);
          W.tag = O?.cols === 0 ? [...(own.swept ? BARE : CELL.blank), seed, ONE] : [front, floors, seed, PLAIN];
          if (floors > 1) face(W, ...P(g), ...P(h), up, top, 0, O?.cols ? Math.max(1, Math.round((O.cols * (h - g)) / l)) : Math.max(1, Math.round((h - g) / 3)), 1, floors, color, 0.9);
          W.tag = [...CELL.blank, seed, SINGLE];
          if (y > base) face(W, ...P(g), ...P(h), base, y, 0, 0.3, 0, 0.1, color, 0.7);
          if (j === parts >> 1) sign = [(g + h) / 2, y + (up - y) * 0.845, h - g, Math.min(0.34, (up - y) * 0.105)];
        }
        // read from outside, the wall runs from its far end to its near one
        if (name) letters.write(T, name, [a[0] + d[0] * sign[0] + n[0] * (BOARD_OUT + 0.02), sign[1], a[1] + d[1] * sign[0] + n[1] * (BOARD_OUT + 0.02)], [-d[0], -d[1]], n, sign[3], sign[2] * 0.84, D.ink);
        // a sign that hangs out over the pavement; a pub's has its name on it
        if (D.blade && floors > 1 && f - e > 3.4) {
          const pub = D.kind === SORT.pub, t = mix(D.seed, 2) ? e + 0.35 : f - 0.35, [w, h] = pub ? [0.95, 1.15] : [0.62, 0.62], up = steps.at(-1)[3] + (pub ? 0.5 : 0.12), Q = (o, y, s) => [a[0] + d[0] * (t + s * 0.035) + n[0] * o, y, a[1] + d[1] * (t + s * 0.035) + n[1] * o];
          for (const s of [1, -1]) {
            const q = [Q(0.2, up, s), Q(0.2 + w, up, s), Q(0.2 + w, up + h, s), Q(0.2, up + h, s)], i = [Q(0.25, up + 0.05, s * 1.3), Q(0.15 + w, up + 0.05, s * 1.3), Q(0.15 + w, up + h - 0.05, s * 1.3), Q(0.25, up + h - 0.05, s * 1.3)];
            S.quad(...(s < 0 ? q.reverse() : q), pub ? TRIM : D.ink), W.tag = [D.kind, D.front, D.seed, SHOP];
            { const N = [d[0] * s, d[1] * s], V = s < 0 ? i.reverse() : i; for (const j of [0, 1, 2, 0, 2, 3]) W.v(...V[j], N[0], 0, N[1], D.paint, 1, j === 1 || j === 2 ? 1 : 0, j > 1 ? 0.95 : 0.82); }
            if (name && pub) { const N = [d[0] * s, d[1] * s], m = Q(0.2 + w / 2, up + h / 2, s * 1.8); letters.write(T, name, m, [N[1], -N[0]], N, 0.2, w - 0.16, D.ink); }
          }
          strip(S, Q(0, up + h + 0.04, 0), Q(0.25 + w, up + h + 0.04, 0), [0, 0.045, 0], IRON);
        }
      }
    } else {
      if (own?.slim && faced(i) && l > 0.5 && l < 3) W.tag = [...CELL.bay, seed, SINGLE]; // the bay is in the outline itself
      const n1 = mineToo && (O ?? own).lower ? (O ?? own).lower[0] : 0, mid = base + (own?.low ?? high * n1), u0 = W.tag[3] >= SINGLE && l < 1.4 ? 0.2 : 0, u1 = u0 ? 0.8 : bays || 1;
      // where the doors have a place of their own the picture's ground floor, which has some too, is left out
      const up = mineToo && (own.doors || own.lower) && bays ? 1 : 0, over = n1 ? 0 : up, tag = W.tag;
      if (n1) (W.tag = own.bareLow ? [...CELL.blank, seed, ONE] : tag[3] === SINGLE ? tag : [STYLE.terrace, floors + up, seed, PLAIN]), face(W, ...a, ...q, base, mid, u0, u1, up, n1 + up, paintOf((O ?? own).lower[1])), (W.tag = tag);
      if (over) W.tag = [tag[0], floors + 1, seed, PLAIN];
      face(W, ...a, ...q, n1 ? mid : base, top, u0, u1, n1 + over, floors + over, color, n1 ? 1 : 0.8);
    }
    for (const s of mine) if (s[3] === 1 && bays) {
      // letters on a dark board, over the door
      const big = Math.min(0.42, l * 0.05 + 0.12), w = Math.min(l * 0.92, s[4].length * big * 0.78 + 0.7), grand = ['regency', 'crescent', 'metropole'].includes(look), t = l / 2, y = floors < 2 ? top - 0.55 : base + high + (grand ? 0.45 : look === 'flats' ? -0.02 : 0), out = grand ? 1.84 : look === 'flats' && floors > 3 ? 0.96 : 0.1; // on the front of the balcony, if there is one
      shelf(S, a, d, n, t - w / 2, t + w / 2, y - big * 0.95, big * 1.9, out, BOARD[hash(s[4]) % BOARD.length]);
      letters.write(T, s[4], [a[0] + d[0] * t + n[0] * (out + 0.03), y, a[1] + d[1] * t + n[1] * (out + 0.03)], [-d[0], -d[1]], n, big, w - 0.4, letters.color(s[4]));
    }
    if (l > 3 && look !== 'pavilion' && look !== 'church') {
      // what a wall gathers: a pipe down from the gutter, the gutter, a dish, an alarm
      const at = mix(b * 3 + i, 2) ? 0.16 : l - 0.16, c = PIPE[mix(b * 5, 4)], flat = own?.tidy || look === 'regency' || look === 'flats' || look === 'crescent' || look === 'metropole';
      if (faces || mix(b + i, 2)) {
        pipe(S, a[0] + d[0] * at, a[1] + d[1] * at, d, n, base, top - (flat ? 0.7 : 0.1), 0.045, c);
        if (!faces && mix(b, 2)) pipe(S, a[0] + d[0] * (at < 1 ? at + 0.5 : at - 0.5), a[1] + d[1] * (at < 1 ? at + 0.5 : at - 0.5), d, n, base, base + high * 1.4, 0.055, c);
      }
      if (!flat && look !== 'works') {
        const P = (t, o, y) => [a[0] + d[0] * t + n[0] * o, y, a[1] + d[1] * t + n[1] * o];
        S.quad(P(l, 0.14, top - 0.1), P(0, 0.14, top - 0.1), P(0, 0.14, top + 0.02), P(l, 0.14, top + 0.02), c), S.quad(P(l, 0, top - 0.12), P(0, 0, top - 0.12), P(0, 0.14, top - 0.1), P(l, 0.14, top - 0.1), c, 0.6);
      }
      if (mix(b * 11 + i, 7) === 0 && !flat && own?.swept !== 21) { // a dish that looks up to the south
        const t = at < 1 ? 0.75 : l - 0.75, y = top - 0.75, m = [a[0] + d[0] * t + n[0] * 0.32, y, a[1] + d[1] * t + n[1] * 0.32], R = 0.3, A = [n[0] * 0.8 + d[0] * 0.5, n[1] * 0.8 + d[1] * 0.5], ring = q => { const u = Math.cos(q * 0.7854) * R, v = Math.sin(q * 0.7854) * R; return [m[0] - A[1] * u - A[0] * v * 0.35, m[1] + v, m[2] + A[0] * u - A[1] * v * 0.35]; };
        for (let q = 0; q < 8; q++) S.tri(ring(q + 1), ring(q), m, DISH), S.tri(ring(q), ring(q + 1), m, DISH, 0.6);
        strip(S, [m[0] - n[0] * 0.32, y - 0.1, m[2] - n[1] * 0.32], m, [0, 0.05, 0], STEEL);
        strip(S, [m[0], y - 0.2, m[2]], [m[0] + A[0] * 0.3, y + 0.02, m[2] + A[1] * 0.3], [0, 0.03, 0], STEEL);
      }
      if (faces && shop && own?.swept !== 21 && mix(b * 17, 3) === 0) S.box(a[0] + d[0] * l * 0.8 + n[0] * 0.06, base + high * 1.32, a[1] + d[1] * l * 0.8 + n[1] * 0.06, 0.26, 0.34, 0.26, ALARM[mix(b, 4)]);
    }
    if (!faces || l < (O ? 2.5 : 3)) continue;
    if (store) {
      for (const [g, h, y, up] of steps) shelf(S, a, d, n, g, h, y + (up - y) * 0.98, 0.18, 0.35, TRIM);
      for (const [g, h, y0, up, D] of steps) if (D.awning && h - g > 2.4) {
        // an awning, let down over the pavement: plain, or in stripes with a cut edge
        const E = D.out ?? 1.3, w = Math.min(7, h - g - 0.5), t = (g + h - w) / 2, y = y0 + (up - y0) * 0.755, m = D.striped ? Math.max(4, Math.min(9, Math.round(w / 0.5))) : 1, P = (s, o, y) => [a[0] + d[0] * s + n[0] * o, y, a[1] + d[1] * s + n[1] * o];
        for (let k = 0; k < m; k++) {
          const u = t + (w * k) / m, v = t + (w * (k + 1)) / m, c = k % 2 ? CHALK : D.awning, f = [P(v, E, y - 0.5), P(u, E, y - 0.5), P(u, 0.1, y), P(v, 0.1, y)], e = [P(v, E, y - (k % 2 ? 0.7 : 0.74)), P(u, E, y - (k % 2 ? 0.7 : 0.74)), P(u, E, y - 0.5), P(v, E, y - 0.5)];
          S.quad(...f, c), S.quad(...e, c), S.quad(...f.reverse(), c, 0.55);
        }
      }
    }
    if (store && !light && !own?.tidy) for (let t = 1.1, k = 0; t < l - 0.8; t += 3.1, k++) {
      // what shops put outside: boards, tubs with plants, bins, crates
      const D = (steps.find(s => t <= s[1]) || steps.at(-1))[4], id = mix(b * 13 + k * 5, 9), P = (o, s = 0) => [a[0] + d[0] * (t + s) + n[0] * o, level(t), a[1] + d[1] * (t + s) + n[1] * o], at = (o, w, h, z, c, up = 0, s = 0) => { const q = P(o, s); S.box(q[0], q[1] + up, q[2], w, h, z, c); };
      if ((D.kind === SORT.cafe || D.kind === SORT.pub) && id < 6 && t + 1 < l) {
        // a table and two chairs
        at(0.75, 0.06, 0.7, 0.06, IRON), at(0.75, 0.6, 0.04, 0.6, id % 2 ? WOOD : STEEL, 0.7);
        for (const s of [-0.62, 0.62]) at(0.75, 0.36, 0.05, 0.36, id % 2 ? WOOD : IRON, 0.42, s), at(0.75, Math.abs(d[0]) * 0.05 + Math.abs(d[1]) * 0.36, 0.88, Math.abs(d[1]) * 0.05 + Math.abs(d[0]) * 0.36, id % 2 ? WOOD : IRON, 0, s * 1.28);
      } else if (D.kind === SORT.grocer && id < 6) {
        // fruit and vegetables in crates
        for (let s = 0; s < 2; s++) at(0.45, 0.62, 0.5, 0.62, CRATE, 0, s * 0.66), at(0.45, 0.54, 0.12, 0.54, FRUIT[mix(b + k * 3 + s, 5)], 0.48, s * 0.66);
      } else if (id === 0 || (id === 5 && D.kind === SORT.takeaway)) at(0.9, 0.5, 0.95, 0.5, BOARDS[mix(b + k, 4)]), at(0.9, 0.52, 0.06, 0.52, TRIM, 0.95);
      else if (id === 1 || id === 2 || (id === 6 && D.kind === SORT.gifts)) at(0.45, 0.5, 0.45, 0.5, mix(b + k, 2) ? POT : IRON), at(0.45, 0.52, 0.55, 0.52, LEAFY, 0.42);
      else if (id === 3) at(0.6, 0.5, 1.05, 0.5, IRON), at(0.6, 0.56, 0.1, 0.56, COPPER, 1.05);
      else if (id === 4 && D.kind === SORT.gifts) at(0.5, 1, 0.35, 0.5, CRATE), at(0.5, 0.9, 0.12, 0.42, FRUIT[mix(b + k, 5)], 0.33);
    }
    if (own) { const first = store && steps.length ? Math.max(...steps.map(s => s[3])) : own.low ? base + own.low : 0; ownFront({ W, S, F }, { b, a, q, l, d, n, own: O ?? own, base, top, high, floors, color, front, seed, main: !!O, level, first }); if (O) extras({ W, S, F, T, letters, rail }, { O, a, d, n, l, base, top, seed, color }); continue; }
    const from = shop ? 1 : 0;
    if (look === 'regency' || look === 'crescent' || look === 'metropole') {
      shelf(S, a, d, n, 0, l, top - 0.75, 0.32, 0.5, look === 'crescent' ? TRIM : color === undefined ? TRIM : color);
      // over a shop the balcony is above the boards, wherever on the hill they are
      const deck = shop && steps.length ? Math.max(...steps.map(s => s[3])) + 0.42 : base + high;
      // bows, one to a house, all the way up
      const count = Math.max(1, Math.round(l / 6.4)), step = l / count, w = Math.min(3.9, step * 0.62), bow = l > 4.4 && floors > 2 && (look !== 'regency' || mix(b * 3 + 1, 5) < 4);
      if (bow)
        for (let k = 0; k < count; k++) {
          const m = step * (k + 0.5) + (step - w) * 0.18, y1 = base + high * (floors - 1), O = [0, 0.75, 1.02, 0.75, 0], pt = O.map((o, j) => { const t = m - w / 2 + w * [0, 0.2, 0.5, 0.8, 1][j]; return [a[0] + d[0] * t + n[0] * o, a[1] + d[1] * t + n[1] * o]; });
          W.tag = [...CELL.bow, seed, SINGLE];
          for (let j = 0; j < 4; j++) face(W, ...pt[j], ...pt[j + 1], from ? deck - 0.1 : base, y1, 0, 1, from, floors - 1, color);
          for (let j = 1; j < 3; j++) S.tri([pt[0][0], y1, pt[0][1]], [pt[4][0], y1, pt[4][1]], [pt[j][0], y1, pt[j][1]], LEAD), S.tri([pt[4][0], y1, pt[4][1]], [pt[j + 1][0], y1, pt[j + 1][1]], [pt[j][0], y1, pt[j][1]], LEAD);
          // a moulding round the top of it
          for (let j = 0; j < 4; j++) { const g = (v, o) => [v[0] + n[0] * o, v[1] + n[1] * o], [u, v] = [g(pt[j], 0.12), g(pt[j + 1], 0.12)], Q = (v, y) => [v[0], y, v[1]]; S.quad(Q(v, y1 - 0.1), Q(u, y1 - 0.1), Q(u, y1 + 0.14), Q(v, y1 + 0.14), TRIM), S.quad(Q(v, y1 + 0.14), Q(u, y1 + 0.14), Q(pt[j], y1 + 0.02), Q(pt[j + 1], y1 + 0.02), TRIM), S.quad(Q(pt[j + 1], y1 - 0.16), Q(pt[j], y1 - 0.16), Q(u, y1 - 0.1), Q(v, y1 - 0.1), TRIM, 0.6); }
        }
      // the first floor balcony, with a hood over some
      const y = deck, o = bow ? 1.75 : 1.15, A = [a[0] + d[0] * 0.15, a[1] + d[1] * 0.15], B = [q[0] - d[0] * 0.15, q[1] - d[1] * 0.15], out = v => [v[0] + n[0] * o, v[1] + n[1] * o];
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
          const rc = look === 'suburb' || look === 'brick' ? TILE[mix(b * 13 + 5, TILE.length)] : SLATE[mix(b * 13 + 5, SLATE.length)];
          bayRoof(W, S, [a[0] + d[0] * m, a[1] + d[1] * m], d, n, w, o, y1, look !== 'suburb' && look !== 'brick' && mix(b * 23 + 1, 3) === 0, Math.min(0.85, tallBay < floors ? high * 0.26 : 0.6), rc, seed);
        }
    } else if (look === 'flats' && floors > 3) for (let f = 1; f < floors; f += 1) if (mix(b, 2)) shelf(S, a, d, n, 0.4, l - 0.4, base + f * high - 0.1, 0.14, 0.9, TRIM);
  }
  if (own?.stack && main >= 0) stack(S, p[main], p[(main + 1) % N], L[main], top + (own.attic ? own.attic * 0.6 : own.hip || own.cone ? 0.9 : 0.2));
  if (own?.hip || own?.cone) return hipped(W, S, { p, L, main, top, seed, own, color });
  if (own?.attic) return attic(W, S, { p, L, main, top, color, seed, high: own.attic, roof: paintOf(own.roof ?? '#474b52') });
  if (own?.noRoof) return;
  roofs({ W, S, light }, { b, p, L, area, look, top, color, main, seed, N, side, shop, own });
}
// what one front of a building has does not go for its other fronts
const BARER = { bays: null, wins: null, doors: null, bands: null, cols: undefined, shops: null, glass: null, slabs: null, gables: null, arches: null, text: null, art: null, pilasters: null, lower: null, walls: null, main: null };
// a shop built out in front of an older house: first the shop, with its flat roof, then the house that much further back
function setBack(pens, o) {
  const { own, p, ground, side, signs = [] } = o, N = p.length, i = own.main, j = (i + 1) % N, a = p[i], q = p[j], l = Math.hypot(q[0] - a[0], q[1] - a[1]), n = [(q[1] - a[1]) / l, -(q[0] - a[0]) / l], back = v => [v[0] - n[0] * own.back, v[1] - n[1] * own.back];
  const { shop, shops, slabs, tidy, swept } = own, moved = p.slice(), y = Math.min(ground[i], ground[j]);
  (moved[i] = back(a)), (moved[j] = back(q));
  house(pens, { ...o, p: [a, q, back(q), back(a)], side: [1, 0, 2, 0], ground: [ground[i], ground[j], y, y], lo: Math.min(o.lo, y), look: 'terrace', signs: signs.filter(s => s[1] === i).map(s => [s[0], 0, ...s.slice(2)]), own: { shop, shops, tidy, swept, slabs, color: own.color, high: own.low, low: own.low, floors: 1, cols: 0, flat: 1, main: 0, party: [2] } });
  house(pens, { ...o, p: moved, shop: false, signs: signs.filter(s => s[1] !== i), own: { ...own, back: 0, low: own.step ?? own.low, slabs: own.upper, shop: null, shops: null, cols: own.cols ?? 0 } });
}
// one outline on the map that is really a few buildings of different heights: each has its own corners, in metres on the map, and its own words
function parted(pens, o) {
  const { own, ground, signs, x, z } = o, X = x - o.p[0][0], Z = z - o.p[0][1], i = own.main, y = Math.min(ground[i], ground[(i + 1) % ground.length]);
  for (const q of own.parts) { const p = q.p.map(v => [v[0] - X, v[1] - Z]); house(pens, { ...o, p, side: q.side, ground: p.map(() => y), signs: [], x: q.p[0][0], z: q.p[0][1], look: q.look ?? own.look, own: { ...own, parts: null, ...q } }); }
}
const kept = new Map(), paintOf = h => kept.get(h) ?? (kept.set(h, col(h)), kept.get(h));

// a front worked out from photographs (facing.js): bays, doors, balconies and bands just where they are
function ownFront({ W, S, F }, { b, a, q, l, d, n, own, base, top, high, floors, color, front, seed, main, level, first }) {
  const ONE = own.swept && !/^#(96523f|a58a6a|cfa878)$/.test(own.color) ? PAINTED : SINGLE;
  const skin = paintOf(own.bay ?? own.color), at = (t, o = 0) => [a[0] + d[0] * t + n[0] * o, a[1] + d[1] * t + n[1] * o], P = (t, o, y) => { const v = at(t, o); return [v[0], y, v[1]]; };
  const Y = s => (first ? (s < 1 ? base : first + ((top - first) * (s - 1)) / Math.max(1, floors - 1)) : base + high * s), slab = (t0, t1, y, h, o, c) => shelf(S, a, d, n, t0, t1, y, h, o, c);
  for (const [s, c, h, o] of own.bands || []) slab(0, l, Y(s), h, o, paintOf(c));
  if (own.ribbon && l > 4) for (let s = first ? 1 : 0, m = Math.max(1, Math.round(l / 3.8)); s < floors; s++) {
    // long rows of windows between slabs, with a coloured panel here and there
    const y0 = Y(s) + high * 0.36, y1 = Y(s + 1) - high * 0.16;
    for (let k = 0; k < m; k++) {
      const t0 = (l * k) / m + 0.14, t1 = (l * (k + 1)) / m - 0.14, id = mix(b + s * 7 + k * 13, 9);
      for (let j = 0; j < 3; j++) { const u = t0 + ((t1 - t0) * j) / 3, v = t0 + ((t1 - t0) * (j + 1)) / 3; S.quad(P(v - 0.04, 0.03, y0), P(u + 0.04, 0.03, y0), P(u + 0.04, 0.03, y1), P(v - 0.04, 0.03, y1), PANE, 1 + mix(id + j, 4) * 0.35); }
      if (id < 4 && !own.calm) S.quad(P(t0 + 1.3, 0.04, Y(s) - 0.1), P(t0, 0.04, Y(s) - 0.1), P(t0, 0.04, y0 - 0.06), P(t0 + 1.3, 0.04, y0 - 0.06), PANELS[id]);
    }
    for (let k = 0; k <= m; k++) { const t = Math.min(l - 0.14, Math.max(0.14, (l * k) / m)); slab(t - 0.14, t + 0.14, Y(s), high, 0.16, color); }
  }
  if (!main && !(own.boxes && l > 12)) return;
  for (const [f, c] of own.doors || []) {
    const t = Math.max(0.6, Math.min(l - 0.6, f * l)), y = Math.max(base, level(t) - 0.15);
    slab(t - 0.54, t + 0.54, y, 2.5, 0.05, TRIM), slab(t - 0.43, t + 0.43, y, 2.1, 0.08, paintOf(c)), slab(t - 0.4, t + 0.4, y + 2.16, 0.24, 0.07, GLASS), slab(t - 0.6, t + 0.6, y - 0.1, 0.24, 0.42, CHALK);
  }
  for (const [f, s, wide = 1.3] of own.wins || []) { W.tag = [...CELL.bay, seed, ONE]; const t = Math.max(wide / 2 + 0.05, Math.min(l - wide / 2 - 0.05, f * l)); face(W, ...at(t - wide / 2, 0.03), ...at(t + wide / 2, 0.03), Y(s) + 0.1, Y(s + 1) - 0.25, 0.04, 0.96, 0.02, 0.98, color, 1); }
  for (const [f, s0, s1, round, wide] of own.bays || []) {
    const w = wide ?? Math.min(2.5, l * 0.56), m = Math.max(w / 2 + 0.1, Math.min(l - w / 2 - 0.1, f * l)), y0 = Y(s0), y1 = Y(s1) - 0.08, out = round ? w * 0.28 : 0.75, pt = (round ? [[0, 0], [0.2, 0.7], [0.5, 1], [0.8, 0.7], [1, 0]] : [[0, 0], [0.22, 1], [0.78, 1], [1, 0]]).map(([t, o]) => at(m - w / 2 + w * t, o * out));
    W.tag = [...(round ? CELL.bow : CELL.bay), seed, ONE];
    for (let j = 0; j + 1 < pt.length; j++) { const slim = !round && j !== 1; face(W, ...pt[j], ...pt[j + 1], y0, y1, slim ? 0.2 : 0, slim ? 0.8 : 1, s0, s1, skin); }
    if (!round) bayRoof(W, S, at(m), d, n, w, out, y1, true, 0.5, LEAD, seed);
    else for (let j = 0; j + 1 < pt.length; j++) {
      const g = v => [v[0] + n[0] * 0.1, v[1] + n[1] * 0.1], [u, v] = [g(pt[j]), g(pt[j + 1])], Q = (v, y) => [v[0], y, v[1]];
      S.quad(Q(v, y1 - 0.08), Q(u, y1 - 0.08), Q(u, y1 + 0.16), Q(v, y1 + 0.16), skin), S.tri(Q(v, y1 + 0.16), Q(u, y1 + 0.16), P(m, 0, y1 + 0.18), LEAD);
    }
    if (s0) slab(m - w / 2, m + w / 2, y0 - 0.1, 0.12, out * 0.75, TRIM);
  }
  // flat columns with a scroll at the top, like an ammonite, and corner stones
  for (const f of own.pilasters || []) {
    const t = Math.max(0.27, Math.min(l - 0.27, f * l)), y = Y(own.floors > 2 ? 1 : 0) + 0.15, y1 = top - 0.75, pale = own.pilaster ? paintOf(own.pilaster) : color;
    slab(t - 0.21, t + 0.21, y, y1 - y, 0.1, pale), slab(t - 0.26, t + 0.26, y, 0.3, 0.14, pale), slab(t - 0.24, t + 0.24, y1 - 0.06, 0.1, 0.15, pale), slab(t - 0.3, t + 0.3, y1 + 0.34, 0.1, 0.2, pale);
    for (const o of [-0.07, 0.07]) S.quad(P(t + o + 0.025, 0.104, y + 0.35), P(t + o - 0.025, 0.104, y + 0.35), P(t + o - 0.025, 0.104, y1 - 0.12), P(t + o + 0.025, 0.104, y1 - 0.12), pale, 0.62);
    for (const s of [-1, 1]) for (const [r, o, k] of [[0.17, 0.13, 1], [0.1, 0.17, 0.72]]) for (let j = 0; j < 8; j++) { const g = i => P(t + s * 0.14 + Math.cos(i * 0.7854) * r, o, y1 + 0.18 + Math.sin(i * 0.7854) * r); S.tri(g(j + 1), g(j), P(t + s * 0.14, o + 0.03, y1 + 0.18), pale, k); }
  }
  if (own.quoins) for (const e of [0, 1]) for (let y = base + 0.4, k = 0; y < top - 0.7; y += 0.36, k++) { const w = k % 2 ? 0.24 : 0.42; slab(e ? l - w : 0, e ? l : w, y, 0.31, 0.045, paintOf(own.quoin ?? own.color)); }
  // a small balcony at one window
  for (const [f, s, w, o = 0.62, i = 0] of own.rails || []) {
    const t = Math.max(w / 2 + 0.05, Math.min(l - w / 2 - 0.05, f * l)), y = Y(s) + 0.18, q = o > 1 && !i ? [[-w / 2, 0], [-w * 0.36, o * 0.7], [0, o], [w * 0.36, o * 0.7], [w / 2, 0]] : [[-w / 2, i], [-w / 2, o], [w / 2, o], [w / 2, i]];
    for (let j = 0; j + 1 < q.length; j++) { const [u, v] = [q[j], q[j + 1]]; rail(F, ...at(t + u[0], u[1]), ...at(t + v[0], v[1]), y, y, 0.95, IRON, ...BALCONY, 3.2); S.quad(P(t + v[0], v[1], y - 0.12), P(t + u[0], u[1], y - 0.12), P(t + u[0], u[1], y), P(t + v[0], v[1], y), TRIM); if (j) S.tri(P(t + v[0], v[1], y), P(t + u[0], u[1], y), P(t - w / 2, i, y), TRIM), S.tri(P(t + u[0], u[1], y - 0.12), P(t + v[0], v[1], y - 0.12), P(t - w / 2, i, y - 0.12), TRIM, 0.7); }
  }
  if (own.hood !== undefined) { const t = own.hood * l; slab(t - 0.85, t + 0.85, Y(0) + 2.75, 0.1, 0.8, paintOf('#4a4740')); }
  if (own.porch) { const t = own.porch * l; slab(t - 0.95, t + 0.95, base, 2.95, 1.1, TRIM), slab(t - 1.05, t + 1.05, base + 2.9, 0.18, 1.22, TRIM); for (const s of [-1, 1]) S.quad(P(t + s * 0.43 + 0.36, 1.12, base + 0.35), P(t + s * 0.43 - 0.36, 1.12, base + 0.35), P(t + s * 0.43 - 0.36, 1.12, base + 2.6), P(t + s * 0.43 + 0.36, 1.12, base + 2.6), PANE); }
  if (own.panel) slab(l * own.panel[0] - 0.8, l * own.panel[0] + 0.8, Y(1) + 0.6, 1.6, 0.06, paintOf(own.panel[1]));
  for (const [f0, f1, s0, s1] of own.boxes || []) {
    // glass boxes in dark frames
    const t0 = f0 * l, t1 = f1 * l, m = Math.round((t1 - t0) / 1.5);
    slab(t0, t1, Y(s0) + 0.1, Y(s1 + 1) - Y(s0) - 0.2, 0.6, paintOf('#6b737b'));
    for (let s = s0; s <= s1; s++) for (let k = 0; k < m; k++) if (k !== m - 1 || s % 2) { const u = t0 + 0.15 + ((t1 - t0 - 0.3) * k) / m, v = t0 + 0.15 + ((t1 - t0 - 0.3) * (k + 1)) / m; S.quad(P(v - 0.05, 0.62, Y(s) + 0.45), P(u + 0.05, 0.62, Y(s) + 0.45), P(u + 0.05, 0.62, Y(s + 1) - 0.4), P(v - 0.05, 0.62, Y(s + 1) - 0.4), PANE, 1.2 + mix(s + k * 3, 3) * 0.5); }
  }
  for (let k = 0, m = own.piers || 0; k < m; k++) { const t = 0.35 + ((l - 0.7) * k) / (m - 1); slab(t - 0.28, t + 0.28, base, top - base - high * 0.2, 0.14, color); }
  for (const storey of own.balcony ? [1, ...(own.balcony.more || [])] : []) {
    const y = Y(storey), o = own.balcony.out ?? 1.05, A = at(0.05), B = at(l - 0.05), A1 = at(0.05, o), B1 = at(l - 0.05, o);
    slab(0.05, l - 0.05, y - 0.14, 0.14, o, TRIM);
    rail(F, ...A1, ...B1, y, y, 1.02, IRON, ...BALCONY, 3.2), rail(F, ...A, ...A1, y, y, 1.02, IRON, ...BALCONY, 3.2), rail(F, ...B, ...B1, y, y, 1.02, IRON, ...BALCONY, 3.2);
    if (own.colonnade && storey === 1) for (let k = 0; k < own.colonnade; k++) column(S, at(0.3 + ((l - 0.6) * k) / (own.colonnade - 1), o - 0.24), base, y - 0.14, 0.2, TRIM);
    if (own.balcony.hood && storey === 1) {
      const y2 = y + Math.min(2.7, high * 0.86), c = paintOf(own.balcony.hood), f = [P(l, o + 0.1, y2 - 0.3), P(0, o + 0.1, y2 - 0.3), P(0, 0, y2 + 0.3), P(l, 0, y2 + 0.3)];
      S.quad(...f, c), S.quad(...f.reverse(), c, 0.6);
      for (let k = 0; k <= 2; k++) { const v = at(0.1 + ((l - 0.2) * k) / 2, o - 0.04); S.box(v[0], y, v[1], 0.06, y2 - 0.3 - y, 0.06, IRON); }
    }
  }
  // a porch on two columns, with a railing round its flat top, or a room of glass there
  for (const [f, room] of own.porticos || []) {
    const w = Math.min(2.9, l * 0.42), t = Math.max(w / 2, Math.min(l - w / 2, f * l)), t0 = t - w / 2, t1 = t + w / 2, o = 2.1, y = Y(1);
    for (const k of [t0 + 0.28, t1 - 0.28]) column(S, at(k, o - 0.28), base, y - 0.62, 0.23, TRIM);
    slab(t0, t1, y - 0.62, 0.5, o, TRIM), slab(t0 - 0.1, t1 + 0.1, y - 0.14, 0.16, o + 0.12, TRIM);
    const Q = [at(t0 + 0.05), at(t0 + 0.05, o), at(t1 - 0.05, o), at(t1 - 0.05)];
    for (let k = 0; k < 3; k++) rail(F, ...Q[k], ...Q[k + 1], y, y, 1.02, IRON, ...BALCONY, 3.2);
    if (!room) continue;
    const y2 = y + Math.min(2.6, high * 0.82), R = [at(t0 + 0.12), at(t0 + 0.12, o - 0.1), at(t1 - 0.12, o - 0.1), at(t1 - 0.12)];
    W.tag = [...CELL.glass, seed, SINGLE];
    for (let k = 0; k < 3; k++) face(W, ...R[k], ...R[k + 1], y, y2, 0, 0.98, 0, 0.98, TRIM, 1);
    slab(t0 - 0.12, t1 + 0.12, y2, 0.2, o + 0.12, TRIM);
  }
  if (own.pediment) {
    const w = own.pediment / 2, h = w * 0.42, m = l / 2, o = 0.3, T = [P(m + w, o, top), P(m - w, o, top), P(m, o, top + h)];
    S.tri(...T, color), slab(m - w - 0.15, m + w + 0.15, top - 0.14, 0.2, o + 0.12, TRIM);
    for (const [u, v] of [[T[1], T[2]], [T[2], T[0]]]) { const back = v => [v[0] - n[0] * 3, v[1], v[2] - n[1] * 3], up = v => [v[0] + n[0] * 0.15, v[1] + 0.14, v[2] + n[1] * 0.15]; S.quad(up(v), up(u), back(up(u)), back(up(v)), LEAD), S.quad(up(v), v, u, up(u), TRIM), S.quad(up(u), u, v, up(v), TRIM); }
  }
  if (own.timber) {
    // black timber on white plaster, with gables that lean out over the street
    const beam = (t0, y0, t1, y1, w, o) => { const L = Math.hypot(t1 - t0, y1 - y0) || 1, x = ((y1 - y0) / L) * w * 0.5, y = ((t1 - t0) / L) * w * 0.5, q = [P(t1 + x, o, y1 - y), P(t0 + x, o, y0 - y), P(t0 - x, o, y0 + y), P(t1 - x, o, y1 + y)]; S.quad(...(t1 - t0 >= 0 ? q : q.reverse()), OAK); }, y0 = Y(1);
    const lattice = (t, w, y, h, o) => { slab(t - w / 2 - 0.1, t + w / 2 + 0.1, y - 0.1, h + 0.2, o + 0.05, OAK); for (let k = 0, m = Math.max(2, Math.round(w / 0.55)); k < m; k++) S.quad(P(t - w / 2 + (w * (k + 0.92)) / m, o + 0.06, y), P(t - w / 2 + (w * (k + 0.08)) / m, o + 0.06, y), P(t - w / 2 + (w * (k + 0.08)) / m, o + 0.06, y + h), P(t - w / 2 + (w * (k + 0.92)) / m, o + 0.06, y + h), PANE, 0.8 + mix(k + b, 3) * 0.3); };
    const rows = floors > 2 ? [1, 2] : [1], wall = (t0, t1, o) => { for (const s of [...rows, floors]) beam(t0, Y(s) + 0.1, t1, Y(s) + 0.1, 0.24, o); for (let k = 0, m = Math.max(2, Math.round((t1 - t0) / 0.75)); k <= m; k++) beam(t0 + ((t1 - t0) * k) / m, y0, t0 + ((t1 - t0) * k) / m, top, 0.15, o); };
    wall(0.1, l - 0.1, 0.03);
    for (const [f, w, rise] of own.timber) {
      const m = Math.max(w / 2, Math.min(l - w / 2, f * l)), o = 0.55, t0 = m - w / 2, t1 = m + w / 2, tip = P(m, o, top + rise), tiles = paintOf(own.roof), e = 0.4;
      slab(t0, t1, y0, top - y0, o - 0.02, color), (W.tag = [...CELL.blank, seed, PAINTED]), face(W, ...at(t0, o), ...at(t1, o), y0, top, 0, 1, 0, 1, color, 1), [P(t1, o, top), P(t0, o, top), tip].forEach((v, j) => W.v(...v, n[0], 0, n[1], color, 1, [0, 1, 0.5][j], [0, 0, 1][j])), wall(t0 + 0.08, t1 - 0.08, o + 0.02);
      for (let k = 1, q = Math.round(w / 0.8); k < q; k++) { const t = t0 + (w * k) / q; beam(t, top, t, top + rise * (1 - Math.abs(t - m) / (w / 2)), 0.14, o + 0.02); }
      for (const s of rows) lattice(m, Math.min(w * 0.6, 3.6), Y(s) + high * 0.3, high * 0.5, o);
      if (rise > 2.7) lattice(m, 1.2, top + rise * 0.14, rise * 0.34, o);
      for (const s of [-1, 1]) {
        const low = (o, y = 0) => P(m + s * (w / 2 + e), o, top - (rise * e) / (w / 2) + y), high = (o, y = 0) => P(m, o, top + rise + 0.06 + y), q = [low(-6), low(o + e), high(o + e), high(-6)];
        tiled(W, seed, tiles, s > 0 ? q : q.reverse());
        const g = [low(o + e, -0.3), high(o + e, -0.3), high(o + e), low(o + e)];
        S.quad(...(s > 0 ? g : g.reverse()), OAK), S.quad(...(s > 0 ? [low(o + e), low(-6), high(-6), high(o + e)] : [high(o + e), high(-6), low(-6), low(o + e)]), OAK, 0.6);
      }
    }
    // the ground floor: small windows between posts of oak
    for (let k = 0, m = Math.max(2, Math.round(l / 3.2)); k < m; k++) { const t = (l * (k + 0.5)) / m; if (!(own.doors || []).some(q => Math.abs(q[0] * l - t) < 1)) lattice(t, 1.7, base + 1, 1.35, 0.02); beam((l * k) / m + 0.1, base, (l * k) / m + 0.1, y0, 0.22, 0.04); }
  }
  if (own.chapel) {
    // red brick with stripes of stone, a gable, and one wide pointed window
    const h = 4.2, g = [P(l, 0, top), P(0, 0, top), P(l / 2, 0, top + h)], m = l / 2, stone = paintOf('#e2d9c4'), arch = (t, y, w, s, o, c, k) => { const q = [[-w / 2, 0], [-w / 2, s], [-w * 0.36, s + w * 0.45], [0, s + w * 0.95], [w * 0.36, s + w * 0.45], [w / 2, s], [w / 2, 0]].map(v => P(t + v[0], o, y + v[1])); for (let j = 0; j + 1 < q.length; j++) S.tri(q[j], q[j + 1], P(t, o, y + s * 0.5), c, k); S.tri(q.at(-1), q[0], P(t, o, y + s * 0.5), c, k); };
    W.tag = [...CELL.brickwork, seed, SINGLE];
    g.forEach((v, j) => W.v(...v, n[0], 0, n[1], color, 1, [0, 3, 1.5][j], [0, 0, 1][j]));
    for (const [t, y, w, s] of [[m, base + 4.2, 5.2, 3.4], [m - 4.4, base + 4.4, 1.3, 2.4], [m + 4.4, base + 4.4, 1.3, 2.4]]) { arch(t, y - 0.3, w + 0.7, s + 0.3, 0.04, stone, 1), arch(t, y, w, s, 0.07, PANE, 0.8); for (let k = 1, q = Math.round(w / 0.95); k < q; k++) { const x = t - w / 2 + (w * k) / q; S.quad(P(x + 0.07, 0.1, y), P(x - 0.07, 0.1, y), P(x - 0.07, 0.1, y + s + w * 0.95 * (1 - Math.abs(x - t) / (w / 2)) * 0.92), P(x + 0.07, 0.1, y + s + w * 0.95 * (1 - Math.abs(x - t) / (w / 2)) * 0.92), stone); } }
    for (const y of [3.5, 6.2, top - base - 0.2]) slab(0, l, base + y, 0.22, 0.05, stone);
    for (const s of [0, 1]) { const u = P(s * l, 0.2, top), v = P(m, 0.2, top + h), back = q => [q[0] - n[0] * 9, q[1], q[2] - n[1] * 9], up = q => [q[0], q[1] + 0.3, q[2]], f = [u, v, up(v), up(u)], r = [up(u), up(v), back(up(v)), back(up(u))]; S.quad(...(s ? f : f.reverse()), stone), S.quad(...(s ? r : r.reverse()), SLATE[0]); }
  }
  // parts that stand forward: a tower that goes on up, and the bays beside it
  for (const [f, w, rise = 0.5] of [...(own.wings || []), ...(own.tower ? [own.tower] : [])]) {
    const m = f * l, o = rise > 1 ? 1.3 : 0.6, y1 = top + rise, more = Math.round(rise / high), all = floors + more, c = paintOf(own.trim ?? own.color), k1 = own.lower ? own.lower[0] : 0, cols = Math.max(1, Math.round(w / 3)), t0 = m - w / 2, t1 = m + w / 2;
    for (const [u, v, j] of [[at(t0, o), at(t1, o), cols], [at(t0, -3), at(t0, o), 0], [at(t1, o), at(t1, -3), 0]]) {
      const tag = j ? [front, floors, seed, PLAIN] : [...CELL.brickwork, seed, SINGLE];
      W.tag = j ? [STYLE.terrace, floors + 1, seed, PLAIN] : [...CELL.blank, seed, SINGLE];
      if (k1) face(W, ...u, ...v, base, base + high * k1, 0, j || 1, 1, k1 + 1, paintOf(own.lower[1]));
      W.tag = tag;
      face(W, ...u, ...v, base + high * k1, top, 0, j || 1, k1, floors, rise > 1 ? color : c, 1);
      face(W, ...u, ...v, top, y1, 0, j || 1, floors - 1, floors - 1 + Math.max(0.2, more), color, 1);
    }
    const e = [n[0] * o, n[1] * o], A = [a[0] + e[0], a[1] + e[1]], band = (y, h, x) => shelf(S, A, d, n, t0 - 0.05, t1 + 0.05, y, h, x, c);
    for (const [s, , h, x] of own.bands || []) band(Y(s), h, x);
    band(y1 - 0.35, 0.45, 0.35);
    // the pillars at its corners, and a gable
    if (rise > 1) for (const t of [t0 + 0.35, t1 - 0.35]) shelf(S, A, d, n, t - 0.4, t + 0.4, base, y1 - base + 0.9, 0.3, paintOf('#85503f')), shelf(S, A, d, n, t - 0.5, t + 0.5, y1 + 0.9, 0.5, 0.4, c), band(Y(floors) + 0.2, 0.3, 0.35);
    const g = [P(t1, o + 0.05, y1 + 0.1), P(t0, o + 0.05, y1 + 0.1), P(m, o + 0.05, y1 + 0.1 + w * 0.26)];
    S.tri(...g, c);
    for (const [u, v] of [[g[1], g[2]], [g[2], g[0]]]) S.quad(v, u, [u[0] - n[0] * 3, u[1], u[2] - n[1] * 3], [v[0] - n[0] * 3, v[1], v[2] - n[1] * 3], SLATE[0]);
    S.quad(P(t1, -3, y1 + 0.05), P(t1, o, y1 + 0.05), P(t0, o, y1 + 0.05), P(t0, -3, y1 + 0.05), LEAD);
    if (rise > 1) shelf(S, A, d, n, m - 1.5, m + 1.5, base, 3.6, 0.16, c), shelf(S, A, d, n, m - 0.95, m + 0.95, base, 3, 0.2, IRON);
  }
}
// a big chimney on the wall between two houses, with a row of orange pots
function stack(S, a, q, l, y) {
  const d = [(q[0] - a[0]) / l, (q[1] - a[1]) / l], n = [d[1], -d[0]], m = [a[0] + d[0] * 0.5 - n[0] * 5, a[1] + d[1] * 0.5 - n[1] * 5], c = TRIM, P = (t, o, h) => [m[0] + d[0] * t + n[0] * o, h, m[1] + d[1] * t + n[1] * o];
  for (const [w, o, h0, h1, k] of [[0.42, 0.95, y - 1.4, y + 2, 0.86], [0.5, 1.04, y + 1.75, y + 2, 0.92]]) { const q = [[-w, -o], [-w, o], [w, o], [w, -o]]; for (let j = 0; j < 4; j++) { const [u, v] = [q[j], q[(j + 1) % 4]]; S.quad(P(...u, h0), P(...v, h0), P(...v, h1), P(...u, h1), c, k); } S.quad(...q.map(v => P(...v, h1)), c, 0.7); }
  for (let j = 0; j < 4; j++) { const o = -0.66 + j * 0.44; for (let e = 0; e < 6; e++) { const [u, v] = [e, e + 1].map(i => [Math.cos(i * 1.0472), Math.sin(i * 1.0472)]), R = (v, r, h) => P(v[0] * r, o + v[1] * r, h); S.quad(R(u, 0.15, y + 2), R(v, 0.15, y + 2), R(v, 0.11, y + 2.62), R(u, 0.11, y + 2.62), CLAY); } S.quad(P(-0.09, o - 0.09, y + 2.6), P(-0.09, o + 0.09, y + 2.6), P(0.09, o + 0.09, y + 2.6), P(0.09, o - 0.09, y + 2.6), IRON); }
}
// a low roof of slates that slopes on every side where no other house stands, and looks a little over the walls
function hipped(W, S, { p, L, main, top, seed, own, color }) {
  const N = p.length, i = Math.max(0, main), roof = paintOf(own.roof ?? '#5d5a56'), rise = 1.5;
  let q = p, joined = k => own.party?.includes(k);
  if (own.cone) {
    const c = p.reduce((s, v) => [s[0] + v[0] / N, s[1] + v[1] / N], [0, 0]), to = (v, k, y) => [c[0] + (v[0] - c[0]) * k, y, c[1] + (v[1] - c[1]) * k];
    for (let k = 0; k < N; k++) { const a = p[k], b = p[(k + 1) % N]; tiled(W, seed, roof, [to(b, 1.05, top), to(a, 1.05, top), to(a, 0.35, top + rise), to(b, 0.35, top + rise)]); S.quad(to(b, 1, top - 0.12), to(a, 1, top - 0.12), to(a, 1.05, top + 0.02), to(b, 1.05, top + 0.02), color, 0.7); }
    return lid(S, p.map(v => to(v, 0.35, 0)).map(v => [v[0], v[2]]), top + rise);
  }
  if (N > 4) {
    // only over the part along the street; what is behind it is flat
    const a = p[i], b = p[(i + 1) % N], l = L[i], n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], end = (v, w, len) => { const k = len > 5.5 ? 1 : 0, d = k ? [(w[0] - v[0]) / len, (w[1] - v[1]) / len] : n, D = Math.min(9.5, k ? len : 9); return [v[0] + d[0] * D, v[1] + d[1] * D]; };
    lid(S, p, top + 0.02);
    const was = [own.party?.includes((i + 1) % N), own.party?.includes((i + N - 1) % N)];
    q = [a, b, end(b, p[(i + 2) % N], L[(i + 1) % N]), end(a, p[(i + N - 1) % N], L[(i + N - 1) % N])], joined = k => (k === 1 ? was[0] : k === 3 ? was[1] : false);
  }
  const M = q.length, line = (k, o) => { const a = q[k], b = q[(k + 1) % M], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [[a[0] - d[1] * o, a[1] + d[0] * o], d]; };
  const ring = (o, y) => q.map((_, k) => { const [a, d] = line((k + M - 1) % M, joined((k + M - 1) % M) ? 0 : o), [b, e] = line(k, joined(k) ? 0 : o), x = d[0] * e[1] - d[1] * e[0], t = Math.abs(x) < 0.05 ? 0 : ((b[0] - a[0]) * e[1] - (b[1] - a[1]) * e[0]) / x; return [a[0] + d[0] * t, y, a[1] + d[1] * t]; });
  const low = ring(-0.32, top), high = ring(2.5, top + rise), wall = ring(0, top - 0.14);
  for (let k = 0; k < M; k++) {
    const m = (k + 1) % M;
    if (joined(k)) { for (const f of [[wall[m], wall[k], high[k], high[m]], [high[m], high[k], wall[k], wall[m]]]) S.quad(...f, BRICK); continue; }
    tiled(W, seed, roof, [low[m], low[k], high[k], high[m]]), S.quad(wall[m], wall[k], low[k], low[m], color, 0.7);
  }
  lid(S, high.map(v => [v[0], v[2]]), top + rise);
}
function lid(S, q, y) {
  for (const t of THREE.ShapeUtils.triangulateShape(q.map(v => new THREE.Vector2(...v)), [])) { const [u, v, w] = t.map(k => q[k]), f = (v[0] - u[0]) * (w[1] - u[1]) - (w[0] - u[0]) * (v[1] - u[1]) > 0; for (const c of f ? [u, w, v] : [u, v, w]) S.v(c[0], y, c[1], 0, 1, 0, LEAD); }
}
const CLAY = col('#c4603a'), OAK = col('#2a2322');
const PANE = col('#526472'), PANELS = cols('#d9b45a', '#cf9aa0', '#9fb9c6', '#c9c06a');
// a slate storey that leans back from the street, with windows that stand out of it
function attic(W, S, { p, L, main, top, color, seed, high, roof }) {
  const N = p.length, i = Math.max(0, main), a = p[i], q = p[(i + 1) % N], l = L[i], d = [(q[0] - a[0]) / l, (q[1] - a[1]) / l], n = [d[1], -d[0]], back = Math.min(1.1, high * 0.5), up = p.map((v, k) => (k === i || k === (i + 1) % N ? [v[0] - n[0] * back, v[1] - n[1] * back] : v)), y = top + high;
  for (let k = 0; k < N; k++) { const m = (k + 1) % N; tiledOut(W, seed, roof, [p[m][0], top, p[m][1]], [p[k][0], top, p[k][1]], [up[k][0], y, up[k][1]], [up[m][0], y, up[m][1]]); }
  for (const t of THREE.ShapeUtils.triangulateShape(up.map(v => new THREE.Vector2(...v)), [])) {
    const [u, v, w] = t.map(k => up[k]), f = (v[0] - u[0]) * (w[1] - u[1]) - (w[0] - u[0]) * (v[1] - u[1]) > 0;
    for (const v3 of f ? [u, w, v] : [u, v, w]) S.v(v3[0], y, v3[1], 0, 1, 0, LEAD);
  }
  for (let k = 0, m = Math.max(1, Math.round(l / 2.6)); k < m; k++) {
    const t = (l * (k + 0.5)) / m, P = (s, o) => [a[0] + d[0] * (t + s) - n[0] * o, a[1] + d[1] * (t + s) - n[1] * o], y0 = top + high * 0.12, y1 = top + high * 0.86, U = (v, y) => [v[0], y, v[1]];
    W.tag = [...CELL.bay, seed, SINGLE];
    face(W, ...P(-0.6, 0.1), ...P(0.6, 0.1), y0, y1, 0.08, 0.92, 0.1, 0.92, TRIM, 1);
    for (const s of [-0.6, 0.6]) { const r = [U(P(s, 0.1), y0), U(P(s, 0.1), y1), U(P(s, back + 0.1), y1)]; S.tri(...r, LEAD), S.tri(...r.reverse(), LEAD); }
    S.quad(U(P(0.7, 0), y1), U(P(-0.7, 0), y1), U(P(-0.7, back + 0.1), y1 + 0.06), U(P(0.7, back + 0.1), y1 + 0.06), LEAD, 1.1), S.quad(U(P(0.7, 0), y1 - 0.12), U(P(-0.7, 0), y1 - 0.12), U(P(-0.7, 0), y1), U(P(0.7, 0), y1), TRIM);
  }
  const c = p.reduce((s, v) => [s[0] + v[0] / N, s[1] + v[1] / N], [0, 0]);
  S.box(c[0] + d[0] * l * 0.44, y - 0.4, c[1] + d[1] * l * 0.44, 0.7, 1.7, 1.2, BRICK);
}
// rows of tiles on a side seen from outside
function tiledOut(W, seed, color, a, c, e, f) {
  const u = Math.hypot(c[0] - a[0], c[2] - a[2]) / 4, v = Math.hypot(e[0] - c[0], e[1] - c[1], e[2] - c[2]) / 4, x = -(c[2] - a[2]), z = c[0] - a[0], l = Math.hypot(x, z) || 1, T = [[0, 0], [u, 0], [u, v], [0, v]], q = [a, c, e, f];
  W.tag = [...CELL.tiles, seed, SINGLE];
  for (const i of [0, 1, 2, 0, 2, 3]) W.v(...q[i], x / l, 0.4, z / l, color, 1, ...T[i]);
}
const longest = (L, short) => L.reduce((m, l, i) => (short ? l < L[m] : l > L[m]) ? i : m, 0);


const BOARD_OUT = 0.13;
// what stands out from a shop's front: posts at its ends, the board with its name, and a moulding or lamps over that
function shopfront(W, S, a, d, n, g, h, y, up, D, first, last, named) {
  const H = up - y, lo = y + H * 0.745, post = D.chain ? 0.1 : 0.2, c = D.front === 0 || D.front === 3 ? D.paint : TRIM, P = (t, o, y) => [a[0] + d[0] * t + n[0] * o, y, a[1] + d[1] * t + n[1] * o];
  if (h - g < 1.5) return;
  shelf(S, a, d, n, g + 0.02, h - 0.02, lo, H * 0.235, BOARD_OUT, D.board ?? D.paint);
  // the paint itself comes from the plain part of the shop's own picture: other things that are green are drawn as leaves
  const skin = (t0, t1, y0, y1, o) => { W.tag = [D.kind, D.front, D.seed, SHOP]; face(W, ...[t0, t1].flatMap(t => [a[0] + d[0] * t + n[0] * o, a[1] + d[1] * t + n[1] * o]), y0, y1, 0, 1, 0.82, 0.95, D.paint, 1); };
  skin(g + 0.02, h - 0.02, lo, lo + H * 0.235, BOARD_OUT + 0.004);
  if (!D.chain) { // a thin line round the board, and round a panel in it if there is no name
    const line = (t0, t1, y, w) => S.quad(P(t1, BOARD_OUT + 0.012, y), P(t0, BOARD_OUT + 0.012, y), P(t0, BOARD_OUT + 0.012, y + w), P(t1, BOARD_OUT + 0.012, y + w), D.ink, 0.75), i = named ? 0.05 : 0.11;
    if (D.front !== 1 || !named) { line(g + 0.1, h - 0.1, lo + H * i * 0.5, 0.022), line(g + 0.1, h - 0.1, lo + H * (0.225 - i * 0.5), 0.022); if (!named) line(g + 0.1, g + 0.122, lo + H * i * 0.5, H * (0.225 - i) + 0.022), line(h - 0.122, h - 0.1, lo + H * i * 0.5, H * (0.225 - i) + 0.022); }
  }
  for (const [on, t] of [[first, g], [last, h - post]]) if (on) {
    shelf(S, a, d, n, t, t + post, y, H * 0.745, 0.09, c);
    if (c === D.paint) skin(t, t + post, y, lo, 0.094);
    if (!D.chain) shelf(S, a, d, n, t - 0.02, t + post + 0.02, lo - 0.06, H * 0.27, 0.22, c);
  }
  if (D.lamps) for (let k = 0, m = Math.max(2, Math.round((h - g) / 1.7)); k < m; k++) { // lamps on bent arms
    const t = g + ((h - g) * (k + 0.5)) / m, Y = y + H + 0.16;
    strip(S, P(t, 0.3, Y), P(t, 0.55, Y + 0.12), [0, 0.03, 0], LAMP);
    const q = [P(t - 0.08, 0.52, Y), P(t + 0.08, 0.52, Y), P(t + 0.08, 0.68, Y), P(t - 0.08, 0.68, Y)], z = P(t, 0.58, Y + 0.14);
    for (let j = 0; j < 4; j++) S.tri(q[(j + 1) % 4], q[j], z, BRASS);
  }
}
// a flat piece of roof with rows of tiles on it: any three or four corners, in either order
function tiled(W, seed, color, q) {
  const [a, c, e] = q;
  let x = (c[1] - a[1]) * (e[2] - a[2]) - (c[2] - a[2]) * (e[1] - a[1]), y = (c[2] - a[2]) * (e[0] - a[0]) - (c[0] - a[0]) * (e[2] - a[2]), z = (c[0] - a[0]) * (e[1] - a[1]) - (c[1] - a[1]) * (e[0] - a[0]);
  const l = (Math.hypot(x, y, z) || 1) * (y < 0 ? -1 : 1), flip = y < 0;
  (x /= l), (y /= l), (z /= l);
  const f = Math.hypot(x, z) || 1, T = v => [((v[0] - a[0]) * -z + (v[2] - a[2]) * x) / f / 4 + 9, (v[1] - a[1]) / f / 4 + 9];
  W.tag = [...CELL.tiles, seed, SINGLE];
  for (let i = 1; i + 1 < q.length; i++) for (const j of flip ? [0, i + 1, i] : [0, i, i + 1]) W.v(...q[j], x, y, z, color, 1, ...T(q[j]));
}
// over a bay window: tiles on three sides, or flat lead inside a low moulding
function bayRoof(W, S, c, d, n, w, o, y, flat, high, color, seed) {
  const P = (t, e, h) => [c[0] + d[0] * t + n[0] * e, h, c[1] + d[1] * t + n[1] * e], over = flat ? 0.1 : 0.16, edge = [[-w / 2 - over, 0], [-w * 0.26 - over * 0.5, o + over], [w * 0.26 + over * 0.5, o + over], [w / 2 + over, 0]], low = edge.map(q => P(...q, y - 0.05)), rim = edge.map(q => P(...q, y + (flat ? 0.2 : 0.07)));
  for (let j = 0; j < 3; j++) S.quad(low[j + 1], low[j], rim[j], rim[j + 1], TRIM);
  S.quad(low[0], low[1], low[2], low[3], TRIM, 0.6);
  if (flat) { const t = edge.map(q => P(q[0] * 0.93, q[1] * 0.9, y + 0.2)), b = edge.map(q => P(q[0] * 0.93, q[1] * 0.9, y + 0.12)); for (let j = 0; j < 3; j++) S.quad(rim[j + 1], rim[j], t[j], t[j + 1], TRIM); return S.quad(b[3], b[2], b[1], b[0], LEAD); }
  const m = [P(-w * 0.24, 0.02, y + high), P(w * 0.24, 0.02, y + high)];
  tiled(W, seed, color, [rim[0], rim[1], m[0]]), tiled(W, seed, color, [rim[1], rim[2], m[1], m[0]]), tiled(W, seed, color, [rim[2], rim[3], m[1]]);
  S.quad(P(w * 0.26, 0.03, y + high - 0.02), P(w * 0.26, 0.03, y + high + 0.12), P(-w * 0.26, 0.03, y + high + 0.12), P(-w * 0.26, 0.03, y + high - 0.02), LEAD);
}
// what is on a sloping side: windows in the roof, a dormer, or panels for electricity. a, c: its lower edge; e, f: its ridge, e over c
function onSlope(W, S, a, c, e, f, { b, look, color, roof, seed, front, shop }) {
  const l = Math.hypot(c[0] - a[0], c[2] - a[2]), high = e[1] - a[1], run = Math.hypot((e[0] + f[0] - a[0] - c[0]) / 2, (e[2] + f[2] - a[2] - c[2]) / 2), id = mix(b * 37 + (front ? 5 : 0), 24);
  if (l < 3.6 || high < 1.3 || run < 2) return;
  const at = (t, h, up = 0) => { const u = [0, 1, 2].map(i => a[i] + (c[i] - a[i]) * t), v = [0, 1, 2].map(i => f[i] + (e[i] - f[i]) * t), g = u.map((x, i) => x + (v[i] - x) * h); return [g[0], g[1] + up, g[2]]; };
  let r = (t0, t1, h0, h1, up, k) => { const q = [at(t0, h0, up), at(t1, h0, up), at(t1, h1, up), at(t0, h1, up)], y = (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]); S.quad(...(y < 0 ? q.reverse() : q), k); };
  if (id < 7) for (let k = 0, n = id < 2 && l > 5 ? 2 : 1; k < n; k++) { const m = n > 1 ? 0.3 + k * 0.4 : 0.35 + (id % 3) * 0.12, w = 0.42 / l; r(m - w, m + w, 0.4, 0.68, 0.05, LAMP), r(m - w * 0.82, m + w * 0.82, 0.43, 0.65, 0.07, GLASS); }
  else if (id < 9 && look === 'suburb' && l > 5) for (let k = 0; k < 4; k++) r(0.22 + k * 0.14, 0.35 + k * 0.14, 0.2, 0.75, 0.1, PANEL);
  else if (id > 20 && high > 1.7 && (look !== 'suburb' || !front)) {
    // a dormer: a small room that stands out of the roof, with a flat lead top
    const w = 0.85 / l, m = 0.5, y = a[1] + high * 0.8, B = [at(m - w, 0.22), at(m + w, 0.22)], R = [at(m - w, 0.8), at(m + w, 0.8)], up = v => [v[0], y, v[2]], out = v => { const n = [(R[0][0] - B[0][0]) / run, (R[0][2] - B[0][2]) / run]; return [v[0] - n[0] * 0.3, y, v[2] - n[1] * 0.3]; };
    const x = B[1][0] - B[0][0], z = B[1][2] - B[0][2], s = x * (R[0][2] - B[0][2]) - z * (R[0][0] - B[0][0]) > 0, [u, v] = s ? [1, 0] : [0, 1]; // which way round
    W.tag = [2, 6, seed, SINGLE];
    face(W, B[v][0], B[v][2], B[u][0], B[u][2], B[0][1], y, 0.06, 0.94, 0.08, 0.9, color, 1);
    S.tri(B[u], up(B[u]), R[u], LEAD, 0.8), S.tri(up(B[v]), B[v], R[v], LEAD, 0.8), S.tri(up(B[u]), B[u], R[u], LEAD, 0.8), S.tri(B[v], up(B[v]), R[v], LEAD, 0.8);
    const T = [out(up(B[u])), out(up(B[v])), [R[v][0], y + 0.02, R[v][2]], [R[u][0], y + 0.02, R[u][2]]], low = T.slice(0, 2).map(v => [v[0], v[1] - 0.14, v[2]]), ny = (T[1][2] - T[0][2]) * (T[2][0] - T[0][0]) - (T[1][0] - T[0][0]) * (T[2][2] - T[0][2]);
    S.quad(...(ny > 0 ? T : [...T].reverse()), LEAD);
    S.quad(low[0], low[1], T[1], T[0], TRIM), S.quad(low[1], low[0], T[0], T[1], TRIM);
  }
}
function roofs({ W, S, light }, { b, p, L, area, look, top, color, main, seed, N, side, shop, own }) {
  const pitched = !own?.flat && ['terrace', 'cream', 'brick', 'suburb', 'hut', 'church', 'shed'].includes(look), tiles = look === 'suburb' || look === 'brick' ? TILE : SLATE, roof = own?.roof ? paintOf(own.roof) : pitched ? tiles[mix(b * 13 + 5, tiles.length)] : FLAT[mix(b, FLAT.length)];
  const slope = (...q) => { // a sloping side, with rows of tiles on it
    W.tag = [...CELL.tiles, seed, SINGLE];
    const u = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]) / 4, v = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1], q[2][2] - q[1][2]) / 4, a = q[0], c = q[1], e = q[2];
    const x = (c[1] - a[1]) * (e[2] - a[2]) - (c[2] - a[2]) * (e[1] - a[1]), y = (c[2] - a[2]) * (e[0] - a[0]) - (c[0] - a[0]) * (e[2] - a[2]), z = (c[0] - a[0]) * (e[1] - a[1]) - (c[1] - a[1]) * (e[0] - a[0]), l = Math.hypot(x, y, z) || 1, T = [[0, 0], [u, 0], [u, v], [0, v]];
    for (const i of [0, 1, 2, 0, 2, 3]) W.v(...q[i], x / l, y / l, z / l, roof, 1, ...T[i]);
  };
  const gable = (a, c, m) => {
    W.tag = [...(look === 'brick' ? CELL.brickwork : CELL.blank), seed, own?.swept && look !== 'brick' ? PAINTED : SINGLE];
    const x = c[2] - a[2], z = a[0] - c[0], l = -Math.hypot(x, z) || 1;
    for (const q of [a, c, m]) W.v(...q, x / l, 0, z / l, color, 1, 0.3, 0.3);
  };
  // a roof with its ridge from m0 to m1 over the walls A to B and D to E. open0, open1: nobody lives against that end
  const pitch = (A, B, D, E, m0, m1, open1, open0, wide, front) => {
    const home = look === 'terrace' || look === 'cream' || look === 'brick' || look === 'suburb', long = Math.hypot(m1[0] - m0[0], m1[2] - m0[2]), hip = Math.min(wide * 0.42, long * 0.4), to = (u, v, k) => [u[0] + ((v[0] - u[0]) * k) / (long || 1), u[1], u[2] + ((v[2] - u[2]) * k) / (long || 1)];
    // houses on the edge of town mostly slope at their open ends too
    const [h0, h1] = [open0, open1].map(o => o && look === 'suburb' && long > wide * 0.55 && !shop && mix(b * 29, 4) > 0), r0 = h0 ? to(m0, m1, hip) : m0, r1 = h1 ? to(m1, m0, hip) : m1;
    if (h0 || h1) tiled(W, seed, roof, [B, A, r0, r1]), tiled(W, seed, roof, [E, D, r1, r0]);
    else slope(B, A, m0, m1), slope(E, D, m1, m0);
    h1 ? tiled(W, seed, roof, [D, B, r1]) : gable(D, B, m1);
    h0 ? tiled(W, seed, roof, [A, E, r0]) : gable(A, E, m0);
    if (!home) return;
    // tiles along the ridge and the hips; where houses join, the wall between them comes up through the roof
    const c = RIDGE[mix(b * 13 + 5, RIDGE.length)], nx = ((m1[2] - m0[2]) / (long || 1)) * 0.15, nz = (-(m1[0] - m0[0]) / (long || 1)) * 0.15;
    for (const s of [1, -1]) { const q = [[r0[0] + nx * s, r0[1] - 0.05, r0[2] + nz * s], [r1[0] + nx * s, r1[1] - 0.05, r1[2] + nz * s], [r1[0], r1[1] + 0.07, r1[2]], [r0[0], r0[1] + 0.07, r0[2]]]; S.quad(...(s > 0 ? q.reverse() : q), c); }
    const cap = (u, v, w, h, k) => { const l = Math.hypot(v[0] - u[0], v[2] - u[2]) || 1, x = (-(v[2] - u[2]) / l) * w, z = ((v[0] - u[0]) / l) * w, q = [[u[0] - x, u[1] + h, u[2] - z], [v[0] - x, v[1] + h, v[2] - z], [v[0] + x, v[1] + h, v[2] + z], [u[0] + x, u[1] + h, u[2] + z]]; S.quad(...[...q].reverse(), k); return q; };
    for (const [h, open, r, u, v] of [[h1, open1, r1, B, D], [h0, open0, r0, E, A]]) for (const w of [u, v]) {
      if (h) { cap(w, r, 0.09, 0.05, c); continue; }
      if ((open && look === 'suburb') || (!open && r === r0) || light) continue; // the house next door draws the other one
      const q = cap(w, r, 0.13, 0.2, look === 'suburb' ? c : LEAD), low = q.map(v => [v[0], v[1] - 0.24, v[2]]);
      S.quad(low[0], low[1], q[1], q[0], BRICK), S.quad(low[2], low[3], q[3], q[2], BRICK);
    }
    if (!own) onSlope(W, S, A, B, m1, m0, { b, look, color, roof, seed, front, shop }), onSlope(W, S, E, D, m1, m0, { b, look, color, roof, seed, front: false, shop });
    chimney(r1[0] * 0.93 + r0[0] * 0.07, r1[2] * 0.93 + r0[2] * 0.07, r1[1]);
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
    pitch(A, B, D, E, m0, m1, side[(1 + o) % 4] !== 2, side[(3 + o) % 4] !== 2, short, side[o] === 1);
    if (look === 'church' && area > 160) { // a tower with a spire at one end
      const t = Math.min(6, short * 0.5), h = top + 7, c = m0, q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(v => [c[0] + (v[0] * t) / 2, h, c[2] + (v[1] * t) / 2]);
      S.box(c[0], top - 9, c[2], t, 16, t, color);
      for (let i = 0; i < 4; i++) S.tri(q[i], q[(i + 1) % 4], [c[0], h + t * 2.4, c[2]], SLATE[0]);
    }
    return;
  }
  // a flat roof lies a little lower than the walls round it
  const sunk = !pitched && area > 60 && look !== 'pavilion' ? 0.55 : 0;
  flat(top - sunk);
  if (sunk) for (let i = 0; i < N; i++) { const a = p[i], q = p[(i + 1) % N]; if (L[i] > 0.5) S.quad([a[0], top - sunk, a[1]], [q[0], top - sunk, q[1]], [q[0], top, q[1]], [a[0], top, a[1]], color, 0.7); }
  if (!pitched) {
    // what stands on flat roofs: a hut for the stairs or the lift, boxes that hum, and a low edge
    const big = longest(L), a = p[big], q = p[(big + 1) % N], dx = (q[0] - a[0]) / L[big], dz = (q[1] - a[1]) / L[big];
    let mx = p.reduce((s, v) => s + v[0], 0) / N, mz = p.reduce((s, v) => s + v[1], 0) / N;
    // the middle of an L or a U is in the air beside the building: there the hut stands behind the middle of the longest wall
    const on = (x, z) => { let c = false; for (let i = 0, j = N - 1; i < N; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
    if (!on(mx, mz)) for (const d of [4, -4]) { const x = (a[0] + q[0]) / 2 - dz * d, z = (a[1] + q[1]) / 2 + dx * d; if (on(x, z)) { mx = x; mz = z; break; } }
    if (area > 140 && look !== 'regency' && look !== 'crescent' && look !== 'pavilion') {
      if (on(mx, mz)) S.box(mx, top - sunk, mz, 3.4, 2.5, 3, color, 0.85);
      for (let k = 0; k < 3; k++) { const e = (3.4 + k * 2.1) * (seed % 2 ? 1 : -1), x = mx + dx * e, z = mz + dz * e; if (on(x, z)) S.box(x, top - sunk, z, 1.3, 0.9 + (k % 2) * 0.5, 1.1, LEAD, 0.8); }
    }
    if (look === 'regency' || look === 'crescent') { const i = main < 0 ? 0 : main, a = p[i], q = p[(i + 1) % N], n = [(q[1] - a[1]) / L[i], -(q[0] - a[0]) / L[i]]; chimney(a[0] - n[0] * 4, a[1] - n[1] * 4, top + 0.6); }
    return;
  }
  // a house with an extension behind: a pitched roof over the part along the street
  const i = main < 0 ? longest(L) : main, a = p[i], q = p[(i + 1) % N], l = L[i];
  if (l < 3 || area < 30) return;
  const n = [-(q[1] - a[1]) / l, (q[0] - a[0]) / l], deep = Math.min(8.5, (0.85 * area) / l), y = top + Math.min(3.2, deep * 0.36), In = (v, d, h) => [v[0] + n[0] * d, h, v[1] + n[1] * d];
  const A = P(a, top), B = P(q, top), m0 = In(a, deep / 2, y), m1 = In(q, deep / 2, y), D = In(q, deep, top), E = In(a, deep, top);
  pitch(A, B, D, E, m0, m1, side[(i + 1) % N] !== 2, side[(i + N - 1) % N] !== 2, deep, side[i] === 1);
}
