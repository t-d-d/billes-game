// Keeps the picture in landscape however the phone turns the page. No page or sensors in here, so that it can be tested.
// Angles are 0, 90, 180 or 270, clockwise, against the phone's own top. os: how far the phone has turned the page.
// pic: how far the picture is turned, which is what the player sees. The page has to be turned by the difference
export const between = (pic, os) => (pic - os + 360) % 360;

// how much the picture's top points up, from which way is up on the phone (see up() in tilt.js, with no turn)
const top = (u, pic) => (pic === 90 ? u.x : pic === 270 ? -u.x : pic === 180 ? -u.y : u.y);

// The way to start: as the phone has it if that is landscape already, or else by gravity.
// first: 90, or 0 for a tablet that is landscape by nature
export const begin = (os, u, first = 90) => (os % 180 === first ? os : u && top(u, first) < -0.2 ? first + 180 : first);

// It turns over only when it has been clearly upside down for a moment, so never from steering
export class Upright {
  pic = 90;
  since = 0;
  see(u, now) {
    if (top(u, this.pic) > -0.35) this.since = 0;
    else if (!this.since) this.since = now;
    else if (now - this.since > 400) {
      this.pic = (this.pic + 180) % 360;
      this.since = 0;
      return true;
    }
    return false;
  }
}

// from a place on the page to that place in the picture, and the CSS that puts the picture there. w, h: the page's size
export const spot = (rel, x, y, w, h) => (rel === 90 ? [y, w - x] : rel === 270 ? [h - y, x] : rel === 180 ? [w - x, h - y] : [x, y]);
export const css = (rel, w, h) => (rel === 90 ? `translate(${w}px,0) rotate(90deg)` : rel === 270 ? `translate(0,${h}px) rotate(-90deg)` : rel === 180 ? `translate(${w}px,${h}px) rotate(180deg)` : 'none');
