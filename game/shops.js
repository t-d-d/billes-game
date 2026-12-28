// How a shop is dressed: its colours, the sort of front it has, its awning and what it puts outside. The names are real, and so is
// the sort of shop where the map knows it (tools/kinds.py). Chains have about their own colour; everybody else's is made up.
import { col, cols, mix } from './paint.js';
import { hash } from './signs.js';

export const SORT = { shop: 0, cafe: 1, clothes: 2, hair: 3, office: 4, takeaway: 5, pub: 6, grocer: 7, gifts: 8, empty: 9 };
// the four fronts on the sheet of walls.js
const OLD = 0, NEW = 1, TILED = 2, PANES = 3;
const LOOKS = [[OLD, NEW, TILED, OLD], [OLD, NEW, OLD, TILED], [NEW, NEW, OLD], [NEW, OLD, TILED], [NEW, NEW, OLD], [NEW, TILED, TILED], [PANES], [TILED, NEW, TILED], [OLD, OLD, TILED, PANES], [NEW, OLD]];
const CHAINS = Object.entries({
  '#0c1c5c': 'boots|nationwide|william hill|caffe nero|caffè nero|farrow & ball', '#00479b': 'greggs|tesco|whsmith|wh smith|poundland|halifax|coral|betfred|o2|rspca|tui', '#0093b8': 'co-op|the co-operative|primark|barclays|pdsa',
  '#e2650c': "sainsbury's|b&m", '#00703a': 'subway|starbucks|specsavers|oxfam|foxtons|asda|bella italia', '#5e1a30': "costa|pret|wenzel", '#c1121c': "kfc|santander|vodafone|iceland|post office|timpson|ladbrokes|argos|british heart foundation|hsbc|five guys|shelter|gail's|savers|game|wilko",
  '#17171a': "waterstones|marks & spencer|m&s|lush|nando's|toni & guy|pizza express|three|jd|urban outfitters|h&m|superdrug|zara|schuh|office|size|kurt geiger|mac|hotel chocolat|franco manca", '#0a4a38': 'lloyds bank|holland & barrett|the body shop|morrisons|papa johns|paddy power|barnardo', '#3f1a5c': 'natwest|cancer research|premier inn', '#0b5f8c': "domino's", '#4d6b2a': 'waitrose', '#d9b400': 'savills|snappy snaps|cash converters',
}).flatMap(([c, l]) => l.split('|').map(n => [n, col(c)]));
// dark ones and bright ones, as on a street in Brighton; pale ones get dark letters
const PAINT = cols('#16324a', '#1d4436', '#1a1c1f', '#6a1f2a', '#0f6a72', '#d99a1e', '#ece5d3', '#8fa893', '#9cc4d4', '#d98a9a', '#f1efe9', '#4a5157', '#c9532a', '#2b8f8a', '#3c3560', '#b8322c', '#27568c', '#5b7f3a');
const LIKES = { [SORT.pub]: [0, 1, 2, 3, 2, 14, 11], [SORT.takeaway]: [15, 2, 5, 16, 12, 17], [SORT.hair]: [2, 10, 9, 7, 11, 4, 8, 14], [SORT.office]: [0, 11, 10, 16, 3, 1], [SORT.grocer]: [1, 17, 15, 16, 12, 5, 13], [SORT.empty]: [11, 6, 7, 2] };
const INK = cols('#f6f3ea', '#f3e6bd', '#ffffff', '#e9c877'), DARK = cols('#1b1d21', '#2b1f1a', '#16324a');
const CLOTH = cols('#8c2a2c', '#1d4a48', '#23406a', '#c98a2a', '#3a3d42', '#2b7f86');

export const pale = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 66; // the colours are as light adds up, not as they look on a page
export function dress(name, sort, seed) {
  const id = name ? hash(name) : seed * 7919 + 13, low = (name || '').toLowerCase(), chain = CHAINS.find(([n]) => low === n || low.startsWith(n + ' ') || low.startsWith(n + "'"));
  // nothing is known: an ordinary shop, of one of a few sorts that could be anything
  const kind = sort ?? [0, 8, 0, 4][mix(id, 4)], likes = LIKES[kind], paint = chain ? chain[1] : PAINT[likes ? likes[mix(id, likes.length)] : mix(id, PAINT.length)];
  const ink = pale(paint) ? DARK[mix(id + 3, DARK.length)] : chain ? INK[2] : INK[mix(id + 3, paint[0] * 0.3 + paint[1] * 0.59 + paint[2] * 0.11 > 30 ? 3 : 4)], looks = LOOKS[kind], front = chain && kind !== SORT.pub ? NEW : looks[mix(id + 5, looks.length)];
  const often = chain ? 1 : [3, 6, 2, 2, 0, 3, 0, 7, 5, 0][kind];
  return { kind, paint, ink, front, seed: mix(id, 251), chain: !!chain, lamps: !chain && (front === PANES || (front === OLD && mix(id + 9, 3) > 0)), blade: mix(id + 11, 5) < (kind === SORT.pub ? 5 : 2), awning: mix(id + 7, 10) < often ? CLOTH[mix(id + 8, CLOTH.length)] : null, striped: mix(id + 6, 5) < 3 };
}
