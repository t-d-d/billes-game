// The Level: the skatepark with its graffiti, and what stands in the park round it. The shapes come from skate.js; the trees, paths
// and hedges are drawn with the streets. Made from the map and by looking at photographs; no photograph is used as a picture here.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, cols, mix } from './paint.js';
import { GRIT, PLAIN, PAINT, TAR } from './ground.js';
import { graffiti, COLS, ROWS, BIG, TAGS, WAVE, FACES, SCRAWL } from './graffiti.js';
import { SKATE, OVAL, PLAY, HUTS } from './leveldata.js';
import { BLOCKS, RIM, POOL, PYR, PEAK, TIP, STEPS, DEEP, LIPS, MOON, MOONS, MOONTALL, ground, height, topOf, within, toXZ, toST, pipeAt } from './skate.js';

// the steps are drawn as blocks, so the slab under them goes straight down
const height0 = (s, t) => (within(STEPS, s, t) > 0 ? -0.9 : ground(s, t, true));
const across = [0.817, 0.577], tread = (a, b, top) => ({ q: [[0, a], [1, a], [1, b], [0, b]].map(([k, d]) => [STEPS[k][0] + across[0] * d, STEPS[k][1] + across[1] * d]), top, step: 1 });
const STAIRS = [tread(-0.35, 0, 0.004), tread(0, 0.6, -0.3), tread(0.6, 1.2, -0.6)];
const LIFT = 0.13; // wheels stand this much above what the car drives on
const CONCRETE = col('#cbc8c0'), STEEL = col('#7d8285'), LIP = col('#8d8c86'), BUFF = col('#d9bd92'), PALE = col('#d8d2c4'), POOLS = col('#8d8468'), MULCH = col('#6f573c'), SOOT = col('#3d342c'), GRAVEL = col('#a39a94'), RUBBER = col('#7fa65a'), SAND = col('#e0cfa4');
const TIMBER = cols('#8a6a48', '#7b5d3f', '#94744f'), SHINGLE = cols('#6b5446', '#5f4a3e', '#75604f'), RENDER = col('#e9e2d0'), GREENROOF = cols('#7d8b45', '#6e7f3e', '#8a9150'), PANEL = col('#25365c'), GLASS = col('#45565c'), STRAW = cols('#c9a868', '#b8935a', '#d6bb80', '#a98a50'), BUSH = cols('#5f7a3a', '#6d8a42', '#55703a'), LILAC = cols('#8f7cc0', '#a48fd0');

// concrete: pale, stained, with a joint every 3 m, and darker where wheels go over the edge
function concrete() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: GRIT });
  m.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', `
vec2 w = vMapUv;
vec4 fine = texture2D(map, w / 1.3), wide = texture2D(map, w / 11.), vast = texture2D(map, w.yx / 37.);
vec2 j = abs(fract(w / 3. + .5) - .5) * 3., e = fwidth(w) + .012;
float joint = max(1. - smoothstep(e.x * .6, e.x * 1.4, j.x), 1. - smoothstep(e.y * .6, e.y * 1.4, j.y));
vec3 c = vColor * (.8 + .34 * fine.r) * (.74 + .3 * wide.g + .16 * vast.g);
c *= 1. - .1 * wide.b - .24 * joint;
c *= mix(vec3(1.), vec3(.86, .82, .74), smoothstep(.55, .8, vast.g) * .7);
diffuseColor.rgb = c;`));
  return m;
}

export function* level(city, scene, mats) {
  const C = city, K = new Pen(true), D = new Pen(true), S = new Pen(false), R = new Pen(true, true, true), F = new Pen(true), park = C.skate, group = new THREE.Group();
  const V = (s, t, h) => { const [x, z] = toXZ(s, t); return [x, park.flat(s, t) + h + LIFT, z]; };
  // a flat piece, always seen from the side that n points to
  const piece = (pen, q, n, color, k = 1, uv) => {
    const [a, b, c] = q, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], up = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0;
    for (let i = 1; i + 1 < q.length; i++) for (const j of up ? [0, i, i + 1] : [0, i + 1, i]) { const p = q[j], N = Array.isArray(n[0]) ? n[j] : n; pen.v(...p, ...N, color, k, ...(uv ? uv[j] : [p[0], p[2]])); }
  };
  const turn = (s, t) => [s * -0.903 + t * 0.4297, s * -0.4297 + t * -0.903]; // a direction in the park to one on the map
  const normal = (s, t, f = ground) => { const e = 0.05, a = Math.max(-3, Math.min(3, (f(s + e, t) - f(s - e, t)) / e / 2)), b = Math.max(-3, Math.min(3, (f(s, t + e) - f(s, t - e)) / e / 2)), l = Math.hypot(a, b, 1), [x, z] = turn(-a / l, -b / l); return [x, 1 / l, z]; };
  const clip = (q, f) => { const o = []; q.forEach((v, i) => { const w = q[(i + 1) % q.length], a = f[i], b = f[(i + 1) % q.length]; if (a > 0) o.push(v); if (a > 0 !== b > 0) o.push([0, 1].map(k => v[k] + ((w[k] - v[k]) * a) / (a - b))); }); return o; };

  // ---- the concrete: small squares where it curves, large ones where it is flat
  const BIGGER = 1.2, N = 4;
  for (let i = -2; i * BIGGER < 72; i++) {
    for (let j = -2; j * BIGGER < 31; j++) {
      const s0 = i * BIGGER, t0 = j * BIGGER;
      if (within(RIM, s0 + BIGGER / 2, t0 + BIGGER / 2) < -BIGGER) continue;
      const g = (a, b) => height0(s0 + (a * BIGGER) / N, t0 + (b * BIGGER) / N), h0 = g(0, 0), hs = g(N, 0) - h0, ht = g(0, N) - h0;
      let flat = true;
      for (let a = 0; a <= N && flat; a++) for (let b = 0; b <= N && flat; b++) flat = Math.abs(g(a, b) - h0 - (hs * a) / N - (ht * b) / N) < 0.006;
      const c = [s0 + BIGGER / 2, t0 + BIGGER / 2], lip = !flat && (Math.abs(within(POOL, ...c)) < 1.1 || within(STEPS, ...c) > -1), n = flat ? 1 : lip ? N * 2 : N, z = BIGGER / n;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
        let q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => [s0 + (a + x) * z, t0 + (b + y) * z]);
        const f = q.map(v => within(RIM, ...v));
        if (f.every(v => v <= 0)) continue;
        if (f.some(v => v <= 0)) q = clip(q, f);
        const cut = q.map(v => within(POOL, ...v)), parts = cut.some(v => v > 0) && cut.some(v => v <= 0) ? [clip(q, cut), clip(q, cut.map(v => -v))] : [q];
        for (const q of parts) {
        if (q.length < 3) continue;
        // where the bowl's edge goes through, each part takes its height from its own side of the edge
        const mid = [0, 1].map(k => q.reduce((s, v) => s + v[k], 0) / q.length), ground = (s, t) => { const l = parts.length > 1 ? Math.min(0.3, 0.002 / (Math.hypot(mid[0] - s, mid[1] - t) || 1)) : 0; return height0(s + (mid[0] - s) * l, t + (mid[1] - t) * l); };
        const P = q.map(v => V(...v, ground(...v))), M = q.map(v => { const p = within(POOL, ...v); if (p > -0.01 && p < LIPS && within(POOL, ...mid) > 0) { const e = 0.03, x = Math.min(0.97, (LIPS - p) / LIPS), k = ((-DEEP / LIPS) * x) / Math.sqrt(1 - x * x), a = (k * (within(POOL, v[0] + e, v[1]) - within(POOL, v[0] - e, v[1]))) / e / 2, b = (k * (within(POOL, v[0], v[1] + e) - within(POOL, v[0], v[1] - e))) / e / 2, l = Math.hypot(a, b, 1), [X, Z] = turn(-a / l, -b / l); return [X, 1 / l, Z]; } const l = parts.length > 1 ? Math.min(0.5, 0.09 / (Math.hypot(mid[0] - v[0], mid[1] - v[1]) || 1)) : 0; return normal(v[0] + (mid[0] - v[0]) * l, v[1] + (mid[1] - v[1]) * l, height0); }), w = [1, 2].map(k => P[k].map((c, m) => c - P[0][m])), up = w[0][2] * w[1][0] - w[0][0] * w[1][2] > 0;
        for (let k = 1; k + 1 < q.length; k++) for (const m of up ? [0, k, k + 1] : [0, k + 1, k]) K.v(...P[m], ...M[m], CONCRETE, within(POOL, ...q[m]) > 0 ? 0.94 : 1, ...q[m]);
        }
      }
    }
    if (i % 6 === 0) yield;
  }
  // its edge, down into the grass
  const sunk = [];
  RIM.forEach((p, i) => {
    const q = RIM[(i + 1) % RIM.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 2)), m = turn((q[1] - p[1]) / l, -(q[0] - p[0]) / l), out = within(RIM, (p[0] + q[0]) / 2 + (q[1] - p[1]) / l * 0.1, (p[1] + q[1]) / 2 - (q[0] - p[0]) / l * 0.1) < 0 ? 1 : -1;
    for (let k = 0; k < n; k++) { const at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], a = at(k / n), b = at((k + 1) / n), A = V(...a, ground(...a)), B = V(...b, ground(...b));
      if (Math.max(C.floor(A[0], A[2]) - A[1], C.floor(B[0], B[2]) - B[1]) > 0.02) { sunk.push([a, b, m[0] * -out, m[1] * -out, A, B]); continue; }
      piece(K, [A, B, [B[0], Math.min(B[1], C.floor(B[0], B[2])) - 0.3, B[2]], [A[0], Math.min(A[1], C.floor(A[0], A[2])) - 0.3, A[2]]], [m[0] * out, 0, m[1] * out], CONCRETE, 0.8); }
  });

  // ---- paint: a square of the sheet on a wall or a bank
  const uv = (id, u, v) => [((id % COLS) + 0.006 + u * 0.988) / COLS, 1 - (Math.floor(id / COLS) + 0.02 + (1 - v) * 0.96) / ROWS], WHITE = [255, 255, 255];
  let seed = 5, turnOf = 0;
  const any = n => mix((seed += 7) * 31, n), choose = () => { const k = any(10); return k < 7 ? BIG[(turnOf += 5) % 12] : k < 9 ? TAGS[any(4)] : FACES[any(2)]; }, bare = () => (any(10) < 7 ? BIG[12 + any(8)] : SCRAWL[any(4)]);
  // on(u, v) gives a spot in the park for each spot of the picture; hugging the ground, or at the height it gives
  const art = (id, on, nu = 1, nv = 1, k = 1, n) => {
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const [s, t, h] = on(a / nu, b / nv), m = n || normal(s, t); const p = V(s, t, h ?? ground(s, t)); return [p.map((v, x) => v + m[x] * 0.02), m, [a / nu, b / nv]]; });
      // the words must read the right way round from in front
      const A = c[0][0], B = c[1][0], T = c[3][0], N = c[0][1], x = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], y = [T[0] - A[0], T[1] - A[1], T[2] - A[2]], back = (x[1] * y[2] - x[2] * y[1]) * N[0] + (x[2] * y[0] - x[0] * y[2]) * N[1] + (x[0] * y[1] - x[1] * y[0]) * N[2] < 0;
      c.forEach(v => (v[2] = uv(id, back ? 1 - v[2][0] : v[2][0], v[2][1])));
      for (const x of back ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) D.v(...c[x][0], ...c[x][1], WHITE, k, ...c[x][2]);
    }
  };
  // the side of something, from p to q as somebody in front of it reads it
  const wall = (p, q, top, foot, n, pic) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), h = top(0.5) - foot(0.5), m = Math.max(1, Math.round(l / Math.max(0.9, h * 2.7))), at = u => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    for (let i = 0; i < m; i++) if (true) art(pic === undefined ? choose() : pic[i % pic.length], (u, v) => { const g = (i + u) / m, a = foot(g) + 0.01, b = top(g) - 0.03; return [...at(g), a + (b - a) * v]; }, 2, 1, 1, n);
  };
  const upright = (p, q, top, foot, pic, edge = true) => {
    // p to q goes round the outside of an outline: the outside is on its right
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 0.05) return;
    const d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], [nx, nz] = turn(d[1], -d[0]), n = [nx, 0, nz], a = top(0), b = top(1);
    piece(K, [V(...p, a), V(...q, b), V(...q, foot(1) - 0.12), V(...p, foot(0) - 0.12)], n, CONCRETE, 0.86, [[0, a], [l, b], [l, foot(1)], [0, foot(0)]].map(v => [v[0] + 0.7, v[1] + 0.9]));
    if (edge) { // a steel angle along the top
      const o = 0.012, w = 0.055, P = (v, x, h) => V(v[0] + d[1] * x, v[1] - d[0] * x, h);
      piece(S, [P(p, o, a + o), P(q, o, b + o), P(q, -w, b + o), P(p, -w, a + o)], [0, 1, 0], STEEL), piece(S, [P(p, o, a + o), P(q, o, b + o), P(q, o, b - w), P(p, o, a - w)], n, STEEL, 0.8);
    }
    if (l > 0.55 && top(0.5) - foot(0.5) > 0.2) wall(q, p, u => top(1 - u), u => foot(1 - u), n, pic); // read from outside, it runs the other way
  };
  // where the ground outside is higher than the concrete, a wall holds it up, painted from end to end
  sunk.forEach(([a, b, nx, nz, A, B], i) => {
    const high = P => Math.max(P[1] + 0.03, C.floor(P[0], P[2]) + 0.16), w = 0.3, up = [[A[0], high(A), A[2]], [B[0], high(B), B[2]]];
    piece(K, [up[0], up[1], [B[0], B[1] - 0.2, B[2]], [A[0], A[1] - 0.2, A[2]]], [nx, 0, nz], CONCRETE, 0.86);
    piece(K, [up[0], up[1], [B[0] - nx * w, up[1][1], B[2] - nz * w], [A[0] - nx * w, up[0][1], A[2] - nz * w]], [0, 1, 0], CONCRETE, 1.02);
    piece(K, [[B[0] - nx * w, up[1][1], B[2] - nz * w], [A[0] - nx * w, up[0][1], A[2] - nz * w], [A[0] - nx * w, up[0][1] - 0.4, A[2] - nz * w], [B[0] - nx * w, up[1][1] - 0.4, B[2] - nz * w]], [-nx, 0, -nz], CONCRETE, 0.8);
    if (up[0][1] - A[1] > 0.3 && up[1][1] - B[1] > 0.3) wall(a, b, u => { const p = up[0][1] + (up[1][1] - up[0][1]) * u, [s, t] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; return p - park.flat(s, t) - LIFT; }, u => ground(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u), [nx, 0, nz]);
  });
  const WORDS = [4, 13, 1, 8]; // the big pieces along the end of the half pipe
  BLOCKS.concat(STAIRS).forEach((b, x) => {
    const q = b.q, n = q.length;
    piece(K, q.map(v => V(...v, topOf(b, ...v))), [0, 1, 0], CONCRETE, 1.03, q);
    q.forEach((p, i) => {
      const r = q[(i + 1) % n], l = Math.hypot(r[0] - p[0], r[1] - p[1]), out = [((r[1] - p[1]) / l) * 0.06, (-(r[0] - p[0]) / l) * 0.06], at = u => [p[0] + (r[0] - p[0]) * u, p[1] + (r[1] - p[1]) * u], foot = u => { const [s, t] = at(u); return b.step ? b.top - 0.3 : Math.min(height(s + out[0], t + out[1]), topOf(b, s, t)); }, top = u => topOf(b, ...at(u));
      const east = out[0] < -0.02;
      upright(p, r, top, foot, (b.wave && east && l > 2) ? [WAVE[0], WAVE[1], ...WORDS.slice(0, 2)].reverse() : b.deck && east && l < 2 ? WAVE : undefined);
    });
    // scribbles on top of the larger ones
    if (x < 6 || x === 11) { const c = [0, 1].map(k => q.reduce((s, v) => s + v[k], 0) / n), w = b.deck ? 1.6 : 0.6; for (let i = 0; i < (b.deck ? 2 : 1); i++) art(SCRAWL[any(4)], (u, v) => { const s = c[0] + (u - 0.5) * w * 1.6 + i * 1.2 - (b.deck ? 0.6 : 0), t = c[1] + (v - 0.5) * w; return [s, t, topOf(b, s, t)]; }, 1, 1, 0.9, [0, 1, 0]); }
  });
  yield;
  // round the bowls: a stone edge, and the wall outside it where the ground is lower
  const length = [0];
  POOL.forEach((p, i) => { const q = POOL[(i + 1) % POOL.length]; length.push(length[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
  const all = length[POOL.length], along = d => { d = ((d % all) + all) % all; let i = 0; while (length[i + 1] < d) i++; const p = POOL[i], q = POOL[(i + 1) % POOL.length], k = (d - length[i]) / (length[i + 1] - length[i] || 1); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
  const inward = d => { const a = along(d - 0.5), b = along(d + 0.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], m = along(d); return within(POOL, m[0] + n[0] * 0.3, m[1] + n[1] * 0.3) > 0 ? n : [-n[0], -n[1]]; };
  const side = within(POOL, along(1)[0] + 0, along(1)[1]) !== 9 && (() => { const a = along(1), b = along(1.4), n = inward(1.2); return (b[0] - a[0]) * n[1] - (b[1] - a[1]) * n[0] > 0 ? 1 : -1; })(); // which way round the outline goes
  for (let d = 0; d < all; d += 0.6) {
    const e = Math.min(all, d + 0.6), a = along(d), b = along(e === all ? 0 : e), n = inward(d), m = inward(e), P = (v, w, o, h) => V(v[0] + w[0] * o, v[1] + w[1] * o, h);
    piece(S, [P(a, n, 0.05, 0.02), P(b, m, 0.05, 0.02), P(b, m, -0.1, 0.025), P(a, n, -0.1, 0.025)], [0, 1, 0], LIP);
    piece(S, [P(a, n, 0.05, 0.02), P(b, m, 0.05, 0.02), P(b, m, 0.03, -0.07), P(a, n, 0.03, -0.07)], [...(() => { const [x, z] = turn(...n); return [x, 0.2, z]; })()], LIP, 0.75);
    const A = [a[0] - n[0] * 0.4, a[1] - n[1] * 0.4], B = [b[0] - m[0] * 0.4, b[1] - m[1] * 0.4], low = v => ground(v[0] - n[0] * 0.1, v[1] - n[1] * 0.1);
    if (low(A) < -0.03 || low(B) < -0.03) {
      piece(K, [V(...a, 0), V(...b, 0), V(...B, 0), V(...A, 0)], [0, 1, 0], CONCRETE, 1.02, [a, b, B, A]);
      const [x, z] = turn(-n[0], -n[1]);
      piece(K, [V(...A, 0), V(...B, 0), V(...B, low(B) - 0.1), V(...A, low(A) - 0.1)], [x, 0, z], CONCRETE, 0.86, [[d, 0.9], [e, 0.9], [e, 0], [d, 0]]);
    }
  }
  // pictures on the outside of that wall, and round the inside of the bowls
  for (let d = 0; d < all; d += 2.3) {
    const low = q => { const n = inward(q), a = along(q); return ground(a[0] - n[0] * 0.5, a[1] - n[1] * 0.5); };
    if (low(d + 0.1) > -0.5 || low(d + 2.1) > -0.5) continue;
    const n = inward(d + 1.1), [x, z] = turn(-n[0], -n[1]);
    art(choose(), (u, v) => { const q = d + 0.05 + (side > 0 ? u : 1 - u) * 2.2, m = inward(q), a = along(q), f = low(q) + 0.03; return [a[0] - m[0] * 0.4, a[1] - m[1] * 0.4, f + (-0.04 - f) * v]; }, 4, 1, 1, [x, 0, z]);
  }
  for (let d = 0.6; d < all - 3; d += 3.1 + any(3)) {
    const w = 3 + any(10) / 10, c = inward(d), e = inward(d + w);
    if (c[0] * e[0] + c[1] * e[1] < -0.2) continue;
    const id = bare();
    art(id, (u, v) => { const q = d + (side > 0 ? 1 - u : u) * w, m = inward(q), a = along(q), o = 0.1 + (1 - v) * (LIPS - 0.55); return [a[0] + m[0] * o, a[1] + m[1] * o]; }, 9, 6);
  }
  // the banks of the half pipe, the new moon and the pyramid
  for (let i = 0; i < 3; i++) {
    art([12, 13, 16][i], (u, v) => pipeAt(0.3 + (i + u) * 3.05, 5.55 + v * 1.4), 6, 6);
    if (i) art([19, 14, 17][i], (u, v) => pipeAt(0.3 + (i + 1 - u) * 3.05, 1.7 - v * 1.6), 6, 6);
  }
  const moon = (a, r) => [MOON[0] + Math.cos(a) * r, MOON[1] + Math.sin(a) * r];
  PYR.forEach((a, i) => { const b = PYR[(i + 1) % 3], m = [0, 1].map(k => (a[k] + b[k] + PEAK[k]) / 3); piece(K, [V(...a, 0), V(...b, 0), V(...PEAK, TIP)], normal(...m), CONCRETE, 1, [a, b, PEAK]); });
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 7; j++) {
      const w = (MOONS[1] - MOONS[0]) / 7, A = -0.97 + (i * 1.6) / 12, B = A + 1.6 / 12, q = [[A, j], [B, j], [B, j + 1], [A, j + 1]].map(([a, k]) => moon(a, MOONS[0] + k * w - (k > 6 ? 0.001 : 0))), n = [[A, j], [B, j], [B, j + 1], [A, j + 1]].map(([a, k]) => { const c = (k * w) / 1.32, l = c / Math.sqrt(1 - Math.min(0.9, c * c)), [x, z] = turn(-Math.cos(a) * l, -Math.sin(a) * l), h = Math.hypot(l, 1); return [x / h, 1 / h, z / h]; });
      const P = q.map((v, k) => V(...v, Math.min(MOONTALL, ground(...moon(Math.max(-0.95, Math.min(0.6, [A, B, B, A][k])), MOONS[0] + [j, j, j + 1, j + 1][k] * w - 0.001)))));
      const u = [1, 2].map(k => P[k].map((c, m) => c - P[0][m])), up = u[0][2] * u[1][0] - u[0][0] * u[1][2] > 0;
      for (const k of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) K.v(...P[k], ...n[k], CONCRETE, 1, ...q[k]);
    }
    const a = -0.97 + (i * 1.6) / 12, b = a + 1.6 / 12, h = MOONTALL;
    piece(K, [V(...moon(a, MOONS[1]), h), V(...moon(b, MOONS[1]), h), V(...moon(b, MOONS[2]), h), V(...moon(a, MOONS[2]), h)], [0, 1, 0], CONCRETE);
    upright(moon(a, MOONS[2]), moon(b, MOONS[2]), () => h, () => ground(...moon(a, MOONS[2] + 0.1)), [choose()]);
    piece(S, [V(...moon(a, MOONS[1] - 0.04), h + 0.015), V(...moon(b, MOONS[1] - 0.04), h + 0.015), V(...moon(b, MOONS[1] + 0.06), h + 0.015), V(...moon(a, MOONS[1] + 0.06), h + 0.015)], [0, 1, 0], STEEL);
  }
  for (const [e, a] of [[-1, -0.97], [1, 0.63]]) { // its two ends
    const n = turn(-Math.sin(a) * e, Math.cos(a) * e), q = [0, 0.4, 0.8, 1.2, 1.65].map(d => moon(a, MOONS[0] + d)), hs = [0, 0.06, 0.32, MOONTALL, MOONTALL];
    piece(K, [...q.map((v, i) => V(...v, i < 3 ? ground(...moon(a - e * 0.02, MOONS[0] + i * 0.4)) : hs[i])), V(...q[4], -0.1), V(...q[0], -0.1)].reverse(), [n[0], 0, n[1]], CONCRETE, 0.85);
  }
  for (let i = 0; i < 2; i++) art([15, 18][i], (u, v) => moon(-0.9 + (i + 1 - u) * 0.74, MOONS[0] + 0.12 + v * 1.05), 8, 5);
  // scribbles on the floor
  for (let i = 0; i < 26; i++) {
    const s = 4 + any(600) / 10, t = any(260) / 10, a = any(628) / 100, w = 1.5 + any(14) / 10, at = (u, v) => [s + Math.cos(a) * (u - 0.5) * w * 2 - Math.sin(a) * (v - 0.5) * w, t + Math.sin(a) * (u - 0.5) * w * 2 + Math.cos(a) * (v - 0.5) * w];
    if ([[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5]].every(q => { const p = at(...q); return within(RIM, ...p) > 0.4 && Math.abs(height(...p) - ground(...at(0.5, 0.5))) < 0.01; })) art(SCRAWL[any(4)], at, 1, 1, 0.8);
  }
  yield;
  // two tall lamps, a round rail and a litter bin
  const box = (s, t, h, w, tall, d, c, k) => { const p = V(s, t, h); S.box(...p, w, tall, d, c, k); };
  for (const [s, t] of [[37.5, 9], [17.9, 18.2], [15.6, -2.3], [57, -2.3], [9, -2.6]]) {
    box(s, t, -1, 0.16, 8.4, 0.16, STEEL), box(s, t, 7.2, 1.7, 0.1, 0.14, STEEL), box(s + 0.8, t, 7.1, 0.5, 0.12, 0.3, PALE), box(s - 0.8, t, 7.1, 0.5, 0.12, 0.3, PALE);
    C.post(...toXZ(s, t), 0.12);
  }
  for (const k of [0, 1, 2]) box(7 + k * 0.8, 5 + k * 0.6, -0.5, 0.05, 0.42, 0.05, STEEL);
  { const a = V(6.7, 4.8, -0.09), b = V(8.9, 6.4, -0.09); for (const [o, k] of [[0, 1], [0.05, 0.7]]) piece(S, [[a[0], a[1] - o, a[2]], [b[0], b[1] - o, b[2]], [b[0] + 0.05, b[1] - o, b[2] + 0.05], [a[0] + 0.05, a[1] - o, a[2] + 0.05]], [0, 1, 0], STEEL, k); }

  // ---- what lies on the ground round it. f says how far inside the shape a spot is
  const fill = (box, f, lift, color, kind = PLAIN, z = 2.5) => {
    for (let x = box[0]; x < box[2]; x += z) for (let y = box[1]; y < box[3]; y += z) {
      let q = [[x, y], [x, y + z], [x + z, y + z], [x + z, y]];
      const g = q.map(v => f(...v));
      if (g.every(v => v <= 0)) continue;
      if (g.some(v => v <= 0)) q = clip(q, g);
      R.tag = [kind, 128, 0, 0];
      for (let i = 1; i + 1 < q.length; i++) for (const j of [0, i, i + 1]) R.v(q[j][0], C.floor(...q[j]) + lift, q[j][1], 0, 1, 0, color, 1, q[j][0] / 6, q[j][1] / 6);
    }
  };
  const around = (q, m = 0) => [Math.min(...q.map(v => v[0])) - m, Math.min(...q.map(v => v[1])) - m, Math.max(...q.map(v => v[0])) + m, Math.max(...q.map(v => v[1])) + m];
  const disc = (x, z, r, lift, color, kind, s = 1) => fill([x - r, z - r, x + r, z + r], (a, b) => r - Math.hypot(a - x, b - z), lift, color, kind, s);
  disc(1681.2, -6.3, 7.8, 0.165, BUFF, PLAIN, 1.5);
  for (const a of [0.4, 2.5, 4.6]) disc(1681.2 + Math.cos(a) * 4.3, -6.3 + Math.sin(a) * 4.3, 1.35, 0.175, PALE, PLAIN, 0.5);
  disc(1692, 74.6, 9.4, 0.12, BUFF, PLAIN, 1.5), disc(1692, 74.6, 8.2, 0.13, GRAVEL, PLAIN, 1.5);
  // the wide slab from the skatepark down to the water
  const slab = (s0, s1, t0, t1) => (x, z) => { const [s, t] = toST(x, z); return Math.min(s - s0, s1 - s, t - t0, t1 - t); };
  fill([1630, 20, 1690, 90], slab(30.6, 37.4, -42, -1.3), 0.14, PALE, PLAIN, 1.5);
  fill([1630, 20, 1690, 90], slab(37, 58, -21.6, -16.5), 0.12, PALE, PLAIN, 1.5);
  const oval = (x, z) => within(OVAL, x, z);
  fill(around(OVAL), oval, 0.13, BUFF, PLAIN, 1.2), fill(around(OVAL), (x, z) => oval(x, z) - 2.2, 0.14, PALE, PLAIN, 1.2), fill(around(OVAL), (x, z) => oval(x, z) - 3.7, 0.15, POOLS, PLAIN, 1.2);
  yield;
  // beds: grasses and shrubs along two sides of the skatepark, dark earth along the third
  const bed = (x, z) => { const d = -within(SKATE, x, z), [s, t] = toST(x, z); return Math.min(d, 2.7 - d, t + 1.2); };
  fill(around(SKATE, 3), bed, 0.03, MULCH, PLAIN, 1.2);
  for (const [a, b] of [[1, 30.4], [37.6, 69]]) fill(around(SKATE, 5), slab(a, b, -3.6, -1.35), 0.05, SOOT, PLAIN, 1.2);
  const leafy = (x, y, z, r, n, c) => { for (let i = 0; i < n; i++) { const a = i * 2.4, h = (i + 0.5) / n, o = Math.sqrt(1 - (h * 1.1 - 0.35) ** 2) * r * 0.7, X = x + Math.cos(a) * o, Z = z + Math.sin(a) * o, Y = y + h * r * 1.5 + 0.1, w = r * 0.62, ca = Math.cos(a + 1.3), sa = Math.sin(a + 1.3); for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) F.v(X + ca * e * w, Y + f * w * 0.75, Z + sa * e * w, Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6, c, 0.7 + h * 0.45, (mix(i, 2) + (e + 1) / 2) / 2, 0.75 + f / 4); } };
  const tuft = (x, z, r, c) => { const y = C.floor(x, z); for (let i = 0; i < 11; i++) { const a = i * 2.4 + x, o = 0.15 + (i % 4) * 0.16, w = 0.05 + r * 0.03, X = Math.cos(a), Z = Math.sin(a), tall = r * (0.75 + mix(i + ((x * 10) | 0), 10) / 22); for (const s of [1, -1]) { const q = [[x + X * 0.1 - Z * w, y, z + Z * 0.1 + X * w], [x + X * 0.1 + Z * w, y, z + Z * 0.1 - X * w], [x + X * o * r * 1.6, y + tall, z + Z * o * r * 1.6]]; for (const j of s > 0 ? [0, 1, 2] : [0, 2, 1]) S.v(...q[j], X * 0.4, 0.8, Z * 0.4, c, j === 2 ? 1.15 : 0.55); } } };
  for (let i = 0; i < 6000; i++) {
    const [a, b, c, d] = around(SKATE, 3), x = a + (mix(i * 3 + 1, 1000) / 1000) * (c - a), z = b + (mix(i * 5 + 2, 1000) / 1000) * (d - b);
    if (bed(x, z) < 0.35) continue;
    if (i % 40 === 0) leafy(x, C.floor(x, z), z, 0.6 + mix(i, 5) / 12, 12, BUSH[i % 3]);
    else tuft(x, z, 0.65 + mix(i + 9, 10) / 20, STRAW[i % 4]);
  }
  // lavender in front of the hedges
  for (let s = 2; s < 68; s += 0.9) for (const t of [-5.3, -13.4]) { if (s > 30 && s < 38) continue; const [x, z] = toXZ(s + mix(s * 9, 10) / 30, t), y = C.floor(x, z); if (y > 0) for (const o of [0, 0.5]) tuft(x + o, z + o / 2, 0.42, LILAC[mix((s * 7) | 0, 2)]); }
  yield;

  // ---- the café: a long low timber building with grass and panels on its roof
  const up = (q, y0, y1, c, k = 1) => q.forEach((p, i) => { const r = q[(i + 1) % q.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1, n = [(r[1] - p[1]) / l, 0, -(r[0] - p[0]) / l], o = within(q, (p[0] + r[0]) / 2 + n[0] * 0.1, (p[1] + r[1]) / 2 + n[2] * 0.1) < 0 ? 1 : -1, m = Array.isArray(c[0]) ? Math.max(1, Math.round(l / 0.5)) : 1; for (let j = 0; j < m; j++) { const A = [0, 2].map(h => p[h ? 1 : 0] + ((r[h ? 1 : 0] - p[h ? 1 : 0]) * j) / m), B = [0, 2].map(h => p[h ? 1 : 0] + ((r[h ? 1 : 0] - p[h ? 1 : 0]) * (j + 1)) / m); piece(S, [[A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]]], [n[0] * o, 0, n[2] * o], m > 1 ? c[mix(i * 97 + j, c.length)] : Array.isArray(c[0]) ? c[0] : c, k); } });
  const lid = (q, y, c, k = 1) => { for (const t of THREE.ShapeUtils.triangulateShape(q.map(v => new THREE.Vector2(...v)), [])) piece(S, t.map(i => [q[i][0], y, q[i][1]]), [0, 1, 0], c, k); };
  {
    const q = HUTS[0], y = Math.min(...q.map(v => C.floor(...v))), top = y + 3.7;
    up(q, y - 0.3, top, TIMBER), lid(q, top - 0.12, GREENROOF[0]), up(q, top - 0.05, top + 0.18, TIMBER[1]);
    // s along it, t across: grass at one end, panels and a strip of glass at the other
    const at = (s, t, h) => { const [x, z] = toXZ(s, t); return [x, top + h, z]; }, ends = q.map(v => toST(...v)), s0 = Math.min(...ends.map(v => v[0])), s1 = Math.max(...ends.map(v => v[0])), t1 = Math.max(...ends.map(v => v[1]));
    for (let i = 0; i < 40; i++) { const s = s0 + 11 + mix(i, 100) / 100 * (s1 - s0 - 13), t = t1 - 1 - mix(i + 50, 100) / 100 * 5.5; piece(S, [at(s - 0.9, t - 0.5, -0.1), at(s + 0.9, t - 0.4, -0.1), at(s + 0.7, t + 0.5, -0.1), at(s - 0.8, t + 0.4, -0.1)], [0, 1, 0], GREENROOF[i % 3]); }
    for (let i = 0; i < 6; i++) for (const j of [0, 1]) piece(S, [at(s0 + 3 + i * 1.7, t1 - 3.2 - j * 1.8, 0.1), at(s0 + 4.6 + i * 1.7, t1 - 3.2 - j * 1.8, 0.1), at(s0 + 4.6 + i * 1.7, t1 - 1.6 - j * 1.8, 0.45), at(s0 + 3 + i * 1.7, t1 - 1.6 - j * 1.8, 0.45)], [0, 1, 0], PANEL);
    // windows on the sunny side
    const [a, b] = [toXZ(s0 + 2, Math.min(...ends.map(v => v[1])) - 0.06), toXZ(s1 - 15.5, Math.min(...ends.map(v => v[1])) - 0.06)], n = turn(0, -1);
    for (let i = 0; i < 8; i++) { const P = k => [a[0] + ((b[0] - a[0]) * k) / 9, a[1] + ((b[1] - a[1]) * k) / 9], c = P(i + 0.06), d = P(i + 0.94); piece(S, [[c[0], y + 0.3, c[1]], [d[0], y + 0.3, d[1]], [d[0], y + 2.6, d[1]], [c[0], y + 2.6, c[1]]], [n[0], 0, n[1]], GLASS); }
    // tables outside
    for (let i = 0; i < 9; i++) { const [x, z] = toXZ(s0 + 3 + i * 2.6, Math.min(...ends.map(v => v[1])) - 3 - (i % 2) * 1.6), g = C.floor(x, z); S.box(x, g + 0.75, z, 1.5, 0.06, 0.8, TIMBER[2]), S.box(x, g, z, 0.1, 0.75, 0.1, TIMBER[1]); for (const o of [-0.75, 0.75]) S.box(x, g + 0.42, z + o, 1.5, 0.06, 0.3, TIMBER[0]), S.box(x, g, z + o, 0.8, 0.42, 0.08, TIMBER[1]); }
  }
  // two curved shelters with shingle roofs
  for (const q of HUTS.slice(1, 3)) {
    const y = Math.min(...q.map(v => C.floor(...v))), n = q.length, e = y + 2.5, grow = (a, b, k) => [a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k];
    up(q, y - 0.3, e, RENDER);
    // the ridge runs half way between the two long sides
    let best = 0, far = 0;
    q.forEach((a, i) => { const b = q[(i + 1) % n], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > 3 && d > far) (far = d), (best = i); });
    const o = q.slice(best + 1).concat(q.slice(0, best + 1)), m = 8, L = [], M = [];
    // walk both long sides in equal steps
    const ends = o.map((v, i) => i).filter(i => Math.hypot(o[i][0] - o[(i + 1) % n][0], o[i][1] - o[(i + 1) % n][1]) > 3), cut = ends[0] < n - 1 ? ends[0] : Math.floor(n / 2) - 1, go = (l, k) => { const d = [0]; l.forEach((v, i) => i && d.push(d[i - 1] + Math.hypot(v[0] - l[i - 1][0], v[1] - l[i - 1][1]))); const w = k * d.at(-1); let i = 1; while (i < l.length - 1 && d[i] < w) i++; const f = (w - d[i - 1]) / (d[i] - d[i - 1] || 1); return [0, 1].map(c => l[i - 1][c] + (l[i][c] - l[i - 1][c]) * f); };
    const one = o.slice(0, cut + 1), two = o.slice(cut + 1).reverse();
    for (let i = 0; i <= m; i++) { const a = go(one, i / m), b = go(two, i / m); L.push(grow(a, b, 0.09)), M.push(grow(b, a, 0.09)); }
    for (let i = 0; i < m; i++) {
      const r = j => { const f = j === 0 ? 0.25 : j === m ? -0.25 : 0, k = Math.min(m, Math.max(0, j)), a = L[k], b = M[k]; return [(a[0] + b[0]) / 2, e + 1.7 - (f ? 0.1 : 0), (a[1] + b[1]) / 2]; }, c = SHINGLE[i % 3];
      for (const X of [L, M]) { const s = X[i], t = X[i + 1], R0 = r(i), R1 = r(i + 1); for (let h = 0; h < 4; h++) { const f = k => [s[0] + (R0[0] - s[0]) * k, e - 0.1 + (R0[1] - e + 0.1) * k, s[1] + (R0[2] - s[1]) * k], g = k => [t[0] + (R1[0] - t[0]) * k, e - 0.1 + (R1[1] - e + 0.1) * k, t[1] + (R1[2] - t[1]) * k]; piece(S, [f(h / 4), g(h / 4), g((h + 1) / 4), f((h + 1) / 4)], [0, 1, 0], SHINGLE[mix(i * 5 + h, 3)], 0.95 + h * 0.03); } }
    }
    for (const i of [0, m]) piece(S, [[L[i][0], e - 0.1, L[i][1]], [M[i][0], e - 0.1, M[i][1]], [(L[i][0] + M[i][0]) / 2, e + 1.6, (L[i][1] + M[i][1]) / 2]], [i ? L[m][0] - L[m - 1][0] : L[0][0] - L[1][0], 0, i ? L[m][1] - L[m - 1][1] : L[0][1] - L[1][1]], SHINGLE[1]);
  }
  // the timber frame that curves round the water on the side of the skatepark
  OVAL.forEach((p, i) => {
    const q = OVAL[(i + 1) % OVAL.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 0.4) return;
    let n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
    if (within(OVAL, (p[0] + q[0]) / 2 + n[0] * 0.2, (p[1] + q[1]) / 2 + n[1] * 0.2) > 0) n = [-n[0], -n[1]];
    const [s, t] = toST(...p), k = n[0] * 0.4297 + n[1] * -0.903, mid = Math.abs(s - 34) < 4.4;
    if (k < -0.15 || mid) return;
    for (let d = 0.2; d < l; d += Math.max(0.9, l > 3 ? 1.6 : 0.9)) {
      const x = p[0] + ((q[0] - p[0]) * d) / l, z = p[1] + ((q[1] - p[1]) * d) / l, y = C.floor(x, z);
      if ((i + Math.round(d)) % 2 === 0) for (const o of [0.1, 1.5]) S.box(x - n[0] * o, y, z - n[1] * o, 0.13, 2.7, 0.13, TIMBER[1]);
      for (const h of [2.7]) piece(S, [[x + n[0] * 0.4, y + h, z + n[1] * 0.4], [x - n[0] * 2, y + h, z - n[1] * 2], [x - n[0] * 2, y + h + 0.18, z - n[1] * 2], [x + n[0] * 0.4, y + h + 0.18, z + n[1] * 0.4]], [n[1], 0, -n[0]], TIMBER[0]), piece(S, [[x + n[0] * 0.4, y + h, z + n[1] * 0.4], [x - n[0] * 2, y + h, z - n[1] * 2], [x - n[0] * 2, y + h + 0.18, z - n[1] * 2], [x + n[0] * 0.4, y + h + 0.18, z + n[1] * 0.4]], [-n[1], 0, n[0]], TIMBER[0]);
    }
    for (const o of [0.1, 1.5]) { const y0 = C.floor(...p) + 2.58, y1 = C.floor(...q) + 2.58; for (const s of [1, -1]) piece(S, [[p[0] - n[0] * o, y0, p[1] - n[1] * o], [q[0] - n[0] * o, y1, q[1] - n[1] * o], [q[0] - n[0] * o, y1 + 0.16, q[1] - n[1] * o], [p[0] - n[0] * o, y0 + 0.16, p[1] - n[1] * o]], [n[0] * s, 0, n[1] * s], TIMBER[2]); }
  });
  yield;
  // ---- the playground: soft green floors, sand, a slide, swings and a climbing net, and beds of flowers
  const play = (x, z) => within(PLAY, x, z);
  for (const [x, z, r, c] of [[1612, 110, 8, RUBBER], [1622, 121, 7, RUBBER], [1650, 124, 8.5, RUBBER], [1641, 132, 6, SAND], [1613, 134, 7, SAND], [1631, 129, 5, RUBBER]]) fill([x - r, z - r, x + r, z + r], (a, b) => Math.min(play(a, b), r * (1 + 0.12 * Math.sin(Math.atan2(b - z, a - x) * 3 + r)) - Math.hypot(a - x, b - z)), 0.07, c, PLAIN, 1.2);
  const RED = col('#c8402f'), BLUE = col('#2f6fb0'), YELL = col('#e2b43a');
  { const [x, z] = [1612, 109], y = C.floor(x, z); for (const [a, b] of [[-2, -1], [-2, 1], [2, -1], [2, 1]]) S.box(x + a, y, z + b, 0.12, 2.6, 0.12, BLUE); S.box(x, y + 2.6, z, 4.4, 0.12, 0.12, BLUE); for (const a of [-1, 1]) for (const b of [-0.25, 0.25]) S.box(x + a + b, y + 0.55, z, 0.03, 2.1, 0.03, STEEL); for (const a of [-1, 1]) S.box(x + a, y + 0.5, z, 0.55, 0.06, 0.25, RED); }
  { const [x, z] = [1650, 123], y = C.floor(x, z); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) S.box(x + a, y, z + b, 0.14, 3, 0.14, TIMBER[0]); S.box(x, y + 1.5, z, 2.2, 0.14, 2.2, TIMBER[2]); for (const s of [1, -1]) piece(S, [[x + 1.1, y + 1.6, z - 0.4], [x + 4.4, y + 0.25, z - 0.4], [x + 4.4, y + 0.25, z + 0.4], [x + 1.1, y + 1.6, z + 0.4]], [0, s, 0], YELL, s > 0 ? 1 : 0.6); for (const s of [0, 1]) for (const f of [1, -1]) piece(S, s ? [[x - 1.4, y + 3, z - 1.4], [x + 1.4, y + 3, z - 1.4], [x, y + 4.2, z]] : [[x - 1.4, y + 3, z + 1.4], [x + 1.4, y + 3, z + 1.4], [x, y + 4.2, z]], [0, f, 0], RED, f > 0 ? 1 : 0.6); for (const s of [0, 1]) for (const f of [1, -1]) piece(S, s ? [[x - 1.4, y + 3, z - 1.4], [x - 1.4, y + 3, z + 1.4], [x, y + 4.2, z]] : [[x + 1.4, y + 3, z - 1.4], [x + 1.4, y + 3, z + 1.4], [x, y + 4.2, z]], [0, f, 0], RED, f > 0 ? 0.9 : 0.6); }
  { const [x, z] = [1622, 121], y = C.floor(x, z); S.box(x, y, z, 0.16, 4.6, 0.16, RED); for (let i = 0; i < 8; i++) { const a = i * 0.785, X = x + Math.cos(a) * 3, Z = z + Math.sin(a) * 3, b = a + 0.785; for (const f of [0, 0.3, 0.6]) { const P = (q, g) => [x + Math.cos(q) * 3 * (1 - g), y + 4.5 * g + 0.05, z + Math.sin(q) * 3 * (1 - g)], A = P(a, f), B = P(b, f); for (const s of [1, -1]) piece(S, [A, B, [B[0], B[1] + 0.05, B[2]], [A[0], A[1] + 0.05, A[2]]], [Math.cos(a) * s, 0, Math.sin(a) * s], BLUE); } for (const s of [1, -1]) piece(S, [[X, y, Z], [X - Math.sin(a) * 0.05, y, Z + Math.cos(a) * 0.05], [x, y + 4.5, z]], [Math.cos(a) * s, 0.1, Math.sin(a) * s], BLUE); } }
  for (let i = 0; i < 260; i++) {
    const x = 1600 + mix(i * 7 + 3, 700) / 10, z = 98 + mix(i * 11 + 5, 550) / 10, on = C.road(x, z);
    // beds down the middle of the gardens
    const near = Math.hypot((x - 1627.5) * 0.9 + (z - 130) * 0.43, ((z - 130) * 0.9 - (x - 1627.5) * 0.43) / 2.6) < 3.6;
    if (play(x, z) > 0.5 && near && (!on || on.d > 1)) mix(i, 3) ? leafy(x, C.floor(x, z), z, 0.45, 8, BUSH[i % 3]) : tuft(x, z, 0.5, LILAC[i % 2]);
  }

  const paper = new THREE.MeshLambertMaterial({ vertexColors: true, map: graffiti(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  yield;
  for (const [pen, mat, cast] of [[K, concrete(), true], [R, mats.road, false], [S, mats.solid, true], [F, mats.leaf, true], [D, paper, false]]) {
    const m = pen.mesh(mat);
    if (!m) continue;
    m.receiveShadow = mat !== mats.leaf;
    m.castShadow = cast;
    group.add(m);
  }
  group.traverse(o => o.updateMatrix());
  scene.add(group);
  return group;
}
