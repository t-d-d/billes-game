// Round Sussex Square and Lewes Crescent: the gardens' iron railings on their stone kerb and the ways in, the railings round the houses' sunk yards,
// the back walls and garages of the mews streets, St Mark's Church, the white arch over the way into Sussex Mews, and the roof over the pumps on
// Eastern Road. Seen in photographs of August 2024. Only where things are: squareedgedraw.js draws them.
const LOOK = {
  privet: { hedge: 1.9, deep: 0.6 }, garden: { c: '#cfcabd', h: 0.24, cope: '#dbd7cb', piers: 0, bars: 1.05 }, flint: { c: '#b1aa9a', flint: 1, h: 1.25, cope: '#a9a294', piers: 0, solid: 1 }, tall: { c: '#a8a294', flint: 1, h: 2.1, cope: '#e6e3d9', piers: 5, pier: '#9a6a50', solid: 1 },
  white: { c: '#ecebe4', h: 2.35, cope: '#dcd9ce', piers: 0, solid: 1 }, higher: { c: '#ecebe4', h: 2.7, cope: '#dcd9ce', piers: 0, solid: 1 }, low: { c: '#ecebe4', h: 1.7, cope: '#dcd9ce', piers: 0, solid: 1 }, brick: { b: '#96604c', h: 0.75, cope: '#8f5a48', piers: 0 },
  back: { b: '#a0745a', h: 2.1, cope: '#b9a08a', piers: 6, solid: 1 }, fence: { boards: '#6b5844', h: 1.75, piers: 0 }, rails: { b: '#96604c', h: 0.4, cope: '#8f5a48', piers: 0, bars: 0.8, hedge: 1.3 },
};
const BLACK = '#2a2c30', DOOR = '#5d6f86', GARAGE = '#dfe0de', BLUE = '#8fb4c4';
// a wall: what it is like, its corners, the ways through it and the doors in it (how many metres along, how wide, how high, colour)
const WALLS = [
  ['flint', [[3133.2, 1493.6], [3176.6, 1509]], [[9.6, 3.6]]], ['brick', [[3101.2, 1481.6], [3120.8, 1489.4], [3132, 1493.1]], [[2, 2]]], ['brick', [[3136.6, 1507.2], [3143.2, 1509.6]]], ['fence', [[3148.2, 1512.6], [3156.6, 1515.7]]],
  ['low', [[3192, 1538], [3195.4, 1531.2], [3201.4, 1533.2]]],
  // behind the crescent, along Arundel Place
  ['white', [[3336.2, 1580.4], [3351.8, 1586.2], [3341.6, 1615.2], [3334.2, 1639.6]], [], [[22, 0.95, 2.05, BLACK], [27, 2.4, 2.1, GARAGE], [33, 0.95, 2.05, BLACK], [39.5, 2.4, 2.1, GARAGE], [45, 0.95, 2.05, BLACK], [51, 2.4, 2.1, GARAGE], [57, 0.95, 2.05, BLACK], [65, 2.4, 2.1, GARAGE], [71, 0.95, 2.05, BLACK]]],
  ['tall', [[3334.2, 1639.6], [3333.2, 1647], [3336.8, 1651], [3340.4, 1656.2]], [[12, 3]]], ['tall', [[3355.4, 1662.4], [3364.9, 1683.2]], [[11.5, 4.6]]], ['tall', [[3345.8, 1677.5], [3357.6, 1689.4]], [[8, 3]]],
  ['higher', [[3354, 1742.8], [3427, 1769]], [], [[4, 0.95, 2.05, BLACK], [9, 2.4, 2.1, GARAGE], [15, 0.95, 2.05, BLACK], [22, 0.95, 2.05, DOOR], [28, 2.4, 2.1, GARAGE], [35, 0.95, 2.05, BLACK], [42, 0.95, 2.05, BLACK], [48, 2.4, 2.1, GARAGE], [55, 0.95, 2.05, BLUE], [62, 0.95, 2.05, BLACK], [69, 2.4, 2.1, GARAGE]]],
  // behind Eastern Road's red houses, along Eastern Place
  ['back', [[3383, 1626.2], [3448.6, 1649.4]], [], [[6, 2.4, 2, GARAGE], [13, 0.95, 2, '#6b4a34'], [20, 2.4, 2, '#6f747a'], [29, 0.95, 2, '#6b4a34'], [37, 2.4, 2, '#6b4a34'], [46, 0.95, 2, BLACK], [54, 2.4, 2, GARAGE], [63, 0.95, 2, '#6b4a34']]],
  // before the white houses on Eastern Road, and the flats on its other side
  ['low', [[3371.6, 1592.2], [3391, 1598.9]], [[3, 1.4]]], ['rails', [[3381.2, 1581.2], [3431.6, 1599]], [[8, 3], [26, 3], [44, 3]]],
];
// ways into the gardens
export const GATES = [[3252.6, 1507.4], [3312.8, 1529], [3288.8, 1492.8], [3224.6, 1587], [3285.2, 1608.2], [3273.4, 1660], [3200.4, 1639.2]];
const GARDENS = [3100, 3325, 1480, 1785];
export const ARCH = { x: 3165.5, z: 1526.1, dx: 0.945, dz: 0.33, half: 4.5, high: 6.4 }, CHURCH = [3169.6, 1486.8], PUMPS = [3138.8, 1520.1];

// paved to the walls, where the map's rough squares of ground leave corners of grass: from x, z to x, z
const PAVED = [[3328, 1480, 3352, 1512], [3240, 1452, 3262, 1476], [3128, 1504, 3162, 1534], [3362, 1584, 3396, 1608], [3374, 1604, 3400, 1632], [3344, 1646, 3392, 1664], [3344, 1664, 3376, 1690], [3376, 1688, 3440, 1714], [3384, 1736, 3450, 1760]];

export function squareEdge(C) {
  const u = 1 / C.unit, L = C.linePts, E = (C.squareEdge = { walls: [], doors: [], gates: [], church: null, pumps: null, arch: ARCH });
  C.gonePieces ??= new Set();
  for (const [ax, az, bx, bz] of PAVED) for (let j = Math.ceil((az - C.z0) / C.cell); j <= (bz - C.z0) / C.cell; j++) for (let i = Math.ceil((ax - C.x0) / C.cell); i <= (bx - C.x0) / C.cell; i++) if ([0, 2].includes(C.cover[j * C.nx + i])) C.cover[j * C.nx + i] = 1;
  let seed = 7000;
  // ways that go through a wall: a road, or a path across it
  const paths = [];
  for (let r = 0; r < C.roadLen.length; r++) if (!C.car(r)) for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) { const q = [0, 1, 2, 3].map(k => C.roadPts[i * 2 + k] * u); if (q[0] > 2985 && q[0] < 3520 && q[1] > 1440 && q[1] < 1800) paths.push(q); }
  const through = (x, z, [X, Z]) => (C.road(x, z)?.d ?? 9) < 0.6 || paths.some(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, n = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / n)); return Math.hypot(x - ax - dx * t, z - az - dz * t) < 1 && Math.abs(dx * X + dz * Z) < 0.8 * Math.sqrt(n); });
  const lay = (name, p, gaps = [], doors = []) => {
    const long = p.slice(1).map((v, i) => Math.hypot(v[0] - p[i][0], v[1] - p[i][1])), total = long.reduce((m, v) => m + v, 0), look = LOOK[name];
    const at = t => { let i = 0; while (i < long.length - 1 && t > long[i]) t -= long[i++]; const k = t / long[i], d = [(p[i + 1][0] - p[i][0]) / long[i], (p[i + 1][1] - p[i][1]) / long[i]]; return { x: p[i][0] + (p[i + 1][0] - p[i][0]) * k, z: p[i][1] + (p[i + 1][1] - p[i][1]) * k, d }; };
    if (look.solid) { gaps = [...gaps]; for (let t = 0.2, from = -1; t <= total + 0.4; t += 0.4) { const q = at(Math.min(t, total)), y = t <= total && through(q.x, q.z, q.d); if (y && from < 0) from = t; if (!y && from >= 0) gaps.push([(from + t) / 2 - 0.2, t - from + 0.8]), (from = -1); } }
    // where it ends: at each corner, at both sides of a way through, and every 8 m
    const open = t => t < 0 || t > total || gaps.some(([m, w]) => Math.abs(t - m) < w / 2 - 0.001), corners = long.reduce((o, v) => [...o, o.at(-1) + v], [0]), stops = [...corners, ...gaps.flatMap(([m, w]) => [m - w / 2, m + w / 2])].filter(t => t >= 0 && t <= total).sort((a, b) => a - b);
    for (let i = 0; i + 1 < stops.length; i++) {
      const [a, b] = [stops[i], stops[i + 1]];
      if (b - a < 0.3 || open((a + b) / 2)) continue;
      for (let k = 0, m = Math.ceil((b - a) / 8); k < m; k++) {
        const e = at(a + ((b - a) * k) / m + 0.001), f = at(a + ((b - a) * (k + 1)) / m - 0.001), v = [e.x, e.z], w = [f.x, f.z];
        E.walls.push({ a: v, b: w, look, name, seed: seed++, first: k === 0, last: k === m - 1 });
        if (look.solid) C.barriers.push([...v, ...w, 0.15]);
      }
    }
    for (const [t, w, h, c] of doors) if (!gaps.some(([m, g]) => Math.abs(m - t) < (g + w) / 2)) { const q = at(t); E.doors.push([q.x, q.z, ...q.d, w, h, c]); }
  };
  for (const w of WALLS) lay(...w);
  // the gardens' railings, just where the map has them, with a gate at each way in
  const rails = [], order = [...C.lineLen.keys()].sort((a, b) => (C.metal.get(b) === 8) - (C.metal.get(a) === 8) || a - b);
  for (const l of order) {
    const rail = C.metal.get(l) === 8;
    if (!rail && C.lineKind[l] !== 3) continue;
    const p = []; for (let i = C.lineAt[l]; i < C.lineAt[l + 1]; i++) p.push([L[i * 2] * u, L[i * 2 + 1] * u]);
    if (!p.every(v => v[0] > GARDENS[0] && v[0] < GARDENS[1] && v[1] > GARDENS[2] && v[1] < GARDENS[3]) || p.reduce((m, v, i) => (i ? m + Math.hypot(v[0] - p[i - 1][0], v[1] - p[i - 1][1]) : 0), 0) < (rail ? 50 : 24)) continue;
    // of the hedges only the ones right behind the railings: they are as high as a grown-up
    if (!rail && !rails.some(q => p.every(v => q.some((a, i) => { const b = q[i + 1]; if (!b) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((v[0] - a[0]) * dx + (v[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(v[0] - a[0] - dx * t, v[1] - a[1] - dz * t) < 3.2; })))) continue;
    if (rail) rails.push(p);
    const gaps = [];
    let on = 0;
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]], n = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
      for (const g of GATES) { const t = (g[0] - a[0]) * d[0] + (g[1] - a[1]) * d[1], o = Math.abs((g[0] - a[0]) * d[1] - (g[1] - a[1]) * d[0]); if (t > -1.6 && t < n + 1.6 && o < 3.6) { gaps.push([on + t, 3.4]); if (rail && !E.gates.some(q => Math.hypot(q[0] - g[0], q[1] - g[1]) < 4)) E.gates.push([a[0] + d[0] * t, a[1] + d[1] * t, ...d]); } }
      C.gonePieces.add(C.lineAt[l] + i), (on += n);
    }
    lay(rail ? 'garden' : 'privet', p, gaps);
  }
  // railings round the houses' sunk yards: nobody rides through them, but there is a way to each door
  const fronts = [], yards = [], steps = [];
  for (const [b, o] of C.own) {
    if (!o.yard || (o.swept !== 10 && o.swept !== 3)) continue;
    const s = C.buildAt[b], at = k => [C.buildPts[(s + o.keep[k]) * 2] * u, C.buildPts[(s + o.keep[k]) * 2 + 1] * u], a = at(o.main), q = at((o.main + 1) % o.keep.length), l = Math.hypot(q[0] - a[0], q[1] - a[1]), d = [(q[0] - a[0]) / l, (q[1] - a[1]) / l], n = [d[1], -d[0]], P = (t, e) => [a[0] + d[0] * t + n[0] * e, a[1] + d[1] * t + n[1] * e];
    fronts.push({ a, d, n, l });
    const doors = o.parts ? o.parts.flatMap((e, i) => { const w = l / o.parts.length; return e.yard[1].map(f => i * w + f * w); }) : o.yard[1].map(f => f * l), cut = [0, ...doors.sort((x, y) => x - y).flatMap(t => [t - 0.72, t + 0.72]), l];
    for (let k = 0; k < cut.length; k += 2) if (cut[k + 1] - cut[k] > 0.3) yards.push([...P(cut[k], o.yard[0]), ...P(cut[k + 1], o.yard[0]), 0.06]);
    for (const t of doors) steps.push(P(t, o.yard[0]));
  }
  // round the inside of a bend one house's railings can reach past the next one's door
  for (const q of yards) if (!steps.some(([x, z]) => { const dx = q[2] - q[0], dz = q[3] - q[1], t = Math.min(1, Math.max(0, ((x - q[0]) * dx + (z - q[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - q[0] - dx * t, z - q[1] - dz * t) < 0.45; })) C.barriers.push(q);
  // the same before the houses, and wherever a square of ground lies on a road or its pavement: grass there came up through the paving
  for (let j = Math.ceil((1440 - C.z0) / C.cell); j <= (1830 - C.z0) / C.cell; j++) for (let i = Math.ceil((2985 - C.x0) / C.cell); i <= (3520 - C.x0) / C.cell; i++) {
    const c = j * C.nx + i, x = C.x0 + i * C.cell, z = C.z0 + j * C.cell;
    if ([0, 2].includes(C.cover[c]) && ((C.road(x, z, 8)?.d ?? 9) < 1.8 || fronts.some(f => { const t = (x - f.a[0]) * f.d[0] + (z - f.a[1]) * f.d[1], o = (x - f.a[0]) * f.n[0] + (z - f.a[1]) * f.n[1]; return t > -4 && t < f.l + 4 && o > -3 && o < 9; }))) C.cover[c] = 1;
  }
  // the map's own lines are left out where one of these stands, and the ends of garden walls between two yards
  const same = (x, z, X, Z) => E.walls.some(({ a, b, name }) => { if (name === 'garden' || name === 'privet' || Math.abs(a[0] - x) > 12 || Math.abs(a[1] - z) > 12) return false; const dx = b[0] - a[0], dz = b[1] - a[1], n = dx * dx + dz * dz, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / n)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < 1.6 && Math.abs(dx * X + dz * Z) > 0.9 * Math.sqrt(n); });
  for (let l = 0; l < C.lineLen.length; l++) {
    if (C.lineKind[l] > 3 || C.lineKind[l] < 1) continue;
    for (let i = C.lineAt[l]; i + 1 < C.lineAt[l + 1]; i++) {
      const [ax, az, bx, bz] = [0, 1, 2, 3].map(k => L[i * 2 + k] * u), n = Math.hypot(bx - ax, bz - az), x = (ax + bx) / 2, z = (az + bz) / 2;
      if (x < 2985 || x > 3520 || z < 1440 || z > 1830 || n < 0.2) continue;
      if (same(x, z, (bx - ax) / n, (bz - az) / n) || (n < 7 && fronts.some(f => { const t = (x - f.a[0]) * f.d[0] + (z - f.a[1]) * f.d[1], o = (x - f.a[0]) * f.n[0] + (z - f.a[1]) * f.n[1]; return t > -0.6 && t < f.l + 0.6 && o > 0 && o < 5; }))) C.gonePieces.add(i);
    }
  }
  // the church keeps its outline and is drawn by hand; what the map calls a house over the pumps is only a roof on posts
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildLen[b], p = [];
    if (Math.abs(C.buildPts[s * 2] * u - 3160) > 40 || Math.abs(C.buildPts[s * 2 + 1] * u - 1500) > 50) continue;
    for (let k = 0; k < n; k++) p.push([C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u]);
    const x = p.reduce((m, v) => m + v[0] / n, 0), z = p.reduce((m, v) => m + v[1] / n, 0), is = q => Math.hypot(q[0] - x, q[1] - z) < 0.6;
    if (is(CHURCH)) C.byHand.add(b), (E.church = p);
    if (is(PUMPS)) {
      C.byHand.add(b), C.buildPts.fill(-32000, s * 2, (s + n) * 2);
      const long = Math.hypot(p[1][0] - p[2][0], p[1][1] - p[2][1]), d = [(p[1][0] - p[2][0]) / long, (p[1][1] - p[2][1]) / long];
      E.pumps = { x, z, d, long, wide: Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) };
      for (const t of [-4.6, 4.6]) C.post(x + d[0] * t, z + d[1] * t, 0.45);
    }
  }
  for (const s of [-1, 1]) C.barriers.push([ARCH.x + ARCH.dx * s * (ARCH.half - 0.9), ARCH.z + ARCH.dz * s * (ARCH.half - 0.9), ARCH.x + ARCH.dx * s * ARCH.half, ARCH.z + ARCH.dz * s * ARCH.half, 0.4]);
}

// Whether the ground between the ends of a flat strip, w wide and off to one side of the line, stands higher than the strip. Only looked at inside the estate, or anywhere if asked
export function bulges(C, ax, az, bx, bz, w, parts, off, lift, anywhere = false) {
  const mx = (ax + bx) / 2, mz = (az + bz) / 2;
  if (!anywhere && (mx < 2980 || mx > 3460 || mz < 1440 || mz > 1830)) return false;
  const l = Math.hypot(bx - ax, bz - az) || 1, px = -(bz - az) / l, pz = (bx - ax) / l, y = (t, o) => C.base(ax + (bx - ax) * t + px * o, az + (bz - az) * t + pz * o);
  for (let i = 0; i < parts; i++) {
    const p = off - w / 2 + (w * i) / parts, q = p + w / parts, [a, b, c, d] = [y(0, p), y(1, p), y(0, q), y(1, q)];
    for (const t of [0.17, 0.33, 0.5, 0.67, 0.83]) for (const s of [0, 0.33, 0.67, 1]) if (y(t, p + (q - p) * s) > Math.min((a + (b - a) * t) * (1 - s) + (c + (d - c) * t) * s, t > s ? a + (b - a) * t + (d - b) * s : a + (d - c) * t + (c - a) * s) + lift - 0.03) return true;
  }
  return false;
}
