// What is underfoot: asphalt, paint, kerbs, paving and grass. All worked out for each dot on the screen from one small
// picture of grit, so it stays sharp close up and costs nothing to download.
import * as THREE from 'three';

// red: small stones, lit from one side. green: soft blotches. blue: cracks. alpha: fine speckle
function grit(n = 512) {
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, W = v => v & (n - 1);
  // soft noise that joins up at the edges
  const soft = (cells, seed) => {
    const g = new Float32Array(cells * cells);
    s = seed;
    for (let i = 0; i < g.length; i++) g[i] = rnd();
    const o = new Float32Array(n * n), f = cells / n;
    for (let y = 0; y < n; y++) {
      const v = y * f, j = v | 0, q = v - j, b = q * q * (3 - 2 * q), r0 = j * cells, r1 = ((j + 1) % cells) * cells;
      for (let x = 0; x < n; x++) {
        const u = x * f, i = u | 0, p = u - i, a = p * p * (3 - 2 * p), i1 = (i + 1) % cells;
        o[y * n + x] = (g[r0 + i] * (1 - a) + g[r0 + i1] * a) * (1 - b) + (g[r1 + i] * (1 - a) + g[r1 + i1] * a) * b;
      }
    }
    return o;
  };
  const stones = new Float32Array(n * n), a = soft(256, 3), b = soft(128, 5), c = [4, 8, 16, 32, 64].map((k, i) => soft(k, 7 + i)), crack = new Float32Array(n * n), d = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) stones[i] = a[i] * 0.65 + b[i] * 0.35;
  // cracks wander about and fork
  s = 77;
  for (let k = 0; k < 9; k++) {
    let x = rnd() * n, y = rnd() * n, h = rnd() * 6.28;
    for (let i = 0; i < 260; i++) {
      h += (rnd() - 0.5) * 0.9;
      x += Math.cos(h); y += Math.sin(h);
      crack[W(y | 0) * n + W(x | 0)] = 1;
      if (i > 60) crack[W(y | 0) * n + W((x | 0) + 1)] = Math.max(crack[W(y | 0) * n + W((x | 0) + 1)], 0.5);
    }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, lit = stones[i] - stones[W(y + 1) * n + W(x - 1)], blot = c[0][i] * 0.36 + c[1][i] * 0.27 + c[2][i] * 0.18 + c[3][i] * 0.12 + c[4][i] * 0.07;
    d[i * 4] = Math.max(0, Math.min(255, 128 + lit * 190 + (stones[i] - 0.5) * 120));
    d[i * 4 + 1] = Math.max(0, Math.min(255, 128 + (blot - 0.5) * 420));
    d[i * 4 + 2] = crack[i] * 255;
    d[i * 4 + 3] = rnd() * 255;
  }
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
export const GRIT = grit();

// sorts of surface, for the road mesh. The other numbers of a tag: how far from the middle of the road in eighths of a
// metre (128 is the middle), half the road's width in eighths, and paving stones along
export const TAR = 0, LANES = 1, EDGED = 2, PAINT = 3, SLABS = 4, APRON = 5, PLAIN = 6, PATH = 7;

export function roadMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: GRIT });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cell; varying vec4 vCell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvCell = cell;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec4 vCell;
float luck(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// a line of this width round zero, never thinner than a dot: far away it fades instead of flickering
float line(float x, float w) { float f = fwidth(x) + 1e-5; return clamp((w * .5 - abs(x)) / f + .5, 0., 1.) * min(1., w / f); }`)
      .replace('#include <map_fragment>', `
vec2 w = vMapUv * 6.;
vec4 near1 = texture2D(map, w / 2.3), wide = texture2D(map, w / 19.), vast = texture2D(map, w.yx / 83.);
float k = floor(vCell.x + .5), lat = (vCell.y - 128.) / 8., mid = vCell.z / 8., al = abs(lat);
float blot = wide.g * .6 + vast.g * .4;
vec3 tar = vec3(.155, .158, .163) * (.5 + near1.r) * (.72 + blot * .56);
tar *= 1. - .26 * wide.b * smoothstep(.5, .75, vast.g);
vec3 c = vColor;`)
      .replace('#include <color_fragment>', `
if (k < 2.5) {
  c = tar;
  if (k > .5) {
    // where wheels run it is worn smooth and paler, with a dark drip of oil between, and dirt gathers at the edge
    float t = abs(al - mid * .5), d = mid - al;
    c *= 1. + .13 * exp(-pow((t - .8) / .3, 2.)) - .13 * exp(-pow(t / .34, 2.)) * (.4 + blot);
    c *= 1. - .34 * smoothstep(.5, .0, d);
    if (k > 1.5) c = mix(c, vec3(.52, .36, .07) * (.7 + .5 * near1.r), (line(d - .3, .09) + line(d - .52, .09)) * smoothstep(.12, .5, near1.r * .55 + wide.g * .5) * .85);
  }
} else if (k < 3.5) {
  c = mix(tar, vColor * (.75 + .4 * near1.r), smoothstep(.16, .52, near1.r * .5 + wide.g * .55) * .88);
} else if (k < 6.5) {
  float d = k < 4.5 ? al - mid : al, e = d - .16;
  c = vColor * (.8 + .4 * near1.r) * (.74 + blot * .5);
  if (k < 5.5) {
    float row = floor(e / .6), a = vCell.w + .5 * mod(row, 2.), g = max(line(fract(e / .6 + .5) - .5, .03), line(fract(a + .5) - .5, .025));
    if (k < 4.5 && d < .17) {
      // the kerb: long pale stones, and the shadow line under them
      c = vec3(.4, .39, .37) * (.75 + .5 * near1.r) * (.85 + .3 * blot) * (1. - .5 * line(fract(vCell.w / 1.5 + .5) - .5, .03));
      c *= 1. - .6 * smoothstep(.05, .0, d) - .35 * smoothstep(.13, .17, d);
    } else c *= (.88 + .24 * luck(vec2(row, floor(a) + floor(w.x / 7.)))) * (1. - .45 * g);
  }
} else c = vColor * (.7 + .6 * near1.r) * (.75 + blot * .5);
diffuseColor.rgb = c * (k > 4.5 && k < 5.5 ? max(vColor.r, .0) / .36 : 1.);`);
  };
  return m;
}

export function groundMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: GRIT, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 });
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader
      .replace('#include <map_fragment>', `
vec2 w = vMapUv * 8.;
vec4 near1 = texture2D(map, w / 1.7), wide = texture2D(map, w / 13.), vast = texture2D(map, w.yx / 71.);
float green = smoothstep(.0, .06, vColor.g - vColor.r * .96), blot = wide.g * .55 + vast.g * .45;`)
      .replace('#include <color_fragment>', `
vec3 c = vColor * mix(.75 + .5 * near1.r, .2 + 1.5 * near1.r * (.5 + near1.a), green) * (.62 + blot * .72);
// grass: dry in places, lush in others
c *= mix(vec3(1.), mix(vec3(1.42, 1.14, .95), vec3(.86, .92, .82), smoothstep(.3, .7, blot)), green);
diffuseColor.rgb = c;`);
  };
  return m;
}

// everything with a plain colour: garden walls, ledges, chimneys, flat roofs, and hedges, which are rougher
export function solidMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    s.uniforms.grit = { value: GRIT };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 at = (modelMatrix * vec4(position, 1.)).xyz; vOn = abs(normal.y) > .6 ? at.xz : vec2(at.x + at.z, at.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vOn; uniform sampler2D grit;').replace('#include <color_fragment>', `#include <color_fragment>
float leafy = smoothstep(.0, .05, vColor.g - max(vColor.r, vColor.b) * 1.04) * step(vColor.g, .3);
vec4 g1 = texture2D(grit, vOn * mix(.55, .8, leafy)), g2 = texture2D(grit, vOn * .07);
diffuseColor.rgb *= mix(.78 + .44 * g1.r, .1 + 1.8 * g1.r * g1.r * 1.6, leafy) * (.8 + .4 * g2.g);`);
  };
  return m;
}
