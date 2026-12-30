// The Brighton and Hove bypass, as numbers: the barrier in its middle that nothing gets through, the bridges on which one road goes over another,
// and the tunnel. tools/bypass.py works out bypassdata.js. Nothing here draws: see bypassdraw.js.
import { SIGNS } from './bypasssigns.js';
import { AUX, DECKS, EAST, MIDDLE, SIDES, SLIPS, TUBES, WEST } from './bypassdata.js';
import { clamp } from './tilt.js';

const SQUARE = 32, BEAM = 0.4;                    // half as thick as a barrier counts for: more than it looks, so that nothing at full speed jumps it
export const TUBE = { half: 5.35, high: 6.7 };    // half as wide as a bore of the tunnel, and how high its roof is
export const LANE = 3.65, FAST = 28;              // where the white line at the edge is, from the middle of a carriageway; how fast people drive there

export class Bypass {
  constructor(city) {
    this.city = city;
    this.main = new Set([...EAST, ...WEST]);
    this.slips = new Set(SLIPS);
    this.bins = new Map(); // walls, by squares of 32 m
    this.levels = new Map(); // bridges and tunnel, by the same squares
    this.hung = new Map(); // for each road, what of it is not on the ground: from, to
    this.decks = DECKS.map(([pts, half, open, shut, road, from, to, sort, tar]) => ({ pts, half, open, shut, road, from, to, sort, tar }));
    this.tubes = TUBES.map(([pts, road, from, to]) => ({ pts, half: TUBE.half, road, from, to, tube: true }));
    for (const d of [...this.decks, ...this.tubes]) {
      let s = d.from;
      d.at = d.pts.map((p, i) => (i ? (s += Math.hypot(p[0] - d.pts[i - 1][0], p[1] - d.pts[i - 1][1])) : s));
      (this.hung.get(d.road) || this.hung.set(d.road, []).get(d.road)).push(d);
      for (let i = 0; i + 1 < d.pts.length; i++) this.note(this.levels, [...d.pts[i].slice(0, 2), ...d.pts[i + 1].slice(0, 2)], d.half + 26, d);
    }
    for (const [lines, w] of [[MIDDLE, BEAM], [SIDES, 0.3]]) for (const l of lines) for (let i = 0; i + 1 < l.length; i++) this.wall(l[i], l[i + 1], w, Math.min(l[i][2], l[i + 1][2]) - 2.5, Math.max(l[i][2], l[i + 1][2]) + 3);
    this.sides();
    this.portals = this.tubes.flatMap(t => [[t.pts[0], t.pts[1]], [t.pts.at(-1), t.pts.at(-2)]].map(([p, q]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { x: p[0], z: p[1], y: p[2], dx: (q[0] - p[0]) / l, dz: (q[1] - p[1]) / l }; }));
    for (const p of this.portals) for (const s of [1, -1]) this.wall([p.x - p.dz * s * TUBE.half, p.z + p.dx * s * TUBE.half], [p.x - p.dz * s * 22, p.z + p.dx * s * 22], 0.4, -1e9, p.y + 7.4);
    for (const t of this.tubes) for (let i = 0; i + 1 < t.pts.length; i++) for (const s of [1, -1]) this.wall(...this.edge(t, i, s * (t.half + 0.3)), 0.4, t.pts[i][2] - 3, t.pts[i][2] + TUBE.high + 0.4);
  }
  note(map, [ax, az, bx, bz], r, v) {
    for (let i = Math.floor((Math.min(ax, bx) - r) / SQUARE); i <= (Math.max(ax, bx) + r) / SQUARE; i++) for (let j = Math.floor((Math.min(az, bz) - r) / SQUARE); j <= (Math.max(az, bz) + r) / SQUARE; j++) { const k = i * 4096 + j, l = map.get(k); l ? l.includes(v) || l.push(v) : map.set(k, [v]); }
  }
  wall(a, b, w, from, to) { const q = [a[0], a[1], b[0], b[1], w, from, to]; this.note(this.bins, q, 2.5, q); }
  // a length of a bridge or bore, moved o metres to its right
  edge(d, i, o) { const [a, b] = [d.pts[i], d.pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / l) * o, z = ((b[0] - a[0]) / l) * o; return [[a[0] + x, a[1] + z, a[2]], [b[0] + x, b[1] + z, b[2]]]; }
  // The sides of the bridges: a parapet, but not between two that lie side by side. And the walls they rest on
  sides() {
    const middles = MIDDLE.flatMap(l => l.slice(1).map((p, i) => [l[i], p]));
    for (const d of this.decks) {
      d.rails = [];
      for (const s of [1, -1]) for (let i = 0; i + 1 < d.pts.length; i++) {
        const q = this.edge(d, i, s * (d.half - 0.15)), x = (q[0][0] + q[1][0]) / 2, z = (q[0][1] + q[1][1]) / 2, y = (q[0][2] + q[1][2]) / 2;
        if (this.decks.some(e => { const h = e !== d && this.on(e, x, z, 0.6); return h && Math.abs(h - y) < 1.5; })) continue;
        if (!d.sort && middles.some(([a, b]) => { const X = b[0] - a[0], Z = b[1] - a[1], t = clamp(((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z || 1)); return Math.hypot(x - a[0] - X * t, z - a[1] - Z * t) < 1.6; })) continue;
        d.rails.push([i, s]);
        this.wall(q[0], q[1], 0.35, y - 1.6, y + 3);
      }
      // what is below is stopped by the walls at the two ends
      for (const [i, end, on] of [[0, 0, d.open], [d.pts.length - 2, 1, d.shut]]) if (!on) { const y = d.pts[end ? d.pts.length - 1 : 0][2]; this.wall(this.edge(d, i, d.half)[end], this.edge(d, i, -d.half)[end], 0.3, -1e9, y - 2); }
    }
  }
  // the city is ready: what stands beside and in the middle of the bypass. Called once the map can say how high its ground is
  finish() {
    const C = this.city, u = 1 / C.unit;
    this.piers = [];
    for (const d of this.decks) if (d.sort > 1) {
      const a = d.pts[0], b = d.pts.at(-1), name = C.names[C.roadName[d.road]];
      if (d.pts.length < 4) continue;
      const hit = MIDDLE.flatMap(l => l.slice(1).map((q, i) => { const p = l[i], x = b[0] - a[0], z = b[1] - a[1], X = q[0] - p[0], Z = q[1] - p[1], n = x * Z - z * X, t = ((p[0] - a[0]) * Z - (p[1] - a[1]) * X) / n, s = ((p[0] - a[0]) * z - (p[1] - a[1]) * x) / n; return t > 0 && t < 1 && s >= 0 && s <= 1 ? [a[0] + x * t, a[1] + z * t, p[2] + (q[2] - p[2]) * s] : null; })).find(q => q);
      if (!hit || this.on(d, hit[0], hit[1]) === null) continue;
      const y = this.on(d, hit[0], hit[1]);
      if (name === 'Ditchling Road') { this.piers.push({ x: hit[0], z: hit[1], y0: hit[2], y, arch: true, a: a.slice(0, 2), b: b.slice(0, 2), half: d.half }); continue; }
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
      for (const o of d.half > 3 ? [-d.half * 0.55, d.half * 0.55] : [0]) this.piers.push({ x: hit[0] + nx * o, z: hit[1] + nz * o, y0: hit[2], y1: y - 0.5 }), C.post(hit[0] + nx * o, hit[1] + nz * o, 0.6, y - 1);
    }
    // lamps: with two arms in the middle from before Devil's Dyke Road to past the London road, with one at the sides by Falmer
    this.lamps = [];
    let far = 20;
    for (const l of MIDDLE) for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]], n = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / n, dz = (b[1] - a[1]) / n;
      for (; far < n; far += 42) { const x = a[0] + dx * far, z = a[1] + dz * far; if (x > -1850 && x < 900 && !this.piers.some(p => Math.hypot(p.x - x, p.z - z) < 9)) this.lamps.push({ x, z, y: a[2] + ((b[2] - a[2]) * far) / n, dx, dz, arms: [-1, 1] }); }
      far -= n;
    }
    this.signs = [];
    for (const [name, way] of [['east', EAST], ['west', WEST]]) {
      const line = [];
      for (const r of way) for (let i = C.roadAt[r]; i < C.roadAt[r + 1]; i++) { const p = [C.roadPts[i * 2] * u, C.roadPts[i * 2 + 1] * u, r]; if (!line.length || Math.hypot(p[0] - line.at(-1)[0], p[1] - line.at(-1)[1]) > 0.1) line.push(p); }
      const at = s => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l) return { x: a[0] + ((b[0] - a[0]) * s) / l, z: a[1] + ((b[1] - a[1]) * s) / l, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l, w: C.roadWide[b[2]] / 20 }; s -= l; } };
      const long = p => { let s = 0, best = [1e9, 0]; for (let i = 0; i + 1 < line.length; i++) { const d = Math.hypot(line[i][0] - p[0], line[i][1] - p[1]); if (d < best[0]) best = [d, s]; s += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); } return best[1]; };
      const total = line.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);
      for (let s = 10; s < total; s += 45) {
        const q = at(s), x = q.x + q.dz * (q.w + 1.6), z = q.z - q.dx * (q.w + 1.6);
        if (q.x < 3950 || this.near(x, z) || this.clear(x, z) < 0.3 || this.added(x, z) < 0.6) continue;
        this.lamps.push({ x, z, y: C.floor(x, z), dx: q.dx, dz: q.dz, arms: [1] }), C.post(x, z, 0.15);
      }
      for (const s of SIGNS) if (s.way === name) {
        const q = at(long(s.exit) - s.back), left = Math.min(...s.boards.map(b => b.at - b.wide / 2)), right = Math.max(...s.boards.map(b => b.at + b.wide / 2));
        // a frame stands over the road; a sign on posts beside it, out as far as it takes to be clear of any tar
        let o = 0;
        if (!s.frame) for (o = -(q.w + 1.4 + right); o > -34; o -= 0.5) if ([left, 0, right].every(e => { const x = q.x - q.dz * (o + e), z = q.z + q.dx * (o + e); return this.clear(x, z) > 0.9 && this.added(x, z) > 0.9; })) break;
        const x = q.x - q.dz * o, z = q.z + q.dx * o, frame = s.frame ? [Math.min(left - 0.6, -q.w - 2.2), q.w + 1.1] : null;
        for (const e of frame || s.boards.flatMap(b => [b.at - b.wide * 0.3, b.at + b.wide * 0.3])) C.post(x - q.dz * e, z + q.dx * e, 0.25);
        this.signs.push({ x, z, y: C.floor(x, z), dx: q.dx, dz: q.dz, boards: s.boards, frame });
      }
    }
  }
  // how far a place is outside the short lanes at the slip roads. Less than 0: on one
  added(x, z) {
    this.short ??= AUX.reduce((m, l) => (l.slice(1).forEach((b, i) => this.note(m, [l[i][0], l[i][1], b[0], b[1]], 10, [l[i], b])), m), new Map());
    let e = 9;
    for (const [a, b] of this.short.get(Math.floor(x / SQUARE) * 4096 + Math.floor(z / SQUARE)) || []) { const X = b[0] - a[0], Z = b[1] - a[1], t = clamp(((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z || 1)); e = Math.min(e, Math.hypot(x - a[0] - X * t, z - a[1] - Z * t) - (a[2] + (b[2] - a[2]) * t) / 2); }
    return e;
  }
  // may a white line of road r be here? Not on the tar of another road, or of a short lane; r -1: of a short lane itself
  free(r, x, z) {
    const main = this.main.has(r), C = this.city;
    for (const [a, b, c, d, w, q] of this.roads.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64)) || []) {
      if (q === r || (main && this.main.has(q)) || (C.roadKind[q] & 31) > 6 || this.hung.get(q)?.some(h => this.on(h, x, z, 1) !== null)) continue;
      if (!main && r >= 0 && !this.main.has(q) && this.meet(r, q)) continue;
      const X = c - a, Z = d - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1));
      if (Math.hypot(x - a - X * t, z - b - Z * t) < w - 0.1) return false;
    }
    return r < 0 || this.added(x, z) > -0.05;
  }
  // does one of the two roads go on where the other ends?
  meet(r, q) { const C = this.city, P = C.roadPts, e = r => [C.roadAt[r], C.roadAt[r + 1] - 1].map(i => P[i * 2] * 65536 + P[i * 2 + 1]), a = e(r), b = e(q); return a[0] === b[1] || a[1] === b[0]; }
  // where the broken lines between the lanes are
  dashes(r) { return this.city.roadWide[r] > 110 ? [-1.83, 1.83] : [0]; }
  // how high the way is on a bridge or in a bore at a place, or null beside it
  on(d, x, z, more = 0) {
    const P = d.pts;
    for (let i = 0; i + 1 < P.length; i++) {
      const [ax, az, ay] = P[i], [bx, bz, by] = P[i + 1], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, t = ((x - ax) * dx + (z - az) * dz) / l;
      if (t < (i ? -0.4 : d.tube ? -2.6 : 0) || t > l + (i + 2 < P.length ? 0.4 : d.tube ? 2.6 : 0) || Math.abs((z - az) * dx - (x - ax) * dz) / l > d.half + more) continue;
      return ay + (by - ay) * clamp(t / l);
    }
    return null;
  }
  here(x, z) { return this.levels.get(Math.floor(x / SQUARE) * 4096 + Math.floor(z / SQUARE)); }
  // is there a bridge or a tunnel close by? Then it matters how high one is
  near(x, z) { return !!this.here(x, z); }
  // what one stands on. f: the ground, from: how high one is
  stand(x, z, f, from) {
    if (from > 1e8) return f;
    for (const d of this.here(x, z) || []) {
      const y = this.on(d, x, z);
      if (y === null) continue;
      if (d.tube ? from < y + TUBE.high + 0.3 && f > y : from > y - 0.8 && y > f) f = y;
    }
    return f;
  }
  // how high a road is here where it is on a bridge or in the tunnel, or null
  level(road, x, z) { for (const d of this.hung.get(road) || []) { const y = this.on(d, x, z, 1); if (y !== null) return y; } return null; }
  // which bore one is in, or null
  inside(x, z, y) { for (const d of this.here(x, z) || []) if (d.tube) { const h = this.on(d, x, z, 1); if (h !== null && y < h + TUBE.high && y > h - 3) return d; } return null; }
  solid(x, z, r, hit, y) {
    for (const [ax, az, bx, bz, w, from, to] of this.bins.get(Math.floor(x / SQUARE) * 4096 + Math.floor(z / SQUARE)) || []) {
      if (y !== null && (y < from || y > to)) continue;
      const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)), nx = x - ax - dx * t, nz = z - az - dz * t, d = Math.hypot(nx, nz);
      if (d < r + w && d > 1e-6) hit(nx / d, nz / d, r + w - d);
    }
  }
  // is a way not for people on foot? The bypass is not, nor a path that would run over it or that hangs over another road
  closed(i, ax, az, bx, bz) {
    const r = this.city.roadOf[i];
    if (this.main.has(r) || this.slips.has(r) || this.hung.has(r)) return true;
    for (let k = 0, n = Math.ceil(Math.hypot(bx - ax, bz - az) / 6); k <= n; k++) { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n; for (const [a, b, c, d, w, q] of this.roads.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64)) || []) if (this.main.has(q) && this.level(q, x, z) === null) { const X = c - a, Z = d - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1)); if (Math.hypot(x - a - X * t, z - b - Z * t) < w + 1) return true; } }
    return false;
  }
  // how far along its road point i is
  along(i) { const C = this.city, P = C.roadPts; let s = 0; for (let k = C.roadAt[C.roadOf[i]]; k < i; k++) s += Math.hypot(P[k * 2 + 2] - P[k * 2], P[k * 2 + 3] - P[k * 2 + 1]) / C.unit; return s; }
  // the parts of one straight piece of road that lie on the ground, as from and to between 0 and 1, in lengths of up to 8 m
  parts(i, m) {
    const C = this.city, r = C.roadOf[i], own = this.hung.get(r);
    if (!own) return null;
    const u = 1 / C.unit, P = C.roadPts;
    const s = this.along(i), l = Math.hypot(P[i * 2 + 2] - P[i * 2], P[i * 2 + 3] - P[i * 2 + 1]) * u || 1, cuts = [0, 1];
    for (const d of own) for (const q of d.tube ? [d.from - 2.3, d.to + 2.3] : [d.from, d.to]) if (q > s && q < s + l) cuts.push((q - s) / l);
    cuts.sort((a, b) => a - b);
    const o = [];
    for (let k = 0; k + 1 < cuts.length; k++) {
      const [a, b] = [cuts[k], cuts[k + 1]], q = s + ((a + b) / 2) * l;
      if (b - a < 1e-4 || own.some(d => q > d.from - (d.tube ? 2.3 : 0) && q < d.to + (d.tube ? 2.3 : 0))) continue;
      const n = Math.max(1, Math.ceil((b - a) * m));
      for (let j = 0; j < n; j++) o.push([a + ((b - a) * j) / n, a + ((b - a) * (j + 1)) / n]);
    }
    return o;
  }
  // the opening of the tunnel, where the ground would stand like a wall across the road
  hole(x, z) { return this.portals.some(p => { const a = (x - p.x) * p.dx + (z - p.z) * p.dz, b = Math.abs((z - p.z) * p.dx - (x - p.x) * p.dz); return a > -4 && a < 3 && b < TUBE.half + 1.2; }); }
  hides(x, z) { return this.signs.some(s => { const X = x - s.x, Z = z - s.z, a = -(X * s.dx + Z * s.dz), o = Z * s.dx - X * s.dz; return !s.frame && a > -3 && a < 70 && o > -6 && o < 5 + a * 0.12; }); }
  // fences of the map that are drawn by bypassdraw.js: crash barriers, and the low walls at the ends of the tunnel
  twice() {
    const C = this.city, u = 1 / C.unit, o = [], near = (x, z, max) => [...SIDES, ...MIDDLE].some(l => l.some((b, i) => { const a = l[i - 1]; if (!a) return false; const X = b[0] - a[0], Z = b[1] - a[1], t = clamp(((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z || 1)); return Math.hypot(x - a[0] - X * t, z - a[1] - Z * t) < max; }));
    for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
      const k = (i + (C.lineLen[l] >> 1)) * 2, x = C.linePts[k] * u, z = C.linePts[k + 1] * u;
      if (z > -1600) continue;
      if (C.metal.get(l) === 7 ? near(x, z, 1) : C.lineKind[l] === 1 && this.portals.some(p => Math.hypot(p.x - x, p.z - z) < 25)) o.push(l);
    }
    return o;
  }
  // Trees and bushes stand close on both sides for most of the way. Told as x, z and kind, for the list of the map
  green() {
    const C = this.city, u = 1 / C.unit, P = C.roadPts, o = [], roads = new Map(), near = new Set(), put = (k, v) => { if (!near.has(k)) return; const l = roads.get(k); l ? l.push(v) : roads.set(k, [v]); };
    for (const r of [...this.main, ...this.slips]) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) { const q = [0, 1, 2, 3].map(k => P[i * 2 + k] * u), n = Math.ceil(Math.hypot(q[2] - q[0], q[3] - q[1]) / 30) || 1; for (let j = 0; j <= n; j++) { const a = Math.floor((q[0] + ((q[2] - q[0]) * j) / n) / 64), b = Math.floor((q[1] + ((q[3] - q[1]) * j) / n) / 64); for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) near.add((a + e) * 4096 + b + f); } } // only what is near the bypass, to save memory
    for (let r = 0; r < C.roadLen.length; r++) { const w = C.roadWide[r] / 20; for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) { const q = [0, 1, 2, 3].map(k => P[i * 2 + k] * u); if (q[1] > -1500 && q[3] > -1500) continue; for (let a = Math.floor((Math.min(q[0], q[2]) - 9) / 64); a <= (Math.max(q[0], q[2]) + 9) / 64; a++) for (let b = Math.floor((Math.min(q[1], q[3]) - 9) / 64); b <= (Math.max(q[1], q[3]) + 9) / 64; b++) put(a * 4096 + b, [...q, w, r]); } }
    const clear = (x, z) => { let e = 99; for (const [a, b, c, d, w, r] of roads.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64)) || []) { const X = c - a, Z = d - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1)); e = Math.min(e, Math.hypot(x - a - X * t, z - b - Z * t) - w - (this.main.has(r) ? 1.6 : 0)); } return e; };
    this.clear = clear;
    // is it nearer to the bypass than to any other road?
    this.beside = (x, z) => { let e = 14, main = false; for (const [a, b, c, d, w, r] of roads.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64)) || []) { const X = c - a, Z = d - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1)), q = Math.hypot(x - a - X * t, z - b - Z * t) - w; if (q < e) e = q, main = this.main.has(r) || this.slips.has(r); } return main; };
    this.roads = roads;
    let n = 7;
    const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (const way of [EAST, WEST]) for (const r of way) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) {
      const ax = P[i * 2] * u, az = P[i * 2 + 1] * u, bx = P[i * 2 + 2] * u, bz = P[i * 2 + 3] * u, l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l;
      for (let t = rnd() * 5; t < l; t += 4.2 + rnd() * 3.4) {
        const x = ax + dx * t, z = az + dz * t, thin = Math.sin(x * 0.011 + z * 0.017) + Math.sin(x * 0.0043 - z * 0.006 + 2); // open stretches, as in the real place
        if (thin < -0.75) continue;
        for (const row of rnd() < 0.62 ? [0, 1] : [1]) {
          const e = 9.6 + row * 5.5 + rnd() * 4, X = x + dz * e, Z = z - dx * e; // to the left of whoever drives: the outside
          if (clear(X, Z) < 3 || C.indoors0?.(X, Z) || this.portals.some(p => Math.hypot(p.x - X, p.z - Z) < 30) || this.here(X, Z)?.some(d => !d.tube && this.on(d, X, Z, 5) !== null) || this.here(X, Z)?.some(d => d.tube)) continue;
          const v = rnd();
          o.push(X, Z, row ? (v < 0.4 ? 77 : v < 0.7 ? 84 : v < 0.85 ? 75 : 74) : v < 0.5 ? 52 : v < 0.8 ? 45 : 51);
        }
      }
    }
    // the hill comes down thick with bushes round both ends of the tunnel
    for (const p of this.portals) for (const s of [-1, 1]) for (let e = TUBE.half + 2.4; e < 21; e += 1.7) for (const out of [3.6, 6]) {
      if (out > 4 && rnd() < 0.5) continue;
      const a = s * (e + rnd()), b = out + rnd() * 1.2, X = p.x - p.dz * a - p.dx * b, Z = p.z + p.dx * a - p.dz * b;
      if (clear(X, Z) > 1.2) o.push(X, Z, rnd() < 0.5 ? 52 : rnd() < 0.6 ? 45 : 51);
    }
    return o;
  }
}
