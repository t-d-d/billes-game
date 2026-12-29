// The shape of every tree. City.treeKind says which kind it is and how tall: the kinds are the list KINDS in tools/trees.py, in that order.
// A tree is a trunk, a few limbs, and round pictures of leafy branches standing across each other on the outside of its crown.
import { BARK, PALE_BARK as PALE } from './ground.js';
import { cols, mix } from './paint.js';

// how high each of the council's five steps is, in metres, and how much that varies
const TALL = [[11, 3], [2.9, 0.9], [6, 2], [11.5, 3.4], [17, 2.4], [21.5, 2.4]];
// a round shape with its middle at c and half as high as s, from 0 at the foot of the crown to 1 at the top
const ball = (t, c, s) => Math.sqrt(Math.max(0, 1 - ((t - c) / s) ** 2));
// low: where the crown starts, and wide: half its width, both as parts of the height. shape: how wide it is on the way up. rise: how steeply
// the limbs go up, 1 straight up. thin: a crown one can see through
const GREEN = cols('#9aa67c', '#8f9c78'), ELM = cols('#829a62', '#7b935e', '#8a9f66');
const elm = { low: 0.23, wide: 0.31, rise: 0.8, leaf: ELM, limbs: 6 };
export const FORMS = [
  null,
  { ...elm, shape: t => (t < 0.62 ? 0.5 + 0.5 * Math.sin((t / 0.62) * 1.571) : ball(t, 0.62, 0.42)) }, // a fan, widest near the top
  { ...elm, low: 0.2, wide: 0.23, rise: 0.92, shape: t => (t < 0.34 ? 0.62 + 0.38 * (t / 0.34) : Math.max(0.12, 1 - ((t - 0.34) / 0.7) ** 1.7)) }, // a flame
  { ...elm, wide: 0.25, rise: 0.9, leaf: cols('#d2c65c', '#c6bd58'), shape: t => ball(t, 0.42, 0.6) },
  { ...elm, low: 0.3, wide: 0.62, rise: 0.4, shape: t => ball(t, 0.05, 0.98) }, // an umbrella
  { ...elm, wide: 0.42, rise: 0.6, shape: t => ball(t, 0.42, 0.6) }, // a wide dome
  { ...elm, low: 0.17, wide: 0.27, rise: 0.9, shape: t => Math.max(0.82 * ball(t, 0.24, 0.32), ball(t, 0.7, 0.34), 0.5 * (t < 0.7)) }, // two clouds, one on the other
  { low: 0.2, wide: 0.36, rise: 0.65, leaf: cols('#8d9c72', '#84966c'), shape: t => ball(t, 0.44, 0.58) },
  { low: 0.26, wide: 0.35, rise: 0.7, leaf: cols('#a3b078', '#9bab74'), bark: PALE, thin: 1, shape: t => ball(t, 0.5, 0.54) },
  { low: 0.16, wide: 0.27, rise: 0.8, leaf: cols('#94a771', '#8ba06c'), shape: t => ball(t, 0.4, 0.62) },
  { low: 0.16, wide: 0.36, rise: 0.6, leaf: cols('#7f9560', '#788d5c'), shape: t => ball(t, 0.42, 0.6) },
  { low: 0.3, wide: 0.33, rise: 0.75, leaf: cols('#a5b483', '#9dad7e'), thin: 1, shape: t => ball(t, 0.5, 0.54) },
  { low: 0.1, wide: 0.33, rise: 0.7, leaf: cols('#5f7152', '#596b4d'), shape: t => ball(t, 0.4, 0.62) },
  { low: 0.18, wide: 0.37, rise: 0.6, leaf: GREEN, shape: t => ball(t, 0.42, 0.6) },
  { low: 0.24, wide: 0.21, rise: 0.85, leaf: cols('#b4bf84', '#abb97e'), bark: PALE, thin: 1, shape: t => ball(t, 0.38, 0.64) },
  { low: 0.5, wide: 0.27, rise: 0.4, leaf: cols('#6b8270', '#657b69'), thin: 1, shape: t => ball(t, 0.5, 0.58) },
  { low: 0.05, wide: 0.19, rise: 0.9, leaf: cols('#66795a', '#6d7f5c'), shape: t => 1.02 - t },
  { low: 0.12, wide: 0.17, rise: 0.95, leaf: cols('#9bac74', '#93a570'), shape: t => ball(t, 0.42, 0.62) },
  { low: 0.12, wide: 0.42, rise: 0.5, leaf: cols('#b3bd8e', '#abb688'), thin: 1, shape: t => Math.max(ball(t, 0.45, 0.6), 0.8 * (t < 0.45)) },
  { low: 0.28, wide: 0.38, rise: 0.6, leaf: cols('#a0ad7c', '#95a676', '#aab485'), shape: t => ball(t, 0.44, 0.58) },
];
// purple leaves have the place after the elms in the list
FORMS.splice(7, 0, { low: 0.2, wide: 0.33, rise: 0.7, leaf: cols('#7d4d56', '#744850'), shape: t => ball(t, 0.44, 0.58) });
const MIDDLE = { 20: 2, 21: 2, 4: 1 }; // the usual height where the council does not say
const USUAL = cols('#a9ad84', '#9aa67c', '#b5b088', '#8f9c78');

// how high a tree is, how wide its crown and where that starts
export function sizeOf(code, i) {
  const k = code & 31, f = FORMS[k], [m, v] = TALL[code >> 5 || MIDDLE[k] || 3], high = m + (mix(i, 100) / 100 - 0.5) * 2 * v * 0.6;
  // boughs over a street are cut away up to where a bus can pass
  return { high, wide: high * f.wide * (0.9 + mix(i + 9, 100) / 500), low: Math.max(high * f.low, f.low > 0.14 ? Math.min(3.7, high * 0.36) : 0) };
}

// F takes the leaves and S the wood; o: x, y, z of its foot, i its number, code its kind and height, light for a slower phone, s and leaf for a
// tree of no known kind: how big and what colour, big for the old ones round The Level, room: how far the nearest wall is
export function tree(F, S, o) {
  const { x, y, z, i, light } = o, form = FORMS[o.code & 31], rnd = n => mix(i * 31 + n, 1000) / 1000, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), turn = rnd(4) * 6.283;
  const limb = (a, b, r0, r1, n = 4, bark = BARK) => {
    for (let q = 0; q < n; q++) {
      const [c0, s0, c1, s1] = [q, q + 1].flatMap(t => [Math.cos((t / n) * 6.283), Math.sin((t / n) * 6.283)]);
      for (const [o, w, cx, sz] of [[b, r1, c0, s0], [b, r1, c1, s1], [a, r0, c1, s1], [b, r1, c0, s0], [a, r0, c1, s1], [a, r0, c0, s0]]) S.v(o[0] + cx * w, o[1], o[2] + sz * w, cx, 0, sz, bark);
    }
  };
  // leaves face outwards and are lit like a round crown. mid: the middle of the crown, foot and tall: where it gets lighter, kind: which picture
  const spray = (px, py, pz, r, q, mid, foot, tall, leaf, kind) => {
    let nx = px - x, ny = (py - mid) * 1.1, nz = pz - z;
    const l = Math.hypot(nx, ny, nz) || 1, a = Math.atan2(nz, nx) + (rnd(q + 40) - 0.5) * 2.4, tilt = clamp(ny / l, -0.5, 0.8) * 0.9 + (rnd(q + 60) - 0.5) * 1.1, ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt), flip = rnd(q + 80) < 0.5 ? -1 : 1, spin = rnd(q + 90) * 6.283, cs = Math.cos(spin), ss = Math.sin(spin), k = 0.62 + 0.5 * clamp((py - foot) / tall, 0, 1);
    (nx /= l), (nz /= l), (ny = Math.min(0.95, ny / l + 0.35));
    for (const [e, h] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      const U = (e * cs - h * ss) * r, V = (e * ss + h * cs) * r;
      F.v(px - sa * U - ca * st * V, py + ct * V, pz + ca * U - sa * st * V, nx * 0.9, ny, nz * 0.9, leaf, k, kind + (e * flip + 1) / 4, 0.75 + h / 4);
    }
  };
  if (!form) {
    const s = o.s, fork = [x + (rnd(1) - 0.5) * 0.5 * s, y + (2.1 + rnd(2) * 0.6) * s, z + (rnd(3) - 0.5) * 0.5 * s], mid = y + 5.1 * s, n0 = light ? 6 : 9, bend = [x + (fork[0] - x) * 0.2, y + 0.35 * s, z + (fork[2] - z) * 0.2], leaf = o.leaf ?? USUAL[mix(i + 3, 4)], put = (px, py, pz, r, q) => spray(px, py, pz, r, q, mid, y + 2.4 * s, 5 * s, leaf, mix(i + 5, 2) / 2);
    limb([x, y - 0.3, z], bend, 0.3 * s, 0.19 * s, n0);
    limb(bend, fork, 0.19 * s, 0.14 * s, n0);
    for (let q = 0; q < 5; q++) {
      const a = turn + q * 1.257 + rnd(q + 5) * 0.5, out = (q ? 1.7 + rnd(q + 10) * 0.8 : 0.3) * s, tip = [x + Math.cos(a) * out, y + (q ? 4 + rnd(q + 15) * 1.5 : 6.2) * s, z + Math.sin(a) * out], half = [fork[0] + (tip[0] - fork[0]) * 0.55, fork[1] + (tip[1] - fork[1]) * 0.42, fork[2] + (tip[2] - fork[2]) * 0.55];
      limb(fork, half, 0.1 * s, 0.07 * s), limb(half, tip, 0.07 * s, 0.025 * s);
      put(...tip, 1.75 * s, q);
    }
    for (let q = 0, n = light ? 8 : o.big ? 9 : 15; q < n; q++) {
      const a = turn + q * 2.4, h = q / (n - 1), w = Math.sin(0.5 + h * 2.4) * 2.7 * s;
      put(x + Math.cos(a) * w, y + (3.5 + h * 3.7) * s, z + Math.sin(a) * w, ((light ? 1.7 : 1.35) + rnd(q + 20) * 0.55) * s, q + 20);
    }
    return;
  }
  const { high, low, ...size } = sizeOf(o.code, i), crown = high - low, bark = form.bark ?? BARK, leaf = form.leaf[mix(i + 3, form.leaf.length)], small = high < 8;
  // no boughs through the houses: a crown close to a wall is cut back, as it is in the street
  const wide = Math.min(size.wide, Math.max(size.wide * 0.55, (o.room ?? 99) + 0.4));
  // enough pictures to cover the crown, each about as big as its share of the outside
  const n = Math.round((small ? (high < 4 ? 5 : 10) : high < 14.5 ? 20 : 26) * (light ? 0.6 : 1) * (form.thin ? 0.85 : 1)), r = 0.84 * Math.sqrt((6.283 * wide * 0.8 * crown) / n) * (form.thin ? 0.94 : 1);
  const thick = 0.09 + high * 0.017, top = [x + (rnd(1) - 0.5) * 0.04 * high, y + low + crown * 0.12, z + (rnd(3) - 0.5) * 0.04 * high], bend = [x + (top[0] - x) * 0.15, y + Math.min(0.9, high * 0.07), z + (top[2] - z) * 0.15], sides = small || light ? 5 : 8;
  limb([x, y - 0.3, z], bend, thick * 1.45, thick, sides, bark), limb(bend, top, thick, thick * 0.72, sides, bark);
  const put = (a, t, q, k = 1) => { const w = Math.max(0, form.shape(t) * wide - r * 0.42) * k, p = [x + Math.cos(a) * w, y + low + r * 0.3 + t * (crown - r * 0.75), z + Math.sin(a) * w]; spray(...p, r * (0.88 + rnd(q + 20) * 0.26), q, y + low + crown * 0.45, y + low, crown * 0.9, leaf, high > 7 ? 0.5 : 0); return p; };
  // limbs go up from the top of the trunk and end inside the leaves: steep in an elm, wide in a sycamore
  const arms = small ? (high < 4 ? 2 : 3) : light ? 4 : (form.limbs ?? 5);
  for (let q = 0; q < arms; q++) {
    const a = turn + (q * 6.283) / arms + rnd(q + 5) * 0.5, t = 0.35 + form.rise * 0.42 + rnd(q + 15) * 0.1, w = form.shape(t) * wide * 0.72, tip = [x + Math.cos(a) * w, y + low + t * crown, z + Math.sin(a) * w];
    if (small) { limb(top, tip, thick * 0.4, thick * 0.12, 3, bark); continue; }
    const half = [0, 1, 2].map(k => top[k] + (tip[k] - top[k]) * (k === 1 ? 0.5 : 0.6 - form.rise * 0.18));
    limb(top, half, thick * 0.46, thick * 0.3, 4, bark), limb(half, tip, thick * 0.3, thick * 0.08, 3, bark);
  }
  // round and round on the way up, more of them where the crown is wide, and one on top
  for (let q = 0; q < n - 1; q++) put(turn + q * 2.4, ((q + 0.3) / (n - 1)) * 0.92, q, q % 5 === 4 ? 0.45 : 1);
  put(turn, 1, n, 0);
}
