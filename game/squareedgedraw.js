// Draws what squareedge.js puts round Sussex Square and Lewes Crescent.
import { col, mix } from './paint.js';
import { edgeWalls } from './parkedgedraw.js';
import { CELL, PAINTED } from './walls.js';

const kept = new Map(), K = h => kept.get(h) ?? (kept.set(h, col(h)), kept.get(h));
const STONE = K('#bdb5a2'), PALE = K('#d3ccba'), LEAD = K('#5d5f63'), GLASS = K('#2f353b'), WHITE = K('#eceae2'), IRON = K('#26282b'), SPIRE = K('#cdc7b8'), BLOCKS = ['#a99f8b', '#cbc4b3', '#b4a88f', '#9f988a'].map(K);

export function drawSquareEdge(C, k, x0, z0, pens, light) {
  const E = C.squareEdge, { W, S } = pens, mine = (x, z) => x >= x0 && x < x0 + 256 && z >= z0 && z < z0 + 256;
  if (!E || x0 > 3520 || x0 + 256 < 2985 || z0 > 1830 || z0 + 256 < 1440) return;
  const ground = (x, z) => C.surface(x, z) + C.raise(x, z) * 1.2;
  edgeWalls(C, E.walls, x0, z0, pens, light);
  // doors and garages in the back walls, on both faces
  for (const [x, z, dx, dz, w, h, c] of E.doors) if (mine(x, z)) {
    const y = ground(x, z), n = [dz, -dx], P = (t, o, v) => [x - x0 + dx * t + n[0] * o, y + v, z - z0 + dz * t + n[1] * o], wide = w > 1.5;
    for (const s of [1, -1]) {
      const F = (t0, t1, v0, v1, o, col, k = 1) => { const q = [P(t1, o * s, v0), P(t0, o * s, v0), P(t0, o * s, v1), P(t1, o * s, v1)]; S.quad(...(s > 0 ? q : q.reverse()), col, k); };
      F(-w / 2 - 0.09, w / 2 + 0.09, -0.1, h + 0.09, 0.15, WHITE, 0.94), F(-w / 2, w / 2, -0.1, h, 0.17, K(c), 0.96);
      if (wide && !light) for (let i = 1; i < 6; i++) F(-w / 2, w / 2, (h * i) / 6, (h * i) / 6 + 0.03, 0.175, K(c), 0.7);
    }
  }
  // the gardens' gates stand open: a square black post on each side
  for (const [x, z, dx, dz] of E.gates) for (const s of [-1.5, 1.5]) if (mine(x + dx * s, z + dz * s)) { const X = x + dx * s, Z = z + dz * s, y = ground(X, Z); S.box(X - x0, y - 0.1, Z - z0, 0.16, 1.75, 0.16, IRON), S.box(X - x0, y + 1.65, Z - z0, 0.24, 0.08, 0.24, IRON); }

  if (E.church && mine(E.church[3][0], E.church[3][1])) church(C, E.church, x0, z0, W, S, light);

  const G = E.pumps;
  if (G && mine(G.x, G.z)) {
    const y = C.surface(G.x, G.z), n = [G.d[1], -G.d[0]], P = (a, b, h) => [G.x - x0 + G.d[0] * a + n[0] * b, y + h, G.z - z0 + G.d[1] * a + n[1] * b];
    const slab = (a0, a1, b0, b1, h, up, c) => { const q = [P(a0, b0, h), P(a1, b0, h), P(a1, b1, h), P(a0, b1, h)], r = q.map(v => [v[0], v[1] + up, v[2]]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(q[i], q[j], r[j], r[i], c, 0.95), S.quad(q[j], q[i], r[i], r[j], c, 0.95); } S.quad(...r, c), S.quad(...[...r].reverse(), c), S.quad(...q, c, 0.6), S.quad(...[...q].reverse(), c, 0.6); };
    const a = G.long / 2, b = G.wide / 2, red = K('#c0302c'), dark = K('#33383d'), blue = K('#2f5fa8');
    slab(-a, a, -b, b, 4.6, 0.4, K('#e6e6e2')), slab(-a - 0.02, a + 0.02, -b - 0.02, b + 0.02, 5, 0.55, red);
    for (const t of [-4.6, 4.6]) slab(t - 1.5, t + 1.5, -0.6, 0.6, -0.1, 0.26, PALE), slab(t - 0.16, t + 0.16, -0.16, 0.16, 0.1, 4.6, WHITE), slab(t - 1.1, t - 0.4, -0.35, 0.35, 0.15, 1.55, blue), slab(t + 0.4, t + 1.1, -0.35, 0.35, 0.15, 1.55, red), slab(t - 1.05, t - 0.45, -0.37, 0.37, 1, 0.45, dark), slab(t + 0.45, t + 1.05, -0.37, 0.37, 1, 0.45, dark);
  }

  const A = E.arch;
  if (mine(A.x, A.z)) {
    // a white wall with one round arch in it, over the road
    const y = C.surface(A.x, A.z), n = [A.dz, -A.dx], P = (t, o, v) => [A.x - x0 + A.dx * t + n[0] * o, y + v, A.z - z0 + A.dz * t + n[1] * o], r = A.half - 0.9, spring = 2.6, m = 10, o = 0.42, at = i => [Math.cos((i * Math.PI) / m) * r, spring + Math.sin((i * Math.PI) / m) * Math.min(r, A.high - spring - 0.9)];
    for (const s of [1, -1]) {
      const F = (q, c, k = 1) => { const v = q.map(([t, h, e = o]) => P(t, e * s, h)); S.quad(...(s > 0 ? v : v.reverse()), c, k); };
      F([[A.half, -0.3], [r, -0.3], [r, A.high], [A.half, A.high]], WHITE), F([[-r, -0.3], [-A.half, -0.3], [-A.half, A.high], [-r, A.high]], WHITE);
      for (let i = 0; i < m; i++) { const [a, b] = [at(i), at(i + 1)]; F([a, b, [b[0], A.high], [a[0], A.high]], WHITE), F([[a[0], a[1], o + 0.05], [b[0], b[1], o + 0.05], [b[0] * 1.07, b[1] + 0.24, o + 0.05], [a[0] * 1.07, a[1] + 0.24, o + 0.05]], PALE); }
      F([[A.half + 0.1, A.high - 0.35, o + 0.12], [-A.half - 0.1, A.high - 0.35, o + 0.12], [-A.half - 0.1, A.high - 0.1, o + 0.12], [A.half + 0.1, A.high - 0.1, o + 0.12]], PALE);
      S.quad(...(s > 0 ? [P(r, -o, -0.3), P(r, o, -0.3), P(r, o, spring), P(r, -o, spring)] : [P(-r, o, -0.3), P(-r, -o, -0.3), P(-r, -o, spring), P(-r, o, spring)]), WHITE, 0.7);
      S.quad(...(s > 0 ? [P(A.half, o, -0.3), P(A.half, -o, -0.3), P(A.half, -o, A.high), P(A.half, o, A.high)] : [P(-A.half, -o, -0.3), P(-A.half, o, -0.3), P(-A.half, o, A.high), P(-A.half, -o, A.high)]), WHITE, 0.85);
    }
    for (let i = 0; i < m; i++) { const [a, b] = [at(i), at(i + 1)]; S.quad(P(a[0], o, a[1]), P(a[0], -o, a[1]), P(b[0], -o, b[1]), P(b[0], o, b[1]), WHITE, 0.65), S.quad(P(b[0], o, b[1]), P(b[0], -o, b[1]), P(a[0], -o, a[1]), P(a[0], o, a[1]), WHITE, 0.65); }
    S.quad(P(A.half, o, A.high), P(-A.half, o, A.high), P(-A.half, -o, A.high), P(A.half, -o, A.high), WHITE);
  }
}

// St Mark's: two gables side by side with great pointed windows towards Eastern Road, a long lower part to the west of them, and a thin spire at its end.
// Across it is counted from the corner between the two, t to the east and o to the south
function church(C, p, x0, z0, W, S, light) {
  const O = p[3], E = [p[2][0] - O[0], p[2][1] - O[1]], w = Math.hypot(...E), e = [E[0] / w, E[1] / w], s = [-e[1], e[0]], back = -Math.hypot(p[1][0] - p[2][0], p[1][1] - p[2][1]), g = Math.min(...p.map(v => C.surface(...v))), P = (t, o, y) => [O[0] - x0 + e[0] * t + s[0] * o, g + y, O[1] - z0 + e[1] * t + s[1] * o];
  const west = (p[5][0] - O[0]) * e[0] + (p[5][1] - O[1]) * e[1], near = (p[5][0] - O[0]) * s[0] + (p[5][1] - O[1]) * s[1], far = (p[6][0] - O[0]) * s[0] + (p[6][1] - O[1]) * s[1];
  // a wall from one corner to the next, with its outside on the left as you walk
  const wall = (a, b, y0, y1, c = STONE, k = 1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [e[0] * d[1] - s[0] * d[0], e[1] * d[1] - s[1] * d[0]], q = [P(...b, y0), P(...a, y0), P(...a, y1), P(...b, y1)];
    W.tag = [...CELL.blank, 60 + mix(Math.round(l * 7), 90), PAINTED];
    for (const j of [0, 1, 2, 0, 2, 3]) W.v(...q[j], n[0], 0, n[1], c, k, j === 0 || j === 3 ? 0.9 : 0.1, j > 1 ? 0.9 : 0.1);
    // blocks of stone, some lighter and some darker, in rows
    if (!light && l > 1) for (let i = 0, m = Math.round((l * (y1 - y0)) / 0.55); i < m; i++) {
      const id = mix(i * 31 + Math.round(l * 13 + y1 * 7), 9973), t = 0.35 + ((id % 97) / 97) * (l - 0.7), y = y0 + 0.05 + Math.floor(((id % 89) / 89) * ((y1 - y0 - 0.3) / 0.3)) * 0.3, r = 0.16 + (id % 7) * 0.025, V = (e, h) => { const v = P(a[0] + d[0] * (t + e), a[1] + d[1] * (t + e), y + h); return [v[0] + n[0] * 0.012, v[1], v[2] + n[1] * 0.012]; };
      S.quad(V(r, 0), V(-r, 0), V(-r, 0.26), V(r, 0.26), BLOCKS[id % 4]);
    }
  };
  const roof = (q, c = LEAD) => (S.quad(...q, c), S.quad(...[...q].reverse(), c, 0.6));
  // a window with a point, some lights wide, in the wall that looks along n; at: its middle
  const window = (at, d, n, y0, spring, wide, tip, lights) => {
    const V = (a, y, o) => P(at[0] + d[0] * a + n[0] * o, at[1] + d[1] * a + n[1] * o, y), arc = [];
    for (let i = 0; i <= 8; i++) { const v = i / 8 - 0.5; arc.push([v * wide, spring + (tip - spring) * (1 - Math.pow(Math.abs(v) * 2, 1.7))]); }
    for (let i = 0; i < 8; i++) {
      const [a, b] = [arc[i], arc[i + 1]], out = v => [v[0] * 1.14, v[1] + 0.22];
      S.quad(V(a[0], y0, 0.05), V(b[0], y0, 0.05), V(b[0], b[1], 0.05), V(a[0], a[1], 0.05), GLASS), S.quad(V(...a, 0.09), V(...b, 0.09), V(...out(b), 0.09), V(...out(a), 0.09), PALE);
    }
    const bar = (a0, a1, y, h) => S.quad(V(a0, y, 0.09), V(a1, y, 0.09), V(a1, h, 0.09), V(a0, h, 0.09), PALE);
    for (const f of [-1, 1]) bar(Math.min(f * wide * 0.5, f * wide * 0.57), Math.max(f * wide * 0.5, f * wide * 0.57), y0, spring + 0.05);
    bar(-wide * 0.6, wide * 0.6, y0 - 0.22, y0);
    for (let i = 1; i < lights; i++) { const a = (i / lights - 0.5) * wide; bar(a - 0.07, a + 0.07, y0, spring + (tip - spring) * 0.72); }
    if (lights > 2) bar(-wide / 2, wide / 2, spring - 0.1, spring + 0.04);
  };
  const south = [1, 0], prop = (t, o, n, y, c = PALE) => { const [a, b] = n === 's' ? [[t - 0.35, t + 0.35], [o, o + 0.6]] : [[t, t + 0.6], [o - 0.35, o + 0.35]]; wall([a[1], b[1]], [a[0], b[1]], -0.6, y, c), wall([a[0], b[1]], [a[0], b[0]], -0.6, y, c, 0.9), wall([a[1], b[0]], [a[1], b[1]], -0.6, y, c, 0.9), S.quad(P(a[1], b[1], y), P(a[0], b[1], y), P(a[0], b[0], y + 0.8), P(a[1], b[0], y + 0.8), c); };
  // the two gables
  const half = w * 0.47;
  for (const [t0, t1, eave, top, win] of [[0, half, 8.2, 12.6, [3.9, 7.3, 2.9, 9.9]], [half, w, 8.6, 13.9, [4.1, 7.9, 3.7, 11.1]]]) {
    const m = (t0 + t1) / 2;
    for (const o of [0, back]) { const [a, b] = o ? [t0, t1] : [t1, t0]; wall([a, o], [b, o], -0.6, eave), S.tri(P(b, o, eave), P(a, o, eave), P(m, o, top), STONE, 0.98); }
    roof([P(t0, 0.2, eave), P(m, 0.2, top), P(m, back - 0.2, top), P(t0, back - 0.2, eave)]), roof([P(m, 0.2, top), P(t1, 0.2, eave), P(t1, back - 0.2, eave), P(m, back - 0.2, top)]);
    // the stones along the edge of the gable
    for (const [a, b] of [[t0, m], [m, t1]]) { const [u, v] = a === t0 ? [eave, top] : [top, eave]; S.quad(P(a, 0.12, u), P(b, 0.12, v), P(b, 0.12, v + 0.35), P(a, 0.12, u + 0.35), PALE), S.quad(P(a, 0.12, u + 0.35), P(b, 0.12, v + 0.35), P(b, -0.3, v + 0.35), P(a, -0.3, u + 0.35), PALE); }
    window([m, 0], south, [0, 1], win[0], win[1], win[2], win[3], 3), S.quad(P(t0, 0.06, win[0] - 0.8), P(t1, 0.06, win[0] - 0.8), P(t1, 0.06, win[0] - 0.55), P(t0, 0.06, win[0] - 0.55), PALE);
  }
  for (const t of [0.35, half, w - 0.35]) prop(t, 0, 's', 6.6);
  wall([w, back], [w, 0], -0.6, 8.6), wall([0, 0], [0, near], -0.6, 8.2), wall([0, far], [0, back], -0.6, 8.2);
  for (let i = 0; i < 5; i++) { const o = back * (0.12 + i * 0.19); window([w, o], [0, -1], [1, 0], 3, 5.8, 1.5, 7.2, 2), prop(w, o - back * 0.095, 'e', 5.4); }
  // the long part to the west: a low aisle, and the high roof behind it
  const aisle = near - 4, ridge = (aisle + far) / 2;
  wall([0, near], [west, near], -0.6, 4.6), wall([0, aisle], [west, aisle], 6, 8.4), wall([west, near], [west, aisle], -0.6, 4.6), wall([west, aisle], [west, far], -0.6, 8.4), wall([west, far], [0, far], -0.6, 8.4);
  roof([P(west, near + 0.2, 4.5), P(0, near + 0.2, 4.5), P(0, aisle, 6.6), P(west, aisle, 6.6)]), S.tri(P(west, aisle, 4.6), P(west, near, 4.6), P(west, aisle, 6.6), STONE);
  roof([P(west, aisle + 0.2, 8.3), P(0, aisle + 0.2, 8.3), P(0, ridge, 13), P(west, ridge, 13)]), roof([P(west, ridge, 13), P(0, ridge, 13), P(0, far - 0.2, 8.3), P(west, far - 0.2, 8.3)]), S.tri(P(west, far, 8.4), P(west, aisle, 8.4), P(west, ridge, 13), STONE);
  for (let i = 0; i < 5; i++) { const t = west * (0.1 + i * 0.165); window([t, near], south, [0, 1], 1.5, 3.1, 0.8, 4, 1), window([t, aisle], south, [0, 1], 6.7, 7.5, 0.7, 8.1, 1), prop(t + west * 0.0825, near, 's', 3.2); }
  // a small tower and its spire
  const T = 3.2, a = west, b = west + T, c = near, d = near - T, high = 12.6;
  wall([b, c + 0.05], [a, c + 0.05], -0.6, high, SPIRE), wall([a, c], [a, d], -0.6, high, SPIRE), wall([b, d], [b, c], 4, high, SPIRE), wall([a, d], [b, d], 4, high, SPIRE);
  for (const [at, n, v] of [[[(a + b) / 2, c + 0.05], [0, 1], south], [[a, (c + d) / 2], [-1, 0], [0, 1]]]) window(at, v, n, 8.2, 10.4, 1.1, 11.6, 2);
  const m = [(a + b) / 2, (c + d) / 2], R = (i, r, y) => P(m[0] + Math.cos(i * 0.7854 + 0.3927) * r, m[1] + Math.sin(i * 0.7854 + 0.3927) * r, y);
  for (const [x, o] of [[a, c], [b, c], [a, d], [b, d]]) { const v = P(x + (x === a ? 0.3 : -0.3), o + (o === c ? -0.3 : 0.3), high); for (let i = 0; i < 4; i++) { const q = j => [v[0] + Math.cos(j * 1.5708 + 0.8) * 0.38, v[1], v[2] + Math.sin(j * 1.5708 + 0.8) * 0.38]; S.tri(q(i + 1), q(i), [v[0], v[1] + 2.6, v[2]], SPIRE); } }
  roof([P(a, c, high), P(b, c, high), P(b, d, high), P(a, d, high)], SPIRE);
  for (let i = 0; i < 8; i++) S.tri(R(i, 1.5, high), R(i + 1, 1.5, high), P(...m, 27), SPIRE, 0.8 + 0.2 * Math.abs(Math.cos(i * 0.7854))), S.tri(R(i + 1, 1.5, high), R(i, 1.5, high), P(...m, 27), SPIRE, 0.8 + 0.2 * Math.abs(Math.cos(i * 0.7854)));
}
