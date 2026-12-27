import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Practice} from '../src/game.js';
import {TableCamera} from '../src/camera.js';
import {View} from '../src/view.js';
import {RoomProbe} from '../src/optics.js';
import {TableLens} from '../src/lens.js';
import {bridge} from '../src/glove.js';
import {Hud} from '../wx/hud.js';
import {Session} from '../wx/session.js';
import {bindTouches} from '../wx/controls.js';
import {begin} from '../src/rules.js';

const spin={x:0,y:0};
const options={spin,assist:true,power:55};
function dummyCanvas(){
  const grad={addColorStop(){}};
  const c=new Proxy({createRadialGradient:()=>grad,createLinearGradient:()=>grad,measureText:()=>({width:48})},
    {get:(o,k)=>o[k]??(()=>{})});
  return {getContext:()=>c};
}
function testView(t){
  const doc=globalThis.document;
  globalThis.document={createElement:dummyCanvas};
  t.after(()=>{globalThis.document=doc;});
  const view=Object.setPrototypeOf(new TableCamera(),View.prototype);
  let target=null;
  const renderer={
    getRenderTarget:()=>target,setRenderTarget(x){target=x;},
    getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,xr:{enabled:false},
    coordinateSystem:T.WebGLCoordinateSystem,shots:[],
    render(scene){
      this.shots.push({cube:!!target?.isWebGLCubeRenderTarget,table:view.active.root.visible,
        rig:view.loft?.lamp.visible,post:scene===view.lens.filter});
    }
  };
  Object.assign(view,{renderer,scene:new T.Scene(),classic:new T.Group(),tables:new Map(),
    width:1280,height:720,probe:new RoomProbe(128),lens:new TableLens()});
  view.scene.add(view.classic);view.preset('free');
  return view;
}

for(const mode of ['eight','snooker']){
  test(mode+' 反射采集隔离球桌与灯架，静止运杆只更新前景，恢复上下文可重新采集',t=>{
    const v=testView(t),g=new Practice(mode);
    v.load(g);v.setRoom(true);v.immerse(false);v.draw(options);
    const {shots}=v.renderer,{m,root,floor}=v.active,u=m.optics;
    assert.equal(shots.filter(x=>x.cube).length,6);
    assert.ok(shots.every(x=>!x.cube||(!x.table&&!x.rig)));
    assert.ok(root.visible&&floor.visible&&floor.parent===root&&v.loft.root.visible&&v.loft.lamp.visible);
    assert.ok(!v.lens.page.visible&&!v.lens.disabled&&u.roomImage.value?.isCubeTexture);
    assert.equal(u.count.value,g.balls.length);
    const start=u.cueOrigin.value.clone();
    assert.ok(start.w>0);
    const passes=shots.length;
    v.draw({...options,stroke:.09});
    assert.equal(shots.length,passes+1);
    assert.ok(Math.abs(start.x-u.cueOrigin.value.x)>.08);
    g.angle+=.1;v.draw(options);
    assert.equal(shots.filter(x=>x.post).length,2);
    v.probe.invalidate();v.draw(options);
    assert.equal(shots.filter(x=>x.cube).length,12);
    v.lock(spin,1000);g.strike(55,0,0);
    assert.ok(!v.standIfDue(3999,false)&&v.immersive);
    assert.ok(v.standIfDue(4000,false)&&!v.immersive);
  });
  test(mode+' 放大球堆环视时焦点居中，切换不改球位，退出还原瞄准镜头',()=>{
    const v=new TableCamera(),g=new Practice(mode);
    Object.assign(v,{game:g,width:390,height:844});
    v.preset('free');v.orbit(35,54);v.frame();
    const angle=g.angle,prior=v.camera.matrixWorld.clone(),before=JSON.stringify(g.balls);
    v.inspectBall();
    if(mode==='eight')assert.equal(g.balls[v.detail.index].id,8);
    else assert.equal(v.detail.index,6);
    const start=v.detail.index;
    for(let i=0;i<g.balls.length;i++){
      v.orbit(i*8,-10);v.magnify(1.1);v.frame();
      const b=g.balls[v.detail.index],focus=new T.Vector3(b.x,g.bed.r,b.z).project(v.camera);
      assert.ok(Math.hypot(focus.x,focus.y)<1e-8&&Math.abs(focus.z)<1);
      const eye=v.camera.position;
      for(const other of g.balls)assert.ok(Math.hypot(eye.x-other.x,eye.y-g.bed.r,eye.z-other.z)>g.bed.r+.025);
      v.inspectBall(1);
    }
    assert.equal(v.detail.index,start);
    v.detail=null;v.frame();
    assert.ok(v.camera.matrixWorld.equals(prior));
    assert.equal(g.angle,angle);assert.equal(JSON.stringify(g.balls),before);
    g.balls[start].down=true;v.inspectBall();assert.notEqual(v.detail.index,start);
  });
}

test('花色球旋转、入袋、裁判复位和更换球杆同步到球面倒影',t=>{
  const v=testView(t),g=new Practice('eight');
  v.load(g);v.setRoom(true);v.preset('cue');v.draw(options);
  const u=v.active.m.optics,i=g.balls.findIndex(b=>b.id===10),k=i*4;
  const prev=u.spins.value.slice(k,k+4),tip=u.cueOrigin.value.w;
  g.balls[i].rx=1.2;v.roll(.012);v.cueIndex=1;v.draw(options);
  assert.notDeepEqual(u.spins.value.slice(k,k+4),prev);
  assert.ok(u.cueOrigin.value.w>tip);
  assert.equal(u.pigments.value[k+3],10);
  g.balls[i].down=true;v.draw(options);assert.equal(u.centres.value[k+3],0);
  g.balls[i].down=false;
  v.draw({...options,returning:{i,from:{x:0,z:0},progress:.42}});
  assert.ok(u.centres.value[k+1]>.13&&u.centres.value[k+3]>0);
  assert.equal(u.cueOrigin.value.w,0);
  v.inspectBall();v.draw(options);
  assert.ok(!v.active.cue.visible&&!v.active.hand.visible&&!v.lens.disabled);
});

test('手架指槽预留杆身空间，手套贴台且法线有效',()=>{
  const hand=bridge(new T.Group());
  let min=Infinity,base=Infinity;
  for(const part of hand.children){
    if(!part.geometry||part.material.transparent)continue;
    const {position:p,normal:n}=part.geometry.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      min=Math.min(min,Math.hypot(y-.045+.07*x,z));base=Math.min(base,y);
      assert.ok(Number.isFinite(n.getX(i)+n.getY(i)+n.getZ(i)));
    }
  }
  assert.ok(min>.007&&min<.009&&base>-.002&&base<.002);
});

test('微信版球面特写、环绕、返回、沉浸趴台及黑八选袋互不串键',t=>{
  const v=testView(t),s=new Session({getStorageSync(){},setStorageSync(){}},v,{unlock(){}});
  const hud=new Hud(dummyCanvas().getContext(),s,{w:390,h:780,top:30,bottom:14,scale:1});
  const buttons=new Map(),button=hud.button.bind(hud),icon=hud.icon.bind(hud);
  hud.button=(x,y,w,h,text,...args)=>{buttons.set(text,{x:x+w/2,y:y+h/2});button(x,y,w,h,text,...args);};
  // The side rails are icon-only, so tests address them by their semantic name.
  hud.icon=(kind,x,y,size,...args)=>{buttons.set(args[3]||kind,{x:x+size/2,y:y+size/2});icon(kind,x,y,size,...args);};
  const input=bindTouches(s,hud,()=>{});
  const tap=text=>{
    buttons.clear();hud.draw();
    const p=buttons.get(text);assert.ok(p,text);
    input.start({touches:[p]});input.end({changedTouches:[p]});
  };
  const angle=s.g.angle,power=s.power;
  assert.ok(v.real);
  tap('球房');tap('球面特写');hud.draw();const start=v.detail.angle;
  input.start({touches:[{x:100,y:400}]});input.move({touches:[{x:180,y:430}]});input.end({});
  assert.notEqual(v.detail.angle,start);
  tap('下一颗');tap('回到球桌');assert.ok(!v.detail);
  assert.equal(s.g.angle,angle);assert.equal(s.power,power);
  begin(s.g,{kind:'local',called:true});s.g.shots=3;s.g.match.hand=null;
  for(const b of s.g.balls)b.down=!!b.id&&b.id!==8;
  tap('球房');tap('沉浸趴台');assert.ok(v.immersive);
  tap('选袋');assert.equal(s.panel,'call');assert.ok(!s.shot);
});

test('微信互动按钮与触屏视线不改变站位、比分和球位，吧台特写退出后恢复场景',t=>{
  const v=testView(t),s=new Session({getStorageSync(){},setStorageSync(){}},v,{unlock(){}});
  const hud=new Hud(dummyCanvas().getContext(),s,{w:390,h:780,top:30,bottom:14,scale:1});
  const input=bindTouches(s,hud,()=>{}),buttons=new Map(),button=hud.button.bind(hud);
  hud.button=(x,y,w,h,text,...args)=>{buttons.set(text,{x:x+w/2,y:y+h/2});button(x,y,w,h,text,...args);};
  const tap=text=>{
    buttons.clear();hud.draw();const p=buttons.get(text);assert.ok(p,text);
    input.start({touches:[p]});input.end({changedTouches:[p]});
  };
  let clock=100;v.now=()=>clock;v.width=390;v.height=780;v.setRoom(true);
  begin(s.g,{kind:'local'});s.g.match.hand=null;v.walkAround();v.draw(options);
  const camera=v.camera.position.clone(),dist=v.walk.dist,before=JSON.stringify(s.g);
  const parent=v.loft.bar.parent,grip=v.active.actor.bones.RightHand.position.clone();
  tap('互动');v.draw(options);
  tap('打招呼');clock=900;v.draw(options);
  assert.ok(v.active.actor.bones.LeftHand.position.y>1.41);
  assert.ok(grip.distanceTo(v.active.actor.bones.RightHand.position)<.001);
  tap('去吧台');clock=1000;v.draw(options);
  assert.ok(v.visit.bar&&v.loft.bar.parent===parent&&parent.visible);
  const p={x:135,y:260},q={x:333,y:100};
  input.start({touches:[p]});input.move({touches:[q]});input.end({changedTouches:[q]});
  assert.ok(v.visit.look.x>.5);
  tap('聊球形');tap('回球桌');clock=1100;v.draw(options);
  assert.ok(!v.visit&&camera.distanceTo(v.camera.position)<1e-6);
  assert.equal(v.walk.dist,dist);assert.equal(JSON.stringify(s.g),before);
  v.setRoom(false,false);v.interact('open');v.interact('swap');assert.equal(v.visit.bar,false);
  v.preset('top');assert.equal(v.visit,null);
});

test('球手精模、近台手架、远台架杆与上粉各自只在对应的机位显示',t=>{
  const v=testView(t),g=new Practice('eight');
  v.load(g);v.setRoom(true);v.walkAround();v.draw(options);
  const table=v.active;
  assert.ok(table.actor.root.visible&&table.cue.visible);
  const bar=v.loft.root.getObjectByName('吧台服务员').getObjectByName('Slightly Tense Girl');
  assert.ok(bar.isSkinnedMesh&&bar.skeleton.getBoneByName('Head'));
  const {body,skull}=table.actor;
  assert.ok(body.isSkinnedMesh&&body.skeleton.bones.includes(skull));
  assert.equal(body.name,'Man in Coat');
  assert.ok(body.geometry.attributes.uv&&body.geometry.attributes.skinWeight);
  assert.ok(table.m.optics.head.value.w>0);
  v.draw({...options,chalking:{progress:.55}});
  assert.ok(table.chalk.root.visible&&!table.actor.root.visible);
  assert.equal(table.m.optics.head.value.w,0);
  v.walk.cycle();v.draw(options);assert.ok(!table.actor.root.visible&&!table.chalk.root.visible);
  v.walk.cycle();v.draw(options);assert.ok(table.actor.root.visible);
  v.lower(0,false);v.draw(options);
  assert.ok(v.profileShot&&table.actor.root.visible&&!table.hand.visible);
  v.stand(0,false);v.walk.cycle();v.lower(0,false);v.draw(options);
  assert.ok(table.hand.visible&&!table.actor.root.visible);
  v.lock(spin,0);g.strike(58,0,0);g.report.time=.16;v.draw(options);
  assert.ok(table.hand.visible&&table.cue.visible);
  g.report.time=.92;v.draw(options);assert.ok(!table.cue.visible);
  g.reset();g.cue.x=.23;g.cue.z=.26;v.preset('free');v.walkAround();
  v.lower(0,false);v.draw(options);assert.ok(!table.hand.visible&&table.support.rest.visible&&table.extension.visible);
  v.stand(0,false);v.draw(options);assert.ok(!table.support.rest.visible&&!table.extension.visible);
});

for(const mode of ['eight','snooker'])for(const hand of [1,-1]){
  test(mode+(hand===1?' 右':' 左')+'手侧拍微调保持脚位，运杆固定手架，击球后沿原杆线起身',t=>{
    const v=testView(t),g=new Practice(mode);
    v.hand=hand;v.load(g);v.setRoom(true);v.walkAround();v.walk.profile=true;v.draw(options);
    v.lower(0,false);v.draw(options);
    assert.ok(v.profileShot);
    const {actor,cue}=v.active,{bones}=actor;
    assert.equal(actor.root.scale.x,hand);
    const foot=bones.RightFoot.position.clone(),head=actor.skull.position.clone();
    g.angle+=.06;v.draw(options);
    assert.ok(v.profileShot&&actor.skull.position.distanceTo(head)>.03);
    assert.ok(foot.distanceTo(bones.RightFoot.position)<1e-6);
    const bridge=bones.LeftHand.position.clone(),elbow=bones.RightForeArm.position.clone();
    const wrist=bones.RightHand.position.clone(),tip=cue.position.clone();
    v.draw({...options,stroke:.15});
    assert.ok(bridge.distanceTo(bones.LeftHand.position)<1e-6);
    assert.ok(elbow.distanceTo(bones.RightForeArm.position)<.035);
    assert.ok(wrist.distanceTo(bones.RightHand.position)>.075);
    assert.ok(Math.abs(tip.distanceTo(cue.position)-.15)<.004);
    v.lock(spin,0);g.strike(58,0,0);g.report.time=.16;g.cue.x+=.4;
    v.draw(options);
    assert.ok(v.profileShot&&bridge.distanceTo(bones.LeftHand.position)<1e-6);
    v.now=()=>400;v.stand(400,true);v.draw(options);
    assert.ok(actor.root.visible&&bridge.distanceTo(bones.LeftHand.position)<1e-6);
  });
}
