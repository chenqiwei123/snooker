import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  RENDERER_KEY,
  describeContext,
  deviceInfo,
  rendererPreference,
  shortRendererReason
} from '../wx/renderer.js';

function gl(version, webGL2 = true) {
  return {
    VERSION: 0x1f02,
    RENDERER: 0x1f01,
    getParameter: name => name === 0x1f02 ? version : 'Mock GPU',
    ...(webGL2 ? {createVertexArray: () => ({}), createBuffer: () => ({})} : {})
  };
}

test('describeContext accepts the WebGL2 context Three.js created', () => {
  const result = describeContext(gl('WebGL 2.0 (OpenGL ES 3.0)'));
  assert.equal(result.ok, true);
  assert.match(result.version, /WebGL 2/);
});

test('describeContext rejects WebGL1, missing and lost contexts', () => {
  const webGL1 = describeContext(gl('WebGL 1.0', false));
  assert.equal(webGL1.ok, false);
  assert.match(webGL1.reason, /WebGL2/);

  assert.equal(describeContext(null).ok, false);
  assert.match(describeContext(null).reason, /上下文为空/);

  const lost = gl('WebGL 2.0');
  lost.isContextLost = () => true;
  assert.match(describeContext(lost).reason, /丢失/);
});

test('the display canvas context is never requested before Three.js creates it', () => {
  // wx returns the first context it created and ignores later attributes, so any getContext call
  // ahead of the renderer would drop preserveDrawingBuffer and blank the composited table.
  const source = readFileSync(new URL('../wx/webgl.js', import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter(line => !line.trim().startsWith('//'))
    .join('\n');
  assert.ok(source.includes('new View('), 'webgl.js should construct the 3D view');
  assert.ok(!source.includes('probeWebGL'), 'no capability probe may claim the canvas first');
  const calls = source.match(/room\.getContext/g) || [];
  assert.equal(calls.length, 1, 'the offscreen context may only be requested lazily by Three.js');
});

test('every frame is repainted because the screen canvas is multi-buffered', () => {
  // WeChat rotates the screen canvas buffers by itself, so a loop that only wakes up on change can
  // hand the player an older or empty buffer: that is the flicker and the table that disappears.
  const source = readFileSync(new URL('../wx/runtime.js', import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter(line => !line.trim().startsWith('//'))
    .join('\n');
  const body = source.slice(source.indexOf('function frame()'), source.indexOf('s.wake=wake'));
  assert.ok(body.length > 0, 'runtime.js should keep the frame loop');
  assert.ok(!/if\(animate\s*\|\|/.test(body), 'the loop may not stop once the table is idle');
  assert.match(body, /view\.draw\(/, 'the scene is drawn every frame');
  assert.match(body, /view\.present\(\);hud\.draw\(\);/, 'the frame is composited every frame');
  assert.match(body.slice(body.indexOf('view.present()')), /schedule\(\);/, 'the next frame is always queued');
});

test('screen composition never reads 2D pixels back and always clears with an opaque base first', () => {
  const webgl = readFileSync(new URL('../wx/webgl.js', import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n').filter(line => !line.trim().startsWith('//')).join('\n');
  assert.ok(!webgl.includes('getImageData'), 'getImageData on the on-screen 2D context tears the swapchain on phones');
  assert.ok(webgl.includes('view.lens.disabled=true'), 'phone view uses one render pass instead of multi-FBO DOF');
  assert.ok(webgl.includes('readPixels'), 'blank-frame check reads tiny points from the offscreen WebGL context');

  const runtime = readFileSync(new URL('../wx/runtime.js', import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n').filter(line => !line.trim().startsWith('//')).join('\n');
  const body = runtime.slice(runtime.indexOf('function frame()'), runtime.indexOf('s.wake=wake'));
  const presentIdx = body.indexOf('view.present()');
  assert.ok(presentIdx > 0 && body.slice(0, presentIdx).includes("fillStyle='#0b1f1c'"), 'an opaque fill covers every swapped buffer before HUD gradients');
});

test('renderer preference reads storage and validates values', () => {
  const values = {[RENDERER_KEY]: '2d'};
  const wx = {getStorageSync: key => values[key]};
  assert.equal(rendererPreference(wx), '2d');

  values[RENDERER_KEY] = 'invalid';
  assert.equal(rendererPreference(wx), 'auto');
});

test('device info falls back safely and long reasons are truncated', () => {
  const info = deviceInfo({getSystemInfoSync: () => ({platform: 'ios', pixelRatio: 3})});
  assert.equal(info.platform, 'ios');
  assert.equal(info.pixelRatio, 3);
  assert.match(shortRendererReason('x'.repeat(100)), /…$/);
});
