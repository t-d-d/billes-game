// The picture's size and which way round it is. The menu fits the page until the first drive; from then on, on a phone,
// everything stays in landscape. iPhones take no notice when a page asks for that, so the game turns itself on the page
import { between, begin, Upright, spot, css } from './turn.js';

const stage = document.getElementById('stage'), up = new Upright();
export const scr = { w: innerWidth, h: innerHeight, rel: 0, held: false };
const os = () => (typeof window.orientation === 'number' ? (window.orientation + 360) % 360 : (screen.orientation?.angle ?? 0));
// how far the picture is turned on the phone
export const turned = () => (scr.held ? up.pic : os());
export function hold(u) {
  if (scr.held) return;
  const o = os(), wide = innerWidth > innerHeight;
  // only some tablets are landscape by nature, and no iPhone or iPad
  up.pic = begin(o, u, !('standalone' in navigator) && wide === (o % 180 === 0) ? 0 : 90);
  scr.held = true;
}
// gravity says which way round. Without it, go by the phone
let felt = -1e9;
export const sense = (u, now) => ((felt = now), scr.held && up.see(u, now));
// The edges to keep clear of differ with how the page is turned. The widest seen are kept, so that no button moves
const edge = { top: 0, right: 0, bottom: 0, left: 0 };
function edges() {
  if ([scr.rel, innerWidth, innerHeight, scr.held].join() !== was || between(up.pic, os()) !== scr.rel) return;
  const s = getComputedStyle(document.body);
  for (const k in edge) stage.style.setProperty('--' + k, (edge[k] = Math.max(edge[k], parseFloat(s.getPropertyValue('--' + k)) || 0)) + 'px');
}
let was = '', later = 0;
// says whether anything changed. Asked at every picture, as an iPhone can tell the new size late
export function fit() {
  const o = os(), w = innerWidth, h = innerHeight;
  if (scr.held && performance.now() - felt > 1500 && o % 180 === up.pic % 180) up.pic = o;
  const rel = scr.held ? between(up.pic, o) : 0, now = [rel, w, h, scr.held].join();
  if (now === was) return false;
  was = now;
  scr.rel = rel;
  scr.w = scr.held ? Math.max(w, h) : w;
  scr.h = scr.held ? Math.min(w, h) : h;
  Object.assign(stage.style, { width: scr.w + 'px', height: scr.h + 'px', transform: css(rel, w, h) });
  stage.style.setProperty('--w', scr.w + 'px');
  document.body.dataset.rel = rel;
  // read only once the phone has finished turning: halfway, they belong to other sides
  clearTimeout(later);
  if (scr.held) later = setTimeout(edges, 700);
  document.body.classList.toggle('tall', scr.w <= scr.h);
  document.body.classList.toggle('low', scr.w > scr.h && scr.w <= 940);
  document.body.classList.toggle('slim', scr.w <= 370);
  return true;
}
export const place = e => spot(scr.rel, e.clientX, e.clientY, innerWidth, innerHeight);
