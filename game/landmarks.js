// The places everybody knows, made by hand where the map has only an outline. They are always there, however far away.
import * as THREE from 'three';
import { Pen, col } from './chunks.js';

export function landmarks(city, scene) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), P = new Pen(false), out = {};
  // a round shape from its outline: [radius, height] from bottom to top
  const turned = (x, y, z, line, color, n = 14) => {
    for (let i = 0; i + 1 < line.length; i++)
      for (let a = 0; a < n; a++) {
        const q = (r, h, b) => [x + Math.cos((b * 2 * Math.PI) / n) * r, y + h, z + Math.sin((b * 2 * Math.PI) / n) * r], [r0, h0] = line[i], [r1, h1] = line[i + 1], c = Array.isArray(color[0]) ? color[a % color.length] : color;
        if (r0 > 0.01) P.tri(q(r0, h0, a), q(r1, h1, a), q(r0, h0, a + 1), c);
        if (r1 > 0.01) P.tri(q(r0, h0, a + 1), q(r1, h1, a), q(r1, h1, a + 1), c);
      }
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
  { // The Royal Pavilion's domes and minarets, on its real walls
    const [x, z] = city.places.pavilion, y = city.floor(x, z) + 11, stone = col('#efe3c6'), pale = col('#dcd9c4');
    const s = (dx, dz, r, up = 0) => (turned(x + dx, y, z + dz, [[r * 0.85, 0], [r * 0.85, 2 + up]], stone, 12), turned(x + dx, y + 2 + up, z + dz, onion(r), pale, 12));
    s(0, 0, 6.5, 4);
    for (const d of [-1, 1]) s(1, d * 15, 4, 2), s(1, d * 30, 4.5, 1);
    for (const dx of [-8, 9]) for (const dz of [-36, -22, -8, 8, 22, 36]) turned(x + dx, y - 11, z + dz, [[0.8, 0], [0.7, 19], [1.2, 19.4], [1.2, 20]], stone, 8), turned(x + dx, y + 9, z + dz, onion(1), pale, 8);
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
    const [hx, hz] = spot(0.86, 0.72);
    turned(hx, y, hz, [[4.6, 0], [2.4, 19], [2.6, 19.2], [2.6, 21.4], [3.2, 21.5], [0, 26]], [col('#e2443a'), col('#fbf5e4')], 16);
    city.post(hx, hz, 4.6);
    // the arcade under its dome, and small stalls down the middle
    const hall = (x, z, w, d, h, roof) => {
      P.box(x, y, z, w, h, d, col('#efeadb'));
      P.box(x, y + 0.6, z, w + 0.1, h * 0.45, d + 0.1, col('#33424a'));
      P.box(x, y + h, z, w + 1.4, 0.5, d + 1.4, col(roof));
      for (let a = -w / 2 + 1; a <= w / 2 - 1; a += Math.max(1, w / 2 - 1)) for (let b = -d / 2 + 1; b <= d / 2 - 1; b += 2) city.post(x + a, z + b, 1.2);
    };
    const [dx, dz] = spot(0.76, 0.5);
    hall(dx, dz, 22, 34, 6, '#5d7f88');
    turned(dx, y + 6.4, dz, onion(6), col('#e9eef0'), 16);
    for (const f of [0.2, 0.34, 0.48]) hall(...spot(f, 0.5), 3, 9, 3, '#a8483c');
    const [wx, wz] = spot(0.93, 0.35), wheel = new Pen(false), R = 13;
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10, b = ((i + 1) * Math.PI) / 10, q = (r, a, z) => [Math.cos(a) * r, Math.sin(a) * r, z], w = col('#ffffff');
      for (const s of [-1, 1]) {
        const f = [q(R, a, s), q(R, b, s), q(R - 0.6, b, s), q(R - 0.6, a, s)];
        wheel.quad(...f, w), wheel.quad(...f.reverse(), w);
        const g = [q(0.4, a + 0.6, s), q(0.4, a - 0.6, s), q(R, a - 0.012, s), q(R, a + 0.012, s)];
        wheel.quad(...g, w), wheel.quad(...g.reverse(), w);
      }
      if (i % 2) wheel.box(Math.cos(a) * R, Math.sin(a) * R - 1, 0, 1.8, 1.8, 1.6, col(['#e2443a', '#f7c52b', '#2a9fd0', '#3fae6a', '#ef7fa8'][(i >> 1) % 5]));
    }
    const wm = wheel.mesh(mat);
    wm.matrixAutoUpdate = true;
    wm.position.set(wx, y + R + 2.5, wz);
    scene.add(wm);
    for (const s of [-2, 2]) P.box(wx, y, wz + s, 0.8, R + 2.5, 0.5, side);
    city.post(wx, wz, 2);
    out.wheel = t => (wm.rotation.z = t / 9);
  }
  { // The West Pier: what is left of it, standing in the sea
    const p = city.westPier, c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]), rust = col('#4b4a4a');
    const xs = [-14, -9, -4, 4, 9, 14], zs = [-20, -12, -4, 4, 12, 20];
    for (const x of xs) for (const z of zs) P.box(c[0] + x, -6, c[1] + z, 0.5, 16 + ((x * 7 + z * 3) & 3) * (Math.abs(x) < 10 ? 2 : 0.6), 0.5, rust);
    for (const y of [4, 9, 12.5]) {
      for (const x of xs) P.box(c[0] + x, y, c[1], 0.35, 0.35, 40, rust);
      for (const z of zs) P.box(c[0], y, c[1] + z, 28, 0.35, 0.35, rust);
    }
  }
  const m = P.mesh(mat);
  m.castShadow = m.receiveShadow = true;
  m.updateMatrix();
  scene.add(m);
  return t => (out.pod(t), out.wheel(t));
}
