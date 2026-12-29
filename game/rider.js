// The rider: a real body in a vest, wide jeans and trainers, whose hands hold the bars and whose feet stay on the pegs while
// the body leans, shifts and tucks in.
import * as THREE from 'three';
import { folk, picture, EDGE } from './folk.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const data = folk('rider').catch(() => null);
let skin;
// short hair: the scalp drawn again a few times, further out each time, with only the thickest hairs reaching the outside
const FUZZ = `float grown=0.;if(vZone<.5){grown=(1.-diffuseColor.a)*2.125;diffuseColor.a=1.;}
if(vZone>4.5){float up=(vZone-4.5)/5.;grown=clamp((1.-diffuseColor.a)*2.125,0.,1.);
vec2 at=vMapUv*430.,cell=floor(at),in_=fract(at)-.5;float tall=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453),thin=clamp(fwidth(at.x)*1.2-.35,0.,1.);
diffuseColor.a=mix(step(up,grown*(.35+.75*tall))*step(length(in_),.62-up*.3),clamp(grown*1.15-up*.95,0.,1.),thin);
diffuseColor.rgb=vec3(.021,.017,.015)*(.45+1.5*up)*(.75+.5*tall);}`;
const wear = () => {
  if (skin) return skin;
  skin = new THREE.MeshStandardMaterial({ map: picture('rider'), normalMap: picture('rider-n', false), normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.82, alphaTest: 0.5, ...EDGE, side: THREE.DoubleSide });
  skin.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float zone;varying float vZone;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZone=zone;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vZone;').replace('#include <map_fragment>', '#include <map_fragment>\n' + FUZZ);
  };
  return skin;
};

// the turn that takes one pair of directions to another: d along, n as near as it can
const A = new THREE.Matrix4(), x = V(), y = V(), z = V();
const frame = (d, n, out) => { x.copy(d).normalize(); z.crossVectors(x, n).normalize(); y.crossVectors(z, x); return out.setFromRotationMatrix(A.makeBasis(x, y, z)); };

// at: hip, tip (how far it leans forward), grip and peg for the right side, bars: the group that turns with the front wheel
export function rider(at, bars) {
  const root = new THREE.Group();
  const now = { lean: 0, steer: 0, lift: 0, dive: 0, fast: 0, bump: 0, film: false };
  let R = null;
  const pose = (s = now) => {
    Object.assign(now, s);
    if (!R) return;
    const { bones, J, id } = R, calm = now.film ? 0.15 : 1, side = now.lean * calm, back = now.lift * calm, tuck = now.film ? 0 : now.fast; // with the camera on the chest it sits up and moves little, so that nothing is in the way
    const set = (n, p, q) => { const b = bones[id[n]]; b.position.copy(p); if (q) b.quaternion.copy(q); return b; };
    const away = (from, to, q) => V().subVectors(J[id[to]], J[id[from]]).applyQuaternion(q);
    // hips slide to the inside of the bend and back in a wheelie; the back bends a little at each joint
    const hip = at.hip.clone().add(V(side * at.slide, now.bump * 0.02 - Math.abs(side) * 0.012, back * 0.07 + now.dive * 0.1 + tuck * 0.03));
    const turn = (pitch, roll, yaw) => Q().setFromEuler(new THREE.Euler(-pitch, -yaw, -roll, 'YXZ'));
    const tip = at.tip - (now.film ? at.up ?? 0 : 0) + tuck * at.tuck - back * 0.42 - now.dive * 0.5, roll = side * 0.34, yaw = side * 0.16 + now.steer * 0.1;
    const q0 = turn(tip * 0.45 - 0.12, roll * 0.4, yaw * 0.2), q1 = turn(tip * 0.85, roll * 0.8, yaw * 0.6), q2 = turn(tip * 1.15 + 0.05, roll, yaw), qn = turn(tip * 0.75, roll * 0.4, yaw), qh = turn(tip * 0.12 - back * 0.35 - 0.02, -side * 0.62, side * 0.3 + now.steer * 0.22);
    set('hips', hip, q0);
    const spine = hip.clone().add(away('hips', 'spine', q0)), chest = spine.clone().add(away('spine', 'chest', q1)), neck = chest.clone().add(away('chest', 'neck', q2)), top = neck.clone().add(away('neck', 'head', qn));
    set('spine', spine, q1); set('chest', chest, q2); // with the camera on the chest the head goes back out of the picture; its shadow stays on the road
    const out = V(0, 0, now.film ? 0.3 : 0);
    set('neck', neck.addScaledVector(out, 0.6), qn); set('head', top.add(out), qh);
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
  return { root, pose };
}
