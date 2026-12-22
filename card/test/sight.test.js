import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Box3, Color, Group, Scene, Vector3 } from 'three';
import { ANGLES, pickAngle, Sight, towards, turn } from '../src/sight.js';

const seen = (f) => ANGLES.map(f);

test('the angle that sees most of the room, and of those as good, the one nearest the front', () => {
  assert.equal(pickAngle(seen((_, k) => (k === 5 ? 1 : 0.5))), ANGLES[5]);
  assert.equal(pickAngle(seen(() => 1)), ANGLES[0]);
  assert.equal(pickAngle(seen(({ az }) => (Math.abs(az) < 0.1 ? 0.2 : 0.9))).az, Math.PI / 4);
});

test('from an angle that sees the room about as well, it stays; from one that does not, it moves', () => {
  const s = seen((_, k) => [0.95, 0.9, 0.3][k] ?? 0.5);
  assert.equal(pickAngle(s, ANGLES[1]), null);
  assert.equal(pickAngle(s, { ...ANGLES[1], az: ANGLES[1].az + 0.2 }), null);
  assert.equal(pickAngle(s, ANGLES[2]), ANGLES[0]);
  assert.equal(pickAngle(s, { az: 0, el: 0.2 }), ANGLES[0]);   // from too low to be one of them
});

test('turns go the short way round, and an angle points from the house to the camera', () => {
  assert.ok(Math.abs(turn(0.1, -0.1) + 0.2) < 1e-12);
  assert.ok(Math.abs(turn(3, -3) - (2 * Math.PI - 6)) < 1e-12);
  const v = towards({ az: Math.PI / 2, el: 0 });
  assert.ok(Math.abs(v.x - 1) < 1e-12 && Math.abs(v.y) < 1e-12 && Math.abs(v.z) < 1e-12);
  assert.ok(towards({ az: 1, el: 1.5 }).y > 0.99);
});

/** A Sight of a house of 4 × 4 m with one room, drawn by a pretend renderer: `depth` is what its pictures hold (255: nothing there). */
function house(depth = 255) {
  const px = { depth, drawn: 0, fail: false };
  const renderer = {
    getRenderTarget: () => null, setRenderTarget() {}, getClearColor: (c) => c.copy(new Color()), getClearAlpha: () => 0, setClearColor() {}, clear() {},
    render() { px.drawn += 1; },
    readRenderTargetPixels(target, x, y, w, h, to) { to.fill(px.depth); },
    async readRenderTargetPixelsAsync(target, x, y, w, h, to) {
      await null;
      if (px.fail) throw new Error('lost');
      return to.fill(px.depth);
    },
  };
  const scene = new Scene(), group = new Group(), lamp = new Group();
  scene.add(group, lamp);
  const what = { scene, house: group, box: new Box3(new Vector3(-2, 0, -2), new Vector3(2, 2, 2)), floor: 0, tops: { walls: 1e6, furniture: 1e6 }, rooms: () => ({ 1: [[0, 0], [1, 1]] }) };
  return { sight: new Sight(renderer), what, px, lamp };
}

test('it looks from each angle once, and knows the rooms when all are in; needed before, it does the rest at once', async () => {
  const { sight, what, px, lamp } = house();
  assert.equal(sight.waiting(performance.now()), false);   // it waits for quiet
  assert.equal(sight.waiting(performance.now() + 1000), true);
  const first = sight.step(what);
  assert.equal(sight.waiting(performance.now() + 1000), false);   // one picture at a time
  await first;
  assert.equal(sight.best('1'), null);
  sight.finish(what);
  assert.equal(px.drawn, 2 * ANGLES.length);   // the walls, then the furniture
  assert.deepEqual(sight.seen, { 1: ANGLES.map(() => 1) });
  assert.equal(sight.best('1'), ANGLES[0]);
  assert.equal(sight.best('2'), null);
  assert.equal(lamp.visible, true);   // hidden only while it looked
  await sight.step(what);
  assert.equal(px.drawn, 2 * ANGLES.length);
  sight.dispose();
});

test('while it looks again it keeps what it saw, unless that is no good any more', async () => {
  const { sight, what, px } = house();
  sight.finish(what);
  px.depth = 0;   // now something is right in front, everywhere
  sight.reset(true);
  assert.equal(sight.best('1'), ANGLES[0]);
  sight.finish(what);
  assert.deepEqual(sight.seen, { 1: ANGLES.map(() => 0) });
  sight.reset();
  assert.equal(sight.best('1'), null);
  // A picture asked for before the change doesn't count, nor does one that never comes hold it up.
  const late = sight.step(what);
  sight.reset();
  await late;
  assert.equal(sight.left.length, ANGLES.length);
  px.fail = true;
  await sight.step(what);
  assert.equal(sight.left.length, ANGLES.length - 1);
});
