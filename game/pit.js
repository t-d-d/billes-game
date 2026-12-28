// The middle of The Level lies a metre lower than the path round it. A stone wall holds up the edge, two metres in from the path,
// and every path that leads in slopes down through a gap in it. This says how much lower the ground is, and where the wall stands.
import { within } from './skate.js';
import { PIT, RAMPS } from './leveldata.js';

export const DEEP = 1, LONG = 12, SIDE = 2.6; // metres: how deep, how long a slope is, and how wide the grass bank beside one
const CELL = 4, X0 = Math.min(...PIT.map(p => p[0])) - 1, X1 = Math.max(...PIT.map(p => p[0])) + 1, Z0 = Math.min(...PIT.map(p => p[1])) - 1, Z1 = Math.max(...PIT.map(p => p[1])) + 1, NX = Math.ceil((X1 - X0) / CELL);
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

export class Pit {
  constructor() {
    this.cells = new Map(); // by square: 0 not in it, 1 at the bottom, 2 has to be worked out
  }
  // 0 at the top of a slope and beside it, 1 and more at the bottom
  slope(x, z) {
    let best = 9;
    for (const [half, q] of RAMPS) {
      let near = 1e9, along = 0, gone = 0;
      if (Math.abs(x - q[0][0]) > 40 || Math.abs(z - q[0][1]) > 40) continue;
      for (let i = 0; i + 1 < q.length; i++) {
        const dx = q[i + 1][0] - q[i][0], dz = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dz), t = clamp(((x - q[i][0]) * dx + (z - q[i][1]) * dz) / l / l), d = Math.hypot(x - q[i][0] - dx * t, z - q[i][1] - dz * t);
        if (d < near) (near = d), (along = gone + t * l);
        gone += l;
      }
      best = Math.min(best, Math.max(along / LONG, (near - half) / SIDE));
    }
    return best;
  }
  // how far the ground drops at a spot on the low side of the edge
  drop(x, z) { return DEEP * clamp(this.slope(x, z)); }
  // how much lower the ground is here than it would be
  depth(x, z) {
    if (x < X0 || x > X1 || z < Z0 || z > Z1) return 0;
    const i = ((x - X0) / CELL) | 0, j = ((z - Z0) / CELL) | 0, k = j * NX + i;
    let c = this.cells.get(k);
    if (c === undefined) {
      const X = X0 + (i + 0.5) * CELL, Z = Z0 + (j + 0.5) * CELL, d = within(PIT, X, Z), far = CELL * 0.71;
      this.cells.set(k, (c = d < -far ? 0 : d > far && this.slope(X, Z) > 1 + far / SIDE ? 1 : 2));
    }
    return c < 2 ? c * DEEP : within(PIT, x, z) > 0 ? this.drop(x, z) : 0;
  }
  // is any part of this square on the edge or on a slope?
  cuts(x, z, w) {
    if (x + w < X0 || x > X1 || z + w < Z0 || z > Z1) return false;
    const X = x + w / 2, Z = z + w / 2, far = w * 0.71, d = within(PIT, X, Z);
    return d > -far && (d < far || this.slope(X, Z) < 1 + far / SIDE);
  }
  edge(x, z) { return within(PIT, x, z); }
  // the wall stops anything that comes at it from below. From above there is nothing in the way. top is the ground up there
  stop(x, z, r, y, top, hit) {
    if (x < X0 - 2 || x > X1 + 2 || z < Z0 - 2 || z > Z1 + 2) return;
    let near = 1e9, nx = 0, nz = 0;
    for (let i = 0, j = PIT.length - 1; i < PIT.length; j = i++) {
      const [ax, az] = PIT[j], dx = PIT[i][0] - ax, dz = PIT[i][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), a = x - ax - dx * t, b = z - az - dz * t, d = Math.hypot(a, b);
      if (d < near) (near = d), (nx = a), (nz = b);
    }
    if (near > 3 || near < 1e-6) return;
    const s = within(PIT, x, z) > 0 ? 1 : -1, d = near * s;
    if (d > r || this.drop(x - nx, z - nz) < 0.3 || y > top - 0.25) return;
    hit((nx / near) * s, (nz / near) * s, Math.min(r - d, 0.15));
  }
  // the wall in lengths of about a metre: [x, z, how high it is there]
  wall() {
    const o = [];
    for (let i = 0; i < PIT.length; i++) {
      const a = PIT[i], b = PIT[(i + 1) % PIT.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k < n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n; o.push([x, z, this.drop(x, z)]); }
    }
    return o;
  }
}
