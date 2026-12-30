// The names on shops, pubs, hotels and other buildings: real ones, from the map. Every letter is a small flat square with a
// picture of that letter, all from one sheet, so that a street full of names is one thing to draw.
import { thin } from './lean.js';
import * as THREE from 'three';
import { col } from './paint.js';

const FACES = ['bold 48px Georgia, "Times New Roman", serif', 'bold 46px Arial, Helvetica, sans-serif', '600 46px "Trebuchet MS", Verdana, sans-serif', 'italic bold 48px Georgia, "Times New Roman", serif'];
const HIGH = 64, WIDE = 2048;
const CREAM = col('#efe6cc'), WHITE = col('#f4f3ee'), GOLD = col('#e2c67e');

export const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

// where each letter is on the sheet, and how wide: x, y, w in dots
export class Letters {
  constructor(names) {
    const used = [...new Set(names.join(''))].filter(c => c !== ' ').sort(), c = document.createElement('canvas'), g = c.getContext('2d');
    this.at = FACES.map(() => new Map());
    let x = 4, y = 0;
    FACES.forEach((f, i) => {
      g.font = f;
      for (const ch of used) {
        const w = g.measureText(ch).width;
        if (x + w + 10 > WIDE) (x = 4), (y += HIGH);
        this.at[i].set(ch, [x, y, w]);
        x += Math.ceil(w) + 10;
      }
      this.at[i].set(' ', [0, 0, g.measureText('n').width * 0.5]);
    });
    c.width = WIDE;
    c.height = this.high = 2 ** Math.ceil(Math.log2(y + HIGH));
    g.fillStyle = '#000';
    g.fillRect(0, 0, WIDE, c.height);
    g.fillStyle = '#fff';
    g.textBaseline = 'alphabetic';
    FACES.forEach((f, i) => { g.font = f; for (const [ch, [x, y]] of this.at[i]) if (ch !== ' ') g.fillText(ch, x, y + 47); });
    const t = thin(new THREE.CanvasTexture(c));
    t.anisotropy = 4;
    this.material = new THREE.MeshLambertMaterial({ vertexColors: true, alphaMap: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    // letters are easier to read than their light would make them, on the shady side of a street
    this.material.onBeforeCompile = s => (s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * .22;\n#include <opaque_fragment>'));
  }
  // how wide a text is in such a face, with capitals as high as big
  wide(text, big, sort) { return ([...text].reduce((s, c) => s + (this.at[sort].get(c)?.[2] || 0), 0) * big) / 34; }
  // text in the middle of a wall: m the middle of it, d along the wall as it is read, n out of the wall, big the height of a
  // capital, room how wide it may be
  // sort: which of the four faces, or one that goes with the name
  write(pen, text, m, d, n, big, room, color, sort) {
    const id = hash(text), face = this.at[sort ?? id % FACES.length], k = big / 34, all = [...text].reduce((s, c) => s + (face.get(c)?.[2] || 0), 0) * k;
    let sx = Math.min(1, room / all), sy = 1;
    if (sx < 0.62) (sy = sx / 0.62); // squeezed a little, then smaller
    let x = (-all * sx) / 2;
    for (const c of text) {
      const l = face.get(c);
      if (!l) continue;
      const w = l[2] * k * sx;
      if (c !== ' ') {
        const e = 3 * k * sx, p = [[x - e, -1], [x + w + e, -1], [x + w + e, 1], [x - e, 1]], u0 = (l[0] - 3) / WIDE, u1 = (l[0] + l[2] + 3) / WIDE, v1 = 1 - l[1] / this.high, v0 = 1 - (l[1] + HIGH) / this.high, V = p.map(([a, s]) => [m[0] + d[0] * a, m[1] + (s < 0 ? -(HIGH - 47) - 17 : 47 - 17) * k * sy, m[2] + d[1] * a]);
        const T = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
        for (const i of [0, 1, 2, 0, 2, 3]) pen.v(...V[i], n[0], 0, n[1], color, 1, ...T[i]);
      }
      x += w;
    }
  }
  color(text) { return [CREAM, WHITE, CREAM, GOLD][(hash(text) >>> 5) % 4]; }
}
