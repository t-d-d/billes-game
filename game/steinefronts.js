// The fronts along the gardens from Old Steine up to St Peter's Church, worked out one by one from photographs: York Place, St George's
// Place, Gloucester Place and Marlborough Place in the west, Richmond Place, Grand Parade, Pavilion Parade and Old Steine in the east.
// No drawing in this file, so that the tests can read it.
const WHITE = '#f3f1ea', CREAM = '#efe4ca', PALE = '#e4e2da', BRICK = '#96523f', BUFF = '#a58a6a', TILES = '#2b2b2e', FLINT = '#7f7d79', TRIM = '#ecebe5';
const BLUE = '#2f5f92', BLACK = '#26282b', NAVY = '#1f2d45', GREEN = '#2c4a3c', RED = '#a8282c', GREY = '#43474c', TEAL = '#3f8f8f';
const shop = (paint, ink = TRIM, more) => ({ shop: { paint, ink, ...more } });
// each: the middle of its outline, how high, storeys, colour, and the front from left to right as you face it: c a bay with slanted sides,
// r a round one, w a row of windows, d the front door with windows over it, - bare wall. Then whatever else it has. bays: colour of the
// bays if it is another. wide: its front is its longest wall, whichever way that looks. up: they begin at the first floor. to: they stop below that storey
const EAST = [
  [1606.5, 280.7, 12, 4, WHITE, 'ccdcc'], [1611.8, 298.5, 11, 4, BRICK, 'wwwdw', { attic: 1.8, door: TRIM }], [1603.5, 305.9, 9.5, 4, CREAM, 'ww'], [1602.8, 310.8, 9.5, 4, WHITE, 'ww'], [1602.2, 315.2, 9.5, 4, WHITE, 'dw'],
  [1601.6, 319.8, 9.8, 4, '#a9b0a4', 'cd'], [1600.9, 324.5, 9.8, 4, CREAM, 'cd'], [1600.3, 329, 10, 4, CREAM, 'cd'], [1603.2, 338.2, 11, 4, BRICK, 'wdww', { attic: 1.6, door: BLUE }], [1605.7, 354.4, 13, 5, CREAM, 'wwdww', { balcony: { rail: 1, hood: '#8d9a94' }, pediment: 6 }],
  [1598.8, 364.6, 10.5, 4, CREAM, 'cd'], [1597.8, 371.4, 11, 4, CREAM, 'wdw', { door: BLUE }], [1596.9, 378.2, 9.3, 3, WHITE, 'wd', { rail: 1 }], [1596.3, 382.7, 9, 3, WHITE, 'wd', { rail: 1 }], [1595.7, 387.2, 9, 3, CREAM, 'wd', { rail: 1 }], [1595.1, 391.8, 9, 3, WHITE, 'wd', { rail: 1 }],
  [1595, 400.1, 9.5, 3, WHITE, 'c-c', shop('#25406b')], [1594.1, 410, 10, 3, WHITE, 'www', { ...shop(TEAL), pediment: 5 }], [1592.6, 416.2, 11.5, 4, WHITE, 'wd', { rail: 1 }], [1589.3, 425.9, 10, 3, BUFF, 'ww', { ...shop('#3b2f2a'), hip: 1, roof: '#8a4a38' }],
  [1595.3, 469, 13, 4, BUFF, 'wwwwwwww', { ...shop('#3c8a4d'), flat: 1, bands: 3, ribbon: 1, calm: 1 }], [1589.6, 483.4, 12.5, 4, CREAM, 'c-', shop(BLACK)], [1587.5, 488.1, 11.5, 4, TILES, 'cw', { ...shop(BLACK), bays: WHITE, quoins: 1, to: 3 }], [1585.6, 493, 12, 4, TILES, 'rd', { bays: WHITE, quoins: 1 }],
  [1583.8, 498.3, 12, 4, WHITE, 'wd', { door: BLACK, rail: 1 }], [1582.1, 503.4, 12, 4, TILES, 'cd', { bays: WHITE, quoins: 1 }], [1580.4, 508.3, 12, 4, WHITE, 'cd'], [1578.5, 513.2, 12, 4, WHITE, 'r-', shop(BLACK)], [1576, 517.8, 12, 4, CREAM, 'rd'], [1574.2, 522.6, 12, 4, WHITE, 'cd'],
  [1572.4, 527.5, 12, 4, WHITE, 'cd', { door: BLUE }], [1570.7, 532.2, 12.5, 4, WHITE, 'rd', { rail: 1 }], [1567.9, 539.6, 14.5, 5, WHITE, 'rdr', { balcony: { rail: 1 }, porch: 1 }], [1565, 547.1, 12.5, 4, WHITE, 'wd', { rail: 1, door: BLACK }], [1563.2, 551.8, 12.5, 4, PALE, 'cd', { bays: GREY }],
  [1561.5, 556.4, 12, 4, WHITE, 'rd', { balcony: { rail: 1, hood: '#4c5a58' } }], [1559.7, 561.1, 11, 4, CREAM, 'rd'], [1557.8, 566.1, 10, 4, WHITE, 'wd', { door: BLACK }], [1556, 570.9, 11, 4, CREAM, 'cd'], [1554.2, 575.5, 12.5, 5, CREAM, 'rd'], [1552.5, 580, 10.5, 4, CREAM, 'r-'],
  [1538.8, 605.4, 9, 3, TILES, 'ww', { ...shop('#9cc3d3', NAVY), quoins: 1, attic: 1.7 }], [1538.8, 611.4, 10, 3, TILES, 'rd', { bays: CREAM, quoins: 1, rail: 1 }], [1538.9, 616.4, 10, 3, FLINT, 'rd', { quoins: 1, rail: 1 }], [1538.9, 622.4, 10, 3, '#aeb0ae', 'r-', { ...shop(NAVY), rail: 1 }], [1534.8, 625.2, 10, 3, FLINT, 'rd', { bays: '#c9c8c2', quoins: 1, rail: 1 }],
  [1531.8, 629.5, 10, 3, FLINT, 'rd', { bays: '#c9c8c2', quoins: 1 }], [1527.8, 633.2, 13, 4, '#b4b6b3', 'cd'], [1527.2, 638.5, 12, 4, '#cfd0cb', 'w-', { ...shop(GREY), rail: 1 }], [1532.8, 648.2, 8, 3, '#ecd98f', 'ww'], [1526.3, 649.7, 10, 3, WHITE, 'cd'], [1525.6, 653.6, 12, 4, CREAM, 'rd'],
  [1526.3, 659.2, 12, 4, '#f0cdb0', 'cd', { bays: GREY }], [1522.4, 663.1, 12.5, 4, WHITE, 'cd'], [1520.7, 668.2, 12, 4, '#26304a', 'cd', { door: RED }], [1522.8, 673.6, 10, 3, WHITE, 'ww'], [1518.3, 677.8, 10, 3, WHITE, 'cd'],
  [1519.1, 683.2, 15, 5, BUFF, 'ww', { quoins: 1, lower: [1, WHITE], balcony: { rail: 1 } }], [1524.4, 692.5, 15, 5, BUFF, 'wwdww', { quoins: 1, lower: [1, WHITE], balcony: { rail: 1 }, door: BLACK }], [1518.7, 699.8, 11, 4, WHITE, 'cd'], [1517.4, 704.2, 12, 4, '#cfd0cb', 'c-', shop(BLACK)], [1520.5, 709.9, 11.5, 4, WHITE, 'c-', shop(NAVY)],
  [1519.2, 718, 12, 3, BUFF, 'wwww', shop('#25473b', '#e8d9a0')], [1540.9, 785.4, 17, 4, '#dcdad2', '', { ribbon: 1, calm: 1, flat: 1, bands: 4 }], [1490.7, 812.4, 14, 5, BRICK, 'cd', { bays: WHITE }], [1488.6, 818.2, 14, 5, BRICK, 'wrd', { bays: WHITE, balcony: { rail: 1, hood: '#59645f' } }], [1494, 826.9, 14, 5, CREAM, 'rd', { rail: 1 }],
  [1489.9, 832.5, 15, 5, WHITE, 'cd'], [1490.5, 839.6, 15, 5, BRICK, 'cd', { bays: WHITE }], [1488.7, 844.6, 15, 5, WHITE, 'c-', shop(GREY)], [1483.8, 849.9, 14.5, 5, WHITE, 'c-', shop(NAVY)], [1476, 856.8, 15, 5, CREAM, 'c-c', { ...shop(BLACK), bands: 1 }], [1473, 865.4, 14.5, 5, BRICK, 'rd', { bays: WHITE }],
  [1480.4, 883.4, 20, 6, WHITE, '', { ribbon: 1, flat: 1, bands: 6, lower: [1, BRICK], calm: 1 }], [1473.2, 917.1, 13.5, 4, CREAM, 'rd', { quoins: TILES }], [1471.8, 922.9, 13.5, 4, CREAM, 'rd', { quoins: TILES }], [1470.7, 929.8, 14, 4, WHITE, 'wdw', { attic: 1.8, balcony: { rail: 1, hood: '#e8e6de' } }], [1467.4, 936.4, 14.5, 5, CREAM, 'cd', { door: BLUE }],
  [1465.6, 941.7, 15, 5, CREAM, 'rd'], [1463.6, 946.9, 17, 5, CREAM, 'cd'], [1461.3, 952.2, 15.5, 5, CREAM, 'cd', { door: BLUE }], [1459.6, 961, 17, 5, WHITE, 'rdr'], [1467.9, 967.8, 13, 4, WHITE, 'ww'], [1477.7, 966.4, 10.5, 3, BRICK, 'www', shop('#2b57a0')], [1458.3, 992.2, 17, 5, '#8fb0a2', '', { ribbon: 1, calm: 1, flat: 1, bands: 5 }],
  [1457.4, 1002.9, 13, 4, FLINT, 'wdw', { quoins: 1, attic: 1.6 }], [1464.1, 1008.6, 13, 4, CREAM, 'wdw', { balcony: { rail: 1, hood: '#59645f' } }], [1476.2, 1023.7, 16, 5, WHITE, 'cd'], [1472.9, 1032.5, 16, 5, WHITE, 'cdc'], [1470.1, 1042.2, 14, 5, WHITE, 'wd', { rail: 1 }], [1467.5, 1048.8, 13.5, 4, WHITE, 'ww'],
  [1465.3, 1055.7, 12.5, 4, WHITE, 'wd', { balcony: { rail: 1, hood: '#33393b' } }], [1463.1, 1062.7, 12.5, 4, WHITE, 'wd', { rail: 1 }], [1460.9, 1069.6, 12.5, 4, WHITE, 'wd', { rail: 1, door: GREEN }], [1456.6, 1083.2, 11, 3, BRICK, 'wwwwww', { ...shop(GREY), bands: 1, flat: 1 }],
  [1448.8, 1116, 13, 4, BUFF, 'www', { ...shop('#3c8a4d'), attic: 2.2 }], [1448, 1131.3, 14, 4, CREAM, 'ww', shop(GREEN)], [1451.2, 1137.3, 19, 6, CREAM, 'rd', { rail: 1 }], [1448.6, 1147.2, 18, 6, CREAM, 'cd'], [1449.7, 1155.7, 13.5, 4, '#cdb892', 'wd', { pediment: 5 }], [1450.9, 1161.9, 15, 5, WHITE, 'cd'],
  [1450.7, 1168.2, 14, 4, WHITE, 'cd'], [1448.8, 1174.2, 13, 4, CREAM, 'rd', { pilasters: [0.08, 0.92] }], [1450.5, 1180.2, 16, 5, CREAM, 'rd'], [1453.7, 1187.9, 14, 5, '#d7d9d6', 'wd', { balcony: { rail: 1, hood: '#33393b' } }], [1452.2, 1193.3, 17, 5, CREAM, 'wdw', { balcony: { rail: 1 }, bands: 1 }],
  [1446.1, 1200.2, 17, 5, CREAM, 'rd', { porch: 1 }], [1448.3, 1205.3, 14, 5, CREAM, 'r-', shop(BLACK)], [1454.7, 1214.1, 15, 4, WHITE, 'wwww', { ...shop(RED), flat: 1, piers: 5, bands: 1 }], [1460.6, 1218.8, 15, 4, WHITE, 'www', { flat: 1 }],
];
const WEST = [
  [1500.4, 338.6, 10, 3, CREAM, 'c', shop(GREY)], [1501.5, 335.5, 10, 3, WHITE, 'c-', shop(BLUE)], [1497, 329.3, 10, 3, WHITE, 'c', shop('#e8e6de', BLUE)], [1498, 325.4, 12, 4, TILES, 'r-', { ...shop(RED), bays: WHITE, quoins: 1 }], [1495.5, 318.6, 12, 4, TILES, 'r-r', { ...shop('#6d6a3c'), bays: WHITE, quoins: 1 }],
  [1495, 311.5, 12, 4, WHITE, 'c-', shop('#d4702c', BLACK)], [1497.9, 305, 12, 4, TILES, 'r-', { ...shop(GREEN), quoins: 1 }], [1493.2, 294.6, 12, 4, TILES, 'c-c', { ...shop('#5a3f86'), bays: WHITE, quoins: 1 }], [1490.6, 286.5, 11, 3, TILES, 'c', { ...shop('#c98fb0', BLACK), bays: WHITE, quoins: 1 }],
  [1494.3, 281.9, 10.5, 3, '#8fc0c4', 'w', shop(TEAL)], [1494.2, 277.3, 10.5, 3, TILES, 'c', { ...shop(GREY), bays: WHITE, quoins: 1 }], [1494, 272.7, 10.5, 3, TILES, 'r', { ...shop(BLACK), quoins: 1 }], [1493.6, 262.4, 10.5, 3, TILES, 'r-', { ...shop('#e8e6de', BLACK), bays: WHITE, quoins: 1 }],
  [1486.3, 257.6, 9.5, 3, WHITE, 'c-', shop(GREY)], [1486.1, 251.9, 9.5, 3, WHITE, '-c', shop(GREY, '#d9b860')], [1485.9, 246.5, 9, 3, CREAM, 'c-', shop(GREY, '#d9b860')], [1485.4, 238.3, 9.5, 3, WHITE, 'ccc', shop('#7cc4cc', NAVY)], [1489.3, 227.6, 9.5, 3, CREAM, 'cc', shop('#d0407f')], [1491.3, 216.4, 9.5, 3, CREAM, 'cwc', shop(GREY)],
  [1498.7, 353.1, 11.5, 4, CREAM, 'ww', { ...shop('#2f4560'), flat: 1 }], [1497.7, 360.3, 10, 4, WHITE, 'r-', shop(GREY, TRIM, { awning: '#7d8084' })], [1497.8, 365.2, 13, 4, WHITE, 'r-', shop('#e8e6de', BLACK)], [1497.8, 371.1, 11, 4, CREAM, 'r-', shop('#dcd3bd', NAVY)], [1497.8, 376.8, 13.5, 5, CREAM, 'rd'], [1497.8, 382.2, 13, 5, WHITE, 'rd'],
  [1494, 387.9, 13, 5, BUFF, 'r-', shop(BLACK, '#d9b860')], [1496.2, 393.8, 13, 5, BUFF, 'rd'], [1496.3, 399.3, 13, 5, WHITE, 'rd'], [1494, 404.8, 13, 5, BUFF, 'rd', { lower: [1, WHITE] }], [1494.6, 410.7, 13, 5, WHITE, 'rd'], [1495, 416.4, 13, 5, CREAM, 'rd'], [1498.1, 422, 13, 5, WHITE, 'rd'],
  [1497.7, 427.6, 15, 5, BUFF, 'rd'], [1496.9, 433.5, 13, 5, WHITE, 'rd'], [1497.6, 439, 13, 5, BUFF, 'rd'], [1498.8, 445, 13, 5, CREAM, 'rd'], [1490.5, 465.8, 13, 4, CREAM, 'wwwwww', { ...shop('#243f38', '#e3d6a8'), bands: 1 }], [1490.4, 478.7, 13.5, 4, WHITE, 'cd', { door: BLUE, balcony: { rail: 1, hood: '#8d9a94' } }],
  [1493.1, 491.8, 14, 5, WHITE, 'wwwwwww', { ...shop(PALE, NAVY), bands: 1 }], [1490.9, 509.5, 12.5, 4, BUFF, 'wwwwww', { ...shop(TEAL), flat: 1, bands: 1 }], [1478.6, 525, 8.6, 2, BRICK, '-', { chapel: 1, door: TEAL }], [1462.3, 549, 22, 7, '#e6e1d2', '', { ...shop(GREY), flat: 1, ribbon: 1, calm: 1, bands: 7 }],
  [1453.9, 605.5, 17, 5, '#c9b38c', 'wwwwwwwwwwwww', { flat: 1, lower: [1, '#dcdad2'], bands: 1, attic: 1.5 }], [1425.8, 624.7, 12, 4, WHITE, 'r'], [1427, 620.4, 12, 4, WHITE, 'r'], [1430.3, 615.8, 7, 2, WHITE, 'wd', { door: BLACK }], [1431.6, 611.7, 7, 2, TILES, 'wd', { door: TRIM }],
  [1421, 640.5, 11, 4, TILES, 'w', { ...shop('#5c2233'), quoins: 1 }], [1419, 646.8, 11.5, 4, TILES, 'www', { quoins: 1, lower: [1, '#5c2233'] }], [1413.6, 652.6, 11, 4, '#a7a296', 'c'], [1412.4, 657.1, 11, 4, '#a7a296', 'cd'], [1409.7, 666.9, 13, 4, BRICK, 'wwwww', { ...shop('#cfc3aa', GREEN, { awning: '#3d7a5b', striped: 1 }), bands: 1 }],
  [1411.4, 677.2, 10.5, 3, BRICK, 'c', { ...shop(BLACK), bays: WHITE, attic: 1.9, roof: '#7d4635' }], [1410, 682.7, 10.5, 3, BRICK, 'cc', { ...shop('#e8e6de', BLACK), bays: WHITE, attic: 1.9, roof: '#7d4635' }], [1408, 690.6, 7, 2, '#efe9da', '', { timber: [[0.5, 6, 2.6]], lower: [1, BRICK], roof: '#7d4635' }],
  [1398.8, 707.6, 8.4, 3, '#f1ecdf', '', { timber: [[0.12, 5.4, 3], [0.37, 5.2, 2.8], [0.66, 8.6, 4.6], [0.92, 4.2, 2.4]], roof: '#7a4736', door: '#3b2a20' }], [1393.4, 727.4, 12, 4, CREAM, 'cd'], [1391.6, 734, 11.5, 4, WHITE, 'wd', { rail: 1 }], [1389.4, 739.4, 9.5, 3, '#c4674c', 'ww', { bands: 1, pediment: 4 }],
  [1388.2, 745.8, 11, 4, WHITE, 'cd', { balcony: { rail: 1 } }], [1386.2, 751.8, 11.5, 4, WHITE, 'cd', { balcony: { rail: 1 } }], [1384.9, 757.9, 11.5, 4, WHITE, 'cd', { balcony: { rail: 1 } }], [1383.2, 763.9, 12, 4, WHITE, 'cd', { balcony: { rail: 1 } }], [1380.7, 769.7, 12.5, 4, CREAM, 'wwd', { bands: 1 }],
  [1379, 776.3, 13, 4, CREAM, 'cd', { attic: 2.4, balcony: { rail: 1 } }], [1376.4, 781.9, 13, 4, CREAM, 'c-', { ...shop('#dfd6bf', GREEN), attic: 2.4 }], [1374.4, 788.1, 13, 4, CREAM, 'cd', { attic: 2.4, balcony: { rail: 1 } }], [1374.5, 796.8, 13, 4, CREAM, 'cd', { attic: 2.4, balcony: { rail: 1 } }],
  [1354.9, 1051.2, 14, 4, '#eceee6', 'wwwwwwww', { ...shop(PALE, NAVY), flat: 1, piers: 9 }], [1371, 1039, 14, 4, CREAM, 'c-c', shop(BLACK)], [1370.6, 1043.8, 14, 4, CREAM, 'cwd'], [1296.8, 1059.8, 15, 5, '#d8c7a6', 'wwww', { ...shop(GREY), attic: 2, roof: '#80868a' }], [1310.9, 1097.3, 13, 4, CREAM, 'rwwwr'],
  [1322.7, 1076.4, 13, 4, '#66727e', 'wwwwww', shop(BLACK)], [1330.3, 1086, 18, 5, WHITE, 'wwww', { balcony: { rail: 1, hood: '#7f8b88' } }], [1275.9, 1117.2, 10, 3, WHITE, 'wwdww', { pediment: 8 }], [1289.2, 1175, 13, 4, TILES, 'rdr', { bays: WHITE, quoins: 1 }], [1304.4, 1184.8, 13, 4, TILES, 'rwr', { bays: WHITE, quoins: 1 }],
  [1299.2, 1200.9, 12.5, 4, WHITE, 'www', shop('#d47a2c', NAVY)], [1344.1, 1207.7, 17, 5, WHITE, 'wwwwwrwwwww', { balcony: { rail: 1 }, bands: 1, wide: 1 }], [1355.4, 1227.6, 13, 4, WHITE, 'www', { attic: 2.2 }], [1379.7, 1254.8, 18, 5, CREAM, 'wwwwwdwwwww', { attic: 2.6, bands: 2, porch: 1 }],
];
export const STEINE = [...EAST.map(r => [...r, -1]), ...WEST.map(r => (r.length < 7 ? [...r, {}] : r)).map(r => [...r, 1])].map(r => (r.length < 8 ? [...r.slice(0, 6), {}, r.at(-1)] : r));

// the same as house.js wants it, for a front this long. How far along is counted from the right, as you face it
export function front([, , high, floors, color, units, more], long) {
  const { door = '#33373b', up, to = floors, bands, rail, porch, quoins, bays, shop, pediment, wide, ...rest } = more, low = shop ? 1 : 0;
  const o = { swept: 1, seat: 1, look: color === BRICK || color === BUFF ? 'brick' : 'terrace', color, high, floors, cols: 0, bays: [], wins: [], doors: [], bands: [], plain: 0, ...rest };
  const heavy = u => (u === 'c' || u === 'r' ? 1.9 : u === '-' ? 0.7 : 1), all = [...units].reduce((s, u) => s + heavy(u), 0), grid = units && !/[^wd]/.test(units);
  let t = 0;
  if (grid) o.cols = units.length;
  for (const u of units) {
    const w = heavy(u) / all, at = 1 - t - w / 2;
    t += w;
    if (u === 'd' && !shop) o.doors.push([at, door]);
    if (u === 'c' || u === 'r') {
      const a = Math.max(low, up ? 1 : 0);
      o.bays.push([at, a, to, u === 'r' ? 1 : 0, Math.max(1.5, Math.min(3.4, w * long * 0.9))]);
      for (let s = low; s < floors; s++) if (s < a || s >= to) o.wins.push([at, s]);
    } else if (!grid && u !== '-') for (let s = u === 'd' ? 1 : low; s < floors; s++) o.wins.push([at, s]);
    if (u === 'd' && porch) o.porch = at;
  }
  if (more.door && !/[d]/.test(units) && !shop) o.doors.push([0.5, door]);
  if (shop) o.shop = shop;
  if (bays) o.bay = bays;
  if (quoins) (o.quoins = 1), (o.quoin = quoins === 1 ? TRIM : quoins);
  if (rail) o.rails = [[units.length > 1 ? 1 - heavy(units[0]) / all / 2 : 0.5, 1, Math.min(long * 0.62, 3.4), 0.95]];
  if (pediment) o.pediment = Math.min(pediment, long * 0.9);
  // lines along the wall: one under the roof, and others lower down
  o.bands.push([floors - 0.06, color === TILES || o.look === 'brick' || o.quoin ? TRIM : color, 0.2, 0.28]);
  for (let s = 1; s < Math.min(floors, bands || 0); s++) if (s > low) o.bands.push([s - 0.05, more.ribbon ? '#e6e4dc' : TRIM, 0.22, 0.12]);
  return o;
}
// finds them on the map, picks the wall that looks at the gardens, and gives each its height and kind. Their side walls are all drawn
export function steineFronts(C) {
  const u = 1 / C.unit, left = [...STEINE];
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s, at = k => [C.buildPts[(s + (k % n)) * 2] * u, C.buildPts[(s + (k % n)) * 2 + 1] * u], [x0, z0] = at(0);
    if (x0 < 1200 || x0 > 1700 || z0 < 205 || z0 > 1330 || C.byHand.has(b) || C.own.has(b)) continue;
    let x = 0, z = 0;
    for (let k = 0; k < n; k++) (x += at(k)[0] / n), (z += at(k)[1] / n);
    const i = left.findIndex(r => Math.hypot(x - r[0], z - r[1]) < 0.4);
    if (i < 0) continue;
    const r = left.splice(i, 1)[0], party = [];
    let main = -1, long = 0, best = 0;
    for (let k = 0; k < n; k++) {
      const [p, q] = [at(k), at(k + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), to = (r[7] * (q[1] - p[1])) / (l || 1);
      if (C.wallSide[s + k] === 2) party.push(k), (C.wallSide[s + k] = 0);
      if (r[6].wide ? C.wallSide[s + k] === 1 && l > best : to > 0.52 && l * to > best) (best = r[6].wide ? l : l * to), (main = k), (long = l);
    }
    if (main < 0) continue;
    C.wallSide[s + main] = 1;
    const o = { ...front(r, long), main, party: party.filter(k => k !== main) };
    // where the map's outline follows the bay itself, its sides are the windows
    if (long < 3.45 && n > 4) (o.slim = 1), (o.bays = []), (o.wins = []), (o.cols = 1), delete o.doors, delete o.rails, delete o.balcony;
    C.own.set(b, o), (C.buildTall[b] = Math.round(o.high * 2));
    C.buildLook[b] = (C.buildLook[b] & ~47) | C.looks.indexOf(o.look) | (o.shop ? 32 : 0);
  }
  return left;
}
