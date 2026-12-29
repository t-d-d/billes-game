// What is underfoot: asphalt, paint, kerbs, paving and grass. All worked out for each dot on the screen from one small
// picture of grit, so it stays sharp close up and costs nothing to download.
import { thin } from './lean.js';
import * as THREE from 'three';
import { col, paint } from './paint.js';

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
  const t = thin(new THREE.DataTexture(d, n, n));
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
export const TAR = 0, LANES = 1, EDGED = 2, PAINT = 3, SLABS = 4, APRON = 5, PLAIN = 6, PATH = 7, DRAIN = 8, COVER = 9, BIKE = 10, APART = 11, CYCLE = 12, RING = 13, SHARED = 14, RAILWAY = 15, BRICKS = 16; // along a railway the last number is in metres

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
vec4 near1 = texture2D(map, w / 3.1), wide = texture2D(map, w / 19.), vast = texture2D(map, w.yx / 83.);
float k = floor(vCell.x + .5), lat = (vCell.y - 128.) / 8., mid = vCell.z / 8., al = abs(lat);
float blot = wide.g * .6 + vast.g * .4;
// strong grain, pale chips of stone, blotches, and long streaks the way the traffic goes
float streak = texture2D(map, vec2(lat * .06 + mid * .37, (w.x + w.y) * .006)).g;
#ifdef LIGHT
vec3 tar = vec3(.118, .116, .112) * (.02 + 2. * near1.r) * (.62 + blot * .5 + smoothstep(.2, .8, streak) * .5);
tar *= 1. - .5 * wide.b * smoothstep(.42, .62, vast.g);
#else
// coarse stones of different greys pressed into the tar, each lit from one side
vec4 chip = texture2D(map, w.yx / 1.9 + .37);
float stone = smoothstep(.52, .8, chip.r * .6 + near1.r * .5);
vec3 tar = mix(vec3(.075, .076, .077), vec3(.4, .385, .36), stone * (.45 + .75 * chip.g)) * (.35 + 1.3 * near1.r) * (.62 + blot * .6 + smoothstep(.2, .8, streak) * .55);
tar += vec3(.17, .165, .15) * smoothstep(.74, .9, chip.r) * smoothstep(.4, .62, near1.g);
// mended places: a darker square of newer tar with a sealed edge, here and there
vec2 plot = vec2(vMapUv.x * 6. / 7., vMapUv.y * 6. / 5.), in_ = fract(plot), who = floor(plot);
float has = step(.86, luck(who)), edge = min(min(in_.x - .12, .8 - in_.x) * 7., min(in_.y - .2, .75 - in_.y) * 5.);
if (k < 2.5) {
  tar *= 1. - has * .3 * smoothstep(-.02, .03, edge);
  tar *= 1. - has * .55 * line(edge, .07);
}
// cracks, and the black bands they are filled with
tar *= 1. - .62 * wide.b * smoothstep(.42, .62, vast.g);
vec4 band = texture2D(map, w.yx / 41. + .2);
tar *= 1. - .5 * band.b * smoothstep(.48, .66, vast.g);
#endif
vec3 c = vColor;`)
      .replace('#include <color_fragment>', `
if (k < 2.5) {
  c = tar;
  if (k > .5) {
    // where wheels run it is worn smooth and paler, with a dark drip of oil between, and dirt gathers at the edge
    float t = abs(al - mid * .5), d = mid - al;
    c *= 1. + .13 * exp(-pow((t - .8) / .3, 2.)) - .22 * exp(-pow(t / .34, 2.)) * (.4 + blot);
    c *= 1. - .3 * smoothstep(.6, .0, d) - .4 * smoothstep(.12, .0, d);
    if (k > 1.5) c = mix(c, (vColor.r > vColor.b * 3. ? vec3(.55, .05, .06) : vec3(.52, .36, .07)) * (.7 + .5 * near1.r), (line(d - .3, .09) + line(d - .52, .09)) * smoothstep(.12, .5, near1.r * .55 + wide.g * .5) * .85);
  }
} else if (k < 3.5) {
  c = mix(tar, vColor * (.75 + .4 * near1.r), smoothstep(.16, .52, near1.r * .5 + wide.g * .55) * .88);
} else if (k < 6.5) {
  float d = k < 4.5 ? al - mid : al, e = d - .16;
  c = vColor * (.45 + 1.1 * near1.r) * (.42 + blot * .8);
  if (k < 5.5) {
    float row = floor(e / .6), a = vCell.w + .5 * mod(row, 2.), g = max(line(fract(e / .6 + .5) - .5, .03), line(fract(a + .5) - .5, .025));
    if (k < 4.5 && d < .17) {
      // the kerb: long pale stones, and the shadow line under them
      c = vec3(.43, .42, .39) * (.55 + .9 * near1.r) * (.8 + .4 * blot) * (1. - .5 * line(fract(vCell.w / 1.5 + .5) - .5, .03));
      c *= 1. - .78 * smoothstep(.065, .03, d) - .4 * smoothstep(.13, .17, d);
    } else c *= (.76 + .48 * luck(vec2(row, floor(a) + floor(w.x / 7.)))) * mix(vec3(1.), mix(vec3(.3), vec3(.3, .42, .18), smoothstep(.45, .7, vast.g)), g);
  }
} else if (k < 7.5) c = vColor * (.45 + 1.1 * near1.r) * (.55 + blot * .7);
else if (k < 8.5) c = vec3(.045) * (.5 + near1.r) * (.25 + 1.6 * step(.45, fract(vCell.w * 7.))) * step(.02, abs(lat));
else if (k > 15.5) {
  // bricks laid flat, in rows a little askew to the map as the streets are. From far away they run together
  vec2 b = vec2(w.x * .92 + w.y * .39, w.y * .92 - w.x * .39) / vec2(.25, .125);
  float row = floor(b.y), a = b.x + .5 * mod(row, 2.), far = smoothstep(.35, 1.1, fwidth(b.y) + fwidth(b.x) * .5), one = luck(vec2(floor(a), row));
  float g = max(line(fract(b.y + .5) - .5, .13), line(fract(a + .5) - .5, .065)) * (1. - far);
  c = vColor * (.5 + near1.r) * (.5 + blot * .75) * mix(.72 + .56 * one, 1., far);
  c = mix(c, c * mix(vec3(1.), vec3(.62, .66, .78), step(.86, one)), 1. - far) * (1. - .5 * g) * (1. - .08 * far);
}
else if (k > 14.5) {
  // a railway: grey stones with rust on them, a sleeper every 0.65 m, and a dirty line down the middle. From far away the sleepers fade
  float a = vCell.w / .65, f = fwidth(a), s = clamp((.2 - abs(fract(a) - .5)) / max(f, .02) + .5, 0., 1.);
  s = mix(s, .4, smoothstep(.3, 1., f)) * smoothstep(1.3, 1.24, al);
  vec3 stones = vec3(.3, .27, .235) * (.15 + 1.75 * near1.r) * (.6 + blot * .75);
  c = mix(stones, vec3(.36, .34, .31) * (.6 + .7 * near1.r) * (.8 + .4 * luck(vec2(floor(a), 3.))), s * .85);
  c *= 1. - .35 * exp(-pow(lat / .3, 2.)) * (.5 + blot) - .3 * exp(-pow((al - .75) / .16, 2.));
} else if (k > 12.5) {
  // one wide path for bicycles and people: tarmac with a single white line down the middle
  c = mix(mix(tar * 1.9 + .035, vec3(.155, .155, .16) * (.7 + .6 * wide.r), .72), vec3(.56, .55, .52) * (.75 + .5 * near1.r), (k > 13.5 ? 0. : 1.) * line(lat - .25, .11) * smoothstep(.1, .45, near1.r * .5 + wide.g * .55) * .95);
  c *= 1. - .4 * smoothstep(.35, .0, mid - al);
} else if (k > 9.5) {
  // where bicycles go: finer, smoother tar, with white lines. Beside a road: a line next to the cars, or two with slanting bars
  // between them where they are kept apart. On its own: a line at each edge and a broken one down the middle
  float along = (w.x + w.y) * .7, e = al - mid;
  c = vec3(.135, .125, .118) * (.45 + 1.1 * near1.r) * (.6 + blot * .75);
  float white = k > 11.5 ? max(line(al - mid + .12, .08), line(lat, .08) * step(.5, fract(vCell.w * .25)))
    : k > 10.5 ? max(max(line(e - .06, .11), line(e - .55, .11)), step(.06, e) * step(e, .55) * step(.72, fract(vCell.w * .75 + e * 1.2))) : line(e - .08, .15);
  c = mix(c, vec3(.62, .61, .57) * (.7 + .5 * near1.r), white * smoothstep(.1, .45, near1.r * .5 + wide.g * .55) * .92);
  if (k < 11.5) c *= 1. - .35 * smoothstep(.25, .0, (k > 10.5 ? 2.1 : 1.6) - e);
} else {
  // a round iron cover in its ring
  float r = length(vec2(lat, vCell.w));
  if (r > .36) discard;
  c = vec3(.075, .07, .066) * (.5 + near1.r) * (1. - .6 * line(r - .3, .03)) * (r < .28 ? .75 + .5 * step(.5, fract(lat * 9.)) * step(.5, fract(vCell.w * 9.)) : 1.);
}
diffuseColor.rgb = c * (k > 4.5 && k < 5.5 ? max(vColor.r, .0) / .36 : 1.);`);
  };
  return m;
}

// The beach of Brighton is all pebbles: flints in brown, honey, grey and white, the big ones lying on the small. One picture of 2.6 m of
// it, which joins up at its edges
const FLINT = ['#a9845c', '#8f6a48', '#c09a6c', '#7a675a', '#b9a78f', '#6b625c', '#d6c9b4', '#9c7148', '#a8937b', '#5b4c43', '#c8ae88', '#8a7b70'];
const pebbles = () => paint(512, 512, (g, w) => {
  let s = 9;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#3a2f27';
  g.fillRect(0, 0, w, w);
  for (let i = 0; i < 3600; i++) {
    const k = i / 3600, r = i < 1500 ? 5 + rnd() * 3 : i < 3200 ? 6 + rnd() * 5 : 9 + rnd() * 6, f = 0.6 + rnd() * 0.3, a = rnd() * 3.14, x = rnd() * w, y = rnd() * w, c = FLINT[(rnd() * FLINT.length) | 0], d = rnd() * 0.25 + (1 - k) * 0.2;
    for (const X of x < r ? [x, x + w] : x > w - r ? [x, x - w] : [x]) for (const Y of y < r ? [y, y + w] : y > w - r ? [y, y - w] : [y]) {
      const e = (dx, dy, q, color) => { g.fillStyle = color; g.beginPath(); g.ellipse(X + dx, Y + dy, r * q, r * f * q, a, 0, 7); g.fill(); };
      e(0.8, 1.6, 1.08, 'rgba(24,17,12,.55)'), e(0, 0, 1, c), e(0, 0, 1, `rgba(40,28,20,${d})`), e(-r * 0.16, -r * 0.2 * f, 0.6, 'rgba(255,240,215,.2)');
    }
  }
});

// stony: how much of a spot is pebbles, 0 to 1. A mesh without it has none
export function groundMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: GRIT, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 }), stones = pebbles();
  stones.wrapS = stones.wrapT = THREE.RepeatWrapping;
  m.onBeforeCompile = s => {
    s.uniforms.stones = { value: stones };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float stony; varying float vStony;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvStony = stony;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D stones; varying float vStony;')
      .replace('#include <map_fragment>', `
vec2 w = vMapUv * 8.;
vec4 near1 = texture2D(map, w / 1.7), wide = texture2D(map, w / 13.), vast = texture2D(map, w.yx / 71.);
float green = smoothstep(.0, .06, vColor.g - vColor.r * .96), blot = wide.g * .55 + vast.g * .45;`)
      .replace('#include <color_fragment>', `
vec3 c = vColor * mix(.5 + near1.r, .02 + 1.9 * near1.r * (.45 + near1.a), green) * (.42 + blot * .85);
// grass: dry in places, lush in others
c *= mix(vec3(1.), mix(vec3(1.42, 1.14, .95), vec3(.86, .92, .82), smoothstep(.3, .7, blot)), green);
float shore = smoothstep(.4, .6, vStony + (near1.g - .5) * .25);
if (shore > .01) {
  // the same stones twice, turned and larger the second time, so that no pattern shows; and long darker banks that the sea has left
  vec3 p = texture2D(stones, w / 2.1).rgb, q = texture2D(stones, vec2(w.x * .8 + w.y * .6, w.y * .8 - w.x * .6) / 4.7).rgb;
  c = mix(c, (p * .8 + q * .2) * vec3(1.62, 1.6, 1.6) * (.7 + q.g * .8) * (.74 + blot * .5) * vColor / vec3(.45, .38, .245), shore);
}
diffuseColor.rgb = c;`);
  };
  return m;
}

// everything with a plain colour: garden walls, ledges, chimneys, flat roofs, and hedges, which are rougher
// the colour that stands for bark: it is replaced by a photograph
export const BARK = col('#6a5b4b'), PALE_BARK = col('#cbc6b6'); // the second is for birches and planes
export function solidMaterial(detail) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { grit: { value: GRIT }, detail: { value: detail }, barkIs: { value: new THREE.Vector3(...BARK).divideScalar(255) }, paleIs: { value: new THREE.Vector3(...PALE_BARK).divideScalar(255) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vOn; varying vec3 vIs, vWay;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIs = (modelMatrix * vec4(position, 1.)).xyz; vWay = normal;\nvec3 at = (modelMatrix * vec4(position, 1.)).xyz; vOn = abs(normal.y) > .6 ? at.xz : vec2(dot(at.xz, normalize(vec2(-normal.z, normal.x) + 1e-4)), at.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vOn; varying vec3 vIs, vWay; uniform sampler2D grit, detail; uniform vec3 barkIs, paleIs;').replace('#include <color_fragment>', `#include <color_fragment>
float leafy = smoothstep(.0, .05, vColor.g - max(vColor.r, vColor.b) * 1.04) * step(vColor.g, .3) * (1. - smoothstep(.42, .5, vColor.b / (vColor.g + 1e-4))); // bluer greens are paint
vec4 g1 = texture2D(grit, vOn * mix(.55, .8, leafy)), g2 = texture2D(grit, vOn * .07);
diffuseColor.rgb *= mix(.78 + .44 * g1.r, .08 + 3.4 * g1.r * g1.r * g1.r * 1.7, leafy) * (.8 + .4 * g2.g);
bool pale = distance(vColor, paleIs) < .008;
if (pale || distance(vColor, barkIs) < .008) { float b = texture2D(detail, vec2(abs(vWay.x) > abs(vWay.z) ? vIs.z : vIs.x, vIs.y * .6) * 1.1).g; diffuseColor.rgb = mix(vec3(.05, .036, .024), vec3(.32, .26, .19), smoothstep(.2, .85, b)) * (.7 + .6 * g2.g); if (pale) diffuseColor.rgb = mix(vec3(.09, .08, .06), vec3(.4, .38, .31), smoothstep(.2, .5, b) * smoothstep(.2, .5, g1.r)) * (.75 + .5 * g2.g); }`);
  };
  return m;
}
