// What the people look like: one shape for all of them, which walks in the graphics chip, in many colours
import * as THREE from 'three';

const SKIN = ['#f0c8a8', '#e3b48f', '#c98f66', '#9c6a45', '#6b452c', '#f3d3bb'], HAIR = ['#2a1d15', '#4a3120', '#7a5532', '#b98f55', '#151212', '#8c8a86', '#a5502a'],
  COAT = ['#26364e', '#7d2f35', '#d9d4c6', '#3e5a45', '#e0b23c', '#1c1d20', '#6d7a86', '#b8573a', '#5b3f66', '#2f7f86', '#e7e7e4', '#8a6f52'], LEGS = ['#25344c', '#1b1c20', '#5a5348', '#3d4a5c', '#8c8371', '#2d2a31'];
const pick = (l, v) => l[Math.floor(v * 997) % l.length];

function shape() {
  const p = [], n = [], limb = [];
  // a: geometry, part: 0 coat 1 legs 2 skin 3 hair 4 shoes 5 skirt 6 long hair; move: 0 body, 1 leg, 2 arm; side, and the height it swings from
  const add = (g, part, move = 0, side = 0, pivot = 0) => {
    const q = g.toNonIndexed(), a = q.attributes;
    p.push(...a.position.array);
    n.push(...a.normal.array);
    for (let i = 0; i < a.position.count; i++) limb.push(move * side, pivot, part, move);
  };
  const tube = (r0, r1, y0, y1, x, z = 0, k = 6) => new THREE.CylinderGeometry(r1, r0, y1 - y0, k, 1, true).translate(x, (y0 + y1) / 2, z);
  const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, w = 8, h = 6) => new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz).translate(x, y, z);
  add(new THREE.LatheGeometry([[0, 0.86], [0.15, 0.88], [0.155, 1.0], [0.15, 1.12], [0.185, 1.3], [0.175, 1.4], [0.1, 1.475], [0.055, 1.5]].map(q => new THREE.Vector2(...q)), 8).scale(1.12, 1, 0.72), 0);
  add(new THREE.LatheGeometry([[0.24, 0.55], [0.17, 0.95]].map(q => new THREE.Vector2(...q)), 8).scale(1.05, 1, 0.85), 5);
  add(tube(0.05, 0.048, 1.46, 1.56, 0), 2);
  add(ball(0.105, 0, 1.64, -0.005, 0.88, 1.15, 1, 8, 6), 2);
  add(ball(0.112, 0, 1.67, 0.018, 0.92, 1.08, 1, 8, 5), 3);
  add(ball(0.105, 0, 1.52, 0.065, 0.95, 1.5, 0.6, 6, 4), 6);
  for (const s of [-1, 1]) {
    add(tube(0.058, 0.085, 0.46, 0.92, s * 0.09), 1, 1, s, 0.9);
    add(tube(0.045, 0.06, 0.07, 0.48, s * 0.09), 1, 1, s, 0.9);
    add(new THREE.BoxGeometry(0.09, 0.075, 0.25).translate(s * 0.09, 0.04, -0.045), 4, 1, s, 0.9);
    add(tube(0.042, 0.056, 1.12, 1.42, s * 0.235), 0, 2, s, 1.4);
    add(tube(0.035, 0.044, 0.88, 1.14, s * 0.24, -0.01), 0, 2, s, 1.4);
    add(ball(0.058, s * 0.225, 1.4, 0, 1, 1, 1, 6, 4), 0, 2, s, 1.4);
    add(ball(0.045, s * 0.24, 0.85, -0.015, 0.7, 1.2, 1, 5, 3), 2, 2, s, 1.4);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('limb', new THREE.Float32BufferAttribute(limb, 4));
  return g;
}
const MOVE = `
attribute vec4 limb,walk;
attribute vec3 coat,legs,skin,hair;
varying vec3 vWear;
vec3 bend(vec3 v,float y,float a){float c=cos(a),s=sin(a);v.y-=y;return vec3(v.x,v.y*c-v.z*s+y,v.y*s+v.z*c);}
vec3 pose(vec3 v,float at){
  float side=sign(limb.x),t=walk.x+(side>0.?0.:3.14159);
  if(limb.w>1.5){v=bend(v,1.14*at,at>.5&&position.y>1.14?0.:.25+walk.z*.3);return bend(v,limb.y*at,-sin(t)*walk.y*.75+walk.z*2.5);}
  if(limb.w>.5){if(position.y<.47)v=bend(v,.47*at,-max(0.,cos(t))*walk.y*1.3);return bend(v,limb.y*at,sin(t)*walk.y);}
  return v;
}`;

export class PeopleView {
  constructor(scene, max = 110) {
    const g = shape(), m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + MOVE)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=pose(normal,0.);')
        .replace('#include <begin_vertex>', `vec3 transformed=pose(position,1.);
float part=limb.z;
if((part>4.5&&part<5.5&&walk.w<.5)||(part>5.5&&walk.w<.25))transformed=vec3(0.,1.3,0.);
vWear=part<.5?coat:part<1.5?legs:part<2.5?skin:part<3.5?hair:part<4.5?vec3(.035):part<5.5?coat*.8:hair;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWear;').replace('#include <color_fragment>', 'diffuseColor.rgb*=vWear;');
    };
    this.at = {};
    for (const [k, n] of [['walk', 4], ['coat', 3], ['legs', 3], ['skin', 3], ['hair', 3]]) g.setAttribute(k, (this.at[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n)));
    this.mesh = new THREE.InstancedMesh(g, m, max);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.max = max;
    scene.add(this.mesh);
    this.o = new THREE.Object3D();
    this.c = new THREE.Color();
  }
  update(all, blots) {
    const n = (this.mesh.count = Math.min(this.max, all.length)), { walk, coat, legs, skin, hair } = this.at;
    for (let i = 0; i < n; i++) {
      const p = all[i], l = p.look;
      this.o.position.set(p.x, p.y + 0.08 + p.high + Math.abs(Math.cos(p.phase)) * 0.025 * Math.min(1, p.v), p.z);
      this.o.rotation.y = -p.h;
      this.o.scale.setScalar(p.tall);
      this.o.updateMatrix();
      this.mesh.setMatrixAt(i, this.o.matrix);
      if (p.high < 0.1) blots?.put(p.x, p.y + 0.18, p.z, p.h, 0, 0.75, 0.75);
      walk.setXYZW(i, p.phase, p.run > 0 || p.over > 0 ? 0.7 : Math.min(1, p.v) * 0.5, p.up, (l * 7.3) % 1 < 0.5 ? 0 : (l * 31.7) % 1 < 0.45 ? 1 : 0.3);
      for (const [a, list, k] of [[coat, COAT, 1], [legs, LEGS, 3.3], [skin, SKIN, 5.7], [hair, HAIR, 9.1]]) this.c.set(pick(list, (l * k) % 1)).toArray(a.array, i * 3);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    for (const k in this.at) this.at[k].needsUpdate = true;
  }
}
