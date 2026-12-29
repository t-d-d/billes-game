// The buildings of Preston Park, each drawn by hand on the outline that the map has: the clock tower, both cafés, the pavilions, the
// grandstand, Preston Manor and the old church. Made by looking at photographs, which are not used as pictures here. Heights are estimates.
import { col, cols, mix } from './paint.js';
import { ARCH, BARS, BOARD, BRICK, CLOCK, CRAZY, DOOR, FLINT, IVY, PANES, PLAIN, SASH, SLATE, TILE, TRACERY, WHITE } from './prestonkit.js';
import { ROUND, TOWER } from './prestondata.js';

const RED = col('#a87260'), TERRA = col('#c49a82'), RENDER = col('#efece2'), STONE = col('#cfc6b2'), GREY_SLATE = col('#7a7f86'), RED_TILE = col('#a87560'), OLD_TILE = col('#96705f'), LEAD = col('#8b9094'), DARK = col('#2a2c2e'), OAK = col('#6b4a34'), ORANGE = col('#b5492c'), MOSS = cols('#6f7f45', '#64753f', '#5c6c3a'), CREAM = col('#f2efe6'), FLINTY = col('#b4b1a8'), POT = col('#b0643f'), CHIMNEY = col('#94694f'), GREEN = col('#2f6e5b'), COPPER = col('#7fae9c'), TIMBER = col('#8a7359'), BROWN = col('#6d4a32'), GOLD = col('#c9a24a'), LEAF = cols('#5b7a3a', '#6d8a45', '#4f6f35', '#8a7a3a'), LEANTO = col('#6f9a86');

export function* houses(K, C, letters) {
  const H = C.parkland.hand;
  { // ---- the clock tower: red brick and terracotta, on an eight-sided foot of steps
    const [x, z] = TOWER, F = K.frame([x, z], [x + 0.955, z - 0.296]), y0 = 0;
    F.turned(0, 0, -0.6, [[5.1, 0], [5.1, 0.85], [4.55, 0.85], [4.55, 1.1], [4, 1.1], [4, 1.35], [0, 1.36]], STONE, 8, PLAIN, 0.3927);
    const sq = (r, h0, h1, cell, c, k) => F.block(-r, r, -r, r, h0 + y0, h1 + y0, cell, c, k), belt = (r, h, high, c = TERRA) => sq(r, h, h + high, PLAIN, c);
    let w = sq(2.05, 0.7, 5.6, BRICK, RED);
    for (const q of w) q.pic(TRACERY, 2.05, 1.5, 1.5, 3, TERRA), q.pic(ARCH, 2.05, 4.55, 3, 0.8, TERRA, { out: 0.06 });
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { // corners like small towers, with points
      F.turned(a * 2.05, b * 2.05, 0.7, [[0.55, 0], [0.55, 0.6], [0.44, 0.7], [0.44, 5.2], [0.56, 5.35], [0.56, 5.7], [0.3, 6.1], [0, 7.3]], TERRA, 8);
      F.turned(a * 1.7, b * 1.7, 6, [[0.34, 0], [0.34, 6.2], [0.44, 6.35], [0.44, 6.7], [0.24, 7], [0, 8.3]], RED, 8, BRICK);
    }
    belt(2.4, 5.6, 0.45), belt(2.15, 6.05, 0.25);
    w = sq(1.7, 6.3, 9.3, BRICK, RED);
    for (const q of w) q.pic(ARCH, 1.7, 6.6, 2.3, 2.4, TERRA, { out: 0.06 });
    belt(1.95, 9.3, 0.35);
    w = sq(1.72, 9.65, 12.4, BRICK, RED);
    for (const q of w) q.pic(CLOCK, 1.72, 9.85, 2.35, 2.35, WHITE, { out: 0.07 });
    belt(2.1, 12.4, 0.4), belt(1.8, 12.8, 0.25);
    F.turned(0, 0, 13, [[1.25, 0], [1.25, 0.3], [1.05, 0.35], [1.05, 1.9], [1.3, 2], [1.3, 2.25]], TERRA, 8, BRICK), F.turned(0, 0, 15.2, [[1.3, 0], [1.15, 0.5], [0.7, 1.15], [0.2, 1.6], [0.09, 2.2], [0.06, 3.4], [0, 3.5]], COPPER, 8);
    for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.3927, W = F.wall([Math.sin(a - 0.3) * 1.08, Math.cos(a - 0.3) * 1.08], [Math.sin(a + 0.3) * 1.08, Math.cos(a + 0.3) * 1.08]); W.at = (s, h, o = 0) => { const t = s / W.l, r = 1.07 + o; return [Math.sin(a + 0.32 - t * 0.64) * r, Math.cos(a + 0.32 - t * 0.64) * r, h]; }; }
    F.block(-0.45, 0.45, -0.025, 0.025, 18, 18.35, PLAIN, GOLD);
  }
  yield;
  if (H.cafe) { // ---- the Chalet: a wide red roof with a gable on each side, and glass verandas under it
    const F = K.frame([658.6, -1096.8], [676, -1103.8]), L = 18.75, D = 18.9;
    for (const q of F.block(1.2, L - 1.2, 1.2, D - 1.2, -0.5, 2.7, PLAIN, CREAM)) q.row(PANES, 6, 0.35, 2.3, 2.1), q.fill(BRICK, RED, -0.5, 0.35, 0, q.l, 0.02);
    F.roof(0.6, L - 0.6, 0.6, D - 0.6, 2.75, 1.7, { in0: 9, in1: 9, over: 0.6, cell: TILE, color: RED_TILE, edge: CREAM });
    F.block(3.6, L - 3.6, 3.6, D - 3.6, 2.6, 4.5, PLAIN, CREAM).forEach(q => q.row(PANES, 4, 3.6, 1.6, 0.75));
    F.roof(3.2, L - 3.2, 3.2, D - 3.2, 4.5, 4.1, { in0: 4.6, in1: 4.6, over: 0.7, cell: TILE, color: RED_TILE, edge: CREAM });
    for (const [a, b, c, d] of [[7, 11.8, 0.4, 7], [7, 11.8, D - 7, D - 0.4]]) { // gables to the front and to the back, with dark timber
      const v = c < 1 ? c : d, s = c < 1 ? -1 : 1, m = (a + b) / 2;
      F.face(PLAIN, [[a, v, 2.4], [b, v, 2.4], [b, v, 3.9], [m, v, 6.1], [a, v, 3.9]], [0, s], CREAM), F.wall(s < 0 ? [a, v] : [b, v], s < 0 ? [b, v] : [a, v]).pic(PANES, 2.4, 2.9, 2, 1.2);
      for (const u of [a, m, b]) F.block(u - 0.07, u + 0.07, v - 0.05, v + 0.05, 2.4, u === m ? 6 : 3.9, PLAIN, BROWN);
      const o = v + s * 0.5, e = s < 0 ? d : c; for (const t of [-1, 1]) F.face(TILE, [[m + t * 2.9, o, 3.5], [m + t * 2.9, e, 3.5], [m, e, 6.25], [m, o, 6.25]], null, RED_TILE);
    }
    F.chimney(6, 9.5, 6, 9.6, 0.9, 0.7, RED, 2, POT);
  }
  if (H.octagon) { // the small one on the lawn: white boards under a wide cone of tiles, with a rail round it
    const F = K.frame([763.8, -933.4], [765, -933.4]);
    F.turned(0, 0, -0.5, [[5.4, 0], [5.4, 0.75], [0, 0.76]], STONE, 8, PLAIN, 0.3927), F.turned(0, 0, 0.2, [[3.7, 0], [3.7, 2.8]], CREAM, 8, BOARD, 0.3927), F.turned(0, 0, 2.7, [[5.9, 0], [3.5, 1.3], [0.4, 3.3], [0.35, 3.7], [0, 4.4]], OLD_TILE, 8, TILE, 0.3927), F.turned(0, 0, 2.66, [[0, 0.02], [5.85, 0]], CREAM, 8, PLAIN, 0.3927);
    for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.3927, p = [Math.sin(a) * 5.1, Math.cos(a) * 5.1], b = a + 0.7854, q = [Math.sin(b) * 5.1, Math.cos(b) * 5.1]; F.block(p[0] - 0.08, p[0] + 0.08, p[1] - 0.08, p[1] + 0.08, 0.2, 2.8, PLAIN, CREAM); const m = [(p[0] + q[0]) * 0.355, (p[1] + q[1]) * 0.355], W = F.wall([m[0] * 1 + Math.cos(a + 0.39) * 0.9, m[1] - Math.sin(a + 0.39) * 0.9], [m[0] - Math.cos(a + 0.39) * 0.9, m[1] + Math.sin(a + 0.39) * 0.9]); (i % 4 ? W.pic(PANES, W.l / 2, 1.1, 1.5, 1.4, WHITE, { out: -0.02 }) : W.pic(DOOR, W.l / 2, 0.25, 1.5, 2.2, GREEN, { out: -0.02 })); }
  }
  yield;
  if (H.bowls) { // ---- the Old Bowls Pavilion: brick, a grey roof, a gable over the red doors
    const F = K.frame([910.8, -866.6], [923.8, -855.6]), L = F.l, D = 6.8; // v runs to the south-west
    const G = K.frame([928.2, -861], [915.2, -871.8]), w = G.block(0, 17, 0, 6.6, -0.8, 3.1, BRICK, RED);
    for (const q of w) q.band(-0.2, 0.1, STONE);
    for (const s of [0, 2]) w[s].pic(DOOR, 8.5, 0.15, 2.4, 2.4, ORANGE), w[s].row(PANES, 2, 0.95, 1.9, 1.6, WHITE, { to: 6.6, sill: STONE }), w[s].row(PANES, 2, 0.95, 1.9, 1.6, WHITE, { from: 10.4, sill: STONE });
    G.roof(0, 17, 0, 6.6, 3.1, 2.9, { color: GREY_SLATE, edge: CREAM, wall: [BRICK, RED] });
    for (const s of [-1, 1]) { const v = s < 0 ? -0.6 : 7.2; G.face(PLAIN, [[6.4, v, 2.9], [10.6, v, 2.9], [8.5, v, 5.2]], [0, s], CREAM); for (const t of [-1, 1]) G.face(SLATE, [[8.5 + t * 2.5, v + s * 0.3, 2.65], [8.5 + t * 2.5, 3.3, 2.65], [8.5, 3.3, 5.35], [8.5, v + s * 0.3, 5.35]], null, GREY_SLATE); for (const u of [6.5, 10.5]) G.block(u - 0.1, u + 0.1, v - 0.1, v + 0.1, 0, 2.9, PLAIN, CREAM); for (let i = 0; i < 3; i++) G.block(6.6 - i * 0.2, 10.4 + i * 0.2, Math.min(v, v + s * (0.4 + i * 0.35)), Math.max(v, v + s * (0.4 + i * 0.35)), -0.8, 0.12 - i * 0.16, BRICK, RED, 0.9); }
    G.turned(8.5, 3.3, 5.9, [[0.5, 0], [0.5, 0.7], [0.7, 0.75], [0, 1.7]], CREAM, 4, PLAIN, 0.785);
  }
  if (H.whoops) { // the long low one with its grey hipped roof
    const F = K.frame([905.8, -775.8], [919.6, -763.4]), L = F.l, D = 9.4, w = F.block(1, L - 1, 1.4, D - 1.4, -0.7, 2.8, PLAIN, CREAM);
    for (const s of [0, 2]) w[s].pic(DOOR, w[s].l / 2, 0.05, 2, 2.3, GREEN), w[s].row(PANES, 3, 0.8, 1.7, 1.6, WHITE, { to: w[s].l / 2 - 1.4 }), w[s].row(PANES, 3, 0.8, 1.7, 1.6, WHITE, { from: w[s].l / 2 + 1.4 });
    for (const s of [1, 3]) w[s].row(PANES, 2, 0.8, 1.6, 1.6);
    F.roof(0.4, L - 0.4, 0.4, D - 0.4, 2.8, 3.1, { in0: 4.6, in1: 4.6, over: 0.4, color: GREY_SLATE, edge: CREAM });
    for (let i = 0; i <= 6; i++) for (const v of [0.5, D - 0.5]) F.block(0.6 + (i * (L - 1.2)) / 6 - 0.07, 0.6 + (i * (L - 1.2)) / 6 + 0.07, v - 0.07, v + 0.07, -0.7, 2.7, PLAIN, CREAM);
    if (letters) label(F, letters, 'Whoopsadaisy', w[2], w[2].l / 2, 2.45, 0.28, DARK);
  }
  if (H.toilets) { const F = K.frame([935, -767.2], [939, -761.2]); F.block(0, 7.2, 0, 7.3, -0.6, 2.8, BRICK, RED).forEach(q => (q.band(2.6, 2.95, CREAM, 0.15), q.pic(DOOR, 1.6, 0, 0.95, 2.05, GREEN), q.row(PANES, 2, 1.7, 0.9, 0.6, WHITE, { from: 3 }))); }
  yield;
  if (H.rotunda) { // ---- the Rotunda café: low and white, with a round hall under three rings of mossy roof
    const pens = K.at(941, -744), F = K.frame([941.2, -744.4], [942.2, -744.4], K.fl(941, -744), pens);
    const wing = [[931, -748.6], [932, -753.4], [933.8, -754.8], [940.2, -753.2], [952.6, -750.4], [953.4, -748.6], [952.6, -744], [949.2, -744.6], [934, -744.8], [934.6, -747.8]].map(([x, z]) => [x - 941.2, z + 744.4]);
    const cx = 0.4, cz = -5; wing.forEach((a, i) => { const b = wing[(i + 1) % wing.length], out = (b[1] - a[1]) * ((a[0] + b[0]) / 2 - cx) - (b[0] - a[0]) * ((a[1] + b[1]) / 2 - cz) > 0, W = out ? F.wall(a, b) : F.wall(b, a); W.fill(PLAIN, CREAM, -0.6, 3.1), W.band(2.95, 3.25, CREAM, 0.25); if (W.l > 3) W.row(SASH, Math.round(W.l / 3), 1.1, 1.3, 1.25, WHITE); });
    F.face(PLAIN, wing.map(v => [...v, 3.2]), null, LEAD);
    F.turned(0, 0, -0.6, [[6.7, 0], [6.7, 3.6]], CREAM, 24);
    for (const [i, [r0, r1, h, up]] of [[7.9, 5.6, 3, 0.75], [5.9, 3.5, 4.05, 0.7], [3.8, 0.9, 5, 0.75]].entries()) F.turned(0, 0, h, [[r0, 0], [r0, 0.28]], CREAM, 28), F.turned(0, 0, h + 0.28, [[r0, 0], [r1, up]], MOSS[i], 28), F.turned(0, 0, h + 0.02, [[r1 * 0.9, 0], [r0, 0]], CREAM, 28), i && F.turned(0, 0, h - 0.4, [[r0 - 0.35, 0], [r0 - 0.35, 0.42]], CREAM, 28);
    F.turned(0, 0, 6, [[0.95, 0], [0.95, 0.35], [0, 0.6]], LEAD, 14);
    for (let i = 0; i < 9; i++) { // brown glass doors all round the south side
      const a = -1.45 + i * 0.36, p = t => [Math.sin(t) * 6.72, Math.cos(t) * 6.72], W = F.wall(p(a + 0.17), p(a - 0.17)); if (F.N(...W.n)[2] < -2) continue; W.pic(PANES, W.l / 2, 0.02, 2.1, 2.35, i % 2 ? WHITE : col('#e6d9c8'), { out: 0.12 }), W.band(2.38, 2.5, BROWN, 0.14, 0.05, W.l - 0.05); for (const s of [0.1, W.l / 2, W.l - 0.1]) W.fill(PLAIN, BROWN, 0, 2.4, s - 0.05, s + 0.05, 0.15);
    }
    if (letters) { const a = 1.75, p = t => [Math.sin(t) * 6.72, Math.cos(t) * 6.72], W = F.wall(p(a + 0.26), p(a - 0.26)); W.fill(PLAIN, DARK, 2.05, 2.75, 0.2, W.l - 0.2, 0.16), label(F, letters, 'Rotunda Cafe', { ...W, at: (s, h, o) => W.at(s, h, o + 0.16) }, W.l / 2, 2.4, 0.3, CREAM); }
    // round stone columns with beams on them, in a ring round the paved spot
    const [rx, rz] = ROUND, R = 8.4, spots = [];
    for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.28319, x = rx + Math.sin(a) * R, z = rz + Math.cos(a) * R; spots.push(C.parkland.columns.some(q => Math.hypot(q[0] - x, q[1] - z) < 0.2) ? [x, z] : null); }
    spots.forEach((p, i) => { if (!p) return; const y = K.fl(...p), q = spots[(i + 1) % 20], { S } = K.at(...p); K.turned(S, p[0], y - 0.2, p[1], [[0.3, 0], [0.3, 0.35], [0.22, 0.4], [0.2, 2.5], [0.29, 2.6], [0.29, 2.75]], STONE, 9); if (q) K.beam(S, [p[0], y + 2.52, p[1]], [q[0], K.fl(...q) + 2.52, q[1]], 0.2, 0.24, STONE); K.beam(S, [rx + ((p[0] - rx) * 7.4) / R, y + 2.76, rz + ((p[1] - rz) * 7.4) / R], [rx + ((p[0] - rx) * 9.4) / R, y + 2.76, rz + ((p[1] - rz) * 9.4) / R], 0.12, 0.16, TIMBER); });
  }
  yield;
  if (H.manor) { // ---- Preston Manor: a tall white middle between two lower ends, all under grey roofs with big chimneys
    const F = K.frame([467.8, -1266.2], [486.2, -1270.4], K.fl(485, -1275)), win = (W, n, h, w, hh, o = {}) => W.row(SASH, n, h, w, hh, WHITE, { sill: RENDER, ...o });
    // the middle: two floors and a third in the roof
    let w = F.block(0, 35, -12, 0, -1, 7.4, PLAIN, RENDER);
    win(w[2], 9, 0.9, 1.25, 2.1, { from: 0.6, to: 34.4 }), win(w[2], 9, 4.4, 1.2, 1.75, { from: 0.6, to: 34.4 }), win(w[0], 8, 4.4, 1.2, 1.7), win(w[0], 8, 1, 1.2, 1.9);
    for (const q of w) q.band(3.55, 3.8, RENDER, 0.08), q.band(7.1, 7.5, RENDER, 0.25);
    F.roof(0, 17, -12, 0, 7.4, 3.4, { in0: 5, in1: 0.01, over: 0.3, color: GREY_SLATE }), F.roof(17, 35, -12, 0, 7.4, 3.4, { in0: 0.01, in1: 5, over: 0.3, color: GREY_SLATE });
    // the front in the south stands forward and is higher
    w = F.block(18.9, 35, -9, 1.1, -1, 8.9, PLAIN, RENDER);
    win(w[2], 5, 0.9, 1.3, 2.2, { from: 0.5, to: 15.6 }), win(w[2], 5, 4.6, 1.3, 1.8, { from: 0.5, to: 15.6 }), win(w[1], 2, 4.6, 1.2, 1.8), win(w[1], 2, 1, 1.2, 2);
    w[2].band(3.7, 3.95, RENDER, 0.1), w[2].band(8.5, 9, RENDER, 0.3);
    F.roof(18.9, 35, -9, 1.1, 8.9, 2.9, { in0: 4.5, in1: 4.5, over: 0.35, color: GREY_SLATE });
    for (const u of [4, 9, 14]) for (const s of [-1, 1]) { const v = s > 0 ? -2.6 : -9.4; F.block(u - 0.75, u + 0.75, Math.min(v, v - s * 2.4), Math.max(v, v - s * 2.4), 7.6, 9.6, PLAIN, RENDER)[s > 0 ? 2 : 0].pic(SASH, 0.75, 8.2, 1, 1.2); F.face(PLAIN, [[u - 0.95, v + s * 0.15, 9.62], [u + 0.95, v + s * 0.15, 9.62], [u + 0.95, v - s * 2.6, 9.7], [u - 0.95, v - s * 2.6, 9.7]], null, LEAD); }
    // both ends, lower
    w = F.block(35, 46, -11.4, -1.4, -1, 6.1, PLAIN, RENDER), win(w[2], 3, 0.9, 1.2, 2, { from: 4.6, to: 10.8 }), win(w[2], 3, 3.9, 1.1, 1.4, { from: 4.6, to: 10.8 }), win(w[1], 3, 0.9, 1.2, 2), win(w[1], 3, 3.9, 1.1, 1.4), win(w[0], 3, 1, 1.2, 1.9);
    F.roof(35, 46, -11.4, -1.4, 6.1, 2.7, { in1: 4.5, color: GREY_SLATE, wall: [PLAIN, RENDER] });
    w = F.block(-10.9, 0, -10.6, -2, -1, 6.1, PLAIN, RENDER), win(w[0], 3, 0.9, 1.2, 1.9), win(w[2], 3, 0.9, 1.2, 1.9), win(w[2], 3, 3.9, 1.1, 1.4), win(w[3], 3, 0.9, 1.2, 1.9), win(w[3], 3, 3.9, 1.1, 1.4);
    F.roof(-10.9, 0, -10.6, -2, 6.1, 2.5, { in0: 4, color: GREY_SLATE, wall: [PLAIN, RENDER] });
    // the long glazed room along the north side under a green roof, and what stands behind it
    w = F.block(-2.9, 8.8, -17.9, -12, -1, 5.6, PLAIN, RENDER), win(w[0], 4, 3.4, 1.1, 1.5), w[0].row(PANES, 5, 0.6, 2, 2), win(w[3], 2, 1, 1.2, 1.8);
    F.roof(-2.9, 8.8, -17.9, -12, 5.6, 2, { in0: 3, in1: 3, color: GREY_SLATE });
    w = F.block(8.8, 43.6, -15.2, -12, -1, 2.9, PLAIN, RENDER), w[0].row(PANES, 13, 0.75, 2.45, 2), F.face(PLAIN, [[8.6, -15.6, 2.85], [43.9, -15.6, 2.85], [43.9, -12, 4.1], [8.6, -12, 4.1]], null, LEANTO);
    // the porch with its steps to the lawn, and iron steps beside it
    F.block(24.6, 29.4, 1.1, 3.6, -1, 0.3, PLAIN, STONE); for (const u of [25, 26.2, 27.8, 29]) F.turned(u, 3.2, 0.3, [[0.17, 0], [0.17, 0.15], [0.13, 0.2], [0.11, 2.75], [0.18, 2.85], [0.18, 3]], CREAM, 10); F.block(24.6, 29.4, 1.1, 3.6, 3.25, 3.75, PLAIN, RENDER), F.wall([29, 1.1], [25, 1.1]).pic(DOOR, 2, 0.3, 1.5, 2.6, GREEN); for (let i = 0; i < 4; i++) F.block(25.2 - i * 0.2, 28.8 + i * 0.2, 3.6 + i * 0.36, 3.96 + i * 0.36, -1, 0.14 - i * 0.16, PLAIN, STONE);
    for (const [u, v, h, l, n] of [[2.5, -6, 9.4, 1.9, 4], [11, -6, 10.4, 2.2, 5], [17.6, -6.3, 10.2, 2, 4], [25.2, -4, 11.2, 2.3, 5], [31.4, -4, 11.2, 2, 4], [40, -6.4, 8, 1.7, 3], [-5.6, -6.3, 7.8, 1.5, 3], [3, -15, 7, 1.4, 3]]) F.chimney(u, v, h - 1.6, h + 2.1, l, 0.8, CHIMNEY, n, POT);
  }
  yield;
  if (H.church) { // ---- the old church of St Peter: flint, with stone at the corners, and a small tower in the west
    const F = K.frame([524.8, -1263.2], [541.2, -1267], K.fl(535, -1260)), lancet = (W, s, h, w = 0.8, hh = 2) => W.pic(TRACERY, s, h, w, hh), quoin = (u, v, h0, h1) => F.block(u - 0.22, u + 0.22, v - 0.22, v + 0.22, h0, h1, PLAIN, STONE);
    let w = F.block(0, 16.9, 0.2, 10.2, -1, 5.2, FLINT, FLINTY); // nave
    for (const s of [2.6, 7, 11.4, 15]) lancet(w[0], s, 1.7, 0.9, 2.4), s !== 11.4 && lancet(w[2], s, 1.7, 0.9, 2.4);
    F.roof(0, 16.9, 0.2, 10.2, 5.2, 5, { cell: TILE, color: OLD_TILE, wall: [FLINT, FLINTY], over: 0.25 });
    w = F.block(16.9, 24.9, 1.8, 8, -1, 4.1, FLINT, FLINTY), lancet(w[1], 3.1, 1.6, 1.9, 3), lancet(w[0], 2.4, 1.6), lancet(w[0], 5.6, 1.6), lancet(w[2], 2.4, 1.6), lancet(w[2], 5.6, 1.6); // chancel
    F.roof(16.9, 24.9, 1.8, 8, 4.1, 3.6, { cell: TILE, color: OLD_TILE, wall: [FLINT, FLINTY], over: 0.25 });
    w = F.block(-3.6, 0.9, 2.95, 7.95, -1, 10.8, FLINT, FLINTY); // tower
    for (const q of w) lancet(q, q.l / 2, 7.9, 0.85, 1.7), q.band(6.7, 6.9, STONE, 0.08), q.band(10.6, 10.95, STONE, 0.15), q.band(-0.4, 0.3, STONE, 0.12);
    lancet(w[3], 2.5, 2.8, 1.2, 2.6), F.turned(-1.35, 5.45, 10.9, [[3.75, 0], [0.12, 3.3], [0.05, 3.4], [0.05, 4.5], [0, 4.5]], OLD_TILE, 4, TILE, 0.785);
    F.block(-1.38, -1.32, 5.1, 5.8, 14.9, 15.1, PLAIN, GOLD);
    w = F.block(4.2, 8.1, 10.2, 13, -1, 2.6, FLINT, FLINTY), w[2].pic(DOOR, 1.95, -0.1, 1.5, 2.3, OAK), G(F); // porch
    function G(f) { const m = 6.15; for (const t of [-1, 1]) f.face(TILE, [[m + t * 2.25, 13.2, 2.4], [m + t * 2.25, 10, 2.4], [m, 10, 4.7], [m, 13.2, 4.7]], null, OLD_TILE); f.face(FLINT, [[4.2, 13, 2.5], [8.1, 13, 2.5], [m, 13, 4.5]], [0, 1], FLINTY); }
    for (const [u, v, h] of [[0, 0.2, 5.2], [16.9, 0.2, 5.2], [16.9, 10.2, 5.2], [0, 10.2, 5.2], [24.9, 1.8, 4.1], [24.9, 8, 4.1], [-3.6, 2.95, 10.6], [-3.6, 7.95, 10.6], [0.9, 2.95, 10.6], [0.9, 7.95, 10.6]]) quoin(u, v, -1, h);
    for (const u of [5, 9.6, 13.2]) F.block(u - 0.3, u + 0.3, -0.7, 0.2, -1, 2.9, FLINT, FLINTY), F.block(u - 0.32, u + 0.32, -0.75, 0.2, 2.9, 3.05, PLAIN, STONE);
  }
  yield;
  if (H.stand) { // ---- the grandstand by the track: a long white back with windows, and rows of seats towards the track
    const F = K.frame([614.4, -1322], [629, -1277], K.fl(616, -1300)), L = F.l, w = F.block(0, L, -0.1, 5.7, -1.4, 0.3, PLAIN, RENDER), hi = 4.4, y = u => K.fl(...[0, 2].map(i => F.V(u, 0, 0)[i])) - F.y;
    // in lengths, because the ground falls towards the south
    const n = 6;
    for (let i = 0; i < n; i++) {
      const a = (i * L) / n, b = ((i + 1) * L) / n, h = y((a + b) / 2), W = F.wall([b, 5.7], [a, 5.7]);
      W.fill(PLAIN, RENDER, -2, h + hi).row(SASH, 4, h + 1.4, 1.1, 1.1).band(h + hi - 0.25, h + hi, LEAD, 0.08), i % 3 === 1 && W.pic(DOOR, 1, h - 0.1, 1.1, 2.1, GREEN, { out: 0.05 });
      for (let k = 0; k < 6; k++) F.block(a, b, k * 0.92, k === 5 ? 5.7 : 5.6, h - 1, h + 0.55 + k * 0.72, PLAIN, k % 2 ? CREAM : STONE), k && k < 5 && F.block(a + 0.3, b - 0.3, k * 0.92 + 0.1, k * 0.92 + 0.45, h + 0.6 + k * 0.72, h + 0.68 + k * 0.72, BOARD, GREEN);
      const p = F.V(a, 5.6, 0), q = F.V(b, 5.6, 0), o = F.V(a, 0.05, 0), r = F.V(b, 0.05, 0); K.sheer(F.near, BARS, [p[0], p[2]], [q[0], q[2]], F.y + h + hi, F.y + h + hi, 1.05, GREEN), K.sheer(F.near, BARS, [o[0], o[2]], [r[0], r[2]], F.y + h + 0.55, F.y + h + 0.55, 0.9, GREEN);
    }
    for (const q of [F.wall([L, -0.1], [L, 5.7]), F.wall([0, 5.7], [0, -0.1])]) q.fill(PLAIN, RENDER, -2, hi - 0.8 + y(q.n[0] > 0 ? L - 2 : 2));
  }
  if (H.cricket) { const F = K.frame([607.8, -1400.4], [599.2, -1387.4], K.fl(601, -1395)), w = F.block(0, F.l, 0, 5.5, -1, 3, BRICK, RED); w[0].row(PANES, 4, 0.8, 1.9, 1.7).pic(DOOR, F.l / 2, 0, 1.2, 2.2, GREEN, { out: 0.05 }), w[2].row(SASH, 3, 1.1, 1.1, 1.2), F.roof(0, F.l, 0, 5.5, 3, 2.4, { cell: TILE, color: RED_TILE, wall: [BRICK, RED], edge: CREAM }), F.block(F.l / 2 - 0.8, F.l / 2 + 0.8, 1.9, 3.5, 4.6, 6.1, BOARD, CREAM).forEach(q => q.pic(CLOCK, 0.8, 4.75, 1.2, 1.2)), F.turned(F.l / 2, 2.7, 6.1, [[1.3, 0], [0, 1.2]], OLD_TILE, 4, TILE, 0.785); }
  if (H.shed) { const F = K.frame([545.2, -1246], [549, -1246.8]); F.block(0, 3.8, -2.7, 0, -0.4, 2.1, BOARD, TIMBER)[2].pic(DOOR, 1.9, 0, 1, 1.9, BROWN), F.roof(0, 3.8, -2.7, 0, 2.1, 0.8, { color: GREY_SLATE, wall: [BOARD, TIMBER], over: 0.2 }); }
  if (H.hut) { const F = K.frame([560.8, -1213.8], [563.8, -1211.2]); F.block(0, 3.9, -3, 0, -0.5, 0.15, PLAIN, STONE); for (const u of [0.15, 3.75]) for (const v of [-2.85, -0.15]) F.block(u - 0.08, u + 0.08, v - 0.08, v + 0.08, 0, 2.3, PLAIN, BROWN); F.block(0, 3.9, -3, -2.85, 0, 2.3, BOARD, TIMBER), F.roof(0, 3.9, -3, 0, 2.3, 1.2, { in0: 1.4, in1: 1.4, cell: TILE, color: OLD_TILE }); }
  if (H.shelter) { // the shelter at the back of the Rockery: stone at the back, open to the lawn, with creeper all over its roof
    const F = K.frame([427.8, -1014.6], [428.8, -1014.2]), { F: leaf } = F.pens, n = 9; // u to the lawn
    F.turned(0, 0, -0.5, [[6.4, 0], [6.4, 0.6], [0, 0.61]], STONE, 10, CRAZY);
    for (let i = 0; i < 10; i++) { const a = i * 0.62832, p = t => [Math.sin(t) * 5.6, Math.cos(t) * 5.6], q = p(a); F.turned(...q, 0, [[0.24, 0], [0.22, 2.7]], TIMBER, 6); if (Math.sin(a + 0.314) < 0.35) { const W = F.wall(p(a + 0.62832), p(a)); W.fill(CRAZY, col('#a39c8c'), -0.5, 2.6); const V = F.wall(p(a), p(a + 0.62832)); V.fill(CRAZY, col('#8f887a'), 0, 2.6); } }
    F.turned(0, 0, 2.55, [[6.9, 0], [6.9, 0.18], [3, 1.5], [0, 2.1]], MOSS[1], 10, IVY), F.turned(0, 0, 2.54, [[0, 0.1], [6.85, 0]], BROWN, 10, BOARD);
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 1.5 + 5.5 * Math.sqrt((i + 0.5) / 40), p = F.V(Math.cos(a) * r, Math.sin(a) * r, 0); K.bush(leaf, p[0], p[2], 0.7 + mix(i, 40) / 90, LEAF[i % 4], 6, 4.3 - r * 0.32, 1); }
  }
}
// plain letters on a wall
function label(F, letters, text, W, s, h, size, color) { const m = F.V(...W.at(s, h, 0.05)), a = F.V(...W.at(s - 1, h, 0)), b = F.V(...W.at(s + 1, h, 0)), l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = F.N(...W.n), e = -n[2] * (b[0] - a[0]) + n[0] * (b[2] - a[2]) < 0 ? 1 : -1; letters.write(F.pens.t, text, m, [(e * (b[0] - a[0])) / l, (e * (b[2] - a[2])) / l], [n[0], n[2]], size, W.l * 0.9, color); }
