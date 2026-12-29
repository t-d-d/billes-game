// Preston Park's grounds: the velodrome's banked track with the grass steps beside it, lawns and courts, the rose garden, hedges and
// fences, seats, the playground, the churchyard, and the Rockery with its rocks, waterfall and stairs. Where it all is stands in
// prestonmap.js and prestondata.js. Made by looking at photographs, which are not used as pictures here. The buildings are in
// prestonhouses.js. It is made in steps when the car comes near, in squares of 120 m, and small things are drawn only from near.
import * as THREE from 'three';
import { col, cols, mix } from './paint.js';
import { PATH, PLAIN as FLAT } from './ground.js';
import { BARS, BOARD, BRICK, CRAZY, FLINT, IVY, Kit, MESH, PLAIN, TILE } from './prestonkit.js';
import { houses } from './prestonhouses.js';
import { BEDS, COURTS, PLAY, ROCKERY, ROSES, TODDLERS, WALLED } from './prestonmap.js';
import { HILL, POND, ROUND, STREAM, TERRACE, TOWER, TRACK, away, inside, onStair } from './prestondata.js';

const TARMAC = col('#8b8b8e'), LINE = col('#dedbd2'), GRASS = col('#7f9656'), BRIGHT = col('#86a552'), CONCRETE = col('#b9b4a6'), CLAY = col('#b8654c'), BLUE = col('#4a8dbb'), DEEP = col('#1f4f9c'), COURT_GREEN = col('#64946e'), GRIT = col('#c9bfa9'), GREY = col('#8d8f91'), SAND = col('#d9c08c'), RUBBER = col('#8a4a3c'), EARTH = col('#5c4a38'), PAVING = col('#b9afa0'), RED_PAVING = col('#a8705c'),
  FENCE_GREEN = col('#2c6152'), BLACK = col('#22262a'), HOOP = col('#3a4a44'), WIRE = col('#3f7a66'), HEDGE = cols('#4f7038', '#587a3e', '#466532'), FLINTY = col('#b4b1a8'), BRICKY = col('#b08a74'), COPING = col('#bdb5a4'), WOOD = cols('#8f7758', '#9b8364', '#7f694e'), STAKE = col('#7d6a50'), BIN = col('#24433a'),
  ROCK = cols('#8f8d86', '#a09c92', '#7e7d79', '#aaa598'), WATER = col('#4d5f5c'), FOAM = col('#dfe8ea'), LEAF = cols('#5d7f3c', '#6d8a45', '#4f6f35', '#7f9a4c', '#8a9a58'), CONIFER = cols('#3f5f3a', '#35543a', '#4a6b46', '#5d7a62'), BIG_LEAF = cols('#5f8038', '#6c8c40'), HEATHER = cols('#a4677c', '#8a5a7a', '#b87f6a', '#c9a24a'), ROSE = cols('#c93f4c', '#e58fa0', '#f1e6dc', '#e6b34a', '#d9603c', '#b8325a'), HAY = cols('#b9a866', '#a89a5c', '#8f9a55'), YEW = cols('#3f5a2e', '#48642f', '#38522b'), TOMB = cols('#a9a598', '#97948a', '#b8b3a4'), DEAD = col('#9a8468'),
  TIMBER = col('#a5835a'), TEAL = col('#1f9a92'), STEEL = col('#b4bcc0'), ROPE = col('#c9b48a'), YELLOW = col('#e0a92e'), NET = col('#e8e6de'), TOY = cols('#c8432f', '#2f74b8', '#e0a92e');
const closed = p => [...p, p[0]], mid = p => [0, 1].map(i => p.reduce((s, q) => s + q[i], 0) / p.length);
// a shape made smaller or larger round its middle
const scaled = (p, k) => { const m = mid(p); return p.map(v => [0, 1].map(i => m[i] + (v[i] - m[i]) * k)); };

export function* prestonPark(C, scene, mats, letters) {
  const g = C.parkland, K = new Kit(C), root = new THREE.Group(), v = g.velo, fl = (x, z) => K.fl(x, z), free = (x, z, r = 0.3) => g.gap(x, z) > r && !C.indoors(x, z);
  root.name = 'preston park';
  const top = (x, z) => { const y = fl(x, z); return y + g.rise(x, z, y); };

  // ---- the track: quads from section to section, as high as the car rides on it
  const sec = (s, d) => v.spot(s, d), put = (R, q, color, sort, lift = 0.07) => { // q: [spot, height above the ground]
    const up = (q[1][0][0] - q[0][0][0]) * (q[2][0][1] - q[0][0][1]) - (q[1][0][1] - q[0][0][1]) * (q[2][0][0] - q[0][0][0]) < 0; R.tag = [sort, 128, 0, 0];
    for (const j of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const [p, h] = q[j]; R.v(p[0], fl(...p) + h + lift, p[1], 0, 1, 0, color, 1, p[0] / 6, p[1] / 6); }
  };
  for (let i = 0; i < v.n; i++) {
    const h = v.high[i], k = v.high[(i + 1) % v.n], { R } = K.at(...sec(i, -3)), at = (s, d, y) => [sec(s, d), y], L = (d, w, c) => put(R, [at(i, d, h * (1 + d / TRACK)), at(i + 1, d, k * (1 + d / TRACK)), at(i + 1, d - w, k * (1 + (d - w) / TRACK)), at(i, d - w, h * (1 + (d - w) / TRACK))], c, FLAT, 0.085);
    for (const [a, b] of [[0, -3.5], [-3.5, -7]]) put(R, [at(i, a, h * (1 + a / TRACK)), at(i + 1, a, k * (1 + a / TRACK)), at(i + 1, b, k * (1 + b / TRACK)), at(i, b, h * (1 + b / TRACK))], TARMAC, PATH);
    L(-6.2, 0.1, BLACK), L(-6.98, 0.22, BLUE), L(-0.05, 0.12, LINE);
    // the outer edge comes down to the grass
    put(R, [at(i, 0, h), at(i + 1, 0, k), at(i + 1, 0.7, 0), at(i, 0.7, 0)], CONCRETE, FLAT, 0.05);
  }
  { // the finish, by the grandstand: a white line right across
    let s = 0, best = 1e9; for (let i = 0; i < v.n; i++) { const p = sec(i, 0), d = Math.hypot(p[0] - 617, p[1] + 1312); if (d < best) (best = d), (s = i); }
    for (const [o, w, c] of [[0, 0.09, LINE], [-0.05, 0.028, BLACK]]) for (const [a, b] of [[0, -3.5], [-3.5, -7]]) { const h = v.mid(v.high, s); put(K.at(...sec(s, 0)).R, [[sec(s + o, a), h * (1 + a / TRACK)], [sec(s + o + w, a), h * (1 + a / TRACK)], [sec(s + o + w, b), h * (1 + b / TRACK)], [sec(s + o, b), h * (1 + b / TRACK)]], c, FLAT, c === LINE ? 0.09 : 0.095); }
  }
  yield;
  // ---- the grass steps in the corner, each with an edge of concrete, and the stair up the middle
  {
    const E = 0.45, half = v.long / 2, high = p => top(...p), cell = (a0, a1, d0, d1, c, lift = 0.05) => { const e = 0.012, m = (d0 + d1) / 2, S = a => v.from + v.turn * a, q = [[a0, d0], [a1, d0], [a1, d1], [a0, d1]].map(([a, d]) => { const p = sec(S(a), d + (d < m ? e : -e)); return [sec(S(a), d), high(p) - fl(...sec(S(a), d))]; }); put(K.at(...q[0][0]).R, q, c, FLAT, lift); };
    for (let a = 0; a < v.long; a++) for (let k = 0; k < 3; k++) {
      const hole = Math.abs(a + 0.5 - half) * 3.6 < 1.8 + 1.9; // the stair is here
      const parts = hole ? [[a, Math.min(a + 1, half - 1.7 / 3.6)], [Math.max(a, half + 1.7 / 3.6), a + 1]].filter(([p, q]) => q - p > 0.02) : [[a, a + 1]], d0 = TERRACE[k], d1 = TERRACE[k + 1];
      for (const [p, q] of parts) {
        for (const [m, n, c] of [[d0, d0 + E, CONCRETE], [d0 + E, (d0 + d1) / 2, GRASS], [(d0 + d1) / 2, d1, GRASS]]) cell(p, q, m, n, c);
        const [A, B] = [p, q].map(t => sec(v.from + v.turn * t, d0)), [Y, Z] = [A, B].map((w, i) => high(sec(v.from + v.turn * [p, q][i], d0 + 0.02)) + 0.05), n = v.normal[(Math.round(v.from + v.turn * a) + v.n) % v.n];
        K.face(K.at(...A).S, PLAIN, [[A[0], fl(...A) - 0.1, A[1]], [B[0], fl(...B) - 0.1, B[1]], [B[0], Z, B[1]], [A[0], Y, A[1]]], [-n[0], 0, -n[1]], CONCRETE);
      }
    }
    const S = v.from + v.turn * half, w = 1.7 / 3.6;
    for (let d = TERRACE[0] - 1.7, y0 = null; d < TERRACE[2] + 0.4; d += 0.1) { const p = sec(S, d + 0.05), y = top(...p), a = sec(S - w, d), b = sec(S + w, d), c = sec(S + w, d + 0.1), e = sec(S - w, d + 0.1), P = K.at(...p).S, n = v.normal[Math.round(S) % v.n]; K.face(P, PLAIN, [a, b, c, e].map(q => [q[0], y + 0.06, q[1]]), null, CONCRETE, 1.02), y0 !== null && y - y0 > 0.04 && K.face(P, PLAIN, [[a[0], y0 - 0.1, a[1]], [b[0], y0 - 0.1, b[1]], [b[0], y + 0.06, b[1]], [a[0], y + 0.06, a[1]]], [-n[0], 0, -n[1]], CONCRETE, 0.75), (y0 = y); }
    for (const [a, b] of g.rails) for (const q of [a, b]) K.at(...q).s.box(q[0], top(...q), q[1], 0.05, 1, 0.05, FENCE_GREEN);
    for (const [a, b] of g.rails) K.beam(K.at(...a).s, [a[0], top(...a) + 0.96, a[1]], [b[0], top(...b) + 0.96, b[1]], 0.06, 0.06, FENCE_GREEN);
  }
  yield;

  // ---- courts and greens
  const edge = ([a, b, c, d]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.hypot(c[0] - b[0], c[1] - b[1]), [o, u, v_, long, wide] = l > w ? [a, b, d, l, w] : [b, c, a, w, l], U = [(u[0] - o[0]) / long, (u[1] - o[1]) / long], V = [(v_[0] - o[0]) / wide, (v_[1] - o[1]) / wide]; return { long, wide, at: (s, t) => [o[0] + U[0] * s + V[0] * t, o[1] + U[1] * s + V[1] * t] }; };
  const tennis = (q, ground, inner, net = true) => {
    const { at, long, wide } = edge(q), L = 23.77, W = 10.97, s = (long - L) / 2, t = (wide - W) / 2, line = (a, b, c, d) => K.strip(at(s + a, t + b), at(s + c, t + d), 0.09, 0.085, LINE);
    if (inner !== ground) K.slab([[s, t], [s + L, t], [s + L, t + W], [s, t + W]].map(p => at(...p)), 0.075, inner);
    for (const y of [0, 1.37, W - 1.37, W]) line(0, y, L, y);
    for (const x of [0, L]) line(x, 0, x, W);
    for (const x of [5.49, L - 5.49]) line(x, 1.37, x, W - 1.37);
    line(5.49, W / 2, L - 5.49, W / 2);
    if (net) { const a = at(s + L / 2, t - 0.8), b = at(s + L / 2, t + W + 0.8); K.sheer(K.at(...a).s, MESH, a, b, fl(...a) + 0.1, fl(...b) + 0.1, 0.8, BLACK, 0.5), K.beam(K.at(...a).s, [a[0], fl(...a) + 0.9, a[1]], [b[0], fl(...b) + 0.9, b[1]], 0.04, 0.07, NET); for (const p of [a, b]) K.at(...p).s.box(p[0], fl(...p), p[1], 0.09, 1.05, 0.09, FENCE_GREEN); }
  };
  { // the club's courts lie on one floor of red clay, and the park's in two blocks of blue
    for (const q of [[[552.4, -1297.8], [562.4, -1266.4], [590, -1274.2], [618.1, -1283], [608, -1315], [579.7, -1306.4]], [[533.9, -1367.6], [548, -1308], [595, -1321.6], [577, -1380.4]]]) K.slab(q, 0.06, CLAY);
    for (const q of [[[824.1, -828.7], [767.1, -877.1], [785.2, -898.5], [790.8, -897.5], [844.6, -852.6]], [[800.6, -800.4], [743.5, -849.2], [763.1, -872.5], [819.9, -824.1]]]) K.slab(q, 0.06, BLUE);
  }
  for (const [kind, q] of COURTS) {
    const e = edge(q);
    if (kind === 'clay') tennis(q, CLAY, CLAY);
    else if (kind === 'hard') tennis(q, BLUE, COURT_GREEN);
    else if (kind === 'padel') { K.slab(q, 0.075, DEEP); const s = (a, b, c, d) => K.strip(e.at(a, b), e.at(c, d), 0.06, 0.085, LINE); s(3, 0, 3, e.wide), s(e.long - 3, 0, e.long - 3, e.wide), s(3, e.wide / 2, e.long - 3, e.wide / 2); closed(q).forEach((a, i, l) => { const b = l[i + 1]; if (b) K.sheer(K.at(...a).s, MESH, a, b, fl(...a), fl(...b), 3, WIRE); }); }
    else if (kind === 'grit') K.slab(q, 0.065, GRIT, PATH);
    else if (kind === 'ball') { // grey ground with painted rings, and a basket at each end
      K.slab(q, 0.06, GREY), K.slab([[1, 1], [e.long - 1, 1], [e.long - 1, e.wide - 1], [1, e.wide - 1]].map(p => e.at(...p)), 0.07, col('#7f8a92'));
      const s = (a, b, c, d) => K.strip(e.at(a, b), e.at(c, d), 0.08, 0.085, LINE), m = e.wide / 2, ring = (x, r, a0, a1) => { for (let i = 0; i < 12; i++) { const [a, b] = [i, i + 1].map(k => a0 + ((a1 - a0) * k) / 12); s(x + Math.cos(a) * r, m + Math.sin(a) * r, x + Math.cos(b) * r, m + Math.sin(b) * r); } };
      for (const y of [1, e.wide - 1]) s(1, y, e.long - 1, y); for (const x of [1, e.long / 2, e.long - 1]) s(x, 1, x, e.wide - 1);
      ring(e.long / 2, 1.8, 0, 6.283), ring(2.4, 5.6, -1.4, 1.4), ring(e.long - 2.4, 5.6, 1.74, 4.54);
      for (const [x, w] of [[1.2, 1], [e.long - 1.2, -1]]) { const p = e.at(x, m), b = e.at(x + w * 1.1, m), P = K.at(...p).s, y = fl(...p), l = e.at(x + w * 1.1, m - 0.9), r = e.at(x + w * 1.1, m + 0.9), n = e.at(x + w * 2, m); P.box(p[0], y, p[1], 0.14, 3.3, 0.14, FENCE_GREEN), K.beam(P, [p[0], y + 3.2, p[1]], [b[0], y + 3.2, b[1]], 0.1, 0.1, FENCE_GREEN), K.beam(P, [l[0], y + 2.9, l[1]], [r[0], y + 2.9, r[1]], 0.05, 1.05, LINE), K.turned(P, (b[0] + n[0]) / 2, y + 2.85, (b[1] + n[1]) / 2, [[0.23, 0.16], [0.24, 0.2], [0.21, 0.2]], TOY[0], 10); }
    }
    else if (kind === 'wicket') K.slab(q, 0.06, col('#a8b86a'));
    else if (kind === 'nets') { K.slab(q, 0.06, COURT_GREEN); const y = fl(...mid(q)); for (let i = 0; i <= 3; i++) { const a = e.at(0, (e.wide * i) / 3), b = e.at(e.long * 0.6, (e.wide * i) / 3); K.sheer(K.at(...a).s, MESH, a, b, y - 0.1, y, 3.2, WIRE, 1); for (let k = 0; k < 5; k++) { const p = e.at((e.long * 0.6 * k) / 4, (e.wide * i) / 3); K.at(...p).s.box(p[0], fl(...p), p[1], 0.08, 3.3, 0.08, GREY); } } const a = e.at(0, 0), b = e.at(0, e.wide); K.sheer(K.at(...a).s, MESH, a, b, y - 0.1, y - 0.1, 3.2, WIRE, 1); const t = [[0, 0], [e.long * 0.6, 0], [e.long * 0.6, e.wide], [0, e.wide]].map(p => { const w = e.at(...p); return [w[0], y + 3.2, w[1]]; }); for (const n of [1, -1]) K.pic(K.at(...a).s, MESH, t, [0, n, 0], WIRE, 1, 12, 7); }
    else if (kind === 'bowls') { K.slab(q, 0.05, BRIGHT); closed(q).forEach((a, i, l) => l[i + 1] && K.strip(a, l[i + 1], 0.4, 0.06, EARTH)); }
  }
  // the two old bowling greens: short bright grass, now with outdoor gym things and tyres on one of them
  const GREENS = [[[894.8, -770.4], [921.2, -799.6], [890, -825.2], [865.5, -796.4]], [[857.6, -801.6], [883.6, -830], [854.4, -855.4], [829.4, -827.2]]];
  for (const q of GREENS) K.slab(q, 0.05, BRIGHT);
  for (let i = 0; i < 9; i++) { const x = 846 + (i % 3) * 5.6, z = -838 + Math.floor(i / 3) * 5.2, S = K.at(x, z).s, y = fl(x, z); if (i % 2) K.turned(S, x, y, z, [[0.3, 0.02], [0.55, 0.05], [0.6, 0.16], [0.55, 0.28], [0.3, 0.3], [0.28, 0.1]], BLACK, 12); else S.box(x, y, z, 0.1, 2.3, 0.1, FENCE_GREEN), S.box(x + 1.4, y, z, 0.1, 2.3, 0.1, FENCE_GREEN), S.box(x + 0.7, y + 2.2, z, 1.5, 0.07, 0.07, YELLOW), i % 4 && S.box(x + 0.7, y + 0.4, z, 1.4, 0.08, 0.35, YELLOW); }
  yield;

  // ---- paving: round the clock tower, by the cafés, and the round spot in the rose garden
  const disc = (x, z, r, lift, c, sort, r0 = 0, near = false, n = 28) => { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map(k => (k / n) * 6.28319), P = (t, q) => [x + Math.cos(t) * q, z + Math.sin(t) * q]; K.slab(r0 ? [P(a, r0), P(b, r0), P(b, r), P(a, r)] : [[x, z], P(a, r), P(b, r)], lift, c, sort, near); } };
  disc(...TOWER, 7.4, 0.06, PAVING, FLAT);
  disc(...ROUND, 7, 0.095, RED_PAVING, FLAT), disc(...ROUND, 4.6, 0.1, PAVING, FLAT), disc(...ROUND, 4.3, 0.105, RED_PAVING, FLAT, 3.2), disc(...ROUND, 1.5, 0.108, RED_PAVING, FLAT);
  K.slab([[652, -1098], [661, -1075], [690, -1084], [698, -1080], [698, -1094], [690, -1108], [676, -1111]], 0.06, PAVING);
  K.slab([[925, -757], [957, -753], [957, -737], [950, -731], [931, -731], [926, -740]], 0.09, RED_PAVING);
  // the brick floor at the south tip, between the four balustrades
  K.slab([[953.6, -633], [958.8, -632.6], [972, -633.8], [981, -639.5], [974, -652], [958, -651], [951.6, -644]], 0.1, RED_PAVING);
  for (const [x, z] of [[957, -635.9], [960.3, -632.9], [964.4, -632.1], [968.8, -633], [971.2, -635.3], [972.4, -638.5]]) if (g.gap(x, z) > 0.2) K.turned(K.at(x, z).s, x, fl(x, z), z, [[0.13, 0], [0.13, 0.15], [0.09, 0.2], [0.08, 0.75], [0.11, 0.8], [0.09, 0.9], [0, 1]], BLACK, 7);
  yield;

  // ---- the rose garden: beds with a brown edge in short grass
  K.slab(ROSES, 0.045, GRASS);
  for (const [b, q] of BEDS.entries()) {
    K.slab(q, 0.09, EARTH, FLAT, false, null, 3);
    const ring = closed(q);
    for (let i = 0; i + 1 < ring.length; i++) K.beam(K.at(...ring[i]).s, [ring[i][0], fl(...ring[i]) - 0.05, ring[i][1]], [ring[i + 1][0], fl(...ring[i + 1]) - 0.05, ring[i + 1][1]], 0.06, 0.2, WOOD[2]);
    const x0 = Math.min(...q.map(p => p[0])), x1 = Math.max(...q.map(p => p[0])), z0 = Math.min(...q.map(p => p[1])), z1 = Math.max(...q.map(p => p[1])), hue = ROSE[b % 6];
    for (let x = x0, k = b * 97; x < x1; x += 0.95) for (let z = z0; z < z1; z += 0.95) {
      k++; const X = x + mix(k, 50) / 90, Z = z + mix(k + 3, 50) / 90; if (!inside(q, X, Z) || away(ring, X, Z) < 0.3 || g.gap(X, Z) < 0.1) continue;
      const t = K.at(X, Z), h = 0.42 + mix(k * 3, 30) / 100, y = fl(X, Z); K.bush(k % 3 ? t.f : t.F, X, Z, h, LEAF[k % 5], 6, 0, 1.6);
      t.s.tag = [PLAIN, 0, 0, 0]; for (let i = 0; i < 4; i++) { const a = i * 2.2 + k, r = h * 0.55, p = [X + Math.cos(a) * r, y + h * (1.05 + mix(k + i, 40) / 90), Z + Math.sin(a) * r], s = 0.075; for (let e = 0; e < 3; e++) { const [m, n] = [e, e + 1].map(w => [p[0] + Math.cos(w * 2.0944) * s, p[1], p[2] + Math.sin(w * 2.0944) * s]); K.face(t.s, PLAIN, [m, n, [p[0], p[1] + 0.09, p[2]]], [Math.cos(e * 2.0944 + 1.05) * 0.7, 0.7, Math.sin(e * 2.0944 + 1.05) * 0.7], mix(k + i, 5) ? hue : ROSE[(b + 2) % 6]); } }
    }
    if (b % 5 === 4) yield;
  }
  yield;

  // ---- fences, hedges and walls
  const TALL = { rail: 1.1, bow: 0.95, mesh: 3, hedge: 1.4, 'low hedge': 0.9, flint: 1.5, brick: 2 };
  for (const [n, [kind, p]] of g.fences.entries()) {
    const high = TALL[kind];
    if (kind === 'hedge' || kind === 'low hedge') {
      const w = kind === 'hedge' ? 0.5 : 0.38; let last = null;
      const go = (x, z, dx, dz, i) => { const j = mix(i * 7 + n * 31, 40) / 100 - 0.2, a = w * (0.9 + mix(i + n, 30) / 100), q = { x, z, y: fl(x, z) - 0.1, h: high * (0.92 + j * 0.5), n: [-dz, dx], w: a }; if (last) hedge(last, q); last = q; };
      let end = p[0]; K.along(p, 1.5, (x, z, dx, dz, i) => { go(x, z, dx, dz, i), (end = [dx, dz]); }), go(...p.at(-1), ...(end.length ? end : [1, 0]), 99);
      cap(p[0], p[1], w, high), cap(p.at(-1), p.at(-2), w, high);
      K.along(p, 1.1, (x, z, dx, dz, i) => K.bush(K.at(x, z).f, x + dz * (i % 2 ? 0.3 : -0.3), z, 0.42, HEDGE[i % 3], 5, high - 0.45, 1));
      continue;
    }
    if (kind === 'flint' || kind === 'brick') { for (let i = 0; i + 1 < p.length; i++) K.along([p[i], p[i + 1]], 3, () => {}), wall(p[i], p[i + 1], high, kind === 'flint' ? FLINT : BRICK, kind === 'flint' ? FLINTY : BRICKY); continue; }
    const velo = kind === 'rail' && g.velo.at(...p[0]) && Math.abs(g.velo.at(...p[0]).d) < 0.8, c = kind === 'mesh' ? WIRE : velo ? FENCE_GREEN : HOOP;
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / (kind === 'mesh' ? 3 : 2.4)));
      for (let k = 0; k < m; k++) {
        const P = t => [a[0] + ((b[0] - a[0]) * t) / m, a[1] + ((b[1] - a[1]) * t) / m], [A, B] = [P(k), P(k + 1)], T = K.at(...A), [ya, yb] = [A, B].map(q => (velo ? top(...q) : fl(...q)));
        K.sheer(kind === 'mesh' ? T.s : velo ? T.S : T.s, kind === 'mesh' ? MESH : BARS, A, B, ya, yb, high, c), T.s.tag = [PLAIN, 0, 0, 0], T.s.box(A[0], ya - 0.1, A[1], 0.07, high + 0.18, 0.07, c);
        if (k === m - 1) T.s.box(B[0], yb - 0.1, B[1], 0.07, high + 0.18, 0.07, c);
      }
    }
    if (n % 9 === 8) yield;
  }
  function hedge(a, b) { const { S } = K.at(a.x, a.z), V = (q, s, h, k = 1) => [q.x + q.n[0] * q.w * s * k, q.y + h, q.z + q.n[1] * q.w * s * k], c = HEDGE[Math.abs(Math.round(a.x + a.z)) % 3]; for (const s of [1, -1]) K.face(S, IVY, [V(a, s, 0), V(b, s, 0), V(b, s, b.h * 0.85), V(a, s, a.h * 0.85)], [a.n[0] * s, 0, a.n[1] * s], c, 0.92), K.face(S, IVY, [V(a, s, a.h * 0.85), V(b, s, b.h * 0.85), V(b, s, b.h, 0.55), V(a, s, a.h, 0.55)], [a.n[0] * s * 0.6, 0.6, a.n[1] * s * 0.6], c); K.face(S, IVY, [V(a, 1, a.h, 0.55), V(b, 1, b.h, 0.55), V(b, -1, b.h, 0.55), V(a, -1, a.h, 0.55)], null, c, 1.06); }
  function cap(p, q, w, high) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, d = [(p[0] - q[0]) / l, (p[1] - q[1]) / l], y = fl(...p) - 0.1, V = (s, h) => [p[0] - d[1] * w * s, y + h, p[1] + d[0] * w * s]; K.face(K.at(...p).S, IVY, [V(-1, 0), V(1, 0), V(0.6, high), V(-0.6, high)], [d[0], 0, d[1]], HEDGE[0], 0.95); }
  function wall(a, b, high, cell, c) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 4)); for (let k = 0; k < m; k++) { const P = t => [a[0] + ((b[0] - a[0]) * t) / m, a[1] + ((b[1] - a[1]) * t) / m], [A, B] = [P(k), P(k + 1)], { S } = K.at(...A), A3 = [A[0], fl(...A) - 0.3, A[1]], B3 = [B[0], fl(...B) - 0.3, B[1]]; K.beam(S, A3, B3, 0.34, high + 0.3, c, cell), K.beam(S, [A3[0], A3[1] + high + 0.3, A3[2]], [B3[0], B3[1] + high + 0.3, B3[2]], 0.44, 0.1, COPING); } for (const [p, q] of [[a, b], [b, a]]) { const d = [(p[0] - q[0]) / l, (p[1] - q[1]) / l], y = fl(...p) - 0.3; K.face(K.at(...p).S, cell, [[-0.17, 0], [0.17, 0], [0.17, high + 0.3], [-0.17, high + 0.3]].map(([s, h]) => [p[0] - d[1] * s, y + h, p[1] + d[0] * s]), [d[0], 0, d[1]], c); } }
  yield;

  // ---- seats of wood with black ends, bins, and rows of low wooden posts
  for (const [i, [x, z, h]] of g.seats.entries()) { const a = (h * Math.PI) / 180, F = K.frame([x, z], [x + Math.cos(a), z + Math.sin(a)], fl(x, z), { S: K.at(x, z).s, s: K.at(x, z).s }), c = WOOD[i % 3]; for (const o of [-0.22, -0.08, 0.06]) F.block(-0.85, 0.85, o, o + 0.11, 0.42, 0.46, BOARD, c); for (const y of [0.56, 0.7, 0.84]) F.block(-0.85, 0.85, 0.22, 0.26, y, y + 0.1, BOARD, c); for (const u of [-0.8, 0.8]) F.block(u - 0.03, u + 0.03, -0.24, 0.28, 0, 0.42, PLAIN, BLACK), F.block(u - 0.03, u + 0.03, 0.22, 0.28, 0.4, 0.96, PLAIN, BLACK), F.block(u - 0.03, u + 0.03, -0.24, 0.24, 0.62, 0.66, PLAIN, BLACK); }
  for (const [x, z] of g.bins) K.turned(K.at(x, z).s, x, fl(x, z), z, [[0.27, 0], [0.27, 0.9], [0.31, 0.92], [0.31, 1], [0.2, 1.15], [0, 1.2]], BIN, 10);
  for (const [x, z] of g.stakes) { const P = K.at(x, z).s; (P.tag = [BOARD, 0, 0, 0]), K.turned(P, x, fl(x, z) - 0.1, z, [[0.1, 0], [0.1, 0.72], [0.06, 0.8], [0, 0.82]], STAKE, 6); }
  yield;

  // ---- the playground: sand, two wooden towers under bright roofs with a rope bridge between them, slides, swings
  K.slab(PLAY, 0.05, SAND, PATH), K.slab(TODDLERS, 0.05, RUBBER);
  {
    const tower = (x, z, h, turn) => { const F = K.frame([x, z], [x + Math.cos(turn), z + Math.sin(turn)]); for (const u of [-1, 1]) for (const w of [-1, 1]) F.block(u - 0.09, u + 0.09, w - 0.09, w + 0.09, -0.2, h + 2, PLAIN, TIMBER); F.block(-1.1, 1.1, -1.1, 1.1, h - 0.12, h, BOARD, TIMBER); for (const [i, q] of F.walls(-1, 1, -1, 1).entries()) if (i !== 1) q.fill(BOARD, i % 2 ? TEAL : TIMBER, h, h + 0.8), q.fill(BOARD, TIMBER, h, h + 0.8, 0, q.l, -0.05); F.turned(0, 0, h + 1.9, [[1.9, 0], [0.1, 1.5], [0, 1.6]], TEAL, 4, TILE, 0.785), F.turned(0, 0, h + 1.88, [[0, 0.02], [1.88, 0]], TIMBER, 4, PLAIN, 0.785); return F; };
    const A = tower(848, -938, 2, 0.3), B = tower(857, -935, 2.6, 0.3), D = tower(866, -940, 1.6, -0.5), slide = (F, h, c) => { for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map(t => [1.1 + (t / 8) * h * 1.7, h * (1 - (t / 8) ** 0.85) + 0.15]); F.face(PLAIN, [[a[0], -0.3, a[1]], [b[0], -0.3, b[1]], [b[0], 0.3, b[1]], [a[0], 0.3, a[1]]], null, STEEL); F.face(PLAIN, [[a[0], -0.3, a[1]], [b[0], -0.3, b[1]], [b[0], 0.3, b[1]], [a[0], 0.3, a[1]]], [0, 0, -1], STEEL, 0.6); for (const s of [-1, 1]) for (const n of [1, -1]) F.face(PLAIN, [[a[0], s * 0.3, a[1] - 0.05], [b[0], s * 0.3, b[1] - 0.05], [b[0], s * 0.3, b[1] + 0.18], [a[0], s * 0.3, a[1] + 0.18]], [0, n], c); } };
    slide(B, 2.6, TOY[0]), slide(D, 1.6, TOY[1]);
    const p = A.V(1.1, 0, 2), q = B.V(-1.1, 0, 2.6), P = K.at(850, -936).s; for (let i = 0; i < 12; i++) { const at = t => p.map((w, k) => w + (q[k] - w) * t - (k === 1 ? Math.sin(t * 3.14) * 0.35 : 0)), m = at((i + 0.5) / 12); P.tag = [BOARD, 0, 0, 0]; P.box(m[0], m[1] - 0.06, m[2], 0.45, 0.06, 0.9, TIMBER); for (const s of [-0.5, 0.5]) { const a = at(i / 12), b = at((i + 1) / 12); K.beam(P, [a[0], a[1] + 0.8, a[2] + s], [b[0], b[1] + 0.8, b[2] + s], 0.04, 0.04, ROPE); } }
    for (const [x, z, n] of [[842, -912, 4], [868, -912, 2]]) { const F = K.frame([x, z], [x + 1, z - 0.1]), L = n * 1.7; for (const u of [0, L]) for (const s of [-1, 1]) K.beam(F.near, F.V(u, s * 1.2, -0.1), F.V(u, s * 0.05, 2.5), 0.11, 0.11, TIMBER), F.near.box(...F.V(u, s * 0.6, 0.0), 0.1, 1.25, 0.1, TIMBER); K.beam(F.near, F.V(-0.1, 0, 2.5), F.V(L + 0.1, 0, 2.5), 0.12, 0.12, TIMBER); for (let i = 0; i < n; i++) { const u = 0.85 + i * 1.7; for (const s of [-0.22, 0.22]) F.block(u + s - 0.012, u + s + 0.012, -0.012, 0.012, 0.5, 2.5, PLAIN, BLACK, 1, false, F.near); F.block(u - 0.25, u + 0.25, -0.1, 0.1, 0.46, 0.5, PLAIN, TOY[i % 3], 1, true, F.near); } }
    for (const [x, z, c] of [[838, -925, 0], [874, -924, 1], [860, -950, 2], [846, -953, 1]]) K.turned(K.at(x, z).s, x, fl(x, z), z, [[0.08, 0], [0.08, 0.5], [0.8, 0.55], [0.85, 0.65], [0, 0.7]], TOY[c], 14);
    for (let i = 0; i < 14; i++) { const a = i * 0.45, x = 855 + Math.cos(a) * (9 + (i % 3)), z = -924 + Math.sin(a) * 5; K.rock(K.at(x, z).s, x, z, 0.4, 0.35 + (i % 4) * 0.1, TIMBER); }
  }
  yield;

  // ---- the churchyard and the Manor's garden
  for (let i = 0; i < 46; i++) {
    const x = 526 + mix(i * 7 + 1, 100) * 0.42, z = -1296 + mix(i * 13 + 5, 100) * 0.7; if (!inside(C.parkland.yard, x, z) || !free(x, z, 0.9) || C.wallNear(x, z, 2) < 1.5) continue;
    const F = K.frame([x, z], [x + 0.974, z - 0.226], fl(x, z), { S: K.at(x, z).s, s: K.at(x, z).s }), c = TOMB[i % 3], h = 0.8 + mix(i, 50) / 80;
    if (i % 6 === 0) F.block(-0.95, 0.95, -0.4, 0.4, -0.1, 0.65, PLAIN, c), F.block(-1.05, 1.05, -0.5, 0.5, 0.65, 0.76, PLAIN, c, 1.05); // a table tomb
    else if (i % 9 === 4) F.block(-0.35, 0.35, -0.35, 0.35, -0.1, 0.35, PLAIN, c), F.block(-0.08, 0.08, -0.08, 0.08, 0.35, 1.7, PLAIN, c), F.block(-0.35, 0.35, -0.08, 0.08, 1.15, 1.32, PLAIN, c);
    else { F.block(-0.3, 0.3, -0.06, 0.06, -0.1, h, PLAIN, c, 1, false); for (const s of [-1, 1]) F.face(PLAIN, [0, 1, 2, 3, 4, 5, 6].map(k => [Math.cos((k * Math.PI) / 6) * 0.3, s * 0.06, h + Math.sin((k * Math.PI) / 6) * 0.22]), [0, s], c); }
  }
  for (const [x, z, h] of [[529, -1286, 3], [546, -1289, 2.6], [563, -1245, 3.2], [534, -1240, 2.4], [552, -1240, 2.8]]) if (free(x, z, 1.4)) for (const [r, u] of [[1.5, 0], [1.25, 1.1], [0.8, 2.1]]) K.bush(K.at(x, z).F, x, z, (r * h) / 3, YEW[(u * 10) % 3 | 0], 12, u, 1.2);
  { // the round grass before the house with its sundial, the lawn's edge, the walled garden's beds and its square pond, and the gateway
    const P = K.at(480, -1310).s, sun = [481, -1303]; if (free(...sun, 0.8)) K.turned(P, sun[0], fl(...sun), sun[1], [[0.55, 0], [0.55, 0.12], [0.3, 0.16], [0.17, 0.3], [0.14, 0.85], [0.3, 0.95], [0.3, 1.02], [0, 1.02]], COPING, 8);
    const m = mid(WALLED), pond = [[451, -1237.5], [457, -1239], [457.8, -1235.4], [451.9, -1234]]; if (pond.every(p => g.gap(...p) > 0)) K.slab(pond, 0.1, WATER), closed(pond).forEach((p, i, l) => l[i + 1] && K.beam(P, [p[0], fl(...p), p[1]], [l[i + 1][0], fl(...l[i + 1]), l[i + 1][1]], 0.4, 0.16, COPING));
    for (let i = 0; i < 260; i++) { const x = 431 + mix(i * 7 + 3, 440) / 10, z = -1251 + mix(i * 11 + 1, 420) / 10; if (!inside(scaled(WALLED, 0.97), x, z) || g.gap(x, z) < 0.45 || (g.gap(x, z) > 2.4 && away(closed(WALLED), x, z) > 2.2) || inside(scaled(pond, 1.3), x, z)) continue; const t = K.at(x, z), r = 0.35 + mix(i, 40) / 80; K.bush(i % 3 ? t.f : t.F, x, z, r, i % 5 ? LEAF[i % 5] : HEATHER[i % 4], 7, 0, 1.6); }
    const gate = [457.1, -1210.9], F = K.frame([gate[0] - 1.95, gate[1] - 0.42], [gate[0] + 1.95, gate[1] + 0.42], fl(...gate)); for (const [a, b] of [[0, 1.05], [2.95, 4]]) F.block(a, b, -0.3, 0.3, -0.3, 3.1, BRICK, BRICKY); F.block(0, 4, -0.3, 0.3, 2.45, 3.3, BRICK, BRICKY).forEach(q => q.band(3.2, 3.35, COPING, 0.06)); for (let i = 0; i < 4; i++) F.block(i * 1.13, i * 1.13 + 0.6, -0.3, 0.3, 3.3, 3.75, BRICK, BRICKY);
  }
  { // the Gilded Elm: what is left of an old tree, carved, inside a ring of low railings
    const [x, z] = [468, -1187.2], y = fl(x, z), { S, s } = K.at(x, z); K.turned(S, x, y - 0.2, z, [[1.15, 0], [0.85, 0.5], [0.7, 1.5], [0.75, 2.6], [0.5, 3.4], [0.2, 3.9], [0, 4]], DEAD, 9); for (const [a, h, l] of [[0.4, 2.4, 1.6], [2.6, 2.9, 1.2], [4.4, 2.1, 1.4]]) K.beam(S, [x, y + h, z], [x + Math.cos(a) * l, y + h + 1.1, z + Math.sin(a) * l], 0.35, 0.35, DEAD);
    for (let i = 0; i < 10; i++) { const [a, b] = [i, i + 1].map(k => (k / 10) * 6.28319), p = [x + Math.cos(a) * 2.6, z + Math.sin(a) * 2.6], q = [x + Math.cos(b) * 2.6, z + Math.sin(b) * 2.6]; K.sheer(s, BARS, p, q, fl(...p), fl(...q), 0.8, BLACK); }
  }
  yield;

  // ---- the Rockery
  { // the hill of rocks: grass and stones, drawn as high as the car rides on it
    const { x: hx, z: hz } = HILL, R = [0, 1.7, 3.4, 4.4, 5.6, 6.8, 8, 9.2, 10.2, HILL.foot], N = 40, base = (x, z) => g.hill(x, z, fl(x, z)), P = (r, a) => [hx + Math.cos(a) * r, hz + Math.sin(a) * r];
    for (let i = 0; i < N; i++) for (let k = 0; k + 1 < R.length; k++) { const [a, b] = [i, i + 1].map(t => (t / N) * 6.28319), q = [P(R[k], a), P(R[k], b), P(R[k + 1], b), P(R[k + 1], a)], m = mid(q); if (g.stairs.some(s => onStair(s, ...m) !== null)) continue; const c = R[k] < 3 ? PAVING : mix(i * 7 + k * 13, 5) ? GRASS : BRIGHT, h = (x, z) => fl(x, z) + base(x, z); K.slab(k ? q : [q[0], q[2], q[3]], 0.05, c, R[k] < 3 ? PATH : FLAT, false, h, 9); }
    // stone stairs: treads and fronts, with rocks along both sides
    for (const [a, b, c, d, w, lo, hi] of g.stairs) {
      const n = Math.round((hi - lo) / 0.17), l = Math.hypot(c - a, d - b), D = [(c - a) / l, (d - b) / l], V = (s, o, y) => [a + D[0] * s - D[1] * o, y, b + D[1] * s + D[0] * o], { S } = K.at(a, b);
      for (let i = 0; i < n; i++) { const [s, t] = [(i * l) / n, ((i + 1) * l) / n], y = lo + ((hi - lo) * (i + 1)) / n + 0.03; K.face(S, CRAZY, [V(s, -w, y), V(t, -w, y), V(t, w, y), V(s, w, y)], null, ROCK[3], 1.1), K.face(S, CRAZY, [V(s, -w, y - 0.4), V(s, w, y - 0.4), V(s, w, y), V(s, -w, y)], [-D[0], 0, -D[1]], ROCK[1], 0.7); for (const o of [-w, w]) for (const e of [1, -1]) K.face(S, PLAIN, [V(s, o, lo - 0.6), V(t, o, lo - 0.6), V(t, o, y), V(s, o, y)], [-D[1] * e, 0, D[0] * e], ROCK[2], 0.8); if (i % 2 === 0) for (const e of [-1, 1]) { const p = V(s + 0.2, e * (w + 0.35 + mix(i + e, 20) / 80), 0); K.rock(S, p[0], p[2], 0.5 + mix(i * 3 + e, 40) / 110, 0.5 + mix(i, 30) / 90, ROCK[(i + e + 4) % 4], Math.max(fl(p[0], p[2]) + base(p[0], p[2]), y - 0.55)); } }
    }
    for (const { p } of g.more) K.along([p[0], p[1]], 0.6, () => {}), K.strip(p[0], p[1], 1.9, 0.085, PAVING, false);
    // rocks in courses round the top and down the side of the water
    for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 3.9 + ((i * 0.618) % 1) * 7.2, [x, z] = P(r, a); if (g.stairs.some(s => { const m = [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2]; return onStair([...s.slice(0, 4), s[4] + 0.9], x, z) !== null || Math.hypot(m[0] - x, m[1] - z) < 0.5; }) || g.gap(x, z) < 0.7) continue; K.rock(K.at(x, z).S, x, z, 0.55 + mix(i, 60) / 90, 0.5 + mix(i * 3, 50) / 80, ROCK[i % 4], fl(x, z) + base(x, z) - 0.05); if (i % 3 === 0) { const t = K.at(x + 0.8, z); K.bush(t.F, x + 0.8, z, 0.6, i % 2 ? LEAF[i % 5] : HEATHER[i % 4], 7, base(x + 0.8, z), 1.2); } }
    // the water: three falls down the hill, then a brook to the pond
    const fall = [[HILL.x + 2.4, HILL.z - 2], [423.8, -986.6], [425.4, -988.2], STREAM[0]], hy = q => fl(...q) + base(...q); fall.forEach((q, i) => { const o = fall[i + 1]; if (!o) return; const y = hy(q) + 0.18, e = i === 2 ? fl(...o) + 0.12 : hy(o) + 0.18, l = Math.hypot(o[0] - q[0], o[1] - q[1]), n = [(-(o[1] - q[1]) / l) * 0.8, ((o[0] - q[0]) / l) * 0.8], m = [0, 1].map(k => q[k] + (o[k] - q[k]) * 0.55), { S } = K.at(...q); K.face(S, PLAIN, [[q[0] + n[0], y, q[1] + n[1]], [m[0] + n[0], y, m[1] + n[1]], [m[0] - n[0], y, m[1] - n[1]], [q[0] - n[0], y, q[1] - n[1]]], null, WATER, 1.3), K.face(S, BOARD, [[m[0] + n[0], y, m[1] + n[1]], [m[0] - n[0], y, m[1] - n[1]], [o[0] - n[0], e, o[1] - n[1]], [o[0] + n[0], e, o[1] + n[1]]], [(o[0] - q[0]) / l, 0.3, (o[1] - q[1]) / l], FOAM); for (const s of [-1.5, 1.5]) K.rock(S, m[0] + n[0] * s, m[1] + n[1] * s, 0.7, 0.8, ROCK[i], hy(m) - 0.1); });
    for (let i = 0; i + 1 < STREAM.length; i++) { const [a, b] = [STREAM[i], STREAM[i + 1]]; K.strip(a, b, 1.3, 0.07, WATER, false); K.along([a, b], 1, (x, z, dx, dz, k) => { for (const s of [-1, 1]) if (g.gap(x - dz * s, z + dx * s) > 0.35) K.rock(K.at(x, z).S, x - dz * s * 0.95, z + dx * s * 0.95, 0.38 + mix(k + i * 5 + s, 30) / 90, 0.3 + mix(k * 3, 20) / 80, ROCK[(k + i + 1) % 4]); }); }
    K.slab(POND, 0.07, WATER); K.along(closed(POND), 0.85, (x, z, dx, dz, k) => K.rock(K.at(x, z).S, x, z, 0.5 + mix(k * 7, 40) / 90, 0.35 + mix(k * 5, 30) / 70, ROCK[k % 4]));
    // the path over the brook has low stone sides
    for (const s of [-1, 1]) { const D = [0.754, 0.657], m = [431, -993.4], p = t => [m[0] + D[0] * t - D[1] * s * 1.15, m[1] + D[1] * t + D[0] * s * 1.15]; const [a, b] = [p(-1.3), p(1.3)]; K.beam(K.at(...m).S, [a[0], fl(...a) - 0.1, a[1]], [b[0], fl(...b) - 0.1, b[1]], 0.3, 0.55, ROCK[1], CRAZY); }
    // very big leaves at the water's edge
    for (const [x, z] of [[443.5, -1001.5], [455.8, -1001.6], [456, -994.6], [447, -992.6]]) if (free(x, z, 1)) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.5 + i * 0.12, y = fl(x, z), p = [x + Math.cos(a) * r, y + 1.5 - i * 0.07, z + Math.sin(a) * r], { S } = K.at(x, z), q = Array.from({ length: 8 }, (_, k) => { const w = 0.62 * (k % 2 ? 1 : 0.8), t = (k / 8) * 6.28319; return [p[0] + Math.cos(t) * w, p[1] + 0.18 * Math.cos(t - a) + (k % 2 ? 0.06 : -0.02), p[2] + Math.sin(t) * w]; }); K.face(S, PLAIN, q, [Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3], BIG_LEAF[i % 2]), K.face(S, PLAIN, q, [0, -1, 0], BIG_LEAF[0], 0.6), K.beam(S, [x, y, z], [p[0], p[1] - 0.05, p[2]], 0.05, 0.05, LEAF[2]); }
  }
  yield;
  // edges of rock along its paths, and beds of heather, grasses and low conifers between them
  for (const [r, { p, wide }] of g.paths) {
    if (g.looks.get(r) !== 'stone' || !inside(ROCKERY, ...p[p.length >> 1])) continue;
    K.along(p, 1.25, (x, z, dx, dz, k) => {
      for (const s of [-1, 1]) {
        const o = wide / 2 + 0.45, X = x - dz * s * o, Z = z + dx * s * o; if (g.gap(X, Z) < 0.3 || C.indoors(X, Z) || !inside(ROCKERY, X, Z)) continue;
        const m = mix(k * 7 + r + s, 10); if (m < 5) K.rock(K.at(X, Z).S, X, Z, 0.36 + m * 0.05, 0.22 + mix(k + s, 40) / 90, ROCK[(k + m) % 4]);
        const U = x - dz * s * (o + 1.3), W = z + dx * s * (o + 1.3); if (m > 2 && free(U, W, 1) && Math.hypot(U - HILL.x, W - HILL.z) > HILL.foot && inside(ROCKERY, U, W) && !inside(POND, U, W)) { const t = K.at(U, W); m === 9 ? K.spikes(t.s, U, W, 0.9, HAY[k % 3], 0, 16) : K.bush(m % 2 ? t.F : t.f, U, W, 0.4 + m * 0.05, m > 6 ? HEATHER[(k + m) % 4] : LEAF[(k + m) % 5], 7, 0, 1.3); }
      }
    });
  }
  for (let i = 0; i < 34; i++) { // small conifers of many shapes
    const x = 384 + mix(i * 7 + 2, 1320) / 10, z = -1048 + mix(i * 13 + 7, 1300) / 10; if (!inside(scaled(ROCKERY, 0.92), x, z) || !free(x, z, 1.6) || Math.hypot(x - HILL.x, z - HILL.z) < HILL.foot + 1 || inside(scaled(POND, 1.5), x, z) || C.wallNear(x, z, 3) < 2 || Math.hypot(x - 428, z + 1015) < 9) continue;
    const h = 1.6 + mix(i, 30) / 12, r = i % 3 ? 0.55 : 0.95, c = CONIFER[i % 4]; for (let k = 0; k < 4; k++) K.bush(K.at(x, z).F, x, z, r * (1.15 - k * 0.24), c, 8, (k * h) / 4.2, 1.1);
  }
  yield;

  yield* houses(K, C, letters);
  yield* K.meshes(root, mats, letters);
  scene.add(root);
  return root;
}
