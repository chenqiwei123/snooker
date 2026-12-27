import { View } from '../src/view.js';
import { size,canvasElement } from './surface.js';
import { describeContext } from './renderer.js';

// One visible surface in a mini game. The main canvas stays Canvas 2D for its whole life and
// only ever receives the finished 3D frame plus the HUD. If WebGL cannot start, or bloats the
// first real frame into a black sheet, the view raises `failed` and runtime swaps in the flat
// CanvasTable so the player never sits on a blank screen.
export function gameView(canvas,box,options={}){
  size(box);
  let room,view;
  gameView.lastError=null;
  try{
    room=canvasElement();
    room.width=Math.round(box.w*box.dpr);
    room.height=Math.round(box.h*box.dpr);
    const adapter={
      get width(){return room.width;}, set width(n){room.width=n;},
      get height(){return room.height;}, set height(n){room.height=n;},
      getContext:(type,attrs)=>room.getContext(type,attrs),
      addEventListener:(...args)=>room.addEventListener?.(...args),
      removeEventListener:(...args)=>room.removeEventListener?.(...args)
    };
    view=new View(adapter);
    // Read the context Three.js just created. Asking room.getContext() beforehand would win the
    // one-context-per-canvas race and discard preserveDrawingBuffer, which blanks drawImage on
    // real devices even though the scene renders.
    view.rendererInfo=describeContext(view.renderer?.getContext?.());
    if(!view.rendererInfo.ok)throw new Error(view.rendererInfo.reason);
  }catch(e){
    gameView.lastError=e;
    try{view?.renderer?.dispose?.();}catch{}
    return null;
  }
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  canvas.width=Math.round(box.w*box.dpr);
  canvas.height=Math.round(box.h*box.dpr);
  view.configure=b=>{
    size(b);view.resize();
    view.dpr=b.dpr;
    canvas.width=Math.round(b.w*b.dpr);
    canvas.height=Math.round(b.h*b.dpr);
    ctx.setTransform(b.dpr,0,0,b.dpr,0,0);
    view.insets={top:8,bottom:8};
    if(view.camera)view.camera.insets=view.insets;
  };
  // Avoid multi-FBO depth-of-field on phone GL drivers (non-power-of-two targets with mipmap
  // generation and scene.background toggling cause intermittent dark/black frames on device).
  if(view.lens)view.lens.disabled=true;
  view.configure(box);
  view.ctx=ctx;
  let checked=false,emptyFrames=0,frames=0,warmed=false;
  // three.js links a program on the first draw that needs it and that draw stalls the frame; on a
  // phone a stall mid-game shows up as a flash of empty table. Link everything the scene can ask
  // for while the table is still being laid out instead.
  const warm=()=>{
    if(warmed||!view.game)return;
    warmed=true;
    try{view.renderer.compile(view.scene,view.camera);}catch{}
  };
  // DevTools can report WebGL pixels as transparent through 2D readback even when its compositor
  // shows the canvas correctly, so the brightness heuristic only runs on real devices.
  const detectBlank=options.platform!=='devtools';
  // An idle table stops requesting frames. Keep verifying until the first lit frame is confirmed,
  // otherwise a blank copy would freeze on screen with no chance to fall back.
  view.verifyPending=detectBlank;
  view.present=()=>{
    if(view.failed)return;
    try{
      try{const gl=view.renderer&&view.renderer.getContext&&view.renderer.getContext();if(gl&&gl.flush)gl.flush();}catch{}
      // Overview fills the phone screen; the cue stance keeps 1:1 so the cue ball and cue stay framed.
      ctx.drawImage(room,0,0,view.width,view.height);
      warm();
      if(checked)return;
      if(!detectBlank){checked=true;view.verifyPending=false;return;}
      frames++;
      if(!view.game){
        // A scene that never receives a table must not spin the frame loop forever.
        if(frames>60){checked=true;view.verifyPending=false;}
        return;
      }
      // Read 1x1 pixels from the offscreen WebGL context instead of getImageData on the 2D screen
      // canvas (on-device 2D readback stalls and commits the screen buffer mid-frame).
      if(frames<4)return;
      const gl=view.renderer&&view.renderer.getContext&&view.renderer.getContext();
      if(!gl||!gl.readPixels){checked=true;view.verifyPending=false;return;}
      const px=new Uint8Array(4);let peak=0;
      for(const [x,y] of [[.3,.42],[.5,.42],[.7,.42],[.3,.58],[.5,.58],[.7,.58],[.38,.3],[.62,.3]]){
        gl.readPixels(Math.floor(room.width*x),Math.floor(room.height*y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
        peak=Math.max(peak,px[0],px[1],px[2]);
      }
      if(peak>90){checked=true;view.verifyPending=false;emptyFrames=0;}
      else if(++emptyFrames>=30){view.verifyPending=false;throw new Error('3D 首帧持续为空');}
      else if(frames>90){checked=true;view.verifyPending=false;}
    }catch(e){
      view.failed=true;view.reason=e&&e.message?e.message:String(e);
    }
  };
  return view;
}
