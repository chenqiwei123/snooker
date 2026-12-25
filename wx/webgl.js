import { View } from '../src/view.js';
import { size,canvasElement } from './surface.js';

// One visible surface in a mini game. The main canvas stays Canvas 2D for its whole life and
// only ever receives the finished 3D frame plus the HUD. If WebGL cannot start, or bloats the
// first real frame into a black sheet, the view raises `failed` and runtime swaps in the flat
// CanvasTable so the player never sits on a blank screen.
export function gameView(canvas,box){
  size(box);
  let room,view;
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
  }catch(e){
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
    view.insets={top:b.top+101,bottom:b.bottom+156};
  };
  view.configure(box);
  view.ctx=ctx;
  let checked=false;
  view.present=()=>{
    if(view.failed)return;
    try{
      ctx.drawImage(room,0,0,view.width,view.height);
      if(!checked&&view.game){
        checked=true;
        // A WebGL surface that rasterises nothing leaves a near-black sheet; probe the table once.
        const step=Math.max(1,Math.round(view.width*view.dpr*.12));
        let lit=false;
        for(const [x,y] of [[.5,.36],[.5,.5],[.3,.44],[.7,.44]]){
          const d=ctx.getImageData(Math.round(view.width*x*view.dpr),Math.round(view.height*y*view.dpr),step,step).data;
          for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>90){lit=true;break;}
          if(lit)break;
        }
        if(!lit)throw new Error('3D 首帧为空');
      }
    }catch(e){
      view.failed=true;view.reason=e&&e.message?e.message:String(e);
    }
  };
  return view;
}
