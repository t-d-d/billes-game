// Tilt, thumbs and keys. read() gives the car { steer, gas, brake } whichever is in use.
import { up, angles, drive, steady, clamp } from './tilt.js';
import { turned, sense, hold, place } from './screen.js';

const $ = id => document.getElementById(id);
export const set = { way: 'tilt', feel: 'normal', flipSteer: false };
// for: which steering the saved feel was picked for. After a change to the steering everyone starts from normal again
const FOR = 3;
try {
  const { feel, for: made, ...rest } = JSON.parse(localStorage.getItem('bg-controls') || '{}');
  Object.assign(set, rest, made === FOR && feel ? { feel } : {});
} catch {}
export const save = () => { try { localStorage.setItem('bg-controls', JSON.stringify({ ...set, for: FOR })); } catch {} };

export const tilt = { seen: 0, now: null, rest: { roll: 0 } };
let on = false, last = null;
function reading(e) {
  if (e.beta === null || e.gamma === null) return;
  const t = performance.now(), dt = clamp((t - tilt.seen) / 1000, 0.002, 0.1);
  tilt.seen = t;
  last = [e.beta, e.gamma];
  const over = sense(up(...last), t), a = angles(up(...last, turned()));
  tilt.now = tilt.now && !over ? { ...a, roll: steady(tilt.now.roll, a.roll, dt) } : a;
}
// must be called from a tap: iPhones ask the player first. Says whether tilt may be used
export async function askTilt() {
  if (typeof DeviceOrientationEvent === 'undefined') return false;
  if (DeviceOrientationEvent.requestPermission) {
    try {
      if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') return false;
    } catch { return false; }
  }
  if (!on) addEventListener('deviceorientation', reading);
  on = true;
  return true;
}
// from now on in landscape. How the phone is held is then seen from there
export function landscape() {
  hold(last && up(...last));
  if (last) tilt.now = angles(up(...last, turned()));
}
export const tiltWorks = () => tilt.now && performance.now() - tilt.seen < 1500;
// how it is held now becomes straight on
export const rest = () => { if (tilt.now) tilt.rest = { roll: tilt.now.roll }; };

const K = {};
addEventListener('keydown', e => { K[e.key.toLowerCase()] = 1; if (/^arrow| /i.test(e.key) && document.body.dataset.state === 'drive') e.preventDefault(); });
addEventListener('keyup', e => (K[e.key.toLowerCase()] = 0));
addEventListener('blur', () => { for (const k in K) K[k] = 0; pads.gas = pads.brake = 0; pads.steer = 0; });

const pads = { steer: 0, gas: 0, brake: 0, pop: false, jump: false };
const pop = () => { pads.pop = true; };
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'e' && !e.repeat) pop(); if (e.key.toLowerCase() === 'q' && !e.repeat) pads.jump = true; });
for (const [id, k] of [['go', 'gas'], ['stop', 'brake']]) {
  const b = $(id), f = v => e => { e.preventDefault(); pads[k] = v; b.classList.toggle('on', !!v); if (v) b.setPointerCapture?.(e.pointerId); };
  b.addEventListener('pointerdown', f(1));
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, f(0));
}
{
  // a tap, or the thumb on Go slid over it: then Go stays down all the while
  for (const [id, act] of [['wheelie', pop], ['jump', () => { pads.jump = true; }]]) {
  const w = $(id);
  let over = false;
  w.addEventListener('pointerdown', e => { e.preventDefault(); act(); });
  $('go').addEventListener('pointermove', e => {
    if (!pads.gas) return;
    const r = w.getBoundingClientRect(), now = r.width > 0 && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    if (now && !over) act();
    over = now;
  });
  }
}
{
  const s = $('steer'), knob = $('knob');
  let id = null, from = 0;
  const show = () => (knob.style.transform = `translateX(${pads.steer * 46}px)`);
  s.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; from = place(e)[0]; s.setPointerCapture?.(id); });
  s.addEventListener('pointermove', e => { if (e.pointerId !== id) return; pads.steer = clamp((place(e)[0] - from) / 70, -1, 1); show(); });
  for (const t of ['pointerup', 'pointercancel']) s.addEventListener(t, e => { if (e.pointerId === id) { id = null; pads.steer = 0; show(); } });
}
let key = 0;
export function read(dt) {
  const want = (K.arrowright || K.d ? 1 : 0) - (K.arrowleft || K.a ? 1 : 0);
  key += clamp(want - key, -4 * dt, 4 * dt);
  const o = { steer: key, gas: K.arrowup || K.w ? 1 : 0, brake: K.arrowdown || K.s || K[' '] ? 1 : 0 };
  // the pedals are always under the thumbs; what steers is the player's choice
  const turn = set.way === 'tilt' ? (tiltWorks() ? drive(tilt.now, tilt.rest, set).steer : 0) : pads.steer * Math.abs(pads.steer) ** 0.4;
  if (!want) o.steer = clamp(o.steer + turn, -1, 1);
  o.gas = Math.max(o.gas, pads.gas);
  o.brake = Math.max(o.brake, pads.brake);
  o.jump = pads.jump;
  pads.jump = false;
  o.wheelie = pads.pop;
  pads.pop = false;
  return o;
}
