// The rider: a real body in jeans, a T-shirt and trainers, whose hands hold the bars and whose feet stay on the pegs while
// the body leans, shifts and tucks in. The helmet takes the colour that was picked.
import * as THREE from 'three';
import { folk, picture } from './folk.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const data = folk('rider').catch(() => null);
let skin;
const wear = () => (skin ??= new THREE.MeshStandardMaterial({ map: picture('rider'), normalMap: picture('rider-n', false), normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.82 }));

// the turn that takes one pair of directions to another: d along, n as near as it can
const A = new THREE.Matrix4(), x = V(), y = V(), z = V();
const frame = (d, n, out) => { x.copy(d).normalize(); z.crossVectors(x, n).normalize(); y.crossVectors(z, x); return out.setFromRotationMatrix(A.makeBasis(x, y, z)); };

// A full-face helmet: a shell whose distance from its middle depends on the direction, a visor and a dark rim
export function helmet(m, put, to) {
  const far = (a, h) => { // a: round from the front, h: up or down
    const c = Math.cos(h), dx = Math.sin(a) * c, dy = Math.sin(h), dz = -Math.cos(a) * c, front = Math.max(0, -dz);
    let r = 1 / Math.pow(Math.pow(Math.abs(dx / 0.127), 2.25) + Math.pow(Math.abs(dy / (dy > 0 ? 0.14 : 0.16)), 2.25) + Math.pow(Math.abs(dz / (dz < 0 ? 0.143 : 0.15)), 2.2), 1 / 2.22);
    r += 0.03 * Math.exp(-(((h + 0.52) / 0.24) ** 2)) * front ** 2.2;                       // chin
    r += 0.012 * Math.exp(-(((h - 0.38) / 0.1) ** 2)) * front ** 3;                          // brow
    r += 0.013 * Math.exp(-(((h - 0.42) / 0.16) ** 2)) * Math.max(0, dz) ** 2;               // the back edge
    r -= 0.004 * Math.exp(-(((Math.abs(a) - 0.33) / 0.05) ** 2)) * Math.max(0, Math.sin((h - 0.5) * 3)); // two grooves over the top
    return [r, dx, dy, dz];
  };
  const AS = [], HS = [-1.02, -0.92, -0.78, -0.64, -0.5, -0.38, -0.27, -0.24, -0.1, 0.04, 0.17, 0.25, 0.28, 0.36, 0.44, 0.54, 0.68, 0.84, 1.0, 1.18, 1.36, 1.5708];
  for (let i = -32; i <= 32; i++) AS.push((i / 32) * Math.PI);
  const W = 1.22, sorts = { shell: [], visor: [], trim: [] };
  const spot = (a, h, up = 0) => { const [r, dx, dy, dz] = far(a, h), q = r + up; return [dx * q, dy * q, dz * q]; };
  for (let i = 0; i + 1 < AS.length; i++) for (let j = 0; j + 1 < HS.length; j++) {
    const a = AS[i], b = AS[i + 1], h = HS[j], k = HS[j + 1], ma = Math.abs((a + b) / 2), mh = (h + k) / 2;
    const port = ma < W && mh > -0.27 && mh < 0.28, rim = (port && (mh < -0.24 || mh > 0.25 || ma > W - 0.1)) || mh < -0.92 || (ma < 0.26 && mh > -0.6 && mh < -0.42 && Math.abs(mh + 0.5) > 0.03);
    const up = rim ? -0.002 : port ? 0.003 : 0;
    sorts[rim ? 'trim' : port ? 'visor' : 'shell'].push(spot(a, h, up), spot(a, k, up), spot(b, k, up), spot(a, h, up), spot(b, k, up), spot(b, h, up));
  }
  for (const [k, mat] of [['shell', m.paint], ['visor', m.visor], ['trim', m.dark]]) {
    const g = new THREE.BufferGeometry(), P = sorts[k].flat(), N = [];
    for (let i = 0; i < P.length; i += 3) {
      // the way the surface faces, from how the distance changes
      const l = Math.hypot(P[i], P[i + 1], P[i + 2]), a = Math.atan2(P[i], -P[i + 2]), h = Math.asin(P[i + 1] / l), e = 0.03, u = spot(a + e, h), v = spot(a - e, h), s = spot(a, Math.min(1.56, h + e)), t = spot(a, h - e);
      const n = V(...u).sub(V(...v)).cross(V(...s).sub(V(...t))).normalize();
      if (n.x * P[i] + n.y * P[i + 1] + n.z * P[i + 2] < 0) n.negate();
      if (h > 1.5) n.set(0, 1, 0);
      N.push(n.x, n.y, n.z);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    put(g, mat, to);
  }
  // its lining, and a cloth tube over the neck and chin
  put(new THREE.SphereGeometry(0.108, 16, 10).scale(1, 0.4, 1.12), m.dark, to, 0, -0.112, 0);
  put(new THREE.CylinderGeometry(0.074, 0.07, 0.1, 14, 1, true).scale(1, 1, 1.15), m.dark, to, 0, -0.17, 0.006).rotation.x = 0.2;
}

// at: hip, tip (how far it leans forward), grip and peg for the right side, bars: the group that turns with the front wheel
export function rider(at, bars) {
  const root = new THREE.Group(), head = new THREE.Group();
  root.add(head);
  const now = { lean: 0, steer: 0, lift: 0, dive: 0, fast: 0, bump: 0 };
  let R = null;
  const pose = (s = now) => {
    Object.assign(now, s);
    if (!R) return;
    const { bones, J, id } = R, side = now.lean, back = now.lift, tuck = now.fast;
    const set = (n, p, q) => { const b = bones[id[n]]; b.position.copy(p); if (q) b.quaternion.copy(q); return b; };
    const away = (from, to, q) => V().subVectors(J[id[to]], J[id[from]]).applyQuaternion(q);
    // hips slide to the inside of the bend and back in a wheelie; the back bends a little at each joint
    const hip = at.hip.clone().add(V(side * at.slide, now.bump * 0.02 - Math.abs(side) * 0.012, back * 0.07 + now.dive * 0.1 + tuck * 0.03));
    const turn = (pitch, roll, yaw) => Q().setFromEuler(new THREE.Euler(-pitch, -yaw, -roll, 'YXZ'));
    const tip = at.tip + tuck * at.tuck - back * 0.42 - now.dive * 0.5, roll = side * 0.34, yaw = side * 0.16 + now.steer * 0.1;
    const q0 = turn(tip * 0.45 - 0.12, roll * 0.4, yaw * 0.2), q1 = turn(tip * 0.85, roll * 0.8, yaw * 0.6), q2 = turn(tip * 1.15 + 0.05, roll, yaw), qn = turn(tip * 0.75, roll * 0.4, yaw), qh = turn(tip * 0.12 - back * 0.35 - 0.02, -side * 0.62, side * 0.3 + now.steer * 0.22);
    set('hips', hip, q0);
    const spine = hip.clone().add(away('hips', 'spine', q0)), chest = spine.clone().add(away('spine', 'chest', q1)), neck = chest.clone().add(away('chest', 'neck', q2)), top = neck.clone().add(away('neck', 'head', qn));
    set('spine', spine, q1); set('chest', chest, q2); set('neck', neck, qn); set('head', top, qh);
    head.position.copy(top).add(V(0, 0.082, -0.026).applyQuaternion(qh));
    head.quaternion.copy(qh);
    for (const [k, s] of [['R', 1], ['L', -1]]) {
      const S = v => V(v.x * s, v.y, v.z), n = b => b + k, rest = (a, b) => V().subVectors(J[id[n(b)]], J[id[n(a)]]);
      // two bones that reach for a place, with the joint between them pointing towards `pole`
      const reach = (a, b, c, from, to, pole, poleRest) => {
        const u = rest(a, b), w = rest(b, c), lu = u.length(), lw = w.length(), d = to.clone().sub(from), l = Math.min(d.length(), (lu + lw) * 0.995), dir = d.normalize(), p = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
        const g = (lu * lu + l * l - lw * lw) / (2 * l), mid = from.clone().addScaledVector(dir, g).addScaledVector(p, Math.sqrt(Math.max(0, lu * lu - g * g))), end = from.clone().addScaledVector(dir, l);
        const q = (r, v) => frame(v, p, Q()).multiply(frame(r, poleRest, Q()).invert());
        const qa = q(u, mid.clone().sub(from)), qb = q(w, end.clone().sub(mid));
        set(n(a), from, qa); set(n(b), mid, qb);
        return [end, qa, qb];
      };
      // leg
      const hipJoint = hip.clone().add(V().subVectors(J[id[n('leg')]], J[id.hips]).applyQuaternion(q0)), peg = S(at.peg), qf = turn(-(at.toe ?? 0.1), 0, s * 0.16), ankle = peg.clone().add(V(0, 0.085, 0.085).applyQuaternion(qf));
      reach('leg', 'shin', 'foot', hipJoint, ankle, V(s * (at.knees + Math.max(0, side * s) * 0.9), 0.6, -1), V(0, 0, -1));
      set(n('foot'), ankle, qf); set(n('toe'), ankle.clone().add(V().subVectors(J[id[n('toe')]], J[id[n('foot')]]).applyQuaternion(qf)), qf);
      // arm: the hand holds the grip, which turns with the wheel
      const grip = S(at.grip).applyAxisAngle(V(0, 1, 0), bars.rotation.y).add(bars.position), inward = V(-s, at.rise ?? 0, at.sweep ?? 0).normalize().applyAxisAngle(V(0, 1, 0), bars.rotation.y);
      const clav = chest.clone().add(V().subVectors(J[id[n('clav')]], J[id.chest]).applyQuaternion(q2)), qc = turn(tip * 1.15 + 0.05, roll, yaw + s * 0.16), shoulder = clav.clone().add(rest('clav', 'arm').applyQuaternion(qc));
      set(n('clav'), clav, qc);
      const along = V(0, -(at.droop ?? 0.25), -1).addScaledVector(inward, 0.12).normalize(), rd = rest('hand', 'fing'), ri = V().subVectors(J[id[n('thumb')]], J[id[n('hand')]]);
      const qg = frame(along, inward, Q()).multiply(frame(rd, ri, Q()).invert());
      const up = V().crossVectors(inward, along).multiplyScalar(s).normalize(); if (up.y < 0) up.negate();
      const wrist = grip.clone().addScaledVector(along, -0.078).addScaledVector(up, 0.026);
      const [w] = reach('arm', 'fore', 'hand', shoulder, wrist, V(s * at.elbows, -0.75, 0.35), V(0, 0, 1));
      set(n('hand'), w, qg);
      // fingers close round the bar
      const curl = a => Q().setFromAxisAngle(V().crossVectors(up, along).normalize(), a), f1 = curl(1.15).multiply(qg), f2 = curl(2.75).multiply(qg), knuckle = w.clone().add(rd.clone().applyQuaternion(qg));
      set(n('fing'), knuckle, f1); set(n('tip'), knuckle.clone().add(rest('fing', 'tip').applyQuaternion(f1)), f2);
      set(n('thumb'), w.clone().add(ri.clone().applyQuaternion(qg)), curl(0.5).multiply(qg));
    }
  };
  data.then(d => {
    if (!d) return;
    const p = d.people[0], id = Object.fromEntries(d.bones.map((b, i) => [b, i])), J = p.joints.map(j => V(...j)), bones = J.map(j => { const b = new THREE.Bone(); b.position.copy(j); root.add(b); return b; });
    const sk = new THREE.Skeleton(bones, J.map(j => new THREE.Matrix4().makeTranslation(-j.x, -j.y, -j.z)));
    const mesh = new THREE.SkinnedMesh(p.levels[0], wear());
    mesh.bind(sk, new THREE.Matrix4());
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    R = { bones, J, id };
    pose();
  });
  return { root, head, pose };
}
