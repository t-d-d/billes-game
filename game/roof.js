// The camera fixed to the vehicle: a wide one on the roof of the car, one on the rider's chest on the bikes. The car stands
// still in the picture and the world moves, as in a film from a camera that is stuck on. Numbers only
import { clamp } from './tilt.js';

// Where each door mirror ends, from the middle of the car. The game lets the car go by others at 0.92 m and by walls at
// 1 m, so what the player sees of its width is right to within 4 cm for both
export const MIRROR = { x: 0.96, y: 0.985, z: -0.53, in: 0.77 };
// at: where the camera is (y up, z back). down: how far it looks down. mark: the outermost thing to keep in view, and keep:
// how far out that is in the picture, 0 the middle and 1 the edge. Between the thumb buttons, which begin at 0.58
export const MOUNT = {
  car: { at: [0, 1.62, 0.26], down: 0.3, mark: MIRROR, keep: 0.55 },
  scooter: { at: [0, 1.5, -0.06], down: 0.27, mark: { x: 0.48, y: 1.26, z: -0.6 }, keep: 0.5 },
  dirt: { at: [0, 1.5, 0.1], down: 0.3, mark: { x: 0.41, y: 1.2, z: -0.25 }, keep: 0.5 },
};
// how much the camera sees from top to bottom, in degrees, so that the mark is where it should be on any shape of screen
export function fov(m, aspect) {
  const [x, y] = [m.mark.x - m.at[0], m.mark.y - m.at[1]], z = m.at[2] - m.mark.z, deep = z * Math.cos(m.down) - y * Math.sin(m.down);
  return clamp((Math.atan(x / (deep * m.keep * aspect)) * 360) / Math.PI, 60, 100);
}
// where a place on the vehicle is in the picture: across and up, each from -1 to 1
export function spot(m, aspect, p, wide = fov(m, aspect)) {
  const y = p.y - m.at[1], z = m.at[2] - p.z, c = Math.cos(m.down), s = Math.sin(m.down), t = Math.tan((wide * Math.PI) / 360), deep = z * c - y * s;
  return [(p.x - m.at[0]) / (deep * t * aspect), (y * c + z * s) / (deep * t)];
}
