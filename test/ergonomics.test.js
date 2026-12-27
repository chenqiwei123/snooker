import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {TableCamera} from '../src/camera.js';
import {Practice} from '../src/game.js';
import {shaft} from '../src/stance.js';
import {Session,trackStanceView} from '../wx/session.js';
import {bindTouches} from '../wx/controls.js';
import {Hud} from '../wx/hud.js';

const spin={x:0,y:0};
const ev=(x,y)=>({touches:[{x,y}],changedTouches:[{x,y}]});
function setup(){
  const v=Object.assign(new TableCamera(),{width:390,height:844,now:()=>1000,load(g){this.game=g;}});
  const s=new Session({getStorageSync(){},setStorageSync(){}},v,{unlock(){}});
  const labels=[];
  const ctx=new Proxy({fillText:t=>labels.push(t),measureText:t=>({width:t.length*8})},{get:(o,k)=>o[k]??(()=>{})});
  const hud=new Hud(ctx,s,{w:390,h:844,top:48,bottom:28,scale:1});
  const t=bindTouches(s,hud,()=>{});
  v.frame(shaft(s.g,spin),1000);
  return {v,s,t,hud,labels,g:s.g};
}

test('a drag goes 32 cm per 100 pixels with no travel after release, cancel, or reversal',()=>{
  const {v,t}=setup();
  v.walkAround();
  const w=v.walk;
  for(const action of ['end','cancel']){
    const p=w.dist;
    t.start(ev(110,360));t.move(ev(210,360));
    assert.ok(Math.abs(w.dist-p+.32)<1e-8);
    w.walkTo(1020);w.walkTo(1070);
    assert.ok(Math.abs(w.dist-p+.32)<1e-8);
    t.move(ev(166,360));t[action](ev(166,360));
    const stop=w.dist;
    for(let n=0;n<90;n++)w.walkTo(1100+n*20);
    assert.equal(w.dist,stop);assert.equal(w.stride,0);assert.ok(!w.moving);
  }
  let taps=0;
  v.sight=()=>taps++;
  t.start(ev(150,342));t.move(ev(110,342));t.move(ev(150,342));t.end(ev(150,342));
  assert.equal(taps,0,'returning to the start of a drag is not a tap');
});

test('hold buttons take small steps, stop on release or interruption, and a tap cancels a walk',()=>{
  const {v,g,t,hud}=setup();
  v.walkAround();hud.draw();
  const w=v.walk;
  for(const h of hud.hits.filter(h=>h.step)){
    const start=w.dist,e=ev(h.x+h.w/2,h.y+h.h/2);
    t.start(e);
    for(let k=1;k<=20;k++)w.walkTo(1000+50*k);
    const moved=w.dist;
    assert.ok(Math.abs((moved-start)*h.step-.665)<1e-8);
    if(h.step>0)t.end(e);else t.cancel();
    w.walkTo(3000);
    assert.equal(w.dist,moved);assert.ok(!w.moving);
  }
  w.target(g,Math.PI*.67);w.walkTo(3040);
  assert.ok(w.moving);
  const p=w.dist;
  v.sight=()=>assert.fail('tap during automatic walking set another destination');
  t.start(ev(160,330));t.end(ev(160,330));w.walkTo(4000);
  assert.equal(w.dist,p);assert.ok(!w.moving);
});

test('the white and the length of the shooting line fit above the controls on every cushion',()=>{
  const v=new TableCamera();
  for(const table of ['eight','snooker']){
    const g=v.game=new Practice(table),{r,L,W}=g.bed;
    v.preset('cue');
    for(const [width,height,inset] of [[1600,900,0],[390,844,160],[375,618,160],[320,568,160],[640,320,90],[390,670,144]]){
      Object.assign(v,{width,height,cueInset:inset});
      for(const gap of [r,.045,.08,.13,.22,.36,.50]){
        for(const [x,z,angle] of [[-L+gap,0,0],[L-gap,0,Math.PI],[.31,W-gap,-Math.PI/2],[-.3,-W+gap,Math.PI/2],
          [-L+gap,-W+gap,Math.atan2(W,L)],[L-gap,-W+gap,Math.atan2(W,-L)]]){
          g.cue.x=x;g.cue.z=z;g.angle=angle;
          const p=shaft(g,spin),{dx,dz}=p;
          v.frame(p,1000);
          const end=Math.min((L-r-Math.sign(dx)*x)/Math.abs(dx),(W-r-Math.sign(dz)*z)/Math.abs(dz));
          for(const distance of [0,Math.min(1,end),end]){
            const q=new Vector3(x+distance*dx,r,z+distance*dz);
            const extent=Math.asin(r/q.distanceTo(v.camera.position));
            const bottom=Math.tan(Math.atan2(p.eyeHeight-r,p.eyeBack+distance)-p.eyePitch+extent)/Math.tan(v.camera.fov*Math.PI/360);
            q.project(v.camera);
            assert.ok(Math.abs(q.x)<1e-6&&q.z<1&&q.z>0&&q.y<.83&&q.y>-.68);
            assert.ok((bottom+1)*.5*height<=height-inset+.01,'near ball touches the control area');
          }
        }
      }
    }
  }
});

test('a vertical drag starting on a coloured ball moves only the eyes, and reset restores exact aim',()=>{
  const {v,g,s,hud,t,labels}=setup();
  v.zoom=1.2;
  const a=g.angle,p=shaft(g,spin);
  v.frame(p,1000);hud.draw();
  const eye=v.camera.position.clone(),rotation=v.camera.quaternion.clone();
  const target=g.balls.find(q=>!q.down&&q!==g.cue&&Math.abs(q.z-g.cue.z)>.03);
  const screen=new Vector3(target.x,g.bed.r,target.z).project(v.camera);
  const x=(1+screen.x)*v.width/2,y=(1-screen.y)*v.height/2;
  t.start(ev(x,y));t.move(ev(x+2,y+2));t.move(ev(x+3,y+64));t.move(ev(x-110,y+65));
  hud.draw();assert.equal(hud.hits.length,0);
  t.end(ev(x-110,y+65));hud.draw();
  assert.ok(v.scanning&&v.gaze.yaw>0&&v.gaze.tilt<0);assert.equal(g.angle,a);
  assert.ok(labels.includes('回正瞄准'));assert.equal(hud.hits.length,1);
  v.frame(p,1100);assert.deepEqual(v.camera.position,eye);
  assert.ok(v.camera.quaternion.angleTo(rotation)>.01);
  v.look(5000,-5000);assert.ok(Math.abs(v.gaze.yaw)<=.86&&v.gaze.tilt<=.4);
  v.magnify(1.1,190,400);
  s.fire({draw:.8,speed:2,gap:.03,power:40});assert.ok(!s.shot);
  const home=hud.hits[0],e=ev(home.x+10,home.y+10);
  t.start(e);t.end(e);v.frame(p,1200);
  assert.ok(!v.scanning);assert.equal(g.angle,a);assert.equal(v.zoom,1.2);
  assert.ok(v.camera.quaternion.equals(rotation));
  t.start(ev(125,340));t.move(ev(148,341));t.end(ev(148,341));
  assert.ok(g.angle>a&&!v.scanning);
});

test('manual head movement during a shot takes priority over tracking without extending the deadline',()=>{
  const {v,g}=setup();
  v.lock(spin,1000);g.moving=true;
  g.report={first:1,pots:[]};
  v.look(95,65);const gaze={...v.gaze};
  assert.ok(trackStanceView(v,1500));
  assert.ok(!v.standIfDue(2200,false));
  assert.deepEqual(v.gaze,gaze);
  assert.ok(v.standIfDue(4000,false));
  assert.equal(v.mode,'free');
});
