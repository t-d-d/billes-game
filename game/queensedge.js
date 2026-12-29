// The front walls of the houses round Queen's Park, the park's own edge (low stone walls, bow-topped railings, hedges, and the gaps where you can
// really go in), and what stands on those roads or is painted on them. Seen in photographs of 2015 to 2024. Only where things are:
// parkedgedraw.js draws them.
import { edging, LOOK } from './parkedge.js';
import { MARK } from './queensroads.js';
import { near } from './queensdata.js';

const WEST = 'West Drive', EAST = 'East Drive', NORTH = 'North Drive', SOUTH = 'South Avenue', CLIMB = 'Queens Park Terrace';
const RED = '#a0604c', PALE = '#ecebe4', STONE = '#bdb7a8';
Object.assign(LOOK, {
  render: { c: '#ece9e0', h: 0.8, cope: PALE, piers: 2.6 }, rendered: { c: '#dcd8cc', h: 0.95, cope: PALE, piers: 3, hedge: 1.5 }, grey: { c: '#a9a9a4', h: 1.1, cope: '#c4c4be', piers: 4 }, brick: { b: '#8a5a4a', h: 1.2, cope: '#8f5a48', piers: 0 },
  balls: { b: RED, h: 0.95, cope: PALE, piers: 2.8, boards: '#8b7359', up: 0.5 }, slats: { c: '#ece9e0', h: 1.3, cope: PALE, piers: 0, boards: '#8b7359', up: 0.5 }, caged: { b: RED, h: 0.5, cope: PALE, piers: 4, bars: 0.8, hedge: 1.6 },
  // the park's own
  bow: { c: STONE, h: 0.32, cope: '#c9c3b5', piers: 0, bars: 0.95, solid: 1 }, ivy: { c: STONE, h: 0.6, cope: '#c9c3b5', piers: 0, hedge: 1.45, solid: 1 }, bank: { c: STONE, h: 0.45, cope: '#c9c3b5', piers: 0, bars: 0.8, hedge: 1.7, solid: 1 },
  edge: { c: STONE, h: 0.24, cope: '#c9c3b5', piers: 0 }, cobbles: { c: '#b1aa9a', flint: 1, h: 1.8, cope: '#a58d78', piers: 0, solid: 1 }, posts: { c: STONE, h: 0.75, cope: '#d6d0c2', piers: 3, hedge: 1.6, solid: 1 },
});
// before each house: the middle of its outline, its wall, and the gaps in it: how far along (a share from the right as you face the house) and how wide
export const FRONT = [
  [2251.8, 516.4, 'low', [[0.5, 3]]], [2192.2, 539, 'bars', [[0.29, 1.4]]], [2187.5, 545.3, 'hedged', [[0.71, 1.4]]], [2179.6, 553.4, 'low', [[0.29, 1.4]]], [2173.9, 559.1, 'bars', [[0.71, 1.4]]],
  [2166.2, 567.2, 'piers', [[0.29, 1.4]]], [2159, 571.4, 'green', [[0.71, 1.4]]], [2152.9, 580.8, 'hedged', [[0.29, 1.4]]], [2126.8, 610.8, 'piers', [[0.5, 1.4], [0.92, 3]]], [2114.8, 622, 'bars', [[0.5, 1.4], [0.92, 3]]],
  [2103.3, 641.4, 'green', [[0.5, 1.4], [0.92, 3]]], [2096.5, 651.4, 'piers', [[0.5, 1.4], [0.92, 3]]], [2093.1, 658.8, 'white', [[0.5, 1.4], [0.92, 3]]], [2088, 669.5, 'piers', [[0.29, 1.4]]],
  [2083.5, 680, 'green', [[0.86, 1.4]]], [2079.2, 687.2, 'green', [[0.14, 1.4]]], [2073.7, 696.6, 'slats', [[0.29, 1.4]]], [2069.5, 708.5, 'bars', [[0.29, 1.4]]], [2068.2, 716, 'hedged', [[0.71, 1.4]]],
  [2060.8, 725.8, 'low', [[0.29, 1.4]]], [2058, 731.6, 'bars', [[0.71, 1.4]]], [2049.7, 743, 'piers', [[0.29, 1.4]]], [2046.3, 748.6, 'green', [[0.71, 1.4]]], [2035.2, 760.5, 'hedged', [[0.29, 1.4]]],
  [2031.9, 767.8, 'piers', [[0.71, 1.4]]], [2021.7, 781.4, 'bars', [[0.29, 1.4]]], [2016.8, 786.2, 'hedged', [[0.71, 1.4]]], [2015.4, 797, 'low', [[0.5, 2]]], [2000.9, 804, 'low', [[0.5, 2]]], [2142.8, 866.9, 'low', [[0.29, 1.4]]],
  [2150.8, 854.9, 'low', [[0.29, 1.4]]], [2149.9, 847.9, 'picket', [[0.29, 1.4]]], [2197.9, 853.9, 'brick', [[0.5, 3], [0.06, 4]]], [2219, 858, 'picket', [[0.71, 1.4]]],
  [2231.9, 863.1, 'low', [[0.29, 1.4]], 'South Avenue'], [2243.8, 863.5, 'picket', [[0.71, 1.4]]], [2255.6, 866.9, 'low', [[0.29, 1.4]]], [2279.9, 876.4, 'brick', [[0.5, 3], [0.06, 4]]], [2292.9, 846.8, 'caged', [[0.29, 1.4]]],
  [2286.1, 846.3, 'caged', [[0.71, 1.4]]], [2310.9, 856.9, 'caged', [[0.5, 3]]], [2425, 547.8, 'low', [[0.5, 4], [0.05, 5]]], [2407.8, 571, 'grey', [[0.5, 1.4]]], [2412.8, 584.6, 'hedged', [[0.71, 1.4]]],
  [2414.3, 592, 'low', [[0.29, 1.4]]], [2416.4, 602.1, 'piers', [[0.71, 1.4]]], [2418.9, 609.3, 'bars', [[0.29, 1.4]]], [2412.2, 625.7, 'hedged', [[0.5, 1.4], [0.92, 3]]], [2415.3, 643.7, 'balls', [[0.71, 1.4]]],
  [2414, 651.9, 'balls', [[0.29, 1.4]]], [2401.8, 661.8, 'balls', [[0.5, 1.4], [0.92, 3]]], [2393.2, 677.2, 'hedged', [[0.5, 1.4], [0.92, 3]]], [2376.9, 703.4, 'chalk', [[0.5, 1.4], [0.9, 3]]],
  [2370.2, 712.8, 'chalky', [[0.5, 1.4], [0.9, 3]]], [2361.1, 718, 'chalk', [[0.5, 1.4], [0.9, 3]]], [2355.1, 728.7, 'hedged', [[0.3, 1.4], [0.85, 3]]], [2347.6, 736.4, 'chalk', [[0.5, 1.4], [0.9, 3]]],
  [2344, 746.4, 'bars', [[0.71, 1.4]]], [2340, 751.6, 'hedged', [[0.29, 1.4]]], [2333.6, 758.7, 'bars', [[0.71, 1.4]]], [2330.2, 763.2, 'hedged', [[0.29, 1.4]]], [2322.1, 769, 'balls', [[0.76, 3.4]]],
  [2316.1, 774, 'low', [[0.24, 3.4]]], [2310.7, 779.9, 'chalk', [[0.76, 3.4]]], [2308.2, 788, 'balls', [[0.24, 3.4]]], [2303.3, 794.5, 'hedged', [[0.3, 1.4], [0.85, 3]]], [2298.1, 799.2, 'hedged', [[0.3, 1.4], [0.85, 3]]],
  [2293, 806, 'balls', [[0.24, 3.2]]], [2289, 811.1, 'chalk', [[0.76, 3.2]]], [2283.8, 819.3, 'balls', [[0.76, 3.2]]], [2278, 826.7, 'chalk', [[0.24, 3.2]]], [2267.9, 833.5, 'chalk', [[0.5, 1.4], [0.92, 3]]],
  [2262.1, 840.7, 'chalk', [[0.5, 1.4], [0.92, 3]]], [2364, 399.1, 'rendered', [[0.71, 1.3]]], [2368.5, 401.1, 'render', [[0.29, 1.3]]], [2374, 403.7, 'render', [[0.71, 1.3]]], [2378.4, 405.6, 'rendered', [[0.29, 1.3]]],
  [2384, 408.2, 'render', [[0.71, 1.3]]], [2388.5, 410.2, 'render', [[0.29, 1.3]]], [2393.8, 412.9, 'rendered', [[0.71, 1.3]]], [2398.9, 415.2, 'render', [[0.29, 1.3]]], [2404.3, 417.2, 'render', [[0.71, 1.3]]],
  [2408.6, 419.1, 'rendered', [[0.29, 1.3]]], [2414.2, 421.4, 'render', [[0.71, 1.3]]], [2418.8, 423.8, 'render', [[0.29, 1.3]]], [2424.1, 425.9, 'rendered', [[0.71, 1.3]]], [2428.2, 427.8, 'render', [[0.29, 1.3]]],
  [2433.6, 430.3, 'render', [[0.71, 1.3]]], [2437.7, 432.9, 'rendered', [[0.29, 1.3]]], [2442.2, 436.9, 'render', [[0.71, 1.3]]], [2446.9, 441.2, 'render', [[0.71, 1.3]]], [2450.9, 447.7, 'rendered', [[0.29, 1.3]]],
  [2453.9, 453, 'render', [[0.71, 1.3]]], [2455.9, 456.9, 'render', [[0.29, 1.3]]], [2457.9, 462.6, 'rendered', [[0.71, 1.3]]], [2460.2, 467, 'render', [[0.29, 1.3]]], [2462.5, 472.6, 'render', [[0.71, 1.3]]],
  [2464.1, 476.9, 'rendered', [[0.29, 1.3]]], [2466.3, 482.8, 'render', [[0.71, 1.3]]], [2467.6, 487.3, 'render', [[0.29, 1.3]]], [2469.4, 493.2, 'rendered', [[0.71, 1.3]]], [2470.5, 497.8, 'render', [[0.29, 1.3]]],
  [2478, 534, 'low', [[0.5, 2]]], [2446.7, 565, 'low', [[0.5, 2]]],
];
// along the park, and the flint wall on Queens Park Terrace: the road, which way along it is counted, which side of it, from, to, how far behind
// its kerb, what, and the gaps: where and how wide
export const EDGE = [
  [WEST, 0, 1, 2229, 2262, 3.2, 'edge', []], [NORTH, 0, 1, 2274, 2376, 3.4, 'edge', []],
  [WEST, 1, 1, 552, 606, 3.4, 'bank', []], [WEST, 1, 1, 612, 808, 3.4, 'bank', [[640, 3]]],
  [EAST, 1, -1, 566, 653, 3.8, 'bow', []], [EAST, 1, -1, 655, 712, 3.8, 'ivy', []], [EAST, 1, -1, 713, 829, 3.8, 'bow', []],
  [SOUTH, 0, -1, 2163, 2232, 3.6, 'bow', []],
  [CLIMB, 0, 1, 2362, 2436, 2.6, 'cobbles', []],
];
const LIGHTS = [[WEST, 1, 560, 815, 33], [EAST, 1, 575, 825, 33], [SOUTH, 0, 2160, 2300, 34], [NORTH, 0, 2280, 2440, 36], [CLIMB, 1, 420, 510, 32]];
const BAYS = [[WEST, 1, 1, 628, 800], [EAST, 1, 1, 580, 640], [EAST, 1, -1, 585, 640], [EAST, 1, -1, 690, 822], [SOUTH, 0, 1, 2165, 2228], [WEST, 1, -1, 628, 800]];

export function queensEdge(C) {
  const E = (C.queensEdge = { box: [1960, 2520, 330, 940], walls: [], lines: [], poles: [], towers: [], zebra: [], drops: [], canopy: null, at: [] });
  const { pieces, beside, before, along, tidy } = edging(C, E, [WEST, EAST, NORTH, SOUTH, CLIMB, 'Tower Road', 'Barry Walk', 'Carn Court', 'Park View'], [1985, 2495, 340, 915], (x, z) => C.queens.has && near(x, z) && C.queens.gap(x, z) < 0.35);
  if (!pieces[EAST]) return;
  before(FRONT, MARK), along(EDGE, 12000), tidy(1990, 2485, 345, 900);
  for (const [name, axis, from, to, step] of LIGHTS) for (let v = from, k = 0; v < to; v += step, k++) for (const e of [0, 3, -3, 6, -6]) {
    const q = beside(name, axis, k % 2 ? 1 : -1, v + e, 0.7);
    if (!q || C.raise(q.x, q.z) <= 0.05 || C.road(q.x, q.z).d < 0.4) continue;
    E.at.push({ sort: 'lamp', x: q.x, z: q.z, dx: q.dx, dz: q.dz, side: q.n[0] * q.dz - q.n[1] * q.dx > 0 ? 1 : -1 }), C.post(q.x, q.z, 0.1);
    break;
  }
  for (const [name, axis, side, from, to] of BAYS) { const p = []; for (let v = from; ; v = Math.min(to, v + 7)) { const q = beside(name, axis, side, v, -2); q && p.push([q.x, q.z]); if (v >= to) break; } E.lines.push({ p, wide: 0.1, dash: 1.2 }); }
}
