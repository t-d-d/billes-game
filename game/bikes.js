// The two bikes and the person on them, made from numbers like the car. They point north, along -z. No maker's name or logo.
import * as THREE from 'three';
import { curve, skin, range } from './carmodel.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
// many small parts of one material become one, so that a phone draws a bike in about twenty goes and not five hundred
function pack(o) {
  const by = new Map();
  for (const c of [...o.children]) {
    if (!c.isMesh) { pack(c); continue; }
    c.updateMatrix();
    const g = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry).applyMatrix4(c.matrix), mats = [c.material].flat();
    (c.geometry.groups.length && mats.length > 1 ? c.geometry.groups : [{ start: 0, count: Infinity, materialIndex: 0 }]).forEach(({ start, count, materialIndex }) => {
      const m = mats[materialIndex], l = by.get(m) || by.set(m, { p: [], n: [] }).get(m);
      l.p.push(g.attributes.position.array.slice(start * 3, (start + count) * 3));
      l.n.push(g.attributes.normal.array.slice(start * 3, (start + count) * 3));
    });
    o.remove(c);
  }
  const flat = l => { const a = new Float32Array(l.reduce((n, q) => n + q.length, 0)); let i = 0; for (const q of l) a.set(q, i), (i += q.length); return new THREE.BufferAttribute(a, 3); };
  for (const [m, l] of by) {
    const g = new THREE.BufferGeometry(), k = new THREE.Mesh(g, m);
    g.setAttribute('position', flat(l.p));
    g.setAttribute('normal', flat(l.n));
    k.castShadow = true;
    o.add(k);
  }
}
const S = o => new THREE.MeshStandardMaterial(o);
function kit() {
  const m = {
    paint: new THREE.MeshPhysicalMaterial({ color: '#1668b8', metalness: 0.3, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide }),
    dark: S({ color: '#17181a', roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide }), rubber: S({ color: '#141415', roughness: 0.95 }), seat: S({ color: '#1f2022', roughness: 0.85, side: THREE.DoubleSide }),
    metal: S({ color: '#a9adb0', roughness: 0.32, metalness: 0.85 }), gold: S({ color: '#b08a3c', roughness: 0.35, metalness: 0.7 }), glass: S({ color: '#1b2226', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    lamp: S({ color: '#eef4f8', roughness: 0.1, emissive: '#dcecff', emissiveIntensity: 1 }), rear: S({ color: '#5a0808', roughness: 0.3, emissive: '#ff1808', emissiveIntensity: 0.5 }),
    coat: S({ color: '#2b3036', roughness: 0.85 }), jeans: S({ color: '#2c3a50', roughness: 0.95 }), visor: S({ color: '#0a0d10', roughness: 0.06, metalness: 0.5 }), trim: S({ color: '#e9e7df', roughness: 0.7 }),
  };
  const put = (g, mat, to, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.castShadow = true; to.add(o); return o; };
  // a rod from one place to another, thicker or thinner at its ends
  const rod = (a, b, r, mat, to, r2 = r, round = false) => {
    const d = b.clone().sub(a), o = put(new THREE.CylinderGeometry(r2, r, d.length(), 10), mat, to);
    o.position.copy(a).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(UP, d.normalize());
    if (round) put(new THREE.SphereGeometry(r, 10, 8), mat, to, a.x, a.y, a.z), put(new THREE.SphereGeometry(r2, 10, 8), mat, to, b.x, b.y, b.z);
    return o;
  };
  const box = (w, h, d, mat, to, x, y, z, rx = 0) => { const o = put(new THREE.BoxGeometry(w, h, d), mat, to, x, y, z); o.rotation.x = rx; return o; };
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const wheel = (r, wide, z, front, { spokes = 5, knobs = 0, disc = 0.12 } = {}) => {
    const turn = new THREE.Group(), spin = new THREE.Group();
    turn.position.set(0, r, z);
    turn.add(spin);
    root.add(turn);
    const t = put(new THREE.TorusGeometry(r - wide * 0.5, wide * 0.5, 10, 30).rotateY(Math.PI / 2), m.rubber, spin);
    t.scale.x = 1.05;
    put(new THREE.TorusGeometry(r - wide * 0.98, 0.014, 6, 28).rotateY(Math.PI / 2).scale(3, 1, 1), m.metal, spin);
    for (let i = 0; i < spokes; i++) { const a = (i * Math.PI * 2) / spokes, o = put(new THREE.BoxGeometry(knobs ? 0.008 : 0.03, r - wide, knobs ? 0.008 : 0.04), m.metal, spin, 0, (Math.cos(a) * (r - wide)) / 2, (Math.sin(a) * (r - wide)) / 2); o.rotation.x = a; }
    for (let i = 0; i < knobs; i++) for (const s of [-1, 0, 1]) { const a = ((i + (s ? 0.5 : 0)) * Math.PI * 2) / knobs, q = r + (s ? -0.012 : 0.002), o = put(new THREE.BoxGeometry(wide * 0.3, 0.022, 0.03), m.rubber, spin, s * wide * 0.33, Math.cos(a) * q, Math.sin(a) * q); o.rotation.x = a; o.castShadow = false; }
    put(new THREE.CylinderGeometry(0.035, 0.035, wide * 1.3, 12).rotateZ(Math.PI / 2), m.dark, spin);
    put(new THREE.CylinderGeometry(disc, disc, 0.006, 24).rotateZ(Math.PI / 2), m.metal, spin, wide * 0.5 + 0.02);
    return { turn, spin, r, front };
  };
  // hip, shoulders, head, and for the right side knee, foot, elbow, hand
  const rider = ({ hip, neck, head, knee, foot, elbow, hand }) => {
    const mirror = v => V(-v.x, v.y, v.z), G = new THREE.Group();
    body.add(G);
    const chest = neck.clone().lerp(hip, 0.3);
    rod(hip, chest, 0.145, m.coat, G, 0.175, true).scale.x = 1.15;
    rod(chest, neck, 0.17, m.coat, G, 0.1, true);
    rod(hip.clone().add(V(-0.09, 0, 0)), hip.clone().add(V(0.09, 0, 0)), 0.13, m.jeans, G, 0.13, true);
    for (const f of [v => v, mirror]) {
      const h = hip.clone().add(f(V(0.1, 0, 0))), s = neck.clone().add(f(V(0.19, -0.06, 0))), [k, t, e, d] = [knee, foot, elbow, hand].map(f);
      rod(h, k, 0.095, m.jeans, G, 0.07, true);
      rod(k, t, 0.068, m.jeans, G, 0.05, true);
      box(0.095, 0.085, 0.27, m.dark, G, t.x, t.y - 0.03, t.z - 0.06);
      rod(s, e, 0.07, m.coat, G, 0.055, true);
      rod(e, d, 0.054, m.coat, G, 0.042, true);
      put(new THREE.SphereGeometry(0.052, 10, 8), m.dark, G, d.x, d.y, d.z);
    }
    box(0.3, 0.035, 0.02, m.trim, G, 0, chest.y + 0.02, chest.z + 0.185, -0.2); // a light band across the back
    const H = new THREE.Group();
    H.position.copy(head);
    H.scale.setScalar(0.92);
    G.add(H);
    put(new THREE.SphereGeometry(0.142, 20, 16).scale(0.93, 1.05, 1.1), m.paint, H);
    put(new THREE.SphereGeometry(0.12, 16, 12).scale(0.95, 0.75, 1.1), m.paint, H, 0, -0.06, -0.035);
    put(new THREE.SphereGeometry(0.1435, 20, 10, Math.PI * 1.17, Math.PI * 0.66, Math.PI * 0.36, Math.PI * 0.22).scale(0.94, 1.05, 1.11), m.visor, H, 0, 0, -0.004);
    return H;
  };
  return { m, put, rod, box, root, body, wheel, rider };
}

// A big step-through scooter: tall screen, wide front, low footboards, long seat in two steps
export function scooterModel() {
  const { m, put, rod, box, root, body, wheel, rider } = kit();
  const top = curve([[-1.02, 0.66], [-0.9, 0.86], [-0.72, 1.0], [-0.55, 1.06], [-0.42, 0.98], [-0.3, 0.68], [-0.16, 0.62], [-0.02, 0.7], [0.12, 0.775], [0.36, 0.78], [0.47, 0.86], [0.85, 0.9], [1.0, 0.86], [1.1, 0.8]]),
    low = curve([[-1.02, 0.6], [-0.85, 0.56], [-0.62, 0.5], [-0.45, 0.24], [-0.3, 0.2], [0.35, 0.22], [0.55, 0.46], [0.8, 0.6], [1.1, 0.75]]),
    wide = curve([[-1.02, 0.05], [-0.92, 0.17], [-0.72, 0.28], [-0.5, 0.34], [-0.36, 0.31], [-0.2, 0.25], [0.1, 0.23], [0.5, 0.24], [0.85, 0.19], [1.1, 0.06]]);
  const zs = range(-1.02, 1.1, 0.04), rib = z => { const w = wide(z), l = low(z), t = Math.max(top(z), l + 0.03), k = t - l; return [[w * 0.7, l], [w * 0.95, l + k * 0.22], [w, l + k * 0.5], [w * 0.92, l + k * 0.76], [w * 0.68, t - 0.015], [0, t]]; };
  put(skin(zs, rib, (z, j) => (z > -0.46 && z < -0.02 && j > 2) || (j === 0 && z > -0.7) || (z > 0.1 && z < 0.5 && j === 1) ? 'd' : 'p', ['p', 'd']), [m.paint, m.dark], body);
  // seat
  put(skin(range(-0.02, 0.98, 0.05), z => { const w = Math.min(0.19, wide(z) * 0.92), t = top(z) + 0.045; return [[w, t - 0.09], [w * 1.02, t - 0.03], [w * 0.75, t], [0, t + 0.012]]; }, () => 's', ['s']), [m.seat], body);
  for (const s of [-1, 1]) {
    box(0.13, 0.03, 0.5, m.dark, body, s * 0.25, 0.27, -0.2);            // footboards
    const l = put(new THREE.SphereGeometry(0.1, 14, 10).scale(1, 0.34, 0.5), m.lamp, body, s * 0.13, 0.8, -0.9);
    l.rotation.set(0.5, s * -0.45, s * 0.32);
    rod(V(s * 0.2, 1.02, -0.62), V(s * 0.36, 1.24, -0.6), 0.009, m.dark, body);
    put(new THREE.SphereGeometry(0.075, 12, 8).scale(1.1, 0.72, 0.35), m.dark, body, s * 0.4, 1.26, -0.6);
    rod(V(s * 0.17, 0.93, 0.62), V(s * 0.15, 0.97, 1.02), 0.014, m.metal, body); // grab rail
    rod(V(s * 0.13, 0.29, 0.75), V(s * 0.16, 0.7, 0.62), 0.028, m.metal, body);  // two shocks
  }
  // screen, leaning back
  const screen = put(skin(range(0, 1, 0.1), t => { const w = 0.2 - 0.06 * t * t, h = 1.02 + t * 0.42; return [[w, h], [w * 0.6, h + 0.012], [0, h + 0.015]]; }, () => 'g', ['g']), [m.glass], body);
  screen.geometry.attributes.position.array.forEach((_, i, a) => { if (i % 3 === 2) { const t = a[i], x = a[i - 2]; a[i] = -0.78 + t * 0.24 + x * x * 2.2; } });
  screen.geometry.computeVertexNormals();
  box(0.3, 0.03, 0.03, m.rear, body, 0, 0.8, 1.06, -0.3);
  box(0.19, 0.13, 0.012, m.trim, body, 0, 0.57, 1.05, 0.35);
  rod(V(0.2, 0.33, 0.35), V(0.25, 0.46, 1.0), 0.05, m.dark, body, 0.065);
  rod(V(0.25, 0.462, 1.0), V(0.252, 0.468, 1.03), 0.045, m.metal, body);
  box(0.12, 0.17, 0.62, m.dark, body, -0.14, 0.3, 0.5, -0.03);           // the engine that swings with the wheel
  const f = wheel(0.275, 0.12, -0.76, true), b = wheel(0.276, 0.14, 0.75, false);
  for (const s of [-1, 1]) rod(V(s * 0.09, 0, 0), V(s * 0.09, 0.42, 0.14), 0.02, m.metal, f.turn);
  put(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 20, 1, true, Math.PI * 0.45, Math.PI * 0.85).rotateZ(Math.PI / 2), m.paint, f.turn).rotation.x = 1.45;
  rod(V(-0.36, 0.79, 0.2), V(0.36, 0.79, 0.2), 0.016, m.dark, f.turn);
  for (const s of [-1, 1]) rod(V(s * 0.25, 0.79, 0.2), V(s * 0.38, 0.79, 0.23), 0.02, m.rubber, f.turn);
  const head = rider({ hip: V(0, 0.93, 0.24), neck: V(0, 1.4, 0.1), head: V(0, 1.6, 0.04), knee: V(0.22, 0.83, -0.2), foot: V(0.25, 0.36, -0.22), elbow: V(0.37, 1.1, -0.18), hand: V(0.33, 1.08, -0.54) });
  pack(root);
  return { root, body, wheels: [f, b], paint: m.paint, rear: m.rear, r: 0.276, bike: true, head };
}

// A light electric trail bike: a slim seat on a bare alloy frame, long forks, high mudguards and knobbly tyres
export function dirtModel() {
  const { m, put, rod, box, root, body, wheel, rider } = kit();
  const f = wheel(0.32, 0.085, -0.69, true, { spokes: 18, knobs: 26, disc: 0.12 }), b = wheel(0.325, 0.1, 0.69, false, { spokes: 18, knobs: 24, disc: 0.12 });
  // seat and the panels in front of it, one slim line
  const top = curve([[-0.42, 0.86], [-0.3, 0.93], [-0.12, 0.945], [0.2, 0.91], [0.55, 0.93], [0.78, 0.97]]), wide = curve([[-0.42, 0.07], [-0.3, 0.13], [-0.1, 0.13], [0.2, 0.1], [0.55, 0.11], [0.78, 0.07]]);
  put(skin(range(-0.42, 0.78, 0.04), z => { const w = wide(z), t = top(z), l = t - 0.06 - 0.13 * Math.max(0, 1 - Math.abs(z + 0.2) / 0.3); return [[w * 0.9, l], [w, l + (t - l) * 0.55], [w * 0.8, t - 0.008], [0, t + 0.008]]; }, (z, j) => (z > -0.1 && j > 0 ? 's' : 'p'), ['p', 's']), [m.paint, m.seat], body);
  for (const s of [-1, 1]) {
    // frame: two alloy beams round the battery
    rod(V(s * 0.09, 0.93, -0.42), V(s * 0.13, 0.52, 0.2), 0.034, m.metal, body);
    rod(V(s * 0.07, 0.8, -0.44), V(s * 0.1, 0.36, -0.2), 0.024, m.metal, body);
    rod(V(s * 0.1, 0.36, -0.2), V(s * 0.12, 0.36, 0.2), 0.024, m.metal, body);
    rod(V(s * 0.12, 0.5, 0.18), V(s * 0.08, 0.88, 0.6), 0.017, m.dark, body);
    rod(V(s * 0.11, 0.42, 0.2), V(s * 0.095, 0.325, 0.69), 0.03, m.metal, body, 0.024);
    const p = box(0.02, 0.2, 0.32, m.paint, body, s * 0.135, 0.8, -0.26, 0.35);
    p.rotation.y = s * 0.16;
    box(0.02, 0.13, 0.3, m.paint, body, s * 0.1, 0.84, 0.56, 0.16);
    box(0.13, 0.018, 0.06, m.metal, body, s * 0.2, 0.37, 0.12);
    // forks turn with the wheel
    rod(V(s * 0.1, 0, 0), V(s * 0.1, 0.36, 0.13), 0.017, m.metal, f.turn);
    rod(V(s * 0.1, 0.32, 0.115), V(s * 0.1, 0.74, 0.27), 0.027, m.gold, f.turn);
    rod(V(s * 0.05, 0.76, 0.26), V(s * 0.27, 0.86, 0.27), 0.013, m.dark, f.turn);
    rod(V(s * 0.27, 0.86, 0.27), V(s * 0.41, 0.865, 0.31), 0.02, m.rubber, f.turn);
    box(0.09, 0.055, 0.02, m.dark, f.turn, s * 0.4, 0.88, 0.2);
  }
  box(0.17, 0.33, 0.36, m.dark, body, 0, 0.6, -0.1, 0.32);
  put(new THREE.CylinderGeometry(0.115, 0.115, 0.2, 20).rotateZ(Math.PI / 2), m.dark, body, 0, 0.44, 0.17);
  put(new THREE.CylinderGeometry(0.07, 0.07, 0.215, 16).rotateZ(Math.PI / 2), m.metal, body, 0, 0.44, 0.17);
  rod(V(0, 0.5, 0.34), V(0, 0.8, 0.24), 0.045, m.gold, body);
  // chain, on the left
  for (const y of [0.05, -0.06]) rod(V(-0.105, 0.44 + y, 0.17), V(-0.085, 0.325 + y * 1.1, 0.69), 0.008, m.dark, body);
  // mudguards
  const guard = (to, z0, z1, y, w) => put(skin(range(z0, z1, 0.05), z => { const t = (z - z0) / (z1 - z0), q = w * (0.55 + 0.45 * Math.sin(t * 3)), h = y(t); return [[q, h - 0.02], [q * 0.85, h], [0, h + 0.014]]; }, () => 'p', ['p']), [m.paint], to);
  guard(f.turn, -0.42, 0.3, t => 0.4 + 0.13 * t - 0.05 * (1 - t) ** 3, 0.075);
  guard(body, 0.62, 1.1, t => 0.9 + 0.1 * t, 0.085);
  box(0.1, 0.03, 0.02, m.rear, body, 0, 0.955, 1.08);
  box(0.17, 0.2, 0.05, m.paint, f.turn, 0, 0.66, 0.08, 0.3);
  put(new THREE.SphereGeometry(0.06, 14, 10).scale(1, 0.75, 0.4), m.lamp, f.turn, 0, 0.66, 0.045);
  const head = rider({ hip: V(0, 1.04, 0.22), neck: V(0, 1.5, -0.02), head: V(0, 1.69, -0.12), knee: V(0.19, 0.78, -0.13), foot: V(0.21, 0.43, 0.13), elbow: V(0.42, 1.28, -0.14), hand: V(0.36, 1.2, -0.4) });
  pack(root);
  return { root, body, wheels: [f, b], paint: m.paint, rear: m.rear, r: 0.32, bike: true, head };
}
