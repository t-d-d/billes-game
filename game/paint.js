// Small helpers for colour, chance and pictures painted by the game.
import * as THREE from 'three';

export const col = h => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
export const cols = (...a) => a.map(col);
// the same number always gives the same choice out of n
export const mix = (h, n) => { h = Math.imul(h ^ (h >>> 15), 2654435761); h ^= h >>> 13; return ((h = Math.imul(h, 1597334677)) >>> 0) % n; };
export function paint(w, h, f, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
