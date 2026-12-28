// What the people look like: a dozen bodies with real faces, hair and clothes, in many colours. Every bone of everybody is
// worked out here for each picture and goes to the graphics chip as one small table, a row for each person.
import * as THREE from 'three';
import { bicycles, PEDAL, CRANK, HIP, GRIP } from './cycle.js';
import { folk, picture, living, EDGE } from './folk.js';

const HAIR = ['#30251e', '#46321f', '#664a30', '#94703f', '#26211f', '#85807a', '#6b3a22', '#c4a266'], TOP = ['#27344a', '#7a2c31', '#cfc8b8', '#3c5443', '#b98d2c', '#1c1d20', '#66717b', '#8f4630', '#4b3a55', '#2a5d63', '#d9d8d3', '#75604a', '#33557f', '#a9525f', '#87967e', '#e3e1da'],
  LEGS = ['#ffffff', '#c9ccd4', '#6f737c', '#3a3b40', '#d8c8a8', '#8f9ab0', '#ffffff', '#55565c'];
// who may have which hair
const DARK = [0, 1, 4], GREY = ['#8d8a86', '#b9b6b0', '#cfccc6'];
const roll = (v, k) => { const x = Math.sin(v * 9871.3 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const pick = (l, v) => l[Math.floor(v * l.length) % l.length];
const mix = (a, b, t) => a + (b - a) * t, bump = (x, at, w) => Math.exp(-(((x - at) / w) ** 2));
const WIDE = 27 * 3, ROWS = 160;

const POSE = `
attribute vec4 top,legs;attribute vec3 hair;attribute float zone;attribute vec4 skinIndex,skinWeight;
uniform highp sampler2D bones;
mat4 bone(float i){int x=int(i+.5)*3,y=int(top.w+.5);vec4 a=texelFetch(bones,ivec2(x,y),0),b=texelFetch(bones,ivec2(x+1,y),0),c=texelFetch(bones,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 posed(){return bone(skinIndex.x)*skinWeight.x+bone(skinIndex.y)*skinWeight.y+bone(skinIndex.z)*skinWeight.z+bone(skinIndex.w)*skinWeight.w;}`;

export class PeopleView {
  constructor(scene) {
    this.close = 17; // how near they have every detail
    this.kinds = null;
    this.data = new Float32Array(WIDE * ROWS * 4);
    this.table = new THREE.DataTexture(this.data, WIDE, ROWS, THREE.RGBAFormat, THREE.FloatType);
    this.o = new THREE.Object3D();
    this.c = new THREE.Color();
    this.dir = new THREE.Vector3();
    this.ready = folk('people').then(d => this.make(scene, d)).catch(e => console.error('no people', e));
  }
  make(scene, d) {
    const id = Object.fromEntries(d.bones.map((b, i) => [b, i])), V = a => new THREE.Vector3(...a), depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    depth.onBeforeCompile = s => {
      s.uniforms.bones = { value: this.table };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + POSE).replace('#include <begin_vertex>', 'vec3 transformed=(posed()*vec4(position,1.)).xyz;');
    };
    this.id = id;
    this.parent = d.parent;
    this.kinds = d.people.map(p => {
      const m = new THREE.MeshLambertMaterial({ map: picture(p.name), alphaTest: 0.42, ...EDGE, side: THREE.DoubleSide });
      m.onBeforeCompile = s => {
        s.uniforms.bones = { value: this.table };
        s.uniforms.shine = { value: p.name === 'afro' ? 0.15 : 1 };
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + POSE + '\nvarying vec3 vDye,vHair;varying float vZone;')
          .replace('#include <beginnormal_vertex>', 'mat4 posed_=posed();vec3 objectNormal=mat3(posed_)*normal;')
          .replace('#include <begin_vertex>', `vec3 transformed=(posed_*vec4(position,1.)).xyz;
vZone=zone;vHair=hair;vDye=zone<.5?vec3(legs.w):zone<1.5?top.rgb:zone<2.5?legs.rgb:zone<3.5?vec3(1.):hair;`);
        s.fragmentShader = living(s.fragmentShader).replace('#include <common>', '#include <common>\nvarying vec3 vDye,vHair;').replace('/*dye*/', 'diffuseColor.rgb*=vDye;if(vZone<.5)diffuseColor.rgb=mix(diffuseColor.rgb,vHair*(.55+.5*diffuseColor.g),grown);');
      };
      m.customProgramCacheKey = () => 'people';
      const J = p.joints.map(V), rest = (a, b) => J[id[b]].clone().sub(J[id[a]]).normalize(), to = (v, x, y, z) => new THREE.Quaternion().setFromUnitVectors(v, new THREE.Vector3(x, y, z).normalize());
      const fix = {};
      // from how the body stands in the file, arms out, to hanging down
      for (const [k, s] of [['R', 1], ['L', -1]]) Object.assign(fix, { ['arm' + k]: to(rest('arm' + k, 'fore' + k), s * 0.13, -1, 0.03), ['fore' + k]: to(rest('fore' + k, 'hand' + k), s * 0.06, -1, -0.02), ['leg' + k]: to(rest('leg' + k, 'shin' + k), s * -0.012, -1, 0), ['shin' + k]: to(rest('shin' + k, 'foot' + k), s * -0.01, -1, 0.02) });
      const sets = p.levels.map((g, far) => {
        const many = [10, 24, 48][far], q = new THREE.InstancedBufferGeometry(), at = {};
        for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
        q.setIndex(g.index);
        for (const [k, n] of [['top', 4], ['legs', 4], ['hair', 3]]) q.setAttribute(k, (at[k] = new THREE.InstancedBufferAttribute(new Float32Array(many * n), n)));
        const mesh = new THREE.InstancedMesh(q, m, many);
        mesh.frustumCulled = false;
        mesh.castShadow = far < 2 || !!this.dark;
        mesh.customDepthMaterial = depth;
        mesh.count = 0;
        scene.add(mesh);
        return { mesh, at, many };
      });
      return { name: p.name, woman: p.sex === 'female', J, fix, sets, tall: p.tall, foot: J[id.footR].y, toe: J[id.toeR].y };
    });
    this.bikes = bicycles(scene, 16);
    const by = n => this.kinds.findIndex(k => k.name === n);
    this.joggers = ['tee', 'tail', 'afro'].map(by);
    this.Q = d.bones.map(() => new THREE.Quaternion());
    this.P = d.bones.map(() => new THREE.Vector3());
    this.t = [0, 1, 2].map(() => new THREE.Quaternion());
    this.v = new THREE.Vector3();
  }
  set shadows(on) { this.dark = on; for (const k of this.kinds || []) k.sets[2].mesh.castShadow = on; }
  // who somebody is and what they wear: always the same for the same person
  clothes(p) {
    if (p.worn) return p.worn;
    const r = k => roll(p.look, k), kind = p.jog ? pick(this.joggers, r(1)) : Math.floor(r(1) * this.kinds.length), k = this.kinds[kind], col = c => this.c.set(c).toArray(), n = k.name;
    const old = n === 'old' || n === 'bob', dark = ['coat', 'afro', 'long', 'work'].includes(n), plain = ['work', 'skirt', 'suit'].includes(n);
    const top = n === 'suit' ? pick(['#ffffff', '#8d93a3', '#b7aea4', '#d5dae4'], r(3)) : pick(TOP, r(3));
    return (p.worn = {
      kind, top: col(top), legs: col(p.jog ? '#3a3b42' : n === 'suit' ? '#b8bcc8' : plain ? '#ffffff' : pick(LEGS, r(4))), hair: col(old ? pick(GREY, r(5)) : dark ? HAIR[pick(DARK, r(5))] : pick(HAIR, r(5))),
      tall: (p.tall * (k.woman ? 1.66 : 1.77)) / k.tall, wide: 0.96 + r(6) * 0.1, phone: !p.jog && !p.bike && r(7) < 0.13, loose: 0.75 + r(8) * 0.5, tone: 0.86 + r(10) * 0.2, turn: r(9) * 6,
    });
  }
  // every joint of one person, into row `row` of the table
  pose(p, w, row) {
    const { Q, P, id, parent, v } = this, k = this.kinds[w.kind], [a, b, c] = this.t, J = k.J, big = p.run > 0 || p.over > 0 ? 1.3 : Math.min(1, p.v / (p.jog ? 2 : 1.1)), run = p.jog ? big : 0, up = p.up, ph = p.phase;
    const X = (q, x) => q.set(Math.sin(x / 2), 0, 0, Math.cos(x / 2)), turn = (q, x, y, z) => { const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2), s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2); return q.set(s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3); };
    const twist = Math.cos(ph) * big, sway = Math.sin(ph) * big, still = 1 - big, calm = Math.sin(ph * 0.2 + w.turn + performance.now() / 1400) * still;
    turn(Q[id.hips], -run * 0.08 - 0.01, twist * 0.1, sway * 0.035);
    turn(Q[id.spine], -run * 0.12 - big * 0.02 - calm * 0.006, -twist * 0.03, -sway * 0.02);
    turn(Q[id.chest], -run * 0.16 - big * 0.035 - up * 0.05, -twist * 0.11, -sway * 0.03);
    turn(Q[id.neck], 0.05 - run * 0.02, -twist * 0.05, -sway * 0.015);
    const look = Math.sin(w.turn * 3 + performance.now() / 2600) * 0.22 * (1 - run);
    turn(Q[id.head], (w.phone ? -0.42 : 0.03) + up * 0.1 + run * 0.06, w.phone ? 0.1 : look, 0);
    for (const s of [1, -1]) {
      const S = s > 0 ? 'R' : 'L', t = (((ph + (s > 0 ? 0 : Math.PI)) % 6.28318) + 6.28318) % 6.28318, f = k.fix, call = w.phone && s > 0;
      const hip = big * (mix(0.4, 0.62, run) * Math.cos(t) + 0.06 + run * 0.15), knee = 0.05 + big * (0.16 * bump(t, 0.7, 0.5) + mix(1.05, 1.75, run) * bump(t, 4.35, 0.85)), foot = big * (0.24 * bump(t, 0, 0.5) + 0.24 * bump(t, 6.283, 0.5) - 0.62 * bump(t, 3.5, 0.55));
      a.copy(Q[id.hips]).multiply(turn(b, hip, 0, 0));
      Q[id['leg' + S]].copy(a).multiply(f['leg' + S]);
      Q[id['shin' + S]].copy(a.multiply(X(b, -knee))).multiply(f['shin' + S]);
      turn(Q[id['foot' + S]], foot, twist * 0.05, 0);
      turn(Q[id['toe' + S]], foot + Math.max(0, -foot) * 0.7, twist * 0.05, 0);
      const swing = call ? 0.5 : (-Math.cos(t) * big * mix(0.42, 0.75, run) * w.loose - 0.03) * (1 - up) + up * 2.5, elbow = call ? 1.5 : 0.18 + (big * 0.16 - Math.cos(t) * big * 0.16) * (1 - up) + run * 1.3 * (1 - up) + up * 0.55, out = 0.03 + run * 0.1 + up * 0.35;
      turn(Q[id['clav' + S]], 0, -twist * 0.11, 0);
      a.copy(Q[id.chest]).multiply(turn(b, swing, 0, s * out));
      Q[id['arm' + S]].copy(a).multiply(f['arm' + S]);
      Q[id['fore' + S]].copy(a.multiply(turn(b, elbow, s * (call ? 0.5 : run * 0.4 + 0.12), 0))).multiply(f['fore' + S]);
      Q[id['hand' + S]].copy(a.multiply(turn(b, 0.06, 0, s * -0.05))).multiply(f['fore' + S]);
      Q[id['fing' + S]].copy(Q[id['hand' + S]]); Q[id['tip' + S]].copy(Q[id['hand' + S]]); Q[id['thumb' + S]].copy(Q[id['hand' + S]]);
      // half closed, thumbs forward
      c.copy(a).multiply(turn(b, 0, 0, s * -(0.35 + run * 0.6 + (call ? 0.5 : 0)))).multiply(f['fore' + S]); Q[id['fing' + S]].copy(c);
      c.copy(a).multiply(turn(b, 0, 0, s * -(0.85 + run * 1.0 + (call ? 0.7 : 0)))).multiply(f['fore' + S]); Q[id['tip' + S]].copy(c);
    }
    if (p.bike) this.ride(p, k);
    if (p.sits) this.rest(p, k, w);
    let low = 1;
    for (let i = 0; i < Q.length; i++) {
      const h = parent[i];
      if (h < 0) P[i].copy(J[i]);
      else P[i].copy(J[i]).sub(J[h]).applyQuaternion(Q[h]).add(P[h]);
    }
    // the lower foot is on the ground
    for (const S of ['R', 'L']) low = Math.min(low, P[id['foot' + S]].y - k.foot, P[id['toe' + S]].y - k.toe);
    let rise = run * (Math.abs(Math.sin(ph + 0.4)) * 0.07) - low;
    const D = this.data;
    let o = row * WIDE * 4;
    if (p.bike) rise = HIP[0] - P[id.legR].y;
    if (p.sits) rise = 0.56 / w.tall - P[id.legR].y; // on a bench, 46 cm up
    const along = p.bike ? HIP[1] - P[id.legR].z : 0;
    for (let i = 0; i < Q.length; i++) {
      const q = Q[i], x2 = q.x + q.x, y2 = q.y + q.y, z2 = q.z + q.z, xx = q.x * x2, xy = q.x * y2, xz = q.x * z2, yy = q.y * y2, yz = q.y * z2, zz = q.z * z2, wx = q.w * x2, wy = q.w * y2, wz = q.w * z2, j = J[i], e = P[i];
      const m0 = 1 - yy - zz, m1 = xy - wz, m2 = xz + wy, m4 = xy + wz, m5 = 1 - xx - zz, m6 = yz - wx, m8 = xz - wy, m9 = yz + wx, m10 = 1 - xx - yy;
      D[o] = m0; D[o + 1] = m1; D[o + 2] = m2; D[o + 3] = e.x - (m0 * j.x + m1 * j.y + m2 * j.z);
      D[o + 4] = m4; D[o + 5] = m5; D[o + 6] = m6; D[o + 7] = e.y + rise - (m4 * j.x + m5 * j.y + m6 * j.z);
      D[o + 8] = m8; D[o + 9] = m9; D[o + 10] = m10; D[o + 11] = e.z + along - (m8 * j.x + m9 * j.y + m10 * j.z);
      o += 12;
    }
  }
  // on a bench: thighs level, shins down, a little forward with the arms on the table. Some have a hand up, to drink or to talk
  rest(p, k, w) {
    const { Q, id } = this, [a] = this.t, X = (q, x) => q.set(Math.sin(x / 2), 0, 0, Math.cos(x / 2)), f = k.fix, t = performance.now() / 1000 + w.turn * 9, lean = 0.16 + Math.sin(t * 0.31) * 0.05;
    X(Q[id.hips], 0.05), X(Q[id.spine], -lean), X(Q[id.chest], -lean * 1.6);
    for (const s of [1, -1]) {
      const S = s > 0 ? 'R' : 'L', up = s > 0 ? Math.max(0, Math.sin(t * 0.43)) ** 6 : 0, arm = 0.62 + up * 0.35, bend = arm + 0.68 + up * 1.3;
      X(Q[id['clav' + S]], -lean);
      Q[id['leg' + S]].copy(X(a, 1.5)).multiply(f['leg' + S]);
      Q[id['shin' + S]].copy(X(a, -0.12 - s * 0.1)).multiply(f['shin' + S]);
      X(Q[id['foot' + S]], 0), X(Q[id['toe' + S]], 0);
      Q[id['arm' + S]].copy(X(a, arm)).multiply(f['arm' + S]);
      for (const n of ['fore', 'hand', 'thumb', 'fing']) Q[id[n + S]].copy(X(a, bend)).multiply(f['fore' + S]);
      Q[id['tip' + S]].copy(X(a, bend + 0.6)).multiply(f['fore' + S]);
    }
  }
  // on a bicycle: sitting, hands on the bars, feet going round with the pedals. Angles are from straight down, forwards
  ride(p, k) {
    const { Q, P, id, parent } = this, [a, b, c] = this.t, J = k.J, X = (q, x) => q.set(Math.sin(x / 2), 0, 0, Math.cos(x / 2)), lean = 0.62;
    X(Q[id.hips], -0.3), X(Q[id.spine], -0.45), X(Q[id.chest], -lean), X(Q[id.neck], -0.3), X(Q[id.head], 0);
    for (const S of ['R', 'L']) X(Q[id['clav' + S]], -lean);
    for (let i = 0; i < Q.length; i++) parent[i] < 0 ? P[i].copy(J[i]) : P[i].copy(J[i]).sub(J[parent[i]]).applyQuaternion(Q[parent[i]]).add(P[parent[i]]);
    const y0 = HIP[0] - P[id.legR].y, z0 = HIP[1] - P[id.legR].z;
    // the turns of two bones that reach from one joint to a place
    const reach = (from, l, m, y, z) => { const down = from.y + y0 - y, on = from.z + z0 - z, d = Math.min(Math.hypot(down, on), (l + m) * 0.998), w = v => Math.acos(Math.max(-1, Math.min(1, v))); return [Math.atan2(on, down), w((l * l + d * d - m * m) / (2 * l * d)), Math.PI - w((l * l + m * m - d * d) / (2 * l * m))]; };
    for (const s of [1, -1]) {
      const S = s > 0 ? 'R' : 'L', f = k.fix, t = p.phase + (s > 0 ? 0 : Math.PI), long = (m, n) => J[id[m + S]].distanceTo(J[id[n + S]]);
      const [h, u, knee] = reach(P[id['leg' + S]], long('leg', 'shin'), long('shin', 'foot'), PEDAL[0] + Math.cos(t) * CRANK + 0.09, PEDAL[1] - Math.sin(t) * CRANK + 0.09);
      Q[id['leg' + S]].copy(X(a, h + u)).multiply(f['leg' + S]);
      Q[id['shin' + S]].copy(X(a, h + u - knee)).multiply(f['shin' + S]);
      X(Q[id['foot' + S]], -0.12 + Math.sin(t) * 0.12), X(Q[id['toe' + S]], -0.05);
      const [g, v, elbow] = reach(P[id['arm' + S]], long('arm', 'fore'), long('fore', 'hand'), GRIP[0] + 0.03, GRIP[1] + 0.07);
      Q[id['arm' + S]].copy(X(a, g - v)).multiply(f['arm' + S]);
      Q[id['fore' + S]].copy(X(a, g - v + elbow)).multiply(f['fore' + S]);
      Q[id['hand' + S]].copy(X(a, g - v + elbow - 0.1)).multiply(f['fore' + S]);
      Q[id['thumb' + S]].copy(Q[id['hand' + S]]);
      Q[id['fing' + S]].copy(X(a, g - v + elbow - 0.9)).multiply(f['fore' + S]);
      Q[id['tip' + S]].copy(X(a, g - v + elbow - 2)).multiply(f['fore' + S]);
    }
  }
  update(all, blots, cam) {
    if (!this.kinds) return;
    for (const k of this.kinds) for (const q of k.sets) q.mesh.count = 0;
    const eye = cam?.position, dir = cam?.getWorldDirection(this.dir);
    let row = 0;
    this.bikes.start();
    for (const p of all) {
      const w = this.clothes(p), x = eye ? p.x - eye.x : 0, z = eye ? p.z - eye.z : 0, d = x * x + z * z;
      if (row >= ROWS) break;
      if (d > 500 && x * dir.x + z * dir.z < 0) continue; // far behind
      const sets = this.kinds[w.kind].sets, n = d < (this.close * 0.5) ** 2 ? 0 : d < (this.close * 1.8) ** 2 ? 1 : 2, q = sets.slice(n).find(q => q.mesh.count < q.many) || sets[2], i = q.mesh.count;
      if (i >= q.many) continue;
      this.pose(p, w, row);
      this.o.position.set(p.x, p.y + (p.bike ? 0.075 : 0.055) + p.high, p.z);
      this.o.rotation.set(p.tip || 0, -p.h, 0, 'YXZ');
      this.o.scale.set(w.tall * w.wide, w.tall, w.tall * w.wide);
      this.o.updateMatrix();
      q.mesh.setMatrixAt(i, this.o.matrix);
      if (p.bike) this.bikes.put(this.o.matrix, p.look);
      if (p.high < 0.1) blots?.put(p.x, p.y + 0.18, p.z, p.h, 0, 0.75, 0.75);
      q.at.top.setXYZW(i, ...w.top, row++);
      q.at.legs.setXYZW(i, ...w.legs, w.tone);
      q.at.hair.setXYZ(i, ...w.hair);
      q.mesh.count = i + 1;
    }
    this.bikes.done();
    this.table.needsUpdate = true;
    for (const k of this.kinds) for (const q of k.sets) if (q.mesh.count) { q.mesh.instanceMatrix.needsUpdate = true; for (const n in q.at) q.at[n].needsUpdate = true; }
  }
}
