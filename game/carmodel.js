// What the cars look like. All of it is made here from numbers. They point north, along -z.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';
import { SORTS } from './traffic.js';
import { GRIT } from './ground.js';
import { glass, plates, rolling } from './cabin.js';
import { worn, plate } from './worn.js';
import { MIRROR } from './roof.js';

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

// many small parts of one material become one, so that a phone draws a vehicle in about twenty goes and not hundreds
export function pack(o) {
  const by = new Map();
  for (const c of [...o.children]) {
    if (c.userData.keep) continue;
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

// Mirror glass. It shows the sky's picture; its surface is told that it leans back, so that it shows the horizon behind to a
// camera that looks down on it, and not the ground
export const SILVER = new THREE.MeshStandardMaterial({ color: '#c9d2d8', roughness: 0.04, metalness: 1, envMapIntensity: 1.1, side: THREE.DoubleSide });
export function skyward(g, side) {
  const n = g.attributes.normal, p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) v.set(-side * 0.35 + p.getX(i) * 1.2, 0.42 + p.getY(i) * 1.6, 1).normalize(), n.setXYZ(i, v.x, v.y, v.z);
}

// The player's: a rear-engined track car with wide hips, a sloping back and a very large wing
export function carModel() {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const S = o => new THREE.MeshStandardMaterial(o),
    paint = new THREE.MeshPhysicalMaterial({ color: '#1668b8', metalness: 0.35, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.15, side: THREE.DoubleSide }),
    glazing = glass({ half: 0.66, roof: 1.27, floor: 0.35, front: -0.75, back: 1.5, belt: 0.86, pillar: 0.42, dash: -0.3, rows: [0.22], seat: 0.36, tint: 0.6, trim: 'vec3(.035,.035,.04)',
      // a cage behind the seats, wipers, a black edge, vents over the engine
      extra: `float zf=vIn.z+.9;if(zf<.85){vec2 w=vec2(vIn.x-.1,zf);float a=abs((w.y-.09)-(w.x+.5)*.2)+9.*(1.-step(-.5,w.x)*step(w.x,.42));line=max(line,1.-smoothstep(.009,.018,a));line=max(line,.9*(1.-smoothstep(.02,.07,zf)));if(length(vec2(vIn.x,(zf-.72)*1.2))<.075)seen=vec3(.012);}
if(vIn.z>.7)line=max(line,.75*step(.5,fract(vIn.z*14.))*step(abs(vIn.x),.46));
{vec3 dd=normalize(vIn-vEye);float t=(.62-vIn.z)/dd.z;vec2 q=(vIn+dd*t).xy;if(t>0.&&(abs(q.y-1.02)<.017||abs(abs(q.x)-.52+(q.y-.8)*.3)<.02||abs(q.y-.85-abs(q.x)*.55)<.017))seen=vec3(.1,.1,.11);}` }),
    carbon = S({ color: '#17181a', roughness: 0.45, metalness: 0.3, side: THREE.DoubleSide }),
    rubber = S({ color: '#131314', roughness: 0.95 }),
    rim = S({ color: '#8f8a7c', roughness: 0.3, metalness: 0.85 }),
    disc = S({ color: '#777b80', roughness: 0.4, metalness: 0.9 }),
    lamp = S({ color: '#eef4f8', roughness: 0.1, emissive: '#cfe3ff', emissiveIntensity: 0.9 }),
    lens = S({ color: '#39424a', roughness: 0.03, metalness: 0.55 }),
    silver = SILVER, dark = S({ color: '#050505', roughness: 0.9 }),
    rear = S({ color: '#5a0808', roughness: 0.3, emissive: '#ff1808', emissiveIntensity: 0.5 });
  const put = (g, m, x = 0, y = 0, z = 0, to = body) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; to.add(o); return o; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  // the gaps between its panels, handles let into the doors, the tank's flap, screws, and what the road throws up
  worn(paint, { dirt: 0.34, low: 0.62, grain: 0.02, size: 2.4, seams: `
float out_=step(.6,ax)*step(abs(n.y),.75),up=step(.6,n.y);
seam+=max(ln(at.z+.63-max(0.,.45-at.y)*.35,.003),ln(at.z-.47+(at.y-.5)*.12,.003))*out_*in_(at.y,.27,.86);
seam+=ln(at.y-.275,.003)*out_*in_(at.z,-.63,.47);
seam+=ln(at.y-.42,.0028)*step(at.z,-1.66)*step(.25,ax)+ln(at.z+1.63,.003)*out_*step(.5,at.y);
seam+=ln(at.y-.5,.0028)*step(1.66,at.z)*step(at.z,2.2)*out_+ln(at.z-1.64,.003)*out_*step(.45,at.y)*step(at.y,.82);
// bonnet and engine lid
seam+=up*(ln(ax-.6-(at.z+1.2)*-.05,.003)*in_(at.z,-1.95,-.86)+ln(at.z+1.95-ax*ax*.18,.003)*step(ax,.62));
seam+=up*(ln(ax-.6,.003)*in_(at.z,1.52,2.12)+ln(at.z-2.12+ax*ax*.1,.003)*step(ax,.6));
seam+=ring(vec2(at.z+.86,at.y-.68),vec2(.075,.062),.0028)*step(.6,at.x);
{vec2 h=vec2(at.z-.28,at.y-.735);float g=max(abs(h.x)-.1,abs(h.y)-.017);float w=fwidth(g)+.00002;c*=1.-.6*(1.-smoothstep(0.,w,g))*out_;c+=.12*(1.-smoothstep(0.,w,abs(h.y-.004)-.006))*step(abs(h.x),.09)*out_;}
// slots over the front wheels, a thin stripe low on the doors
c=mix(c,vec3(.012),up*step(.66,ax)*in_(at.z,-1.1,-1.02)*step(ax,.86));
c=mix(c,vec3(.02),in_(at.y,.31,.345)*out_*in_(at.z,-.6,.44));
{vec2 s=vec2(abs(ax-.5),abs(at.z+1.78));c*=1.-.7*(1.-smoothstep(.009,.013,length(s)))*up;}` });
  worn(carbon, { dirt: 0.07, low: 0.5, grain: 0.12, size: 7, seams: 'vec2 q=floor(on*110.);float w_=mod(q.x+q.y,4.)<2.?1.:0.;c*=mix(1.,.55+.9*w_,1.-clamp(max(fwidth(on.x),fwidth(on.y))*110.-.4,0.,1.));' });
  worn(rubber, { dirt: 0.1, low: 2, grain: 0.4, size: 6, seams: 'float r=length(at.yz),a=atan(at.y,at.z);c*=1.-.7*step(.325,r)*step(abs(at.x),.115)*max(1.-step(.012,abs(abs(at.x)-.045)),step(.8,fract(a*13.+ax*7.)));c+=.05*in_(r,.285,.305)*step(.12,ax)*step(.4,fract(a*15.))*step(.5,fract(a*.7));c+=.02*ln(r-.315,.002);' });
  worn(disc, { dirt: 0.15, low: 2, grain: 0.2, size: 6, seams: 'float r=length(at.yz),a=atan(at.y,at.z);c*=1.-.6*step(length(vec2(abs(fract(a*4.+floor(r*28.)*.35)-.5)/4.*r,abs(fract(r*28.)-.5)/28.)),.007);c*=.5+.5*step(.1,r);' });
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
  }, ['p', 'g']), [paint, glazing]);
  // front: splitter, wide dark mouth, vents in the bonnet, round lamps
  put(box(1.56, 0.025, 0.3), carbon, 0, 0.15, -2.14);
  put(box(1.12, 0.2, 0.1), carbon, 0, 0.3, -2.25);
  for (const x of [-0.27, 0.27]) {
    // each an opening with a painted edge and slats across it
    const v = new THREE.Group();
    v.position.set(x, 0.735, -1.33);
    v.rotation.x = -0.17;
    body.add(v);
    put(box(0.36, 0.012, 0.42), dark, 0, 0, 0, v);
    for (const s of [-1, 1]) put(box(0.018, 0.022, 0.45), paint, s * 0.187, 0, 0, v), put(box(0.39, 0.022, 0.018), paint, 0, 0, s * 0.217, v);
    for (let i = 0; i < 6; i++) put(box(0.355, 0.007, 0.05), carbon, 0, 0.011, -0.17 + i * 0.068, v).rotation.x = 0.42;
  }
  for (const x of [-0.79, 0.79]) for (let i = 0; i < 4; i++) put(box(0.17, 0.014, 0.035), carbon, x * 0.965, 0.822 - Math.abs(i - 1.5) * 0.002, FW - 0.13 + i * 0.085).rotation.z = Math.sign(x) * 0.12;
  for (const x of [-0.66, 0.66]) {
    const l = put(new THREE.SphereGeometry(0.135, 18, 12).scale(1, 1.02, 0.55), lens, x, 0.645, -1.93);
    l.rotation.x = 0.55;
    // the painted back of the lamp runs into the wing
    put(new THREE.SphereGeometry(0.143, 18, 12, 0, Math.PI).scale(1, 1, 2.1), paint, x, 0.643, -1.935).rotation.x = 0.4;
    for (const [a, b] of [[-0.042, 0.036], [0.042, 0.036], [-0.042, -0.03], [0.042, -0.03]]) put(new THREE.SphereGeometry(0.022, 10, 8), lamp, x + a, 0.685 + b * 0.8, -1.975 + b * 0.75);
    const ring = put(new THREE.TorusGeometry(0.133, 0.009, 6, 26), carbon, x, 0.645, -1.938); ring.rotation.x = 0.55;
  }
  // A door mirror: a painted shell, rounded in front and cut flat behind, where the glass sits in a dark frame. Its outer end is
  // the width that the player steers by
  const door = s => {
    const w = (MIRROR.x - MIRROR.in) / 2, x = s * (MIRROR.x - w), { y, z } = MIRROR, round = (a, k) => Math.sign(a) * Math.abs(a) ** k;
    // a rounded box seen from behind; q says how far forward, 0 at the glass
    const shell = new THREE.SphereGeometry(1, 28, 20), p = shell.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = p.getZ(i), front = a < 0 ? -a : 0, out = p.getX(i) * s; p.setXYZ(i, round(p.getX(i), 0.7) * w, round(p.getY(i), 0.72) * 0.062 * (1 - 0.12 * out), a < 0 ? -front * (0.105 - 0.025 * out) : a * 0.012); }
    shell.computeVertexNormals();
    put(shell, paint, x, y, z);
    const flat = (k, m, back) => { const o = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = (i * Math.PI) / 20, c = Math.cos(a), h = Math.sin(a); o[i ? 'lineTo' : 'moveTo'](round(c, 0.55) * (w - k), round(h, 0.55) * (0.06 - k)); } const g = put(new THREE.ShapeGeometry(o), m, x, y, z + back); g.castShadow = false; if (m === silver) skyward(g.geometry, s); };
    flat(0.004, carbon, 0.0135);
    flat(0.011, silver, 0.0155);
    // two thin arms to the door
    for (const a of [-0.018, 0.022]) { const arm = put(box(0.17, 0.014, 0.04), carbon, s * 0.735, y - 0.052, z - 0.03 + a * 1.6); arm.rotation.set(0, s * a * 3, s * 0.28); }
  };
  // sides: air intakes and mirrors
  for (const s of [-1, 1]) {
    put(box(0.05, 0.2, 0.3), carbon, s * 0.915, 0.62, 0.72).rotation.y = s * 0.12;
    put(box(0.05, 0.09, 1.6), carbon, s * 0.93, 0.17, 0);
    door(s);
  }
  // back: engine vents, a bar of light, pipes, and the wing on its two bent posts
  for (let i = 0; i < 5; i++) put(box(0.8, 0.012, 0.045), carbon, 0, 0.945 - i * 0.012, 1.6 + i * 0.07);
  put(box(1.44, 0.045, 0.018), rear, 0, 0.665, 2.2775);
  put(box(1.42, 0.2, 0.12), carbon, 0, 0.39, 2.25);
  { const p = put(new THREE.PlaneGeometry(0.52, 0.11), plate(true), 0, 0.53, 2.312); put(box(0.535, 0.125, 0.02), carbon, 0, 0.53, 2.3); p.castShadow = false; p.userData.keep = true; const q = put(new THREE.PlaneGeometry(0.52, 0.11), plate(false), 0, 0.33, -2.312); q.rotation.y = Math.PI; q.userData.keep = true; put(box(0.535, 0.125, 0.03), carbon, 0, 0.33, -2.29); }
  for (const x of [-0.6, 0.6]) for (const y of [0.625, 0.705]) put(box(0.3, 0.014, 0.014), rear, x, y, 2.2775);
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
  const brake = S({ color: '#d8a812', roughness: 0.4 });
  const wheels = [[-0.8, FW], [0.8, FW], [-0.81, RW], [0.81, RW]].map(([x, z]) => {
    const r = z < 0 ? 0.345 : 0.36, turn = new THREE.Group(), spin = new THREE.Group(), s = Math.sign(x);
    turn.position.set(x, r, z);
    turn.add(spin);
    put(tyre(r), rubber, 0, 0, 0, spin);
    put(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.03, 24).rotateZ(Math.PI / 2), disc, s * 0.02, 0, 0, spin);
    put(new THREE.TorusGeometry(r * 0.77, 0.014, 6, 28).rotateY(Math.PI / 2), rim, s * 0.13, 0, 0, spin);
    for (let i = 0; i < 10; i++) { const p = put(box(0.025, r * 0.76, 0.026), rim, 0, 0, 0, spin), a = (i * Math.PI) / 5; p.rotation.x = a; p.position.set(s * 0.12, Math.cos(a) * r * 0.39, Math.sin(a) * r * 0.39); }
    put(new THREE.CylinderGeometry(0.045, 0.05, 0.07, 6).rotateZ(Math.PI / 2), rim, s * 0.13, 0, 0, spin);
    // the brake stays where it is while the wheel turns: a yellow block over the disc
    const b = put(new THREE.TorusGeometry(r * 0.52, 0.04, 6, 8, 1.1).rotateY(Math.PI / 2).scale(1.1, 1, 1), brake, s * 0.045, 0, 0, turn);
    b.rotation.x = z < 0 ? 2.6 : -0.5;
    root.add(turn);
    return { turn, spin, r, front: z < 0 };
  });
  put(box(1.36, 0.44, 3.3), carbon, 0, 0.42, 0); // dark inside the wheel arches
  pack(root);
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
    Object.assign(s.uniforms, { grit: { value: GRIT }, plates: { value: plates() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 second;attribute float who;varying float vWho;varying vec3 vSecond,vAt,vEye,vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSecond=second;vAt=position;vWho=who;vN=normal;vEye=(inverse(modelMatrix*instanceMatrix)*vec4(cameraPosition,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vSecond,vAt,vEye,vN;varying float vWho;uniform sampler2D grit,plates;vec3 seen_;
float hash_(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
float gap(float x,float w){float f=fwidth(x)+1e-5;return clamp((w*.5-abs(x))/f+.5,0.,1.)*min(1.,w/f);}
float slab(vec2 p,vec2 r,float k){vec2 q=abs(p)-r+k;return length(max(q,0.))+min(max(q.x,q.y),0.)-k;}
// two decks with rows of seats, people on some of them, lights along the ceiling and the windows on the other side
vec3 inside(vec3 p,vec3 d){
  float low=p.y<2.55?.78:2.62,high=low+1.72;vec3 inv=1./(abs(d)+1e-4)*sign(d+1e-6);
  float tx=(sign(d.x)*1.16-p.x)*inv.x,ty=((d.y>0.?high:low)-p.y)*inv.y,tz=((d.z>0.?${(b - 0.15).toFixed(2)}:${(f + 0.15).toFixed(2)})-p.z)*inv.z,o=min(max(tx,.02),min(max(ty,.02),max(tz,.02)));
  vec3 e=p+d*o,c;
  if(o==ty)c=d.y>0.?vec3(.2,.19,.17)+vec3(.9,.86,.75)*step(abs(abs(e.x)-.55),.05)*step(.15,fract(e.z*.5)):vec3(.03);
  else c=e.y>low+.62&&e.y<low+1.42&&abs(fract(e.z*.69)-.5)<.47?mix(vec3(.12),vec3(.36,.42,.47),smoothstep(-.1,.1,d.y)):vec3(.1,.1,.095);
  float k=floor(p.z/.84)+(d.z>0.?1.:0.);
  for(int i=0;i<6;i++){
    float z=k*.84,t=(z-p.z)*inv.z;vec3 q=p+d*t;
    if(t>o)break;
    if(t>0.){
      float part=floor(q.x/.46+.5);vec2 s=vec2(abs(q.x)-.7,q.y-low);
      float back=slab(s-vec2(0.,.66),vec2(.43,.42),.08),col=(part>0.?part:part-.5),h=hash_(vec2(k*3.1+low,floor((q.x+2.)/.44)+floor(vWho))),mid=(floor((q.x+2.)/.44)+.5)*.44-2.;
      if(h<.42&&abs(q.x)>.26){
        float head=length((vec2(q.x-mid,s.y-1.2))/vec2(.085,.115))-1.;
        if(head<0.){c=d.z*-1.>0.?mix(vec3(.4,.25,.18),vec3(.12,.065,.04),step(.3,h)):vec3(.05,.035,.025)+.1*step(h,.06);break;}
        if(slab(vec2(q.x-mid,s.y-.85),vec2(.2,.24),.12)<0.){c=.25*vec3(fract(h*17.),fract(h*29.),fract(h*41.))+.03;if(d.z<0.)break;}
      }
      if(back<0.){c=mix(vec3(.03,.06,.13),vec3(.25,.06,.05),step(.72,fract(s.y*9.+q.x*5.))*.35)*(.8+.4*s.y);break;}
      if(abs(abs(q.x)-.3)<.014){c=vec3(.5,.36,.03);break;}
    }
    k+=d.z>0.?1.:-1.;
  }
  return c;
}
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
// panels, hatches, and the dirt that a day on the road leaves
float side=step(1.2,abs(x)),gaps=max(gap(mod(front,1.45)-.35,.012)*side,max(gap(y-2.52,.016),max(gap(y-.98,.012)*side,gap(y-.62,.012))));
gaps=max(gaps,gap(slab(vec2(front-9.,y-.74),vec2(.4,.18),.03),.014)*side);gaps=max(gaps,gap(abs(x)-.98,.012)*(1.-side)*step(y,2.2));
diffuseColor.rgb*=1.-.6*gaps*(1.-glassy);
vec2 at=abs(vN.x)>.6?vAt.zy:vAt.xy;float a_=texture2D(grit,at*.21+vWho*.13).g,b_=texture2D(grit,at*vec2(1.2,.35)).r;
float dirt=clamp((1.-smoothstep(.3,1.3+a_,y))*.5*(.4+.9*b_)+.14*smoothstep(.5,.8,a_)+step(back,.1)*.22*(1.-smoothstep(.5,2.6,y)),0.,.7);
diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.018),dark),vec3(.004),glassy);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.13,.105),dirt*(1.-glassy*.7));
// lamps in the back: three round ones
if(back<.12){for(int i=0;i<3;i++){float r=length(vec2(abs(x)-1.02,y-.9-float(i)*.17))/.07;diffuseColor.rgb=mix(diffuseColor.rgb,(i==1?vec3(.55,.2,.02):vec3(.42,.012,.01))*(.7+.5*step(.5,fract(y*70.))),1.-smoothstep(.95,1.05,r));}}
float pl=between(y,back<.1?.5:.42,back<.1?.61:.53)*(1.-smoothstep(.25,.26,abs(x)))*step(min(front,back),.12);
diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(plates,vec2((clamp(.5+(back<.1?x:-x)/.52,.01,.99)+step(back,.1))*.5,1.-(floor(mod(vWho,16.))+1.-clamp((y-(back<.1?.5:.42))/.11,.03,.97))/16.)).rgb,pl);
seen_=glassy>.01?inside(vAt,normalize(vAt-vEye))*glassy*.5:vec3(0.);
if(front<.1){float w=min(abs((y-1.12)-(x+.95)*.08)+9.*(1.-step(-.95,x)*step(x,-.05)),abs((y-1.1)-(x-.05)*.08)+9.*(1.-step(.05,x)*step(x,.95)));float l=1.-smoothstep(.012,.022,w);seen_*=1.-l;}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.8,dirt),.05,glassy);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metalness*(1.-glassy);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=seen_;');
  };
  return m;
}
// Everything small on a car, painted on by place: lamps, grille, gaps round the doors, handles, trim and plates
function carPaint(L, W, hood, van) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.24, metalness: 0.12, side: THREE.DoubleSide, envMapIntensity: 1.15 }), F = x => x.toFixed(3);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { grit: { value: GRIT }, plates: { value: plates() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float who;varying float vWho;varying vec3 vAt,vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position;vN=normal;vWho=who;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vAt,vN;varying float vWho; float rough, glow, dirt;uniform sampler2D grit,plates;
vec3 plate_(vec2 p,float back){return texture2D(plates,vec2((clamp(p.x,.01,.99)+back)*.5,1.-(floor(mod(vWho,16.))+1.-clamp(p.y,.03,.97))/16.)).rgb;}
float round_(vec2 p,vec2 r,float k){vec2 q=abs(p)-r+k;return length(max(q,0.))+min(max(q.x,q.y),0.)-k;}
float between(float x,float a,float b){float w=max(fwidth(x),.004);return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
float gap(float x,float w){float f=fwidth(x)+1e-5;return clamp((w*.5-abs(x))/f+.5,0.,1.)*min(1.,w/f);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float y=vAt.y,x=abs(vAt.x),front=vAt.z+${F(L / 2)},back=${F(L / 2)}-vAt.z,half_=${F(W / 2)},L_=${F(L)},hood=${F(hood)};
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
// the roof's gutters, the flap over the tank, the sill, and a rubber line under the windows
float more=gap(x-half_*.62,.02)*step(hood+.42,y)*between(front,1.6,L_-.5);
more=max(more,vAt.x<0.?0.:gap(round_(vec2(front-(L_*.86),y-(hood-.16)),vec2(.085,.08),.025),.01)*side);
more=max(more,gap(y-hood+.27-(front-L_*.5)*.02,.007)*between(front,.95,L_-.75)*side*.55);
diffuseColor.rgb*=1.-.8*max(max(doors,crease),more);
// a lip of light on the edge of each gap
diffuseColor.rgb*=1.+.25*max(gap(front-L_*.33-.011,.006),gap(front-L_*.55-.011,.006))*between(y,.46,hood-.02)*side;
float rubber_=between(y,hood-.012,hood+.022)*between(front,${F(L * 0.3)},L_-.45)*side;
vec2 grab=vec2(min(abs(front-${F(L * 0.55 - 0.17)}),abs(front-${F(L * 0.77 - 0.17)})),y-hood+.132);
float cup=1.-smoothstep(-.004,.006,round_(grab,vec2(.105,.03),.028)),bar=1.-smoothstep(-.003,.004,round_(grab-vec2(0.,.006),vec2(.09,.0115),.01));
diffuseColor.rgb*=1.-.5*cup*side;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.9+.02,bar*side);
dark=max(dark,rubber_);
// a small orange lamp on the wing
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.16,.02),(1.-smoothstep(-.003,.003,round_(vec2(front-1.42,y-hood+.13),vec2(.035,.013),.012)))*side);
if(front<.62&&y<hood){
  float lamp=between(y,hood-.29+front*.16,hood-.13+front*.13)*smoothstep(half_*.5,half_*.54,x)*(1.-smoothstep(.36,.4,front-(y-hood+.2)*.9));
  float grille=between(y,.5,hood-.2)*(1.-smoothstep(half_*.42,half_*.45,x))*step(front,.2),mouth=between(y,.3,.42)*(1.-smoothstep(half_*.66,half_*.7,x))*step(front,.25);
  dark=max(dark,max(grille*(.5+.5*max(step(.62,fract(y*26.+floor(x*30.)*.5)),step(.75,fract(x*30.)))),mouth*(.7+.3*step(.5,fract(x*24.)))));
  // the badge: a plain ring, nobody's
  float badge=length(vec2(x,y-hood+.225)/vec2(.05,.042));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.56,.58)*(badge<.72?.35:1.),1.-smoothstep(.96,1.04,badge));dark*=smoothstep(.96,1.04,badge);rough=mix(.15,rough,smoothstep(.96,1.04,badge));
  // fog lamps, and slats in the lamps
  float fog=length(vec2(x-half_*.72,y-.41)/vec2(.055,.045));dark=max(dark,(1.-smoothstep(1.25,1.4,fog))*step(front,.35));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.57,.6),(1.-smoothstep(.75,.85,fog))*step(front,.35));dark*=smoothstep(.75,.85,fog)*step(front,.35)+step(.35,front);
  float core=1.-smoothstep(.03,.075,length(vec2((x-half_*.7)*.8,y-hood+.21-front*.14)));
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.16,.17,.19)+.16*step(.5,fract(x*42.))+.2*(1.-smoothstep(.0,.012,abs(y-hood+.275-front*.14))),vec3(.95),core),lamp);
  rough=mix(rough,.05,lamp);glow=core*lamp*.5;
  float plate=between(y,.42,.525)*(1.-smoothstep(.25,.26,x))*step(front,.12);
  diffuseColor.rgb=mix(diffuseColor.rgb,plate_(vec2(.5-vAt.x/.52,(y-.42)/.105),0.),plate);dark*=1.-plate;
}
if(back<.5&&y<hood+${van ? '1.3' : '.12'}){
  float lamp=between(y,hood-${van ? '.1,hood+.3' : '.2,hood-.02'})*smoothstep(half_*${van ? '.8,half_*.83' : '.5,half_*.54'},x)*(1.-smoothstep(.34,.37,back));
  float ins=between(y,hood-.13,hood-.09);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.3,.008,.006)*(.75+.4*step(.5,fract(y*60.))*step(.5,fract(x*60.)+.3)),vec3(.55,.05,.03),ins),lamp);
  rough=mix(rough,.08,lamp);glow-=lamp*.35;
  ${van ? 'vec2 pane=vec2(x-half_*.42,y-1.62);float win=1.-smoothstep(-.004,.004,round_(pane,vec2(half_*.27,.24),.05));' : 'float win=0.;'}
  float seam=max(gap(y-.56,.014),gap(x-half_*.74,.012)*step(.56,y))*step(back,.3);
  diffuseColor.rgb*=1.-.7*seam*(1.-lamp);
  float plate=between(y,.6,.705)*(1.-smoothstep(.25,.26,x))*step(back,.2);
  diffuseColor.rgb=mix(diffuseColor.rgb,plate_(vec2(.5+vAt.x/.52,(y-.6)/.105),1.),plate);
  ${van ? 'diffuseColor.rgb*=1.-.8*max(gap(x,.018)*step(.56,y),gap(x-half_*.86,.014))*step(back,.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03),max(between(y,.95,1.03)+between(y,2.0,2.08),between(y,1.2,1.32)*step(x,.09)*step(.03,x))*max(step(half_*.78,x)*step(x,half_*.9),step(x,.09))*step(back,.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.016,.02),win*step(back,.3));rough=mix(rough,.05,win*step(back,.3));' : ''}
  // the catch over the plate, a badge, letters at the side, and reflectors in the bumper
  diffuseColor.rgb*=1.-.6*between(y,.72,.75)*(1.-smoothstep(.2,.21,x))*step(back,.3);
  float badge=length(vec2(x,y-hood+.1)/vec2(.042,.036));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.51,.53)*(badge<.7?.4:1.),(1.-smoothstep(.95,1.05,badge))*step(back,.4));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.46,.48),between(y,hood-.215,hood-.19)*step(vAt.x,-.28)*step(-.42,vAt.x)*step(.35,fract(vAt.x*36.))*step(back,.35));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.01,.008),between(y,.44,.475)*between(x,half_*.62,half_*.84)*step(back,.3));
  dark=max(dark,between(y,.3,.42)*step(back,.3)*.9);
}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.017,.018),dark);
rough=mix(rough,.6,dark);
// dust, low down
vec2 at=abs(vN.x)>.6?vAt.zy:abs(vN.y)>.6?vAt.xz:vAt.xy;float used=fract(vWho*.377),a_=texture2D(grit,at*.33+used).g,b_=texture2D(grit,at*vec2(1.6,.9)).r;
// thrown up behind the wheels, run down the sides, lying on top
float spray=max(exp(-pow((front-1.45)*2.2,2.)),exp(-pow((back-.35)*2.,2.)))*(1.-smoothstep(.35,.95,y));
dirt=clamp((.1+.6*used)*((1.-smoothstep(.28,.62+a_*.35,y))*.75+spray*.6+.16*smoothstep(.5,.75,a_)+.1*max(vN.y,0.))*(.55+.9*b_),0.,.8);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.135,.11),dirt*(1.-dark*.45));rough=mix(rough,.8,dirt);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rough;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=glow>0.?vec3(1.,.97,.9)*glow:vec3(1.,.03,.02)*-glow;');
  };
  // the numbers are written into the code above, so each sort needs a program of its own
  m.customProgramCacheKey = () => `car ${L} ${W} ${hood} ${van}`;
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
      const hubs = [], P = new Pen(false), dark = col('#141416'), alloy = col('#a9adb1'), inside = col('#2a2c2f');
      for (const z of [fw, rw]) for (const s of [-1, 1]) {
        const x = s * (W / 2 - 0.03), q = (r, a, x) => [x, wr + Math.cos(a) * r, z + Math.sin(a) * r], flip = v => (s > 0 ? v : v.reverse()), n = 18, hub = wr * 0.68;
        // a disc for the face, a round edge and the tread
        for (let i = 0; i < n; i++) {
          const a = (i * 2 * Math.PI) / n, c = ((i + 1) * 2 * Math.PI) / n;
          P.tri(...flip([[x - s * 0.02, wr, z], q(hub, a, x - s * 0.02), q(hub, c, x - s * 0.02)].reverse()), inside);
          P.quad(...flip([q(hub, a, x - s * 0.02), q(hub, c, x - s * 0.02), q(wr * 0.8, c, x + s * 0.014), q(wr * 0.8, a, x + s * 0.014)]), inside);
          P.quad(...flip([q(wr * 0.8, a, x + s * 0.014), q(wr * 0.8, c, x + s * 0.014), q(wr * 0.985, c, x - s * 0.01), q(wr * 0.985, a, x - s * 0.01)]), inside);
          P.quad(...flip([q(wr * 0.985, a, x - s * 0.01), q(wr * 0.985, c, x - s * 0.01), q(wr, c, x - s * 0.03), q(wr, a, x - s * 0.03)]), dark);
          P.quad(...flip([q(wr, a, x - s * 0.03), q(wr, c, x - s * 0.03), q(wr, c, x - s * 0.24), q(wr, a, x - s * 0.24)]), dark);
        }
        hubs.push([P.n, wr, z, wr, x]);
      }
      P.box(0, 0.24, 0, W * 0.84, 0.42, L * 0.9, dark);
      // mirrors
      if (!bus) for (const s of [-1, 1]) P.box(s * (W / 2 + 0.03), hood + (van ? 0.18 : 0.07), f + (van ? 1.45 : 1.68), 0.17, van ? 0.24 : 0.11, 0.09, dark);
      const hl = 0.7;
      if (bus) for (const s of [-1, 1]) P.box(s * W * 0.35, hl, f + 0.05, W * 0.17, 0.13, 0.12, col('#fffdf2'));
      if (bus) for (const s of [-1, 1]) P.box(s * 1.42, 2.35, f + 0.1, 0.16, 0.42, 0.12, dark), P.box(s * 1.3, 2.62, f + 0.14, 0.2, 0.05, 0.05, dark);
      // pipes, an aerial, and rails on the roof of the taller ones
      if (!bus) P.box(-W * 0.28, 0.26, b - 0.06, 0.07, 0.05, 0.14, alloy), P.box(0, H + 0.005, b - (van ? 0.6 : 1.15), 0.05, 0.07, 0.16, dark);
      if (suv) for (const s of [-1, 1]) P.box(s * W * 0.33, H - 0.01, f + 3.0, 0.035, 0.045, 1.5, dark);
      const withHubs = (o, l) => { const p = o.geometry.attributes.position, a = new Float32Array(p.count * 4); let i = 0; for (const [end, y, z, r, x] of l) for (; i < end; i++) { const deep = Math.abs(x) - Math.abs(p.getX(i)); a.set([y, z, r, Math.hypot(p.getY(i) - y, p.getZ(i) - z) > r * 0.99 ? 2 + deep * 9 : 0], i * 4); } o.geometry.setAttribute('hub', new THREE.BufferAttribute(a, 4)); return o; };
      const extra = withHubs(P.mesh(rolling(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), null, true), hubs), make = (g, m, n = max) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.castShadow = true; o.count = 0; scene.add(o); return o; };
      const looks = [bus ? busPaint(f, b) : carPaint(L, W, hood, van), bus ? new THREE.MeshStandardMaterial() : glass({
        half: W / 2 - 0.16, roof: H - 0.06, floor: 0.3, front: f + (van ? 1.0 : 1.2), back: van ? f + 2.5 : b - 0.35, belt: hood + 0.02, pillar: f + L * 0.55, dash: f + (van ? 1.45 : 1.85), rows: van ? [f + 2.3] : [f + L * 0.52, f + L * 0.74], seat: W * 0.215, tint: 0.5,
        // wipers at the foot of the windscreen, fine wires in the back window, a black edge
        extra: van ? 'if(vIn.z<' + (f + 1.7).toFixed(2) + ')line=1.-smoothstep(.008,.014,abs(vIn.y-' + (hood + 0.17).toFixed(2) + '-abs(vIn.x-.2)*.05));' : `float zf=vIn.z-(${(f + 1.2).toFixed(2)}),zb=(${(b - 0.19).toFixed(2)})-vIn.z;
if(zf<.95&&abs(vIn.x)<${(W / 2 - 0.17).toFixed(2)}){vec2 w=vec2(vIn.x+.05,zf);float a=abs((w.y-.07)-(w.x+.55)*.16)*step(-.55,w.x)*step(w.x,.1)+9.*(1.-step(-.55,w.x)*step(w.x,.1)),b=abs((w.y-.06)-(w.x-.08)*.15)+9.*(1.-step(.08,w.x)*step(w.x,.72));line=max(line,1.-smoothstep(.009,.018,min(a,b)));line=max(line,(1.-smoothstep(.0,.05,zf))*.9);
if(length(vec2(vIn.x,(zf-.78)*1.2))<.085)seen=vec3(.015);}
if(zb<.62&&zb>.06)line=max(line,.35*(1.-smoothstep(.003,.009,abs(fract(zb*17.)-.5)/17.)));`,
      })], body = make(g, looks);
      const count = body.instanceMatrix.count;
      g.setAttribute('who', new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
      body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
      if (bus) g.setAttribute('second', (this.second = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3))), (this.signs = new Signs(scene, f, b, 2.6));
      // the same with far fewer pieces, for the many that are parked further off
      let far = null;
      if (!bus) {
        const Q = new Pen(false), near = [];
        for (const z of [fw, rw]) for (const s of [-1, 1]) {
          for (let i = 0; i < 10; i++) { const a = (i * 2 * Math.PI) / 10, c = a + (2 * Math.PI) / 10, x = s * (W / 2 - 0.03), q = a => [x, wr + Math.cos(a) * wr * 0.985, z + Math.sin(a) * wr * 0.985], m = [x, wr, z]; Q.tri(...(s > 0 ? [m, q(c), q(a)] : [m, q(a), q(c)]), dark); }
          near.push([Q.n, wr, z, wr, s * (W / 2 - 0.03)]);
        }
        Q.box(0, 0.12, 0, W * 0.84, 0.5, L * 0.86, dark);
        const o = withHubs(Q.mesh(extra.material, null, true), near), v = [fw, rw].flatMap(w => [w - wr * 0.6, w, w + wr * 0.6]);
        far = { body: make(shape([f, f + 0.1, f + 0.4, f + 0.8, f + 1.2, f + 1.55, f + 2.1, f + 2.75, b - 1, b - 0.62, b - 0.42, b - 0.19, b - 0.05, b, ...v]), looks, 160), extra: make(o.geometry, o.material, 160) };
        for (const m of [far.body, far.extra]) m.geometry.setAttribute('who', new THREE.InstancedBufferAttribute(new Float32Array(160), 1));
        far.extra.geometry.setAttribute('turn', new THREE.InstancedBufferAttribute(new Float32Array(160), 1));
        far.body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(160 * 3).fill(1), 3);
        far.body.castShadow = far.extra.castShadow = false;
      }
      // where its indicators are: x, y, z and how big
      const lamps = bus ? [[W * 0.46, 0.7, f + 0.06, 0.16, 0.14, 0.2], [W * 0.46, 1.25, b - 0.05, 0.16, 0.2, 0.16], [W * 0.5, 1.02, f + 3, 0.05, 0.1, 0.2]]
        : [[W * 0.365, hood - 0.2, f + 0.11, 0.2, 0.085, 0.2], [W * (van ? 0.39 : 0.415), hood + (van ? 0.2 : -0.07), b - (van ? 0.05 : 0.09), 0.2, van ? 0.13 : 0.08, van ? 0.14 : 0.18], [W / 2 + 0.05, hood + (van ? 0.26 : 0.09), f + (van ? 1.39 : 1.62), 0.17, 0.045, 0.05]];
      for (const k of ['who', 'turn']) extra.geometry.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
      return { far, lamps, body, extra: make(extra.geometry, extra.material), long: L, wide: W, wr };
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
      body.geometry.attributes.who.setX(i, Math.floor(c.tint * 997)), extra.geometry.attributes.who.setX(i, Math.floor(c.tint * 997));
      body.count = extra.count = i + 1;
    }
    for (const s of this.sorts) if (s.far) s.far.body.instanceMatrix.needsUpdate = s.far.extra.instanceMatrix.needsUpdate = s.far.body.instanceColor.needsUpdate = s.far.body.geometry.attributes.who.needsUpdate = s.far.extra.geometry.attributes.who.needsUpdate = true;
  }
  tint(c) { return c.sort === 2 ? VANS[(c.tint * VANS.length) | 0] : TINTS[(c.tint * TINTS.length) | 0]; }
  // puts this.o where the car is, on the slope of the ground
  stand(c, long) {
    const sx = Math.sin(c.h), sz = -Math.cos(c.h), d = long * 0.32, from = c.tier ? c.y + 1.5 : 1e9, a = this.city.surface(c.x + sx * d, c.z + sz * d, from), b = this.city.surface(c.x - sx * d, c.z - sz * d, from);
    c.y = (a + b) / 2;
    if ((c.spot || c.v === undefined) && c.kx !== c.x) {
      // parked with two wheels on the pavement
      const l = this.city.raise(c.x + sz * 0.75, c.z - sx * 0.75), r = this.city.raise(c.x - sz * 0.75, c.z + sx * 0.75);
      (c.kx = c.x), (c.kerb2 = (l + r) / 2), (c.leans = Math.atan2(r - l, 1.5));
    }
    this.o.position.set(c.x, c.y + 0.14 + (c.kerb2 || 0), c.z);
    this.o.rotation.set((c.nose = Math.atan2(a - b, d * 2)), -c.h, c.leans || 0);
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
      // how far its wheels have turned, and whether somebody is at the wheel
      if (c.wx !== undefined) c.rolled = ((c.rolled || 0) + ((c.x - c.wx) * Math.sin(c.h) - (c.z - c.wz) * Math.cos(c.h)) / s.wr) % 6.28318;
      (c.wx = c.x), (c.wz = c.z);
      const who = Math.floor(c.tint * 997) + (c.spot === undefined ? 0.5 : 0);
      s.body.geometry.attributes.who.setX(i, who), s.extra.geometry.attributes.who.setX(i, who), s.extra.geometry.attributes.turn.setX(i, c.rolled || 0);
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
    for (const s of this.sorts) s.body.instanceMatrix.needsUpdate = s.extra.instanceMatrix.needsUpdate = s.body.instanceColor.needsUpdate = s.body.geometry.attributes.who.needsUpdate = s.extra.geometry.attributes.who.needsUpdate = s.extra.geometry.attributes.turn.needsUpdate = true;
  }
}
