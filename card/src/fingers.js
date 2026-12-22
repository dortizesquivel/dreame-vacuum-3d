// Fingers on the map, as on a street map: it sticks to them. One finger moves it, where there is no page to scroll; two
// move it, pinch it and turn it; and where one finger already moves it, two that go the same way turn and tilt it.
const SLOP = 6;                       // px a finger moves before it is more than a tap
const PAIR = 10;                      // px two fingers move before what they do is told
const TWIST = (8 * Math.PI) / 180;    // turned less than this, two fingers are only pinching

const apart = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const angle = ([a, b]) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const short = (d) => Math.atan2(Math.sin(d), Math.cos(d));

/** The middle of one or two points. */
export const middle = (p) => (p.length > 1 ? [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2] : p[0]);

/** Whether two fingers went from `a` to `b` side by side: both moved, about as far and the same way. */
export function together(a, b) {
  const [u, v] = [0, 1].map((i) => [b[i][0] - a[i][0], b[i][1] - a[i][1]]);
  const [m, n] = [Math.hypot(...u), Math.hypot(...v)];
  return Math.min(m, n) > 0.4 * Math.max(m, n) && u[0] * v[0] + u[1] * v[1] > 0.7 * m * n;
}

export class Fingers {
  /**
   * el: what they touch. on: {
   *   one() → whether one finger moves the map now (else it is the page's, or it draws), full() → whether two can tilt it,
   *   pair(): a second finger came, so it isn't a tap; start(), end(): they move the map from here, to here;
   *   move(from, to, twist): what was at the points `from` (client px, one or two) is at `to` now, turned `twist` radians;
   *   tilt(dx, dy): two fingers went that far together }
   */
  constructor(el, on) {
    this.el = el;
    this.on = on;
    this.at = new Map();   // pointer id → where that finger is
    this.moving = false;   // they are moving the map
    this._begin();
    this._down = (e) => {
      if (e.pointerType !== 'touch') return;
      this.at.set(e.pointerId, [e.clientX, e.clientY]);
      this._begin();
      if (this.at.size > 1) on.pair();
    };
    this._move = (e) => { if (this.at.has(e.pointerId)) this.at.set(e.pointerId, [e.clientX, e.clientY]); };
    this._up = (e) => {   // a pointercancel too: the page took the finger to scroll
      if (!this.at.has(e.pointerId)) return;
      this._move(e);
      if (e.type === 'pointerup') this.step();   // the last bit
      this.at.delete(e.pointerId);
      this._begin();
      if (!this.at.size && this.moving) {
        this.moving = false;
        on.end();
      }
    };
    // Two fingers are the map's even where one scrolls the page.
    this._keep = (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); };
    el.addEventListener('pointerdown', this._down);
    el.addEventListener('pointermove', this._move);
    el.addEventListener('pointerup', this._up);
    el.addEventListener('pointercancel', this._up);
    el.addEventListener('touchstart', this._keep, { passive: false });
    el.addEventListener('touchmove', this._keep, { passive: false });
  }

  /** Another number of fingers: what they do is told again from where they are. */
  _begin() {
    this.last = this._points();
    this.does = null;
    this.twist = 0;
    this.twisting = false;
  }

  _points() {
    return [...this.at.values()].slice(0, 2).map((p) => [...p]);
  }

  /** Once a frame: what the fingers did since the last one, both together; whether the map moved. */
  step() {
    const now = this._points(), { last, on } = this;
    if (!now.length || now.length !== last.length) return false;
    if (!this.does) {
      const far = Math.max(...now.map((p, i) => Math.hypot(p[0] - last[i][0], p[1] - last[i][1])));
      if (far <= (now.length > 1 ? PAIR : SLOP) || (now.length === 1 && !on.one())) return false;
      this.does = now.length > 1 && on.full() && together(last, now) ? 'tilt' : 'move';
      this.last = now;   // from here, so it doesn't jump by what it took to tell
      if (!this.moving) {
        this.moving = true;
        on.start();
      }
      return true;
    }
    if (now.every((p, i) => p[0] === last[i][0] && p[1] === last[i][1])) return false;
    this.last = now;
    if (this.does === 'tilt') {
      const [a, b] = [middle(last), middle(now)];
      on.tilt(b[0] - a[0], b[1] - a[1]);
      return true;
    }
    let twist = 0;
    if (now.length > 1) {
      twist = short(angle(now) - angle(last));
      this.twist += twist;
      if (!this.twisting) {
        this.twisting = Math.abs(this.twist) > TWIST;
        twist = 0;
      }
    }
    on.move(last, now, twist);
    return true;
  }

  dispose() {
    const { el } = this;
    el.removeEventListener('pointerdown', this._down);
    el.removeEventListener('pointermove', this._move);
    el.removeEventListener('pointerup', this._up);
    el.removeEventListener('pointercancel', this._up);
    el.removeEventListener('touchstart', this._keep);
    el.removeEventListener('touchmove', this._keep);
  }
}

/** How much nearer the map comes as two fingers go from `from` to `to`: 0.5 is half as far. */
export const pinch = (from, to) => (from.length > 1 ? apart(from) / Math.max(1, apart(to)) : 1);
