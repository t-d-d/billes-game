// Reads the bodies that tools/people.py made: corners, the picture they wear, and how each corner follows the bones
import * as THREE from 'three';

const T = { u2: Uint16Array, i1: Int8Array, u1: Uint8Array };
export async function folk(name) {
  const b = await (await fetch(import.meta.resolve(`data/${name}.bin`))).arrayBuffer(), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const list = ([at, many, kind]) => new T[kind](b, 4 + n + at, many);
  for (const p of head.people)
    p.levels = p.levels.map(l => {
      const g = new THREE.BufferGeometry(), q = list(l.p), nz = list(l.nz), at = new Float32Array(q.length), zone = new Float32Array(l.n);
      for (let i = 0; i < q.length; i++) at[i] = l.lo[i % 3] + (q[i] / 65535) * (l.hi[i % 3] - l.lo[i % 3]);
      for (let i = 0; i < l.n; i++) zone[i] = nz[i * 4 + 3];
      g.setAttribute('position', new THREE.BufferAttribute(at, 3));
      const nn = new THREE.InterleavedBuffer(nz, 4);
      g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nn, 3, 0, true));
      g.setAttribute('zone', new THREE.BufferAttribute(zone, 1)); // 0 skin, 1 top, 2 legs, 3 shoes, 4 hair, 5 to 9 short hair, further out each time
      g.setAttribute('uv', new THREE.BufferAttribute(list(l.uv), 2, true));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(list(l.j), 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(list(l.w), 4, true));
      g.setIndex(new THREE.BufferAttribute(list(l.i), 1));
      return g;
    });
  return head;
}
export function picture(name, colour = true) {
  const t = new THREE.TextureLoader().load(import.meta.resolve(`data/people/${name}.webp`));
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
// Skin and hair are not lit like cloth. Light goes a little way round a face and comes out red, and hair has a band of shine
// across the way it falls. In the picture the see-through channel says where hair grows on the skin (`grown`, 0 to 1).
const LIT = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );';
export function living(f) {
  const own = THREE.ShaderChunk.lights_lambert_pars_fragment.replace(LIT, `float facing=dot(geometryNormal,directLight.direction),dotNL=saturate(facing);
if(vZone<.5)reflectedLight.directDiffuse+=(saturate((facing+.35)/1.35)-dotNL)*directLight.color*BRDF_Lambert(material.diffuseColor)*vec3(1.,.55,.42);
else if(vZone>3.5){
vec3 down=(viewMatrix*vec4(0.,-1.,0.,0.)).xyz,along=normalize(down-geometryNormal*dot(down,geometryNormal)+vec3(1e-4)),mid=normalize(directLight.direction+geometryViewDir);
float a=dot(along,mid)+(material.diffuseColor.g-.1)*.25,b=a-.12;
reflectedLight.directDiffuse+=directLight.color*saturate(facing+.25)*shine*(.035*pow(1.-min(1.,a*a),60.)+(material.diffuseColor*.35+.006)*pow(1.-min(1.,b*b),14.));}`);
  return f
    .replace('#include <common>', '#include <common>\nvarying float vZone;uniform float shine;')
    .replace('#include <lights_lambert_pars_fragment>', own)
    .replace('#include <map_fragment>', '#include <map_fragment>\nfloat grown=0.;if(vZone<.5){grown=clamp((1.-diffuseColor.a)*2.125,0.,1.);diffuseColor.a=1.;}\n/*dye*/');
}
// the soft edges of hair must not make holes in the picture that the page behind would show through
export const EDGE = { alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
