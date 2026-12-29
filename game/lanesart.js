// What The Lanes have on their walls and no other street has: tiles hung one row over another (red ones, black glazed ones, or white boards), the painted
// map by the way in from North Street, and the big blue moon in Hanningtons Lane. The two paintings are our own simple pictures in the same colours
import { col, mix } from './paint.js';

const kept = new Map(), C = h => kept.get(h) ?? (kept.set(h, col(h)), kept.get(h));
export const LANEART = {
  hung(p, y0, y1, c, step = 0.3) {
    const k = C(c), n = Math.max(1, Math.round((y1 - y0) / step)), h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) { const y = p.base + y0 + i * h; p.flat(0, p.l, y + 0.03, y + h, 0.02, k, 0.92 + mix(p.seed + i * 7, 5) * 0.035), p.flat(0, p.l, y, y + 0.035, 0.022, k, 0.55); }
  },
  town(p, y0, y1) {
    const b = p.base, at = f => f * p.l;
    p.flat(0.1, p.l - 0.1, b + y0, b + y1, 0.015, C('#7fb8c8')), p.shape([[0.1, b + y0], [p.l - 0.1, b + y0], [p.l - 0.1, b + y0 + 1.5], [p.l * 0.6, b + y0 + 2.1], [0.1, b + y0 + 1.3]], 0.02, C('#d9b45c'));
    for (let i = 0; i < 9; i++) { const x = at(0.08 + i * 0.1), h = 0.6 + mix(p.seed + i, 5) * 0.22, y = b + y0 + 0.8 + mix(i * 3 + 1, 4) * 0.35; p.flat(x, x + p.l * 0.07, y, y + h, 0.025 + i * 0.001, C(['#c8483c', '#efe6cf', '#3f6f8a', '#e08a3c'][i % 4])), p.shape([[x - 0.05, y + h], [x + p.l * 0.07 + 0.05, y + h], [x + p.l * 0.035, y + h + 0.35]], 0.026 + i * 0.001, C('#5a3a34')); }
    p.line([[at(0.04), b + y0 + 0.5], [at(0.35), b + y0 + 0.9], [at(0.65), b + y0 + 0.4], [at(0.96), b + y0 + 0.8]], 0.16, 0.04, C('#f3f1ea'));
  },
  moon(p, y0, y1) {
    const b = p.base, x = p.l * 0.5, y = b + y0 + (y1 - y0) * 0.6, r = Math.min(p.l * 0.4, 3), disc = (cx, cy, q, o, c, n = 16) => p.shape(Array.from({ length: n }, (_, i) => [cx + Math.cos((i * 6.2832) / n) * q, cy + Math.sin((i * 6.2832) / n) * q]), o, C(c));
    p.flat(0.05, p.l - 0.05, b + y0, b + y1, 0.012, C('#28559a')), disc(x, y, r, 0.018, '#e9e2c4'), disc(x + r * 0.3, y + r * 0.25, r * 0.17, 0.022, '#cfc6a4', 10), disc(x - r * 0.35, y - r * 0.1, r * 0.22, 0.022, '#d6cdac', 10), disc(x + r * 0.1, y - r * 0.5, r * 0.13, 0.022, '#cfc6a4', 10);
    for (let i = 0; i < 14; i++) disc(0.4 + ((i * 37) % 101) / 101 * (p.l - 0.8), b + y0 + 0.4 + ((i * 53) % 97) / 97 * (y1 - y0 - 0.8), 0.07, 0.016, '#efe6b4', 5);
    for (const [k, c] of [[0, '#d8483c'], [1, '#e8b03c'], [2, '#efe6cf'], [3, '#4fa0a8']]) p.shape([[p.l * (0.1 + k * 0.2), b + y0], [p.l * (0.3 + k * 0.2), b + y0], [p.l * (0.2 + k * 0.2), b + y0 + 1.5]], 0.024, C(c));
  },
};
