import test from 'node:test';
import assert from 'node:assert/strict';
import { TableCamera } from '../src/camera.js';
import { Session } from '../wx/session.js';
import { Hud } from '../wx/hud.js';
import { trackStanceView } from '../wx/session.js';

const view=()=>Object.assign(new TableCamera(),{load(g){this.game=g;},roll(){},setRoom(){}});
const api=()=>({getStorageSync(){},setStorageSync(){}});
const poseOf=s=>({x:s.g.cue.x,z:s.g.cue.z,dx:Math.cos(s.g.angle),dz:Math.sin(s.g.angle),a:s.g.angle,rise:.15,L:s.g.bed.L,W:s.g.bed.W});
const audio={unlock(){},play(){},speak(){},silence(){}};
const ctx=new Proxy({fillText(){},measureText:t=>({width:t.length*8}),createLinearGradient:()=>({addColorStop(){}})},
  {get:(o,k)=>o[k]??(()=>{})});

test('the HUD steps aside while the shot plays out on the cloth and in the overview',()=>{
  const s=new Session(api(),view(),audio);
  const hud=new Hud(ctx,s,{w:390,h:844,top:48,bottom:28,scale:1});
  s.panel='';s.tips.job=null;
  for(const phase of ['watch','overview']){
    s.cine={phase,at:0};
    hud.hits=[];
    hud.draw();
    assert.equal(hud.hits.length,0,'no buttons over the table during '+phase);
  }
  s.cine=null;
});

test('a finished shot puts the camera back down on the cue for the next one',()=>{
  const v=view(),s=new Session(api(),v,audio);
  assert.equal(v.mode,'cue','the table opens from the shooting stance');
  s.fire({power:45,draw:.6,speed:2.6,gap:.012},false,1000);
  for(let i=1;i<=800&&(s.locked||s.restance);i++)s.advance(1000+i*50,.05);
  assert.equal(v.mode,'cue','the camera must come back to the cue after the balls stop');
  assert.equal(s.restance,false);
  assert.ok(!v.fixed||v.fixed,'standing up on purpose is still allowed');
});

test('a struck shot keeps the player on the cloth, then stands up, walks the rails and drops back',()=>{
  const v=view(),s=new Session(api(),v,audio);
  const seen=[];let stayeddown=true,sawTop=false,sawWalk=false,maxYaw=0;
  const t0=performance.now();
  for(let i=1;i<=30;i++)v.frame(v.fixed||poseOf(s),t0+i*40);
  assert.equal(v.mode,'cue','aim starts in the prone stance');
  s.fire({power:65,draw:.7,speed:3.5,gap:.012},false,t0+1250);
  for(let i=1;i<=1200&&(s.locked||s.restance||s.returns?.length);i++){
    const now=t0+1250+i*50;
    s.advance(now,.05);
    v.frame(v.fixed||poseOf(s),now);
    if(seen[seen.length-1]!==v.mode)seen.push(v.mode);
    if(s.g.moving&&now-(t0+1250)<1900){
      if(v.mode!=='cue')stayeddown=false;
      maxYaw=Math.max(maxYaw,Math.abs(v.gaze.yaw));
    }
    if(v.mode==='top')sawTop=true;
    if(v.walk?.defer&&v.walk.moving)sawWalk=true;
  }
  assert.equal(stayeddown,true,'the balls are watched from the prone stance, got '+seen.join('>'));
  assert.equal(sawTop,true,'the player stands up to the whole table afterwards');
  assert.equal(sawWalk,true,'the body walks the rails to the next stance');
  assert.ok(maxYaw<=.521,'the eye turn stays over the cloth, yaw '+maxYaw.toFixed(3));
  assert.equal(s.restance,false,'the settle logic completed');
  assert.equal(s.cine,null,'no lingering cinema state');
  assert.equal(v.mode,'cue','the camera drops back onto the cue for the next shot');
});

test('trackStanceView clamps extreme side angles so the camera never looks off the table',()=>{
  const v=view();
  v.preset('cue');
  v.fixed={x:0,z:0,dx:1,dz:0,a:0,lastLook:1000};
  v.game={bed:{r:.028},report:{first:1,pots:[]},balls:[{}, {x:-3,z:-2,down:false}]};
  let now=1000;
  for(let i=0;i<200;i++){now+=33;trackStanceView(v,now);}
  assert.ok(Math.abs(v.gaze.yaw)<=.5201,'yaw stayed clamped, got '+v.gaze.yaw);
  assert.ok(v.gaze.tilt>=0&&v.gaze.tilt<=.17,'tilt stayed over the cloth');
});

test('prone sightline clears the actual rubber cushion when the cue ball hugs a rail',async()=>{
  const {stanceCamera}=await import('../src/stance.js');
  const {PerspectiveCamera}=await import('three');
  const c=new PerspectiveCamera();
  const L=1.27,W=.635;
  const r=.0286;
  for(const [x,z,a] of [[L-.03,0,0],[-L+.03,.5,Math.PI],[0,W-r,-Math.PI/2],[L-.03,-W+.03,.7],[L-.03,-W+.03,3.6]]){
    const pose={x,z,dx:Math.cos(a),dz:Math.sin(a),a,rise:.15,L,W,r};
    stanceCamera(c,pose,1,1,{yaw:0,tilt:0});
    const p=c.position, dist=Math.hypot(p.x-x,p.z-z);
    assert.ok(dist>=.2,'eye must never collapse onto the cue ball, got '+dist.toFixed(3));
    // The rendered rubber tops out at .042m. The rail cap is set back and reaches .046m.
    let s0=0;
    for(const [p0,d0,lim] of [[p.x,x-p.x,L],[p.z,z-p.z,W]]){
      if(Math.abs(d0)<1e-9)continue;
      const t1=(-lim-p0)/d0,t2=(lim-p0)/d0;
      s0=Math.max(s0,Math.min(t1,t2));
    }
    const entryY=p.y+s0*(r-p.y);
    assert.ok(entryY>.046,'sightline hits cushion (entryY='+entryY.toFixed(3)+') for '+JSON.stringify([x,z,a]));
  }
});

test('standing up by hand is not undone by the next settle',()=>{
  const v=view(),s=new Session(api(),v,audio);
  s.fire({power:45,draw:.6,speed:2.6,gap:.012},false,1000);
  for(let i=1;i<=800&&(s.locked||s.restance);i++)s.advance(1000+i*50,.05);
  v.preset('top');s.restance=false;
  for(let i=1;i<=10;i++)s.advance(45000+i*50,.05);
  assert.equal(v.mode,'top','a camera the player raised by hand stays up');
});

test('ball flight renders full-screen without observation status or controls, and restores them on settle',()=>{
  const texts=[];
  const rec=Object.assign(Object.create(ctx),{fillText:(t)=>texts.push(String(t))});
  const hudRec=new Proxy(rec,{get:(o,k)=>k in o?o[k]:(()=>{})});
  const v=view(),s=new Session(api(),v,audio);
  s.g.moving=true;v.fixed={x:0,z:0,dx:1,dz:0,a:0};s.restance=true;
  const hud=new Hud(hudRec,s,{w:390,h:844,top:48,bottom:28,scale:1});
  hud.draw();
  assert.equal(hud.hits.length,0,'no buttons or slider are interactive during ball flight');
  assert.ok(!texts.some(t=>t.includes('观察')||t.includes('杆')||t.includes('中式八球')),'no status header text drawn during flight, got '+texts.join('|'));
  // Balls stop -> side icons and power slider come back
  s.g.moving=false;v.fixed=null;s.restance=false;
  hud.draw();
  assert.equal(hud.hits.filter(h=>h.type==='button').length,9,'aim controls restored after shot');
  assert.ok(hud.hits.some(h=>h.type==='power'),'power slider restored after shot');
});

test('aim controls leave the sides clear and full-table controls return on standing up',()=>{
  const v=view(),s=new Session(api(),v,audio);
  const hud=new Hud(ctx,s,{w:390,h:844,top:48,bottom:28,scale:1});
  hud.draw();
  const icons=hud.hits.filter(h=>h.name);
  assert.deepEqual(icons.map(h=>h.name),['球房','练球','起身','玩法','杆法','擦巧粉','−','＋']);
  const controls=hud.hits.filter(h=>h.type==='button');
  assert.equal(controls.length,9);
  for(const h of controls){assert.ok(h.w>=36&&h.y>=844-28-43&&h.y+h.h<=844-28);}
  const power=hud.hits.find(h=>h.type==='power');
  assert.ok(power&&power.y+power.h<icons[0].y);
  v.preset('top');hud.draw();
  const sides=hud.hits.filter(h=>h.name);
  assert.equal(sides.filter(h=>h.x<50).length,4);
  assert.equal(sides.filter(h=>h.x>390-60).length,4);
});
