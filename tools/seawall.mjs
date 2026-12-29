// Measures how high the ground is above and below each wall of the seafront, from the map that is there, and writes game/seawalllevels.js:
//     node tools/seawall.mjs
// Run it after every tools/build.py. raw/land.parquet's beaches (tools/seawall.py writes them to raw/beach.json) say how wide the lower promenade is.
import { readFileSync as read, writeFileSync as write } from 'node:fs';
import { City, unpack } from '../game/city.js';
import { WALLS, pieces } from '../game/seawalldata.js';

const load = f => unpack(new Blob([read(new URL('../data/' + f, import.meta.url))])), C = new City(await load('city.bin'), await load('railway.bin')), beach = JSON.parse(read(new URL('../raw/beach.json', import.meta.url)));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), out = {};
const even = (l, s, r) => l.map((_, i) => { let t = 0, w = 0; for (let j = 0; j < l.length; j++) { const d = Math.abs(s[j] - s[i]); if (d < r) (t += l[j] * (1 - d / r)), (w += 1 - d / r); } return t / w; });
for (const [name, def] of Object.entries(WALLS)) {
  const p = pieces(def.line), s = p.map(q => q[2]), n = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  const g = (i, d) => C.ground0(p[i][0] + n[i][0] * d, p[i][1] + n[i][1] * d), road = (i, d) => { const q = C.road(p[i][0] + n[i][0] * d, p[i][1] + n[i][1] * d); return !!q && q.d < 0; };
  const find = (i, way, from, to) => { for (let d = from; d <= to; d++) if (road(i, d * way)) return d; return null; };
  let up = p.map((q, i) => { const r = find(i, 1, 3, 20) ?? 12; return q[3] ?? [r, r + 1, r + 2].map(d => g(i, d)).reduce((a, b) => a + b) / 3; });
  up = even(up, s, 20).map((v, i) => p[i][3] ?? v);
  let low = p.map((_, i) => { if (def.drop) return up[i] - def.drop; const r = find(i, -1, 4, 28); return r ? g(i, -r - 1) : name === 'kings' ? clamp(g(i, -24), 6.2, 6.9) : g(i, -18); });
  low = even(low, s, 24);
  const long = s.at(-1);
  if (name === 'kings') p.forEach(([x], i) => { // the lower promenade ends in a slope at each end
    if (x < 112) low[i] += (up[i] - low[i]) * clamp((112 - x) / 34, 0, 1);
    if (x > 1205) low[i] += (up[i] - low[i]) * clamp((x - 1205) / 40, 0, 1);
  });
  const fade = i => (def.ends ? clamp(1 - Math.min(s[i], long - s[i]) / (def.drop && def.drop < 1.4 ? 5 : 18), 0, 1) : 0);
  if (def.ends) p.forEach((_, i) => { const k = fade(i), y = C.ground0(p[i][0], p[i][1]); up[i] += (y - up[i]) * k; low[i] += (y - low[i]) * k; });
  const near = (i, way, y, max) => { for (let d = 2; d < max; d++) if (Math.abs(g(i, d * way) - y) < 0.35) return d; return max; };
  // how far the beach is from the wall
  const edge = p.map(([x, z], i) => { if (def.drop) return 0; if (name !== 'kings') return -1; let best = 70; for (const ring of beach) for (let k = 0; k + 1 < ring.length; k++) { const [a, b] = ring[k], [c, d] = ring[k + 1], ux = -n[i][0], uz = -n[i][1], vx = c - a, vz = d - b, D = ux * vz - uz * vx; if (Math.abs(D) < 1e-9) continue; const t = ((a - x) * vz - (b - z) * vx) / D, q = ((a - x) * uz - (b - z) * ux) / D; if (t > 2 && q >= 0 && q <= 1) best = Math.min(best, t); } return best; });
  // never as far as another wall's
  const other = (i, way) => { let m = 40; for (const [o, e] of Object.entries(WALLS)) if (o !== name) for (const q of pieces(e.line)) { const x = q[0] - p[i][0], z = q[1] - p[i][1]; if ((x * n[i][0] + z * n[i][1]) * way > 0) m = Math.min(m, Math.hypot(x, z) / 2 - 9); } return Math.max(1, m); };
  const du = even(p.map((_, i) => Math.min(near(i, 1, up[i], 26), other(i, 1))), s, 10), dl = even(p.map((_, i) => Math.min(def.drop ? 2 : Math.max(name === 'kings' ? Math.min(edge[i], 44) : 0, near(i, -1, low[i], 26)), other(i, -1))), s, 10);
  for (const l of [du, dl]) l.forEach((v, i) => (l[i] = v * (1 - fade(i))));
  out[name] = [up, low, du, dl, edge].map(l => l.map(v => Math.round(v * 100)));
  console.log(name, Math.round(long), 'm; up', Math.min(...up).toFixed(1), Math.max(...up).toFixed(1), 'low', Math.min(...low).toFixed(1), Math.max(...low).toFixed(1), 'high', Math.max(...up.map((v, i) => v - low[i])).toFixed(1), 'du', Math.max(...du).toFixed(0), 'dl', Math.max(...dl).toFixed(0));
}
write(new URL('../game/seawalllevels.js', import.meta.url), '// Made by tools/seawall.mjs: for each piece of each wall, in centimetres: the ground above, the ground below, how far each of them is level, and how far away the beach begins\nexport const LEVELS = ' + JSON.stringify(out) + ';\n');
