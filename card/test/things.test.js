import { test } from 'node:test';
import assert from 'node:assert/strict';

import { OBSTACLES, thingLabel } from '../src/things.js';

test('an obstacle is named in the card\'s language, by the name both backends give it', () => {
  assert.equal(thingLabel('shoes', 'es'), '👟 Zapatos');
  assert.equal(thingLabel('pet_waste', 'en'), '💩 Pet waste');
  assert.equal(thingLabel('pedestal', 'es'), '🛞 Base de un soporte');
  assert.equal(thingLabel('shoes', 'fr'), '👟 Shoes');   // a language the card doesn't have: English
});

test('one the card has no name for keeps the robot\'s, and a code-like or empty one is an obstacle', () => {
  assert.equal(thingLabel('Mirror', 'es'), '⚠️ Mirror');
  assert.equal(thingLabel('some_new_code', 'es'), '⚠️ Obstáculo');
  assert.equal(thingLabel('', 'en'), '⚠️ Obstacle');
  assert.equal(thingLabel(undefined, 'en'), '⚠️ Obstacle');
});

test('every obstacle has a name in English and Spanish, an icon and a size', () => {
  for (const [key, o] of Object.entries(OBSTACLES)) {
    assert.ok(o.en && o.es && o.icon, key);
    assert.equal(o.size.length, 3, key);
  }
});
