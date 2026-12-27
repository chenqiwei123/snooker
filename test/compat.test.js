import test from 'node:test';
import assert from 'node:assert/strict';
import {
  installCanvasCompat,
  installContextCompat,
  installWxCompat
} from '../wx/compat.js';

function recordingContext() {
  const calls = [];
  return {
    calls,
    moveTo(...args) { calls.push(['moveTo', ...args]); },
    lineTo(...args) { calls.push(['lineTo', ...args]); },
    arcTo(...args) { calls.push(['arcTo', ...args]); },
    closePath() { calls.push(['closePath']); }
  };
}

test('Canvas 2D contexts without roundRect receive a working rounded rectangle path', () => {
  const ctx = recordingContext();
  assert.equal(installContextCompat(ctx), ctx);
  assert.equal(typeof ctx.roundRect, 'function');

  ctx.roundRect(10, 20, 100, 60, 8);

  assert.deepEqual(ctx.calls[0], ['moveTo', 18, 20]);
  assert.equal(ctx.calls.filter(([name]) => name === 'arcTo').length, 4);
  assert.deepEqual(ctx.calls.at(-1), ['closePath']);
});

test('roundRect polyfill supports the standard two-value corner shorthand', () => {
  const ctx = recordingContext();
  installContextCompat(ctx);
  ctx.roundRect(0, 0, 40, 20, [2, 6]);

  const radii = ctx.calls
    .filter(([name]) => name === 'arcTo')
    .map(call => call.at(-1));
  assert.deepEqual(radii, [6, 2, 6, 2]);
});

test('canvas getContext patches only 2d contexts and preserves other context types', () => {
  const contexts = {
    '2d': recordingContext(),
    webgl: {isWebGL: true}
  };
  const canvas = {
    getContext(type) { return contexts[type]; }
  };

  installCanvasCompat(canvas);

  const ctx = canvas.getContext('2d');
  assert.equal(typeof ctx.roundRect, 'function');
  assert.equal(canvas.getContext('webgl').isWebGL, true);
  assert.equal(installCanvasCompat(canvas), canvas);
});

test('wx canvas factory patches display and offscreen canvases', () => {
  const canvas = {getContext: () => recordingContext()};
  const offscreen = {getContext: () => recordingContext()};
  const wx = {
    createCanvas: () => canvas,
    createOffscreenCanvas: () => offscreen
  };

  installWxCompat(wx);

  assert.equal(typeof wx.createCanvas().getContext('2d').roundRect, 'function');
  assert.equal(typeof wx.createOffscreenCanvas().getContext('2d').roundRect, 'function');
  assert.equal(wx.__roundRectCompatInstalled, true);
});
