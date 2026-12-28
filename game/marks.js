// What is painted where roads meet: give way lines on the smaller road, stop lines, arrows and yellow boxes at traffic lights.
const u16 = 65536;

export class Marks {
  constructor(city) {
    this.city = city;
    this.by = new Map();
    const P = city.roadPts, A = city.roadAt, u = 1 / city.unit, nodes = new Map(), lights = new Map(), sq = (x, z) => Math.floor(x / 32) * 4096 + Math.floor(z / 32);
    for (let i = 0; i < city.thingKind.length; i++) if (city.thingKind[i] === 2) { const x = city.things[i * 2] * u, z = city.things[i * 2 + 1] * u, k = sq(x, z); (lights.get(k) || lights.set(k, []).get(k)).push([x, z]); }
    const lit = (x, z) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((lights.get(sq(x + i * 32, z + j * 32)) || []).some(q => Math.hypot(q[0] - x, q[1] - z) < 17)) return true; return false; };
    for (let r = 0; r < city.roadLen.length; r++) {
      if ((city.roadKind[r] & 31) > 6) continue;
      for (const [i, way] of [[A[r], 1], [A[r + 1] - 1, -1]]) { const k = P[i * 2] * u16 + P[i * 2 + 1]; (nodes.get(k) || nodes.set(k, []).get(k)).push([r, i, way]); }
    }
    for (const ends of nodes.values()) {
      if (ends.length < 3) continue;
      const x = P[ends[0][1] * 2] * u, z = P[ends[0][1] * 2 + 1] * u, arms = ends.map(([r, i, way]) => ({ r, i, way, kind: city.roadKind[r] & 31, one: city.roadKind[r] & 32, w: city.roadWide[r] / 10, ...this.along(r, i, way, 9) }));
      // the main road is the straightest pair of the biggest sort
      let best = -9, main = [];
      for (const a of arms) for (const b of arms) if (a !== b) { const s = -(a.dx * b.dx + a.dz * b.dz) * 1.5 - Math.max(a.kind, b.kind) * 0.9 - Math.min(a.kind, b.kind) * 0.4; if (s > best) (best = s), (main = [a, b]); }
      const wide = Math.max(main[0].w, main[1].w), light = lit(x, z) && main[0].kind < 5;
      for (const a of arms) {
        if ((a.one && a.way > 0) || (!light && main.includes(a))) continue; // nobody comes towards the junction on it, or it goes first
        const across = Math.abs(a.dx * main[0].dz - a.dz * main[0].dx);
        if (!main.includes(a) && across < 0.5) continue; // it joins at a slant
        const side = main.includes(a) ? Math.max(...arms.filter(b => !main.includes(b)).map(b => b.w)) : wide, d = side / 2 / Math.max(0.6, main.includes(a) ? 1 : across) + (light ? 2.6 : 0.5);
        if (a.long < d + 5) continue;
        this.add({ sort: light ? 'stop' : 'give', ...this.along(a.r, a.i, a.way, d), w: a.w, one: !!a.one, big: main[0].kind < 4, lanes: a.w > 10 || (a.one && a.w > 6.8) ? 2 : 1, road: a.long > d + 16 });
      }
      if (light && arms.filter(a => a.kind < 4).length > 2) this.add({ sort: 'box', x, z, dx: main[0].dx, dz: main[0].dz, w: wide - 0.6, l: Math.max(...arms.filter(b => !main.includes(b)).map(b => b.w)) });
    }
  }
  add(m) {
    const k = this.city.roadChunks.cell(m.x, m.z), l = this.by.get(k);
    l ? l.push(m) : this.by.set(k, [m]);
  }
  // the place d metres from an end of a road, and which way the road goes there, away from that end
  along(r, i, way, d) {
    const C = this.city, P = C.roadPts, u = 1 / C.unit, stop = way > 0 ? C.roadAt[r + 1] - 1 : C.roadAt[r];
    let long = 0, o = null, dx = 0, dz = 0, x = P[i * 2] * u, z = P[i * 2 + 1] * u;
    for (; i !== stop && long < 60; i += way) {
      const bx = P[(i + way) * 2] * u, bz = P[(i + way) * 2 + 1] * u, l = Math.hypot(bx - x, bz - z) || 0.01;
      (dx = (bx - x) / l), (dz = (bz - z) / l);
      if (!o && long + l >= d) o = { x: x + dx * (d - long), z: z + dz * (d - long), dx, dz };
      long += l;
      (x = bx), (z = bz);
    }
    return { ...(o || { x, z, dx, dz }), long };
  }
  // quad(four corners, yellow): called for each piece of paint in a square of the map
  draw(k, quad) {
    for (const m of this.by.get(k) || []) {
      // a: metres back from the line. b: metres to the left of the middle, as someone driving up to it sees it
      const { dx, dz } = m, at = (a, b) => [m.x + dx * a - dz * b, m.z + dz * a + dx * b], bar = (a0, a1, b0, b1, y) => quad([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], y), line = (a0, b0, a1, b1, w, y) => { const l = Math.hypot(a1 - a0, b1 - b0) || 1, p = (-(b1 - b0) / l) * w * 0.5, q = ((a1 - a0) / l) * w * 0.5; quad([at(a0 - p, b0 - q), at(a1 - p, b1 - q), at(a1 + p, b1 + q), at(a0 + p, b0 + q)], y); };
      const h = m.w / 2 - 0.25, from = m.one ? -h : 0.1;
      if (m.sort === 'give') {
        for (const a of [0, 0.38]) for (let b = from; b < h - 0.2; b += 0.9) bar(a, a + 0.18, b, Math.min(h, b + 0.6));
        if (m.big && m.road) { const c = m.one ? 0 : m.w / 4; line(3, c - 0.62, 3, c + 0.62, 0.22), line(3, c - 0.6, 6.4, c, 0.17), line(3, c + 0.6, 6.4, c, 0.17); }
        if (!m.one) bar(1.2, 5, -0.06, 0.06);
      } else if (m.sort === 'stop') {
        bar(0, 0.32, from, h);
        if (!m.one) bar(0.4, 7, -0.06, 0.06);
        if (m.road) for (let q = 0; q < m.lanes; q++) {
          const c = m.one ? (m.lanes === 2 ? (q - 0.5) * m.w * 0.5 : 0) : m.lanes === 2 ? m.w * (q ? 0.375 : 0.125) : m.w / 4;
          bar(9, 12.4, c - 0.08, c + 0.08), quad([at(7.4, c), at(9.1, c - 0.36), at(9.1, c + 0.36), at(7.4, c)]);
        }
      } else {
        const a = m.l / 2, b = h;
        for (const s of [-1, 1]) bar(-a, a, s * b - 0.06, s * b + 0.06, true), bar(s * a - 0.06, s * a + 0.06, -b, b, true);
        for (let c = -a - b + 1.6; c < a + b - 0.5; c += 1.9) for (const s of [-1, 1]) {
          // a slanting line, cut off at the edges of the box
          const lo = Math.max(-a, c - b), hi = Math.min(a, c + b);
          if (hi - lo > 0.4) line(lo, s * (c - lo), hi, s * (c - hi), 0.1, true);
        }
      }
    }
  }
}
