// What stands along the streets: railings, garden walls, hedges, lamps with lights between them, bus shelters, traffic lights, groynes and bridges.
import { col, mix } from './paint.js';
import { arch, span } from './bridge.js';
import { rail } from './house.js';

const SEA = col('#3fb3a6'), CREAM = col('#f3ecd8'), BULB = col('#fff2c0'), DARK = col('#26302f'), STEEL = col('#8a9294'), GLASS = col('#a9bdc4'), RED = col('#b3201c'), HEDGE = col('#6d8449'), WOOD = col('#8b7359'), STONE = col('#cfc8b8'), LEAF = col('#a6b480'), GREY = col('#a29d92'), IRON = col('#5b6467'), WHITE = col('#e6e4dc');
const FRAME = col('#cdbf9d'), FLINTS = ['#5e6166', '#6d7074', '#54575c'].map(col);
const WALL = ['#b98a72', '#d9d3c6', '#a56a52', '#e6e1d6', '#9b9588'].map(col);

// a low flat bar along the top of a wall, a little wider than it
function cope(S, ax, az, bx, bz, ya, yb, nx, nz, o, h, color) {
  const V = (e, s, up) => [(e ? bx : ax) + nx * o * s, (e ? yb : ya) + up, (e ? bz : az) + nz * o * s];
  S.quad(V(1, 1, 0), V(0, 1, 0), V(0, 1, h), V(1, 1, h), color, 0.9);
  S.quad(V(0, -1, 0), V(1, -1, 0), V(1, -1, h), V(0, -1, h), color, 0.9);
  S.quad(V(1, 1, h), V(0, 1, h), V(0, -1, h), V(1, -1, h), color);
}
// a hedge: a solid dark middle with rounded shoulders, and leaves sticking out all over
function leafy(F, S, ax, az, bx, bz, ya, yb, nx, nz, o, h, color, seed) {
  const V = (e, s, up) => [(e ? bx : ax) + nx * o * s, (e ? yb : ya) + up, (e ? bz : az) + nz * o * s], ring = [[1, -0.2], [1, h * 0.78], [0.6, h], [-0.6, h], [-1, h * 0.78], [-1, -0.2]];
  for (let q = 0; q < 5; q++) { const [a, b] = [ring[q], ring[q + 1]]; S.quad(V(1, a[0], a[1]), V(0, a[0], a[1]), V(0, b[0], b[1]), V(1, b[0], b[1]), color, q === 2 ? 1.1 : 0.85); }
  const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 1.1));
  for (let q = 0; q < n; q++) for (const [s, up] of [[1, 0.3], [1, 0.72], [-1, 0.3], [-1, 0.72], [0, 0.98]]) {
    const t = (q + 0.5 + (mix(seed * 9 + q * 3 + s + up * 50, 100) - 50) / 160) / n, r = 0.62 + mix(seed + q, 100) / 500, lean = s ? 0.2 : 0.9, x = ax + (bx - ax) * t + nx * o * s * 0.98, z = az + (bz - az) * t + nz * o * s * 0.98, y = ya + (yb - ya) * t + h * up, tx = ((bx - ax) / l) * r * 1.15, tz = ((bz - az) / l) * r * 1.15, k = mix(seed + q * 7 + s, 2) / 2;
    for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) F.v(x + tx * e + nx * f * r * lean * (s ? -s * 0.6 : 0.6), y + f * r * (s ? 0.85 : 0.35), z + tz * e + nz * f * r * lean * (s ? -s * 0.6 : 0.6), nx * s * 0.7, 0.6, nz * s * 0.7, LEAF, 0.55 + up * 0.55, k + (e + 1) / 4, 0.75 + f / 4);
  }
}

export function* street(C, k, x0, z0, { W, S, F }, R, light) {
  const u = 1 / C.unit, P = C.linePts, y = (x, z) => C.surface(x, z) + C.raise(x, z) * 1.2;
  let c = 0;
  for (const i of C.lineChunks.in(k)) {
    const ax = P[i * 2] * u, az = P[i * 2 + 1] * u, bx = P[i * 2 + 2] * u, bz = P[i * 2 + 3] * u, l = Math.hypot(bx - ax, bz - az), kind = C.lineKind[C.lineOf[i]];
    if (l < 0.1 || C.goneLines.has(C.lineOf[i]) || C.greenLines.has(C.lineOf[i])) continue; // drawn by corner.js
    if (kind > 4) {
      const L = C.lineOf[i], mx = (ax + bx) / 2 - x0, mz = (az + bz) / 2 - z0, first = i === C.lineAt[L];
      if (mx < 0 || mz < 0 || mx >= 256 || mz >= 256 || (kind === 6 && !first)) continue;
      const floor = (x, z) => C.floor(x + x0, z + z0), a = [ax - x0, az - z0], b = [bx - x0, bz - z0];
      if (kind === 5) arch({ W, S }, floor, a, b, C.high5[L], light, first, i + 2 === C.lineAt[L + 1]);
      else span({ W, S }, floor, a, b, Math.hypot(P[i * 2 + 4] * u - bx, P[i * 2 + 5] * u - bz), floor((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + 6.1);
      yield;
      continue;
    }
    const parts = Math.ceil(l / 9);
    for (let q = 0; q < parts; q++) {
      const [ex, ez, fx, fz] = [q / parts, (q + 1) / parts].flatMap(t => [ax + (bx - ax) * t, az + (bz - az) * t]), mx = (ex + fx) / 2, mz = (ez + fz) / 2;
      if (mx < x0 || mz < z0 || mx >= x0 + 256 || mz >= z0 + 256 || C.skate.inside(mx, mz) || C.bridgeWall(mx, mz)) continue;
      const y0 = y(ex, ez), y1 = y(fx, fz), nx = (fz - ez) / Math.hypot(fx - ex, fz - ez), nz = -(fx - ex) / Math.hypot(fx - ex, fz - ez);
      if (kind === 0) { rail(F, ex - x0, ez - z0, fx - x0, fz - z0, y0 + 0.05, y1 + 0.05, 1.2, SEA, 0.255, 0.49, 5); continue; }
      const metal = C.metal.get(C.lineOf[i]);
      if (metal === 8) { rail(F, ex - x0, ez - z0, fx - x0, fz - z0, y0 + 0.02, y1 + 0.02, 1.15, IRON, 0.255, 0.49, 4.4); continue; }
      // a slab with two sides and a top
      const slab = (w, lo, h, color) => {
        const o = w / 2, V = (x, z, s, y) => [x - x0 + nx * o * s, y, z - z0 + nz * o * s];
        S.quad(V(fx, fz, 1, y1 - lo), V(ex, ez, 1, y0 - lo), V(ex, ez, 1, y0 + h), V(fx, fz, 1, y1 + h), color, 0.92);
        S.quad(V(ex, ez, -1, y0 - lo), V(fx, fz, -1, y1 - lo), V(fx, fz, -1, y1 + h), V(ex, ez, -1, y0 + h), color, 0.92);
        S.quad(V(fx, fz, 1, y1 + h), V(ex, ez, 1, y0 + h), V(ex, ez, -1, y0 + h), V(fx, fz, -1, y1 + h), color);
      };
      const own = mix(C.lineOf[i], 100);
      // a strip that hangs in the air, from a to b above the ground and o to each side
      const band = (a, b, o) => cope(S, ex - x0, ez - z0, fx - x0, fz - z0, y0 + a, y1 + a, nx, nz, o, b - a, STEEL);
      // stands on the line, t of the way along this piece
      const post = (t, w, h, color, cap) => {
        const x = ex + (fx - ex) * t - x0, z = ez + (fz - ez) * t - z0, g = y0 + (y1 - y0) * t;
        S.box(x, g - 0.3, z, w, h + 0.3, w, color);
        if (cap) S.box(x, g + h, z, w + 0.12, 0.09, w + 0.12, cap);
      };
      if (metal === 7) {
        // a crash barrier: a steel band on short posts
        for (const [a, b, o] of [[0.44, 0.58, 0.07], [0.58, 0.63, 0.03], [0.63, 0.77, 0.07]]) band(a, b, o);
        for (let t = 0, n = Math.max(1, Math.round(l / parts / 2.4)); t < n; t++) post(t / n, 0.09, 0.7, STEEL);
        continue;
      }
      if (C.lineOf[i] === C.flint) {
        // flints in two rows of panels, between piers and bands of pale brick, a stone along the top, and bushes behind that look over it
        const h = 1.6, side = C.inLevel(mx + nx * 30, mz + nz * 30) || nx * -0.79 + nz * -0.61 > 0 ? 1 : -1, m = Math.max(1, Math.round((l / parts) / 2.5));
        slab(0.3, 0.3, h, FRAME), cope(S, ex - x0, ez - z0, fx - x0, fz - z0, y0 + h, y1 + h, nx, nz, 0.21, 0.1, STONE);
        for (let j = 0; j < m; j++) for (const [low, high] of [[0.16, 0.78], [0.94, 1.36]]) for (let r = 0, k = Math.round((high - low) / 0.105); r < k; r++) {
          const V = (t, h) => [ex + (fx - ex) * t - x0 + nx * 0.158 * side, y0 + (y1 - y0) * t + h, ez + (fz - ez) * t - z0 + nz * 0.158 * side], cut = r % 3 ? 0.17 : 0.11, t0 = (j + cut) / m, t1 = (j + 1 - cut) / m, a = low + ((high - low) * r) / k, b = a + (high - low) / k - 0.018, v = [V(t1, a), V(t0, a), V(t0, b), V(t1, b)];
          S.quad(...(side > 0 ? v : v.reverse()), FLINTS[mix(i * 5 + j * 3 + r * 7, 3)]);
        }
        for (const [o, up] of [[0.75, 0.5], [1.7, 1.3]]) leafy(F, S, ex - x0 - nx * o * side, ez - z0 - nz * o * side, fx - x0 - nx * o * side, fz - z0 - nz * o * side, y0, y1, nx, nz, 0.6, h + up + mix(i + q * 3, 5) / 9, HEDGE, i * 8 + q);
        continue;
      }
      if (kind === 1 && !C.inLevel(mx, mz)) {
        // a garden wall: pillars with flat caps, and a coping stone along the top
        const h = 0.8 + own / 160, wall = WALL[own % WALL.length];
        slab(0.22, 0.3, h, wall);
        cope(S, ex - x0, ez - z0, fx - x0, fz - z0, y0 + h, y1 + h, nx, nz, 0.17, 0.07, STONE);
        for (const t of l / parts > 5 ? [0, 0.5] : [0]) post(t, 0.4, h + 0.28, wall, STONE);
        // a hedge looks over some of them
        if (own % 5 < 2) leafy(F, S, ex - x0 + nx * 0.6, ez - z0 + nz * 0.6, fx - x0 + nx * 0.6, fz - z0 + nz * 0.6, y0, y1, nx, nz, 0.4, h + 0.55, HEDGE, i * 8 + q);
      }
      if (kind === 2) {
        // boards between posts
        const h = 1.3 + own / 200;
        slab(0.06, 0.2, h, WOOD);
        for (const t of [0, 0.25, 0.5, 0.75]) post(t, 0.13, h + 0.1, WOOD);
        for (const a of [0.25, 0.8]) cope(S, ex - x0, ez - z0, fx - x0, fz - z0, y0 + h * a, y1 + h * a, nx, nz, 0.06, 0.09, WOOD);
      }
      if (kind === 3) leafy(F, S, ex - x0, ez - z0, fx - x0, fz - z0, y0, y1, nx, nz, 0.5, 1.15 + own / 110, HEDGE, i * 8 + q);
      if (kind === 4) slab(1.8, 5, Math.max(0, 1.3 - Math.max(y0, y1)) + 0.9, GREY);
    }
    if (++c % 16 === 0) yield;
  }
  const iron = col('#2f7f7a');
  for (const i of C.lampChunks.in(k)) {
    const x = C.lamps[i] * u, z = C.lamps[i + 1] * u, h = y(x, z);
    S.box(x - x0, h - 0.2, z - z0, 0.14, 6.2, 0.14, iron);
    S.box(x - x0, h + 6, z - z0, 0.5, 0.45, 0.5, BULB);
  }
  const T = C.things;
  for (const i of C.thingChunks.in(k)) {
    if (C.goneThings.has(i)) continue;
    const x = T[i * 2] * u, z = T[i * 2 + 1] * u, h = y(x, z), kind = C.thingKind[i], X = x - x0, Z = z - z0;
    if (kind === 0) {
      // the seafront's own: a fat foot, a tall post, two lanterns, and a string of lights to the next one
      S.box(X, h - 0.2, Z, 0.55, 1.4, 0.55, SEA);
      S.box(X, h + 1.2, Z, 0.2, 7, 0.2, SEA);
      S.box(X, h + 7.6, Z, 1.7, 0.12, 0.12, SEA), S.box(X, h + 7.6, Z, 0.12, 0.12, 1.7, SEA);
      for (const [a, b] of [[0.8, 0], [-0.8, 0]]) S.box(X + a, h + 6.85, Z + b, 0.42, 0.75, 0.42, BULB);
      S.box(X, h + 8.2, Z, 0.3, 0.5, 0.3, CREAM);
      if (i + 1 < C.thingKind.length && C.thingKind[i + 1] === 0) {
        const bx = T[i * 2 + 2] * u, bz = T[i * 2 + 3] * u, l = Math.hypot(bx - x, bz - z), hb = y(bx, bz);
        if (l < 60) for (let q = 1; q < 14; q++) { const t = q / 14, d = h + 8.1 + (hb - h) * t - 1.7 * 4 * t * (1 - t); S.box(X + (bx - x) * t, d, Z + (bz - z) * t, 0.16, 0.2, 0.16, BULB); }
        if (l < 60) for (let q = 0; q < 7; q++) { const s = t => [X + (bx - x) * t, h + 8.2 + (hb - h) * t - 1.7 * 4 * t * (1 - t), Z + (bz - z) * t], a = s(q / 7), b = s((q + 1) / 7), up = v => [v[0], v[1] + 0.05, v[2]]; S.quad(a, b, up(b), up(a), DARK), S.quad(b, a, up(a), up(b), DARK); }
      }
      continue;
    }
    const r = kind === 5 || kind === 4 ? null : C.road(x, z, 20);
    if (r === null && kind < 4) continue;
    if (kind === 4) { S.box(X, h, Z, 0.46, 1.45, 0.46, RED), S.box(X, h + 1.45, Z, 0.54, 0.12, 0.54, RED); continue; }
    if (kind === 5) { S.box(X, h + 0.4, Z, 1.5, 0.08, 0.5, WOOD), S.box(X, h, Z, 1.3, 0.4, 0.1, DARK); continue; }
    const D = [r.dx, r.dz], E = [-r.dz, r.dx], at = (a, b) => [X + D[0] * a + E[0] * b, Z + D[1] * a + E[1] * b];
    if (kind === 1) {
      // away from the road, open towards it
      const s = Math.sign((x - r.x) * E[0] + (z - r.z) * E[1]) || 1, post = (a, b) => S.box(...pos(at(a, b * s), h), 0.08, 2.4, 0.08, DARK), pane = (p, q) => { const f = [[p[0], h + 0.3, p[1]], [q[0], h + 0.3, q[1]], [q[0], h + 2.2, q[1]], [p[0], h + 2.2, p[1]]]; S.quad(...f, GLASS), S.quad(...f.reverse(), GLASS); };
      for (const a of [-1.7, 1.7]) post(a, 0.4), post(a, 1.7);
      pane(at(-1.7, 1.7 * s), at(1.7, 1.7 * s));
      const q = [at(-1.9, 0.2 * s), at(1.9, 0.2 * s), at(1.9, 1.9 * s), at(-1.9, 1.9 * s)], f = q.map(v => [v[0], h + 2.45, v[1]]);
      S.quad(...f, DARK), S.quad(...f.reverse(), DARK);
      S.box(...pos(at(2.6, 0.5 * s), h), 0.09, 2.9, 0.09, DARK), S.box(...pos(at(2.6, 0.5 * s), h + 2.4), 0.5, 0.5, 0.5, RED);
    }
    const half = C.roadWide[r.road] / 20;
    if (kind === 2) for (const s of [-1, 1]) {
      const o = half + 0.5 + C.lane(r.road, s), p = [r.x - x0 + E[0] * s * o, r.z - z0 + E[1] * s * o];
      S.box(p[0], h, p[1], 0.12, 3, 0.12, DARK), S.box(p[0], h + 2.2, p[1], 0.34, 0.95, 0.34, DARK);
      for (const [o, l] of [[0.66, '#e2392e'], [0.38, '#5a3f12'], [0.1, '#12482c']]) S.box(p[0], h + 2.2 + o, p[1], 0.38, 0.18, 0.38, col(l));
    }
    if (kind === 3 && half > 2.4) {
      for (let b = -half + 0.5; b < half - 0.3; b += 1.2) {
        const q = [[-1.3, b], [1.3, b], [1.3, b + 0.6], [-1.3, b + 0.6]].map(([a, e]) => [r.x + D[0] * a + E[0] * e, r.z + D[1] * a + E[1] * e]);
        for (const j of [0, 2, 1, 0, 3, 2]) R.v(q[j][0] - x0, C.floor(...q[j]) + 0.17, q[j][1] - z0, 0, 1, 0, WHITE, 1, q[j][0] / 6, q[j][1] / 6);
      }
    }
  }
}
const pos = (p, y) => [p[0], y, p[1]];
