import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Fingers, middle, pinch, together } from '../src/fingers.js';

/** Fingers on a pretend element: put(id, x, y), lift(id), and what they were told to do. */
function hands({ one = true, full = true } = {}) {
  const el = new EventTarget(), log = [];
  const fingers = new Fingers(el, {
    one: () => one, full: () => full,
    pair: () => log.push(['pair']), start: () => log.push(['start']), end: () => log.push(['end']),
    move: (from, to, twist) => log.push(['move', from, to, twist]), tilt: (dx, dy) => log.push(['tilt', dx, dy]),
  });
  const at = new Map();
  const send = (type, id, pointerType = 'touch') => {
    const [clientX, clientY] = at.get(id);
    el.dispatchEvent(Object.assign(new Event(type), { pointerId: id, pointerType, clientX, clientY }));
  };
  return {
    log, fingers, el,
    put(id, x, y, pointerType) {
      const type = at.has(id) ? 'pointermove' : 'pointerdown';
      at.set(id, [x, y]);
      send(type, id, pointerType);
    },
    lift(id, type = 'pointerup') { send(type, id); at.delete(id); },
  };
}

test('one finger moves the map once it goes farther than a tap, from where it was then', () => {
  const h = hands();
  h.put(1, 100, 100);
  h.put(1, 104, 100);
  assert.equal(h.fingers.step(), false);   // a tap that slipped
  h.put(1, 110, 100);
  assert.equal(h.fingers.step(), true);
  h.put(1, 130, 90);
  h.fingers.step();
  h.lift(1);
  assert.deepEqual(h.log, [['start'], ['move', [[110, 100]], [[130, 90]], 0], ['end']]);
});

test('one finger is the page\'s, or draws, where one() says so', () => {
  const h = hands({ one: false });
  h.put(1, 100, 100);
  h.put(1, 200, 100);
  assert.equal(h.fingers.step(), false);
  h.lift(1);
  assert.deepEqual(h.log, []);
});

test('two fingers pinch: both told at once, once a frame, and turned only past a small twist', () => {
  const h = hands({ one: false });
  h.put(1, 100, 100);
  h.put(2, 200, 100);
  h.put(1, 80, 100);
  h.put(2, 220, 100);
  h.fingers.step();
  h.put(1, 60, 100);
  h.put(2, 240, 104);   // askew by less than the twist that counts
  h.fingers.step();
  assert.deepEqual(h.log, [['pair'], ['start'], ['move', [[80, 100], [220, 100]], [[60, 100], [240, 104]], 0]]);
  h.put(2, 240, 160);
  h.fingers.step();   // past it: from the next on, it turns
  h.put(2, 240, 180);
  h.fingers.step();
  const twist = h.log.at(-1)[3];
  assert.ok(Math.abs(twist - (Math.atan2(80, 180) - Math.atan2(60, 180))) < 1e-9);
  // Still, no more of it.
  assert.equal(h.fingers.step(), false);
});

test('two fingers side by side tilt it full screen, and move it on the card', () => {
  for (const [full, does] of [[true, 'tilt'], [false, 'move']]) {
    const h = hands({ one: full, full });
    h.put(1, 100, 100);
    h.put(2, 200, 100);
    h.put(1, 100, 130);
    h.put(2, 203, 128);
    h.fingers.step();
    h.put(1, 100, 150);
    h.put(2, 203, 148);
    h.fingers.step();
    assert.equal(h.log.at(-1)[0], does);
    if (full) assert.deepEqual(h.log.at(-1), ['tilt', 0, 20]);
  }
});

test('a finger lifted leaves the other to move the map, without a jump; a mouse is not a finger', () => {
  const h = hands();
  h.put(9, 0, 0, 'mouse');
  h.put(1, 100, 100);
  h.put(2, 200, 100);
  h.put(2, 260, 100);
  h.fingers.step();
  h.lift(2);
  assert.notEqual(h.log.at(-1)[0], 'end');
  h.put(1, 100, 120);
  h.fingers.step();
  h.put(1, 100, 125);
  h.fingers.step();
  assert.deepEqual(h.log.at(-1), ['move', [[100, 120]], [[100, 125]], 0]);
  h.lift(1, 'pointercancel');
  assert.deepEqual(h.log.at(-1), ['end']);
  h.fingers.dispose();
  h.put(1, 5, 5);
  assert.equal(h.fingers.at.size, 0);
});

test('two fingers keep the page still, one does not', () => {
  const { el } = hands();
  for (const [n, kept] of [[1, false], [2, true]]) {
    const e = Object.assign(new Event('touchmove', { cancelable: true }), { touches: { length: n } });
    el.dispatchEvent(e);
    assert.equal(e.defaultPrevented, kept);
  }
});

test('middle, pinch and together', () => {
  assert.deepEqual(middle([[0, 0], [10, 20]]), [5, 10]);
  assert.deepEqual(middle([[3, 4]]), [3, 4]);
  assert.equal(pinch([[0, 0], [10, 0]], [[0, 0], [20, 0]]), 0.5);
  assert.equal(pinch([[0, 0]], [[9, 9]]), 1);
  assert.equal(together([[0, 0], [10, 0]], [[0, 9], [10, 11]]), true);
  assert.equal(together([[0, 0], [10, 0]], [[0, 9], [10, 0]]), false);   // one still: a pinch
  assert.equal(together([[0, 0], [10, 0]], [[-9, 0], [19, 0]]), false);
});
