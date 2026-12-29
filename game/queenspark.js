// Queen's Park's own things: the pond with its island and deck, the brook over rocks, tennis courts, playground, fences, seats, lamps and
// bushes, and its buildings: both arched gateways, the clock tower, the drinking fountain, the café and the tennis club. Where it all is stands
// in queensmap.js and queensdata.js. Made by looking at photographs, which are not used as pictures here; heights are estimates.
import * as THREE from 'three';
import { col, cols, mix } from './paint.js';
import { PATH, PLAIN as FLAT } from './ground.js';
import { ARCH, BARS, BOARD, BRICK, CLOCK, CRAZY, DOOR, IVY, Kit, MESH, PLAIN, SASH, TILE, WHITE } from './prestonkit.js';
import { ARCHES, COURTS, DECK, FOUNTAIN, ISLAND, LOW_COURTS, PLAY, POND, SHRUBS, STONES, STREAM, TOWER } from './queensmap.js';
import { BOARDS, GATE, WATER, away, inside, place } from './queensdata.js';

const LINE = col('#dedbd2'), COURT_GREEN = col('#64946e'), COURT_RED = col('#a5604c'), HARD = col('#5f8f74'), GRASS = col('#7f9656'), SAND = col('#d9c08c'), RUBBER = col('#4b4a4c'), BLACK = col('#22262a'), WIRE = col('#3f7a66'), POSTS = col('#2c6152'), WOOD = cols('#8f7758', '#9b8364', '#7f694e'), BIN = col('#26292b'), LAMP = col('#23402f'), GLASS = col('#efe9d2'),
  ROCK = cols('#8f8d86', '#a09c92', '#7e7d79', '#aaa598'), POOL = cols('#4f6461', '#465a58', '#58706a'), FOAM = col('#dfe8ea'), LEAF = cols('#5d7f3c', '#6d8a45', '#4f6f35', '#7f9a4c', '#58783c'), DARK_LEAF = cols('#3f5a2e', '#48642f', '#38522b'), REED = cols('#8f9a55', '#7c8f4a', '#a89a5c'), LILY = cols('#6f8f4a', '#5f8040'), PINK = col('#e6b8c4'), EDGE = col('#cfc8b6'), FLAGS = col('#c9c0ac'), PLANK = cols('#a08a6c', '#93805f', '#ad9676'),
  STONE = col('#c9c4b6'), PALE = col('#dad5c8'), SHADE = col('#aeaa9e'), RED = col('#9a5a48'), BUFF = col('#cfc0a0'), COPPER = col('#7fae9c'), BLUE = col('#3a6fa0'), TERRA = col('#b8755a'), RENDER = col('#efece2'), ROOF = col('#8a5a46'), TIMBER = col('#a5835a'), STEEL = col('#b4bcc0'), TOY = cols('#c8432f', '#2f74b8', '#e0a92e'), CREAM = col('#ecebe4'), NET = col('#e8e6de'), STOP = col('#b32a30'), STAKE = col('#7d6a50'), DUCK = cols('#6d5a44', '#8d8f91', '#ecebe4'), DARK = col('#2a2c2e');
const closed = p => [...p, p[0]], mid = p => [0, 1].map(i => p.reduce((s, q) => s + q[i], 0) / p.length), scaled = (p, k) => { const m = mid(p); return p.map(v => [0, 1].map(i => m[i] + (v[i] - m[i]) * k)); };

export function* queensPark(C, scene, mats, letters) {
  const g = C.queens, K = new Kit(C), root = new THREE.Group(), fl = (x, z) => K.fl(x, z), free = (x, z, r = 0.3) => g.gap(x, z) > r && !C.indoors(x, z);
  root.name = 'queens park';
  K.slab = (q, lift, color, sort = FLAT, near = false, high = null, size = 1.8) => Kit.prototype.slab.call(K, q, lift, color, sort, near, high, size); // small pieces: the ground bends a lot here, and grass must not lie over a floor or a path

  // ---- the pond: one level sheet of water, with a pale stone edge where the ground lets it
  const level = () => WATER;
  K.slab(POND, 0, POOL[0], FLAT, false, level, 14), K.slab(scaled(POND, 0.8), 0.012, POOL[1], FLAT, false, level, 14);
  K.along(closed(POND), 1.6, (x, z, dx, dz, k) => { const a = [x, z], b = [x + dx * 1.65, z + dz * 1.65], y = q => Math.max(WATER - 0.05, Math.min(WATER + 0.5, fl(...q))) - 0.35; K.beam(K.at(x, z).S, [a[0], y(a), a[1]], [b[0], y(b), b[1]], 0.42, 0.46, EDGE); });
  K.slab(ISLAND, 0.03, GRASS, FLAT, false, g.isle, 1.6);
  K.along(closed(ISLAND), 0.9, (x, z, dx, dz, k) => K.rock(K.at(x, z).S, x, z, 0.4 + mix(k, 30) / 90, 0.5, ROCK[k % 4], WATER - 0.1));
  { // bushes on the island, under the map's own trees
    const isle = []; for (let i = 0; i < 26; i++) { const x = 2182 + mix(i * 7 + 1, 175) / 10, z = 734 + mix(i * 13 + 4, 240) / 10; if (inside(ISLAND, x, z) && away(closed(ISLAND), x, z) > 0.8) isle.push([x, z]); }
    isle.forEach(([x, z], i) => K.bush(K.at(x, z).F, x, z, 0.8 + mix(i, 40) / 50, i % 2 ? DARK_LEAF[i % 3] : LEAF[i % 5], 9, g.isle(x, z) - fl(x, z), 1.4));
  }
  yield;
  { // the deck: boards on posts, a rail round its outer sides
    const y = WATER + BOARDS, S = K.at(...DECK[0]).S;
    K.face(S, BOARD, DECK.map(([x, z]) => [x, y, z]), null, PLANK[0]);
    closed(DECK).forEach((a, i, l) => { const b = l[i + 1]; if (b) for (const s of [1, -1]) K.face(S, PLAIN, [[a[0], y - 0.25, a[1]], [b[0], y - 0.25, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], [(b[1] - a[1]) * s, 0, (a[0] - b[0]) * s], PLANK[1], 0.75); });
    for (const [x, z] of DECK.filter((_, i) => i % 4 === 0)) K.at(x, z).s.box(x, WATER - 0.5, z, 0.16, 0.75, 0.16, PLANK[2]);
  }
  // reeds and flags in the shallow parts, lilies, and ducks
  for (let i = 0; i < 70; i++) { const p = POND[(i * 11) % POND.length], m = [2183, 765], q = 0.02 + mix(i, 40) / 900, x = p[0] + (m[0] - p[0]) * q + mix(i * 3, 20) / 20, z = p[1] + (m[1] - p[1]) * q + mix(i * 5, 20) / 20; if (!inside(POND, x, z) || inside(ISLAND, x, z) || away(closed(DECK), x, z) < 1.8 || i % 7 > 3) continue; K.spikes(K.at(x, z).s, x, z, 1.1 + mix(i, 30) / 60, REED[i % 3], Math.max(fl(x, z), WATER - 0.3) - fl(x, z), 16); }
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 1 + (i % 9) * 0.55, x = 2172 + Math.cos(a) * r, z = 793 + Math.sin(a) * r * 1.5, w = 0.24 + mix(i, 20) / 90; if (!inside(scaled(POND, 0.93), x, z)) continue; const S = K.at(x, z).s; K.face(S, PLAIN, Array.from({ length: 7 }, (_, k) => [x + Math.cos(k * 0.9) * w, WATER + 0.03, z + Math.sin(k * 0.9) * w]), null, LILY[i % 2]); if (i % 6 === 0) K.turned(S, x, WATER + 0.03, z, [[0.04, 0], [0.12, 0.09], [0.03, 0.12]], PINK, 6); }
  for (const [i, [x, z, a]] of [[2166, 772, 1], [2167.4, 774, 1.4], [2184, 786, 3], [2208, 727, 2], [2206.4, 729, 2.3], [2176, 800, 5], [2170, 764, 0.4]].entries()) { const S = K.at(x, z).s, c = DUCK[i % 3], X = Math.sin(a), Z = Math.cos(a); K.turned(S, x, WATER - 0.02, z, [[0.14, 0], [0.2, 0.08], [0.12, 0.18], [0, 0.2]], c, 7), K.turned(S, x - X * 0.14, WATER + 0.02, z - Z * 0.14, [[0.11, 0], [0.1, 0.12], [0, 0.16]], c, 6), K.turned(S, x + X * 0.17, WATER + 0.12, z + Z * 0.17, [[0.05, 0], [0.05, 0.12], [0.08, 0.15], [0.07, 0.25], [0, 0.28]], i % 3 ? c : POSTS, 6), S.box(x + X * 0.27, WATER + 0.3, z + Z * 0.27, 0.05, 0.03, 0.05, TOY[2]); }
  yield;

  // ---- the brook, with rocks on both sides, and the way of flat stones to the clock tower
  for (let i = 0; i + 1 < STREAM.length; i++) {
    const [a, b] = [STREAM[i], STREAM[i + 1]];
    K.strip(a, b, 1.5, 0.05, POOL[i % 3], false); if (i % 2) K.strip([a[0] + (b[0] - a[0]) * 0.7, a[1] + (b[1] - a[1]) * 0.7], b, 1.1, 0.058, FOAM);
    K.along([a, b], 0.9, (x, z, dx, dz, k) => { for (const s of [-1, 1]) { const X = x - dz * s * 1.05, Z = z + dx * s * 1.05; if (g.gap(X, Z) > 0.4 && !g.pond(X, Z)) K.rock(K.at(x, z).S, X, Z, 0.42 + mix(k + i * 5 + s, 40) / 80, 0.35 + mix(k * 3 + i, 30) / 60, ROCK[(k + i + s + 1) % 4]); } });
  }
  for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 3 + (i % 7), x = 2203 + Math.cos(a) * r, z = 676 + Math.sin(a) * r * 1.5; if (g.gap(x, z) > 0.6 && away(STREAM, x, z) > 1.5) i % 3 ? K.rock(K.at(x, z).S, x, z, 0.5 + mix(i, 50) / 80, 0.5 + mix(i, 30) / 60, ROCK[i % 4]) : K.spikes(K.at(x, z).s, x, z, 1, REED[i % 3]); }
  for (let i = 0; i + 1 < STONES.length; i++) K.strip(STONES[i], STONES[i + 1], 2, 0.075, FLAGS, false);
  for (const p of [STONES, g.paths.get(9021)?.p || []]) K.along(p, 0.95, (x, z, dx, dz, k) => { for (const s of [-0.5, 0.5]) { const m = 0.42 + mix(k + s * 2, 12) / 120, X = x - dz * s, Z = z + dx * s; K.slab(Array.from({ length: 5 }, (_, j) => { const w = m * (0.8 + mix(k * 5 + j + s * 2, 30) / 100); return [X + Math.cos(j * 1.2566 + k) * w, Z + Math.sin(j * 1.2566 + k) * w]; }), 0.1, ROCK[(k + (s > 0 ? 2 : 0)) % 4 === 2 ? 1 : 3], FLAT, true); } });
  yield;

  // ---- tennis courts
  const edge = ([a, b, c, d]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.hypot(c[0] - b[0], c[1] - b[1]), [o, p, q, long, wide] = l > w ? [a, b, d, l, w] : [b, c, a, w, l], U = [(p[0] - o[0]) / long, (p[1] - o[1]) / long], V = [(q[0] - o[0]) / wide, (q[1] - o[1]) / wide]; return { long, wide, at: (s, t) => [o[0] + U[0] * s + V[0] * t, o[1] + U[1] * s + V[1] * t] }; };
  const tennis = (q, inner) => {
    const { at, long, wide } = edge(q), line = (a, b, c, d) => K.strip(at(a, b), at(c, d), 0.09, 0.085, LINE), s = long / 23.77, t = wide / 10.97;
    K.slab(q, 0.07, inner);
    for (const y of [0, 1.37 * t, wide - 1.37 * t, wide]) line(0, y, long, y);
    for (const x of [0, long]) line(x, 0, x, wide);
    for (const x of [5.49 * s, long - 5.49 * s]) line(x, 1.37 * t, x, wide - 1.37 * t);
    line(5.49 * s, wide / 2, long - 5.49 * s, wide / 2);
    const a = at(long / 2, -0.6), b = at(long / 2, wide + 0.6), P = K.at(...a).s; K.sheer(P, MESH, a, b, fl(...a) + 0.1, fl(...b) + 0.1, 0.8, BLACK, 0.5), K.beam(P, [a[0], fl(...a) + 0.9, a[1]], [b[0], fl(...b) + 0.9, b[1]], 0.04, 0.07, NET); for (const p of [a, b]) P.box(p[0], fl(...p), p[1], 0.09, 1.05, 0.09, POSTS);
  };
  K.slab([[2351.5, 575.5], [2380.6, 574.4], [2381.9, 609.4], [2383.2, 644.2], [2354.2, 645.4], [2352.9, 610.5]], 0.055, HARD);
  K.slab([[2291.7, 731.1], [2305.4, 741.8], [2284.3, 771.1], [2262.5, 801.5], [2248.6, 790.8], [2270.2, 760.8]], 0.055, COURT_RED);
  for (const q of COURTS) tennis(q, col('#6f9c80')); for (const q of LOW_COURTS) tennis(q, COURT_GREEN);
  yield;

  // ---- fences: posts always seen from near, wire and bars as pictures
  const TALL = { rail: 0.95, bow: 0.95, mesh: 3 };
  for (const [kind, p] of g.fences) for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / (kind === 'mesh' ? 3 : 2.4))), high = TALL[kind], c = kind === 'mesh' ? WIRE : kind === 'rail' ? POSTS : BLACK;
    for (let k = 0; k < m; k++) {
      const P = t => [a[0] + ((b[0] - a[0]) * t) / m, a[1] + ((b[1] - a[1]) * t) / m], [A, B] = [P(k), P(k + 1)], T = K.at(...A), [ya, yb] = [fl(...A), fl(...B)];
      K.sheer(kind === 'mesh' ? T.S : T.s, kind === 'mesh' ? MESH : BARS, A, B, ya, yb, high, c), T.s.tag = [PLAIN, 0, 0, 0], T.s.box(A[0], ya - 0.1, A[1], 0.07, high + 0.18, 0.07, c);
      if (k === m - 1) T.s.box(B[0], yb - 0.1, B[1], 0.07, high + 0.18, 0.07, c);
      if (kind === 'mesh') K.beam(T.s, [A[0], ya + 2.98, A[1]], [B[0], yb + 2.98, B[1]], 0.05, 0.05, c);
    }
  }
  // ---- bushes, young trees with their stakes, lamps, seats and bins
  for (const [n, [p, wide, per, lo, hi]] of SHRUBS.entries()) K.along(p, 1 / per, (x, z, dx, dz, k) => { for (const s of wide > 1.3 ? [-0.55, 0.45] : [0]) { const o = wide * s * (0.6 + mix(k + n, 40) / 100), X = x - dz * o, Z = z + dx * o, h = lo + ((hi - lo) * mix(k * 7 + n * 3 + s * 20, 100)) / 100; if (!free(X, Z, h * 0.35) || g.pond(X, Z) || C.road(X, Z)?.d < 1.5) continue; const q = mix(k + n * 5 + s * 10, 8), t = K.at(X, Z); if (q === 7) K.spikes(t.s, X, Z, h * 0.8, REED[k % 3], 0, 18); else K.bush(t.F, X, Z, h * 0.55, q > 4 ? DARK_LEAF[q % 3] : LEAF[q], 9, 0, 1.5); } });
  for (const [i, [x, z]] of g.young.entries()) { const t = K.at(x, z), y = fl(x, z); K.turned(t.s, x, y, z, [[0.05, 0], [0.035, 2.3]], STAKE, 5); for (const s of [-0.35, 0.35]) t.s.box(x + s, y - 0.1, z, 0.08, 1.3, 0.08, WOOD[1]); t.s.box(x, y + 1.05, z, 0.75, 0.06, 0.03, BLACK); K.bush(t.F, x, z, 0.75, LEAF[i % 5], 10, 1.7, 1.5); }
  for (const [x, z] of g.lamps) { const { S, s } = K.at(x, z), y = fl(x, z); K.turned(S, x, y - 0.1, z, [[0.17, 0], [0.17, 0.35], [0.1, 0.5], [0.07, 0.6], [0.05, 3.1], [0.09, 3.15], [0.05, 3.25]], LAMP, 7), K.turned(S, x, y + 3.25, z, [[0.12, 0], [0.2, 0.4]], GLASS, 6), K.turned(S, x, y + 3.65, z, [[0.24, 0], [0.12, 0.16], [0.05, 0.22], [0.05, 0.3], [0, 0.36]], LAMP, 6), s.box(x, y + 2.8, z, 0.6, 0.04, 0.04, LAMP); }
  for (const [i, [x, z, h]] of g.seats.entries()) { const a = (h * Math.PI) / 180, F = K.frame([x, z], [x + Math.cos(a), z + Math.sin(a)], fl(x, z), { S: K.at(x, z).s, s: K.at(x, z).s }), c = WOOD[i % 3]; for (const o of [-0.22, -0.08, 0.06]) F.block(-0.85, 0.85, o, o + 0.11, 0.42, 0.46, BOARD, c); for (const y of [0.56, 0.7, 0.84]) F.block(-0.85, 0.85, 0.22, 0.26, y, y + 0.1, BOARD, c); for (const u of [-0.8, 0.8]) F.block(u - 0.03, u + 0.03, -0.24, 0.28, 0, 0.42, PLAIN, BLACK), F.block(u - 0.03, u + 0.03, 0.22, 0.28, 0.4, 0.96, PLAIN, BLACK), F.block(u - 0.03, u + 0.03, -0.24, 0.24, 0.62, 0.66, PLAIN, BLACK); }
  for (const [x, z] of g.bins) K.turned(K.at(x, z).s, x, fl(x, z), z, [[0.27, 0], [0.27, 0.9], [0.31, 0.92], [0.31, 1], [0.2, 1.15], [0, 1.2]], BIN, 10);
  yield;

  // ---- the playground: sand and dark rubber, a slide tower, a frame of logs, swings, two small houses, tables
  K.slab(PLAY, 0.05, SAND, PATH), K.slab([[2139.6, 733.6], [2150, 731.5], [2153.5, 741], [2149.6, 749.5], [2137, 744.6]], 0.062, RUBBER);
  {
    const post = (F, u, w, h, c = TIMBER, r = 0.09) => F.block(u - r, u + r, w - r, w + r, -0.2, h, PLAIN, c), slide = (F, h, c) => { for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map(t => [1.1 + (t / 8) * h * 1.7, h * (1 - (t / 8) ** 0.85) + 0.15]), q = [[a[0], -0.3, a[1]], [b[0], -0.3, b[1]], [b[0], 0.3, b[1]], [a[0], 0.3, a[1]]]; F.face(PLAIN, q, null, STEEL), F.face(PLAIN, q, [0, 0, -1], STEEL, 0.6); for (const s of [-1, 1]) for (const n of [1, -1]) F.face(PLAIN, [[a[0], s * 0.3, a[1] - 0.05], [b[0], s * 0.3, b[1] - 0.05], [b[0], s * 0.3, b[1] + 0.18], [a[0], s * 0.3, a[1] + 0.18]], [0, n], c); } };
    const F = K.frame([2150.5, 724.5], [2151.4, 724.9]); for (const u of [-1, 1]) for (const w of [-1, 1]) post(F, u, w, 4.1); F.block(-1.1, 1.1, -1.1, 1.1, 2.1, 2.22, BOARD, TIMBER); for (const [i, q] of F.walls(-1, 1, -1, 1).entries()) if (i !== 1) q.fill(BOARD, i % 2 ? TOY[0] : TIMBER, 2.2, 3), q.fill(BOARD, TIMBER, 2.2, 3, 0, q.l, -0.05); F.turned(0, 0, 4, [[1.9, 0], [0.1, 2], [0, 2.1]], TOY[0], 4, TILE, 0.785), F.turned(0, 0, 3.98, [[0, 0.02], [1.88, 0]], TIMBER, 4, PLAIN, 0.785), slide(F, 2.2, TOY[0]);
    for (let i = 0; i < 7; i++) F.block(-1.35, -1.05, -0.4, 0.4, i * 0.31, i * 0.31 + 0.06, PLAIN, TIMBER);
    // logs to climb on
    const L = K.frame([2142.5, 726], [2143.5, 726.3]); for (const [u, w, h] of [[0, 0, 2.6], [2.4, 0.5, 2.2], [4, 2.4, 2.7], [1.8, 3, 2.3], [-0.6, 2.4, 2]]) K.turned(L.P, ...L.V(u, w, -0.2), [[0.14, 0], [0.12, h + 0.2], [0, h + 0.22]], TIMBER, 7, BOARD); for (const [a, b] of [[[0, 0, 2.2], [2.4, 0.5, 1.8]], [[2.4, 0.5, 1.2], [4, 2.4, 2.3]], [[4, 2.4, 1.5], [1.8, 3, 2]], [[1.8, 3, 1.1], [-0.6, 2.4, 1.7]], [[-0.6, 2.4, 1], [0, 0, 1.6]], [[0, 0, 0.6], [1.8, 3, 0.8]]]) K.beam(L.P, L.V(...a), L.V(...b), 0.18, 0.18, TIMBER, BOARD);
    // swings in blue and yellow frames
    for (const [x, z, n, c] of [[2142.6, 740.2, 3, 1], [2155, 733, 2, 2]]) { const F = K.frame([x, z], [x + 0.93, z + 0.36]), W = n * 1.7; for (const u of [0, W]) for (const s of [-1, 1]) K.beam(F.near, F.V(u, s * 1.2, -0.1), F.V(u, s * 0.05, 2.5), 0.1, 0.1, TOY[c]); K.beam(F.near, F.V(-0.1, 0, 2.5), F.V(W + 0.1, 0, 2.5), 0.12, 0.12, TOY[c]); for (let i = 0; i < n; i++) { const u = 0.85 + i * 1.7; for (const s of [-0.22, 0.22]) F.block(u + s - 0.012, u + s + 0.012, -0.012, 0.012, 0.5, 2.5, PLAIN, BLACK, 1, false, F.near); F.block(u - 0.25, u + 0.25, -0.1, 0.1, 0.46, 0.5, PLAIN, BLACK, 1, true, F.near); } }
    for (const [x, z] of [[2158, 723.6], [2160.4, 727.4]]) { const F = K.frame([x, z], [x + 0.8, z + 0.6]); F.walls(-0.8, 0.8, -0.7, 0.7).forEach((q, i) => { i ? q.fill(BOARD, TOY[0], 0, 1.3) : q.fill(BOARD, TOY[0], 0, 1.3, 0, 0.45).fill(BOARD, TOY[0], 0, 1.3, 1.15, 1.6); }), F.roof(-0.8, 0.8, -0.7, 0.7, 1.3, 0.6, { cell: BOARD, color: TOY[1], wall: [BOARD, TOY[0]], over: 0.15 }); }
    for (const [x, z] of [[2146, 747], [2151.5, 746.2]]) { const F = K.frame([x, z], [x + 0.93, z + 0.36]); F.block(-0.9, 0.9, -0.38, 0.38, 0.7, 0.76, BOARD, WOOD[0]); for (const s of [-0.75, 0.75]) F.block(-0.9, 0.9, s - 0.13, s + 0.13, 0.42, 0.47, BOARD, WOOD[1]); for (const u of [-0.6, 0.6]) F.block(u - 0.04, u + 0.04, -0.75, 0.75, 0.34, 0.42, BOARD, WOOD[2]), F.block(u - 0.04, u + 0.04, -0.2, 0.2, 0, 0.7, BOARD, WOOD[2]); }
    for (const [x, z, c] of [[2155.4, 740.4, 0], [2151.6, 736.6, 1], [2163, 730.6, 2]]) K.turned(K.at(x, z).s, x, fl(x, z), z, [[0.08, 0], [0.08, 0.5], [0.7, 0.55], [0.75, 0.65], [0, 0.7]], TOY[c], 14);
    const F2 = closed(PLAY); for (let i = 0; i + 1 < F2.length; i++) K.beam(K.at(...F2[i]).s, [F2[i][0], fl(...F2[i]) - 0.05, F2[i][1]], [F2[i + 1][0], fl(...F2[i + 1]) - 0.05, F2[i + 1][1]], 0.12, 0.16, WOOD[2]);
  }
  yield;

  yield* gates(K, C, letters);
  yield* buildings(K, C, letters);
  yield* K.meshes(root, mats, letters);
  scene.add(root);
  return root;
}

// an opening with a round (or straight) top, right through a block of stone: u from a to b, open from o0 to o1, v from -deep to deep, up to top
function opening(F, a, b, o0, o1, deep, spring, rise, top, color, n = 14, ends = true) {
  const m = (o0 + o1) / 2, r = (o1 - o0) / 2, P = Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return rise ? [m + Math.cos(t) * r, spring + Math.sin(t) * rise] : [o0 + ((o1 - o0) * i) / n, spring]; });
  for (const s of [-1, 1]) {
    const v = deep * s, quad = (u0, u1, h0, h1) => u1 > u0 && F.face(PLAIN, [[u0, v, h0], [u1, v, h0], [u1, v, h1], [u0, v, h1]], [0, s], color, s < 0 ? 1 : 0.95);
    quad(a, o0, -0.3, top), quad(o1, b, -0.3, top);
    for (let i = 0; i < n; i++) F.face(PLAIN, [[P[i][0], v, P[i][1]], [P[i + 1][0], v, P[i + 1][1]], [P[i + 1][0], v, top], [P[i][0], v, top]], [0, s], color, s < 0 ? 1 : 0.95);
    // a moulding round the arch
    if (rise) for (let i = 0; i < n; i++) { const q = [P[i], P[i + 1]], out = p => [m + (p[0] - m) * 1.13, spring + (p[1] - spring) * 1.13]; F.face(PLAIN, [q[0], q[1], out(q[1]), out(q[0])].map(p => [p[0], v * 1.05, p[1]]), [0, s], PALE); }
  }
  for (let i = 0; i < n; i++) { const c = [(P[i][0] + P[i + 1][0]) / 2 - m, (P[i][1] + P[i + 1][1]) / 2 - spring]; F.face(PLAIN, [[P[i][0], -deep, P[i][1]], [P[i + 1][0], -deep, P[i + 1][1]], [P[i + 1][0], deep, P[i + 1][1]], [P[i][0], deep, P[i][1]]], rise ? [-c[0] / r, 0, -c[1] / rise - 0.01] : [0, 0, -1], color, 0.7); }
  for (const [u, s] of [[o0, 1], [o1, -1], ...(ends ? [[a, -1], [b, 1]] : [])]) F.face(PLAIN, [[u, -deep, -0.3], [u, deep, -0.3], [u, deep, u === a || u === b ? top : spring], [u, -deep, u === a || u === b ? top : spring]], [s, 0], color, 0.88);
}
const slab = (F, a, b, d, h0, h1, c = PALE) => F.block(a, b, -d, d, h0, h1, PLAIN, c).length && F.face(PLAIN, [[a, -d, h0], [b, -d, h0], [b, d, h0], [a, d, h0]], [0, 0, -1], c, 0.6);

function* gates(K, C, letters) {
  const { road, in: I, out: O, end: E, deep: D, thin: T } = GATE;
  for (const q of ARCHES) {
    const y = Math.min(...[-E, 0, E].map(s => K.fl(...place(q, s, 0)))) + 0.1, F = K.frame([q.x, q.z], [q.x + q.d[0], q.z + q.d[1]], y), X = 3.85;
    opening(F, -X, X, -road, road, D, 3.7, 2.2, 6.5, STONE);
    // pillars that stand out of the front, with a foot and a head
    for (const s of [-1, 1]) for (const v of [-1, 1]) { const u = s * 3.3, w = v * D; F.block(u - 0.38, u + 0.38, w - 0.14, w + 0.14, -0.3, 6.1, PLAIN, PALE), F.block(u - 0.52, u + 0.52, w - 0.22, w + 0.22, -0.3, 0.75, PLAIN, SHADE), F.block(u - 0.52, u + 0.52, w - 0.22, w + 0.22, 5.85, 6.15, PLAIN, PALE); }
    slab(F, -X - 0.12, X + 0.12, D + 0.18, 6.15, 6.42), slab(F, -X, X, D + 0.05, 6.42, 6.95, STONE), slab(F, -X - 0.35, X + 0.35, D + 0.42, 6.95, 7.2);
    if (q.square) for (let i = 0; i < 28; i++) for (const v of [-1, 1]) F.block(-X + i * 0.3 - 0.05, -X + i * 0.3 + 0.1, v * (D + 0.12) - 0.1, v * (D + 0.12) + 0.1, 6.78, 6.95, PLAIN, PALE, 1, false, F.near); // small blocks under the ledge
    if (q.square) { // a stepped top with a ball, and round stones on the front
      slab(F, -3.1, 3.1, D - 0.15, 7.2, 7.75, STONE), slab(F, -1.9, 1.9, D - 0.3, 7.75, 8.3, STONE), slab(F, -2, 2, D - 0.2, 8.3, 8.42), F.turned(0, 0, 8.42, [[0.35, 0], [0.18, 0.18], [0.4, 0.5], [0.43, 0.75], [0.3, 1.05], [0, 1.18]], PALE, 10);
      for (const s of [-1, 1]) for (const v of [-1, 1]) { const m = [s * 2.35, 5.45], P = (r, i) => [m[0] + Math.cos(i * 0.6283) * r, v * (D + 0.05), m[1] + Math.sin(i * 0.6283) * r]; F.face(PLAIN, Array.from({ length: 10 }, (_, i) => P(0.34, i)), [0, v], PALE), F.face(PLAIN, Array.from({ length: 10 }, (_, i) => P(0.24, i)).map(p => [p[0], p[1] + v * 0.02, p[2]]), [0, v], SHADE); }
    } else { // a small gable on steps, and an urn
      slab(F, -2.7, 2.7, D - 0.2, 7.2, 7.7, STONE), F.roof(-1.5, 1.5, -D + 0.25, D - 0.25, 7.7, 0.001, { cell: PLAIN, color: STONE, wall: [PLAIN, STONE], over: 0 });
      for (const v of [-1, 1]) F.face(PLAIN, [[-1.9, v * (D - 0.2), 7.7], [1.9, v * (D - 0.2), 7.7], [0, v * (D - 0.2), 8.55]], [0, v], PALE); for (const s of [-1, 1]) F.face(PLAIN, [[s * 1.9, -D + 0.2, 7.7], [s * 1.9, D - 0.2, 7.7], [0, D - 0.2, 8.55], [0, -D + 0.2, 8.55]], [s * 0.4, 0, 0.9], STONE, 0.95);
      F.turned(0, 0, 8.45, [[0.3, 0], [0.12, 0.2], [0.12, 0.35], [0.36, 0.7], [0.3, 0.95], [0.4, 1], [0.1, 1.15], [0, 1.4]], PALE, 10);
    }
    // the ways through for people on foot
    for (const s of [-1, 1]) {
      const a = s > 0 ? I - 0.12 : -E, b = s > 0 ? E : -I + 0.12, m = (s * (I + O)) / 2, w = (O - I) / 2;
      opening(F, a, b, m - w, m + w, T, q.square ? 2.75 : 2.15, q.square ? 0 : 0.8, 3.7, STONE, q.square ? 1 : 10);
      slab(F, a - 0.12, b + 0.12, T + 0.15, 3.7, 3.95);
      if (q.square) slab(F, a, b, T - 0.1, 3.95, 4.4, STONE), F.turned(m, 0, 4.4, [[0.28, 0], [0.14, 0.12], [0.3, 0.35], [0.33, 0.55], [0.22, 0.8], [0, 0.9]], PALE, 9);
      else { for (const v of [-1, 1]) F.face(PLAIN, [[a, v * T, 3.95], [b, v * T, 3.95], [(a + b) / 2, v * T, 4.75]], [0, v], PALE); for (const e of [-1, 1]) F.face(PLAIN, [[e < 0 ? a : b, -T, 3.95], [e < 0 ? a : b, T, 3.95], [(a + b) / 2, T, 4.75], [(a + b) / 2, -T, 4.75]], [e * 0.4, 0, 0.9], STONE, 0.95); F.turned(m, 0, 4.65, [[0.3, 0], [0.34, 0.2], [0.26, 0.5], [0.06, 0.7], [0.05, 0.95], [0, 1]], SHADE, 9); }
    }
    if (q.square) for (const s of [-1, 1]) { const u = s * 3.3, P = Array.from({ length: 12 }, (_, i) => [u + Math.cos(i * 0.5236) * 0.33, D + 0.18, 2.6 + Math.sin(i * 0.5236) * 0.33]); F.face(PLAIN, P, [0, 1], STOP, 1, F.near), F.face(PLAIN, [[u - 0.22, D + 0.2, 2.54], [u + 0.22, D + 0.2, 2.54], [u + 0.22, D + 0.2, 2.67], [u - 0.22, D + 0.2, 2.67]], [0, 1], CREAM, 1, F.near); }
    yield;
  }
  { // the board at the north way in
    const F = K.frame([2262, 541.5], [2263, 541.2]); for (const u of [0, 1.5]) F.block(u - 0.05, u + 0.05, -0.05, 0.05, -0.2, 1.9, PLAIN, BLACK, 1, true, F.near); F.block(0, 1.5, -0.03, 0.03, 0.8, 1.85, PLAIN, BLACK, 1, true, F.near);
    if (letters) label(F, letters, "Queen's Park", F.wall([0, -0.03], [1.5, -0.03]), 0.75, 1.55, 0.18, CREAM);
  }
}

function* buildings(K, C, letters) {
  const H = C.queens.hand;
  { // ---- the clock tower: rough stone below, red brick with pale corners, a stone storey with openings, a green copper bell for a roof
    const F = K.frame([2305.4, 717.4], [2310.3, 721.3]), W = F.l, D = 6.2, m = [W / 2, D / 2];
    F.block(-0.5, W + 0.5, -0.5, D + 0.5, -0.8, 0.35, PLAIN, SHADE), F.block(0, W, 0, D, -0.5, 2, CRAZY, STONE), slab2(F, -0.12, W + 0.12, -0.12, D + 0.12, 2, 2.25, PALE);
    const sq = (r, h0, h1, cell, c) => F.block(m[0] - r, m[0] + r, m[1] - r, m[1] + r, h0, h1, cell, c), belt = (r, h0, h1, c = PALE) => slab2(F, m[0] - r, m[0] + r, m[1] - r, m[1] + r, h0, h1, c);
    sq(2.15, 2.25, 4.3, CRAZY, STONE), belt(2.3, 4.3, 4.6);
    const w = sq(1.75, 4.6, 11.4, BRICK, RED);
    for (const q of w) { for (let i = 0; i < 14; i++) for (const e of [0, 1]) { const l = i % 2 ? 0.55 : 0.36; q.fill(PLAIN, PALE, 4.65 + i * 0.48, 4.65 + i * 0.48 + 0.42, e ? q.l - l : 0, e ? q.l : l, 0.03); } for (const h of [5.4, 7.4, 9.4]) q.fill(PLAIN, DARK, h, h + 1, 1.6, 1.9, 0.03), q.band(h - 0.12, h, PALE, 0.07, 1.45, 2.05); }
    w[0].pic(DOOR, 1.75, -0.1 + 4.6, 0.01, 0.01), belt(1.95, 11.4, 11.75);
    const top = sq(1.78, 11.75, 14.5, PLAIN, STONE);
    for (const q of top) q.fill(PLAIN, BLUE, 12, 14.25, 0.65, 2.91, 0.03), q.pic(CLOCK, 1.78, 12.05, 2.15, 2.15, WHITE, { out: 0.06 });
    belt(2.05, 14.5, 14.8);
    const bell = sq(1.5, 14.8, 16.9, PLAIN, STONE); for (const q of bell) for (const s of [0.8, 2.2]) q.pic(ARCH, s, 14.95, 0.95, 1.75, PALE, { out: 0.03 });
    belt(1.85, 16.9, 17.2);
    F.turned(...m, 17.2, [[2.35, 0], [2.1, 0.35], [1.85, 1], [1.3, 1.75], [0.55, 2.15], [0.42, 2.6], [0.3, 2.9], [0, 3]], COPPER, 4, PLAIN, 0.785), F.turned(...m, 20, [[0.05, 0], [0.05, 0.8], [0.2, 0.9], [0.2, 1.15], [0, 1.25]], PALE, 8);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) F.turned(m[0] + a * 1.75, m[1] + b * 1.75, 14.8, [[0.2, 0], [0.12, 0.15], [0.2, 0.4], [0, 0.7]], PALE, 7);
    F.wall([0, 0], [W, 0]).pic(DOOR, W / 2, 0.35, 1.1, 1.6, LAMP, { out: 0.05 });
  }
  yield;
  { // ---- the drinking fountain: a square roof of terracotta on pillars, on steps with eight sides
    const [x, z] = FOUNTAIN, F = K.frame([x, z], [x + 0.96, z - 0.28]);
    F.turned(0, 0, -0.5, [[3, 0], [3, 0.68], [2.6, 0.68], [2.6, 0.86], [2.2, 0.86], [2.2, 1.04], [0, 1.05]], ROCK[1], 8, PLAIN, 0.3927);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) F.turned(a * 1.05, b * 1.05, 0.54, [[0.3, 0], [0.3, 0.5], [0.2, 0.6], [0.2, 2.1], [0.32, 2.3]], TERRA, 8);
    for (const t of [0, 1]) { const G = t ? K.frame([x, z], [x + 0.28, z + 0.96], F.y) : F; opening(G, -1.35, 1.35, -0.8, 0.8, 1.34, 2.5, 0.7, 3.8, TERRA, 10, false); }
    slab2(F, -1.55, 1.55, -1.55, 1.55, 3.8, 4.05, BUFF), F.block(-1.3, 1.3, -1.3, 1.3, 4.05, 4.5, PLAIN, TERRA), slab2(F, -1.42, 1.42, -1.42, 1.42, 4.5, 4.65, BUFF);
    F.turned(0, 0, 4.65, [[1.25, 0], [1.2, 0.5], [0.95, 1], [0.5, 1.35], [0.2, 1.45], [0.2, 1.7], [0.3, 1.8], [0, 2.3]], TERRA, 10); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) F.turned(a * 1.3, b * 1.3, 4.65, [[0.2, 0], [0.14, 0.2], [0.2, 0.4], [0, 0.9]], BUFF, 7);
    F.turned(0, 0, 0.54, [[0.35, 0], [0.22, 0.2], [0.22, 0.9], [0.6, 1.1], [0.6, 1.2], [0, 1.15]], ROCK[1], 10);
  }
  { // ---- the café and the toilets by the playground: low and white under tiles
    const A = K.frame([2129, 750.6], [2132.8, 752]), w = A.block(0, A.l, 0, 8.9, -0.6, 2.7, PLAIN, RENDER); A.roof(0, A.l, 0, 8.9, 2.7, 1.4, { in0: 1.9, in1: 1.9, cell: TILE, color: ROOF, edge: CREAM });
    w[1].fill(PLAIN, DARK, 0.95, 2.2, 1.2, 4.6, 0.02).band(0.85, 0.97, WOOD[0], 0.35, 1, 4.8).pic(DOOR, 6.4, 0, 0.95, 2.05, LAMP).pic(SASH, 7.9, 1, 0.9, 1);
    if (letters) label(A, letters, 'Cafe', w[1], 2.9, 2.44, 0.26, LAMP);
    const B = K.frame([2134.5, 733.4], [2138.6, 734.8]), v = B.block(0, B.l, 0, 9.9, -0.6, 2.6, PLAIN, RENDER); B.roof(0, B.l, 0, 9.9, 2.6, 1.5, { in0: 2, in1: 2, cell: TILE, color: ROOF, edge: CREAM });
    v[1].pic(DOOR, 2, 0, 0.95, 2.05, LAMP).pic(DOOR, 7.6, 0, 0.95, 2.05, LAMP).row(SASH, 3, 1.6, 0.8, 0.6, WHITE, { from: 2.8, to: 7 }), v[3].row(SASH, 4, 1.6, 0.8, 0.6), v[1].fill(PLAIN, RED, 0, 0.5, 0, v[1].l, 0.02), v[3].fill(PLAIN, RED, 0, 0.5, 0, v[3].l, 0.02);
  }
  { // ---- the tennis club: long and low, of brick, under a wide flat-looking roof
    const F = K.frame([2361.2, 665.6], [2376.4, 655.2]), F2 = K.frame([2356, 657.8], [2371.2, 647.4]), y = Math.max(F.y, F2.y), G = K.frame([2356, 657.8], [2371.2, 647.4], y), w = G.block(0, G.l, 0, 9.4, -1.5, 2.6, BRICK, RED);
    w[0].pic(DOOR, 9, 0, 1.6, 2.1, LAMP).row(SASH, 5, 0.9, 1.8, 1.3, WHITE, { from: 0.6, to: 7.6 }).row(SASH, 4, 0.9, 1.8, 1.3, WHITE, { from: 10.4, to: G.l - 0.4 }), w[2].row(SASH, 6, 1.2, 1.5, 1), w[1].row(SASH, 2, 1.1, 1.6, 1.1), w[3].row(SASH, 2, 1.1, 1.6, 1.1);
    G.roof(0, G.l, 0, 9.4, 2.6, 1.7, { over: 0.9, cell: TILE, color: col('#6d5a4e'), wall: [BOARD, CREAM], edge: CREAM });
  }
  yield;
}
const slab2 = (F, u0, u1, v0, v1, h0, h1, c) => { F.block(u0, u1, v0, v1, h0, h1, PLAIN, c), F.face(PLAIN, [[u0, v0, h0], [u1, v0, h0], [u1, v1, h0], [u0, v1, h0]], [0, 0, -1], c, 0.6); };
// plain letters on a wall
function label(F, letters, text, W, s, h, size, color) { const m = F.V(...W.at(s, h, 0.05)), a = F.V(...W.at(s - 1, h, 0)), b = F.V(...W.at(s + 1, h, 0)), l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = F.N(...W.n), e = -n[2] * (b[0] - a[0]) + n[0] * (b[2] - a[2]) < 0 ? 1 : -1; letters.write(F.pens.t, text, m, [(e * (b[0] - a[0])) / l, (e * (b[2] - a[2])) / l], [n[0], n[2]], size, W.l * 0.9, color); }
