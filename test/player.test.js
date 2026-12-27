import test from 'node:test';
import assert from 'node:assert/strict';
import {Practice} from '../src/game.js';
import {Walk} from '../src/walk.js';
import {TableCamera} from '../src/camera.js';
import {shaft} from '../src/stance.js';
import {Tips,transfer} from '../src/grip.js';
import {renderImpact} from '../src/acoustics.js';
import {Replay} from '../src/replay.js';
import {Session} from '../wx/session.js';

const spin={x:0,y:0};
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function table(mode){
  const v=Object.assign(new TableCamera(),{width:390,height:789,load(g){this.game=g;},roll(){},now(){return 10;}});
  v.load(new Practice(mode));v.preset('free');return v;
}
for(const mode of ['eight','snooker']){
  for(const hand of [1,-1])test(mode+' 击球站位沿四边连续且左右手可逆 '+hand,()=>{
    const v=table(mode),g=v.game;v.hand=hand;
    for(const [x,z] of [[0,0],[g.bed.L-.06,-g.bed.W+.07],[-g.bed.L+.07,g.bed.W-.05]]){
      Object.assign(g.cue,{x,z});
      const w=new Walk(g,0,hand);
      for(let i=0;i<128;i++){
        const a=i*Math.PI/64;
        w.dist=w.spot(g,a);
        const p=w.at(w.dist);
        assert.ok((g.cue.x-p.x)*Math.cos(a)+(g.cue.z-p.y)*Math.sin(a)>.3);
        assert.ok(Math.abs(delta(w.angle(g),a))<1e-6);
      }
    }
  });
  test(mode+' 走位后用脚下位置趴下，不自动倒走，微调有界，击球起身回到同一站位',()=>{
    const v=table(mode),g=v.game;
    v.walkAround();
    const w=v.walk;v.orbit(130,0);
    for(let i=0;i<8;i++)v.frame(shaft(g,spin),10+i*40);
    assert.equal(w.dist,w.goal,'手动走位不能残留未走完的距离');
    const pos=w.dist,initial=g.angle;
    v.lower(350);assert.ok(Math.abs(delta(g.angle,initial))>.15);
    assert.equal(w.goal,pos);
    const aim=g.angle;
    v.aimAngle(aim+1);assert.ok(Math.abs(g.angle-aim)<.22);
    v.aimAngle(aim);
    for(let now=350;now<1700;now+=40)v.frame(shaft(g,spin),now);
    assert.equal(w.dist,pos);assert.equal(v.entry,null);
    v.lock(spin,1800);g.strike(52,0,0);
    assert.equal(v.standIfDue(4799,true),false);
    assert.equal(v.standIfDue(4800,true),true);
    v.frame(shaft(g,spin),5570);assert.equal(v.rise,null);
    assert.equal(v.walk,w);assert.equal(w.dist,pos);assert.equal(w.blend,0);
    v.lower(5600);assert.equal(v.mode,'free');
  });
}
test('点选目标后沿最近方向走位，手动移动能随时接管',()=>{
  const v=table('snooker'),g=v.game;v.walkAround();
  const w=v.walk;v.world=()=>({x:g.cue.x+.25,z:g.cue.z+.48});
  v.sight(0,0);assert.ok(w.selected&&w.moving);
  assert.ok(Math.abs(w.goal-w.dist)<=w.length/2);
  for(let i=1;i<180;i++)v.frame(shaft(g,spin),10+i*40);
  assert.ok(Math.abs(delta(w.angle(g),Math.atan2(.48,.25)))<1e-6);
  v.orbit(-54,0);assert.equal(w.selected,false);
});
test('巧粉按球杆独立消耗，干皮头中杆仍稳定，偏杆会呲杆，擦完恢复',()=>{
  const tips=new Tips(),g=new Practice('eight');
  for(let i=0;i<12;i++){tips.apply(g,0,95,spin);g.undo();}
  assert.equal(tips.at(0),0);assert.equal(tips.at(1),.74);
  assert.equal(transfer(0,95,0,0).miscue,false);
  const a=transfer(0,80,.88,.2),b=transfer(0,80,-.88,.2);
  assert.ok(a.miscue&&a.power<80&&a.x<.88&&a.deflection<0);
  assert.equal(a.deflection,-b.deflection);
  tips.start(0,100);tips.start(1,200);
  assert.equal(tips.advance(1419),false);assert.equal(tips.at(0),0);
  assert.ok(tips.advance(1420));assert.equal(tips.at(0),1);assert.equal(tips.at(1),.74);
  assert.equal(transfer(tips.at(0),80,.88,.2).slip,0);
});
test('呲杆保留瞄准线，以实际速度及角度回放同一条路线和声音',()=>{
  const g=new Practice('eight'),events=[],tips=new Tips([0]);g.angle=.13;
  g.sound=type=>events.push(type);tips.apply(g,0,68,{x:.9,y:.21});
  assert.equal(events[0],'miscue');assert.equal(g.angle,.13);assert.notEqual(g.report.angle,g.angle);
  for(let i=0;g.moving&&i<10000;i++)g.tick();
  const replay=new Replay(g.report);events.length=0;
  replay.seek(g.report.time,type=>events.push(type));
  assert.equal(events[0],'miscue');
  assert.deepEqual(replay.game.report.path,g.report.path);
  g.undo();assert.equal(g.angle,.13);
});
test('微信绕台模式可以原地擦粉，手动出杆，球停后留在原位等待玩家',()=>{
  const v=table('eight'),stored=[],events=[];
  const s=new Session({getStorageSync(){},setStorageSync(k,value){stored.push(JSON.parse(value));}},v,{play(type){events.push(type);}});
  v.walkAround();const w=v.walk;
  assert.equal(s.guide,false);
  s.chalk(50);s.advance(1370,.05);assert.equal(stored.at(-1).tips[0],1);assert.equal(events[0],'chalk');
  v.lower(1400,false);s.fire(null,false,1500);assert.ok(!s.shot);
  s.fire({power:9,speed:2,draw:.35,gap:.015},false,1500);
  for(let now=1540;now<11540;now+=40){
    s.advance(now,.04);v.frame(v.fixed||shaft(s.g,s.spin),now);
  }
  assert.equal(s.g.shots,1);assert.equal(v.walk,w);assert.ok(!s.g.moving&&s.ready&&!s.cine);
  assert.equal(v.mode,'free');assert.ok(s.tips.at(0)<1);
});
test('擦粉摩擦声、呲杆声和正常击球声可区分，无溢出',()=>{
  for(const rate of [24000,48000]){
    const a=renderImpact(rate,'chalk',1.8),b=renderImpact(rate,'miscue',3.1);
    assert.equal(a.length,Math.round(1.32*rate));
    for(const samples of [a,b]){
      assert.ok(samples.every(x=>Math.abs(x)<=1));
      assert.ok(samples.some(x=>Math.abs(x)>.03));
    }
    assert.notDeepEqual(b.slice(0,128),renderImpact(rate,'cue',3.1).slice(0,128));
  }
});
