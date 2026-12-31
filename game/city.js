// The map: opens data/city.bin and answers questions about it. How high is the ground here? What street is this? Is there a wall?
import { SCREEN, behind, facing, flint } from './facing.js';
import { fronts } from './fronts.js';
import { steine } from './steinedata.js';
import { steineFronts } from './steinefronts.js';
import { hove } from './hovedata.js';
import { hoveFronts } from './hovefronts.js';
import { londonRoad } from './londonroad.js';
import { marineParade } from './marineparade.js';
import { parkRoads } from './parkroads.js';
import { kemptown } from './kemptown.js';
import { northLaine } from './northlaine.js';
import { lanes } from './lanes.js';
import { laneBricks } from './lanesground.js';
import { laneStreet } from './lanesstreet.js';
import { kempStreet } from './kempstreet.js';
import { northRoad, walled } from './northroad.js';
import { lewesRoad } from './lewesroad.js';
import { lewesNorth, strays } from './lewesnorth.js';
import { ditchlingRoad } from './ditchling.js';
import { ditchlingEdge } from './ditchlingstreet.js';
import { northLaineStreet } from './northlainestreet.js';
import { paveTown } from './pavedtown.js';
import { parkEdge } from './parkedge.js';
import { queensRoads } from './queensroads.js';
import { newEngland } from './newengland.js';
import { carPark, deckAt } from './carpark.js';
import { queensEdge } from './queensedge.js';
import { freshfield } from './freshfield.js';
import { freshStreet } from './freshfieldstreet.js';
import { kingsRoad } from './kingsroad.js';
import { squareEdge } from './squareedge.js';
import { sussexSquare } from './sussexsquare.js';
import { prestonRoad, prestonWide } from './prestonroad.js';
import { prestonStreet } from './prestonstreet.js';
import { londonStreet } from './londonstreet.js';
import { byHand, crescent, fences } from './crescentdata.js';
import { garden, gate, isPavilion } from './paviliondata.js';
import { estate, estateWalls } from './estatedata.js';
import { hotels } from './hoteldata.js';
import { arches } from './archesdata.js';
import { pavGarden, pavGardenWalls } from './pavgardendata.js';
import { preston, prestonWalls } from './prestondata.js';
import { buried, onWay, passages } from './passages.js';
import { queens, queensWalls } from './queensdata.js';
import { edgePosts } from './edgedata.js';
import { Skatepark, toST, toXZ, within } from './skate.js';
import { corner, inCorner, offTar, onPaving } from './cornerdata.js';
import { pub, byPub, onForecourt } from './pubdata.js';
import { OVAL, PARK, PIT, PLAY, HUTS, SKATE } from './leveldata.js';
import { church } from './churchdata.js';
import { Pit } from './pit.js';
import { Rail } from './rail.js';
import { station, ours, columns } from './stationdata.js';
import { pierMap, pierWalls } from './pierdata.js';
import { Shore, shoreLines } from './seawalldata.js';
import { LEVELS } from './seawalllevels.js';
import { madeira } from './madeiradata.js';
import { Bypass } from './bypass.js';
export const CHUNK = 256;
// the same number always gives the same choice out of n
export const mix = (h, n) => { h = Math.imul(h ^ (h >>> 15), 2654435761); h ^= h >>> 13; return ((h = Math.imul(h, 1597334677)) >>> 0) % n; };
export const KERB = 0.13; // how high a pavement is above its road
export const PAVED = [2.2, 2.95]; // how wide the pavement is, and where the slope behind it ends
const STEM = [0.35, 0.12, 0.2, 0.35, 0.45, 0.5]; // how thick a tree is for a car, for each of the council's five heights
const BIN = 32; // metres: the squares in which walls and roads are looked up

export async function fetchCity(url, progress = () => {}, railway) {
  const more = railway && fetch(railway).then(r => { if (!r.ok) throw new Error('The railway did not download (' + r.status + ')'); return r.blob(); });
  more?.catch(() => {}); // told below, when it is its turn
  const r = await fetch(url);
  if (!r.ok) throw new Error('The map did not download (' + r.status + ')');
  const all = +r.headers.get('content-length') || 0,
    parts = [];
  let got = 0;
  for (const rd = r.body.getReader(); ; ) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value);
    progress(all ? Math.min(1, (got += value.length) / all) : 0.5);
  }
  return new City(await unpack(new Blob(parts)), more && (await unpack(await more)));
}
export async function unpack(blob) {
  const two = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  if (two[0] !== 31 || two[1] !== 139) return blob.arrayBuffer(); // the server has already unpacked it
  return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

const TYPES = { i2: Int16Array, u2: Uint16Array, u1: Uint8Array };
const starts = len => {
  const o = new Uint32Array(len.length + 1);
  for (let i = 0; i < len.length; i++) o[i + 1] = o[i] + len[i];
  return o;
};
// many small lists in two flat arrays: which things touch which square
class Bins {
  constructor(size, x0, z0, w, h) {
    Object.assign(this, { size, x0, z0, nx: Math.ceil(w / size), nz: Math.ceil(h / size) });
    this.a = [];
    this.b = [];
  }
  cell(x, z) {
    const i = Math.floor((x - this.x0) / this.size),
      j = Math.floor((z - this.z0) / this.size);
    return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i;
  }
  add(id, x0, z0, x1, z1) {
    const f = (v, o, n) => Math.min(n - 1, Math.max(0, Math.floor((v - o) / this.size)));
    for (let j = f(z0, this.z0, this.nz), je = f(z1, this.z0, this.nz); j <= je; j++)
      for (let i = f(x0, this.x0, this.nx), ie = f(x1, this.x0, this.nx); i <= ie; i++) this.a.push(j * this.nx + i), this.b.push(id);
  }
  done() {
    const n = this.nx * this.nz,
      c = new Uint32Array(n + 1);
    for (const k of this.a) c[k + 1]++;
    for (let i = 0; i < n; i++) c[i + 1] += c[i];
    const at = c.slice(),
      ids = new Uint32Array(this.b.length);
    this.a.forEach((k, i) => (ids[at[k]++] = this.b[i]));
    this.start = c;
    this.ids = ids;
    this.a = this.b = null;
    return this;
  }
  in(k) {
    return k < 0 ? [] : this.ids.subarray(this.start[k], this.start[k + 1]);
  }
}

// the two arch bridges beside the fountain, in the measures of skate.js: how far along, and where their middle is
export const BRIDGES = [43.6, 20.6], MIDDLE = -62.9;
// the way in from St Peter's Place: b to the right as you come in and a into the park, from the middle of its line; how far out the
// arch's legs and the two short posts stand, one of the curved walls, and the trees along the path (all drawn by entrance.js)
export const doorway = (b, a) => [1601.2 + 0.9104 * b + 0.4137 * a, 189.2 + 0.4137 * b - 0.9104 * a], LEGS = 2.75, BOLLARDS = 1.4;
export const ARM = Array.from({ length: 13 }, (_, i) => { const k = (i / 12) * 1.45; return [3.15 + 3.3 * Math.sin(k), -1.4 + 3.6 * Math.cos(k)]; });
const AVENUE = [[-4.6, 7], [4.3, 5.6], [-4.4, 13], [4.3, 14.5], [-4.3, 19.5], [4.2, 21]];
// the round path behind the arch, measured from it in the same way: the middle of its bed and how far out that goes; and the railings
// by the playground behind it, starting at the gate (see circle.js)
export const BED = [-1.3, 37.2, 3.5], RAILS = [[[-2.75, 46.2], [-8, 46], [-17, 43.2]], [[0.85, 46.2], [7, 46], [14.5, 44.3]]];
// the long benches by the fountain, at the playground end: s, t, how long and which way they lie. The way to the gate stays open
export const BENCHES = [[24.2, -74.6, 2.6, -1.35], [25.9, -77.9, 2.6, -0.85], [28.4, -80.3, 2.5, -0.4], [35.7, -80.5, 2.5, 0.38], [38.2, -78.1, 2.6, 0.85], [39.9, -74.8, 2.6, 1.35]];
// green boards stand round the closed end of the café, corner by corner in the same measures
export const BOARDED = [[42.4, -17.35], [36.9, -17.35], [36.9, -31.3], [68, -31.3], [68, -27.2]];
// the round seats where the paths over the grass meet, in twos and threes between the paths: x, z, how wide and how high
export function seats(C) {
  const o = [];
  for (let i = 0; i < 44; i++) {
    const g = i * 0.1428, r = 0.5 + (i % 3 === 0 ? 0.12 : 0), x = 1681.2 + Math.cos(g) * 7.1, z = -6.3 + Math.sin(g) * 7.1;
    if (i % 5 > 2 || (C.road(x, z)?.d ?? 9) < 0.5 + r || o.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.3)) continue;
    o.push([x, z, r, 0.45 + (i % 2) * 0.08]);
  }
  return o;
}
// where the shrubs of the two rows stand: two deep, from the round path to the wall
export function hedgerow() {
  const o = [];
  for (const s of [1, -1]) for (let i = 0; i < 90; i++) {
    const d = BED[2] + 4.6 + i * 0.42, [x, z] = doorway(BED[0] + s * d, 37 + d * 0.15 + (i % 2) * 0.85);
    if (within(PIT, x, z) < 0.45) break;
    o.push([x, z, i]);
  }
  return o;
}
// the old wall along Union Road: b along it from its gateway (east first), a out of it towards the road. It starts at Park Crescent,
// is of brick from the second number on, and ends by the houses in the east; the gateway is this far to each side (see unionroad.js)
export const CLEARED = [[1664.6, 56.4], [1667.4, 57.6], [1667.8, 53], [1671.2, 57.4], [1678.6, 57.8]];
export const roadside = (b, a) => [1757.2855 + 0.9886 * b - 0.1507 * a, -93.48025 + 0.1507 * b + 0.9886 * a], WALLED = [-91.1, -77.75, 92.75], GATEWAY = 2.75;
export const LOOKOUT = toXZ(39.6, -91.9); // the wooden tower in the playground
export class City {
  // railway: data/railway.bin. Without it there are no trains, and the ground is as the map has it
  constructor(buf, railway) {
    const n = new DataView(buf).getUint32(0, true),
      h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
    for (const [k, t, off, size] of h.arrays) this[k] = new TYPES[t](buf, 4 + n + off, size);
    Object.assign(this, h);
    const { nx, nz, cell } = h,
      g = (this.high = new Float32Array(nx * nz));
    for (let j = 0, i = 0; j < nz; j++) for (let k = 0, s = 0; k < nx; k++, i++) g[i] = (s += this.ground[i]) / 10;
    this.x1 = this.x0 + (nx - 1) * cell;
    this.z1 = this.z0 + (nz - 1) * cell;
    this.signsOn = new Map();
    for (const s of this.signs) this.signsOn.get(s[0])?.push(s) ?? this.signsOn.set(s[0], [s]);
    this.roadAt = starts(this.roadLen);
    this.buildAt = starts(this.buildLen);
    this.pit = new Pit();
    this.rail = railway ? new Rail(railway, this) : null;
    // fences that are metal (tools/rails.py): 7 crash barriers, 8 railings. For everything but drawing they are fences
    this.metal = new Map();
    this.lineKind = this.lineKind.map((k, l) => (k === 7 || k === 8 ? (this.metal.set(l, k), 2) : k));
    garden(this);
    this.indiaGate = gate(this);
    // a map on which tools/trees.py has not been run knows no kinds of tree
    this.treeKind ??= new Uint8Array(this.trees.length / 2);
    this.mapTrees ??= this.treeKind.length;
    this.level();
    this.bypass = h.bypass ? new Bypass(this) : null; // a map on which tools/bypass.py has not been run has none
    if (this.bypass) this.bushes(this.bypass.green());
    buried(this);
    walled(this);
    prestonWide(this);
    crescent(this);
    estate(this);
    hotels(this);
    pavGarden(this);
    preston(this);
    queens(this);
    station(this);
    pierMap(this);
    this.shore = LEVELS.hove ? new Shore(this) : null; // the sea wall, with a level above and a level below. Only the tool that measures it does without
    if (this.shore) madeira(this);
    const bins = s => new Bins(s, this.x0, this.z0, this.x1 - this.x0, this.z1 - this.z0),
      u = 1 / this.unit;
    // roads, piece by piece: a piece is the number of its first point
    this.roadOf = new Uint16Array(this.roadPts.length / 2);
    this.roadBins = bins(BIN);
    this.roadChunks = bins(CHUNK);
    const P = this.roadPts;
    for (let r = 0; r < this.roadLen.length; r++) {
      const w = this.roadWide[r] / 20;
      for (let i = this.roadAt[r]; i < this.roadAt[r + 1]; i++) {
        this.roadOf[i] = r;
        if (i + 1 === this.roadAt[r + 1]) continue;
        const a = P[i * 2] * u, b = P[i * 2 + 1] * u, c = P[i * 2 + 2] * u, d = P[i * 2 + 3] * u;
        const box = [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)];
        this.roadChunks.add(i, ...box);
        if (this.car(r)) this.roadBins.add(i, box[0] - w, box[1] - w, box[2] + w, box[3] + w);
      }
    }
    this.roadBins.done();
    this.roadChunks.done();
    // what opens a kerb: cycle paths and crossings, as pieces a, b, c, d
    const cuts = [];
    this.walks = new Uint8Array(this.roadLen.length);
    this.kerbBins = bins(16);
    this.cutBins = bins(16);
    for (let r = 0; r < this.roadLen.length; r++) {
      const kind = this.roadKind[r] & 31, car = this.car(r), m = this.roadWide[r] / 20 + 5.1;
      this.walks[r] = kind < 6 && (kind > 0 || /^(Preston|London|Lewes|Old Shoreham) Road$/.test(this.names[this.roadName[r]])) ? 1 : 0;
      for (let i = this.roadAt[r]; i + 1 < this.roadAt[r + 1]; i++) {
        const a = P[i * 2] * u, b = P[i * 2 + 1] * u, c = P[i * 2 + 2] * u, d = P[i * 2 + 3] * u;
        if (car) this.kerbBins.add(i, Math.min(a, c) - m, Math.min(b, d) - m, Math.max(a, c) + m, Math.max(b, d) + m);
        else if (this.roadBike[r] >= 32) cuts.push([a, b, c, d]);
      }
    }
    for (let i = 0; i < this.thingKind.length; i++) {
      if (this.thingKind[i] !== 2 && this.thingKind[i] !== 3) continue;
      const q = this.road(this.things[i * 2] * u, this.things[i * 2 + 1] * u), o = q && this.roadWide[q.road] / 20 + 4;
      if (q) cuts.push([q.x - q.dz * o, q.z + q.dx * o, q.x + q.dz * o, q.z - q.dx * o]);
    }
    cuts.forEach((c, i) => this.cutBins.add(i, Math.min(c[0], c[2]) - 3, Math.min(c[1], c[3]) - 3, Math.max(c[0], c[2]) + 3, Math.max(c[1], c[3]) + 3));
    this.cuts = cuts;
    this.kerbBins.done();
    this.cutBins.done();
    this.wallBins = bins(BIN);
    this.buildChunks = bins(CHUNK);
    const Q = this.buildPts;
    for (let b = 0; b < this.buildLen.length; b++) {
      let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
      for (let i = this.buildAt[b] * 2; i < this.buildAt[b + 1] * 2; i += 2) {
        x0 = Math.min(x0, Q[i]);
        x1 = Math.max(x1, Q[i]);
        z0 = Math.min(z0, Q[i + 1]);
        z1 = Math.max(z1, Q[i + 1]);
      }
      const mx = ((x0 + x1) / 2) * u,
        mz = ((z0 + z1) / 2) * u;
      this.buildChunks.add(b, mx, mz, mx, mz);
      if (!(this.buildLook[b] & 16) && !strays(this.buildPts[this.buildAt[b] * 2] * u, this.buildPts[this.buildAt[b] * 2 + 1] * u)) this.wallBins.add(b, x0 * u, z0 * u, x1 * u, z1 * u);
    }
    this.wallBins.done();
    this.buildChunks.done();
    // things that stand on one spot and stop a car: trees, and what landmarks add
    this.posts = [];
    this.postBins = new Map();
    // walls that nothing gets through, from end to end, and half as thick as the last number says
    this.barriers = [[...roadside(WALLED[0], 0), ...roadside(WALLED[2], 0), 0.24], [...roadside(WALLED[2], 0), ...roadside(WALLED[2], 0).map((v, i) => v + [0.88, -3.28][i]), 0.24]];
    corner(this);
    for (const [x, z] of columns()) this.post(x, z, 0.32);
    // the railings behind the round path, on both sides of the second gate into the playground
    for (const q of RAILS) for (let i = 0; i + 1 < q.length; i++) this.barriers.push([...doorway(...q[i]), ...doorway(...q[i + 1]), 0.05]);
    pub(this);
    church(this);
    steine(this);
    facing(this);
    steineFronts(this);
    carPark(this);
    this.newLeft = newEngland(this);
    londonRoad(this);
    prestonRoad(this);
    marineParade(this);
    this.squareLeft = sussexSquare(this);
    this.parkLeft = parkRoads(this);
    this.queensLeft = queensRoads(this);
    this.kempLeft = kemptown(this);
    this.laineLeft = northLaine(this);
    this.northLeft = northRoad(this);
    this.lewesLeft = [...lewesRoad(this), ...lewesNorth(this)];
    this.ditchlingLeft = ditchlingRoad(this);
    this.lanesLeft = lanes(this);
    laneBricks(this);
    this.freshLeft = freshfield(this);
    this.kingsLeft = kingsRoad(this);
    hove(this);
    hoveFronts(this);
    fences(this);
    estateWalls(this);
    pavGardenWalls(this);
    prestonWalls(this);
    queensWalls(this);
    fronts(this);
    passages(this);
    pierWalls(this);
    if (this.shore) shoreLines(this), arches(this);
    for (const l of this.terrace?.fences ?? []) this.goneLines.add(l);
    for (const l of this.bypass?.twice() ?? []) this.goneLines.add(l);
    for (let i = 0; i + 1 < BOARDED.length; i++) this.barriers.push([...toXZ(...BOARDED[i]), ...toXZ(...BOARDED[i + 1]), 0.06]);
    for (const [s, t, long, a] of BENCHES) this.barriers.push([...toXZ(s - (Math.cos(a) * long) / 2, t - (Math.sin(a) * long) / 2), ...toXZ(s + (Math.cos(a) * long) / 2, t + (Math.sin(a) * long) / 2), 0.28]);
    // Bille: these young trees on the lawn beside the flag are not there in real life. Moved off the map, so that every other tree stays the same
    for (let i = 0; i < this.bigTrees; i += 2) if (CLEARED.some(([x, z]) => Math.hypot(this.trees[i] * u - x, this.trees[i + 1] * u - z) < 1)) this.trees[i] = this.trees[i + 1] = -32000;
    if (this.rail) for (let i = 0; i < this.trees.length; i += 2) if (this.rail.near(this.trees[i] * u, this.trees[i + 1] * u, 3.4)) this.trees[i] = this.trees[i + 1] = -32000;
    this.bypass?.finish();
    // no tree where it would hide a sign of the bypass from whoever drives up to it
    if (this.bypass) for (let i = 0; i < this.bigTrees; i += 2) if (this.trees[i + 1] * u < -1600 && this.bypass.hides(this.trees[i] * u, this.trees[i + 1] * u)) this.trees[i] = this.trees[i + 1] = -32000;
    if (this.bypass) for (let i = this.bypass.first; i < this.bigTrees; i += 2) if (this.wallNear(this.trees[i] * u, this.trees[i + 1] * u, 3) < 3 || this.indoors(this.trees[i] * u, this.trees[i + 1] * u)) this.trees[i] = this.trees[i + 1] = -32000;
    this.treeChunks = bins(CHUNK);
    for (let i = 0; i < this.trees.length; i += 2) {
      const x = this.trees[i] * u, z = this.trees[i + 1] * u;
      this.treeChunks.add(i, x, z, x, z);
      this.post(x, z, i >= this.bigTrees ? 0.5 : STEM[this.treeKind[i / 2] >> 5]);
    }
    this.treeChunks.done();
    for (const q of edgePosts(this)) this.post(...q);
    for (const [x, z] of this.indiaGate?.corners || []) this.post(x, z, 0.6);
    londonStreet(this);
    prestonStreet(this);
    kempStreet(this);
    laneStreet(this);
    northLaineStreet(this);
    paveTown(this);
    this.lampChunks = bins(CHUNK);
    for (let i = 0; i < this.lamps.length; i += 2) this.lampChunks.add(i, this.lamps[i] * u, this.lamps[i + 1] * u, this.lamps[i] * u, this.lamps[i + 1] * u);
    this.lampChunks.done();
    // lines that stand up: railings, walls, hedges. Piece by piece, like the roads
    this.lineAt = starts(this.lineLen);
    this.lineOf = new Uint16Array(this.linePts.length / 2);
    this.lineChunks = bins(CHUNK);
    const L = this.linePts;
    for (let l = 0; l < this.lineLen.length; l++)
      for (let i = this.lineAt[l]; i < this.lineAt[l + 1]; i++) {
        this.lineOf[i] = l;
        if (i + 1 < this.lineAt[l + 1]) this.lineChunks.add(i, Math.min(L[i * 2], L[i * 2 + 2]) * u, Math.min(L[i * 2 + 1], L[i * 2 + 3]) * u, Math.max(L[i * 2], L[i * 2 + 2]) * u, Math.max(L[i * 2 + 1], L[i * 2 + 3]) * u);
      }
    this.lineChunks.done();
    this.flint = flint(this);
    parkEdge(this);
    queensEdge(this);
    ditchlingEdge(this);
    squareEdge(this);
    freshStreet(this);
    for (const i of this.kemp.gone) this.gonePieces.add(i);
    this.thingChunks = bins(CHUNK);
    for (let i = 0; i < this.thingKind.length; i++) this.thingChunks.add(i, this.things[i * 2] * u, this.things[i * 2 + 1] * u, this.things[i * 2] * u, this.things[i * 2 + 1] * u);
    this.thingChunks.done();
    // a viaduct is a little higher than the higher of its two ends, and its widest arch starts above the ground. What bridges stand on stops a car
    this.high5 = {};
    for (let l = 0; l < this.lineLen.length; l++) {
      if (this.lineKind[l] < 5) continue;
      const a = this.lineAt[l], e = this.lineAt[l + 1] - 1, at = i => [L[i * 2] * u, L[i * 2 + 1] * u], wall = (i, [ax, az], [bx, bz], half) => {
        const [x, z] = at(i), n = Math.hypot(bx - ax, bz - az), m = Math.ceil(half / 0.85);
        for (let q = -m; q <= m; q++) { const o = (q / m) * (half - 0.9); this.post(x - ((bz - az) / n) * o, z + ((bx - ax) / n) * o, 0.9, this.high5[l] - 1); }
      };
      if (this.lineKind[l] === 6 && this.rail) continue; // rail.js has all the bridges
      if (this.lineKind[l] === 6) {
        const half = Math.hypot(at(e)[0] - at(a + 1)[0], at(e)[1] - at(a + 1)[1]);
        wall(a, at(a), at(a + 1), half), wall(a + 1, at(a), at(a + 1), half);
        continue;
      }
      this.high5[l] = Math.max(this.floor(...at(a)), this.floor(...at(e))) + 4;
      for (let i = a; i < e; i++) this.high5[l] = Math.max(this.high5[l], this.floor(...at(i)) + Math.hypot(at(i + 1)[0] - at(i)[0], at(i + 1)[1] - at(i)[1]) / 2 + 2);
      if (this.rail) this.high5[l] = Math.min(...this.rail.arches[Object.keys(this.high5).length - 1]);
      for (let i = a + 1; i < e; i++) wall(i, at(i - 1), at(i + 1), 4.4);
    }
    this.rail?.join();
    this.skate = new Skatepark(this);
    // the pier is a deck above the sea
    const p = this.pier;
    this.pierBox = [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
    const land = p.reduce((a, b) => (b[1] < a[1] ? b : a));
    this.pierHigh = Math.max(4, this.floor(land[0], land[1])) + 0.15;
  }
  // Bushes and trees along the bypass: before the big ones of The Level, which stay last. And none stand on it any more
  bushes(list) {
    const u = 1 / this.unit, B = this.bypass, n = this.bigTrees, keep = [], kinds = [];
    for (let i = 0; i < n; i += 2) { const x = this.trees[i] * u, z = this.trees[i + 1] * u; z < -1600 && (B.clear(x, z) < 1.5 || B.here(x, z)?.some(d => !d.tube && B.on(d, x, z, 2) !== null)) ? keep.push(-32000, -32000) : keep.push(this.trees[i], this.trees[i + 1]); kinds.push(this.treeKind[i / 2]); }
    // the bypass has its own tall lamps, drawn by bypassdraw.js
    for (let i = 0; i < this.lamps.length; i += 2) if (this.lamps[i + 1] * u < -1600 && B.beside(this.lamps[i] * u, this.lamps[i + 1] * u)) this.lamps[i] = this.lamps[i + 1] = -32000;
    B.first = keep.length;
    for (let i = 0; i < list.length; i += 3) keep.push(Math.round(list[i] * this.unit), Math.round(list[i + 1] * this.unit)), kinds.push(list[i + 2]);
    this.trees = Int16Array.from([...keep, ...this.trees.subarray(n)]);
    this.treeKind = Uint8Array.from([...kinds, ...this.treeKind.subarray(n / 2)]);
    this.bigTrees = keep.length;
  }
  // The Level: one wide path all the way round it, shared by bicycles and people, with big trees on both sides that meet overhead
  level() {
    const P = this.roadPts, u = 1 / this.unit, near = (x, z) => x > 1570 && x < 1845 && z > -95 && z < 215;
    this.ring = new Set();
    const pts = [];
    for (let r = 0; r < this.roadLen.length; r++) {
      if (this.roadBike[r] < 32) continue;
      let ok = 0, long = 0;
      for (let i = this.roadAt[r]; i < this.roadAt[r + 1]; i++) {
        const x = P[i * 2] * u, z = P[i * 2 + 1] * u;
        if (!near(x, z) || within(PARK, x, z) < -16) { ok = -1; break; }
        if (i > this.roadAt[r]) long += Math.hypot(x - P[i * 2 - 2] * u, z - P[i * 2 - 1] * u);
      }
      if (ok < 0 || (long < 36 && this.roadBike[r] !== 64)) continue;
      // the crossings over the streets outside are not part of it: only the one that joins the two halves
      if (this.roadBike[r] === 64 && !(Math.hypot(P[this.roadAt[r] * 2] * u - 1612.7, P[this.roadAt[r] * 2 + 1] * u - 200.4) < 6)) continue;
      this.ring.add(r);
      this.roadWide[r] = 46;
      this.roadBike[r] = 32;
      for (let i = this.roadAt[r]; i + 1 < this.roadAt[r + 1]; i++) pts.push([P[i * 2] * u, P[i * 2 + 1] * u, P[i * 2 + 2] * u, P[i * 2 + 3] * u]);
    }
    const away = (x, z) => Math.min(...pts.map(([a, b, c, d]) => { const dx = c - a, dz = d - b, t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a - dx * t, z - b - dz * t); }));
    const keep = [], big = [], kinds = [], tall = [], real = [], K = this.treeKind;
    for (let i = 0; i < this.trees.length; i += 2) {
      const x = this.trees[i] * u, z = this.trees[i + 1] * u, code = K[i / 2];
      if (pts.length && near(x, z) && code) real.push([x, z, code, i >= this.mapTrees * 2]);
      else if (!pts.length || !near(x, z) || (away(x, z) > 7.5 && within(PLAY, x, z) < 0 && Math.abs(within(PIT, x, z)) > 1.2)) keep.push(this.trees[i], this.trees[i + 1]), kinds.push(code);
    }
    const others = [];
    for (let r = 0; r < this.roadLen.length; r++) if (!this.ring.has(r)) for (let i = this.roadAt[r]; i + 1 < this.roadAt[r + 1]; i++) { const q = [0, 1, 2, 3].map(k => P[i * 2 + k] * u); if (near(q[0], q[1]) || near(q[2], q[3])) others.push([...q, this.roadWide[r] / 20 + 1]); }
    others.push([1612.5, -68.5, 1626, -62.6, 2.4]); // the way in from the bus stop
    // Every tree the council has listed here stands in its real place, or beside the path if ours runs through it. Not on the paving in front of the
    // arch, nor in what Bille wants clear: the playground, the skatepark, the lawn by the flag, and the middle of the hollow where the map has none
    const free = (x, z) => away(x, z) >= 3.2 && !others.some(([e, f, g, h, w]) => { const X = g - e, Z = h - f, v = Math.min(1, Math.max(0, ((x - e) * X + (z - f) * Z) / (X * X + Z * Z || 1))); return Math.hypot(x - e - X * v, z - f - Z * v) < w; });
    const first = AVENUE.map(q => doorway(...q));
    for (let [x, z, code, added] of real) {
      // to where it is clear of the path and of the wall round the hollow, the nearest spot first
      const fits = (x, z) => free(x, z) && (away(x, z) < 3.9 || Math.abs(within(PIT, x, z)) > 1.2);
      let ok = fits(x, z);
      for (let r = 0.5; !ok && r < 5; r += 0.5) for (let a = 0; a < 16 && !ok; a++) { const X = x + Math.cos(a / 2.546) * r, Z = z + Math.sin(a / 2.546) * r; if (fits(X, Z)) (x = X), (z = Z), (ok = true); }
      const X = x - 1601.2, Z = z - 189.2, b = X * 0.9104 + Z * 0.4137, a = X * 0.4137 - Z * 0.9104;
      if (!ok || (b > -11 && b < 17.5 && a > -9 && a < 6) || within(PLAY, x, z) > -0.5 || within(SKATE, x, z) > -2 || within(OVAL, x, z) > -2 || (added && within(PIT, x, z) > 12)) continue;
      if (added && CLEARED.some(q => Math.hypot(q[0] - x, q[1] - z) < 6)) continue;
      if ([...first, ...big].some(q => Math.hypot(q[0] - x, q[1] - z) < 2.5)) continue;
      if (code >> 5 > 2 && away(x, z) < 14) big.push([x, z]), tall.push(code);
      else keep.push(Math.round(x * this.unit), Math.round(z * this.unit)), kinds.push(code);
    }
    big.push(...first); // two rows along the path behind the arch
    // trees stand close behind the wall along Union Road, but not in it nor in the drive
    for (let i = keep.length - 2; i >= 0; i -= 2) { const X = keep[i] * u - 1757.2855, Z = keep[i + 1] * u + 93.48025, b = X * 0.9886 + Z * 0.1507, a = Z * 0.9886 - X * 0.1507; if (Math.abs(b) < 100 && ((a > -2.4 && a < 6) || (Math.abs(b) < 3.6 && a > -17 && a < 6))) keep.splice(i, 2), kinds.splice(i / 2, 1); }
    for (let b = WALLED[1] + 5, i = 0; b < WALLED[2] - 1; b += 12.5, i++) if (Math.abs(b) > 4.5) big.push(roadside(b + mix(i * 7, 10) / 5, -3.2 - mix(i * 3, 5) / 2.5));
    for (const q of SCREEN) keep.push(...behind(...q).map(v => Math.round(v * this.unit))), kinds.push(0);
    this.bigTrees = keep.length;
    this.trees = Int16Array.from([...keep, ...big.flat().map(v => Math.round(v * this.unit))]);
    this.treeKind = Uint8Array.from([...kinds, ...big.map((_, i) => tall[i] ?? 0)]);
    // the other paths in the park are of grey-brown grit. The walk along the hedges is wide, and those over the grass are narrower
    this.sandy = new Set();
    for (let r = 0; r < this.roadLen.length; r++) {
      const i = this.roadAt[r], e = this.roadAt[r + 1] - 1, k = this.roadKind[r] & 31;
      if (this.ring.has(r) || k < 7 || !near(P[i * 2] * u, P[i * 2 + 1] * u)) continue;
      const m = (i + e) >> 1, ok = q => within(PARK, P[q * 2] * u, P[q * 2 + 1] * u) > -20;
      if (!ok(i) || !ok(e) || !ok(m)) continue;
      const ok2 = q => within(PLAY, P[q * 2] * u, P[q * 2 + 1] * u) > -2;
      this.sandy.add(r);
      if (this.names[this.roadName[r]] === 'Rose Walk') this.roadWide[r] = 55;
      else if (ok2(i) && ok2(m) && this.roadWide[r] === 20) this.roadWide[r] = 30;
      else if (this.roadWide[r] === 60) this.roadWide[r] = 42;
    }
    // the park has its own lamps, and the skatepark no seats
    for (const l of [this.lamps, this.things]) for (let i = 0; i < l.length; i += 2) if (near(l[i] * u, l[i + 1] * u) && (l === this.lamps ? within(PARK, l[i] * u, l[i + 1] * u) > 2 : within(SKATE, l[i] * u, l[i + 1] * u) > -1.5 || within(OVAL, l[i] * u, l[i + 1] * u) > -1.5)) l[i] = l[i + 1] = -32000;
    // these are drawn by hand
    this.byHand = new Set();
    for (let b = 0; b < this.buildLen.length; b++) { const i = this.buildAt?.[b]; if (i !== undefined && HUTS.slice(0, 3).some(h => h.some(q => Math.hypot(q[0] - this.buildPts[i * 2] * u, q[1] - this.buildPts[i * 2 + 1] * u) < 0.4)) || (i !== undefined && Math.hypot(this.buildPts[i * 2] * u - LOOKOUT[0], this.buildPts[i * 2 + 1] * u - LOOKOUT[1]) < 3) || (i !== undefined && [[-10.3, 7], [10.1, 10.4]].some(q => { const [x, z] = doorway(...q); return Math.hypot(this.buildPts[i * 2] * u - x, this.buildPts[i * 2 + 1] * u - z) < 9; }))) this.byHand.add(b); }
    for (let b = 0, i = 0; b < this.buildLen.length; i += this.buildLen[b++]) { let x = 0, z = 0; for (let k = 0; k < this.buildLen[b]; k++) (x += (this.buildPts[(i + k) * 2] * u) / this.buildLen[b]), (z += (this.buildPts[(i + k) * 2 + 1] * u) / this.buildLen[b]); if (byHand(this, x, z) || isPavilion(this, b, x, z) || ours(this.buildPts[i * 2] * u, this.buildPts[i * 2 + 1] * u)) this.byHand.add(b); }
  }
  // the young trees along the hedges by the skatepark
  smallTree(x, z) { if (x < 1610 || x > 1720 || z < 5 || z > 75) return false; const [s, t] = toST(x, z); return s > -12 && s < 80 && t > -26 && t < 1; }
  // the walls of the two old bridges by the fountain are drawn with it
  bridgeWall(x, z) { if (x > 1667.3 && x < 1681 && z > -107.4 && z < -104) return true; if (!this.inLevel(x, z)) return false; const [s, t] = toST(x, z); return t < -56 && t > -70 && s > 15 && s < 49; }
  inLevel(x, z) { return x > 1580 && x < 1826 && z > -84 && z < 196 && within(PARK, x, z) > -6; }
  // what kind of path for bicycles it is: 0 none, 1 for them alone, 2 shared with people, 3 shared, with a line between the two
  path(r) {
    const b = this.roadBike[r];
    return b < 32 || b === 64 ? 0 : b < 48 ? 1 : b < 56 ? 2 : 3;
  }
  // how wide the cycle lane is outside the part of a road for cars. side: 1 right, -1 left, as the road's points go
  lane(r, side) {
    const b = this.roadBike[r];
    return !(b & (side > 0 ? 2 : 1)) ? 0 : b & (side > 0 ? 8 : 4) ? 2.1 : 1.6;
  }
  // how far a spot is outside one piece of road, its cycle lanes included. Less than 0: on it
  beside(i, x, z) {
    const P = this.roadPts, u = 1 / this.unit, a = P[i * 2] * u, b = P[i * 2 + 1] * u, dx = P[i * 2 + 2] * u - a, dz = P[i * 2 + 3] * u - b, l = dx * dx + dz * dz || 1e-9,
      t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / l)), ex = x - a - dx * t, ez = z - b - dz * t, r = this.roadOf[i];
    return Math.hypot(ex, ez) - this.roadWide[r] / 20 - (this.roadBike[r] & 3 ? this.lane(r, ez * dx - ex * dz > 0 ? 1 : -1) : 0);
  }
  // how much higher than its road the pavement is here: 0 on a road, and away from pavements. Where a crossing or a cycle path
  // comes to the kerb it is lowered. edge: how high the top of the kerb is, for a spot right on it
  raise(x, z, edge = false) {
    let e = 1e9, p = 1e9, on = -1;
    const B = this.kerbBins, cell = B.cell(x, z);
    if (cell < 0) return 0;
    for (let q = B.start[cell], n = B.start[cell + 1]; q < n; q++) {
      const i = B.ids[q], d = this.beside(i, x, z);
      if (d < e) (e = d), (on = i);
      if (d < p && this.walks[this.roadOf[i]]) p = d;
    }
    // by the Open Market there is a bus bay, and all of the pavement is paved
    if (inCorner(x, z)) (e = Math.min(e, offTar(x, z))), (p = Math.min(p, PAVED[0] + 0.75 - onPaving(x, z) * 1.5));
    e = Math.min(e, this.crescent.bay(x, z));
    if (this.fresh) e = Math.min(e, this.fresh.out(x, z)); // cars stand nose in there, on tarmac
    if (this.station.inside(x, z)) return 0;
    if (byPub(x, z)) p = Math.min(p, PAVED[0] + 0.75 - onForecourt(x, z) * 1.5); // so is the corner by the pub
    if (edge && e < 0.001) e = 0.001;
    if (e <= 0 || p >= PAVED[1]) return 0;
    let h = KERB * Math.min(1, (PAVED[1] - p) / (PAVED[1] - PAVED[0]));
    const inward = Math.min(1, e / 1.4);
    if (inward < 1 && on >= 0) {
      const P = this.roadPts, rx = P[on * 2 + 2] - P[on * 2], rz = P[on * 2 + 3] - P[on * 2 + 1], rl = Math.hypot(rx, rz) || 1;
      let k = 1;
      for (const i of this.cutBins.in(this.cutBins.cell(x, z))) {
        const [a, b, c, d] = this.cuts[i], dx = c - a, dz = d - b, l = Math.hypot(dx, dz) || 1e-6;
        if (Math.abs(dx * rx + dz * rz) / l / rl > 0.8) continue; // it goes along the road, not over the kerb
        const t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / l / l));
        k = Math.min(k, Math.max(0, (Math.hypot(x - a - dx * t, z - b - dz * t) - 1.5) / 1.1));
      }
      h *= Math.max(k, inward);
    }
    return h;
  }
  // on the tar of a real road, a little in from its edge: ways for people on foot that cross it are not drawn there
  crossed(x, z) { for (const i of this.kerbBins.in(this.kerbBins.cell(x, z))) if ((this.roadKind[this.roadOf[i]] & 31) < 7 && this.beside(i, x, z) < -0.35) return true; return false; }
  // road that is not on the map
  tarred(x, z) { return this.added(x, z) < 0 || this.parkland.track(x, z); }
  // how far a spot is outside it, or 9 where there is none near
  added(x, z) { return Math.min(z < -1600 && this.bypass ? this.bypass.added(x, z) : 9, inCorner(x, z) ? offTar(x, z) : 9, this.crescent.bay(x, z), -this.station.edge(x, z), this.fresh ? this.fresh.out(x, z) : 9); }
  car(r) {
    return (this.roadKind[r] & 31) < this.drive;
  }
  // top: how high it is. Whoever is above that goes over it
  post(x, z, r, top = 1e9) {
    const k = this.roadBins.cell(x, z),
      l = this.postBins.get(k);
    this.posts.push([x, z, r, top]);
    l ? l.push(this.posts.length - 1) : this.postBins.set(k, [this.posts.length - 1]);
  }
  // the ground as it is drawn: two flat triangles in each square
  floor(x, z) {
    const inside = this.station.near(x, z) ? this.station.floor(x, z, (a, b) => this.ground0(a, b)) : null;
    if (inside !== null) return inside;
    return this.earth(x, z);
  }
  // the same without the ramps and stairs at the sea wall: what lies on the ground runs under them
  base(x, z) {
    if (z < 600 || !this.shore) return this.floor(x, z);
    const y = this.ground0(x, z) + (this.rail ? this.rail.delta(x, z) : 0);
    return this.shore.ground(x, z, y);
  }
  // the bare ground, as it is drawn: with the hollow and the railway's cuttings, but not what the station lays over it
  earth(x, z) {
    let y = this.ground0(x, z) - this.pit.depth(x, z) + (this.rail ? this.rail.delta(x, z) : 0);
    if (z > 600 && this.shore) y = this.shore.floor(x, z, y);
    return this.skate ? y + this.skate.rise(x, z, y) : y;
  }
  // the same without the hollow in the middle of The Level, and without cuttings and banks for the railway
  ground0(x, z) {
    const a = Math.min(this.nx - 1.001, Math.max(0, (x - this.x0) / this.cell)),
      b = Math.min(this.nz - 1.001, Math.max(0, (z - this.z0) / this.cell)),
      i = a | 0,
      j = b | 0,
      u = a - i,
      v = b - j,
      k = j * this.nx + i,
      g = this.high,
      p = g[k + 1],
      q = g[k + this.nx];
    return u + v < 1 ? g[k] + (p - g[k]) * u + (q - g[k]) * v : g[k + this.nx + 1] + (q - g[k + this.nx + 1]) * (1 - u) + (p - g[k + this.nx + 1]) * (1 - v);
  }
  onPier(x, z) {
    const [a, b, c, d] = this.pierBox;
    return x > a && x < c && z > b && z < d && inside(this.pier, x, z);
  }
  // what a car stands on. from: how high it is, so that it can also be below the pier
  surface(x, z, from = 1e9) {
    if (this.deck) { const y = deckAt(this, x, z); if (y !== null) return y; }
    if (this.skate && x > 1630 && x < 1710 && z > 0 && z < 50) {
      const y = this.skate.y(x, z);
      if (y !== null) return y;
    }
    let f = this.floor(x, z) + this.bridge(x, z);
    f += this.parkland.rise(x, z, f) + this.queens.rise(x, z, f);
    if (this.rail && !this.station.inside(x, z)) f = this.rail.stand(x, z, f, from);
    if (z > 600 && this.shore && from < 1e9) f = this.shore.stand(x, z, f, from);
    if (z < -1600 && this.bypass) f = this.bypass.stand(x, z, f, from);
    return from > this.pierHigh - 1.5 && this.onPier(x, z) ? Math.max(f, this.pierHigh) : f;
  }
  // how high the way over an arch bridge stands above the ground
  bridge(x, z) {
    if (x < 1625 || x > 1668 || z < 70 || z > 108) return 0;
    const [s, t] = toST(x, z), d = Math.abs(t - MIDDLE), k = Math.min(1, Math.max(0, (3.3 - d) / 2.1));
    return d < 5 && BRIDGES.some(b => Math.abs(s - b) < 1.6) ? Math.min(((5 - d) / 2.75) * 1.42, 0.878 + 1.085 * k * (1 - k / 2)) : 0;
  }
  kindAt(x, z) {
    const i = Math.round((x - this.x0) / this.cell),
      j = Math.round((z - this.z0) / this.cell);
    const k = this.cover[Math.min(this.nz - 1, Math.max(0, j)) * this.nx + Math.min(this.nx - 1, Math.max(0, i))];
    return z > 600 && this.shore ? this.shore.kind(x, z, k) : k;
  }
  // the nearest road for cars: { d, road, x, z, dx, dz } with d the distance from its edge, less than 0 on it
  road(x, z, far = 0) {
    const n = Math.ceil(far / BIN),
      u = 1 / this.unit,
      P = this.roadPts;
    let best = null;
    for (let j = -n; j <= n; j++)
      for (let i = -n; i <= n; i++)
        for (const k of this.roadBins.in(this.roadBins.cell(x + i * BIN, z + j * BIN))) {
          const a = P[k * 2] * u, b = P[k * 2 + 1] * u, dx = P[k * 2 + 2] * u - a, dz = P[k * 2 + 3] * u - b, l = dx * dx + dz * dz || 1e-9,
            t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / l)),
            px = a + dx * t, pz = b + dz * t, r = this.roadOf[k],
            d = Math.hypot(x - px, z - pz) - this.roadWide[r] / 20;
          if (!best || d < best.d) best = { d, road: r, x: px, z: pz, dx: dx / Math.sqrt(l), dz: dz / Math.sqrt(l) };
        }
    return best;
  }
  // everything solid within r of a spot: calls hit(nx, nz, depth), pointing away from the thing
  // y: how high it is, for what can be passed over or under
  solid(x, z, r, hit, y = null) {
    const u = 1 / this.unit,
      Q = this.buildPts,
      seen = new Set();
    for (const [ax, az, bx, bz, w, from = -1e9, to = 1e9] of z > 1295 && x > 1330 && x < 1480 ? [...this.barriers, ...this.pierWalls] : this.barriers) {
      if (x < Math.min(ax, bx) - 3 || x > Math.max(ax, bx) + 3 || z < Math.min(az, bz) - 3 || z > Math.max(az, bz) + 3 || (y ?? from) < from || (y ?? to) > to) continue;
      const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), nx = x - ax - dx * t, nz = z - az - dz * t, d = Math.hypot(nx, nz);
      if (d < r + w && d > 1e-6) hit(nx / d, nz / d, r + w - d);
    }
    if (z > 600) this.shore?.solid(x, z, r, hit, y);
    if (z < -1600) this.bypass?.solid(x, z, r, hit, y);
    this.parkland.solid(x, z, r, hit, y);
    this.queens.solid(x, z, r, hit);
    if (this.station.near(x, z, 3)) for (const [ax, az, bx, bz, w] of this.station.walls) {
      const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), nx = x - ax - dx * t, nz = z - az - dz * t, d = Math.hypot(nx, nz);
      if (d < r + w && d > 1e-6) hit(nx / d, nz / d, r + w - d);
    }
    const ks = new Set([this.wallBins.cell(x - r, z - r), this.wallBins.cell(x + r, z - r), this.wallBins.cell(x - r, z + r), this.wallBins.cell(x + r, z + r)]);
    for (const k of ks) {
      for (const b of this.wallBins.in(k)) {
        if (seen.has(b)) continue;
        seen.add(b);
        if (this.waysOn?.has(b) && onWay(this, b, x, z, 1.4)) continue;
        const s = this.buildAt[b],
          e = this.buildAt[b + 1];
        for (let i = s; i < e; i++) {
          const j = i + 1 < e ? i + 1 : s,
            ax = Q[i * 2] * u, az = Q[i * 2 + 1] * u, dx = Q[j * 2] * u - ax, dz = Q[j * 2 + 1] * u - az,
            t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))),
            nx = x - ax - dx * t, nz = z - az - dz * t, d = Math.hypot(nx, nz);
          if (d < r && d > 1e-6) hit(nx / d, nz / d, r - d);
        }
      }
      for (const p of this.postBins.get(k) || []) {
        const [px, pz, pr, top] = this.posts[p],
          d = Math.hypot(x - px, z - pz);
        if (d < r + pr && d > 1e-6 && !(y > top)) hit((x - px) / d, (z - pz) / d, r + pr - d);
      }
    }
  }
  // how far the nearest wall is, if it is less than r
  wallNear(x, z, r) {
    const u = 1 / this.unit, Q = this.buildPts;
    for (const k of new Set([this.wallBins.cell(x - r, z - r), this.wallBins.cell(x + r, z - r), this.wallBins.cell(x - r, z + r), this.wallBins.cell(x + r, z + r)]))
      for (const b of this.wallBins.in(k)) for (let s = this.buildAt[b], e = this.buildAt[b + 1], i = s; i < e; i++) {
        const j = i + 1 < e ? i + 1 : s, ax = Q[i * 2] * u, az = Q[i * 2 + 1] * u, dx = Q[j * 2] * u - ax, dz = Q[j * 2 + 1] * u - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        r = Math.min(r, Math.hypot(x - ax - dx * t, z - az - dz * t));
      }
    return r;
  }
  indoors(x, z) {
    if (this.station.solid(x, z)) return true;
    const u = this.unit,
      Q = this.buildPts;
    for (const b of this.wallBins.in(this.wallBins.cell(x, z))) {
      let c = false;
      for (let s = this.buildAt[b], e = this.buildAt[b + 1], i = s, j = e - 1; i < e; j = i++) {
        const a = Q[i * 2 + 1], d = Q[j * 2 + 1];
        if (a > z * u !== d > z * u && x * u < ((Q[j * 2] - Q[i * 2]) * (z * u - a)) / (d - a) + Q[i * 2]) c = !c;
      }
      if (c) return !(this.waysOn?.has(b) && onWay(this, b, x, z, 0.2));
    }
    return false;
  }
}
export function inside(ring, x, z) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++)
    if (ring[i][1] > z !== ring[j][1] > z && x < ((ring[j][0] - ring[i][0]) * (z - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c;
  return c;
}
