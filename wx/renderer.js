export const RENDERER_KEY = 'xiangdai.table.renderer';

export function deviceInfo(api = wx) {
  try {
    const info = api.getDeviceInfo?.() || api.getSystemInfoSync?.() || {};
    const window = api.getWindowInfo?.() || {};
    return {
      platform: info.platform || window.platform || 'unknown',
      system: info.system || window.system || '',
      sdkVersion: info.SDKVersion || window.SDKVersion || '',
      pixelRatio: window.pixelRatio || info.pixelRatio || 1,
      windowWidth: window.windowWidth || info.windowWidth || 0,
      windowHeight: window.windowHeight || info.windowHeight || 0
    };
  } catch {
    return {platform: 'unknown', system: '', sdkVersion: '', pixelRatio: 1, windowWidth: 0, windowHeight: 0};
  }
}

export function rendererPreference(api = wx) {
  const globalMode = typeof globalThis !== 'undefined'
    ? (globalThis.__TABLE_RENDERER_MODE__ || globalThis.__TABLE_RENDERER__ || '')
    : '';
  if (['auto', '3d', '2d'].includes(String(globalMode).toLowerCase())) {
    return String(globalMode).toLowerCase();
  }
  try {
    const stored = api.getStorageSync?.(RENDERER_KEY);
    if (['auto', '3d', '2d'].includes(String(stored).toLowerCase())) {
      return String(stored).toLowerCase();
    }
  } catch {}
  return 'auto';
}

// Never create a second WebGL context to test capabilities: wx returns the context created by
// the first getContext call and silently ignores later attributes. Probing before Three.js would
// drop preserveDrawingBuffer/alpha and leave the offscreen frame blank when copied to the 2D
// display canvas. Inspect the context the renderer actually owns instead.
export function describeContext(gl) {
  if (!gl) return {ok: false, reason: 'WebGL 上下文为空'};
  let version = '';
  let gpu = '';
  try {
    version = String(gl.getParameter?.(gl.VERSION) || '');
    gpu = String(gl.getParameter?.(gl.RENDERER) || '');
  } catch (e) {
    return {ok: false, reason: e?.message || 'WebGL 状态读取异常'};
  }
  const webGL2 = typeof gl.createVertexArray === 'function' &&
    typeof gl.createBuffer === 'function' &&
    /WebGL\s*2/i.test(version);
  const base = {version, renderer: gpu};
  if (!webGL2) return {ok: false, reason: 'WebGL2 能力不完整：' + (version || '未知版本'), ...base};
  if (gl.isContextLost?.()) return {ok: false, reason: 'WebGL 上下文已丢失', ...base};
  return {ok: true, ...base};
}

export function shortRendererReason(reason) {
  const text = String(reason || '未知原因');
  return text.length > 72 ? text.slice(0, 72) + '…' : text;
}
