import assert from 'node:assert/strict';
import test from 'node:test';
import { deferReview } from './pendingReview.js';

function fakeClock() {
  let now = 0;
  let nextId = 0;
  const timers = new Map();
  return {
    setTimeout(callback, delay) {
      const id = ++nextId;
      timers.set(id, { callback, due: now + delay });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    advance(ms) {
      now += ms;
      for (const [id, timer] of timers) {
        if (timer.due <= now) {
          timers.delete(id);
          timer.callback();
        }
      }
    },
  };
}

for (const action of ['keep', 'unsubscribe']) {
  test(`${action} waits six seconds before saving and cannot be undone after committing`, () => {
    const clock = fakeClock();
    const saved = [];
    const review = deferReview(() => saved.push(action), 6000, clock);
    clock.advance(5999);
    assert.deepEqual(saved, []);
    clock.advance(1);
    assert.deepEqual(saved, [action]);
    assert.equal(review.cancel(), false);
    clock.advance(6000);
    assert.deepEqual(saved, [action]);
  });

  test(`undoing ${action} prevents it from being saved`, () => {
    const clock = fakeClock();
    const saved = [];
    const review = deferReview(() => saved.push(action), 6000, clock);
    clock.advance(3000);
    assert.equal(review.cancel(), true);
    clock.advance(6000);
    assert.deepEqual(saved, []);
  });
}

test('undoing a Keep leaves another pending review intact', () => {
  const clock = fakeClock();
  const saved = [];
  const keep = deferReview(() => saved.push('keep'), 6000, clock);
  deferReview(() => saved.push('unsubscribe'), 6000, clock);
  keep.cancel();
  clock.advance(6000);
  assert.deepEqual(saved, ['unsubscribe']);
});
