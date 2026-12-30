// What stands on the streets between the station and London Road and is painted on them: lamps, the 20 in a ring, cycle stands, the school's painted
// wall. Only where things are, as in northstreet.js; kempstreet.js puts them on the kerbs. Lamps are about as many as in real life, their places guessed.
const none = { stops: [], hoops: [], rings: [], posts: [], shut: [], lanes: [], walls: [] };
const long = w => w.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - w[i][0], v[1] - w[i][1]), 0), lamps = (w, each, first = 14) => Array.from({ length: Math.floor((long(w) - first) / each) + 1 }, (_, i) => [first + i * each, i % 2 ? 1 : -1]);
// New England Street under the tall blocks down to Sainsbury's, then the bend of Fleet Street to Cheapside
const HILL = [[1142.8, -282], [1146.2, -272.8], [1150.8, -265], [1199, -200], [1209.2, -185], [1229.6, -158.2], [1249.6, -126], [1266, -98.6], [1268.4, -93.8], [1270, -90.4], [1271.4, -86], [1272.6, -80]];
const LOW = [[1272.6, -80], [1283.8, -76.2], [1291.8, -70.4], [1298.2, -64.4], [1307.6, -53], [1319.4, -35.2], [1330.8, -9.4], [1334, -4.6], [1348, 60.6]];
const SOUTH = [[1348, 60.6], [1346.8, 66.2], [1350.4, 88.6], [1359.2, 129.6], [1359.2, 168.8]];
const FLEET = [[1272.6, -80], [1272.8, -71.2], [1268.6, -45.2], [1257.6, -5.8], [1255, 1], [1252.8, 12.4], [1251.6, 24.6], [1251.8, 38.4], [1256.8, 74.2], [1263, 130.6], [1265.4, 137.6], [1267.6, 141.4], [1270, 144.6], [1275.2, 150.2], [1287, 156], [1292.2, 157.6], [1305.2, 160.4], [1359.2, 168.8]];
const CHEAPSIDE = [[1359.2, 168.8], [1372.6, 170.4], [1385.6, 170.4], [1421.4, 171.6], [1475.8, 172.4], [1489.2, 171.4], [1500.2, 168.6]];
const BLACKMAN = [[1292.2, 157.6], [1287.6, 218], [1281.6, 291.8]];
const WHITECROSS = [[1359.2, 168.8], [1356.2, 213.8], [1351.4, 270.4], [1348, 305.6], [1347.2, 307.6]];
const PELHAM = [[1421.4, 171.6], [1420.2, 278.4], [1420.4, 326.8]];
const ANN = [[1348, 60.6], [1396.2, 49.4], [1406, 47.8], [1423.2, 45.2], [1457.4, 42.6], [1464.8, 41.6]];
const PROVIDENCE = [[1329.2, -131.4], [1392.2, -47], [1395.4, -39.4], [1423.4, 37.2]], LOWER = [[1423.2, 45.2], [1423, 51.8], [1433.2, 104.2], [1433, 106.4], [1431.8, 108.4], [1429.6, 110.2], [1420, 111.4], [1417.6, 112.6], [1415.4, 114.6], [1421.4, 171.6]];
const YORK = [[1371.4, -160.4], [1329.2, -131.4], [1285.6, -98.4]], ELDER = [[1199, -200], [1239.4, -229.6], [1245.8, -232.2], [1251, -232.6], [1258.4, -231.6], [1264, -226.6], [1290.2, -190.4], [1316.2, -151.6], [1329.2, -131.4]], STROUDLEY = [[1257.6, -5.8], [1252.4, -6], [1247.4, -7.8], [1245, -9.4], [1218.8, -52], [1181.2, -95.8]];
const PAINTED = { plain: 1, tall: 2.3, c: '#4c8a58' };
// bare: how far from the middle there is no grass
export const NEWSTREETS = [
  { ...none, way: HILL, names: /^New England Street$/, lamps: lamps(HILL, 30), hoops: [[176, 4, 1]], bare: 11 },
  { ...none, way: LOW, names: /^New England Street$/, lamps: lamps(LOW, 26), rings: [[20, 1], [100, -1]], hoops: [[136, 5, 1]], bare: 9 },
  { ...none, way: SOUTH, names: /^New England Street$/, lamps: lamps(SOUTH, 26), rings: [[14, 1]], bare: 8 },
  { ...none, way: FLEET, names: /^Fleet Street$/, lamps: lamps(FLEET, 27), hoops: [[120, 5, 1], [214, 4, -1]], bare: 11 },
  { ...none, way: CHEAPSIDE, names: /^Cheapside$/, lamps: lamps(CHEAPSIDE, 27, 20), bare: 8 },
  { ...none, way: BLACKMAN, names: /^Blackman Street$/, lamps: lamps(BLACKMAN, 26), rings: [[12, 1], [124, -1]], bare: 8 },
  { ...none, way: WHITECROSS, names: /^Whitecross Street$/, lamps: lamps(WHITECROSS, 27), rings: [[12, 1]], hoops: [[86, 5, 1]], bare: 8 },
  { ...none, way: PELHAM, names: /^Pelham Street$/, lamps: lamps(PELHAM, 27), rings: [[10, 1], [146, -1]], hoops: [[52, 6, 1]], bare: 8 },
  { ...none, way: ANN, names: /^Ann Street$/, lamps: lamps(ANN, 28, 10), hoops: [[24, 4, -1]], bare: 7,
    walls: [[[[6, 5.6], [12, 5.6], [18, 5.6], [24, 5.6], [30, 5.6], [34, 5.6]], PAINTED]] },
  { ...none, way: PROVIDENCE, names: /^Providence Place$/, lamps: lamps(PROVIDENCE, 28), bare: 6 },
  { ...none, way: LOWER, names: /^(Providence Place|St\. Peter's Street)$/, lamps: lamps(LOWER, 28), bare: 6 },
  { ...none, way: YORK, names: /^York Hill$/, lamps: lamps(YORK, 28), bare: 7 },
  { ...none, way: ELDER, names: /^Elder Place$/, lamps: lamps(ELDER, 28), bare: 6 },
  { ...none, way: STROUDLEY, names: /^Stroudley Road$/, lamps: lamps(STROUDLEY, 28), hoops: [[70, 5, 1]], bare: 11 },
];
// paved ways between the flats where nobody drives
export const WALKS = [
  { way: [[1304.6, 51.8], [1289.6, -33.8]], bare: 10 }, { way: [[1256.8, 74.2], [1312.8, 66], [1336, 63.2]], bare: 9 }, { way: [[1305.2, 160.4], [1311.2, 89.2], [1311.2, 60]], bare: 6 }, { way: [[1255, 1], [1294.2, -6.6], [1310.2, -10.4]], bare: 5 },
  { way: [[1350.4, 88.6], [1330.4, 92.4], [1326.2, 137.8]], bare: 5 }, { way: [[1254.2, 117.6], [1206.2, 112.8], [1196.4, 120.4], [1178, 259.4]], bare: 9 }, { way: [[1254, 220], [1220.2, 216.6], [1215.6, 208.2], [1217.8, 175.6], [1257.6, 173]], bare: 7 }, { way: [[1181.6, 26], [1181, 65.8], [1171.8, 80.8]], bare: 7 },
];
