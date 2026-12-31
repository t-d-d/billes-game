// What a front written down by hand can have besides the bays, doors and windows of house.js: panes of glass of any size, blocks of stone,
// gables, half-round windows, words, and pictures painted on the wall. Along the wall everything is a share of its length, counted from
// the right as you face it; heights are metres above the pavement. londonroad.js uses them.
import { col, mix } from './paint.js';
import { CELL, SINGLE } from './walls.js';
import { NEWART } from './newart.js';
import { gaps } from './prestonroad.js';
import { KEMPART } from './kemptownart.js';
import { NORTHART } from './northlaineart.js';
import { NORTHROADART } from './northart.js';
import { LANEART } from './lanesart.js';
import { LEWESART } from './lewesart.js';
import { LEWESNORTHART } from './lewesnorthart.js';
import { DITCHLINGART } from './ditchlingart.js';

const kept = new Map(), C = h => kept.get(h) ?? (kept.set(h, col(h)), kept.get(h));
// the pictures a grid of windows can have, each one window wide and one storey high (walls.js)
const KIND = { pane: CELL.pane, tall: CELL.tall, band: CELL.band, glass: CELL.glass, blank: CELL.blank, lancet: CELL.church, garage: CELL.garage, sash: [1, 3], small: [5, 3], wide: [3, 2], door: [1, 0], metal: [6, 3] };
export function extras({ W, S, F, T, letters, rail }, { O, a, d, n, l, base, top, seed, color }) {
  const P = (t, o, y) => [a[0] + d[0] * t + n[0] * o, y, a[1] + d[1] * t + n[1] * o];
  const flat = (t0, t1, y0, y1, o, c, k = 1) => S.quad(P(t1, o, y0), P(t0, o, y0), P(t0, o, y1), P(t1, o, y1), c, k);
  // any flat shape with no dents, its corners given as [metres along, height]
  const shape = (q, o, c, k = 1) => { let s = 0; q.forEach((v, i) => { const w = q[(i + 1) % q.length]; s += v[0] * w[1] - w[0] * v[1]; }); const r = s > 0 ? [...q].reverse() : q; for (let i = 1; i + 1 < r.length; i++) S.tri(P(r[0][0], o, r[0][1]), P(r[i][0], o, r[i][1]), P(r[i + 1][0], o, r[i + 1][1]), c, k); };
  // a line of some width through points
  const line = (q, w, o, c) => { for (let i = 0; i + 1 < q.length; i++) { const [u, v] = [q[i], q[i + 1]], m = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, x = (-(v[1] - u[1]) / m) * w * 0.5, y = ((v[0] - u[0]) / m) * w * 0.5; shape([[u[0] + x, u[1] + y], [v[0] + x, v[1] + y], [v[0] - x, v[1] - y], [u[0] - x, u[1] - y]], o, c); } };
  const block = (t0, t1, y0, y1, o, c) => {
    if (o < 0.03) return flat(t0, t1, y0, y1, o + 0.012, c);
    flat(t0, t1, y0, y1, o, c), S.quad(P(t1, 0, y0), P(t1, o, y0), P(t1, o, y1), P(t1, 0, y1), c, 0.86), S.quad(P(t0, o, y0), P(t0, 0, y0), P(t0, 0, y1), P(t0, o, y1), c, 0.86);
    if (o > 0.05 || y1 > top) S.quad(P(t1, o, y1), P(t0, o, y1), P(t0, 0, y1), P(t1, 0, y1), c), S.quad(P(t1, 0, y0), P(t0, 0, y0), P(t0, o, y0), P(t1, o, y0), c, 0.6);
    if (y1 > top) S.quad(P(t0, 0, top - 0.6), P(t1, 0, top - 0.6), P(t1, 0, y1), P(t0, 0, y1), c, 0.9);
  };
  const glass = (t0, t1, y0, y1, nx, ny, frame, o, id) => {
    // the picture of plain glass, one pane of it, with the frame laid over it
    W.tag = [...CELL.glass, (seed + id * 37) % 251, SINGLE];
    const c = [255, 255, 255], v = [P(t1, o, y0), P(t0, o, y0), P(t0, o, y1), P(t1, o, y1)], uv = [[0.04, 0.04], [0.235, 0.04], [0.235, 0.24], [0.04, 0.24]];
    for (const j of [0, 1, 2, 0, 2, 3]) W.v(...v[j], n[0], 0, n[1], c, 1, ...uv[j]);
    const f = C(frame), w = Math.min(0.08, (t1 - t0) / nx / 7), e = o + 0.02;
    flat(t0 - w, t1 + w, y1 - 0.02, y1 + w, e, f), flat(t0 - w, t1 + w, y0 - w, y0 + 0.02, e, f, 0.95);
    for (let i = 0; i <= nx; i++) { const t = t0 + ((t1 - t0) * i) / nx, h = i % nx ? w * 0.5 : w; flat(t - h, t + h, y0, y1, e, f); }
    for (let i = 1; i < ny; i++) { const y = y0 + ((y1 - y0) * i) / ny; flat(t0, t1, y - w * 0.4, y + w * 0.4, e, f); }
  };
  (O.slabs || []).forEach(([f0, f1, y0, y1, o, c]) => block(f0 * l, f1 * l, base + y0, base + y1, o, c ? C(c) : color));
  (O.glass || []).forEach(([f0, f1, y0, y1, nx = 1, ny = 1, frame = '#e9e7e0', o = 0.03], i) => { if (o > 0.1) block(f0 * l - 0.12, f1 * l + 0.12, base + y0 - 0.15, base + y1 + 0.15, o - 0.01, C(frame)); glass(f0 * l, f1 * l, base + y0, base + y1, nx, ny, frame, o, i); });
  // one picture again and again over a piece of a flat side, only two triangles however many windows there are. q: its corners from the lower one on the
  // right as you face it, m: which way it looks, nx, ny: how many windows across and up
  const papered = (q, m, nx, ny, kind, c, id) => { W.tag = [...KIND[kind], (seed + id * 37) % 251, SINGLE]; const uv = [[0, 0], [nx, 0], [nx, ny], [0, ny]]; for (const j of [0, 1, 2, 0, 2, 3]) W.v(...q[j], m[0], 0, m[1], c, 1, ...uv[j]); };
  // [from, to, foot, top, how many across, how many up, picture, colour, how far out]
  (O.grid || []).forEach(([f0, f1, y0, y1, nx, ny, kind = 'pane', c, o = 0.02], i) => { const t0 = f0 * l, t1 = f1 * l; papered([P(t1, o, base + y0), P(t0, o, base + y0), P(t0, o, base + y1), P(t1, o, base + y1)], n, nx, ny, kind, c ? C(c) : color, i); });
  // what stands on the roof or in front, with windows on all its sides. f: from and to along the wall, d: from and to behind it, y: foot and top, n: windows
  // along it, behind it and up. peak: how high its pointed roof is, over: how far the roof stands out
  (O.tops || []).forEach(({ f, d: [d0, d1], y: [y0, y1], c, k = 'blank', n: [nw, nd, ny] = [1, 1, 1], peak = 0, rc = '#77797a', over = 0, words = [] }, i) => {
    const t0 = f[0] * l, t1 = f[1] * l, u = C(c), r = C(rc), a = base + y0, b = base + y1, V = [[t1, -d0], [t0, -d0], [t0, -d1], [t1, -d1]], N = [n, [-d[0], -d[1]], [-n[0], -n[1]], d];
    for (let j = 0; j < 4; j++) { const v = V[j], w = V[(j + 1) % 4]; papered([P(...v, a), P(...w, a), P(...w, b), P(...v, b)], N[j], j % 2 ? nd : nw, ny, k, u, i * 5 + j); }
    const e = [[t1 + over, -d0 + over], [t0 - over, -d0 + over], [t0 - over, -d1 - over], [t1 + over, -d1 - over]], h = over ? 0.3 : 0, at = (v, y) => P(v[0], v[1], y);
    if (over) { for (let j = 0; j < 4; j++) { const v = e[j], w = e[(j + 1) % 4]; S.quad(at(v, b), at(w, b), at(w, b + h), at(v, b + h), r, 0.9); } S.quad(at(e[1], b), at(e[0], b), at(e[3], b), at(e[2], b), r, 0.6); }
    if (!peak) S.quad(...e.map(v => at(v, b + h)), r);
    else {
      const x = t1 - t0 + over * 2, z = d1 - d0 + over * 2, long = x > z, s = Math.min(x, z) / 2, m = long ? [(d0 + d1) / -2, (d0 + d1) / -2] : [-d0 + over - s, -d1 - over + s], g = long ? [t1 + over - s, t0 - over + s] : [(t0 + t1) / 2, (t0 + t1) / 2], R = [P(g[0], m[0], b + h + peak), P(g[1], m[1], b + h + peak)], E = e.map(v => at(v, b + h));
      if (long) S.quad(E[0], E[1], R[1], R[0], r), S.tri(E[1], E[2], R[1], r, 0.92), S.quad(E[2], E[3], R[0], R[1], r), S.tri(E[3], E[0], R[0], r, 0.92);
      else S.tri(E[0], E[1], R[0], r), S.quad(E[1], E[2], R[1], R[0], r, 0.92), S.tri(E[2], E[3], R[1], r), S.quad(E[3], E[0], R[0], R[1], r, 0.92);
    }
    // letters on a side: which one (0 the front, then round to the left as you face it), how far along from its right, how high, how big, colour
    for (const [s, j, g, y, big, ink] of words) { const v = V[j], w = V[(j + 1) % 4], m = N[j], q = P(v[0] + (w[0] - v[0]) * g, v[1] + (w[1] - v[1]) * g, base + y); letters.write(T, s, [q[0] + m[0] * 0.12, q[1], q[2] + m[1] * 0.12], [m[1], -m[0]], m, big, 60, C(ink)); }
  });
  // a box anywhere in front of the wall or in its roof: along, how far out, how high
  const box = (t0, t1, o0, o1, y0, y1, c, k = 1) => {
    flat(t0, t1, y0, y1, o1, c, k), flat(t1, t0, y0, y1, o0, c, k * 0.9), S.quad(P(t1, o0, y0), P(t1, o1, y0), P(t1, o1, y1), P(t1, o0, y1), c, k * 0.86), S.quad(P(t0, o1, y0), P(t0, o0, y0), P(t0, o0, y1), P(t0, o1, y1), c, k * 0.86);
    S.quad(P(t1, o1, y1), P(t0, o1, y1), P(t0, o0, y1), P(t1, o0, y1), c, k * 1.05);
  };
  // the same with its top drawn in, and no hard edges
  const bush = (t0, t1, o0, o1, y0, y1, c) => {
    const s = Math.min(0.3, (o1 - o0) * 0.25), m = y0 + (y1 - y0) * 0.7, lo = [[t1, o1], [t0, o1], [t0, o0], [t1, o0]], hi = [[t1 - s, o1 - s], [t0 + s, o1 - s], [t0 + s, o0 + s], [t1 - s, o0 + s]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(P(...lo[i], y0), P(...lo[j], y0), P(...lo[j], m), P(...lo[i], m), c, 0.85), S.quad(P(...lo[i], m), P(...lo[j], m), P(...hi[j], y1), P(...hi[i], y1), c, 0.95); }
    S.quad(...hi.map(v => P(...v, y1)), c, 1.05);
  };
  // a door up some steps, with a handrail on each side: [along, how high, the door's colour]
  for (const [f, h, c] of O.stairs || []) {
    const t = Math.max(0.75, Math.min(l - 0.75, f * l)), n = Math.max(2, Math.round(h / 0.19)), stone = C('#d6d1c4'), y = base + h, iron = C('#22262a');
    block(t - 0.55, t + 0.55, y, y + 2.55, 0.05, C('#ecebe5')), block(t - 0.43, t + 0.43, y, y + 2.05, 0.08, C(c)), block(t - 0.4, t + 0.4, y + 2.12, y + 2.42, 0.07, C('#2b3942'));
    for (let i = 0; i < n; i++) { const e = i ? 0.45 + i * 0.26 : 0; box(t - 0.62, t + 0.62, e, 0.71 + i * 0.26, base - 0.1, y - (h * i) / n, stone, i % 2 ? 0.94 : 1); }
    const far = 0.45 + n * 0.26, at = (e, o) => { const v = P(t + e, o, 0); return [v[0], v[2]]; };
    for (const e of [-0.6, 0.6]) rail(F, ...at(e, 0.1), ...at(e, far), y, base + 0.1, 0.85, iron, 0.012, 0.245, 3.2);
  }
  // a low wall along the pavement with a pier each side of the way in: [how far out, how high, colour, 'iron' for railings on it, [ways in]]
  if (O.plot) {
    const [o, h, c, iron, ways] = O.plot, k = C(c), cap = C('#cfc9ba'), cut = gaps(l, ways), pier = t => { const u = Math.max(0.2, Math.min(l - 0.2, t)), y = base + h + (iron ? 0.75 : 0.35); box(u - 0.19, u + 0.19, o - 0.19, o + 0.19, base - 0.1, y, k), box(u - 0.24, u + 0.24, o - 0.24, o + 0.24, y, y + 0.1, cap); };
    for (const [t0, t1] of cut) {
      box(t0, t1, o - 0.11, o + 0.11, base - 0.1, base + h, k), box(t0, t1, o - 0.15, o + 0.15, base + h, base + h + 0.07, cap);
      if (iron) { const u = P(t0, o, 0), v = P(t1, o, 0); rail(F, u[0], u[2], v[0], v[2], base + h + 0.05, base + h + 0.05, 0.7, C('#22262a'), 0.012, 0.245, 3.2); }
      if (t0 > 0.5) pier(t0 + 0.1);
      if (t1 < l - 0.5) pier(t1 - 0.1);
    }
    box(0, 0.16, 0, o, base - 0.1, base + h, k);
  }
  // a hedge: [from, to, how far out, how deep, how high]
  for (const [f0, f1, o, deep, h] of O.hedge || []) for (let i = 0, t0 = f0 * l, t1 = f1 * l, m = Math.max(1, Math.round((t1 - t0) / 1.3)); i < m; i++) { const id = mix(seed + i * 7, 11) / 11, a = t0 + ((t1 - t0) * i) / m; bush(a - 0.1, a + (t1 - t0) / m + 0.1, o - deep * (0.45 + id * 0.1), o + deep * (0.4 + id * 0.15), base - 0.1, base + h * (0.8 + id * 0.35), C(id > 0.5 ? '#5d7f3e' : '#668a46')); }
  // small rooms that stand out of the roof: [along, how wide, colour]
  for (const [f, w, c = '#e9e7e0'] of O.dormers || []) {
    const t = f * l, k = C(c), lead = C('#74777b'), y0 = top + 0.6, y1 = top + 1.95, o = -0.85, back = -2.75;
    flat(t - w / 2, t + w / 2, y0 - 0.1, y1, o, k), glass(t - w / 2 + 0.15, t + w / 2 - 0.15, y0 + 0.12, y1 - 0.12, w > 1.8 ? 3 : 2, 1, '#e9e7e0', o + 0.03, 5);
    for (const s of [-1, 1]) { const q = [P(t + (s * w) / 2, o, y0 - 0.1), P(t + (s * w) / 2, o, y1), P(t + (s * w) / 2, back, y1)]; S.tri(...q, k, 0.8), S.tri(...q.reverse(), k, 0.8); }
    const e = w / 2 + 0.12, ridge = y1 + 0.55, R = C(O.roof ?? '#5b5d63');
    S.tri(P(t + w / 2, o, y1), P(t - w / 2, o, y1), P(t, o, ridge - 0.05), k);
    for (const s of [-1, 1]) { const q = [P(t + s * e, o + 0.15, y1 - 0.05), P(t, o + 0.15, ridge), P(t, back - 0.7, ridge), P(t + s * e, back, y1 - 0.05)]; S.quad(...(s > 0 ? q : [...q].reverse()), R), S.quad(...(s > 0 ? [...q].reverse() : q), R, 0.6); }
  }
  // columns that stand half out of the wall, with a foot and a wider top: [along, from, to, how thick]
  for (const [f, y0, y1, r, c] of O.columns || []) {
    const t = f * l, k = c ? C(c) : color, p = [[-1, 0.02], [-0.62, 0.8], [0, 1.1], [0.62, 0.8], [1, 0.02]];
    for (let i = 0; i < 4; i++) { const [u, v] = [p[i], p[i + 1]]; S.quad(P(t + v[0] * r, v[1] * r, base + y0), P(t + u[0] * r, u[1] * r, base + y0), P(t + u[0] * r, u[1] * r, base + y1), P(t + v[0] * r, v[1] * r, base + y1), k); }
    block(t - r * 1.25, t + r * 1.25, base + y0, base + y0 + 0.35, r * 1.3, k), block(t - r * 1.3, t + r * 1.3, base + y1 - r * 1.3, base + y1, r * 1.4, k);
  }
  // a low wall of small stone posts under a rail: [from, to, height, how high, how far out, colour]
  for (const [f0, f1, y0, h, o, c] of O.balus || []) {
    const t0 = f0 * l, t1 = f1 * l, k = c ? C(c) : color, n = Math.max(2, Math.round((t1 - t0) / 0.42)), y = base + y0;
    block(t0, t1, y, y + 0.16, o, k), block(t0, t1, y + h - 0.16, y + h, o + 0.04, k);
    for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n, w = i % 6 ? 0.075 : 0.2; flat(Math.max(t0, t - w), Math.min(t1, t + w), y + 0.15, y + h - 0.15, o - (i % 6 ? 0.06 : 0), k, i % 6 ? 0.9 : 1); }
  }
  // balconies of any length: [from, to, height, how far out, 'iron', 'glass' or the colour of a solid front, colour of a hood over it, how high the hood]
  for (const [f0, f1, y0, o, kind, hood, up = 2.7] of O.decks || []) {
    const t0 = f0 * l, t1 = f1 * l, y = base + y0, solid = kind[0] === '#', q = [[t0, 0], [t0, o], [t1, o], [t1, 0]].map(([t, e]) => { const v = P(t, e, y); return [v[0], v[2]]; });
    block(t0, t1, y - 0.16, solid ? y + 0.95 : y, o, C(solid ? kind : O.deck ?? '#ecebe5'));
    if (kind === 'iron') for (let i = 0; i < 3; i++) rail(F, ...q[i], ...q[i + 1], y, y, 1.02, C('#22262a'), 0.012, 0.245, 3.2);
    if (kind === 'steel') for (let i = 0; i < 3; i++) for (const [e0, e1] of [[0.12, 0.28], [0.36, 0.52], [0.6, 0.76], [0.9, 1]]) { const c = C('#8d9193'), [u, v] = [q[i], q[i + 1]]; S.quad([v[0], y + e0, v[1]], [u[0], y + e0, u[1]], [u[0], y + e1, u[1]], [v[0], y + e1, v[1]], c), S.quad([u[0], y + e0, u[1]], [v[0], y + e0, v[1]], [v[0], y + e1, v[1]], [u[0], y + e1, u[1]], c, 0.7); }
    if (kind === 'glass') flat(t0, t1, y + 0.05, y + 1, o, C('#9db6bd')), flat(t0, t1, y + 1, y + 1.06, o, C('#e4e6e6'));
    if (hood) {
      const h = C(hood), f = [P(t1, o + 0.12, y + up - 0.35), P(t0, o + 0.12, y + up - 0.35), P(t0, 0, y + up + 0.2), P(t1, 0, y + up + 0.2)], n = Math.max(1, Math.round((t1 - t0) / 2.6));
      S.quad(...f, h), S.quad(...[...f].reverse(), h, 0.6);
      for (let i = 0; i <= n; i++) { const v = P(t0 + 0.05 + ((t1 - t0 - 0.1) * i) / n, o - 0.05, y); S.box(...v, 0.06, up - 0.33, 0.06, C(O.iron ?? '#22262a')); }
    }
  }
  // black iron railings on the pavement round a sunk yard, with a way through to each door on two low steps of black and white tiles: [how far out, [doors]]
  if (O.yard) {
    const [o, doors] = O.yard, iron = C('#22262a'), gap = 0.72, D = doors.map(f => f * l).sort((u, v) => u - v), cut = [0, ...D.flatMap(t => [t - gap, t + gap]), l];
    const bars = (p, q) => {
      const m = Math.hypot(q[0] - p[0], q[2] - p[2]), k = Math.max(1, Math.round(m / 0.17)), at = (v, y) => [p[0] + (q[0] - p[0]) * v, p[1] + y, p[2] + (q[2] - p[2]) * v], both = (a, b, c, e) => (S.quad(a, b, c, e, iron), S.quad(b, a, e, c, iron, 0.8));
      for (const [y0, y1] of [[0.14, 0.18], [0.95, 1]]) both(at(0, y0), at(1, y0), at(1, y1), at(0, y1));
      for (let i = 0; i <= k; i++) { const w = (i % 12 ? 0.012 : 0.03) / m, v = Math.min(1 - w, Math.max(w, i / k)), h = i % 12 ? 1.12 : 1.22; both(at(v - w, 0), at(v + w, 0), at(v + w, h), at(v - w, h)); }
    };
    for (let i = 0; i < cut.length; i += 2) {
      const [t0, t1] = [cut[i], cut[i + 1]];
      if (t1 - t0 < 0.3) continue;
      bars(P(t0, o, base), P(t1, o, base)), S.quad(P(t1, o - 0.12, base + 0.05), P(t0, o - 0.12, base + 0.05), P(t0, 0, base + 0.05), P(t1, 0, base + 0.05), C('#3c3d3c'));
      block(t0, t1, base, base + 0.12, o + 0.08, color);
      if (i) bars(P(t0, 0.05, base), P(t0, o, base));
      if (i + 2 < cut.length) bars(P(t1, 0.05, base), P(t1, o, base));
    }
    for (const t of D) for (const [y, e] of [[0.13, o + 0.35], [0.25, o]]) {
      block(t - gap, t + gap, base, base + y, e, C('#e4e0d4'));
      for (let i = 0; i < 4; i++) for (let j = i % 2; j < 6; j += 2) { const u0 = t - gap + (i * gap) / 2, u1 = u0 + gap / 2, v0 = (o * j) / 6, v1 = v0 + o / 6; if (y > 0.2) S.quad(P(u1, v1, base + y + 0.012), P(u0, v1, base + y + 0.012), P(u0, v0, base + y + 0.012), P(u1, v0, base + y + 0.012), iron); }
    }
  }
  // half-round: glass under a stone ring, or with 0 at the end only the ring on the wall
  for (const [f, y0, r, frame = '#e9e7e0', open = 1] of O.arches || []) {
    const t = f * l, y = base + y0, at = (k, r) => [t + Math.cos((k * Math.PI) / 8) * r, y + Math.sin((k * Math.PI) / 8) * r], c = C(frame);
    if (open) { W.tag = [...CELL.glass, seed, SINGLE]; for (let k = 0; k < 8; k++) for (const [v, u] of [[[t, y], [0.13, 0.05]], [at(k + 1, r), [0.13 + 0.08 * Math.cos(((k + 1) * Math.PI) / 8), 0.05 + 0.18 * Math.sin(((k + 1) * Math.PI) / 8)]], [at(k, r), [0.13 + 0.08 * Math.cos((k * Math.PI) / 8), 0.05 + 0.18 * Math.sin((k * Math.PI) / 8)]]]) W.v(...P(v[0], 0.03, v[1]), n[0], 0, n[1], [255, 255, 255], 1, ...u); for (const k of [2, 4, 6]) line([[t, y], at(k, r)], 0.05, 0.05, c); }
    for (let k = 0; k < 8; k++) shape([at(k, r), at(k + 1, r), at(k + 1, r + 0.16), at(k, r + 0.16)], 0.06, c);
  }
  // pointed tops, with the roof behind them and boards along the edges: [along, how wide, how high, boards, how far out, colour]
  for (const [f, w, h, board = '#ecebe5', o = 0.3, face, y0 = 0] of O.gables || []) {
    const t = f * l, y = top + y0, back = 3, c = face ? C(face) : color, b = C(board), R = C(O.roof ?? '#5b5d63'), tip = [t, y + h], over = 0.25;
    shape([[t - w / 2, y], [t + w / 2, y], tip], o, c);
    if (o > 0.1) S.quad(P(t + w / 2, 0, y), P(t - w / 2, 0, y), P(t - w / 2, o, y), P(t + w / 2, o, y), c, 0.6);
    for (const s of [-1, 1]) {
      const u = [t + s * (w / 2 + over), y - (h * over * 2) / w], q = [P(u[0], o + 0.22, u[1] + 0.1), P(tip[0], o + 0.22, tip[1] + 0.1), P(tip[0], -back, tip[1] + 0.1), P(u[0], -back, u[1] + 0.1)];
      S.quad(...(s > 0 ? q : [...q].reverse()), R), S.quad(...(s > 0 ? [...q].reverse() : q), R, 0.5);
      line([[u[0], u[1] - 0.02], [tip[0], tip[1] - 0.02]], 0.24, o + 0.2, b);
    }
  }
  for (const [s, f, y, big, ink, room = 0.96, o = 0.05] of O.text || []) letters.write(T, s, P(f * l, o, base + y), [-d[0], -d[1]], n, big, room * l, C(ink));
  for (const [what, ...more] of O.art || []) ART[what]?.({ P, S, W, d, n, flat, shape, line, block, l, base, top, seed }, ...more);
}

const dot = (p, x, y, r, o, c, n = 6) => p.shape(Array.from({ length: n }, (_, i) => [x + Math.cos((i * 6.2832) / n) * r, y + Math.sin((i * 6.2832) / n) * r]), o, C(c));
// The real walls have paintings by local artists. These are not copies of them: only our own simple pictures in the same colours
const ART = {
  ...KEMPART,
  ...NORTHART, ...NORTHROADART, ...NEWART,
  ...LANEART,
  ...LEWESART,
  ...LEWESNORTHART,
  ...DITCHLINGART,
  // squares cut in two, each half another colour
  cubes(p, y0, y1, f0 = 0, f1 = 1) {
    const X = ['#d8508c', '#3f7fc4', '#f0a03c', '#26262c', '#7a58a8', '#e8e2da', '#e2564a', '#58b4c8', '#26262c'], w = 0.95;
    for (let i = 0, m = Math.floor(((f1 - f0) * p.l) / w); i < m; i++) for (let j = 0, k = Math.round((y1 - y0) / w); j < k; j++) {
      const id = mix(p.seed * 7 + i * 13 + j * 31, 97), x = f0 * p.l + 0.05 + i * w, y = p.base + y0 + ((y1 - y0) * j) / k, v = y + (y1 - y0) / k, u = x + w;
      if (id % 7 > 4) continue;
      const q = id % 2 ? [[[x, y], [u, y], [u, v]], [[x, y], [u, v], [x, v]]] : [[[x, y], [u, y], [x, v]], [[u, y], [u, v], [x, v]]];
      p.shape(q[0], 0.012, C(X[id % 9])), p.shape(q[1], 0.012, C(X[(id * 5 + 2) % 9]));
    }
  },
  // white on black: rolling waves, and an octopus of our own under them
  sea(p) {
    const w = '#dcdcd6', B = p.base, c = C(w);
    for (const [y, a] of [[8.6, 0.35], [8.25, 0.25]]) p.line(Array.from({ length: 41 }, (_, i) => [(i / 40) * p.l * 0.98 + 0.1, B + y + Math.abs(Math.sin(i * 0.47)) * a * 1.6]), 0.1, 0.02, c);
    const x = p.l * 0.72, y = B + 5.9;
    dot(p, x, y, 1, 0.014, w, 12), dot(p, x, y + 0.1, 0.86, 0.018, '#2b2e33', 12), dot(p, x - 0.34, y - 0.2, 0.17, 0.022, w), dot(p, x + 0.34, y - 0.2, 0.17, 0.022, w);
    for (let k = 0; k < 7; k++) { const s = (k - 3) / 3, r = 2.2 + (k % 3) * 0.5; p.line(Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [Math.min(p.l - 0.2, Math.max(0.2, x + s * (0.7 + u * r) + Math.sin(u * 7 + k) * 0.35 * u)), Math.max(B + 4.4, y - 0.7 - Math.sin(u * 2.6) * 0.9 + u * u * (1.2 + (k % 2) * 0.9))]; }), 0.17 - 0.012 * k, 0.016 + k * 0.001, c); }
  },
  // blue sky, clouds, orange hills and purple rocks that float
  hills(p, y0, y1) {
    const B = p.base, h = y1 - y0;
    p.flat(0.05, p.l - 0.05, B + y0, B + y1, 0.008, C('#35a3b8'));
    for (let i = 0, m = Math.max(2, Math.round(p.l / 3.4)); i < m; i++) {
      const x = ((i + 0.5) * p.l) / m, r = 1.5 + (mix(p.seed + i, 5) / 5) * 0.8, e = v => Math.min(p.l - 0.06, Math.max(0.06, v));
      p.shape([[e(x - r * 1.1), B + y0], [e(x - r * 0.5), B + y0 + h * 0.5], [e(x), B + y0 + h * 0.66], [e(x + r * 0.6), B + y0 + h * 0.42], [e(x + r * 1.1), B + y0]], 0.012, C(i % 2 ? '#c8703c' : '#3d5450'));
      const cx = e(x + r * 0.7), cy = B + y0 + h * 0.84;
      p.shape([[e(cx - 0.8), cy - 0.1], [e(cx - 0.45), cy + 0.12], [cx, cy + 0.2], [e(cx + 0.5), cy + 0.1], [e(cx + 0.85), cy - 0.1]], 0.014, C('#e4ecec'));
      if (i % 2) p.shape([[e(x - 0.6), B + y0 + h * 0.86], [e(x + 0.6), B + y0 + h * 0.86], [e(x + 0.12), B + y0 + h * 0.6]], 0.016, C('#6a4668'));
    }
  },
  // leaves, toadstools and flowers climbing up a wall
  flowers(p, y0, y1) {
    for (let i = 0, m = Math.round(p.l * (y1 - y0) * 0.9); i < m; i++) {
      const id = mix(p.seed * 3 + i * 17, 1009), x = 0.35 + ((id % 97) / 97) * (p.l - 0.7), y = p.base + y0 + 0.3 + ((id % 89) / 89) * (y1 - y0 - 0.6), r = 0.12 + (id % 5) * 0.035;
      i % 3 ? p.shape([[x - r * 2, y], [x, y - r * 0.9], [x + r * 2, y + r * 0.4], [x, y + r]], 0.014, C(['#4f7a66', '#5d8f6c', '#6d6a66'][id % 3])) : dot(p, x, y, r, 0.018, ['#e8c83c', '#e6e2d6', '#d8486a', '#d86a3c'][id % 4], 5);
    }
  },
  // a row of round windows
  ports(p) { for (let i = 0, n = 6; i < n; i++) { const x = p.l * (0.24 + (i * 0.68) / (n - 1)), y = p.base + 4.2; dot(p, x, y, 0.42, 0.02, '#e4e4e0', 12), dot(p, x, y, 0.33, 0.03, '#39434a', 12); } },
  // black timbers on white
  timber(p, y0, y1, step = 0.7, c = '#2a2826') {
    const k = C(c), m = Math.max(2, Math.round(p.l / step));
    p.flat(0, p.l, p.base + y0, p.base + y0 + 0.2, 0.05, k), p.flat(0, p.l, p.base + y1 - 0.2, p.base + y1, 0.05, k);
    for (let i = 0; i <= m; i++) { const t = Math.min(p.l - 0.08, Math.max(0.08, (i * p.l) / m)); p.flat(t - 0.08, t + 0.08, p.base + y0, p.base + y1, 0.045, k); }
  },
  // a stone bay with glass on every storey: from, to, how many storeys, how high each, how far out it stands
  glazed(p, f0, f1, m, h, o = 0.9) {
    const t0 = f0 * p.l + 0.2, t1 = f1 * p.l - 0.2, n = Math.max(2, Math.round((t1 - t0) / 1)), g = C('#3b4852'), w = C('#ecebe5');
    for (let s = 0; s < m; s++) { const y = p.base + h * (s + (m > 5 ? 0.12 : 0.06)) + 0.75, y1 = p.base + h * (s + 1) - 0.45; p.flat(t0, t1, y, y1, o + 0.02, g, 0.8 + mix(p.seed + s, 4) * 0.2); for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n; p.flat(t - 0.04, t + 0.04, y, y1, o + 0.03, w); } p.flat(t0, t1, y1 - 0.55, y1 - 0.48, o + 0.03, w); }
  },
  // the glass front of a restaurant that is built out
  lounge(p, o) { const n = Math.round(p.l / 1.5); for (let i = 0; i < n; i++) p.flat(p.l * 0.03 + ((p.l * 0.94) * (i + 0.05)) / n, p.l * 0.03 + ((p.l * 0.94) * (i + 0.95)) / n, p.base + 0.5, p.base + 2.6, o, C('#55707c'), 0.85 + (i % 3) * 0.12); },
  // long legs in striped stockings, kicking on the roof of the cinema
  legs(p) {
    const B = p.top + 0.5, x = p.l * 0.5;
    for (const [q, w] of [[[[x - 0.5, B], [x - 0.7, B + 2.3], [x - 0.75, B + 4.2]], 0.46], [[[x + 0.4, B], [x + 0.75, B + 1.9], [x + 2.5, B + 3.5]], 0.46]]) {
      const pts = []; for (let i = 0; i + 1 < q.length; i++) for (let j = 0; j < 5; j++) pts.push([q[i][0] + ((q[i + 1][0] - q[i][0]) * j) / 5, q[i][1] + ((q[i + 1][1] - q[i][1]) * j) / 5]); pts.push(q.at(-1));
      for (let i = 0; i + 1 < pts.length; i++) for (const o of [0, 0.36]) { const k = w * (1 - i * 0.045), c = C(i % 2 ? '#1c1c1e' : '#eeebe2'); p.line([pts[i], pts[i + 1]], k, 0.5 + o * k, c), p.line([pts[i + 1], pts[i]], k, 0.5 + o * k, c); }
      const e = pts.at(-1), g = pts.at(-2), v = [e[0] - g[0], e[1] - g[1]], z = Math.hypot(...v), u = [v[0] / z, v[1] / z];
      p.shape([[e[0] - u[1] * 0.17, e[1] + u[0] * 0.17], [e[0] + u[1] * 0.17, e[1] - u[0] * 0.17], [e[0] + u[0] * 0.3 + 0.75, e[1] + u[1] * 0.3 + 0.12]], 0.6, C('#b8202c'));
    }
  },
};
