// The Palace Pier as numbers: where everything on it stands, for the car, the people and the tests. pier.js draws it.
// Along the pier: s metres towards the sea from its front. Across it: t metres towards the east from the middle. The outlines are from
// OpenStreetMap, which has every hall, hut and ride; the heights were judged from photographs.
export const START = [1443.67, 1320], TURN = -0.0949;
const SI = Math.sin(TURN), CO = Math.cos(TURN);
export const toPier = (x, z) => { const a = x - START[0], b = z - START[1]; return [b * CO + a * SI, a * CO - b * SI]; };
export const fromPier = (s, t) => [START[0] + t * CO + s * SI, START[1] - t * SI + s * CO];

// halls and huts: s from, s to, t from, t to
export const BOX = {
  arcade: [73.5, 135.4, -9, 8], rotunda: [103.9, -0.4, 10.9], annex: [135.4, 149.8, -8.3, 7.2], bow: [149.8, 159.2, -7.4, 6.3],
  shopsWest: [184.1, 206.3, -12.8, -6.9], shopsEast: [184.3, 206.7, 6.5, 12],
  court: [278, 297.7, -11.6, 10.4], courtNorth: [265.5, 278, -6.2, 4.7], courtSouth: [297.7, 312.3, -6.2, 4.7],
  hutEast: [386.2, 395.5, 7.2, 12.4], hutWest: [386.4, 395.7, -11.3, -6.2], hutMid: [398.7, 408.5, 7.2, 12.6], gable: [407.1, 410.6, -10.8, -6.9],
  play: [380.5, 391.5, 19.5, 30.5], slide: [396.5, 402, 32, 41], bar: [404.8, 438.4, 25.6, 43.5], barBack: [440.6, 449, 29.5, 45],
  hotel: [409.8, 435.8, -47, -36.2], dodgems: [458.2, 480.7, -18.4, -5.7], jumps: [478.5, 490.9, -0.8, 13.4], mouse: [494.8, 514.5, -18, 25.4], turbo: [437, 479, -47, -26], river: [450, 486, 26, 47],
};
// round things: s, t and how far out
export const ROUND = { dome: [435.6, 0.1, 18.8], horses: [381.6, -19, 8.3], planes: [393.4, -32.5, 6.2], cups: [397.5, -18, 4], galaxy: [415, -22.7, 7.3], twist: [468.2, 13.9, 8.6], waltzer: [487.5, -35, 7.9], tower: [403.9, -42.1, 4.2], toddler: [397, 21.5, 4.6] };
// the row of shelters along the middle: s from, s to, and the glazed huts in it
export const ROWS = [[11.6, 64.9, [18.2, 32.5, 41.3, 54.7]], [160.5, 184, [175.3]], [184, 258.6, [202.7, 225, 241.3]], [315.3, 380.7, [325.3, 351.4, 377.3]], [389, 404.3, [398]]];
export const PAGODAS = [[59, 9.3], [59, -10.1]];
export const HUTS = [2.6, 1.5]; // half as long and half as wide as each of those
// the curved white sheds on both sides of the way in: s, t and half the width, from the street to the deck
export const SHEDS = [[[-16.6, -11.9, 1.9], [-10, -12.6, 2.4], [-4.5, -12.2, 2.4], [0.6, -9.9, 2]], [[-13.6, 15.7, 1.9], [-8, 14.4, 2.3], [-3, 12.6, 2.3], [1, 10.7, 2]]];
export const CAFE = [-17.7, -12.8, -24.4, -18.2];

// before the map is sorted into squares: what it has on the pier is drawn by hand, and the paved place in front of it is as high as its deck
export function pierMap(C) {
  const u = 1 / C.unit, on = (x, z) => { if (x < 1330 || x > 1475 || z < 1300) return false; const [s, t] = toPier(x, z); return s > -18 && s < 520 && Math.abs(t) < (s > 365 ? 60 : 20); };
  C.pierEdge = C.pier;
  C.pier = [...C.pier, [1457, 1321.7], [1460.3, 1318.2], [1462.6, 1307.3], [1461.5, 1303], [1428, 1301.5], [1427.3, 1310], [1429.9, 1319.4], [1432, 1320]];
  C.pierLamps = [];
  for (let i = 0; i < C.lamps.length; i += 2) { const x = C.lamps[i] * u, z = C.lamps[i + 1] * u; if (on(x, z)) C.pierLamps.push(toPier(x, z)), (C.lamps[i] = C.lamps[i + 1] = -32000); }
  for (let i = 0; i < C.things.length; i += 2) if (on(C.things[i] * u, C.things[i + 1] * u)) C.things[i] = C.things[i + 1] = -32000;
  for (let b = 0; b < C.buildLen.length; b++) { const i = C.buildAt[b]; if (on(C.buildPts[i * 2] * u, C.buildPts[i * 2 + 1] * u) || Math.hypot(C.buildPts[i * 2] * u - 1426.6, C.buildPts[i * 2 + 1] * u - 1307) < 1) C.byHand.add(b); }
}
// which lines of the map are not drawn, and what stops whoever drives there. The list is apart from the rest, so that nobody else pays for it
export function pierWalls(C) {
  const u = 1 / C.unit, W = (C.pierWalls = []), P = C.linePts;
  C.pierRail = [];
  for (let l = 0, i = 0; l < C.lineLen.length; i += C.lineLen[l++]) {
    const n = C.lineLen[l], q = Array.from({ length: n }, (_, k) => [P[(i + k) * 2] * u, P[(i + k) * 2 + 1] * u]);
    if (q[0][0] < 1330 || q[0][0] > 1475 || q[0][1] < 1300) continue;
    const at = q.map(p => toPier(...p)), here = at.filter(([s, t]) => s > -8 && Math.abs(t) < (s > 365 ? 60 : 17)).length;
    if (!here) continue;
    C.goneLines.add(l);
    if (C.lineKind[l] === 0) C.pierRail.push(q.filter((_, k) => at[k][1] > 18)); // the promenade's railings ran across the way in
  }
  const wall = (a, b, w = 0.1) => W.push([...fromPier(...a), ...fromPier(...b), w, 4, 1e9]);
  const ring = q => q.forEach((p, i) => wall(p, q[(i + 1) % q.length]));
  for (const [a, b, c, d] of Object.values(BOX)) if (d !== undefined) ring([[a, c], [b, c], [b, d], [a, d]]);
  for (const [s, t, r] of [...Object.values(ROUND), BOX.rotunda]) { const n = r > 10 ? 20 : 12; ring(Array.from({ length: n }, (_, k) => [s + Math.cos((k * 2 * Math.PI) / n) * r, t + Math.sin((k * 2 * Math.PI) / n) * r])); }
  for (const [a, b, huts] of ROWS) { wall([a + 1.6, -0.1], [b - 1.6, -0.1], 0.9); for (const h of huts) wall([h - HUTS[0] + 0.9, -0.1], [h + HUTS[0] - 0.9, -0.1], HUTS[1]); }
  for (const q of SHEDS) for (const k of [-1, 1]) for (let i = 0; i + 1 < q.length; i++) wall([q[i][0], q[i][1] + k * q[i][2]], [q[i + 1][0], q[i + 1][1] + k * q[i + 1][2]]);
  for (const q of SHEDS) for (const e of [q[0], q[3]]) wall([e[0], e[1] - e[2]], [e[0], e[1] + e[2]]);
  ring([[CAFE[0], CAFE[2]], [CAFE[1], CAFE[2]], [CAFE[1], CAFE[3]], [CAFE[0], CAFE[3]]]);
  // round things on the deck. They do not go down to the beach, where nothing is to be seen of them
  const post = (x, z, r) => W.push([x, z, x + 0.01, z, r, 4, 1e9]);
  for (const p of PAGODAS) post(...fromPier(...p), 1.9);
  post(...fromPier(2.4, -0.1), 1.1);
  for (const [s, t] of C.pierLamps) post(...fromPier(s, t), 0.2);
}
