// What the cars look like. All of it is made here from numbers. They point north, along -z.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';
import { SORTS } from './traffic.js';

// a smooth curve through [place, value] pairs
export const curve = pts => z => {
  let i = 0;
  while (i < pts.length - 2 && z > pts[i + 1][0]) i++;
  const [a, b] = [pts[i], pts[i + 1]], t = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0]))), m = k => (k <= 0 || k >= pts.length - 1 ? 0 : (pts[k + 1][1] - pts[k - 1][1]) / (pts[k + 1][0] - pts[k - 1][0]));
  const d = b[0] - a[0], t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * d * m(i) + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * d * m(i + 1);
};
// a skin over ribs: rib(z) gives the right half from the bottom to the middle of the top; part(z, j) says which material
export function skin(zs, rib, part, parts) {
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
export const range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + ((b - a) * i) / Math.round((b - a) / d));

// The player's: a rear-engined track car with wide hips, a sloping back and a very large wing
export function carModel() {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const S = o => new THREE.MeshStandardMaterial(o),
    paint = new THREE.MeshPhysicalMaterial({ color: '#1668b8', metalness: 0.35, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.15, side: THREE.DoubleSide }),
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
  put(box(0.52, 0.11, 0.02), S({ color: '#d9a81c', roughness: 0.5 }), 0, 0.53, 2.3);
  for (const x of [-0.6, 0.6]) for (const y of [0.625, 0.705]) put(box(0.3, 0.014, 0.05), rear, x, y, 2.255);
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
  return { root, body, wheels, paint, rear, r: 0.35 };
}

const TINTS = ['#e8e8e6', '#1d1e20', '#8d9296', '#5d6267', '#23406b', '#7e1f1c', '#c9cbc8', '#33475a', '#4a5a48', '#b9b3a5'].map(c => new THREE.Color(c));
const VANS = ['#eceae4', '#eceae4', '#d8d9d8', '#2f4a63'].map(c => new THREE.Color(c));

// Buses: two colours, the second on the back part. The number and the last stop are lit up on the front and the back.
// Made up from the sort of colours seen in the town, without anybody's name or logo
const LIVERY = {
  town: [['#0b7d86', '#8fd9d2'], ['#0b7d86', '#8fd9d2'], ['#a51c22', '#efe3c4']],
  north: [['#1b4f9a', '#6fb3e6']],
  coast: [['#e9eaea', '#1d5fa8']],
};
const SIGNS = 12;
function busPaint(f, b) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.2, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 second;varying vec3 vSecond,vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSecond=second;vAt=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vSecond,vAt;
float between(float x,float a,float b){float w=max(fwidth(x),.004);return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float y=vAt.y,x=vAt.x,front=vAt.z-(${f.toFixed(2)}),back=(${b.toFixed(2)})-vAt.z,glassy=0.,dark=0.;
float cut=front-6.4-(y-2.)*.9;
diffuseColor.rgb=mix(diffuseColor.rgb,vSecond,smoothstep(-.03,.03,cut));
if(front<.05){
  glassy=max(between(y,1.05,2.26)*between(abs(x),-1.,1.06)*(1.-between(abs(x),-1.,.015)),between(y,2.96,3.7)*between(abs(x),-1.,1.06));
  dark=max(between(y,2.26,2.96)*between(abs(x),-1.,1.14),between(y,.3,.5));
}else if(back<.05){
  glassy=between(y,2.96,3.6)*between(abs(x),-1.,.95);
  dark=max(between(y,2.3,2.9)*between(abs(x),-1.,1.12),between(y,.75,1.5)*between(abs(x),-1.,.75)*step(.5,fract(y*9.))*.7);
}else if(y<4.){
  float k=step(.05,mod(front+.35,1.45));
  glassy=max(between(y,1.2,2.16)*between(front,.3,9.4),between(y,2.86,3.62)*between(front,.12,10.6))*k;
  dark=between(y,-1.,.42);
  if(x<0.){float d=between(front,.55,1.75);glassy=mix(glassy,between(y,.45,2.2)*(1.-between(front,1.13,1.17)),d);}
}
diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.018),dark),vec3(.012,.018,.022),glassy);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.07,glassy);');
  };
  return m;
}
// Everything small on a car, painted on by place: lamps, grille, gaps round the doors, handles, trim and plates
function carPaint(L, W, hood, van) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.24, metalness: 0.12, side: THREE.DoubleSide, envMapIntensity: 1.15 }), F = x => x.toFixed(3);
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vAt; float rough, glow;
float between(float x,float a,float b){float w=max(fwidth(x),.004);return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
float gap(float x,float w){float f=fwidth(x)+1e-5;return clamp((w*.5-abs(x))/f+.5,0.,1.)*min(1.,w/f);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float y=vAt.y,x=abs(vAt.x),front=vAt.z+${F(L / 2)},back=${F(L / 2)}-vAt.z,half_=${F(W / 2)},hood=${F(hood)};
rough=.24;glow=0.;
float side=smoothstep(half_*.86,half_*.9,x);
// black along the bottom, and round the wheels' openings
float dark=1.-smoothstep(.335,.35,y);
// doors
float doors=max(max(gap(front-${F(van ? 1.25 : L * 0.33)},.014),gap(front-${F(van ? 2.35 : L * 0.55)},.014)),${van ? 'gap(front-3.6,.014)' : `gap(front-${F(L * 0.77)},.014)`})*between(y,.42,hood+${van ? '1.1' : '.0'})*side;
doors=max(doors,gap(y-.44,.012)*between(front,${F(L * 0.33)},${F(L * 0.77)})*side);
float handle=between(y,hood-.15,hood-.115)*(between(front,${F(L * 0.55 - 0.26)},${F(L * 0.55 - 0.08)})+between(front,${F(L * 0.77 - 0.26)},${F(L * 0.77 - 0.08)}))*side;
// bonnet edges and the crease below the windows
float crease=gap(x-half_*.8,.012)*between(front,.3,1.25)*step(hood-.2,y);
diffuseColor.rgb*=1.-.75*max(doors,crease);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.35,handle);
if(front<.62&&y<hood){
  float lamp=between(y,hood-.29+front*.16,hood-.13+front*.13)*smoothstep(half_*.5,half_*.54,x)*(1.-smoothstep(.36,.4,front-(y-hood+.2)*.9));
  float grille=between(y,.5,hood-.2)*(1.-smoothstep(half_*.42,half_*.45,x))*step(front,.2),mouth=between(y,.3,.42)*(1.-smoothstep(half_*.66,half_*.7,x))*step(front,.25);
  dark=max(dark,max(grille*(.55+.45*step(.4,fract(y*22.))),mouth));
  float core=1.-smoothstep(.03,.075,length(vec2((x-half_*.7)*.8,y-hood+.21-front*.14)));
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.3,.32,.34),vec3(.95),core),lamp);
  rough=mix(rough,.05,lamp);glow=core*lamp*.5;
  float plate=between(y,.42,.525)*(1.-smoothstep(.25,.26,x))*step(front,.12);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),plate);dark*=1.-plate;
}
if(back<.5&&y<hood+${van ? '.9' : '.12'}){
  float lamp=between(y,hood-${van ? '.1,hood+.3' : '.2,hood-.02'})*smoothstep(half_*${van ? '.8,half_*.83' : '.5,half_*.54'},x)*(1.-smoothstep(.34,.37,back));
  float ins=between(y,hood-.13,hood-.09);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.3,.008,.006),vec3(.55,.05,.03),ins),lamp);
  rough=mix(rough,.08,lamp);glow-=lamp*.35;
  float seam=max(gap(y-.56,.014),gap(x-half_*.74,.012)*step(.56,y))*step(back,.3);
  diffuseColor.rgb*=1.-.7*seam*(1.-lamp);
  float plate=between(y,.6,.705)*(1.-smoothstep(.25,.26,x))*step(back,.2);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.5,.05),plate);
  dark=max(dark,between(y,.3,.42)*step(back,.3)*.9);
}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.017,.018),dark);
rough=mix(rough,.6,dark);
// dust, low down
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.18,.15),.16*(1.-dark*.8)*(1.-smoothstep(.3,.75,y)));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rough;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=glow>0.?vec3(1.,.97,.9)*glow:vec3(1.,.03,.02)*-glow;');
  };
  return m;
}
// one picture with a strip for each bus that is about
class Signs {
  constructor(scene, f, b, y) {
    const c = (this.sheet = document.createElement('canvas'));
    c.width = 512;
    c.height = SIGNS * 128;
    this.pen = c.getContext('2d');
    this.map = new THREE.CanvasTexture(c);
    this.map.colorSpace = THREE.SRGBColorSpace;
    this.map.anisotropy = 4;
    const g = new THREE.BufferGeometry(), w = 1.1, h = 0.275, p = [], uv = [];
    for (const [z, s] of [[f - 0.05, -1], [b + 0.05, 1]]) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) p.push(s * (u * 2 - 1) * w, y + (v * 2 - 1) * h, z), uv.push(u, v);
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('strip', (this.strip = new THREE.InstancedBufferAttribute(new Float32Array(SIGNS), 1)));
    const m = new THREE.MeshBasicMaterial({ map: this.map, color: new THREE.Color(1.5, 1.5, 1.5) });
    m.onBeforeCompile = s => (s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float strip;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv=vec2(uv.x,1.-(strip+1.-uv.y)/${SIGNS}.);`));
    this.mesh = new THREE.InstancedMesh(g, m, SIGNS);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
    this.who = Array(SIGNS).fill(null);
  }
  // the strip with this bus's number on it
  of(c, all) {
    let i = this.who.indexOf(c);
    if (i >= 0) return i;
    i = this.who.findIndex(q => !q || !all.includes(q));
    if (i < 0) return -1;
    this.who[i] = c;
    const p = this.pen, y = i * 128, fit = (t, size, wide) => { do p.font = `bold ${size}px "Arial Narrow", Arial, sans-serif`; while (p.measureText(t).width > wide && (size -= 2) > 20); return size; };
    p.fillStyle = '#0a0a0a';
    p.fillRect(0, y, 512, 128);
    p.fillStyle = '#ffb21e';
    p.textBaseline = 'middle';
    p.textAlign = 'left';
    fit(c.bus.n, 122, 190);
    p.fillText(c.bus.n, 10, y + 68);
    const x = 26 + p.measureText(c.bus.n).width, wide = 502 - x, words = c.bus.to.split(' ');
    // a long name goes on two lines
    let lines = [c.bus.to], size = fit(c.bus.to, 76, wide);
    for (let k = 1; k < words.length; k++) {
      const two = [words.slice(0, k).join(' '), words.slice(k).join(' ')], z = Math.min(fit(two[0], 60, wide), fit(two[1], 60, wide));
      if (z > size) (lines = two), (size = z);
    }
    p.font = `bold ${size}px "Arial Narrow", Arial, sans-serif`;
    lines.forEach((t, k) => p.fillText(t, x, y + 66 + (k - (lines.length - 1) / 2) * 59));
    this.map.needsUpdate = true;
    return i;
  }
}

// Everybody else's: four sorts, each drawn all at once
export class TrafficView {
  constructor(scene, city, max = 80) {
    this.city = city;
    this.sorts = SORTS.map(({ name, long: L, wide: W }) => {
      const bus = name === 'bus', van = name === 'van', suv = name === 'suv', H = bus ? 4.1 : van ? 2.3 : suv ? 1.68 : 1.47, hood = bus ? 0.5 : van ? 1.05 : suv ? 0.98 : 0.86, f = -L / 2, b = L / 2, wr = bus ? 0.48 : suv ? 0.36 : 0.32, fw = f + (bus ? 2.4 : 0.82), rw = b - (bus ? 2.6 : 0.8);
      const arch = z => { let y = 0.24; for (const w of [fw, rw]) { const d = Math.abs(z - w), a = wr + 0.07; if (d < a) y = Math.max(y, wr + Math.sqrt(a * a - d * d)); } return y; };
      const top = bus ? () => H : curve(van ? [[f, 0.78], [f + 0.12, 0.95], [f + 0.4, 1.06], [f + 0.95, 1.2], [f + 1.65, 2.0], [f + 2.0, H - 0.04], [f + 2.5, H], [b - 0.2, H], [b, H - 0.1]]
        : [[f, 0.6], [f + 0.1, hood - 0.16], [f + 0.4, hood - 0.05], [f + 1.1, hood + 0.05], [f + 1.45, hood + 0.22], [f + 1.95, H - 0.13], [f + 2.35, H - 0.015], [f + 2.75, H], [b - (suv ? 0.75 : 1.0), H - 0.05], [b - (suv ? 0.42 : 0.55), H - 0.17], [b - 0.17, hood + 0.1], [b - 0.05, hood - 0.02], [b, hood - 0.14]]);
      const belt = bus ? 1.25 : hood + 0.02, pinch = bus || van ? 0.05 : 0.2, deep = bus ? 0.3 : 0.5;
      // seen from above the corners are round
      const corner = (d, r, k) => (d >= r ? 1 : 1 - k * (1 - Math.sqrt(Math.max(0, 1 - (1 - d / r) ** 2))));
      const ends = z => corner(z - f, deep, bus ? 0.1 : 0.3) * corner(b - z, deep * 0.8, bus || van ? 0.07 : 0.22);
      const fine = [0.015, 0.05, 0.1, 0.17, 0.26, 0.37].flatMap(d => [f + d, b - d]);
      const arches = [fw, rw].flatMap(w => [-1, 1].map(s => w + s * (wr + 0.07))), shape = zs => skin([...new Set([...zs, ...arches])].sort((p, q) => p - q), z => {
        const w = (W / 2) * ends(z), t = top(z), l = arch(z), s = Math.min(belt, t - 0.02), k = Math.max(0, t - s), u = Math.min(1, k / 0.5) * pinch, m = Math.max(l + 0.01, Math.min(s - 0.01, l + (s - l) * 0.62));
        if (bus) return [[w * 0.97, l], [w, (l + s) / 2], [w * 0.985, s], [w * (1 - u * 0.5), s + k * 0.45], [w * (1 - u), s + k * 0.88], [w * (0.9 - u), t], [0, t + 0.02]];
        return [[w * 0.95, l], [w * 0.985, l + (m - l) * 0.35], [w, m], [w * 0.985, (m + s) / 2 + 0.02], [w * (k > 0.1 ? 0.95 : 0.86), s], [w * (1 - u * 0.55 - 0.045), s + k * 0.45], [w * (1 - u - 0.03), s + k * 0.86], [w * (0.93 - u), s + k * 0.965], [w * (0.7 - u * 0.6), t], [0, t + 0.018]];
      }, (z, j) => {
        if (bus) return 'p'; // its windows are painted on
        const pillar = !van && Math.abs(z - (f + L * 0.55)) < 0.05;
        if (j === 4 || j === 5) return z > f + (van ? 1.3 : 1.55) && z < (van ? f + 2.35 : b - 0.42) && !pillar ? 'g' : 'p';
        if (j > 6) return (z > f + (van ? 0.95 : 1.2) && z < f + (van ? 1.9 : 2.1)) || (!van && z > b - (suv ? 0.62 : 0.8) && z < b - 0.19) ? 'g' : 'p';
        return 'p';
      }, ['p', 'g']), g = shape([...range(f, b, bus ? 0.25 : 0.12), ...fine]);
      const P = new Pen(false), dark = col('#141416'), alloy = col('#a9adb1'), inside = col('#2a2c2f');
      for (const z of [fw, rw]) for (const s of [-1, 1]) {
        const x = s * (W / 2 - 0.03), q = (r, a, x) => [x, wr + Math.cos(a) * r, z + Math.sin(a) * r], flip = v => (s > 0 ? v : v.reverse()), n = 18, hub = wr * 0.68;
        for (let i = 0; i < n; i++) {
          const a = (i * 2 * Math.PI) / n, c = ((i + 1) * 2 * Math.PI) / n;
          P.tri(...flip([[x - s * 0.05, wr, z], q(hub, a, x - s * 0.05), q(hub, c, x - s * 0.05)].reverse()), inside);
          P.quad(...flip([q(hub, a, x), q(hub, c, x), q(hub * 1.07, c, x + s * 0.01), q(hub * 1.07, a, x + s * 0.01)]), alloy);
          P.quad(...flip([q(hub * 1.07, a, x + s * 0.01), q(hub * 1.07, c, x + s * 0.01), q(wr * 0.97, c, x), q(wr * 0.97, a, x)]), dark);
          P.quad(...flip([q(wr * 0.97, a, x), q(wr * 0.97, c, x), q(wr, c, x - s * 0.04), q(wr, a, x - s * 0.04)]), dark);
          P.quad(...flip([q(wr, a, x - s * 0.04), q(wr, c, x - s * 0.04), q(wr, c, x - s * 0.24), q(wr, a, x - s * 0.24)]), dark);
        }
        for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5, w = bus ? 0.5 : 0.17; P.quad(...flip([q(hub * 0.12, a - w * 2.4, x), q(hub * 0.12, a + w * 2.4, x), q(hub * 1.02, a + w, x), q(hub * 1.02, a - w, x)]), alloy); }
      }
      P.box(0, 0.24, 0, W * 0.84, 0.42, L * 0.9, dark);
      // mirrors
      if (!bus) for (const s of [-1, 1]) P.box(s * (W / 2 + 0.03), hood + (van ? 0.18 : 0.07), f + (van ? 1.45 : 1.68), 0.17, van ? 0.24 : 0.11, 0.09, dark);
      const hl = 0.7, tl = 0.9;
      if (bus) for (const s of [-1, 1]) P.box(s * W * 0.35, hl, f + 0.05, W * 0.17, 0.13, 0.12, col('#fffdf2')), P.box(s * W * 0.4, tl, b - 0.04, W * 0.11, 0.4, 0.12, col('#b0140c'));
      if (bus) P.box(0, 0.42, f + 0.02, 0.5, 0.11, 0.06, col('#efefe8')), P.box(0, 0.5, b - 0.01, 0.5, 0.11, 0.06, col('#e0b93a'));
      if (bus) for (const s of [-1, 1]) P.box(s * 1.42, 2.35, f + 0.1, 0.16, 0.42, 0.12, dark), P.box(s * 1.3, 2.62, f + 0.14, 0.2, 0.05, 0.05, dark);
      const extra = P.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), make = (g, m, n = max) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.castShadow = true; o.count = 0; scene.add(o); return o; };
      const looks = [bus ? busPaint(f, b) : carPaint(L, W, hood, van), new THREE.MeshStandardMaterial({ color: '#0a0d10', roughness: 0.04, metalness: 0.25, envMapIntensity: 1.3, side: THREE.DoubleSide })], body = make(g, looks);
      body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
      if (bus) g.setAttribute('second', (this.second = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3))), (this.signs = new Signs(scene, f, b, 2.6));
      // the same with far fewer pieces, for the many that are parked further off
      let far = null;
      if (!bus) {
        const Q = new Pen(false);
        for (const z of [fw, rw]) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
          const a = (i * 2 * Math.PI) / 9, c = a + (2 * Math.PI) / 9, x = s * (W / 2 - 0.03), q = (r, a) => [x, wr + Math.cos(a) * r, z + Math.sin(a) * r], m = [x, wr, z], hub = wr * 0.66;
          Q.tri(...(s > 0 ? [m, q(hub, c), q(hub, a)] : [m, q(hub, a), q(hub, c)]), col('#75797d'));
          Q.quad(...(s > 0 ? [q(hub, a), q(hub, c), q(wr, c), q(wr, a)] : [q(wr, a), q(wr, c), q(hub, c), q(hub, a)]), dark);
        }
        Q.box(0, 0.12, 0, W * 0.84, 0.5, L * 0.86, dark);
        const o = Q.mesh(extra.material), v = [fw, rw].flatMap(w => [w - wr * 0.6, w, w + wr * 0.6]);
        far = { body: make(shape([f, f + 0.1, f + 0.4, f + 0.8, f + 1.2, f + 1.55, f + 2.1, f + 2.75, b - 1, b - 0.62, b - 0.42, b - 0.19, b - 0.05, b, ...v]), looks, 160), extra: make(o.geometry, o.material, 160) };
        far.body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(160 * 3).fill(1), 3);
        far.body.castShadow = far.extra.castShadow = false;
      }
      // where its indicators are: x, y, z and how big
      const lamps = bus ? [[W * 0.46, 0.7, f + 0.06, 0.16, 0.14, 0.2], [W * 0.46, 1.25, b - 0.05, 0.16, 0.2, 0.16], [W * 0.5, 1.02, f + 3, 0.05, 0.1, 0.2]]
        : [[W * 0.365, hood - 0.2, f + 0.11, 0.2, 0.085, 0.2], [W * (van ? 0.39 : 0.415), hood + (van ? 0.2 : -0.07), b - (van ? 0.05 : 0.09), 0.2, van ? 0.13 : 0.08, van ? 0.14 : 0.18], [W / 2 + 0.05, hood + (van ? 0.26 : 0.09), f + (van ? 1.39 : 1.62), 0.17, 0.045, 0.05]];
      return { far, lamps, body, extra: make(extra.geometry, extra.material), long: L, wide: W };
    });
    // indicators: an orange lamp at each corner, and the glow round it
    const lamp = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ff8400', toneMapped: false }), 160), dot = document.createElement('canvas'), pen = (dot.width = dot.height = 64) && dot.getContext('2d'), shade = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
    [[0, 'rgba(255,150,30,.9)'], [0.25, 'rgba(255,120,10,.35)'], [1, 'rgba(255,100,0,0)']].forEach(q => shade.addColorStop(...q));
    pen.fillStyle = shade;
    pen.fillRect(0, 0, 64, 64);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(480), 3));
    this.lamp = lamp;
    this.glow = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, toneMapped: false, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.glow.frustumCulled = lamp.frustumCulled = false;
    scene.add(lamp, this.glow);
    this.at = new THREE.Matrix4();
    this.o = new THREE.Object3D();
    this.o.rotation.order = 'YXZ';
    for (const k in LIVERY) LIVERY[k] = LIVERY[k].map(l => l.map(c => new THREE.Color(c)));
  }
  // the parked ones further off. They do not move, so this is called now and then
  park(all) {
    for (const s of this.sorts) if (s.far) s.far.body.count = s.far.extra.count = 0;
    for (const c of all) {
      const { body, extra } = this.sorts[c.sort].far, i = body.count;
      if (i >= body.instanceMatrix.count) continue;
      this.stand(c, this.sorts[c.sort].long);
      body.setMatrixAt(i, this.o.matrix), extra.setMatrixAt(i, this.o.matrix);
      body.setColorAt(i, this.tint(c));
      body.count = extra.count = i + 1;
    }
    for (const s of this.sorts) if (s.far) s.far.body.instanceMatrix.needsUpdate = s.far.extra.instanceMatrix.needsUpdate = s.far.body.instanceColor.needsUpdate = true;
  }
  tint(c) { return c.sort === 2 ? VANS[(c.tint * VANS.length) | 0] : TINTS[(c.tint * TINTS.length) | 0]; }
  // puts this.o where the car is, on the slope of the ground
  stand(c, long) {
    const sx = Math.sin(c.h), sz = -Math.cos(c.h), d = long * 0.32, a = this.city.surface(c.x + sx * d, c.z + sz * d), b = this.city.surface(c.x - sx * d, c.z - sz * d);
    c.y = (a + b) / 2;
    this.o.position.set(c.x, c.y + 0.14, c.z);
    this.o.rotation.set((c.nose = Math.atan2(a - b, d * 2)), -c.h, 0);
    this.o.updateMatrix();
  }
  update(cars, blots) {
    for (const s of this.sorts) s.body.count = s.extra.count = 0;
    this.signs.mesh.count = 0;
    const now = performance.now() / 1000, dots = this.glow.geometry.attributes.position;
    let n = 0;
    for (const c of cars) {
      const s = this.sorts[c.sort], i = s.body.count;
      if (i >= s.body.instanceMatrix.count) continue;
      this.stand(c, s.long);
      s.body.setMatrixAt(i, this.o.matrix);
      s.extra.setMatrixAt(i, this.o.matrix);
      if (c.side && !c.loose && n < 158 && (now * 1.45 + c.tint) % 1 < 0.55) for (const [x, y, z, w, h, d] of s.lamps) {
        this.lamp.setMatrixAt(n, this.at.makeScale(w, h, d).setPosition(x * c.side, y, z).premultiply(this.o.matrix));
        const m = this.at.makeTranslation(x * c.side * 1.12, y, z + Math.sign(z) * 0.2).premultiply(this.o.matrix).elements;
        dots.setXYZ(n++, m[12], m[13], m[14]);
      }
      blots?.put(c.x, c.y + 0.17, c.z, c.h, this.o.rotation.x, s.wide * 1.35, s.long * 1.16);
      if (c.sort === 3) {
        const l = LIVERY[c.bus?.kind || 'town'], [one, two] = l[(c.tint * l.length) | 0], n = this.signs.mesh.count, strip = c.bus ? this.signs.of(c, cars) : -1;
        s.body.setColorAt(i, one);
        two.toArray(this.second.array, i * 3);
        if (strip >= 0) this.signs.mesh.setMatrixAt(n, this.o.matrix), this.signs.strip.setX(n, strip), (this.signs.mesh.count = n + 1);
      } else s.body.setColorAt(i, this.tint(c));
      s.body.count = s.extra.count = i + 1;
    }
    this.lamp.count = n;
    this.glow.geometry.setDrawRange(0, n);
    this.lamp.instanceMatrix.needsUpdate = dots.needsUpdate = true;
    this.second.needsUpdate = this.signs.strip.needsUpdate = this.signs.mesh.instanceMatrix.needsUpdate = true;
    for (const s of this.sorts) s.body.instanceMatrix.needsUpdate = s.extra.instanceMatrix.needsUpdate = s.body.instanceColor.needsUpdate = true;
  }
}
