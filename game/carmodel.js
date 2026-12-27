// What the cars look like. All of it is made here from numbers. They point north, along -z.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';
import { SORTS } from './traffic.js';

// a smooth curve through [place, value] pairs
const curve = pts => z => {
  let i = 0;
  while (i < pts.length - 2 && z > pts[i + 1][0]) i++;
  const [a, b] = [pts[i], pts[i + 1]], t = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0]))), m = k => (k <= 0 || k >= pts.length - 1 ? 0 : (pts[k + 1][1] - pts[k - 1][1]) / (pts[k + 1][0] - pts[k - 1][0]));
  const d = b[0] - a[0], t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * d * m(i) + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * d * m(i + 1);
};
// a skin over ribs: rib(z) gives the right half from the bottom to the middle of the top; part(z, j) says which material
function skin(zs, rib, part, parts) {
  const p = [], ix = parts.map(() => []), n = rib(zs[0]).length, m = n * 2 - 1;
  for (const z of zs) {
    const r = rib(z);
    for (const q of r) p.push(q[0], q[1], z);
    for (let j = n - 2; j >= 0; j--) p.push(-r[j][0], r[j][1], z);
  }
  for (let i = 0; i + 1 < zs.length; i++)
    for (let j = 0; j + 1 < m; j++) {
      const a = i * m + j, b = a + 1, c = a + m, d = c + 1, k = parts.indexOf(part((zs[i] + zs[i + 1]) / 2, j < n - 1 ? j : m - 2 - j));
      ix[k].push(a, b, c, b, d, c);
    }
  // closed at both ends
  for (const [i, f] of [[0, 1], [zs.length - 1, 0]])
    for (let j = 1; j + 1 < m; j++) { const o = i * m; ix[0].push(...(f ? [o, o + j + 1, o + j] : [o, o + j, o + j + 1])); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix.flat());
  g.computeVertexNormals();
  let at = 0;
  ix.forEach((x, i) => { g.addGroup(at, x.length, i); at += x.length; });
  return g;
}
const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + ((b - a) * i) / Math.round((b - a) / d));

// The player's: a rear-engined track car with wide hips, a sloping back and a very large wing
export function carModel() {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const S = o => new THREE.MeshStandardMaterial(o),
    paint = new THREE.MeshPhysicalMaterial({ color: '#1668b8', metalness: 0.35, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide }),
    glass = S({ color: '#0b0f12', roughness: 0.05, metalness: 0.4 }),
    carbon = S({ color: '#17181a', roughness: 0.45, metalness: 0.3, side: THREE.DoubleSide }),
    rubber = S({ color: '#131314', roughness: 0.95 }),
    rim = S({ color: '#8f8a7c', roughness: 0.3, metalness: 0.85 }),
    disc = S({ color: '#777b80', roughness: 0.4, metalness: 0.9 }),
    lamp = S({ color: '#eef4f8', roughness: 0.1, emissive: '#cfe3ff', emissiveIntensity: 0.9 }),
    lens = S({ color: '#aeb9c0', roughness: 0.04, metalness: 0.75 }),
    rear = S({ color: '#5a0808', roughness: 0.3, emissive: '#ff1808', emissiveIntensity: 0.5 });
  const put = (g, m, x = 0, y = 0, z = 0, to = body) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; to.add(o); return o; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const FW = -1.23, RW = 1.23, ARCH = 0.4;
  const wide = curve([[-2.27, 0.66], [-2.1, 0.8], [-1.75, 0.9], [-1.2, 0.945], [-0.6, 0.9], [0.1, 0.89], [0.7, 0.92], [1.25, 0.975], [1.8, 0.94], [2.15, 0.86], [2.28, 0.76]]),
    middle = curve([[-2.27, 0.5], [-2.1, 0.57], [-1.7, 0.66], [-1.2, 0.735], [-0.8, 0.83], [-0.3, 0.88], [0.6, 0.9], [1.3, 0.92], [1.75, 0.89], [2.1, 0.8], [2.28, 0.7]]),
    wing = curve([[-2.27, 0.5], [-2.05, 0.63], [-1.7, 0.765], [-1.25, 0.82], [-0.8, 0.82], [-0.2, 0.82], [0.5, 0.84], [1.1, 0.885], [1.5, 0.88], [1.9, 0.83], [2.28, 0.7]]),
    low = z => { let y = 0.17 + Math.max(0, z - 1.7) * 0.22; for (const w of [FW, RW]) { const d = Math.abs(z - w); if (d < ARCH) y = Math.max(y, 0.34 + Math.sqrt(ARCH * ARCH - d * d)); } return y; };
  const zs = [...new Set([...range(-2.27, 2.28, 0.065), FW - ARCH, FW + ARCH, RW - ARCH, RW + ARCH])].sort((a, b) => a - b);
  put(skin(zs, z => {
    const w = wide(z), l = low(z), s = Math.max(wing(z), l + 0.06), m = middle(z), k = s - l;
    return [[w * 0.955, l], [w * 0.985, l + k * 0.3], [w, l + k * 0.62], [w * 0.985, l + k * 0.86], [w * 0.93, s - 0.004], [w * 0.82, s + 0.004], [w * 0.66, s * 0.62 + m * 0.38], [w * 0.4, m], [0, m + 0.008]];
  }, (z, j) => (j === 0 && Math.abs(z) < 0.85) || (z < -2.12 && j < 3) || (z > 2.14 && j < 3) ? 'c' : 'p', ['p', 'c']), [paint, carbon]);
  // the cabin: windscreen, roof and the long slope at the back
  const roof = curve([[-0.92, 0.8], [-0.55, 1.03], [-0.1, 1.245], [0.25, 1.3], [0.6, 1.285], [1.1, 1.15], [1.6, 0.96], [1.85, 0.87]]), side = curve([[-0.92, 0.66], [-0.3, 0.755], [0.4, 0.775], [1.1, 0.74], [1.85, 0.6]]);
  put(skin(range(-0.92, 1.85, 0.07), z => {
    const t = roof(z), b = Math.min(t - 0.01, 0.8), w = side(z), k = t - b, u = Math.min(1, k / 0.45);
    return [[w, b], [w * (1 - 0.1 * u), b + k * 0.5], [w * (1 - 0.21 * u), b + k * 0.86], [w * (1 - 0.3 * u), b + k * 0.965], [w * 0.4, t], [0, t + 0.006]];
  }, (z, j) => {
    if (j >= 3) return z < -0.12 || (z > 0.72 && z < 1.42) ? 'g' : 'p';
    if (j === 2) return 'p';
    return z < -0.62 || z > 1.02 || Math.abs(z - 0.42) < 0.035 ? 'p' : 'g';
  }, ['p', 'g']), [paint, glass]);
  // front: splitter, wide dark mouth, vents in the bonnet, round lamps
  put(box(1.56, 0.025, 0.3), carbon, 0, 0.15, -2.14);
  put(box(1.12, 0.2, 0.1), carbon, 0, 0.3, -2.25);
  for (const x of [-0.27, 0.27]) put(box(0.36, 0.012, 0.42), carbon, x, 0.735, -1.33).rotation.x = -0.17;
  for (const x of [-0.79, 0.79]) for (let i = 0; i < 4; i++) put(box(0.2, 0.014, 0.035), carbon, x, 0.829 - Math.abs(i - 1.5) * 0.002, FW - 0.13 + i * 0.085);
  for (const x of [-0.66, 0.66]) {
    const l = put(new THREE.SphereGeometry(0.135, 18, 12).scale(1, 1.02, 0.55), lens, x, 0.645, -1.93);
    l.rotation.x = 0.55;
    for (const [a, b] of [[-0.045, 0.045], [0.045, 0.045], [-0.045, -0.04], [0.045, -0.04]]) put(new THREE.SphereGeometry(0.027, 8, 6), lamp, x + a, 0.655 + b, -2.0 + b * 0.55 + Math.abs(x + a) * 0.0);
  }
  // sides: air intakes and mirrors
  for (const s of [-1, 1]) {
    put(box(0.05, 0.2, 0.3), carbon, s * 0.915, 0.62, 0.72).rotation.y = s * 0.12;
    put(box(0.05, 0.09, 1.6), carbon, s * 0.93, 0.17, 0);
    put(new THREE.SphereGeometry(0.1, 10, 8).scale(1.1, 0.7, 0.7), paint, s * 0.93, 0.97, -0.5);
    put(box(0.18, 0.02, 0.05), carbon, s * 0.82, 0.93, -0.5);
  }
  // back: engine vents, a bar of light, pipes, and the wing on its two bent posts
  for (let i = 0; i < 5; i++) put(box(0.8, 0.012, 0.045), carbon, 0, 0.945 - i * 0.012, 1.6 + i * 0.07);
  put(box(1.44, 0.045, 0.05), rear, 0, 0.665, 2.262);
  put(box(1.42, 0.2, 0.12), carbon, 0, 0.39, 2.25);
  for (let i = -3; i <= 3; i++) put(box(0.015, 0.1, 0.2), carbon, i * 0.2, 0.27, 2.24);
  for (const x of [-0.09, 0.09]) put(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 14).rotateX(Math.PI / 2), rim, x, 0.42, 2.3);
  const foil = (w, d, y, z, a) => { const f = put(new THREE.CylinderGeometry(d / 2, d / 2, w, 14).rotateZ(Math.PI / 2).scale(1, 0.13, 1), carbon, 0, y, z); f.rotation.x = a; return f; };
  foil(1.84, 0.4, 1.33, 2.02, 0.12);
  foil(1.84, 0.17, 1.4, 2.24, 0.35);
  for (const s of [-1, 1]) {
    put(box(0.02, 0.2, 0.5), carbon, s * 0.92, 1.33, 2.08);
    const post = put(box(0.03, 0.56, 0.12), carbon, s * 0.42, 1.12, 1.85);
    post.rotation.x = 0.12;
    put(box(0.03, 0.05, 0.28), carbon, s * 0.42, 1.4, 1.95);
  }
  // wheels
  const tyre = r => new THREE.LatheGeometry([[r * 0.76, -0.14], [r * 0.94, -0.15], [r, -0.12], [r, 0.12], [r * 0.94, 0.15], [r * 0.76, 0.14]].map(q => new THREE.Vector2(...q)), 28).rotateZ(Math.PI / 2);
  const wheels = [[-0.8, FW], [0.8, FW], [-0.81, RW], [0.81, RW]].map(([x, z]) => {
    const r = z < 0 ? 0.345 : 0.36, turn = new THREE.Group(), spin = new THREE.Group(), s = Math.sign(x);
    turn.position.set(x, r, z);
    turn.add(spin);
    put(tyre(r), rubber, 0, 0, 0, spin);
    put(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.03, 24).rotateZ(Math.PI / 2), disc, s * 0.02, 0, 0, spin);
    put(new THREE.TorusGeometry(r * 0.77, 0.014, 6, 28).rotateY(Math.PI / 2), rim, s * 0.13, 0, 0, spin);
    for (let i = 0; i < 10; i++) { const p = put(box(0.025, r * 0.76, 0.026), rim, 0, 0, 0, spin), a = (i * Math.PI) / 5; p.rotation.x = a; p.position.set(s * 0.12, Math.cos(a) * r * 0.39, Math.sin(a) * r * 0.39); }
    put(new THREE.CylinderGeometry(0.045, 0.05, 0.07, 6).rotateZ(Math.PI / 2), rim, s * 0.13, 0, 0, spin);
    root.add(turn);
    return { turn, spin, r, front: z < 0 };
  });
  put(box(1.36, 0.3, 3.8), carbon, 0, 0.36, 0); // dark inside the wheel arches
  return { root, body, wheels, paint, rear };
}

const TINTS = ['#e8e8e6', '#1d1e20', '#8d9296', '#5d6267', '#23406b', '#7e1f1c', '#c9cbc8', '#33475a', '#4a5a48', '#b9b3a5'].map(c => new THREE.Color(c));
const VANS = ['#eceae4', '#eceae4', '#d8d9d8', '#2f4a63'].map(c => new THREE.Color(c));

// Everybody else's: four sorts, each drawn all at once
export class TrafficView {
  constructor(scene, max = 80) {
    this.sorts = SORTS.map(({ name, long: L, wide: W }) => {
      const bus = name === 'bus', van = name === 'van', suv = name === 'suv', H = bus ? 4.1 : van ? 2.3 : suv ? 1.68 : 1.47, hood = bus ? 0.5 : van ? 1.05 : suv ? 0.98 : 0.86, f = -L / 2, b = L / 2, wr = bus ? 0.48 : suv ? 0.36 : 0.32, fw = f + (bus ? 2.4 : 0.82), rw = b - (bus ? 2.6 : 0.8);
      const arch = z => { let y = 0.24; for (const w of [fw, rw]) { const d = Math.abs(z - w), a = wr + 0.07; if (d < a) y = Math.max(y, wr + Math.sqrt(a * a - d * d)); } return y; };
      const top = bus ? () => H : curve(van ? [[f, 0.75], [f + 0.25, 0.98], [f + 0.85, 1.12], [f + 1.55, 1.98], [f + 1.9, H], [b - 0.1, H], [b, H - 0.08]] : [[f, 0.62], [f + 0.25, hood - 0.1], [f + 1.05, hood + 0.03], [f + 1.75, H - 0.1], [f + 2.2, H], [b - (suv ? 0.6 : 0.8), H - 0.04], [b - 0.15, hood + 0.12], [b, hood - 0.1]]);
      const belt = bus ? 1.25 : hood + 0.02, pinch = bus || van ? 0.05 : 0.2, ends = z => 1 - 0.13 * Math.max(0, 1 - (z - f) / 0.35) ** 2 - 0.08 * Math.max(0, 1 - (b - z) / 0.3) ** 2;
      const g = skin([...new Set([...range(f, b, bus ? 0.25 : 0.12), fw - wr - 0.07, fw + wr + 0.07, rw - wr - 0.07, rw + wr + 0.07])].sort((p, q) => p - q), z => {
        const w = (W / 2) * ends(z), t = top(z), l = arch(z), s = Math.min(belt, t - 0.02), k = Math.max(0, t - s), u = Math.min(1, k / 0.5) * pinch;
        return [[w * 0.97, l], [w, (l + s) / 2], [w * 0.985, s], [w * (1 - u * 0.5), s + k * 0.45], [w * (1 - u), s + k * 0.88], [w * (0.9 - u), t], [0, t + 0.02]];
      }, (z, j) => {
        if (bus) return (j === 2 || j === 3) && z > f + 0.3 && z < b - 0.3 && ((z - f) % 1.5) > 0.1 ? 'g' : 'p';
        const cab = z > f + 1.15 && z < (van ? f + 2.5 : b - 0.35), pillar = !van && Math.abs(z - (f + L * 0.55)) < 0.07;
        if (j === 2 || j === 3) return cab && z > f + 1.35 && !pillar ? 'g' : 'p';
        if (j > 3) return (z > f + 1.1 && z < f + 1.85) || (!van && z > b - 0.72 && z < b - 0.16) ? 'g' : 'p';
        return 'p';
      }, ['p', 'g']);
      const P = new Pen(false), dark = col('#141416');
      for (const z of [fw, rw]) for (const s of [-1, 1]) for (let i = 0; i < 14; i++) {
        const a = (i * Math.PI) / 7, c = ((i + 1) * Math.PI) / 7, x = s * (W / 2 - 0.02), q = (r, a, x) => [x, wr + Math.cos(a) * r, z + Math.sin(a) * r], flip = v => (s > 0 ? v : v.reverse());
        P.tri(...flip([[x, wr, z], q(wr * 0.62, a, x), q(wr * 0.62, c, x)].reverse()), col('#8b8e92'));
        P.quad(...flip([q(wr * 0.62, a, x), q(wr * 0.62, c, x), q(wr, c, x), q(wr, a, x)]), dark);
        P.quad(...flip([q(wr, a, x), q(wr, c, x), q(wr, c, x - s * 0.24), q(wr, a, x - s * 0.24)]), dark);
      }
      P.box(0, 0.22, 0, W * 0.86, 0.5, L * 0.92, dark);
      const hl = bus ? 0.7 : hood - 0.22, tl = bus ? 0.9 : hood - 0.12;
      for (const s of [-1, 1]) P.box(s * W * 0.35, hl, f + 0.05, W * 0.17, 0.13, 0.12, col('#fffdf2')), P.box(s * W * 0.4, tl, b - 0.04, W * 0.11, bus ? 0.4 : 0.2, 0.12, col('#b0140c'));
      P.box(0, 0.42, f + 0.02, 0.5, 0.11, 0.06, col('#efefe8'));
      P.box(0, 0.5, b - 0.01, 0.5, 0.11, 0.06, col('#e0b93a'));
      if (bus) P.box(0, 2.95, f - 0.0, 1.7, 0.32, 0.08, col('#e8a72c'));
      const extra = P.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), make = (g, m) => { const o = new THREE.InstancedMesh(g, m, max); o.frustumCulled = false; o.castShadow = true; o.count = 0; scene.add(o); return o; };
      const body = make(g, [new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.35, side: THREE.DoubleSide }), new THREE.MeshStandardMaterial({ color: '#0c1013', roughness: 0.06, metalness: 0.4, side: THREE.DoubleSide })]);
      body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
      return { body, extra: make(extra.geometry, extra.material), long: L };
    });
    this.o = new THREE.Object3D();
    this.o.rotation.order = 'YXZ';
    this.busRed = new THREE.Color('#a51c22');
  }
  update(cars, city) {
    for (const s of this.sorts) s.body.count = s.extra.count = 0;
    for (const c of cars) {
      const s = this.sorts[c.sort], i = s.body.count;
      if (i >= s.body.instanceMatrix.count) continue;
      const sx = Math.sin(c.h), sz = -Math.cos(c.h), d = s.long * 0.32, a = city.surface(c.x + sx * d, c.z + sz * d), b = city.surface(c.x - sx * d, c.z - sz * d);
      c.y = (a + b) / 2;
      this.o.position.set(c.x, c.y + 0.14, c.z);
      this.o.rotation.set(Math.atan2(a - b, d * 2), -c.h, 0);
      this.o.updateMatrix();
      s.body.setMatrixAt(i, this.o.matrix);
      s.extra.setMatrixAt(i, this.o.matrix);
      s.body.setColorAt(i, c.sort === 3 ? this.busRed : c.sort === 2 ? VANS[(c.tint * VANS.length) | 0] : TINTS[(c.tint * TINTS.length) | 0]);
      s.body.count = s.extra.count = i + 1;
    }
    for (const s of this.sorts) s.body.instanceMatrix.needsUpdate = s.extra.instanceMatrix.needsUpdate = s.body.instanceColor.needsUpdate = true;
  }
}
