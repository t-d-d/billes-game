// The fronts along Marine Parade from the Palace Pier to the Marina, worked out one by one from photographs of August 2024: the hotels, New
// Steine, Royal Crescent with its black tiles, Marine Square, and Kemp Town's Chichester Terrace, Lewes Crescent and Arundel Terrace.
// None of the photographs is used as a picture here, and no logos are drawn. No drawing in this file, so that the tests can read it.
import { front } from './steinefronts.js';

const WHITE = '#f3f1ea', CREAM = '#efe4ca', PALE = '#e4e2da', BRICK = '#96523f', BUFF = '#a58a6a', GOLD = '#c4a574', TILES = '#2b2b2e', BLUE = '#2f5f92', GREEN = '#2c4a3c', RED = '#a8282c';
// each: the middle of its outline, which way it looks (degrees, 180 is the sea), how high, storeys, colour, and the front from left to right
// as you face it: c a bay with slanted sides, r a round one, w a row of windows, d the front door, D a door under a porch on two columns,
// G the same with a glass room on top, - bare wall. up: the bays begin at that storey. broad: how wide a round bay may be. top: a heavy
// ledge under the top storey. balcony: more, the storeys that have one besides the first; out, how deep. colonnade: columns under it
export const PARADE = [
  [1513.1, 1208.7, 185, 14, 4, CREAM, 'c-www', { lower: [1, '#b9d3bd'], balcony: { rail: 1, more: [2, 3] }, flat: 1 }], [1550.1, 1215.2, 188, 16.5, 5, CREAM, 'cr', { bands: 1, balcony: { rail: 1, hood: '#2d3134' }, broad: 5 }],
  [1572.3, 1225.3, 181, 17, 5, CREAM, 'rcd', { bands: 1, balcony: { rail: 1 }, broad: 5 }], [1581.4, 1222.8, 187, 14.5, 4, CREAM, 'cd', { door: '#e8e6de' }], [1586.4, 1223.5, 186, 14.5, 4, CREAM, 'cd', { door: BLUE }],
  [1591.8, 1224.1, 186, 17.5, 5, CREAM, 'r', { rail: 1 }], [1611.1, 1231.5, 195, 14.5, 4, CREAM, 'r', { balcony: { rail: 1, hood: '#dedad0' }, broad: 4.8 }],
  [1619.2, 1231.8, 190, 10.5, 3, CREAM, 'cdcd', { attic: 2, balcony: { rail: 1 } }], [1634.0, 1228.1, 188, 13, 4, CREAM, 'cwdcwc', { balcony: { rail: 1 }, bands: 1 }],
  [1659.2, 1236.9, 201, 16, 5, WHITE, '', { ribbon: 1, calm: 1, flat: 1, bands: 5, balcony: { rail: 1, more: [2, 3, 4] } }], [1695.0, 1261.1, 190, 14.5, 4, CREAM, 'cwwdwcc', { attic: 2.2, lower: [1, '#3a4148'] }],
  [1716.1, 1259.4, 195, 13, 4, CREAM, 'c-', { attic: 2 }], [1721.4, 1260.8, 195, 13.5, 4, '#ecdcd0', 'cd', { balcony: { rail: 1 } }], [1726.1, 1267.0, 207, 18, 5, WHITE, 'r', { balcony: { rail: 1 }, broad: 4.2 }],
  [1737.1, 1270.8, 190, 13.5, 4, WHITE, 'cw', { balcony: { rail: 1 } }], [1742.8, 1272.0, 192, 13.5, 4, WHITE, 'cd', { balcony: { rail: 1 } }], [1744.3, 1263.9, 100, 13, 4, WHITE, 'ww', { balcony: { rail: 1 } }],
  [1745.4, 1258.2, 102, 13, 4, CREAM, 'wd', { attic: 1.9 }], [1746.5, 1252.5, 100, 13, 4, CREAM, 'wd', { attic: 1.9 }], [1748.1, 1243.8, 101, 13, 4, CREAM, 'cddc', { attic: 1.9, balcony: { rail: 1, hood: '#808a88' }, door: RED }],
  [1748.6, 1273.0, 190, 13.5, 4, WHITE, 'dc', { balcony: { rail: 1, hood: '#808a88' } }], [1748.7, 1264.8, 100, 13, 4, WHITE, 'ww', { balcony: { rail: 1 } }],
  [1749.8, 1259.1, 102, 13, 4, WHITE, 'cd', { balcony: { rail: 1, hood: '#5b7d95' } }], [1750.3, 1232.3, 101, 13, 4, CREAM, 'cddc', { attic: 1.9, balcony: { rail: 1 } }],
  [1752.0, 1223.5, 101, 13, 4, WHITE, 'cd', { attic: 1.9, balcony: { rail: 1 } }], [1752.5, 1244.7, 101, 13, 4, CREAM, 'cddc', { attic: 1.9, balcony: { rail: 1, hood: '#808a88' }, door: RED }],
  [1754.7, 1233.2, 101, 13, 4, CREAM, 'cddc', { attic: 1.9, balcony: { rail: 1 } }], [1789.2, 1281.9, 192, 14.5, 4, CREAM, 'c-', { balcony: { rail: 1 }, bands: 1 }], [1794.2, 1267.2, 281, 13, 4, CREAM, 'rd', { balcony: { rail: 1 } }],
  [1795.0, 1283.1, 191, 14.5, 4, CREAM, 'rd', { balcony: { rail: 1 }, bands: 1 }], [1796.0, 1273.5, 283, 13.5, 4, CREAM, 'ww', { balcony: { rail: 1 } }], [1799.4, 1261.9, 279, 13, 4, CREAM, 'wwd', { attic: 1.6 }],
  [1803.2, 1256.1, 283, 13.5, 4, '#93b3a2', 'cd', { rail: 1 }], [1803.4, 1250.2, 280, 12, 4, CREAM, 'rd', { balcony: { rail: 1 } }], [1804.3, 1238.3, 280, 13, 4, WHITE, 'rd', { balcony: { rail: 1, hood: '#4c5a58' } }],
  [1804.6, 1244.4, 282, 12.5, 4, CREAM, 'wd', { rail: 1 }], [1804.9, 1285.1, 191, 14.5, 4, CREAM, 'rddr', { balcony: { rail: 1 }, bands: 1, porch: 1, broad: 4.6 }],
  [1806.4, 1232.7, 281, 13, 4, '#cdd6dd', 'cd', { balcony: { rail: 1 } }], [1817.6, 1283.0, 194, 13.5, 4, CREAM, 'r-', { balcony: { rail: 1, more: [2] }, broad: 4.6 }],
  [1845.3, 1284.3, 192, 12.5, 3, CREAM, 'wwwwwwdwwcw', { balcony: { rail: 1 }, attic: 1.9, arches: [[0.31, 0.6, 1.1], [0.39, 0.6, 1.1], [0.47, 0.6, 1.1]] }],
  [1884.9, 1300.9, 193, 12.8, 4, CREAM, 'www', { balcony: { rail: 1, hood: '#dedad0' } }], [1893.4, 1307.0, 193, 12.8, 4, CREAM, 'wwdwdww', { balcony: { rail: 1, hood: '#dedad0' } }],
  [1905.4, 1302.4, 193, 13.2, 4, CREAM, 'rd', { balcony: { rail: 1 }, door: BLUE }], [1914.0, 1311.3, 188, 17, 5, CREAM, 'rwww', { balcony: { rail: 1, hood: '#808a88' }, broad: 6, pilasters: [0.05, 0.24, 0.43] }],
  [1930.8, 1319.4, 196, 11.5, 4, CREAM, 'c-', { shop: { paint: '#ece6d6', ink: '#8a7a5a' }, balcony: { rail: 1 } }], [1938.9, 1323.4, 194, 12.2, 4, CREAM, 'dc', { balcony: { rail: 1 }, bands: 1 }],
  [1947.8, 1318.3, 194, 12.6, 4, '#e9ddb8', 'c-', { balcony: { rail: 1 }, quoins: '#a58a5a', bands: 1 }], [1959.4, 1324.6, 194, 13, 4, WHITE, 'cwdwc', { balcony: { rail: 1 } }],
  [1978.8, 1326.8, 212, 13, 4, CREAM, 'c', { balcony: { rail: 1, hood: '#808a88' } }], [1981.3, 1335.0, 195, 13, 4, CREAM, 'cd', { balcony: { rail: 1, hood: '#808a88' }, door: '#6f9c8c' }],
  [1989.0, 1335.0, 194, 13.6, 4, CREAM, 'rd', { balcony: { rail: 1, more: [2] }, broad: 4.6 }], [2004.6, 1340.4, 194, 10.8, 3, BRICK, 'c-', { hip: 1, roof: '#a8552e', balcony: { rail: 1, hood: '#6d6a66' }, quoins: 1 }],
  [2008.8, 1347.4, 191, 13.5, 4, WHITE, 'r', { balcony: { rail: 1, hood: '#808a88' } }], [2013.7, 1349.5, 189, 15, 4, WHITE, 'rd', { balcony: { rail: 1, hood: '#808a88' }, broad: 4.2 }],
  [2021.4, 1349.6, 194, 15.5, 4, WHITE, 'r', { balcony: { rail: 1 }, broad: 5.4 }],
  [2043.7, 1359.5, 198, 11.6, 4, BRICK, 'cwrw', { balcony: { rail: 1, more: [2, 3] }, gables: [[0.78, 5.6, 4.4, '#7a4632', 0.5], [0.3, 4.2, 2.6, '#7a4632', 0.9]], roof: '#8a4a34', bays: WHITE }],
  [2051.1, 1362.2, 203, 11.6, 4, BRICK, 'cd', { balcony: { rail: 1 }, gables: [[0.6, 3.6, 2.6, '#7a4632', 0.8]], roof: '#8a4a34' }], [2055.6, 1364.8, 204, 13.8, 4, WHITE, 'rd', { balcony: { rail: 1 } }],
  [2060.8, 1367.9, 192, 17.2, 5, WHITE, 'r', { balcony: { rail: 1 }, bands: 1, broad: 5.2 }], [2071.3, 1361.9, 193, 13.4, 4, CREAM, 'ww', { balcony: { rail: 1, hood: '#dedad0' }, flat: 1 }],
  [2077.6, 1364.8, 197, 13.8, 4, WHITE, 'wwd', { bands: 1, balcony: { rail: 1, out: 0.6 } }], [2084.7, 1369.3, 198, 17, 5, WHITE, 'cd', { balcony: { rail: 1 }, door: RED }],
  [2092.3, 1373.1, 198, 13, 4, WHITE, 'dww', { balcony: { rail: 1 }, attic: 1.8, arches: [[0.17, 0.4, 1.1], [0.5, 0.4, 1.1], [0.83, 0.4, 1.1]] }],
  [2098.8, 1379.2, 197, 11.2, 4, CREAM, 'r-', { balcony: { rail: 1, hood: '#dedad0' }, broad: 5 }], [2115.2, 1383.5, 195, 9.8, 3, CREAM, 'www', { rail: 1, roof: '#9a4a2c' }],
  [2122.4, 1384.3, 196, 17.2, 5, WHITE, 'rd', { bands: 1, porch: 1 }], [2128.2, 1385.8, 193, 17.2, 5, WHITE, 'rd', { bands: 1, porch: 1 }], [2133.7, 1387.3, 196, 17.2, 5, WHITE, 'rD', { bands: 1, balcony: { rail: 1 } }],
  [2139.7, 1388.8, 192, 17.2, 5, WHITE, 'rD', { bands: 1, balcony: { rail: 1 } }],
  [2148.0, 1385.6, 195, 16.7, 5, WHITE, 'cw', { up: 2, bands: 2, balcony: { rail: 1, hood: '#77807f', out: 1.5 }, arches: [[0.72, 13.6, 0.55, "#ecebe5", 0], [0.24, 0.5, 1]] }],
  [2155.2, 1387.6, 197, 16.7, 5, WHITE, 'cw', { up: 2, bands: 2, balcony: { rail: 1, hood: '#77807f', out: 1.5 }, arches: [[0.72, 13.6, 0.55, "#ecebe5", 0], [0.24, 0.5, 1]] }],
  [2162.1, 1389.6, 196, 16.7, 5, WHITE, 'cw', { up: 2, bands: 2, balcony: { rail: 1, hood: '#77807f', out: 1.5 }, arches: [[0.72, 13.6, 0.55, "#ecebe5", 0], [0.24, 0.5, 1]] }],
  [2169.3, 1391.5, 193, 16.7, 5, WHITE, 'cw', { up: 2, bands: 2, balcony: { rail: 1, hood: '#77807f', out: 1.5 }, arches: [[0.72, 13.6, 0.55, "#ecebe5", 0], [0.24, 0.5, 1]] }],
  [2176.5, 1393.3, 194, 16.7, 5, WHITE, 'cw', { up: 2, bands: 2, balcony: { rail: 1, hood: '#77807f', out: 1.5 }, arches: [[0.72, 13.6, 0.55, "#ecebe5", 0], [0.24, 0.5, 1]] }],
  [2185.1, 1394.5, 196, 16.7, 5, WHITE, 'cw', { up: 2, bands: 2, balcony: { rail: 1, hood: '#77807f', out: 1.5 }, arches: [[0.72, 13.6, 0.55, "#ecebe5", 0], [0.24, 0.5, 1]] }],
  [2193.0, 1386.9, 195, 13.5, 4, TILES, 'cd', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2199.1, 1388.1, 176, 13.5, 4, TILES, 'cd', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2205.6, 1387.3, 176, 13.5, 4, TILES, 'cd', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2211.5, 1388.0, 180, 13.5, 4, TILES, 'cd', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2217.5, 1388.3, 182, 13.5, 4, TILES, 'cd', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2223.7, 1387.5, 188, 13.5, 4, TILES, 'cd', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2229.5, 1389.9, 192, 13.5, 4, TILES, 'cd', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1, text: [['ROYAL', 0.4, 12.9, 0.4, '#26282b']] }],
  [2235.4, 1391.3, 195, 13.5, 4, TILES, 'dc', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1, text: [['CRESCENT', 0.6, 12.9, 0.4, '#26282b']] }],
  [2241.1, 1392.8, 200, 13.5, 4, TILES, 'dc', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2246.6, 1395.5, 205, 13.5, 4, TILES, 'dc', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2253.3, 1395.8, 208, 13.5, 4, TILES, 'dc', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2259.4, 1395.9, 211, 13.5, 4, TILES, 'dr', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2263.2, 1404.4, 210, 13.5, 4, TILES, 'dc', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2269.3, 1405.5, 195, 13.5, 4, TILES, 'dr', { balcony: { rail: 1, hood: '#e3dfd3' }, bays: WHITE, door: '#efede6', porch: 1 }],
  [2285.5, 1419.3, 194, 18.5, 6, CREAM, 'cwwc', { balcony: { rail: 1, more: [2, 3, 4, 5] }, bands: 1, flat: 1, arches: [[0.38, 12.6, 0.9], [0.62, 12.6, 0.9]] }],
  [2307.0, 1415.1, 193, 15, 4, WHITE, 'r', { balcony: { rail: 1, hood: '#808a88', more: [2] }, broad: 4.6 }], [2311.9, 1416.0, 192, 15, 4, WHITE, 'r', { balcony: { rail: 1, hood: '#808a88', more: [2] }, broad: 4.6 }],
  [2316.8, 1418.0, 193, 15, 4, WHITE, 'r', { balcony: { rail: 1, hood: '#808a88', more: [2] }, broad: 4.6 }],
  [2344.6, 1427.8, 194, 16.5, 5, WHITE, '', { ribbon: 1, calm: 1, flat: 1, balcony: { rail: 1, more: [2, 3, 4], out: 1.8 }, colonnade: 5 }],
  [2354.2, 1430.1, 195, 14, 4, WHITE, 'wdww', { balcony: { rail: 1, hood: '#808a88', out: 1.8 }, colonnade: 4 }], [2361.1, 1430.6, 194, 15, 4, WHITE, 'cd', { balcony: { rail: 1 } }],
  [2368.9, 1435.6, 194, 15, 4, WHITE, 'rwwr', { balcony: { rail: 1 } }], [2391.2, 1440.0, 192, 15.5, 4, WHITE, 'rr-', { balcony: { rail: 1 }, broad: 4.8, bands: 1 }],
  [2408.4, 1446.4, 190, 14.8, 4, CREAM, 'rdcwcwrw', { balcony: { rail: 1, hood: '#808a88' }, bands: 1 }], [2427.4, 1448.8, 194, 15.5, 4, WHITE, 'wwd', { balcony: { rail: 1 } }],
  [2433.6, 1450.4, 195, 15.5, 4, WHITE, 'dww', { balcony: { rail: 1, hood: '#808a88' }, porch: 1 }], [2449.5, 1441.5, 105, 13.8, 4, WHITE, 'dc', { balcony: { rail: 1, hood: '#808a88' } }],
  [2450.6, 1419.8, 103, 13.8, 4, BUFF, 'dc', { lower: [1, WHITE], balcony: { rail: 1, hood: '#808a88' } }], [2450.7, 1452.8, 193, 15, 4, WHITE, 'rw', { balcony: { rail: 1, hood: '#dedad0' }, broad: 4 }],
  [2450.8, 1436.2, 103, 13.8, 4, WHITE, 'dc', { balcony: { rail: 1, hood: '#808a88' } }], [2452.1, 1431.2, 104, 13.8, 4, WHITE, 'dc', { balcony: { rail: 1, hood: '#808a88' }, door: '#8fb4b0' }],
  [2452.7, 1415.1, 105, 13.8, 4, BUFF, 'dc', { lower: [1, WHITE], balcony: { rail: 1, hood: '#808a88' } }], [2453.3, 1426.2, 105, 13.8, 4, BUFF, 'dc', { lower: [1, WHITE], balcony: { rail: 1, hood: '#808a88' } }],
  [2454.3, 1410.0, 103, 13.8, 4, BUFF, 'dc', { lower: [1, WHITE], balcony: { rail: 1, hood: '#808a88' } }], [2455.2, 1404.7, 104, 13.8, 4, BUFF, 'dc', { lower: [1, WHITE], balcony: { rail: 1, hood: '#808a88' } }],
  [2456.5, 1399.3, 104, 13.8, 4, WHITE, 'dc', { balcony: { rail: 1, hood: '#808a88' } }], [2469.1, 1392.6, 194, 14.5, 4, WHITE, 'wd', { balcony: { rail: 1 } }],
  [2475.7, 1393.2, 210, 14, 4, WHITE, 'ww', { balcony: { rail: 1, hood: '#808a88', out: 1.6 }, colonnade: 2 }], [2481.3, 1395.1, 194, 14.5, 4, WHITE, 'wd', { balcony: { rail: 1, hood: '#808a88', out: 1.6 }, colonnade: 2 }],
  [2487.8, 1392.4, 194, 14, 4, WHITE, 'wwd', { balcony: { rail: 1, hood: '#808a88', out: 1.6 }, colonnade: 2 }], [2492.5, 1470.7, 195, 18.5, 5, CREAM, 'r-', { balcony: { rail: 1 }, broad: 6.4, pilasters: [0.05, 0.95], bands: 1 }],
  [2493.3, 1398.0, 195, 14, 4, WHITE, 'wwd', { balcony: { rail: 1, hood: '#808a88', out: 1.6 }, colonnade: 2 }], [2499.1, 1453.6, 285, 13.8, 4, WHITE, 'wd', { balcony: { rail: 1, more: [2, 3] } }],
  [2500.0, 1396.2, 194, 14, 4, WHITE, 'wd', { balcony: { rail: 1, hood: '#808a88', out: 1.6 }, colonnade: 2 }], [2500.5, 1448.4, 285, 13.5, 4, WHITE, 'cd', { balcony: { rail: 1, hood: '#808a88' } }],
  [2501.8, 1443.2, 285, 13.5, 4, WHITE, 'cd', { balcony: { rail: 1, hood: '#808a88' } }], [2502.5, 1472.2, 194, 18.5, 5, CREAM, 'ww', { balcony: { rail: 1 }, pilasters: [0.05, 0.5, 0.95], bands: 1 }],
  [2504.4, 1402.0, 193, 15, 5, WHITE, 'wd', { balcony: { rail: 1, hood: '#dedad0' }, door: GREEN }], [2506.5, 1439.0, 286, 13.5, 4, WHITE, 'cd', { balcony: { rail: 1, hood: '#808a88' } }],
  [2507.1, 1422.5, 284, 14.5, 4, WHITE, 'cd', { balcony: { rail: 1, hood: '#808a88' }, door: RED }], [2507.4, 1481.6, 194, 18, 5, CREAM, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], bands: 1 }],
  [2507.8, 1434.1, 283, 13.5, 4, WHITE, 'cd', { balcony: { rail: 1, hood: '#808a88' } }], [2508.4, 1417.3, 284, 13.5, 4, WHITE, 'cd', { balcony: { rail: 1, hood: '#808a88' }, attic: 1.5 }],
  [2508.6, 1428.5, 284, 13.5, 4, WHITE, 'cd', { balcony: { rail: 1, hood: '#808a88' } }], [2509.9, 1411.9, 280, 13.5, 4, '#a39a8a', 'cd', { balcony: { rail: 1, hood: '#808a88' }, lower: [1, WHITE], attic: 1.5 }],
  [2513.6, 1483.1, 194, 18, 5, CREAM, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], bands: 1 }],
  [2520.5, 1480.9, 182, 17.5, 5, CREAM, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], bands: 1 }],
  [2525.4, 1485.6, 197, 17.5, 5, CREAM, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], bands: 1 }],
  [2533.3, 1486.7, 194, 17.5, 5, CREAM, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], bands: 1 }], [2533.9, 1469.9, 105, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }],
  [2534.2, 1477.3, 105, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }], [2535.4, 1464.0, 104, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }],
  [2536.8, 1458.7, 106, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }], [2538.2, 1453.7, 106, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }],
  [2566.2, 1484.8, 288, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }], [2567.9, 1478.6, 284, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }],
  [2568.6, 1496.6, 194, 19, 6, CREAM, 'wwwwwwww', { balcony: { rail: 1 }, bands: 6 }], [2569.4, 1472.8, 287, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }],
  [2570.8, 1467.2, 284, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }], [2572.2, 1461.3, 281, 14.5, 4, CREAM, 'wwd', { balcony: { rail: 1 }, bands: 1 }],
  [2575.5, 1509.2, 199, 19, 5, CREAM, 'rd', { balcony: { rail: 1 }, bands: 1 }], [2580.2, 1511.2, 192, 19, 5, CREAM, 'rd', { balcony: { rail: 1 }, bands: 1 }],
  [2585.7, 1511.8, 194, 19, 5, CREAM, 'rd', { balcony: { rail: 1 }, bands: 1 }], [2594.2, 1502.1, 164, 12.5, 4, CREAM, 'r', { balcony: { rail: 1, hood: '#808a88' }, broad: 5 }],
  [2615.7, 1508.2, 198, 13, 4, CREAM, 'wr', { balcony: { rail: 1, hood: '#808a88' }, broad: 4.4 }], [2621.3, 1514.2, 189, 17, 5, WHITE, 'rd', { balcony: { rail: 1 } }],
  [2627.8, 1514.8, 199, 17, 5, WHITE, 'r', { up: 2, balcony: { rail: 1, hood: '#808a88', more: [2], out: 1.6 }, broad: 4.6 }],
  [2634.8, 1511.8, 195, 17, 5, WHITE, 'r', { up: 2, balcony: { rail: 1, hood: '#808a88', more: [2], out: 1.6 }, broad: 4.6 }],
  [2642.5, 1512.4, 200, 17, 5, WHITE, 'r', { up: 2, balcony: { rail: 1, hood: '#808a88', more: [2], out: 1.6 }, broad: 4.6 }], [2660.4, 1524.9, 203, 17, 5, CREAM, 'wrw', { balcony: { rail: 1 }, broad: 5.6, bands: 1 }],
  [2670.1, 1532.6, 196, 17, 5, CREAM, 'Dr', { balcony: { rail: 1 }, broad: 5.4, bands: 1 }], [2679.6, 1532.6, 211, 17, 5, CREAM, 'wwG', { balcony: { rail: 1 }, bands: 1 }],
  [2688.1, 1530.5, 196, 17, 5, CREAM, 'wwD', { balcony: { rail: 1 }, bands: 1 }], [2695.3, 1531.7, 194, 17, 5, BUFF, 'Dww', { lower: [1, WHITE], balcony: { rail: 1 }, bands: 1 }],
  [2705.0, 1534.1, 193, 17, 5, BUFF, 'wwD', { lower: [1, WHITE], balcony: { rail: 1, more: [2, 3] }, bands: 1 }], [2713.5, 1536.3, 194, 17, 5, BUFF, 'Dww', { lower: [1, WHITE], balcony: { rail: 1 }, bands: 1 }],
  [2717.3, 1563.9, 199, 16, 5, CREAM, 'cwc', { balcony: { rail: 1 } }], [2728.7, 1566.5, 190, 14.5, 4, WHITE, 'cd', { balcony: { rail: 1 }, porch: 1 }], [2734.8, 1571.5, 195, 14.5, 4, WHITE, 'dc', { balcony: { rail: 1 } }],
  [2743.0, 1574.3, 195, 14.5, 4, CREAM, 'dww', { balcony: { rail: 1 }, bands: 1 }], [2749.0, 1575.9, 195, 14.5, 4, CREAM, 'dww', { balcony: { rail: 1, hood: '#33393b' }, bands: 1 }],
  [2757.2, 1574.1, 191, 14.5, 4, CREAM, 'ww', { balcony: { rail: 1 }, bands: 1 }], [2775.9, 1580.0, 195, 13.8, 4, CREAM, 'ww', { balcony: { rail: 1 } }], [2781.9, 1585.1, 194, 13.8, 4, CREAM, 'ww', { balcony: { rail: 1 } }],
  [2787.5, 1588.8, 194, 13.8, 4, WHITE, 'dww', { balcony: { rail: 1 } }], [2793.4, 1594.4, 200, 14.5, 4, CREAM, 'dw', { quoins: 1 }], [2803.1, 1588.6, 197, 14.5, 4, CREAM, 'dw', { balcony: { rail: 1 }, quoins: 1 }],
  [2811.5, 1593.0, 199, 14.5, 4, CREAM, 'wwwww', { balcony: { rail: 1 }, quoins: 1, bands: 1 }], [2845.6, 1589.8, 200, 18, 5, CREAM, 'rdr', { balcony: { rail: 1 }, bands: 1 }],
  [2856.9, 1602.6, 199, 18, 5, CREAM, 'rdrdr', { balcony: { rail: 1 }, bands: 1 }], [2870.6, 1600.7, 202, 18, 5, CREAM, 'rd', { balcony: { rail: 1 }, bands: 1 }],
  [2884.4, 1605.6, 198, 18, 5, CREAM, 'rdrrdr', { balcony: { rail: 1 }, bands: 1 }], [2919.1, 1615.0, 200, 18, 5, '#eef0ea', 'r', { balcony: { rail: 1 }, bands: 1, broad: 5.4 }],
  [2927.9, 1615.2, 198, 18, 5, '#eef0ea', 'Dr', { balcony: { rail: 1 }, bands: 1 }], [2935.0, 1617.6, 199, 18, 5, '#eef0ea', 'rD', { balcony: { rail: 1 }, bands: 1 }],
  [2942.9, 1619.8, 199, 18, 5, '#eef0ea', 'Dr', { balcony: { rail: 1 }, bands: 1 }], [2950.3, 1621.8, 200, 18, 5, '#eef0ea', 'r', { balcony: { rail: 1 }, bands: 1, broad: 5.4 }],
  [2957.4, 1625.2, 197, 18, 5, '#eef0ea', 'Dr', { balcony: { rail: 1 }, bands: 1 }], [2982.8, 1634.4, 200, 15.5, 4, WHITE, 'wwrww', { balcony: { rail: 1 }, pilasters: [0.04, 0.28, 0.72, 0.96] }],
  [2993.9, 1635.7, 173, 14.5, 4, WHITE, 'Gww', { balcony: { rail: 1 }, top: 1 }], [3000.8, 1638.0, 176, 14.5, 4, WHITE, 'Gww', { balcony: { rail: 1 }, top: 1 }],
  [3008.2, 1640.7, 181, 14.5, 4, WHITE, 'Gww', { balcony: { rail: 1 }, top: 1 }], [3015.9, 1643.2, 176, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1 }, top: 1 }],
  [3022.7, 1644.8, 176, 14.5, 4, WHITE, 'Gww', { balcony: { rail: 1 }, top: 1 }], [3029.9, 1648.5, 184, 14.5, 4, WHITE, 'Gww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }],
  [3037.5, 1651.1, 212, 14.5, 4, WHITE, 'Gww', { balcony: { rail: 1 }, top: 1 }], [3045.1, 1653.6, 215, 14.5, 4, WHITE, 'wwG', { balcony: { rail: 1 }, top: 1 }],
  [3052.6, 1655.4, 219, 14.5, 4, WHITE, 'wwG', { balcony: { rail: 1 }, top: 1 }], [3059.2, 1658.4, 220, 14.5, 4, WHITE, 'wwG', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }],
  [3067.2, 1660.9, 216, 14.5, 4, WHITE, 'wwG', { balcony: { rail: 1 }, top: 1 }], [3074.7, 1664.0, 223, 14.5, 4, WHITE, 'wwG', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }],
  [3081.4, 1660.7, 219, 14.5, 4, WHITE, 'wwG', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }],
  [3090.7, 1668.3, 188, 15.5, 4, WHITE, 'wwwww', { balcony: { rail: 1, hood: '#dedad0' }, pilasters: [0.03, 0.22, 0.41, 0.6, 0.79, 0.97], top: 1 }],
  [3094.0, 1658.0, 125, 15.5, 4, WHITE, 'Gww', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1, text: [['FIFE HOUSE', 0.83, 4.15, 0.3, '#26282b', 0.96, 2.35]] }],
  [3103.7, 1660.7, 128, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1 }, top: 1 }], [3104.4, 1649.8, 137, 14.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, top: 1 }],
  [3110.8, 1644.0, 141, 15.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }], [3114.6, 1635.2, 140, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, top: 1 }],
  [3124.4, 1634.1, 146, 14.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, top: 1 }], [3132.1, 1629.3, 149, 17.5, 5, WHITE, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }],
  [3140.2, 1624.9, 155, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, top: 1 }], [3147.8, 1621.4, 156, 14.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, top: 1 }],
  [3156.0, 1619.1, 161, 15.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }], [3164.2, 1617.5, 168, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, top: 1 }],
  [3172.5, 1615.4, 168, 14.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, top: 1 }], [3179.0, 1614.3, 170, 15.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }],
  [3186.3, 1597.3, 110, 15.5, 4, GOLD, 'wwwDww', { look: 'brick', pilaster: WHITE, lower: [1, WHITE], balcony: { rail: 1 }, pilasters: [0.52, 0.67, 0.83, 0.98], top: 1 }], [3187.2, 1613.0, 159, 15.5, 4, WHITE, 'wwdww', { balcony: { rail: 1 }, top: 1 }],
  [3188.3, 1590.1, 110, 14.5, 4, GOLD, 'wwD', { look: 'brick', pilaster: WHITE, lower: [1, WHITE], balcony: { rail: 1 }, top: 1 }], [3190.8, 1582.4, 110, 15.5, 4, GOLD, 'wwd', { look: 'brick', pilaster: WHITE, lower: [1, WHITE], balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }],
  [3191.2, 1573.5, 108, 14.5, 4, GOLD, 'Dww', { look: 'brick', pilaster: WHITE, lower: [1, WHITE], balcony: { rail: 1 }, top: 1 }], [3193.5, 1566.8, 108, 14.5, 4, GOLD, 'wwG', { look: 'brick', pilaster: WHITE, lower: [1, WHITE], balcony: { rail: 1 }, top: 1 }],
  [3198.1, 1560.2, 111, 15.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }], [3201.5, 1545.5, 109, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, top: 1 }],
  [3201.5, 1552.3, 109, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, top: 1 }], [3205.9, 1539.3, 109, 15.5, 4, WHITE, 'wwD', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }],
  [3298.1, 1654.2, 229, 15.5, 4, WHITE, 'wwGwww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }], [3298.5, 1643.7, 293, 15.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }],
  [3300.1, 1629.3, 286, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }], [3301.3, 1637.2, 288, 14.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, top: 1 }],
  [3305.6, 1667.2, 234, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }], [3307.8, 1614.1, 289, 14.5, 4, WHITE, 'wwd', { balcony: { rail: 1 }, top: 1 }],
  [3308.5, 1607.6, 286, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, top: 1 }], [3308.6, 1623.7, 288, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1, pilasters: [0.05, 0.36, 0.64, 0.95] }],
  [3309.4, 1673.8, 234, 14.5, 4, WHITE, 'wwG', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }], [3317.0, 1602.4, 291, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1, pilasters: [0.05, 0.36, 0.64, 0.95] }],
  [3317.2, 1678.7, 239, 14.5, 4, WHITE, 'Gww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1, pilasters: [0.05, 0.36, 0.64, 0.95] }], [3319.1, 1586.7, 289, 14.5, 4, WHITE, 'Gww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }],
  [3320.5, 1595.8, 291, 14.5, 4, WHITE, 'wwD', { balcony: { rail: 1, hood: '#dedad0' }, top: 1, pilasters: [0.05, 0.36, 0.64, 0.95] }], [3323.2, 1580.0, 288, 14.5, 4, WHITE, 'wwD', { balcony: { rail: 1 }, top: 1 }],
  [3323.4, 1684.0, 242, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }], [3324.0, 1699.1, 249, 15.5, 4, WHITE, 'wwGwww', { balcony: { rail: 1 }, top: 1 }],
  [3332.8, 1709.3, 254, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1 }, top: 1 }], [3334.4, 1733.6, 264, 14.5, 4, WHITE, 'Dwww', { balcony: { rail: 1 }, top: 1 }],
  [3335.1, 1742.8, 268, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1 }, top: 1 }], [3335.5, 1752.2, 226, 15.5, 4, WHITE, 'wwww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }],
  [3337.4, 1717.0, 254, 14.5, 4, WHITE, 'wwD', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }], [3340.7, 1724.3, 259, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1, pilasters: [0.05, 0.36, 0.64, 0.95] }],
  [3344.1, 1752.7, 184, 15.5, 4, WHITE, 'Dww', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }], [3346.2, 1762.3, 174, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, top: 1 }],
  [3353.7, 1764.6, 176, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1 }, top: 1 }], [3359.4, 1770.2, 174, 14.5, 4, WHITE, 'dww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }],
  [3366.4, 1773.6, 181, 15.5, 4, WHITE, 'Dww', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }],
  [3375.2, 1772.8, 199, 15.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }],
  [3383.9, 1774.8, 210, 15.5, 4, WHITE, 'dww', { balcony: { rail: 1 }, pilasters: [0.05, 0.36, 0.64, 0.95], top: 1 }], [3392.1, 1775.8, 201, 14.5, 4, WHITE, 'ww', { balcony: { rail: 1, more: [2] }, top: 1 }],
  [3399.1, 1778.3, 200, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1, hood: '#dedad0' }, top: 1 }], [3405.2, 1783.5, 173, 14.5, 4, WHITE, 'Dww', { balcony: { rail: 1 }, top: 1 }],
  [3412.3, 1785.9, 173, 14.5, 4, WHITE, 'Gww', { balcony: { rail: 1 }, top: 1 }], [3422.8, 1787.3, 199, 15.5, 4, WHITE, 'DwwwwDww', { balcony: { rail: 1 }, pilasters: [0.03, 0.15, 0.27, 0.42], top: 1 }],
  [3526.2, 1801.8, 182, 19.5, 7, '#6b4a3c', '', { ribbon: 1, calm: 1, flat: 1, bands: 7 }], [3734.6, 1775.1, 163, 24, 8, WHITE, '', { ribbon: 1, calm: 1, flat: 1, bands: 8 }],
].map(([x, z, way, ...r]) => ({ x, z, way: (way * Math.PI) / 180, r: [x, z, ...r] }));

// one front the way house.js wants it. How far along is counted from the right, as you face it
export function paradeFront({ r }, long) {
  const [x, z, high, floors, color, units, { up, broad = 3.4, top, colonnade, ...more }] = r, o = front([x, z, high, floors, color, units.replace(/[DG]/g, 'd'), more], long);
  o.swept = 3;
  // doors under a porch: how far along, and whether there is a glass room on it
  const heavy = u => (u === 'c' || u === 'r' ? 1.9 : u === '-' ? 0.7 : 1), all = [...units].reduce((s, u) => s + heavy(u), 0);
  o.bays = o.bays.map(([at, a, b, round, w]) => [at, up ? Math.max(a, up) : a, b, round, round ? Math.max(w, Math.min(broad, (1.9 / all) * long * 0.9)) : w]);
  if (up) for (const [at, a] of o.bays) for (let s = more.shop ? 1 : 0; s < a; s++) o.wins.push([at, s]);
  let t = 0;
  for (const u of units) { const w = heavy(u) / all; if (u === 'D' || u === 'G') (o.porticos ??= []).push([1 - t - w / 2, u === 'G' ? 1 : 0]); t += w; }
  if (top) o.bands.push([floors - 1.04, color === BUFF || color === GOLD ? WHITE : color, 0.34, 0.42]);
  if (colonnade) o.colonnade = colonnade;
  return o;
}
// Many outlines on the map follow the bays, a step at a time. Those bays are drawn on the front instead, so between the two corners that
// look at the sea the wall is made straight, for drawing only. Gives the corners that stay
export function straight(p, way) {
  const d = [Math.sin(way), -Math.cos(way)], N = p.length, score = s => p.reduce((m, v, k) => { const o = v[0] * d[0] + v[1] * d[1] + s * 1.4 * (v[1] * d[0] - v[0] * d[1]); return o > m[0] ? [o, k] : m; }, [-1e9, 0])[1], a = score(-1), b = score(1), keep = [a];
  for (let k = b; k !== a; k = (k + 1) % N) keep.push(k);
  return keep;
}
// On the map a Kemp Town house has its porch in its outline, a step in front of the wall. The wall is what is drawn, right across, with a porch of
// our own, so the outline is taken back to it: what stops you is then what you see. Changes the corners, on the map as well, and gives the way it looks
export function wallLine(C, s, p, way) {
  const N = p.length, edge = k => { const a = p[k], q = p[(k + 1) % N], l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1e-6; return { a, q, l, n: [(q[1] - a[1]) / l, (a[0] - q[0]) / l] }; }, d = [Math.sin(way), -Math.cos(way)];
  const look = p.map((_, k) => edge(k)).filter(e => e.l > 1.5 && e.n[0] * d[0] + e.n[1] * d[1] > 0.7), top = look.reduce((m, e) => (e.l > (m?.l ?? 0) ? e : m), null);
  let n, at;
  if (look.length > 1 && look.every(e => e.n[0] * top.n[0] + e.n[1] * top.n[1] > 0.985)) (n = top.n), (at = Math.min(...look.filter(e => e.l > 2).map(e => e.a[0] * n[0] + e.a[1] * n[1])));
  else { const k = straight(p, way), [a, q] = [p[k[0]], p[k[1]]], l = Math.hypot(q[0] - a[0], q[1] - a[1]); (n = [(q[1] - a[1]) / l, (a[0] - q[0]) / l]), (at = a[0] * n[0] + a[1] * n[1]); }
  p.forEach((v, i) => { const o = v[0] * n[0] + v[1] * n[1] - at; if (o > 0.15) (v[0] -= n[0] * o), (v[1] -= n[1] * o), (C.buildPts[(s + i) * 2] = Math.round(v[0] * C.unit)), (C.buildPts[(s + i) * 2 + 1] = Math.round(v[1] * C.unit)); });
  return Math.atan2(n[0], -n[1]);
}
// finds them on the map and gives each its height and kind. What is not found comes back
export function marineParade(C) {
  const u = 1 / C.unit, left = [...PARADE];
  for (let b = 0; b < C.buildLen.length; b++) {
    const s = C.buildAt[b], n = C.buildAt[b + 1] - s, x0 = C.buildPts[s * 2] * u, z0 = C.buildPts[s * 2 + 1] * u;
    if (x0 < 1490 || x0 > 3820 || z0 < 1150 || z0 > 1880 || C.byHand.has(b) || C.own.has(b)) continue;
    const p = Array.from({ length: n }, (_, k) => [C.buildPts[(s + k) * 2] * u, C.buildPts[(s + k) * 2 + 1] * u]), x = p.reduce((m, v) => m + v[0] / n, 0), z = p.reduce((m, v) => m + v[1] / n, 0), i = left.findIndex(f => Math.hypot(x - f.x, z - f.z) < 0.4);
    if (i < 0) continue;
    const f = left.splice(i, 1)[0], keep = straight(p, f.x > 2985 && f.x < 3450 ? wallLine(C, s, p, f.way) : f.way), long = Math.hypot(p[keep[1]][0] - p[keep[0]][0], p[keep[1]][1] - p[keep[0]][1]), sides = keep.map((k, j) => (j ? C.wallSide[s + k] : 1)), party = [];
    sides.forEach((v, j) => { if (v === 2) party.push(j), (sides[j] = 0); });
    const o = { ...paradeFront(f, long), main: 0, keep, sides, party };
    // Kemp Town's terraces have a sunk yard with railings before them, where the pavement has room for it
    if (f.x > 2990 && f.x < 3425 && /[dDG]/.test(f.r[5])) { const [a, q] = [p[keep[0]], p[keep[1]]], n = [(q[1] - a[1]) / long, (a[0] - q[0]) / long], room = C.road((a[0] + q[0]) / 2 + n[0] * 3, (a[1] + q[1]) / 2 + n[1] * 3, 20)?.d ?? 9; if (room > 1.6) o.yard = [2.7, o.doors.map(d => d[0]).sort((u, v) => u - v)]; }
    C.own.set(b, o), (C.buildTall[b] = Math.round(o.high * 2));
    C.buildLook[b] = (C.buildLook[b] & ~47) | C.looks.indexOf(o.look) | (o.shop ? 32 : 0);
  }
  return left;
}
