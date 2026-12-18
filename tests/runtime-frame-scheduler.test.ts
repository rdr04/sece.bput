import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('recurring website frame work yields between ticks and shares one ticker listener', () => {
  const source = readFileSync('public/runtime/website.js', 'utf8');
  const scheduler = source.slice(source.indexOf('  let frameId'), source.indexOf('  // Non-pinned sections'));
  const listeners: Array<(time: number) => void> = [];
  let index = -1;
  const ticker = {
    add(fn: (time: number) => void) { this.remove(fn); listeners.push(fn); },
    remove(fn: (time: number) => void) { const i = listeners.indexOf(fn); if (i >= 0) { listeners.splice(i, 1); if (i <= index) index--; } },
    tick(time: number) { let calls = 0; for (index = 0; index < listeners.length; index++) { assert.ok(++calls < 10, 'must yield rather than re-entering in the same tick'); listeners[index](time); } index = -1; },
  };
  const sandbox = { gsap: { ticker }, frames: new Map(), disposed: false, owned: (fn: unknown) => fn };
  const api = runInNewContext(`${scheduler}; ({requestAnimationFrame, cancelAnimationFrame})`, sandbox);
  let calls = 0;
  const recurring = () => { calls++; if (calls < 3) api.requestAnimationFrame(recurring); };
  api.requestAnimationFrame(recurring);
  const cancelled = api.requestAnimationFrame(() => assert.fail('cancelled callback ran'));
  api.cancelAnimationFrame(cancelled);
  for (let frame = 1; frame <= 3; frame++) { ticker.tick(frame / 60); assert.equal(calls, frame); }
  assert.equal(listeners.length, 0, 'idle scheduler releases the ticker');
});
