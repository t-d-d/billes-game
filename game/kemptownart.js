// The few things on Kemptown's main streets that no other street has: a copper roof like a tent, a bell turret, a cross.
// frontage.js calls these with the wall they belong to: P(along, out, up) gives a point.
import { col } from './paint.js';

const COPPER = col('#6f9f8e'), WHITE = col('#ecebe5'), LEAD = col('#8a8d90'), GOLD = col('#a8894a');
// something round that stands on the roof: its middle, how many sides, and [how wide, how high] from the foot up
function turned(p, t, o, n, rings, c) {
  const Q = (k, r, y) => p.P(t + Math.cos((k * 6.2832) / n) * r, o + Math.sin((k * 6.2832) / n) * r, y);
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) p.S.quad(Q(k, rings[i][0], rings[i][1]), Q(k + 1, rings[i][0], rings[i][1]), Q(k + 1, rings[i + 1][0], rings[i + 1][1]), Q(k, rings[i + 1][0], rings[i + 1][1]), c, k % 2 ? 0.92 : 1.04);
}
export const KEMPART = {
  // the tent of copper on what was once a family's tomb and is now a cabaret
  dome(p) {
    const y = p.top, t = p.l / 2;
    turned(p, t, -5.4, 16, [[4.6, y - 0.4], [4.6, y + 0.5], [4.9, y + 0.7]], WHITE);
    turned(p, t, -5.4, 16, [[4.9, y + 0.7], [3.9, y + 1.5], [2.7, y + 2.6], [1.7, y + 3.9], [0.95, y + 5.2], [0.45, y + 6.3], [0.2, y + 6.9]], COPPER);
    turned(p, t, -5.4, 6, [[0.2, y + 6.9], [0.42, y + 7.2], [0.2, y + 7.5], [0.05, y + 8.4]], GOLD);
  },
  cupola(p, f) {
    const y = p.top, t = f * p.l;
    turned(p, t, -4, 8, [[1.3, y - 0.2], [1.3, y + 0.6], [1, y + 0.7], [1, y + 2], [1.25, y + 2.1], [1.25, y + 2.3]], WHITE);
    turned(p, t, -4, 8, [[1.2, y + 2.3], [0.95, y + 2.9], [0.4, y + 3.3], [0.05, y + 3.4]], LEAD), turned(p, t, -4, 4, [[0.06, y + 3.3], [0.06, y + 4.3]], GOLD);
  },
  cross(p, f, up) { const t = f * p.l, y = p.top + up; for (const o of [0.5, 0.42]) p.flat(o > 0.45 ? t - 0.09 : t + 0.09, o > 0.45 ? t + 0.09 : t - 0.09, y, y + 1.5, o, WHITE), p.flat(o > 0.45 ? t - 0.45 : t + 0.45, o > 0.45 ? t + 0.45 : t - 0.45, y + 0.85, y + 1.05, o, WHITE); },
};
