// What stands on the sea front from the i360 to Hove Lawns, made by looking at photographs, which are not used as pictures here: the i360
// and the West Pier's ruin, which are always there, and the tall hotel, the Bandstand, the Peace Statue, shelters, the lawns' railings and
// benches, the house on its head and the paddling pool, which are drawn from near by. Where they are comes from hovedata.js.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, cols } from './paint.js';
import { tools, TAU } from './pier.js';
import { shoreMaterial } from './seawall.js';
import { wallFronts } from './hovewall.js';
import { BANDSTAND, STATUE, UPSIDE, POOL, CASTLE, SHELTERS, STUMPS, RUSTIC, TILT } from './hovedata.js';

const WHITE = col('#f2f1ec'), CREAM = col('#efe6cf'), DARK = col('#3a4650'), RUST = cols('#5b3a2a', '#6d4530', '#4b332a', '#7a5138'), STEEL = col('#b9c0c4'), SILVER = cols('#aeb6bb', '#c3cace', '#b6bec3'), LEAD = col('#8b9698'), STONE = col('#d9d0bb'), BRONZE = col('#4d5a4c'), GREEN = col('#2c4a3a'), LEAF = cols('#5d7a3a', '#6d8a44', '#4f6b36'), WOOD = col('#7f6446'), TURQ = col('#43b3a8'), BLUE = col('#4fb3d6'), RED = col('#c8452f'), ORANGE = col('#e08a35'), ROCK = cols('#6f6250', '#685b4a', '#766856', '#6c5f4e'), PANE = col('#5d7f8e'), IRON = col('#25292c'), GLASS = col('#86b4c4'), TURF = col('#5e6c3a'), GRIT = col('#948b7c');

export function hoveSights(C, scene) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), fl = (x, z) => C.floor(x, z), spots = [];
  // a thing with its own straight axes: x along the shore, z out to sea, y from the ground it stands on
  const put = (x, y, z, turn, far, f) => {
    const S = new Pen(false), F = new Pen(true);
    f({ S, ...tools(S, F) });
    const m = S.mesh(mat);
    m.position.set(x, y, z), (m.rotation.y = turn), (m.castShadow = m.receiveShadow = true), m.updateMatrix(), (m.matrixAutoUpdate = false), scene.add(m);
    if (far) spots.push([m, x, z, far]);
    return m;
  };

  // ---- the i360: a slim tower of steel cans full of holes, a ring of glass that goes up and down it, and a low glass building below, which hovewall.js draws
  const [ix, iz] = C.places.i360, iy = fl(ix, iz);
  put(ix, iy, iz, 0, 0, ({ turned }) => {
    for (let h = 0; h < 160; h += 4) turned(0, h, 0, [[1.98, 0], [1.98, 3.86], [1.86, 3.88], [1.86, 4]], SILVER, 18, (h % 8) / 8);
    turned(0, 160, 0, [[1.98, 0], [1.98, 2], [0, 2.3]], STEEL, 18), turned(0, 162, 0, [[0.08, 0], [0.05, 3]], RED, 5);
    turned(0, 0, 0, [[3.4, 0], [3.4, 1.1], [2, 1.2]], STEEL, 18);
  });
  if (C.hove.wall) { // the shops and arches in the wall, and the glass front below the tower
    const S = new Pen(false), F = new Pen(true);
    wallFronts(C, S, F);
    for (const m of [S.mesh(mat), F.mesh(shoreMaterial())]) (m.castShadow = false), (m.receiveShadow = true), scene.add(m), spots.push([m, 330, 1030, 700]);
  }
  const pod = new THREE.Group(), shape = (p, m) => { const g = new THREE.Mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 28), m); pod.add(g); return g; };
  shape([[2.3, -1.5], [6.2, -1.55], [8.4, -0.75], [9, 0.2], [8.6, 1.1], [7, 1.75], [5.2, 1.95]], new THREE.MeshPhongMaterial({ color: '#8fb6c8', emissive: '#2c4652', specular: '#ffffff', shininess: 140, side: THREE.DoubleSide }));
  shape([[5.4, 1.9], [4.6, 2.2], [2.3, 2.25], [2.3, -1.6], [4.2, -1.75], [6.3, -1.6]], new THREE.MeshPhongMaterial({ color: '#c8d0d4', shininess: 60, side: THREE.DoubleSide }));
  { // thin ribs between the panes
    const S = new Pen(false), { beam } = tools(S, S);
    for (let i = 0; i < 24; i++) { const c = Math.cos((i / 24) * TAU), s = Math.sin((i / 24) * TAU), p = [[6.25, -1.56], [8.44, -0.75], [9.04, 0.2], [8.64, 1.12], [7.02, 1.78], [5.3, 1.96]]; for (let k = 0; k + 1 < p.length; k++) beam([c * p[k][0], p[k][1], s * p[k][0]], [c * p[k + 1][0], p[k + 1][1], s * p[k + 1][0]], 0.09, STEEL); }
    pod.add(S.mesh(mat));
  }
  pod.position.set(ix, iy + 20, iz), scene.add(pod);

  // ---- what is left of the West Pier: the bare iron bones of its hall, two storeys on legs, bent and with pieces gone
  { const p = C.westPier, c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
    put(c[0], 0, c[1], TILT, 0, ({ beam }) => {
      const luck = (a, b, c) => ((a * 73 + b * 151 + c * 37 + ((a * b * 13) % 29)) % 101) / 101, W = 15, D = 21, X = 8, Z = 10, at = (i, j, h) => { const s = h > 5 ? 1 : 0, w = h * 0.012; return [-W + (2 * W * i) / X + w * 6 + (luck(i, j, h) - 0.5) * 0.5 * s, h - (j > 7 ? (j - 7) * 0.5 * s : 0), -D + (2 * D * j) / Z + (luck(j, i, h) - 0.5) * 0.5 * s]; }, bar = (a, b, w) => beam(a, b, w, RUST[Math.abs(Math.round(a[0] * 7 + a[2] * 3 + b[1])) % 4]);
      const edge = (i, j) => i === 0 || j === 0 || i === X || j === Z, level = [4.6, 9.4, 13.6];
      for (let i = 0; i <= X; i++) for (let j = 0; j <= Z; j++) {
        const out = edge(i, j), inner = i === 2 || i === X - 2 || j === 2 || j === Z - 2;
        if (out || (i + j) % 2 === 0) bar(at(i, j, -8), at(i, j, 4.6), 0.42);
        if (out && luck(i, j, 3) > 0.12) bar(at(i, j, 4.6), at(i, j, 9.4), 0.34);
        if (inner && !out && luck(i, j, 5) > 0.15) bar(at(i, j, 4.6), at(i, j, luck(i, j, 6) > 0.3 ? 13.6 : 9.4), 0.32);
        for (const h of level) {
          const on = h < 5 ? true : h < 10 ? out || inner : inner && !out;
          if (!on) continue;
          if (i < X && (h < 5 ? out || j % 2 === 0 : j === 0 || j === Z || j === 2 || j === Z - 2) && luck(i, j, h) > 0.14 && (h < 10 || (i > 1 && i < X - 2))) bar(at(i, j, h), at(i + 1, j, h), 0.3);
          if (j < Z && (h < 5 ? out || i % 2 === 0 : i === 0 || i === X || i === 2 || i === X - 2) && luck(j, i, h) > 0.14 && (h < 10 || (j > 1 && j < Z - 2))) bar(at(i, j, h), at(i, j + 1, h), 0.3);
        }
        // braces between the legs
        if (out && i < X && (j === 0 || j === Z) && luck(i, j, 9) > 0.3) bar(at(i, j, -1), at(i + 1, j, 4.4), 0.16);
        if (out && j < Z && (i === 0 || i === X) && luck(i, j, 8) > 0.3) bar(at(i, j, 4.4), at(i, j + 1, -1), 0.16);
      }
      // the curved ribs of the roof, sagging at the sea end
      for (let j = 2; j <= Z - 2; j++) { if (j === 5) continue; const n = j === 6 ? 5 : 8, q = k => { const t = Math.PI * (k / 8), a = at(2, j, 13.6), b = at(X - 2, j, 13.6), m = (a[0] + b[0]) / 2; return [m - Math.cos(t) * (b[0] - a[0]) * 0.5, a[1] + Math.sin(t) * (3.4 - (j > 6 ? 1.2 : 0)), a[2]]; }; for (let k = 0; k < n; k++) bar(q(k), q(k + 1), 0.24); }
    });
  }
  for (const m of [0]) put(0, 0, 0, 0, 900, ({ turned }) => STUMPS.forEach(([x, z], i) => { const y = fl(x, z), h = 3.6 + ((i * 37) % 11) * 0.12; turned(x, y, z, [[0.2, -0.6], [0.17, h - 0.5], [0.3, h - 0.3], [0.32, h], [0, h]], RUST[i % 4], 8), turned(x, y + 0.02, z, [[0.36, 0], [0.34, 0.3], [0.2, 0.42]], RUST[(i + 1) % 4], 8); }));
  spots.at(-1)[1] = STUMPS[5][0], (spots.at(-1)[2] = STUMPS[5][1]);

  // ---- the tall hotel on King's Road: a white tower with a balcony at every window
  put(311.6, fl(328, 980) - 0.3, 974.4, -0.303, 1500, ({ box, quad }) => {
    const x0 = 5, x1 = 33.4, H = 3, n = 17, body = col('#e3e4e1');
    box(x0, x1, 0, n * H + 0.6, -17.5, -0.4, body), box(x0 + 5, x1 - 5, n * H, n * H + 3.4, -14, -5, body), box(x0 - 0.2, x1 + 0.2, n * H, n * H + 0.9, -17.7, 0.1, WHITE);
    for (let s = 1; s < n; s++) {
      const y = s * H, wide = s < 6;
      quad([x0 + 0.4, y + 0.25, -0.36], [x1 - 0.4, y + 0.25, -0.36], [x1 - 0.4, y + 2.5, -0.36], [x0 + 0.4, y + 2.5, -0.36], DARK, 1 + (s % 3) * 0.12);
      for (let k = 0; k <= 8; k++) { const x = x0 + ((x1 - x0) * k) / 8; box(x - 0.22, x + 0.22, y, y + H, -0.5, wide || k < 3 || k > 5 ? 1 : -0.1, body); }
      for (const [a, b] of wide ? [[x0, x1]] : [[x0, x0 + 9.4], [x1 - 9.4, x1]]) box(a, b, y - 0.15, y + 0.95, -0.4, 1.1, WHITE);
      if (!wide) box(x0 + 9.4, x1 - 9.4, y - 0.4, y + 0.7, -0.4, -0.05, WHITE);
      for (const e of [-1, 1]) for (const z of [-4.5, -9, -13.5]) { const x = e < 0 ? x0 - 0.03 : x1 + 0.03, q = [[x, y + 0.9, z + 0.9], [x, y + 0.9, z - 0.9], [x, y + 2.3, z - 0.9], [x, y + 2.3, z + 0.9]]; quad(...(e > 0 ? q : q.reverse()), DARK); }
      for (let k = 0; k < 7; k++) { const x = x0 + 2 + k * 4; quad([x + 2, y + 0.8, -17.54], [x, y + 0.8, -17.54], [x, y + 2.3, -17.54], [x + 2, y + 2.3, -17.54], DARK); }
    }
  });

  // ---- the Bandstand: a café with arches below, and above it a deck with thin iron columns under a dome
  { const [x, z] = BANDSTAND.at, r = BANDSTAND.r, low = Math.min(fl(x, z), fl(x + 5, z), fl(x, z + 5)) - 0.4, deck = fl(...BANDSTAND.from) + 0.12;
    put(x, deck, z, TILT, 900, ({ S, turned, beam, box, quad }) => {
      const d = low - deck, n = 8, P = (k, R, h) => { const w = ((k + 0.5) / n) * TAU; return [Math.cos(w) * R, h, Math.sin(w) * R]; };
      turned(0, 0, 0, [[r, d], [r, -0.5], [r + 0.35, -0.4], [r + 0.4, 0], [0, 0.02]], STONE, n, 0.5);
      for (let k = 0; k < n; k++) {
        // an arch on every side below, and railings, a column and a lace of iron above
        const a = P(k - 1, r + 0.03, d), b = P(k, r + 0.03, d), m = (t, h) => [a[0] + (b[0] - a[0]) * t, h, a[2] + (b[2] - a[2]) * t], top = Math.max(-1.2, d + 1.6), up = (t, R) => { const w = Math.PI * t; return m(0.5 - Math.cos(w) * R, top + Math.sin(w) * R * 1.5); };
        S.quad(m(0.8, d), m(0.2, d), m(0.2, top), m(0.8, top), DARK);
        for (let j = 0; j < 6; j++) S.tri(m(0.5, top), up((j) / 6, 0.3), up((j + 1) / 6, 0.3), DARK), quad(up((j + 1) / 6, 0.3), up(j / 6, 0.3), up(j / 6, 0.37), up((j + 1) / 6, 0.37), WHITE);
        const c = P(k, r - 0.25, 0), e = P(k - 1, r - 0.25, 0), g = (t, h) => [e[0] + (c[0] - e[0]) * t, h, e[2] + (c[2] - e[2]) * t];
        turned(c[0], 0, c[2], [[0.17, 0], [0.17, 0.5], [0.08, 0.65], [0.07, 3.1], [0.16, 3.3], [0.16, 3.5]], WHITE, 8);
        if (k !== 6) { beam(g(0, 1), g(1, 1), 0.07, WHITE), beam(g(0, 0.15), g(1, 0.15), 0.06, WHITE); for (let j = 1; j < 14; j++) beam(g(j / 14, 0.15), g(j / 14, 1), 0.035, WHITE); }
        for (let j = 0; j < 8; j++) { const q = t => g(t, 3.4 - 1.15 * Math.pow(Math.abs(t * 2 - 1), 3)); beam(q(j / 8), q((j + 1) / 8), 0.07, WHITE), beam(q(j / 8), g(j / 8, 3.6), 0.03, WHITE); }
        for (const s of [0, 1]) turned(...g(s ? 0.93 : 0.07, 2.75), [[0, -0.12], [0.16, 0], [0, 0.12]], WHITE, 6);
      }
      turned(0, 3.5, 0, [[r - 0.4, 0], [r + 0.25, 0.05], [r + 0.3, 0.3], [r, 0.42]], WHITE, 8, 0.5);
      turned(0, 3.9, 0, [[r, 0], [r - 0.7, 0.75], [r - 1.9, 1.6], [r - 3.4, 2.3], [1.1, 2.75], [0.85, 2.9]], [LEAD, col('#7f8b8e')], 16), turned(0, 3.5, 0, [[0, 0.3], [r - 0.3, 0.05]], CREAM, 8, 0.5);
      turned(0, 6.8, 0, [[0.8, 0], [0.8, 0.7], [1.05, 0.75], [0.85, 1.15], [0.3, 1.6], [0.1, 1.8], [0.05, 2.7], [0, 2.8]], [WHITE, WHITE], 8);
    });
  }

  // ---- the Peace Statue on the line between Brighton and Hove: an angel in bronze with an olive branch, on a globe
  put(STATUE[0], fl(...STATUE), STATUE[1], TILT, 800, ({ S, box, turned, beam }) => {
    turned(0, 0, 0, [[2.1, -0.3], [2.1, 0.25], [1.75, 0.27], [1.75, 0.55], [0, 0.56]], STONE, 8, 0.5);
    box(-0.95, 0.95, 0.5, 1.1, -0.95, 0.95, STONE), box(-0.75, 0.75, 1.1, 3.9, -0.75, 0.75, STONE), box(-1, 1, 3.9, 4.15, -1, 1, STONE), box(-0.7, 0.7, 4.15, 4.5, -0.7, 0.7, STONE);
    for (const s of [-1, 1]) box(-0.45, 0.45, 1.5, 3.2, s * 0.76 - 0.02, s * 0.76 + 0.02, BRONZE);
    turned(0, 4.5, 0, [[0.2, 0], [0.45, 0.25], [0.5, 0.45], [0.42, 0.7], [0, 0.85]], BRONZE, 10);
    turned(0, 5.3, 0, [[0.42, 0], [0.36, 0.5], [0.24, 1.05], [0.3, 1.45], [0.26, 1.7], [0.09, 1.82], [0.09, 1.9]], BRONZE, 9), turned(0, 7.15, 0, [[0.06, 0], [0.16, 0.14], [0.15, 0.3], [0, 0.42]], BRONZE, 8);
    beam([0.22, 6.85, 0], [0.62, 7.5, 0.3], 0.1, BRONZE), beam([-0.22, 6.85, 0], [-0.7, 6.4, 0.35], 0.1, BRONZE), turned(-0.75, 6.4, 0.4, [[0, -0.14], [0.14, 0], [0, 0.14]], BRONZE, 7), turned(0.66, 7.5, 0.32, [[0, 0], [0.12, 0.2], [0, 0.5]], BRONZE, 5);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const a = [s * 0.12, 6.75 - k * 0.12, -0.2], b = [s * (0.75 + k * 0.1), 8.1 - k * 0.42, -0.62], c = [s * (0.5 + k * 0.12), 7.6 - k * 0.45, -0.55]; S.tri(a, b, c, BRONZE, 1 + k * 0.05), S.tri(a, c, b, BRONZE, 0.8); }
  });

  // ---- shelters
  for (const [x, z, w, d, look] of SHELTERS) put(x, fl(x, z), z, TILT, 600, ({ box, hip, turned, quad }) => {
    const wood = [GREEN, WHITE, WHITE][look], foot = [GREEN, col('#3f7a5c'), TURQ][look], a = w / 2, b = d / 2;
    box(-a - 0.15, a + 0.15, -0.3, 0.1, -b - 0.15, b + 0.15, STONE), box(-a, a, 0.1, 0.95, -0.07, 0.07, foot), box(-a, a, 0.95, 2.4, -0.05, 0.05, wood);
    for (let k = 0, n = Math.round(w / 1.4); k < n; k++) for (const s of [-1, 1]) { const u = -a + 0.12 + (k * (w - 0.1)) / n, v = u + w / n - 0.25, q = [[u, 1.1, s * 0.06], [v, 1.1, s * 0.06], [v, 2.25, s * 0.06], [u, 2.25, s * 0.06]]; quad(...(s > 0 ? q : q.reverse()), PANE); }
    for (const e of [-a, a]) for (const f of [-b, b]) box(e - 0.07, e + 0.07, 0.1, 2.4, f - 0.07, f + 0.07, wood);
    for (const e of [-a + 0.05, a - 0.05]) box(e - 0.05, e + 0.05, 0.1, 0.95, -b * 0.8, b * 0.8, foot);
    for (const s of [-1, 1]) box(-a + 0.2, a - 0.2, 0.42, 0.52, s * 0.15, s * 0.65, look ? col('#3f7a5c') : WOOD);
    box(-a - 0.2, a + 0.2, 2.35, 2.6, -b - 0.2, b + 0.2, wood), hip(-a - 0.45, a + 0.45, -b - 0.45, b + 0.45, 2.6, 3.7, d / 2 + 0.2, d / 2 + 0.2, [LEAD, col('#7d888a')]);
    if (look === 1) for (const e of [-a + 1.6, a - 1.6]) turned(e, 3.7, 0, [[0.06, -0.2], [0.05, 0.2], [0.22, 0.42], [0.22, 0.6], [0, 0.8]], ORANGE, 8);
  });

  // ---- the edge of the lawns: green railings on a stone kerb, planting behind them, and a bench in every hollow
  for (const line of C.hove.rails) {
    const [ox, oz] = line[line.length >> 1];
    put(0, 0, 0, 0, 520, ({ beam, turned }) => {
      for (let i = 0; i + 1 < line.length; i++) {
        const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.5)), at = (t, h, o = 0) => { const x = a[0] + (b[0] - a[0]) * t + ((b[1] - a[1]) / l) * o, z = a[1] + (b[1] - a[1]) * t - ((b[0] - a[0]) / l) * o; return [x, fl(x, z) + h, z]; };
        for (let k = 0; k < n; k++) {
          beam(at(k / n, 0.08), at((k + 1) / n, 0.08), 0.32, STONE, 0.44), beam(at(k / n, 0.98), at((k + 1) / n, 0.98), 0.05, GREEN), beam(at(k / n, 0.62), at((k + 1) / n, 0.62), 0.035, GREEN), beam(at(k / n, 0.3), at(k / n, 1.02), 0.055, GREEN);
          const p = at((k + 0.5) / n, 0), s = ((k * 53 + i * 31) % 17) / 17, side = b[0] < a[0] ? -1 : 1, q = [p[0] + (s - 0.5) * 0.7, 0, p[2] - 0.75 - s * 0.4];
          if (l > 3 && side) turned(q[0], fl(q[0], q[2]) - 0.1, q[2], [[0.45 + s * 0.25, 0], [0.6 + s * 0.2, 0.25], [0.35, 0.55 + s * 0.25], [0, 0.65 + s * 0.3]], LEAF[(k + i) % 3], 6, s);
        }
      }
      void ox;
    });
    spots.at(-1)[1] = ox, (spots.at(-1)[2] = oz);
  }
  for (const w of [-1, 1]) {
    const mine = C.hove.benches.filter(q => (q[0] > -350 ? 1 : -1) === w);
    if (!mine.length) continue;
    const mid = mine.reduce((s, q) => [s[0] + q[0] / mine.length, s[1] + q[1] / mine.length], [0, 0]);
    put(0, 0, 0, 0, 420, ({ beam }) => { for (const [x, z] of mine) { const y = fl(x, z), c = Math.cos(-0.2), s = Math.sin(0.2), p = (u, h, v) => [x + u * c - v * s, y + h, z + u * s + v * c]; for (let k = 0; k < 4; k++) beam(p(-0.95, 0.44, -0.12 + k * 0.14), p(0.95, 0.44, -0.12 + k * 0.14), 0.11, WOOD, 0.04); for (let k = 0; k < 3; k++) beam(p(-0.95, 0.6 + k * 0.14, -0.25 - k * 0.03), p(0.95, 0.6 + k * 0.14, -0.25 - k * 0.03), 0.04, GREEN, 0.1); for (const u of [-0.85, 0.85]) beam(p(u, 0, 0.28), p(u, 0.44, 0.28), 0.06, IRON), beam(p(u, 0, -0.2), p(u, 0.95, -0.34), 0.06, IRON), beam(p(u, 0.64, -0.26), p(u, 0.64, 0.3), 0.05, IRON); } });
    spots.at(-1)[1] = mid[0], (spots.at(-1)[2] = mid[1]);
  }

  // ---- the two broad flights of steps from the lawns down to the promenade have low walls of stone beside them, and no railings
  for (const w of C.hove.steps || []) {
    w.rails = [];
    const [a, b, c] = w.p, g = w.seg[1], o = w.half + 0.12, k = 3 / w.seg[0].l, near = [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k, b[2]];
    put(0, 0, 0, 0, 450, ({ S }) => { for (const e of [-1, 1]) for (const [p, q] of [[near, b], [b, c]]) {
      const at = (v, u, h) => [v[0] - g.dz * (o * e + u), v[2] + h, v[1] + g.dx * (o * e + u)], r = 0.17, t = 0.5;
      S.quad(at(p, r, -0.9), at(p, r, t), at(q, r, t), at(q, r, -0.9), STONE, 0.9), S.quad(at(q, -r, -0.9), at(q, -r, t), at(p, -r, t), at(p, -r, -0.9), STONE, 0.9), S.quad(at(p, -r, t), at(q, -r, t), at(q, r, t), at(p, r, t), STONE);
      if (q === c) S.quad(at(q, r, -0.9), at(q, r, t), at(q, -r, t), at(q, -r, -0.9), STONE, 0.95);
    }
      // the lawn goes on level to the first step, with a path in the middle
      const at = (f, o, h) => [a[0] + g.dx * f - g.dz * o, h, a[1] + g.dz * f + g.dx * o], W = w.half, L = w.seg[0].l, y = b[2] + 0.02, n = Math.round((b[2] - c[2]) / 0.15), lid = (f0, f1, o0, o1, h, k, m = 1) => S.quad(at(f1, o0, h), at(f0, o0, h), at(f0, o1, h), at(f1, o1, h), k, m);
      lid(0, L - 0.5, -W, W, y, TURF), lid(0, L - 0.5, -1.3, 1.3, y + 0.015, GRIT), lid(L - 0.5, L, -W, W, y, STONE);
      for (const e of [-1, 1]) { const q = [at(0, W * e, y - 1.2), at(L, W * e, y - 1.2), at(L, W * e, y), at(0, W * e, y)]; S.quad(...(e > 0 ? q.reverse() : q), TURF, 0.8); }
      for (let k = 0; k < n; k++) { const f0 = L + (g.l * k) / n, f1 = L + (g.l * (k + 1)) / n, h = b[2] - ((b[2] - c[2]) * (k + 1)) / n, up = h + (b[2] - c[2]) / n; S.quad(at(f0, W, h), at(f0, -W, h), at(f0, -W, up + 0.02), at(f0, W, up + 0.02), STONE, 0.62), lid(f0, f1, -W, W, h + 0.02, STONE, 0.97); }
    });
    spots.at(-1)[1] = c[0], (spots.at(-1)[2] = c[1]);
  }

  // ---- the rough brown wall below Adelaide Crescent's garden
  put(0, 0, 0, 0, 600, ({ S, turned }) => {
    for (let i = 0; i + 1 < RUSTIC.length; i++) {
      const [a, b] = [RUSTIC[i], RUSTIC[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.9), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], at = (t, h, o) => { const x = a[0] + d[0] * t * l - d[1] * o, z = a[1] + d[1] * t * l + d[0] * o; return [x, h, z]; };
      for (let k = 0; k < n; k++) { const y = fl(at(k / n, 0, 0)[0], at(k / n, 0, 0)[2]), post = k % 6 === 0, h = post ? 2.05 : 1.6; for (let r = 0; r < (post ? 4 : 3); r++) { const y0 = y - 0.3 + r * 0.6, y1 = Math.min(y + h, y0 + 0.6), o = (post ? 0.42 : 0.26) + ((k * 7 + r * 5) % 5) * 0.02, c = ROCK[(k * 3 + r * 5 + i) % 4]; for (const s of [1, -1]) { const q = [at(k / n, y0, o * s), at((k + 1) / n, y0, o * s), at((k + 1) / n, y1, o * s), at(k / n, y1, o * s)]; S.quad(...(s > 0 ? q : q.reverse()), c); } } S.quad(at(k / n, y + h, 0.3), at((k + 1) / n, y + h, 0.3), at((k + 1) / n, y + h, -0.3), at(k / n, y + h, -0.3), ROCK[2]); if (k % 2) { const p = at(k / n, 0, -1), s = (k % 5) / 5; turned(p[0], y + 0.4, p[2], [[0.8, 0], [0.95, 0.7], [0.6, 1.5 + s], [0, 1.8 + s]], LEAF[k % 3], 7, s); } }
    }
  });
  spots.at(-1)[1] = -500, (spots.at(-1)[2] = 777);

  // ---- below the road: the house that stands on its head, its ticket hut, the paddling pool and the castle in the playground
  put(...[UPSIDE.at[0], fl(...UPSIDE.at), UPSIDE.at[1]], TILT, 700, ({ S, box, quad, beam }) => {
    const a = 3.6, b = 4.2, e = 2.1, h = 7.6, tq = col('#5cc4c4'), tile = col('#50585e');
    // the roof is at the bottom, and the floor is the top
    for (const s of [-1, 1]) { const q = [[0.15 * s, 0.05, b + 0.4], [0.15 * s, 0.05, -b - 0.4], [(a + 0.5) * s, e + 0.1, -b - 0.4], [(a + 0.5) * s, e + 0.1, b + 0.4]]; S.quad(...(s > 0 ? q : [...q].reverse()), tile), S.quad(...(s > 0 ? [...q].reverse() : q), tile, 0.8); for (const z of [b, -b]) { const t = [[0, 0.1, z], [a * s, e, z], [0, e, z]]; S.tri(...((s > 0) === (z > 0) ? t : [t[0], t[2], t[1]]), tq); } }
    box(-a, a, e, h, -b, b, tq), box(-a - 0.15, a + 0.15, h, h + 0.35, -b - 0.15, b + 0.15, WHITE);
    for (const y of [e + 0.5, e + 3.2]) for (const s of [-1, 1]) { for (const x of [-1.8, 1.8]) box(x - 0.65, x + 0.65, y, y + 1.4, s > 0 ? b : -b - 0.06, s > 0 ? b + 0.06 : -b, WHITE), box(x - 0.52, x + 0.52, y + 0.12, y + 1.28, s > 0 ? b + 0.05 : -b - 0.09, s > 0 ? b + 0.09 : -b - 0.05, DARK); for (const z of [-2.4, 0.4]) box(s > 0 ? a : -a - 0.06, s > 0 ? a + 0.06 : -a, y, y + 1.4, z - 0.6, z + 0.6, WHITE), box(s > 0 ? a + 0.05 : -a - 0.09, s > 0 ? a + 0.09 : -a - 0.05, y + 0.12, y + 1.28, z - 0.48, z + 0.48, DARK); }
    box(-0.55, 0.55, h - 2.3, h - 0.1, b, b + 0.08, RED), box(-0.8, 0.8, h - 2.6, h - 2.3, b, b + 0.7, WHITE), box(1.7, 2.4, -0.1, e, -1, -0.3, col('#a4573f'));
    beam([a, 0.2, b - 1], [a, e + 0.2, b - 1], 0.2, WHITE), beam([-a, 0.2, b - 1], [-a, e + 0.2, b - 1], 0.2, WHITE), beam([a, 0.2, -b + 1], [a, e + 0.2, -b + 1], 0.2, WHITE), beam([-a, 0.2, -b + 1], [-a, e + 0.2, -b + 1], 0.2, WHITE);
  });
  put(UPSIDE.hut[0], fl(...UPSIDE.hut), UPSIDE.hut[1], TILT, 400, ({ box, hip }) => { box(-1.6, 1.6, -0.2, 2.4, -1.6, 1.6, col('#5cc4c4')), box(-1.1, 1.1, 1, 1.9, 1.6, 1.64, DARK), hip(-1.8, 1.8, -1.8, 1.8, 2.4, 3.2, 1.5); });
  { const y = Math.max(...[0, 1, 2, 3].map(k => fl(POOL[0] + Math.cos(k * 1.571) * 8, POOL[1] + Math.sin(k * 1.571) * 5)));
    put(POOL[0], y, POOL[1], TILT, 450, ({ S, box }) => { const P = (k, r, h) => { const w = (k / 28) * TAU, q = 1 + 0.12 * Math.sin(w * 2 + 1); return [Math.cos(w) * 10 * r * q, h, Math.sin(w) * 6 * r * q]; }; for (let k = 0; k < 28; k++) S.quad(P(k + 1, 1.12, 0.1), P(k, 1.12, 0.1), P(k, 1, 0.12), P(k + 1, 1, 0.12), CREAM), S.quad(P(k + 1, 1.12, -0.8), P(k, 1.12, -0.8), P(k, 1.12, 0.1), P(k + 1, 1.12, 0.1), CREAM, 0.8), S.tri([0, 0.06, 0], P(k + 1, 1, 0.08), P(k, 1, 0.08), BLUE, k % 2 ? 1 : 0.96); void box; });
  }
  put(CASTLE[0], fl(...CASTLE), CASTLE[1], TILT, 450, ({ box, turned, beam }) => {
    for (const [x, z, c, h] of [[-2, -1.6, RED, 3.4], [2, -1.6, ORANGE, 2.8], [0, 1.8, BLUE, 3]]) { for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) box(x + a - 0.07, x + a + 0.07, 0, h, z + b - 0.07, z + b + 0.07, WOOD); box(x - 0.85, x + 0.85, 1.4, 1.52, z - 0.85, z + 0.85, WOOD), turned(x, h, z, [[1.3, -0.1], [0, 1.4]], c, 4, 0.5); for (const s of [-1, 1]) box(x - 0.8, x + 0.8, 1.52, 2.15, z + s * 0.8 - 0.03, z + s * 0.8 + 0.03, c); }
    box(-1.2, 1.2, 1.4, 1.5, -2, -1.2, WOOD), beam([2.7, 1.5, -1.6], [5.2, 0.2, -1.6], 0.7, STEEL, 0.06), beam([-2.8, 0, 2.8], [-2.8, 2.6, 2.8], 0.12, RED), beam([-6, 0, 2.8], [-6, 2.6, 2.8], 0.12, RED), beam([-2.8, 2.6, 2.8], [-6, 2.6, 2.8], 0.12, RED); for (const x of [-3.6, -5.2]) beam([x - 0.2, 0.6, 2.8], [x - 0.2, 2.6, 2.8], 0.03, IRON), beam([x + 0.2, 0.6, 2.8], [x + 0.2, 2.6, 2.8], 0.03, IRON), box(x - 0.24, x + 0.24, 0.55, 0.62, 2.65, 2.95, IRON);
  });

  return (t, x, z) => { pod.position.y = iy + 72 - 66 * Math.cos(t / 14); for (const [m, a, b, far] of spots) m.visible = Math.hypot(a - x, b - z) < far; };
}
