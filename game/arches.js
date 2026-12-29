// Draws what archesdata.js lists: the shops, bars and doors in the sea wall between the i360 and the pier, the boats and parasols in front of
// them, and Shelter Hall. Made by looking at photographs, which are not used here: every door and window is painted below. No logos.
import { thin } from './lean.js';
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';
import { ARCHES, PAINTED, COLUMNS, KIOSKS, TABLES, BOATS, HALL } from './archesdata.js';

const WIDE = 1024, TALL = 2048, AWAY = 170, ROW = 64;
const TILE = Object.fromEntries(['door', 'doors', 'shutter', 'shop', 'bar', 'glass', 'office', 'lattice', 'museum', 'club', 'art', 'hall'].map((k, i) => [k, [(i % 4) * 256, (i >> 2) * 256, 256, 256]]));
Object.assign(TILE, { plain: [0, 768, 128, 128], brick: [0, 1792, 512, 256], rail: [256, 768, 256, 128], round: [512, 768, 128, 128], pavilion: [640, 768, 256, 128], plank: [896, 768, 128, 128] });
const words = [...new Set([...ARCHES.map(a => a[3].sign && `${a[3].sign}|${a[3].board}|${a[3].ink || '#f4f1e8'}`), ...KIOSKS.map(k => `${k[5]}|${k[6]}|#f4f1e8`), 'Shelter Hall|#7c3a2c|#efe6d2'].filter(Boolean))];
words.forEach((t, i) => (TILE[t] = [(i % 3) * 341, 896 + ((i / 3) | 0) * ROW, 341, ROW]));

function picture() {
  const [A, M] = [0, 1].map(() => { const c = document.createElement('canvas'); (c.width = WIDE), (c.height = TALL); return c.getContext('2d', { willReadFrequently: true }); });
  for (const [g, c] of [[A, '#fff'], [M, '#fff']]) (g.fillStyle = c), g.fillRect(0, 0, WIDE, TALL);
  let r = 77;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const at = (k, f) => { const [x, y, w, h] = TILE[k]; for (const g of [A, M]) g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), g.translate(x, y); f(w, h); for (const g of [A, M]) g.restore(); };
  const box = (c, x, y, w, h, g = A) => ((g.fillStyle = c), g.fillRect(x, y, w, h)), dim = (x, y, w, h, k = 0.3) => box(`rgba(24,20,18,${k})`, x, y, w, h);
  const line = (c, w, pts, g = A) => { (g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))), g.stroke(); };
  const glass = (x, y, w, h, warm = 0) => { const g = A.createLinearGradient(x, y, x + w * 0.4, y + h); g.addColorStop(0, '#7f97a2'), g.addColorStop(0.3, '#3a4850'), g.addColorStop(1, '#171b1e'), box(g, x, y, w, h); for (let i = 0; i < warm; i++) box(['#c98f4a', '#d8c8a0', '#a8483a', '#5a8a94', '#e8e2d0'][(rnd() * 5) | 0], x + 3 + rnd() * (w - 14), y + h * 0.35 + rnd() * h * 0.55, 4 + rnd() * 9, 4 + rnd() * 8); dim(x, y, w, 3, 0.5); };
  const dirt = (w, h, n = 10) => { for (let i = 0; i < n; i++) dim(rnd() * w, h * 0.4 + rnd() * h * 0.5, 2 + rnd() * 12, 20 + rnd() * 70, rnd() * 0.07); };
  const leaf = (x, y, w, h) => { box('#f4f4f2', x, y, w, h), dim(x, y, 2, h, 0.45), dim(x + w - 2, y, 2, h, 0.45); for (const [a, b] of [[0.06, 0.4], [0.52, 0.42]]) dim(x + w * 0.14, y + h * a, w * 0.72, h * b, 0.1), dim(x + w * 0.14, y + h * a, w * 0.72, 2, 0.3); };
  at('door', (w, h) => { box('#f2f2f0', 0, 0, w, h), dim(0, 76, w, 5, 0.3), leaf(30, 84, 196, 172), box('#333', 190, 170, 10, 18), dirt(w, h, 5); });
  at('doors', (w, h) => { box('#f2f2f0', 0, 0, w, h), glass(84, 40, 88, 34), box('#f2f2f0', 126, 40, 4, 34), dim(0, 96, w, 5, 0.35), leaf(34, 102, 92, 154), leaf(130, 102, 92, 154), box('#8b8f92', 40, 214, 82, 40), box('#8b8f92', 134, 214, 82, 40), dirt(w, h, 8); });
  at('shutter', (w, h) => { box('#d8d8d6', 0, 0, w, h); for (let i = 0; i < 5; i++) glass(16 + i * 46, 24, 40, 60); dim(0, 92, w, 6, 0.5), box('#f4f4f2', 16, 98, 224, 158); for (let y = 100; y < h; y += 8) dim(16, y, 224, 2.5, 0.28); dirt(w, h, 8); });
  at('shop', (w, h) => { box('#ececea', 0, 0, w, h); for (let i = 0; i < 5; i++) glass(14 + i * 47, 18, 40, 62); dim(0, 82, w, 4, 0.4), dim(0, 122, w, 5, 0.45), glass(14, 130, 78, 88, 9), glass(164, 130, 78, 88, 9), glass(102, 130, 52, 120, 3), dim(14, 222, 78, 28, 0.14), dim(164, 222, 78, 28, 0.14), box('#ececea', 126, 130, 4, 120), dim(0, 250, w, 6, 0.6); });
  at('bar', (w, h) => { box('#26282b', 0, 0, w, h); for (let i = 0; i < 6; i++) glass(8 + i * 41, 14, 34, 66, 0); box('#1a1b1d', 0, 82, w, 42); for (let i = 0; i < 4; i++) glass(8 + i * 62, 130, 54, 112, 5), box('#4b3a2c', 33 + i * 62, 130, 4, 118); box('rgba(255,190,110,.13)', 0, 126, w, 118), dim(0, 246, w, 10, 0.6); });
  at('glass', (w, h) => { box('#3a3d40', 0, 0, w, h); for (let i = 0; i < 5; i++) for (const [y, b] of [[12, 56], [74, 48], [130, 116]]) glass(6 + i * 50, y, 44, b, y > 100 ? 3 : 0); });
  at('office', (w, h) => { box('#f2f2f0', 0, 0, w, h); for (let i = 0; i < 4; i++) glass(20 + i * 56, 30, 48, 48); dim(0, 84, w, 4, 0.35), glass(36, 134, 84, 56, 3), box('#4fae9c', 152, 132, 62, 124), glass(162, 142, 42, 50), box('#4fae9c', 30, 128, 96, 6), dirt(w, h, 7); });
  at('lattice', (w, h) => { box('#8a3f30', 0, 0, w, h); for (let i = -14; i < 28; i++) line('#5a1f18', 5, [[i * 16, 0], [i * 16 + 128, 128]]), line('#a8503e', 5, [[i * 16, 0], [i * 16 - 128, 128]]); box('#9a4a38', 0, 118, w, h); for (let y = 124; y < h; y += 9) dim(0, y, w, 1.5, 0.3); box('#e8ddb4', 66, 108, 124, 148), leafy(74, 116, 52), leafy(130, 116, 52), box('#2f5a7a', 16, 148, 38, 22), box('#f4f4f0', 20, 156, 30, 3); function leafy(x, y, b) { dim(x, y, b, 136, 0.1), dim(x, y, 2, 136, 0.4), dim(x + b, y, 2, 136, 0.4); } });
  at('museum', (w, h) => { box('#2b2e30', 0, 0, w, h); for (let y = 0; y < h; y += 11) dim(0, y, w, 2, 0.6), box('rgba(255,255,255,.07)', 0, y + 3, w, 2); box('#e8ddb4', 60, 92, 136, 50); for (let i = 0; i < 6; i++) glass(65 + i * 21.5, 97, 17, 40); box('#e8ddb4', 96, 160, 66, 96), dim(128, 160, 2, 96, 0.4), box('#8c2a26', 24, 164, 54, 16), box('#8c2a26', 180, 164, 54, 16), box('#caa23c', 74, 66, 108, 10); });
  at('club', (w, h) => { box('#f2f2f0', 0, 0, w, h), glass(20, 24, 216, 56), box('#d8d8d4', 92, 24, 72, 56); for (let y = 28; y < 80; y += 7) dim(92, y, 72, 3, 0.35); box('#22304c', 0, 84, w, 42), box('#141518', 72, 130, 112, 126), leaf(20, 130, 52, 126), leaf(184, 130, 52, 126); for (const [x, c] of [[26, '#7a3a9c'], [48, '#3a5ab8'], [190, '#c03a6c'], [212, '#4a3aa8']]) box(c, x, 146, 18, 50); });
  at('art', (w, h) => { box('#e8e6e0', 0, 0, w, h); for (let i = 0; i < 26; i++) { const x = 10 + (i % 6) * 40 + rnd() * 8, y = 36 + ((i / 6) | 0) * 42, c = `hsl(${rnd() * 360} ${30 + rnd() * 45}% ${35 + rnd() * 35}%)`; box('#2a2a2a', x - 2, y - 2, 32, 34), box(c, x, y, 28, 30), box(`hsl(${rnd() * 360} 50% 60%)`, x + 6, y + 8, 14, 10); } box('#1b1c1e', 100, 120, 60, 136), box('rgba(255,220,160,.25)', 104, 124, 52, 130); });
  // Shelter Hall's big window: two storeys of glass, a balcony between them
  at('hall', (w, h) => { box('#8a4837', 0, 0, w, h); for (let y = 0; y < h; y += 5) dim(0, y, w, 1, 0.25); A.fillStyle = '#e4dcc8', A.beginPath(), A.moveTo(20, 122), A.lineTo(20, 74), A.quadraticCurveTo(128, -14, 236, 74), A.lineTo(236, 122), A.fill(); A.save(), A.beginPath(), A.moveTo(36, 122), A.lineTo(36, 82), A.quadraticCurveTo(128, 12, 220, 82), A.lineTo(220, 122), A.clip(); for (let i = 0; i < 5; i++) glass(36 + i * 37.5, 20, 33, 102); A.restore(); for (let i = 0; i < 4; i++) glass(38 + i * 46, 144, 40, 108, 2); box('#e4dcc8', 14, 124, 228, 8), dim(14, 132, 228, 4, 0.5), box('#39424a', 20, 104, 216, 3); for (let x = 22; x < 236; x += 8) box('#39424a', x, 104, 2, 20); });
  at('plain', (w, h) => (box('#f6f5f1', 0, 0, w, h), dirt(w, h, 12)));
  // 4 m of wall, 2 m high
  at('brick', (w, h) => { box('#8d8074', 0, 0, w, h); for (let j = 0; j < 26; j++) for (let i = -1; i < 18; i++) { const c = rnd(), k = 0.78 + rnd() * 0.4, [a, b, d] = c > 0.9 ? [104, 62, 56] : [150, 72, 54]; box(`rgb(${a * k},${b * k},${d * k})`, i * 28.44 + (j % 2) * 14.22 + 1, j * 9.85 + 1, 26.4, 8); } dirt(w, h, 9); });
  at('plank', (w, h) => { box('#f2f2ee', 0, 0, w, h); for (let y = 0; y < h; y += 16) dim(0, y, w, 3, 0.4); });
  at('pavilion', (w, h) => { box('#d8d2c2', 0, 0, w, h); for (let i = 0; i < 6; i++) glass(6 + i * 42, 26, 36, 80); dim(0, 0, w, 14, 0.4), dim(0, 110, w, 4, 0.3); });
  at('round', (w, h) => { A.fillStyle = '#8a4837', A.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 5) dim(0, y, w, 1, 0.25); for (const [q, c] of [[46, '#e4dcc8'], [36, '#3f6f8c']]) (A.fillStyle = c), A.beginPath(), A.arc(64, 64, q, 0, 7), A.fill(); line('#e4dcc8', 4, [[64, 28], [64, 100]]), line('#e4dcc8', 4, [[28, 64], [100, 64]]); });
  at('rail', (w, h) => { box('#000', 0, 0, w, h, M); for (const [g, c] of [[A, '#5cc3b0'], [M, '#fff']]) { box(c, 0, 0, w, h, g === A ? A : { fillRect() {} }), box(g === A ? '#7a5a45' : c, 0, 4, w, 10, g), box(c, 0, 112, w, 9, g); for (const x of [0, 128]) line(c, 8, [[x, 18], [x + 128, 112]], g), line(c, 8, [[x + 128, 18], [x, 112]], g), box(c, x, 0, 14, h, g), (g.fillStyle = c), g.beginPath(), g.arc(x + 71, 64, 20, 0, 7), g.fill(); } });
  words.forEach(t => { const [s, b, ink] = t.split('|'); at(t, (w, h) => { box(b, 0, 0, w, h), dim(0, h - 4, w, 4, 0.35), (A.fillStyle = ink), (A.font = '600 38px Georgia, serif'), (A.textAlign = 'center'), (A.textBaseline = 'middle'), A.fillText(s, w / 2, h / 2 + 1, w - 22); }); });
  const a = A.getImageData(0, 0, WIDE, TALL).data, m = M.getImageData(0, 0, WIDE, TALL).data;
  for (let i = 3; i < a.length; i += 4) a[i] = m[i - 1];
  const t = thin(new THREE.DataTexture(new Uint8Array(a.buffer), WIDE, TALL));
  t.colorSpace = THREE.SRGBColorSpace, (t.magFilter = THREE.LinearFilter), (t.minFilter = THREE.LinearMipmapLinearFilter), (t.generateMipmaps = true), (t.anisotropy = 8), (t.needsUpdate = true);
  return t;
}
const kept = new Map(), C = h => kept.get(h) ?? (kept.set(h, col(h)), kept.get(h)), WHITE = [255, 255, 255];

export function arches(city, scene) {
  if (!city.shore) return;
  const S = city.shore, w = S.wall.kings, mat = new THREE.MeshLambertMaterial({ map: picture(), vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide });
  // how high the ground or the ramp above a spot is, over the foot of the wall
  const over = (x, o) => { const [px, , pz] = w.at(w.byX(x), o - 0.4), l = S.wayCells.get(S.key(px, pz)) || [], h = Math.max(-99, ...l.map(q => q.high(px, pz) ?? -99)); return h - w.foot(w.byX(x)); };
  const make = (x0, x1, near) => {
    const P = new Pen(true), mine = x => x >= x0 && x < x1, O = w.at(w.byX(x0));
    const uv = (tile, u, v) => { const [X, Y, W, H] = TILE[tile]; return [(X + 1.5 + u * (W - 3)) / WIDE, (Y + H - 1.5 - v * (H - 3)) / TALL]; };
    // corners as [x, y, z, u, v] in the world
    const poly = (q, tile, color = WHITE, k = 1) => { const e = [0, 1, 2].map(i => q[1][i] - q[0][i]), f = [0, 1, 2].map(i => q[2][i] - q[0][i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1; for (let i = 1; i + 1 < q.length; i++) for (const p of [q[0], q[i], q[i + 1]]) P.v(p[0] - O[0], p[1], p[2] - O[2], n[0] / l, n[1] / l, n[2] / l, color, k, ...uv(tile, p[3], p[4])); };
    const V = (s, o, y, u = 0.5, v = 0.5) => { const p = edge0 ? edge0(s, o) : w.at(s, o); return [p[0], y, p[2], u, v]; };
    // in front of the wall, or, for what is under a ramp or stairs, along the edge of those: these are straight where the wall bends
    let edge0 = null;
    const along = (x, out) => { if (!out) return null; const c = w.at(w.byX(x), out); let best = null; for (const q of S.ways) for (const g of q.seg) { const t = (c[0] - g.a[0]) * g.dx + (c[2] - g.a[1]) * g.dz, d = Math.abs((c[2] - g.a[1]) * g.dx - (c[0] - g.a[0]) * g.dz); if (t > 0 && t < g.l && d < q.half + 1.5 && (!best || d < best.d)) best = { d, t, g, q }; } if (!best) return null; const { g, q, t } = best, e = g.dx > 0 ? 1 : -1, s = w.byX(x); return (at, o) => { const m = t + (at - s) * e, r = (q.half + 0.02 + o - out) * e; return [g.a[0] + g.dx * m - g.dz * r, 0, g.a[1] + g.dz * m + g.dx * r]; }; };
    const panel = (s0, s1, y0, y1, o, tile, color, k, v1 = 1) => poly([V(s0, o, y0, 0, 0), V(s1, o, y0, 1, 0), V(s1, o, y1, 1, v1), V(s0, o, y1, 0, v1)], tile, color, k);
    const box = (s0, s1, y0, y1, o0, o1, color, tile = 'plain') => { panel(s0, s1, y0, y1, o1, tile, color); poly([V(s0, o0, y0, 0, 0), V(s0, o1, y0, 1, 0), V(s0, o1, y1, 1, 1), V(s0, o0, y1, 0, 1)], tile, color, 0.85), poly([V(s1, o1, y0, 0, 0), V(s1, o0, y0, 1, 0), V(s1, o0, y1, 1, 1), V(s1, o1, y1, 0, 1)], tile, color, 0.85), poly([V(s0, o1, y1), V(s1, o1, y1), V(s1, o0, y1), V(s0, o0, y1)], tile, color); };
    for (let i = 0; i + 1 < w.pts.length; i++) {
      const [a, b] = [w.pts[i], w.pts[i + 1]], mid = (a[0] + b[0]) / 2;
      if (!mine(mid) || w.bare((a[2] + b[2]) / 2)) continue;
      for (let y0 = Math.min(w.low[i], w.low[i + 1]) - 0.5, t = Math.max(w.up[i], w.up[i + 1]), k = 0; y0 + k < t; k += 2) { const top = c => Math.min(y0 + k + 2, c), f = c => Math.max(0, (top(c) - y0 - k) / 2), u = (b[2] - a[2]) / 4; poly([[a[0], y0 + k, a[1], 0, 0], [b[0], y0 + k, b[1], u, 0], [b[0], Math.max(y0 + k, top(w.up[i + 1])), b[1], u, f(w.up[i + 1])], [a[0], Math.max(y0 + k, top(w.up[i])), a[1], 0, f(w.up[i])]], 'brick'); }
    }
    for (const R of city.shelters) {
      // open in front and behind, a glass wall along the middle and at the ends, white iron posts, and a tiled roof with wide eaves
      if (!mine(R[0][0])) continue;
      const m = [0, 1].map(j => R.reduce((s, p) => s + p[j] / 4, 0)), y = city.floor(m[0], m[1]) + 0.05, at = (a, b, h, u = 0.5, v = 0.5) => { const p = [0, 1].map(j => R[1][j] + (R[0][j] - R[1][j]) * a + (R[2][j] - R[1][j]) * b); return [p[0], h, p[1], u, v]; }, c = C('#e9e4d4'), G = 'pavilion';
      for (const [a, b, d, e] of [[0.06, 0.5, 0.94, 0.5], [0.06, 0.12, 0.06, 0.88], [0.94, 0.12, 0.94, 0.88]]) poly([at(a, b, y, 0, 0), at(d, e, y, 1, 0), at(d, e, y + 2.4, 1, 1), at(a, b, y + 2.4, 0, 1)], G);
      const E = [[-0.09, 1.2], [1.09, 1.2], [1.09, -0.2], [-0.09, -0.2]], T = [[0.24, 0.5], [0.76, 0.5]], z = y + 2.4, q = ([a, b], h) => at(a, b, h);
      poly(E.map(p => q(p, z)), 'plain', c, 0.75), E.forEach((p, i) => { const n = E[(i + 1) % 4]; poly([q(p, z), q(n, z), q(n, z + 0.22), q(p, z + 0.22)], 'plain', c); });
      const L = C('#a09a90'), r = E.map(p => q(p, z + 0.22)), [t0, t1] = T.map(p => q(p, z + 1.25));
      poly([r[0], r[1], t1, t0], 'plank', L), poly([r[1], r[2], t1], 'plank', L, 0.9), poly([r[2], r[3], t0, t1], 'plank', L, 0.95), poly([r[3], r[0], t0], 'plank', L, 0.9);
      if (near) { for (const a of [0.04, 0.5, 0.96]) for (const b of [0.04, 0.96]) { const p = at(a, b, 0), e = (i, h) => { const t = i * 1.5708; return [p[0] + Math.sin(t) * 0.07, h, p[2] + Math.cos(t) * 0.07, 0.5, 0.5]; }; for (let i = 0; i < 4; i++) poly([e(i, y), e(i + 1, y), e(i + 1, z), e(i, z)], 'plain', C('#5cc3b0')); } for (const s of [0.36, 0.64]) poly([at(0.1, s - 0.09, y + 0.45), at(0.9, s - 0.09, y + 0.45), at(0.9, s + 0.09, y + 0.45), at(0.1, s + 0.09, y + 0.45)], 'plank', C('#8a6540')); }
    }
    for (const [a, b, c, o = 0.03, h] of PAINTED) if (mine(a)) { const s0 = w.byX(a), s1 = w.byX(b), n = Math.ceil((s1 - s0) / 4); for (let i = 0; i < n; i++) { const p = s0 + ((s1 - s0) * i) / n, q = s0 + ((s1 - s0) * (i + 1)) / n, y0 = Math.min(w.foot(p), w.foot(q)) - 0.2, t = h ? y0 + h : Math.min(w.top(p), w.top(q)) - 0.3; panel(p, q, y0, t, o, 'plain', C(c)); } }
    for (const [x, wide, fill, { rim, paint, sign, board, ink = '#f4f1e8', awning, high = 9, out = 0, flat }] of ARCHES) {
      if (!mine(x)) continue;
      const s = w.byX(x), r = wide / 2, y0 = Math.min(w.foot(s - r), w.foot(s + r)), room = out ? Math.min(over(x - r * 0.8, out), over(x + r * 0.8, out)) - 0.45 : w.top(s) - y0 - 0.75, top = Math.min(high, 4.5, room), o = out + 0.06;
      if (top < 1.4) continue;
      edge0 = along(x, out);
      const rise = flat ? 0 : Math.min(r, top * 0.5), n = flat ? 1 : near ? 10 : 6, base = top - rise, edge = d => (flat ? [[-r - d, 0], [-r - d, top + d], [r + d, top + d], [r + d, 0]] : [[-r - d, 0], ...Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [Math.cos(t) * (r + d), base + Math.sin(t) * (rise + d)]; }), [r + d, 0]]);
      const E = edge(0), F = edge(0.36), at = (p, o) => V(s + p[0], o, y0 + p[1], p[0] / wide + 0.5, p[1] / top);
      poly([V(s, o, y0 + 0.01, 0.5, 0), ...[...E].reverse().map(p => at(p, o))], fill, C(paint && fill !== 'bar' && fill !== 'museum' ? paint : '#ffffff'));
      for (let i = 0; i + 1 < E.length; i++) {
        const q = (p, o) => [...V(s + p[0], o, y0 + p[1]).slice(0, 3), 0.5, 0.5], c = C(rim);
        poly([q(F[i], o + 0.12), q(E[i], o + 0.12), q(E[i + 1], o + 0.12), q(F[i + 1], o + 0.12)], 'plain', c);
        if (near) poly([q(E[i], o + 0.12), q(E[i], o), q(E[i + 1], o), q(E[i + 1], o + 0.12)], 'plain', c, 0.6), poly([q(F[i], o), q(F[i], o + 0.12), q(F[i + 1], o + 0.12), q(F[i + 1], o)], 'plain', c, 0.8);
      }
      if (sign) panel(s - r * 0.92, s + r * 0.92, y0 + top * 0.52, y0 + top * 0.52 + Math.min(0.62, top * 0.16), o + 0.14, `${sign}|${board}|${ink}`);
      if (awning) { const y = y0 + top * 0.51, c = C(awning), d = Math.min(1.7, wide * 0.4); poly([V(s - r, o + d, y - 0.62), V(s + r, o + d, y - 0.62), V(s + r, o, y), V(s - r, o, y)], 'plank', c), poly([V(s - r, o + d, y - 0.86), V(s + r, o + d, y - 0.86), V(s + r, o + d, y - 0.62), V(s - r, o + d, y - 0.62)], 'plain', c, 0.9); }
      edge0 = null;
    }
    for (let i = 0; i < COLUMNS.length; i++) {
      const x = COLUMNS[i]; if (!mine(x)) continue;
      const s = w.byX(x), t = COLUMNS[i + 1] && w.byX(COLUMNS[i + 1]), top = w.top(s);
      if (top - w.foot(s) > 0.7) box(s - 0.35, s + 0.35, w.foot(s) - 0.2, top - 0.1, 0, 0.5, C('#eeece4'));
      if (!t) continue;
      const y0 = Math.max(w.foot(s), w.foot(t)) - 0.1, y1 = Math.min(w.top(s), w.top(t));
      if (y1 - y0 > 0.9) poly([V(s, 0.05, w.foot(s) - 0.1, 0, 0), V(t, 0.05, w.foot(t) - 0.1, 1, 0), V(t, 0.05, w.top(t) - 0.5, 1, 0.75), V(s, 0.05, w.top(s) - 0.5, 0, 0.75)], 'art', C('#8f8c86'));
      poly([V(s, 0.46, w.top(s) - 0.62), V(t, 0.46, w.top(t) - 0.62), V(t, 0.46, w.top(t) - 0.02), V(s, 0.46, w.top(s) - 0.02)], 'plain', C('#eeece4')), poly([V(s, 0.46, w.top(s) - 0.02), V(t, 0.46, w.top(t) - 0.02), V(t, 0, w.top(t) - 0.02), V(s, 0, w.top(s) - 0.02)], 'plain', C('#eeece4'));
    }
    for (const [a, b, o, h, c, t, board] of KIOSKS) if (mine(a)) { const s = w.byX(a), e = w.byX(b), y = w.foot((s + e) / 2), m = (e - s) / 2; box(s, e, y - 0.2, y + h, 0, o, C(c)), box(s - 0.2, e + 0.2, y + h, y + h + 0.16, 0, o + 0.4, C('#eeece4')), panel(s + 0.3, s + m - 0.1, y + 0.9, y + 2.2, o + 0.03, 'shop', WHITE, 1, 0.48), panel(s + m + 0.1, e - 0.3, y + 0.9, y + 2.2, o + 0.03, 'shop', WHITE, 1, 0.48), panel(s + 0.6, e - 0.6, y + 2.32, y + 2.9, o + 0.04, `${t}|${board}|#f4f1e8`); }
    const ring = (x, z, y, r, k, n = 8) => { const t = ((k + 0.5) * 6.28319) / n; return [x + Math.sin(t) * r, y, z + Math.cos(t) * r, 0.5, 0.5]; };
    for (const [x, o, c] of TABLES) {
      if (!mine(x)) continue;
      const p = w.at(w.byX(x), o), y = city.floor(p[0], p[2]), Q = (r, h, k, n) => ring(p[0], p[2], y + h, r, k, n);
      for (let k = 0; k < 8; k++) poly([Q(1.6, 2.25, k), Q(1.6, 2.25, k + 1), [p[0], y + 2.9, p[2], 0.5, 0.5]], 'plain', C(c), k % 2 ? 0.92 : 1);
      if (near) { for (let k = 0; k < 4; k++) poly([Q(0.035, 0, k, 4), Q(0.035, 0, k + 1, 4), Q(0.035, 2.8, k + 1, 4), Q(0.035, 2.8, k, 4)], 'plain', C('#d8d4c8')); poly(Array.from({ length: 6 }, (_, k) => Q(0.5, 0.75, k, 6)), 'plank', C('#a57a4c')); for (const k of [0, 2, 4]) { const [a, , b] = Q(0.95, 0, k, 6), B = (i, h, r = 0.22) => ring(a, b, y + h, r, i, 4); for (let i = 0; i < 4; i++) poly([B(i, 0), B(i + 1, 0), B(i + 1, 0.45), B(i, 0.45)], 'plank', C('#8a6540')); poly([0, 1, 2, 3].map(i => B(i, 0.45)), 'plank', C('#a57a4c')); } }
    }
    for (const [x, o, c, band] of BOATS) {
      if (!mine(x)) continue;
      const s = w.byX(x), y = w.foot(s) + 0.25, N = near ? 8 : 4, H = (i, e, h) => { const t = i / N, half = [0, 1][+(t > 0)] * Math.sin(Math.min(1, t * 1.12 + 0.05) * Math.PI) ** 0.6 * 1.05 * (h ? 1 : 0.45), p = w.at(s - 3.3 + t * 6.6, o + e * (Number.isFinite(half) ? half : 0)); return [p[0], y + (h ? 1.05 + (2 * t - 1) ** 2 * 0.45 : 0), p[2], t, h ? 1 : 0]; };
      for (let i = 0; i < N; i++) { for (const e of [1, -1]) poly([H(i, e, 0), H(i + 1, e, 0), H(i + 1, e, 1), H(i, e, 1)], 'plank', C(c)); poly([H(i, 1, 1), H(i + 1, 1, 1), H(i + 1, -1, 1), H(i, -1, 1)].map(p => [p[0], p[1] - 0.22, p[2], 0.5, 0.5]), 'plank', C(band)); }
      for (const q of [-1.6, 1.6]) box(s + q - 0.12, s + q + 0.12, y - 0.3, y + 0.08, o - 0.5, o + 0.5, C('#6a5038'));
    }
    if (mine(HALL.at[0]) && city.hall !== undefined) {
      // brick up to the upper level, with a terrace on top, and the pavilion with its wide flat roof
      const i0 = city.buildAt[city.hall], u = 1 / city.unit, R = Array.from({ length: HALL.n }, (_, i) => [city.buildPts[(i0 + i) * 2] * u, city.buildPts[(i0 + i) * 2 + 1] * u]), [cx, cz] = HALL.at, lo = w.foot(w.byX(cx)) - 0.4, up = w.top(w.byX(cx)) + 0.05;
      R.forEach((a, i) => {
        const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], G = (t, y, u, v, o = 0) => [b[0] + (a[0] - b[0]) * t + n[0] * o, y, b[1] + (a[1] - b[1]) * t + n[1] * o, u, v], face = (t0, t1, y0, y1, tile, o = 0, c) => poly([G(t0, y0, 0, 0, o), G(t1, y0, 1, 0, o), G(t1, y1, 1, 1, o), G(t0, y1, 0, 1, o)], tile, c);
        if (i === 12) return;
        if (i >= 3 && i <= 7) face(0, 1, lo, up, 'hall'), face(0, 0.07, lo, up + 0.3, 'brick', 0.25), face(0.93, 1, lo, up + 0.3, 'brick', 0.25), i === 5 && face(0.25, 0.75, up - 0.62, up - 0.2, 'Shelter Hall|#7c3a2c|#efe6d2', 0.08);
        else { const m = Math.max(1, Math.round(l / 2.7)); for (let k = 0; k < m; k++) face(k / m, (k + 1) / m, lo, up - 2.4, 'brick'), face(k / m, (k + 1) / m, up - 2.4, up, l > 4 && i !== 13 && i !== 11 ? 'round' : 'brick'); if (l > 4) face(0.3, 0.62, lo + 0.3, lo + 2.8, 'doors', 0.05, C('#4a5a5c')); }
        face(0, 1, up, up + 0.2, 'plain', 0.12, C('#e4dcc8'));
        const m = Math.max(1, Math.round(l / 4)); for (let k = 0; k < m; k++) face(k / m, (k + 1) / m, up + 0.15, up + 1.3, 'rail', -0.05);
      });
      const T = THREE.ShapeUtils.triangulateShape(R.map(p => new THREE.Vector2(...p)), []);
      for (const t of T) { const q = t.map(i => [R[i][0], up, R[i][1], 0.5, 0.5]); poly((q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) > (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) ? q : [q[0], q[2], q[1]], 'plain', C('#b8b2a4')); }
      const Q = (r, y, k, u = 0.5, v = 0.5) => [...ring(cx, cz - 1, y, r, k).slice(0, 3), u, v];
      for (let k = 0; k < 8; k++) poly([Q(5.4, up, k, 0, 0), Q(5.4, up, k + 1, 1, 0), Q(5.4, up + 3.1, k + 1, 1, 1), Q(5.4, up + 3.1, k, 0, 1)], 'pavilion'), poly([Q(8.1, up + 2.95, k), Q(8.1, up + 2.95, k + 1), Q(8.1, up + 3.25, k + 1), Q(8.1, up + 3.25, k)], 'plain', C('#cfc8b6')), poly([Q(5.4, up + 3.1, k), Q(5.4, up + 3.1, k + 1), Q(8.1, up + 2.95, k + 1), Q(8.1, up + 2.95, k)], 'plain', C('#a89f8c'), 0.7), poly([Q(8.1, up + 3.25, k), Q(8.1, up + 3.25, k + 1), [cx, up + 5.1, cz - 1, 0.5, 0.5]], 'plank', C('#8f938f'));
      if (near) for (let k = 0; k < 8; k++) { const p = Q(7.4, 0, k); for (let j = 0; j < 4; j++) { const e = (i, y) => ring(p[0], p[2], y, 0.12, i, 4); poly([e(j, up), e(j + 1, up), e(j + 1, up + 3), e(j, up + 3)], 'plain', C('#5cc3b0')); } }
    }
    const m = P.mesh(mat);
    if (m) (m.castShadow = near), (m.receiveShadow = true), (m.matrixAutoUpdate = true);
    return [m, O];
  };
  for (let x = 465; x < 1235; x += 77) {
    const lod = new THREE.LOD(), mid = w.at(w.byX(x + 38));
    for (const near of [true, false]) { const [m, O] = make(x, x + 77, near); if (!m) continue; m.position.set(O[0] - mid[0], 0, O[2] - mid[2]); const g = new THREE.Group(); g.add(m), lod.addLevel(g, near ? 0 : AWAY, 0.05); }
    lod.addLevel(new THREE.Object3D(), 1100), lod.position.set(mid[0], 0, mid[2]), lod.updateMatrixWorld(true), (lod.name = 'arches'), scene.add(lod);
  }
}
