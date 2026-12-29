// Where St Peter's Church stands, for the map and for church.js. b goes to the east and a to the north, from the middle of its tower.
export const TOWER = [1549.5, 320.7], NAME = "St Peter's Church";
const K = Math.hypot(1, 0.04);
export const E = [1 / K, 0.04 / K], N = [0.04 / K, -1 / K];
export const spot = (b, a) => [TOWER[0] + E[0] * b + N[0] * a, TOWER[1] + E[1] * b + N[1] * a];
// The church on the map: church.js draws it, and its outline there still stops a vehicle
export function church(C) {
  const u = 1 / C.unit;
  for (const s of C.signs) { const i = C.buildAt[s[0]] * 2; if (s[4] === NAME && Math.hypot(C.buildPts[i] * u - TOWER[0], C.buildPts[i + 1] * u - TOWER[1]) < 80) C.byHand.add(s[0]), (C.church = s[0]); }
}
