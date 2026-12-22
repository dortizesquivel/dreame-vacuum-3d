import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANGLES, pickAngle, towards, turn } from '../src/sight.js';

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
