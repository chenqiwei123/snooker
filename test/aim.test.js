import test from 'node:test';
import assert from 'node:assert/strict';
import { TableCamera } from '../src/camera.js';
import { Session } from '../wx/session.js';
import { bindTouches } from '../wx/controls.js';
import { shaft } from '../src/stance.js';
import { Vector3 } from 'three';

const view=()=>Object.assign(new TableCamera(),{load(g){this.game=g;},roll(){},setRoom(){}});
const audio={unlock(){},play(){},speak(){},silence(){}};
const store=()=>{
  const data={};
  return {data,api:{getStorageSync:k=>data[k],setStorageSync:(k,v)=>{data[k]=v;}}};
};

function setup(){
  const {api}=store(),s=new Session(api,view(),audio);
  s.view.preset('cue');
  s.view.width=390;s.view.height=709;
  s.view.load(s.g);
  return s;
}
const pose=g=>shaft(g,{x:0,y:0});
const screen=(v,q)=>{
  const p=new Vector3(q.x,.028,q.z).project(v.camera);
  return {x:(p.x+1)*.5*v.width,y:(1-p.y)*.5*v.height,ndc:p};
};
const tap=(s,x,y)=>{
  const hud={scale:1,hits:[]};
  const t=bindTouches(s,hud,()=>{});
  t.start({touches:[{clientX:x,clientY:y}]});
  t.end({changedTouches:[{clientX:x,clientY:y}]});
};

test('tapping a ball in the prone view aims at that ball, not the cloth around it',()=>{
  const s=setup(),g=s.g;
  // Look straight down the table first, then pick a ball that sits well off that line.
  g.angle=0;
  s.view.frame(pose(g),1000);
  let target=null;
  for(const q of g.balls){
    if(q.down||q===g.cue)continue;
    const p=screen(s.view,q);
    if(Math.abs(p.ndc.x)>.25&&p.ndc.z<1){target=q;break;}
  }
  assert.ok(target,'the break set has a ball off the line of the cue');
  const at=screen(s.view,target);
  tap(s,at.x,at.y);
  const want=Math.atan2(target.z-g.cue.z,target.x-g.cue.x);
  let d=Math.abs(g.angle-want)%(2*Math.PI);
  if(d>Math.PI)d=2*Math.PI-d;
  assert.ok(d<.02,'the tap turns the cue onto the ball, off by '+(d*180/Math.PI).toFixed(1)+'°');
  s.view.frame(pose(g),1100);
  const now=screen(s.view,target);
  assert.ok(Math.abs(now.ndc.x)<.06,'the ball the player tapped ends up on the centre line, x='+now.ndc.x.toFixed(3));
  assert.ok(Math.abs(now.ndc.y)<.5,'and inside the frame vertically, y='+now.ndc.y.toFixed(3));
});

test('tapping empty cloth still turns the cue toward the point that was touched',()=>{
  const s=setup(),g=s.g;
  g.angle=0;
  s.view.frame(pose(g),1000);
  // A spot on the cloth a good way off the current line, and clear of every ball.
  const spot={x:g.cue.x+1.1,z:g.cue.z+.75};
  const p=screen(s.view,spot);
  tap(s,p.x,p.y);
  const want=Math.atan2(spot.z-g.cue.z,spot.x-g.cue.x);
  let d=Math.abs(g.angle-want)%(2*Math.PI);
  if(d>Math.PI)d=2*Math.PI-d;
  assert.ok(d<.12,'the cue swung toward the touched cloth point, off by '+(d*180/Math.PI).toFixed(1)+'°');
});

test('a drag started on the cloth still fine-tunes instead of snapping again',()=>{
  const s=setup(),g=s.g;
  g.angle=0;
  s.view.frame(pose(g),1000);
  const spot={x:g.cue.x+1.2,z:g.cue.z+.2};
  const p=screen(s.view,spot);
  tap(s,p.x,p.y);
  const aimed=g.angle;
  const hud={scale:1,hits:[]};
  const t=bindTouches(s,hud,()=>{});
  // Press on the same ball, then slide 12px sideways: that must nudge, not re-snap.
  t.start({touches:[{clientX:p.x,clientY:p.y}]});
  const after=g.angle;
  t.move({touches:[{clientX:p.x+12,clientY:p.y}]});
  const moved=g.angle-after;
  t.end({changedTouches:[{clientX:p.x+12,clientY:p.y}]});
  assert.ok(Math.abs(moved)<.06,'a small slide only nudges the aim, moved '+(moved*180/Math.PI).toFixed(2)+'°');
  assert.ok(Math.abs(after-aimed)<1e-9,'pressing again does not re-aim when the ball is already under the finger');
});

