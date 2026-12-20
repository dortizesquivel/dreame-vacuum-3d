// How much room the robot left around each obstacle, measured on its path.
import assert from 'node:assert/strict';
import test from 'node:test';

import { NEAR, ROBOT_RADIUS, margins } from '../src/margins.js';

test('the gap is the nearest point of the path, less the robot\'s radius', () => {
  const o = { x: 0, y: 500 };
  const path = [{ points: [[-1000, 0], [1000, 0]] }];   // a straight line 50 cm from it: the middle is nearest
  assert.equal(margins([o], path).get(o), 500 - ROBOT_RADIUS);
});

test('none for an obstacle it never went near, and none closer than touching', () => {
  const far = { x: 0, y: NEAR + 1 }, under = { x: 0, y: 100 };
  const got = margins([far, under], [{ points: [[0, 0]] }]);
  assert.equal(got.has(far), false);
  assert.equal(got.get(under), 0);
  assert.equal(margins([far]).size, 0);
  assert.equal(margins(undefined, [{ points: [[0, 0]] }]).size, 0);
});

test('every stroke counts', () => {
  const o = { x: 0, y: 0 };
  const path = [{ points: [[3000, 0], [3000, 10]] }, { points: [[0, 400]] }, {}];
  assert.equal(margins([o], path).get(o), 400 - ROBOT_RADIUS);
});
