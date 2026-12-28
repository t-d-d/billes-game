// The two bikes and the person on them, made from numbers like the car. They point north, along -z. No maker's name or logo.
import * as THREE from 'three';
import { curve, skin, range } from './carmodel.js';
import { worn, plate as numberPlate } from './worn.js';
import { rider as person, helmet } from './rider.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
// many small parts of one material become one, so that a phone draws a bike in about twenty goes and not five hundred
function pack(o) {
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
const S = o => new THREE.MeshStandardMaterial(o);
function kit({ paint = '', dark = '', seat = '', dirt = 0.4 } = {}) {
  const m = {
    paint: new THREE.MeshPhysicalMaterial({ color: '#1668b8', metalness: 0.3, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide }),
    dark: S({ color: '#17181a', roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide }), rubber: S({ color: '#141415', roughness: 0.95 }), seat: S({ color: '#1f2022', roughness: 0.85, side: THREE.DoubleSide }),
    metal: S({ color: '#a9adb0', roughness: 0.32, metalness: 0.85 }), gold: S({ color: '#b08a3c', roughness: 0.35, metalness: 0.7 }), glass: S({ color: '#1b2226', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    lamp: S({ color: '#eef4f8', roughness: 0.1, emissive: '#dcecff', emissiveIntensity: 1 }), rear: S({ color: '#5a0808', roughness: 0.3, emissive: '#ff1808', emissiveIntensity: 0.5 }),
    visor: S({ color: '#0a0d10', roughness: 0.06, metalness: 0.5 }), trim: S({ color: '#e9e7df', roughness: 0.7 }),
  };
  const lid = m.paint.clone(); lid.color = m.paint.color; // the helmet: the same colour, without the gaps and the dust
  // what use does to them
  worn(m.paint, { seams: paint, dirt: dirt * 0.8, low: 0.5, grain: 0.03 });
  worn(m.dark, { seams: dark, dirt, low: 0.6, grain: 0.35, size: 6 });
  worn(m.seat, { seams: seat, dirt: 0.12, low: 0.2, grain: 0.5, size: 7 });
  worn(m.rubber, { dirt: 0.16, low: 1.2, grain: 0.4, size: 5 });
  worn(m.metal, { dirt: 0.2, low: 0.7, grain: 0.3, size: 5 });
  worn(m.gold, { dirt: 0.3, low: 0.7, grain: 0.15 });
  m.amber = S({ color: '#c8620a', roughness: 0.25, emissive: '#ff7a00', emissiveIntensity: 0.12 });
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
  // a square beam, and a sheet through rows of points
  const beam = (a, b, w, h, mat, to) => { const d = b.clone().sub(a), o = put(new THREE.BoxGeometry(w, d.length() + h * 0.5, h), mat, to); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); return o; };
  const sheet = (rows, mat, to) => {
    const g = new THREE.BufferGeometry(), n = rows[0].length, ix = [];
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < n; j++) { const a = i * n + j; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3));
    g.setIndex(ix);
    const f = g.toNonIndexed();
    f.computeVertexNormals();
    return put(f, mat, to);
  };
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const wheel = (r, wide, z, front, { spokes = 5, knobs = 0, disc = 0.12, rim = m.metal, spoke = m.metal, open = false } = {}) => {
    const turn = new THREE.Group(), spin = new THREE.Group();
    turn.position.set(0, r, z);
    turn.add(spin);
    root.add(turn);
    const t = put(new THREE.TorusGeometry(r - wide * 0.5, wide * 0.5, 10, 30).rotateY(Math.PI / 2), m.rubber, spin);
    t.scale.x = 1.05;
    put(new THREE.TorusGeometry(r - wide * 0.98, 0.014, 6, 28).rotateY(Math.PI / 2).scale(3, 1, 1), rim, spin);
    for (let i = 0; i < spokes; i++) { const a = (i * Math.PI * 2) / spokes, o = put(new THREE.BoxGeometry(knobs ? 0.0045 : 0.03, r - wide, knobs ? 0.0045 : 0.04), spoke, spin, 0, (Math.cos(a) * (r - wide)) / 2, (Math.sin(a) * (r - wide)) / 2); o.rotation.x = a; }
    for (let i = 0; i < knobs; i++) for (const s of [-1, 0, 1]) { const a = ((i + (s ? 0.5 : 0)) * Math.PI * 2) / knobs, q = r + (s ? -0.012 : 0.002), o = put(new THREE.BoxGeometry(wide * 0.3, 0.022, 0.03), m.rubber, spin, s * wide * 0.33, Math.cos(a) * q, Math.sin(a) * q); o.rotation.x = a; o.castShadow = false; }
    put(new THREE.CylinderGeometry(0.035, 0.035, wide * 1.3, 12).rotateZ(Math.PI / 2), m.dark, spin);
    if (open) {
      // a thin ring with a wavy edge on six arms, on the left
      const ring = new THREE.RingGeometry(disc * 0.68, disc, 48, 1), q = ring.attributes.position;
      for (let i = 0; i < q.count; i++) { const l = Math.hypot(q.getX(i), q.getY(i)); if (l > disc * 0.9) { const k = 1 + 0.05 * Math.sin(Math.atan2(q.getY(i), q.getX(i)) * 12); q.setXY(i, q.getX(i) * k, q.getY(i) * k); } }
      put(ring.rotateY(Math.PI / 2), m.disc, spin, -wide * 0.5 - 0.02);
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, o = put(new THREE.BoxGeometry(0.005, disc * 0.72, 0.012), m.disc, spin, -wide * 0.5 - 0.02, Math.cos(a) * disc * 0.36, Math.sin(a) * disc * 0.36); o.rotation.x = a; }
    } else put(new THREE.CylinderGeometry(disc, disc, 0.006, 24).rotateZ(Math.PI / 2), m.metal, spin, wide * 0.5 + 0.02);
    return { turn, spin, r, front };
  };
  // the person on it, whose helmet is made here with the bike's own paint
  const rider = (at, bars) => { const r = person(at, bars); body.add(r.root); helmet({ ...m, paint: lid }, put, r.head); return r.pose; };
  return { m, put, rod, box, beam, sheet, root, body, wheel, rider };
}

// A big step-through scooter: tall screen, wide front, low footboards, long seat in two steps
export function scooterModel() {
  const { m, put, rod, box, root, body, wheel, rider } = kit({
    // gaps between the panels, a grille under the lamps, a vent on each side and a stripe
    paint: `if(at.z>-.02){seam+=ln(at.y-(.655+.12*at.z),.0028)*step(at.z,.98);seam+=ln(at.z-.62-(at.y-.7)*.5,.0025)*step(.655+.12*at.z,at.y);seam+=ln(at.z-.3+(at.y-.5)*.35,.0025)*step(at.y,.655+.12*at.z);
float v=in_(at.z-(at.y-.6)*.6,.4,.58)*in_(at.y-.12*at.z,.55,.625);c=mix(c,vec3(.012)+.05*step(.55,fract((at.y-.12*at.z)*62.)),v);
c=mix(c,vec3(.7,.71,.7),in_(at.y-(.735+.09*at.z),.0,.012)*in_(at.z,.1,.6));}
else{seam+=ln(at.y-(.9+.28*(at.z+.6)),.0028)*step(at.z,-.44)*step(.06,ax);seam+=ln(at.z+.62+(at.y-.7)*.45,.0025)*step(at.y,.9+.28*(at.z+.6));seam+=ln(ax-.055-.12*max(0.,at.z+.95),.0028)*step(.55,at.y)*step(at.z,-.5);
c=mix(c,vec3(.01)+.045*step(.5,fract(at.y*52.)),in_(ax,-.1,.105-.5*(.66-at.y))*in_(at.y,.6,.675)*step(at.z,-.8));
c=mix(c,vec3(.02),(1.-smoothstep(1.,1.06,length(vec2(ax-.135-(at.y-.8)*.35,at.y-.8)/vec2(.118,.05))))*step(at.z,-.7));}`,
    dark: 'c*=.75+.5*step(.4,fract(at.z*40.))*step(at.y,.31)*step(.2,ax)+.25;',
    seat: 'seam+=ln(at.z-.43,.003)+ln(ax-.13,.0022)*(.55+.45*step(.4,fract(at.z*70.)));c*=1.-.35*ln(fract(at.z*9.)-.5,.03)*step(ax,.12)*step(.46,at.z);',
  });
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
    rod(V(s * 0.17, 0.93, 0.62), V(s * 0.15, 0.97, 1.02), 0.014, m.dark, body); // grab rail
    rod(V(s * 0.13, 0.29, 0.75), V(s * 0.16, 0.7, 0.62), 0.028, m.metal, body);  // two shocks
  }
  // screen, leaning back
  const screen = put(skin(range(0, 1, 0.1), t => { const w = 0.2 - 0.06 * t * t, h = 1.02 + t * 0.42; return [[w, h], [w * 0.6, h + 0.012], [0, h + 0.015]]; }, () => 'g', ['g']), [m.glass], body);
  screen.geometry.attributes.position.array.forEach((_, i, a) => { if (i % 3 === 2) { const t = a[i], x = a[i - 2]; a[i] = -0.78 + t * 0.24 + x * x * 2.2; } });
  screen.geometry.computeVertexNormals();
  // the lamp at the back: a wide wedge with a bright line, an indicator each side, a mudguard with the plate
  for (const s of [-1, 1]) {
    const l = put(new THREE.SphereGeometry(0.1, 14, 8).scale(1.05, 0.3, 0.5), m.rear, body, s * 0.085, 0.795, 1.035); l.rotation.set(0.25, s * 0.5, s * 0.2);
    put(new THREE.SphereGeometry(0.045, 10, 8).scale(1.1, 0.55, 0.8), m.amber, body, s * 0.17, 0.745, 0.985);
    for (const z of [0.62, 1.02]) rod(V(s * (z < 0.9 ? 0.17 : 0.15), z < 0.9 ? 0.93 : 0.97, z), V(s * 0.12, 0.86, z - 0.03), 0.012, m.dark, body);
    for (let i = 0; i < 6; i++) box(0.1, 0.008, 0.02, m.rubber, body, s * 0.25, 0.288, -0.4 + i * 0.075);
  }
  box(0.2, 0.012, 0.03, m.dark, body, 0, 0.755, 1.05, 0.2);
  box(0.13, 0.36, 0.014, m.dark, body, 0, 0.6, 1.0, -0.32);
  { const p = put(new THREE.PlaneGeometry(0.19, 0.145), numberPlate('square'), body, 0, 0.555, 1.064); p.rotation.x = 0.3; p.userData.keep = true; box(0.2, 0.155, 0.008, m.dark, body, 0, 0.555, 1.057, 0.3); }
  // a cooler and hoses behind the front wheel, a heat shield on the pipe
  box(0.26, 0.2, 0.03, m.dark, body, 0, 0.42, -0.47, 0.25);
  rod(V(0.262, 0.385, 0.5), V(0.29, 0.44, 0.85), 0.026, m.metal, body, 0.03);
  rod(V(0.2, 0.33, 0.35), V(0.25, 0.46, 1.0), 0.05, m.dark, body, 0.065);
  rod(V(0.25, 0.462, 1.0), V(0.252, 0.468, 1.03), 0.045, m.metal, body);
  box(0.12, 0.17, 0.62, m.dark, body, -0.14, 0.3, 0.5, -0.03);           // the engine that swings with the wheel
  const f = wheel(0.275, 0.12, -0.76, true), b = wheel(0.276, 0.14, 0.75, false);
  for (const s of [-1, 1]) rod(V(s * 0.09, 0, 0), V(s * 0.09, 0.42, 0.14), 0.02, m.metal, f.turn);
  put(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 20, 1, true, Math.PI * 0.45, Math.PI * 0.85).rotateZ(Math.PI / 2), m.paint, f.turn).rotation.x = 1.45;
  rod(V(-0.36, 0.79, 0.25), V(0.36, 0.79, 0.25), 0.016, m.dark, f.turn);
  for (const s of [-1, 1]) rod(V(s * 0.25, 0.79, 0.25), V(s * 0.38, 0.79, 0.28), 0.02, m.rubber, f.turn);
  const ride = rider({ hip: V(0, 0.935, 0.12), tip: 0.24, tuck: 0.4, slide: 0.07, grip: V(0.32, 0.79, 0.265), peg: V(0.24, 0.288, -0.24), knees: 0.35, elbows: 0.55, toe: 0, sweep: 0.15 }, f.turn);
  pack(root);
  return { root, body, wheels: [f, b], paint: m.paint, rear: m.rear, r: 0.276, bike: true, ride };
}

// carbon fibre: the weave is worked out from the place on the bike
function carbon() {
  const m = S({ color: '#ffffff', roughness: 0.45, metalness: 0.1, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <color_fragment>', `vec2 q=vec2(vAt.x+vAt.z,vAt.y+vAt.z*.35)*150.;
float w=mod(floor(q.x)+floor(q.y),4.)<2.?1.:0.;
w=mix(w,.5,clamp(max(fwidth(q.x),fwidth(q.y))-.4,0.,1.));
diffuseColor.rgb=mix(vec3(.02,.021,.024),vec3(.075,.077,.08),w);`);
  };
  return m;
}
// A light electric trail bike: a matt black angular frame round a big battery, long gold forks, a thin striped seat that
// rises to a pointed tail, wide bars and big wheels with knobbly tyres
export function dirtModel() {
  const { m, put, rod, box, beam, sheet, root, body, wheel, rider } = kit({ dirt: 0.4, seat: 'seam+=ln(ax-.075,.0018)*(.4+.6*step(.4,fract(at.z*90.)));' });
  const matt = S({ color: '#202124', roughness: 0.62, metalness: 0.35, side: THREE.DoubleSide }), black = S({ color: '#0d0e0f', roughness: 0.45, metalness: 0.3, side: THREE.DoubleSide }), weave = carbon(),
    white = S({ color: '#e6e5df', roughness: 0.7, side: THREE.DoubleSide }), blue = S({ color: '#1f46b4', roughness: 0.7 }), lime = S({ color: '#8fc21f', roughness: 0.4 });
  worn(matt, { dirt: 0.4, low: 0.75, grain: 0.3, size: 6 }); worn(black, { dirt: 0.2, low: 0.7, grain: 0.3, size: 6 }); worn(white, { dirt: 0.4, low: 1.3, grain: 0.15 });
  m.disc = S({ color: '#8f8a80', roughness: 0.35, metalness: 0.8, side: THREE.DoubleSide });
  m.gold.color.set('#8d6f35');
  m.seat.roughness = 0.5;
  const o = { spokes: 24, rim: black, spoke: m.metal, open: true, disc: 0.125 };
  const F = wheel(0.35, 0.085, -0.69, true, { ...o, knobs: 30 }), B = wheel(0.335, 0.105, 0.69, false, { ...o, knobs: 28 });
  const f = F.turn, L = (x, y, z) => V(x, y - 0.35, z + 0.69); // a place on the bike, seen from the front wheel, which turns
  for (const s of [-1, 1]) {
    // forks: black below, gold above, held by two clamps
    rod(L(s * 0.092, 0.33, -0.69), L(s * 0.092, 0.62, -0.553), 0.03, black, f, 0.027);
    rod(L(s * 0.092, 0.6, -0.562), L(s * 0.092, 1.08, -0.335), 0.0265, m.gold, f);
    rod(L(s * 0.092, 1.08, -0.335), L(s * 0.092, 1.095, -0.328), 0.029, m.metal, f);
    // main beams: from the head back over the battery, then down to the pivot
    beam(V(s * 0.06, 0.93, -0.33), V(s * 0.115, 0.79, -0.02), 0.04, 0.085, matt, body);
    beam(V(s * 0.115, 0.79, -0.02), V(s * 0.12, 0.4, 0.21), 0.04, 0.08, matt, body);
    // and the front one, down before the battery to the motor
    beam(V(s * 0.055, 0.86, -0.34), V(s * 0.1, 0.5, -0.15), 0.036, 0.075, matt, body);
    beam(V(s * 0.1, 0.5, -0.15), V(s * 0.105, 0.36, -0.02), 0.036, 0.075, matt, body);
    sheet([[[s * 0.135, 0.47, -0.13], [s * 0.135, 0.31, -0.01]], [[s * 0.14, 0.45, 0.05], [s * 0.14, 0.26, 0.06]], [[s * 0.135, 0.47, 0.2], [s * 0.135, 0.28, 0.2]]], matt, body);
    // under the seat
    beam(V(s * 0.1, 0.79, 0.02), V(s * 0.07, 0.87, 0.34), 0.022, 0.034, matt, body);
    beam(V(s * 0.1, 0.6, 0.11), V(s * 0.075, 0.83, 0.32), 0.02, 0.045, matt, body);
    // the arm to the back wheel: a flat triangle that is open in the middle
    beam(V(s * 0.105, 0.42, 0.2), V(s * 0.1, 0.49, 0.38), 0.03, 0.055, matt, body);
    beam(V(s * 0.1, 0.49, 0.38), V(s * 0.09, 0.345, 0.69), 0.028, 0.05, matt, body);
    beam(V(s * 0.105, 0.32, 0.21), V(s * 0.09, 0.335, 0.69), 0.026, 0.038, matt, body);
    beam(V(s * 0.1, 0.46, 0.36), V(s * 0.1, 0.33, 0.46), 0.02, 0.03, matt, body);
    box(0.12, 0.018, 0.065, m.metal, body, s * 0.2, 0.33, 0.24);
    // wide bars, with blue and white at the grips
    rod(L(s * 0.04, 1.14, -0.345), L(s * 0.2, 1.21, -0.32), 0.013, black, f);
    rod(L(s * 0.2, 1.21, -0.32), L(s * 0.41, 1.2, -0.25), 0.0115, black, f);
    rod(L(s * 0.29, 1.206, -0.29), L(s * 0.41, 1.2, -0.25), 0.018, m.rubber, f);
    for (let i = 0; i < 6; i++) rod(L(s * (0.255 + i * 0.012), 1.2075 - i * 0.0005, -0.302 + i * 0.004), L(s * (0.267 + i * 0.012), 1.207 - i * 0.0005, -0.298 + i * 0.004), 0.023, i % 2 ? white : blue, f);
    rod(L(s * 0.25, 1.2, -0.31), L(s * 0.39, 1.19, -0.36), 0.006, black, f);
  }
  for (const [y, z] of [[1.05, -0.35], [0.84, -0.45]]) box(0.25, 0.035, 0.075, matt, f, 0, y - 0.35, z + 0.69, 0.44);
  rod(V(0, 0.86, -0.4), V(0, 1.0, -0.335), 0.034, matt, body);
  // battery, with ribs, and the motor under it
  box(0.17, 0.36, 0.23, black, body, 0, 0.64, -0.055, -0.36);
  for (const x of [-0.088, 0.088]) for (let i = -2; i <= 2; i++) { const b = box(0.008, 0.33, 0.012, m.dark, body, x, 0, 0, -0.36); b.position.set(x, 0.64 - i * 0.045 * -0.352, -0.055 + i * 0.045 * 0.936); }
  put(new THREE.CylinderGeometry(0.1, 0.1, 0.25, 24).rotateZ(Math.PI / 2), black, body, 0, 0.36, 0.09);
  put(new THREE.CylinderGeometry(0.045, 0.045, 0.262, 18).rotateZ(Math.PI / 2), m.dark, body, 0, 0.36, 0.09);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; put(new THREE.BoxGeometry(0.27, 0.008, 0.016), lime, body, 0, 0.36 + Math.cos(a) * 0.052, 0.09 + Math.sin(a) * 0.052).rotation.x = a; }
  // the cover over the battery
  sheet([[-0.27, 0.895, 0.05], [-0.2, 0.93, 0.085], [-0.05, 0.915, 0.095], [0.02, 0.885, 0.09], [0.07, 0.81, 0.08]].map(([z, y, w]) => [[-w - 0.015, y - 0.075, z], [-w, y - 0.02, z], [-w * 0.6, y, z], [w * 0.6, y, z], [w, y - 0.02, z], [w + 0.015, y - 0.075, z]]), weave, body);
  // the plate before the bars, folded down its middle, and a long pointed mudguard
  const plate = [[1.13, -0.43, 0.075], [1.05, -0.47, 0.095], [0.93, -0.525, 0.085], [0.86, -0.55, 0.055]];
  sheet(plate.map(([y, z, w]) => [[-w, y, z + 0.05], [-w * 0.6, y, z + 0.004], [0, y, z - 0.012], [w * 0.6, y, z + 0.004], [w, y, z + 0.05]].map(([x, y, z]) => L(x, y, z).toArray())), weave, f);
  const guard = [[-1.02, 0.845, 0.012], [-0.96, 0.862, 0.045], [-0.85, 0.88, 0.066], [-0.7, 0.88, 0.072], [-0.56, 0.86, 0.07], [-0.42, 0.825, 0.06]];
  sheet(guard.map(([z, y, w]) => [[-w, y - 0.03, z], [-w * 0.7, y, z], [0, y + 0.014, z], [w * 0.7, y, z], [w, y - 0.03, z]].map(p => L(...p).toArray())), weave, f);
  // seat: one thin line, rising to the back, with five white bands
  const top = curve([[0.02, 0.86], [0.08, 0.905], [0.2, 0.905], [0.36, 0.945], [0.54, 0.985], [0.6, 0.975]]), thick = curve([[0.02, 0.05], [0.14, 0.12], [0.3, 0.1], [0.6, 0.045]]), wide = curve([[0.02, 0.07], [0.12, 0.11], [0.35, 0.115], [0.6, 0.06]]);
  put(skin(range(0.02, 0.6, 0.0145), z => { const w = wide(z), t = top(z), l = t - thick(z); return [[w * 0.75, l], [w, l + (t - l) * 0.5], [w * 0.9, t - 0.012], [w * 0.55, t], [0, t + 0.004]]; }, (z, j) => (j >= 2 && z > 0.2 && z < 0.53 && ((z - 0.2) % 0.0725) < 0.036 ? 'w' : 's'), ['s', 'w']), [m.seat, white], body);
  sheet([[0.56, 0.955, 0.055], [0.66, 0.985, 0.03], [0.76, 1.01, 0.006]].map(([z, y, w]) => [[-w, y - 0.012, z], [0, y + 0.008, z], [w, y - 0.012, z]]), black, body);
  // lamp and plate under the tail, cables from the bars, a brake lever by the right foot
  box(0.07, 0.022, 0.012, m.rear, body, 0, 0.968, 0.66, -0.3);
  box(0.07, 0.11, 0.008, black, body, 0, 0.915, 0.67, -0.3);
  { const p = put(new THREE.PlaneGeometry(0.15, 0.115), numberPlate('square'), body, 0, 0.83, 0.71); p.rotation.x = 0.15; p.userData.keep = true; box(0.16, 0.125, 0.006, black, body, 0, 0.83, 0.704, 0.15); }
  for (const s of [-1, 1]) { put(new THREE.SphereGeometry(0.018, 8, 6), m.amber, body, s * 0.085, 0.9, 0.66); rod(V(0, 0.9, 0.655), V(s * 0.085, 0.9, 0.66), 0.005, black, body); }
  for (const [a, b, c, d] of [[-0.22, 1.2, -0.36, 0.02], [0.2, 1.2, -0.36, -0.02], [0.05, 1.18, -0.38, 0.035]]) {
    const path = new THREE.CatmullRomCurve3([L(a, b, -0.31), L(a * 0.7, b - 0.03, c - 0.07), L(d * 2, 1.0, -0.42), L(d, 0.86, -0.37)]);
    put(new THREE.TubeGeometry(path, 14, 0.005, 5), black, f);
  }
  rod(V(0.15, 0.34, 0.16), V(0.2, 0.345, 0.02), 0.007, m.metal, body);
  for (const [x, y, z] of [[0.142, 0.73, -0.01], [0.142, 0.44, 0.19], [0.13, 0.52, -0.13], [0.13, 0.4, -0.03]]) for (const s of [-1, 1]) put(new THREE.CylinderGeometry(0.013, 0.013, 0.012, 6).rotateZ(Math.PI / 2), m.metal, body, s * x, y, z);
  // shock with its spring
  rod(V(0, 0.75, 0.1), V(0, 0.46, 0.29), 0.018, m.gold, body);
  for (let i = 0; i < 7; i++) { const t = 0.3 + i * 0.09, c = put(new THREE.TorusGeometry(0.036, 0.007, 6, 14), black, body, 0, 0.75 - 0.29 * t, 0.1 + 0.19 * t); c.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, -0.29, 0.19).normalize()); }
  // chain, on the right
  for (const y of [0.045, -0.045]) rod(V(0.075, 0.36 + y, 0.12), V(0.075, 0.335 + y * 1.6, 0.69), 0.007, m.dark, body);
  put(new THREE.CylinderGeometry(0.085, 0.085, 0.006, 24).rotateZ(Math.PI / 2), m.dark, B.spin, 0.075);
  for (const [to, x, y, z] of [[f, -0.085, 0.02, 0.12], [body, -0.09, 0.42, 0.62]]) { box(0.035, 0.06, 0.05, m.dark, to, x, y, z); for (const d of [-0.012, 0.014]) put(new THREE.SphereGeometry(0.011, 8, 6), lime, to, x - 0.018, y + d, z); }
  const ride = rider({ hip: V(0, 0.985, 0.3), tip: 0.42, tuck: 0.4, slide: 0.16, grip: L(0.35, 1.203, -0.272), peg: V(0.215, 0.342, 0.22), knees: 0.42, elbows: 1.5, toe: 0.12, sweep: 0.35 }, f);
  pack(root);
  return { root, body, wheels: [F, B], paint: m.paint, rear: m.rear, r: 0.342, bike: true, ride };
}
