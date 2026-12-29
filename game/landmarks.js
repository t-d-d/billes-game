// The places everybody knows, made by hand where the map has only an outline. They are always there, however far away.
import * as THREE from 'three';
import { Pen } from './chunks.js';
import { col } from './paint.js';
import { pavilion } from './pavilion.js';
import { estate } from './estate.js';
import { hotels } from './hotels.js';
import { arches } from './arches.js';
import { pier } from './palacepier.js';
import { hoveSights } from './hovedraw.js';

export function landmarks(city, scene) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), P = new Pen(false);
  // a round shape from its outline: [radius, height] from bottom to top
  const turned = (x, y, z, line, color, n = 16) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [r0, h0] = line[i], [r1, h1] = line[i + 1], k = Math.hypot(h1 - h0, r1 - r0) || 1, out = (h1 - h0) / k, up = (r0 - r1) / k;
      for (let a = 0; a < n; a++) {
        const c = Array.isArray(color[0]) ? color[a % color.length] : color, v = (r, h, b) => { const t = (b * 2 * Math.PI) / n; P.v(x + Math.cos(t) * r, y + h, z + Math.sin(t) * r, Math.cos(t) * out, up, Math.sin(t) * out, c); };
        if (r0 > 0.01) v(r0, h0, a), v(r1, h1, a), v(r0, h0, a + 1);
        if (r1 > 0.01) v(r0, h0, a + 1), v(r1, h1, a), v(r1, h1, a + 1);
      }
    }
  };
  const onion = r => [[r * 0.8, 0], [r * 0.85, r * 0.3], [r * 1.05, r * 0.75], [r, r * 1.15], [r * 0.7, r * 1.6], [r * 0.3, r * 1.95], [r * 0.1, r * 2.3], [0, r * 3]];

  city.post(...city.places.i360, 3.6);
  pavilion(city, scene);
  estate(city, scene);
  hotels(city, scene);
  arches(city, scene);
  if (city.places.dome) { // the Brighton Dome, beside the Pavilion's garden
    const [x, z] = city.places.dome, h = city.floor(x, z) + 9;
    turned(x, h, z, [[14, 0], [14, 4], [14.6, 4.4], [13, 8], [9.5, 12], [5, 14.6], [1.5, 15.6], [1.5, 17.5], [0, 19]], [col('#8fa39a'), col('#7d938a')], 28);
  }
  { // The Clock Tower
    const [x, z] = city.places.clock, y = city.floor(x, z), stone = col('#d9c7a8'), red = col('#a8604a');
    P.box(x, y, z, 3.6, 5, 3.6, red);
    P.box(x, y + 5, z, 2.6, 10, 2.6, stone);
    P.box(x, y + 15, z, 3.2, 3, 3.2, col('#f3efe2'));
    turned(x, y + 18, z, [[2, 0], [1.6, 1.6], [0.3, 3], [0.2, 6]], col('#7fa08d'), 10);
    turned(x, y + 24, z, [[0, 0], [0.7, 0.7], [0, 1.4]], col('#f0c23c'), 10);
    city.post(x, z, 1.8);
  }
  const m = P.mesh(mat);
  m.castShadow = m.receiveShadow = true;
  m.updateMatrix();
  scene.add(m);
  const palace = pier(city, scene), hove = hoveSights(city, scene); // the i360, the West Pier and the Bandstand among them
  return (t, x, z) => (hove(t, x, z), palace(t, x, z));
}
