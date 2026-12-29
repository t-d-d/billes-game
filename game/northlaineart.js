// What is painted on the walls of the North Laine and hangs on them. The real ones are the work of local artists and are not copied: these are only
// our own simple patterns in the same colours. frontage.js calls them with the wall they belong to; heights are metres above the pavement.
import { col, mix } from './paint.js';

const kept = new Map(), C = h => kept.get(h) ?? (kept.set(h, col(h)), kept.get(h));
const ring = (x, y, r, n, turn = 0, e = 1) => Array.from({ length: n }, (_, i) => [x + Math.cos(turn + (i * 6.2832) / n) * r, y + Math.sin(turn + (i * 6.2832) / n) * r * e]);
const dot = (p, x, y, r, o, c, n = 8, e = 1) => p.shape(ring(x, y, r, n, 0, e), o, C(c));
const hoop = (p, x, y, r, w, o, c, n = 10) => p.line([...ring(x, y, r, n), [x + r, y]], w, o, C(c));
// one small picture each: where it is, how big, a number that makes it different from the next, and the colours
const DRAW = {
  flowers(p, x, y, r, id, X) { const c = X[id % X.length], g = X[(id + 2) % X.length]; for (let k = 0; k < 5; k++) dot(p, x + Math.cos(k * 1.257 + id) * r * 0.6, y + Math.sin(k * 1.257 + id) * r * 0.6, r * 0.42, 0.013 + k * 0.0005, c, 6); dot(p, x, y, r * 0.32, 0.019, g, 6); },
  daisies(p, x, y, r, id, X) { for (let k = 0; k < 7; k++) { const a = k * 0.898 + id; p.line([[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], r * 0.38, 0.013 + k * 0.0004, C(X[0])); } dot(p, x, y, r * 0.3, 0.019, X[1], 7); },
  leaves(p, x, y, r, id, X) { const a = (id % 13) * 0.48, u = [Math.cos(a), Math.sin(a)]; p.shape([[x - u[0] * r, y - u[1] * r], [x + u[1] * r * 0.42, y - u[0] * r * 0.42], [x + u[0] * r, y + u[1] * r], [x - u[1] * r * 0.42, y + u[0] * r * 0.42]], 0.013 + (id % 5) * 0.001, C(X[id % X.length])); },
  fronds(p, x, y, r, id, X) { const a = 0.5 + (id % 7) * 0.32, c = C(X[id % X.length]), u = [Math.cos(a), Math.sin(a)]; p.line([[x - u[0] * r, y - u[1] * r], [x + u[0] * r, y + u[1] * r]], r * 0.16, 0.013, c); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const m = -0.6 + k * 0.42, w = r * (0.75 - k * 0.12); p.line([[x + u[0] * r * m, y + u[1] * r * m], [x + u[0] * r * m + (u[0] * 0.5 - u[1] * s) * w, y + u[1] * r * m + (u[1] * 0.5 + u[0] * s) * w]], r * 0.2, 0.014, c); } },
  hearts(p, x, y, r, id, X) { const c = X[id % X.length]; dot(p, x, y, r * 0.8, 0.013, c, 9), dot(p, x, y, r * 0.5, 0.015, X[(id + 1) % X.length], 9), dot(p, x, y, r * 0.22, 0.017, c, 6); for (const s of [-1, 1]) p.line([[x + s * r * 0.3, y - r * 0.7], [x + s * r * 0.4, y - r * 1.5]], r * 0.14, 0.014, C(c)); },
  spots(p, x, y, r, id, X) { p.shape(ring(x, y, r * 0.95, 6, id, 0.7), 0.013, C(X[id % X.length])); },
  dots(p, x, y, r, id, X) { dot(p, x, y, r * 0.6, 0.013, X[id % X.length], 9); },
  rings(p, x, y, r, id, X) { for (const k of [1, 0.66, 0.34]) hoop(p, x, y, r * k, r * 0.1, 0.013, X[id % X.length]); for (let k = 0; k < 8; k++) dot(p, x + Math.cos(k * 0.785) * r * 1.2, y + Math.sin(k * 0.785) * r * 1.2, r * 0.13, 0.014, X[(id + 1) % X.length], 5); },
  robots(p, x, y, r, id, X) { const c = C(X[id % X.length]), g = C(X[(id + 1) % X.length]); p.flat(x - r * 0.55, x + r * 0.55, y - r, y + r * 0.35, 0.013, c), p.flat(x - r * 0.4, x + r * 0.4, y + r * 0.42, y + r * 1.05, 0.013, c); for (const s of [-1, 1]) dot(p, x + s * r * 0.18, y + r * 0.75, r * 0.12, 0.015, X.at(-1), 6), p.line([[x + s * r * 0.55, y + r * 0.2], [x + s * r * 0.95, y - r * 0.5]], r * 0.2, 0.014, g); p.flat(x - r * 0.3, x + r * 0.3, y - r * 0.6, y, 0.015, g); },
  sticks(p, x, y, r, id, X) { const a = (id % 9) * 0.7; p.line([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], r * 0.3, 0.013, C(X[id % X.length])); },
  clouds(p, x, y, r, id, X) { for (const [u, v, k] of [[-0.7, 0, 0.5], [0, 0.18, 0.7], [0.7, 0, 0.5]]) dot(p, x + u * r, y + v * r, r * k, 0.013 + k * 0.002, X[id % 3 ? 0 : 2], 9, 0.72); },
};
const SIZE = { flowers: [0.34, 1], daisies: [0.34, 1.1], leaves: [0.5, 0.75], fronds: [0.55, 1.05], hearts: [0.36, 1.3], spots: [0.62, 1.3], dots: [0.3, 0.95], rings: [0.55, 1.9], robots: [0.5, 1.25], sticks: [0.42, 0.75], clouds: [0.55, 1.6] };
export const NORTHART = {
  // a trough of flowers on the wall, with leaves hanging over it
  trough(p, f0, f1, y) {
    const t0 = f0 * p.l, t1 = f1 * p.l, n = Math.max(3, Math.round((t1 - t0) / 0.17));
    p.block(t0, t1, p.base + y, p.base + y + 0.16, 0.24, C('#4a3a2e'));
    for (let i = 0; i < n; i++) {
      const id = mix(p.seed + i * 5, 23), t = t0 + ((t1 - t0) * (i + 0.5)) / n, h = p.base + y + 0.2 + (id % 5) * 0.03;
      dot(p, t, h, 0.17, 0.255 + (i % 3) * 0.012, id % 2 ? '#4f7f3a' : '#3f6a30', 7), dot(p, t + 0.05, h - 0.17 - (id % 3) * 0.05, 0.1, 0.262 + (i % 3) * 0.01, '#5a8f44', 6);
      if (id % 3) dot(p, t, h + 0.06, 0.065, 0.3, ['#e87aa8', '#f3f1ea', '#d8404a', '#f0c850'][id % 4], 6);
    }
  },
  // a pattern over part of a wall, from y0 to y1, leaving out the windows, which are at shut
  mural(p, y0, y1, kind, X, shut = [], from = 0, to = 1) {
    const L = (to - from) * p.l, t0 = from * p.l, B = p.base, free = (a, b) => !shut.some(([u, v]) => a < v * p.l && b > u * p.l);
    if (kind === 'stripes') {
      // slanted stripes, cut short at the windows
      for (let y = B + y0, k = 0; y < B + y1 - 0.05; y += 0.34, k++) for (let t = t0 + 0.04; t < t0 + L - 0.2; t += 0.4) { const e = Math.min(0.4, t0 + L - 0.04 - t); if (free(t, t + e)) p.flat(t, t + e, y, Math.min(B + y1, y + 0.34), 0.012, C(X[(k + Math.floor(t / 1.2)) % X.length])); }
      return;
    }
    if (kind === 'comics') {
      // small frames with a line and a blob or two in each
      const w = 0.72, h = 0.62; for (let j = 0, n = Math.floor((y1 - y0) / h); j < n; j++) for (let i = 0, m = Math.floor(L / w); i < m; i++) {
        const t = t0 + (L - m * w) / 2 + i * w, y = B + y0 + j * h, id = mix(p.seed * 5 + i * 13 + j * 29, 97); if (!free(t, t + w)) continue;
        p.flat(t + 0.04, t + w - 0.04, y + 0.04, y + h - 0.04, 0.012, C(X[id % X.length])), dot(p, t + w * (0.3 + (id % 5) * 0.09), y + h * 0.45, 0.15, 0.015, X[(id + 1 + (id % 2)) % X.length], 7), p.flat(t + w * 0.55, t + w - 0.1, y + h * 0.66, y + h * 0.84, 0.016, C(X[(id + 2) % X.length]));
      }
      return;
    }
    const [r, step] = SIZE[kind], nx = Math.max(1, Math.floor(L / step)), ny = Math.max(1, Math.round((y1 - y0) / step));
    if (kind === 'clouds') p.flat(t0 + 0.02, t0 + L - 0.02, B + y0, B + y0 + 0.5, 0.012, C(X[1]));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const id = mix(p.seed * 3 + i * 17 + j * 41, 1009), k = r * (0.75 + ((id % 7) / 7) * 0.3), x = t0 + Math.min(L - k * 1.2, Math.max(k * 1.2, ((i + 0.5 + (((id % 11) / 11) - 0.5) * 0.5) * L) / nx)), y = B + y0 + Math.min(y1 - y0 - k * 1.1, Math.max(k * 1.1, ((j + 0.5 + (((id % 13) / 13) - 0.5) * 0.4) * (y1 - y0)) / ny));
      if (free(x - k, x + k)) DRAW[kind](p, x, y, k, id, X);
    }
  },
  // a gull with its wings out
  bird(p, f, y) { const x = f * p.l, Y = p.base + y; for (const s of [-1, 1]) p.shape([[x, Y], [x + s * 0.55, Y + 0.42], [x + s * 0.95, Y + 0.3], [x + s * 0.5, Y + 0.12]], 0.016, C('#f4f3ee')), p.shape([[x + s * 0.95, Y + 0.3], [x + s * 0.75, Y + 0.36], [x + s * 0.72, Y + 0.21]], 0.018, C('#3a3c40')); dot(p, x, Y, 0.2, 0.018, '#f4f3ee', 8, 0.6), dot(p, x + 0.2, Y + 0.06, 0.07, 0.02, '#e8a030', 5); },
  // the flag that hangs in a window
  union(p, f0, f1, y0, y1) { const a = f0 * p.l, b = f1 * p.l, u = p.base + y0, v = p.base + y1, m = (a + b) / 2, n = (u + v) / 2, w = C('#f0efe9'), r = C('#b8283a'); p.flat(a, b, u, v, 0.06, C('#2a3f7a')); for (const [q, e] of [[[[a, u], [b, v]], 0], [[[a, v], [b, u]], 0]]) p.line(q, 0.2, 0.063 + e, w), p.line(q, 0.08, 0.066 + e, r); p.flat(m - 0.17, m + 0.17, u, v, 0.069, w), p.flat(a, b, n - 0.17, n + 0.17, 0.069, w), p.flat(m - 0.1, m + 0.1, u, v, 0.072, r), p.flat(a, b, n - 0.1, n + 0.1, 0.072, r); },
  // guitars painted each side of the window
  guitars(p) { for (const [f, c] of [[0.12, '#2f7fb0'], [0.88, '#3f98c8']]) { const x = f * p.l, y = p.base + 3.9; dot(p, x, y, 0.36, 0.013, c, 10), dot(p, x, y + 0.42, 0.26, 0.014, c, 10), dot(p, x, y + 0.25, 0.11, 0.017, '#1c2a3a', 8), p.flat(x - 0.05, x + 0.05, y + 0.3, y + 1.7, 0.016, C('#22405a')), p.flat(x - 0.1, x + 0.1, y + 1.6, y + 1.9, 0.017, C(c)); } },
  // three giant pairs of glasses standing on a shop's board
  specs(p, f0, f1, y) { ['#e884b0', '#3f8fd0', '#e8c030'].forEach((c, i) => { const w = ((f1 - f0) * p.l) / 3, x = f0 * p.l + w * (i + 0.5), Y = p.base + y + 0.1; for (const s of [-1, 1]) hoop(p, x + s * w * 0.23, Y, w * 0.19, 0.075, 0.42, c); p.line([[x - w * 0.05, Y + 0.05], [x + w * 0.05, Y + 0.05]], 0.07, 0.42, C(c)); }); },
  // a pink squid over the door
  squid(p, f, y) { const x = f * p.l, Y = p.base + y + 1.1; dot(p, x, Y, 0.3, 0.1, '#e0308c', 9, 1.4), p.shape([[x - 0.42, Y + 0.25], [x + 0.42, Y + 0.25], [x, Y + 0.75]], 0.11, C('#e0308c')); for (let k = 0; k < 6; k++) { const s = (k - 2.5) / 2.5; p.line(Array.from({ length: 5 }, (_, i) => [x + s * (0.2 + i * 0.1) + Math.sin(i * 1.6 + k) * 0.05, Y - 0.3 - i * 0.2]), 0.08, 0.1, C('#d8508c')); } for (const s of [-1, 1]) dot(p, x + s * 0.12, Y - 0.05, 0.06, 0.13, '#f4f3ee', 6); },
  // striped legs kicking out over the door of a theatre
  kick(p, f) {
    const x = f * p.l, B = p.base + 4.6;
    for (const q of [[[x + 0.3, B], [x + 0.75, B + 1.1], [x + 0.5, B + 2.6]], [[x - 0.3, B], [x - 1, B + 0.9], [x - 2.1, B + 1.7]]]) {
      const pts = []; for (let i = 0; i + 1 < q.length; i++) for (let j = 0; j < 4; j++) pts.push([q[i][0] + ((q[i + 1][0] - q[i][0]) * j) / 4, q[i][1] + ((q[i + 1][1] - q[i][1]) * j) / 4]); pts.push(q.at(-1));
      for (let i = 0; i + 1 < pts.length; i++) p.line([pts[i], pts[i + 1]], 0.42 - i * 0.02, 0.4, C(i % 2 ? '#c8283a' : '#f0eee6'));
      const e = pts.at(-1); p.shape(ring(e[0] - 0.12, e[1] + 0.1, 0.32, 7, 0.4, 0.6), 0.42, C('#26262a'));
    }
  },
  clock(p, f, y) { const x = f * p.l, Y = p.base + y; dot(p, x, Y, 0.42, 0.12, '#26272b', 12), dot(p, x, Y, 0.35, 0.14, '#f0eee6', 12), p.line([[x, Y], [x, Y + 0.26]], 0.04, 0.16, C('#26272b')), p.line([[x, Y], [x - 0.17, Y - 0.08]], 0.05, 0.16, C('#26272b')); },
  bell(p, f, y) { const x = f * p.l, Y = p.base + y; p.shape([[x - 0.3, Y], [x + 0.3, Y], [x + 0.17, Y + 0.55], [x - 0.17, Y + 0.55]], 0.25, C('#a8843a')), p.flat(x - 0.4, x + 0.4, Y + 0.6, Y + 0.68, 0.27, C('#26272b')), dot(p, x, Y - 0.05, 0.08, 0.26, '#6a5020', 6); },
  // a gold wreath with a plain shape in it: not anybody's sign
  emblem(p, f, y) { const x = f * p.l, Y = p.base + y; hoop(p, x, Y, 0.75, 0.13, 0.05, '#c8a040', 14), p.shape(ring(x, Y, 0.42, 4), 0.05, C('#c8a040')); },
  ring(p, f, y) { hoop(p, f * p.l, p.base + y, 0.7, 0.12, 0.06, '#d0a848', 14); },
  // an ice cream
  cone(p, f, y) { const x = f * p.l, Y = p.base + y; p.shape([[x - 0.42, Y + 0.9], [x + 0.42, Y + 0.9], [x, Y - 0.5]], 0.05, C('#d0a060')), dot(p, x - 0.22, Y + 1.1, 0.34, 0.06, '#f2efe6', 9), dot(p, x + 0.22, Y + 1.1, 0.34, 0.065, '#f0b8c4', 9), dot(p, x, Y + 1.5, 0.34, 0.07, '#f2efe6', 9); },
};
