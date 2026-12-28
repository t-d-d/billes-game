// The corner of The Level by the Open Market: the bus stop in its bay, green railings round the island and along the kerb, and a
// planted bed with short hooped rails. Made by looking at photographs, which are not used as pictures here. Shapes: cornerdata.js.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, cols, mix, paint } from './paint.js';
import { TAR, PAINT, SLABS, PLAIN } from './ground.js';
import { within } from './skate.js';
import { BAYKERB, TIPKERB, BAY, TIP, BED, LOWRAIL, PAVING, GREEN, LAMPS, slip, shelter, offTar } from './cornerdata.js';

const GREENS = col('#1d5b45'), WIRE = col('#8f9698'), STONE = col('#a9a69f'), BARK = col('#9a8a74'), PINK = col('#b98a80'), WHITE = col('#dcdad2'), CREAM = col('#d9cd9a'), YELLOW = col('#d0a030'), BLACK = col('#1b1d1f'), GLOBE = col('#f2efe2'), FRAME = col('#3a4143'), ROOF = col('#87938c'), RED = col('#b8261f'), BLUE = col('#1f58a8'), LID = col('#17467f'), GREY = col('#8a9296'),
  BUSH = cols('#4d7a33', '#5d8a3b', '#6d9545', '#577f45');

// one sheet with our own pictures: a poster for the shelter, a timetable, and a map of the park
const sheet = () => paint(1024, 512, g => {
  const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, text = (s, x, y, size, c, bold = true) => { g.fillStyle = c; g.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`; g.textAlign = 'center'; g.fillText(s, x, y); };
  // the poster: sun going down behind the pier
  const sky = g.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#26407c'), sky.addColorStop(0.6, '#e8845a'), sky.addColorStop(1, '#ffd27a');
  g.fillStyle = sky, g.fillRect(0, 0, 340, 330), box('#1d5a78', 0, 330, 340, 182);
  g.fillStyle = '#fff0b8', g.beginPath(), g.arc(225, 292, 40, 0, 7), g.fill();
  for (let i = 0; i < 16; i++) box(`rgb(255 214 140 / ${0.75 - i * 0.04})`, 225 - 44 + (i % 3) * 9, 336 + i * 7, 88 - i * 3, 3);
  box('#14202e', 0, 306, 190, 7);
  for (let i = 0; i < 13; i++) box('#14202e', 4 + i * 15, 312, 3, 34);
  box('#14202e', 120, 280, 44, 28), g.beginPath(), g.arc(142, 281, 18, 3.14, 6.29), g.fill(), box('#14202e', 40, 288, 34, 20);
  g.strokeStyle = '#fff', g.lineWidth = 5;
  for (const [x, y, s] of [[90, 150, 1], [140, 190, 0.6], [250, 170, 0.7]]) g.beginPath(), g.arc(x - 14 * s, y, 15 * s, 3.5, 6), g.stroke(), g.beginPath(), g.arc(x + 14 * s, y, 15 * s, 3.4, 5.9), g.stroke();
  text('BRIGHTON', 170, 62, 50, '#fff'), text('BY THE SEA', 170, 100, 28, '#ffe3a6'), text('See you on the beach', 170, 482, 25, '#fff');
  // the timetable: columns of small lines
  box('#f1f2ee', 344, 0, 160, 512), box('#a8241f', 344, 0, 160, 54), text('Buses', 424, 40, 34, '#fff');
  for (let i = 0; i < 34; i++) for (let j = 0; j < 5; j++) if (i % 9) box(j ? '#5b6064' : '#23282c', 354 + j * 29, 68 + i * 13, j ? 21 : 24, 5);
  // the park from above
  box('#eef0df', 512, 0, 512, 330), box('#cfd93a', 512, 0, 190, 70), text('The Level', 607, 48, 36, '#23331a');
  g.fillStyle = '#6fae4c', g.beginPath(), [[740, 40], [980, 60], [860, 230], [780, 300], [735, 300]].forEach(p => g.lineTo(...p)), g.fill();
  g.strokeStyle = '#d8cfb4', g.lineWidth = 7, g.beginPath(), g.moveTo(745, 50), g.lineTo(850, 150), g.lineTo(975, 65), g.moveTo(850, 150), g.lineTo(760, 180), g.moveTo(850, 150), g.lineTo(850, 235), g.stroke();
  for (const [x, y, c] of [[785, 215, '#8b8f93'], [775, 262, '#4aa3c7'], [800, 280, '#e0b43a']]) g.fillStyle = c, g.beginPath(), g.arc(x, y, 14, 0, 7), g.fill();
  for (let i = 0; i < 14; i++) box('#59615a', 530, 96 + i * 15, 130 - (i % 4) * 16, 5);
}, false);

export function* corner({ C, mats, scene, piece, leafy }) {
  const S = new Pen(false), R = new Pen(true, true, true), D = new Pen(true), G = new Pen(true), group = new THREE.Group();
  const top = (x, z) => C.floor(x, z) + 0.1 + C.raise(x, z) * 1.2, dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // ---- small parts. A bar between two spots, square or round, without ends
  const bar = (a, b, r, color, n = 4, r1 = r) => {
    const d = [0, 1, 2].map(k => b[k] - a[k]), l = Math.hypot(...d) || 1, up = Math.abs(d[1]) > l * 0.9 ? [1, 0, 0] : [0, 1, 0], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], u = cross(d, up), ul = Math.hypot(...u) || 1, e = u.map(v => v / ul), f = cross(e, d).map(v => v / l);
    for (let i = 0; i < n; i++) { const N = [i, i + 1].map(j => { const c = Math.cos(((j + 0.5) / n) * 6.2832), s = Math.sin(((j + 0.5) / n) * 6.2832); return [0, 1, 2].map(k => e[k] * c + f[k] * s); }), at = (p, m, w) => p.map((v, k) => v + m[k] * w); piece(S, [at(a, N[0], r), at(a, N[1], r), at(b, N[1], r1), at(b, N[0], r1)], n < 5 ? N[0].map((v, k) => (v + N[1][k]) / 1.414) : [N[0], N[1], N[1], N[0]], color); }
  };
  const post = (x, z, y0, y1, r, color, n = 6, r1 = r) => bar([x, y0, z], [x, y1, z], r, color, n, r1);
  const ball = (x, y, z, r, color) => { const h = [-1, -0.5, 0.3, 0.85, 1], w = [0.35, 0.87, 0.95, 0.5, 0.02]; for (let i = 0; i < 4; i++) post(x, z, y + h[i] * r, y + h[i + 1] * r, w[i] * r, color, 6, w[i + 1] * r); };

  // ---- the ground: road, paving and bark, in squares that follow it, cut along the outlines
  const u = 1 / C.unit, P = C.roadPts, roads = [];
  for (let r = 0; r < C.roadLen.length; r++) if (C.car(r)) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) { const q = [0, 1, 2, 3].map(k => P[i * 2 + k] * u); if (Math.max(q[0], q[2]) > 1590 && Math.min(q[0], q[2]) < 1645 && Math.max(q[1], q[3]) > -115 && Math.min(q[1], q[3]) < -40) roads.push(i); }
  const offRoad = (x, z) => Math.min(offTar(x, z), ...roads.map(i => C.beside(i, x, z)));
  const fill = (shape, f, z, y, color, tag) => {
    const x0 = Math.min(...shape.map(p => p[0])), z0 = Math.min(...shape.map(p => p[1])), x1 = Math.max(...shape.map(p => p[0])), z1 = Math.max(...shape.map(p => p[1]));
    for (let x = x0; x < x1; x += z) for (let w = z0; w < z1; w += z) {
      let q = [[x, w], [x, w + z], [x + z, w + z], [x + z, w]];
      const g = q.map(v => f(...v));
      if (g.every(v => v <= 0)) continue;
      if (g.some(v => v <= 0)) { const o = []; q.forEach((v, i) => { const e = q[(i + 1) % 4], a = g[i], b = g[(i + 1) % 4]; if (a > 0) o.push(v); if (a > 0 !== b > 0) o.push(mid(v, e, a / (a - b))); }); q = o; }
      for (let i = 1; i + 1 < q.length; i++) for (const j of [0, i, i + 1]) { const [a, b] = q[j]; R.tag = tag(a, b); R.v(a, y(a, b), b, 0, 1, 0, color, 1, a / 6, b / 6); }
    }
  };
  for (const t of [BAY, TIP]) fill(t, (x, z) => within(t, x, z), 0.8, (x, z) => C.floor(x, z) + 0.142, STONE, () => [TAR, 128, 0, 0]);
  yield;
  for (const p of PAVING) {
    // rows of slabs along the kerb of the bay
    fill(p, (x, z) => Math.min(within(p, x, z), offRoad(x, z) - 0.15), 0.7, (x, z) => top(x, z) + 0.012, STONE, (x, z) => [SLABS, 128 + (((x - 1590) * 0.99 + (z + 60) * 0.142) + 5) * 8, 0, ((z + 120) * 0.99 - (x - 1590) * 0.142) / 0.75]);
    yield;
  }
  fill(BED, (x, z) => within(BED, x, z), 1, (x, z) => C.floor(x, z) + 0.1, BARK, () => [PLAIN, 128, 0, 0]);
  // kerb stones: a face towards the road and a top
  for (const line of [BAYKERB, TIPKERB]) {
    let long = 0;
    const bay = line === BAYKERB ? 1 : -1, at = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = dist(a, b); return { p, n: [((b[1] - a[1]) / l) * bay, (-(b[0] - a[0]) / l) * bay] }; });
    for (let i = 0; i + 1 < at.length; i++) {
      const l = dist(at[i].p, at[i + 1].p), m = Math.ceil(l / 1.2);
      for (let k = 0; k < m; k++) {
        const [a, b] = [k / m, (k + 1) / m].map(t => { const p = mid(at[i].p, at[i + 1].p, t), n = mid(at[i].n, at[i + 1].n, t), q = [p[0] + n[0] * 0.17, p[1] + n[1] * 0.17]; return { p, q, n, low: C.floor(...p) + 0.11, y: top(p[0] + n[0] * 0.05, p[1] + n[1] * 0.05) + 0.014, yq: top(...q) + 0.014, t: (long + l * t) / 0.75 }; });
        const quad = (vs, n) => { const w = [1, 2].map(j => vs[j].map((v, h) => v - vs[0][h])), s = [w[0][1] * w[1][2] - w[0][2] * w[1][1], w[0][2] * w[1][0] - w[0][0] * w[1][2], w[0][0] * w[1][1] - w[0][1] * w[1][0]].reduce((o, v, h) => o + v * n[h], 0) > 0; for (const j of s ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const v = vs[j]; (R.tag = [SLABS, 128 + v[3] * 8, 0, v[4]]), R.v(v[0], v[1], v[2], ...n, STONE, 1, v[0] / 6, v[2] / 6); } };
        quad([[a.p[0], a.y, a.p[1], 0.09, a.t], [b.p[0], b.y, b.p[1], 0.09, b.t], [b.q[0], b.yq, b.q[1], 0.165, b.t], [a.q[0], a.yq, a.q[1], 0.165, a.t]], [0, 1, 0]);
        quad([[a.p[0], a.low, a.p[1], 0.03, a.t], [b.p[0], b.low, b.p[1], 0.03, b.t], [b.p[0], b.y, b.p[1], 0.1, b.t], [a.p[0], a.y, a.p[1], 0.1, a.t]], [-a.n[0], 0.25, -a.n[1]]);
      }
      long += l;
    }
  }
  yield;
  // ---- paint
  const stripe = (a, b, w, color, lift = 0.168, y = C.floor.bind(C)) => { const l = dist(a, b) || 1, n = Math.ceil(l / 2.5), px = (-(b[1] - a[1]) / l) * w * 0.5, pz = ((b[0] - a[0]) / l) * w * 0.5; R.tag = [PAINT, 128, 0, 0]; for (let i = 0; i < n; i++) { const p = mid(a, b, i / n), q = mid(a, b, (i + 1) / n), f = [[p[0] + px, p[1] + pz], [q[0] + px, q[1] + pz], [q[0] - px, q[1] - pz], [p[0] - px, p[1] - pz]]; for (const j of [0, 1, 2, 0, 2, 3]) R.v(f[j][0], y(...f[j]) + lift, f[j][1], 0, 1, 0, color, 1, f[j][0] / 6, f[j][1] / 6); } };
  const beside = (line, o) => line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = dist(a, b); return [p[0] - ((b[1] - a[1]) / l) * o, p[1] + ((b[0] - a[0]) / l) * o]; });
  for (const o of [0.25, 0.45]) { const l = [...beside([slip(3, 3), slip(12, 3), ...BAYKERB.slice(0, 4)], o)]; for (let i = 0; i + 1 < l.length; i++) stripe(l[i], l[i + 1], 0.09, YELLOW); }
  { const l = beside(BAYKERB.slice(3, 9), 0.3); for (let i = 0; i + 1 < l.length; i++) stripe(l[i], l[i + 1], 0.2, CREAM); }
  const edge = z => (z < -58.4 ? 1605.4 - (z + 58.4) * 0.119 : 1605.4 - (z + 58.4) * 0.161); // where the map says that Ditchling Road ends
  for (let z = -68; z < -50; z += 2) stripe([edge(z) + 0.1, z], [edge(z + 1) + 0.1, z + 1], 0.16, CREAM);
  { // BUS STOP, to be read by someone who drives in; each letter is 1.5 m long, in lines on a field of 4 by 6
    const B = { B: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 4], [4, 4, 3, 3], [0, 3, 3, 3], [3, 3, 4, 2], [4, 2, 4, 1], [4, 1, 3, 0], [3, 0, 0, 0]], U: [[0, 6, 0, 1], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 6]], S: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 4], [0, 4, 1, 3], [1, 3, 3, 3], [3, 3, 4, 2], [4, 2, 4, 1], [4, 1, 3, 0], [3, 0, 1, 0], [1, 0, 0, 1]], T: [[0, 6, 4, 6], [2, 6, 2, 0]], O: [[1, 0, 0, 1], [0, 1, 0, 5], [0, 5, 1, 6], [1, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 1], [4, 1, 3, 0], [3, 0, 1, 0]], P: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 4], [4, 4, 3, 3], [3, 3, 0, 3]] };
    // someone who looks south has the kerb on the left
    const put = (word, z, w) => { const step = w / word.length, k = (step * 0.68) / 4, at = (i, a, b) => { const Z = z - 0.8 + b * 0.27; return [edge(Z) + 1.3 + w / 2 - i * step - a * k - step * 0.16, Z]; }; [...word].forEach((c, i) => B[c].forEach(([a, b, d, e]) => { const p = at(i, a, b), q = at(i, d, e), l = dist(p, q) || 1, o = 0.05; stripe([p[0] - ((q[0] - p[0]) / l) * o, p[1] - ((q[1] - p[1]) / l) * o], [q[0] + ((q[0] - p[0]) / l) * o, q[1] + ((q[1] - p[1]) / l) * o], 0.13, CREAM); })); };
    put('STOP', -64.2, 1.9), put('BUS', -61.8, 1.6);
  }
  // bars on the road in front of the point of the island, where nobody drives
  { const a = [1612.9, -83.9], b = [1607.4, -79.3], c = [1607.2, -87.6]; stripe(a, b, 0.14, WHITE), stripe(b, c, 0.14, WHITE); for (const t of [0.2, 0.45, 0.7, 0.92]) { const p = mid(b, a, t), q = mid(b, c, t); stripe(p, q, 0.2, WHITE); } }
  // pink ribbed paving at the crossings
  for (const [on, off, w, d] of [[0.2, 4, 3.2, 1.2], [0.2, -4, 3.2, 1.2]]) for (let k = 0; k < 4; k++) stripe(slip(on - w / 2, off - d / 2 + (k + 0.5) * d / 4), slip(on + w / 2, off - d / 2 + (k + 0.5) * d / 4), d / 4 - 0.02, PINK, 0.085, top);
  yield;

  // ---- green railings: round posts with ball tops, a round top rail, and upright bars between two thinner rails
  const green = (a, b, last) => {
    const l = dist(a, b), n = Math.max(1, Math.round(l / 2.05)), y = p => top(...p) - 0.02;
    for (let i = 0; i < n; i++) {
      const p = mid(a, b, i / n), q = mid(a, b, (i + 1) / n), yp = y(p), yq = y(q), at = (t, h) => [p[0] + (q[0] - p[0]) * t, yp + (yq - yp) * t + h, p[1] + (q[1] - p[1]) * t];
      for (const [h, r, s] of [[1.02, 0.032, 6], [0.88, 0.018, 4], [0.14, 0.018, 4]]) bar(at(0, h), at(1, h), r, GREENS, s);
      const m = Math.round((l / n) / 0.135);
      for (let k = 1; k < m; k++) bar(at(k / m, 0.14), at(k / m, 0.88), 0.011, GREENS, 3);
      for (const e of i === n - 1 && last ? [p, q] : [p]) { const Y = y(e); post(e[0], e[1], Y - 0.15, Y + 1.1, 0.045, GREENS, 7), post(e[0], e[1], Y, Y + 0.14, 0.075, GREENS, 7, 0.055), post(e[0], e[1], Y + 0.98, Y + 1.06, 0.062, GREENS, 7), ball(e[0], Y + 1.16, e[1], 0.07, GREENS); }
    }
  };
  for (const g of GREEN) for (let i = 0; i + 1 < g.length; i++) green(g[i], g[i + 1], i + 2 === g.length);
  for (const l of C.greenLines) for (let i = C.lineAt[l]; i + 1 < C.lineAt[l + 1]; i++) green([C.linePts[i * 2] * u, C.linePts[i * 2 + 1] * u], [C.linePts[i * 2 + 2] * u, C.linePts[i * 2 + 3] * u], i + 2 === C.lineAt[l + 1]);
  yield;
  // ---- the short rails: thin wires bent into hoops that cross each other, on two long wires, with a post now and then
  const hoops = line => {
    let way = 0;
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1], l = dist(a, b), n = Math.max(2, Math.round(l / 0.17)), at = (k, h) => { const p = mid(a, b, Math.min(1, k / n)), y = top(...p) - 0.05; return [p[0], y + h, p[1]]; };
      for (const h of [0.1, 0.4]) for (let k = 0; k < n; k += 8) bar(at(k, h), at(Math.min(n, k + 8), h), 0.008, WIRE, 3);
      for (let k = 0; k < n; k++) {
        bar(at(k, -0.1), at(k, 0.42), 0.007, WIRE, 3);
        if (k + 2 <= n) { const h = [[0, 0.42], [0.35, 0.53], [1, 0.58], [1.65, 0.53], [2, 0.42]]; for (let j = 0; j < 4; j++) bar(at(k + h[j][0], h[j][1]), at(k + h[j + 1][0], h[j + 1][1]), 0.007, WIRE, 3); }
        if ((way += l / n) > 1.9 || (k === 0 && i === 0)) { way = 0; const p = at(k, 0); post(p[0], p[2], p[1] - 0.1, p[1] + 0.66, 0.016, WIRE, 5); }
      }
    }
  };
  hoops([...BED, BED[0]]), hoops(LOWRAIL);
  yield;
  // ---- in the bed: low shrubs with bare bark between them
  for (let i = 0, n = 0; i < 400 && n < 26; i++) {
    const x = 1619 + mix(i * 7 + 5, 155) / 10, z = -84 + mix(i * 13 + 2, 185) / 10, r = 0.28 + mix(i * 3, 30) / 75;
    if (within(BED, x, z) < r + 0.25 || mix(i, 3) === 0) continue;
    n++, leafy(x, C.floor(x, z) - 0.05, z, r, 9, BUSH[mix(i + 1, 4)]);
  }

  // ---- the bus shelter
  const [sx, sz] = shelter(0, 0), y0 = top(sx, sz) - 0.02, V = (a, b, h) => { const [x, z] = shelter(a, b); return [x, y0 + h, z]; }, N = (a, b, h = 0) => { const p = shelter(a, b); return [p[0] - sx, h, p[1] - sz]; };
  const block = (a0, a1, b0, b1, h0, h1, color, k = 1) => { for (const s of [0, 1]) piece(S, [V(a0, s ? b1 : b0, h0), V(a1, s ? b1 : b0, h0), V(a1, s ? b1 : b0, h1), V(a0, s ? b1 : b0, h1)], N(0, s ? 1 : -1), color, k * 0.95), piece(S, [V(s ? a1 : a0, b0, h0), V(s ? a1 : a0, b1, h0), V(s ? a1 : a0, b1, h1), V(s ? a1 : a0, b0, h1)], N(s ? 1 : -1, 0), color, k * 0.9), piece(S, [V(a0, b0, s ? h1 : h0), V(a1, b0, s ? h1 : h0), V(a1, b1, s ? h1 : h0), V(a0, b1, s ? h1 : h0)], [0, s ? 1 : -1, 0], color, k); };
  for (const a of [-2.1, -0.7, 0.7, 2.1]) block(a - 0.035, a + 0.035, -0.64, -0.57, -0.2, 2.3, FRAME);
  for (const a of [-2.1, 2.1]) block(a - 0.035, a + 0.035, 0.5, 0.57, -0.2, 2.3, FRAME);
  for (const h of [0.28, 1.15, 2.2]) block(-2.1, 2.1, -0.625, -0.585, h, h + 0.05, FRAME);
  for (const h of [0.28, 2.2]) block(-2.12, -2.08, -0.6, 0.53, h, h + 0.05, FRAME);
  block(-2.35, 3.05, 0.78, 0.84, 2.3, 2.42, FRAME), block(-2.35, 3.05, -0.8, -0.74, 2.3, 2.42, FRAME), block(-2.35, 3.05, -0.74, 0.78, 2.33, 2.4, ROOF);
  // the red seat, on two legs
  block(-1.75, 1.1, -0.42, -0.16, 0.62, 0.69, RED), block(-1.8, -1.7, -0.45, -0.12, 0.28, 0.72, RED), block(1.05, 1.15, -0.45, -0.12, 0.28, 0.72, RED);
  for (const a of [-1.4, 0.75]) block(a - 0.025, a + 0.025, -0.31, -0.26, -0.1, 0.62, GREY);
  // the lit panel at the south end, the small red sign on the roof, and the timetable
  block(2.42, 2.62, -0.62, 0.62, 0.18, 2.24, BLACK), block(2.4, 2.64, -0.4, 0.4, -0.1, 0.18, BLACK);
  block(-0.45, 0.05, -0.02, 0.04, 2.42, 2.78, RED), block(-0.37, -0.03, -0.03, 0.05, 2.5, 2.56, WHITE), block(-0.37, -0.03, -0.03, 0.05, 2.62, 2.7, WHITE);
  const picture = (q, n, x0, y1, x1, y2) => piece(D, q, n, [255, 255, 255], 1, [[x0, 512 - y2], [x1, 512 - y2], [x1, 512 - y1], [x0, 512 - y1]].map(([a, b]) => [a / 1024, b / 512]));
  picture([V(2.41, -0.52, 0.34), V(2.41, 0.52, 0.34), V(2.41, 0.52, 2.12), V(2.41, -0.52, 2.12)].map(p => p), N(-1, 0), 340, 0, 0, 512), picture([V(2.63, 0.52, 0.34), V(2.63, -0.52, 0.34), V(2.63, -0.52, 2.12), V(2.63, 0.52, 2.12)], N(1, 0), 340, 0, 0, 512);
  picture([V(-1.72, -0.56, 0.95), V(-1.1, -0.56, 0.95), V(-1.1, -0.56, 2.05), V(-1.72, -0.56, 2.05)], N(0, 1), 344, 0, 504, 512), picture([V(-1.1, -0.65, 0.95), V(-1.72, -0.65, 0.95), V(-1.72, -0.65, 2.05), V(-1.1, -0.65, 2.05)], N(0, -1), 344, 0, 504, 512);
  // clear panels
  const pane = (p, q, n) => { for (const s of [1, -1]) piece(G, [[...p, 0.33], [...q, 0.33], [...q, 2.2], [...p, 2.2]].map(v => V(...v)), n.map(v => v * s), [255, 255, 255]); };
  for (const a of [-2.1, -0.7, 0.7]) pane([a, -0.605], [a + 1.4, -0.605], N(0, 1));
  pane([-2.1, -0.6], [-2.1, 0.53], N(1, 0));
  for (const a of [-2.1, -0.7, 0.7, 2.1]) C.post(...shelter(a, -0.6), 0.08);
  for (const a of [-2.1, 2.1]) C.post(...shelter(a, 0.53), 0.08);
  for (const b of [-0.45, 0, 0.45]) C.post(...shelter(2.52, b), 0.18);

  // ---- a map of the park on two legs, black lamps with white lanterns, a tall grey lamp, and a blue bin by the road
  { const [x, z] = [1620.9, -69.2], c = 0.79, s = 0.613, Y = C.floor(x, z), at = (a, b, h) => [x + a * c + b * -s, Y + h, z + a * s + b * c]; // it looks at the pavement, to the south-west
    for (const a of [-0.5, 0.5]) { const p = at(a, 0, 0); post(p[0], p[2], Y - 0.2, Y + 1.95, 0.05, BLACK, 6), C.post(p[0], p[2], 0.08); }
    for (const w of [1, -1]) { piece(S, [at(-0.72, 0.055 * w, 1.08), at(0.72, 0.055 * w, 1.08), at(0.72, 0.055 * w, 1.98), at(-0.72, 0.055 * w, 1.98)], [-s * w, 0, c * w], WHITE); picture([at(-0.68 * w, 0.065 * w, 1.12), at(0.68 * w, 0.065 * w, 1.12), at(0.68 * w, 0.065 * w, 1.94), at(-0.68 * w, 0.065 * w, 1.94)], [-s * w, 0, c * w], 512, 0, 1024, 330); } }
  for (const [x, z] of LAMPS) { const y = C.floor(x, z); for (const [h, d, r0, r1, c] of [[-0.2, 0.9, 0.12, 0.09, BLACK], [0.7, 2.8, 0.055, 0.045, BLACK], [3.5, 0.08, 0.05, 0.13, BLACK], [3.58, 0.38, 0.11, 0.18, GLOBE], [3.96, 0.2, 0.22, 0.04, BLACK]]) post(x, z, y + h, y + h + d, r0, c, 6, r1); C.post(x, z, 0.13); }
  { const [x, z] = [1618.5, -74.6], y = top(x, z); post(x, z, y - 0.2, y + 1.5, 0.1, GREY, 8), post(x, z, y + 1.5, y + 8, 0.065, GREY, 8, 0.05), bar([x, y + 7.95, z], [x - 1.3, y + 8.1, z - 0.3], 0.035, GREY, 5), S.box(x - 1.5, y + 8.03, z - 0.33, 0.62, 0.1, 0.24, GREY), C.post(x, z, 0.13); }
  { const [x, z] = [1639.5, -88.6], y = C.floor(x, z); S.box(x, y - 0.1, z, 1.5, 1.5, 1.1, BLUE), S.box(x, y + 1.4, z, 1.58, 0.14, 1.18, LID), S.box(x - 0.3, y + 1.0, z - 0.52, 0.34, 0.2, 0.1, BLACK), S.box(x + 0.35, y + 1.0, z - 0.52, 0.34, 0.2, 0.1, BLACK), C.post(x - 0.35, z, 0.55), C.post(x + 0.35, z, 0.55); }

  const glass = new THREE.MeshLambertMaterial({ color: '#b9cdd2', transparent: true, opacity: 0.2, depthWrite: false }), prints = new THREE.MeshLambertMaterial({ map: sheet(), emissive: '#ffffff', emissiveIntensity: 0.45 });
  prints.emissiveMap = prints.map;
  for (const [pen, mat, cast] of [[R, mats.road, false], [S, mats.solid, true], [D, prints, false], [G, glass, false]]) { const m = pen.mesh(mat); m.receiveShadow = mat !== glass; m.castShadow = cast; group.add(m); }
  group.traverse(o => o.updateMatrix());
  scene.add(group);
  yield;
}
