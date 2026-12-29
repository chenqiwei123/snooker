import {photoFromAlbum} from './photo.js';
import { Session } from './session.js';
import { CanvasTable } from './canvas.js';
import { Hud } from './hud.js';
import { effects } from './audio.js';
import { bindTouches } from './controls.js';
import { size } from './surface.js';
import { installCanvasCompat, installWxCompat } from './compat.js';
import { deviceInfo, rendererPreference, shortRendererReason } from './renderer.js';

function bounds(api,rect){
  const info=api.getWindowInfo?.()||api.getSystemInfoSync();
  const width=rect?.width||info.windowWidth||390,height=rect?.height||info.windowHeight||844;
  const scale=Math.min(width/390,height/670);
  // Some WebViews briefly report off-screen safe areas while the window resizes.
  const top=Math.min(82*scale,Math.max(8,api.getMenuButtonBoundingClientRect?.()?.top||info.safeArea?.top||info.statusBarHeight||8));
  return {scale,w:width/scale,h:height/scale,dpr:Math.min(2,(info.pixelRatio||2)*scale),
    top:top/scale,bottom:Math.min(58,Math.max(10,(height-(info.safeArea?.bottom||height))/scale+5))};
}
export function run(api,canvas,webgl,rect){
  installWxCompat(api);
  installCanvasCompat(canvas);
  const box=bounds(api,rect);
  size(box);
  const mode=rendererPreference(api);
  const info={mode,actual:'2d',reason:'',device:deviceInfo(api)};
  if(mode==='2d')info.reason='已手动指定平面渲染';
  let view,current=box;
  if(mode!=='2d'){
    try{view=webgl?.(canvas,box,{mode,platform:info.device.platform});}
    catch(e){
      view=null;
      if(webgl)webgl.lastError=e;
    }
    if(!view){
      info.reason=shortRendererReason(webgl?.lastError?.message||'WebGL2 初始化失败');
      console.warn('[renderer] 3D 不可用，使用平面渲染：',webgl?.lastError||info.reason);
    }
  }
  if(!view)view=new CanvasTable(canvas,box);
  info.actual=view instanceof CanvasTable?'2d':'3d';
  info.webgl=view.rendererInfo||null;
  const audio=effects(api);
  let s;
  try{
    s=new Session(api,view,audio);
  }catch(e){
    // Initial table/texture construction happens in Session#select. If the enhanced renderer
    // hits an unsupported device API there, discard it and retry once on the flat Canvas2D view.
    if(view instanceof CanvasTable)throw e;
    console.error('3D 初始化失败，切换平面渲染',e);
    info.actual='2d';
    info.reason=shortRendererReason(e?.message||e);
    view=new CanvasTable(canvas,current);
    s=new Session(api,view,audio);
  }
  if(info.actual==='2d'&&mode!=='2d'&&!s.message){
    s.message='兼容2D渲染：'+info.reason;
  }
  try{Object.defineProperty(globalThis,'__SESSION__',{value:s,configurable:true});}catch{}
  globalThis.__TABLE_RENDERER_INFO__=info;
  if(view.setRoom&&view.walkAround){
    view.playerLed=true;
    if(!s.g.drill&&s.ready&&!s.placing)view.walkAround();
  }
  const hud=new Hud(view.ctx,s,box);
  const request=canvas.requestAnimationFrame?.bind(canvas)||requestAnimationFrame;
  let queued=false,hidden=false,closed=false,last=0,failures=0;
  // The WeChat screen canvas is multi-buffered and the client rotates those buffers on its own, so
  // every frame has to be painted: a loop that only wakes up on change hands the player an older —
  // sometimes empty — buffer, which is exactly the flicker and the table that occasionally vanishes.
  function schedule(){
    if(!queued&&!hidden&&!closed){queued=true;request(frame);}
  }
  function wake(){schedule();}
  // Swap the 3D surface for the flat one, keeping the session and the HUD on the same canvas.
  function downgrade(reason){
    if(view instanceof CanvasTable)return;
    info.actual='2d';
    info.reason=shortRendererReason(reason);
    globalThis.__TABLE_RENDERER_INFO__=info;
    try{
      const flat=new CanvasTable(canvas,current);
      if(s.g)flat.load(s.g);
      flat.preset(view.mode||'top');
      flat.ctx.setTransform(current.dpr,0,0,current.dpr,0,0);
      flat.cueIndex=s.cueIndex;
      s.orbit=false;s.view=flat;view=flat;hud.c=flat.ctx;
      if(reason&&!s.message)s.message='已切换平面渲染：'+reason;
      wake();
    }catch(e){
      if(failures++<3)console.error('downgrade',e);
    }
  }
  function frame(){
    queued=false;if(hidden||closed)return;
    if(view.failed)downgrade(view.reason);
    let animate=false;
    try{
      const now=Date.now(),dt=last?Math.min(.1,(now-last)/1000):0;last=now;
      if(s.editor){
        const {w,h,top,bottom}=current;
        s.editor.draw(view.ctx,w,h,top,bottom);schedule();return;
      }
      animate=s.advance(now,dt);
      let rolling=s.movie?s.movie.playing&&s.movie.game:s.g;
      if(s.demo&&s.panel==='acoustics'&&s.sound&&now-s.demo.start<1500){
        const v=s.demo.v*(1-(now-s.demo.start)/1500);
        rolling={moving:true,balls:[{x:0,vx:v,vz:0,rx:v,rz:0}]};animate=true;
      }else s.demo=null;
      audio.roll(s.sound?rolling:null,s.demo?null:view);
      // Draw the 3D scene, composite it and repaint the HUD on every single frame. The screen canvas
      // is multi-buffered and does not guarantee that an untouched buffer still holds the last
      // picture, so a partial update shows an older or empty buffer as flicker.
      if(s.placing&&!s.panel){
        view.savedInsets??=view.insets;
        view.insets={top:current.top+52,bottom:current.bottom+86};
      }else if(view.savedInsets){view.insets=view.savedInsets;view.savedInsets=null;}
      if(s.movie)view.insets={top:current.top+135,bottom:current.bottom+184,fitWidth:true};
      view.cueInset=current.bottom+86;
      view.draw({chalking:s.tips.job,coating:s.tips.at(s.cueIndex),power:s.power,spin:s.spin,stroke:s.stroke||0,assist:s.guide,placing:s.placing,
        waiting:!s.ready&&!s.shot,returning:s.returns?.[0],movie:s.movie});
      // Clear the rotated screen-canvas buffer with an opaque base first so translucent HUD gradients
      // never stack over different stale frames from the multi-buffer swapchain.
      const c2=view.ctx;
      if(c2&&c2.fillRect){c2.save();try{c2.setTransform(1,0,0,1,0,0);c2.globalAlpha=1;c2.globalCompositeOperation='source-over';c2.fillStyle='#0b1f1c';c2.fillRect(0,0,Math.ceil(current.w*current.dpr)+2,Math.ceil(current.h*current.dpr)+2);}finally{c2.restore();}}
      view.present();hud.draw();
    }catch(e){
      // A bad frame must never stop the loop and leave the player on a black screen.
      if(failures++<3)console.error('frame',e);
      if(!(view instanceof CanvasTable))downgrade(e&&e.message?e.message:String(e));
      else try{view.ctx.fillStyle='#061c19';view.ctx.fillRect(0,0,current.w,current.h);}catch(_){}
    }
    schedule();
  }
  s.wake=wake;s.pick=()=>photoFromAlbum(api,canvas);
  const image=canvas.createImage?.()||api.createImage?.();
  if(image){
    image.onload=()=>{hud.logo=image;wake();};
    image.src=rect?'/logo.png':'logo.png';
  }
  wake();
  return {...bindTouches(s,hud,wake),
    resize(rect){
      const next=bounds(api,rect);size(next);current=next;Object.assign(hud,next);
      view.configure(next);s.resetInput();wake();
    },
    hide(){hidden=true;s.demo=null;s.resetInput();view.stopWalk();s.save();audio.pause();},
    show(){hidden=false;last=0;wake();},
    close(){closed=true;s.save();audio.close();}
  };
}
