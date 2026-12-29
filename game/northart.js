// The few things on North Road, Queen's Road and Trafalgar Street that no other street has. frontage.js calls these with the wall they belong to:
// P(along, out, up) gives a point.
import { col } from './paint.js';
import { turned } from './kemptownart.js';

const PLASTER = col('#cfcbbd'), OLIVE = col('#7f8478'), LEAD = col('#8a8d90'), DARK = col('#2b2d30'), SAND = col('#d8c79a');
export const NORTHROADART = {
  // a corner turret with eight sides, open under its roof like a small bandstand: how far along
  turret(p, f, up = 0, r = 1.15) {
    const t = f * p.l, y = p.top + up, o = 0.1;
    turned(p, t, o, 8, [[r, y - 2.6], [r, y - 0.2]], PLASTER), turned(p, t, o, 8, [[r * 0.8, y - 0.2], [r * 0.8, y + 0.7]], DARK);
    for (let k = 0; k < 8; k++) { const a = (k * 6.2832) / 8; turned(p, t + Math.cos(a) * r * 0.92, o + Math.sin(a) * r * 0.92, 4, [[0.1, y - 0.2], [0.1, y + 0.7]], OLIVE); }
    turned(p, t, o, 8, [[r * 1.2, y + 0.65], [r * 1.25, y + 0.85], [r * 0.85, y + 1.15], [r * 0.5, y + 1.55], [0.1, y + 1.75]], LEAD), turned(p, t, o, 4, [[0.05, y + 1.7], [0.05, y + 2.7]], DARK);
  },
  // two pale balls on the corners of a roof
  orbs(p) { for (const f of [0.08, 0.92]) turned(p, f * p.l, 0, 8, [[0.09, p.top - 0.3], [0.09, p.top + 0.2], [0.26, p.top + 0.35], [0.32, p.top + 0.58], [0.24, p.top + 0.82], [0.02, p.top + 0.92]], SAND); },
};
