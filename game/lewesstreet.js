// What stands on Lewes Road and is painted on it, from Elm Grove to the universities: tall lamps, bus stops, cycle stands, the 20 in a ring, the church's
// wall. Only where things are, as in kempstreet.js, which puts them on the kerbs. The places of the lamps are guessed.
import { PUMPS, SWEPT } from './lewesroad.js';
import { FEET, SWEPT as NORTH } from './lewesnorth.js';

// the middle of the road, from Elm Grove up to the Gyratory
export const LEWESWAY = [[1915, -121], [1931, -144], [1946, -162], [1957, -176], [1989, -215], [1999, -226], [2029, -263], [2042, -280], [2060, -301], [2082, -329], [2103, -355], [2114, -370], [2125, -388], [2133, -399], [2139, -411], [2158, -444], [2179, -482], [2194, -513], [2205, -537], [2221, -571], [2242, -613], [2245, -619]];
// round the Gyratory: past Sainsbury's, and past the Gladstone and on to Saunders Park
const WEST = [[2245, -619], [2240, -633], [2232, -656], [2229, -666], [2227, -676], [2228, -681], [2230, -690], [2236, -704], [2247, -727], [2253, -738], [2261, -745]];
const EAST = [[2250, -623], [2256, -644], [2260, -652], [2273, -683], [2300, -740], [2308, -758], [2317, -786], [2378, -904]];
// on from there to the universities, where the two halves of the road lie apart: the western one, and the eastern one
export const WESTWAY = [[2389, -924], [2388, -932], [2411, -981], [2424, -1008], [2430, -1010], [2449, -1043], [2452, -1046], [2450, -1056], [2452, -1062], [2457, -1071], [2462, -1081], [2468, -1089], [2474, -1091], [2528, -1185], [2554, -1230], [2585, -1288], [2603, -1320], [2605, -1332], [2609, -1339], [2628, -1372], [2649, -1403], [2681, -1446], [2693, -1460], [2700, -1468], [2732, -1500], [2757, -1524], [2770, -1539], [2785, -1560], [2799, -1582], [2811, -1603], [2823, -1624], [2826, -1631], [2848, -1672], [2859, -1686], [2879, -1711], [2898, -1735], [2909, -1747], [2929, -1766], [2941, -1776], [2989, -1812], [3033, -1845], [3075, -1877], [3080, -1881], [3119, -1917], [3153, -1957], [3182, -1995], [3208, -2038], [3216, -2053], [3222, -2066], [3243, -2115], [3260, -2168], [3267, -2195], [3276, -2239], [3279, -2255], [3280, -2264], [3295, -2350], [3304, -2393], [3320, -2452], [3332, -2499], [3344, -2532], [3354, -2554], [3370, -2595], [3374, -2608], [3385, -2635], [3406, -2690], [3416, -2712], [3427, -2737], [3441, -2761], [3469, -2802], [3504, -2835], [3528, -2855], [3554, -2873], [3581, -2888], [3613, -2905], [3647, -2918], [3663, -2923], [3687, -2929], [3729, -2936], [3792, -2941], [3799, -2942], [3863, -2944], [3904, -2947], [3937, -2950], [3969, -2954], [3992, -2959], [4014, -2964], [4030, -2969], [4046, -2974], [4082, -2990], [4096, -2998], [4109, -3007], [4122, -3015], [4135, -3025], [4151, -3039], [4158, -3047], [4165, -3055], [4189, -3085], [4210, -3113], [4218, -3125], [4225, -3137]];
export const EASTWAY = [[2389, -924], [2397, -928], [2419, -977], [2430, -998], [2433, -1005], [2430, -1010], [2449, -1043], [2452, -1046], [2459, -1052], [2467, -1065], [2477, -1085], [2474, -1091], [2603, -1320], [2613, -1327], [2615, -1329], [2626, -1348], [2639, -1368], [2649, -1383], [2659, -1402], [2668, -1414], [2688, -1438], [2708, -1460], [2741, -1492], [2760, -1514], [2777, -1534], [2795, -1558], [2805, -1574], [2818, -1595], [2832, -1614], [2845, -1637], [2871, -1678], [2892, -1711], [2916, -1738], [2924, -1745], [2947, -1764], [2966, -1778], [2996, -1802], [3041, -1835], [3083, -1870], [3087, -1874], [3120, -1902], [3161, -1952], [3166, -1959], [3198, -2001], [3225, -2048], [3232, -2060], [3244, -2090], [3263, -2148], [3288, -2238], [3290, -2253], [3292, -2263], [3296, -2284], [3308, -2351], [3319, -2400], [3331, -2449], [3351, -2517], [3371, -2573], [3428, -2714], [3448, -2755], [3469, -2785], [3491, -2807], [3511, -2827], [3534, -2846], [3560, -2863], [3586, -2879], [3617, -2895], [3650, -2908], [3671, -2914], [3692, -2919], [3725, -2924], [3729, -2925], [3756, -2927], [3792, -2930], [3799, -2930], [3811, -2931], [3933, -2934], [3982, -2938], [4010, -2944], [4040, -2953], [4070, -2965], [4096, -2979], [4120, -2995], [4131, -3004]];
// Saunders Park, along the pavement, and the retail park behind its tall wall
const PARK = [[2318, -838], [2345, -888], [2352, -901]], TERRACE = [[2411.5, -1006], [2436, -1048], [2448, -1066], [2469, -1106], [2477, -1121], [2494, -1152]];
// behind the pavement north of Sainsbury's
const CARPARK = [[2232, -722], [2243, -748]];
const none = { stops: [], hoops: [], rings: [], posts: [], shut: [], lanes: [], walls: [], lamps: [] }, ours = /^(Lewes Road|Gladstone Terrace)$/;
// how far along, and which side: 1 for west
export const LEWESSTREETS = [
  { ...none, way: LEWESWAY, names: ours, cycle: 1, lamps: Array.from({ length: 20 }, (_, i) => [16 + i * 30, i % 2 ? 1 : -1]), stops: [[74, -1, 1], [103, 1, 1], [249, -1, 1], [283, 1, 0], [531, 1, 1]], hoops: [[52, 4, 1], [332, 4, 1], [420, 5, 1], [470, 4, -1], [560, 3, -1]], rings: [[205, 1], [214, -1], [390, 1], [500, -1]],
    walls: [[[[137, 8.8], [145, 8.8], [153, 8.8], [161, 8.8], [169, 8.8], [177, 8.8], [183, 8.8]], { plain: 1, tall: 1.5, brick: 1 }]] },
  { ...none, way: WEST, names: ours, cycle: 1, lamps: [[20, 1], [48, 1], [76, 1], [104, 1]], stops: [[36, 1, 1]] },
  { ...none, way: EAST, names: ours, cycle: 1, lamps: Array.from({ length: 9 }, (_, i) => [14 + i * 29, i % 3 ? -1 : 1]), stops: [[196, -1, 1], [213, 1, 1]], hoops: [[84, 6, -1], [118, 5, 1]] },
  { ...none, way: CARPARK, names: ours, walls: [[[[0, 0], [7, 0], [14, 0], [21, 0], [28, 0]], { plain: 1, tall: 4.6, brick: 1, c: '#5a3a32' }]] },
  { ...none, way: WESTWAY, names: ours, cycle: 1, lamps: Array.from({ length: 88 }, (_, i) => [22 + i * 35, 1]), lanes: [[330, 1], [520, 1], [900, 1], [1180, 1], [1560, 1], [1840, 1], [2100, 1], [2330, 1]],
    stops: [[227, 1, 1], [562, 1, 1], [884, 1, 1], [1341, 1, 1], [1984, 1, 1], [2251, 1, 1], [2493, 1, 1], [3050, 1, 1]] },
  { ...none, way: EASTWAY, names: ours, cycle: 1, lamps: Array.from({ length: 82 }, (_, i) => [38 + i * 35, -1]), lanes: [[270, -1], [360, -1], [640, -1], [980, -1], [1290, -1], [1600, -1], [1980, -1], [2320, -1]],
    stops: [[239, -1, 1], [446, -1, 1], [458, -1, 1], [794, -1, 1], [1347, -1, 1], [1498, -1, 1], [1936, -1, 1], [2196, -1, 1], [2449, -1, 1]], hoops: [[322, 8, -1]] },
  { ...none, way: PARK, names: ours, walls: [[[[0, 0], [9, 0], [18, 0], [27, 0], [36, 0], [45, 0], [54, 0], [63, 0], [70, 0]], { tall: 1.1, brick: 1, c: '#8a4f3c' }]] },
  { ...none, way: TERRACE, names: ours, walls: [[[[0, 0], [8, 0], [16, 0], [24, 0], [32, 0], [40, 0], [48.6, 0], [59, 0], [70.2, 0], [80, 0], [90, 0], [100, 0], [115.4, 0], [124, 0], [132.4, 0], [141, 0], [150, 0], [160, 0], [167, 0]], { plain: 1, tall: 2.2, brick: 1, hedge: 1.1, side: -1, c: '#8a4f3c' }]] },
];
// red lines along both kerbs, the map's own lamps and bus stops away (these stand in their place), and something solid under the roof of the petrol station
export function lewesLines(C) {
  const u = 1 / C.unit, by = (ways, x, z) => ways.some(w => w.some((q, i) => { const a = w[i - 1]; if (!a) return false; const X = q[0] - a[0], Z = q[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z))); return Math.hypot(x - a[0] - X * t, z - a[1] - Z * t) < 14; })), first = [LEWESWAY, WEST, EAST], all = [...first, WESTWAY, EASTWAY], near = (x, z) => by(all, x, z);
  for (let r = 0; r < C.roadLen.length; r++) if ((C.roadKind[r] & 31) < 5 && ours.test(C.names[C.roadName[r]]) && by(first, C.roadPts[C.roadAt[r] * 2] * u, C.roadPts[C.roadAt[r] * 2 + 1] * u)) C.kemp.red.add(r);
  // from the student halls on there is grass between the two halves of the road and beside them, not paving
  for (let r = 0; r < C.roadLen.length; r++) if ((C.roadKind[r] & 31) < 5 && C.roadKind[r] & 32 && ours.test(C.names[C.roadName[r]]) && C.roadPts[C.roadAt[r] * 2 + 1] * u < -1395) C.kemp.verge.add(r);
  for (const way of [WESTWAY, EASTWAY]) for (let i = 1; i < way.length; i++) for (let [a, b] = [way[i - 1], way[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = 0; t < l; t += C.cell / 2) for (let o = -16; o <= 16; o += C.cell / 2) {
    const X = a[0] + ((b[0] - a[0]) * t - (b[1] - a[1]) * o) / l, Z = a[1] + ((b[1] - a[1]) * t + (b[0] - a[0]) * o) / l, q = Math.round((Z - C.z0) / C.cell) * C.nx + Math.round((X - C.x0) / C.cell);
    if (Z < -1395 && C.cover[q] === 1) C.cover[q] = 0;
  }
  for (let i = 0; i < C.thingKind.length; i++) if (C.thingKind[i] === 1 && near(C.things[i * 2] * u, C.things[i * 2 + 1] * u)) C.goneThings.add(i);
  // the lamps of the map would stand beside these, and its striped crossings have signals here: rows of dots
  for (let i = 0; i < C.lamps.length; i += 2) if (near(C.lamps[i] * u, C.lamps[i + 1] * u)) C.lamps[i] = C.lamps[i + 1] = -32000;
  for (let i = 0; i < C.thingKind.length; i++) if (C.thingKind[i] === 3 && near(C.things[i * 2] * u, C.things[i * 2 + 1] * u)) {
    const q = C.road(C.things[i * 2] * u, C.things[i * 2 + 1] * u, 5);
    if (q && ours.test(C.names[C.roadName[q.road]])) C.goneThings.add(i), C.kemp.at.push({ sort: 'dots', x: q.x, z: q.z, dx: q.dx, dz: q.dz, half: C.roadWide[q.road] / 20 + C.lane(q.road, 1) });
  }
  for (const [b, o] of C.own) {
    // what stands below: the pumps, and the feet of the footbridge
    const below = o.swept === SWEPT && o.art?.[0][0] === 'garage' ? PUMPS : o.swept === NORTH && o.art?.some(q => q[0] === 'crossing') ? FEET : null;
    if (!below) continue;
    const at = k => [C.buildPts[(C.buildAt[b] + k) * 2] * u, C.buildPts[(C.buildAt[b] + k) * 2 + 1] * u], A = at(o.keep[o.main]), B = at(o.keep[(o.main + 1) % o.keep.length]), l = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
    for (const t of below.along) for (const v of below.out) C.post(A[0] + e[0] * t + e[1] * v, A[1] + e[1] * t - e[0] * v, 0.9);
  }
}
