import { clamp } from '../src/game.js';
import { Stroke, rest } from '../src/stroke.js';
import { needCall } from '../src/rules.js';
const point=t=>[t.clientX??t.x,t.clientY??t.y];
export function bindTouches(s,hud,wake){
  function at(t){return point(t).map(a=>a/hud.scale);}
  const distance=ts=>{const [x,y]=at(ts[0]),[a,b]=at(ts[1]);return Math.hypot(x-a,y-b);};
  function update(d,x,y){
    const v=s.view;
    const delta=x-d.last;
    if(d.type==='power'){
      const q=clamp((x-d.left)/d.size,0,1);
      if(s.hand){
        const hit=s.hand.move(q,Date.now());
        if(hit){s.fire(hit);return;}
      }else s.power=Math.round(3+97*q);
    }else if(d.type==='spin'){
      const a=(x-d.cx)/d.r,b=(d.cy-y)/d.r,len=Math.max(1,Math.hypot(a,b));
      s.spin=Math.hypot(a,b)<.09?{x:0,y:0}:{x:a/len,y:b/len};
    }else if(d.type==='aim'&&s.ready&&!s.placing){
      if(v.mode==='cue')s.g.angle+=delta*.0018;
      else{
        const p=v.world(x,y),b=s.g.cue;
        if(p&&Math.hypot(p.z-b.z,p.x-b.x)>.03)s.g.angle=Math.atan2(p.z-b.z,p.x-b.x);
      }
    }else if(d.type==='look'&&v.fixed)v.look(delta,y-d.py);
    d.last=x;d.py=y;
  }
  function start(e){
    const v=s.view;
    if(s.sound)s.audio.unlock();
    const ts=e.touches;if(!ts?.length)return;
    if(ts.length>1){
      s.resetInput();
      if(!s.panel)s.drag={type:'zoom',dist:distance(ts)};
      return;
    }
    const [x,y]=at(ts[0]);
    const target=hud.hits.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
    if(!target&&s.panel)return;
    const type=target?.type||(v.fixed?'look':s.placing?'put':'aim');
    const d=s.drag={...target,type,x0:x,y0:y,last:x,py:y};
    if(type==='power'&&s.manual){
      if(needCall(s.g)&&s.g.match.call<0){s.panel='call';s.resetInput();wake();return;}
      s.hand=new Stroke(Date.now());s.hand.goal=rest;
    }
    update(d,x,y);wake();
  }
  function move(e){
    const v=s.view;
    const d=s.drag,ts=e.touches;
    if(!d||!ts?.length)return;
    const [x,y]=at(ts[0]);
    if(d.type==='zoom'&&ts.length>1){
      const [a,b]=at(ts[1]),next=distance(ts);
      if(d.dist>0&&next>0)v.magnify(next/d.dist,(x+a)/2,(y+b)/2);
      d.dist=next;
    }else if(d.type!=='button')update(d,x,y);
    wake();
  }
  function end(e){
    const d=s.drag;if(!d)return;
    const [x,y]=e.changedTouches?.length?at(e.changedTouches[0]):[d.last,d.py];
    if(d.type==='button'&&x>=d.x-4&&x<=d.x+d.w+4&&y>=d.y-4&&y<=d.y+d.h+4)d.action();
    if(d.type==='put')s.put(x,y);
    if(d.type==='power')update(d,x,y);
    s.resetInput();
    if(!s.panel)s.save();
    wake();
  }
  return {start,move,end,cancel:()=>{s.resetInput();wake();}};
}
