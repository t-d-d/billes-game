// Draws what prestonstreet.js puts on Preston Road and londondraw.js does not know: lines at the kerb, parking bays, bollards, planters, bicycles.
import { col } from './paint.js';

const RED = col('#c0333a'), YELLOW = col('#d9b63a'), WHITE = col('#dcdad2'), IRON = col('#2a2c2e'), WOOD = col('#6a5038'), LEAF = col('#567a3c'), TEAL = col('#3fd0c0');
// q: what it is and where. line and bar come from londondraw.js: a along the road, b to its left
export const DRAW = {
  edge({ long, red }, { line }) { for (const b of [0, -0.22]) line(-long / 2, b, long / 2, b, 0.1, red ? RED : YELLOW); },
  bay({ off, wide, long, first, last }, { line }) {
    for (let a = -long / 2 + 0.2; a < long / 2; a += 1.16) line(a, off, a + 0.65, off, 0.1, WHITE);
    if (first) line(-long / 2, off, -long / 2, off - wide, 0.1, WHITE);
    line(long / 2, off, long / 2, last ? off - wide : off - 0.5, 0.1, WHITE);
  },
  bollard(q, { bar, P }) { bar(P(0, 0, -0.1), P(0, 0, 0.85), 0.07, IRON), bar(P(0, 0, 0.85), P(0, 0, 1), 0.1, IRON), bar(P(0, 0, 0.68), P(0, 0, 0.74), 0.09, WHITE); },
  planter(q, { S, P }) {
    const box = (a, b, y0, y1, c) => { const v = [[-a, -b], [a, -b], [a, b], [-a, b]]; for (let i = 0; i < 4; i++) { const [u, w] = [v[i], v[(i + 1) % 4]]; S.quad(P(...u, y0), P(...w, y0), P(...w, y1), P(...u, y1), c, i % 2 ? 0.85 : 1), S.quad(P(...w, y0), P(...u, y0), P(...u, y1), P(...w, y1), c, i % 2 ? 0.85 : 1); } S.quad(P(...v[3], y1), P(...v[2], y1), P(...v[1], y1), P(...v[0], y1), c), S.quad(...v.map(w => P(...w, y1)), c); };
    box(1.2, 0.28, 0, 0.5, WOOD), box(1.1, 0.22, 0.5, 1.35, LEAF);
  },
  // a hire bicycle, side on to the road
  hire(q, { bar, P }) {
    for (const b of [-0.52, 0.52]) for (let i = 0; i < 8; i++) { const [u, v] = [i, i + 1].map(k => [Math.cos(k * 0.7854) * 0.33, Math.sin(k * 0.7854) * 0.33]); bar(P(0, b + u[0], 0.35 + u[1]), P(0, b + v[0], 0.35 + v[1]), 0.022, IRON); }
    for (const [b0, y0, b1, y1] of [[-0.52, 0.35, -0.05, 0.38], [-0.05, 0.38, -0.2, 0.9], [-0.05, 0.4, 0.38, 0.75], [0.52, 0.35, 0.36, 1], [-0.52, 0.35, -0.16, 0.7]]) bar(P(0, b0, y0), P(0, b1, y1), 0.032, TEAL);
    bar(P(-0.25, 0.36, 1.02), P(0.25, 0.36, 1.02), 0.02, IRON), bar(P(0, -0.32, 0.92), P(0, -0.1, 0.94), 0.05, IRON), bar(P(0, 0.42, 0.8), P(0, 0.72, 0.8), 0.11, IRON);
  },
};
