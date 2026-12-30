// Parked cars along the side streets, half on the kerb. The same street always has the same ones, and they are only
// worked out for the squares near the player. Numbers only, no drawing.
import { CHUNK, mix } from './city.js';
import { keepClear } from './carpark.js';

const PITCH = 5.9; // metres from one to the next
export class Parked {
  constructor(city) {
    this.city = city;
    this.known = new Map();
    // no parking close to where roads meet, at crossings, lights and stops
    this.keep = new Map();
    const u = 1 / city.unit, P = city.roadPts, A = city.roadAt, seen = new Map();
    const keep = (x, z, r) => { const k = this.square(x, z), l = this.keep.get(k); l ? l.push([x, z, r]) : this.keep.set(k, [[x, z, r]]); };
    for (let r = 0; r < city.roadLen.length; r++) {
      if ((city.roadKind[r] & 31) > 8) continue;
      for (const i of [A[r], A[r + 1] - 1]) seen.set(P[i * 2] * 65536 + P[i * 2 + 1], (seen.get(P[i * 2] * 65536 + P[i * 2 + 1]) || 0) + 1);
    }
    for (let r = 0; r < city.roadLen.length; r++) for (const i of [A[r], A[r + 1] - 1]) if (seen.get(P[i * 2] * 65536 + P[i * 2 + 1]) !== 2 && (city.roadKind[r] & 31) < 9) keep(P[i * 2] * u, P[i * 2 + 1] * u, 11);
    for (let i = 0; i < city.thingKind.length; i++) if (city.thingKind[i] > 0 && city.thingKind[i] < 4) keep(city.things[i * 2] * u, city.things[i * 2 + 1] * u, city.thingKind[i] === 1 ? 17 : 12);
  }
  square(x, z) { return Math.floor(x / 32) * 4096 + Math.floor(z / 32); }
  free(x, z) {
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [a, b, r] of this.keep.get(this.square(x + i * 32, z + j * 32)) || []) if (Math.hypot(a - x, b - z) < r) return false;
    return true;
  }
  // narrow streets have them on one side only, so that there is room to drive by; which side is the same every time
  side(r) { return mix(r + 11, 2) ? 1 : -1; }
  both(r, w) { return w > 7.2 && mix(r + 5, 3) > 0; }
  // the cars of one square of the map
  in(k) {
    let l = this.known.get(k);
    if (l) return l;
    l = [];
    const C = this.city, B = C.roadChunks, u = 1 / C.unit, P = C.roadPts;
    for (const i of B.in(k)) {
      const r = C.roadOf[i], kind = C.roadKind[r] & 31, w = C.roadWide[r] / 10;
      if ((kind !== 4 && kind !== 5) || w < 7 || w > 8 || C.lane(r, 1) || C.lane(r, -1)) continue;
      const ax = P[i * 2] * u, az = P[i * 2 + 1] * u, bx = P[i * 2 + 2] * u, bz = P[i * 2 + 3] * u, l2 = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l2, dz = (bz - az) / l2, n = Math.floor((l2 - 1) / PITCH), both = this.both(r, w), full = (both ? 35 : 52) + mix(r * 7 + 3, 45);
      for (let q = 0; q < n; q++) for (const s of [1, -1]) {
        const id = i * 64 + q * 2 + (s > 0 ? 1 : 0);
        if (mix(id, 100) >= full || (!both && s !== this.side(r))) continue;
        const t = 0.5 + PITCH * (q + 0.5) + (l2 - 1 - n * PITCH) / 2 + (mix(id + 5, 100) - 50) / 160, o = w / 2 + 0.1 + (mix(id + 9, 10) - 5) / 60, x = ax + dx * t + dz * o * s, z = az + dz * t - dx * o * s;
        if (B.cell(x, z) !== k || !this.free(x, z) || C.fresh?.lined(x, z) || (C.deck && keepClear(x, z))) continue;
        const on = C.road(x, z);
        if (!on || on.road !== r || C.indoors(x + dz * s, z - dx * s)) continue;
        if (C.posts.length && (C.postBins.get(C.roadBins.cell(x, z)) || []).some(p => Math.hypot(C.posts[p][0] - x, C.posts[p][1] - z) < 2.1)) continue;
        const sort = mix(id + 1, 100) < 58 ? 0 : mix(id + 1, 100) < 90 ? 1 : 2;
        l.push({ x, z, h: Math.atan2(dx, -dz) + (s > 0 ? 0 : Math.PI) + (mix(id + 2, 100) - 50) / 1500, sort, tint: mix(id + 3, 1000) / 1000, y: (C.surface(x, z) + C.surface(x - dz * s, z + dx * s)) / 2, gone: false });
      }
    }
    // those in the bays of Hanover Crescent, Preston Road and Freshfield Road
    for (const c of [...(C.bays || []), ...(C.preston?.cars || []), ...(C.fresh?.cars || [])]) if (B.cell(c.x, c.z) === k) l.push({ ...c, y: C.surface(c.x, c.z), gone: false });
    this.known.set(k, l);
    if (this.known.size > 90) this.known.delete(this.known.keys().next().value);
    return l;
  }
  // all within far of a place
  near(x, z, far) {
    const B = this.city.roadChunks, out = [];
    for (let i = Math.floor((x - far - B.x0) / CHUNK); i <= (x + far - B.x0) / CHUNK; i++)
      for (let j = Math.floor((z - far - B.z0) / CHUNK); j <= (z + far - B.z0) / CHUNK; j++)
        if (i >= 0 && j >= 0 && i < B.nx && j < B.nz) for (const c of this.in(j * B.nx + i)) if (!c.gone && Math.abs(c.x - x) < far && Math.abs(c.z - z) < far && Math.hypot(c.x - x, c.z - z) < far) out.push(c);
    return out;
  }
}
