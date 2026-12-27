// The places everybody knows, made by hand where the map has only an outline. They are always there, however far away.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';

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
  { // The Royal Pavilion: onion domes in the middle, tent roofs at both ends and minarets all round, on its real walls
    const [x, z, ax, az, long, wide] = city.places.pavilion, y = city.floor(x, z) + 11.6, e = -az > 0 ? 1 : -1, stone = [col('#f3e6c2'), col('#e9d9b0')], pale = [col('#efe6cd'), col('#dcd0b0')], tent = [col('#cfd2c4'), col('#b9beb0')];
    // a: along the building, b: towards the garden front in the east
    const at = (a, b) => [x + ax * a - az * b * e, z + az * a + ax * b * e], put = (a, b, up, line, c, n) => { const [X, Z] = at(a, b); turned(X, y + up, Z, line, c, n); };
    const dome = (a, b, r, drum) => {
      put(a, b, -1, [[r * 0.84, 0], [r * 0.84, 1 + drum]], stone, 16);
      put(a, b, drum, [[r * 0.98, 0], [r * 1.02, 0.5], [r * 0.84, 0.6]], stone[0], 16);
      put(a, b, drum + 0.4, onion(r), pale, 24);
      put(a, b, drum + 0.4 + r * 2.9, [[0.12, 0], [0.12, r * 0.5], [0.4, r * 0.55], [0, r * 0.75]], col('#d8b24a'), 6);
    };
    const minaret = (a, b, high) => {
      put(a, b, -11.6, [[0.75, 0], [0.62, 11.6 + high]], stone, 8);
      for (const h of [high * 0.35, high]) put(a, b, h, [[0.62, 0], [1.15, 0.5], [1.15, 0.9], [0.5, 1]], stone[0], 8);
      put(a, b, high + 1, [[0.55, 0], [0.55, 1.6]], stone, 8);
      put(a, b, high + 2.6, onion(0.95), pale, 10);
    };
    const L = long / 2, w = wide / 2;
    dome(0, w * 0.35, 7.2, 5);
    for (const s of [-1, 1]) {
      dome(s * 13, w * 0.4, 4.2, 2.4), dome(s * 22, w * 0.35, 3.4, 1.6), dome(s * 9, -w * 0.3, 3.2, 2);
      put(s * (L - 11), w * 0.15, -0.5, [[9, 0], [9, 2.5], [9.6, 3], [6.6, 5], [4.2, 8], [2.4, 12], [1.1, 16], [0.4, 19], [0, 22]], tent, 20);
      for (const b of [-0.5, 0.75]) for (const a of [L - 21, L - 1.5]) minaret(s * a, w * b, 9);
      minaret(s * 6.5, w * 0.8, 11), minaret(s * 17.5, w * 0.78, 7);
    }
    if (city.places.dome) { const [X, Z] = city.places.dome, h = city.floor(X, Z) + 9; turned(X, h, Z, [[14, 0], [14, 4], [14.6, 4.4], [13, 8], [9.5, 12], [5, 14.6], [1.5, 15.6], [1.5, 17.5], [0, 19]], [col('#8fa39a'), col('#7d938a')], 28); }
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
  { // Palace Pier: the real outline, on legs, with a helter-skelter, a dome and a big wheel towards the end
    const p = city.pier, y = city.pierHigh, wood = col('#c2a888'), side = col('#f4f1e6'), leg = col('#6d7f83');
    const t = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(...q)), []);
    for (const [a, b, c] of t) {
      const f = (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[c][0] - p[a][0]) * (p[b][1] - p[a][1]) > 0, v = i => [p[i][0], y, p[i][1]];
      P.tri(v(a), v(f ? c : b), v(f ? b : c), wood);
    }
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length], q = [[a[0], y + 0.25, a[1]], [b[0], y + 0.25, b[1]], [b[0], y - 0.9, b[1]], [a[0], y - 0.9, a[1]]];
      P.quad(...q, side);
      P.quad(...q.reverse(), side);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.5));
      if (Math.min(a[1], b[1]) < city.pierBox[1] + 6) return; // open to the street
      for (const h of [0.65, 1.15]) for (const o of [1, -1]) { const e = [[a[0], y + h, a[1]], [b[0], y + h, b[1]], [b[0], y + h + 0.07, b[1]], [a[0], y + h + 0.07, a[1]]]; P.quad(...(o > 0 ? e : e.reverse()), side); }
      for (let k = 0; k < n; k++) P.box(a[0] + ((b[0] - a[0]) * k) / n, y, a[1] + ((b[1] - a[1]) * k) / n, 0.08, 1.2, 0.08, side);
    });
    const [x0, z0, x1, z1] = city.pierBox;
    for (let z = z0 + 8; z < z1; z += 14) for (let x = x0; x < x1; x += 9) if (city.onPier(x, z) && city.floor(x, z) < y - 1) P.box(x, -7, z, 0.5, y + 6.5, 0.5, leg);
    const row = z => { let a = 1e9, b = -1e9; for (let x = x0; x < x1; x++) if (city.onPier(x, z)) (a = Math.min(a, x)), (b = Math.max(b, x)); return [a, b]; };
    for (let z = z0 + 24; z < z1 - 5; z += 26) for (const x of row(z)) if (Math.abs(x) < 1e8) P.box(x, y, z, 0.2, 5, 0.2, side), P.box(x, y + 5, z, 0.7, 0.7, 0.7, col('#fff0b8'));
    const spot = (f, side) => { const z = z0 + (z1 - z0) * f, [a, b] = row(z); return [a + (b - a) * side, z]; };
    const white = col('#f6f2e6'), cream = col('#eadfbf'), red = col('#c33a30'), blue = col('#2f6fa0'), gold = col('#e2b23c'), win = col('#2f3f48'), roof = [col('#7d949a'), col('#6d858c')];
    // a white hall with tall windows and a curved roof
    const hall = (x, z, w, d, h, curve) => {
      P.box(x, y, z, w, h, d, white);
      for (let b = -d / 2 + 1.2; b < d / 2 - 0.8; b += 2.4) P.box(x, y + 1, z + b + 0.4, w + 0.12, h * 0.62, 1.5, win);
      for (let a = -w / 2 + 1.2; a < w / 2 - 0.8; a += 2.4) P.box(x + a + 0.4, y + 1, z, 1.5, h * 0.62, d + 0.12, win);
      P.box(x, y + h, z, w + 0.8, 0.35, d + 0.8, cream);
      for (let i = 0; i < 8; i++) { const q = [i, i + 1].map(k => { const t = (k * Math.PI) / 8; return [x + Math.cos(t) * (w / 2), y + h + 0.35 + Math.sin(t) * curve]; }); P.quad([q[0][0], q[0][1], z + d / 2], [q[0][0], q[0][1], z - d / 2], [q[1][0], q[1][1], z - d / 2], [q[1][0], q[1][1], z + d / 2], roof[i % 2]); for (const s of [1, -1]) { const f = [[x, y + h + 0.35, z + (s * d) / 2], [...q[0], z + (s * d) / 2], [...q[1], z + (s * d) / 2]]; P.tri(...(s > 0 ? f : f.reverse()), cream); } }
      const r = Math.min(1.2, w / 3);
      for (let a = -w / 2 + r; a <= w / 2 - r + 0.01; a += Math.max(1, w / 2 - r)) for (let b = -d / 2 + r; b <= d / 2 - r; b += 2) city.post(x + a, z + b, r);
    };
    { // the way in: two towers with domes, a clock, and the name in lights
      const z = z0 + 14, [a, b] = row(z + 4);
      for (const X of [a + 1.6, b - 1.6]) P.box(X, y, z, 2.6, 7, 2.6, white), P.box(X, y + 1, z, 2.7, 3, 1.4, win), turned(X, y + 7, z, onion(1.3), roof, 12), city.post(X, z, 1.4);
      const w = b - a - 5.5, m = (a + b) / 2, sign = document.createElement('canvas');
      P.box(m, y + 5.2, z, w, 0.4, 0.5, gold);
      sign.width = 1024;
      sign.height = 128;
      const g = sign.getContext('2d');
      g.fillStyle = '#7c1f1c';
      g.fillRect(0, 0, 1024, 128);
      g.fillStyle = '#ffe9a8';
      g.font = '800 84px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('BRIGHTON PALACE PIER', 512, 68, 960);
      for (let i = 0; i < 64; i++) for (const v of [6, 122]) g.fillRect(i * 16 + 5, v - 3, 6, 6);
      const t = new THREE.CanvasTexture(sign);
      t.colorSpace = THREE.SRGBColorSpace;
      for (const s of [1, -1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 8), new THREE.MeshBasicMaterial({ map: t })); q.position.set(m, y + 5.6 + w / 16, z + s * 0.2); if (s < 0) q.rotation.y = Math.PI; scene.add(q); }
      P.box(m, y + 5.6 + w / 8, z, 2, 2.6, 1.6, white);
      turned(m, y + 8.2 + w / 8, z, onion(1), roof, 12);
    }
    for (const f of [0.17, 0.26, 0.35, 0.44, 0.53]) hall(...spot(f, 0.5), 3.4, 14, 3, 1.1);
    const [dx, dz] = spot(0.75, 0.5);
    hall(dx, dz, 24, 40, 6.5, 5.5);
    turned(dx, y + 11, dz, [[4.6, 0], [4.6, 2.5]], white, 16), turned(dx, y + 13.5, dz, onion(4.6), roof, 24);
    for (const s of [-1, 1]) for (const e of [-1, 1]) turned(dx + s * 11, y + 6.8, dz + e * 19, [[1.3, 0], [1.3, 2.5], [1.6, 2.6]], white, 10), turned(dx + s * 11, y + 9.4, dz + e * 19, onion(1.5), roof, 12);
    const [hx, hz] = spot(0.88, 0.78);
    turned(hx, y, hz, [[4.6, 0], [2.4, 17], [2.6, 17.2], [2.6, 20], [3.3, 20.1], [0, 25]], [red, white], 16);
    { // its slide, winding down
      let q = null;
      for (let i = 0; i <= 60; i++) { const t = i / 60, r = 3.2 + t * 2.6, a = t * Math.PI * 7, v = [hx + Math.cos(a) * r, y + 17 - t * 16, hz + Math.sin(a) * r]; if (q) beam(q, v, 0.9, blue); q = v; }
    }
    city.post(hx, hz, 5.4);
    { // a small roller coaster with a loop
      const [cx, cz] = spot(0.945, 0.36), at = [];
      for (let i = 0; i <= 96; i++) { const t = (i / 96) * Math.PI * 2; at.push([cx + Math.cos(t) * 19, y + 5 + 4 * Math.sin(t * 2 + 0.6) + 2.5 * Math.sin(t * 3), cz + Math.sin(t) * 9]); }
      for (let i = 0; i < 96; i++) for (const o of [-0.45, 0.45]) beam([at[i][0], at[i][1], at[i][2] + o], [at[i + 1][0], at[i + 1][1], at[i + 1][2] + o], 0.22, red);
      for (let i = 0; i < 96; i += 6) if (city.onPier(at[i][0], at[i][2])) beam([at[i][0], y, at[i][2]], at[i], 0.28, white);
      for (let i = 0; i < 28; i++) { const q = k => { const t = (k * 2 * Math.PI) / 28; return [cx - 2 + Math.sin(t) * 7, y + 8.2 - Math.cos(t) * 7, cz + k * 0.09 - 1.2]; }; beam(q(i), q(i + 1), 0.45, red); }
    }
    // the carousel, which turns
    const [wx, wz] = spot(0.63, 0.5), ride = new Pen(false), n = 16;
    for (let i = 0; i < n; i++) {
      const q = (r, a, h) => [Math.cos((a * 2 * Math.PI) / n) * r, h, Math.sin((a * 2 * Math.PI) / n) * r], c = i % 2 ? red : cream;
      ride.tri(q(0, 0, 6.6), q(5, i + 1, 4.4), q(5, i, 4.4), c), ride.quad(q(5, i, 4.4), q(5, i + 1, 4.4), q(5, i + 1, 3.8), q(5, i, 3.8), gold), ride.quad(q(5, i + 1, 0.4), q(5, i, 0.4), q(0.1, i, 0.4), q(0.1, i + 1, 0.4), wood);
      const h = q(4, i, 0);
      ride.box(h[0], 0.4, h[2], 0.1, 3.8, 0.1, gold), ride.box(h[0], 1.2 + (i % 3) * 0.25, h[2], 0.5, 0.8, 0.5, [white, blue, gold][i % 3]);
    }
    const wm = ride.mesh(mat);
    wm.matrixAutoUpdate = true;
    wm.position.set(wx, y, wz);
    scene.add(wm);
    city.post(wx, wz, 5);
    out.wheel = t => (wm.rotation.y = -t / 3);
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
  return t => (out.pod(t), out.wheel(t));
}
