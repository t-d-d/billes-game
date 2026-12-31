// Turns the map into things to look at, one square of 256 m at a time, near the car. The rest of the city is a rough shape far away.
import { PARK } from './leveldata.js';
import { drawCarPark } from './carparkdraw.js';
import * as THREE from 'three';
import { CHUNK, KERB, PAVED } from './city.js';
import { col, cols, mix, paint } from './paint.js';
import { wallMaterial, DETAIL } from './walls.js';
import { lean } from './lean.js';
import { house } from './house.js';
import { cutWays } from './waycut.js';
import { drawWay } from './passagedraw.js';
import { Letters } from './signs.js';
import { street } from './street.js';
import { seawall, shoreMaterial } from './seawall.js';
import { terrace, terraceMaterial } from './madeira.js';
import { drawParkEdge } from './parkedgedraw.js';
import { drawSquareEdge } from './squareedgedraw.js';
import { bulges } from './squareedge.js';
import { drawLondon, RED as REDLINE } from './londondraw.js';
import { span } from './bridge.js';
import { railway, GRAVEL, BANK, CUT } from './railview.js';
import { Marks } from './marks.js';
import { drawBypass, roadLines, words } from './bypassdraw.js';
import { tree } from './trees.js';
import { SUN } from './sky.js';
import { within } from './skate.js';
import { inCorner } from './cornerdata.js';
import { roadMaterial, groundMaterial, solidMaterial, GRIT, TAR, LANES, DRAIN, COVER, EDGED, PAINT, SLABS, APRON, PLAIN, PATH as TRACK, BIKE, APART, CYCLE, RING, SHARED, BRICKS } from './ground.js';
import { BROWNS, REDS, UNDER, bricked, layBricks } from './lanesground.js';
// how a path for bicycles is drawn, by City.path
const LOOKS = [0, CYCLE, SHARED, RING];

const GROUND = cols('#7d8462', '#9d9a94', '#75854f', '#4f6138', '#b3a688', '#8a8f58');
// the grass of The Level is a fresher green, and its old trees are darker than those in the streets
const LAWN = col('#7c9455'), SHADY = cols('#7f9a68', '#73905c', '#8a9f6c', '#6b8756'), onVerge = (x, z) => x > 1572 && x < 1846 && z > -95 && z < 215 && within(PARK, x, z) > -24, turf = (C, kind, x, z) => bricked(x, z) ? UNDER : (onVerge(x, z) ? LAWN : C.crescent.lawn(x, z) || C.pavGarden.lawn(x, z) || C.parkland.lawn(x, z) || C.queens.lawn(x, z) ? LAWN : kind === 1 && C.slabbed(x, z) ? PAVE : GROUND[kind]);
const ASPHALT = col('#78787a'), PAVE = col('#93949a'), PATH = col('#98948f'), WHITE = col('#dcdad2'), YELLOW = col('#d0a030'), GRITTY = col('#c4ab95'), PRESTON = { tar: col('#86868a'), path: col('#a09a92'), buff: col('#c2ab88'), stone: col('#aaa598') };
// what has holes in it: two tree tops above; below them turquoise-ready seafront railings and a curly balcony rail, both white so that they take any colour
const leaves = () => paint(1024, 1024, (g, w, h) => {
  let r = 5;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  // two leafy branches: twigs that fork outwards, and leaves along them, dark inside and light at the ends. The second is a big bough seen from
  // further away, for tall trees: finer, with more leaves, and no bare twig ends
  for (let k = 0; k < 2; k++) {
    const ends = [], twig = (x, y, h, l, w) => {
      const X = x + Math.cos(h) * l, Y = y + Math.sin(h) * l;
      g.strokeStyle = '#4a3c2e';
      g.lineWidth = k ? w * 0.6 : w;
      g.beginPath(), g.moveTo(x, y), g.lineTo(X, Y), g.stroke();
      ends.push([X, Y, h], [(x + X) / 2, (y + Y) / 2, h]);
      if (w > 1.6) for (let q = 0; q < 3; q++) twig(X, Y, h + (q - 1) * 0.55 + (rnd() - 0.5) * 0.5, l * (0.62 + rnd() * 0.2), w * 0.6);
    };
    for (let q = 0; q < 9; q++) twig(256 + 512 * k, 256, (q / 9) * 6.283 + rnd() * 0.4, (k ? 70 : 84) + rnd() * 14, 7);
    const spots = [];
    for (const [x, y, h] of ends) for (let q = 0; q < (k ? 24 : 9); q++) spots.push([x + (rnd() - 0.5) * (k ? 60 : 34), y + (rnd() - 0.5) * (k ? 60 : 34), h + (rnd() - 0.5) * 2.4]);
    spots.sort((a, b) => Math.hypot(a[0] - 256 - 512 * k, a[1] - 256) - Math.hypot(b[0] - 256 - 512 * k, b[1] - 256) + (rnd() - 0.5) * 60);
    for (const [x, y, h] of spots) {
      const X = x - 256 - 512 * k, d = Math.hypot(X, y - 256) / 240, way = Math.atan2(y - 256, X), edge = 0.78 + (k ? 0.06 : 0.17) * Math.sin(way * 5 + k * 2) + 0.12 * Math.sin(way * 9 + 1 + k) + 0.06 * Math.sin(way * 17), gap = k && Math.sin(x * 0.071 + y * 0.032) + Math.sin(y * 0.083 - x * 0.027) + Math.sin(x * 0.13 + 2) * 0.6 > 0.95 - d * 0.5;
      if (d > edge * 0.8 && rnd() < (d - edge * 0.8) * 5) continue;
      if (d > 0.98 || (gap && rnd() < 0.93)) continue;
      const l = 74 + d * 70 + (1 - y / 512) * 46 + rnd() * 58, warm = 0.84 + rnd() * 0.22;
      g.fillStyle = `rgb(${l * warm},${l},${l * 0.5})`;
      g.beginPath();
      k ? g.ellipse(x, y, 4.4 + rnd() * 3.4, 2.2 + rnd() * 1.8, h, 0, 7) : g.ellipse(x, y, 7 + rnd() * 5, 2.6 + rnd() * 2.4, h, 0, 7);
      g.fill();
    }
  }
  g.fillStyle = g.strokeStyle = '#fff';
  // seafront: posts, two thick rails and uprights
  for (const y of [530, 590, 740]) g.fillRect(0, y, w, 14);
  for (let i = 0; i < 4; i++) g.fillRect(i * 256, 520, 26, 246);
  for (let i = 0; i < 24; i++) g.fillRect(i * 42.67 + 14, 590, 11, 160);
  // balcony: arches and rings
  g.fillRect(0, 776, w, 16);
  g.fillRect(0, 990, w, 18);
  g.lineWidth = 11;
  for (let i = 0; i < 12; i++) {
    const x = i * 85.33 + 42.67;
    g.fillRect(x - 47, 780, 10, 220);
    g.beginPath(), g.arc(x, 838, 26, 0, 7), g.stroke();
    g.beginPath(), g.moveTo(x - 38, 990), g.quadraticCurveTo(x - 30, 880, x, 868), g.quadraticCurveTo(x + 30, 880, x + 38, 990), g.stroke();
  }
});

// numbers for one mesh, growing as needed
class Pen {
  constructor(uv, tag = false, exact = false) {
    this.exact = exact;
    this.tag = tag && [0, 0, 0, 0];
    this.n = 0;
    this.room = 0;
    this.uvs = uv;
    this.grow(1500);
  }
  grow(n) {
    const g = (o, T, k) => { const a = new T(n * k); if (o) a.set(o); return a; };
    this.p = g(this.p, Float32Array, 3);
    this.m = g(this.m, Int8Array, 3);
    this.c = g(this.c, Uint8Array, 3);
    if (this.uvs) this.t = g(this.t, Float32Array, 2);
    if (this.tag) this.a = g(this.a, this.exact ? Float32Array : Uint8Array, 4);
    this.room = n;
  }
  v(x, y, z, nx, ny, nz, c, k = 1, s = 0, t = 0) {
    if (this.n === this.room) this.grow(this.room * 2);
    const i = this.n++ * 3;
    this.p[i] = x; this.p[i + 1] = y; this.p[i + 2] = z;
    this.m[i] = nx * 127; this.m[i + 1] = ny * 127; this.m[i + 2] = nz * 127;
    this.c[i] = Math.min(255, c[0] * k); this.c[i + 1] = Math.min(255, c[1] * k); this.c[i + 2] = Math.min(255, c[2] * k);
    if (this.uvs) (this.t[(i / 3) * 2] = s), (this.t[(i / 3) * 2 + 1] = t);
    if (this.tag) this.a.set(this.tag, (i / 3) * 4);
  }
  tri(a, b, c, color, k = 1) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
    for (const q of [a, b, c]) this.v(q[0], q[1], q[2], x / l, y / l, z / l, color, k);
  }
  quad(a, b, c, d, color, k) {
    this.tri(a, b, c, color, k);
    this.tri(a, c, d, color, k);
  }
  // an upright box
  box(x, y, z, w, h, d, color, k = 1) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h;
    this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], color, k);
    this.quad([b, y, e], [a, y, e], [a, t, e], [b, t, e], color, k);
    this.quad([b, y, f], [b, y, e], [b, t, e], [b, t, f], color, k);
    this.quad([a, y, e], [a, y, f], [a, t, f], [a, t, e], color, k);
    this.quad([a, t, f], [b, t, f], [b, t, e], [a, t, e], color, k);
  }
  // Puts the triangles in order of how narrow they are: first those of at least 20 cm, then those of at least 10, then the finest. Returns
  // how many points the first one, two and three kinds have, so that far away only the first can be drawn
  sift() {
    const N = this.n / 3, p = this.p, kind = new Uint8Array(N), many = [0, 0, 0];
    for (let t = 0, i = 0; t < N; t++, i += 9) {
      const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2], wx = vx - ux, wy = vy - uy, wz = vz - uz;
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, h = (x * x + y * y + z * z) / Math.max(1e-9, ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, wx * wx + wy * wy + wz * wz);
      many[(kind[t] = h >= 0.04 ? 0 : h >= 0.01 ? 1 : 2)]++;
    }
    const at = [0, many[0], many[0] + many[1]], to = Uint32Array.from(kind, k => at[k]++);
    for (const [name, k] of [['p', 9], ['m', 9], ['c', 9], ['t', 6], ['a', 12]]) {
      const old = this[name];
      if (!old?.length) continue;
      const now = new old.constructor(old.length);
      for (let t = 0; t < N; t++) { const a = t * k, b = to[t] * k; for (let i = 0; i < k; i++) now[b + i] = old[a + i]; }
      this[name] = now;
    }
    return at.map(v => v * 3);
  }
  // Two triangles side by side share two corners. Each corner is kept once, and a list says which three make each triangle
  share() {
    const { p, m, c, t, a, n } = this, ix = new Uint32Array(n), same = (i, j) => p[i * 3] === p[j * 3] && p[i * 3 + 1] === p[j * 3 + 1] && p[i * 3 + 2] === p[j * 3 + 2] && m[i * 3] === m[j * 3] && m[i * 3 + 1] === m[j * 3 + 1] && m[i * 3 + 2] === m[j * 3 + 2] && c[i * 3] === c[j * 3] && c[i * 3 + 1] === c[j * 3 + 1] && c[i * 3 + 2] === c[j * 3 + 2] && (!t || (t[i * 2] === t[j * 2] && t[i * 2 + 1] === t[j * 2 + 1])) && (!a || (a[i * 4] === a[j * 4] && a[i * 4 + 1] === a[j * 4 + 1] && a[i * 4 + 2] === a[j * 4 + 2] && a[i * 4 + 3] === a[j * 4 + 3]));
    let k = 0, before = [-1, -1, -1];
    for (let i = 0; i < n; i += 3) {
      const now = [0, 0, 0];
      for (let q = 0; q < 3; q++) {
        const v = i + q, to = before.find(o => o >= 0 && same(v, o));
        if (to !== undefined) { now[q] = ix[v] = to; continue; }
        if (k !== v) { // moved up to the next free place, which is never after its own
          for (let j = 0; j < 3; j++) (p[k * 3 + j] = p[v * 3 + j]), (m[k * 3 + j] = m[v * 3 + j]), (c[k * 3 + j] = c[v * 3 + j]);
          if (t) (t[k * 2] = t[v * 2]), (t[k * 2 + 1] = t[v * 2 + 1]);
          if (a) for (let j = 0; j < 4; j++) a[k * 4 + j] = a[v * 4 + j];
        }
        now[q] = ix[v] = k++;
      }
      before = now;
    }
    this.n = k;
    return k < 65536 ? Uint16Array.from(ix) : ix;
  }
  // keep: the numbers stay as they are, for what is changed or read again later
  mesh(mat, index, keep) {
    if (!this.n) return null;
    const list = index || keep ? null : this.share(), g = new THREE.BufferGeometry(), n = this.n, a = (k, d, s, u) => g.setAttribute(k, new THREE.BufferAttribute(d.slice(0, n * s), s, u));
    a('position', this.p, 3);
    // three numbers and an empty one: an iPhone would make a second copy of anything that is not in fours
    const four = (k, d) => { const o = new d.constructor(n * 4); for (let i = 0, j = 0; i < n * 4; i += 4, j += 3) (o[i] = d[j]), (o[i + 1] = d[j + 1]), (o[i + 2] = d[j + 2]); g.setAttribute(k, new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(o, 4), 3, 0, true)); };
    four('normal', this.m);
    four('color', this.c);
    if (this.uvs) a('uv', this.t, 2);
    if (this.tag) a('cell', this.a, 4);
    if (index || list) g.setIndex(index || new THREE.BufferAttribute(list, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    if (!keep) lean(g);
    const m = new THREE.Mesh(g, mat);
    m.matrixAutoUpdate = false;
    return m;
  }
}

const BLOCKS = col('#a3947c'), RUSTY = col('#8d7168'), REDDISH = col('#a5806f'), PLUM = col('#6e3848'), BUFF = col('#a99b90'), PALEST = col('#c9c6bc'), VERGE = col('#7f8f55');
export const FAR = [260, 420]; // metres from which parts under 10 cm, and those under 20 cm, are left out
export class World {
  constructor(city, scene) {
    this.city = city;
    this.scene = scene;
    this.live = new Map();
    this.letters = new Letters([...city.signs.map(s => s[4]), ...(city.rail?.names || []), ...(city.bypass ? words : [])]);
    this.marks = new Marks(city);
    this.job = null;
    this.reach = 3.4;
    const L = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
    this.mats = {
      ground: groundMaterial(),
      road: roadMaterial(),
      wall: wallMaterial(),
      leaf: L({ map: leaves(), alphaTest: 0.45, side: THREE.DoubleSide }),
      solid: solidMaterial(DETAIL.value),
      shore: shoreMaterial(),
      terrace: terraceMaterial(),
    };
    // a leaf is lit the same from both sides
    this.mats.leaf.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <opaque_fragment>', 'if (vMapUv.y > .5) outgoingLight += diffuseColor.rgb * vec3(.34, .38, .19); // the sun shining through them\n#include <opaque_fragment>'));
    // Sun comes through the leaves in spots. The holes go right through a tree the way the light does, so they reach the ground
    const n = this.mats.leaf, d = (this.dapple = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: n.map, alphaTest: 0.45, side: THREE.DoubleSide }));
    const right = new THREE.Vector3(0, 1, 0).cross(SUN).normalize(), up = SUN.clone().cross(right);
    d.onBeforeCompile = s => {
      Object.assign(s.uniforms, { across: { value: right }, along: { value: up }, grit: { value: GRIT } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 across, along; varying vec2 vBeam;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 at = (modelMatrix * vec4(position, 1.)).xyz; vBeam = vec2(dot(at, across), dot(at, along));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D grit; varying vec2 vBeam;').replace('#include <map_fragment>', `#include <map_fragment>
if (vMapUv.y > .5 && texture2D(grit, vBeam / 5.).g * .5 + texture2D(grit, vBeam.yx / 14. + .3).g * .5 > .53) discard;`);
    };
    this.farMesh();
  }
  // less to draw, for a slower phone. Trees that are already there stay as they are
  set simple(on) {
    if (this.light === on) return;
    this.light = on;
    this.mats.road.defines = on ? { LIGHT: 1 } : {};
    this.mats.road.needsUpdate = true;
  }
  key(i, j) {
    return j * this.city.roadChunks.nx + i;
  }
  // called for every picture; ms is how long it may take
  update(x, z, ms, dx = 0, dz = 0) {
    const b = this.city.roadChunks, r = this.reach;
    // looks a little further ahead than behind
    const cx = (x + dx * 90 - b.x0) / CHUNK - 0.5, cz = (z + dz * 90 - b.z0) / CHUNK - 0.5;
    let best = null, near = 1e9, changed = false;
    if (!this.job) {
      for (let j = Math.max(0, Math.floor(cz - r)); j <= Math.min(b.nz - 1, cz + r + 1); j++)
        for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(b.nx - 1, cx + r + 1); i++) {
          const d = Math.hypot(i - cx, j - cz);
          if (d < r && d < near && !this.live.has(this.key(i, j))) (near = d), (best = [i, j]);
        }
      if (best) this.job = { k: this.key(...best), run: this.make(...best) };
      for (const [k, g] of this.live) {
        if (Math.hypot((k % b.nx) - cx, Math.floor(k / b.nx) - cz) < r + 0.8) continue;
        this.scene.remove(g);
        g.traverse(o => o.geometry?.dispose());
        this.live.delete(k);
        changed = true;
      }
    }
    if (this.job) {
      const end = performance.now() + ms;
      let s;
      do s = this.job.run.next();
      while (!s.done && performance.now() < end);
      if (s.done) {
        this.live.set(this.job.k, s.value);
        this.scene.add(s.value);
        this.job = null;
        changed = true;
      }
    }
    if (changed) this.farHoles();
    return !!this.job || !!best || changed; // one that has just been finished may not be the last
  }
  // Fine parts of houses, such as the bars of windows and balconies, are narrower than half a dot of the screen when they are far away: they are not drawn there
  sizes(x, z) {
    for (const g of this.live.values()) {
      const f = g.userData.fine;
      if (!f) continue;
      const d = Math.hypot(Math.max(0, Math.abs(x - g.position.x - CHUNK / 2) - CHUNK / 2), Math.max(0, Math.abs(z - g.position.z - CHUNK / 2) - CHUNK / 2));
      f[0].setDrawRange(0, f[1][d > FAR[1] ? 0 : d > FAR[0] ? 1 : 2]);
    }
  }
  *make(ci, cj) {
    const C = this.city, u = 1 / C.unit, x0 = C.x0 + ci * CHUNK, z0 = C.z0 + cj * CHUNK, k = this.key(ci, cj), cell = C.cell, n = CHUNK / cell,
      group = new THREE.Group(), add = (pen, mat, index, cast) => {
        const m = pen.mesh(mat, index);
        if (!m) return;
        m.receiveShadow = mat !== this.mats.leaf;
        m.castShadow = !!cast;
        if (mat === this.mats.leaf) m.customDepthMaterial = this.dapple;
        group.add(m);
      };
    group.position.set(x0, 0, z0);
    // ground
    const G = new Pen(true), ix = [], holes = [], steps = [], dug = [], cliffs = [];
    const gi = ci * n, gj = cj * n, hi = (i, j) => C.high[Math.min(C.nz - 1, Math.max(0, j)) * C.nx + Math.min(C.nx - 1, Math.max(0, i))];
    let turn = 0; // it stops now and then, so that no picture has to wait long for the ground
    for (let j = 0; j <= n; j++) {
      if (j % 4 === 3) yield;
      for (let i = 0; i <= n; i++) {
        const a = gi + i, b = gj + j, nx = hi(a - 1, b) - hi(a + 1, b), nz = hi(a, b - 1) - hi(a, b + 1), l = Math.hypot(nx, 2 * cell, nz);
        const h = hi(a, b), kind = C.cover[Math.min(C.nz - 1, b) * C.nx + Math.min(C.nx - 1, a)];
        G.v(i * cell, h - C.pit.depth(x0 + i * cell, z0 + j * cell), j * cell, nx / l, (2 * cell) / l, nz / l, turf(C, kind, x0 + i * cell, z0 + j * cell), h < 0.4 ? 0.8 : 0.94 + mix(a * 7919 + b, 100) / 900, (i * cell) / 8, (j * cell) / 8);
        if (i < n && j < n && C.skate.cuts(x0 + i * cell, z0 + j * cell, cell)) holes.push([C.skate, i, j, kind, nx / l, (2 * cell) / l, nz / l]);
        else if (i < n && j < n && C.station.cuts(x0 + i * cell, z0 + j * cell, cell)) holes.push([C.station, i, j, kind, nx / l, (2 * cell) / l, nz / l]);
        else if (i < n && j < n && C.pit.cuts(x0 + i * cell, z0 + j * cell, cell)) steps.push([i, j, kind, nx / l, (2 * cell) / l, nz / l]);
        else if (i < n && j < n && C.shore.cuts(x0 + i * cell, z0 + j * cell)) cliffs.push([i, j]);
        else if (i < n && j < n && C.rail?.at(x0 + i * cell, z0 + j * cell)) dug.push([i, j, C.rail.at(x0 + i * cell, z0 + j * cell)]);
        else if (i < n && j < n) {
          const q = j * (n + 1) + i;
          ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2);
        }
      }
    }
    // the ground stops at the edge of the skatepark: small squares there, cut along it
    for (const [gone, i, j, kind, ...m] of holes) for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
      if (++turn % 64 === 0) yield;
      const z = cell / 8, q = [[a, b], [a, b + 1], [a + 1, b + 1], [a + 1, b]].map(([p, q]) => { const X = i * cell + p * z, Z = j * cell + q * z; return [X, Z, -gone.edge(X + x0, Z + z0)]; }), o = [];
      q.forEach((v, k) => { const w = q[(k + 1) % 4]; if (v[2] > 0) o.push(v); if (v[2] > 0 !== w[2] > 0) { const t = v[2] / (v[2] - w[2]); o.push(v.map((c, h) => c + (w[h] - c) * t)); } });
      const at = G.n;
      for (const v of o) G.v(v[0], C.earth(v[0] + x0, v[1] + z0), v[1], ...m, turf(C, kind, v[0] + x0, v[1] + z0), 0.97, v[0] / 8, v[1] / 8);
      for (let k = 1; k + 1 < o.length; k++) ix.push(at, at + k, at + k + 1);
    }
    // the hollow in The Level: small squares again, and along its edge each side of the line has its own height
    for (const [i, j, kind, ...m] of steps) for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
      if (++turn % 64 === 0) yield;
      const z = cell / 8, q = [[a, b], [a, b + 1], [a + 1, b + 1], [a + 1, b]].map(([p, q]) => { const X = i * cell + p * z, Z = j * cell + q * z; return [X, Z, C.pit.edge(X + x0, Z + z0)]; });
      for (const s of [1, -1]) {
        const o = [];
        q.forEach((v, k) => { const w = q[(k + 1) % 4], p = v[2] * s, r = w[2] * s; if (p > 0) o.push(v); if (p > 0 !== r > 0) o.push(v.map((c, h) => c + ((w[h] - c) * p) / (p - r))); });
        const at = G.n, D = (x, z) => (s > 0 ? C.pit.drop(x + x0, z + z0) : 0), e = 0.4;
        for (const v of o) { const gx = (D(v[0] + e, v[1]) - D(v[0] - e, v[1])) / e / 2, gz = (D(v[0], v[1] + e) - D(v[0], v[1] - e)) / e / 2, N = [m[0] + gx, m[1], m[2] + gz], l = Math.hypot(...N); G.v(v[0], C.ground0(v[0] + x0, v[1] + z0) - D(v[0], v[1]), v[1], ...N.map(c => c / l), turf(C, kind, v[0] + x0, v[1] + z0), 0.97, v[0] / 8, v[1] / 8); }
        for (let k = 1; k + 1 < o.length; k++) ix.push(at, at + k, at + k + 1);
      }
    }
    // cuttings and banks for the railway: squares of 2 m, but one of 8 m where it is as flat as that
    for (const [i, j, no] of dug) {
      if (++turn % 4 === 0) yield;
      const at = G.n, X = i * cell, Z = j * cell, high = [], sorts = C.rail.sort.subarray((no - 1) * 25, no * 25), y = (x, z) => C.base(x + x0, z + z0);
      for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) high.push(y(X + a * 2, Z + b * 2));
      const even = !C.rail.rough(no), by = even ? 4 : 1;
      for (let b = 0; b < 5; b += by) for (let a = 0; a < 5; a += by) {
        const px = X + a * 2, pz = Z + b * 2, q = b * 5 + a, nx = (y(px - 1, pz) - y(px + 1, pz)) / 2, nz = (y(px, pz - 1) - y(px, pz + 1)) / 2, l = Math.hypot(nx, 1, nz), kind = C.cover[Math.min(C.nz - 1, gj + j + (b > 2)) * C.nx + Math.min(C.nx - 1, gi + i + (a > 2))], steep = l > 1.75;
        G.v(px, high[q], pz, nx / l, 1 / l, nz / l, sorts[q] || C.rail.under(px + x0, pz + z0) ? GRAVEL : steep ? (no > C.rail.own ? BANK : CUT) : l > 1.08 && no <= C.rail.own ? BANK : turf(C, kind, px + x0, pz + z0), 0.96, px / 8, pz / 8);
      }
      const w = 4 / by;
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) { const q = at + b * (w + 1) + a; if (!even) { const h = b * 5 + a, v = [high[h], high[h + 1], high[h + 5], high[h + 6]]; if (Math.max(...v) - Math.min(...v) > 1 && (C.rail.hole(X + a * 2 + 1 + x0, Z + b * 2 + 1 + z0) || C.bypass?.hole(X + a * 2 + 1 + x0, Z + b * 2 + 1 + z0))) continue; } ix.push(q, q + w + 1, q + 1, q + 1, q + w + 1, q + w + 2); }
    }
    // by the sea wall: squares of 2 m. One that the wall goes through is cut along it, and each part has the height of its own side
    for (const [i, j] of cliffs) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      if (++turn % 16 === 0) yield;
      const q = [[a, b], [a, b + 1], [a + 1, b + 1], [a + 1, b]].map(([p, q]) => { const x = i * cell + p * 2, z = j * cell + q * 2, e = C.shore.near(x + x0, z + z0); return [x, z, e ? e.d * e.side : 99]; }), cut = q.some(v => v[2] > 0) && q.some(v => v[2] <= 0) && Math.max(...q.map(v => Math.abs(v[2]))) < 3;
      for (const s of cut ? [1, -1] : [0]) {
        const o = [];
        q.forEach((v, k) => { if (!s) return void o.push(v); const w = q[(k + 1) % 4], p = v[2] * s, r = w[2] * s; if (p > 0) o.push(v); if (p > 0 !== r > 0) o.push(v.map((c, h) => c + ((w[h] - c) * p) / (p - r))); });
        const at = G.n, Y = (x, z) => C.shore.ground(x + x0, z + z0, C.ground0(x + x0, z + z0), s), e = 0.5;
        for (const v of o) { const gx = Y(v[0] - e, v[1]) - Y(v[0] + e, v[1]), gz = Y(v[0], v[1] - e) - Y(v[0], v[1] + e), far = Math.max(Math.abs(gx), Math.abs(gz)) > 1.2, l = far ? 1 : Math.hypot(gx, 1, gz), kind = C.kindAt(v[0] + x0, v[1] + z0); G.v(v[0], Y(v[0], v[1]), v[1], far ? 0 : gx / l, 1 / l, far ? 0 : gz / l, turf(C, kind, v[0] + x0, v[1] + z0), 0.97, v[0] / 8, v[1] / 8); }
        for (let k = 1; k + 1 < o.length; k++) ix.push(at, at + k, at + k + 1);
      }
    }
    add(G, this.mats.ground, ix);
    // which of it is pebbles, for each point
    if (group.children[0]) {
      const p = G.p, stony = new Uint8Array(G.n);
      for (let i = 0; i < G.n; i++) (i % 500 === 499 && (yield)), stony[i] = C.kindAt(p[i * 3] + x0, p[i * 3 + 2] + z0) === 4 ? 255 : 0;
      group.children[0].geometry.setAttribute('stony', new THREE.BufferAttribute(stony, 1, true));
      lean(group.children[0].geometry);
    }
    yield;
    // roads: flat strips just above the ground, cut into lengths of up to 8 m to follow it
    const R = new Pen(true, true, true), P = C.roadPts;
    const up = (x, z) => { const h = C.raise(x, z); return h && h * 1.2 + 0.05 * Math.min(1, h * 20); }; // a path on a pavement lies on top of it
    const strip = (ax, az, bx, bz, w, lift, color, ka = 1, off = 0, parts = 2, kind = PAINT, mid = 0, whole = true) => {
      const l = Math.hypot(bx - ax, bz - az) || 1;
      // down a slope in The Level it goes in short lengths
      if (whole && l > 1.2 && C.pit.cuts((ax + bx) / 2 - l / 2, (az + bz) / 2 - l / 2, l)) {
        for (let i = 0, m = Math.ceil(l); i < m; i++) strip(ax + ((bx - ax) * i) / m, az + ((bz - az) * i) / m, ax + ((bx - ax) * (i + 1)) / m, az + ((bz - az) * (i + 1)) / m, w, lift, color, ka, off, 6, kind, mid, false);
        return;
      }
      // the same where the ground is cut or banked for the railway
      if (whole && l > 2.5 && C.rail?.bumpy((ax + bx) / 2, (az + bz) / 2, l / 2)) {
        for (let i = 0, m = Math.ceil(l / 2); i < m; i++) strip(ax + ((bx - ax) * i) / m, az + ((bz - az) * i) / m, ax + ((bx - ax) * (i + 1)) / m, az + ((bz - az) * (i + 1)) / m, w, lift, color, ka, off, Math.max(parts, Math.min(6, Math.ceil(w / 1.8))), kind, mid, false);
        return;
      }
      // and anywhere else where the ground between two ends of a length stands higher than a flat strip: grass would lie over it
      const foot = kind === TRACK || kind === CYCLE || kind === SHARED || kind === RING || C.parkland.lawn((ax + bx) / 2, (az + bz) / 2);
      if (whole && l > (foot ? 1.3 : 2.5) && bulges(C, ax, az, bx, bz, w, parts, off, lift, true)) {
        for (let i = 0, m = Math.ceil(l / (foot ? 1.3 : 2)); i < m; i++) strip(ax + ((bx - ax) * i) / m, az + ((bz - az) * i) / m, ax + ((bx - ax) * (i + 1)) / m, az + ((bz - az) * (i + 1)) / m, w, lift, color, ka, off, Math.max(foot ? 4 : parts, Math.min(6, Math.ceil(w / (foot ? 1 : 1.5)))), kind, mid, false);
        return;
      }
      const n = Math.max(1, Math.round(l / 0.75)), px = -(bz - az) / l, pz = (bx - ax) / l, wall = z0 > 400 && C.shore.near((ax + bx) / 2, (az + bz) / 2);
      for (let i = 0; i < parts; i++) {
        const q = [i, i + 1].map(t => off - w / 2 + (w * t) / parts);
        const at = [[ax, az, q[0], 0], [bx, bz, q[0], n], [bx, bz, q[1], n], [ax, az, q[1], 0]].map(([x, z, o, t]) => { const tag = [kind, 128 + o * 8, mid * 8, t]; x += px * o; z += pz * o; return [x - x0, C.base(x, z) + lift + (kind === CYCLE || kind === RING || kind === SHARED ? up(x, z) : 0), z - z0, x / 6, z / 6, tag]; });
        if (wall && Math.max(...at.map(v => v[1])) - Math.min(...at.map(v => v[1])) > 1 + l * 0.35) continue; // it would hang down the sea wall
        for (const v of [0, 2, 1, 0, 3, 2].map(i => at[i])) (R.tag = v[5]), R.v(v[0], v[1], v[2], 0, 1, 0, color, ka, v[3], v[4]);
      }
    };
    const disc = (x, z, r, lift, color, kind, mid = 0) => {
      R.tag = [kind, 128, mid, 0];
      for (let i = 0; i < 10; i++) {
        const q = [0, i + 1, i].map((a, j) => { const X = x + (j ? Math.cos((a * Math.PI) / 5) * r : 0), Z = z + (j ? Math.sin((a * Math.PI) / 5) * r : 0); return [X, C.base(X, Z) + lift + (kind === BIKE || kind === SHARED ? up(X, Z) : 0), Z]; });
        if (z0 > 400 && Math.max(...q.map(v => v[1])) - Math.min(...q.map(v => v[1])) > 0.5 + r) continue; // it would hang down the sea wall
        for (const v of q) R.v(v[0] - x0, v[1], v[2] - z0, 0, 1, 0, color, 1, v[0] / 6, v[2] / 6);
      }
    };
    // paving from a front wall to the street, darker right against the wall
    const apron = (p, side, look) => {
      for (let i = 0; i < p.length; i++) {
        if (side[i] !== 1) continue;
        const a = p[i], q = p[(i + 1) % p.length], l = Math.hypot(q[0] - a[0], q[1] - a[1]);
        if (l < 2 || bricked((a[0] + q[0]) / 2 + x0 + ((q[1] - a[1]) / l) * 1.5, (a[1] + q[1]) / 2 + z0 - ((q[0] - a[0]) / l) * 1.5)) continue;
        const nx = (q[1] - a[1]) / l, nz = -(q[0] - a[0]) / l, r = C.road((a[0] + q[0]) / 2 + x0 + nx, (a[1] + q[1]) / 2 + z0 + nz, 12);
        if (!r || r.d > (look === 'suburb' ? 3.5 : 11) || r.d < 0) continue;
        const brick = C.laine.brick.has(r.road), o = Math.min(r.d + 1.2, 11), high = bulges(this.city, a[0] + x0, a[1] + z0, q[0] + x0, q[1] + z0, o, 1, -o / 2, 0.045), m = Math.ceil(l / (high ? 1.5 : 8)), n = Math.max(1, Math.round(l / m / 0.75)), rows = [[0, 0.7, 1]];
        for (let i = 0, w = high ? Math.ceil((o - 0.7) / 1.5) : 1; i < w; i++) rows.push([0.7 + ((o - 0.7) * i) / w, 0.7 + ((o - 0.7) * (i + 1)) / w, 0]);
        for (let k = 0; k < m; k++) for (const [e, f, dark] of rows) {
          if (f <= e) continue;
          if (z0 > 400 && [k, k + 1].some(t => { const x = a[0] + ((q[0] - a[0]) * t) / m + x0, z = a[1] + ((q[1] - a[1]) * t) / m + z0; return C.shore.over(x + nx * e, z + nz * e, x + nx * f, z + nz * f) || C.shore.over(x + nx * f, z + nz * f, (a[0] + q[0]) / 2 + x0 + nx * e, (a[1] + q[1]) / 2 + z0 + nz * e); })) continue; // not up the sea wall
          const at = [[k, e], [k + 1, e], [k + 1, f], [k, f]].map(([t, e], j) => { const x = a[0] + ((q[0] - a[0]) * t) / m + nx * e, z = a[1] + ((q[1] - a[1]) * t) / m + nz * e; return [x, C.base(x + x0, z + z0) + (dark ? lie(C.raise(x + x0, z + z0)) + 0.006 : 0.045), z, dark && j < 2 ? 0.55 : 1, [brick ? BRICKS : APRON, 128 + e * 8, 0, j === 1 || j === 2 ? n : 0]]; });
          for (const j of [0, 1, 2, 0, 2, 3]) { const v = at[j]; (R.tag = v[4]), R.v(v[0], v[1], v[2], 0, 1, 0, brick ? REDDISH : PAVE, v[3], (v[0] + x0) / 6, (v[2] + z0) / 6); }
        }
      }
    };
    // Pavements: a kerb and paving stones, cut away where another road comes through. A cell has corners [x, z, d, t, f]: d how far
    // it is from the kerb of its own road, t how far along, f how far outside all the others
    const TOP = [0, 0.7, 1.4, ...PAVED], FEW = [0, ...PAVED], base = 0.1, lie = h => base + h * 1.2;
    let stone = PAVE, grassy = false; // Hanover Crescent has small buff blocks. grassy: beside a wide road out of town there is grass behind the kerb
    const cell4 = (q, sink, flat) => {
      let cut = false;
      if (z0 > 400 && (C.shore.over(q[0][0], q[0][1], q[2][0], q[2][1]) || C.shore.over(q[1][0], q[1][1], q[3][0], q[3][1]))) return; // it would hang down the sea wall
      if (q.some(v => v[4] <= 0)) {
        if (q.every(v => v[4] <= 0)) return;
        cut = true;
        const o = [];
        q.forEach((v, i) => {
          const w = q[(i + 1) % q.length];
          if (v[4] > 0) o.push(v);
          if (v[4] > 0 !== w[4] > 0) { const t = v[4] / (v[4] - w[4]), n = [0, 1, 2, 3, 4, 5].map(j => v[j] + (w[j] - v[j]) * t); n[4] = 0; n[5] = undefined; o.push(n); }
        });
        q = o;
      }
      let area = 0;
      const V = q.map((v, i) => { const w = q[(i + 1) % q.length], d = Math.max(0, Math.min(v[2], v[4])), g = (v[6] ??= C.base(v[0], v[1])); area += v[0] * w[1] - w[0] * v[1]; return [v[0] - x0, g + (v[2] >= PAVED[1] ? 0.02 : lie(flat ? KERB : (v[5] ??= C.raise(v[0], v[1], true))) - sink), v[1] - z0, d, v[3], g]; });
      const put = (v, y, d, n, k) => { const g = grassy && n[1] === 1; R.tag = [g ? PLAIN : SLABS, 128 + d * 8, 0, v[4]]; R.v(v[0], y, v[2], ...n, g ? VERGE : stone, k, (v[0] + x0) / 6, (v[2] + z0) / 6); };
      for (let i = 1; i + 1 < V.length; i++) for (const j of area > 0 ? [0, i + 1, i] : [0, i, i + 1]) put(V[j], V[j][1], V[j][3] + 0.07, [0, 1, 0], 1);
      // the face of the kerb, towards the road
      for (let i = 0; i < V.length; i++) {
        const j = (i + 1) % V.length;
        if (!(q[i][2] === 0 && q[j][2] === 0) && !(cut && q[i][4] === 0 && q[j][4] === 0)) continue;
        const [a, b] = area > 0 ? [V[j], V[i]] : [V[i], V[j]], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
        if (l < 0.02) continue;
        const n = [-(b[2] - a[2]) / l, 0.25, (b[0] - a[0]) / l], f = [[a, a[5] + 0.06, 0.02], [b, b[5] + 0.06, 0.02], [b, b[1], 0.1], [a, a[1], 0.1]];
        for (const m of [0, 1, 2, 0, 2, 3]) put(...f[m], n, 0.9), 0;
      }
    };
    const P4 = C.roadPts, turnAt = (i, j) => { const a = [P4[i * 2 + 2] - P4[i * 2], P4[i * 2 + 3] - P4[i * 2 + 1]], b = [P4[j * 2 + 2] - P4[j * 2], P4[j * 2 + 3] - P4[j * 2 + 1]]; return (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1); };
    const hold = {}, beside = (x, z) => inCorner(x, z) || C.crescent.bay(x, z) < 4.6 || C.fresh?.by(x, z) || C.station.edge(x, z) > -3.5;
    // the pavement along one length of road, on side s, starting e from its middle. own: the piece of road it belongs to
    const pave = (own, ax, az, bx, bz, s, e) => {
      const l = Math.hypot(bx - ax, bz - az) || 1e-6, dx = (bx - ax) / l, dz = (bz - az) / l, mx = (ax + bx) / 2 - dz * s * (e + 1.5), mz = (az + bz) / 2 + dx * s * (e + 1.5), far = Math.hypot(l / 2, 1.5) + 0.1;
      if (hold.own !== own) {
        // what is near this whole piece of road, looked up once
        const all = new Set(), cuts = new Set(), A = [P4[own * 2] * u, P4[own * 2 + 1] * u], B = [P4[own * 2 + 2] * u, P4[own * 2 + 3] * u], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.ceil(L / 8));
        for (let q = 0; q <= n; q++) for (const o of [-e - 1.5, e + 1.5]) { const x = A[0] + ((B[0] - A[0]) * q) / n - dz * o, z = A[1] + ((B[1] - A[1]) * q) / n + dx * o; for (const i of C.kerbBins.in(C.kerbBins.cell(x, z))) all.add(i); for (const i of C.cutBins.in(C.cutBins.cell(x, z))) cuts.add(i); }
        Object.assign(hold, { own, all: [...all].filter(i => i !== own && !((i === own + 1 || i === own - 1) && C.roadOf[i] === C.roadOf[own] && turnAt(i, own) > 0.985)), cuts: [...cuts] });
      }
      const near = hold.all.filter(i => C.beside(i, mx, mz) < far);
      const gone = (x, z) => hold.cuts.some(i => { const [a, b, c, d] = C.cuts[i], t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < 4; });
      const n = Math.max(1, Math.round(l / 1.35)), w = l / 0.75;
      const at = (i, d) => { const t = i / n, x = ax + (bx - ax) * t - dz * s * (e + d), z = az + (bz - az) * t + dx * s * (e + d); let f = 9; for (const k of near) f = Math.min(f, C.beside(k, x, z)); f = Math.min(f, C.added(x, z)); return [x, z, d, t * w, f]; };
      const lay = (i, j, rows, flat) => { const A = rows.map(d => at(i, d)), B = rows.map(d => at(j, d)); for (let r = 0; r + 1 < rows.length; r++) cell4([A[r], B[r], B[r + 1], A[r + 1]], 0, flat); };
      if (bulges(C, ax, az, bx, bz, PAVED[1], 1, s * (e + PAVED[1] / 2), 0.1, true)) { for (let i = 0; i < n; i++) lay(i, i + 1, TOP, !near.length); return; }
      if (!near.length && !hold.cuts.length && !beside(mx, mz)) return lay(0, n, FEW, true);
      // small cells only where another road or a crossing changes it, one long one for the rest
      const busy = [];
      for (let i = 0; i <= n; i++) { const q = at(i, 1.1); busy.push(((near.length || beside(q[0], q[1])) && [0, 1.1, PAVED[1]].some(d => at(i, d)[4] < 0.05)) || gone(q[0], q[1])); }
      for (let i = 0; i < n; ) {
        let j = i + 1;
        if (!busy[i] && !busy[j]) { while (j < n && !busy[j + 1]) j++; lay(i, j, FEW, true); } else lay(i, j, hold.cuts.length ? TOP : FEW, false);
        i = j;
      }
    };
    // the same round the end of a road, or round a bend
    const corner = (x, z, e) => {
      const near = [...C.kerbBins.in(C.kerbBins.cell(x, z))].filter(i => C.beside(i, x, z) < 3.2), n = 10, TOP = FEW, at = (i, d) => { const a = (i / n) * 6.28319, X = x + Math.cos(a) * (e + 0.02 + d), Z = z + Math.sin(a) * (e + 0.02 + d); let f = 9; for (const k of near) f = Math.min(f, C.beside(k, X, Z)); f = Math.min(f, C.added(X, Z)); return [X, Z, d, (a * e) / 0.75, f]; };
      let old = TOP.map(d => at(0, d));
      for (let i = 1; i <= n; i++) { const now = TOP.map(d => at(i, d)); for (let j = 0; j + 1 < TOP.length; j++) cell4([old[j], now[j], now[j + 1], old[j + 1]], 0.007, false); old = now; }
    };
    // the gap on the outside of a gentle bend, or in the cycle lane on the outside of any: from the end of one length to the start of the next
    const bend = (i, x, z, w, r, walk) => {
      const [a, b] = [i - 1, i].map(j => { const X = P4[j * 2 + 2] - P4[j * 2], Z = P4[j * 2 + 3] - P4[j * 2 + 1], l = Math.hypot(X, Z) || 1; return [-Z / l, X / l]; }), s = a[0] * b[1] - a[1] * b[0] > 0 ? -1 : 1, o = C.lane(r, s), e = w / 2 + o, turn = a[0] * b[0] + a[1] * b[1];
      if (turn > 0.99995) return;
      if (o) {
        const at = [[a, w / 2 - 0.1], [b, w / 2 - 0.1], [b, e], [a, e]].map(([n, d]) => [x + n[0] * s * d, z + n[1] * s * d, d]);
        for (const q of s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { const [X, Z, d] = at[q]; (R.tag = [o > 2 ? APART : BIKE, 128 + d * 8, w * 4, 0]), R.v(X - x0, C.base(X, Z) + 0.108, Z - z0, 0, 1, 0, WHITE, 1, X / 6, Z / 6); }
      }
      if (!walk || turn < 0.99) return;
      const near = [...C.kerbBins.in(C.kerbBins.cell(x, z))].filter(j => j !== i && j !== i - 1), row = (n, t) => FEW.map(d => { const X = x + n[0] * s * (e + d), Z = z + n[1] * s * (e + d); return [X, Z, d, t * (e + d) / 0.75, Math.min(9, ...near.map(j => C.beside(j, X, Z)))]; }), A = row(a, 0), B = row(b, Math.acos(Math.min(1, turn)));
      for (let q = 0; q + 1 < FEW.length; q++) cell4([A[q], B[q], B[q + 1], A[q + 1]], 0, false);
    };
    // a path that crosses a road goes under its tar
    const under = (x, z) => { const q = C.road(x, z); return q && q.d < -0.9; };
    // the white bicycle that is painted on lanes and paths, for someone who rides along dx, dz
    const bicycle = (x, z, dx, dz, lift, size = 1) => {
      (dx *= size), (dz *= size);
      R.tag = [PAINT, 128, 0, 0];
      const V = (a, b) => { const X = x - dz * a + dx * b * 1.7, Z = z + dx * a + dz * b * 1.7; return [X, C.base(X, Z) + lift + up(X, Z), Z]; };
      const bar = (a, b, c, d, w = 0.045) => { const l = Math.hypot(c - a, d - b), p = (-(d - b) / l) * w, q = ((c - a) / l) * w, f = [V(a - p, b - q), V(c - p, d - q), V(c + p, d + q), V(a + p, b + q)]; for (const j of [0, 1, 2, 0, 2, 3]) R.v(f[j][0] - x0, f[j][1], f[j][2] - z0, 0, 1, 0, WHITE, 1, f[j][0] / 6, f[j][2] / 6); };
      for (const o of [-0.36, 0.36]) for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map(t => (t / 8) * 6.2832); bar(o + Math.cos(a) * 0.24, -0.2 + Math.sin(a) * 0.24, o + Math.cos(b) * 0.24, -0.2 + Math.sin(b) * 0.24); }
      for (const q of [[-0.36, -0.2, -0.16, 0.18], [-0.16, 0.18, 0.24, 0.18], [0.24, 0.18, 0, -0.2], [0, -0.2, -0.36, -0.2], [0, -0.2, -0.19, 0.28], [-0.29, 0.28, -0.09, 0.28], [0.36, -0.2, 0.22, 0.32], [0.22, 0.32, 0.36, 0.34]]) bar(...q);
    };
    layBricks(C, R, x0, z0, CHUNK, BRICKS);
    let c = 0;
    for (const i of C.roadChunks.in(k)) {
      if (C.rail?.shut.has(i) || C.parkland.gone.has(C.roadOf[i])) continue; // a path that would run over the rails
      const r = C.roadOf[i], kind = C.roadKind[r] & 31, one = C.roadKind[r] & 32, w = C.roadWide[r] / 10, first = i === C.roadAt[r], last = i + 2 === C.roadAt[r + 1];
      const ax = P[i * 2] * u, az = P[i * 2 + 1] * u, bx = P[i * 2 + 2] * u, bz = P[i * 2 + 3] * u, l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(l / (C.path(r) ? 4 : 8)));
      const car = kind < C.drive, walk = C.walks[r], grit = C.pavGarden.paths.has(r), brick = C.bricks.red.has(r) ? REDS : C.bricks.brown.has(r) ? BROWNS : null, tarred = C.bricks.tar.has(r), color = brick ? brick : tarred ? ASPHALT : grit ? GRITTY : C.parkland.looks.has(r) ? PRESTON[C.parkland.looks.get(r)] : C.sandy.has(r) ? BUFF : car ? (kind === 7 ? (C.laine.brick.has(r) ? REDDISH : PAVE) : ASPHALT) : PATH, // a smaller road lies a hair over a bigger one, so that it opens the kerb and the lines where it joins. A way for people on foot goes under any road that it crosses
        lift = brick ? (brick === BROWNS ? 0.19 : 0.14) + mix(r, 8) * 0.0003 : car ? (kind === 7 ? 0.1 : 0.115 + kind * 0.003) + mix(r, 8) * 0.0003 : 0.08, sort = brick ? BRICKS : tarred ? LANES : car && !grit ? (kind === 7 ? (C.laine.brick.has(r) ? BRICKS : PLAIN) : LANES) : TRACK;
      grassy = C.kemp.verge.has(r), stone = r === C.crescent.road ? BLOCKS : C.queens.red.has(r) || C.laine.red.has(r) ? RUSTY : PAVE;
      const here = (x, z) => x >= x0 && x < x0 + CHUNK && z >= z0 && z < z0 + CHUNK;
      const loose = z0 < -1400 && C.bypass?.parts(i, m), own = C.bypass?.main.has(r) || C.bypass?.slips.has(r); // on a bridge of the bypass or in its tunnel bypassdraw.js draws it
      for (let q = 0, e = loose ? loose.length : m; q < e; q++) {
        const [t0, t1] = loose ? loose[q] : [q / m, (q + 1) / m], X0 = ax + (bx - ax) * t0, Z0 = az + (bz - az) * t0, X1 = ax + (bx - ax) * t1, Z1 = az + (bz - az) * t1;
        if (!here((X0 + X1) / 2, (Z0 + Z1) / 2) || C.station.inside((X0 + X1) / 2, (Z0 + Z1) / 2) || (z0 > 400 && C.shore.over(X0, Z0, X1, Z1))) continue; // the station has its own floor
        if (z0 > 400 && !car) { const n = l / m || 1, W = C.path(r) === 1 && !C.ring.has(r) ? 2.6 : w, ex = (-(Z1 - Z0) / n) * W * 0.5, ez = ((X1 - X0) / n) * W * 0.5; if (C.shore.over(X0 - ex, Z0 - ez, X0 + ex, Z0 + ez) || C.shore.over(X1 - ex, Z1 - ez, X1 + ex, Z1 + ez) || C.shore.over(X0 - ex, Z0 - ez, X1 + ex, Z1 + ez) || C.shore.over(X0 + ex, Z0 + ez, X1 - ex, Z1 - ez)) continue; } // half of it would hang over the edge of the wall
        const clear = (!first || q > 0) && (!last || q < m - 1);
        const bike = C.roadBike[r];
        const red = C.london.red.has(r) || C.kemp.red.has(r); // double red lines
        if (bike === 64) { // a crossing for bicycles: two rows of white squares over the road
          const len = l / m, dx = (X1 - X0) / len, dz = (Z1 - Z0) / len;
          for (let t = 0.3; t < len - 0.3; t += 1) for (const o of [-1.2, 1.2]) strip(X0 + dx * t, Z0 + dz * t, X0 + dx * (t + 0.5), Z0 + dz * (t + 0.5), 0.45, 0.17, WHITE, 1, o, 1);
          continue;
        }
        if (C.path(r)) {
          if (under((X0 + X1) / 2, (Z0 + Z1) / 2)) continue;
          // in short lengths where it goes up a kerb
          const wide = C.path(r) > 1 || C.ring.has(r) ? w : 2.6, hs = [0, 0.25, 0.5, 0.75, 1].map(t => C.raise(X0 + (X1 - X0) * t, Z0 + (Z1 - Z0) * t)), cuts = Math.max(...hs) - Math.min(...hs) > 0.02 ? Math.max(1, Math.round(l / m / 0.7)) : 1;
          for (let g = 0; g < cuts; g++) { const [a, b] = [g / cuts, (g + 1) / cuts]; strip(X0 + (X1 - X0) * a, Z0 + (Z1 - Z0) * a, X0 + (X1 - X0) * b, Z0 + (Z1 - Z0) * b, wide, 0.108, WHITE, 1, 0, Math.max(...hs) ? 6 : 2, C.ring.has(r) ? RING : LOOKS[C.path(r)], wide / 2); }
          if (C.ring.has(r)) {
            // ribbed paving across it now and then, so that people who cannot see know where they are
            if (mix(i * 16 + q, 9) === 0 && l / m > 2.6) { const L = l / m, dx = (X1 - X0) / L, dz = (Z1 - Z0) / L; for (let g = 0; g < 9; g++) { const t = 0.3 + g * 0.16; strip(X0 + dx * t, Z0 + dz * t, X0 + dx * (t + 0.09), Z0 + dz * (t + 0.09), w - 0.3, 0.135, PALEST, 1, 0, 1); } }
            else if (l / m > 2.6 && mix(i * 16 + q, 14) === 1) { const L = l / m, dx = (X1 - X0) / L, dz = (Z1 - Z0) / L; bicycle((X0 + X1) / 2 + dz * 1.1, (Z0 + Z1) / 2 - dx * 1.1, dx, dz, 0.135, 0.8); }
            continue;
          }
          // shared with people: a bicycle now and then, in the middle, or on its own side of the line
          if (C.path(r) > 1) {
            if (l / m > 2.6 && mix(i * 16 + q, 14) === 1) { const L = l / m, dx = (X1 - X0) / L, dz = (Z1 - Z0) / L, o = C.path(r) > 2 ? w / 4 : 0; bicycle((X0 + X1) / 2 + dz * o, (Z0 + Z1) / 2 - dx * o, dx, dz, 0.135, 0.8); }
            continue;
          }
          if (l / m > 2.6 && mix(i * 16 + q, 10) === 0) { const dx = (X1 - X0) / (l / m), dz = (Z1 - Z0) / (l / m); bicycle((X0 + X1) / 2 + dz * 0.64, (Z0 + Z1) / 2 - dx * 0.64, dx, dz, 0.135, 0.75), bicycle((X0 + X1) / 2 - dz * 0.64, (Z0 + Z1) / 2 + dx * 0.64, -dx, -dz, 0.135, 0.75); }
          continue;
        }
        if (bike & 16 && l / m > 5 && mix(i * 16 + q, 4) === 0) for (const s of one ? [-1] : [-1, 1]) {
          const dx = (X1 - X0) / (l / m), dz = (Z1 - Z0) / (l / m);
          bicycle((X0 + X1) / 2 - dz * s * w * 0.27, (Z0 + Z1) / 2 + dx * s * w * 0.27, -dx * s, -dz * s, 0.165);
        }
        if (bike & 3) for (const s of [-1, 1]) {
          // a lane on this side, and the pavement outside it
          const o = C.lane(r, s), e = w / 2 + o;
          if (o) {
            strip(X0, Z0, X1, Z1, o + 0.2, 0.108, WHITE, 1, s * (w / 2 + o / 2 - 0.1), 1, o > 2 ? APART : BIKE, w / 2);
            const dx = (X1 - X0) / (l / m), dz = (Z1 - Z0) / (l / m), way = one || s < 0 ? 1 : -1, b = e - 0.78;
            if (l / m > 4 && mix(i * 16 + q, 5) === 0) bicycle((X0 + X1) / 2 - dz * s * b, (Z0 + Z1) / 2 + dx * s * b, dx * way, dz * way, 0.135);
          }
          if (red) for (const q of [0.16, 0.34]) strip(X0, Z0, X1, Z1, 0.09, 0.15, REDLINE, 1, s * (e - q), 1);
          if (walk) pave(i, X0, Z0, X1, Z1, s, e);
        }
        else if (walk) pave(i, X0, Z0, X1, Z1, 1, w / 2), pave(i, X0, Z0, X1, Z1, -1, w / 2);
        // where a way for people on foot crosses a road it stops at the kerb
        const cut = (kind === 7 && Array.from({ length: Math.ceil(l / m / 0.5) }, (_, g, n = Math.ceil(l / m / 0.5)) => [g / n, (g + 1) / n, C.crossed(X0 + ((X1 - X0) * (g + 0.5)) / n, Z0 + ((Z1 - Z0) * (g + 0.5)) / n)])) || [];
        if (cut.some(g => g[2])) { for (const [a, b, gone] of cut) if (!gone) strip(X0 + (X1 - X0) * a, Z0 + (Z1 - Z0) * a, X0 + (X1 - X0) * b, Z0 + (Z1 - Z0) * b, w, lift, color, 1, 0, 2, sort, w / 2); }
        else strip(X0, Z0, X1, Z1, w, lift, red ? REDLINE : color, 1, 0, 2, sort !== LANES ? sort : own || !clear ? TAR : kind < 4 && !(bike & 3) && !C.preston.mid.has(r) ? EDGED : LANES, w / 2);
        if (own) { roadLines(C, strip, r, C.bypass.along(i) + t0 * l, X0, Z0, X1, Z1); continue; }
        // drains at the kerb, and iron covers in the road
        if (car && kind < 6 && l / m > 3) {
          const id = mix(i * 16 + q, 12), dx = (X1 - X0) / (l / m), dz = (Z1 - Z0) / (l / m), mx = (X0 + X1) / 2, mz = (Z0 + Z1) / 2;
          const lid = (o, a, b, sort) => { for (const [s, t] of [[1, 1], [1, -1], [-1, -1], [1, 1], [-1, -1], [-1, 1]]) { const x = mx + dx * a * s - dz * (o + b * t), z = mz + dz * a * s + dx * (o + b * t); (R.tag = [sort, 128 + b * t * 8, 0, a * s]), R.v(x - x0, C.base(x, z) + 0.155, z - z0, 0, 1, 0, WHITE, 1, x / 6, z / 6); } };
          if (id < 4) lid((id & 1 ? 1 : -1) * (w / 2 - 0.2), 0.26, 0.18, DRAIN);
          if (id > 8) lid((id - 10) * w * 0.17, 0.37, 0.37, COVER);
        }
        if (car && kind < 6 && clear) {
          const mx = (X0 + X1) / 2, mz = (Z0 + Z1) / 2, f = 0.22;
          if (w > 6.4 && kind !== 4) strip(mx + (X0 - mx) * f * 2, mz + (Z0 - mz) * f * 2, mx + (X1 - mx) * f * 2, mz + (Z1 - mz) * f * 2, 0.16, 0.16, WHITE, 1, -(C.preston.mid.get(r)?.dash ?? 0), 1);
          if (kind < 2 && !one && !red) for (const s of [-1, 1]) strip(mx + (X0 - mx) * 0.4, mz + (Z0 - mz) * 0.4, mx + (X1 - mx) * 0.4, mz + (Z1 - mz) * 0.4, 0.1, 0.16, WHITE, 1, (s * w) / 4, 1);
        }
      }
      if (C.roadBike[r] > 31) {
        if (C.path(r)) for (const [x, z] of last ? [[ax, az], [bx, bz]] : [[ax, az]]) if (here(x, z) && !under(x, z)) C.ring.has(r) ? disc(x, z, w / 2, 0.1, WHITE, RING, 250) : disc(x, z, C.path(r) > 1 ? w / 2 : 1.3, 0.1, WHITE, C.path(r) > 1 ? SHARED : BIKE, 250);
        if (++c % 4 === 0) yield;
        continue;
      }
      if (!first && (walk || C.roadBike[r] & 3) && here(ax, az)) bend(i, ax, az, w, r, walk);
      const shown = (x, z) => here(x, z) && !(loose && C.bypass.level(r, x, z) !== null) && !C.station.inside(x, z) && !(kind === 7 && C.crossed(x, z));
      if (shown(ax, az)) disc(ax, az, w / 2, lift - 0.006, color, car && sort === LANES ? TAR : sort), walk && (first || turnAt(i - 1, i) < 0.99) && corner(ax, az, w / 2 + Math.max(C.lane(r, 1), C.lane(r, -1)));
      if (last && shown(bx, bz)) disc(bx, bz, w / 2, lift - 0.006, color, car && sort === LANES ? TAR : sort), walk && corner(bx, bz, w / 2 + Math.max(C.lane(r, 1), C.lane(r, -1)));
      if (++c % 4 === 0) yield;
    }
    yield;
    // buildings
    const W = new Pen(true, true), S = new Pen(false), F = new Pen(true), T = new Pen(true), Q = C.buildPts, pens = { W, S, F, T, letters: this.letters, light: this.light };
    c = 0;
    for (const b of C.buildChunks.in(k)) {
      if (C.byHand.has(b)) continue;
      const s = C.buildAt[b], e = C.buildAt[b + 1], p = [];
      const ground = [];
      let lo = 1e9, hi = -1e9;
      for (let i = s; i < e; i++) {
        const x = Q[i * 2] * u, z = Q[i * 2 + 1] * u, y = C.surface(x, z);
        ground.push(y + C.raise(x, z) * 1.2);
        lo = Math.min(lo, y);
        hi = Math.max(hi, y);
        p.push([x - x0, z - z0]);
      }
      // a front that is drawn straight, though the map's outline goes round its bays (marineparade.js)
      const own = C.own.get(b), keep = own?.keep, side = own?.sides ?? C.wallSide.subarray(s, e), q = keep ? keep.map(i => p[i]) : p, signs = C.signsOn.get(b);
      const ways = C.waysOn.get(b), was = ways && [W.n, S.n, F.n];
      house(pens, { b, p: q, ground: keep ? keep.map(i => ground[i]) : ground, side, lo, hi, look: C.looks[C.buildLook[b] & 15], shop: !!(C.buildLook[b] & 32), tall: C.buildTall[b] / 2, signs: keep ? signs?.map(v => [v[0], Math.max(0, keep.indexOf(v[1])), ...v.slice(2)]) : signs, own, x: q[0][0] + x0, z: q[0][1] + z0 });
      if (ways) {
        [W, S, F].forEach((pen, j) => cutWays(pen, was[j], ways, x0, z0));
        for (const w of ways) if (w.on.values().next().value === b) drawWay(pens, w, x0, z0, Math.min(C.surface(w.x, w.z), C.surface(...w.to)), col(own?.color ?? '#efe6d2'), mix(b, 251));
      }
      apron(q, side, C.looks[C.buildLook[b] & 15]);
      if (++c % 2 === 0) yield;
    }
    yield;
    // trees, each as its kind (trees.js)
    c = 0;
    const at = C.trees;
    for (const i of C.treeChunks.in(k)) {
      const X = at[i] * u, Z = at[i + 1] * u, code = C.treeKind[i / 2], big = i >= C.bigTrees;
      tree(F, S, { x: X - x0, y: C.base(X, Z), z: Z - z0, i, code, light: this.light, big, room: code & 31 && C.wallNear(X, Z, 9),
        s: big ? 1.65 + mix(i, 100) / 220 : (0.75 + mix(i, 100) / 130) * (C.smallTree(X, Z) ? 0.45 : 1), leaf: Math.hypot(X - 1876, Z + 58) < 2 ? PLUM : onVerge(X, Z) ? SHADY[mix(i + 3, 4)] : undefined });
      if (++c % 20 === 0) yield;
    }
    R.tag = [PAINT, 128, 0, 0];
    this.marks.draw(k, (q, yellow) => {
      // always face up, whichever way round the corners were given
      const up = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0;
      for (const j of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const [x, z] = q[j]; R.v(x - x0, C.base(x, z) + 0.165, z - z0, 0, 1, 0, yellow ? YELLOW : WHITE, 1, x / 6, z / 6); }
    });
    drawLondon(C, k, x0, z0, S, R);
    if (k === C.treeChunks.cell(1345, -65)) drawCarPark(C, x0, z0, pens);
    for (const E of [C.edge, C.queensEdge, C.fresh, C.ditchling]) drawParkEdge(C, k, x0, z0, pens, R, this.light, E);
    drawSquareEdge(C, k, x0, z0, pens, this.light);
    R.tag = [PAINT, 128, 0, 0];
    yield* street(C, k, x0, z0, pens, R, this.light);
    if (C.bypass) yield* drawBypass(C, k, x0, z0, pens, R, this.light);
    const D = new Pen(true);
    seawall(C, x0, z0, D);
    const A = new Pen(true);
    if (C.shore) terrace(C, x0, z0, A, D);
    if (A.n) add(A, this.mats.terrace, null, true);
    add(D, this.mats.shore, null, true);
    yield;
    if (C.rail) yield* railway(C, k, x0, z0, pens, R, this.light, span);
    add(W, this.mats.wall, null, true);
    add(R, this.mats.road);
    add(F, this.mats.leaf, null, true);
    yield;
    const sizes = S.sift();
    yield;
    add(S, this.mats.solid, null, true);
    if (S.n) group.userData.fine = [group.children.at(-1).geometry, sizes];
    add(T, this.letters.material);
    group.traverse(o => o.updateMatrix());
    return group;
  }
  // the whole map in squares of 64 m, a little low, with holes where the real thing stands
  farMesh() {
    const C = this.city, s = 8, nx = (C.nx - 1) / s, nz = (C.nz - 1) / s, P = new Pen(false), town = col('#8e8271'), field = GROUND[5], sand = GROUND[4];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const a = i * s, b = j * s, q = b * C.nx + a, h = C.high[q], g = (x, y) => C.high[Math.min(C.nz - 1, Math.max(0, y)) * C.nx + Math.min(C.nx - 1, Math.max(0, x))];
        const dx = g(a - s, b) - g(a + s, b), dz = g(a, b - s) - g(a, b + s), l = Math.hypot(dx, 128, dz), kind = C.cover[q];
        P.v(C.x0 + a * C.cell, h < 0.5 ? -8 : h - 3 - C.pit.depth(C.x0 + a * C.cell, C.z0 + b * C.cell), C.z0 + b * C.cell, dx / l, 128 / l, dz / l, kind < 2 ? town : kind === 4 ? sand : kind === 5 ? field : GROUND[kind], 0.94);
      }
    this.farN = [nx, nz];
    this.far = P.mesh(this.mats.solid, [0, 1, 2], true);
    this.scene.add(this.far);
    this.farHoles();
  }
  farHoles() {
    const [nx, nz] = this.farN, b = this.city.roadChunks, ix = new Uint32Array(nx * nz * 6);
    let n = 0;
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        if (this.live.has((j >> 2) * b.nx + (i >> 2))) continue;
        const q = j * (nx + 1) + i;
        ix[n++] = q; ix[n++] = q + nx + 1; ix[n++] = q + 1; ix[n++] = q + 1; ix[n++] = q + nx + 1; ix[n++] = q + nx + 2;
      }
    this.far.geometry.dispose();
    this.far.geometry.setIndex(new THREE.BufferAttribute(ix.slice(0, n), 1));
  }
}
export { Pen };
