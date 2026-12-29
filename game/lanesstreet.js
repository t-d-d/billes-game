// What hangs and stands in The Lanes: lanterns on the walls, strings of flags from house to house, baskets of flowers, black bollards with a red
// band along Ship Street, the café garden in Brighton Square, the roof over the way in from Meeting House Lane, and the copper spire. Only where things are:
// lanesdraw.js draws them. Nothing stands in an alley itself, so that one can ride through all of them
const DRESSED = /^(Meeting House Lane|Union Street|Brighton Square|Hanningtons Lane|Nile Street|Market Street|Brighton Place|Prince Albert Street)$/;
// boxes of plants round the garden: the middle, which way they lie (degrees from east) and how long
const TUBS = [[1163.5, 996.5, 113, 2.6], [1161.2, 1001.6, 113, 2.4], [1166.4, 994.6, 24, 2.4], [1171.2, 996.7, 24, 2.4], [1164.8, 1005.2, 24, 2.4], [1174.4, 998.4, 113, 2.2], [1171.8, 1003.6, 113, 2.4], [1169.2, 1007, 24, 2]];
const TABLES = [[1166.6, 998.2], [1169.6, 999.6], [1165, 1001.6], [1168, 1003]];

export function laneStreet(C) {
  const u = 1 / C.unit, at = [], put = (sort, q) => at.push({ sort, ...q });
  C.alleys = { at };
  // how far it is from x, z to a wall on either side
  const wall = (x, z, nx, nz) => { for (let o = 0.2; o < 9; o += 0.1) if (C.indoors(x + nx * o, z + nz * o)) return o; return 0; };
  for (let r = 0; r < C.roadLen.length; r++) {
    if (!DRESSED.test(C.names[C.roadName[r]] || '')) continue;
    let s = 4, n = r;
    for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) {
      const ax = C.roadPts[i * 2] * u, az = C.roadPts[i * 2 + 1] * u, X = C.roadPts[i * 2 + 2] * u - ax, Z = C.roadPts[i * 2 + 3] * u - az, l = Math.hypot(X, Z) || 1, dx = X / l, dz = Z / l;
      if (ax < 1050 || ax > 1290 || az < 860 || az > 1118) continue;
      for (; s < l; s += 4.5, n++) {
        const x = ax + dx * s, z = az + dz * s, left = wall(x, z, dz, -dx), right = wall(x, z, -dz, dx), side = n % 2 ? 1 : -1, o = side > 0 ? left : right;
        if (C.indoors(x, z)) continue;
        if (n % 2 === 0 && left && right && left + right < 13) put('flags', { x, z, dx, dz, left, right, seed: n });
        if (n % 3 === 1 && o) put('lantern', { x: x + dz * side * o, z: z - dx * side * o, dx, dz, side });
        if (n % 3 === 2 && o) put('basket', { x: x + dz * side * o, z: z - dx * side * o, dx, dz, side, seed: n });
      }
      s -= l;
    }
  }
  // bollards at the edge of the pavement, but never across the mouth of a way
  for (let r = 0; r < C.roadLen.length; r++) {
    if (!C.bricks.tar.has(r) || !/^Ship Street$/.test(C.names[C.roadName[r]])) continue;
    for (let i = C.roadAt[r]; i + 1 < C.roadAt[r + 1]; i++) {
      const ax = C.roadPts[i * 2] * u, az = C.roadPts[i * 2 + 1] * u, X = C.roadPts[i * 2 + 2] * u - ax, Z = C.roadPts[i * 2 + 3] * u - az, l = Math.hypot(X, Z) || 1, dx = X / l, dz = Z / l;
      for (let s = 2; s < l; s += 5) for (const side of [-1, 1]) {
        const e = (C.roadWide[r] / 20 + 0.35) * side, x = ax + dx * s + dz * e, z = az + dz * s - dx * e;
        if (z < 885 || z > 1060 || C.indoors(x, z) || !clear(C, r, x, z)) continue;
        put('bollard', { x, z, dx, dz }), C.post(x, z, 0.09);
      }
    }
  }
  for (const [x, z, way, long] of TUBS) { const a = (way * Math.PI) / 180, dx = Math.cos(a), dz = Math.sin(a), h = long / 2 - 0.35; put('tub', { x, z, dx, dz, long }), C.barriers.push([x - dx * h, z - dz * h, x + dx * h, z + dz * h, 0.38]); }
  for (const [x, z] of TABLES) put('parasol', { x, z, dx: 0.914, dz: 0.406 }), C.post(x, z, 0.1);
  put('roof', { x: 1149.5, z: 1001.6, dx: 0.914, dz: 0.406, long: 12.6, half: 1.75, y: 3.1 });
  put('bridge', { x: 1264, z: 1031.2, dx: 0.97, dz: 0.24, long: 5, half: 3.6, y: 3.9 });
  put('spire', { x: 1160.6, z: 1013.6, dx: 0.914, dz: 0.406 });
  // on two corners of North Street: the clock over the pink bank, and the tower of the Chapel Royal
  put('tower', { x: 1220, z: 932.4, dx: 0.82, dz: 0.57, from: 11, to: 17.4, half: 1.5, paint: '#cfb3a2', cap: '#8f8a80', tip: 3 }), put('tower', { x: 1238.4, z: 952.3, dx: 0.84, dz: 0.545, from: -0.5, to: 16.5, half: 2, paint: '#b8695a', cap: '#8f5044', tip: 4.4 });
}
// no other way comes out here
function clear(C, own, x, z) {
  const near = C.kerbBins.cell(x, z);
  if (near < 0) return true;
  const u = 1 / C.unit;
  for (let r = 0; r < C.roadLen.length; r++) {
    if (r === own) continue;
    for (const i of [C.roadAt[r], C.roadAt[r + 1] - 1]) if (Math.hypot(C.roadPts[i * 2] * u - x, C.roadPts[i * 2 + 1] * u - z) < 6.5) return false;
  }
  return true;
}
