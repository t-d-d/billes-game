// Draws what only Freshfield Road and Montague Street have: tarmac and white marks for cars that stand nose in, islands with bollards, SLOW on
// the road, and doors in yard walls. londondraw.js calls these, and freshfieldstreet.js says where they are.
import { col } from './paint.js';

const TARMAC = col('#78787a'), PAVE = col('#93949a'), WHITE = col('#dcdad2'), KERB = col('#b9b6ac'), POST = col('#ecebe4'), RED = col('#8a4a42'), DARK = col('#22262a');
export const FRESH = {
  // to the right of the road's middle. lean: how far the marks slant
  nose(q, { quad, line }) {
    const w = q.wide / 2, a = (t, o) => t + ((o - 6.1) / 2.4) * q.lean;
    for (const [o0, o1] of [[3.4, 6.2], [6.2, 8.75]]) quad([q.at(-w - 0.05, -o0), q.at(w + 0.05, -o0), q.at(w + 0.05, -o1), q.at(-w - 0.05, -o1)], TARMAC, 0.1, 0);
    for (const e of [-w, w]) line(a(e, 4), -4, a(e, 8.3), -8.3, 0.1, WHITE, 0.115);
  },
  slabs(q, { quad }) { const n = Math.max(1, Math.round(4 / 0.75)); quad(q.p, PAVE, 0.05, 5, true, [[5, 136, 0, 0], [5, 136, 0, n], [5, 136 + q.deep * 8, 0, n], [5, 136 + q.deep * 8, 0, 0]]); },
  slow(q, { word }) { word('SLOW', 0, 0, 0.5, 2.4, q.way, WHITE); },
  island(q, { bar, P, S }) {
    const ring = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.2832; return [Math.sign(Math.cos(a)) * 1.1 + Math.cos(a) * 0.6, Math.sin(a) * 0.62]; });
    ring.forEach((v, i) => { const w = ring[(i + 1) % 10]; S.quad(P(...v, 0.02), P(...w, 0.02), P(...w, 0.24), P(...v, 0.24), KERB, 0.9), S.quad(P(...w, 0.02), P(...v, 0.02), P(...v, 0.24), P(...w, 0.24), KERB, 0.9), S.tri(P(0, 0, 0.24), P(...v, 0.24), P(...w, 0.24), KERB), S.tri(P(0, 0, 0.24), P(...w, 0.24), P(...v, 0.24), KERB); });
    for (const a of [-0.9, 0.9]) bar(P(a, 0, 0.2), P(a, 0, 1.15), 0.12, POST), bar(P(a, 0, 0.55), P(a, 0, 0.72), 0.125, DARK);
  },
  // red with white stripes, narrower away from its island
  hatch(q, { quad, line }) {
    const s = q.way, w = [0.75, 0.15];
    quad([q.at(-4 * s, -w[0]), q.at(5 * s, -w[1]), q.at(5 * s, w[1]), q.at(-4 * s, w[0])], RED, 0.16);
    for (const e of [-1, 1]) line(-4 * s, e * w[0], 5 * s, e * w[1], 0.1, WHITE);
    for (let i = 0; i < 4; i++) { const h = 0.72 - i * 0.12; line((-3.4 + i * 1.9) * s, -h, (-2.4 + i * 1.9) * s, h, 0.14, WHITE); }
  },
  yardDoor(q, { P, S }) { const c = col(q.color), w = q.wide / 2, f = [P(-w, 0, 0), P(w, 0, 0), P(w, 0, 2.05), P(-w, 0, 2.05)]; S.quad(...f, c), S.quad(...[...f].reverse(), c); },
};
