// The Palace Pier: the way in with its clock, the arcade between two towers, the big white hall with the globe on its roof, and the rides at
// the end. Where it all stands is in pierdata.js. Made by looking at photographs, which are not used as pictures here (see pierart.js).
// x is metres to the east, z metres towards the sea, y metres above the deck; the whole thing is then turned into its place.
import { col, cols, mix } from './paint.js';
import { BOX, CAFE, HUTS, PAGODAS, ROWS, SHEDS, fromPier, toPier } from './pierdata.js';
import { uv } from './pierart.js';

const WHITE = col('#f0efea'), PANEL = col('#dcdcd6'), TRIM = col('#fbfaf5'), SHADE = col('#c3c5c3'), GLASS = col('#39464f'), WARM = col('#8a6f4c'), ROOF = cols('#c6cdd1', '#b7c0c5'), LEAD = col('#7f8a91'), IRON = col('#25272a'), RUST = cols('#33302f', '#3d3430', '#2b2c2e'), GIRDER = col('#4b4340'), BLACK = col('#202226'), RED = col('#b8302b'), PAVE = cols('#a98676', '#b08e7e'), GLOBE = col('#fff3cf'),
  DOME = cols('#a9aaab', '#a0a1a3'), GREEN = cols('#2f7a5b', '#286b50'), TAR = col('#34373a'), GOLD = col('#e0ad35'), BRICK = cols('#a3604f', '#96564a'), TILE = cols('#83362a', '#74302a'), STONE = col('#b7a88e'), DARK = col('#231d1c'), YELLOW = col('#e6b422'), BLUE = col('#2467ae'), SEA = col('#3f9ac4'), ORANGE = col('#df7a28'), PINK = col('#d8569a'), PURPLE = col('#6b4aa0'), CREAM = col('#f3e4bd'), STEEL = col('#d5d9da'), NAVY = col('#26378c');
const TAU = Math.PI * 2;

// everything is drawn with these. S: plain colours. F: pictures with holes (pierart.js)
const tools = (S, F) => {
  const box = (x0, x1, y0, y1, z0, z1, c, k) => S.box((x0 + x1) / 2, y0, (z0 + z1) / 2, Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), c, k);
  const quad = (a, b, c, d, color, k) => S.quad(a, b, c, d, color, k);
  // a round shape from its outline: [radius, height] from bottom to top. More than one colour: one after another round it
  const turned = (x, y, z, line, color, n = 12, from = 0) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [r0, h0] = line[i], [r1, h1] = line[i + 1], l = Math.hypot(h1 - h0, r1 - r0) || 1, out = (h1 - h0) / l, up = (r0 - r1) / l;
      for (let a = 0; a < n; a++) {
        const c = Array.isArray(color[0]) ? color[a % color.length] : color, flat = n < 9, v = (r, h, b) => { const t = ((b + from) * TAU) / n, m = flat ? ((a + 0.5 + from) * TAU) / n : t; S.v(x + Math.cos(t) * r, y + h, z + Math.sin(t) * r, Math.cos(m) * out, up, Math.sin(m) * out, c); };
        if (r0 > 0.01) v(r0, h0, a), v(r1, h1, a), v(r0, h0, a + 1);
        if (r1 > 0.01) v(r0, h0, a + 1), v(r1, h1, a), v(r1, h1, a + 1);
      }
    }
  };
  const beam = (a, b, w, color, h = w) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[2]), up = l < 0.3 * Math.abs(d[1]), s = up ? [w / 2, 0, 0] : [(-d[2] / l) * (w / 2), 0, (d[0] / l) * (w / 2)], t = up ? [0, 0, h / 2] : [0, h / 2, 0];
    const c = p => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([m, n]) => [p[0] + s[0] * m + t[0] * n, p[1] + s[1] * m + t[1] * n, p[2] + s[2] * m + t[2] * n]), A = c(a), B = c(b);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(A[i], A[j], B[j], B[i], color); }
  };
  // a picture on the four-cornered face a, b, c, d: from its left foot, round by the right
  const pic = (a, b, c, d, k, color = [255, 255, 255], part = 1) => {
    let [u0, v0, u1, v1] = uv(k);
    u1 = u0 + (u1 - u0) * part;
    const x = (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), y = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), z = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), l = Math.hypot(x, y, z) || 1;
    for (const [p, u, v] of [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]]) F.v(p[0], p[1], p[2], x / l, y / l, z / l, color, 1, u, v);
  };
  // the same picture again and again along a line on the ground from a to b
  const strip = (a, b, y0, y1, k, step, color, whole = true) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i < n; i++) { const [p0, p1] = [p(i / n), p((i + 1) / n)]; pic([p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]], k, color, whole ? 1 : Math.min(1, l / n / step)); }
  };
  const around = (x0, x1, z0, z1, y0, y1, k, step, color) => { const q = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]; q.forEach((p, i) => strip(p, q[(i + 1) % 4], y0, y1, k, step, color)); };
  // a hipped roof: from its eaves up to a ridge, or to a flat place, in strips of two greys
  const hip = (x0, x1, z0, z1, y0, y1, in0, in1 = in0, color = ROOF, step = 1.3) => {
    const lo = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], hi = [[x0 + in0, z1 - in1], [x1 - in0, z1 - in1], [x1 - in0, z0 + in1], [x0 + in0, z0 + in1]];
    lo.forEach((a, i) => {
      const b = lo[(i + 1) % 4], c = hi[(i + 1) % 4], d = hi[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)), m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      for (let k = 0; k < n; k++) { const [p, q, r, s] = [m(a, b, k / n), m(a, b, (k + 1) / n), m(d, c, (k + 1) / n), m(d, c, k / n)]; quad([p[0], y0, p[1]], [q[0], y0, q[1]], [r[0], y1, r[1]], [s[0], y1, s[1]], color[k % 2]); }
    });
    quad([hi[0][0], y1, hi[0][1]], [hi[1][0], y1, hi[1][1]], [hi[2][0], y1, hi[2][1]], [hi[3][0], y1, hi[3][1]], LEAD);
  };
  // white boarded walls: a plinth, posts, sunk panels and a cornice
  const walls = (x0, x1, z0, z1, h, step = 2.6, y = 0) => {
    box(x0, x1, y, y + h, z0, z1, WHITE), box(x0 - 0.06, x1 + 0.06, y, y + 0.3, z0 - 0.06, z1 + 0.06, SHADE), box(x0 - 0.15, x1 + 0.15, y + h - 0.16, y + h + 0.08, z0 - 0.15, z1 + 0.15, TRIM);
    const n = Math.max(1, Math.round((z1 - z0) / step)), m = Math.max(1, Math.round((x1 - x0) / step)), d = (z1 - z0) / n, w = (x1 - x0) / m;
    for (let i = 0; i < n; i++) box(x0 - 0.03, x1 + 0.03, y + 0.5, y + h - 0.45, z0 + d * i + 0.22, z0 + d * (i + 1) - 0.22, PANEL);
    for (let i = 0; i < m; i++) box(x0 + w * i + 0.22, x0 + w * (i + 1) - 0.22, y + 0.5, y + h - 0.45, z0 - 0.03, z1 + 0.03, PANEL);
  };
  // windows in a row on both long sides, or on one of them
  const panes = (x0, x1, z0, z1, y0, y1, step = 1.5, color = GLASS, o = 0.05) => { const n = Math.max(1, Math.round((z1 - z0) / step)), d = (z1 - z0) / n; for (let i = 0; i < n; i++) box(x0 - o, x1 + o, y0, y1, z0 + d * i + 0.13, z0 + d * (i + 1) - 0.13, i % 5 === 3 ? WARM : color); };
  const panesX = (x0, x1, z0, z1, y0, y1, step = 1.5, color = GLASS, o = 0.05) => { const n = Math.max(1, Math.round((x1 - x0) / step)), d = (x1 - x0) / n; for (let i = 0; i < n; i++) box(x0 + d * i + 0.13, x0 + d * (i + 1) - 0.13, y0, y1, z0 - o, z1 + o, i % 5 === 3 ? WARM : color); };
  // an eight-sided summer house with two roofs, one over the other
  const pagoda = (x, z, r, y = 0, h = 2.7, body = WHITE) => {
    turned(x, y, z, [[r, 0], [r, h]], body, 8, 0.5), turned(x, y, z, [[r + 0.03, 1], [r + 0.03, h - 0.35]], [GLASS, body], 8, 0.5);
    turned(x, y + h, z, [[r * 1.32, 0], [r * 0.62, r * 0.48]], ROOF, 16), turned(x, y + h - 0.12, z, [[r * 1.3, 0], [r * 1.34, 0.14]], TRIM, 16);
    turned(x, y + h + r * 0.44, z, [[r * 0.58, 0], [r * 0.58, r * 0.34]], TRIM, 8, 0.5), turned(x, y + h + r * 0.78, z, [[r * 0.82, 0], [r * 0.62, r * 0.3], [r * 0.3, r * 0.66], [r * 0.1, r * 0.95], [r * 0.09, r * 1.1], [r * 0.16, r * 1.2], [0, r * 1.45]], ROOF, 16);
  };
  const lamp = (x, z, s = 1) => {
    turned(x, 0, z, [[0.2, 0], [0.2, 0.5], [0.11, 0.7]], IRON, 6), turned(x, 0.7, z, [[0.085, 0], [0.06, 2.9]], WHITE, 6), turned(x, 3.55, z, [[0.1, 0], [0.1, 0.35]], IRON, 6);
    for (let k = 0; k < 4; k++) { const a = (k * TAU) / 4 + 0.4, p = [x + Math.cos(a) * 0.5, 3.75, z + Math.sin(a) * 0.5]; beam([x, 3.65, z], p, 0.06, IRON), turned(p[0], 3.78, p[2], [[0.07, 0], [0.24, 0.16], [0.24, 0.32], [0, 0.48]], GLOBE, 6); }
    turned(x, 3.9, z, [[0.08, 0], [0.24, 0.26], [0.24, 0.42], [0, 0.58]], GLOBE, 6);
  };
  const flag = (x, y, z, h, k = 'flag', color) => { turned(x, y, z, [[0.06, 0], [0.04, h]], TRIM, 5), pic([x, y + h - 1, z], [x + 1.75, y + h - 1.12, z + 0.35], [x + 1.75, y + h - 0.12, z + 0.35], [x, y + h, z], k, color); };
  return { S, F, box, quad, turned, beam, pic, strip, around, hip, walls, panes, panesX, pagoda, lamp, flag };
};

// ---- what is seen from far away too
function big(C, T) {
  const { S, box, quad, turned, beam, pic, strip, around, hip, walls, panes, panesX, pagoda, flag } = T, edge = C.pierEdge.map(q => { const [s, t] = toPier(...q); return [t, s]; }), n = edge.length;

  // ---- the edge of the deck: a white cornice, an iron girder below it, and the railing
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), flat = (y0, y1, c) => quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c);
    if (l < 0.05) return;
    flat(-0.38, 0.06, TRIM);
    if (Math.max(a[1], b[1]) < 5) return;
    strip(a, b, -1.75, -0.38, 'truss', 4.2, GIRDER, false);
    strip(a, b, 0.1, 1.06, 'rail', 2.15);
    beam([a[0], 1.16, a[1]], [b[0], 1.16, b[1]], 0.09, TRIM);
    for (let k = 0, m = Math.max(1, Math.round(l / 2.15)); k < m; k++) S.box(a[0] + ((b[0] - a[0]) * k) / m, 0, a[1] + ((b[1] - a[1]) * k) / m, 0.12, 1.3, 0.12, BLACK);
  });
  // ---- the legs: rows of iron columns, tied together with crosses
  const y = C.pierHigh, inside = (x, z) => C.onPier(...fromPier(z, x)), foot = (x, z) => { const f = C.floor(...fromPier(z, x)); return Math.max(-y - 1.6, f - y - 0.3); };
  const rows = [];
  for (let z = 16; z < 372; z += z < 72 || z > 160 ? (rows.length % 2 ? 11.5 : 4) : 6.2) rows.push([z, 4.7]);
  for (let z = 376; z < 516; z += 11.5) rows.push([z, 11.5]);
  let last = null;
  for (const [z, step] of rows) {
    const row = [];
    for (let x = -Math.ceil(50 / step) * step; x <= 50; x += step) if (inside(x, z)) row.push(x);
    if (step < 6) for (const s of [1, -1]) { let e = s * 22; while (Math.abs(e) > 1 && !inside(e, z)) e -= s * 0.25; e -= s * 0.4; if (!row.some(x => Math.abs(x - e) < 1.6)) row.push(e); }
    row.sort((a, b) => a - b);
    row.forEach((x, i) => {
      const f = foot(x, z), c = RUST[mix(i * 7 + Math.round(z), 3)];
      if (f > -1.2) return;
      turned(x, f, z, [[0.24, 0], [0.2, -f - 0.3]], c, 5);
      if (i && row[i - 1] > x - step * 1.3 && f < -3) pic([row[i - 1], Math.max(f + 1.6, -6.4), z], [x, Math.max(f + 1.6, -6.4), z], [x, -1.5, z], [row[i - 1], -1.5, z], 'cross', c);
      if (last && z - last.z < 12 && f < -3 && (i === 0 || i === row.length - 1 || i % 3 === 0) && last.row.some(q => Math.abs(q - x) < 1.2) && (z - last.z < 7 || step > 6)) pic([x, Math.max(f + 1.6, -6.4), last.z], [x, Math.max(f + 1.6, -6.4), z], [x, -1.5, z], [x, -1.5, last.z], 'cross', c);
    });
    if (row.length > 1) beam([row[0], -0.75, z], [row.at(-1), -0.75, z], 0.22, RUST[0], 0.7);
    last = { z, row };
  }

  // ---- the way in from the street: two curved white sheds, a glass roof from one to the other, and the clock
  for (const [j, q] of SHEDS.entries()) {
    const at = (i, k) => [q[i][1] + k * (q[i][2] + 0.0), q[i][0]], m = q.length, H = 3.5, up = (p, h) => [p[0], h, p[1]];
    for (let i = 0; i + 1 < m; i++) for (const k of [-1, 1]) {
      const a = at(i, k), b = at(i + 1, k), c = at(i, k * 1.07), d = at(i + 1, k * 1.07), out = j ? k > 0 : k < 0;
      quad(up(a, out ? -0.7 : 0), up(b, out ? -0.7 : 0), up(b, H), up(a, H), WHITE);
      if (out) for (const h of [0.3, 1.1, 1.9, 2.7]) quad(up(at(i, k * 1.004), h), up(at(i + 1, k * 1.004), h), up(at(i + 1, k * 1.004), h + 0.05), up(at(i, k * 1.004), h + 0.05), SHADE);
      if (out) strip(a, b, -2.6, -0.7, 'truss', 3, RUST[0]);
      else strip(a, b, 0.1, 2.5, 'doors', 5), strip(...(j ? [c, d] : [d, c]), 2.55, 3.35, ['sweets', 'ice', 'chips'][(i + j) % 3], 6);
      quad(up(c, H - 0.12), up(d, H - 0.12), up(d, H + 0.12), up(c, H + 0.12), TRIM);
      strip(c, d, H + 0.1, H + 0.62, 'crest', 2);
      const steps = 3; // the roof, in strips
      for (let g = 0; g < steps; g++) { const e = (p, r, t) => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t], r0 = [q[i][1], q[i][0]], r1 = [q[i + 1][1], q[i + 1][0]], [p0, p1] = [e(c, d, g / steps), e(c, d, (g + 1) / steps)], [s0, s1] = [e(r0, r1, g / steps), e(r0, r1, (g + 1) / steps)]; quad(up(p0, H + 0.1), up(p1, H + 0.1), up(s1, H + 1.35), up(s0, H + 1.35), ROOF[(g + i) % 2]); }
    }
    for (const i of [0, m - 1]) { const a = at(i, -1), b = at(i, 1); quad(up(a, -0.7), up(b, -0.7), up(b, H + 0.1), up(a, H + 0.1), WHITE), S.tri(up(a, H + 0.1), up(b, H + 0.1), [q[i][1], H + 1.35, q[i][0]], TRIM); }
    pagoda(q[0][1], q[0][0] + 1.6, 1.15, H + 0.7, 0.5, TRIM);
  }
  { // the roof over the way in, on columns, with the clock on its iron tower
    hip(-9.6, 9.3, 0.9, 6.4, 3.6, 5.3, 2.2, 2.6), box(-9.7, 9.4, 3.42, 3.66, 0.8, 6.5, TRIM), around(-9.7, 9.4, 0.8, 6.5, 3.66, 4.15, 'crest', 2);
    hip(-2.6, 2.4, 3.4, 11.6, 3.7, 5.7, 2.3, 1.6);
    for (const x of [-9.2, -5.2, 5, 9]) for (const z of [1.2, 6.1]) turned(x, 0, z, [[0.2, 0], [0.2, 0.6], [0.09, 0.8], [0.09, 3], [0.22, 3.4]], WHITE, 8);
    for (const x of [-2.4, 2.2]) for (const z of [8.5, 11.2]) turned(x, 0, z, [[0.2, 0], [0.09, 0.8], [0.09, 3.6]], WHITE, 8);
    for (const x of [-11.3, 10.9]) turned(x, -2, 3.7, [[1.6, 0], [1.6, 5]], [IRON, col('#383a3b')], 16), pagoda(x, 3.7, 1.55, 2.2, 0.8, IRON);
    const z = 2.4, x = -0.1;
    box(x - 0.9, x + 0.9, 0, 0.7, z - 0.9, z + 0.9, SHADE), box(x - 0.55, x + 0.55, 0.7, 7.4, z - 0.55, z + 0.55, col('#4a4a47')), around(x - 0.62, x + 0.62, z - 0.62, z + 0.62, 4.6, 7.4, 'cross', 1.3, IRON);
    box(x - 1.05, x + 1.05, 7.3, 7.5, z - 1.05, z + 1.05, IRON), box(x - 0.92, x + 0.92, 7.5, 9.4, z - 0.92, z + 0.92, IRON), around(x - 0.95, x + 0.95, z - 0.95, z + 0.95, 7.55, 9.35, 'clock', 1.9), box(x - 1.1, x + 1.1, 9.4, 9.55, z - 1.1, z + 1.1, IRON);
    turned(x, 9.55, z, [[1.45, 0], [0.75, 0.5], [0.28, 1.2], [0.05, 1.7], [0.04, 2.5]], IRON, 4, 0.5), beam([x - 0.4, 11.7, z], [x + 0.5, 11.7, z], 0.06, IRON);
    flag(-12.5, 0, -16.5, 9.5, 'board', col('#3a5fae')), flag(14.6, 0, -14.4, 9.5, 'board', col('#3a5fae'));
    // the red hut beside it
    box(CAFE[2], CAFE[3], -0.4, 2.9, CAFE[0], CAFE[1], RED), box(CAFE[2] - 0.3, CAFE[3] + 0.3, 2.9, 3.1, CAFE[0] - 0.5, CAFE[1] + 0.3, SHADE), pic([CAFE[3], 2.05, CAFE[0] - 0.06], [CAFE[2], 2.05, CAFE[0] - 0.06], [CAFE[2], 2.85, CAFE[0] - 0.06], [CAFE[3], 2.85, CAFE[0] - 0.06], 'coffee'), box(CAFE[2] + 0.5, CAFE[3] - 0.5, 0.95, 1.95, CAFE[0] - 0.05, CAFE[0], DARK);
  }

  // ---- the arcade
  {
    const [z0, z1, x0, x1] = BOX.arcade, top = 6.2, bays = 11, d = (z1 - z0 - 1) / bays;
    box(x0, x1, 0, top - 0.9, z0 + 0.5, z1, WHITE), box(x0 - 0.05, x1 + 0.05, 0, 0.3, z0 + 0.5, z1, SHADE);
    for (const [x, o] of [[x0, -1], [x1, 1]]) {
      const v = (a, y, z) => [x + o * a, y, z];
      for (let i = 0; i < bays; i++) {
        const a = z0 + 0.7 + d * i, b = a + d, hid = b > 93.5 && a < 114.3;
        if (hid) continue;
        // below: panels and doors; above: a round window under a wall that dips in the middle
        box(x, x + o * 0.05, 0.5, 2.6, a + 0.35, a + d * 0.48, PANEL), i % 3 === 1 ? pic(...(o > 0 ? [v(0.07, 0.1, b - 0.35), v(0.07, 0.1, a + d * 0.52), v(0.07, 2.6, a + d * 0.52), v(0.07, 2.6, b - 0.35)] : [v(0.07, 0.1, a + d * 0.52), v(0.07, 0.1, b - 0.35), v(0.07, 2.6, b - 0.35), v(0.07, 2.6, a + d * 0.52)]), 'doors', undefined, 0.5) : box(x, x + o * 0.05, 0.5, 2.6, a + d * 0.52, b - 0.35, PANEL);
        for (let k = 0; k < 8; k++) { const h = t => top - 0.75 * Math.sin(Math.PI * t), p = a + (d * k) / 8, q = a + (d * (k + 1)) / 8; for (const e of [0, 0.3]) quad(v(-e, 5, p), v(-e, 5, q), v(-e, h((k + 1) / 8), q), v(-e, h(k / 8), p), WHITE); quad(v(0.06, h(k / 8), p), v(0.06, h((k + 1) / 8), q), v(-0.36, h((k + 1) / 8), q), v(-0.36, h(k / 8), p), TRIM), quad(v(0.06, h(k / 8) - 0.16, p), v(0.06, h((k + 1) / 8) - 0.16, q), v(0.06, h((k + 1) / 8), q), v(0.06, h(k / 8), p), TRIM); }
        for (let k = 0; k < 14; k++) { const c = (r, t, e) => v(e, 4.45 + Math.sin(t) * r, (a + b) / 2 + Math.cos(t) * r), p = (k * TAU) / 14, q = ((k + 1) * TAU) / 14; S.tri(c(0, 0, 0.06), c(0.62, p, 0.06), c(0.62, q, 0.06), GLASS), quad(c(0.6, p, 0.09), c(0.6, q, 0.09), c(0.82, q, 0.07), c(0.82, p, 0.07), TRIM); }
        box(x, x + o * 0.3, 0, top + 0.15, a - 0.22, a + 0.22, TRIM), turned(x + o * 0.08, top + 0.15, a, [[0.32, 0], [0.32, 0.12], [0.14, 0.2], [0.26, 0.45], [0.2, 0.62], [0, 0.75]], TRIM, 6);
      }
      // the roof along each side to walk under
      const p = x + o * 1.75;
      quad([x, 3.15, z0], [x, 3.15, z1], [p, 2.95, z1], [p, 2.95, z0], SHADE), box(p - 0.05, p + 0.05, 2.75, 3.02, z0, z1, TRIM), strip([p, z0], [p, 93], 3.0, 3.35, 'crest', 2), strip([p, 115], [p, z1], 3.0, 3.35, 'crest', 2);
    }
    // glass over the hall, and the round hall with its dome
    const mid = (x0 + x1) / 2;
    for (let z = z0 + 3, i = 0; z < z1 - 1; z += 1.5, i++) for (const o of [1, -1]) quad([mid + o * 7.9, 5.2, z], [mid + o * 7.9, 5.2, z + 1.5], [mid + o * 3, 7.1, z + 1.5], [mid + o * 3, 7.1, z], ROOF[i % 2]), quad([mid + o * 3, 7.1, z], [mid + o * 3, 7.1, z + 1.5], [mid, 7.9, z + 1.5], [mid, 7.9, z], ROOF[(i + 1) % 2]);
    const [cz, cx, r] = BOX.rotunda;
    turned(cx, 0, cz, [[r, 0], [r, 6.3]], [WHITE, WHITE, PANEL], 30), turned(cx, 6.1, cz, [[r + 0.15, 0], [r + 0.25, 0.25], [r - 0.6, 0.35]], TRIM, 30);
    for (let k = 0; k < 20; k++) { const a = (k * TAU) / 20 + 0.08, X = cx + Math.cos(a) * r, Z = cz + Math.sin(a) * r; if (Math.abs(Math.cos(a)) < 0.62) continue; turned(X, 0, Z, [[0.22, 0], [0.22, 6.4], [0.3, 6.5], [0.12, 6.7], [0.24, 6.95], [0, 7.2]], TRIM, 6); const b = a + TAU / 40, e = r + 0.08; turned(cx + Math.cos(b) * (r - 0.32), 4.45, cz + Math.sin(b) * (r - 0.32), [[0.6, -0.25], [0.6, 0.25]], GLASS, 8); }
    turned(cx, 6.35, cz, [[10.1, 0], [9.2, 1.35], [7.4, 2.5], [4.8, 3.4], [2.2, 3.85]], cols('#7d8f9b', '#b9c3c9', '#6f828f', '#8d9da8'), 40), turned(cx, 10.1, cz, [[2.3, 0], [2.3, 0.35], [1.2, 0.8], [0.2, 1], [0.05, 1.9]], TRIM, 16);
    // the front: two towers with flags, a wall that rises to the middle, and the name over it
    const f = z0 + 0.1, line = [[-7.6, 6.4], [-6.3, 5.7], [-5, 6.2], [-4.2, 7.3], [-2.4, 6.7], [0, 6.5], [2.4, 6.7], [4.2, 7.3], [5, 6.2], [6.3, 5.7], [7.6, 6.4]];
    for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], X = q => mid + q[0]; for (const z of [f, f + 0.45]) quad([X(a), 0, z], [X(b), 0, z], [X(b), b[1], z], [X(a), a[1], z], WHITE); quad([X(a), a[1], f - 0.08], [X(b), b[1], f - 0.08], [X(b), b[1], f + 0.5], [X(a), a[1], f + 0.5], TRIM), quad([X(a), a[1] - 0.2, f - 0.08], [X(b), b[1] - 0.2, f - 0.08], [X(b), b[1], f - 0.08], [X(a), a[1], f - 0.08], TRIM); }
    const front = (a, b, y0, y1, k, e = 0.12, part) => pic([mid + b, y0, f - e], [mid + a, y0, f - e], [mid + a, y1, f - e], [mid + b, y1, f - e], k, undefined, part);
    front(-7.2, 0, 0.1, 2.75, 'doors'), front(0, 7.2, 0.1, 2.75, 'doors'), front(-3.6, 3.6, 3.35, 4.3, 'fun');
    box(x0 + 1, x1 - 1, 2.95, 3.1, f - 1.9, f, TRIM), strip([x0 + 1, f - 1.9], [x1 - 1, f - 1.9], 3.1, 3.55, 'crest', 2);
    for (const x of [-7, -3.6, 3.6, 7]) turned(mid + x, 0, f - 1.7, [[0.17, 0], [0.17, 0.5], [0.08, 0.7], [0.08, 2.95]], TRIM, 6);
    for (const x of [-5.6, 5.6]) turned(mid + x, 4.6, f + 0.1, [[0.01, 0]], WHITE, 3), box(mid + x - 0.5, mid + x + 0.5, 3.9, 5.1, f - 0.06, f, GLASS);
    pic([mid + 6.2, 7, f + 0.3], [mid - 6.2, 7, f + 0.3], [mid - 6.2, 11.2, f + 0.3], [mid + 6.2, 11.2, f + 0.3], 'name');
    for (const x of [-5, -2.5, 0, 2.5, 5]) beam([mid + x, 6.4, f + 0.36], [mid + x, 9, f + 0.36], 0.09, GIRDER), beam([mid + x, 6.4, f + 2.4], [mid + x, 8.8, f + 0.45], 0.07, GIRDER);
    for (const [x, z] of [[-9.25, 73.8], [7.9, 73.6]]) {
      box(x - 1.2, x + 1.2, 0, 9.3, z - 1.2, z + 1.2, WHITE);
      for (const [y0, y1, w] of [[0, 0.5, 0.12], [3, 3.25, 0.12], [6.2, 6.4, 0.1], [9.2, 9.5, 0.3]]) box(x - 1.2 - w, x + 1.2 + w, y0, y1, z - 1.2 - w, z + 1.2 + w, TRIM);
      for (const o of [-0.45, 0.45]) box(x + o - 0.2, x + o + 0.2, 7.1, 8.8, z - 1.23, z + 1.23, IRON), box(x - 1.23, x + 1.23, 7.1, 8.8, z + o - 0.2, z + o + 0.2, IRON);
      for (const o of [-1, 1]) for (const e of [-1, 1]) box(x + o * 1.08 - 0.14, x + o * 1.08 + 0.14, 6.4, 9.2, z + e * 1.08 - 0.14, z + e * 1.08 + 0.14, TRIM);
      turned(x, 9.5, z, [[2.2, 0], [1.15, 0.55], [0.75, 0.75], [0.75, 1.15], [0.95, 1.2], [0.1, 1.8]], ROOF, 4, 0.5), flag(x, 11.1, z, 4.2);
    }
  }
  { // behind it a part with a second storey, a long row of windows and the name along both sides
    const [a, b, c, d] = BOX.annex;
    walls(c, d, a, b, 3.2, 3), walls(c + 0.9, d - 0.9, a, b - 1.2, 2.7, 9, 3.3), panes(c + 0.9, d - 0.9, a + 0.3, b - 1.5, 4.1, 5.5, 1.15), panesX(c + 1.2, d - 1.2, b - 1.4, b - 1.2, 4.1, 5.5, 1.15), box(c + 0.3, d - 0.3, 6, 6.2, a, b - 0.6, TRIM), around(c, d, a, b, 3.3, 4.1, 'rail', 2.1);
    box(c + 4, d - 4, 6.2, 7.4, a + 3, b - 4, WHITE), hip(c + 3.7, d - 3.7, a + 2.7, b - 3.7, 7.4, 7.9, 2, 2);
    for (const [x, o] of [[c + 0.4, -1], [d - 0.4, 1]]) { const p = [x, 6.3, o > 0 ? b - 1 : a + 0.4], q = [x, 6.3, o > 0 ? a + 0.4 : b - 1]; pic(p, q, [q[0], 7.95, q[2]], [p[0], 7.95, p[2]], 'side'); }
    const [e, f, g, h] = BOX.bow, m = (g + h) / 2, w = (h - g) / 2, N = 10, P = k => { const t = (k * Math.PI) / N; return [m - Math.cos(t) * w, e + Math.sin(t) * (f - e)]; };
    for (let k = 0; k < N; k++) { const p = P(k), q = P(k + 1); quad([...[p[0], 0, p[1]]], [q[0], 0, q[1]], [q[0], 3.2, q[1]], [p[0], 3.2, p[1]], WHITE), pic([p[0] * 1.004, 0.1, p[1] + 0.05], [q[0] * 1.004, 0.1, q[1] + 0.05], [q[0] * 1.004, 2.6, q[1] + 0.05], [p[0] * 1.004, 2.6, p[1] + 0.05], 'doors', undefined, 0.5), S.tri([m, 3.25, e], [p[0], 3.25, p[1]], [q[0], 3.25, q[1]], LEAD), quad([p[0], 2.95, p[1] + 0.12], [q[0], 2.95, q[1] + 0.12], [q[0], 3.35, q[1] + 0.12], [p[0], 3.35, p[1] + 0.12], TRIM), strip(p, q, 3.3, 3.85, 'crest', 2); }
  }

  // ---- two rows of little shops facing each other, with pointed roofs
  for (const [k, o] of [['shopsWest', 1], ['shopsEast', -1]]) {
    const [a, b, c, d] = BOX[k], x = o > 0 ? d : c, m = (a + b) / 2, names = o > 0 ? ['sweets', 'ice', 'chips'] : ['chips', 'sweets', 'ice'];
    walls(c, d, a, b, 3, 3.2), hip(c - 0.3, d + 0.3, a - 0.3, a + 6.3, 3.05, 5, 2.7, 2.7), hip(c - 0.3, d + 0.3, b - 6.3, b + 0.3, 3.05, 5, 2.7, 2.7), hip(c - 0.3, d + 0.3, a + 6, b - 6, 3.05, 4.7, 2.6, 1.8);
    for (const z of [a + 3, b - 3]) box((c + d) / 2 - 0.45, (c + d) / 2 + 0.45, 4.7, 5.35, z - 0.45, z + 0.45, LEAD);
    for (let i = 0; i < 3; i++) {
      const p = a + ((b - a) * i) / 3 + 0.4, q = a + ((b - a) * (i + 1)) / 3 - 0.4, X = x + o * 0.06, [l, r] = o > 0 ? [q, p] : [p, q];
      box(x, x + o * 0.05, 0.95, 2.2, p + 0.3, q - 0.3, DARK), pic([X, 2.3, l], [X, 2.3, r], [X, 3, r], [X, 3, l], names[i]);
      for (let s = 0; s < 8; s++) { const e = t => p + ((q - p) * t) / 8, c2 = s % 2 ? TRIM : [RED, BLUE, GREEN[0]][i]; quad([x, 2.3, e(s)], [x, 2.3, e(s + 1)], [x + o * 1.1, 1.95, e(s + 1)], [x + o * 1.1, 1.95, e(s)], c2); }
      box(x, x + o * 0.35, 0.85, 0.97, p + 0.2, q - 0.2, SHADE);
    }
  }

  // ---- the big white hall in the middle: a cross under silver roofs, with a pointed roof and an open globe on top
  {
    const [a, b, c, d] = BOX.court, m = (c + d) / 2, z = (a + b) / 2, H = 3.3;
    walls(c, d, a, b, H, 2.2);
    for (const [k, s] of [['courtNorth', -1], ['courtSouth', 1]]) {
      const [e, f, g, h] = BOX[k], z0 = s < 0 ? e : f - 4, z1 = s < 0 ? e + 4 : f, far = s < 0 ? e : f;
      walls(g, h, e, f, H, 2.2), panes(g, h, e + 0.5, f - 0.5, 1.05, 2.5, 1.2), panesX(g + 0.4, h - 0.4, s < 0 ? e : f - 0.1, s < 0 ? e + 0.1 : f, 1.05, 2.5, 1.2);
      pic([m + s * 1.6, 0.05, far + s * 0.09], [m - s * 1.6, 0.05, far + s * 0.09], [m - s * 1.6, 2.6, far + s * 0.09], [m + s * 1.6, 2.6, far + s * 0.09], 'doors', undefined, 0.66);
      hip(g - 0.4, h + 0.4, s < 0 ? e - 0.4 : f - 14, s < 0 ? e + 14 : f + 0.4, H + 0.05, 5.7, 5.2, 4.2), around(g - 0.4, h + 0.4, e - (s < 0 ? 0.4 : 0), f + (s > 0 ? 0.4 : 0), H, H + 0.5, 'crest', 2);
      box(m - 0.5, m + 0.5, 5.6, 6.2, far - s * 5 - 0.5, far - s * 5 + 0.5, LEAD);
    }
    hip(c - 0.4, d + 0.4, a - 0.4, b + 0.4, H + 0.05, 6.7, 6.9, 5.8, cols('#d0d6d9', '#c1c9cd')), around(c - 0.4, d + 0.4, a - 0.4, b + 0.4, H, H + 0.5, 'crest', 2);
    box(m - 4.5, m + 4.5, 6.6, 6.85, z - 4.4, z + 4.4, LEAD), around(m - 4.5, m + 4.5, z - 4.4, z + 4.4, 6.85, 7.5, 'rail', 2, IRON);
    for (const o of [-2.6, -1.4, -0.2]) box(m + 3.2, m + 4.1, 6.85, 7.9, z + o - 0.5, z + o + 0.5, SHADE), box(m + 4.1, m + 4.13, 7, 7.75, z + o - 0.4, z + o + 0.4, IRON);
    turned(m, 6.85, z, [[3.1, 0], [3.1, 0.35], [0.55, 2.75], [0.5, 2.9]], ROOF, 8, 0.5), turned(m, 9.75, z, [[0.62, 0], [0.62, 0.12], [0, 0.14]], TRIM, 8);
    for (let k = 0; k < 4; k++) { const t = (k * TAU) / 4; beam([m + Math.cos(t) * 0.45, 9.8, z + Math.sin(t) * 0.45], [m + Math.cos(t) * 0.35, 10.7, z + Math.sin(t) * 0.35], 0.07, LEAD); }
    const ball = cols('#5d7f72', '#7f9c8d', '#4f6e63');
    turned(m, 11.25, z, Array.from({ length: 7 }, (_, k) => [Math.sin((k * Math.PI) / 6) * 0.82, -Math.cos((k * Math.PI) / 6) * 0.82]), ball, 12), turned(m, 12.05, z, [[0.05, 0], [0.03, 1.5]], ball[2], 4), beam([m - 0.6, 12.8, z], [m + 0.6, 12.8, z], 0.05, ball[2]), beam([m, 12.6, z - 0.6], [m, 12.6, z + 0.6], 0.05, ball[2]);
    // what is outside its doors: red parasols and blue tables in the north, a white fence and palms in the south
    for (const [x, e] of [[7.4, 268], [7.6, 273], [-8.8, 268.5], [-9, 274]]) turned(x, 0, e, [[0.05, 0], [0.05, 1.7], [0.24, 1.8], [0.17, 3], [0, 3.2]], RED, 6), box(x - 1.6, x - 0.5, 0.65, 0.72, e - 0.5, e + 0.5, BLUE), box(x + 0.5, x + 1.5, 0.65, 0.72, e - 0.5, e + 0.5, BLUE), box(x - 1.15, x - 0.95, 0, 0.65, e - 0.1, e + 0.1, IRON), box(x + 0.9, x + 1.1, 0, 0.65, e - 0.1, e + 0.1, IRON);
  }

  // ---- the shelters along the middle: a white roof with iron lace, benches back to back, and glazed huts under it
  for (const [a, b, huts] of ROWS) {
    const m = -0.1, w = 1.85, N = Math.round((b - a) / 3.6), d = (b - a) / N;
    for (const o of [1, -1]) quad([m, 3.35, a], [m, 3.35, b], [m + o * w, 2.95, b], [m + o * w, 2.95, a], SHADE), box(m + o * w - 0.05, m + o * w + 0.05, 2.68, 2.98, a, b, o > 0 ? TRIM : TRIM), strip([m + o * w, a], [m + o * w, b], 2.95, 3.4, 'crest', 2);
    for (const z of [a, b]) S.tri([m - w, 2.9, z], [m + w, 2.9, z], [m, 3.4, z], TRIM);
    for (let i = 0; i <= N; i++) for (const o of [1, -1]) box(m + o * 1.6 - 0.07, m + o * 1.6 + 0.07, 0, 2.9, a + d * i - 0.07, a + d * i + 0.07, i % N ? TRIM : TRIM), box(m + o * 1.6 - 0.12, m + o * 1.6 + 0.12, 0, 0.35, a + d * i - 0.12, a + d * i + 0.12, IRON);
    box(m - 0.05, m + 0.05, 0.1, 1, a + 2, b - 2, TRIM), box(m - 0.03, m + 0.03, 1, 2.5, a + 2, b - 2, col('#9fb3bc'));
    for (let z = a + 2; z < b - 2; z += 1.8) box(m - 0.07, m + 0.07, 0.9, 2.6, z - 0.05, z + 0.05, TRIM);
    for (const h of huts) box(m - HUTS[1], m + HUTS[1], 0, 2.9, h - HUTS[0], h + HUTS[0], WHITE), panes(m - HUTS[1], m + HUTS[1], h - HUTS[0] + 0.2, h + HUTS[0] - 0.2, 1, 2.35, 1.2), box(m - HUTS[1] - 0.05, m + HUTS[1] + 0.05, 0.86, 0.94, h - HUTS[0], h + HUTS[0], SHADE), panesX(m - HUTS[1] + 0.2, m + HUTS[1] - 0.2, h - HUTS[0], h + HUTS[0], 1, 2.35, 1.2), hip(m - HUTS[1] - 0.2, m + HUTS[1] + 0.2, h - HUTS[0] - 0.2, h + HUTS[0] + 0.2, 3.1, 4, 1.3, 1.6);
  }
  for (const [z, x] of PAGODAS) pagoda(x, z, 1.75);
}
export { big, tools, WHITE, PANEL, TRIM, SHADE, GLASS, WARM, ROOF, LEAD, IRON, RUST, BLACK, RED, DOME, GREEN, TAR, GOLD, BRICK, TILE, STONE, DARK, YELLOW, BLUE, SEA, ORANGE, PINK, PURPLE, CREAM, STEEL, NAVY, PAVE, GLOBE, TAU };
