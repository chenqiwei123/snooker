import * as T from 'three';
import { clamp } from '../src/game.js';
import { Stroke, rest } from '../src/stroke.js';
import { needCall } from '../src/rules.js';
const point=t=>[t.clientX??t.x,t.clientY??t.y];
const pv=new T.Vector3();
export function bindTouches(s,hud,wake){
  function at(t){return point(t).map(a=>a/hud.scale);}
  // Resolve a deliberate tap only on release. A drag can start on a
  // ball without snapping the cue before the gesture is known.
  function aimAt(v,x,y){
    const g=s.g,b=g.cue;
    let pick=null,best=34*34;
    for(const q of g.balls){
      if(q.down||q===b)continue;
      pv.set(q.x,.028,q.z).project(v.camera);
      if(pv.z>1||pv.z< -1)continue;
      const px=(pv.x+1)*.5*v.width,py=(1-pv.y)*.5*v.height,dd=(px-x)**2+(py-y)**2;
      if(dd<best){best=dd;pick=q;}
    }
    if(pick){v.aimAngle(Math.atan2(pick.z-b.z,pick.x-b.x));return true;}
    const p=v.world(x,y);
    if(p&&Math.hypot(p.z-b.z,p.x-b.x)>.35){v.aimAngle(Math.atan2(p.z-b.z,p.x-b.x));return true;}
    return false;
  }
  const distance=ts=>{const [x,y]=at(ts[0]),[a,b]=at(ts[1]);return Math.hypot(x-a,y-b);};
  function update(d,x,y){
    const v=s.view;
    let delta=x-d.last,dy=y-d.py;
    if(d.type==='aim'&&v.mode==='cue'&&s.ready&&!d.moved){
      const dx=x-d.x0;
      dy=y-d.y0;
      if(Math.hypot(dx,dy)<5)return;
      d.moved=true;delta=dx;
      if(Math.abs(dy)>Math.abs(dx)*1.2){
        d.type='look';v.startScan();
      }
    }
    if(d.walking){
      if(!d.moved&&Math.hypot(x-d.x0,y-d.y0)<5)return;
      d.moved=true;
    }
    if(d.type==='power'){
      const q=d.axis==='y'?clamp((d.bottom-y)/d.size,0,1):clamp((x-d.left)/d.size,0,1);
      if(s.hand){
        const hit=s.hand.move(q,Date.now());
        if(hit){s.fire(hit);return;}
      }
    }else if(d.type==='spin'){
      const a=(x-d.cx)/d.r,b=(d.cy-y)/d.r,len=Math.max(1,Math.hypot(a,b));
      s.spin=Math.hypot(a,b)<.09?{x:0,y:0}:{x:a/len,y:b/len};
    }else if(d.type==='aim'&&s.ready&&!s.placing){
      if(v.mode==='cue')v.aimAngle(s.g.angle+delta*.0018);
      else if(!d.pick){
        const p=v.world(x,y),b=s.g.cue;
        if(p&&Math.hypot(p.z-b.z,p.x-b.x)>.03)s.g.angle=Math.atan2(p.z-b.z,p.x-b.x);
      }
    }else if(d.type==='put')s.put(x,y);
    else if(d.type==='orbit')v.orbit(delta,dy);
    else if(d.type==='look'&&(v.fixed||v.scanning))v.look(delta,dy);
    d.last=x;d.py=y;
  }
  function start(e){
    const v=s.view;
    if(s.tips?.job||v.entry||v.walk?.defer)return;
    if(s.sound)s.audio.unlock();
    const ts=e.touches;if(!ts?.length)return;
    if(s.editor){
      if(ts.length===1)s.editor.start(...at(ts[0]));else s.editor.drag=null;
      wake();return;
    }
    if(v.visit&&ts.length>1)return;
    if(ts.length>1){
      s.resetInput();
      if(!s.panel&&!s.placing){
        const [a,b]=at(ts[0]),[x,y]=at(ts[1]);
        if(v.walk)v.stopWalk();
        s.drag={type:'zoom',dist:distance(ts),cx:(a+x)/2,cy:(b+y)/2};
      }
      return;
    }
    const [x,y]=at(ts[0]);
    const target=hud.hits.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
    if(!target&&v.visit){
      s.drag={type:'face',last:x,py:y};v.lookHere(x,y);wake();return;
    }
    if(!target&&(s.panel||s.movie))return;
    const type=target?.type||(s.orbit||v.walk||v.detail?'orbit':v.fixed||v.scanning?'look':s.placing?'put':'aim');
    const d=s.drag={...target,type,x0:x,y0:y,last:x,py:y};
    if(d.step){v.holdStep(d.step);wake();return;}
    if(type==='orbit'&&v.walk){
      d.walking=true;d.stopping=!!(v.walk.selected&&v.walk.moving);
      v.stopWalk();
    }
    if(type==='aim'&&v.mode!=='cue'&&s.ready&&!s.placing&&aimAt(v,x,y))d.pick=true;
    if(type==='power'){
      if(!s.ready){s.resetInput();return;}
      if(needCall(s.g)&&s.g.match.call<0){s.panel='call';s.resetInput();wake();return;}
      s.hand=new Stroke(Date.now());s.hand.goal=rest;
    }
    update(d,x,y);wake();
  }
  function move(e){
    const v=s.view;
    const d=s.drag,ts=e.touches;
    if(s.editor&&ts?.length){s.editor.move(...at(ts[0]));wake();return;}
    if(!d||!ts?.length)return;
    const [x,y]=at(ts[0]);
    if(d.type==='face'){v.lookHere(x,y);wake();return;}
    if(d.type==='zoom'&&ts.length>1){
      const [a,b]=at(ts[1]),next=distance(ts);
      const cx=(x+a)/2,cy=(y+b)/2,dx=cx-d.cx,dy=cy-d.cy;
      if(v.mode==='cue'&&(s.ready||v.fixed)&&Math.hypot(dx,dy)>Math.abs(next-d.dist)*.6+1)v.look(dx,dy);
      if(d.dist>0&&next>0)v.magnify(next/d.dist,cx,cy);
      Object.assign(d,{dist:next,cx,cy});
    }else if(d.type!=='button')update(d,x,y);
    wake();
  }
  function end(e){
    if(s.editor){
      if(e.changedTouches?.length)s.editor.end(...at(e.changedTouches[0]));
      else s.editor.drag=null;
      wake();return;
    }
    const d=s.drag;if(!d)return;
    const [x,y]=e.changedTouches?.length?at(e.changedTouches[0]):[d.last,d.py];
    if(d.walking){
      s.view.stopWalk();d.walking=false;
      if(!d.stopping&&!d.moved&&Math.hypot(x-d.x0,y-d.y0)<5)s.view.sight(x,y);
    }
    if(d.type==='aim'&&s.view.mode==='cue'&&s.ready&&!d.moved&&Math.hypot(x-d.x0,y-d.y0)<5)aimAt(s.view,x,y);
    if(d.type==='button'&&!d.step&&x>=d.x-4&&x<=d.x+d.w+4&&y>=d.y-4&&y<=d.y+d.h+4)d.action();
    if(d.type==='put')s.put(x,y);
    if(d.type==='power')update(d,x,y);
    s.resetInput();
    if(!s.panel)s.save();
    wake();
  }
  return {start,move,end,cancel:()=>{if(s.editor)s.editor.drag=null;s.resetInput();wake();}};
}
