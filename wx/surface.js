// Browser globals used by the 3D scene are resolved at bundle time, never installed on wx.
export let wxWidth=390,wxHeight=844,wxPixelRatio=1.6;
export function size(box){wxWidth=box.w;wxHeight=box.h;wxPixelRatio=box.dpr;}
export const gameTime=()=>Date.now();
export const canvasElement=()=>wx.createCanvas();
// Three asks the DOM for a namespaced element only on loader paths this bundle never reaches.
// Answer with a canvas so the reference can never throw in a mini game.
export const createElementNS=()=>wx.createCanvas();
// Three constructs a default LoadingManager even when no files are fetched.
// The bundled scenes never start a remote request. Keep this local to the bundle.
export class AbortController {
  constructor(){this.signal={aborted:false};}
  abort(){this.signal.aborted=true;}
}
