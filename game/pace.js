// Chooses how good the picture is, from how long the pictures take. Level 0 is the best; 8 is the plainest.
export class Pace {
  constructor(level) {
    this.level = level;
    this.floor = 0; // not better than this again: it was too much before
    this.easy = 0;
    this.first = null; // where it was when it first ran at 30 a second
    this.held = false; // the phone itself allows only 30 a second, as an iPhone does in Low Power Mode or when it is hot
  }
  // mean: how many ms a picture took, over the last 90. Says whether the level has changed
  next(mean) {
    const was = this.level, thirty = mean > 31 && mean < 36;
    if (this.held && mean < 31) (this.held = false), (this.first = null);
    this.easy = mean < (this.held ? 35 : 18.5) ? this.easy + 1 : 0;
    if (this.easy > 4 && this.level > this.floor) (this.level -= 1), (this.easy = 0);
    else if (mean < (this.held ? 38 : 25)) return false;
    else if (thirty && this.first !== null && this.level >= Math.min(8, this.first + 2)) {
      // two steps plainer and still 30 a second: it is not the picture that is too much, so those steps are given back
      this.held = true;
      this.level = this.first;
    } else if (this.level > 7) return false;
    else {
      if (!thirty) this.first = null;
      else this.first ??= this.level;
      this.level += mean > 45 ? 2 : 1;
      // at 30 a second nothing shows yet that this level was too much
      if (!thirty) this.floor = this.level;
    }
    return this.level !== was;
  }
}
