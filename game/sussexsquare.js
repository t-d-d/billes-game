// The fronts of the Kemp Town estate behind the sea front, worked out from photographs of August 2024: Sussex Square, Eastern Road where it passes
// the estate, Arundel Place, Eastern Place, and the mews behind the terraces (Kemp Town Place, Sussex Mews, Lewes Mews, Bush Mews). The mews are
// private, so what could not be seen from a street there is a guess: white, two storeys, slates. What looks at the sea is in marineparade.js.
// None of the photographs is used as a picture here, and no logos are drawn. No drawing in this file, so that the tests can read it.
import { straight, wallLine } from './marineparade.js';
import { roundFront } from './parkroads.js';

const WHITE = '#f3f1ea', CREAM = '#efe4ca', PALE = '#e4e2da', GOLD = '#c4a574', RED = '#96523f', BROWN = '#7d5a48', FLINT = '#2f3338', SLATE = '#5b5d63', TILE = '#80503f', IRON = '#26282b', LILAC = '#4a3f52', GREY = '#8d9296';
// the square: a sunk yard with railings, a long iron balcony, a heavy ledge under the top storey; some with flat columns, some of golden brick, some with slates in place of a top storey
const HALL = { balcony: { rail: 1 }, top: 1, yard: 3.1 }, FLAT4 = [0.05, 0.36, 0.64, 0.95], GRAND = { ...HALL, pilasters: FLAT4 }, YELLOW = { ...HALL, look: 'brick', trim: WHITE, lower: [1, WHITE] }, YELLOWER = { ...YELLOW, pilasters: FLAT4 }, LOW = { balcony: { rail: 1 }, yard: 3.1, attic: 2.3, roof: SLATE };
const MEWS = { roof: SLATE }, GARAGE = c => ({ flat: 1, slabs: [[0.12, 0.88, 0.05, 2.15, 0.03, c]] }), PAIR = c => ({ flat: 1, slabs: [[0.06, 0.46, 0.05, 2.15, 0.03, c], [0.54, 0.94, 0.05, 2.15, 0.03, c]] });
// red brick over a sunk storey, doors in pairs up stone steps, white bands; and the smaller ones with timbered gables
const STEPS = s => ({ bands: 3, bays: '#a4604a', roof: TILE, stairs: [[s ? 0.86 : 0.14, 1.9, s ? '#2b2d33' : '#33466b']], plot: [3.4, 0.8, '#ecebe4', 'iron', [s ? 0.86 : 0.14]] }), BLACK = [[[0.12, 0.3, 3.9, 5, 2, 1, WHITE], [0.66, 0.84, 3.9, 5, 2, 1, WHITE], [0.62, 0.82, 1.1, 2.4, 2, 1, WHITE], [0.14, 0.3, 1.1, 2.4, 2, 1, WHITE]], [[0.3, 0.7, 2.4, 3.1, 4, 1, WHITE], [0.2, 0.42, 4.1, 5, 2, 1, WHITE], [0.6, 0.82, 4.1, 5, 2, 1, WHITE]]], TIMBER = f => ({ gables: [[f, 3.3, 2.1, WHITE, 0.6]], bays: WHITE, roof: TILE, bands: 2, plot: [3.2, 0.65, '#ecebe4', 0, [f > 0.5 ? 0.14 : 0.86]], hedge: [f > 0.5 ? [0.3, 0.98, 2.7, 0.7, 1.2] : [0.02, 0.7, 2.7, 0.7, 1.2]] });
// each: the middle of its outline, which way it looks (degrees, 180 is the sea), how high, storeys, colour, the front from left to right as you face it (see
// marineparade.js), and more. yard: how far out the railings round the sunk yard stand. also: other sides that have words of their own [way, front, more].
// all: keep every corner of the outline. split: a second house in the same outline, from this share of the front (counted from the right)
export const SQUARE = [
  // Sussex Square, west side, going north
  [3216.5, 1518.6, 109, 15.5, 4, WHITE, 'wwD', { ...GRAND, also: [[199, 'www---------ww-', { pilasters: [0.68, 0.76, 0.86, 0.98], rails: [[0.965, 1, 1.5, 0.9], [0.82, 1, 1.5, 0.9]] }]] }],
  [3218.6, 1510.3, 109, 14.5, 4, WHITE, 'Dww', HALL], [3224.1, 1505.3, 110, 14.5, 4, WHITE, 'wwD', HALL], [3225.2, 1497.1, 109, 15.5, 4, WHITE, 'wwD', GRAND],
  [3228.9, 1490.1, 109, 14.5, 4, WHITE, 'Gww', { ...HALL, balcony: { rail: 1, hood: '#808a88' } }], [3227.3, 1482.7, 108, 14.5, 4, GOLD, 'wwD', YELLOW],
  [3238.5, 1477.5, 110, 15.5, 4, GOLD, 'wwd', YELLOWER], [3241.0, 1470.1, 109, 11.6, 3, GOLD, 'Dww', { ...YELLOW, ...LOW }],
  // north side, going east
  [3251.9, 1452.9, 199, 14.5, 4, GOLD, 'wwd', { ...YELLOWER, all: 1, yard: 0, porch: 1, also: [[109, 'dww', { lower: [1, WHITE] }]] }],
  [3265.7, 1454.9, 198, 11.6, 3, GOLD, 'dww', { ...YELLOW, ...LOW }], [3272.6, 1457.6, 200, 11.6, 3, WHITE, 'Dww', LOW],
  [3282.1, 1463.6, 199, 11.6, 3, GOLD, 'dww', { ...YELLOW, ...LOW, split: [0.5, 15.5, 4, WHITE, 'Gww', { ...GRAND, attic: null, roof: null }] }],
  [3304.9, 1463.4, 199, 15.5, 4, WHITE, 'wwwGwwwDw', { ...HALL, pilasters: [0.015, 0.12, 0.23, 0.34, 0.45, 0.56, 0.67, 0.78, 0.89, 0.985], slabs: [[0.12, 0.78, 15.5, 16.9, 0.12, WHITE], [0.1, 0.8, 16.9, 17.1, 0.3, WHITE]] }],
  [3316.2, 1470.3, 199, 15.5, 4, WHITE, 'wwD', GRAND], [3320.8, 1480.4, 199, 15.5, 4, WHITE, 'wwG', GRAND], [3329.9, 1475.7, 200, 11.6, 3, WHITE, 'wwd', LOW],
  [3337.9, 1477.7, 198, 11.6, 3, WHITE, 'wwD', LOW], [3348.8, 1483.8, 199, 15.5, 4, WHITE, 'wwd', { ...GRAND, all: 1, yard: 0, porch: 1 }],
  // east side, going south
  [3355.8, 1498.8, 289, 14.5, 4, WHITE, '-----Dww', { ...HALL, all: 1, yard: 0 }], [3352.8, 1509.7, 288, 11.6, 3, GOLD, 'Dww', { ...YELLOW, ...LOW }],
  [3350.3, 1516.8, 290, 15.5, 4, GOLD, 'Dww', YELLOWER], [3348.6, 1524.3, 289, 14.5, 4, WHITE, 'Dww', HALL], [3346.1, 1531.7, 287, 14.5, 4, WHITE, 'Dww', HALL],
  [3343.5, 1538.8, 294, 15.5, 4, WHITE, 'Dww', GRAND], [3339.8, 1545.7, 293, 14.5, 4, WHITE, 'Dww', HALL], [3337.2, 1552.7, 289, 14.5, 4, WHITE, 'Dww', HALL],
  [3338.1, 1561.4, 289, 15.5, 4, WHITE, 'www', { ...GRAND, also: [[199, 'wwwwwwDwwwwww', { pilasters: [0.02, 0.1, 0.18, 0.26, 0.34, 0.42, 0.58, 0.66, 0.74, 0.82, 0.9, 0.98], porticos: [[0.5, 0]], text: [['SUSSEX MANSIONS', 0.5, 3.5, 0.26, IRON, 0.12, 2.16]] }]] }],
  // Eastern Road, north side, going east; and back behind the church
  [3113.1, 1472.4, 204, 12, 4, BROWN, 'wwwwwwwwwwww', { look: 'flats', flat: 1, glass: [[0.03, 0.97, 0.9, 2.5, 16, 1, '#ecebe4', 0.06]] }],
  [3120.2, 1460.5, 198, 11.5, 4, WHITE, 'wdww', { flat: 1, bands: 2, porch: 1 }],
  [3194.3, 1510.6, 200, 9.6, 3, CREAM, 'wdw', { arches: [[0.18, 1.9, 0.6], [0.5, 2.2, 0.6]], bands: 2, roof: SLATE, yard: 0 }],
  [3363.4, 1564.9, 200, 3, 1, WHITE, '', { flat: 1, also: [[109, '']] }],
  [3410.8, 1579.6, 200, 8.6, 3, BROWN, 'wwdwwwwdwwwwdww', { look: 'flats', door: '#33466b', roof: '#5a6a58', gables: [[0.12, 5, 2.4, WHITE, 0.2], [0.5, 5, 2.4, WHITE, 0.2], [0.88, 5, 2.4, WHITE, 0.2]], slabs: [[0, 1, 8.35, 8.6, 0.35, '#4f6a55']] }],
  [3470.7, 1560.8, 200, 4, 1, RED, '', { roof: '#5a4a42', slabs: [[0.08, 0.2, 0.3, 2.7, 0.03, GREY], [0.24, 0.36, 0.3, 2.7, 0.03, GREY], [0.64, 0.76, 0.3, 2.7, 0.03, GREY], [0.8, 0.92, 0.3, 2.7, 0.03, GREY], [0.45, 0.55, 0.05, 2.4, 0.04, '#33466b']], gables: [[0.5, 5.4, 2, WHITE, 0.3]] }],
  // south side, going east
  [3114.1, 1508.2, 18, 11.4, 3, CREAM, 'c', { shop: { name: '', paint: '#2f7f6d', ink: '#f4f3ee' }, flat: 1, also: [[289, 'wwww', { store: 0 }]] }],
  [3119.4, 1511.8, 21, 11.4, 3, CREAM, 'c', { shop: { name: 'CAFE', paint: IRON, ink: '#d9b45c' }, flat: 1 }],
  [3125.3, 1514.5, 20, 11.4, 3, WHITE, 'c', { shop: { name: '', paint: PALE, ink: IRON }, flat: 1 }],
  [3131.5, 1529.8, 20, 4, 1, PALE, '', { flat: 1, slabs: [[0.05, 0.95, 0.05, 2.9, 0.03, '#33383d'], [0, 1, 3.1, 3.9, 0.15, '#2f5fa8']] }],
  [3143.7, 1534.2, 20, 4, 1, RED, '', { flat: 1, glass: [[0.06, 0.94, 0.4, 2.7, 6, 1, '#33383d']], slabs: [[0, 1, 3.1, 3.9, 0.15, '#2f5fa8']] }],
  [3171.8, 1525.2, 20, 2.7, 1, IRON, '', { roof: '#8a4a3a', glass: [[0.06, 0.94, 1, 2.1, 4, 1, IRON]], slabs: [[0.02, 0.98, 2.2, 2.3, 1.1, IRON]], hip: 1, also: [[289, '', { glass: [[0.1, 0.9, 1, 2.1, 2, 1, IRON]] }]] }],
  [3367.2, 1596.9, 19, 7.6, 2, WHITE, 'cc', { flat: 1, attic: 1.6, roof: SLATE, also: [[289, 'w-d']], all: 1 }], [3377.5, 1600.7, 19, 6.2, 2, WHITE, 'w', { roof: SLATE, all: 1 }],
  [3382.1, 1602.3, 19, 6.2, 2, WHITE, 'w', { roof: SLATE, all: 1 }], [3386.8, 1603.9, 19, 6.2, 2, WHITE, 'w', { roof: SLATE, all: 1 }], [3392.4, 1608.2, 20, 9.4, 3, RED, 'c-', STEPS(0)],
  [3398.1, 1609.7, 17, 9.4, 3, RED, '-c', STEPS(1)], [3401.7, 1614.0, 21, 9.4, 3, RED, 'c-', STEPS(0)], [3407.0, 1615.8, 20, 9.4, 3, RED, '-c', STEPS(1)],
  [3411.5, 1617.9, 21, 9.4, 3, RED, 'c-', STEPS(0)], [3417.0, 1620.1, 20, 9.4, 3, RED, '-c', STEPS(1)], [3421.2, 1622.5, 20, 7.6, 2, RED, 'dc', TIMBER(0.34)],
  [3426.7, 1624.4, 16, 7.6, 2, RED, 'cd', TIMBER(0.66)], [3431.1, 1625.9, 20, 7.6, 2, RED, 'dc', TIMBER(0.34)], [3436.9, 1627.9, 21, 7.6, 2, CREAM, 'cd', TIMBER(0.66)],
  [3441.2, 1629.6, 21, 7.6, 2, RED, 'dc', TIMBER(0.34)], [3446.9, 1631.5, 19, 7.6, 2, RED, 'cd', TIMBER(0.66)], [3451.5, 1633.3, 20, 7.6, 2, RED, 'dc', TIMBER(0.34)],
  [3457.6, 1635.3, 17, 7.6, 2, RED, 'cd', TIMBER(0.66)],
  [3465.4, 1629.4, 19, 7.4, 2, WHITE, 'c-', { ...TIMBER(0.6), plot: null, hedge: null, gables: [[0.6, 3.2, 2, WHITE, 0.6, '#9a5440']], all: 1 }],
  [3472.6, 1632.0, 18, 7.4, 2, '#c9ced1', '-w', { shop: { name: 'CLINIC', paint: '#8f989d', ink: '#f4f3ee' }, gables: [[0.5, 3.6, 2.1, WHITE, 0.3, '#c9ced1']], roof: TILE }],
  [3481.5, 1633.9, 24, 7.4, 2, '#a0553c', 'wdw', { gables: [[0.8, 3.6, 2, WHITE, 0.4, '#9a5440']], porch: 1, roof: TILE, door: '#ecebe4' }],
  // Arundel Place, east side, going south
  [3365.8, 1604.0, 288, 7, 2, WHITE, 'www', { roof: SLATE, gables: [[0.5, 7, 2.6, WHITE, 0.05]] }], [3358.7, 1613.5, 290, 6.2, 2, WHITE, 'ww', { roof: SLATE, also: [[199, 'wwww']] }],
  [3372.3, 1618.6, 200, 6.2, 2, WHITE, 'wdw', MEWS], [3353.3, 1631.3, 289, 6.2, 2, WHITE, 'www', { ...MEWS, also: [[19, 'wwdw']] }],
  [3358.4, 1659.8, 289, 6, 2, CREAM, 'w', { ...MEWS, also: [[199, 'ww']] }], [3362.6, 1660.9, 200, 6, 2, CREAM, 'wdw', MEWS], [3369.2, 1663.3, 200, 6, 2, CREAM, 'wdw', MEWS],
  [3374.9, 1665.3, 198, 6, 2, CREAM, 'wdw', MEWS], [3381.4, 1667.6, 200, 6, 2, CREAM, 'wdw', MEWS], [3379.7, 1674.3, 289, 6, 2, CREAM, 'wdw', { roof: '#7a5a45' }],
  [3377.7, 1679.9, 291, 6, 2, CREAM, 'wdw', { roof: '#7a5a45' }], [3375.9, 1684.8, 290, 6, 2, CREAM, 'wdw', { roof: '#7a5a45' }],
  [3369.5, 1688.7, 249, 6.4, 2, CREAM, '', { ...MEWS, gables: [[0.5, 5, 2.2, CREAM, 0.05]], slabs: [[0.3, 0.6, 0.9, 3.4, 0.02, '#dccfae']], all: 1 }],
  [3374.7, 1690.5, 202, 6, 2, CREAM, '-w', MEWS],
  [3375.7, 1709.3, 272, 8.6, 3, WHITE, '--', { roof: SLATE, gables: [[0.3, 6, 2.6, WHITE, 0.05]], glass: [[0.2, 0.42, 6.2, 8, 2, 2, '#33383d']], decks: [[0.16, 0.46, 6, 0.6, 'iron']], slabs: [[0.2, 0.42, 1, 3.6, 0.02, '#e2dfd6']] }],
  [3374.8, 1717.2, 277, 9, 3, WHITE, 'cd', { balcony: { rail: 1, hood: IRON }, roof: SLATE }], [3373.7, 1721.7, 280, 9, 3, WHITE, 'dc', { balcony: { rail: 1, hood: IRON }, roof: SLATE }],
  [3373.4, 1733.5, 275, 6, 2, WHITE, 'wwdwww', { roof: SLATE, bands: 0, also: [[199, 'w-ww']] }],
  // Eastern Place, south side, going east
  [3363.2, 1633.6, 19, 6.2, 2, WHITE, 'w-w', { ...MEWS, slabs: [[0.38, 0.95, 0.05, 2.2, 0.03, GREY], [0.12, 0.26, 0.05, 2.1, 0.03, GREY]] }],
  [3371.8, 1636.7, 20, 6.2, 2, WHITE, 'wdww', MEWS], [3385.1, 1645.3, 20, 6, 2, WHITE, '', { ...MEWS, art: [['ports']], slabs: [[0.08, 0.17, 0.05, 2.1, 0.03, GREY]] }],
  [3397.9, 1651.0, 16, 6, 2, WHITE, '', { ...MEWS, slabs: [[0.1, 0.45, 0.05, 2.2, 0.03, LILAC], [0.55, 0.9, 0.05, 2.2, 0.03, LILAC]], glass: [[0.12, 0.32, 3.7, 4.9, 2, 1], [0.62, 0.82, 3.7, 4.9, 2, 1]] }],
  [3410.1, 1650.7, 19, 6, 2, WHITE, '', { ...MEWS, slabs: [[0.1, 0.5, 0.05, 2.2, 0.03, LILAC]], glass: [[0.12, 0.32, 3.7, 4.9, 2, 1], [0.62, 0.82, 3.7, 4.9, 2, 1]] }],
  [3418.9, 1653.8, 21, 5.6, 2, WHITE, '', { ...MEWS, slabs: [[0.1, 0.55, 0.05, 2.4, 0.03, '#4a3a2e']], glass: [[0.2, 0.42, 3.5, 4.6, 2, 1], [0.66, 0.86, 3.5, 4.6, 2, 1]] }],
  [3429.5, 1658.7, 19, 6, 2, WHITE, 'www', { ...MEWS, slabs: [[0.42, 0.58, 0.05, 2.3, 0.05, LILAC]] }],
  // Arundel Place, the lower part, going east
  [3384.4, 1736.3, 199, 6.2, 2, WHITE, '', { ...MEWS, slabs: [[0.3, 0.75, 0.05, 2.3, 0.03, GREY]], glass: [[0.12, 0.3, 3.7, 4.9, 2, 1], [0.6, 0.8, 3.7, 4.9, 2, 1]], all: 1 }],
  [3396.6, 1739.8, 198, 6.4, 2, WHITE, '', { ...MEWS, glass: [[0.42, 0.56, 3.3, 5.4, 2, 1], [0.12, 0.26, 3.7, 5, 2, 1], [0.74, 0.88, 3.7, 5, 2, 1], [0.12, 0.26, 0.9, 2.3, 2, 1]], decks: [[0.38, 0.6, 3.2, 0.5, 'iron']], slabs: [[0.42, 0.56, 0.05, 2.1, 0.04, IRON], [0.68, 0.94, 0.05, 2.1, 0.03, GREY]] }],
  [3403.7, 1746.8, 198, 6.4, 2, WHITE, 'w', MEWS],
  [3408.5, 1749.4, 201, 6, 2, WHITE, '', { ...MEWS, slabs: [[0.05, 0.4, 0.05, 2.2, 0.03, GREY], [0.48, 0.83, 0.05, 2.2, 0.03, GREY]], glass: [[0.14, 0.34, 3.6, 4.8, 2, 1], [0.58, 0.78, 3.6, 4.8, 2, 1]] }],
  [3417.7, 1752.7, 199, 6.4, 2, WHITE, 'cw', { ...MEWS, slabs: [[0.05, 0.4, 0.05, 2.2, 0.03, GREY]], up: 1 }], [3422.8, 1754.6, 198, 6.2, 2, WHITE, 'wdw', { ...MEWS, porch: 1 }],
  [3435.2, 1753.4, 199, 6, 2, WHITE, 'www-ww', { ...MEWS, lower: [0.3, '#5d7f9a'], also: [[109, 'wwwwdww']] }], [3446.8, 1740.4, 111, 6, 2, WHITE, 'wwd', MEWS],
  // Bush Mews and Lewes Mews: mostly out of sight
  [3417.3, 1727.6, 200, 5.8, 2, WHITE, 'wdwwdwwdwwdwwdw', MEWS], [3400.7, 1731.0, 21, 5.8, 2, WHITE, 'wd', MEWS], [3405.3, 1738.7, 18, 5.8, 2, WHITE, 'wdw', MEWS],
  [3413.2, 1739.5, 18, 5.8, 2, WHITE, 'wdw', MEWS], [3419.8, 1741.8, 20, 5.8, 2, WHITE, 'wdw', MEWS], [3386.0, 1716.2, 19, 6, 2, WHITE, 'wwww', MEWS],
  [3384.7, 1723.2, 107, 6, 2, WHITE, 'www', MEWS], [3395.4, 1677.0, 198, 6, 2, CREAM, 'wd', { ...MEWS, quoins: '#8a6440' }],
  [3400.4, 1678.7, 198, 6, 2, CREAM, 'dw', { ...MEWS, quoins: '#8a6440' }], [3404.7, 1680.1, 201, 6, 2, CREAM, 'wd', { ...MEWS, quoins: '#8a6440' }],
  [3408.6, 1683.0, 200, 6, 2, CREAM, 'dw', { ...MEWS, quoins: '#8a6440' }], [3412.6, 1686.1, 198, 6, 2, CREAM, 'wd', { ...MEWS, quoins: '#8a6440' }],
  [3416.6, 1688.8, 200, 6, 2, CREAM, 'dw', { ...MEWS, quoins: '#8a6440' }], [3421.0, 1690.3, 197, 6, 2, CREAM, 'wd', { ...MEWS, quoins: '#8a6440' }],
  [3425.5, 1691.8, 200, 6, 2, CREAM, 'dw', { ...MEWS, quoins: '#8a6440' }], [3396.1, 1708.2, 19, 6, 2, CREAM, 'wd', { ...MEWS, quoins: '#8a6440' }],
  [3401.5, 1709.5, 19, 6, 2, CREAM, 'dw', { ...MEWS, quoins: '#8a6440' }], [3406.9, 1710.9, 18, 6, 2, CREAM, 'wd', { ...MEWS, quoins: '#8a6440' }],
  [3412.3, 1712.7, 18, 6, 2, CREAM, 'dw', { ...MEWS, quoins: '#8a6440' }], [3417.6, 1714.5, 19, 6, 2, CREAM, 'wd', { ...MEWS, quoins: '#8a6440' }],
  [3390.4, 1671.7, 199, 6, 2, CREAM, 'ww', { ...MEWS, all: 1 }], [3361.6, 1641.9, 200, 6, 2, WHITE, 'www', MEWS], [3370.2, 1645.0, 200, 6, 2, WHITE, 'www', MEWS],
  // Sussex Mews
  [3155.7, 1527.8, 110, 6, 2, WHITE, 'wdw', MEWS], [3152.9, 1535.8, 110, 6, 2, WHITE, 'wdw', MEWS], [3150.3, 1543.1, 109, 6, 2, WHITE, 'wdw', MEWS],
  [3147.6, 1550.9, 109, 6, 2, WHITE, 'wdw', MEWS], [3144.0, 1561.0, 109, 6, 2, WHITE, 'wdww', MEWS],
  [3172.2, 1533.6, 289, 6.4, 2, WHITE, 'wdww', { ...MEWS, also: [[109, 'wwww'], [19, '--']] }], [3169.4, 1541.7, 289, 6.4, 2, WHITE, 'wdw', { ...MEWS, also: [[109, 'www']] }],
  [3166.8, 1549.3, 289, 6.4, 2, WHITE, 'wdw', { ...MEWS, also: [[109, 'www']] }], [3163.7, 1558.0, 291, 6.4, 2, WHITE, 'wdw', { ...MEWS, also: [[109, 'www']] }],
  [3160.4, 1567.1, 289, 6.4, 2, WHITE, 'wdw', { ...MEWS, also: [[109, 'www']] }],
  // Kemp Town Place: the flint backs along the lower road, white and then black; their fronts look at the private yard
  [3014.6, 1595.2, 200, 6.2, 2, WHITE, 'www', { ...MEWS, also: [[19, 'wdw']] }], [3021.7, 1597.7, 199, 6.2, 2, WHITE, 'ww', { ...MEWS, also: [[19, 'wd']] }],
  [3028.0, 1599.9, 200, 6.2, 2, WHITE, 'ww', { ...MEWS, also: [[19, 'dw']] }], [3034.9, 1602.5, 199, 6.4, 2, WHITE, 'ww', { ...MEWS, also: [[19, 'wd']] }],
  [3041.7, 1604.8, 198, 6.4, 2, WHITE, 'ww', { ...MEWS, also: [[19, 'dw']] }],
  [3050.3, 1607.8, 200, 5.8, 2, FLINT, '', { ...MEWS, glass: BLACK[0], slabs: [[0.4, 0.49, 0.05, 2.5, 0.03, WHITE]], also: [[19, 'wdww', { paint: WHITE }]] }],
  [3058.2, 1610.6, 199, 5.8, 2, FLINT, '', { ...MEWS, glass: BLACK[1] }], [3063.4, 1612.4, 199, 5.8, 2, FLINT, '', { ...MEWS, glass: BLACK[1] }],
  [3068.6, 1614.3, 201, 5.8, 2, FLINT, '', { ...MEWS, glass: BLACK[1] }], [3073.5, 1616.0, 199, 5.8, 2, FLINT, '', { ...MEWS, glass: BLACK[1] }],
  [3081.0, 1618.7, 199, 5.8, 2, FLINT, '', { ...MEWS, glass: BLACK[0] }], [3091.8, 1622.4, 199, 5.8, 2, FLINT, '', { ...MEWS, glass: BLACK[0], quoins: '#8a5a45' }],
  [3003.8, 1571.3, 199, 6, 2, WHITE, 'wd', { ...MEWS, all: 1 }], [3012.3, 1572.0, 198, 6, 2, WHITE, 'wdww', MEWS], [3023.6, 1577.6, 199, 6, 2, WHITE, 'wdwdw', MEWS],
  [3038.4, 1582.8, 199, 6, 2, WHITE, 'wdwdw', MEWS], [3048.7, 1586.5, 198, 6, 2, WHITE, 'dw', MEWS], [3056.6, 1589.3, 199, 6, 2, WHITE, 'wdww', MEWS],
  [3064.4, 1591.9, 197, 6, 2, WHITE, 'dw', MEWS], [3072.2, 1594.6, 199, 6, 2, WHITE, 'wdww', MEWS], [3081.0, 1597.7, 201, 6, 2, WHITE, 'wdw', MEWS],
  [3088.9, 1600.5, 198, 6, 2, WHITE, 'wdww', MEWS], [3099.3, 1602.6, 215, 6, 2, WHITE, 'wdw', MEWS], [3107.0, 1613.6, 143, 6, 2, WHITE, 'ww', MEWS],
  // its south side: garages, and three tall white houses
  [3003.9, 1607.9, 19, 2.7, 1, PALE, '', PAIR(WHITE)], [3009.8, 1610.7, 21, 2.7, 1, PALE, '', PAIR('#33363b')], [3017.4, 1613.2, 19, 2.7, 1, WHITE, '', PAIR(WHITE)],
  [3024.4, 1616.0, 20, 2.9, 1, WHITE, '', GARAGE('#2b303a')], [3033.3, 1618.4, 18, 2.7, 1, GREY, '', GARAGE(WHITE)],
  [3040.2, 1620.6, 19, 2.8, 1, WHITE, '', { flat: 1, slabs: [[0.06, 0.48, 0.05, 2.15, 0.03, '#2b303a'], [0.54, 0.7, 0.05, 2.1, 0.03, '#c03a7c']] }],
  [3061.4, 1628.0, 19, 13.5, 4, WHITE, 'ww', { flat: 1 }],
  [3069.2, 1630.4, 18, 9, 3, WHITE, 'cw', { flat: 1, up: 1, slabs: [[0.42, 0.95, 0.05, 2.2, 0.03, '#2b303a'], [0.1, 0.28, 0.05, 2.2, 0.03, '#e4e2da']] }],
  [3073.2, 1641.4, 19, 9, 3, WHITE, 'wc', { flat: 1 }], [3080.7, 1641.4, 107, 9, 3, WHITE, 'wdw', { flat: 1, door: '#5d8f9a' }], [2997.1, 1594.2, 108, 9, 3, WHITE, 'wwd', { flat: 1 }],
  [2999.4, 1587.6, 111, 9, 3, WHITE, 'ww', { flat: 1 }], [2994.8, 1586.0, 18, 9, 3, WHITE, 'wdw', { flat: 1 }],
].map(([x, z, way, ...r]) => ({ x, z, way: (way * Math.PI) / 180, r: [x, z, ...r] }));
// what one side of a corner building does not take over from its front
const NONE = { balcony: null, porticos: null, rails: null, yard: null, stairs: null, decks: null, hedge: null, plot: null, columns: null, balus: null, dormers: null, porch: null, quoins: null };
const facing = (a, q, way) => ((q[1] - a[1]) * Math.sin(way) + (q[0] - a[0]) * Math.cos(way)) / (Math.hypot(q[0] - a[0], q[1] - a[1]) || 1);
// the part of an outline on one side of a line across it: keeps what lies further along d than t
function part(p, d, t, sign) {
  const off = v => (v[0] * d[0] + v[1] * d[1] - t) * sign, o = [];
  p.forEach((a, i) => { const q = p[(i + 1) % p.length], [u, v] = [off(a), off(q)]; if (u >= 0) o.push({ v: a, cut: v < 0, from: i }); if (u < 0 !== v < 0) { const k = u / (u - v), m = [a[0] + (q[0] - a[0]) * k, a[1] + (q[1] - a[1]) * k]; o.push({ v: m, cut: u >= 0, from: i }); } });
  return { p: o.map(e => e.v), from: o.map((e, i) => (e.cut && Math.abs(off(e.v)) < 0.01 && Math.abs(off(o[(i + 1) % o.length].v)) < 0.01 ? -1 : e.from)) };
}
export function squareFront(r, long) {
  const { yard, all, split, also, trim, ...more } = r[6] || {}, plain = r[4], shop = more.shop, o = roundFront({ x: r[0], z: r[1], r: [r[0], r[1], r[2], r[3], plain, r[5], more] }, long);
  o.swept = 10;
  if (trim) (o.pilaster = trim), o.bands.forEach(b => (b[1] = trim));
  if (yard) o.yard = [yard, o.doors.map(d => d[0]).sort((a, b) => a - b)];
  if (shop && o.cols === 0 && !o.wins.length && !o.bays.length) o.calm = 1;
  return o;
}
// finds them on the map and gives each its height and kind. What is not found comes back
export function sussexSquare(C) {
  const u = 1 / C.unit, left = [...SQUARE];
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s, x0 = C.buildPts[s * 2] * u, z0 = C.buildPts[s * 2 + 1] * u;
    if (x0 < 2985 || x0 > 3520 || z0 < 1420 || z0 > 1790 || C.byHand.has(b) || C.own.has(b)) continue;
    const p = Array.from({ length: n }, (_, k) => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u]), x = p.reduce((m, v) => m + v[0] / n, 0), z = p.reduce((m, v) => m + v[1] / n, 0), i = left.findIndex(f => Math.hypot(x - f.x, z - f.z) < 0.4);
    if (i < 0) continue;
    const f = left.splice(i, 1)[0], more = f.r[6] || {}, keep = more.all ? p.map((_, k) => k) : (wallLine(C, s, p, f.way), straight(p, f.way)), q = keep.map(k => p[k]), wall = k => Math.hypot(q[(k + 1) % q.length][0] - q[k][0], q[(k + 1) % q.length][1] - q[k][1]);
    const best = way => q.reduce((m, a, k) => (facing(a, q[(k + 1) % q.length], way) > 0.85 && wall(k) > (m < 0 ? 0 : wall(m)) ? k : m), -1), main = more.all ? best(f.way) : 0;
    const sides = keep.map((k, j) => (j === main ? 1 : C.wallSide[s + k])), o = { ...squareFront(f.r, wall(main)), main, keep, sides };
    for (const [w, units, words] of more.also || []) {
      const k = best((w * Math.PI) / 180);
      if (k < 0 || k === main) { left.push({ ...f, also: w }); continue; }
      const { paint, ...e } = words || {}, v = squareFront([f.r[0], f.r[1], f.r[2], f.r[3], paint || f.r[4], units, { look: more.look, door: more.door, ...e }], wall(k));
      sides[k] = 1;
      (o.walls ??= {})[k] = { ...NONE, slabs: null, glass: null, text: null, arches: null, ...v };
    }
    const party = (o.party = []);
    sides.forEach((v, j) => { if (v === 2) party.push(j), (sides[j] = 0); });
    if (more.split) {
      // two houses in one outline: the one on the right as you face them first
      const [at, high, floors, color, units, words] = more.split, a = q[main], e = q[(main + 1) % q.length], l = wall(main), d = [(e[0] - a[0]) / l, (e[1] - a[1]) / l], t = a[0] * d[0] + a[1] * d[1] + l * at;
      const half = (sign, front) => { const h = part(q, d, t, sign), m = h.from.indexOf(main), side = h.from.map(k => (k < 0 ? 0 : sides[k])), one = squareFront(front, l * (sign < 0 ? at : 1 - at)); return { ...one, p: h.p, side, main: m, party: h.from.flatMap((k, j) => (k < 0 || party.includes(k) ? [j] : [])) }; };
      o.parts = [half(-1, [...f.r.slice(0, 2), high, floors, color, units, words]), half(1, f.r)];
    }
    C.own.set(b, o), (C.buildTall[b] = Math.round(o.high * 2));
    C.buildLook[b] = (C.buildLook[b] & ~47) | C.looks.indexOf(o.look) | (o.shop ? 32 : 0);
  }
  return left;
}
