// Older WeChat runtimes (especially iOS) expose CanvasRenderingContext2D without roundRect.
// The billiard scene builds small textures during initial load, so a missing method here used
// to abort the whole game before the first frame and leave a black screen.
const patchedCanvases = new WeakSet();
const patchedContexts = new WeakSet();

function cornerRadii(radii) {
  let tl = 0, tr = 0, br = 0, bl = 0;
  if (typeof radii === 'number') {
    tl = tr = br = bl = radii;
  } else if (Array.isArray(radii)) {
    const [a = 0, b = a, c = a, d = b] = radii;
    // CSS border-radius order: TL, TR, BR, BL. Two/three values use the standard symmetric fills.
    if (radii.length === 2) {
      tl = br = a;
      tr = bl = b;
    } else if (radii.length === 3) {
      tl = a;
      tr = bl = b;
      br = c;
    } else {
      tl = a; tr = b; br = c; bl = d;
    }
  } else if (radii && typeof radii === 'object') {
    tl = radii.tl ?? radii.topLeft ?? 0;
    tr = radii.tr ?? radii.topRight ?? 0;
    br = radii.br ?? radii.bottomRight ?? 0;
    bl = radii.bl ?? radii.bottomLeft ?? 0;
  }
  return {tl, tr, br, bl};
}

function roundedRectPath(x, y, width, height, radii) {
  let left = Number(x) || 0;
  let top = Number(y) || 0;
  let w = Number(width) || 0;
  let h = Number(height) || 0;
  if (w < 0) { left += w; w = -w; }
  if (h < 0) { top += h; h = -h; }

  const limit = Math.min(w, h) / 2;
  const clamp = value => Math.max(0, Math.min(limit, Number(value) || 0));
  const corners = cornerRadii(radii);
  const tl = clamp(corners.tl);
  const tr = clamp(corners.tr);
  const br = clamp(corners.br);
  const bl = clamp(corners.bl);

  this.moveTo(left + tl, top);
  if (tr > 0) this.arcTo(left + w, top, left + w, top + h, tr);
  else this.lineTo(left + w, top);
  if (br > 0) this.arcTo(left + w, top + h, left, top + h, br);
  else this.lineTo(left + w, top + h);
  if (bl > 0) this.arcTo(left, top + h, left, top, bl);
  else this.lineTo(left, top + h);
  if (tl > 0) this.arcTo(left, top, left + w, top, tl);
  else this.lineTo(left, top);
  this.closePath();
}

export function installContextCompat(ctx) {
  if (!ctx || patchedContexts.has(ctx) || typeof ctx.roundRect === 'function') return ctx;
  try {
    ctx.roundRect = roundedRectPath;
    patchedContexts.add(ctx);
  } catch {
    // Some host canvas objects are not writable. The flat renderer does not need roundRect;
    // callers that own a path can also avoid this optional API directly.
  }
  return ctx;
}

export function installCanvasCompat(canvas) {
  if (!canvas || patchedCanvases.has(canvas)) return canvas;
  const originalGetContext = canvas.getContext?.bind(canvas);
  if (typeof originalGetContext === 'function') {
    try {
      canvas.getContext = function(type, ...args) {
        const ctx = originalGetContext(type, ...args);
        if (type === '2d') installContextCompat(ctx);
        return ctx;
      };
    } catch {
      // If getContext cannot be replaced, the context may still be patched when obtained.
    }
  }
  patchedCanvases.add(canvas);
  return canvas;
}

export function installWxCompat(api) {
  if (!api || api.__roundRectCompatInstalled) return api;
  for (const method of ['createCanvas', 'createOffscreenCanvas']) {
    const original = api[method];
    if (typeof original !== 'function') continue;
    try {
      api[method] = function(...args) {
        const canvas = original.apply(api, args);
        return installCanvasCompat(canvas);
      };
    } catch {
      // Preserve the original API if the host object forbids method replacement.
    }
  }
  try {
    Object.defineProperty(api, '__roundRectCompatInstalled', {value: true, configurable: true});
  } catch {
    try { api.__roundRectCompatInstalled = true; } catch {}
  }
  if (typeof globalThis !== 'undefined' && globalThis.wx && globalThis.wx !== api) {
    installWxCompat(globalThis.wx);
  }
  return api;
}

if (typeof CanvasRenderingContext2D !== 'undefined' &&
    CanvasRenderingContext2D.prototype &&
    typeof CanvasRenderingContext2D.prototype.roundRect !== 'function') {
  CanvasRenderingContext2D.prototype.roundRect = roundedRectPath;
}
