// Where the last ride was and how it ended, kept on the phone. If the page is closed or opened again by the phone in the middle of a ride, the
// player goes on from the same place, and the menu says how the ride ended, so that a picture of the menu tells what went wrong.
const KEY = 'bg-run', HOUR = 3600e3;
// what the last note says: where to go on from, and whether the ride was cut off. now and the note's own time are in ms
export function readLast(text, now) {
  let n = null;
  try { n = JSON.parse(text); } catch {}
  if (!n || ![n.x, n.z, n.h, n.at].every(Number.isFinite)) return { from: null, cut: '' };
  const age = now - n.at, cut = n.how === 'ride' || n.how === 'lost';
  // cut off in its first seconds: that place may be what the phone cannot take, so not there again
  // cut off, or opened again within half an hour: go on there. A new game on another day starts at the seafront
  const from = !(cut && n.secs < 15) && age < (cut ? 12 : 0.5) * HOUR ? n : null;
  const mins = Math.round((n.secs || 0) / 60), why = n.how === 'lost' ? 'the phone took the picture away' : 'the phone closed the game';
  return { from, cut: cut ? `Last ride: ${why} after ${mins < 1 ? 'less than a minute' : mins === 1 ? '1 minute' : mins + ' minutes'}, in version ${n.v}${n.mb ? `, using ${n.mb} MB` : ''}` : n.said || '' };
}
// how: 'ride' while driving, 'away' when the player stopped or left. A note that still says 'ride' when the game opens was never finished
export const note = (store, n) => store(KEY, JSON.stringify({ ...n, x: +n.x.toFixed(1), z: +n.z.toFixed(1), h: +n.h.toFixed(3), secs: Math.round(n.secs) }));
export const last = store => readLast(store(KEY), Date.now());
