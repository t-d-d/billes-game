// The places everybody knows, made by hand where the map has only an outline. They are always there, however far away.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';
import { pavilion } from './pavilion.js';
import { estate } from './estate.js';
import { hotels } from './hotels.js';
import { arches } from './arches.js';
import { pier } from './palacepier.js';

export function landmarks(city, scene) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), P = new Pen(false), out = {};
  // a round shape from its outline: [radius, height] from bottom to top
  const turned = (x, y, z, line, color, n = 16) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [r0, h0] = line[i], [r1, h1] = line[i + 1], k = Math.hypot(h1 - h0, r1 - r0) || 1, out = (h1 - h0) / k, up = (r0 - r1) / k;
      for (let a = 0; a < n; a++) {
        const c = Array.isArray(color[0]) ? color[a % color.length] : color, v = (r, h, b) => { const t = (b * 2 * Math.PI) / n; P.v(x + Math.cos(t) * r, y + h, z + Math.sin(t) * r, Math.cos(t) * out, up, Math.sin(t) * out, c); };
        if (r0 > 0.01) v(r0, h0, a), v(r1, h1, a), v(r0, h0, a + 1);
        if (r1 > 0.01) v(r0, h0, a + 1), v(r1, h1, a), v(r1, h1, a + 1);
      }
    }
  };
  // a thin beam between two points
  const beam = (a, b, w, color) => {
    const d = [0, 1, 2].map(i => b[i] - a[i]), flat = Math.abs(d[1]) < Math.hypot(d[0], d[2]), l = Math.hypot(d[0], d[2]) || 1, s = flat ? [(-d[2] / l) * w, 0, (d[0] / l) * w] : [w, 0, 0], t = flat ? [0, w, 0] : [0, 0, w];
    const c = p => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([m, n]) => [0, 1, 2].map(i => p[i] + (s[i] * m + t[i] * n) / 2)), A = c(a), B = c(b);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; P.quad(A[i], A[j], B[j], B[i], color), P.quad(A[j], A[i], B[i], B[j], color); }
  };
  const onion = r => [[r * 0.8, 0], [r * 0.85, r * 0.3], [r * 1.05, r * 0.75], [r, r * 1.15], [r * 0.7, r * 1.6], [r * 0.3, r * 1.95], [r * 0.1, r * 2.3], [0, r * 3]];

  { // Brighton i360: a tower of 162 m, with a glass ring that goes up and down
    const [x, z] = city.places.i360, y = city.floor(x, z);
    turned(x, y, z, [[2.1, 0], [2, 80], [1.9, 162], [0, 163]], col('#c9d2d6'), 12);
    turned(x, y, z, [[10, 0], [10, 4], [9, 4.4], [0, 4.4]], col('#dfe6e6'), 20);
    city.post(x, z, 10);
    const pod = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 10).scale(1, 0.33, 1), new THREE.MeshPhongMaterial({ color: '#9cc4d4', emissive: '#35505c', shininess: 120 }));
    pod.position.set(x, y + 20, z);
    scene.add(pod);
    out.pod = t => (pod.position.y = y + 72 - 62 * Math.cos(t / 14));
  }
  pavilion(city, scene);
  estate(city, scene);
  hotels(city, scene);
  arches(city, scene);
  if (city.places.dome) { // the Brighton Dome, beside the Pavilion's garden
    const [x, z] = city.places.dome, h = city.floor(x, z) + 9;
    turned(x, h, z, [[14, 0], [14, 4], [14.6, 4.4], [13, 8], [9.5, 12], [5, 14.6], [1.5, 15.6], [1.5, 17.5], [0, 19]], [col('#8fa39a'), col('#7d938a')], 28);
  }
  { // The Clock Tower
    const [x, z] = city.places.clock, y = city.floor(x, z), stone = col('#d9c7a8'), red = col('#a8604a');
    P.box(x, y, z, 3.6, 5, 3.6, red);
    P.box(x, y + 5, z, 2.6, 10, 2.6, stone);
    P.box(x, y + 15, z, 3.2, 3, 3.2, col('#f3efe2'));
    turned(x, y + 18, z, [[2, 0], [1.6, 1.6], [0.3, 3], [0.2, 6]], col('#7fa08d'), 10);
    turned(x, y + 24, z, [[0, 0], [0.7, 0.7], [0, 1.4]], col('#f0c23c'), 10);
    city.post(x, z, 1.8);
  }
  { // The West Pier: the bare iron frame that is left, standing in the sea
    const p = city.westPier, c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]), rust = col('#4a4340'), W = 17, D = 26, at = (a, h, b) => [c[0] + a + (h - 4) * 0.05, h, c[1] + b];
    for (let j = 0; j <= 7; j++) {
      const b = -D + (j * 2 * D) / 7, gone = j === 2 ? 0.45 : 1;
      for (const a of [-W, -W / 2, 0, W / 2, W]) beam(at(a, -7, b), at(a, Math.abs(a) < W ? 12 * gone : 9, b), 0.45, rust);
      for (let i = 0; i < 12 * gone; i++) { const q = k => { const t = (k * Math.PI) / 12; return at(Math.cos(t) * W, 9 + Math.sin(t) * 8.5, b); }; beam(q(i), q(i + 1), 0.4, rust); }
      if (j < 7) for (const a of [-W, 0, W]) for (const h of [3.5, 9]) if ((j + a) % 3) beam(at(a, h, b), at(a, h, b + (2 * D) / 7), 0.35, rust);
      if (j < 7 && j % 3) for (const t of [0.8, 1.57, 2.3]) beam(at(Math.cos(t) * W, 9 + Math.sin(t) * 8.5, b), at(Math.cos(t) * W, 9 + Math.sin(t) * 8.5, b + (2 * D) / 7), 0.3, rust);
      beam(at(-W, 3.5, b), at(W, 3.5, b), 0.4, rust);
    }
  }
  const m = P.mesh(mat);
  m.castShadow = m.receiveShadow = true;
  m.updateMatrix();
  scene.add(m);
  const palace = pier(city, scene);
  return (t, x, z) => (out.pod(t), palace(t, x, z));
}
