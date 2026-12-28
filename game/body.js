// The shape of a person, made from numbers: soft lumps that melt into each other, and the skin round them.
// In metres, facing -z, arms a little out from the body. Numbers only, no drawing.
const mixIn = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const ball = (x, y, z, rx, ry = rx, rz = rx) => (X, Y, Z) => { const a = (X - x) / rx, b = (Y - y) / ry, c = (Z - z) / rz, l = Math.sqrt(a * a + b * b + c * c), m = Math.sqrt((a / rx) ** 2 + (b / ry) ** 2 + (c / rz) ** 2) || 1e-6; return l < 1e-6 ? -Math.min(rx, ry, rz) : (l * (l - 1)) / m; };
const rod = (a, b, r, s = r) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (X, Y, Z) => { const x = X - a[0], y = Y - a[1], z = Z - a[2], t = Math.min(1, Math.max(0, (x * d[0] + y * d[1] + z * d[2]) / n)); return Math.hypot(x - d[0] * t, y - d[1] * t, z - d[2] * t) - r - (s - r) * t; }; };
const all = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = mixIn(d, f[i](x, y, z), k); return d; };
const both = f => (x, y, z) => f(Math.abs(x), y, z);
const cut = (f, g) => (x, y, z) => Math.max(f(x, y, z), g(x, y, z));

export function person(woman) {
  const w = woman, sh = w ? 0.158 : 0.188;
  const torso = all(0.07,
    ball(0, 1.31, 0.005, w ? 0.137 : 0.163, 0.17, w ? 0.098 : 0.112), rod([-sh + 0.03, 1.435, 0.012], [sh - 0.03, 1.435, 0.012], w ? 0.046 : 0.058), ball(0, 1.1, 0, w ? 0.115 : 0.142, 0.16, w ? 0.088 : 0.102),
    ball(0, 0.955, 0.008, w ? 0.17 : 0.158, 0.115, w ? 0.115 : 0.112), both(ball(0.075, 0.92, 0.05, 0.085, 0.09, 0.082)), both(rod([0.03, 1.5, 0.02], [sh - 0.02, 1.437, 0.012], 0.034, 0.04)), rod([0, 1.44, 0.018], [0, 1.53, 0.005], w ? 0.05 : 0.06),
    ...(w ? [both(ball(0.06, 1.285, -0.062, 0.062, 0.07, 0.052))] : [both(ball(0.075, 1.34, -0.062, 0.085, 0.07, 0.05))]));
  const leg = both(all(0.035, rod([0.092, 0.9, 0.005], [0.094, 0.5, -0.005], w ? 0.086 : 0.084, 0.056), rod([0.094, 0.5, -0.003], [0.094, 0.1, 0.012], 0.054, 0.04), ball(0.097, 0.37, 0.024, 0.05, 0.12, 0.048)));
  const r = w ? 0.86 : 1, arm = both(all(0.03, ball(sh - 0.002, 1.398, 0.01, 0.055 * r, 0.066, 0.058 * r), rod([sh + 0.01, 1.4, 0.01], [sh + 0.075, 1.16, 0.015], 0.049 * r, 0.041 * r), rod([sh + 0.075, 1.16, 0.013], [sh + 0.112, 0.915, 0], 0.043 * r, 0.029 * r)));
  const X = sh + 0.115, hand = both(all(0.012, ball(X + 0.002, 0.872, -0.002, 0.017, 0.048, 0.037), rod([X - 0.003, 0.93, 0], [X, 0.89, 0], 0.024, 0.02),
    ...[-0.027, -0.009, 0.009, 0.026].map((z, i) => all(0.008, rod([X + 0.003, 0.835, z], [X, 0.8 + (i === 3 ? 0.006 : 0), z * 1.02], 0.0095), rod([X, 0.8 + (i === 3 ? 0.006 : 0), z * 1.02], [X - 0.016, 0.768 + (i === 3 ? 0.014 : i === 0 ? 0.006 : 0), z * 0.95], 0.009, 0.0075))), rod([X - 0.004, 0.885, -0.032], [X - 0.018, 0.828, -0.05], 0.013, 0.009)));
  const shoe = both(cut(all(0.03, ball(0.096, 0.045, 0.02, 0.042, 0.055, 0.058), ball(0.1, 0.03, -0.1, 0.048, 0.042, 0.1), rod([0.095, 0.05, 0.015], [0.095, 0.115, 0.014], 0.044, 0.045)), (x, y) => -y));
  const skull = all(0.045, ball(0, 1.692, 0.014, 0.076, 0.092, 0.096), ball(0, 1.625, -0.018, w ? 0.055 : 0.061, 0.075, 0.07), ball(0, 1.578, -0.056, w ? 0.02 : 0.026, 0.02, 0.022));
  const face = all(0.012, skull, rod([0, 1.668, -0.083], [0, 1.632, -0.101], 0.007, 0.0115), both(ball(0.0085, 1.629, -0.092, 0.009, 0.008, 0.01)), both(ball(0.0775, 1.655, 0.012, 0.009, 0.03, 0.018)), both(rod([0.012, 1.69, -0.083], [0.045, 1.69, -0.07], 0.006)), ball(0, 1.6035, -0.083, 0.021, 0.0055, 0.009), ball(0, 1.595, -0.081, 0.018, 0.006, 0.009));
  const hollow = both(ball(0.031, 1.671, -0.092, 0.017, 0.011, 0.014)), eye = both(ball(0.031, 1.6705, -0.0665, 0.0155));
  const head = all(0.02, (x, y, z) => Math.min(Math.max(face(x, y, z), -hollow(x, y, z)), eye(x, y, z)), rod([0, 1.45, 0.02], [0, 1.6, 0.012], w ? 0.047 : 0.056, w ? 0.046 : 0.055));
  // hair, each a cap over the head that leaves the face free
  const over = (d, low, front) => (x, y, z) => Math.max(skull(x, y, z) - d - Math.sin(x * 95 + z * 40) * Math.sin(y * 70) * 0.002, low + Math.max(0, -z - 0.01) * front - y, z < -0.03 ? 1.708 + (0.06 - Math.abs(x)) * 0.35 - y : -1);
  const hair = [
    over(0.013, 1.655, 1.3), // short
    all(0.03, over(0.02, 1.6, 0.9), cut(both(rod([0.052, 1.69, 0.03], [0.07, 1.46, 0.045], 0.036, 0.034)), (x, y, z) => -z - 0.02), ball(0, 1.55, 0.075, 0.085, 0.17, 0.035)), // long
    all(0.02, over(0.012, 1.63, 1.2), rod([0, 1.735, 0.105], [0, 1.72, 0.125], 0.03), rod([0, 1.72, 0.135], [0, 1.52, 0.125], 0.028, 0.012)), // tied up
    (x, y, z) => Math.max(all(0.03, skull, ball(0, 1.715, 0.025, 0.115, 0.105, 0.115))(x, y, z) - 0.006 - Math.sin(x * 130) * Math.sin(y * 130) * Math.sin(z * 130) * 0.006, 1.62 - y, z < -0.04 ? 1.712 - y : -1), // big and curly
    over(0.02, 1.685, 0.35), // a woolly hat
  ];
  const pack = cut(ball(0, 1.25, 0.15, 0.17, 0.24, 0.115), (x, y, z) => Math.max(Math.abs(x) - 0.135, Math.abs(y - 1.25) - 0.2, 0.095 - z));
  return { torso, leg, arm, hand, shoe, head, skull, hair, pack, body: all(0.05, torso, leg, arm), shoulder: sh };
}

// the skin round a shape, in a box, with pieces of about size
export function wrap(f, [x0, y0, z0, x1, y1, z1], size) {
  const nx = Math.ceil((x1 - x0) / size) + 1, ny = Math.ceil((y1 - y0) / size) + 1, nz = Math.ceil((z1 - z0) / size) + 1, v = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), at = (i, j, k) => (k * ny + j) * nx + i, p = [], ix = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[at(i, j, k)] = f(x0 + i * size, y0 + j * size, z0 + k * size);
  for (let k = 0; k + 1 < nz; k++) for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    const edge = (a, b, c, d, e, g) => { const u = v[at(i + a, j + b, k + c)], w = v[at(i + d, j + e, k + g)]; if (u < 0 === w < 0) return; const t = u / (u - w); n++; sx += a + (d - a) * t; sy += b + (e - b) * t; sz += c + (g - c) * t; };
    for (const a of [0, 1]) for (const b of [0, 1]) edge(0, a, b, 1, a, b), edge(a, 0, b, a, 1, b), edge(a, b, 0, a, b, 1);
    if (n) (id[at(i, j, k)] = p.length / 3), p.push(x0 + (i + sx / n) * size, y0 + (j + sy / n) * size, z0 + (k + sz / n) * size);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? ix.push(a, c, b, a, d, c) : ix.push(a, b, c, a, c, d); };
  for (let k = 1; k + 1 < nz; k++) for (let j = 1; j + 1 < ny; j++) for (let i = 1; i + 1 < nx; i++) {
    const s = v[at(i, j, k)] < 0;
    if (s !== v[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== v[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== v[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  return { p, ix };
}
// the same shape with far fewer pieces: rings along a line from a to b, for those further off
export function rings(f, a, b, n, sides, most = 0.3) {
  const p = [], ix = [], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  for (let i = 0; i <= n; i++) {
    const t = i / n, c = [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
    for (let k = 0; k < sides; k++) {
      const h = (k / sides) * Math.PI * 2, x = Math.cos(h), z = Math.sin(h);
      let r = 0.004;
      while (r < most && f(c[0] + x * r, c[1], c[2] + z * r) < 0) r += 0.004;
      p.push(c[0] + x * r, c[1], c[2] + z * r);
      if (i < n) { const o = i * sides, m = (k + 1) % sides; ix.push(o + k, o + sides + k, o + sides + m, o + k, o + sides + m, o + m); }
    }
  }
  for (const [o, f_] of [[0, 1], [n * sides, 0]]) for (let k = 1; k + 1 < sides; k++) f_ ? ix.push(o, o + k, o + k + 1) : ix.push(o, o + k + 1, o + k);
  if (d[1] < 0) for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
  return { p, ix };
}
