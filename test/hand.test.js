import test from 'node:test';
import assert from 'node:assert/strict';
import { TableCamera } from '../src/camera.js';
import { Session } from '../wx/session.js';
import { Hud } from '../wx/hud.js';
import { Vector3 } from 'three';

const view=()=>Object.assign(new TableCamera(),{load(g){this.game=g;},roll(){},setRoom(){}});
const audio={unlock(){},play(){},speak(){},silence(){}};
const store=()=>{
  const data={};
  return {data,api:{getStorageSync:k=>data[k],setStorageSync:(k,v)=>{data[k]=v;}}};
};
const ctx=new Proxy({fillText(){},measureText:t=>({width:t.length*8}),createLinearGradient:()=>({addColorStop(){}})},
  {get:(o,k)=>o[k]??(()=>{})});

test('the prone frame keeps the cue ball on the centre line from every table position',()=>{
  const {api}=store(),s=new Session(api,view(),audio);
  const g=s.g;
  // Real stances, not just the middle: left rail, right rail, head string, both diagonals.
  for(const c of [{x:0,z:0,a:0},{x:-1.16,z:.42,a:.6},{x:1.16,z:-.42,a:2.4},{x:.4,z:.55,a:-1.1},{x:-.3,z:-.58,a:3.6}]){
    const p={x:c.x,z:c.z,dx:Math.cos(c.a),dz:Math.sin(c.a),a:c.a,rise:.15,L:g.bed.L,W:g.bed.W};
    s.view.preset('cue');
    s.view.width=390;s.view.height=709;
    s.view.frame(p,1000);
    const ball=new Vector3(c.x,.028,c.z).project(s.view.camera);
    assert.ok(Math.abs(ball.x)<.06,'cue ball must stay centred, ndc.x='+ball.x.toFixed(3)+' at '+JSON.stringify(c));
  }
});

test('switching the stroke side never moves the prone camera',()=>{
  const {api}=store(),s=new Session(api,view(),audio);
  const g=s.g;
  const p={x:.2,z:-.3,dx:.9,dz:.44,a:.45,rise:.15,L:g.bed.L,W:g.bed.W};
  s.view.preset('cue');s.view.width=390;s.view.height=709;
  s.view.frame(p,1000);
  const eye=s.view.camera.position.clone(),aim=s.view.camera.quaternion.clone();
  s.setSide('left');
  s.view.frame(p,1000);
  assert.ok(eye.distanceTo(s.view.camera.position)<1e-6,'the eye does not move');
  const turn=aim.angleTo(s.view.camera.quaternion);
  assert.ok(turn<1e-6,'the aim line does not rotate, turn='+turn);
});

test('the stroke bar sits on the handed edge of the screen and is dragged vertically',()=>{
  const {api}=store(),s=new Session(api,view(),audio);
  const hud=new Hud(ctx,s,{w:390,h:844,top:48,bottom:28,scale:1});
  hud.draw();
  const right=hud.hits.find(h=>h.type==='power');
  assert.equal(right.axis,'y','the stroke axis is vertical');
  assert.ok(right.x>250,'right-handed bar hugs the right side, x='+right.x);
  assert.ok(right.h>right.w*3,'the bar is a tall strip, '+right.w+'x'+right.h);
  assert.ok(right.bottom>right.y+right.h-1,'the bar reports the bottom end for the drag mapping');
  s.setSide('left');
  hud.hits=[];
  hud.draw();
  const left=hud.hits.find(h=>h.type==='power');
  assert.ok(left.x<100,'left-handed bar hugs the left side, x='+left.x);
});

test('the chosen side survives a restart',()=>{
  const {api}=store();
  const s=new Session(api,view(),audio);
  assert.equal(s.side,'right','right-handed by default');
  assert.equal(s.view.hand,1);
  s.setSide('left');
  assert.equal(s.view.hand,-1,'the camera mirrors immediately');
  const again=view(),s2=new Session(api,again,audio);
  assert.equal(s2.side,'left','the choice is stored with the other settings');
  assert.equal(again.hand,-1);
});
