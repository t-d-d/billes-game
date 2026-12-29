// All sound is made here from waves and noise. Nothing is downloaded.
import { clamp } from './tilt.js';
let A = null, out, eng, wind, tyre, train, muted = false;

export function startSound() {
  if (A) return void A.resume?.();
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  A = new C();
  out = A.createGain();
  out.gain.value = muted ? 0 : 0.8;
  out.connect(A.destination);
  const noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const hiss = (type, f, q) => {
    const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain();
    s.buffer = noise;
    s.loop = true;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b).connect(g).connect(out);
    s.start();
    return { b, g, noise };
  };
  wind = hiss('bandpass', 500, 0.6);
  tyre = hiss('bandpass', 1500, 5);
  train = hiss('lowpass', 260, 0.8);
  const g = A.createGain(), low = A.createBiquadFilter();
  low.type = 'lowpass';
  g.gain.value = 0;
  low.connect(g).connect(out);
  const osc = ['sawtooth', 'square', 'triangle'].map((t, i) => {
    const o = A.createOscillator(), v = A.createGain();
    o.type = t;
    v.gain.value = [0.5, 0.25, 0.7][i];
    o.connect(v).connect(low);
    o.start();
    return o;
  });
  eng = { g, low, osc };
}
export const mute = m => { muted = m; if (A) out.gain.value = m ? 0 : 0.8; };
export const quiet = q => { if (A) q ? A.suspend() : A.resume(); };
let gear = 0;
export function engine(car, dt) {
  if (!A || A.state !== 'running') return;
  const v = Math.abs(car.along), t = A.currentTime, LIM = [0, 17, 27, 38, 50, 63, 90];
  while (gear < 5 && v > LIM[gear + 1]) gear++;
  while (gear > 0 && v < LIM[gear] - 2.5) gear--;
  const rev = clamp((v - LIM[gear] * 0.55) / (LIM[gear + 1] - LIM[gear] * 0.55)), hz = 62 + rev * 300 + car.gas * 8 /* a flat six turns fast */;
  if (car.ride?.bike) {
    // the scooter's one cylinder drones at much the same speed; the electric motor sings higher the faster it goes
    const hum = car.ride.electric, on = clamp(v / car.ride.top), f = hum ? 90 + v * 15 : 34 + car.gas * 34 + on * 46;
    (hum ? [1, 1.5, 2] : [1, 0.5, 2]).forEach((m, i) => eng.osc[i].frequency.setTargetAtTime(f * m, t, hum ? 0.05 : 0.12));
    eng.low.frequency.setTargetAtTime(hum ? 500 + v * 18 : 500 + 900 * car.gas + 500 * on, t, 0.08);
    eng.g.gain.setTargetAtTime(hum ? clamp(v / 8) * (0.025 + 0.045 * car.gas) : 0.09 + 0.09 * car.gas, t, 0.08);
  } else {
  [1, 0.5, 2.01].forEach((m, i) => eng.osc[i].frequency.setTargetAtTime(hz * m, t, 0.05));
  eng.low.frequency.setTargetAtTime(420 + 2100 * car.gas * (0.4 + rev) + 900 * rev, t, 0.08);
  eng.g.gain.setTargetAtTime(0.1 + 0.12 * car.gas, t, 0.08);
  }
  wind.g.gain.setTargetAtTime(clamp(v / 75) ** 2 * 0.35, t, 0.2);
  wind.b.frequency.setTargetAtTime(350 + v * 14, t, 0.2);
  tyre.g.gain.setTargetAtTime(car.air ? 0 : car.on === 'shingle' ? clamp(v / 15) * 0.5 : clamp((car.slip - 2.5) / 7) * 0.3, t, 0.05);
  tyre.b.frequency.setTargetAtTime(car.on === 'shingle' ? 700 : 1400 + car.slip * 40, t, 0.05);
}
// a train going by: 0 far away, 1 right beside it. near: how close a level crossing that is shutting is, which rings
let rang = 0;
export function rumble(loud, near = 0, t = 0) {
  if (!A || A.state !== 'running') return;
  train.g.gain.setTargetAtTime(loud * loud * 0.9, A.currentTime, 0.15);
  train.b.frequency.setTargetAtTime(180 + loud * 420, A.currentTime, 0.2);
  if (near > 0.05 && Math.abs(t - rang) > 0.42) (rang = t), beep(Math.round(t / 0.42) % 2 ? 740 : 620, 0.3, near * 0.12);
}
export function thump(hard) {
  if (!A || hard < 1.5) return;
  const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime;
  s.buffer = wind.noise;
  b.type = 'lowpass';
  b.frequency.value = 300 + hard * 40;
  g.gain.setValueAtTime(clamp(hard / 18, 0.1, 1), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  s.connect(b).connect(g).connect(out);
  s.start(t, Math.random());
  s.stop(t + 0.4);
}
// riding through a jet of water
export function splash(hard) {
  if (!A) return;
  const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime;
  s.buffer = wind.noise;
  b.type = 'bandpass', b.frequency.value = 2600, b.Q.value = 0.6;
  g.gain.setValueAtTime(0.12 + 0.2 * hard, t), g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
  s.connect(b).connect(g).connect(out);
  s.start(t, Math.random()), s.stop(t + 0.45);
}
export function beep(f, long = 0.15, loud = 0.25) {
  if (!A) return;
  const o = A.createOscillator(), g = A.createGain(), t = A.currentTime;
  o.frequency.value = f;
  g.gain.setValueAtTime(loud, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + long);
  o.connect(g).connect(out);
  o.start();
  o.stop(t + long);
}
