// The Brighton and Hove bypass to look at: steel barriers, bridges, the tunnel, white lines, lamps, green signs and the frames that carry them.
// Where everything is comes from bypass.js. The words on the signs are from Street View; where one could not be read, bypasssigns.js says so.
import { AUX, EAST, MIDDLE, SIDES, WEST } from './bypassdata.js';
import { LANE, TUBE } from './bypass.js';
import { SIGNS } from './bypasssigns.js';
import { CHUNK } from './city.js';
import { PAINT, PLAIN, TAR } from './ground.js';
import { col } from './paint.js';
import { SUN } from './sky.js';

const ASPHALT = col('#78787a'), WHITE = col('#e4e2da'), CONCRETE = col('#a9a59b'), UNDER = col('#8d897f'), STEEL = col('#a7a9a6'), RAIL = col('#b4b4ae'), POST = col('#7d807c'), LAMP = col('#e9e4d2'), GREEN = col('#0b6b47'), YELLOW = col('#f3c12c'), PALE = col('#eceae2'), INK = col('#191a1a');
const PANEL = col('#e0b86c'), ROOF = col('#4a4038'), HILL = col('#59652f'), GLOW = col('#ffe2a0');
export const words = SIGNS.flatMap(s => s.boards.flatMap(b => b.rows.flatMap(r => r.map(t => t[0]))));

// everything by the square of the map that its middle is in. Made once
function index(C) {
  const B = C.bypass, bins = new Map(), put = (kind, x, z, v) => { const k = Math.floor((z - C.z0) / CHUNK) * C.roadChunks.nx + Math.floor((x - C.x0) / CHUNK), b = bins.get(k) || bins.set(k, {}).get(k); (b[kind] ||= []).push(v); };
  const half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  for (const [kind, lines] of [['middle', MIDDLE], ['side', SIDES]]) for (const l of lines) for (let i = 0; i + 1 < l.length; i++) put(kind, ...half(l[i], l[i + 1]), [l[i], l[i + 1]]);
  for (const d of B.decks) for (let i = 0; i + 1 < d.pts.length; i++) put('decks', ...half(d.pts[i], d.pts[i + 1]), [d, i]);
  for (const d of B.tubes) for (let i = 0; i + 1 < d.pts.length; i++) put('tubes', ...half(d.pts[i], d.pts[i + 1]), [d, i]);
  for (const p of B.portals) put('portals', p.x, p.z, p);
  for (const p of B.piers) put('piers', p.x, p.z, p);
  for (const l of AUX) for (let i = 0, s = 0; i + 1 < l.length; i++) { put('aux', ...half(l[i], l[i + 1]), [l[i], l[i + 1], s]); s += 9; }
  for (const l of B.lamps) put('lamps', l.x, l.z, l);
  for (const s of B.signs) put('signs', s.x, s.z, s);
  return bins;
}

// the white lines on one length of the bypass or of a slip road that lies on the ground. s: how far along its road it starts. strip: from chunks.js
export function roadLines(C, strip, r, s, ax, az, bx, bz) {
  const B = C.bypass, l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, main = B.main.has(r), w = C.roadWide[r] / 20, P = t => [ax + dx * t, az + dz * t], step = main ? 8 : 3;
  for (const e of [-1, 1]) {
    const o = e * (main ? w - 1 : w - 0.4), n = Math.max(1, Math.ceil(l / step));
    for (let i = 0; i < n; i++) { const t = ((i + 0.5) * l) / n, [x, z] = P(t); if (B.free(r, x - dz * o, z + dx * o)) strip(...P((i * l) / n), ...P(((i + 1) * l) / n), main ? 0.2 : 0.15, 0.158, WHITE, 1, o, 1); }
  }
  if (main) for (const o of B.dashes(r)) for (let t = -(s % 9); t < l; t += 9) if (t + 2 > 0.2) { const q = P(Math.max(0, t)), p = P(Math.min(l, t + 2)); if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.3) strip(...q, ...p, 0.15, 0.158, WHITE, 1, o, 1); }
}

export function* drawBypass(C, k, x0, z0, { S, T, letters }, R, light) {
  const all = (C.bypass.drawn ??= index(C)).get(k), B = C.bypass;
  if (!all) return;
  const floor = (x, z) => C.floor(x + x0, z + z0), both = (q, c, k) => (S.quad(...q, c, k), S.quad(...q.slice().reverse(), c, k));
  // flat on the road: corners as x, y, z, always facing up
  const flat = (q, color, kind = PAINT, across = null) => {
    const up = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) < 0;
    for (const j of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const v = q[j]; (R.tag = across ? [kind, 128 + across[j][0] * 8, 0, across[j][1]] : [kind, 128, 0, 0]), R.v(...v, 0, 1, 0, color, 1, (v[0] + x0) / 6, (v[2] + z0) / 6); }
  };
  // along a length from a to b (x, z, y): t from 0 to 1, o to the right, h up
  const along = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return Object.assign((t, o, h) => [a[0] + (b[0] - a[0]) * t + nx * o - x0, a[2] + (b[2] - a[2]) * t + h, a[1] + (b[1] - a[1]) * t + nz * o - z0], { l }); };
  const bar = (P, o, w, y, h, c, t0 = 0, t1 = 1) => { // a bar with four sides
    const q = (a, b) => [P(t0, ...a), P(t1, ...a), P(t1, ...b), P(t0, ...b)], A = [o - w / 2, y], D = [o + w / 2, y], E = [o + w / 2, y + h], F = [o - w / 2, y + h];
    S.quad(...q(A, F).reverse(), c, 0.9), S.quad(...q(D, E), c, 0.9), S.quad(...q(F, E).reverse(), c, 1.05);
    if (y > 2) S.quad(...q(A, D), c, 0.6);
  };
  let n = 0;
  // ---- the barrier in the middle: a steel beam on each side of its posts
  for (const [a, b] of all.middle || []) {
    const P = along(a, b);
    for (const o of [-0.23, 0.23]) bar(P, o, 0.1, 0.5, 0.3, RAIL), light || bar(P, o, 0.13, 0.62, 0.05, POST);
    for (let t = 1.6; t < P.l; t += light ? 6.4 : 3.2) S.box(...P(t / P.l, 0, -0.3), 0.14, 1.05, 0.14, POST);
    if (++n % 12 === 0) yield;
  }
  for (const [a, b] of all.side || []) {
    const P = along(a, b), at = t => C.bypass.near(a[0], a[1]) ? 0 : floor(P(t, 0, 0)[0], P(t, 0, 0)[2]) - a[2] - (b[2] - a[2]) * t, h0 = Math.max(-0.5, Math.min(0.5, at(0))), h1 = Math.max(-0.5, Math.min(0.5, at(1))), Q = Object.assign((t, o, h) => P(t, o, h + h0 + (h1 - h0) * t), { l: P.l });
    bar(Q, 0, 0.09, 0.45, 0.31, RAIL);
    for (let t = 1.6; t < P.l; t += light ? 6.4 : 3.2) S.box(...Q(t / P.l, 0, -0.4), 0.11, 1.05, 0.11, POST);
    if (++n % 12 === 0) yield;
  }
  // ---- short lanes before and after slip roads
  for (const [a, b, s] of all.aux || []) {
    const P = along([a[0], a[1], a[3]], [b[0], b[1], b[3]]), G = (t, o, h) => { const q = P(t, o, 0); return [q[0], floor(q[0], q[2]) + h, q[2]]; };
    if (B.near(a[0], a[1]) && Math.abs(floor(a[0] - x0, a[1] - z0) - a[3]) > 1.5) continue;
    for (let i = 0; i < 4; i++) { const [t, u] = [i / 4, (i + 1) / 4], W = t => (a[2] + (b[2] - a[2]) * t) / 2 + 0.05; flat([G(t, -W(t), 0.112), G(u, -W(u), 0.112), G(u, W(u), 0.112), G(t, W(t), 0.112)], ASPHALT, TAR, [[-W(t), t * 12], [-W(u), u * 12], [W(u), u * 12], [W(t), t * 12]]);
      const e = t => 0.5 - W(t);
      if (B.free(-1, P(0.5, e(0.5), 0)[0] + x0, P(0.5, e(0.5), 0)[2] + z0)) flat([G(t, e(t), 0.158), G(u, e(u), 0.158), G(u, e(u) + 0.2, 0.158), G(t, e(t) + 0.2, 0.158)], WHITE);
    }
    for (let t = 0; t < P.l; t += 2) { const [p, q] = [t / P.l, Math.min(1, (t + 1) / P.l)], w = t => (a[2] + (b[2] - a[2]) * t) / 2 - 0.4; if (a[2] > 1.4 || b[2] > 1.4) flat([G(p, w(p), 0.16), G(q, w(q), 0.16), G(q, w(q) + 0.22, 0.16), G(p, w(p) + 0.22, 0.16)], WHITE); }
  }
  yield;
  // ---- the bridges
  for (const [d, i] of all.decks || []) {
    const [a, b] = [d.pts[i], d.pts[i + 1]], P = along(a, b), h = d.half, w = d.tar, s0 = d.at[i], path = d.sort === 3, deep = path ? 0.5 : 1;
    const strip = (o0, o1, y, c, kind, t0 = 0, t1 = 1) => flat([P(t0, o0, y), P(t1, o0, y), P(t1, o1, y), P(t0, o1, y)], c, kind, [[o0, (s0 + P.l * t0) / 0.75], [o0, (s0 + P.l * t1) / 0.75], [o1, (s0 + P.l * t1) / 0.75], [o1, (s0 + P.l * t0) / 0.75]].map(([o, s]) => [o, s % 1000]));
    strip(-w, w, 0.12, path ? CONCRETE : ASPHALT, path ? PLAIN : TAR);
    if (h > w + 0.05) for (const s of [-1, 1]) strip(s * w, s * h, 0.13, CONCRETE, PLAIN);
    if (d.sort < 2) {
      for (const s of [-1, 1]) { const o = s * (d.sort ? w - 0.4 : w - 1); strip(o - 0.1, o + 0.1, 0.16, WHITE, PAINT); }
      if (!d.sort) for (const o of B.dashes(d.road)) for (let t = -(s0 % 9); t < P.l; t += 9) if (t + 2 > 0) strip(o - 0.075, o + 0.075, 0.16, WHITE, PAINT, Math.max(0, t) / P.l, Math.min(P.l, t + 2) / P.l);
    } else if (!path) for (let t = -(s0 % 6); t < P.l; t += 6) if (t + 3 > 0) strip(-0.07, 0.07, 0.16, WHITE, PAINT, Math.max(0, t) / P.l, Math.min(P.l, t + 3) / P.l);
    // the edge of it, and from below
    for (const s of [-1, 1]) { const q = [P(0, s * h, -deep), P(1, s * h, -deep), P(1, s * h, 0.16), P(0, s * h, 0.16)]; S.quad(...(s > 0 ? q : q.reverse()), CONCRETE); }
    S.quad(P(0, -h, -deep), P(1, -h, -deep), P(1, h, -deep), P(0, h, -deep), UNDER, 0.62);
    // beams along underneath
    if (!path && !light) for (let o = -h + 1; o < h - 0.5; o += 2.2) bar((t, x, y) => P(t, x, y), o, 0.5, -deep - 0.35, 0.36, UNDER), S.quad(P(0, o - 0.25, -deep - 0.35), P(1, o - 0.25, -deep - 0.35), P(1, o + 0.25, -deep - 0.35), P(0, o + 0.25, -deep - 0.35), UNDER, 0.55);
    for (const [j, s] of d.rails) if (j === i) {
      const o = s * (h - 0.15);
      bar(P, o, 0.3, 0.1, 0.22, CONCRETE);
      for (const y of path ? [0.55, 0.9, 1.25] : [0.55, 0.85, 1.12]) bar(P, o, 0.07, y, 0.09, STEEL);
      for (let t = 0.8; t < P.l; t += 2) S.box(...P(t / P.l, o, 0.3), 0.09, path ? 1 : 0.86, 0.09, STEEL);
    }
    // the walls it rests on, with wings that go down with the bank
    for (const [here, end, on] of [[i === 0, 0, d.open], [i === d.pts.length - 2, 1, d.shut]]) if (here && !on) {
      const t = end ? 1 - 2.1 / P.l : 2.1 / P.l, y = end ? b[2] : a[2], low = o => Math.min(floor(...[0, 2].map(j => P(t, o, 0)[j])), floor(...[0, 2].map(j => P(end ? 0.6 : 0.4, o, 0)[j]))) - 0.6, V = (o, y) => { const q = P(t, o, 0); return [q[0], y, q[2]]; };
      both([V(-h, low(-h)), V(h, low(h)), V(h, y - deep + 0.05), V(-h, y - deep + 0.05)], CONCRETE, 0.8);
      for (const s of [-1, 1]) both([V(s * h, low(s * h)), V(s * (h + 6), low(s * (h + 6))), V(s * (h + 6), Math.max(low(s * (h + 6)), y - 4.2)), V(s * h, y + 0.1)], CONCRETE, 0.9);
    }
    if (++n % 3 === 0) yield;
  }
  for (const p of all.piers || []) {
    if (!p.arch) { S.box(p.x - x0, p.y0 - 1, p.z - z0, 0.9, p.y1 - p.y0 + 1, 0.9, CONCRETE, 0.95); continue; }
    // Ditchling Road: a concrete arch from bank to bank, with the deck on top of it
    const { a, b, half, y } = p, Q = along([...a, 0], [...b, 0]), g0 = p.y0 + 0.4, crown = y - 1.05, N = 12, at = t => g0 + (crown - g0) * (1 - (2 * t - 1) ** 2);
    for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
      const [t, u] = [i / N, (i + 1) / N], o0 = s * (half - 0.2), o1 = s * (half - 1.9), th = t => 0.9 + Math.abs(2 * t - 1) * 0.5, f = o => [Q(t, o, at(t) - th(t)), Q(u, o, at(u) - th(u)), Q(u, o, at(u)), Q(t, o, at(t))];
      both(f(o0), CONCRETE), both(f(o1), CONCRETE, 0.7), both([Q(t, o0, at(t) - th(t)), Q(u, o0, at(u) - th(u)), Q(u, o1, at(u) - th(u)), Q(t, o1, at(t) - th(t))], UNDER, 0.7), both([Q(t, o0, at(t)), Q(u, o0, at(u)), Q(u, o1, at(u)), Q(t, o1, at(t))], CONCRETE);
      if (i === 1 || i === N - 2) both([Q(t, o0, at(t)), Q(t, o1, at(t)), Q(t, o1, y - 1), Q(t, o0, y - 1)], CONCRETE, 0.85);
    }
  }
  yield;
  // ---- the tunnel: walls with pale panels, a round roof with a row of yellow lights on each side
  const ring = Array.from({ length: 11 }, (_, i) => { const e = Math.PI * (1 - i / 10); return [Math.cos(e) * TUBE.half, 2.2 + Math.sin(e) * (TUBE.high - 2.2)]; });
  for (const [d, i] of all.tubes || []) {
    const [a, b] = [d.pts[i], d.pts[i + 1]], P = along(a, b), e0 = -(i ? 0.15 : 2.4) / P.l, e1 = 1 + (i + 2 < d.pts.length ? 0.15 : 2.4) / P.l, w = C.roadWide[d.road] / 20, s0 = d.at[i], strip = (o0, o1, y, c, kind, t0 = e0, t1 = e1) => flat([P(t0, o0, y), P(t1, o0, y), P(t1, o1, y), P(t0, o1, y)], c, kind, [[o0, 0], [o0, P.l / 0.75], [o1, P.l / 0.75], [o1, 0]]);
    strip(-TUBE.half, TUBE.half, 0.1, CONCRETE, PLAIN), strip(-w, w, 0.12, ASPHALT, TAR);
    for (const o of [1 - w, w - 1]) strip(o - 0.1, o + 0.1, 0.16, WHITE, PAINT);
    for (let t = -(s0 % 9); t < P.l; t += 9) if (t + 2 > 0) strip(-0.075, 0.075, 0.16, WHITE, PAINT, Math.max(0, t) / P.l, Math.min(P.l, t + 2) / P.l);
    const wall = [[-TUBE.half, 0], ...ring, [TUBE.half, 0]];
    for (let j = 0; j + 1 < wall.length; j++) { const [p, q] = [wall[j], wall[j + 1]], low = j === 0 || j === wall.length - 2; S.quad(P(e0, ...p), P(e1, ...p), P(e1, ...q), P(e0, ...q), low ? PANEL : ROOF, low ? 1.25 : 1.6); }
    for (const t of [0.05, 0.3, 0.55, 0.8]) { const y = TUBE.high - 0.3; S.quad(P(t, -0.17, y), P(t + 0.17, -0.17, y), P(t + 0.17, 0.17, y), P(t, 0.17, y), GLOW, 5); }
  }
  for (const p of all.portals || []) {
    const V = (o, y, out = 0) => [p.x - p.dz * o - p.dx * (2.3 + out) - x0, p.y + y, p.z + p.dx * o - p.dz * (2.3 + out) - z0], top = 8.6, put = (q, k) => S.quad(...q, HILL, k * (p.dx * SUN.x + p.dz * SUN.z < 0 ? 0.55 : 1)), hood = 2.6, next = B.portals.map(q => (q === p || Math.hypot(q.x - p.x, q.z - p.z) > 60 ? 0 : (q.z - p.z) * p.dx - (q.x - p.x) * p.dz)).find(Boolean) || 0, L = next < 0 ? -next - 8 : 24, W = next > 0 ? next - 8 : 24; // the wall stops short of the road beside it
    put([V(-L, -3), V(-TUBE.half, -3), V(-TUBE.half, top), V(-L, top)], 1.9), put([V(TUBE.half, -3), V(W, -3), V(W, top), V(TUBE.half, top)], 1.9);
    for (let i = 0; i + 1 < ring.length; i++) {
      const [q, r] = [ring[i], ring[i + 1]], f = ([o, y]) => [o * 1.09, 2.2 + (y - 2.2) * 1.1];
      put([V(...q), V(...r), V(r[0], top), V(q[0], top)], 1.9);
      S.quad(V(...q, hood), V(...r, hood), V(...f(r), hood), V(...f(q), hood), CONCRETE, 1.15), both([V(...f(q)), V(...f(r)), V(...f(r), hood), V(...f(q), hood)], CONCRETE, 0.95), both([V(...q), V(...r), V(...r, hood), V(...q, hood)], CONCRETE, 1);
    }
    for (const s of [-1, 1]) { const o = s * TUBE.half, w = o * 1.09, F = [V(o, -1, hood), V(w, -1, hood), V(w, 2.2, hood), V(o, 2.2, hood)]; both(F, CONCRETE, 1.15), both([V(w, -1), V(w, 2.2), V(w, 2.2, hood), V(w, -1, hood)], CONCRETE, 0.95), both([V(o, -1), V(o, 2.2), V(o, 2.2, hood), V(o, -1, hood)], CONCRETE); }
    // from the top of the wall back to the hill, which is open just behind it
    for (let o = -TUBE.half - 4; o < TUBE.half + 4; o += 1.5) { const Y = o => { const v = V(o, 0, -7.6); return Math.max(top, C.floor(v[0] + x0, v[2] + z0) - p.y + 0.05); }; both([V(o, top), V(o + 1.5, top), V(o + 1.5, Y(o + 1.5), -7.6), V(o, Y(o), -7.6)], HILL, 1.1); }
  }
  yield;
  // ---- lamps: tall ones with two arms in the middle, or with one at the side
  for (const { x, z, y, dx, dz, arms } of all.lamps || []) {
    const P = (o, h) => [x - x0 - dz * o, y + h, z - z0 + dx * o];
    S.box(...P(0, -0.3), 0.2, 11.4, 0.2, STEEL);
    for (const s of arms) { const q = [P(0, 10.95), P(s * 2.4, 11.25), P(s * 2.4, 11.35), P(0, 11.1)]; both(q, STEEL); const c = P(s * 2.6, 11.2); S.box(...c, 0.55, 0.14, 0.55, LAMP); }
  }
  // ---- green signs on posts, and on frames over the road
  for (const s of all.signs || []) {
    const { dx, dz } = s, P = (o, h, out = 0) => [s.x - x0 - dz * o - dx * out, s.y + h, s.z - z0 + dx * o - dz * out], D = [-dz, dx], N = [-dx, -dz]; // o: to the right as one reads it, out: towards the reader
    const plate = (o0, o1, y0, y1, c, out) => S.quad(P(o0, y0, out), P(o1, y0, out), P(o1, y1, out), P(o0, y1, out), c, dx * SUN.x + dz * SUN.z < 0 ? 1 : 1.7);
    if (s.frame) {
      const [l, r] = s.frame;
      for (const o of [l, r]) for (const q of [-0.35, 0.35]) S.box(...P(o, -0.5, q), 0.22, 7.6, 0.22, STEEL);
      for (const [y, q] of [[6.1, 0.35], [6.1, -0.35], [7, 0.35], [7, -0.35]]) both([P(l, y, q), P(r, y, q), P(r, y + 0.16, q), P(l, y + 0.16, q)], STEEL), both([P(l, y + 0.16, q - 0.08), P(r, y + 0.16, q - 0.08), P(r, y + 0.16, q + 0.08), P(l, y + 0.16, q + 0.08)], STEEL);
      for (let o = l; o < r - 0.5; o += 1.5) both([P(o, 6.2, 0.36), P(o + 0.1, 6.2, 0.36), P(o + 0.1, 7.1, 0.36), P(o, 7.1, 0.36)], STEEL);
    }
    for (const b of s.boards) {
      const o0 = b.at - b.wide / 2, o1 = b.at + b.wide / 2, y0 = b.low, y1 = b.low + b.high, c = b.white ? PALE : GREEN, out = s.frame ? 0.55 : 0.06;
      plate(o0, o1, y0, y1, b.white ? INK : PALE, out), plate(o0 + 0.07, o1 - 0.07, y0 + 0.07, y1 - 0.07, c, out + 0.015);
      S.quad(P(o1, y0, out - 0.04), P(o0, y0, out - 0.04), P(o0, y1, out - 0.04), P(o1, y1, out - 0.04), STEEL, 0.7);
      if (!s.frame) for (const o of [o0 + b.wide * 0.2, o1 - b.wide * 0.2]) S.box(...P(o, -1.4, -0.08), 0.14, y1 + 1.3, 0.14, STEEL);
      b.rows.forEach((row, i) => {
        const big = b.big, y = y1 - 0.32 - big * 0.6 - i * big * 1.62, all = row.reduce((n, [t]) => n + letters.wide(t, big, 1) + big * 0.5, -big * 0.5), room = b.wide - 0.4 - (b.fork ? b.wide * 0.3 : 0), k = Math.min(1, room / all);
        let o = b.fork ? o0 + 0.2 : b.at - (all * k) / 2;
        for (const [t, tint] of row) { const w = letters.wide(t, big, 1) * k; letters.write(T, t, P(o + w / 2, y, out + 0.03), D, N, big * k, w + 0.05, tint ? YELLOW : b.white ? INK : PALE, 1); o += w + big * 0.5 * k; }
      });
      // an arrow for each lane below it, or the fork in the road
      const ink = b.white ? INK : PALE, line = (p, q, w) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(-(q[1] - p[1]) / l) * w / 2, ((q[0] - p[0]) / l) * w / 2]; both([P(p[0] - e[0], p[1] - e[1], out + 0.03), P(q[0] - e[0], q[1] - e[1], out + 0.03), P(q[0] + e[0], q[1] + e[1], out + 0.03), P(p[0] + e[0], p[1] + e[1], out + 0.03)], ink); };
      for (const a of b.arrows || []) line([b.at + a, y0 + 0.62], [b.at + a, y0 + 0.3], 0.14), line([b.at + a - 0.26, y0 + 0.48], [b.at + a, y0 + 0.2], 0.12), line([b.at + a + 0.26, y0 + 0.48], [b.at + a, y0 + 0.2], 0.12);
      if (b.fork) { const x = o1 - b.wide * 0.16, m = y0 + b.high * 0.32; line([x, y0 + 0.2], [x, y1 - 0.35], 0.26), line([x, m], [x - b.wide * 0.17, m + b.wide * 0.19], 0.17); }
    }
  }
}
