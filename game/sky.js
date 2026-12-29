// Late afternoon light: the sky with its clouds is painted once into a box, which is also what shiny things reflect.
import * as THREE from 'three';
import { thin } from './lean.js';

export const SUN = new THREE.Vector3(-0.62, 0.52, 0.6).normalize(); // south-west, over the sea
export const HAZE = new THREE.Color('#b4d6f0').multiplyScalar(1.55); // brighter than white paper, as a real sky is

export function sky(renderer, scene) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    uniforms: { sun: { value: SUN }, haze: { value: HAZE }, mirror: { value: 0 } },
    vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 sun, haze; uniform float mirror;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 6; i++) { s += a * n(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
void main() {
  vec3 v = normalize(d); float y = max(v.y, 0.), s = max(dot(v, sun), 0.);
  vec3 c = mix(haze, vec3(.07, .33, 1.05), 1. - exp(-y * 3.));
  c += vec3(1., .72, .42) * (pow(s, 6.) * .1 + pow(s, 60.) * .5);
  if (v.y > .015) {
    vec2 p = v.xz / (v.y + .12) * 1.15 + 3.;
    float k = fbm(p), l = fbm(p + sun.xz * .22), a = smoothstep(.47, .8, k) * smoothstep(.015, .16, v.y);
    vec3 w = mix(vec3(.85, .95, 1.1), vec3(2.7, 2.65, 2.55), clamp(.55 + (k - l) * 3.2, 0., 1.)) + vec3(1., .8, .5) * pow(s, 10.) * .35;
    c = mix(c, w, a * .9);
  }
  c += vec3(1., .9, .7) * smoothstep(.9994, .9998, s) * 25.;
  // what shiny things reflect: a dark street below, and a broken line of buildings round the edge of the sky
  if (mirror > .5) {
    float a = atan(v.x, v.z), roofs = .07 + .16 * n(vec2(a * 5., 1.)) + .06 * step(.5, n(vec2(a * 19., 4.)));
    c = mix(c, vec3(.34, .33, .32) * (.6 + .6 * n(vec2(a * 14., v.y * 30.))), smoothstep(.012, -.012, v.y - roofs));
    c = mix(c, vec3(.085, .088, .092), smoothstep(.01, -.05, v.y));
  }
  gl_FragColor = vec4(c, 1.);
}`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), mat), one = new THREE.Scene();
  one.add(dome);
  const box = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  new THREE.CubeCamera(1, 100, box).update(renderer, one);
  scene.background = box.texture;
  const pm = new THREE.PMREMGenerator(renderer);
  mat.uniforms.mirror.value = 1;
  const low = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  new THREE.CubeCamera(1, 100, low).update(renderer, one);
  scene.environment = pm.fromCubemap(low.texture).texture;
  scene.environmentIntensity = 0.65;
  low.dispose();
  pm.dispose();
}

// the sea: one sheet, with small waves that move
export function sea(scene) {
  const n = 256, d = new Uint8Array(n * n * 4), H = (x, y) => { let s = 0; for (const [a, b, p, k] of [[3, 1, 0, 1], [-2, 4, 1, 0.8], [5, 5, 2, 0.5], [9, -4, 3, 0.35], [-7, 11, 4, 0.3], [17, 6, 5, 0.2], [-13, 19, 1, 0.16], [29, -23, 2, 0.1]]) s += k * Math.sin(((a * x + b * y) / n) * 6.2832 + p + Math.sin((y / n) * 6.2832 + p)); return s; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const a = (H(x - 1, y) - H(x + 1, y)) * 2.2, b = (H(x, y - 1) - H(x, y + 1)) * 2.2, l = Math.hypot(a, b, 1);
    d.set([128 + (127 * a) / l, 128 + (127 * b) / l, 128 + 127 / l, 255], (y * n + x) * 4);
  }
  const t = thin(new THREE.DataTexture(d, n, n));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.repeat.set(270, 270);
  t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#31504f', roughness: 0.22, metalness: 0, normalMap: t, normalScale: new THREE.Vector2(0.3, 0.3) }));
  m.receiveShadow = false;
  scene.add(m);
  return s => t.offset.set(s * 0.012, s * 0.02);
}
