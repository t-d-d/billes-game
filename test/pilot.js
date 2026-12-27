// Drives the race by itself, for the tests: looks ahead along the route and slows down for bends.
export function pilot(city, car) {
  const R = city.route, L = [0];
  for (let i = 1; i < R.length; i++) L.push(L[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]));
  const spot = d => {
    let i = 1;
    while (i < R.length - 1 && L[i] < d) i++;
    const t = Math.min(1, Math.max(0, (d - L[i - 1]) / (L[i] - L[i - 1] || 1)));
    return [R[i - 1][0] + (R[i][0] - R[i - 1][0]) * t, R[i - 1][1] + (R[i][1] - R[i - 1][1]) * t];
  };
  const dir = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])), turn = (a, b) => ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  let at = 0;
  const me = { gate: 0, done: false, input() {
    for (let d = at; d < at + 30; d += 1) if (Math.hypot(...spot(d).map((v, i) => v - [car.x, car.z][i])) < Math.hypot(...spot(at).map((v, i) => v - [car.x, car.z][i]))) at = d;
    const g = city.gates[me.gate];
    if (g && Math.hypot(g[0] - car.x, g[1] - car.z) < 14) me.done = ++me.gate === city.gates.length;
    const v = Math.max(0, car.along), err = turn(car.h, dir([car.x, car.z], spot(at + 7 + v * 0.45)));
    let bend = 0;
    for (let d = 0; d < 20 + v * 1.6; d += 8) bend = Math.max(bend, Math.abs(turn(dir(spot(at + d), spot(at + d + 9)), dir(spot(at + d + 9), spot(at + d + 18)))));
    const want = Math.min(50, 9 / Math.max(0.05, bend));
    return { steer: Math.max(-1, Math.min(1, err * 3)), gas: v < want ? 1 : 0, brake: v > want + 3 ? 0.8 : 0 };
  } };
  car.put(...R[0], dir(R[0], spot(12)));
  return me;
}
