// The robot's live camera in a corner of the map, for robots on Valetudo (docs/VALETUDO.md).
//
// Home Assistant relays the robot's stream (MPEG-TS with MPEG-1 video) at /api/dreame_vacuum_3d/camera/<vacuum>, behind
// its login: the card asks for a signed path (good for 30 s to start the request) and jsmpeg decodes it into a canvas.
// It streams only while the panel is open, the card is on screen and the page is visible: the robot's camera process
// stops a few minutes after the last viewer leaves.
import { FetchSource, Player } from 'jsmpeg';

const DOMAIN = 'dreame_vacuum_3d';
const RETRY_FIRST = 3;   // s before trying again after the stream ended or failed; doubles up to RETRY_MAX
const RETRY_MAX = 30;

/** What went wrong, from the relay's HTTP status: a key of the card's strings. */
export function cameraError(error) {
  const status = Number(/HTTP (\d+)/.exec(String(error?.message ?? error ?? ''))?.[1]);
  if (status === 403) return 'cameraOff';         // the integration's camera option is off
  if (status === 502) return 'cameraNoStream';    // Valetudo's camera streaming is off, or the robot didn't answer
  if (status === 404) return 'cameraNotValetudo';
  return 'cameraLost';
}

export class LiveCamera {
  /**
   * @param {HTMLElement} host where the panel goes (the card's viewport)
   * @param {object} opts
   * @param {() => any} opts.hass the current Home Assistant object
   * @param {() => string} opts.entity the vacuum's entity id
   * @param {(key: string) => string} opts.t the card's strings
   * @param {(open: boolean) => void} [opts.onToggle] told when the panel opens or closes
   * @param {(url: string, options: object) => {destroy(): void}} [opts.createPlayer] for tests
   */
  constructor(host, { hass, entity, t, onToggle, createPlayer }) {
    this._hass = hass;
    this._entity = entity;
    this._t = t;
    this._onToggle = onToggle ?? (() => {});
    this._createPlayer = createPlayer ?? ((url, options) => new Player(url, { source: FetchSource, ...options }));
    this.open = false;
    this.expanded = false;
    this._onScreen = true;
    this._player = null;
    this._timer = 0;
    this._retry = RETRY_FIRST;
    this._run = 0;   // bumped on every start and stop: a late answer from an older run is ignored

    const el = document.createElement('div');
    el.className = 'cam';
    el.hidden = true;
    el.innerHTML = `
      <canvas width="640" height="480"></canvas>
      <div class="cam-msg" role="status"></div>
      <div class="cam-bar">
        <span class="cam-live"></span>
        <button type="button" data-cam="expand"></button>
        <button type="button" data-cam="close"></button>
      </div>`;
    host.append(el);
    this.el = el;
    this._canvas = el.querySelector('canvas');
    this._msg = el.querySelector('.cam-msg');
    this._live = el.querySelector('.cam-live');
    el.querySelector('[data-cam="close"]').addEventListener('click', () => this.toggle(false));
    el.querySelector('[data-cam="expand"]').addEventListener('click', () => this.setExpanded(!this.expanded));
    this._canvas.addEventListener('dblclick', () => this.setExpanded(!this.expanded));
    this._onVisibility = () => this._update();
    document.addEventListener('visibilitychange', this._onVisibility);
    this.render();
  }

  /** Open or close the panel (no argument: the other way round). */
  toggle(open = !this.open) {
    if (open === this.open) return;
    this.open = open;
    if (!open) this.expanded = false;
    this._retry = RETRY_FIRST;
    this._onToggle(open);
    this._update();
  }

  setExpanded(expanded) {
    this.expanded = expanded;
    this.render();
  }

  /** Whether the card is on screen (its IntersectionObserver). */
  setOnScreen(onScreen) {
    this._onScreen = onScreen;
    this._update();
  }

  /** The robot changed (another entity): start again with it. */
  restart() {
    this._stop();
    this._update();
  }

  dispose() {
    this._stop();
    document.removeEventListener('visibilitychange', this._onVisibility);
    this.el.remove();
  }

  /** The panel's words in the card's language, and its look. */
  render() {
    this.el.hidden = !this.open;
    this.el.dataset.expanded = String(this.expanded);
    this._live.textContent = this._t('cameraLive');
    const expand = this.el.querySelector('[data-cam="expand"]');
    expand.textContent = this.expanded ? '⤡' : '⤢';
    expand.setAttribute('aria-label', this._t(this.expanded ? 'cameraShrink' : 'cameraExpand'));
    const close = this.el.querySelector('[data-cam="close"]');
    close.textContent = '✕';
    close.setAttribute('aria-label', this._t('close'));
    this._canvas.setAttribute('aria-label', this._t('camera'));
  }

  get streaming() { return !!this._player; }

  _wanted() {
    return this.open && this._onScreen && document.visibilityState !== 'hidden' && !!this._entity();
  }

  _update() {
    this.render();
    if (this._wanted()) {
      if (!this._player && !this._timer && !this._starting) this._start();
    } else {
      this._stop();
    }
  }

  _setState(state, message = '') {
    this.el.dataset.state = state;   // connecting, live or error: the dot and the message follow it
    this._msg.textContent = message;
    this._msg.hidden = !message;
  }

  async _start() {
    const run = ++this._run;
    this._starting = true;
    this._setState('connecting', this._t('cameraConnecting'));
    let url;
    try {
      const signed = await this._hass().callWS({
        type: 'auth/sign_path', path: `/api/${DOMAIN}/camera/${this._entity()}`, expires: 30,
      });
      url = signed.path;
    } catch (err) {
      this._starting = false;
      if (run === this._run) this._failed(err);
      return;
    }
    this._starting = false;
    if (run !== this._run || !this._wanted()) return;
    let first = true;
    this._player = this._createPlayer(url, {
      canvas: this._canvas,
      audio: false,               // the robot's camera has no microphone
      autoplay: true,
      decodeFirstFrame: false,
      pauseWhenHidden: false,     // the card stops the stream itself when it's hidden
      reconnectInterval: 0,       // a new try needs a newly signed path: the card does it
      videoWidth: 640,
      videoHeight: 480,
      onVideoDecode: () => {
        if (!first || run !== this._run) return;
        first = false;
        this._retry = RETRY_FIRST;
        this._setState('live');
      },
      onStreamStateChange: (status) => {
        if (run !== this._run) return;
        if (status.state === 'error' || status.state === 'closed') this._failed(status.lastError);
      },
    });
  }

  _failed(error) {
    const key = cameraError(error);
    const run = ++this._run;   // before destroying: its own "closed" mustn't come back here
    this._starting = false;
    this._stopPlayer();
    this._setState('error', this._t(key));
    if (!this._wanted() || key === 'cameraOff' || key === 'cameraNotValetudo') return;   // waiting won't fix those
    this._timer = setTimeout(() => {
      this._timer = 0;
      if (run === this._run) this._update();
    }, this._retry * 1000);
    this._retry = Math.min(this._retry * 2, RETRY_MAX);
  }

  _stopPlayer() {
    const player = this._player;
    this._player = null;
    try {
      player?.destroy();
    } catch {
      // a player that never got going has nothing to tidy up
    }
  }

  _stop() {
    this._run++;
    clearTimeout(this._timer);
    this._timer = 0;
    this._starting = false;
    this._stopPlayer();
  }
}
