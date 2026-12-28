// The bicycles of the people who ride on the cycle paths: one simple shape for all of them, in many colours
import * as THREE from 'three';

// where a rider touches it, in metres: the middle of the pedals, how far they go round, the hips and the hands. Forward is -z
export const PEDAL = [0.29, 0], CRANK = 0.17, HIP = [0.99, 0.2], GRIP = [1.03, -0.46];
const PAINTS = ['#a8322c', '#2f5f8f', '#e0ddd4', '#2c6b4c', '#3a3d42', '#c98a2b', '#6b4f8a', '#4f9aa3'];

export function bicycles(scene, many) {
  const pos = [], nor = [], tint = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const add = (g, m, c) => {
    const n = g.toNonIndexed().applyMatrix4(m);
    pos.push(...n.attributes.position.array), nor.push(...n.attributes.normal.array);
    for (let i = 0; i < n.attributes.position.count; i++) tint.push(...c);
  };
  // the paint is white here, and each bicycle colours its own
  const PAINT = [1, 1, 1], BLACK = [0.035, 0.035, 0.04], METAL = [0.42, 0.42, 0.44];
  const tube = (a, b, r, c, n = 6) => { const d = b.clone().sub(a), l = d.length(); add(new THREE.CylinderGeometry(r, r, l, n, 1), M.compose(a.clone().add(b).multiplyScalar(0.5), q.setFromUnitVectors(up, d.normalize()), V(1, 1, 1)), c); };
  const back = V(0, 0.34, 0.5), front = V(0, 0.34, -0.56), mid = V(0, ...PEDAL), seat = V(0, 0.82, 0.17), head = V(0, 0.84, -0.38), low = V(0, 0.68, -0.42), top = V(0, 0.98, -0.35);
  for (const w of [back, front]) {
    add(new THREE.TorusGeometry(0.325, 0.02, 5, 22), M.compose(w, q.setFromAxisAngle(up, Math.PI / 2), V(1, 1, 1)), BLACK);
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 6, y = Math.cos(a) * 0.315, z = Math.sin(a) * 0.315; tube(w.clone().add(V(0, y, z)), w.clone().add(V(0, -y, -z)), 0.0025, METAL, 3); }
  }
  for (const [a, b, r] of [[mid, seat, 0.017], [seat, head, 0.016], [mid, low, 0.02], [head, low, 0.021]]) tube(a, b, r, PAINT);
  for (const x of [-0.05, 0.05]) for (const [a, b] of [[mid, back], [seat, back], [low, front]]) tube(a.clone().setX(x * 0.4), b.clone().setX(x), 0.01, PAINT, 5);
  tube(seat, V(0, 0.9, 0.2), 0.013, METAL);
  tube(head, top, 0.014, METAL);
  tube(top, V(0, 1.0, GRIP[1] + 0.03), 0.014, METAL);
  tube(V(-0.29, ...GRIP), V(0.29, ...GRIP), 0.012, BLACK);
  add(new THREE.SphereGeometry(1, 8, 5), M.compose(V(0, 0.915, 0.22), q.identity(), V(0.075, 0.03, 0.14)), BLACK);
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 12), M.compose(mid.clone().setX(0.05), q.setFromAxisAngle(V(0, 0, 1), Math.PI / 2), V(1, 1, 1)), METAL);
  const g = new THREE.BufferGeometry();
  for (const [k, a] of [['position', pos], ['normal', nor], ['color', tint]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
  const mesh = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), many), c = new THREE.Color();
  mesh.setColorAt(0, c);
  mesh.count = 0;
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
  return {
    start() { mesh.count = 0; },
    put(matrix, look) { if (mesh.count >= many) return; mesh.setMatrixAt(mesh.count, matrix); mesh.setColorAt(mesh.count++, c.set(PAINTS[Math.floor(look * 997) % PAINTS.length])); },
    done() { if (mesh.count) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; },
  };
}
