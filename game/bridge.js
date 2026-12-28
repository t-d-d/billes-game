// Railway bridges. The viaduct is brick arches one can see and drive through; the others are an iron bridge between two brick walls.
import { col } from './paint.js';
import { CELL, SINGLE } from './walls.js';

const BRICK = col('#94684e'), PALE = col('#a88b68'), STONE = col('#c9c0ad'), BALLAST = col('#6f6a64'), RAIL = col('#8d8f92'), SLEEPER = col('#5a5148'), IRON = col('#3f5a52'), RUST = col('#59463c'), BANK = col('#5d6b3a');
const DEEP = 4.4, PIER = 0.9, CROWN = 1.5, STEPS = 14;

// a flat shape with bricks on it. q goes round anticlockwise for whoever looks at it
function bricks(W, q, color = BRICK, k = 1) {
  const [a, b, c] = q, x = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), z = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), l = Math.hypot(x, y, z) || 1;
  W.tag = [...CELL.brickwork, 7, SINGLE];
  for (let i = 1; i + 1 < q.length; i++) for (const v of [q[0], q[i], q[i + 1]]) W.v(v[0], v[1], v[2], x / l, y / l, z / l, color, k, 0.3, 0.3);
}
// the railway itself, on a level bed from a to b
function track(S, a, b, y, half) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, P = (t, o, h) => [a[0] + dx * t - dz * o, y + h, a[1] + dz * t + dx * o];
  S.quad(P(0, -half, 0), P(0, half, 0), P(l, half, 0), P(l, -half, 0), BALLAST);
  const n = Math.max(1, Math.round(half / 2.2));
  for (let i = 0; i < n; i++) {
    const m = (i - (n - 1) / 2) * (half * 2 / n);
    for (let t = 0.4; t < l; t += 1.3) S.quad(P(t, m - 1.25, 0.06), P(t, m + 1.25, 0.06), P(t + 0.3, m + 1.25, 0.06), P(t + 0.3, m - 1.25, 0.06), SLEEPER);
    for (const o of [-0.72, 0.72]) S.quad(P(0, m + o - 0.05, 0.2), P(0, m + o + 0.05, 0.2), P(l, m + o + 0.05, 0.2), P(l, m + o - 0.05, 0.2), RAIL);
  }
}
// the grassy bank a railway comes down from, going away from p: as high as top there, down to the ground at the end
function bank(S, floor, p, dx, dz, long, top, half) {
  const n = Math.ceil(long / 8), at = i => {
    const t = (i / n) * long, x = p[0] + dx * t, z = p[1] + dz * t, g = floor(x, z), y = Math.max(g - 0.5, top + (g - 0.5 - top) * (i / n) ** 1.4), w = Math.max(0, y - g) * 1.1 + 0.6, V = (o, h) => [x - dz * o, h, z + dx * o];
    return [V(-half - w, floor(x + dz * (half + w), z - dx * (half + w)) - 0.3), V(-half, y), V(half, y), V(half + w, floor(x - dz * (half + w), z + dx * (half + w)) - 0.3)];
  };
  const e = at(0);
  S.quad(e[0], e[3], e[2], e[1], BANK);
  for (let i = 0, a = e; i < n; i++) {
    const b = at(i + 1);
    S.quad(a[0], a[1], b[1], b[0], BANK), S.quad(a[1], a[2], b[2], b[1], BALLAST), S.quad(a[2], a[3], b[3], b[2], BANK);
    a = b;
  }
}

// one arch, from the middle of a pier at a to the middle of the next at b
export function arch({ W, S }, floor, a, b, top, plain, first, last) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, r = l / 2 - PIER, spring = top - CROWN - r;
  const P = (t, o, y) => [a[0] + dx * t - dz * o, y, a[1] + dz * t + dx * o], g0 = floor(...a) - 1.5, g1 = floor(...b) - 1.5, steps = plain ? 8 : STEPS;
  const ring = Array.from({ length: steps + 1 }, (_, i) => { const e = Math.PI * (1 - i / steps); return [l / 2 + Math.cos(e) * r, spring + Math.sin(e) * r, Math.cos(e), Math.sin(e)]; });
  for (const s of [1, -1]) {
    const o = s * DEEP, face = (p, out = 0) => bricks(W, (s > 0 ? p : p.slice().reverse()).map(([t, y]) => P(t === 0 ? -0.35 : t === l ? l + 0.35 : t, o + s * out, y))); // a little too long, to close the bend between two arches
    // the wall over the arch, and half a pier at each end
    if (spring > g0) face([[0, g0], [PIER, g0], [PIER, spring], [0, spring]]);
    if (spring > g1) face([[l - PIER, g1], [l, g1], [l, spring], [l - PIER, spring]]);
    face([[0, spring], [PIER, spring], [PIER, top], [0, top]]), face([[l - PIER, spring], [l, spring], [l, top], [l - PIER, top]]);
    for (let i = 0; i < steps; i++) {
      const [p, q] = [ring[i], ring[i + 1]];
      face([[p[0], p[1]], [q[0], q[1]], [q[0], top], [p[0], top]]);
      // the ring of paler bricks round it, a little proud of the wall
      const w = 0.6, f = [[p[0], p[1]], [q[0], q[1]], [q[0] + q[2] * w, q[1] + q[3] * w], [p[0] + p[2] * w, p[1] + p[3] * w]];
      S.quad(...(s > 0 ? f : f.reverse()).map(([t, y]) => P(t, o + s * 0.07, y)), PALE);
    }
    // a stone band where the arch starts, a cornice, and a parapet with a coping
    const bar = (t0, t1, y, h, e, c) => { const q = [P(t0, o + s * e, y), P(t1, o + s * e, y), P(t1, o + s * e, y + h), P(t0, o + s * e, y + h)], i = [P(t0, o, y + h), P(t1, o, y + h)], j = [P(t0, o, y), P(t1, o, y)], put = (v, k) => S.quad(...(s > 0 ? v : v.slice().reverse()), c, k); put(q), put([q[3], q[2], i[1], i[0]]), put([j[0], j[1], q[1], q[0]], 0.6); };
    if (spring > g0 + 1.6) bar(-0.05, PIER + 0.08, spring - 0.3, 0.3, 0.14, STONE);
    if (spring > g1 + 1.6) bar(l - PIER - 0.08, l + 0.05, spring - 0.3, 0.3, 0.14, STONE);
    bar(-0.35, l + 0.35, top - 0.45, 0.45, 0.28, STONE);
    face([[0, top], [l, top], [l, top + 1.15], [0, top + 1.15]], 0.02);
    bricks(W, (s > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0]).map(i => [P(l, o - s * 0.4, top), P(0, o - s * 0.4, top), P(0, o - s * 0.4, top + 1.15), P(l, o - s * 0.4, top + 1.15)][i]));
    const c = [P(-0.35, o + s * 0.12, top + 1.15), P(l + 0.35, o + s * 0.12, top + 1.15), P(l + 0.35, o + s * 0.12, top + 1.33), P(-0.35, o + s * 0.12, top + 1.33), P(l + 0.35, o - s * 0.5, top + 1.33), P(-0.35, o - s * 0.5, top + 1.33)], put = v => S.quad(...(s > 0 ? v : v.slice().reverse()), STONE);
    put([c[0], c[1], c[2], c[3]]), put([c[3], c[2], c[4], c[5]]);
  }
  // underneath: the sides of the piers, and the vault, darker towards its middle
  for (const [t, g, s] of [[PIER, g0, 1], [l - PIER, g1, -1]]) if (spring > g) { const q = [P(t, DEEP, g), P(t, -DEEP, g), P(t, -DEEP, spring), P(t, DEEP, spring)]; bricks(W, s > 0 ? q : q.reverse(), BRICK, 0.85); }
  for (let i = 0; i < steps; i++) { const [p, q] = [ring[i], ring[i + 1]]; bricks(W, [P(p[0], DEEP, p[1]), P(p[0], -DEEP, p[1]), P(q[0], -DEEP, q[1]), P(q[0], DEEP, q[1])], BRICK, 0.8); }
  track(S, a, b, top + 0.05, DEEP - 0.4);
  if (first) bank(S, floor, a, -dx, -dz, 64, top, DEEP);
  if (last) bank(S, floor, b, dx, dz, 64, top, DEEP);
}

// a bridge over a road: iron sides on brick walls. a and b are its ends, half its width; the road goes through under it
export function span({ W, S }, floor, a, b, half, high) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, P = (t, o, y) => [a[0] + dx * t - dz * o, y, a[1] + dz * t + dx * o];
  const under = high - 0.9;
  // the walls it rests on, and their wings
  for (const [t, s] of [[0, 1], [l, -1]]) {
    const g = Math.min(floor(...P(t, 0, 0).filter((_, i) => i !== 1)), floor(...P(t, half, 0).filter((_, i) => i !== 1)), floor(...P(t, -half, 0).filter((_, i) => i !== 1))) - 1, q = [P(t, half, g), P(t, -half, g), P(t, -half, under), P(t, half, under)];
    bricks(W, s > 0 ? q : q.reverse());
    for (const o of [half, -half]) { const e = t - s * 5, w = [P(e, o, g), P(t, o, g), P(t, o, high + 0.3), P(e, o, high + 0.3)]; bricks(W, (s > 0) === (o > 0) ? w : w.reverse()); }
    const p = P(t - s * 5, 0, 0);
    bank(S, floor, [p[0], p[2]], -dx * s, -dz * s, 46, high, half);
    for (const o of [half, -half]) S.box(...P(t - s * 0.3, o, high - 0.2), 0.9, 1.7, 0.9, STONE);
  }
  // the deck from below, and an iron side with ribs on it
  S.quad(P(0, half, under), P(0, -half, under), P(l, -half, under), P(l, half, under), RUST, 0.7);
  for (let t = 1.2; t < l; t += 2.4) S.quad(P(t, half, under - 0.25), P(t, -half, under - 0.25), P(t + 0.35, -half, under - 0.25), P(t + 0.35, half, under - 0.25), RUST), S.quad(P(t, half, under), P(t, -half, under), P(t, -half, under - 0.25), P(t, half, under - 0.25), RUST, 0.6), S.quad(P(t + 0.35, -half, under), P(t + 0.35, half, under), P(t + 0.35, half, under - 0.25), P(t + 0.35, -half, under - 0.25), RUST, 0.6);
  for (const s of [1, -1]) {
    const put = (v, c, k) => S.quad(...(s > 0 ? v : v.slice().reverse()), c, k), o = s * (half + 0.1), up = high + 1.1;
    put([P(0, o, under - 0.3), P(l, o, under - 0.3), P(l, o, up), P(0, o, up)], IRON), put([P(l, o - s * 0.2, under), P(0, o - s * 0.2, under), P(0, o - s * 0.2, up), P(l, o - s * 0.2, up)], IRON);
    for (const y of [under - 0.3, up - 0.12]) put([P(0, o + s * 0.18, y), P(l, o + s * 0.18, y), P(l, o + s * 0.18, y + 0.14), P(0, o + s * 0.18, y + 0.14)], IRON, 1.2), put([P(0, o + s * 0.18, y + 0.14), P(l, o + s * 0.18, y + 0.14), P(l, o - s * 0.25, y + 0.14), P(0, o - s * 0.25, y + 0.14)], IRON, 1.3);
    for (let t = 0.6; t < l; t += 1.5) put([P(t, o + s * 0.13, under - 0.2), P(t + 0.12, o + s * 0.13, under - 0.2), P(t + 0.12, o + s * 0.13, up - 0.1), P(t, o + s * 0.13, up - 0.1)], IRON, 1.15), put([P(t, o, under - 0.2), P(t, o + s * 0.13, under - 0.2), P(t, o + s * 0.13, up - 0.1), P(t, o, up - 0.1)], IRON, 0.7), put([P(t + 0.12, o + s * 0.13, under - 0.2), P(t + 0.12, o, under - 0.2), P(t + 0.12, o, up - 0.1), P(t + 0.12, o + s * 0.13, up - 0.1)], IRON, 0.7);
  }
  track(S, a, b, high + 0.05, half - 0.3);
}
