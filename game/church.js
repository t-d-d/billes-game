// St Peter's Church, between York Place and The Level: the white tower of 1828 with its eight-sided corners and spikes, the long nave with a
// wavy edge along the top, and the yellow sandstone end that came later. Made by looking at photographs, which are not used as pictures here:
// windows, doors and the clock are painted by the game. Heights are measured from those photographs. The banners on its walls are our own.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col, paint } from './paint.js';
import { GRIT } from './ground.js';
import { E, N, spot } from './churchdata.js';

const PORTLAND = col('#d6cdb9'), WHITE = col('#e6decb'), OLD = col('#c3b9a4'), SAND = col('#c4b08a'), PLASTER = col('#b5a88c'), LEAD = col('#878d90'), SLATE = col('#64676b'), PAPER = [255, 255, 255];
const SIZE = 1024;
// where each picture is on the sheet: x, y, wide, high
const PIC = { nave: [0, 0, 170, 560], north: [180, 0, 420, 480], chapel: [610, 0, 150, 320], belfry: [770, 0, 120, 400], west: [900, 0, 120, 270], clock: [610, 330, 150, 150], oak: [900, 280, 110, 170], red: [180, 490, 90, 170], wave: [0, 1000, 128, 24], edge: [280, 490, 160, 110], small: [450, 490, 150, 50], mullion: [450, 550, 150, 120], gable: [610, 490, 150, 200], bannerA: [0, 690, 130, 280], bannerB: [140, 690, 130, 280], bannerC: [280, 690, 130, 280], upper: [770, 410, 110, 210], stone: [960, 960, 64, 64] };

const sheet = () => paint(SIZE, SIZE, g => {
  g.clearRect(0, 0, SIZE, SIZE);
  const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const line = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
  // dark leaded glass, a little of the sky in it
  const glass = (x, y, w, h) => {
    const s = g.createLinearGradient(x, y, x + w * 0.5, y + h);
    s.addColorStop(0, '#93a3ae'), s.addColorStop(0.35, '#56646e'), s.addColorStop(1, '#2e363c');
    g.fillStyle = s, g.fillRect(x, y, w, h);
    for (let i = 0; i < (w * h) / 260; i++) { const a = (i * 7919) % w, b = (i * 6151) % h; box(`rgb(${i % 3 ? '150 170 185' : '10 12 14'} / .13)`, x + a, y + b, 9, 13); }
    for (let i = 8; i < w; i += 9) box('rgb(8 9 10 / .5)', x + i, y, 1, h);
    for (let i = 12; i < h; i += 13) box('rgb(8 9 10 / .5)', x, y + i, w, 1);
  };
  const STONE = '#a89a80', DARK = '#6d614e';
  // a window of n lights: bars, and over them, from `spring` on, smaller lights and rings. mid: a bar across, with little arches under it
  const window_ = ([x, y, w, h], n, spring, { stone = STONE, mid = 0, boards = 0, fine = 1 } = {}) => {
    glass(x, y, w, h);
    const W = w / n, top = y + h * spring;
    if (boards) { const s = g.createLinearGradient(0, y + h * mid, 0, y + h); s.addColorStop(0, '#5f4a3c'), s.addColorStop(1, '#37291f'); g.fillStyle = s; g.fillRect(x, y + h * mid, w, h * (1 - mid)); for (let i = 0; i < h; i += 7) if (y + h * mid + i < y + h) box('rgb(0 0 0 / .25)', x, y + h * mid + i, w, 1.5); }
    for (const [c, t, o] of [[DARK, 8, 1.5], [stone, 6, 0]]) {
      const arch = (a, b, base, rise) => line(c, t * 0.8, () => { g.moveTo(a + o, base + o); g.quadraticCurveTo(a + o, base - rise * 0.62 + o, (a + b) / 2 + o, base - rise + o); g.quadraticCurveTo(b + o, base - rise * 0.62 + o, b + o, base + o); });
      line(c, t * 1.7, () => g.rect(x + o, y + o, w, h));
      for (let i = 1; i < n; i++) line(c, t, () => (g.moveTo(x + i * W + o, y + h), g.lineTo(x + i * W + o, top - W * 0.3)));
      for (let i = 0; i < n; i++) arch(x + i * W, x + (i + 1) * W, top + W * 0.2, W * 0.75);
      // above: pairs of narrow lights, then smaller rings up to the point
      for (let r = 0, b = top - W * 0.35; b > y + 8; r++, b -= W * 0.72 * fine) for (let i = -1; i <= n * 2; i++) { const m = x + ((i + (r % 2) / 2 + 0.5) * W) / (fine < 1 ? 2 : 1); if (m < x - W || m > x + w + W) continue; line(c, t * 0.65, () => g.ellipse(m + o, b - W * 0.2 * fine + o, W * (fine < 1 ? 0.24 : 0.46), W * 0.42 * fine, 0, 0, 7)); }
      if (mid) { line(c, t * 1.8, () => (g.moveTo(x, y + h * mid + o), g.lineTo(x + w, y + h * mid + o))); for (let i = 0; i < n * 2; i++) arch(x + (i * W) / 2, x + ((i + 1) * W) / 2, y + h * mid + W * 0.5, W * 0.4); if (boards) for (let i = 0; i < n; i++) arch(x + i * W, x + (i + 1) * W, y + h * mid + W * 1.7, W * 0.9); }
    }
  };
  window_(PIC.nave, 3, 0.27, { mid: 0.52, boards: 1 });
  window_(PIC.north, 9, 0.36, { fine: 0.8, stone: '#b7a276', mid: 0.66 });
  window_(PIC.chapel, 4, 0.36, { fine: 0.8, stone: '#b7a276' });
  window_(PIC.west, 3, 0.4, { stone: '#d9cfba' });
  window_(PIC.gable, 5, 0.42, { fine: 0.8, stone: '#b7a276', mid: 0.68 });
  window_(PIC.upper, 3, 0.35, { fine: 0.8, stone: '#b7a276' });
  { // the bells are behind sloping boards, in two tall lights
    const [x, y, w, h] = PIC.belfry;
    box('#15171a', x, y, w, h);
    for (let i = h * 0.26; i < h; i += 11) box('#4c4d4d', x, y + i, w, 4), box('#2b2c2e', x, y + i + 4, w, 3);
    for (const [c, t] of [[DARK, 12], ['#dcd3bf', 9]]) {
      line(c, t * 1.6, () => g.rect(x, y, w, h)), line(c, t, () => (g.moveTo(x + w / 2, y + h), g.lineTo(x + w / 2, y + h * 0.24)));
      for (const o of [0, w / 2]) line(c, t * 0.7, () => (g.moveTo(x + o, y + h * 0.3), g.quadraticCurveTo(x + o + 4, y + h * 0.2, x + o + w / 4, y + h * 0.16), g.quadraticCurveTo(x + o + w / 2 - 4, y + h * 0.2, x + o + w / 2, y + h * 0.3)));
      line(c, t * 0.6, () => g.arc(x + w / 2, y + h * 0.1, w * 0.17, 0, 7)), line(c, t * 0.5, () => (g.moveTo(x + w / 2, y + h * 0.02), g.lineTo(x + w / 2, y + h * 0.18), g.moveTo(x + w / 3, y + h * 0.1), g.lineTo(x + (w * 2) / 3, y + h * 0.1)));
    }
  }
  { // the clock: open iron work, dark, with pale figures
    const [x, y, w] = PIC.clock, m = x + w / 2, k = y + w / 2, r = w / 2;
    box('#d6cdb9', x, y, w, w);
    g.fillStyle = '#17191c', g.beginPath(), g.arc(m, k, r * 0.95, 0, 7), g.fill();
    for (const q of [0.92, 0.6]) line('#cfc49f', 3, () => g.arc(m, k, r * q, 0, 7));
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { g.save(), g.translate(m, k), g.rotate((i * Math.PI) / 6), (g.fillStyle = '#efe6c8'), (g.font = 'bold 19px Georgia, serif'), (g.textAlign = 'center'), g.fillText(s, 0, -r * 0.67), g.restore(); });
    for (const [a, l, t] of [[1.92, 0.45, 6], [4.9, 0.72, 4]]) line('#efe6c8', t, () => (g.moveTo(m - Math.sin(a) * r * 0.15, k + Math.cos(a) * r * 0.15), g.lineTo(m + Math.sin(a) * r * l, k - Math.cos(a) * r * l)));
  }
  const door = ([x, y, w, h], a, b) => { box(a, x, y, w, h); for (let i = 0; i < w; i += w / 8) box(b, x + i, y, 2, h); box('rgb(0 0 0 / .55)', x + w / 2 - 1.5, y, 3, h); for (const v of [0.24, 0.72]) box('#1d1c1b', x + 4, y + h * v, w - 8, 5); };
  door(PIC.oak, '#54402f', '#3a2b1f'), door(PIC.red, '#c8322a', '#9f231d'), box('#2b343b', PIC.red[0] + 12, PIC.red[1] + 22, 66, 34);
  { // one wave of the edge along the roofs, with a flower cut through it
    const [x, y, w, h] = PIC.edge;
    g.fillStyle = '#d6cdb9', g.beginPath(), g.moveTo(x, y + h), g.lineTo(x, y + h * 0.52), g.lineTo(x + w * 0.06, y + h * 0.5), g.lineTo(x + w * 0.44, y + h * 0.05), g.lineTo(x + w * 0.56, y + h * 0.05), g.lineTo(x + w * 0.94, y + h * 0.5), g.lineTo(x + w, y + h * 0.52), g.lineTo(x + w, y + h), g.fill();
    line('#8d8371', 4, () => (g.moveTo(x, y + h * 0.66), g.lineTo(x + w * 0.06, y + h * 0.64), g.lineTo(x + w * 0.5, y + h * 0.16), g.lineTo(x + w * 0.94, y + h * 0.64), g.lineTo(x + w, y + h * 0.66)));
    line('#8d8371', 3, () => (g.moveTo(x, y + h * 0.86), g.lineTo(x + w, y + h * 0.86)));
    g.globalCompositeOperation = 'destination-out';
    for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) g.beginPath(), g.arc(x + w / 2 + a * 10, y + h * 0.52 + b * 10, 9, 0, 7), g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  { const [x, y, w, h] = PIC.small; glass(x, y, w, h); for (const [c, t] of [[DARK, 9], [STONE, 6]]) line(c, t * 1.4, () => g.rect(x, y, w, h)), line(c, t, () => { for (const i of [1, 2]) g.moveTo(x + (w * i) / 3, y), g.lineTo(x + (w * i) / 3, y + h); }); }
  { const [x, y, w, h] = PIC.mullion; glass(x, y, w, h); for (const [c, t] of [[DARK, 9], ['#b7a276', 6]]) line(c, t * 1.4, () => g.rect(x, y, w, h)), line(c, t, () => { for (const i of [1, 2, 3]) g.moveTo(x + (w * i) / 4, y), g.lineTo(x + (w * i) / 4, y + h); g.moveTo(x, y + h * 0.45), g.lineTo(x + w, y + h * 0.45); }); }
  // cloths that hang between the windows
  [['bannerA', '#1f3b57', '#e9b44c', '#f1ebdd'], ['bannerB', '#6b2f5b', '#f1ebdd', '#e2674a'], ['bannerC', '#20615f', '#f1ebdd', '#e9b44c']].forEach(([n, a, b, c]) => {
    const [x, y, w, h] = PIC[n];
    g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), box(a, x, y, w, h);
    g.fillStyle = b, g.beginPath(), g.arc(x + w * 0.5, y + h * 0.36, w * 0.3, 0, 7), g.fill();
    g.fillStyle = c, g.beginPath(), g.moveTo(x, y + h * 0.62), g.quadraticCurveTo(x + w * 0.5, y + h * 0.44, x + w, y + h * 0.66), g.lineTo(x + w, y + h * 0.78), g.quadraticCurveTo(x + w * 0.5, y + h * 0.56, x, y + h * 0.76), g.fill();
    for (let i = 0; i < 5; i++) box(`rgb(${i % 2 ? '255 255 255' : '0 0 0'} / .06)`, x + i * 28, y, 13, h);
    g.restore();
  });
  box('#fff', ...PIC.stone);
}, false);

// stone in courses, a little different from block to block, with dirt that has run down it. The sheet's white corner means stone
function material() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: sheet(), alphaTest: 0.5 });
  m.onBeforeCompile = s => {
    s.uniforms.grit = { value: GRIT };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIs, vWay;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIs = (modelMatrix * vec4(position, 1.)).xyz; vWay = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIs, vWay; uniform sampler2D grit;').replace('#include <color_fragment>', `#include <color_fragment>
if (vMapUv.x > .935 && vMapUv.y < .065) {
  bool flat_ = abs(vWay.y) > .75; vec2 on = flat_ ? vIs.xz : vec2(dot(vIs.xz, normalize(vec2(-vWay.z, vWay.x) + 1e-5)), vIs.y);
  float row = floor(on.y / .3), x = on.x / .74 + .5 * mod(row, 2.), h = fract(sin(floor(x) * 12.99 + row * 78.2) * 43758.5);
  vec2 f = vec2(fract(x) * .74, fract(on.y / .3) * .3), w = fwidth(on) + .001; float near_ = 1. - smoothstep(.06, .3, max(w.x, w.y));
  float gap = flat_ ? 0. : max(1. - smoothstep(.012, .012 + w.x * 1.5, min(f.x, .74 - f.x)), 1. - smoothstep(.012, .012 + w.y * 1.5, min(f.y, .3 - f.y)));
  vec4 g1 = texture2D(grit, on * .6), g2 = texture2D(grit, on * vec2(.21, .035)), g3 = texture2D(grit, on * .06);
  diffuseColor.rgb *= (.86 + .28 * g1.r) * mix(1., .95 + .1 * h, near_) * (1. - .2 * gap * near_) * (1.06 - .36 * smoothstep(.5, .85, g2.g)) * (.86 + .28 * g3.g);
}`);
  };
  return m;
}

export function build(base) {
  const S = new Pen(true), [px, py, pw, ph] = PIC.stone, SU = (px + pw / 2) / SIZE, SV = 1 - (py + ph / 2) / SIZE;
  const V = (b, a, h) => { const [x, z] = spot(b, a); return [x, base + h, z]; }, dir = (b, a, h = 0) => [E[0] * b + N[0] * a, h, E[1] * b + N[1] * a];
  // three or four corners in [b, a, h]; n: about which way it faces, in the same measures, and whether to use that for the light too
  const face = (p, n, color, k = 1, uv = null) => {
    const q = p.map(v => V(...v)), d = dir(...n), l = Math.hypot(...d) || 1;
    const u = [1, 2].map(i => q[i].map((v, j) => v - q[0][j])), c = [u[0][1] * u[1][2] - u[0][2] * u[1][1], u[0][2] * u[1][0] - u[0][0] * u[1][2], u[0][0] * u[1][1] - u[0][1] * u[1][0]], m = Math.hypot(...c) || 1, s = c[0] * d[0] + c[1] * d[1] + c[2] * d[2] < 0 ? -1 : 1, M = c.map(v => (v / m) * s);
    const o = p.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3];
    for (let i = 0; i < o.length; i += 3) for (const j of s > 0 ? [0, 1, 2] : [0, 2, 1]) { const w = o[i + j]; S.v(...q[w], ...M, color, k, uv ? uv[w][0] : SU, uv ? uv[w][1] : SV); }
  };
  // a wall from p to q, seen from its right side: t along it, h up, o out of it
  const wall = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [d[1], -d[0]]; return { l, d, n, at: (t, h, o = 0) => [p[0] + d[0] * t + n[0] * o, p[1] + d[1] * t + n[1] * o, h] }; };
  const flat = (w, t0, t1, h0, h1, color, o = 0, k = 1) => t1 - t0 > 0.01 && h1 - h0 > 0.01 && face([w.at(t0, h0, o), w.at(t1, h0, o), w.at(t1, h1, o), w.at(t0, h1, o)], w.n, color, k);
  const picture = (w, name, t0, t1, h0, h1, o, color = PAPER) => { const [x, y, a, b] = PIC[name], i = 0.7, L = (x + i) / SIZE, R = (x + a - i) / SIZE, B = 1 - (y + b - i) / SIZE, T = 1 - (y + i) / SIZE; face([w.at(t0, h0, o), w.at(t1, h0, o), w.at(t1, h1, o), w.at(t0, h1, o)], w.n, color, 1, [[R, B], [L, B], [L, T], [R, T]].map((_, j, a) => a[[1, 0, 3, 2][j]])); };
  // a block on a wall, whose top may slope down to `low` at the front
  const block = (w, t0, t1, h0, h1, o0, o1, color, low = h1, ends = true) => {
    flat(w, t0, t1, h0, low, color, o1);
    face([w.at(t0, h1, o0), w.at(t1, h1, o0), w.at(t1, low, o1), w.at(t0, low, o1)], [w.n[0] * 0.01, w.n[1] * 0.01, 1], color, 0.97);
    face([w.at(t0, h0, o0), w.at(t1, h0, o0), w.at(t1, h0, o1), w.at(t0, h0, o1)], [0, 0, -1], color, 0.6);
    if (ends) for (const [t, s] of [[t0, -1], [t1, 1]]) face([w.at(t, h0, o0), w.at(t, h0, o1), w.at(t, low, o1), w.at(t, h1, o0)], [w.d[0] * s, w.d[1] * s, 0], color);
  };
  // how high an arch is, x from its middle: with a point, or low and wide
  const rise = (x, half, r) => { x = Math.min(half, Math.abs(x)); if (r > half) { const R = (half * half + r * r) / 2 / half; return Math.sqrt(Math.max(0, R * R - (x + R - half) ** 2)); } return r * (0.8 * Math.sqrt(1 - (x / half) ** 2) + 0.2 * (1 - x / half)); };
  // a piece of wall with an arched hole c wide 2 half, from h0 to its point; deep: how far in the next thing is
  const holed = (w, t0, t1, h0, h1, { c, half, foot = h0, spring, top, deep = 0.4 }, color, o = 0, n = 12) => {
    flat(w, t0, c - half, h0, h1, color, o), flat(w, c + half, t1, h0, h1, color, o), flat(w, c - half, c + half, h0, foot, color, o);
    const y = i => { const x = -half * Math.cos((i / n) * Math.PI); return [c + x, spring + rise(x, half, top - spring)]; };
    for (let i = 0; i < n; i++) {
      const [a, b] = [y(i), y(i + 1)];
      face([w.at(a[0], a[1], o), w.at(b[0], b[1], o), w.at(b[0], h1, o), w.at(a[0], h1, o)], w.n, color);
      face([w.at(a[0], a[1], o), w.at(b[0], b[1], o), w.at(b[0], b[1], o - deep), w.at(a[0], a[1], o - deep)], [(w.d[0] * (c - a[0])) / half, (w.d[1] * (c - a[0])) / half, -1], color, 0.8);
    }
    for (const s of [-1, 1]) face([w.at(c + s * half, foot, o), w.at(c + s * half, spring, o), w.at(c + s * half, spring, o - deep), w.at(c + s * half, foot, o - deep)], [-w.d[0] * s, -w.d[1] * s, 0], color, 0.85);
    face([w.at(c - half, foot, o), w.at(c + half, foot, o), w.at(c + half, foot + 0.12, o - deep), w.at(c - half, foot + 0.12, o - deep)], [w.n[0] * 0.1, w.n[1] * 0.1, 1], color);
  };
  // a moulding over an arch; ogee: how far it sweeps up into a point above it
  const hood = (w, { c, half, spring, top }, wide, out, color, ogee = 0, o = 0, n = 12) => {
    const y = (i, g) => { const x = -(half + g) * Math.cos((i / n) * Math.PI), e = Math.max(0, 1 - Math.abs(x) / (half * 0.62)); return [c + x, spring + rise(x, half + g, top - spring + g) + ogee * e * e]; };
    for (let i = 0; i < n; i++) {
      const [a, b, p, q] = [y(i, 0), y(i + 1, 0), y(i, wide), y(i + 1, wide)];
      face([w.at(...a, o + out), w.at(...b, o + out), w.at(...q, o + out), w.at(...p, o + out)], w.n, color, 1.05);
      face([w.at(...p, o), w.at(...q, o), w.at(...q, o + out), w.at(...p, o + out)], [0, 0, 1], color, 0.95);
      face([w.at(...a, o), w.at(...b, o), w.at(...b, o + out), w.at(...a, o + out)], [0, 0, -1], color, 0.6);
    }
  };
  const window_ = (w, t0, t1, h0, h1, hole, name, color, o = 0) => { holed(w, t0, t1, h0, h1, hole, color, o), picture(w, name, hole.c - hole.half, hole.c + hole.half, hole.foot, hole.top, o - (hole.deep ?? 0.4)); };
  // an upright with n sides, r0 wide at the bottom and r1 at the top
  const round = (b, a, h0, h1, r0, r1, color, n = 8, k = 1, turn = 0.5) => { for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map(j => { const t = ((j + turn) / n) * 6.28319; return [Math.cos(t), Math.sin(t)]; }), m = [p[0] + q[0], p[1] + q[1], (r0 - r1) / (h1 - h0 || 1)], v = (c, r, h) => [b + c[0] * r, a + c[1] * r, h]; r1 > 0.01 ? face([v(p, r0, h0), v(q, r0, h0), v(q, r1, h1), v(p, r1, h1)], m, color, k) : face([v(p, r0, h0), v(q, r0, h0), v(q, r1, h1)], m, color, k); } };
  const lid = (b, a, h, r, color, n = 8) => { for (let i = 0; i < n; i++) { const v = j => { const t = ((j + 0.5) / n) * 6.28319; return [b + Math.cos(t) * r, a + Math.sin(t) * r, h]; }; face([[b, a, h], v(i), v(i + 1)], [0, 0, 1], color); } };
  // a spike: a square foot with a small gable on each side, then a thin pyramid with stone leaves up its corners and a knob
  const spike = (b, a, h, r, foot, long, color, leaves = 4) => {
    const q = r * Math.SQRT2, g = h + foot;
    round(b, a, h, g, q, q, color, 4);
    for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const c = [b + x * r * 1.12, a + y * r * 1.12]; face([[c[0] - y * r * 1.1, c[1] + x * r * 1.1, g - r * 0.5], [c[0] + y * r * 1.1, c[1] - x * r * 1.1, g - r * 0.5], [c[0], c[1], g + r * 1.6]], [x, y, 0.2], color, 1.05); }
    round(b, a, g, h + foot + long, q * 0.86, q * 0.1, color, 4);
    for (let i = 0; i < leaves; i++) { const f = (i + 0.7) / (leaves + 0.5), y = g + long * f, R = q * (0.86 - 0.76 * f), s = r * 0.36 * (1.25 - 0.6 * f); for (let k = 0; k < 4; k++) { const t = ((k + 0.5) / 4) * 6.28319, c = Math.cos(t), z = Math.sin(t), O = [b + c * (R + s), a + z * (R + s), y + s * 0.7], A = [b + c * R * 0.8 - z * s * 0.7, a + z * R * 0.8 + c * s * 0.7, y], B = [b + c * R * 0.8 + z * s * 0.7, a + z * R * 0.8 - c * s * 0.7, y]; face([A, B, O], [c, z, -1], color, 0.8), face([A, B, O], [c * 0.2, z * 0.2, 1], color, 1.08); } }
    const T = g + long; round(b, a, T - r * 0.1, T + r * 0.25, r * 0.12, r * 0.42, color, 4), round(b, a, T + r * 0.25, T + r * 0.75, r * 0.42, 0, color, 4);
  };
  // the wavy edge: whole waves of about `one` metres, h high. Seen from both sides
  const wavy = (w, t0, t1, h0, h, o, color, one = 1.75) => { const n = Math.max(1, Math.round((t1 - t0) / one)); for (let i = 0; i < n; i++) { const a = t0 + ((t1 - t0) * i) / n, b = t0 + ((t1 - t0) * (i + 1)) / n; picture(w, 'edge', a, b, h0, h0 + h, o, color); picture({ at: (t, y, u) => w.at(t, y, u), n: w.n.map(v => -v), d: w.d }, 'edge', a, b, h0, h0 + h, o - 0.12, color.map(v => v * 0.8)); } };
  const TINT = c => c.map((v, i) => Math.min(255, (v / col('#d6cdb9')[i]) * 235));
  const teeth = (w, t0, t1, h, high, o, color, one = 1.5) => { const n = Math.max(1, Math.round((t1 - t0) / one)), s = (t1 - t0) / n; for (let i = 0; i < n; i++) block(w, t0 + (i + 0.22) * s, t0 + (i + 0.78) * s, h, h + high, o - 0.35, o, color); };
  // a buttress in steps: [from, to, how far out], each with a slope to the next
  const stepped = (w, t, wide, steps, color, o = 0) => steps.forEach(([h0, h1, out], i) => { const next = steps[i + 1]?.[2] ?? 0; block(w, t - wide / 2, t + wide / 2, h0, h1 + (out - next) * 1.1, o + next - (next ? 0.01 : 0), o + out, color, h1); if (next) block(w, t - wide / 2, t + wide / 2, h0, h1, o, o + next, color); });
  const roof = (p, n, color) => face(p, n, color);

  // ---- the tower: a broad lower half with a deep arch on three sides
  const F = 7.35, ring = [[F, -F], [F, F], [-F, F], [-F, -F]];
  ring.forEach((p, i) => {
    const w = wall(p, ring[(i + 1) % 4]), c = F, back = i === 1;
    flat(w, 0, 2 * F, -1.5, 0.9, OLD, 0.22), block(w, 0, 2 * F, 0.9, 1.1, 0, 0.22, OLD, 0.95);
    if (back) flat(w, 0, 2 * F, 1, 14, PORTLAND);
    else {
      const arch = [[2.55, 12.35, 0.5], [2.2, 11.9, 0.5], [1.85, 11.45, 0.6]].map(([half, top, deep]) => ({ c, half, foot: 0.25, spring: 8.4, top, deep }));
      let o = 0, L = 0, R = 2 * F, H = 14;
      for (const a of arch) holed(w, L, R, 0.25, H, a, WHITE, o, 14), hood(w, a, 0.16, 0.12, WHITE, 0, o, 14), (o -= a.deep), (L = c - a.half - 0.02), (R = c + a.half + 0.02), (H = a.top + 0.02);
      hood(w, { ...arch[0], half: 2.75, top: 12.6 }, 0.28, 0.24, WHITE, 1.9, 0, 30);
      { const h = 14.55; block(w, c - 0.14, c + 0.14, h, h + 1.2, 0, 0.3, WHITE), block(w, c - 0.36, c + 0.36, h + 0.5, h + 0.85, 0, 0.42, WHITE); }
      window_(w, L, R, 5.4, H, { c, half: 1.25, foot: 6.4, spring: 8.6, top: 10.9, deep: 0.35 }, 'west', WHITE, o);
      window_(w, L, R, 0.25, 5.4, { c, half: 1.2, foot: 0.3, spring: 2.6, top: 4.1, deep: 0.35 }, 'oak', WHITE, o);
      block(w, L, R, 5.1, 5.45, o, o + 0.25, WHITE, 5.2);
      // slim shafts with spikes beside the arch
      for (const s of [-1, 1]) { const [b, a] = w.at(c + s * 3.55, 0, 0.12); block(w, c + s * 3.55 - 0.3, c + s * 3.55 + 0.3, 1, 8.6, 0, 0.3, WHITE), block(w, c + s * 3.55 - 0.42, c + s * 3.55 + 0.42, 8.6, 9.2, 0, 0.45, WHITE), spike(b, a, 9.2, 0.24, 0.8, 1.7, WHITE, 3); }
      if (!i || i === 2 || i === 3) for (const [h, d, k] of [[0.08, 1.5, 2.2], [0.24, 1.1, 2]]) block(w, c - k, c + k, -0.4, h, -1, d - 0.75, OLD);
    }
    block(w, 0, 2 * F, 13.35, 13.65, 0, 0.22, WHITE, 13.5);
    wavy(w, 1.2, 2 * F - 1.2, 13.65, 1.45, 0.06, TINT(WHITE), 1.55);
    // corners: buttresses with a slope half way, then eight sides and a tall spike
    for (const t of [0.75, 2 * F - 0.75]) stepped(w, t, 1.5, [[-1.5, 1.1, 0.85], [1.1, 6.6, 0.6], [6.6, 13.2, 0.3]], WHITE);
    const [b, a] = p, x = b - Math.sign(b) * 0.72, y = a - Math.sign(a) * 0.72;
    round(x, y, 13.2, 14, 1.42, 1.1, WHITE), round(x, y, 14, 17.3, 1.1, 1.1, WHITE), round(x, y, 17.3, 17.6, 1.3, 1.3, WHITE), lid(x, y, 17.6, 1.3, WHITE), round(x, y, 16.9, 17.3, 1.1, 1.3, WHITE, 8, 0.8);
    spike(x, y, 17.6, 0.6, 1.7, 4.4, WHITE, 6);
    // and from each a thin sweeping rib up to the upper half
    for (let k = 0, n = 6; k < n; k++) {
      const q = j => { const f = j / n, d = 6.05 - f * 2.75; return [Math.sign(b) * d, Math.sign(a) * d, 15.4 + 6.4 * f ** 1.9]; }, A = q(k), B = q(k + 1), s = [Math.sign(a) * 0.2, -Math.sign(b) * 0.2], under = v => 13.8 + (v - 15.4) * 0.35;
      face([[A[0] + s[0], A[1] + s[1], A[2]], [B[0] + s[0], B[1] + s[1], B[2]], [B[0] - s[0], B[1] - s[1], B[2]], [A[0] - s[0], A[1] - s[1], A[2]]], [b * 0.05, a * 0.05, 1], WHITE);
      for (const m of [1, -1]) face([[A[0] + s[0] * m, A[1] + s[1] * m, under(A[2])], [B[0] + s[0] * m, B[1] + s[1] * m, under(B[2])], [B[0] + s[0] * m, B[1] + s[1] * m, B[2]], [A[0] + s[0] * m, A[1] + s[1] * m, A[2]]], [s[0] * m, s[1] * m, 0], WHITE, 0.95);
    }
  });
  roof([[F, F, 13.7], [-F, F, 13.7], [-F, -F, 13.7], [F, -F, 13.7]], [0, 0, 1], LEAD);
  // ---- its upper half
  const G = 2.95, up = [[G, -G], [G, G], [-G, G], [-G, -G]];
  up.forEach((p, i) => {
    const w = wall(p, up[(i + 1) % 4]), c = G;
    // wider at the foot
    for (const [h0, h1, o0, o1] of [[13.7, 16.2, 1.5, 0.8], [16.2, 19, 0.8, 0.25], [19, 19.9, 0.25, 0]]) face([w.at(-o0, h0, o0), w.at(2 * G + o0, h0, o0), w.at(2 * G + o1, h1, o1), w.at(-o1, h1, o1)], [w.n[0], w.n[1], 0.2], WHITE);
    flat(w, 0, 2 * G, 19.9, 23.3, PORTLAND);
    if (i !== 1) { block(w, c - 1.5, c + 1.5, 19.85, 23, 0, 0.1, WHITE), picture(w, 'clock', c - 1.32, c + 1.32, 20.1, 22.74, 0.12); }
    block(w, 0, 2 * G, 23.15, 23.45, 0, 0.18, WHITE, 23.3);
    const lights = { c, half: 1.02, foot: 24.1, spring: 28.6, top: 30.6, deep: 0.45 };
    window_(w, 0, 2 * G, 23.3, 34, lights, 'belfry', PORTLAND), hood(w, { ...lights, half: 1.1, top: 30.75 }, 0.2, 0.16, WHITE, 1.5);
    hood(w, { ...lights, half: 1.4, top: 31.2 }, 0.14, 0.1, WHITE, 1.9);
    for (const s of [-1, 1]) block(w, c + s * 1.62 - 0.12, c + s * 1.62 + 0.12, 23.4, 33.2, 0, 0.12, WHITE), block(w, c + s * 0.7 - 0.05, c + s * 0.7 + 0.05, 32.1, 33.2, 0, 0.08, WHITE);
    block(w, 0, 2 * G, 33.2, 33.55, 0, 0.24, WHITE, 33.4);
    wavy(w, 0.6, 2 * G - 0.6, 33.9, 1.3, 0.08, TINT(WHITE), 1.2);
    { const [b, a] = w.at(c, 0, -0.05); spike(b, a, 34, 0.2, 1.5, 1.7, WHITE, 3); }
    const [b, a] = p;
    round(b, a, 14.5, 19.5, 1.15, 0.86, WHITE), round(b, a, 19.5, 35.6, 0.86, 0.8, WHITE);
    for (const h of [23.2, 28.4, 33.2]) round(b, a, h, h + 0.3, 1.02, 0.9, WHITE), round(b, a, h - 0.12, h, 0.86, 1.02, WHITE, 8, 0.7);
    round(b, a, 35.45, 35.6, 0.8, 0.98, WHITE, 8, 0.7), round(b, a, 35.6, 35.9, 0.98, 0.98, WHITE), lid(b, a, 35.9, 0.98, WHITE);
    spike(b, a, 35.8, 0.46, 1.2, 3.8, WHITE, 6);
  });
  roof([[G, G, 34], [-G, G, 34], [-G, -G, 34], [G, -G, 34]], [0, 0, 1], LEAD);

  // ---- the nave: five bays, by turns a tall window and a cloth
  const NE = 10.5, NW = -11.7, S0 = 7.35, S1 = 34.2, CE = 5.9, CW = -7.1, LINES = [8, 13.2, 18.5, 23.8, 29.1, 34.2];
  for (const [w, east] of [[wall([NE, S0], [NE, S1]), true], [wall([NW, S1], [NW, S0]), false]]) {
    const T = a => (east ? a - S0 : S1 - a);
    flat(w, 0, w.l, -1.5, 1.5, OLD, 0.25), block(w, 0, w.l, 1.5, 1.75, 0, 0.25, OLD, 1.55);
    for (let i = 0; i < 5; i++) {
      const [t0, t1] = [T(i ? LINES[i] : S0), T(LINES[i + 1])].sort((a, b) => a - b), c = (t0 + t1) / 2, h = { c, half: 1.35, foot: 2.2, spring: 8.4, top: 10.6, deep: 0.55 };
      if (i % 2) window_(w, t0, t1, 1.5, 11.6, h, 'nave', PORTLAND), hood(w, { ...h, half: 1.45, top: 10.75 }, 0.2, 0.15, WHITE);
      else flat(w, t0, t1, 1.5, 11.6, PORTLAND), picture(w, ['bannerA', 'bannerB', 'bannerC'][(i / 2 + (east ? 0 : 1)) % 3], c - 1.6, c + 1.6, 2.3, 10.3, 0.12);
    }
    flat(w, 0, w.l, 11.6, 12.4, PORTLAND), block(w, 0, w.l, 11.45, 11.75, 0, 0.2, OLD, 11.6), block(w, 0, w.l, 12.3, 12.6, -0.4, 0.14, OLD, 12.45);
    for (const a of LINES) {
      const t = T(a), [b, y] = w.at(t, 0, 0.12);
      stepped(w, Math.min(w.l - 0.5, Math.max(0.5, t)), 1, [[-1.5, 1.6, 0.85], [1.6, 6.2, 0.65], [6.2, 10.4, 0.45], [10.4, 12.9, 0.3]], PORTLAND);
      spike(b, y, 12.6, 0.36, 1.3, 2.9, PORTLAND, 5);
    }
    // the upper wall over the aisle, with its low windows
    const v = east ? wall([CE, S0], [CE, S1]) : wall([CW, S1], [CW, S0]);
    flat(v, 0, v.l, 12.2, 16.1, PORTLAND), block(v, 0, v.l, 15.6, 15.85, 0, 0.15, OLD, 15.75);
    wavy(v, 0, v.l, 16, 1.4, 0.05, TINT(PORTLAND), 1.75);
    for (let i = 0; i < 5; i++) { const c = T((LINES[i] + LINES[i + 1]) / 2), [b, a] = v.at(T(LINES[i]), 0, 0.05); picture(v, 'small', c - 1, c + 1, 14.1, 14.95, 0.03), block(v, c - 1.15, c + 1.15, 14.98, 15.12, 0, 0.16, OLD); if (i) block(v, T(LINES[i]) - 0.3, T(LINES[i]) + 0.3, 12.2, 16.2, 0, 0.3, PORTLAND), spike(b, a, 16.2, 0.25, 1.4, 2.1, PORTLAND, 4); }
    const m = east ? [NE, CE] : [NW, CW];
    roof([[m[0], S0, 12.2], [m[0], S1, 12.2], [m[1], S1, 13.1], [m[1], S0, 13.1]], [0, 0, 1], LEAD);
    const r = (CE + CW) / 2;
    roof([[m[1], S0, 16.2], [m[1], S1, 16.2], [r, S1, 17.1], [r, S0, 17.1]], [0, 0, 1], LEAD);
    face([[m[0], S1, -1.5], [m[1], S1, -1.5], [m[1], S1, 13.1], [m[0], S1, 12.2]], [0, 1, 0], PORTLAND);
    // the end of the aisle, beside the tower, with a narrow window
    const e = east ? wall([F, S0], [NE, S0]) : wall([NW, S0], [-F, S0]), n = { c: e.l / 2 - (east ? 0.1 : -0.4), half: 0.75, foot: 3, spring: 8.4, top: 10, deep: 0.45 };
    const s = east ? wall([CW, S0], [CE, S0]) : null;
    window_({ ...e }, 0, e.l, -1.5, 12.5, n, 'chapel', PORTLAND), hood(e, { ...n, half: 0.83, top: 10.15 }, 0.16, 0.12, WHITE);
    if (s) flat(s, 0, s.l, 12, 16.9, PORTLAND);
    { const q = east ? wall([CE, S0], [NE, S0]) : wall([NW, S0], [CW, S0]); flat(q, 0, q.l, 12.5, 13.1, PORTLAND); }
  }

  // ---- the end towards The Level, of yellow stone, higher than the nave
  const XE = 5.4, XW = -5.5, A0 = 34, A1 = 56.2, HIGH = 17.3;
  for (const w of [wall([XE, A0], [XE, A1]), wall([XW, A1], [XW, A0])]) {
    const east = w.n[0] > 0, T = a => (east ? a - A0 : A1 - a);
    flat(w, 0, w.l, -1.5, 2.6, OLD, 0.3), block(w, 0, w.l, 2.6, 2.95, 0, 0.34, SAND, 2.7), flat(w, 0, w.l, 2.9, 12, SAND), block(w, 0, w.l, 7.9, 8.15, 0, 0.14, SAND, 8), block(w, 0, w.l, 11.7, 11.95, 0, 0.14, SAND, 11.8);
    const at = [36.7, 39.1, 42.9, 45.3, 49.1, 51.5].map(T).sort((a, b) => a - b), cut = [0, ...at.slice(1).map((t, i) => (t + at[i]) / 2), w.l];
    at.forEach((c, i) => { const h = { c, half: 0.85, foot: 12.3, spring: 14.3, top: 15.5, deep: 0.4 }; window_(w, cut[i], cut[i + 1], 12, HIGH, h, 'upper', SAND), hood(w, { ...h, half: 0.93, top: 15.62 }, 0.15, 0.12, SAND); });
    block(w, 0, w.l, 16.5, 16.75, 0, 0.18, SAND, 16.6), block(w, 0, w.l, HIGH - 0.15, HIGH + 0.15, -0.4, 0.15, SAND);
    // the corner towards the north
    stepped(w, T(A1 - 0.8), 1.35, [[-1.5, 2.7, 1.7], [2.7, 8, 1.35], [8, 12, 0.9], [12, 16, 0.5]], SAND);
    roof([[east ? XE : XW, A0, HIGH], [east ? XE : XW, A1, HIGH], [0, A1, HIGH + 0.7], [0, A0, HIGH + 0.7]], [0, 0, 1], LEAD);
    for (const b of [0, 0.95]) spike((east ? 1 : -1) * (5.2 - b), A1 - 0.1 - b * 0.5, HIGH + 0.4, 0.33, 1.1, 2.4, SAND, 4);
  }
  { // the great north window
    const w = wall([XE, A1], [XW, A1]), c = w.l / 2, h = { c, half: 3.45, foot: 7, spring: 11.4, top: 15.3, deep: 0.7 };
    flat(w, 0, w.l, -1.5, 2.6, OLD, 0.3), block(w, 0, w.l, 2.6, 2.95, 0, 0.34, SAND, 2.7);
    window_(w, 0, w.l, 2.9, HIGH, h, 'north', SAND), hood(w, { ...h, half: 3.55, top: 15.45 }, 0.28, 0.2, SAND), block(w, 0.5, w.l - 0.5, 6.7, 6.95, 0, 0.2, SAND, 6.8);
    for (const t of [2.6, 5.4, 8.2]) block(w, t - 0.65, t + 0.65, 0.5, 1.75, 0.28, 0.31, col('#23282c'));
    // its top goes up in steps towards the middle
    for (const [half, h0, h1] of [[4.6, HIGH, 17.9], [3.4, 17.9, 18.4], [2.1, 18.4, 18.8]]) block(w, c - half, c + half, h0, h1, -0.5, 0.06, SAND), block(w, c - half - 0.08, c + half + 0.08, h1, h1 + 0.14, -0.58, 0.16, OLD);
    spike(...w.at(c, 0, -0.2).slice(0, 2), 18.9, 0.16, 0.3, 0.6, SAND, 0);
    for (const t of [0.65, w.l - 0.65]) stepped(w, t, 1.3, [[-1.5, 2.7, 2], [2.7, 7, 1.6], [7, 11.8, 1.1], [11.8, 15.6, 0.6]], SAND);
    const v = wall([XW, A0], [XE, A0]);
    flat(v, 0, v.l, 16, HIGH + 0.1, SAND);
  }
  // the lower chapels on both sides of it: battlements, wide windows, and a door on the east side
  const low = (w, bays, lines, color = SAND) => {
    flat(w, 0, w.l, -1.5, 1.2, OLD, 0.3), block(w, 0, w.l, 1.2, 1.5, 0, 0.32, color, 1.3);
    let t = 0;
    for (const [end, c, half, foot, top] of bays) { const h = { c, half, foot, spring: top - half * 0.75, top, deep: 0.5 }; window_(w, t, end, 1.2, 11.2, h, 'chapel', color), hood(w, { ...h, half: half + 0.1, top: top + 0.12 }, 0.2, 0.16, color); t = end; }
    flat(w, t, w.l, 1.2, 11.2, color), flat(w, 0, w.l, 11.2, 12, color), block(w, 0, w.l, 11, 11.3, 0, 0.2, color, 11.1), teeth(w, 0, w.l, 12, 0.65, 0.06, color);
    for (const q of lines) { const [b, a] = w.at(q, 0, 0.1); stepped(w, q, 0.95, [[-1.5, 1.4, 1.15], [1.4, 6, 0.9], [6, 10, 0.55], [10, 12.4, 0.3]], color), spike(b, a, 12.3, 0.33, 1.2, 2.9, color, 4); }
  };
  const QE = 11.2, QW = -11;
  low(wall([QE, S1 - 0.6], [QE, 50.6]), [[9, 6.4, 1.15, 5.7, 9.3], [w3(49.9) - 1.5, w3(46.8), 1.2, 4, 9]], [1.4, w3(43.9), w3(49.9)]);
  low(wall([QE, 50.6], [XE, 50.6]), [[5.8, 3.2, 1.55, 4, 9.6]], [0.55]);
  low(wall([QW, 50.6], [QW, S1 - 0.6]), [[8, 4, 1.2, 9.5, 11]], [0.6, 8, 16]);
  low(wall([XW, 50.6], [QW, 50.6]), [[5.5, 2.75, 1.4, 4.5, 9.4]], [4.95]);
  function w3(a) { return a - S1 + 0.6; }
  roof([[QE, S1 - 0.6, 11.9], [QE, 50.6, 11.9], [XE, 50.6, 12.3], [XE, S1 - 0.6, 12.3]], [0, 0, 1], LEAD), roof([[QW, S1 - 0.6, 11.9], [QW, 50.6, 11.9], [XW, 50.6, 12.3], [XW, S1 - 0.6, 12.3]], [0, 0, 1], LEAD);
  flat(wall([NE - 0.1, S1 - 0.6], [QE, S1 - 0.6]), 0, QE - NE + 0.1, -1.5, 12.6, SAND);
  { // the door stands forward under a stone roof
    const w = wall([12.35, 37.9], [12.35, 42.1]), h = { c: 2.1, half: 0.75, foot: 0.05, spring: 1.75, top: 2.6, deep: 0.4 };
    window_(w, 0, w.l, -0.1, 3.9, h, 'oak', SAND), hood(w, { ...h, half: 0.85, top: 2.75 }, 0.2, 0.12, SAND), block(w, -0.15, w.l + 0.15, 3.8, 5.1, -1.3, 0.2, SAND, 4);
    for (const [p, q] of [[[11, 37.9], [12.35, 37.9]], [[12.35, 42.1], [11, 42.1]]]) { const v = wall(p, q); flat(v, 0, v.l, -1.5, 4, SAND); }
  }

  // ---- the long low hall on the York Place side
  const HE = -11.3, HW = -21.7, H0 = 33.2, H1 = 57.7, EAVE = 4.4, RIDGE = 8.1, M = (HE + HW) / 2;
  {
    const w = wall([HW, H1], [HW, H0]), T = a => H1 - a;
    flat(w, 0, w.l, -1.5, EAVE, PLASTER), block(w, 0, w.l, -1.5, 0.6, 0, 0.16, OLD, 0.5), block(w, 0, w.l, EAVE - 0.3, EAVE - 0.05, 0, 0.2, SAND);
    for (const a of [55.4, 48, 44.2, 40.4]) picture(w, 'mullion', T(a) - 1.1, T(a) + 1.1, 1.9, 3.75, 0.02), block(w, T(a) - 1.25, T(a) + 1.25, 1.72, 1.9, 0, 0.14, SAND), block(w, T(a) - 1.25, T(a) + 1.25, 3.75, 3.95, 0, 0.14, SAND);
    for (const a of [57.4, 50, 46.1, 42.3, 38.4, 33.6]) stepped(w, T(a), 0.6, [[-1.5, 1, 0.45], [1, 3.2, 0.3]], SAND);
    picture(w, 'red', T(36.4) - 0.6, T(36.4) + 0.6, 0, 2.7, 0.03), block(w, T(36.4) - 0.75, T(36.4) + 0.75, 2.7, 2.9, 0, 0.14, SAND), picture(w, 'mullion', T(36.4) - 0.6, T(36.4) + 0.6, 3, 3.8, 0.03);
    { // the porch
      const v = wall([-23.4, 53.2], [-23.4, 50.5]), d = { c: 1.35, half: 0.7, foot: 0.05, spring: 1.9, top: 2.5, deep: 0.3 };
      window_(v, 0, v.l, -0.1, 3.3, d, 'red', PLASTER), block(v, -0.1, v.l + 0.1, 3.2, 3.6, -1.8, 0.12, SAND, 3.45);
      for (const [p, q] of [[[HW, 53.2], [-23.4, 53.2]], [[-23.4, 50.5], [HW, 50.5]]]) flat(wall(p, q), 0, 1.7, -1.5, 3.3, PLASTER);
    }
    for (const [v, s] of [[wall([HE, H1], [HW, H1]), 1], [wall([HW, H0], [HE, H0]), -1]]) {
      const h = { c: v.l / 2, half: 1.55, foot: 1.7, spring: 4.1, top: 5.4, deep: 0.35 };
      window_(v, v.l / 2 - 2, v.l / 2 + 2, -1.5, EAVE + 1.1, h, 'gable', PLASTER), flat(v, 0, v.l / 2 - 2, -1.5, EAVE, PLASTER), flat(v, v.l / 2 + 2, v.l, -1.5, EAVE, PLASTER), hood(v, { ...h, half: 1.65, top: 5.5 }, 0.18, 0.12, SAND);
      // the wall under the slopes: from the corners, and over the window
      const c = v.l / 2, k = 1.1 / (RIDGE - EAVE);
      face([v.at(c * k, EAVE + 1.1), v.at(v.l - c * k, EAVE + 1.1), v.at(c, RIDGE + 0.1)], v.n, PLASTER);
      for (const m of [-1, 1]) face([v.at(c + m * c, EAVE), v.at(c + m * 2, EAVE), v.at(c + m * 2, EAVE + 1.1), v.at(c + m * c * (1 - k), EAVE + 1.1)], v.n, PLASTER);
      for (const m of [-1, 1]) { const e = m < 0 ? 0 : v.l, L = [v.at(e, EAVE - 0.1, 0.1), v.at(c, RIDGE + 0.05, 0.1)]; face([L[0], L[1], [L[1][0], L[1][1], RIDGE + 0.4], [L[0][0], L[0][1], EAVE + 0.25]], v.n, SAND); face([[...v.at(e, 0, 0.1).slice(0, 2), EAVE + 0.25], [...v.at(c, 0, 0.1).slice(0, 2), RIDGE + 0.4], [...v.at(c, 0, -0.3).slice(0, 2), RIDGE + 0.4], [...v.at(e, 0, -0.3).slice(0, 2), EAVE + 0.25]], [0, 0, 1], SAND); }
    }
    flat(wall([HE, H0], [HE, H1]), 0, H1 - H0, -1.5, EAVE, PLASTER);
    for (const [b, s] of [[HW - 0.25, -1], [HE + 0.2, 1]]) roof([[b, H0, EAVE - 0.05], [b, H1, EAVE - 0.05], [M, H1, RIDGE], [M, H0, RIDGE]], [s * 0.7, 0, 1], SLATE);
  }
  return S;
}

export function church(city, scene) {
  if (city.church === undefined) return null;
  const S = build(city.floor(...spot(0, 0))), m = S.mesh(material());
  m.castShadow = m.receiveShadow = true;
  m.updateMatrix();
  scene.add(m);
  return m;
}
