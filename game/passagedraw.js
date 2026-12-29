// What one sees inside the ways of passages.js: two walls, a ceiling and the arch. waycut.js cuts them out of the house.
import { col } from './paint.js';
import { CELL, SINGLE, PAINTED } from './walls.js';

// the inside. outer: the colour of the house
export function drawWay({ W, S }, w, X, Z, floor, outer, seed) {
  const brick = /^#(96523f|7d5647|8a5a48|c4a574)$/.test(w.wall), c = col(w.wall), dark = c.map(v => v * 0.62), P = (t, o, y) => [w.x + w.dx * t - w.dz * o - X, y, w.z + w.dz * t + w.dx * o - Z], y0 = floor - 0.6;
  W.tag = [...(brick ? CELL.brickwork : CELL.blank), seed, brick ? SINGLE : PAINTED];
  for (const s of [-1, 1]) { const o = s * w.half, [g, h] = w.ends[s < 0 ? 0 : 1], n = [w.dz * s, 0, -w.dx * s], q = [P(g, o, y0), P(h, o, y0), P(h, o, w.top), P(g, o, w.top)]; for (const j of s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) W.v(...q[j], ...n, c, j > 1 ? 0.6 : 0.8, j === 1 || j === 2 ? 1 : 0, j > 1 ? 1 : 0); }
  const [e, f] = w.ends, roof = [P(e[0], -w.half, w.top), P(f[0], w.half, w.top), P(f[1], w.half, w.top), P(e[1], -w.half, w.top)];
  S.quad(roof[0], roof[1], roof[2], roof[3], dark, 0.7), S.quad(roof[3], roof[2], roof[1], roof[0], dark, 0.7);
  if (!w.round) return;
  // the corners of the arch, flat in the wall at both ends
  for (const j of [0, 1]) for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
    const at = k => { const o = s * w.half * (1 - k / 8), m = (o / w.half + 1) / 2, t = w.ends[0][j] * (1 - m) + w.ends[1][j] * m + (j ? 0.03 : -0.03), e = w.top - w.round * (1 - Math.sqrt(Math.max(0, 1 - (1 - k / 8) ** 2))); return [P(t, o, e), P(t, o, w.top + 0.02)]; }, [a, b] = [at(i), at(i + 1)];
    S.quad(a[0], b[0], b[1], a[1], outer), S.quad(a[1], b[1], b[0], a[0], outer);
  }
}
