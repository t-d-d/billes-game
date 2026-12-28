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
      g.setAttribute('zone', new THREE.BufferAttribute(zone, 1)); // 0 skin, 1 top, 2 legs, 3 shoes, 4 hair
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
