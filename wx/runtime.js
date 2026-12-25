import { Session } from './session.js';
import { CanvasTable } from './canvas.js';
import { Hud } from './hud.js';
import { effects } from './audio.js';
import { bindTouches } from './controls.js';
import { size } from './surface.js';

function bounds(api,rect){
  const info=api.getWindowInfo?.()||api.getSystemInfoSync();
  const width=rect?.width||info.windowWidth,height=rect?.height||info.windowHeight;
  const scale=Math.min(width/390,height/670);
  const top=Math.max(8,api.getMenuButtonBoundingClientRect?.()?.top||info.safeArea?.top||info.statusBarHeight||8);
  return {scale,w:width/scale,h:height/scale,dpr:Math.min(2,(info.pixelRatio||2)*scale),
    top:top/scale,bottom:Math.max(10,(height-(info.safeArea?.bottom||height))/scale+5)};
}
export function run(api,canvas,webgl,rect){
  const box=bounds(api,rect);
  size(box);
  let view,current=box;
  try{view=webgl?.(canvas,box);}catch(e){view=null;}
  if(!view)view=new CanvasTable(canvas,box);
  const audio=effects(api),s=new Session(api,view,audio),hud=new Hud(view.ctx,s,box);
  const request=canvas.requestAnimationFrame?.bind(canvas)||requestAnimationFrame;
  let queued=false,hidden=false,closed=false,last=0,failures=0;
  function wake(){
    if(!queued&&!hidden&&!closed){queued=true;request(frame);}
  }
  // Swap the 3D surface for the flat one, keeping the session and the HUD on the same canvas.
  function downgrade(reason){
    if(view instanceof CanvasTable)return;
    try{
      const flat=new CanvasTable(canvas,current);
      if(s.g)flat.load(s.g);
      flat.preset(view.mode||'top');
      flat.ctx.setTransform(current.dpr,0,0,current.dpr,0,0);
      flat.cueIndex=s.cueIndex;
      s.view=flat;view=flat;hud.c=flat.ctx;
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
      animate=s.advance(now,dt);
      view.draw({power:s.power,spin:s.spin,stroke:s.stroke||0,assist:s.guide,placing:s.placing,
        waiting:!s.ready&&!s.shot,returning:s.returns?.[0],movie:s.movie});
      view.present();hud.draw();
    }catch(e){
      // A bad frame must never stop the loop and leave the player on a black screen.
      if(failures++<3)console.error('frame',e);
      if(!(view instanceof CanvasTable))downgrade(e&&e.message?e.message:String(e));
      else try{view.ctx.fillStyle='#061c19';view.ctx.fillRect(0,0,current.w,current.h);}catch(_){}
    }
    if(animate||view.failed)wake();
  }
  s.wake=wake;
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
    hide(){hidden=true;s.resetInput();s.save();audio.pause();},
    show(){hidden=false;last=0;wake();},
    close(){closed=true;s.save();audio.close();}
  };
}
