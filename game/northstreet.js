// What stands on North Road, Trafalgar Street and Queen's Road and is painted on them: street lamps, the 20 in a ring, cycle stands. Only where things are, as in kempstreet.js, which puts
// them on the kerbs. The lamps are about as many as in real life, their exact places are guessed.

// the middle of North Road, from Queen's Road down to the Steine
export const NORTHWAY = [[1033.6, 540.6], [1040, 541.8], [1053.6, 546.2], [1086, 551.8], [1122.6, 561.2], [1166.8, 571.4], [1185.4, 575.8], [1196.8, 578.6], [1212.6, 583.2], [1233.6, 588.2], [1251.6, 592], [1284.6, 599.6], [1297, 602.2], [1310.6, 605.8], [1324.4, 608.8], [1356, 616.2], [1373, 619], [1393, 623.2], [1396.8, 624.2], [1432.8, 635.6], [1442.4, 641.4], [1447.2, 642.8], [1456.2, 646.8]];
// Trafalgar Street, from the front of the station down to London Road's end
export const TRAFALGAR = [[1074.2, 253.6], [1103.4, 260.4], [1144.2, 269.4], [1190, 279.2], [1233.6, 288.4], [1269, 295.6], [1294.2, 300.8], [1333.6, 308.8], [1341.8, 310.2], [1343, 310.2], [1345.6, 309.2], [1352.8, 313], [1370.4, 316.8], [1384.2, 319.8], [1420, 326.7], [1444.4, 332.8], [1471, 338.6], [1482.4, 341], [1510.2, 346.2]];
// Queen's Road, from the Clock Tower up to the front of the station
export const QUEENS = [[945.8, 820.4], [952.8, 808.6], [966, 769], [970.4, 755], [996.6, 662], [1032.2, 544.8], [1033.6, 540.6], [1064.8, 437.4], [1068.2, 424.4], [1069.8, 406.8], [1072.8, 394.2], [1095.2, 317.8], [1099.6, 299.2]];
const none = { stops: [], hoops: [], rings: [], posts: [], shut: [], lanes: [], walls: [] };
// how far along, and which side: 1 for north
export const NORTHSTREETS = [
  { ...none, way: NORTHWAY, names: /^North Road$/, lamps: Array.from({ length: 14 }, (_, i) => [18 + i * 30, i % 2 ? 1 : -1]), hoops: [[132, 4, 1], [262, 4, -1], [392, 5, -1]], rings: [[30, 1], [236, -1], [340, -1]] },
  { ...none, way: TRAFALGAR, names: /^Trafalgar Street$/, lamps: Array.from({ length: 14 }, (_, i) => [90 + i * 26, i % 2 ? 1 : -1]), hoops: [[152, 4, 1], [306, 4, -1]], rings: [[110, -1], [268, 1]] },
  { ...none, way: QUEENS, names: /^Queen's Road$/, lamps: Array.from({ length: 18 }, (_, i) => [20 + i * 29, i % 2 ? 1 : -1]), hoops: [[118, 4, 1], [226, 4, -1], [372, 4, 1]], rings: [[70, 1], [250, -1]] },
];
