// What stands on North Road, Trafalgar Street, Queen's Road and the streets by the station and is painted on them: street lamps, the 20 in a ring, cycle stands. Only where things are, as in kempstreet.js, which puts
// them on the kerbs. The lamps are about as many as in real life, their exact places are guessed.

// the middle of North Road, from Queen's Road down to the Steine
export const NORTHWAY = [[1033.6, 540.6], [1040, 541.8], [1053.6, 546.2], [1086, 551.8], [1122.6, 561.2], [1166.8, 571.4], [1185.4, 575.8], [1196.8, 578.6], [1212.6, 583.2], [1233.6, 588.2], [1251.6, 592], [1284.6, 599.6], [1297, 602.2], [1310.6, 605.8], [1324.4, 608.8], [1356, 616.2], [1373, 619], [1393, 623.2], [1396.8, 624.2], [1432.8, 635.6], [1442.4, 641.4], [1447.2, 642.8], [1456.2, 646.8]];
// Trafalgar Street, from the front of the station down to London Road's end
export const TRAFALGAR = [[1074.2, 253.6], [1103.4, 260.4], [1144.2, 269.4], [1190, 279.2], [1233.6, 288.4], [1269, 295.6], [1294.2, 300.8], [1333.6, 308.8], [1341.8, 310.2], [1343, 310.2], [1345.6, 309.2], [1352.8, 313], [1370.4, 316.8], [1384.2, 319.8], [1420, 326.7], [1444.4, 332.8], [1471, 338.6], [1482.4, 341], [1510.2, 346.2]];
// Queen's Road, from the Clock Tower up to the front of the station
export const QUEENS = [[945.8, 820.4], [952.8, 808.6], [966, 769], [970.4, 755], [996.6, 662], [1032.2, 544.8], [1033.6, 540.6], [1064.8, 437.4], [1068.2, 424.4], [1069.8, 406.8], [1072.8, 394.2], [1095.2, 317.8], [1099.6, 299.2]];
// by the station: Surrey Street, Terminus Road going up the hill, Frederick Place and Station Street behind it
const SURREY = [[1037.4, 395.8], [1036.2, 390.8], [1036.2, 388.4], [1039, 373.2], [1055.8, 317.8], [1062.6, 297], [1066.4, 289.2], [1068.2, 287.4], [1074.4, 283.8], [1072.8, 280.2], [1074.2, 253.6]];
const TERMINUS = [[1074.2, 253.6], [1075.6, 239.6], [1079.2, 223.4], [1081.4, 206.4], [1082, 197.2], [1082, 184.2], [1080.4, 167.6], [1075.8, 138.2], [1069.2, 113.4], [1062.2, 95.2], [1054.4, 79.4], [1049, 69.8], [1039, 54.2]];
const FREDERICK = [[1144.2, 269.4], [1121, 341.2], [1100.4, 410.4], [1099, 411.8], [1080.2, 423], [1076.2, 424.8], [1068.2, 424.4]];
const STATION = [[1270, 144.6], [1263.8, 149.4], [1261.4, 152], [1259.8, 154.8], [1259, 158.2], [1254, 220], [1247.8, 279], [1246.6, 287]];
const none = { stops: [], hoops: [], rings: [], posts: [], shut: [], lanes: [], walls: [] }; // bare: how far from the middle there is no grass
// how far along, and which side: 1 for north
export const NORTHSTREETS = [
  { ...none, way: NORTHWAY, names: /^North Road$/, lamps: Array.from({ length: 14 }, (_, i) => [18 + i * 30, i % 2 ? 1 : -1]), hoops: [[132, 4, 1], [262, 4, -1], [392, 5, -1]], rings: [[30, 1], [236, -1], [340, -1]] },
  { ...none, way: TRAFALGAR, names: /^Trafalgar Street$/, lamps: Array.from({ length: 14 }, (_, i) => [90 + i * 26, i % 2 ? 1 : -1]), hoops: [[152, 4, 1], [306, 4, -1]], rings: [[110, -1], [268, 1]] },
  { ...none, way: QUEENS, names: /^Queen's Road$/, lamps: Array.from({ length: 18 }, (_, i) => [20 + i * 29, i % 2 ? 1 : -1]), hoops: [[118, 4, 1], [226, 4, -1], [372, 4, 1]], rings: [[70, 1], [250, -1]] },
  { ...none, way: SURREY, names: /^Surrey Street$/, stops: [[127, 1, 1]], lamps: [[14, 1], [42, -1], [70, 1], [98, -1]], rings: [[30, 1]], bare: 9 },
  { ...none, way: TERMINUS, names: /^Terminus Road$/, lamps: Array.from({ length: 7 }, (_, i) => [14 + i * 30, i % 2 ? 1 : -1]), rings: [[60, 1], [150, -1]],
    // the brick wall above the railway, on the right going up
    walls: [[Array.from({ length: 21 }, (_, i) => [81 + i * 6.2, -7.2]), { plain: 1, tall: 1.6, brick: 1, c: '#6a4238', road: 1 }]] },
  { ...none, way: FREDERICK, names: /^Frederick Place$/, lamps: [[24, 1], [62, 1], [100, 1], [134, 1]], bare: 9 },
  { ...none, way: STATION, names: /^Station Street$/, lamps: [[20, 1], [54, 1], [88, 1], [120, 1]], bare: 9 },
];
