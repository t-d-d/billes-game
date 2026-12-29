// The ground of The Lanes: red bricks in every alley, square and pavement, and brown ones where cars may drive in Brighton Place, Market Street and East
// Street. Ship Street and Prince Albert Street are tarmac between brick pavements. No drawing here but the bricks themselves, laid by chunks.js
export const REDS = [100, 54, 43], BROWNS = [98, 80, 66], UNDER = [72, 43, 35];
const RED = /^(Meeting House Lane|Union Street|Brighton Square|Hanningtons Lane|Nile Street|Clarence Yard|Ship Street Court|Dukes Lane)$/, BROWN = /^(Brighton Place|Market Street|East Street|Steine Lane)$/, TARRED = /^(Ship Street|Prince Albert Street|Black Lion Street)$/;
// areas with no dents, corners in turn. Their edges lie under the houses or at the kerb; what is under a house nobody sees
export const BRICKED = [
  [[1085, 872], [1106, 875], [1136, 890], [1183, 918], [1205, 943], [1228, 973], [1230, 1000], [1190, 1040], [1136, 1028], [1086, 965]],
  [[1228, 973], [1266, 1034], [1254, 1092], [1180, 1106], [1122, 1066], [1130, 1000]],
  [[1078, 868], [1100, 872], [1092, 905], [1082, 945], [1060, 938]], [[1064, 934], [1086, 934], [1094, 965], [1092, 1012], [1074, 1012], [1067, 965]], [[1070, 1004], [1093, 1010], [1130, 1052], [1146, 1098], [1118, 1102], [1090, 1050]], [[1060, 1012], [1078, 1012], [1066, 1060], [1052, 1056]],
  [[1228, 973], [1283, 1019], [1266, 1034]], [[1262, 1026], [1276, 1024], [1274, 1036], [1262, 1040]],
  [[1120, 1062], [1184, 1078], [1182, 1108], [1140, 1096]],
];
const INSIDE = [1050, 865, 1290, 1118];
// is this spot in one of them?
export const bricked = (x, z) => x > INSIDE[0] && x < INSIDE[2] && z > INSIDE[1] && z < INSIDE[3] && BRICKED.some(q => q.every((a, i) => { const b = q[(i + 1) % q.length]; return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0; }));
export function laneBricks(C) {
  const red = new Set(), brown = new Set(), tar = new Set(), u = 1 / C.unit;
  for (let r = 0; r < C.roadLen.length; r++) {
    const m = C.roadAt[r] + (C.roadLen[r] >> 1), x = C.roadPts[m * 2] * u, z = C.roadPts[m * 2 + 1] * u, name = C.names[C.roadName[r]] || '';
    if (x < INSIDE[0] - 40 || x > INSIDE[2] + 20 || z < INSIDE[1] || z > INSIDE[3] + 40) continue;
    if (RED.test(name) || [5762, 7528, 7685].includes(r) || (!name && x > 1085 && x < 1262)) red.add(r);
    else if (BROWN.test(name)) brown.add(r);
    else if (TARRED.test(name)) tar.add(r);
  }
  C.bricks = { red, brown, tar };
}
const cut = (q, a, b) => { // the part of q on the inner side of the line from a to b
  const o = [], d = v => (b[0] - a[0]) * (v[1] - a[1]) - (b[1] - a[1]) * (v[0] - a[0]);
  q.forEach((v, i) => { const w = q[(i + 1) % q.length], s = d(v), t = d(w); if (s >= 0) o.push(v); if (s >= 0 !== t >= 0) o.push([v[0] + ((w[0] - v[0]) * s) / (s - t), v[1] + ((w[1] - v[1]) * s) / (s - t)]); });
  return o;
};
// lays them in the chunk that begins at x0, z0
export function layBricks(C, R, x0, z0, size, BRICKS) {
  const [a, b, c, d] = INSIDE, w = 4, g = C.cell;
  const high = (x, z) => { const i = Math.floor((x - C.x0) / g), j = Math.floor((z - C.z0) / g), u = (x - C.x0) / g - i, v = (z - C.z0) / g - j, H = (p, q) => C.high[(j + q) * C.nx + i + p]; return Math.max(C.base(x, z), u + v < 1 ? H(0, 0) + (H(1, 0) - H(0, 0)) * u + (H(0, 1) - H(0, 0)) * v : H(1, 1) + (H(0, 1) - H(1, 1)) * (1 - u) + (H(1, 0) - H(1, 1)) * (1 - v)); };
  if (x0 > c || x0 + size < a || z0 > d || z0 + size < b) return;
  for (let z = Math.max(z0, z0 + Math.floor((b - z0) / w) * w); z < Math.min(d, z0 + size); z += w) for (let x = Math.max(x0, x0 + Math.floor((a - x0) / w) * w); x < Math.min(c, x0 + size); x += w) {
    if (C.indoors(x + 2, z + 2) && [[0, 0], [w, 0], [w, w], [0, w], [2, 0], [0, 2], [w, 2], [2, w]].every(([p, q]) => C.indoors(x + p, z + q))) continue;
    // in the two halves of the square that the ground is drawn in, and never under it
    for (const area of BRICKED) for (const half of [[[x, z], [x + w, z], [x, z + w]], [[x + w, z], [x + w, z + w], [x, z + w]]]) {
      let q = half;
      for (let i = 0; i < area.length && q.length; i++) q = cut(q, area[i], area[(i + 1) % area.length]);
      if (q.length < 3) continue;
      R.tag = [BRICKS, 128, 0, 0];
      for (let i = 1; i + 1 < q.length; i++) for (const [X, Z] of [q[0], q[i + 1], q[i]]) R.v(X - x0, high(X, Z) + 0.07, Z - z0, 0, 1, 0, REDS, 1, X / 6, Z / 6);
    }
  }
}
