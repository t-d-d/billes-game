// The fountain's floor at The Level: grey slabs and buff grit in turns, like rays, inside a broad ochre band, with a thin ochre line,
// steel caps over the jets, and long concrete benches with wooden tops at the playground end. Made by looking at photographs; none of
// them is used as a picture here. s and t are measured as in skate.js.
import { col, cols, mix } from './paint.js';
import { PLAIN } from './ground.js';
import { OVAL } from './leveldata.js';
import { toST, toXZ, within } from './skate.js';
import { BENCHES } from './city.js';

const OUTSIDE = col('#978980'), OCHRE = col('#b5a27e'), GREY = col('#a9a7a1'), GRIT = col('#a5988a'), DARK = col('#5b5d60'), CAP = col('#b9bfc3'), BLOCK = col('#a19f98'), SLATS = cols('#5a4a3c', '#66554a', '#4f4136', '#6d5c4c');
const MIDS = [[-51, -40, -56.8], [-62.6, -56.8, -68.2], [-73.6, -68.2, -85]], S0 = 32.3, RAYS = 18;

export function* plaza({ C, S, piece, fill, around, rim, brick }) {
  const oval = (x, z) => within(OVAL, x, z), box = around(OVAL), inside = (x, z) => oval(x, z) - rim(x, z) - 0.62;
  fill(around(OVAL, 3.4), (x, z) => oval(x, z) + 3.2, 0.165, OUTSIDE, PLAIN, 1.2), fill(box, (x, z) => oval(x, z) - rim(x, z), 0.175, OCHRE, PLAIN, 1.2), fill(box, inside, 0.185, GREY, PLAIN, 1.2);
  yield;
  for (const [t0, high, low] of MIDS) for (let i = 0; i < RAYS; i += 2) {
    const [a, b] = [i, i + 1].map(k => ((k + 0.5) / RAYS) * 6.2832), n = [-Math.sin(a), Math.cos(a)], m = [Math.sin(b), -Math.cos(b)];
    fill(box, (x, z) => { const [s, t] = toST(x, z), p = s - S0, q = t - t0; return Math.min(p * n[0] + q * n[1], p * m[0] + q * m[1], high - t, t - low, Math.hypot(p, q) - 1.3, inside(x, z)); }, 0.19, GRIT, PLAIN, 1.2);
  }
  yield;
  fill(box, (x, z) => 0.21 - Math.abs(inside(x, z) - 3.1), 0.196, OCHRE, PLAIN, 0.42);
  for (const t of [MIDS[0][0], MIDS[2][0]]) { const [x, z] = toXZ(S0, t); fill([x - 1.5, z - 1.5, x + 1.5, z + 1.5], (a, b) => 1.15 - Math.hypot(a - x, b - z), 0.197, DARK, PLAIN, 0.5), cap(x, z, 0.42); }
  for (const [s, t] of jets()) cap(...toXZ(s, t), 0.15);
  function cap(x, z, r) { const y = C.floor(x, z) + 0.206; piece(S, Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.6283) * r, y, z + Math.sin(i * 0.6283) * r]), [0, 1, 0], CAP); }
  yield;
  for (const [s, t, long, a] of BENCHES) {
    const c = Math.cos(a), n = Math.sin(a), y = C.floor(...toXZ(s, t)) + 0.05, w = 0.24;
    brick(s, t, -0.2, long, 0.62, 0.52, BLOCK, 1, a, y);
    for (let k = -long / 2 + w / 2; k < long / 2; k += w) brick(s + k * c, t + k * n, 0.42, w - 0.03, 0.07, 0.62, SLATS[mix(k * 40 + s * 7 + 90, 4)], 1, a, y);
  }
  yield;
}
// where the water comes up
export const jets = () => { const o = []; for (let i = 0; i < 11; i++) for (const s of [-3.9, 3.9]) o.push([32.3 + s + Math.sin(i * 1.7) * 0.15, -76.2 + i * 2.7]); for (let i = 0; i < 4; i++) for (const s of [-1.4, 1.4]) o.push([32.3 + s, -73.6 + i * 7.3]); return o; };
