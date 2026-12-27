// Tilt, thumbs and keys. read() gives the car { steer, gas, brake } whichever is in use.
import { up, angles, drive, clamp } from './tilt.js';

const $ = id => document.getElementById(id);
export const set = { way: 'tilt', feel: 'normal', flipSteer: false, flipGo: false };
try { Object.assign(set, JSON.parse(localStorage.getItem('bg-controls') || '{}')); } catch {}
export const save = () => { try { localStorage.setItem('bg-controls', JSON.stringify(set)); } catch {} };

export const tilt = { seen: 0, now: null, rest: { roll: 0, pitch: 40 } };
const turned = () => (typeof window.orientation === 'number' ? (window.orientation + 360) % 360 : (screen.orientation?.angle ?? 0));
let on = false;
function reading(e) {
  if (e.beta === null || e.gamma === null) return;
  tilt.seen = performance.now();
  const a = angles(up(e.beta, e.gamma, turned()));
  // a little smoothing, against a shaking hand
  tilt.now = tilt.now ? { roll: tilt.now.roll + (a.roll - tilt.now.roll) * 0.45, pitch: Math.abs(a.pitch - tilt.now.pitch) > 90 ? a.pitch : tilt.now.pitch + (a.pitch - tilt.now.pitch) * 0.45, sure: a.sure } : a;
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
export const tiltWorks = () => tilt.now && performance.now() - tilt.seen < 1500;
export const rest = () => { if (tilt.now) tilt.rest = { roll: tilt.now.roll, pitch: tilt.now.pitch }; };

const K = {};
addEventListener('keydown', e => { K[e.key.toLowerCase()] = 1; if (/^arrow| /i.test(e.key) && document.body.dataset.state === 'drive') e.preventDefault(); });
addEventListener('keyup', e => (K[e.key.toLowerCase()] = 0));
addEventListener('blur', () => { for (const k in K) K[k] = 0; pads.gas = pads.brake = 0; pads.steer = 0; });

const pads = { steer: 0, gas: 0, brake: 0 };
for (const [id, k] of [['go', 'gas'], ['stop', 'brake']]) {
  const b = $(id), f = v => e => { e.preventDefault(); pads[k] = v; b.classList.toggle('on', !!v); if (v) b.setPointerCapture?.(e.pointerId); };
  b.addEventListener('pointerdown', f(1));
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, f(0));
}
{
  const s = $('steer'), knob = $('knob');
  let id = null, from = 0;
  const show = () => (knob.style.transform = `translateX(${pads.steer * 46}px)`);
  s.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; from = e.clientX; s.setPointerCapture?.(id); });
  s.addEventListener('pointermove', e => { if (e.pointerId !== id) return; pads.steer = clamp((e.clientX - from) / 60, -1, 1); show(); });
  for (const t of ['pointerup', 'pointercancel']) s.addEventListener(t, e => { if (e.pointerId === id) { id = null; pads.steer = 0; show(); } });
}
let key = 0;
export function read(dt) {
  const want = (K.arrowright || K.d ? 1 : 0) - (K.arrowleft || K.a ? 1 : 0);
  key += clamp(want - key, -4 * dt, 4 * dt);
  const o = { steer: key, gas: K.arrowup || K.w ? 1 : 0, brake: K.arrowdown || K.s || K[' '] ? 1 : 0 };
  const more = set.way === 'tilt' && tiltWorks() ? drive(tilt.now, tilt.rest, set) : set.way === 'touch' ? pads : null;
  if (more) {
    if (!want) o.steer = clamp(o.steer + more.steer, -1, 1);
    o.gas = Math.max(o.gas, more.gas);
    o.brake = Math.max(o.brake, more.brake);
  }
  return o;
}
