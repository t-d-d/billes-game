// The corner of The Level by the Open Market, where Union Road meets Ditchling Road: outlines in metres from the middle of the map.
// The roads come from OpenStreetMap; the rest was placed by looking at photographs. corner.js draws it, city.js lets cars feel it.
import { within } from './skate.js';

// the short road from Union Road down to Ditchling Road is one straight piece. on: metres along it towards Ditchling Road, from the
// crossing. off: metres from its middle, more than 0 on the side of the park. Its kerbs are at 3 and -3
export const slip = (on, off) => [1626.4 - 0.768 * on + 0.641 * off, -90.4 + 0.641 * on + 0.768 * off];
// kerbs that the map does not have: round the bus bay, and round the point of the island
export const BAYKERB = [slip(22, 3), [1610.2, -72.7], [1609.4, -71.2], [1609, -69.4], [1608.9, -67], [1608.1, -58.4], [1607.5, -54.6], [1606.9, -52.4], [1605.9, -50.4], [1604.8, -48.8], [1603.6, -47.5]];
export const TIPKERB = [[1607.6, -98.6], [1607.6, -92], [1607.6, -88.4], [1609.4, -87.2], [1611.4, -85.9], [1612.7, -85.1], [1613.6, -84.7], [1614.5, -84.65], slip(12, -3)];
// road where the map has none
export const BAY = [...BAYKERB, [1602.4, -47.5], [1604.2, -58.4], [1605.4, -69], slip(22, 1.9)];
export const TIP = [...TIPKERB.slice(2), slip(12, -1.9), slip(24, -1.9), [1606.4, -76], [1606.6, -88.4]];
// where the planted bed is, and the low rail behind the bus stop
export const BED = [[1629.7, -84], [1628.2, -83.6], [1624.3, -80.4], [1620.8, -77.4], [1619.4, -75.2], [1619, -72.6], [1619.6, -70], [1621, -67.6], [1623, -66], [1624.9, -65.6], [1626.2, -66.3], [1628.6, -68.9], [1632.2, -72.6], [1633.8, -74.6], [1634.2, -76.8], [1633.4, -79.6], [1631.6, -82.6], [1630.8, -83.7]];
export const LOWRAIL = [[1620.8, -60.6], [1617.2, -65.2], [1615.9, -58.4], [1614.9, -52.5], [1613.9, -46.5]];
// paving, right over the kerbs: it is cut off there
export const PAVING = [
  [slip(-1, 1), slip(22, 1), [1605, -68], [1603, -50.2], [1614.5, -50.2], [1614.9, -52.5], [1615.9, -58.4], [1617.2, -65.2], [1620.8, -60.6], [1622.8, -60], [1625.8, -64.4], [1624.9, -65.6], [1623, -66], [1621, -67.6], [1619.6, -70], [1619, -72.6], [1619.4, -75.2], [1620.8, -77.4], [1624.3, -80.4], [1628.2, -83.6], [1629.7, -84], slip(-1, 4.4)],
  [[1604, -101], [1613, -98], [1629, -96], slip(-9, -1), slip(14, -1), [1604, -80]],
];
// the green railings: on the island in two arms, and along the kerb of the park. Those on the other corners are lines on the map
export const GREEN = [[slip(4.6, -3.5), slip(11.2, -3.5), [1613.7, -85.6], [1610.4, -87.6]], [slip(3.6, 3.5), slip(17.4, 3.5)]];
// the bus shelter: its middle, and which way it looks. a: along the kerb, south first. b: towards the road
export const shelter = (a, b) => [1610.8 - 0.142 * a - 0.99 * b, -57.4 + 0.99 * a - 0.142 * b];
export const LAMPS = [[1618.5, -61], [1632.9, -77.4]];

export const inCorner = (x, z) => x > 1600 && x < 1636 && z > -104 && z < -44;
// a bus on its way to the stop here, or leaving it
export const inBay = (x, z) => x > 1597 && x < 1612 && z > -76 && z < -44;
// how far a spot is outside the road that was added here
export const offTar = (x, z) => -Math.max(within(BAY, x, z), within(TIP, x, z));
export const onPaving = (x, z) => Math.max(within(PAVING[0], x, z), within(PAVING[1], x, z));

// Fits the map to it: footpaths go round the railings, the old lines and the old shelter are not drawn, and the green railings stop cars
export function corner(C) {
  const u = C.unit, box = (x, z) => x > 1588 && x < 1636 && z > -126 && z < -50, near = (a, x, z) => Math.hypot(a[0] - x, a[1] - z) < 0.7;
  C.greenLines = new Set();
  C.goneLines = new Set();
  C.goneThings = new Set();
  const ends = Array.from(C.lineLen).reduce((o, n) => (o.push(o.at(-1) + n), o), [0]);
  for (let l = 0; l < C.lineLen.length; l++) {
    if (C.lineKind[l] !== 2) continue;
    const p = [];
    for (let i = ends[l]; i < ends[l + 1]; i++) p.push([C.linePts[i * 2] / u, C.linePts[i * 2 + 1] / u]);
    if (!p.every(q => box(...q))) continue;
    // on this side of the roads they are drawn by hand; the rest are the guard rails across the roads
    if (p.every(q => q[0] > 1609 && q[1] > -95)) C.goneLines.add(l);
    else { C.greenLines.add(l); for (let i = 0; i + 1 < p.length; i++) C.barriers.push([...p[i], ...p[i + 1], 0.06]); }
  }
  for (const g of GREEN) for (let i = 0; i + 1 < g.length; i++) C.barriers.push([...g[i], ...g[i + 1], 0.06]);
  for (let i = 0; i < C.thingKind.length; i++) if (C.thingKind[i] === 1 && Math.hypot(C.things[i * 2] / u - 1611.2, C.things[i * 2 + 1] / u + 58.2) < 6) C.goneThings.add(i);
  const move = [[[1626.2, -85.6], [1626.8, -84.3]], [[1623, -83], [1622.8, -81.1]], [[1620.6, -80.2], [1619, -78]], [[1618.4, -68.6], [1619, -67.2]], [[1618.6, -58.8], [1622.6, -63.6]], [[1620.6, -49], [1627.6, -63]]];
  for (let r = 0; r < C.roadLen.length; r++) {
    if ((C.roadKind[r] & 31) !== 11) continue;
    for (let i = C.roadAt[r]; i < C.roadAt[r + 1]; i++) {
      const x = C.roadPts[i * 2] / u, z = C.roadPts[i * 2 + 1] / u, m = box(x, z) || z > -50 ? move.find(q => near(q[0], x, z)) : null;
      if (m) (C.roadPts[i * 2] = Math.round(m[1][0] * u)), (C.roadPts[i * 2 + 1] = Math.round(m[1][1] * u));
    }
  }
}
