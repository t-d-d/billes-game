// What stands along the streets: railings, garden walls, hedges, lamps with lights between them, bus shelters, traffic lights, groynes and the viaduct.
import { col, mix } from './paint.js';
import { CELL, SINGLE } from './walls.js';
import { rail } from './house.js';

const SEA = col('#3fb3a6'), CREAM = col('#f3ecd8'), BULB = col('#fff2c0'), DARK = col('#26302f'), STEEL = col('#8a9294'), GLASS = col('#a9bdc4'), RED = col('#b3201c'), HEDGE = col('#5f7440'), WOOD = col('#8b7359'), GREY = col('#a29d92'), WHITE = col('#e6e4dc');
const WALL = ['#b98a72', '#d9d3c6', '#a56a52', '#e6e1d6', '#9b9588'].map(col);

export function* street(C, k, x0, z0, { W, S, F }, R) {
  const u = 1 / C.unit, P = C.linePts, y = (x, z) => C.surface(x, z);
  let c = 0;
  for (const i of C.lineChunks.in(k)) {
    const ax = P[i * 2] * u, az = P[i * 2 + 1] * u, bx = P[i * 2 + 2] * u, bz = P[i * 2 + 3] * u, l = Math.hypot(bx - ax, bz - az), kind = C.lineKind[C.lineOf[i]];
    if (l < 0.1) continue;
    const parts = Math.ceil(l / (kind === 5 ? 11 : 9));
    for (let q = 0; q < parts; q++) {
      const [ex, ez, fx, fz] = [q / parts, (q + 1) / parts].flatMap(t => [ax + (bx - ax) * t, az + (bz - az) * t]), mx = (ex + fx) / 2, mz = (ez + fz) / 2;
      if (mx < x0 || mz < z0 || mx >= x0 + 256 || mz >= z0 + 256) continue;
      const y0 = y(ex, ez), y1 = y(fx, fz), nx = (fz - ez) / Math.hypot(fx - ex, fz - ez), nz = -(fx - ex) / Math.hypot(fx - ex, fz - ez);
      if (kind === 0) { rail(F, ex - x0, ez - z0, fx - x0, fz - z0, y0 + 0.05, y1 + 0.05, 1.2, SEA, 0.255, 0.49, 5); continue; }
      // a slab with two sides and a top
      const slab = (w, lo, h, color) => {
        const o = w / 2, V = (x, z, s, y) => [x - x0 + nx * o * s, y, z - z0 + nz * o * s];
        S.quad(V(fx, fz, 1, y1 - lo), V(ex, ez, 1, y0 - lo), V(ex, ez, 1, y0 + h), V(fx, fz, 1, y1 + h), color, 0.92);
        S.quad(V(ex, ez, -1, y0 - lo), V(fx, fz, -1, y1 - lo), V(fx, fz, -1, y1 + h), V(ex, ez, -1, y0 + h), color, 0.92);
        S.quad(V(fx, fz, 1, y1 + h), V(ex, ez, 1, y0 + h), V(ex, ez, -1, y0 + h), V(fx, fz, -1, y1 + h), color);
      };
      const own = mix(C.lineOf[i], 100);
      if (kind === 1) slab(0.25, 0.3, 0.8 + own / 160, WALL[own % WALL.length]);
      if (kind === 2) slab(0.08, 0.2, 1.3 + own / 200, WOOD);
      if (kind === 3) slab(0.9, 0.2, 1.1 + own / 110, HEDGE);
      if (kind === 4) slab(1.8, 5, Math.max(0, 1.3 - Math.max(y0, y1)) + 0.9, GREY);
      if (kind === 5) {
        // brick arches with a parapet, level from one hillside to the other
        const top = C.viaductHigh, w = 4.4, low = Math.min(y0, y1) - 1, V = (x, z, s) => [x - x0 + nx * w * s, z - z0 + nz * w * s];
        for (const s of [1, -1]) {
          const a = V(s > 0 ? ex : fx, s > 0 ? ez : fz, s), b = V(s > 0 ? fx : ex, s > 0 ? fz : ez, s);
          W.tag = [...CELL.arches, 0, SINGLE];
          const N = [nx * s, nz * s], v = (p, y, U, T) => W.v(p[0], y, p[1], N[0], 0, N[1], BROWN, 1, U, T);
          // the picture's arch is stretched over the whole height; its dark opening is what is seen through it
          v(b, low, 0, 0), v(a, low, 1, 0), v(a, top, 1, 1), v(b, low, 0, 0), v(a, top, 1, 1), v(b, top, 0, 1);
        }
        const a = [V(ex, ez, 1), V(fx, fz, 1), V(fx, fz, -1), V(ex, ez, -1)].map(v => [v[0], top, v[1]]);
        S.quad(a[1], a[0], a[3], a[2], GREY);
      }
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
      const p = [r.x - x0 + E[0] * s * (half + 0.5), r.z - z0 + E[1] * s * (half + 0.5)];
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
const pos = (p, y) => [p[0], y, p[1]], BROWN = col('#94684e');
