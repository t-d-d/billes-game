// The soft dark patch under whatever stands on the road. The sun's shadow alone leaves cars looking as if they float.
import * as THREE from 'three';

export class Blots {
  constructor(scene, max = 240) {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      vertexShader: 'varying vec2 at; varying float far; void main() { at = position.xz * 2.; vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.); far = -p.z; gl_Position = projectionMatrix * p; }',
      // full under the middle, gone at the rim
      fragmentShader: 'varying vec2 at; varying float far; void main() { vec2 e = 1. - smoothstep(vec2(.45), vec2(1.), abs(at)); gl_FragColor = vec4(.01, .012, .016, e.x * e.y * .82 * exp(-far * .006)); }',
    });
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, max);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.max = max;
    this.o = new THREE.Object3D();
    this.o.rotation.order = 'YXZ';
    scene.add(this.mesh);
  }
  start() { this.mesh.count = 0; }
  put(x, y, z, h, nose, wide, long) {
    if (this.mesh.count >= this.max) return;
    this.o.position.set(x, y, z);
    this.o.rotation.set(nose, -h, 0);
    this.o.scale.set(wide, 1, long);
    this.o.updateMatrix();
    this.mesh.setMatrixAt(this.mesh.count++, this.o.matrix);
  }
  end() { this.mesh.instanceMatrix.needsUpdate = true; }
}
