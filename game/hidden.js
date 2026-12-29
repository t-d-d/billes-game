// What the sea wall hides, as sums (behind.js uses them)
const SPARE = 0.5;
// the top of a wall as a few straight lengths: x, z, x, z and the lowest that it is there
export function edges(shore) {
  const o = [];
  for (const w of shore.walls) {
    const p = w.pts, L = w.def.line;
    for (let i = 0, a = 0; i + 1 < L.length; i++) {
      let b = a + 1;
      while (b < p.length - 1 && Math.hypot(p[b][0] - L[i + 1][0], p[b][1] - L[i + 1][1]) > 1e-6) b++;
      o.push([p[a][0], p[a][1], p[b][0], p[b][1], Math.min(...w.up.slice(a, b + 1))]);
      a = b;
    }
  }
  return o;
}
// how high something at x, z may be and still be hidden from the eye at ex, ey, ez. -Infinity: nothing is in the way
export function hidden(list, ex, ey, ez, x, z) {
  let h = -Infinity;
  const dx = x - ex, dz = z - ez;
  for (const [ax, az, bx, bz, top] of list) {
    if (top <= ey) continue;
    const wx = bx - ax, wz = bz - az, D = dx * wz - dz * wx;
    if (D === 0) continue;
    const t = ((ax - ex) * wz - (az - ez) * wx) / D, q = ((ax - ex) * dz - (az - ez) * dx) / D;
    if (t > 0 && t < 1 && q >= 0 && q <= 1) h = Math.max(h, ey + (top - SPARE - ey) / t);
  }
  return h;
}
