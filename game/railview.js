// The railways to look at: stones, sleepers and rails, platforms with what stands on them, footbridges, and where the line goes into a hill.
// Bridges are in bridge.js, trains in trainview.js, and all the numbers in rail.js.
import { ShapeUtils, Vector2 } from 'three';
import { CHUNK } from './city.js';
import { col, mix } from './paint.js';
import { bricks, BRICK, STONE } from './bridge.js';
import { APRON, PAINT, PLAIN, RAILWAY } from './ground.js';

const RAIL = col('#c2c5c8'), RUST = col('#5d4536'), PAVE = col('#8f8d8a'), EDGE = col('#b9b7b0'), SIDE = col('#8b6f5c'), WHITE = col('#e9e7df'), BUFF = col('#c9a24a'), DARK = col('#0a0b0b');
const POST = col('#2f4a45'), ROOF = col('#6d7473'), BOARD = col('#dfe2e0'), GLASS = col('#9fb4bb'), LAMP = col('#f6efd6'), SEAT = col('#3a5f7d'), INK = col('#1d2a3a'), STEEL = col('#6a7678');
export const GRAVEL = col('#8d867d'), BANK = col('#66744a'), CUT = col('#8d8778');

// everything that is drawn, by the square of the map that its middle is in. Made once
function index(C) {
  const rail = C.rail, bins = new Map(), put = (kind, x, z, v) => { const k = Math.floor((z - C.z0) / CHUNK) * C.roadChunks.nx + Math.floor((x - C.x0) / CHUNK), b = bins.get(k) || bins.set(k, {}).get(k); (b[kind] ||= []).push(v); };
  const way = (m, n) => { const h = Math.hypot(n[0] - m[0], n[2] - m[2]) || 1; return [(n[0] - m[0]) / h, (n[2] - m[2]) / h]; };
  for (const t of rail.tracks) {
    // straight parts in one piece, up to 64 m: none of the points between is more than 3 cm off
    const keep = [0], fits = (i, j) => { const [a, b] = [t[i], t[j]], l = Math.hypot(b[0] - a[0], b[2] - a[2]); if (l > 64 || rail.gates.some(g => Math.hypot(t[j][0] - g.x, t[j][2] - g.z) < 60)) return false; for (let k = i + 1; k < j; k++) { const e = Math.hypot(t[k][0] - a[0], t[k][2] - a[2]) / l; if (Math.hypot(...[0, 1, 2].map(n => a[n] + (b[n] - a[n]) * e - t[k][n])) > 0.03) return false; } return true; };
    for (let i = 0; i < t.length - 1; ) { let j = i + 1; while (j + 1 < t.length && fits(i, j + 1)) j++; keep.push((i = j)); }
    const q = keep.map(i => t[i]);
    let d = 0;
    for (let i = 0; i + 1 < q.length; i++) { const [a, b] = [q[i], q[i + 1]], l = Math.hypot(b[0] - a[0], b[2] - a[2]); if (l > 0.02) put('tracks', (a[0] + b[0]) / 2, (a[2] + b[2]) / 2, { a, b, d, l, u: way(q[i - 1] || a, b), v: way(a, q[i + 2] || b) }); d += l; }
  }
  for (const s of rail.slices) { const x = s.reduce((n, q) => n + q[0], 0) / s.length, z = s.reduce((n, q) => n + q[1], 0) / s.length; put('slices', x, z, { s, p: rail.platforms.reduce((m, p) => { const u = Math.abs((x - p.x) * -p.uz + (z - p.z) * p.ux) + Math.max(0, Math.abs((x - p.x) * p.ux + (z - p.z) * p.uz) - Math.abs(p.lo)); return u < m[0] ? [u, p] : m; }, [1e9])[1] }); }
  for (const r of rail.rims) put('rims', (r[0] + r[3]) / 2, (r[1] + r[4]) / 2, r);
  for (const r of rail.roofs) put('roofs', r[0], r[1], r);
  for (const m of rail.mouths) put('mouths', (m[0] + m[2]) / 2, (m[1] + m[3]) / 2, m);
  for (const f of rail.foot) put('foot', f[4], f[5], f);
  for (const d of rail.decks) put('decks', (d[0] + d[2]) / 2, (d[1] + d[3]) / 2, d);
  for (const g of rail.gates) put('gates', g.x, g.z, g);
  return bins;
}

export function* railway(C, k, x0, z0, { W, S, T, letters }, R, light, span) {
  const all = (C.rail.bins ??= index(C)).get(k), rail = C.rail;
  if (!all) return;
  const floor = (x, z) => C.floor(x + x0, z + z0);
  // ---- the tracks: a bed of stones with sleepers in it (ground.js draws those), and rails
  let n = 0;
  for (const { a, b, d, l, u, v } of all.tracks || []) {
    const P = (e, o, h) => { const [p, w] = e ? [b, v] : [a, u]; return [p[0] - x0 - w[1] * o, p[1] + h, p[2] - z0 + w[0] * o]; };
    const cross = rail.gates.some(g => Math.hypot((a[0] + b[0]) / 2 - g.x, (a[2] + b[2]) / 2 - g.z) < g.half + g.road + 12);
    for (const [o, p, h, i] of [[-2.15, -1.6, -0.5, -0.19], [-1.6, 1.6, -0.19, -0.19], [1.6, 2.15, -0.19, -0.5]]) {
      const q = [[P(0, o, h), o, 0], [P(1, o, h), o, l], [P(1, p, i), p, l], [P(0, p, i), p, 0]];
      for (const j of [0, 2, 1, 0, 3, 2]) { const [c, s, t] = q[j]; (R.tag = [RAILWAY, 128 + s * 8, 0, (d + t) % 1040]), R.v(...c, 0, 1, 0, GRAVEL, 1, (c[0] + x0) / 6, (c[2] + z0) / 6); }
    }
    const lift = cross ? 0.09 : 0;
    // the rails are part of the road's mesh, which throws no shadow and so is drawn only once
    const bar = (q, c, n) => { R.tag = [PLAIN, 128, 0, 0]; for (const i of [0, 1, 2, 0, 2, 3]) R.v(...q[i], n * v[1], n ? 0.3 : 1, -n * v[0], c, 1, (q[i][0] + x0) / 6, (q[i][2] + z0) / 6); };
    for (const o of [-0.75, 0.75]) {
      bar([P(0, o - 0.04, lift), P(0, o + 0.04, lift), P(1, o + 0.04, lift), P(1, o - 0.04, lift)], RAIL, 0);
      if (!light) for (const e of [-1, 1]) bar(e > 0 ? [P(0, o + 0.05, lift), P(0, o + 0.05, -0.17), P(1, o + 0.05, -0.17), P(1, o + 0.05, lift)] : [P(1, o - 0.05, lift), P(1, o - 0.05, -0.17), P(0, o - 0.05, -0.17), P(0, o - 0.05, lift)], RUST, -e);
    }
    // the third rail, which brings the power. It stops at a crossing
    if (!cross && !light) bar([P(0, 1.13, 0.04), P(0, 1.23, 0.04), P(1, 1.23, 0.04), P(1, 1.13, 0.04)], RUST, 0), bar([P(1, 1.13, 0.04), P(1, 1.13, -0.14), P(0, 1.13, -0.14), P(0, 1.13, 0.04)], RUST, 1);
    if (++n % 60 === 0) yield;
  }
  for (const [ax, az, bx, bz, half, y] of all.decks || []) span({ W, S }, floor, [ax - x0, az - z0], [bx - x0, bz - z0], half, y);

  // under the edge between the station's floor and the ground outside it
  if (C.station?.edge && 1090 >= x0 && 1090 < x0 + CHUNK && 48 >= z0 && 48 < z0 + CHUNK) S.quad([1050 - x0, 36.5, 62 - z0], [1168 - x0, 36.5, 62 - z0], [1168 - x0, 36.5, 20 - z0], [1050 - x0, 36.5, 20 - z0], GRAVEL, 0.8);

  // ---- platforms
  for (const { s, p } of all.slices || []) {
    const V = s.map(([x, z, y]) => [x, y, z]), at = ([x, , z]) => [(x - p.x) * p.ux + (z - p.z) * p.uz, (z - p.z) * p.ux - (x - p.x) * p.uz];
    for (const t of ShapeUtils.triangulateShape(s.map(([x, z]) => new Vector2(x, z)), [])) {
      const [a, b, c] = t.map(i => V[i]), up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0;
      for (const q of up ? [a, b, c] : [a, c, b]) { const [l, o] = at(q); (R.tag = [APRON, 128 + o * 8, 0, l / 0.75]), R.v(q[0] - x0, q[1], q[2] - z0, 0, 1, 0, PAVE, 1, q[0] / 6, q[2] / 6); }
    }
  }
  for (const [ax, az, ay, bx, bz, by, track] of all.rims || []) {
    const l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, P = (e, o, h) => [(e ? bx : ax) - x0 - dz * o, (e ? by : ay) + h, (e ? bz : az) - z0 + dx * o]; // o: inwards
    // a brick side, and the stones along the edge, which stick out over it
    bricks(W, [P(1, 0.08, -0.12), P(0, 0.08, -0.12), P(0, 0.08, -1.5), P(1, 0.08, -1.5)], SIDE, 0.8);
    S.quad(P(1, -0.06, 0.012), P(0, -0.06, 0.012), P(0, -0.06, -0.13), P(1, -0.06, -0.13), EDGE, 0.9);
    const strip = (o, p, h, c, sort) => { for (const [e, s] of [[0, o], [1, o], [1, p], [0, o], [1, p], [0, p]].reverse()) { const v = P(e, s, h); (R.tag = [sort, 128 + s * 8, 0, e * l / 0.75]), R.v(...v, 0, 1, 0, c, 1, (v[0] + x0) / 6, (v[2] + z0) / 6); } };
    strip(-0.06, track ? 0.75 : 0.3, 0.012, EDGE, APRON);
    // a white line at the edge, and a yellow one to stand behind
    if (track) strip(0.02, 0.12, 0.03, WHITE, PAINT), strip(0.98, 1.1, 0.03, BUFF, PAINT);
  }
  yield;
  for (const [x, z, y, ux, uz, step, wide, kind, i, st, away] of all.roofs || []) {
    const P = (a, o, h) => [x - x0 + ux * a - uz * o, y + h, z - z0 + uz * a + ux * o], h = step / 2, turned = (a, o, y0, w, t, d, c, k) => {
      // a box along the platform: w along it, d across it
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]) => [a + (e * w) / 2, o + (f * d) / 2]);
      for (let j = 0; j < 4; j++) { const [p, r] = [q[j], q[(j + 1) % 4]]; S.quad(P(...r, y0), P(...p, y0), P(...p, y0 + t), P(...r, y0 + t), c, k); }
      S.quad(P(...q[3], y0 + t), P(...q[2], y0 + t), P(...q[1], y0 + t), P(...q[0], y0 + t), c, k);
      if (y0 > 2) S.quad(P(...q[0], y0), P(...q[1], y0), P(...q[2], y0), P(...q[3], y0), c, (k ?? 1) * 0.7);
    };
    const back = away * (wide / 2 - 0.9), mid = wide > 5.4 ? 0 : back;
    if (kind === 1) {
      // a roof on iron posts, with a deep board round its edge
      const w = Math.min(wide - 0.7, 7), o = wide > 5.4 ? 0 : away * (wide - w) / 2;
      turned(0, o, 3.5, step, 0.16, w, ROOF);
      for (const s of [-1, 1]) turned(0, o + (s * w) / 2, 3.14, step, 0.42, 0.08, BOARD);
      for (const s of wide > 5.4 ? [-1, 1] : [away]) turned(0, o + s * (w / 2 - (wide > 5.4 ? 1.4 : 0.5)), 0, 0.16, 3.5, 0.16, POST);
      if (i % 2) turned(0, mid, 0.42, 1.8, 0.08, 0.5, SEAT), turned(0, mid, 0, 1.5, 0.42, 0.08, POST);
    }
    if (kind === 2) {
      // a glass shelter with a bench
      turned(0, back, 2.45, 4.2, 0.12, 1.7, ROOF);
      for (const a of [-2, 2]) for (const s of [-0.75, 0.75]) turned(a, back + s, 0, 0.09, 2.45, 0.09, POST);
      const pane = (p, q) => { const f = [P(...p, 0.25), P(...q, 0.25), P(...q, 2.2), P(...p, 2.2)]; S.quad(...f, GLASS), S.quad(...f.reverse(), GLASS); };
      pane([-2, back + away * 0.75], [2, back + away * 0.75]), pane([-2, back - 0.75], [-2, back + 0.75]), pane([2, back - 0.75], [2, back + 0.75]);
      turned(0, back + away * 0.4, 0.42, 3, 0.08, 0.4, SEAT), turned(0, back + away * 0.4, 0, 2.6, 0.42, 0.07, POST);
    }
    if (!kind && i % 3 === 0) turned(0, back, 0, 0.12, 4.6, 0.12, POST), turned(0, back - away * 0.35, 4.55, 0.3, 0.12, 0.9, LAMP);
    if (i % 4 === 1 && step > 3) {
      // the name of the station, on both sides of a board on two posts
      const name = rail.names[st], a = h * 0.4, o = back + away * 0.25;
      for (const s of [-1.05, 1.05]) turned(a + s, o, 0, 0.09, 2.3, 0.09, POST);
      turned(a, o, 1.55, 2.5, 0.62, 0.07, WHITE);
      for (const s of [1, -1]) { const n = [-uz * s, ux * s]; letters.write(T, name, P(a, o + s * 0.05, 1.86), [n[1], -n[0]], n, 0.27, 2.3, INK); }
    }
  }

  // ---- where the line goes into a hill, or under a street
  for (const m of all.mouths || []) {
    const [ax, az, bx, bz, topA, topB, base, lo, hi, open, arch] = m, l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, P = (t, y, o = 0) => [ax - x0 + dx * t + dz * o, y, az - z0 + dz * t - dx * o], top = t => topA + ((topB - topA) * t) / l; // o: into the hill
    const wall = (t0, t1, y0, y1 = top) => bricks(W, [P(t0, y0(t0)), P(t1, y0(t1)), P(t1, y1(t1)), P(t0, y1(t0))]), low = () => base, up = () => open;
    wall(0, lo, low), wall(hi, l, low);
    const w = hi - lo, r = Math.min(w / 2, open - base - 2.2), ring = arch ? Array.from({ length: 11 }, (_, i) => { const e = Math.PI * (1 - i / 10); return [(lo + hi) / 2 + (Math.cos(e) * w) / 2, open - r + Math.sin(e) * r]; }) : [[lo, open], [hi, open]];
    for (let i = 0; i + 1 < ring.length; i++) {
      const [p, q] = [ring[i], ring[i + 1]];
      bricks(W, [P(p[0], p[1]), P(q[0], q[1]), P(q[0], top(q[0])), P(p[0], top(p[0]))]);
      if (arch) { const c = [(lo + hi) / 2, open - r], f = ([t, y]) => [t + (t - c[0]) * 0.09, y + (y - c[1]) * 0.13]; S.quad(P(...p, -0.06), P(...q, -0.06), P(...f(q), -0.06), P(...f(p), -0.06), STONE, 0.75); }
      else S.quad(P(lo - 0.4, open, -0.1), P(hi + 0.4, open, -0.1), P(hi + 0.4, open + 0.7, -0.1), P(lo - 0.4, open + 0.7, -0.1), STONE, 0.8);
    }
    // inside: dark walls and a ceiling. A tunnel ends in the dark, but one sees through under a street, half from each side
    let deep = arch ? 9 : 14, end = !!arch;
    if (!arch) {
      const c = [(ax + bx) / 2 + dx * 0, (az + bz) / 2], o = rail.mouths.filter(q => q !== m && !q[10]).map(q => { const x = (q[0] + q[2]) / 2 - c[0], z = (q[1] + q[3]) / 2 - c[1]; return [x * dz - z * dx, Math.abs(x * dx + z * dz)]; }).filter(([d, e]) => d > 3 && d < 60 && e < 14).sort((a, b) => a[0] - b[0])[0];
      o ? (deep = o[0] / 2 + 0.3) : (end = true);
    }
    const shade = (q, k) => bricks(W, q, BRICK, k), rim = [[lo, base], ...ring, [hi, base]];
    for (let i = 0; i + 1 < rim.length; i++) { const [p, q] = [rim[i], rim[i + 1]]; for (const [e, f, k] of [[0, deep * 0.3, 0.42], [deep * 0.3, deep, 0.16]]) shade([P(...p, e), P(...p, f), P(...q, f), P(...q, e)], k); }
    S.quad(P(lo, base + 0.6, deep), P(hi, base + 0.6, deep), P(hi, base + 0.6, 0), P(lo, base + 0.6, 0), GRAVEL, 0.35);
    if (end) S.quad(P(lo, base, deep), P(hi, base, deep), P(hi, open, deep), P(lo, open, deep), DARK);
    // the top of the wall
    const cap = (o0, o1, y0, y1) => { S.quad(P(-0.1, top(0) + y0, o0), P(l + 0.1, top(l) + y0, o0), P(l + 0.1, top(l) + y1, o0), P(-0.1, top(0) + y1, o0), STONE), S.quad(P(-0.1, top(0) + y1, o0), P(l + 0.1, top(l) + y1, o0), P(l + 0.1, top(l) + y1, o1), P(-0.1, top(0) + y1, o1), STONE); };
    cap(-0.12, 0.5, -0.02, 0.18);
    bricks(W, [P(l, top(l) - 1.6, 0.4), P(0, top(0) - 1.6, 0.4), P(0, top(0), 0.4), P(l, top(l), 0.4)]);
  }

  // ---- footbridges: a deck with sides of steel, and stairs down along the line at each end
  for (const [ax, az, bx, bz, , , y] of all.foot || []) {
    const l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, P = (t, o, h) => [ax - x0 + dx * t - dz * o, h, az - z0 + dz * t + dx * o];
    const both = (q, c, k) => (S.quad(...q, c, k), S.quad(...q.slice().reverse(), c, k)), slab = (a, b, c, d, e) => both([a, b, c, d], e);
    slab(P(-1, -1, y), P(-1, 1, y), P(l + 1, 1, y), P(l + 1, -1, y), STEEL);
    for (const o of [-1, 1]) slab(P(o < 0 ? -1 : 1, o, y - 0.35), P(o < 0 ? l + 1 : l - 1, o, y - 0.35), P(o < 0 ? l + 1 : l - 1, o, y + 1.25), P(o < 0 ? -1 : 1, o, y + 1.25), POST);
    for (const t of [-1, l + 1]) {
      slab(P(t, -1, y - 0.35), P(t, 1, y - 0.35), P(t, 1, y + 1.25), P(t, -1, y + 1.25), POST);
      const m = t < 0 ? 0 : l, g = floor(P(m, 6, 0)[0], P(m, 6, 0)[2]), n = Math.max(2, (y - g) * 1.5);
      slab(P(m - 0.9, 1, y), P(m + 0.9, 1, y), P(m + 0.9, 1 + n, g), P(m - 0.9, 1 + n, g), STEEL);
      for (const e of [-0.9, 0.9]) slab(P(m + e, 1, y - 0.3), P(m + e, 1 + n, g - 0.3), P(m + e, 1 + n, g + 1.1), P(m + e, 1, y + 1.15), POST);
      for (const e of [-0.8, 0.8]) S.box(...P(m, e, g - 0.5), 0.25, y - g + 0.4, 0.25, POST);
    }
  }
  // ---- the level crossing: a post with lights at each way in. The arms move, so trainview.js has them
  for (const g of all.gates || []) for (const [s, a] of [[1, g.arms[0]], [-1, g.arms[1]]]) for (const [x, z] of [[a[0], a[1]], [a[2], a[3]]]) {
    const y = floor(x - x0, z - z0);
    S.box(x - x0, y, z - z0, 0.5, 1.15, 0.5, STEEL), S.box(x - x0 + g.ux * s * 0.6, y, z - z0 + g.uz * s * 0.6, 0.12, 2.6, 0.12, STEEL);
  }
}
