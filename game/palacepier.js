// Puts the Palace Pier together: the deck, what stands on it, and what moves. What is seen from far away is there from the start; lamps,
// benches, bins and the parts that move are made when somebody comes near.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { mix } from './paint.js';
import { BLACK, IRON, PAVE, RED, SHADE, TRIM, WHITE, big, tools } from './pier.js';
import { rides } from './pierrides.js';
import { planks, sheet } from './pierart.js';
import { ROWS, START, TURN, fromPier, toPier } from './pierdata.js';

const NEAR = 420, TURNING = 330; // how near the pier, or its rides, the small things are there and the rides turn

export function pier(C, scene) {
  const all = new THREE.Group(), y = C.pierHigh, [mx, mz] = fromPier(300, 0);
  all.position.set(START[0], y, START[1]), all.rotation.y = TURN;
  const plain = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), art = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: sheet(), alphaTest: 0.35, alphaToCoverage: true, emissive: '#626262' });
  art.emissiveMap = art.map;
  plain.emissive.set('#2c2c2c');
  // light from the sea and the pale deck on the sides away from the sun, in each thing's own colour
  for (const m of [plain, art]) m.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor.rgb;'));
  const mesh = (pen, mat, shadow = true) => { const m = pen.mesh(mat); if (!m) return null; m.castShadow = m.receiveShadow = shadow; m.updateMatrix(); all.add(m); return m; };
  const S = new Pen(false), F = new Pen(true), D = new Pen(true), T = tools(S, F), moving = [];
  // the deck: boards, with a red strip along both sides of the shelters further out, and red paving at the street
  const edge = C.pierEdge.map(q => toPier(...q)), P = edge.map(([s, t]) => new THREE.Vector2(t, s));
  for (const f of THREE.ShapeUtils.triangulateShape(P, [])) {
    const q = f.map(i => P[i]), up = (q[1].x - q[0].x) * (q[2].y - q[0].y) - (q[2].x - q[0].x) * (q[1].y - q[0].y) < 0;
    for (const p of up ? q : [...q].reverse()) D.v(p.x, 0, p.y, 0, 1, 0, [255, 255, 255], 1, p.x / 6, p.y / 3);
  }
  for (const [t0, t1] of [[-13.4, -7.2], [-7.2, 0.9], [0.9, 9], [9, 14.6]]) for (let s = -21; s < 1; s += 2.2) T.box(t0, t1, -0.2, 0.012, s, Math.min(1.2, s + 2.2), PAVE[mix(Math.round(s * 7 + t0 * 3), 2)]);
  for (const x of [-3.1, 2.1]) T.box(x, x + 0.9, 0, 0.015, 313, 412, [150, 62, 52]);
  big(C, T);
  rides(T, moving);
  const deck = mesh(D, new THREE.MeshLambertMaterial({ map: planks(), side: THREE.DoubleSide, vertexColors: true }));
  deck.castShadow = false;
  mesh(S, plain), mesh(F, art);

  // the parts that turn, standing still, as one: that is what is seen from far away
  const s0 = new Pen(false), f0 = new Pen(true), pose = new THREE.Object3D(), v = new THREE.Vector3();
  for (const m of moving) {
    const from = [s0.n, f0.n];
    m.draw(tools(s0, f0)), pose.position.set(...m.at), pose.rotation.set(0, 0, 0), m.move(pose, 0), pose.updateMatrix();
    [s0, f0].forEach((p, k) => { for (let i = from[k]; i < p.n; i++) v.fromArray(p.p, i * 3).applyMatrix4(pose.matrix).toArray(p.p, i * 3); });
  }
  const still = [mesh(s0, plain), mesh(f0, art)].filter(Boolean), [ex, ez] = fromPier(440, 0);

  let fine = null, turning = [];
  const close = () => {
    const S = new Pen(false), F = new Pen(true), T = tools(S, F);
    // lamps along both edges, where the map has them and between those
    const lamps = [...C.pierLamps], sides = s => { const on = []; for (let t = -50; t <= 50; t += 0.5) if (C.onPier(...fromPier(s, t))) on.push(t); return [on[0] + 0.5, on.at(-1) - 0.5]; };
    for (let s = 24; s < 512; s += 22) for (const t of sides(s)) if (t && !lamps.some(q => Math.hypot(q[0] - s, q[1] - t) < 11) && !(s > 183 && s < 208)) lamps.push([s, t]);
    for (const [s, t] of lamps) T.lamp(t, s);
    // benches back to back under the shelters, white with black ends; and bins
    for (const [a, b, huts] of ROWS) for (let s = a + 3; s < b - 3; s += 2.7) if (!huts.some(h => Math.abs(h - s) < 4)) for (const o of [-1, 1]) { const x = -0.1 + o * 0.5; T.box(x - 0.24, x + 0.24, 0.42, 0.47, s - 1, s + 1, WHITE), T.box(-0.1 + o * 0.2, -0.1 + o * 0.25, 0.5, 0.95, s - 1, s + 1, WHITE); for (const e of [-0.95, 0.95]) T.box(x - 0.25, x + 0.25, 0, 0.62, s + e - 0.04, s + e + 0.04, IRON); }
    for (let s = 30; s < 510; s += 31) { const [a, b] = sides(s); for (const t of [a + 0.45, b - 0.45]) S.box(t, 0, s + 3, 0.5, 1.05, 0.5, mix(s, 5) ? BLACK : RED), S.box(t, 1.05, s + 3, 0.56, 0.1, 0.56, SHADE); }
    // life belts, and seats that look at the sea
    for (let s = 45; s < 370; s += 44) { const [a, b] = sides(s); for (const t of [a - 0.35, b + 0.35]) T.turned(t, 0.95, s, [[0.36, 0], [0.42, 0.12], [0.36, 0.24]], RED, 10); }
    fine = [mesh(S, plain, false), mesh(F, art)].filter(Boolean);
    for (const m of moving) {
      const S = new Pen(false), F = new Pen(true), g = new THREE.Group();
      m.draw(tools(S, F));
      for (const [p, mat] of [[S, plain], [F, art]]) { const q = p.mesh(mat); if (q) (q.castShadow = q.receiveShadow = true), q.updateMatrix(), g.add(q); }
      g.position.set(...m.at), all.add(g), turning.push([g, m.move]);
    }
  };
  scene.add(all);
  return (t, x, z) => {
    const near = Math.hypot(Math.max(0, Math.abs(z - mz) - 240), x - mx) < NEAR;
    if (near && !fine) close();
    if (!fine) return;
    const turns = Math.hypot(x - ex, z - ez) < TURNING;
    for (const m of fine) m.visible = near;
    for (const m of still) m.visible = !turns;
    for (const [g, move] of turning) (g.visible = turns) && move(g, t);
  };
}
