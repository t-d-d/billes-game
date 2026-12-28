// What the people look like. Two shapes, close to with every detail and further off with few, which walk in the graphics
// chip. Clothes, hair, skin and height are different for everybody.
import * as THREE from 'three';
import { person, wrap, rings } from './body.js';

const SKIN = ['#e8b996', '#d9a47c', '#c08a60', '#8d5d3c', '#5d3b27', '#efc6a8', '#a87449', '#e3b08c'], HAIR = ['#1d140f', '#38241a', '#5e3f28', '#a37d4a', '#0f0d0d', '#77736e', '#7d3a1f', '#c9a467'],
  COAT = ['#1f2a3a', '#6e2a2f', '#b9b2a2', '#34493a', '#b98d2c', '#17181b', '#59636d', '#8f4630', '#46344d', '#23595f', '#c9c9c6', '#6d5842', '#2f4f7a', '#a9525f', '#7d8b76'], LEGS = ['#25344e', '#16171a', '#5b5245', '#38465a', '#857b68', '#25232a', '#48688f', '#2c3b33'];
const roll = (v, k) => { const x = Math.sin(v * 9871.3 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const pick = (l, v) => l[Math.floor(v * l.length) % l.length];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// part: 0 body, 1 head, 2 hands, 3 shoes, 4 skirt, 5 bag, 10 and on: hair
function shape(woman, fine) {
  const B = person(woman), P = [], N = [], L = [], I = [];
  const add = ({ p, ix }, part, f, about = B.body) => {
    const o = P.length / 3, e = 0.004;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2], n = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...n) || 1, a = Math.abs(x);
      P.push(x, y, z);
      N.push(n[0] / l, n[1] / l, n[2] / l);
      // how much it moves with an arm or a leg, and how dark it is in the folds
      const arm = part === 2 ? 1 : part ? 0 : ease(-0.035, 0.035, Math.min(B.torso(x, y, z), B.leg(x, y, z)) - B.arm(x, y, z)), leg = part === 3 ? 1 : part ? 0 : ease(0.98, 0.8, y) * ease(0, 0.03, a) * (1 - arm);
      const r = 0.07, shut = clamp((about(x + (n[0] / l) * r, y + (n[1] / l) * r, z + (n[2] / l) * r) / r) * 0.8 + 0.25);
      L.push(arm * Math.sign(x), leg * Math.sign(x), part, shut);
    }
    for (const i of ix) I.push(o + i);
  };
  const S = B.shoulder;
  if (fine) {
    add(wrap(B.body, [-0.38, 0.06, -0.2, 0.38, 1.54, 0.2], 0.0235), 0, B.body);
    add(wrap(B.head, [-0.1, 1.47, -0.13, 0.1, 1.81, 0.13], 0.0088), 1, B.head, B.head);
    add(wrap(B.hand, [S + 0.05, 0.74, -0.075, S + 0.16, 0.935, 0.06], 0.0085), 2, B.hand, B.hand);
    add(wrap(B.hand, [-S - 0.16, 0.74, -0.075, -S - 0.05, 0.935, 0.06], 0.0085), 2, B.hand, B.hand);
    add(wrap(B.shoe, [-0.18, -0.03, -0.24, 0.18, 0.13, 0.11], 0.0165), 3, B.shoe, B.shoe);
    B.hair.forEach((h, i) => add(wrap(h, [-0.16, 1.35, -0.15, 0.16, 1.88, 0.2], 0.0135), 10 + i, h, h));
    add(wrap(B.pack, [-0.2, 0.98, 0.05, 0.2, 1.52, 0.3], 0.025), 5, B.pack, B.pack);
  } else {
    add(rings(B.torso, [0, 0.84, 0.01], [0, 1.5, 0.01], 8, 10), 0, B.torso);
    add(rings(B.head, [0, 1.48, 0.012], [0, 1.775, 0.008], 6, 8), 1, B.head, B.head);
    for (const s of [-1, 1]) {
      const on = f => (x, y, z) => (x * s > 0 ? f(x, y, z) : 1);
      add(rings(on(B.leg), [s * 0.094, 0.07, 0.008], [s * 0.093, 0.93, 0], 6, 7, 0.1), 0, B.leg);
      add(rings(on(B.arm), [s * (S + 0.112), 0.91, 0], [s * (S + 0.012), 1.455, 0.01], 5, 6, 0.07), 0, B.arm);
      add(rings(on(B.hand), [s * (S + 0.11), 0.775, -0.002], [s * (S + 0.114), 0.925, 0], 2, 5, 0.06), 2, B.hand, B.hand);
      add(rings(on(B.shoe), [s * 0.098, 0.004, -0.06], [s * 0.096, 0.11, 0.005], 2, 7, 0.16), 3, B.shoe, B.shoe);
    }
    B.hair.forEach((h, i) => { const low = [1.64, 1.42, 1.56, 1.63, 1.69][i]; add(rings(h, [0, low, i === 1 ? 0.07 : 0.03], [0, i === 3 ? 1.815 : 1.785, 0.015], 4, 7), 10 + i, h, h); });
    add(rings(B.pack, [0, 1.06, 0.16], [0, 1.44, 0.16], 2, 6), 5, B.pack, B.pack);
  }
  // a skirt, or the lower half of a long coat
  const w = woman ? 0.188 : 0.176, k = fine ? 20 : 9, m = fine ? 6 : 2, p = [], ix = [];
  for (let i = 0; i <= m; i++) for (let j = 0; j < k; j++) { const t = i / m, h = (j / k) * Math.PI * 2, r = w * (0.92 + 0.32 * Math.sqrt(t)) * (1 + Math.sin(h * 5) * 0.035 * t); p.push(Math.cos(h) * r, 1.06 - t * 0.52, 0.01 + Math.sin(h) * r * 0.78); if (i < m) { const o = i * k, n = (j + 1) % k; ix.push(o + j, o + n, o + k + n, o + j, o + k + n, o + k + j); } }
  add({ p, ix }, 4, (x, y, z) => Math.hypot(x, z / 0.78) - (1.06 - y) * 0.25, () => 1);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('limb', new THREE.Float32BufferAttribute(L, 4));
  g.setIndex(I);
  return g;
}
const MOVE = S => `
attribute vec4 limb,walk,wear;
attribute vec3 coat,legs,skin,hair;
varying vec3 vRest,vCoat,vLegs,vSkin,vHair;
varying vec4 vLimb,vWear;
vec3 bend(vec3 v,float y,float z,float a){float c=cos(a),s=sin(a);v.yz-=vec2(y,z);return vec3(v.x,v.y*c-v.z*s+y,v.y*s+v.z*c+z);}
float bump(float x,float at,float w){x=(x-at)/w;return exp(-x*x);}
// walk: where in the step, how big the steps, arms up in fright, running
vec3 pose(vec3 v,float at){
  float y=position.y,arm=abs(limb.x),leg=abs(limb.y),right=step(0.,limb.x+limb.y),t=mod(walk.x+(right>.5?0.:3.14159),6.28318),big=walk.y,run=walk.w;
  if(leg>0.){
    float hip=big*(mix(.4,.62,run)*cos(t)+.06+run*.15),knee=.04+big*(.16*bump(t,.7,.5)+mix(1.05,1.75,run)*bump(t,4.35,.85)),foot=big*(.24*bump(t,0.,.5)+.24*bump(t,6.28,.5)-.5*bump(t,3.3,.6));
    v=bend(v,.09*at,.015*at,foot*smoothstep(.13,.07,y));
    v=bend(v,.5*at,0.,-knee*smoothstep(.57,.43,y)*step(.001,leg));
    v=bend(v,.92*at,0.,hip*leg);
  }
  if(arm>0.){
    float side=sign(limb.x),in_=-side*.125*arm,c=cos(in_),s=sin(in_),px=side*${S.toFixed(3)}*at,py=1.42*at;
    float swing=-cos(t)*big*mix(.42,.75,run);
    v=bend(v,1.16*at,.01*at,(.16+big*.16-cos(t)*big*.14+run*1.35+walk.z*.4)*smoothstep(1.21,1.1,y)*arm);
    v.xy-=vec2(px,py);v.xy=vec2(v.x*c-v.y*s,v.x*s+v.y*c)+vec2(px,py);
    v=bend(v,py,.01*at,(swing-.04+walk.z*2.5)*arm);
  }
  // the shoulders turn against the hips
  float w=cos(walk.x)*big*(.1*smoothstep(1.,1.42,y)*(1.-smoothstep(1.5,1.6,y))-.07*(1.-smoothstep(.9,1.1,y))*(1.-leg)),c=cos(w),s=sin(w);
  v.xz=vec2(v.x*c-v.z*s,v.x*s+v.z*c);
  return bend(v,.93*at,0.,-(big*.025+run*.12)*smoothstep(.9,1.1,y));
}`;
const LOOK = `
varying vec3 vRest,vCoat,vLegs,vSkin,vHair;
varying vec4 vLimb,vWear;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float oval(vec2 p,vec2 r){float d=length(p/r);return 1.-smoothstep(.75,1.15,d);}
vec3 dress(){
  float x=vRest.x,y=vRest.y,z=vRest.z,ax=abs(x),part=vLimb.z,arm=abs(vLimb.x),style=vWear.x;
  vec3 c;
  if(part>9.5){c=vHair*(.72+.5*soft(vec2(atan(x,z)*16.,y*9.)));if(part>13.5)c=vCoat*(.7+.3*sin(y*420.))*(y<1.715?.8:1.);return c;}
  if(part>4.5)return mix(vLegs*.8,vec3(.03),step(.5,fract(style*7.3)))*(1.-.5*smoothstep(.004,.0,abs(y-1.2)));
  if(part>3.5)return vCoat*(.72+.28*sin(atan(z,x)*5.+1.2))*(.8+.35*soft(vec2(atan(z,x)*4.,y*5.)));
  if(part>2.5){c=mix(vec3(.55),mix(vec3(.035),vLegs,.3),step(.022,y));c=mix(c,vec3(.7),step(.5,fract(style*3.7))*step(.022,y));return c*(1.-.5*step(.06,y)*step(z,-.0)*step(ax-.1,.012)*step(.088,ax)*step(.5,fract(z*50.)));}
  if(part>1.5)return vSkin*(1.-.25*smoothstep(.835,.76,y));
  if(part>.5){
    c=vSkin*(.93+.14*soft(vRest.xy*60.));
    if(z<-.02){
      vec2 q=vec2(ax,y);
      c=mix(c,vSkin*vec3(1.04,.8,.74),.4*oval(q-vec2(.04,1.632),vec2(.02,.016)));
      c*=1.-.38*oval(q-vec2(.031,1.674),vec2(.024,.014));
      float lid=oval(q-vec2(.031,1.6705),vec2(.0138,.0052)),iris=1.-smoothstep(.0045,.006,length(q-vec2(.0305,1.6712)));
      c=mix(c,mix(vec3(.4,.37,.34)*(.55+.45*smoothstep(1.6755,1.668,y)),mix(vec3(.1,.055,.03),vec3(.12,.2,.24),step(.7,fract(style*5.1))),iris),lid);
      c=mix(c,vec3(.02),iris*(1.-smoothstep(.002,.003,length(q-vec2(.0305,1.6712))))*lid);
      c=mix(c,vec3(.03,.02,.015),.85*oval(q-vec2(.0315,1.6778+(.031-ax)*.05),vec2(.0165,.0024)));
      c=mix(c,vHair*.6,.8*oval(q-vec2(.032,1.6935-abs(ax-.034)*.18),vec2(.02,.0038)));
      float mouth=oval(vec2(x,y-1.5995),vec2(.0225,.0085));
      c=mix(c,vSkin*vec3(.86,.5,.47),mouth*.75);
      c*=1.-.65*oval(vec2(x,y-1.5995-x*x*4.),vec2(.021,.0014));
      c*=1.-.5*oval(q-vec2(.0075,1.6235),vec2(.0042,.0028));
      // a beard on some
      float beard=vWear.w>1.5?smoothstep(1.632,1.6,y+ax*-.25)*smoothstep(1.535,1.555,y)*(1.-mouth)*(1.-oval(vec2(x,y-1.583),vec2(.012,.006))*.5):0.;
      c=mix(c,vHair*.8,beard*.8);
    }
    // the hair begins on the head itself
    if(vWear.x<4.&&y>1.7+(z<-.03?.018:0.)-max(0.,z)*.8)c=vHair*.8;
    return c;
  }
  // clothes
  float top=smoothstep(.985,.99,y+arm),sleeve=vWear.y,hem=vWear.z,fold=soft(vec2(x*9.+z*7.,y*13.))*.6+soft(vec2(x*26.-z*21.,y*34.))*.4;
  // creases where it bends
  float crease=(exp(-pow((y-.5)*9.,2.))*(1.-arm)+exp(-pow((y-1.16)*11.,2.))*arm+exp(-pow((y-.12)*16.,2.))*(1.-arm)+exp(-pow((y-1.02)*14.,2.))*(1.-arm)*.7)*(.5+.5*sin(y*150.+fold*9.));
  vec3 up=vCoat,down=vLegs;
  float kind=fract(style*11.7);
  if(kind<.22)up*=.62+.55*step(.5,fract(y*13.));                                          // stripes
  else if(kind<.5&&arm<.5&&z<0.){up*=1.-.7*smoothstep(.0045,.002,ax);up=mix(up,up*.6,step(.03,ax)*step(ax,.12)*smoothstep(.004,.002,abs(y-1.1-ax*.4)));} // a zip and pockets
  else if(kind<.68&&arm<.5&&z<0.)up=mix(up,vec3(.8),step(ax,.035-(1.47-y)*.17)*step(1.27,y)); // open at the neck
  else if(kind<.8&&arm<.5)up=mix(up,vec3(.75),step(abs(y-1.27),.03)*step(ax,.07)*step(z,0.)*step(.35,hash(floor(vRest.xy*vec2(90.,60.)))));
  down*=.85+.3*smoothstep(.09,.0,abs(ax-.1))*step(z,0.);
  down*=1.-.35*smoothstep(.004,.002,abs(z-.005))*step(.13,ax);
  c=mix(down,up,top);
  c*=(.78+.42*fold)*(1.-.3*crease);
  c*=1.-.5*smoothstep(.014,.0,abs(y-.985))*(1.-arm);
  // bare arms, legs and neck
  float bare=max(arm*step(y,sleeve),max(step(y,hem)*(1.-arm),step(1.468+(z<0.?-.02+ax*.5:.012),y)*step(ax,.085)*(1.-step(.5,arm))));
  if(sleeve>1.35&&arm>.2)bare=1.;
  return mix(c,vSkin*(.94+.1*fold),bare);
}`;

export class PeopleView {
  constructor(scene, max = 110) {
    this.max = max;
    this.close = 17; // how near they have every detail
    this.sets = [0, 1].map(woman => {
      const S = person(woman).shoulder;
      return [24, max].map((many, far) => {
        const g = shape(woman, !far), m = new THREE.MeshLambertMaterial();
        m.onBeforeCompile = s => {
          s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + MOVE(S))
            .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=pose(normal,0.);')
            .replace('#include <begin_vertex>', `float part=limb.z,thick=wear.y<1.?.012:.003;
vec3 at_=position;
if(part<.5&&!(abs(limb.x)>.5&&position.y<wear.y)&&position.y>wear.z&&position.y<1.47)at_+=normal*thick*smoothstep(.07,.13,position.y);
if(part<.5&&position.y<.5&&wear.z<.2)at_+=normal*.013*smoothstep(.5,.2,position.y);
vec3 transformed=pose(at_,1.);
bool off=part>9.5?abs(part-10.-floor(wear.x))>.5:part>4.5?mod(wear.w,2.)<.5:part>3.5?wear.x*10.-floor(wear.x*10.)<.5:false;
if(part>3.5&&part<4.5)transformed.z+=walk.y*(1.06-position.y)*cos(walk.x*2.)*.05;
if(off)transformed=vec3(0.,1.3,0.);
vRest=position;vLimb=limb;vWear=wear;vCoat=coat;vLegs=legs;vSkin=skin;vHair=hair;`);
          s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + LOOK).replace('#include <color_fragment>', 'diffuseColor.rgb*=dress()*mix(.45,1.,vLimb.w);');
        };
        const at = {};
        for (const [k, n] of [['walk', 4], ['wear', 4], ['coat', 3], ['legs', 3], ['skin', 3], ['hair', 3]]) g.setAttribute(k, (at[k] = new THREE.InstancedBufferAttribute(new Float32Array(many * n), n)));
        const mesh = new THREE.InstancedMesh(g, m, many);
        mesh.frustumCulled = false;
        mesh.castShadow = true;
        scene.add(mesh);
        return { mesh, at, many };
      });
    });
    this.o = new THREE.Object3D();
    this.c = new THREE.Color();
  }
  set shadows(on) { for (const s of this.sets) (s[0].mesh.castShadow = true), (s[1].mesh.castShadow = on); }
  // what somebody wears: always the same for the same person
  clothes(p) {
    if (p.worn) return p.worn;
    const r = k => roll(p.look, k), woman = r(1) < 0.5 ? 1 : 0, skin = r(2), dark = [2, 3, 4, 6].includes(Math.floor(skin * SKIN.length)), old = r(3) < 0.14;
    let hair = woman ? (r(4) < 0.5 ? 1 : 2) : 0;
    if (dark && r(5) < 0.45) hair = 3;
    if (!p.jog && r(6) < 0.07) hair = 4;
    const kind = p.jog ? 9 : r(7), skirt = !p.jog && (woman ? kind < 0.26 : kind < 0.08), warm = !p.jog && kind < 0.72;
    // sleeve: down to which height of the arm. hem: from which height down the legs are bare
    const sleeve = p.jog ? (woman ? 1.4 : 1.24) : warm ? 0.5 : r(8) < 0.2 ? 1.18 : 1.25, hem = p.jog ? 0.68 : skirt && woman ? 0.55 : !warm && r(9) < 0.4 ? 0.52 : 0;
    const col = (l, v) => this.c.set(pick(l, v)).toArray();
    return (p.worn = {
      woman, wear: [hair + Math.floor(r(10) * 9) / 10 + (skirt ? 0.07 : 0.02), sleeve, hem, (!p.jog && !hair !== 1 && r(11) < 0.22 && hair !== 1 ? 1 : 0) + (!woman && r(12) < 0.35 ? 2 : 0)],
      coat: col(COAT, r(13)), legs: col(LEGS, r(14)), skin: col(SKIN, skin), hair: col(old ? ['#8d8a86', '#b9b6b0'] : dark ? [HAIR[0], HAIR[4], HAIR[1]] : HAIR, r(15)), tall: p.tall * (woman ? 0.94 : 1.005), wide: 0.93 + r(16) * 0.2,
    });
  }
  update(all, blots, eye) {
    for (const s of this.sets) for (const q of s) q.mesh.count = 0;
    for (const p of all) {
      const w = this.clothes(p), near = !eye || (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2 < this.close ** 2, set = this.sets[w.woman], q = near && set[0].mesh.count < set[0].many ? set[0] : set[1], i = q.mesh.count;
      if (i >= q.many) continue;
      const big = p.run > 0 || p.over > 0 ? 1.4 : Math.min(1, p.v / (p.jog ? 2 : 1.1)), run = p.jog ? big : 0;
      // lowest when both feet are down; a runner is in the air for a moment instead
      this.o.position.set(p.x, p.y + 0.075 + p.high + (run ? Math.abs(Math.sin(p.phase + 0.4)) * 0.07 - 0.03 : -0.022 - Math.cos(p.phase * 2) * 0.02) * big, p.z);
      this.o.rotation.y = -p.h;
      this.o.scale.set(w.tall * w.wide, w.tall, w.tall * w.wide);
      this.o.updateMatrix();
      q.mesh.setMatrixAt(i, this.o.matrix);
      if (p.high < 0.1) blots?.put(p.x, p.y + 0.18, p.z, p.h, 0, 0.75, 0.75);
      q.at.walk.setXYZW(i, p.phase, big, p.up, run);
      q.at.wear.setXYZW(i, ...w.wear);
      for (const k of ['coat', 'legs', 'skin', 'hair']) q.at[k].array.set(w[k], i * 3);
      q.mesh.count = i + 1;
    }
    for (const s of this.sets) for (const q of s) if (q.mesh.count) { q.mesh.instanceMatrix.needsUpdate = true; for (const k in q.at) q.at[k].needsUpdate = true; }
  }
}
