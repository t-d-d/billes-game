// The trains to look at, and the arms of the level crossing. All coaches are drawn in one go, and so are all ends with a cab: two things
// to draw for every train in town, and one for their lamps. Where they are comes from rail.js. The colours are our own, not a company's.
import * as THREE from 'three';
import { COACH } from './rail.js';
import { paint } from './paint.js';

const FAR = 1100, LONG = COACH - 0.7, W = 1024, H = 512; // metres: how far off a coach is still drawn, and how long it is; dots of the picture
const TINTS = ['#ffffff', '#dfeee6', '#f1e6cf', '#d5dfee'].map(c => new THREE.Color(c)), LAMPS = [new THREE.Color(6, 5.6, 4.4), new THREE.Color(3, 0.05, 0.03)];
// rows of the picture, in dots from the top: a side without a cab, a side with one, then the front, the end, and plain patches
const picture = () => paint(W, H, g => {
  const fill = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, round = (c, x, y, w, h, r = 6) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const door = x => { fill('#1f5d63', x - 34, 12, 68, 146); fill('#143f44', x - 1, 12, 2, 146); for (const s of [-1, 1]) round('#1a2226', x + (s < 0 ? -28 : 6), 30, 22, 62); fill('#f0c640', x - 34, 154, 68, 4); };
  for (const [y, cab] of [[0, 0], [170, 1]]) {
    g.save(), g.translate(0, y);
    fill('#e6e8e6', 0, 0, W, 170), fill('#cfd3d2', 0, 0, W, 9), fill('#1f5d63', 0, 118, W, 26), fill('#e0b33c', 0, 112, W, 5), fill('#7d8385', 0, 160, W, 10);
    // windows in one long dark band, with a frame between each two
    fill('#22292d', 16, 32, cab ? 850 : W - 32, 58);
    for (let x = 22; x < (cab ? 840 : W - 60); x += 92) { const s = g.createLinearGradient(0, 34, 0, 88); s.addColorStop(0, '#5e7480'), s.addColorStop(0.5, '#2f3b42'), s.addColorStop(1, '#20282c'); round(s, x, 36, 84, 50); fill('rgba(220,235,240,.16)', x + 10, 38, 14, 46); }
    door(320), door(704);
    if (cab) fill('#1f5d63', 872, 9, W - 872, 151), fill('#143f44', 888, 14, 40, 144), round('#1a2226', 895, 30, 26, 50), round('#1c2529', 950, 32, 74, 48);
    g.restore();
  }
  // the front: a yellow panel, as trains here have it, a big window, and a coupling
  g.save(), g.translate(0, 344);
  fill('#1f5d63', 0, 0, 168, 168), round('#e7b81c', 10, 74, 148, 84), round('#11181b', 12, 14, 144, 66, 12);
  const s = g.createLinearGradient(0, 14, 0, 80);
  s.addColorStop(0, '#6c8390'), s.addColorStop(1, '#222b30'), round(s, 18, 20, 132, 54, 9);
  fill('#11181b', 80, 20, 5, 54), fill('#222', 60, 128, 48, 24), round('#30363a', 16, 98, 34, 18), round('#30363a', 118, 98, 34, 18), fill('#e08a1a', 40, 9, 88, 4);
  // the end of a coach, with the way through
  g.translate(176, 0), fill('#c9cdcc', 0, 0, 168, 168), fill('#2b2f31', 52, 24, 64, 134), fill('#15181a', 62, 34, 44, 120);
  g.restore();
  fill('#a4a9a8', 352, 344, 64, 160), fill('#26292b', 424, 344, 64, 160), fill('#5a4a40', 496, 344, 64, 160);
}, false);
const at = (x, y) => [x / W, 1 - y / H], GREY = at(384, 420), BLACK = at(456, 420), RUST = at(528, 420);
// half of the outline from the bottom of the side up to the middle of the roof: across, and above the rails
const SHAPE = [[1.3, 1.0], [1.38, 1.3], [1.38, 2.1], [1.33, 2.85], [1.18, 3.3], [0.75, 3.62], [0, 3.76]], LEFT = SHAPE.map(([x, y]) => [-x, y]), RING = [...SHAPE, ...LEFT.slice(0, -1).reverse()];

function shape(cab) {
  const p = [], n = [], t = [], v = (a, m, u) => (p.push(...a), n.push(...m), t.push(...u));
  const quad = (a, b, c, d, ua, ub, uc, ud) => { const m = new THREE.Vector3().subVectors(new THREE.Vector3(...b), new THREE.Vector3(...a)).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...c), new THREE.Vector3(...a))).normalize().toArray(); for (const [q, u] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) v(q, m, u); };
  const L = LONG / 2, nose = y => (cab ? Math.max(0, y - 1.95) * 0.55 : 0), top = cab ? 170 : 0, slim = cab ? 0.93 : 1;
  // rings along it: back, start of the nose, front. It looks along +z
  const rings = [[-L, 0, 1], ...(cab ? [[L - 1.5, 0, 1]] : []), [L, 1, slim]].map(([z, e, k]) => RING.map(([x, y]) => [x * k, y, z - e * nose(y)]));
  const side = ([, y, z], grey) => (grey ? GREY : at(2 + ((z + L) / (2 * L)) * (W - 4), top + 160 - ((y - 1.0) / 2.3) * 156));
  for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i + 1 < RING.length; i++) {
    const [a, b] = [rings[r], rings[r + 1]], roof = i > 3 && i < 8, q = [b[i], a[i], a[i + 1], b[i + 1]], u = q.map(s => side(s, roof));
    quad(...q, ...u);
  }
  const cap = (ring, x0, out) => { const u = ([x, y]) => at(x0 + 84 + (out ? x : -x) * 58, 344 + 164 - ((y - 1) / 2.76) * 160); for (let i = 1; i + 1 < RING.length; i++) { const q = out ? [ring[0], ring[i], ring[i + 1]] : [ring[0], ring[i + 1], ring[i]]; quad(q[0], q[1], q[2], q[2], u(q[0]), u(q[1]), u(q[2]), u(q[2])); } };
  cap(rings.at(-1), cab ? 0 : 176, true), cap(rings[0], 176, false);
  const box = (x, y, z, w, h, l, u) => { const c = [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]].map(([a, b, e]) => [x + (a * w) / 2, y + (b * h) / 2, z + (e * l) / 2]); for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7]]) quad(...f.map(i => c[i]), u, u, u, u); };
  // what hangs under the floor, and two pairs of axles at each end
  box(0, 0.78, 0, 2.3, 0.5, 9, BLACK), box(0, 0.98, 0, 2.5, 0.12, LONG - 0.4, BLACK);
  for (const s of [-1, 1]) { box(0, 0.6, s * 6.9, 2.2, 0.35, 3.4, RUST); for (const e of [-1.2, 1.2]) box(0, 0.44, s * 6.9 + e, 1.62, 0.8, 0.8, BLACK); }
  if (cab) box(0, 0.72, L - 0.35, 2.2, 0.55, 0.5, BLACK);
  // the black bellows between two coaches
  box(0, 2.2, -L - 0.2, 1.3, 2.1, 0.5, BLACK);
  if (!cab) box(0, 2.2, L + 0.2, 1.3, 2.1, 0.5, BLACK);
  const g = new THREE.BufferGeometry();
  for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', t, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s));
  return g;
}

export class TrainView {
  constructor(scene, rail) {
    this.rail = rail;
    const most = rail.trains.trips.reduce((n, t) => n + t.coaches * 2, 0) + rail.trains.idle.length * 5, m = new THREE.MeshLambertMaterial({ map: picture() }), many = (g, m, n) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; q.count = 0; q.setColorAt(0, TINTS[0]); scene.add(q); return q; };
    this.mid = many(shape(false), m, most), this.cab = many(shape(true), m, most);
    // two lamps on each front: white ahead, red behind
    const l = new THREE.PlaneGeometry(0.34, 0.17), two = new THREE.BufferGeometry(), p = [];
    for (const x of [-0.86, 0.86]) for (const i of l.index.array) p.push(l.attributes.position.getX(i) + x, l.attributes.position.getY(i) + 1.86, LONG / 2 + 0.03);
    two.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    this.lamp = many(two, new THREE.MeshBasicMaterial(), most);
    for (const q of [this.mid, this.cab]) q.receiveShadow = true;
    // the arms of a level crossing: striped, with a red lamp on each
    this.arms = rail.gates.flatMap(g => g.arms.map(a => {
      const long = Math.hypot(a[2] - a[0], a[3] - a[1]), stripes = paint(256, 16, c => { for (let i = 0; i < 8; i++) (c.fillStyle = i % 2 ? '#f3f1ea' : '#c8201b'), c.fillRect(i * 32, 0, 32, 16); }), b = new THREE.BoxGeometry(long, 0.16, 0.1).translate(long / 2, 0, 0), arm = new THREE.Mesh(b, new THREE.MeshLambertMaterial({ map: stripes })), hold = new THREE.Group(), light = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: '#500' }));
      light.position.set(g.ux * Math.sign((a[0] - g.x) * g.ux + (a[1] - g.z) * g.uz) * 0.72, 1.5, g.uz * Math.sign((a[0] - g.x) * g.ux + (a[1] - g.z) * g.uz) * 0.72);
      hold.position.set(a[0], rail.city.floor(a[0], a[1]) + 1.0, a[1]);
      arm.rotation.order = 'YXZ', arm.rotation.y = -Math.atan2(a[3] - a[1], a[2] - a[0]);
      hold.add(arm, light), scene.add(hold);
      return { g, arm, hold, light };
    }));
    this.m = new THREE.Matrix4();
  }
  // near: how close a train must be to throw a shadow
  update(x, z, t = 0, near = 130) {
    const T = this.rail.trains, o = {}, m = this.m, put = (q, c, turn) => {
      const f = turn ? -1 : 1, X = c.dx * f, Z = c.dz * f, U = c.up * f, l = Math.hypot(1, U);
      m.set(Z, (-X * U) / l, X / l, c.x, 0, 1 / l, U / l, c.y, -X, (-Z * U) / l, Z / l, c.z, 0, 0, 0, 1);
      q.setMatrixAt(q.count, m), q.count++;
    };
    let close = false;
    for (const q of [this.mid, this.cab, this.lamp]) q.count = 0;
    for (const n of [...T.now, ...T.idle]) for (let i = 0; i < n.coaches; i++) {
      T.coach(n, i, o);
      const d = Math.hypot(o.x - x, o.z - z);
      if (d > FAR) continue;
      if (d < near) close = true;
      const last = i === n.coaches - 1, q = i && !last ? this.mid : this.cab;
      q.setColorAt(q.count, TINTS[n.look % TINTS.length]), put(q, o, !!i && last);
      if (q === this.cab && T.now.includes(n)) this.lamp.setColorAt(this.lamp.count, LAMPS[i ? 1 : 0]), put(this.lamp, o, !!i);
    }
    for (const q of [this.mid, this.cab, this.lamp]) {
      if (!(q.visible = q.count > 0)) continue;
      q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true;
      q.castShadow = close && q !== this.lamp;
    }
    for (const a of this.arms) {
      if (!(a.hold.visible = Math.hypot(a.g.x - x, a.g.z - z) < 500)) continue;
      a.arm.rotation.z = (1 - a.g.down) * 1.42;
      a.light.material.color.setRGB(a.g.shut && (t * 1.6 + this.arms.indexOf(a) / 2) % 1 < 0.5 ? 5 : 0.12, 0.02, 0.01);
    }
  }
}
