// The five biggest buildings on King's Road, which hotels.js draws by hand: where each one's front begins and ends (west end first), and one
// corner of its outline, to find it on the map. The outline on the map still stops a vehicle. No drawing in this file.
export const HOTELS = {
  metropole: { a: [537.6, 1043.2], b: [620.5, 1065.2], first: [555.6, 1008], n: 47 },
  grand: { a: [638, 1061], b: [708.6, 1080], first: [643.4, 1069.4], n: 47 },
  centre: { a: [716.4, 1096.2], b: [758, 1108.2], first: [777.6, 1022.2], n: 28 },
  odeon: { a: [779, 1111.6], b: [850.2, 1132.8], first: [850.2, 1132.8], n: 4 },
  // only towers at the corner of a front that kingsroad.js describes
  harbour: { a: [872, 1153.8], b: [884, 1156.8], part: 1 },
  queens: { a: [1222.6, 1261.8], b: [1249.6, 1271.4], part: 1 },
  leonardo: { a: [1110.2, 1212], b: [1176.2, 1230.6], first: [1131.8, 1117.2], n: 37 },
};
// s metres along a front from its west end, d metres out of it towards the sea
export const spot = ({ a, b }, s, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * s - z * d, a[1] + z * s + x * d]; };
export function hotels(C) {
  const u = 1 / C.unit;
  C.hotels = {};
  for (let b = 0, i = 0; b < C.buildLen.length; i += C.buildLen[b++]) {
    const x = C.buildPts[i * 2] * u, z = C.buildPts[i * 2 + 1] * u;
    if (z < 1000 || z > 1140 || x < 540 || x > 1140) continue;
    for (const [k, h] of Object.entries(HOTELS)) if (h.first && C.buildLen[b] === h.n && Math.hypot(x - h.first[0], z - h.first[1]) < 0.5) C.byHand.add(b), (C.hotels[k] = b);
  }
}
