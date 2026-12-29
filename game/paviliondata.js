// Which of the map's buildings and lines belong to the Royal Pavilion, for the map itself and for the tests. What it looks like is in pavilion.js
export const isPavilion = (C, b, x, z) => b === C.indiaGate?.b || C.looks[C.buildLook[b] & 15] === 'pavilion' && !!C.places.pavilion && Math.hypot(x - C.places.pavilion[0], z - C.places.pavilion[1]) < 12;
// Its garden has low iron railings, not boards, and a stone balustrade towards the lawn's street.
export function garden(C) {
  const at = C.places.pavilion, u = 1 / C.unit;
  C.stone = new Set();
  if (!at) return;
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    if (C.lineKind[l] !== 1 && C.lineKind[l] !== 2) continue;
    for (let k = i; k < i + C.lineLen[l]; k++) if (Math.hypot(C.linePts[k * 2] * u - at[0], C.linePts[k * 2 + 1] * u - at[1]) < 85) { C.lineKind[l] === 2 ? C.metal.set(l, 8) : C.stone.add(l); break; }
  }
}
// The India Gate, the south way in to the garden, is one of the map's buildings, but it is open: four stone corners under a dome. Its outline
// shrinks into the first corner, and the corners are posts, so that you can go through. Out comes where the corners stand
export function gate(C) {
  const at = C.places.pavilion, u = 1 / C.unit;
  if (!at) return null;
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], q = Array.from({ length: C.buildLen[b] }, (_, k) => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u]);
    if (q.length !== 4) continue;
    const m = [0, 1].map(i => q.reduce((t, v) => t + v[i], 0) / 4);
    if (Math.hypot(m[0] - at[0] + 42.4, m[1] - at[1] - 17.1) > 2) continue;
    const corners = q.map(v => [0, 1].map(i => m[i] + (v[i] - m[i]) * 0.74));
    q.forEach((v, k) => [0, 1].forEach(i => (C.buildPts[(s + k) * 2 + i] = Math.round((corners[0][i] + Math.sign(v[i] - m[i]) * 0.1) * C.unit))));
    return { b, middle: m, corners };
  }
  return null;
}
