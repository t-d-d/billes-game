// The few things on Lewes Road that no other street has: St Martin's church, the arches and the clock of Sainsbury's, the roof over the petrol pumps,
// and paintings on walls. Those are our own simple pictures in the same colours, not copies. frontage.js calls these with the wall they belong to:
// P(along from the right, out, up) gives a point. What comes in from lewesroad.js is in metres from the left.
import { col, mix } from './paint.js';
import { CELL, PAINTED, SINGLE } from './walls.js';
import { turned } from './kemptownart.js';
import { PUMPS } from './lewesroad.js';

const BUFF = col('#cfa878'), RED = col('#96523f'), DEEP = col('#74402f'), BLIND = col('#6b4336'), SLATE = col('#4e5056'), TILE = col('#6b4a3e'), STONE = col('#cfc4a8'), GLASS = col('#50626c'), DARK = col('#26282b'), WHITE = col('#eceae3'), WOOD = col('#5a3c2c'), GREEN = col('#6f9a86'), LEAD = col('#8a8d90'), RAG = col('#978f7c'), ORANGE = col('#e8822c'), BP = col('#2f8a68'), PALE = col('#c4c8c8'), YELLOW = col('#e0c04a');
const left = (p, m) => p.l - m;
// a box: along, how far out it begins and ends, how high
function box(p, t0, t1, o0, o1, y0, y1, c, k = 1) {
  const { P, S } = p; S.quad(P(t1, o1, y0), P(t0, o1, y0), P(t0, o1, y1), P(t1, o1, y1), c, k), S.quad(P(t0, o0, y0), P(t1, o0, y0), P(t1, o0, y1), P(t0, o0, y1), c, k * 0.9), S.quad(P(t1, o0, y0), P(t1, o1, y0), P(t1, o1, y1), P(t1, o0, y1), c, k * 0.86), S.quad(P(t0, o1, y0), P(t0, o0, y0), P(t0, o0, y1), P(t0, o1, y1), c, k * 0.86), S.quad(P(t1, o1, y1), P(t0, o1, y1), P(t0, o0, y1), P(t1, o0, y1), c, k * 1.04);
}
// both sides of a flat piece
const both = (p, a, b, c, d, k) => (p.S.quad(a, b, c, d, k), p.S.quad(d, c, b, a, k));
// a flat piece from the sheet of walls: bricks or tiles, three or four corners as seen from outside, against the clock
function skin(p, cell, c, ...q) { sheet(p, cell, SINGLE, c, q); }
function sheet(p, cell, how, c, q) {
  const [a, b, d] = q, u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => d[i] - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, e = Math.hypot(...u) || 1, s = u.map(x => x / e), t = [n[1] * s[2] - n[2] * s[1], n[2] * s[0] - n[0] * s[2], n[0] * s[1] - n[1] * s[0]].map(x => x / l);
  p.W.tag = [...cell, p.seed, how];
  const at = w => { const r = [0, 1, 2].map(i => w[i] - a[i]); return [9 + r.reduce((m, x, i) => m + x * s[i], 0) / 4, 9 + r.reduce((m, x, i) => m + x * t[i], 0) / 4]; };
  for (let i = 1; i + 1 < q.length; i++) for (const w of [q[0], q[i], q[i + 1]]) p.W.v(...w, n[0] / l, n[1] / l, n[2] / l, c, 1, ...at(w));
}
const plaster = (p, c, ...q) => sheet(p, CELL.blank, PAINTED, c, q);
const brick = (p, c, ...q) => skin(p, CELL.brickwork, c, ...q), tiles = (p, c, ...q) => skin(p, CELL.tiles, c, ...q);
// a box of bricks
function block(p, t0, t1, o0, o1, y0, y1, c, lid = c) {
  const { P } = p; brick(p, c, P(t1, o1, y0), P(t0, o1, y0), P(t0, o1, y1), P(t1, o1, y1)), brick(p, c, P(t0, o0, y0), P(t1, o0, y0), P(t1, o0, y1), P(t0, o0, y1)), brick(p, c, P(t1, o0, y0), P(t1, o1, y0), P(t1, o1, y1), P(t1, o0, y1)), brick(p, c, P(t0, o1, y0), P(t0, o0, y0), P(t0, o0, y1), P(t0, o1, y1));
  p.S.quad(P(t1, o1, y1), P(t0, o1, y1), P(t0, o0, y1), P(t1, o0, y1), lid);
}
// a window or a door with a pointed top, or a round one, in a ring of stone or brick
const top = (t, y0, y1, w, round) => { const r = w / 2, h = round ? r : r * 1.6, y = y1 - h, arc = [0, 1, 2, 3, 4].map(k => { const a = (k * Math.PI) / 8; return round ? [Math.cos(a) * r, Math.sin(a) * h] : [r * Math.cos(a) ** 0.8, h * Math.sin(a)]; }); return [[t - r, y0], [t + r, y0], ...arc.map(q => [t + q[0], y + q[1]]), ...arc.slice(0, 4).reverse().map(q => [t - q[0], y + q[1]])]; };
function light(p, t, y0, y1, w, o, ring, c = GLASS, round = 0, wide = 0.16) { p.shape(top(t, y0 - (ring ? 0.1 : 0), y1 + wide, w + wide * 2, round), o, ring ?? c), ring && p.shape(top(t, y0, y1, w, round), o + 0.03, c); }
// a wall with a pointed top that looks at the street, and the roof behind it
function gable(p, t, w, y, h, o, deep, c, roof) {
  const { P } = p, e = 0.3, k = (h * e * 2) / w, tip = y + h, L = t - w / 2, Q = t + w / 2;
  brick(p, c, P(Q, o, y), P(L, o, y), P(t, o, tip));
  tiles(p, roof, P(Q + e, o + 0.25, y - k), P(t, o + 0.25, tip + 0.12), P(t, o - deep, tip + 0.12), P(Q + e, o - deep, y - k)), tiles(p, roof, P(t, o + 0.25, tip + 0.12), P(L - e, o + 0.25, y - k), P(L - e, o - deep, y - k), P(t, o - deep, tip + 0.12));
  for (const s of [-1, 1]) p.line([[t + (s * w) / 2 + s * e, y - k], [t, tip + 0.1]], 0.3, o + 0.27, STONE);
}
const spire = (p, t, o, r, y0, y1, y2, c, cap, n = 8) => (turned(p, t, o, n, [[r, y0], [r, y1]], c), turned(p, t, o, n, [[r * 1.2, y1], [r * 1.2, y1 + 0.15], [0.05, y2]], cap));
const LEAF = ['#4f8f84', '#3f7f78', '#6aa58e', '#2f6f6c'].map(col), BLOOM = ['#e08a3a', '#eceae3', '#e0c04a'].map(col), CRATE = col('#a9865a'), FRUIT = ['#b8322c', '#d98a1e', '#d9b930', '#7f9a4a'].map(col);
export const LEWESART = {
  // a low curved top over a front
  segment(p, m, w, h) { const t = left(p, m), n = 8, y = p.top, q = Array.from({ length: n + 1 }, (_, i) => { const x = i / n - 0.5; return [t + x * w, y + h * (1 - 4 * x * x)]; }); for (let i = 0; i < n; i++) { const [a, b] = [q[i], q[i + 1]]; p.shape([[a[0], y - 0.1], [b[0], y - 0.1], b, a], 0.1, WHITE), both(p, p.P(a[0], 0.3, a[1]), p.P(b[0], 0.3, b[1]), p.P(b[0], -0.5, b[1]), p.P(a[0], -0.5, a[1]), WHITE); } p.line(q, 0.22, 0.32, WHITE); if (h > 1.5) turned({ ...p, P: (a, o, y2) => p.P(a, y2 - y, y + h * 0.42 + o) }, t, 0, 10, [[0.5, y + 0.1], [0.5, y + 0.16], [0, y + 0.16]], GLASS); },
  // a storey of dark glass that stands back from the front
  loft(p, m0, m1, h) { const [t0, t1] = [left(p, m1), left(p, m0)]; box(p, t0, t1, -8, -1.6, p.top, p.top + h, GLASS), box(p, t0 - 0.3, t1 + 0.3, -8.3, -1.2, p.top + h, p.top + h + 0.2, PALE); for (let i = 0; i < 6; i++) p.flat(t0 + ((t1 - t0) * i) / 6, t0 + ((t1 - t0) * i) / 6 + 0.07, p.top, p.top + h, -1.58, PALE); },
  crates(p, m0, m1) { const n = Math.floor((m1 - m0) / 0.62); for (let i = 0; i < n; i++) if ((i + 1) % 4) { const t = left(p, m0 + (i + 0.5) * 0.62); box(p, t - 0.27, t + 0.27, 0.3, 1.05, p.base, p.base + 0.62, CRATE), box(p, t - 0.23, t + 0.23, 0.34, 1, p.base + 0.6, p.base + 0.72, FRUIT[mix(p.seed + i, 4)]); } },
  leaves(p, y0, y1, id) {
    for (let i = 0; i < 26; i++) { const t = (mix(id * 91 + i * 7, 100) / 100) * p.l, y = p.base + y0 + 0.3 + (mix(id * 37 + i * 13, 100) / 100) * (y1 - y0 - 0.9), a = mix(id * 53 + i * 5, 63) / 10, r = 0.55 + mix(i * 11 + id, 10) / 18, X = v => Math.max(0.05, Math.min(p.l - 0.05, v)), Y = v => Math.max(p.base + y0, Math.min(p.base + y1, v)), c = Math.cos(a), s = Math.sin(a); p.shape([[X(t - c * r), Y(y - s * r)], [X(t - s * r * 0.28), Y(y + c * r * 0.28)], [X(t + c * r), Y(y + s * r)], [X(t + s * r * 0.28), Y(y - c * r * 0.28)]], 0.02 + i * 0.0006, LEAF[i % 4]); }
    for (let i = 0; i < 4; i++) { const t = 0.6 + (mix(id * 17 + i * 23, 100) / 100) * (p.l - 1.2), y = p.base + y0 + 0.7 + (mix(id * 29 + i * 31, 100) / 100) * (y1 - y0 - 1.5), c = BLOOM[id === 3 ? 0 : 1 + (i % 2)]; for (let k = 0; k < 5; k++) { const a = k * 1.2566; p.shape([[t, y], [t + Math.cos(a - 0.45) * 0.36, y + Math.sin(a - 0.45) * 0.36], [t + Math.cos(a + 0.45) * 0.36, y + Math.sin(a + 0.45) * 0.36]], 0.045, c); } }
  },
  sofa(p, m, y) { const t = left(p, m), b = p.base + y; p.flat(t - 0.6, t + 0.6, b, b + 0.35, 0.05, DARK), p.flat(t - 0.45, t + 0.45, b + 0.25, b + 0.6, 0.06, GREEN); },
  whale(p, m, y) { const t = left(p, m), b = p.base + y; p.shape([[t - 2.6, b + 0.7], [t - 1.6, b + 0.1], [t + 1, b], [t + 2.3, b + 0.6], [t + 1.6, b + 1.3], [t - 0.6, b + 1.4]], 0.05, col('#2f5f8a')), p.shape([[t - 2.4, b + 0.7], [t - 3.4, b + 1.4], [t - 2.9, b + 0.6]], 0.05, col('#2f5f8a')), p.shape([[t - 1.2, b + 0.3], [t + 1, b + 0.1], [t + 2, b + 0.5]], 0.06, WHITE); },
  robot(p, m, y) { const t = left(p, m), b = p.base + y; p.flat(t - 0.8, t + 0.8, b, b + 1.5, 0.05, LEAD), p.flat(t - 0.6, t + 0.6, b + 1.6, b + 2.5, 0.05, PALE); for (const s of [-1, 1]) p.flat(t + s * 0.28 - 0.14, t + s * 0.28 + 0.14, b + 1.95, b + 2.25, 0.06, ORANGE), p.flat(t + s * 1.15 - 0.15, t + s * 1.15 + 0.15, b + 0.3, b + 1.3, 0.05, PALE); p.flat(t - 0.35, t + 0.35, b + 0.6, b + 1.1, 0.06, YELLOW); },
  disc(p, m, y, r) { const t = left(p, m), c = i => [Math.cos(i * 0.5236), Math.sin(i * 0.5236)], ring = k => Array.from({ length: 12 }, (_, i) => [t + c(i)[0] * r * k, p.base + y + c(i)[1] * r * k]); p.shape(ring(1), 0.05, WHITE), p.shape(ring(0.86), 0.06, BP), p.shape(ring(0.5), 0.07, YELLOW); },
  bubbles(p, y, high) { for (let i = 0; i < 14; i++) { const t = 0.4 + (mix(i * 13 + 3, 100) / 100) * (p.l - 0.8), v = p.base + y + (mix(i * 29 + 7, 100) / 100) * (high - y + 1.4), r = 0.08 + (i % 4) * 0.05; p.shape(Array.from({ length: 8 }, (_, k) => [t + Math.cos(k * 0.785) * r, v + Math.sin(k * 0.785) * r]), 0.02, i % 2 ? col('#9f7fc4') : col('#8fc8dc')); } },
  baskets(p, y, ...at) { for (const m of at) { const t = left(p, m), b = p.base + y; box(p, t - 0.03, t + 0.03, 0, 0.55, b + 0.5, b + 0.55, DARK), box(p, t - 0.24, t + 0.24, 0.3, 0.76, b - 0.12, b + 0.12, WOOD), box(p, t - 0.32, t + 0.32, 0.22, 0.84, b + 0.1, b + 0.34, FRUIT[Math.round(m) % 2 ? 0 : 2]); } },
  // a floor of planks in front of a café, with a dark rail
  deck(p, m0, m1, o) { const [t0, t1] = [left(p, m1), left(p, m0)], b = p.base; box(p, t0, t1, 0, o, b, b + 0.14, CRATE); for (const y of [0.35, 0.6, 0.85]) box(p, t0, t1 - 1.2, o - 0.06, o, b + y, b + y + 0.12, DARK), box(p, t0, t0 + 0.06, 0.9, o, b + y, b + y + 0.12, DARK); for (const t of [t0 + 0.05, (t0 + t1 - 1.2) / 2, t1 - 1.25]) box(p, t - 0.05, t + 0.05, o - 0.09, o + 0.02, b, b + 1, DARK); },
  // Wagner Hall: its middle goes up to a small flat top
  wagner(p, m, w, h) { const t = left(p, m), y = p.top, z = p.base + h, q = [[t - w / 2, y], [t + w / 2, y], [t + 0.7, z], [t - 0.7, z]]; brick(p, RED, ...[q[1], q[0], q[3], q[2]].map(v => p.P(v[0], 0.04, v[1]))); for (const s of [1, -1]) tiles(p, SLATE, ...(s > 0 ? [[w / 2, 0.2, y], [0.7, 0.2, z], [0.7, -6, z], [w / 2, -6, y]] : [[-0.7, 0.2, z], [-w / 2, 0.2, y], [-w / 2, -6, y], [-0.7, -6, z]]).map(v => p.P(t + v[0], v[1], v[2]))), p.line([[t + (s * w) / 2, y], [t + s * 0.7, z]], 0.24, 0.22, STONE); box(p, t - 0.95, t + 0.95, -6, 0.24, z - 0.05, z + 0.2, STONE); },
  // St Martin's: a low side with a roof that leans on the tall part, narrow windows high up, turrets, and a porch as high as a house at its south end
  martin(p) {
    const { P } = p, b = p.base, l = p.l, y = b + 6.5, E = -4.6, B = -18, H = b + 13.5, ridge = b + 19.6, mid = (E + B) / 2;
    tiles(p, SLATE, P(l, 0.35, y - 0.05), P(0, 0.35, y - 0.05), P(0, E, b + 9), P(l, E, b + 9));
    for (const t of [0, l]) for (const q of [[P(t, 0, y), P(t, E, y), P(t, E, b + 9)]]) brick(p, BUFF, ...q), brick(p, BUFF, ...q.reverse());
    block(p, 0, l, B, E, y, H, BUFF, SLATE);
    for (const [y0, h, c] of [[b + 9.05, 0.2, RED], [b + 12.9, 0.35, RED], [H - 0.15, 0.18, GREEN]]) box(p, 0, l, E, E + (c === GREEN ? 0.3 : 0.06), y0, y0 + h, c);
    box(p, 0, l, E - 0.1, E + 0.02, H, H + 0.45, BUFF);
    // six groups of narrow windows under red arches
    for (let i = 0; i < 6; i++) for (const e of i % 2 ? [-1.1, 0, 1.1] : [-0.6, 0.6]) light(p, 3.8 + i * 7.1 + e, b + 9.6, b + 12.6, 0.62, E + 0.04, RED);
    for (let i = 0; i < 7; i++) block(p, 0.05 + i * 7.1, 0.75 + i * 7.1, E, E + 0.45, y + 2, H - 1.2, BUFF, STONE);
    tiles(p, SLATE, P(l + 0.2, E + 0.4, H), P(-0.2, E + 0.4, H), P(-0.2, mid, ridge), P(l + 0.2, mid, ridge)), tiles(p, SLATE, P(-0.2, B - 0.4, H), P(l + 0.2, B - 0.4, H), P(l + 0.2, mid, ridge), P(-0.2, mid, ridge));
    brick(p, BUFF, P(l, B, H), P(l, E, H), P(l, mid, ridge)), brick(p, BUFF, P(0, E, H), P(0, B, H), P(0, mid, ridge));
    for (const [t, o, r, y1, y2] of [[l + 0.2, E, 1.1, 15.4, 19.5], [l + 0.2, B, 1.1, 15.4, 19.5], [-0.2, B, 1, 15, 18.6]]) spire(p, t, o, r, b, b + y1, b + y2, BUFF, SLATE), turned(p, t, o, 8, [[r + 0.08, b + 13.4], [r + 0.08, b + 13.8]], RED);
    // the south porch
    const s = l + 3.35, w = 6.5, o = 1.32, f = b + 8.4;
    block(p, s - w / 2, s + w / 2, -11, o - 0.02, b, f, BUFF), gable(p, s, w, f, 4.9, o, 12, RED, SLATE);
    light(p, s, b + 0.1, b + 7.6, 4.3, o + 0.02, RED, DEEP, 0, 0.5), light(p, s, b + 0.1, b + 7, 3.5, o + 0.08, STONE, DARK, 0, 0.18);
    for (const e of [-0.85, 0.85]) light(p, s + e, b + 0.1, b + 3.3, 1.35, o + 0.14, STONE, WOOD);
    p.flat(s - 1.3, s + 1.3, b + 3.9, b + 5.1, o + 0.14, STONE);
    for (const [e, h] of [[-1.05, 10.2], [0, 11], [1.05, 10.2]]) light(p, s + e, b + 8.7, b + h, 0.55, o + 0.04, STONE);
    for (const e of [-1, 1]) block(p, s + e * 3.25 - 0.45, s + e * 3.25 + 0.45, o - 0.5, o + 0.55, b, b + 7.6, BUFF, STONE), gable(p, s + e * 3.25, 0.95, b + 7.6, 0.9, o + 0.55, 0.9, BUFF, STONE);
    // the north end: two stepped buttresses, a round stair with a cone on it, and a gable for the bells
    for (const t of [-1.2, -5.1]) block(p, t - 0.8, t + 0.8, -4, -0.1, b, b + 7.4, BUFF, STONE), block(p, t - 0.7, t + 0.7, -4, -0.9, b + 7.4, b + 10.8, BUFF, STONE), gable(p, t, 1.5, b + 10.8, 1.5, -0.9, 3.1, BUFF, SLATE);
    block(p, -5.9, 0, -14, -2.6, b, b + 9.4, BUFF, SLATE), spire(p, -3.1, -2.4, 1.5, b, b + 11, b + 14.6, BUFF, TILE, 12);
    for (const z of [3, 6.2, 9]) light(p, -3.1, b + z, b + z + 1.3, 0.35, -0.86, null, DARK);
    block(p, -0.5, 0.4, -13.2, -9.4, H, ridge - 0.6, BUFF, STONE); for (const e of [-0.9, 0.9]) p.flat(-0.45, 0.35, ridge - 3.4, ridge - 1.2, mid + e, DARK);
  },
  // the church of rough stone: a pointed middle with a round-headed window in four lights, and a door under round arches
  stone(p) {
    const { P } = p, b = p.base, m = p.l / 2, w = 7.4, up = (q, o) => plaster(p, RAG, ...q.map(v => P(m + v[0], o, v[1])));
    up([[w / 2, b], [-w / 2, b], [-w / 2, p.top], [w / 2, p.top]], 0.3), up([[w / 2, p.top], [-w / 2, p.top], [0, b + 14.5]], 0.3);
    for (const s of [-1, 1]) both(p, P(m + (s * w) / 2, 0, b), P(m + (s * w) / 2, 0.3, b), P(m + (s * w) / 2, 0.3, p.top), P(m + (s * w) / 2, 0, p.top), RAG);
    for (const s of [1, -1]) { tiles(p, SLATE, ...(s > 0 ? [[w / 2 + 0.2, 0.5, p.top - 0.2], [0, 0.5, b + 14.7], [0, -30, b + 14.7], [w / 2 + 0.2, -30, p.top - 0.2]] : [[0, 0.5, b + 14.7], [-w / 2 - 0.2, 0.5, p.top - 0.2], [-w / 2 - 0.2, -30, p.top - 0.2], [0, -30, b + 14.7]]).map(v => P(m + v[0], v[1], v[2]))); p.line([[m + (s * w) / 2, p.top - 0.1], [m, b + 14.5]], 0.35, 0.52, STONE); }
    light(p, m, b + 5.4, b + 10.8, 4.6, 0.34, STONE, STONE, 1, 0.3); for (const t of [-1.65, -0.55, 0.55, 1.65]) light(p, m + t, b + 5.6, b + 8.2, 0.8, 0.4, STONE, GLASS, 1, 0.1);
    turned({ ...p, P: (a, o, y) => p.P(a, y, b + 9.4 + o) }, m, 0, 12, [[0.75, 0.42], [0.75, 0.46], [0, 0.46]], GLASS);
    for (const t of [m - 5.2, m + 5.2]) { for (const e of [-0.55, 0.55]) light(p, t + e, b + 4.8, b + 7.6, 0.7, 0.03, STONE, GLASS, 1, 0.12); light(p, t, b, b + 2.6, 1.1, 0.03, STONE, WOOD, 0, 0.2); }
    box(p, m - 1.9, m + 1.9, 0.3, 1.08, b, b + 3.4, RAG), up([[1.9, b], [-1.9, b], [-1.9, b + 3.4], [1.9, b + 3.4]], 1.1), up([[2.1, b + 3.4], [-2.1, b + 3.4], [0, b + 5.1]], 1.1), both(p, P(m - 2.2, 1.2, b + 3.3), P(m, 1.2, b + 5.2), P(m, 0.3, b + 5.2), P(m - 2.2, 0.3, b + 3.3), STONE), both(p, P(m + 2.2, 1.2, b + 3.3), P(m, 1.2, b + 5.2), P(m, 0.3, b + 5.2), P(m + 2.2, 0.3, b + 3.3), STONE);
    light(p, m, b, b + 3.3, 1.8, 1.13, STONE, WOOD, 1, 0.25);
  },
  sainsbury(p) {
    const { P } = p, b = p.base, l = p.l, y = p.top, B = -11;
    box(p, 7, l - 8, -0.1, 0.02, y, y + 0.6, TILE), box(p, 7, l - 8, 0, 0.6, y - 0.12, y + 0.02, STONE);
    // the long roof of dark tiles with small round-headed windows in it
    tiles(p, TILE, P(l - 8, 0.6, y), P(7, 0.6, y), P(7, B / 2, b + 15.2), P(l - 8, B / 2, b + 15.2)), tiles(p, TILE, P(7, B, y), P(l - 8, B, y), P(l - 8, B / 2, b + 15.2), P(7, B / 2, b + 15.2));
    for (let i = 0; i < 6; i++) { const t = 10.4 + i * 6.7; box(p, t - 0.7, t + 0.7, -4, -0.9, y + 0.7, y + 2.3, LEAD), light(p, t, y + 0.9, y + 2.7, 1, -0.86, WHITE, GLASS, 1, 0.14); }
    // big blind arches, and low ones with bars at the pavement
    for (let i = 0; i < 6; i++) { const t = 10.4 + i * 6.7; light(p, t, b + 5.2, b + 9.4, 4.6, 0.03, DEEP, BLIND, 1, 0.4), box(p, t - 2.6, t + 2.6, 0, 0.18, b + 4.9, b + 5.15, STONE); for (const e of [-1.55, 1.55]) { p.shape([[t + e - 1.2, b + 0.3], [t + e + 1.2, b + 0.3], [t + e + 1.2, b + 2.3], [t + e + 0.6, b + 2.75], [t + e - 0.6, b + 2.75], [t + e - 1.2, b + 2.3]], 0.03, DARK); for (let k = -2; k < 3; k++) p.flat(t + e + k * 0.45 - 0.03, t + e + k * 0.45 + 0.03, b + 0.3, b + 2.3, 0.07, GREEN); } block(p, t + 2.95, t + 3.75, 0, 0.35, b, b + 9.8, RED, STONE); }
    // the south tower with its clock under a curved top
    block(p, l - 7.6, l, -7.6, 0.4, b, b + 13.4, RED, LEAD);
    const m = l - 3.8, arc = Array.from({ length: 9 }, (_, i) => [m + Math.cos((i * Math.PI) / 8) * 2.3, b + 13.4 + Math.sin((i * Math.PI) / 8) * 2]); p.shape(arc, 0.42, RED), p.line(arc, 0.3, 0.5, STONE), box(p, l - 7.8, l + 0.2, -7.8, 0.6, b + 13.2, b + 13.5, STONE);
    const ring = r => Array.from({ length: 12 }, (_, i) => [m + Math.cos(i * 0.5236) * r, b + 13.4 + Math.sin(i * 0.5236) * r]); p.shape(ring(1.15), 0.52, STONE), p.shape(ring(1), 0.54, WHITE), p.line([[m, b + 13.4], [m, b + 14.2]], 0.08, 0.57, DARK), p.line([[m, b + 13.4], [m + 0.5, b + 13.1]], 0.08, 0.57, DARK);
    light(p, m, b + 3.6, b + 8.4, 3, 0.43, DEEP, BLIND, 1, 0.35);
    // the north block with its slats, and the way in: two tall arches of glass
    block(p, -0.2, 7, -9, 0.35, b, b + 13, RED, LEAD), box(p, -0.4, 7.2, -9.2, 0.6, b + 12.7, b + 13.1, STONE);
    for (const t of [2, 5]) { p.flat(t - 0.9, t + 0.9, b + 9.4, b + 11.8, 0.38, DARK); for (let k = 0; k < 6; k++) p.flat(t - 0.9, t + 0.9, b + 9.5 + k * 0.4, b + 9.65 + k * 0.4, 0.42, LEAD); light(p, t, b + 3.6, b + 7.6, 1.8, 0.38, DEEP, BLIND, 1, 0.25); }
    for (const t of [-6.5, -2.5]) { light(p, t, b + 0.05, b + 8.4, 3.3, -2.36, STONE, GLASS, 1, 0.25); for (const e of [-0.55, 0.55]) p.flat(t + e - 0.05, t + e + 0.05, b, b + 7.8, -2.3, DARK); for (const z of [2.6, 4.6, 6.6]) p.flat(t - 1.6, t + 1.6, b + z, b + z + 0.1, -2.3, DARK); }
  },
  // the petrol station: a white roof with a green edge over the pumps, south of its shop
  garage(p) {
    const b = p.base, T0 = -20.5, T1 = -4.5, O0 = -20, O1 = -5;
    box(p, T0, T1, O0, O1, b + 4.9, b + 5.7, WHITE); for (const [t0, t1, o0, o1] of [[T0 - 0.05, T1 + 0.05, O1, O1 + 0.05], [T0 - 0.05, T1 + 0.05, O0 - 0.05, O0], [T0 - 0.05, T0, O0, O1], [T1, T1 + 0.05, O0, O1]]) box(p, t0, t1, o0, o1, b + 4.9, b + 5.45, BP);
    p.S.quad(p.P(T0, O0, b + 4.88), p.P(T1, O0, b + 4.88), p.P(T1, O1, b + 4.88), p.P(T0, O1, b + 4.88), WHITE, 0.8);
    for (const t of PUMPS.along) for (const o of PUMPS.out) box(p, t - 0.9, t + 0.9, o - 0.5, o + 0.5, b - 0.2, b + 0.18, PALE), box(p, t - 0.16, t + 0.16, o - 0.16, o + 0.16, b, b + 4.95, BP), box(p, t + 0.3, t + 0.85, o - 0.28, o + 0.28, b + 0.1, b + 1.75, WHITE), box(p, t + 0.29, t + 0.86, o - 0.3, o + 0.3, b + 1.2, b + 1.6, BP);
  },
};
