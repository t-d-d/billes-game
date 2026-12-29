// What the sea wall hides. From the lower promenade the wall stands close and high, so that streets, gardens and most houses behind it cannot
// be seen: those squares of the map are then not drawn. A thing is left out only if its highest point is below the line of sight over the wall
// from every side. The sun stands over the sea, so nothing up there throws a shadow down here.
import * as THREE from 'three';
import { edges, hidden } from './hidden.js';

const box = new THREE.Box3();
// groups: the squares of the map that are there now
export function hide(shore, groups, eye) {
  const near = shore.list ??= edges(shore), { x, y, z } = eye;
  // only close to a wall that is higher than the eye is there anything to gain
  const low = z > 700 && near.some(([ax, az, bx, bz, top]) => { const wx = bx - ax, wz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * wx + (z - az) * wz) / (wx * wx + wz * wz))); return top > y + 0.5 && Math.hypot(x - ax - wx * t, z - az - wz * t) < 120; });
  let measured = 0;
  for (const g of groups) {
    const u = g.userData;
    if (!low && !u.some) continue;
    // measuring a square takes a moment, so it is one in each frame; until then it is drawn
    if (low && !u.edge && measured++) continue;
    let most = -Infinity;
    if (low) {
      if (!u.edge) {
        const all = new THREE.Box3();
        g.updateMatrixWorld(true);
        for (const o of g.children) box.setFromObject(o), (o.userData.high = box.isEmpty() ? Infinity : box.max.y), all.union(box);
        const { min: a, max: b } = all, X = (a.x + b.x) / 2, Z = (a.z + b.z) / 2;
        u.edge = [[a.x, a.z], [X, a.z], [b.x, a.z], [a.x, Z], [b.x, Z], [a.x, b.z], [X, b.z], [b.x, b.z]];
      }
      most = Infinity;
      for (const [px, pz] of u.edge) if ((most = Math.min(most, hidden(near, x, y, z, px, pz))) === -Infinity) break;
    }
    u.some = false;
    for (const o of g.children) {
      const gone = o.userData.high < most;
      if (gone) (o.userData.gone ||= o.visible), (o.visible = false), (u.some = true);
      else if (o.userData.gone) (o.visible = true), (o.userData.gone = false);
    }
  }
}
