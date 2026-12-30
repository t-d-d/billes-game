// Puts it together: the menu, the pictures, the cameras and what happens in each one.
import * as THREE from 'three';
import { PLAINER } from './walls.js';
import { fetchCity, CHUNK } from './city.js';
import { World } from './chunks.js';
import { Car, RIDES } from './car.js';
import { Traffic } from './traffic.js';
import { carModel, TrafficView } from './carmodel.js';
import { scooterModel, dirtModel } from './bikes.js';
import { Parked } from './parked.js';
import { People } from './people.js';
import { PeopleView } from './peopleview.js';
import { TrainView } from './trainview.js';
import { Blots } from './shade.js';
import { MOUNT, fov } from './roof.js';
import { landmarks } from './landmarks.js';
import { church } from './church.js';
import { gardens } from './steine.js';
import { level as park } from './level.js';
import { pavGarden } from './pavgarden.js';
import { prestonPark } from './prestonpark.js';
import { queensPark } from './queenspark.js';
import { drawStation } from './station.js';
import { sky, sea, SUN, HAZE } from './sky.js';
import { Pace } from './pace.js';
import { held } from './lean.js';
import { hide } from './behind.js';
import { clamp } from './tilt.js';
import { set, save, askTilt, tiltWorks, tilt, rest, read, landscape } from './input.js';
import { last as lastRide, note } from './last.js';
import { scr, fit, place } from './screen.js';
import { startSound, engine, rumble, thump, splash, beep, mute, quiet } from './sound.js';

const $ = id => document.getElementById(id), body = document.body, state = s => (body.dataset.state = s), at = () => body.dataset.state;
const touchy = matchMedia('(pointer: coarse)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
const PAINTS = ['#1668b8', '#d6d8d8', '#3f9b2f', '#c21a17', '#e8b90c', '#17181a'];

const R = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 0.92;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, 0.4, 9000);
scene.fog = new THREE.FogExp2(HAZE, 0.0008);
sky(R, scene);
const waves = sea(scene), sun = new THREE.DirectionalLight('#ffebcc', 3.7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 10, far: 420 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.35;
scene.add(sun, sun.target, new THREE.HemisphereLight('#c4d8f0', '#8d8472', 0.95));

// ---- the size of the picture. A phone that cannot keep up gets fewer dots, then simpler shadows, then a shorter view
// it starts one step better than where it ended last time
let level = +(new URLSearchParams(location.search).get('level') ?? Math.max(0, (+store('bg-level') || 0) - 1)), fixed = new URLSearchParams(location.search).has('level');
// what a phone settled on before Version 114 was often far too plain, so that is measured again
if (!fixed && !store('bg-paced')) store('bg-paced', '1'), (level = Math.min(level, 3));
// after a ride that the phone cut off, not at once with the most again
if (!fixed && lastRide(store).cut) level = Math.max(level, 3);
const DOTS = [2, 1.6, 1.3, 1.1, 1, 0.8];
function resize() {
  R.setPixelRatio(Math.min(devicePixelRatio, DOTS[Math.min(level, DOTS.length - 1)]));
  R.setSize(scr.w, scr.h, false);
  cam.aspect = scr.w / scr.h;
  cam.updateProjectionMatrix();
}
const refit = () => { if (fit()) { resize(); if (at() === 'map') drawBig(); } };
addEventListener('resize', refit);
refit();
let slow = 0, frames = 0;
const pacer = new Pace(level);
function pace(ms) {
  if (fixed || document.hidden || ms > 400) return;
  slow += Math.min(ms, 100); // one long stop, while a street is being made, is not a slow phone
  if (++frames < 90) return;
  const mean = slow / frames;
  slow = frames = 0;
  if (!pacer.next(mean)) return;
  level = pacer.level;
  store('bg-level', level);
  simpler();
  resize();
  about();
}
// fewer people for a slower phone
const CROWD = () => (level >= 6 ? 25 : level >= 4 ? 50 : level >= 2 ? 75 : 100);
function simpler() {
  if (people) (people.want = CROWD()), (crowd.shadows = level < 3);
  const dots = level >= 3 ? 1024 : 2048;
  if (sun.shadow.mapSize.x !== dots) { sun.shadow.mapSize.set(dots, dots); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  // a phone has far less room for the town than a computer has, and closes the game when it is full
  world.reach = level >= (touchy ? 3 : 5) ? 2.5 : touchy ? 2.9 : 3.4;
  world.simple = level >= 4;
  PLAINER.value = level >= 4 ? 1 : 0;
  if (crowd) crowd.close = level >= 5 ? 8 : 17;
  sun.castShadow = level < 7;
}

let city, world, car, traffic, view, show, tick, people, crowd;
const eye = { mode: 0, h: 0, x: 0, y: 0, z: 0, shake: 0, lean: 0, dive: 0, tilt: 0, nose: 0 };
state('load');
try {
  city = await fetchCity(import.meta.resolve('data/city.bin'), p => ($('load').firstElementChild.style.width = p * 90 + '%'), import.meta.resolve('data/railway.bin'));
} catch (e) {
  $('tag').textContent = typeof DecompressionStream === 'undefined' ? 'This browser is too old for the game. Update the phone, or try another browser.' : 'The map did not load. Check the connection and open the page again.';
  throw e;
}
tick = landmarks(city, scene);
church(city, scene);
{ const more = gardens(city, scene), was = tick; tick = (t, x, z) => (was(t, x, z), more(t, x, z)); }
world = new World(city, scene);
// The Level is made the first time it comes near, a little in each picture
let green = null, greens = null, waterOn = null, wetAt = 0;
const nearLevel = ms => { if (green === true || Math.hypot(car.x - 1680, car.z - 40) > 900) return; greens ??= park(city, scene, world.mats); const end = performance.now() + ms; do { const g = greens.next(); if (g.done) return void ((waterOn = g.value.userData.tick), (green = true)); } while (performance.now() < end); };
// so is the station. From far off it is not drawn
let shed = null, sheds = null;
const nearStation = ms => { const d = Math.hypot(car.x - 1120, car.z - 160); if (shed) return void (shed.visible = d < 950); if (d > 800 || (d > 320 && greens && green !== true)) return; sheds ??= drawStation(city, scene, world.mats); const end = performance.now() + ms; do { const g = sheds.next(); if (g.done) return void (shed = g.value); } while (performance.now() < end); };
// and the Royal Pavilion's garden
let lawns = null, lawnsBy = null;
const nearGarden = ms => { if (lawns) return void lawns.userData.tick(car.x, car.z); if (!city.pavGarden.has || Math.hypot(car.x - 1330, car.z - 920) > 620) return; lawnsBy ??= pavGarden(city, scene, world.mats, world.letters); const end = performance.now() + ms; do { const g = lawnsBy.next(); if (g.done) return void ((lawns = g.value), lawns.userData.tick(car.x, car.z)); } while (performance.now() < end); };
// and Preston Park
let field = null, fieldBy = null;
const nearPreston = ms => { if (field) return void field.userData.tick(car.x, car.z); if (!city.parkland.has || Math.hypot(car.x - 700, car.z + 1020) > 950) return; fieldBy ??= prestonPark(city, scene, world.mats, world.letters); const end = performance.now() + ms; do { const g = fieldBy.next(); if (g.done) return void ((field = g.value), field.userData.tick(car.x, car.z)); } while (performance.now() < end); };
// and Queen's Park
let grove = null, groveBy = null;
const nearQueens = ms => { if (grove) return void grove.userData.tick(car.x, car.z); if (!city.queens.has || Math.hypot(car.x - 2215, car.z - 700) > 800) return; groveBy ??= queensPark(city, scene, world.mats, world.letters); const end = performance.now() + ms; do { const g = groveBy.next(); if (g.done) return void ((grove = g.value), grove.userData.tick(car.x, car.z)); } while (performance.now() < end); };
simpler();
car = new Car(city);
// without the bus routes there is still a game
const parked = new Parked(city);
traffic = new Traffic(city, 64, Math.random, await fetch(import.meta.resolve('data/buses.json')).then(r => (r.ok ? r.json() : [])).catch(() => []), parked);
view = new TrafficView(scene, city);
const blots = new Blots(scene);
const trains = city.rail.trains, railView = new TrainView(scene, city.rail);
trains.time = Math.random() * 900;
trains.update(0);
people = new People(city, CROWD());
crowd = new PeopleView(scene);
const before = lastRide(store), garage = {}, MODELS = { car: carModel, scooter: scooterModel, dirt: dirtModel };
{ // it begins on the seafront, with the i360 and then the pier ahead
  const [ix, iz] = city.places.i360, d = city.route.map(([x, z]) => Math.abs(Math.hypot(x - ix, z - iz) - 520) + (x > ix ? 9999 : 0)), i = d.indexOf(Math.min(...d)), [a, b] = [city.route[i], city.route[i + 1]];
  car.rescue((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], a[1] - b[1]));
  // or goes on where the last ride was cut off
  if (before.from) car.rescue(clamp(before.from.x, city.x0 + 40, city.x1 - 40), clamp(before.from.z, city.z0 + 40, city.z1 - 40), before.from.h);
}
traffic.fill(car.x, car.z, 25, car.h);
people.fill(car.x, car.z, 8, car.h);

// ---- the maps: the whole city drawn once, then cut from
const SC = 0.22, sheet = document.createElement('canvas');
{
  sheet.width = (city.x1 - city.x0) * SC;
  sheet.height = (city.z1 - city.z0) * SC;
  const g = sheet.getContext('2d'), im = g.createImageData(city.nx - 1, city.nz - 1), C = { 0: [226, 224, 214], 1: [214, 211, 203], 2: [190, 210, 160], 3: [160, 190, 140], 4: [236, 219, 180], 5: [208, 218, 180] };
  for (let j = 0; j < city.nz - 1; j++) for (let i = 0; i < city.nx - 1; i++) { const q = j * city.nx + i; im.data.set([...(city.high[q] < 0 ? [140, 184, 200] : C[city.cover[q]]), 255], (j * (city.nx - 1) + i) * 4); }
  const t = document.createElement('canvas');
  t.width = city.nx - 1;
  t.height = city.nz - 1;
  t.getContext('2d').putImageData(im, 0, 0);
  g.drawImage(t, 0, 0, sheet.width, sheet.height);
  g.scale(SC, SC);
  g.translate(-city.x0, -city.z0);
  const line = ps => { g.beginPath(); ps.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
  g.fillStyle = '#c9b290';
  line(city.pier);
  g.lineCap = g.lineJoin = 'round';
  for (const pass of [0, 1]) for (let r = 0; r < city.roadLen.length; r++) {
    const k = city.roadKind[r] & 31;
    if (k > 8) continue;
    g.lineWidth = (k < 3 ? 17 : k < 6 ? 11 : 6) + (pass ? 0 : 5);
    g.strokeStyle = pass ? (k < 3 ? '#ffd982' : '#ffffff') : '#a9a698';
    g.beginPath();
    for (let i = city.roadAt[r]; i < city.roadAt[r + 1]; i++) g.lineTo(city.roadPts[i * 2] / 5, city.roadPts[i * 2 + 1] / 5);
    g.stroke();
  }
}
// the railways: dark, with pale dashes along the middle
{
  const g = sheet.getContext('2d');
  for (const [w, c, dash] of [[7, '#4d5157', []], [3, '#f4f2ea', [16, 16]]]) for (const p of city.rail.tracks) { g.lineWidth = w; g.strokeStyle = c; g.setLineDash(dash); g.beginPath(); for (const [x, , z] of p) g.lineTo(x, z); g.stroke(); }
  g.setLineDash([]);
}
const mini = $('mini').getContext('2d');
function drawMini() {
  const g = mini, s = 260, k = 0.42 / SC / (1 + Math.abs(car.along) / 90);
  g.save();
  g.fillStyle = '#8cb8c8';
  g.fillRect(0, 0, s, s);
  g.translate(s / 2, s * 0.6);
  g.rotate(-car.h);
  g.scale(k, k);
  g.drawImage(sheet, -(car.x - city.x0) * SC, -(car.z - city.z0) * SC);
  g.fillStyle = '#c2413a';
  for (const c of traffic.cars) g.fillRect((c.x - car.x) * SC - 1.2, (c.z - car.z) * SC - 1.2, 2.4, 2.4);
  // trains: a blue line as long as they are
  g.strokeStyle = '#1b5fa8', g.lineWidth = 2.4;
  for (const n of trains.now) { g.beginPath(); for (let i = 0; i < n.coaches; i++) { const c = trains.coach(n, i, {}); g.lineTo((c.x + c.dx * 9 - car.x) * SC, (c.z + c.dz * 9 - car.z) * SC), g.lineTo((c.x - c.dx * 9 - car.x) * SC, (c.z - c.dz * 9 - car.z) * SC); } g.stroke(); }
  g.restore();
  g.fillStyle = '#0b4f8f';
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(s / 2, s * 0.6 - 15);
  g.lineTo(s / 2 + 11, s * 0.6 + 12);
  g.lineTo(s / 2 - 11, s * 0.6 + 12);
  g.closePath();
  g.fill();
  g.stroke();
}
// the big map: drag to move, pinch or wheel to zoom, tap to go there
const big = { x: 0, z: 0, k: 0.2, at: new Map(), moved: 0 };
function drawBig() {
  const c = $('big'), d = Math.min(2, devicePixelRatio), g = c.getContext('2d');
  c.width = scr.w * d;
  c.height = scr.h * d;
  g.scale(d, d);
  g.fillStyle = '#8cb8c8';
  g.fillRect(0, 0, scr.w, scr.h);
  g.translate(scr.w / 2, scr.h / 2);
  const s = big.k / SC;
  g.drawImage(sheet, (city.x0 - big.x) * big.k, (city.z0 - big.z) * big.k, sheet.width * s, sheet.height * s);
  g.fillStyle = '#0b4f8f';
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.beginPath();
  g.arc((car.x - big.x) * big.k, (car.z - big.z) * big.k, 8, 0, 7);
  g.fill();
  g.stroke();
}
{
  const c = $('big'), zoom = f => { big.k = clamp(big.k * f, 0.08, 1.4); drawBig(); };
  c.addEventListener('pointerdown', e => { big.at.set(e.pointerId, place(e)); if (big.at.size === 1) big.moved = 0; else big.moved = 99; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => {
    const p = big.at.get(e.pointerId);
    if (!p) return;
    const o = [...big.at].find(q => q[0] !== e.pointerId)?.[1], [x, y] = place(e), dx = x - p[0], dy = y - p[1];
    if (o) zoom(Math.hypot(x - o[0], y - o[1]) / Math.max(20, Math.hypot(p[0] - o[0], p[1] - o[1])));
    else (big.x -= dx / big.k), (big.z -= dy / big.k);
    big.moved += Math.hypot(dx, dy);
    p[0] = x;
    p[1] = y;
    drawBig();
  });
  c.addEventListener('pointercancel', e => big.at.delete(e.pointerId));
  c.addEventListener('pointerup', e => {
    if (!big.at.delete(e.pointerId) || big.moved > 9) return;
    const [x, y] = place(e);
    go(big.x + (x - scr.w / 2) / big.k, big.z + (y - scr.h / 2) / big.k, car.h);
    play();
  });
  c.addEventListener('wheel', e => zoom(Math.exp(-e.deltaY * 0.0015)), { passive: true });
}
function go(x, z, h) {
  car.street = '';
  car.rescue(clamp(x, city.x0 + 40, city.x1 - 40), clamp(z, city.z0 + 40, city.z1 - 40), h);
  traffic.fill(car.x, car.z, 40, car.h);
  people.fill(car.x, car.z, 8, car.h);
  eye.h = car.h;
  chain = 0;
  if (Math.hypot(x - 1120, z - 160) < 320) nearStation(6000); // there is no ground there until it is made
  if (Math.hypot(x - 1330, z - 920) < 260) nearGarden(4000);
  if (Math.hypot(x - 700, z + 1020) < 560) nearPreston(6000);
  if (Math.hypot(x - 2215, z - 700) < 450) nearQueens(6000);
}

// ---- gaps: how close, and how many one after another without a crash
// The words go in the top row, between the road's name and the buttons, so that they never cover the road. The letters are
// as big as the room there allows. A very long name gets smaller letters, so that some room is always left. Held upright
// there is none, and they go under the name. Offsets are used, as they do not change when the picture is turned
let lined = '';
function topRow() {
  const name = $('street'), box = $('gap'), nav = document.querySelector('nav'), mini = $('mini'), tall = body.classList.contains('tall');
  const round = mini.offsetLeft + mini.offsetWidth + 12, end = tall ? nav.offsetParent?.clientWidth - 14 : nav.offsetLeft - 10;
  if (!(end > 0)) return; // the menu is showing
  name.style.fontSize = name.style.maxWidth = '';
  if (!tall) {
    const mid = getComputedStyle(name).transform !== 'none', room = end - 104, most = mid ? 2 * (room - name.offsetLeft) : room - round;
    for (let f = 15; f > 10 && name.offsetWidth > most; f--) name.style.fontSize = f + 'px';
    if (name.offsetWidth > most) name.style.maxWidth = most + 'px';
  }
  const left = name.offsetWidth && !tall ? name.offsetLeft - (getComputedStyle(name).transform === 'none' ? 0 : name.offsetWidth / 2) + name.offsetWidth + 12 : round;
  Object.assign(box.style, { left: left + 'px', width: end - left + 'px', top: (tall ? nav.offsetTop + 90 : nav.offsetTop - 2) + 'px' });
  for (let k = 26; k > 11; k--) {
    box.style.fontSize = k + 'px';
    if (box.offsetHeight <= 54 && box.scrollWidth <= box.clientWidth) break;
  }
}
let chain = 0, chainAt = 0, best = +store('bg-best') || 0, gapOff = 0;
function gap(g, now) {
  chain = now - chainAt < 7000 ? chain + 1 : 1;
  chainAt = now;
  const cm = Math.round(g * 100);
  $('gap').firstElementChild.textContent = cm < 45 ? 'So close!' : cm < 100 ? 'Tight gap!' : 'Through the gap';
  let more = `${cm} cm` + (chain > 1 ? `, ${chain} in a row` : '');
  if (chain > best) { best = chain; store('bg-best', best); if (chain > 3) more += ', your best yet'; }
  $('gap').lastElementChild.textContent = more;
  topRow();
  $('gap').classList.add('on');
  gapOff = now + 1300;
  beep(500 + Math.min(chain, 12) * 70, 0.12);
}

// ---- menus
const press = (box, v) => { for (const b of $(box).children) b.setAttribute('aria-pressed', b.dataset.v === v); };
function how() {
  body.dataset.way = set.way;
  press('ways', set.way);
  press('feels', set.feel);
  $('how').textContent = !touchy ? 'Arrow keys or WASD. C changes the view, R puts you back on the road, M opens the map, F is full screen.' + (car.ride.bike ? ' E lifts the front wheel, and Q jumps in the skatepark at The Level.' : '') : set.way === 'tilt' ? 'Tilt the phone left or right to steer, and hold it level to go straight. The arrows at the top make any other way of holding it straight. Go is under your right thumb, Stop under your left.' : 'Slide your left thumb to steer. Go and Stop are on the right.';
  if (touchy && car.ride.bike) $('how').textContent += ' Tap Wheelie, or slide onto it from Go. The wheel drops if you brake or let go of Go for a second. In the skatepark at The Level a Jump button shows: press it as you ride up a ramp.';
}
$('ways').onclick = e => { if (e.target.dataset.v) (set.way = e.target.dataset.v), save(), how(); };
$('feels').onclick = e => { if (e.target.dataset.v) (set.feel = e.target.dataset.v), save(), how(); };
$('f-steer').checked = set.flipSteer;
$('f-steer').onchange = e => ((set.flipSteer = e.target.checked), save());
$('f-sound').checked = store('bg-sound') !== 'off';
mute(!$('f-sound').checked);
$('f-sound').onchange = e => (mute(!e.target.checked), store('bg-sound', e.target.checked ? 'on' : 'off'));
// another vehicle, where the last one stood. Each is made the first time that it is wanted
let riding = 'car';
const mount = k => {
  if (!RIDES[k]) k = 'car';
  riding = k;
  car.become(k);
  const paint = show?.paint.color;
  if (show) show.root.visible = false;
  if (!garage[k]) scene.add((garage[k] = MODELS[k]()).root);
  show = garage[k];
  if (paint) show.paint.color.copy(paint);
  show.root.visible = true;
  store('bg-ride', k);
  press('rides', k);
  document.body.toggleAttribute('data-bike', !!show.bike);
  $('paints').hidden = !!show.plain; // nothing on the electric bike takes the colour
  how();
};
$('rides').onclick = e => { if (e.target.dataset.v) mount(e.target.dataset.v); };
mount(store('bg-ride'));
const dye = c => { show.paint.color.set(c); store('bg-paint', c); press('paints', c); };
PAINTS.forEach((c, i) => { const b = document.createElement('button'); b.dataset.v = c; b.style.setProperty('--c', c); b.setAttribute('aria-label', ['Blue', 'Silver', 'Green', 'Red', 'Yellow', 'Black'][i]); b.onclick = () => dye(c); $('paints').append(b); });
dye(PAINTS.includes(store('bg-paint')) ? store('bg-paint') : PAINTS[0]);
how();

// ---- full screen. iPhones have it for videos only: there the game has to be started from the Home Screen instead
const page = document.documentElement, filling = () => document.fullscreenElement || document.webkitFullscreenElement, canFull = document.fullscreenEnabled || document.webkitFullscreenEnabled;
const noBars = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !filling());
async function full(on) {
  try {
    if (!canFull || !!filling() === on) return;
    if (!on) return void (await (document.exitFullscreen || document.webkitExitFullscreen).call(document));
    await (page.requestFullscreen || page.webkitRequestFullscreen).call(page, { navigationUI: 'hide' });
    if (touchy) await screen.orientation?.lock?.('landscape');
  } catch {}
}
const fullNow = () => { const f = !!filling(); document.body.classList.toggle('is-full', f); $('m-full').textContent = f ? 'Leave full screen' : 'Full screen'; $('b-full').setAttribute('aria-label', $('m-full').textContent); };
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, fullNow);
const toggleFull = () => {
  if (!canFull) {
    if (at() === 'drive') pause();
    $('home').hidden = false;
    $('home').scrollIntoView({ block: 'center' });
    return;
  }
  const f = !filling();
  store('bg-full', f ? 'on' : 'off');
  full(f);
};
$('b-full').onclick = $('m-full').onclick = toggleFull;
document.body.classList.toggle('no-bars', noBars());
const about = () => ($('version').textContent = `Version ${window.VERSION}, picture quality ${Math.max(1, 9 - level)} of 9`);
about();
$('lock').hidden = !touchy || !('standalone' in navigator);
let awake = null, turn = 0;
const stayAwake = async () => { try { awake = await navigator.wakeLock?.request('screen'); } catch {} };
const say = h => ($('say').innerHTML = h);
$('drive').onclick = async () => {
  startSound();
  // both must be asked for straight from the tap
  const asked = touchy ? askTilt() : null;
  if (touchy && store('bg-full') !== 'off') await Promise.race([full(true), wait(800)]);
  // a phone that keeps the page in landscape when asked saves the game the work. Many do not
  if (touchy) try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch {}
  const ok = await asked;
  if (asked) {
    for (let i = 0; ok && i < 15 && !tiltWorks(); i++) await wait(100);
    if (set.way === 'tilt' && (!ok || !tiltWorks())) {
      set.way = 'touch';
      how();
      say('Tilt is not available here, so use your thumbs');
      setTimeout(() => say(''), 3200);
    }
  }
  if (touchy) landscape(), refit();
  play();
};
// how the ride stands, kept on the phone every two seconds
let secs = 0, noteAt = 0, begun = !!before.from, left = Date.now(), gone = false;
const keep = how => { if (begun && !gone) note(store, { x: car.x, z: car.z, h: car.h, v: window.VERSION, secs, how, mb: Math.round((held.shapes + held.pictures) / 1048576), at: Date.now(), said: $('last').textContent }); };
if (before.from) $('drive').textContent = 'Drive on';
if (before.cut) ($('last').textContent = before.cut), ($('last').hidden = false), before.from && keep('away'); // said again if a new version opens the page once more
addEventListener('pagehide', () => keep('away'));
// the phone can take the graphics away from a page. What was drawn is gone then, so the page is opened again, and the ride goes on from there
$('view').addEventListener('webglcontextlost', e => { e.preventDefault(); if (at() === 'drive') keep('lost'); gone = true; if (!document.hidden) setTimeout(() => location.reload(), 300); });
function play() {
  begun = true;
  $('last').hidden = true;
  $('last').textContent = '';
  const me = ++turn;
  stayAwake();
  // held well over from the start, as when lying on a sofa
  if (set.way === 'tilt' && tiltWorks() && Math.abs(tilt.now.roll - tilt.rest.roll) > 12) {
    say(Math.abs(tilt.now.roll) > 50 ? 'Turn the phone sideways' : 'Hold the phone level, or tap the arrows at the top to make this straight');
    setTimeout(() => me === turn && say(''), 3500);
  }
  state('drive');
  keep('ride');
}
function pause() { keep('away'); turn++; say(''); awake?.release?.(); awake = null; state('menu'); $('drive').textContent = 'Drive on'; }
function openMap() { keep('away'); turn++; say(''); state('map'); Object.assign(big, { x: car.x, z: car.z, k: Math.max(0.2, big.k) }); big.at.clear(); drawBig(); }
$('b-pause').onclick = pause;
$('b-cam').onclick = () => (eye.mode = (eye.mode + 1) % 3);
$('b-mid').onclick = () => { if (!tiltWorks()) return; const me = turn; rest(); beep(880, 0.2); say('Straight on is now here'); setTimeout(() => me === turn && say(''), 900); };
$('b-back').onclick = () => go(car.x, car.z, car.h);
$('mini').onclick = openMap;
$('b-close').onclick = play;
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (e.repeat) return;
  if (at() === 'drive') { if (k === 'c') $('b-cam').click(); if (k === 'r') $('b-back').click(); if (k === 'm') openMap(); if (k === 'f') toggleFull(); if (k === 'escape' || k === 'p') pause(); }
  else if (at() === 'map' && (k === 'escape' || k === 'm')) play();
});
document.addEventListener('visibilitychange', () => { quiet(document.hidden); if (document.hidden) { left = Date.now(); if (at() === 'drive') pause(); } else if (gone) location.reload(); });

// ---- every picture
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), roundTo = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
// how far off parked cars are drawn: less on a slower phone
const PARK = () => (level >= 7 ? 45 : level >= 4 ? 75 : 110);
let lot = [], parkAt = 0, shift = 0;
let sit = 0, spin = 0, rush = 0, last = performance.now(), t = 0, miniAt = 0, wetFor = 0;
function pose(dt) {
  const s = Math.sin(car.h), c = Math.cos(car.h), [fl, fr, bl, br] = car.wheels, f = (a, b) => city.surface(car.x + s * a + c * b, car.z - c * a + s * b, car.y + 1.5) + (b < 0 ? fl + bl : b > 0 ? fr + br : a > 0 ? fl + fr : bl + br) / 2;
  // where its two ends stand; in the bowls it sits between them, and in the air its nose follows the way it flies
  const L = show.bike ? 0.68 : 1.3, up = f(L, 0), down = f(-L, 0), dish = city.skate.inside(car.x, car.z);
  sit = damp(sit, dish && !car.air ? clamp((up + down) / 2 - f(0, 0), -0.4, 0.5) : 0, 20, dt);
  const nose = car.wet ? eye.nose : car.air ? (dish ? clamp(Math.atan2(car.vy, Math.abs(car.along) + 3), -0.7, 0.9) : eye.nose) : Math.atan2(up - down, 2 * L), lean = car.air || car.wet ? eye.tilt : Math.atan2(f(0, -0.8) - f(0, 0.8), 1.6);
  eye.nose = damp(eye.nose, nose, car.air && dish ? 4 : dish ? 22 : 14, dt);
  eye.tilt = damp(eye.tilt, lean, 14, dt);
  eye.dive = damp(eye.dive, clamp((car.gas * 0.6 - (car.braking || 0)) * 0.022, -0.03, 0.02), 7, dt);
  eye.lean = damp(eye.lean, show.bike ? (car.wet || car.air ? 0 : clamp(Math.atan((car.along * car.yaw) / 12) + car.steer * clamp(car.along / 6) * 0.1, -0.72, 0.72)) : car.steer * clamp(car.along / 30) * 0.035, 7, dt);
  show.root.position.set(car.x, car.y + (car.wet ? 0 : 0.14) + sit + (show.bike ? Math.max(-0.02, car.bob * 0.7) : 0), car.z);
  if (show.bike) {
    // it leans into the bend, and the rider keeps looking where it goes
    // and stands up on its back wheel, turning about that wheel's middle
    const up = car.lift * (0.7 + Math.sin(t * 2.3) * 0.03), cu = Math.cos(up), su = Math.sin(up), r = show.r, back = show.wheels[1].turn.position.z, dz = back - (r * su + back * cu);
    show.root.position.x -= s * dz;
    show.root.position.z += c * dz;
    show.root.position.y += r - (r * cu - back * su);
    show.root.rotation.set(eye.nose + up + Math.max(-0.05, car.tip * 0.6), -car.h, -eye.lean - (dish ? eye.tilt * 0.8 : 0), 'YXZ');
    show.body.rotation.set(eye.dive * 1.3, 0, 0);
  } else {
    show.root.rotation.set(eye.nose, -car.h, -eye.tilt, 'YXZ');
    // the body moves on its springs, the wheels stay on the ground
    show.body.position.y = clamp(car.bob, -0.045, 0.14);
    show.body.rotation.set(eye.dive + car.tip * 0.5, 0, eye.lean);
  }
  spin += (car.along / show.r) * dt;
  for (const w of show.wheels) { w.spin.rotation.x = -spin; if (w.front) w.turn.rotation.y = -car.steer * (0.5 - 0.34 * clamp(car.along / 40)); }
  show.ride?.({ film: eye.mode === 2 && at() === 'drive', lean: eye.lean, steer: car.steer, lift: car.lift, dive: eye.dive * -8, fast: (rush = damp(rush, clamp(car.along / 40) * clamp(car.gas + 0.4), 2.5, dt)), bump: clamp(car.bob * 14, -2, 3) });
  show.rear.emissiveIntensity = car.braking > 0.1 ? 3 : 0.5;
}
// the camera that is fixed to the vehicle
const tip = new THREE.Quaternion(), turnBy = new THREE.Euler(0, 0, 0, 'YXZ');
function aboard(dt, k) {
  const m = MOUNT[riding], j = () => (Math.random() - 0.5) * (Math.min(eye.shake, 0.3) * 0.12 + k * k * 0.006);
  eye.h = car.h;
  eye.shake = damp(eye.shake, 0, 5, dt);
  show.root.updateMatrixWorld(true);
  cam.position.set(...m.at).applyMatrix4(show.body.matrixWorld);
  // on a bike the rider looks ahead whatever the bike does, and leans only partly with it
  if (show.bike) cam.quaternion.setFromEuler(turnBy.set(eye.nose + car.lift * 0.3 + car.tip * 0.3 - m.down, -car.h, -eye.lean * 0.7));
  else cam.quaternion.setFromRotationMatrix(show.body.matrixWorld).multiply(tip.setFromEuler(turnBy.set(-m.down, 0, 0)));
  cam.quaternion.multiply(tip.setFromEuler(turnBy.set(j(), j(), j())));
  cam.fov = fov(m, cam.aspect) + 6 * k;
  cam.updateProjectionMatrix();
}
function look(dt) {
  const on = eye.mode === 2 && at() === 'drive', from = !on ? 0.4 : show.bike ? 0.12 : 0.25;
  if (cam.near !== from) (cam.near = from), cam.updateProjectionMatrix();
  if (show.glass) show.glass.opacity = on ? 0.2 : 0.55; // the scooter's screen is looked through
  const v = Math.max(0, car.along), k = clamp(v / 82) + (show.bike ? clamp(v / car.ride.top) * 0.3 : 0), near = show.bike ? 0.72 : 1, m = eye.mode;
  if (at() === 'menu' || at() === 'load') {
    const a = car.h + 2.5 + Math.sin(t * 0.12) * 0.5, side = scr.w > scr.h ? -1.6 : 0, d = (scr.w > scr.h ? 6 : 8) * (show.bike ? (scr.w > scr.h ? 0.72 : 0.95) : 1);
    cam.fov = 45;
    cam.position.set(car.x + Math.sin(a) * d, car.y + 1.5, car.z - Math.cos(a) * d);
    cam.lookAt(car.x + Math.cos(a) * side * -1, car.y + (side ? 0.8 : show.bike ? -0.95 : -0.9), car.z + Math.sin(a) * side * -1);
    cam.updateProjectionMatrix();
    eye.h = car.h;
    return;
  }
  if (m === 2) return void aboard(dt, k);
  const going = v > 4 ? Math.atan2(car.vx, -car.vz) : car.h;
  eye.h = damp(eye.h, roundTo(eye.h, going * 0.4 + roundTo(going, car.h) * 0.6), 5.5 + 3 * k, dt);
  eye.shake = damp(eye.shake, 0, 5, dt);
  const s = Math.sin(eye.h), c = -Math.cos(eye.h), [back, high, aim] = [[(5.6 + k * 1.1) * near, show.bike ? 2.05 : 1.85, 1.05], [(9.5 + k * 1.5) * near, 3.6, 1]][m], j = () => (Math.random() - 0.5) * (eye.shake + k * k * 0.035);
  // with the sea wall or stairs close behind, the camera comes nearer, so that it does not jump up onto the wall
  let far = back;
  if (car.z > 600) for (let q = 0.5; q < back; q += 0.5) if (city.surface(car.x - s * q, car.z - c * q, car.y + 3) > car.y + 1.5 + q * 0.3) { far = Math.max(1.6, q - 0.6); break; }
  eye.far = far < (eye.far ?? back) ? far : damp(eye.far ?? back, far, 3, dt);
  const x = car.x - s * eye.far, z = car.z - c * eye.far, y = Math.max(car.y + high - Math.sin(eye.nose) * back * 0.75, city.surface(x, z, car.y + 3) + 0.9);
  eye.y = Math.abs(eye.y - y) > 8 ? y : damp(eye.y, y, 12, dt);
  const hop = car.bob * 0.55;
  cam.position.set(x + j(), eye.y + hop + j(), z + j());
  cam.lookAt(car.x + s * 14, car.y + aim + Math.sin(eye.nose) * 14 * 0.8, car.z + c * 14);
  cam.fov = (scr.w < scr.h ? 76 : 56) + 26 * k;
  cam.updateProjectionMatrix();
}
const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), SUN).normalize(), upward = new THREE.Vector3().crossVectors(SUN, right), spotAt = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const real = (now - last) / 1000, dt = Math.min(0.1, real);
  if (at() !== 'load') pace(now - last);
  last = now;
  refit();
  if (at() === 'map') return;
  t += dt;
  const on = at() === 'drive';
  trains.update(dt, on ? car : null);
  railView.update(cam.position.x, cam.position.z, t);
  if (on) {
    secs += Math.min(2, real);
    if (now > noteAt) (noteAt = now + 2000), keep('ride');
    const i = game.hands ? game.hands() : read(dt);
    car.braking = i.brake;
    car.update(dt, i);
    traffic.update(dt, car, people.all);
    people.update(dt, car, traffic.cars);
    if (traffic.hit > 2 || car.bump > 3 || trains.hit > 2) {
      const h = Math.max(traffic.hit, car.bump, trains.hit);
      thump(h);
      eye.shake = Math.min(0.5, h * 0.02);
      if (traffic.hit > 2 || trains.hit > 2 || car.bump > 5) chain = 0;
      if (h > 6) navigator.vibrate?.(60);
    }
    if (car.jolt > 0.1) {
      thump(1.5 + car.jolt * 7);
      eye.shake = Math.max(eye.shake, car.jolt * 0.11);
    }
    for (const p of traffic.passed) gap(p.gap, now);
    if (car.wet && (wetFor += dt) > 2.2) { wetFor = 0; go(car.safe.x, car.safe.z, car.safe.h); say(''); }
    else if (car.wet) say('Splash!');
  }
  engine(on ? car : { along: 0, gas: 0, slip: 0 }, dt);
  rumble(on ? trains.loud : 0, trains.bell, t);
  pose(dt);
  look(dt);
  if (now > gapOff) $('gap').classList.remove('on');
  tick(t, car.x, car.z);
  waves(t);
  if (waterOn?.(t, car.x, car.z) && on && t > wetAt && Math.abs(car.along) > 1) (wetAt = t + 0.22), splash(Math.min(1, Math.abs(car.along) / 15));
  blots.start();
  if (!car.air && !car.wet) blots.put(car.x, car.y + 0.17, car.z, car.h, eye.nose, show.bike ? 0.75 : 2.55, show.bike ? 2.1 : 5.1);
  // parked cars: close to, they are drawn like the rest of the traffic; the others are looked up again now and then
  if (now > parkAt || traffic.shift !== shift) {
    shift = traffic.shift;
    parkAt = now + 200;
    lot = parked.near(car.x + Math.sin(car.h) * PARK() * 0.45, car.z - Math.cos(car.h) * PARK() * 0.45, PARK());
    const close = new Set(traffic.still.map(c => c.spot));
    view.park((lot = lot.filter(c => !close.has(c))));
  }
  for (const c of lot) blots.put(c.x, c.y + 0.17, c.z, c.h, c.nose, 2.5, 5);
  view.update([...traffic.cars, ...traffic.still], blots);
  crowd.update(people.all, blots, cam);
  blots.end();
  nearLevel(4);
  nearStation(4);
  nearGarden(3);
  nearPreston(3);
  nearQueens(3);
  world.update(car.x, car.z, 4, Math.sin(car.h) * Math.min(1, car.along / 20), -Math.cos(car.h) * Math.min(1, car.along / 20));
  // the shadows' light follows the car in whole steps of its own dots, so that edges do not crawl
  const step = 150 / sun.shadow.mapSize.x, ahead = on ? 38 : 0;
  spotAt.set(car.x + Math.sin(eye.h) * ahead, car.y, car.z - Math.cos(eye.h) * ahead);
  const a = Math.round(spotAt.dot(right) / step) * step, b = Math.round(spotAt.dot(upward) / step) * step, c = spotAt.dot(SUN);
  // no sun in the tunnel of the bypass
  sun.intensity = damp(sun.intensity, city.bypass?.inside(car.x, car.z, car.y) ? 0.5 : 3.7, 5, dt);
  sun.target.position.set(0, 0, 0).addScaledVector(right, a).addScaledVector(upward, b).addScaledVector(SUN, c);
  sun.position.copy(sun.target.position).addScaledVector(SUN, 220);
  if (now > miniAt) {
    miniAt = now + 50;
    $('wheelie').classList.toggle('on', car.wheelie);
    $('jump').classList.toggle('on', car.armed > 0 || !!car.flight);
    document.body.toggleAttribute('data-skate', city.skate.edge(car.x, car.z) > -5);
    $('mph').textContent = Math.round(Math.abs(car.along) * 2.237);
    if ($('street').textContent !== car.street) $('street').textContent = car.street;
    if (on && lined !== (lined = [car.street, scr.w, scr.h].join())) topRow();
    if (on) drawMini();
    if (on && set.way === 'tilt' && tiltWorks()) {
      const r = tilt.now.roll - tilt.rest.roll;
      $('level').firstElementChild.style.transform = `translateX(${clamp(r / 20, -1, 1) * 59}px)`;
      $('level').classList.toggle('mid', Math.abs(r) < 2.2);
    }
  }
  world.sizes(cam.position.x, cam.position.z);
  if (city.shore) hide(city.shore, world.live.values(), cam.position); // what the sea wall hides is not drawn
  R.render(scene, cam);
}
export const game = (window.game = { car, city, world, traffic, people, crowd, trains, railView, eye, go, cam, R, hands: null, get begun() { return begun; }, get left() { return left; }, get level() { return level; }, get parkDone() { return green === true; }, get shed() { return shed; }, get lawns() { return lawns; }, get field() { return field; } });
// the streets round the start are made before the menu shows
for (let i = 0; i < 400 && world.update(car.x, car.z, 30); i++) if (i % 4 === 0) await wait(0);
nearLevel(4000);
if (before.from) go(car.x, car.z, car.h); // also makes the station or the park that it is in
$('load').firstElementChild.style.width = '100%';
state('menu');
requestAnimationFrame(n => ((last = n), frame(n)));
