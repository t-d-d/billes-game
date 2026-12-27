// What a tilted phone means. No page or sensors in here, so that it can be tested.
const D = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Which way is up, as seen by the player: x to the right of the screen, y to its top, z out of it.
// beta and gamma are what the browser gives, turn is how far the picture is turned on the phone (0, 90, 180, 270).
// Compass direction plays no part, so it does not matter which way the player faces.
export function up(beta, gamma, turn = 0) {
  const b = beta * D,
    g = gamma * D,
    x = -Math.cos(b) * Math.sin(g),
    y = Math.sin(b),
    z = Math.cos(b) * Math.cos(g),
    c = Math.round(Math.cos(turn * D)),
    s = Math.round(Math.sin(turn * D));
  return { x: x * c - y * s, y: x * s + y * c, z };
}

// roll: degrees to the right, like a steering wheel. pitch: 0 lying flat, 90 standing up, so leaning it away from you makes it smaller
export function angles(u) {
  return { roll: Math.asin(clamp(-u.x, -1, 1)) / D, pitch: Math.atan2(u.y, u.z) / D, sure: Math.hypot(u.y, u.z) > 0.35 };
}

const past = (x, dead, full) => Math.sign(x) * clamp((Math.abs(x) - dead) / (full - dead));
// degrees of tilt for full lock
export const FEEL = { gentle: 28, normal: 19, sharp: 12 };

// Tilt only steers. Straight on is really level, by gravity, unless the player has said otherwise: then rest is how the
// phone was held at that moment. A thumb on a pedal pulls a phone over by a degree or two, so that much does nothing
export function drive(a, rest, { feel = 'normal', flipSteer = false } = {}) {
  const s = past(a.roll - clamp(rest.roll, -40, 40), 2.2, FEEL[feel] ?? FEEL.normal);
  return { steer: (flipSteer ? -1 : 1) * Math.sign(s) * Math.abs(s) ** 1.15 };
}

// Takes the shake out of the hand: small wobbles are slowed down a lot, a real turn of the phone hardly at all
export const steady = (was, now, dt) => was + (now - was) * (1 - Math.exp(-dt / (0.03 + 0.09 / (1 + (now - was) ** 2 / 6))));
