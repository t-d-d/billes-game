// The end of the Palace Pier: the domed hall, the bar with its four turrets, the haunted hotel, the helter skelter, two roller coasters, the
// log flume and the round rides. Some of them move. The same measures as in pier.js.
import * as THREE from 'three';
import { col, cols, mix } from './paint.js';
import { BOX, ROUND } from './pierdata.js';
import { BLACK, BLUE, BRICK, CREAM, DARK, DOME, GLASS, GLOBE, GOLD, GREEN, IRON, LEAD, NAVY, ORANGE, PANEL, PINK, PURPLE, RED, ROOF, SEA, SHADE, STEEL, STONE, TAR, TAU, TILE, TRIM, WARM, WHITE, YELLOW } from './pier.js';

const at = (r, a, x = 0, z = 0, y = 0) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
// a closed way through the points, smooth, about a metre from one to the next
const smooth = (points, step = 0.9) => { const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])), true, 'centripetal'), n = Math.round(c.getLength() / step); return c.getSpacedPoints(n).slice(0, n).map(p => p.toArray()); };

export function rides(T, moving) {
  const { S, box, quad, turned, beam, pic, strip, around, hip, walls, panes, panesX, flag } = T;
  // two rails with ties between them, a spine below, and legs down to the deck
  const track = (way, { wide, rail, spine, leg, every, low = 0, legs = () => true, up }) => {
    const n = way.length, side = i => { const a = way[(i + n - 1) % n], b = way[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[2] - a[2]); return up?.[i] || l < 0.2 ? up[i] : [-(b[2] - a[2]) / l, 0, (b[0] - a[0]) / l]; };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = way[i], b = way[j], s = side(i), e = side(j), p = (q, d, k) => [q[0] + d[0] * k * wide, q[1], q[2] + d[2] * k * wide];
      for (const k of [-1, 1]) beam(p(a, s, k), p(b, e, k), 0.13, rail);
      beam([a[0], a[1] - 0.45, a[2]], [b[0], b[1] - 0.45, b[2]], 0.2, spine);
      if (i % 2 === 0) beam(p(a, s, -1), p(a, s, 1), 0.09, spine);
      if (i % every === 0 && legs(a, i)) for (const k of [-1, 1]) beam([a[0] + s[0] * k * wide * 0.9, a[1] - 0.3, a[2] + s[2] * k * wide * 0.9], [a[0] + s[0] * k * (wide + a[1] * 0.07), low, a[2] + s[2] * k * (wide + a[1] * 0.07)], 0.16, leg);
      if (i % (every * 2) === 0 && legs(a, i) && a[1] > 4) for (const h of [0.35, 0.68]) beam([a[0] - s[0] * wide, a[1] * h, a[2] - s[2] * wide], [a[0] + s[0] * wide, a[1] * h, a[2] + s[2] * wide], 0.1, leg);
    }
  };
  // a train of small cars that goes round it
  const train = (way, cars, gap, color, speed, tall = 0.7) => {
    const n = way.length;
    for (let c = 0; c < cars; c++) moving.push({ at: way[0], draw: M => { M.box(-0.6, 0.6, 0.1, tall, -0.95, 0.95, color[c % color.length]), M.box(-0.45, 0.45, tall, tall + 0.35, 0.35, 0.75, DARK), M.turned(-0.25, tall, 0.1, [[0.16, 0], [0.13, 0.5], [0, 0.62]], cols('#caa07a')[0], 5), M.turned(0.25, tall, 0.1, [[0.16, 0], [0.13, 0.5], [0, 0.62]], cols('#8a5c40')[0], 5); }, move: (m, t) => {
      const k = (((t * speed - c * gap) % n) + n) % n, i = k | 0, f = k - i, a = way[i], b = way[(i + 1) % n], e = way[(i + 3) % n];
      m.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + 0.1, a[2] + (b[2] - a[2]) * f);
      m.rotation.set(-Math.atan2(e[1] - a[1], Math.hypot(e[0] - a[0], e[2] - a[2])), Math.atan2(e[0] - a[0], e[2] - a[2]), 0, 'YXZ');
    } });
  };

  { // ---- the hall under the grey dome
    const [z, x, r] = ROUND.dome, N = 40;
    turned(x, 0, z, [[r, 0], [r, 3.3]], [WHITE, PANEL], N), turned(x, 3.2, z, [[r + 0.25, 0], [r + 0.25, 0.35], [16.4, 0.5]], TRIM, N);
    for (let k = 0; k < N; k++) { const a = ((k + 0.12) * TAU) / N, b = ((k + 0.88) * TAU) / N; if (k % 5 < 3) pic(at(r + 0.06, b, x, z, 0.1), at(r + 0.06, a, x, z, 0.1), at(r + 0.06, a, x, z, 2.7), at(r + 0.06, b, x, z, 2.7), 'doors', undefined, 0.5); }
    turned(x, 3.6, z, [[16.6, 0], [15.8, 1.35], [14.2, 2.75], [11.8, 4], [8.6, 5.1], [5, 5.8], [1.7, 6.1]], [DOME[0], DOME[0], DOME[1]], 60);
    for (let k = 0; k < 20; k++) { const a = (k * TAU) / 20, L = [[16.65, 3.6], [15.85, 4.97], [14.25, 6.38], [11.85, 7.65], [8.65, 8.76], [5, 9.47]]; for (let i = 0; i + 1 < L.length; i++) beam(at(L[i][0], a, x, z, L[i][1]), at(L[i + 1][0], a, x, z, L[i + 1][1]), 0.12, LEAD); }
    turned(x, 9.6, z, [[1.9, 0], [1.9, 0.4], [0, 0.65]], SHADE, 16);
    // its front towards the land, with a board as wide as the doors
    box(x - 6.5, x + 6.5, 3, 3.3, z - r - 2.2, z - r + 1.5, TRIM), box(x - 6.4, x + 6.4, 3.3, 5, z - r - 0.3, z - r + 1.8, WHITE), pic([x + 5.6, 3.5, z - r - 0.36], [x - 5.6, 3.5, z - r - 0.36], [x - 5.6, 4.9, z - r - 0.36], [x + 5.6, 4.9, z - r - 0.36], 'fun');
    for (const o of [-6.2, -3.1, 0, 3.1, 6.2]) box(x + o - 0.09, x + o + 0.09, 0, 3, z - r - 2.1, z - r - 1.92, TRIM);
    flag(x - 7, 3.3, z - r, 6.2), flag(x + 7, 3.3, z - r, 6.2);
  }
  { // ---- the bar: green ribbed walls, a white wall that slopes along its roof, and four grey turrets
    const [a, b, c, d] = BOX.bar;
    box(c, d, 0, 4.2, a, b, GREEN[1]), box(c + 0.3, d - 0.3, 4.2, 4.3, a + 0.3, b - 0.3, TAR);
    for (let z = a + 0.3; z < b - 0.2; z += 0.7) for (const x of [c, d]) box(x - 0.05, x + 0.05, 2.9, 4.2, z, z + 0.4, GREEN[0]);
    for (let x = c + 0.3; x < d - 0.2; x += 0.7) for (const z of [a, b]) box(x, x + 0.4, 2.9, 4.2, z - 0.05, z + 0.05, GREEN[0]);
    panes(c, d, a + 9, b - 6, 0.4, 2.6, 1.7), panesX(c + 4, d - 4, a, b, 0.4, 2.6, 1.6);
    for (const x of [c, d]) for (const o of [-0.14, 0.14]) { quad([x + o, 2.6, a], [x + o, 4.4, a + 12], [x + o, 5.1, a + 12], [x + o, 5.9, a], WHITE), quad([x + o, 4.2, a + 12], [x + o, 4.2, b], [x + o, 4.7, b], [x + o, 5.1, a + 12], WHITE); }
    for (const o of [-0.14, 0.14]) quad([c, 3, a + o], [d, 3, a + o], [d, 5.9, a + o], [c, 5.9, a + o], WHITE);
    pic([d - 3.5, 3.7, a - 0.22], [c + 3.5, 3.7, a - 0.22], [c + 3.5, 5.4, a - 0.22], [d - 3.5, 5.4, a - 0.22], 'bar'), pic([d + 0.22, 3.6, a + 8.5], [d + 0.22, 3.6, a + 2.5], [d + 0.22, 4.7, a + 2.5], [d + 0.22, 4.7, a + 8.5], 'bar');
    for (const [z, x] of [[404.5, 25.8], [405.6, 34.9], [437.2, 36], [438.3, 25.7]]) turned(x, 0, z, [[2, 0], [2, 6.1], [2.25, 6.2], [2.25, 6.5], [1.9, 6.6]], WHITE, 14), turned(x, 6.6, z, [[1.7, 0], [2.15, 0.35], [2.2, 0.85], [1.8, 1.35], [0.9, 1.75], [0.25, 2.1], [0.1, 2.5], [0.2, 2.65], [0.05, 2.85], [0.03, 3.7]], cols('#aab0b2', '#9aa1a4'), 14);
    const [e, f, g, h] = BOX.barBack;
    walls(g, h - 6, e, f, 5.4, 3), hip(g - 0.2, h - 5.8, e - 0.2, f + 0.2, 5.4, 5.9, 3, 2), panes(g, h - 6, e + 0.5, f - 0.5, 3.4, 4.6, 1.4);
    walls(h - 5.5, h, e + 1, f - 1, 2.7, 2.7), hip(h - 5.8, h + 0.3, e + 0.7, f - 0.7, 2.7, 3.7, 2.6, 2.6, GREEN);
    for (let i = 0; i < 12; i++) { const x = 45.8 - (i % 2) * 1.7, z = 408 + i * 2.5; if (i % 3 === 2) turned(x, 0, z, [[0.05, 0], [0.05, 2], [1.35, 2.05], [0, 2.7]], i % 2 ? ORANGE : GREEN[0], 8); box(x - 0.45, x + 0.45, 0.68, 0.76, z - 0.8, z + 0.8, i % 2 ? GREEN[0] : RED), box(x - 0.1, x + 0.1, 0, 0.7, z - 0.6, z + 0.6, IRON); }
  }
  { // ---- the haunted hotel: two brick towers with pointed roofs, a dark balcony between them, and red letters along the roof
    const [a, b, c, d] = BOX.hotel, tower = (x0, x1, z0, z1, h) => {
      box(x0, x1, 0, h, z0, z1, BRICK[0]), box(x0 - 0.12, x1 + 0.12, h - 0.5, h, z0 - 0.12, z1 + 0.12, STONE), box(x0 - 0.1, x1 + 0.1, 3.6, 3.9, z0 - 0.1, z1 + 0.1, STONE);
      for (const y of [1.2, 4.7, 7]) if (y < h - 2) for (const o of [0.3, 0.7]) { const z = z0 + (z1 - z0) * o, x = x0 + (x1 - x0) * o; box(x0 - 0.06, x1 + 0.06, y, y + 1.4, z - 0.32, z + 0.32, mix(y * 9 + o * 10 | 0, 3) ? DARK : YELLOW), box(x - 0.32, x + 0.32, y, y + 1.4, z0 - 0.06, z1 + 0.06, mix(y * 7 + o * 10 | 0, 3) ? DARK : WARM); }
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2, r = (x1 - x0) * 0.8;
      turned(x, h, z, [[r, 0], [r * 0.6, 0.8], [r * 0.12, 2.1], [0.04, 3]], TILE, 4, 0.5);
      for (const o of [-1, 1]) for (const e of [-1, 1]) turned(x + o * (x1 - x0) * 0.46, h, z + e * (z1 - z0) * 0.46, [[0.2, 0], [0.2, 0.3], [0, 1.1]], BRICK[1], 4);
    };
    tower(d - 5.2, d, b - 5.4, b, 9.6), tower(c, c + 5, b - 5, b, 9.4), tower(d - 4, d + 0.4, a, a + 4.2, 8.6), tower(c, c + 4, a, a + 4, 8.4);
    box(c, d - 2.8, 0, 6.4, a + 0.3, b - 1, BRICK[1]);
    const p = a + 4.2, q = b - 5.4, x = d - 2.8; // the front, towards the middle of the pier
    box(x, x + 0.06, 0.2, 5.6, p, q, DARK), box(x, d, 3, 3.35, p, q, STONE), box(x, d + 0.15, 5.6, 6.3, p, q, STONE), box(x, d - 0.5, 0, 0.7, p, q, STONE);
    for (let i = 0, n = 4, w = (q - p) / n; i <= n; i++) box(d - 0.75, d, 0, 5.7, p + w * i - 0.35, p + w * i + 0.35, STONE);
    strip([d - 0.1, q], [d - 0.1, p], 3.35, 4.35, 'rail', 2, IRON);
    for (let i = 0; i < 6; i++) box(x + 0.05, x + 0.12, 0.9, 2.4, p + 1 + i * 2.7, p + 2.4 + i * 2.7, i % 2 ? WARM : ORANGE);
    for (let i = 0, n = 14; i < n; i++) { const z = p + ((q - p) * i) / n, w = (q - p) / n; quad([d + 0.3, 6.2, z + w], [d + 0.3, 6.2, z], [c + 5, 8.1, z], [c + 5, 8.1, z + w], TILE[i % 2]), quad([c, 6.4, z], [c, 6.4, z + w], [c + 5, 8.1, z + w], [c + 5, 8.1, z], TILE[i % 2]); }
    pic([d + 0.05, 6.2, q - 0.3], [d + 0.05, 6.2, p + 0.3], [d + 0.05, 8.3, p + 0.3], [d + 0.05, 8.3, q - 0.3], 'hotel');
  }
  { // ---- the helter skelter: a striped tower with a slide round it and a room at the top
    const [z, x] = ROUND.tower, h = 10;
    turned(x, 0, z, [[2.7, 0], [1.5, h]], [RED, RED, WHITE, WHITE], 24), turned(x, 0, z, [[3.9, 0], [3.9, 0.7], [2.6, 0.7]], [YELLOW, BLUE], 16);
    turned(x, h, z, [[1.5, 0], [2, 0.3], [2, 1], [1.95, 1]], [YELLOW, RED], 16), turned(x, h + 1, z, [[1.25, 0], [1.25, 1.3]], [DARK, WHITE], 12), turned(x, h + 2.3, z, [[2, 0], [2.05, 0.2], [0.9, 1.1], [0.12, 2], [0.05, 3]], [RED, WHITE], 16);
    const n = 84, p = (i, r) => { const t = i / n; return at(r + (1.6 + (2.75 - 1.6) * t), 0.6 + t * TAU * 3.2, x, z, 9.4 - t * 8.9); };
    for (let i = 0; i < n; i++) { quad(p(i, 0), p(i + 1, 0), p(i + 1, 0.95), p(i, 0.95), YELLOW); const [a, b] = [p(i, 0.95), p(i + 1, 0.95)]; quad([a[0], a[1] - 0.18, a[2]], [b[0], b[1] - 0.18, b[2]], [b[0], b[1] + 0.42, b[2]], [a[0], a[1] + 0.42, a[2]], i % 4 < 2 ? BLUE : NAVY); }
    pic([x + 3, 0.8, z - 3.4], [x - 1.6, 0.8, z - 3.9], [x - 1.6, 1.6, z - 3.9], [x + 3, 1.6, z - 3.4], 'helter');
  }

  // ---- the looping coaster: blue rails on yellow legs
  {
    const [a, b] = BOX.turbo, L = -30.5, loop = [];
    for (let k = 1; k < 16; k++) { const t = (k / 16) * TAU; loop.push([L + (k / 16 - 0.5) * 1.7, 1.6 + 4.5 * (1 - Math.cos(t)), 452 + Math.sin(t) * 4.2 ]); }
    const way = smooth([[-39, 1.6, 464], [-41.5, 1.7, 470], [-44, 2.2, 475], [-46, 3.2, 474], [-46, 6.5, 464], [-46, 9.8, 453], [-46, 11.2, 447], [-45, 11.4, 442], [-41.5, 11.2, 439], [-37.5, 10.8, 440], [-36, 10, 445], [-35.5, 9, 454], [-35.4, 7.2, 464], [-35, 5, 471], [-33.2, 3.8, 475.5], [-31.6, 2.6, 474], [L - 0.9, 1.7, 466], [L - 0.9, 1.6, 458], ...loop, [L + 0.9, 1.6, 446], [L, 3, 441], [-33, 5, 438.6], [-36.5, 6.6, 440], [-38.5, 7, 446], [-38.7, 6.4, 455], [-39, 7.6, 464], [-39.8, 7.6, 471], [-42, 6.6, 475.6], [-44, 5.2, 471], [-43.6, 3.6, 461], [-43, 2.4, 451], [-41, 1.9, 446], [-39, 1.7, 450], [-38.8, 1.6, 457]], 0.95);
    track(way, { wide: 0.55, rail: BLUE, spine: col('#1b4a85'), leg: YELLOW, every: 5, legs: p => p[1] > 1.2 && !(Math.abs(p[0] - L) < 1.4 && Math.abs(p[2] - 452) < 5.4 && p[1] > 1.9), up: way.map(p => (Math.abs(p[0] - L) < 1.4 && Math.abs(p[2] - 452) < 6 ? [1, 0, 0] : null)) });
    // the frame round the loop
    for (let k = 0; k < 22; k++) { const e = i => { const t = -0.5 + (i / 22) * (Math.PI + 1); return [L, 5.9 + Math.sin(t) * 5.6, 452 + Math.cos(t) * 5.3]; }; beam(e(k), e(k + 1), 0.4, YELLOW); }
    for (const o of [-1, 1]) beam([L + o * 2.4, 0, 452 + 5.2], [L, 6, 457.2], 0.28, YELLOW), beam([L + o * 2.4, 0, 452 - 5.2], [L, 6, 446.8], 0.28, YELLOW);
    walls(-44, -36, 455, 466, 2.9, 2.8), box(-44.4, -35.4, 2.9, 3.1, 454.6, 466.4, NAVY), pic([-35.3, 2.2, 465], [-35.3, 2.2, 456], [-35.3, 3.6, 456], [-35.3, 3.6, 465], 'turbo');
    train(way, 5, 2.4, [RED, YELLOW, RED, YELLOW, RED], 11), strip([-26.2, b], [-26.2, a], 0.05, 1.05, 'rail', 2.1);
  }
  // ---- the wild mouse: hairpin after hairpin at the top, then dips, on white legs, with its name in bulbs
  {
    const [a, b, c, d] = BOX.mouse, p = [], y0 = 9.6;
    p.push([20, 1.8, 497], [24, 2.4, 499], [24.4, 4, 505], [22, 6, 511], [17, 8, 513], [11, 9.4, 512.5]);
    for (let i = 0; i < 5; i++) { const x = 6 - i * 4.6, up = i % 2; p.push([x + 1.6, y0 - i * 0.25, up ? 499.5 : 511], [x + 1.4, y0 - i * 0.25, up ? 510 : 500.5], [x, y0 - i * 0.28, up ? 512 : 498.5], [x - 1.4, y0 - i * 0.3, up ? 511 : 499.5]); }
    p.push([-17, 8.2, 506], [-15.5, 6.2, 512], [-11, 3.6, 513.4], [-5, 5.6, 513.4], [1, 3.4, 513.4], [7, 5, 513], [13, 3.2, 511.4], [16.5, 3.4, 507], [13, 3.8, 503], [6, 2.8, 501.6], [-3, 4.2, 501.4], [-10, 2.6, 501], [-14.5, 2.4, 499], [-13, 1.9, 496.6], [-5, 1.7, 496.2], [8, 1.7, 496.4]);
    const way = smooth(p, 1), W = col('#e2dcc6');
    track(way, { wide: 0.6, rail: col('#d9b13a'), spine: col('#b68f2c'), leg: W, every: 5 });
    for (const x of [-16, -8, 0, 8, 16, 24]) for (const z of [498, 505.5, 513]) beam([x, 0, z], [x, 8.3, z], 0.2, W);
    for (const z of [498, 505.5, 513]) for (const y of [4.4, 8.3]) beam([-16, y, z], [24, y, z], 0.13, W);
    box(-13, 14, 0, 1.2, a + 0.4, a + 1.6, WHITE), strip([14, a + 0.3], [-13, a + 0.3], 1.2, 2.2, 'rail', 2, TRIM), pic([12, 4.2, a - 0.1], [-8, 4.2, a - 0.1], [-8, 7, a - 0.1], [12, 7, a - 0.1], 'mouse');
    for (const x of [-7, -2, 3, 8, 11.5]) beam([x, 0, a + 0.1], [x, 6.6, a + 0.1], 0.14, W);
    for (let k = 0; k < 4; k++) train(way.map((_, i) => way[(i + Math.round((way.length * k) / 4)) % way.length]), 1, 0, [[RED, BLUE, YELLOW, GREEN[0]][k]], 5.5, 0.65);
  }
  // ---- the log flume: blue troughs that climb on white legs, and a drop
  {
    const [a, b, c, d] = BOX.river, blue = col('#4aa3cf'), foam = col('#bfe3ee'), way = smooth([[41, 1.2, 484], [44.6, 1.2, 482], [45.6, 1.3, 474], [45.4, 3.4, 466], [45, 7, 456], [44, 8.6, 450.5], [40.5, 8.8, 448], [37.4, 8.7, 450], [36.8, 7.8, 454], [37, 3.6, 463], [37.4, 1.1, 470], [37.2, 1, 477], [34, 1, 482], [30.5, 1.1, 480], [30, 1.2, 470], [31, 1.4, 459], [30, 1.4, 453], [27.6, 1.3, 455], [27.4, 1.2, 466], [28.4, 1.2, 482.4], [33, 1.2, 485.4]], 1), n = way.length;
    box(c, d, 0, 0.25, a + 10, b, col('#2f7fae')), box(35, 39.4, 0.25, 0.55, 464, 480, foam);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, p = way[i], q = way[j], s = (k) => { const e = way[(k + n - 1) % n], f = way[(k + 1) % n], l = Math.hypot(f[0] - e[0], f[2] - e[2]) || 1; return [-(f[2] - e[2]) / l, (f[0] - e[0]) / l]; }, [u, v] = [s(i), s(j)], w = (m, o, h, k) => [m[0] + o[0] * k, m[1] + h, m[2] + o[1] * k], steep = Math.abs(q[1] - p[1]) > 0.25;
      quad(w(p, u, 0, -0.75), w(q, v, 0, -0.75), w(q, v, 0, 0.75), w(p, u, 0, 0.75), steep && q[1] < p[1] ? foam : SEA);
      for (const k of [-0.8, 0.8]) quad(w(p, u, -0.35, k), w(q, v, -0.35, k), w(q, v, 0.45, k), w(p, u, 0.45, k), blue);
      if (i % 4 === 0 && p[1] > 1) for (const k of [-0.7, 0.7]) beam(w(p, u, -0.3, k), [p[0] + u[0] * k * (1 + p[1] * 0.12), 0, p[2] + u[1] * k * (1 + p[1] * 0.12)], 0.17, WHITE);
      if (i % 8 === 0 && p[1] > 4) beam(w(p, u, -p[1] * 0.45, -0.9), w(p, u, -p[1] * 0.45, 0.9), 0.12, WHITE);
    }
    for (let i = 0; i < 6; i++) box(40, 43.6, 3 , 3.12, 470 + i * 1.4, 471.4 + i * 1.4, i % 2 ? WHITE : BLUE);
    for (const x of [40.2, 43.4]) for (const z of [470.2, 478.2]) box(x - 0.08, x + 0.08, 0, 3, z - 0.08, z + 0.08, WHITE);
    train(way, 1, 0, [col('#7a5434')], 4, 0.55), train(way.map((_, i) => way[(i + (n >> 1)) % n]), 1, 0, [col('#7a5434')], 4, 0.55);
    strip([c - 0.4, b], [c - 0.4, a], 0.1, 1.1, 'rail', 2.1);
  }

  // ---- the dodgems under a red and white roof
  {
    const [a, b, c, d] = BOX.dodgems, m = (c + d) / 2, n = 23, w = (b - a + 1) / n;
    box(c, d, 0, 0.35, a, b, IRON), box(c + 0.5, d - 0.5, 0.35, 0.38, a + 0.5, b - 0.5, col('#6d7176'));
    for (let i = 0; i < n; i++) { const z = a - 0.5 + w * i, k = i % 2 ? RED : TRIM; quad([c - 0.7, 4.1, z], [c - 0.7, 4.1, z + w], [m, 5.3, z + w], [m, 5.3, z], k), quad([d + 0.7, 4.1, z + w], [d + 0.7, 4.1, z], [m, 5.3, z], [m, 5.3, z + w], k); }
    around(c - 0.7, d + 0.7, a - 0.5, b + 0.5, 3.45, 4.15, 'board', 3.7);
    for (const x of [c, d]) for (let i = 0; i < 6; i++) box(x - 0.14, x + 0.14, 0, 3.6, a + ((b - a) * i) / 5 - 0.14, a + ((b - a) * i) / 5 + 0.14, i % 2 ? YELLOW : RED);
    pic([d + 0.8, 3.3, b - 6], [d + 0.8, 3.3, a + 6], [d + 0.8, 4.7, a + 6], [d + 0.8, 4.7, b - 6], 'dodgem'), pic([m + 4, 4.1, a - 0.62], [m - 4, 4.1, a - 0.62], [m - 4, 5.3, a - 0.62], [m + 4, 5.3, a - 0.62], 'dodgem');
    for (let i = 0; i < 9; i++) { const x = c + 2 + mix(i * 7 + 1, 90) / 10, z = a + 2 + i * 2.2, k = [BLUE, YELLOW, RED, GREEN[0], ORANGE][i % 5]; box(x - 0.6, x + 0.6, 0.45, 0.95, z - 0.85, z + 0.85, k), box(x - 0.4, x + 0.4, 0.95, 1.3, z + 0.2, z + 0.7, DARK), beam([x, 0.9, z + 0.75], [x, 3.9, z + 0.75], 0.05, STEEL); }
  }
  // ---- trampolines: orange frames
  { const [a, b, c, d] = BOX.jumps, o = col('#e0622a'); box(c, d, 0, 0.9, a, b, o); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) box(c + 0.8 + i * 4.5, c + 4.4 + i * 4.5, 0.9, 0.94, a + 0.7 + j * 3.9, a + 3.9 + j * 3.9, BLACK); for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3; j++) box(c + (i * (d - c)) / 3 - 0.09, c + (i * (d - c)) / 3 + 0.09, 0, 3.6, a + (j * (b - a)) / 3 - 0.09, a + (j * (b - a)) / 3 + 0.09, (i + j) % 2 ? YELLOW : o); for (const z of [a, b]) beam([c, 3.5, z], [d, 3.5, z], 0.12, o); for (const x of [c, d]) beam([x, 3.5, a], [x, 3.5, b], 0.12, o); }

  // ---- the round ones. What turns is a thing of its own
  const [hz, hx] = ROUND.horses, [pz, px] = ROUND.planes, [cz, cx] = ROUND.cups, [gz, gx] = ROUND.galaxy, [tz, tx] = ROUND.twist, [wz, wx] = ROUND.waltzer, [kz, kx] = ROUND.toddler;
  turned(hx, 0, hz, [[8.3, 0], [8.3, 0.35], [0, 0.36]], col('#8c6a45'), 28);
  moving.push({ at: [hx, 0, hz], draw: M => { // galloping horses under a gold top
    const n = 24;
    M.turned(0, 4.4, 0, [[8, 0], [7.8, 0.2], [2.4, 2], [0.7, 2.5], [0.7, 3], [0, 3.6]], [CREAM, RED], n), M.turned(0, 4.3, 0, [[7.9, 0], [0, 0.1]], col('#b98a4a'), n), M.turned(0, 0.4, 0, [[1.9, 0], [1.9, 4]], [GOLD, CREAM, RED], 12), M.turned(0, 0.36, 0, [[7.8, 0], [7.8, 0.12], [0, 0.13]], col('#a5805a'), n);
    for (let i = 0; i < 16; i++) M.pic(at(8.02, ((i + 1) * TAU) / 16, 0, 0, 3.75), at(8.02, (i * TAU) / 16, 0, 0, 3.75), at(8.02, (i * TAU) / 16, 0, 0, 4.85), at(8.02, ((i + 1) * TAU) / 16, 0, 0, 4.85), 'board', undefined, 0.75);
    for (let i = 0; i < 30; i++) { const ring = i % 3, a = (i * TAU) / 30, r = 6.9 - ring * 1.55, [x, , z] = at(r, a), [fx, fz] = [-Math.sin(a), Math.cos(a)], y = 1.15 + (mix(i * 5, 5) / 10), c = [WHITE, CREAM, col('#8a5c3a'), col('#4a4441'), WHITE][mix(i, 5)], p = (f, h) => [x + fx * f, y + h, z + fz * f]; M.beam([x, 0.4, z], [x, 4.4, z], 0.07, GOLD), M.beam(p(-0.6, 0.3), p(0.55, 0.35), 0.38, c, 0.45), M.beam(p(0.45, 0.4), p(0.85, 0.95), 0.2, c, 0.3), M.beam(p(0.75, 0.98), p(1.15, 0.82), 0.18, c, 0.24), M.beam(p(0.5, 0.2), p(0.95, -0.25), 0.11, c), M.beam(p(-0.55, 0.2), p(-0.95, -0.3), 0.11, c), M.beam(p(-0.6, 0.45), p(-1.0, 0.15), 0.12, GOLD), M.beam(p(-0.15, 0.55), p(0.15, 0.55), 0.42, RED, 0.12); }
  }, move: (m, t) => (m.rotation.y = t / 2.6) });
  // little flying machines on blue arms, over a skirt of yellow and blue
  turned(px, 0, pz, [[6.1, 0], [6.1, 1], [0, 1.02]], col('#35507e'), 24);
  for (let i = 0; i < 24; i++) pic(at(6.14, ((i + 1) * TAU) / 24, px, pz, 0), at(6.14, (i * TAU) / 24, px, pz, 0), at(6.14, (i * TAU) / 24, px, pz, 1), at(6.14, ((i + 1) * TAU) / 24, px, pz, 1), 'checks', undefined, 0.375);
  turned(px, 1, pz, [[0.9, 0], [0.75, 1.6], [0.9, 1.7], [0.5, 2.8], [0.6, 2.9], [0.3, 3.9], [0.4, 4], [0, 5.2]], YELLOW, 10);
  for (let i = 0; i < 8; i++) { const [x, , z] = at(5.7, ((i + 0.5) * TAU) / 8, px, pz); turned(x, 1, z, [[0.09, 0], [0.09, 2.6], [0.24, 2.9], [0, 3.5]], YELLOW, 5); }
  moving.push({ at: [px, 1, pz], draw: M => { for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8, h = 1.5 + (i % 3) * 0.5, p = at(3.9, a, 0, 0, h); M.beam([0, 1.6, 0], p, 0.18, BLUE), M.turned(p[0], h - 0.35, p[2], [[0.2, 0], [0.62, 0.3], [0.6, 0.7], [0.3, 0.8]], [YELLOW, RED, BLUE, GREEN[0]][i % 4], 8); } }, move: (m, t) => (m.rotation.y = -t / 2) });
  // cups under a striped parasol
  turned(cx, 0, cz, [[4, 0], [4, 0.4], [0, 0.42]], cols('#c9b08a', '#b89c76'), 20), turned(cx, 0.4, cz, [[0.16, 0], [0.16, 3]], GOLD, 6), turned(cx, 3, cz, [[3.3, 0], [3.3, -0.35]], TRIM, 16), turned(cx, 3, cz, [[3.3, 0], [0.2, 1.3], [0, 1.9]], [ORANGE, CREAM], 16);
  moving.push({ at: [cx, 0.42, cz], draw: M => { for (let i = 0; i < 6; i++) { const [x, , z] = at(2.75, (i * TAU) / 6); M.turned(x, 0, z, [[0.8, 0], [0.85, 0.08], [0.4, 0.14], [0.55, 0.25], [0.8, 0.75], [0.7, 0.75], [0.5, 0.3]], [PINK, BLUE, YELLOW][i % 3], 10); } }, move: (m, t) => (m.rotation.y = t) });
  // coloured arms round a bright spire
  turned(gx, 0, gz, [[7.2, 0], [7.2, 0.7], [0, 0.72]], cols('#4b4e58', '#5a5d68'), 26);
  for (let i = 0; i < 26; i++) { const [a, b] = [at(7.24, (i * TAU) / 26, gx, gz), at(7.24, ((i + 1) * TAU) / 26, gx, gz)]; pic([b[0], 0, b[2]], [a[0], 0, a[2]], [a[0], 0.8, a[2]], [b[0], 0.8, b[2]], 'board', undefined, 0.5); }
  moving.push({ at: [gx, 0.7, gz], draw: M => { M.turned(0, 0.3, 0, [[1.7, 0], [1.2, 1.7], [0.6, 2.4], [0.8, 2.6], [0.3, 3.6], [0, 4.6]], [YELLOW, ORANGE, RED], 12); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12, c = [ORANGE, GREEN[0], YELLOW, BLUE, RED][i % 5], y = i % 2 ? 1.1 : 0.75; M.beam(at(0.9, a, 0, 0, 2.3), at(5.2, a, 0, 0, y + 0.2), 0.3, c), M.turned(...at(5.6, a, 0, 0, y - 0.45), [[0.45, 0], [0.75, 0.3], [0.6, 0.85], [0.1, 0.9]], c, 8); } }, move: (m, t) => (m.rotation.y = t / 1.7) });
  // the twist: a yellow and red tent over cars
  turned(tx, 0, tz, [[8.4, 0], [8.4, 0.5], [0, 0.52]], cols('#8e2b2a', '#7c2424'), 24);
  for (let i = 0; i < 12; i++) { const [x, , z] = at(8, (i * TAU) / 12, tx, tz); box(x - 0.09, x + 0.09, 0.5, 3.2, z - 0.09, z + 0.09, i % 2 ? YELLOW : RED); }
  turned(tx, 3.2, tz, [[8.6, 0], [8.6, -0.55]], [YELLOW, RED], 24), turned(tx, 3.2, tz, [[8.6, 0], [4.5, 1.1], [0.8, 1.9], [0, 2.5]], [CREAM, col('#c0503c')], 24);
  moving.push({ at: [tx, 0.5, tz], draw: M => { M.turned(0, 0, 0, [[0.5, 0], [0.4, 2.6]], YELLOW, 8); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12, r = i % 2 ? 6 : 3.7; M.beam([0, 1.8, 0], at(r, a, 0, 0, 0.9), 0.14, STEEL), M.turned(...at(r, a, 0, 0, 0.1), [[0.4, 0], [0.8, 0.2], [0.75, 0.8]], i % 2 ? RED : BLUE, 8); } }, move: (m, t) => (m.rotation.y = -t / 1.4) });
  // the waltzer: painted walls with stars
  turned(wx, 0, wz, [[7.7, 0], [7.7, 0.6], [0, 0.62]], NAVY, 20);
  for (let i = 0; i < 18; i++) { const a = at(7.72, (i * TAU) / 18, wx, wz), b = at(7.72, ((i + 1) * TAU) / 18, wx, wz); if (i > 1 && i % 9 < 5) pic([b[0], 0.1, b[2]], [a[0], 0.1, a[2]], [a[0], 3, a[2]], [b[0], 3, b[2]], 'stars', undefined, 0.5), pic([a[0], 0.1, a[2]], [b[0], 0.1, b[2]], [b[0], 3, b[2]], [a[0], 3, a[2]], 'stars', col('#8088a8'), 0.5); pic([b[0], 3, b[2]], [a[0], 3, a[2]], [a[0], 4.1, a[2]], [b[0], 4.1, b[2]], 'board', undefined, 0.7), beam([a[0], 0, a[2]], [a[0], 3.2, a[2]], 0.16, GOLD); }
  turned(wx, 4, wz, [[7.8, 0], [4, 0.9], [1, 1.3], [0, 1.4]], [NAVY, col('#3a3f77')], 18);
  // for small children: pink and purple towers and flowers inside a white fence
  turned(kx, 0, kz, [[3.6, 0], [3.6, 0.35], [0, 0.36]], cols('#7ab87a', '#69a769'), 16), turned(kx, 0.3, kz, [[1, 0], [0.9, 2.6], [1.3, 2.7], [0.1, 4.8]], [PURPLE, PURPLE, col('#4e3a80')], 8);
  moving.push({ at: [kx, 0.36, kz], draw: M => { for (let i = 0; i < 6; i++) { const p = at(2.6, (i * TAU) / 6); M.beam([0, 1.9, 0], [p[0], 2.2, p[2]], 0.12, GREEN[0]), M.beam([p[0], 2.2, p[2]], [p[0], 0.7, p[2]], 0.07, GREEN[0]), M.turned(p[0], 2.1, p[2], [[0, 0], [0.55, 0.12], [0.2, 0.3], [0, 0.35]], i % 2 ? PINK : RED, 8), M.turned(p[0], 0.2, p[2], [[0.3, 0], [0.55, 0.3], [0.5, 0.7]], i % 2 ? PURPLE : PINK, 8); } }, move: (m, t) => (m.rotation.y = t / 1.6) });
  for (let i = 0; i < 14; i++) { const a = at(4.5, (i * TAU) / 14, kx, kz), b = at(4.5, ((i + 1) * TAU) / 14, kx, kz); if (i !== 5) strip([a[0], a[2]], [b[0], b[2]], 0.05, 0.95, 'rail', 2.05, TRIM); }

  // ---- small halls on the wide deck
  { // glass walls under a green and yellow edge
    const [a, b, c, d] = BOX.play;
    box(c, d, 0, 0.9, a, b, WHITE), box(c + 0.1, d - 0.1, 0.9, 3.4, a + 0.1, b - 0.1, col('#8fa6ae')), box(c - 0.6, d + 0.6, 4.2, 4.35, a - 0.6, b + 0.6, TRIM), box(c - 0.5, d + 0.5, 3.4, 4.2, a - 0.5, b + 0.5, GREEN[0]);
    for (let i = 0; i <= 5; i++) { const x = c + ((d - c) * i) / 5, z = a + ((b - a) * i) / 5; for (const e of [a, b]) box(x - 0.1, x + 0.1, 0.9, 3.4, e - 0.1, e + 0.1, WHITE); for (const e of [c, d]) box(e - 0.1, e + 0.1, 0.9, 3.4, z - 0.1, z + 0.1, WHITE); }
    around(c - 0.65, d + 0.65, a - 0.65, b + 0.65, 3.3, 4.7, 'scallop', 5.5);
  }
  for (const k of ['hutEast', 'hutWest', 'hutMid']) { const [a, b, c, d] = BOX[k]; walls(c, d, a, b, 2.9, 2.6), hip(c - 0.5, d + 0.5, a - 0.5, b + 0.5, 2.95, 5.1, (d - c) / 2 + 0.2, (b - a) / 2 - 0.6), panesX(c + 0.4, d - 0.4, a, b, 1, 2.2, 1.5), pic([d - 0.4, 2.25, a - 0.08], [c + 0.4, 2.25, a - 0.08], [c + 0.4, 2.9, a - 0.08], [d - 0.4, 2.9, a - 0.08], k === 'hutEast' ? 'sweets' : k === 'hutWest' ? 'ice' : 'coffee'); }
  { const [a, b, c, d] = BOX.gable; walls(c, d, a, b, 2.7, 1.8), hip(c - 0.3, d + 0.3, a - 0.3, b + 0.3, 2.75, 3.7, 1.9, 2, [YELLOW, RED]); }
  { // a big blue slide full of air
    const [a, b, c, d] = BOX.slide, b2 = col('#2f7dc0');
    box(c, c + 3, 0, 4.6, a, b, b2), turned(c + 1.2, 4.6, a + 0.7, [[0.75, 0], [0.75, 0.7], [0, 1.2]], BLUE, 8), turned(c + 1.2, 4.6, b - 0.7, [[0.75, 0], [0.75, 0.7], [0, 1.2]], BLUE, 8);
    for (let i = 0; i < 5; i++) { const p = a + ((b - a) * i) / 5, q = a + ((b - a) * (i + 1)) / 5; quad([c + 3, 4, q], [c + 3, 4, p], [d, 0.5, p], [d, 0.5, q], i % 2 ? ORANGE : b2); }
    for (const z of [a, b]) S.tri([c + 3, 0, z], [d, 0, z], [c + 3, 4.6, z], b2), beam([c + 3, 4.4, z], [d, 0.8, z], 0.6, BLUE);
  }
}
