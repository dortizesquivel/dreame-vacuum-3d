import { test } from 'node:test';
import assert from 'node:assert/strict';

import { contrast, legible, readableColors } from '../src/theme.js';

test('contrast, as WCAG measures it', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('#777777', '#777777'), 1);
  assert.ok(Math.abs(contrast('#ffffff', '#767676') - 4.54) < 0.01);
});

test('a colour that can be read stays as it is; one that can\'t gets darker or lighter, as little as it takes', () => {
  assert.equal(legible('#212121', '#ffffff'), '#212121');
  const blue = legible('#03a9f4', '#ffffff');   // Home Assistant's own, under white
  assert.ok(contrast(blue, '#ffffff') >= 4.5 && contrast(blue, '#ffffff') < 5.2, blue);
  const light = legible('#7a1f1f', '#1c1c1c');
  assert.ok(contrast(light, '#1c1c1c') >= 4.5);
  assert.ok(contrast(light, '#000000') > contrast('#7a1f1f', '#000000'));   // lighter, on a dark card
});

test('the card\'s colours can be read on any theme', () => {
  const themes = [
    { accent: '#03a9f4', error: '#db4437', bg: '#ffffff', fg: '#212121', fg2: '#727272', onAccent: '#ffffff' },
    { accent: '#03a9f4', error: '#db4437', bg: '#1c1c1c', fg: '#e1e1e1', fg2: '#9b9b9b', onAccent: '#ffffff' },
    { accent: '#ffd400', error: '#ff8a80', bg: '#fffbea', fg: '#333333', fg2: '#999999', onAccent: '#000000' },
    { accent: '#101040', error: '#400000', bg: '#000000', fg: '#ffffff', fg2: '#444444', onAccent: '#222222' },
  ];
  for (const t of themes) {
    const c = readableColors(t);
    assert.ok(contrast(c['--dv-accent'], t.onAccent) >= 4.5);
    assert.ok(contrast(c['--dv-accent-text'], t.bg) >= 4.5);
    assert.ok(contrast(c['--dv-error'], '#ffffff') >= 4.5);
    assert.ok(contrast(c['--dv-error-text'], t.bg) >= 4.4);
    assert.ok(contrast(c['--dv-soft'], t.bg) >= 4.4);
  }
  assert.equal(readableColors(themes[2])['--dv-accent'], '#ffd400');   // black on yellow: already fine
});
