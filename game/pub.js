// The Bat & Ball on the corner of Oxford Street: two floors of blue plaster with a black board and gold letters all the way round, a
// balcony over that, and tables outside. Made by looking at photographs, which are not used as pictures here. Shapes: pubdata.js.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, cols, paint } from './paint.js';
import { SLABS } from './ground.js';
import { CELL, SINGLE } from './walls.js';
import { rail } from './house.js';
import { bicycles } from './cycle.js';
import { WALLS, STREET, DOOR, FRONT, TABLES, STANDS, POST, BOLLARD, PAVED_HERE, onForecourt, wall } from './pubdata.js';

const BLUE = col('#2f86d8'), BRICK = col('#7f5c4e'), BLACK = col('#17191c'), LEAD = col('#5f666d'), STONE = col('#b4b0a7'), WOOD = col('#8a6544'), PLANK = col('#a07a52'), STEEL = col('#8f9498'), ROOF = col('#7d7c78'), WHITE = col('#dcdad2'), YELLOW = col('#e0a818'), SIGN = col('#1c57a8'), BRASS = col('#c9a463'), LAMP = col('#f3dfae'), POT = col('#5a4636'),
  LEAF = cols('#4d7a33', '#5d8a3b', '#6d9545');
const GOLD = '#d9b26a', SIZE = 1024;
// where each picture is on the sheet: x, y, wide, high
const PIC = { wide: [0, 0, 500, 330], tall: [510, 0, 180, 330], door: [700, 0, 250, 450], name: [0, 460, 690, 90], menu: [0, 560, 130, 200], shut: [140, 560, 160, 200], hang: [310, 560, 220, 280], plaque: [540, 560, 220, 130], street: [540, 700, 330, 70] };

const sheet = () => paint(SIZE, SIZE, g => {
  const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, text = (s, x, y, size, c, font = 'Georgia, "Times New Roman", serif') => { g.fillStyle = c; g.font = `bold ${size}px ${font}`; g.textAlign = 'center'; g.fillText(s, x, y); };
  // a window: black wood round small panes, a dim room with a few warm lamps behind them, and the sky in the glass
  const glazed = (x, y, w, h, across, panes, rows, warm) => {
    const s = g.createLinearGradient(0, y, 0, y + h);
    s.addColorStop(0, '#5c6f7e'), s.addColorStop(0.3, '#27303a'), s.addColorStop(1, '#12100f');
    g.fillStyle = s, g.fillRect(x, y, w, h);
    for (let i = 0; i < warm; i++) { const X = x + (w * (i + 0.6)) / warm, Y = y + h * (0.32 + (i % 2) * 0.09), r = g.createRadialGradient(X, Y, 2, X, Y, 52); r.addColorStop(0, '#ffdf9a'), r.addColorStop(0.15, 'rgb(214 142 60 / .65)'), r.addColorStop(1, 'rgb(150 80 30 / 0)'); g.fillStyle = r, g.fillRect(x, y, w, h); }
    if (warm) for (let i = 0; i < 26; i++) box(['#7a4a22', '#2f4a30', '#a8762f', '#3a2a22'][i % 4], x + 14 + (i * (w - 28)) / 26, y + h * 0.66 - 16 - ((i * 7) % 13), 7, 22 + ((i * 7) % 13)); // bottles on a shelf
    g.fillStyle = 'rgb(190 212 230 / .13)', g.beginPath(), g.moveTo(x, y + h * 0.75), g.lineTo(x + w * 0.45, y), g.lineTo(x + w * 0.8, y), g.lineTo(x + w * 0.2, y + h), g.lineTo(x, y + h), g.fill();
    const W = w / across;
    for (let a = 0; a < across; a++) {
      for (let i = 1; i < panes; i++) box('#0c0d0f', x + a * W + (W * i) / panes - 2, y, 4, h);
      for (let i = 1; i < rows; i++) box('#0c0d0f', x + a * W, y + (h * i) / rows - 2, W, 4);
      g.strokeStyle = '#101114', g.lineWidth = 15, g.strokeRect(x + a * W + 5, y + 5, W - 10, h - 10);
      g.strokeStyle = '#3a3e44', g.lineWidth = 1.5, g.strokeRect(x + a * W + 13, y + 13, W - 26, h - 26);
    }
  };
  glazed(...PIC.wide, 3, 3, 4, 4), glazed(...PIC.tall, 1, 3, 4, 0);
  { // two dark doors with glass in their upper halves
    const [x, y, w, h] = PIC.door;
    box('#0d0e10', x, y, w, h), glazed(x + 12, y + 10, w - 24, 62, 1, 4, 1, 1);
    for (const o of [14, w / 2 + 3]) { box('#1b1e22', x + o, y + 82, w / 2 - 17, h - 82), glazed(x + o + 12, y + 98, w / 2 - 41, 170, 1, 2, 3, 1); g.strokeStyle = '#2f343a', g.lineWidth = 3, g.strokeRect(x + o + 16, y + 292, w / 2 - 49, 120); }
    box('#c9a463', x + w / 2 - 12, y + 268, 5, 46), box('#c9a463', x + w / 2 + 8, y + 268, 5, 46);
  }
  { const [x, y, w, h] = PIC.name; box('#111215', x, y, w, h), g.save(), (g.letterSpacing = '7px'), text('BAT & BALL', x + w / 2, y + 69, 76, GOLD), g.restore(); }
  { const [x, y, w, h] = PIC.menu; box('#0e0f11', x, y, w, h), box('#23272b', x + 9, y + 9, w - 18, h - 18), text('FOOD', x + w / 2, y + 40, 24, '#e6e0cf'); for (let i = 0; i < 9; i++) box('#9a978c', x + 24 + (i % 3) * 5, y + 56 + i * 14, w - 52 - (i % 4) * 9, 3); }
  { const [x, y, w, h] = PIC.shut; box('#0e0f11', x, y, w, h), box('#24282d', x + 8, y + 8, w - 16, h - 16), box('#0e0f11', x + w / 2 - 3, y, 6, h), box('#0e0f11', x, y + h / 2 - 3, w, 6); }
  { // the sign that hangs out: our own picture of a cricket bat and a red ball
    const [x, y, w, h] = PIC.hang;
    box('#101114', x, y, w, h), box('#e8dfc6', x + 9, y + 9, w - 18, h - 18), box('#7fae62', x + 9, y + h - 72, w - 18, 63);
    text('BAT & BALL', x + w / 2, y + 42, 27, '#1b1d21');
    g.save(), g.translate(x + w / 2 - 14, y + 152), g.rotate(0.5);
    box('#b98a4e', -17, -22, 34, 118), box('#d3a866', -10, -22, 9, 118), box('#2b2f36', -6, -76, 12, 56), g.restore();
    g.fillStyle = '#b3261e', g.beginPath(), g.arc(x + w / 2 + 44, y + 204, 21, 0, 7), g.fill(), (g.strokeStyle = '#f0e6d2'), (g.lineWidth = 3), g.beginPath(), g.arc(x + w / 2 + 30, y + 204, 21, -0.8, 0.8), g.stroke();
  }
  { // a black shield with a gold edge
    const [x, y, w, h] = PIC.plaque;
    (g.fillStyle = '#101114'), (g.strokeStyle = GOLD), (g.lineWidth = 3);
    g.beginPath(), g.ellipse(x + w / 2, y + h / 2, w * 0.46, h * 0.31, 0, 0, 7), g.fill(), g.beginPath(), g.ellipse(x + w / 2, y + h / 2, w * 0.17, h * 0.47, 0, 0, 7), g.fill();
    g.beginPath(), g.ellipse(x + w / 2, y + h / 2, w * 0.4, h * 0.24, 0, 0, 7), g.stroke(), box(GOLD, x + w * 0.27, y + h / 2 - 1, w * 0.46, 3);
  }
  { const [x, y, w, h] = PIC.street; box('#e9e8e2', x, y, w, h), (g.strokeStyle = '#16181b'), (g.lineWidth = 4), g.strokeRect(x + 5, y + 5, w - 10, h - 10), text('OXFORD STREET', x + w / 2, y + 47, 34, '#16181b', 'Arial, Helvetica, sans-serif'); }
}, false);

export function* pub({ C, mats, scene, piece, leafy }) {
  const W = new Pen(true, true), S = new Pen(false), F = new Pen(true), R = new Pen(true, true, true), D = new Pen(true), group = new THREE.Group();
  const top = (x, z) => C.floor(x, z) + 0.1 + C.raise(x, z) * 1.2, base = Math.max(...[STREET.at(6, 0.6), DOOR.at(1.3, 0.6), FRONT.at(4, 0.6)].map(p => top(...p))), HIGH = 8.1;
  const P = (w, t, o, h) => { const [x, z] = w.at(t, o); return [x, base + h, z]; }, out = (w, k = 1) => [w.n[0] * k, 0, w.n[1] * k];
  const bar = (a, b, r, color, n = 4, r1 = r) => {
    const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize(), e = new THREE.Vector3(...(Math.abs(d.y) > 0.9 ? [1, 0, 0] : [0, 1, 0])).cross(d).normalize(), f = d.clone().cross(e);
    for (let i = 0; i < n; i++) { const [N, M] = [i, i + 1].map(j => { const q = ((j + 0.5) / n) * 6.2832; return [0, 1, 2].map(k => e.getComponent(k) * Math.cos(q) + f.getComponent(k) * Math.sin(q)); }), at = (p, m, w) => p.map((v, k) => v + m[k] * w); piece(S, [at(a, N, r), at(a, M, r), at(b, M, r1), at(b, N, r1)], n > 4 ? [N, M, M, N] : N.map((v, k) => v + M[k]), color); }
  };
  const post = (x, z, y0, y1, r, color, n = 6, r1 = r) => { bar([x, y0, z], [x, y1, z], r, color, n, r1); if (r1 > 0.02) piece(S, Array.from({ length: n }, (_, i) => { const q = ((i + 0.5) / n) * 6.2832; return [x + Math.cos(q) * r1, y1, z + Math.sin(q) * r1]; }), [0, 1, 0], color); };
  // a block on a wall: from t0 to t1 along it, o0 to o1 out, h0 to h1 up; its top may slope down to `low` at the front
  const block = (w, t0, t1, o0, o1, h0, h1, color, low = h1) => {
    piece(S, [P(w, t0, o1, h0), P(w, t1, o1, h0), P(w, t1, o1, low), P(w, t0, o1, low)], out(w), color);
    piece(S, [P(w, t0, o0, h1), P(w, t1, o0, h1), P(w, t1, o1, low), P(w, t0, o1, low)], [w.n[0] * (h1 - low), 1, w.n[1] * (h1 - low)], color);
    piece(S, [P(w, t0, o0, h0), P(w, t1, o0, h0), P(w, t1, o1, h0), P(w, t0, o1, h0)], [0, -1, 0], color, 0.6);
    for (const [t, s] of [[t0, -1], [t1, 1]]) piece(S, [P(w, t, o0, h0), P(w, t, o1, h0), P(w, t, o1, low), P(w, t, o0, h1)], [w.d[0] * s, 0, w.d[1] * s], color, 0.85);
  };
  // a picture from the sheet. Read from outside, a wall runs from its far end to its near one
  const show = (w, name, t0, t1, h0, h1, o) => { const [x, y, a, b] = PIC[name], [u0, u1, v0, v1] = [x / SIZE, (x + a) / SIZE, 1 - (y + b) / SIZE, 1 - y / SIZE]; piece(D, [P(w, t1, o, h0), P(w, t0, o, h0), P(w, t0, o, h1), P(w, t1, o, h1)], out(w), [255, 255, 255], 1, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); };
  const framed = (w, name, m, wide, h0, h1) => { // set back a little behind a black frame, on a sill
    const a = m - wide / 2, b = m + wide / 2;
    show(w, name, a, b, h0, h1, 0.03);
    for (const [p, q, r, s] of [[a - 0.09, a, h0, h1], [b, b + 0.09, h0, h1], [a - 0.09, b + 0.09, h1, h1 + 0.09]]) block(w, p, q, 0, 0.11, r, s, BLACK);
    block(w, a - 0.16, b + 0.16, 0, 0.2, h0 - 0.1, h0, BLACK);
  };

  // ---- walls
  const skin = (w, t0, t1, o, h0, h1, color, cell = CELL.blank) => { W.tag = [...cell, 41, SINGLE]; const q = [[t1, h0], [t0, h0], [t0, h1], [t1, h1]]; piece(W, q.map(([t, h]) => P(w, t, o, h)), out(w), color, 1, q.map(([t, h]) => [t / 3, h / 3])); };
  WALLS.forEach((_, i) => {
    const w = wall(i), yard = i === 1;
    skin(w, 0, w.long, 0, -0.7, HIGH, yard ? BRICK : BLUE, yard ? CELL.brickwork : CELL.blank);
    // the wall goes on up past the roof, with a flat stone on it
    piece(S, [P(w, 0, 0, HIGH - 0.6), P(w, w.long, 0, HIGH - 0.6), P(w, w.long, 0, HIGH), P(w, 0, 0, HIGH)], out(w, -1), BLUE, 0.8);
    block(w, -0.06, w.long + 0.06, -0.22, 0.07, HIGH, HIGH + 0.09, i < 2 ? LEAD : BLUE);
  });
  piece(S, WALLS.map(([x, z]) => [x, base + HIGH - 0.6, z]), [0, 1, 0], ROOF);
  { // the brick end of the wall on Oxford Street, and thicker plaster where the walls meet at the corner
    skin(STREET, 0, 0.65, 0.09, -0.7, HIGH - 0.02, BRICK, CELL.brickwork), block(STREET, 0.65, 0.66, 0, 0.09, -0.7, HIGH - 0.02, BRICK), block(STREET, 0, 0.7, 0, 0.12, HIGH - 0.02, HIGH + 0.1, LEAD);
    const L = STREET.long;
    for (const [w, a, b] of [[STREET, L - 0.95, L + 0.02], [FRONT, -0.02, 0.95]]) skin(w, a, b, 0.07, -0.7, HIGH, BLUE), block(w, w === STREET ? a : b - 0.01, w === STREET ? a + 0.01 : b, 0, 0.07, -0.7, HIGH, BLUE);
  }
  yield;

  // ---- what goes round the corner: the black board, the balcony. o out from the walls; a and b: where it starts and ends
  const turn = (p, q, o) => { const k = o / (1 + p.n[0] * q.n[0] + p.n[1] * q.n[1]), [x, z] = q.at(0); return [x + (p.n[0] + q.n[0]) * k, z + (p.n[1] + q.n[1]) * k]; };
  const round = (a, b, o) => [STREET.at(a, o), turn(STREET, DOOR, o), turn(DOOR, FRONT, o), FRONT.at(b, o)];
  const band = (a, b, o, h0, h1, color) => {
    const p = round(a, b, o), q = round(a, b, 0), y = (v, h) => [v[0], base + h, v[1]];
    [STREET, DOOR, FRONT].forEach((w, i) => { piece(S, [y(p[i], h0), y(p[i + 1], h0), y(p[i + 1], h1), y(p[i], h1)], out(w), color); for (const [h, s, k] of [[h0, -1, 0.55], [h1, 1, 1]]) piece(S, [y(q[i], h), y(q[i + 1], h), y(p[i + 1], h), y(p[i], h)], [0, s, 0], color, k); });
    for (const [i, w, s] of [[0, STREET, -1], [3, FRONT, 1]]) piece(S, [y(q[i], h0), y(p[i], h0), y(p[i], h1), y(q[i], h1)], [w.d[0] * s, 0, w.d[1] * s], color, 0.85);
  };
  const L = STREET.long, E = FRONT.long, from = L - 5.6, to = E - 0.7;
  band(0.66, E - 0.35, 0.14, 3.02, 3.78, BLACK), band(0.66, E - 0.35, 0.2, 3.78, 3.86, LEAD), band(0.66, E - 0.35, 0.18, 2.96, 3.02, LEAD);
  // boxes for plants hang along its edge; the floor is lead
  band(from, to, 0.82, 4, 4.12, LEAD), band(from + 0.05, to - 0.05, 0.72, 3.86, 4, BLACK);
  { const p = round(from, to, 0.78), w = [STREET, DOOR, FRONT], y = base + 4.12;
    for (let i = 0; i < 3; i++) {
      rail(F, ...p[i], ...p[i + 1], y, y, 0.92, BLACK, 0.012, 0.245, 3.2);
      const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), n = Math.max(1, Math.round(l / 1.25));
      bar([p[i][0], y + 0.93, p[i][1]], [p[i + 1][0], y + 0.93, p[i + 1][1]], 0.02, BLACK, 4);
      for (let k = 0; k <= n; k++) { const x = p[i][0] + ((p[i + 1][0] - p[i][0]) * k) / n, z = p[i][1] + ((p[i + 1][1] - p[i][1]) * k) / n; post(x, z, y, y + 0.98, 0.024, BLACK, 4); }
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = p[i][0] + ((p[i + 1][0] - p[i][0]) * t) + w[i].n[0] * 0.1, z = p[i][1] + ((p[i + 1][1] - p[i][1]) * t) + w[i].n[1] * 0.1, a = Math.atan2(w[i].d[1], w[i].d[0]), h = (l / n) * 0.42, c = [Math.cos(a) * h, Math.sin(a) * h]; bar([x - c[0], y - 0.12, z - c[1]], [x + c[0], y - 0.12, z + c[1]], 0.13, POT, 4); }
    }
    for (const [w, t] of [[STREET, from], [FRONT, to]]) rail(F, ...w.at(t, 0), ...w.at(t, 0.78), y, y, 0.92, BLACK, 0.012, 0.245, 3.2);
  }
  yield;
  // ---- windows, doors and boards
  const hood = (w, m, wide) => { block(w, m - wide / 2, m + wide / 2, 0, 0.75, 6.72, 7.12, LEAD, 6.8), block(w, m - wide / 2, m + wide / 2, 0.68, 0.76, 6.6, 6.8, BLACK); };
  const side = L - 3.35, look = 3.6;
  framed(STREET, 'wide', side, 2.85, 4.75, 6.45), hood(STREET, side, 3.7), framed(STREET, 'tall', L - 7.1, 0.95, 4.85, 6.45);
  framed(FRONT, 'wide', look, 2.85, 4.75, 6.45), hood(FRONT, look, 3.7), framed(FRONT, 'tall', E - 1.15, 0.9, 4.85, 6.45);
  framed(DOOR, 'tall', DOOR.long / 2, 0.95, 4.65, 6.5), show(DOOR, 'plaque', DOOR.long / 2 - 0.6, DOOR.long / 2 + 0.6, 6.95, 7.66, 0.03);
  framed(STREET, 'wide', L - 3.1, 2.9, 1.3, 2.9), framed(FRONT, 'wide', look, 2.9, 1.3, 2.9);
  show(STREET, 'menu', L - 0.98, L - 0.14, 1.3, 2.5, 0.1), show(FRONT, 'menu', 0.12, 0.84, 1.4, 2.4, 0.1), show(FRONT, 'shut', E - 1.75, E - 0.75, 1.4, 2.5, 0.03), show(STREET, 'shut', L - 10.7, L - 9.2, 1.35, 2.55, 0.03), show(STREET, 'street', L - 0.96, L - 0.12, 2.6, 2.78, 0.1);
  for (const [w, m, wide] of [[DOOR, DOOR.long / 2, 1.5], [STREET, L - 7.1, 1.25]]) {
    show(w, 'door', m - wide / 2, m + wide / 2, 0.02, 2.9, 0.02);
    for (const s of [-1, 1]) { const t = m + s * (wide / 2 + 0.09); block(w, t - 0.1, t + 0.1, 0, 0.12, -0.2, 2.98, BLACK); }
    block(w, m - wide / 2 - 0.1, m + wide / 2 + 0.1, 0, 0.35, -0.3, 0.03, STONE);
  }
  for (const [w, m, wide] of [[DOOR, DOOR.long / 2, 2.6], [STREET, L - 5.9, 3.7], [FRONT, 4.1, 3.9]]) show(w, 'name', m - wide / 2, m + wide / 2, 3.4 - wide * 0.0652, 3.4 + wide * 0.0652, 0.15);
  // small boards by the corner door, brass lanterns and baskets of flowers
  for (const s of [-1, 1]) { const m = DOOR.long / 2; show(DOOR, 'menu', m + s * 1.12 - 0.16, m + s * 1.12 + 0.16, 1.45, 2.1, 0.03); }
  for (const [w, t] of [[STREET, L - 1.3], [FRONT, 1.3], [STREET, L - 6], [STREET, L - 8.2]]) { const a = P(w, t, 0.3, 2.42); bar(P(w, t, 0, 2.8), P(w, t, 0.3, 2.8), 0.015, BLACK, 3), bar([a[0], a[1], a[2]], [a[0], a[1] + 0.26, a[2]], 0.06, LAMP, 4, 0.1), bar([a[0], a[1] + 0.26, a[2]], [a[0], a[1] + 0.4, a[2]], 0.12, BRASS, 4, 0.02); }
  for (const [w, t] of [[FRONT, 0.5], [STREET, 1.2]]) { const a = P(w, t, 0.42, 2.72); bar(P(w, t, 0, 3.0), P(w, t, 0.42, 3.0), 0.012, BLACK, 3), bar([a[0], a[1] - 0.2, a[2]], a, 0.06, POT, 6, 0.17), leafy(a[0], a[1] - 0.1, a[2], 0.3, 12, LEAF[1]); }
  { // the sign that hangs out over Oxford Street
    const t = L - 10.2, d = STREET.d, q = [[0.25, 4.5], [1.15, 4.5], [1.15, 5.65], [0.25, 5.65]], [x, y, a, b] = PIC.hang, u = [x / SIZE, (x + a) / SIZE], v = [1 - (y + b) / SIZE, 1 - y / SIZE];
    for (const s of [1, -1]) piece(D, q.map(([o, h]) => P(STREET, t + s * 0.03, o, h)), [d[0] * s, 0, d[1] * s], [255, 255, 255], 1, q.map((_, i) => [u[(i === 1 || i === 2) === (s > 0) ? 1 : 0], v[i > 1 ? 1 : 0]]));
    bar(P(STREET, t, 0, 5.8), P(STREET, t, 1.25, 5.8), 0.03, BLACK), bar(P(STREET, t, 0, 5.3), P(STREET, t, 0.5, 5.78), 0.015, BLACK, 3);
    for (const o of [0.35, 1.05]) bar(P(STREET, t, o, 5.64), P(STREET, t, o, 5.8), 0.01, BLACK, 3);
  }
  yield;

  // ---- the ground: slabs right up to the kerbs
  const u = 1 / C.unit, Q = C.roadPts, roads = [];
  for (let r = 0; r < C.roadLen.length; r++) if (C.car(r)) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) { const q = [0, 1, 2, 3].map(k => Q[i * 2 + k] * u); if (Math.max(q[0], q[2]) > 1560 && Math.min(q[0], q[2]) < 1602 && Math.max(q[1], q[3]) > -10 && Math.min(q[1], q[3]) < 38) roads.push(i); }
  const x0 = Math.min(...PAVED_HERE.map(p => p[0])), z0 = Math.min(...PAVED_HERE.map(p => p[1])), size = 0.7, free = (x, z) => Math.min(onForecourt(x, z), ...roads.map(i => C.beside(i, x, z) - 0.15));
  for (let x = x0; x < 1595; x += size) for (let z = z0; z < 30; z += size) {
    let q = [[x, z], [x, z + size], [x + size, z + size], [x + size, z]];
    const f = q.map(v => free(...v));
    if (f.every(v => v <= 0)) continue;
    if (f.some(v => v <= 0)) { const o = []; q.forEach((v, i) => { const j = (i + 1) % 4, t = f[i] / (f[i] - f[j]); if (f[i] > 0) o.push(v); if (f[i] > 0 !== f[j] > 0) o.push([0, 1].map(k => v[k] + (q[j][k] - v[k]) * t)); }); q = o; }
    for (let i = 1; i + 1 < q.length; i++) for (const j of [0, i, i + 1]) { const [a, b] = q[j]; R.tag = [SLABS, 128 + ((a - x0) * 0.98 + (b - z0) * 0.19 + 5) * 8, 0, ((b - z0) * 0.98 - (a - x0) * 0.19 + 9) / 0.75]; R.v(a, top(a, b) + 0.012, b, 0, 1, 0, STONE, 1, a / 6, b / 6); }
  }
  // kerb stones along Ditchling Road, which has none on the map
  const main = roads.filter(i => (C.roadKind[C.roadOf[i]] & 31) === 0), rest = roads.filter(i => !main.includes(i) && (C.roadKind[C.roadOf[i]] & 31) !== 7), edge = z => { let a = 1583, b = 1594; for (let k = 0; k < 20; k++) { const m = (a + b) / 2; Math.min(...main.map(i => C.beside(i, m, z))) > 0 ? (a = m) : (b = m); } return a; };
  for (let z = 3, way = 0; z < 29.4; z += 0.8, way += 0.8) {
    const [a, b] = [z, Math.min(29.5, z + 0.8)].map(z => [edge(z), z]);
    if (rest.some(i => C.beside(i, ...a) < 0)) continue;
    const q = [a, b].map(([x, z], k) => ({ x, z, y: top(x - 0.05, z) + 0.014, back: top(x - 0.18, z) + 0.014, low: C.floor(x, z) + 0.05, w: (way + k * 0.8) / 0.75 })), put = (v, x, y, d, n) => { R.tag = [SLABS, 128 + d * 8, 0, v.w]; R.v(x, y, v.z, ...n, STONE, 1, x / 6, v.z / 6); }, [s, t] = q;
    for (const [v, x, y, d] of [[s, 0, 0, 0.1], [s, -0.18, 1, 0.165], [t, -0.18, 1, 0.165], [s, 0, 0, 0.1], [t, -0.18, 1, 0.165], [t, 0, 0, 0.1]]) put(v, v.x + x, y ? v.back : v.y, d, [0, 1, 0]);
    for (const [v, up] of [[s, 0], [s, 1], [t, 1], [s, 0], [t, 1], [t, 0]]) put(v, v.x, up ? v.y : v.low, up ? 0.1 : 0.03, [1, 0.25, 0]);
  }
  yield;

  // ---- outside: tables in one piece with their benches, stands for bicycles, a bollard and a tall black lamp post
  for (const [x, z] of TABLES) {
    const y = top(x, z), { d, n } = FRONT, V = (a, b, h) => [x + d[0] * a + n[0] * b, y + h, z + d[1] * a + n[1] * b];
    const plank = (a0, a1, b0, b1, h0, h1, c) => { piece(S, [V(a0, b0, h1), V(a1, b0, h1), V(a1, b1, h1), V(a0, b1, h1)], [0, 1, 0], c), piece(S, [V(a0, b0, h0), V(a1, b0, h0), V(a1, b1, h0), V(a0, b1, h0)], [0, -1, 0], c, 0.5); for (const [b, s] of [[b0, -1], [b1, 1]]) piece(S, [V(a0, b, h0), V(a1, b, h0), V(a1, b, h1), V(a0, b, h1)], [n[0] * s, 0, n[1] * s], c, 0.85); for (const [a, s] of [[a0, -1], [a1, 1]]) piece(S, [V(a, b0, h0), V(a, b1, h0), V(a, b1, h1), V(a, b0, h1)], [d[0] * s, 0, d[1] * s], c, 0.85); };
    for (let i = 0; i < 5; i++) plank(-0.9, 0.9, -0.37 + i * 0.15, -0.23 + i * 0.15, 0.71, 0.75, i % 2 ? PLANK : WOOD);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) plank(-0.9, 0.9, s * 0.65 - 0.14 + i * 0.145, s * 0.65 - 0.01 + i * 0.145, 0.42, 0.46, i ? PLANK : WOOD);
    for (const a of [-0.65, 0.65]) { plank(a - 0.03, a + 0.03, -0.78, 0.78, 0.33, 0.42, WOOD), plank(a - 0.03, a + 0.03, -0.36, 0.36, 0.63, 0.71, WOOD); for (const s of [-1, 1]) bar(V(a, s * 0.62, -0.02), V(a, s * 0.22, 0.71), 0.05, WOOD); }
    for (const [a, b] of [[-0.3, 0.1], [0.35, -0.12]]) { const p = V(a, b, 0.75); post(p[0], p[2], p[1], p[1] + 0.12, 0.03, col('#b9771f'), 6, 0.04), post(p[0], p[2], p[1] + 0.12, p[1] + 0.145, 0.04, WHITE, 6); } // a glass of beer
  }
  for (const [x, z] of STANDS) { const y = top(x, z), p = [[-0.36, -0.1], [-0.36, 0.62], [-0.24, 0.76], [0.24, 0.76], [0.36, 0.62], [0.36, -0.1]]; for (let i = 0; i < 5; i++) bar([x + p[i][0], y + p[i][1], z], [x + p[i + 1][0], y + p[i + 1][1], z], 0.026, STEEL, 6); }
  const bikes = bicycles(scene, 2), o = new THREE.Object3D();
  bikes.start();
  for (const [k, s, look] of [[0, 1, 0.21], [2, -1, 0.004]]) { const [x, z] = STANDS[k]; o.position.set(x, top(x, z) + 0.02, z + s * 0.14), o.rotation.set(0, Math.PI / 2, -s * 0.12, 'YXZ'), o.updateMatrix(), bikes.put(o.matrix, look); }
  bikes.done();
  { const [x, z] = BOLLARD, y = top(x, z); post(x, z, y - 0.1, y + 0.95, 0.17, WHITE, 10), post(x, z, y + 0.95, y + 1.06, 0.17, WHITE, 10, 0.08), post(x, z, y + 0.14, y + 0.5, 0.178, YELLOW, 10);
    const w = [0.985, 0.17], p = a => [x + w[0] * 0.179 - w[1] * Math.cos(a) * 0.12, y + 0.73 + Math.sin(a) * 0.12, z + w[1] * 0.179 + w[0] * Math.cos(a) * 0.12]; piece(S, Array.from({ length: 12 }, (_, i) => p(i * 0.5236)), [w[0], 0, w[1]], SIGN); }
  { const [x, z] = POST, y = top(x, z); S.box(x, y - 0.1, z, 0.34, 1.6, 0.34, BLACK), S.box(x, y + 1.5, z, 0.26, 0.12, 0.26, BLACK), post(x, z, y + 1.6, y + 8, 0.075, BLACK, 8, 0.06), post(x, z, y + 8, y + 8.12, 0.12, BLACK, 8), post(x, z, y + 8.12, y + 8.42, 0.1, LAMP, 8, 0.14), post(x, z, y + 8.42, y + 8.6, 0.18, BLACK, 8, 0.04); }

  const prints = new THREE.MeshLambertMaterial({ map: sheet(), emissive: '#ffffff', emissiveIntensity: 0.28, alphaTest: 0.5 });
  prints.emissiveMap = prints.map;
  for (const [pen, mat, cast] of [[W, mats.wall, true], [S, mats.solid, true], [R, mats.road, false], [F, mats.leaf, true], [D, prints, false]]) { const m = pen.mesh(mat); m.receiveShadow = mat !== mats.leaf; m.castShadow = cast; group.add(m); }
  group.traverse(o => o.updateMatrix());
  scene.add(group);
  yield;
}
