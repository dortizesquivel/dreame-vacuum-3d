import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

// Just enough DOM for the panel: elements that remember what is set on them.
class FakeElement {
  constructor() {
    this.dataset = {};
    this.hidden = false;
    this.textContent = '';
    this.attributes = {};
    this.children = {};
    this.listeners = {};
  }

  set innerHTML(_html) {}

  querySelector(selector) {
    this.children[selector] ??= new FakeElement();
    return this.children[selector];
  }

  addEventListener(type, fn) { this.listeners[type] = fn; }

  setAttribute(name, value) { this.attributes[name] = value; }

  append(child) { this.appended = child; }

  remove() { this.removed = true; }

  click(selector) { this.children[selector].listeners.click(); }

  getContext() {
    this.ctx ??= { canvas: { width: 640, height: 480 }, cleared: 0, clearRect() { this.cleared++; } };
    return this.ctx;
  }
}

const { LiveCamera, cameraError } = await import('../src/camera.js');

let players, signs, sign;
const flush = () => new Promise((resolve) => setImmediate(resolve));

beforeEach(() => {
  globalThis.document = {
    visibilityState: 'visible',
    createElement: () => new FakeElement(),
    addEventListener(type, fn) { this.onVisibility = fn; },
    removeEventListener() { this.onVisibility = null; },
  };
  players = [];
  signs = [];
  sign = async ({ path }) => {
    signs.push(path);
    return { path: `${path}?authSig=x` };
  };
});

afterEach(() => {
  delete globalThis.document;
});

function camera(entity = 'vacuum.robot', marks = undefined) {
  const host = new FakeElement();
  const cam = new LiveCamera(host, {
    marks,
    hass: () => ({ callWS: (msg) => sign(msg) }),
    entity: () => entity,
    t: (key) => `<${key}>`,
    createPlayer: (url, options) => {
      const player = { url, options, destroyed: false, destroy() { this.destroyed = true; options.onStreamStateChange?.({ state: 'closed' }); } };
      players.push(player);
      return player;
    },
  });
  return { cam, host };
}

test('errors from the relay say what to do', () => {
  assert.equal(cameraError(new Error('HTTP 403')), 'cameraOff');
  assert.equal(cameraError(new Error('HTTP 502')), 'cameraNoStream');
  assert.equal(cameraError(new Error('HTTP 404')), 'cameraNotValetudo');
  assert.equal(cameraError(new TypeError('Failed to fetch')), 'cameraLost');
  assert.equal(cameraError(null), 'cameraLost');
});

test('streams only while open, on screen and visible', async () => {
  const { cam, host } = camera();
  assert.equal(host.appended, cam.el);
  assert.equal(cam.el.hidden, true);
  assert.equal(players.length, 0);

  cam.toggle();
  assert.equal(cam.el.hidden, false);
  assert.equal(cam.el.dataset.state, 'connecting');
  await flush();
  assert.deepEqual(signs, ['/api/dreame_vacuum_3d/camera/vacuum.robot']);
  assert.equal(players.length, 1);
  assert.equal(players[0].url, '/api/dreame_vacuum_3d/camera/vacuum.robot?authSig=x');
  assert.equal(players[0].options.audio, false);
  assert.equal(players[0].options.reconnectInterval, 0);
  assert.equal(cam.streaming, true);

  players[0].options.onVideoDecode();
  assert.equal(cam.el.dataset.state, 'live');
  players[0].options.onVideoDecode();   // later frames change nothing

  cam.setOnScreen(false);
  assert.equal(players[0].destroyed, true);
  assert.equal(cam.streaming, false);
  cam.setOnScreen(true);
  await flush();
  assert.equal(players.length, 2);

  document.visibilityState = 'hidden';
  document.onVisibility();
  assert.equal(players[1].destroyed, true);
  document.visibilityState = 'visible';
  document.onVisibility();
  await flush();
  assert.equal(players.length, 3);

  cam.toggle(false);
  assert.equal(players[2].destroyed, true);
  assert.equal(cam.el.hidden, true);
  cam.dispose();
  assert.equal(cam.el.removed, true);
});

test('enlarging, closing from the panel, and a new robot', async () => {
  const { cam } = camera();
  cam.toggle(true);
  cam.toggle(true);   // already open
  await flush();
  cam.el.click('[data-cam="expand"]');
  assert.equal(cam.expanded, true);
  assert.equal(cam.el.dataset.expanded, 'true');
  assert.equal(cam.el.children['[data-cam="expand"]'].attributes['aria-label'], '<cameraShrink>');
  cam.el.children.canvas.listeners.dblclick();
  assert.equal(cam.expanded, false);
  cam.restart();
  await flush();
  assert.equal(players.length, 2);
  assert.equal(players[0].destroyed, true);
  cam.el.click('[data-cam="close"]');
  assert.equal(cam.open, false);
  assert.equal(players[1].destroyed, true);
});

test('a failed stream is tried again later, with a newly signed path', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cam } = camera();
  cam.toggle();
  await flush();
  players[0].options.onStreamStateChange({ state: 'error', lastError: new Error('HTTP 502') });
  assert.equal(players[0].destroyed, true);
  assert.equal(cam.el.dataset.state, 'error');
  assert.equal(cam.el.children['.cam-msg'].textContent, '<cameraNoStream>');
  t.mock.timers.tick(3000);
  await flush();
  assert.equal(players.length, 2);
  assert.equal(signs.length, 2);
  // Not retried: the integration's option is off.
  players[1].options.onStreamStateChange({ state: 'error', lastError: new Error('HTTP 403') });
  t.mock.timers.tick(60000);
  await flush();
  assert.equal(players.length, 2);
  assert.equal(cam.el.children['.cam-msg'].textContent, '<cameraOff>');
  cam.toggle(false);
});

test('signing fails, or the panel closes while signing', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  sign = async () => { throw new Error('HTTP 502'); };
  const { cam } = camera();
  cam.toggle();
  await flush();
  assert.equal(players.length, 0);
  assert.equal(cam.el.dataset.state, 'error');
  cam.toggle(false);
  t.mock.timers.tick(60000);
  await flush();
  assert.equal(players.length, 0);

  let release;
  sign = () => new Promise((resolve) => { release = resolve; });
  cam.toggle(true);
  await flush();
  cam.toggle(false);
  release({ path: '/late' });
  await flush();
  assert.equal(players.length, 0);
});

test('no robot, no stream', async () => {
  const { cam } = camera('');
  cam.toggle();
  await flush();
  assert.equal(players.length, 0);
});

test('the marks over the picture: drawn while it plays, and they can be hidden', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const drawn = [];
  const { cam } = camera('vacuum.robot', (ctx) => { drawn.push(ctx); return true; });
  const button = cam.el.children['[data-cam="marks"]'];
  assert.equal(button.hidden, false);
  assert.equal(button.attributes['aria-pressed'], 'true');
  assert.equal(button.attributes['aria-label'], '<cameraMarks>');
  cam.toggle();
  await flush();
  t.mock.timers.tick(500);
  assert.equal(drawn.length, 0);   // nothing until the picture plays
  players[0].options.onVideoDecode();
  t.mock.timers.tick(500);
  assert.equal(drawn.length, 5);
  const ctx = drawn[0];
  cam.el.click('[data-cam="marks"]');
  assert.equal(button.attributes['aria-pressed'], 'false');
  const cleared = ctx.cleared;
  t.mock.timers.tick(500);
  assert.equal(drawn.length, 5);
  assert.ok(ctx.cleared > cleared);
  cam.setShowMarks(true);
  t.mock.timers.tick(100);
  assert.equal(drawn.length, 7);   // once on turning back on, once on the next tick
  cam.toggle(false);               // stopping the stream stops drawing
  t.mock.timers.tick(500);
  assert.equal(drawn.length, 7);
});

test('without a way to draw marks there is no marks button', () => {
  const { cam } = camera();
  assert.equal(cam.el.children['[data-cam="marks"]'].hidden, true);
  cam.setShowMarks(true);
  assert.equal(cam.showMarks, false);
});
