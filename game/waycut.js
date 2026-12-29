// Cuts the ways of passages.js out of a house that has just been drawn. passagedraw.js draws what one sees inside.
// everything a pen has drawn since point n that stands where a way goes in or out is cut open. X, Z: where the pen's own middle is
export function cutWays(pen, n, ways, X, Z) {
  if (!pen || pen.n === n) return;
  const N = pen.n, p = pen.p.slice(n * 3, N * 3), m = pen.m.slice(n * 3, N * 3), c = pen.c.slice(n * 3, N * 3), t = pen.uvs && pen.t.slice(n * 2, N * 2), a = pen.tag && pen.a.slice(n * 4, N * 4), tag = pen.tag;
  const near = [];
  let any = false;
  for (let i = 0; i < N - n; i += 3) {
    let list = [[0, 1, 2].map(k => { const j = i + k; return [p[j * 3], p[j * 3 + 1], p[j * 3 + 2], m[j * 3] / 127, m[j * 3 + 1] / 127, m[j * 3 + 2] / 127, c[j * 3], c[j * 3 + 1], c[j * 3 + 2], t ? t[j * 2] : 0, t ? t[j * 2 + 1] : 0]; })], cut = false;
    for (const w of ways) {
      // measured along the way and across it. All of it that is lower than the ceiling goes; the way's own walls are drawn after this
      const S = v => { const x = v[0] + X - w.x, z = v[2] + Z - w.z; return [x * w.dx + z * w.dz, z * w.dx - x * w.dz]; }, s = list.flat().map(S);
      if (s.every(v => v[0] < w.in - 1.3) || s.every(v => v[0] > w.out + 1.3) || s.every(v => v[1] <= -w.half) || s.every(v => v[1] >= w.half) || list.flat().every(v => v[1] >= w.top)) continue;
      cut = true;
      const keep = [], lines = [v => -w.half - S(v)[1], v => S(v)[1] - w.half, v => v[1] - w.top, v => w.in - 1.3 - S(v)[0], v => S(v)[0] - w.out - 1.3];
      for (const q of list) { let rest = q; for (const f of lines) { if (rest.length < 3) break; const [yes, no] = split(rest, f); if (yes.length > 2) keep.push(yes); rest = no; } }
      list = keep;
    }
    near.push([i, cut ? list : null]), (any ||= cut);
  }
  if (!any) return;
  pen.n = n;
  for (const [i, list] of near) {
    if (a) pen.tag = [...a.slice(i * 4, i * 4 + 4)];
    for (const q of list || [[0, 1, 2].map(k => { const j = i + k; return [p[j * 3], p[j * 3 + 1], p[j * 3 + 2], m[j * 3] / 127, m[j * 3 + 1] / 127, m[j * 3 + 2] / 127, c[j * 3], c[j * 3 + 1], c[j * 3 + 2], t ? t[j * 2] : 0, t ? t[j * 2 + 1] : 0]; })])
      for (let k = 1; k + 1 < q.length; k++) for (const v of [q[0], q[k], q[k + 1]]) pen.v(v[0], v[1], v[2], v[3], v[4], v[5], [v[6], v[7], v[8]], 1, v[9], v[10]);
  }
  pen.tag = tag;
}
// a flat piece in two: where f is above 0, and the rest
function split(q, f) {
  const yes = [], no = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length], u = f(a), v = f(b);
    (u > 0 ? yes : no).push(a);
    if (u > 0 !== v > 0) { const k = u / (u - v), m = a.map((x, j) => x + (b[j] - x) * k); yes.push(m), no.push(m); }
  }
  return [yes, no];
}
