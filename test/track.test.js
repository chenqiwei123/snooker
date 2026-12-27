import test from 'node:test';
import assert from 'node:assert/strict';
import { TableCamera } from '../src/camera.js';
import { Session } from '../wx/session.js';
import { shaft } from '../src/stance.js';

const view=()=>Object.assign(new TableCamera(),{load(g){this.game=g;},roll(){},setRoom(){}});
const audio={unlock(){},play(){},speak(){},silence(){}};
const store=()=>{
  const data={};
  return {data,api:{getStorageSync:k=>data[k],setStorageSync:(k,v)=>{data[k]=v;}}};
};

function prone(){
  const {api}=store(),s=new Session(api,view(),audio),g=s.g;
  g.angle=0;
  s.view.preset('cue');s.view.width=390;s.view.height=709;s.view.load(g);
  const pose=shaft(g,{x:0,y:0});
  s.view.fixed=pose;s.view.frame(pose,1000);
  return {s,g,pose};
}

test('the prone eye stays down while the ball it is watching is still in frame',()=>{
  const {s,g}=prone();
  // A ball a metre and a bit straight down the line of the shot: the whole point of the stance.
  const b=g.balls.find(q=>!q.down&&q!==g.cue);
  b.x=g.cue.x+1.1;b.z=g.cue.z;
  g.report={first:g.balls.indexOf(b),pots:[]};
  s.cine={phase:'watch',at:1000-600};
  s.restance=true;
  s.settle(1600,16);
  assert.equal(s.cine.phase,'watch','still down on the cloth while the ball is framed');
  assert.equal(s.view.mode,'cue');
});

test('a ball that has left the narrow prone frame stands the player up to the overview',()=>{
  const {s,g}=prone();
  // Straight behind the eye: no amount of head turn inside the stance can ever show this ball, and
  // sitting there staring at the cloth is the "I cannot see the ball" complaint.
  const b=g.balls.find(q=>!q.down&&q!==g.cue);
  b.x=g.cue.x-2.6;b.z=g.cue.z;
  g.report={first:g.balls.indexOf(b),pots:[]};
  s.cine={phase:'watch',at:1000-600};
  s.restance=true;
  s.settle(1600,16);
  assert.equal(s.cine.phase,'overview','the shot is watched from the overview instead');
  assert.equal(s.view.mode,'top');
});

test('the frame is not yanked to the overview the instant the cue ball is struck',()=>{
  const {s,g}=prone();
  const b=g.balls.find(q=>!q.down&&q!==g.cue);
  b.x=g.cue.x-2.6;b.z=g.cue.z;
  g.report={first:g.balls.indexOf(b),pots:[]};
  s.cine={phase:'watch',at:1000};
  s.restance=true;
  s.settle(1180,16);
  assert.equal(s.cine.phase,'watch','a third of a second of prone follow-through is kept');
});
