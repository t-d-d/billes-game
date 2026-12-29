// The stone wall that holds up the edge of the hollow in The Level: rough stones of all sizes, painted here, and flat pale slabs on
// top, level with the grass behind. Its line and height come from pit.js.
import { thin } from './lean.js';
import * as THREE from 'three';
import { cols, mix } from './paint.js';
import { within } from './skate.js';
import { PIT } from './leveldata.js';

const WEED = cols('#5f7f3a', '#74904a'), SLABS = cols('#c9c1af', '#bdb5a3', '#d3ccbb', '#b3ab99', '#c4bba6'), LONG = 6, HIGH = 1.3;

function stones() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = (c.width = 1536), T = (c.height = 336);
  let seed = 11;
  const any = n => mix((seed = (seed * 31 + 17) % 99991), n);
  g.fillStyle = '#7f776a', g.fillRect(0, 0, W, T);
  for (let i = 0; i < 5000; i++) (g.fillStyle = i % 2 ? 'rgb(255 245 225 / .12)' : 'rgb(20 16 10 / .14)'), g.fillRect(any(W), any(T), 3, 3);
  // rough courses; each stone has its own shape and colour, lit from above
  for (let y = T; y > 0; ) {
    const h = 30 + any(26), first = any(60);
    for (let x = first; x < W + first; ) {
      let w = 38 + any(70);
      if (W + first - x - w < 34) w = W + first - x;
      const hue = 32 + any(16), sat = 6 + any(16), light = 44 + any(26) - (any(6) === 0 ? 14 : 0), q = [], r = 5 + any(5);
      for (const [a, b] of [[r, 0], [w / 2, -1], [w - r, 0], [w, r], [w, h - r], [w - r, h], [w / 2, h + 1], [r, h], [0, h - r], [0, r]]) q.push([x + 3 + (a * (w - 6)) / w + any(5) - 2, y - h + 3 + (b * (h - 6)) / h + any(5) - 2]);
      for (const o of [0, -W]) {
        const path = d => { g.beginPath(); q.forEach(([a, b], i) => (i ? g.lineTo(a + o, b + d) : g.moveTo(a + o, b + d))); g.closePath(), g.fill(); };
        g.fillStyle = 'rgb(28 24 18 / .55)', path(3);
        g.fillStyle = `hsl(${hue} ${sat}% ${light + 9}%)`, path(-1);
        g.fillStyle = `hsl(${hue} ${sat}% ${light}%)`, path(1);
      }
      for (let i = 0; i < 9; i++) (g.fillStyle = `hsl(${hue} ${sat}% ${light + (i % 2 ? 10 : -11)}% / .45)`), g.fillRect((x + 8 + any(Math.max(1, Math.round(w - 20)))) % W, y - h + 7 + any(Math.max(1, h - 14)), 3 + any(9), 2 + any(3));
      x += w;
    }
    y -= h;
  }
  // damp and moss near the ground, and here and there above it
  for (let i = 0; i < 70; i++) {
    const x = any(W), y = i % 3 ? T - any(70) : any(T), r = 30 + any(90);
    for (const o of [-W, 0, W]) { const f = g.createRadialGradient(x + o, y, 0, x + o, y, r), k = i % 2 ? '52 60 30' : '34 30 24'; f.addColorStop(0, `rgb(${k} / .3)`), f.addColorStop(1, `rgb(${k} / 0)`), (g.fillStyle = f), g.fillRect(x + o - r, y - r, r * 2, r * 2); }
  }
  const t = thin(new THREE.CanvasTexture(c));
  t.wrapS = THREE.RepeatWrapping, t.colorSpace = THREE.SRGBColorSpace, t.anisotropy = 8;
  return t;
}

export function* pitWall({ C, S, piece, tuft, group }) {
  const w = C.pit.wall(), n = w.length, pos = [], nor = [], uv = [], ix = [];
  const ways = w.map(([x, z], i) => { const a = w[(i + n - 1) % n], b = w[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], s = within(PIT, x + q[0] * 0.1, z + q[1] * 0.1) > 0 ? 1 : -1; return [q[0] * s, q[1] * s]; });
  // the slabs lie almost level with the grass, and sink into it where the wall runs out
  const at = (i, o, h) => { i %= n; const [x, z, d] = w[i], [a, b] = ways[i], k = Math.min(1, d * 4); return [x + a * o, C.ground0(x, z) + (h + 0.05) * k - 0.05, z + b * o]; };
  let far = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = w[i], b = w[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]), from = far;
    far += l;
    if (Math.max(a[2], b[2]) < 0.04) continue;
    const q = [[i, 0.05, -a[2] - 0.25], [j, 0.05, -b[2] - 0.25], [j, 0, 0.02], [i, 0, 0.02]], v = pos.length / 3;
    for (const [e, o, h] of q) { const y = C.ground0(w[e][0], w[e][1]); pos.push(w[e][0] + ways[e][0] * o, y + h, w[e][1] + ways[e][1] * o), nor.push(ways[e][0], 0.05, ways[e][1]), uv.push((e === i ? from : far) / LONG, Math.max(0, 1 + (h - 0.02) / HIGH)); }
    const p = [0, 1, 2].map(k => pos.slice((v + k) * 3, (v + k) * 3 + 3)), up = ((p[1][1] - p[0][1]) * (p[2][2] - p[0][2]) - (p[1][2] - p[0][2]) * (p[2][1] - p[0][1])) * ways[i][0] + ((p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0])) * ways[i][1] > 0;
    ix.push(...(up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map(k => v + k));
    const c = SLABS[mix(i * 7 + 3, 5)], k = 0.94 + mix(i * 5, 9) / 70, N = [ways[i][0], 0, ways[i][1]], M = [ways[j][0], 0, ways[j][1]], IN = 0.09, OUT = -0.36, H = 0.06;
    piece(S, [at(i, IN, H), at(j, IN, H), at(j, OUT, H), at(i, OUT, H)], [0, 1, 0], c, k);
    piece(S, [at(i, IN, -0.05), at(j, IN, -0.05), at(j, IN, H), at(i, IN, H)], [(N[0] + M[0]) / 2, 0, (N[2] + M[2]) / 2], c, k * 0.9);
    piece(S, [at(i, IN, -0.05), at(j, IN, -0.05), at(j, 0, -0.05), at(i, 0, -0.05)], [0, -1, 0], c, 0.5);
    piece(S, [at(i, OUT, -0.05), at(j, OUT, -0.05), at(j, OUT, H), at(i, OUT, H)], [-(N[0] + M[0]) / 2, 0, -(N[2] + M[2]) / 2], c, k * 0.9);
    // the joint between two slabs
    { const [x, , z] = at(j, IN, H), [X, Y, Z] = at(j, OUT, H), tx = -M[2] * 0.012, tz = M[0] * 0.012; piece(S, [[x - tx, Y + 0.003, z - tz], [x + tx, Y + 0.003, z + tz], [X + tx, Y + 0.003, Z + tz], [X - tx, Y + 0.003, Z - tz]], [0, 1, 0], c, 0.55); }
    if (mix(i * 11, 4) === 0 && a[2] > 0.8) tuft(a[0] + ways[i][0] * 0.25, a[1] + ways[i][1] * 0.25, 0.22 + mix(i, 9) / 60, WEED[i % 2]);
    if (i % 200 === 199) yield;
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)), G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)), G.setIndex(ix);
  const wall = new THREE.Mesh(G, new THREE.MeshLambertMaterial({ map: stones() }));
  wall.castShadow = wall.receiveShadow = true, group.add(wall);
  yield;
}
