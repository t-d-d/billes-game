// Draws what londonstreet.js puts on London Road: lamps, shelters, cycle stands, crossings and words on the road.
import { col } from './paint.js';
import { DRAW } from './prestondraw.js';
import { FRESH } from './freshdraw.js';
import { LANEDRAW } from './lanesdraw.js';
import { LAINEDRAW } from './northlainedraw.js';

const GREY = col('#7f868a'), DARK = col('#1d1f22'), GLASS = col('#9fb2b8'), BULB = col('#f1f1ea'), TEAL = col('#2f8f98'), SEAT = col('#a02c2c'), WHITE = col('#dcdad2'), CREAM = col('#d3bd80'), TACTILE = col('#a5524a'), POSTER = col('#4a6fa5'), FLINT = col('#77766f'), STONE = col('#cfc6b0'), BRICK = col('#80544a'), LEAF = col('#3f5f2e'), LEAF2 = col('#476a33');
export const RED = col('#c8323c');
// the letters as strokes, in a box 1 wide and 1 high
const TYPE = { A: [[0, 0, 0.48, 1, 0.95, 0], [0.2, 0.36, 0.76, 0.36]], L: [[0, 1, 0, 0, 0.9, 0]], W: [[0, 1, 0.25, 0, 0.5, 0.75, 0.75, 0, 1, 1]], N: [[0, 0, 0, 1, 0.95, 0, 0.95, 1]], E: [[0.95, 1, 0, 1, 0, 0, 0.95, 0], [0, 0.52, 0.75, 0.52]], R: [[0, 0, 0, 1, 0.75, 1, 0.95, 0.85, 0.95, 0.62, 0.75, 0.48, 0, 0.48], [0.45, 0.48, 0.95, 0]], Y: [[0, 1, 0.48, 0.5, 0.95, 1], [0.48, 0.5, 0.48, 0]], B: [[0, 0, 0, 1, 0.7, 1, 0.85, 0.85, 0.85, 0.65, 0.7, 0.52, 0, 0.52], [0.7, 0.52, 0.95, 0.36, 0.95, 0.15, 0.75, 0, 0, 0]], U: [[0, 1, 0, 0.2, 0.2, 0, 0.75, 0, 0.95, 0.2, 0.95, 1]], S: [[0.95, 0.85, 0.75, 1, 0.2, 1, 0, 0.82, 0, 0.65, 0.2, 0.53, 0.75, 0.47, 0.95, 0.35, 0.95, 0.18, 0.75, 0, 0.2, 0, 0, 0.15]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], O: [[0.2, 0, 0, 0.2, 0, 0.8, 0.2, 1, 0.75, 1, 0.95, 0.8, 0.95, 0.2, 0.75, 0, 0.2, 0]], P: [[0, 0, 0, 1, 0.75, 1, 0.95, 0.85, 0.95, 0.6, 0.75, 0.45, 0, 0.45]], 2: [[0, 0.82, 0.2, 1, 0.75, 1, 0.95, 0.82, 0.95, 0.62, 0, 0, 1, 0]], 0: [[0.2, 0, 0, 0.2, 0, 0.8, 0.2, 1, 0.75, 1, 0.95, 0.8, 0.95, 0.2, 0.75, 0, 0.2, 0]] };

export function drawLondon(C, k, x0, z0, S, R) {
  for (const q of [...(C.london?.at || []), ...(C.preston?.at || []), ...(C.edge?.at || []), ...(C.queensEdge?.at || []), ...(C.kemp?.at || []), ...(C.fresh?.at || []), ...(C.alleys?.at || []), ...(C.laine?.at || [])]) {
    if (C.roadChunks.cell(q.x, q.z) !== k) continue;
    const y = (x, z) => C.surface(x, z) + C.raise(x, z) * 1.2, h = y(...(q.by || [q.x, q.z])), { dx, dz } = q, at = (a, b) => [q.x + dx * a + dz * b, q.z + dz * a - dx * b]; // a: along the road, b: to the left of that
    const quad = (f, c, lift, kind = 3, up1 = kind !== 3, tags = null) => {
      const up = (f[1][0] - f[0][0]) * (f[2][1] - f[0][1]) - (f[1][1] - f[0][1]) * (f[2][0] - f[0][0]) < 0;
      R.tag = [kind, 128, 0, 0];
      for (const j of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const [x, z] = f[j]; if (tags) R.tag = tags[j]; R.v(x - x0, (up1 ? y(x, z) : C.floor(x, z)) + lift, z - z0, 0, 1, 0, c, 1, x / 6, z / 6); }
    };
    const line = (a0, b0, a1, b1, w, c, lift = 0) => { const l = Math.hypot(a1 - a0, b1 - b0) || 1, p = (-(b1 - b0) / l) * w * 0.5, r = ((a1 - a0) / l) * w * 0.5; quad([at(a0 - p, b0 - r), at(a1 - p, b1 - r), at(a1 + p, b1 + r), at(a0 + p, b0 + r)], c, lift || 0.165, 3, lift > 0); };
    // a word lies along the road, tall for someone who drives up to it. way: 1 if they go down the road
    const word = (text, a, b, wide, high, way, c) => { let o = -(text.length * wide * 1.35 - wide * 0.35) / 2; for (const ch of text) { for (const t of TYPE[ch]) for (let i = 0; i + 3 < t.length; i += 2) line(a + way * t[i + 1] * high, b - way * (o + t[i] * wide), a + way * t[i + 3] * high, b - way * (o + t[i + 2] * wide), 0.15, c); o += wide * 1.35; } };
    const bar = (p, r, w, c) => { // a square bar from p to r
      const d = [0, 1, 2].map(i => r[i] - p[i]), l = Math.hypot(...d) || 1, e = d.map(v => v / l), s = Math.abs(e[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      let m = x(e, s); const n = Math.hypot(...m); m = m.map(v => (v / n) * w); const t = x(e, m), V = (o, i, j) => [0, 1, 2].map(g => o[g] + m[g] * i + t[g] * j), ring = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
      for (let i = 0; i < 4; i++) { const [a, b] = [ring[i], ring[(i + 1) % 4]]; S.quad(V(p, ...a), V(p, ...b), V(r, ...b), V(r, ...a), c); }
    };
    const P = (a, b, up) => { const [x, z] = at(a, b); return [x - x0, h + up, z - z0]; };
    if (DRAW[q.sort]) DRAW[q.sort](q, { line, bar, P, S });
    else if (LANEDRAW[q.sort]) LANEDRAW[q.sort](q, { bar, P, S });
    else if (LAINEDRAW[q.sort]) LAINEDRAW[q.sort](q, { bar, P, S });
    else if (FRESH[q.sort]) FRESH[q.sort]({ ...q, at }, { quad, line, word, bar, P, S });
    else if (q.sort === 'lamp') {
      const i = -q.side;
      bar(P(0, 0, -0.1), P(0, 0, 1.3), 0.1, GREY), bar(P(0, 0, 1.3), P(0, 0, 6.6), 0.055, GREY);
      const bend = [[0, 6.6], [0.18, 7.3], [0.6, 7.8], [1.2, 8.05], [2, 8.15]];
      for (let j = 0; j + 1 < bend.length; j++) bar(P(0, i * bend[j][0], bend[j][1]), P(0, i * bend[j + 1][0], bend[j + 1][1]), 0.04, GREY);
      bar(P(0, i * 1.85, 8.13), P(0, i * 2.55, 8.17), 0.11, GREY), bar(P(0, i * 1.95, 8.02), P(0, i * 2.5, 8.06), 0.07, BULB);
    } else if (q.sort === 'hoop') {
      const f = [[-0.38, 0], [-0.38, 0.62], [-0.24, 0.78], [0.24, 0.78], [0.38, 0.62], [0.38, 0]];
      for (let j = 0; j + 1 < f.length; j++) bar(P(0, f[j][0], f[j][1]), P(0, f[j + 1][0], f[j + 1][1]), 0.03, DARK);
      for (const b of [-0.38, 0.38]) bar(P(0, b, 0.45), P(0, b, 0.55), 0.034, WHITE);
    } else if (q.sort === 'dots') {
      for (const a of [-1.5, 1.5]) for (let b = -q.half + 0.25; b < q.half; b += 0.62) quad([at(a - 0.07, b - 0.07), at(a + 0.07, b - 0.07), at(a + 0.07, b + 0.07), at(a - 0.07, b + 0.07)], WHITE, 0.17);
      // red paving with small bumps, where people wait
      for (const s of [-1, 1]) if ([-1.3, 1.3].every(a => C.raise(...at(a, s * (q.half + 0.9))) > 0.05)) for (let a = -1.3; a < 1.2; a += 0.65) quad([at(a, s * (q.half + 0.3)), at(a + 0.64, s * (q.half + 0.3)), at(a + 0.64, s * (q.half + 1.5)), at(a, s * (q.half + 1.5))], TACTILE, 0.02, 6);
    } else if (q.sort === 'words') {
      const way = q.side; // traffic keeps left, so on the left as you go down the road it goes down
      word('BUS', way * 7, 0, 0.55, 2.4, way, CREAM), word('STOP', way * 3, 0, 0.5, 2.4, way, CREAM);
      for (let a = -2; a < 16; a += 2) line(way * a, -q.side * 1.5, way * (a + 1), -q.side * 1.5, 0.12, CREAM);
    } else if (q.sort === 'shut') {
      word('NO', 2.9, 0, 0.5, 1.7, 1, WHITE), word('ENTRY', 0.6, 0, 0.5, 1.7, 1, WHITE);
    } else if (q.sort === 'flint') {
      // a wall of flints with a sloping stone top, and black railings or a hedge on it. tall: how high, plain: no railings, c: rendered, not flint
      const a = q.long / 2, w = 0.2, Q = (e, b, up) => P(e, b, up), T = q.tall ?? 1.15, wall = q.c ? col(q.c) : FLINT, cap = q.c ? wall : q.plain ? STONE : CREAM;
      for (const s of [1, -1]) { S.quad(...(s > 0 ? [Q(-a, w, -0.3), Q(a, w, -0.3), Q(a, w, T), Q(-a, w, T)] : [Q(a, -w, -0.3), Q(-a, -w, -0.3), Q(-a, -w, T), Q(a, -w, T)]), wall); S.quad(...(s > 0 ? [Q(-a, w + 0.05, T), Q(a, w + 0.05, T), Q(a, 0, T + 0.17), Q(-a, 0, T + 0.17)] : [Q(a, -w - 0.05, T), Q(-a, -w - 0.05, T), Q(-a, 0, T + 0.17), Q(a, 0, T + 0.17)]), cap); }
      const top = T + (q.plain && !q.hedge ? 0.25 : 0.6), pier = q.brick ? BRICK : q.c ? wall : STONE;
      for (const e of [-a, a]) bar(Q(e, 0, -0.3), Q(e, 0, top), 0.3, pier), bar(Q(e, 0, top), Q(e, 0, top + 0.12), 0.37, STONE);
      if (q.hedge) for (let e = -a + 0.3, i = 0; e < a - 0.4; e += 1.4, i++) {
        const f = Math.min(a - 0.3, e + 1.45), g = T + q.hedge + (i % 3) * 0.05, n = -0.35 * (q.side || 1), m = -1.35 * (q.side || 1), c = i % 2 ? LEAF : LEAF2;
        const box = [[e, n], [f, n], [f, m], [e, m]]; for (let j = 0; j < 4; j++) { const u = box[j], v = box[(j + 1) % 4]; S.quad(P(...u, -0.2), P(...v, -0.2), P(...v, g), P(...u, g), c), S.quad(P(...v, -0.2), P(...u, -0.2), P(...u, g), P(...v, g), c); }
        S.quad(...box.map(v => P(...v, g)), c), S.quad(...box.map(v => P(...v, g)).reverse(), c);
      }
      if (!q.plain) { for (const up of [T + 0.3, T + 1.05]) bar(Q(-a, 0, up), Q(a, 0, up), 0.022, DARK); for (let e = -a + 0.4; e < a - 0.3; e += 0.36) bar(Q(e, 0, T + 0.15), Q(e, 0, T + 1.21), 0.014, DARK); }
    } else if (q.sort === 'lane') {
      word('BUS', q.side * 4.4, 0, 0.5, 2.2, q.side, WHITE), word('LANE', q.side * 0.6, 0, 0.42, 2.2, q.side, WHITE);
    } else if (q.sort === 'round') {
      word('20', q.side * -0.75, 0, 0.42, 1.5, q.side, WHITE);
      for (let i = 0; i < 20; i++) { const [a, b] = [i, i + 1].map(v => (v / 20) * 6.2832); line(Math.cos(a) * 1.7, Math.sin(a) * 0.95, Math.cos(b) * 1.7, Math.sin(b) * 0.95, 0.13, WHITE); }
    } else if (q.sort === 'zigzag') {
      const m = q.long / 2.5; for (let i = 0; i < m - 1; i++) { const f = i & 1 ? 0.22 : -0.22; line(i * 2.5, q.off * 3.1 + f, i * 2.5 + 2.3, q.off * 3.1 - f, 0.12, WHITE); }
    } else if (q.sort === 'stop') {
      const pole = (a, b) => { bar(P(a, b, -0.1), P(a, b, 2.9), 0.05, DARK); for (const o of [0.03, -0.03]) S.quad(...(o > 0 ? [[0, 0], [0.42, 0], [0.42, 0.5], [0, 0.5]] : [[0.42, 0], [0, 0], [0, 0.5], [0.42, 0.5]]).map(([e, up]) => P(a + 0.05 + e, b + o, 2.35 + up)), TEAL); };
      const s = q.face ? Math.sign(q.face[0] * dz - q.face[1] * dx) || 1 : -q.side, w = (q.long || 3.8) / 2, d = (q.deep || 1.5) / 2, o = q.roof ? 0 : -s * 0.9;
      if (q.bare) { pole(2.6, 0); continue; }
      // black posts and frames, glass at the back and at one end, a poster at the other
      const pane = (a0, b0, a1, b1, c, e = 0.35, f = 2.15) => { S.quad(P(a0, b0, e), P(a1, b1, e), P(a1, b1, f), P(a0, b0, f), c), S.quad(P(a1, b1, e), P(a0, b0, e), P(a0, b0, f), P(a1, b1, f), c); }, B = -s * d + o, F = s * d + o;
      for (const a of [-w, -w / 3, w / 3, w]) bar(P(a, B, 0), P(a, B, 2.35), 0.04, DARK);
      for (const a of [-w, w]) bar(P(a, F, 0), P(a, F, 2.35), 0.04, DARK);
      for (const up of [0.3, 2.2]) bar(P(-w, B, up), P(w, B, up), 0.03, DARK);
      pane(-w, B, w, B, GLASS), pane(-w, B, -w, B + (F - B) * 0.9, POSTER, 0.4, 2.1), pane(w, B, w, B + (F - B) * 0.6, GLASS);
      bar(P(-w * 0.8, B + s * 0.4, 0.5), P(w * 0.8, B + s * 0.4, 0.5), 0.06, SEAT);
      const roof = [[-w - 0.15, B - s * 0.1], [w + 0.15, B - s * 0.1], [w + 0.15, F + s * 0.25], [-w - 0.15, F + s * 0.25]];
      for (const [up, turn] of [[2.38, 0], [2.52, 1], [2.38, 1], [2.52, 0]]) { const f = roof.map(([a, b]) => P(a, b, up)); S.quad(...(turn ? f.reverse() : f), DARK); }
      for (let j = 0; j < 4; j++) { const a = roof[j], b = roof[(j + 1) % 4]; S.quad(P(...a, 2.38), P(...b, 2.38), P(...b, 2.52), P(...a, 2.52), DARK), S.quad(P(...b, 2.38), P(...a, 2.38), P(...a, 2.52), P(...b, 2.52), DARK); }
      if (!q.roof) pole(w + 1, F);
    }
  }
}
