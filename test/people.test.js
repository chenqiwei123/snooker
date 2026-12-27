import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {View} from '../src/view.js';
import {Walk} from '../src/walk.js';
import {coatPlayer} from '../src/coat.js';
import {Practice} from '../src/game.js';
import {begin} from '../src/rules.js';
import {conversation,expression,observe,followEyes} from '../src/people.js';

test('竖屏挥手时，左右手球手的手指在对话栏上方保持可见',()=>{
  const actor=coatPlayer(new T.Group()),cue=new T.Group(),p=new T.Vector3();
  const {body}=actor,pos=body.geometry.attributes.position;
  const fingers=Array.from({length:pos.count},(_,i)=>i).filter(i=>pos.getX(i)>.817);
  assert.ok(fingers.length>50);
  for(const hand of [1,-1]){
    const v=setup('eight');
    v.walk=new Walk(v.game,0,hand);v.walk.yaw=1.44;v.hand=hand;
    v.camera=new T.PerspectiveCamera(45,.49,.025,105);
    conversation(v,'greet');View.prototype.portrait.call(v);
    for(let age=0;age<=2040;age+=20){
      actor.update(v.walk,cue,1000+age,null,v.visit);
      for(const i of fingers){
        body.getVertexPosition(i,p).applyMatrix4(body.matrixWorld).project(v.camera);
        if(p.y>-.66)assert.ok(Math.abs(p.x)<1&&p.y<1,'挥手出框 '+age);
      }
    }
  }
});

function setup(mode){
  const game=new Practice(mode);
  const v={game,walk:{stop(){}},real:true,now:()=>1000};
  conversation(v,'open');
  return v;
}

for(const mode of ['eight','snooker']){
  test(mode+' 开球、测评和摆母球使用各自的指导',()=>{
    const v=setup(mode),g=v.game;
    conversation(v,'tip');
    assert.match(v.visit.text,mode==='snooker'?/红球/:/开球/);
    g.drill={exam:true};conversation(v,'tip');
    assert.match(v.visit.text,/独立判断/);
    begin(g,{kind:'local'});conversation(v,'tip');
    assert.match(v.visit.text,/摆好母球/);
    g.match.hand=null;g.shots=2;conversation(v,'tip');
    if(mode==='snooker')assert.doesNotMatch(v.visit.text,/黄球|绿球|黑球/);
    else assert.doesNotMatch(v.visit.text,/8 号/);
  });
}

test('有进球又犯规时按判罚反应，读取存档后可复盘但不重复庆祝',()=>{
  const v=setup('eight'),g=v.game;
  begin(g,{kind:'local'});g.strike(50,0,0);
  assert.equal(observe(v,g,1000),null);
  g.report.pots.push({i:1,p:0});g.report.first=1;g.moving=false;
  g.match.log.push({report:g.report,shot:1,foul:'首碰错误',points:0});
  assert.equal(observe(v,g,2100).kind,'foul');
  assert.equal(observe(v,g,5600),null);
  g.report=JSON.parse(JSON.stringify(g.report));
  assert.equal(observe(v,g,6500),null);
  conversation(v,'last');assert.match(v.visit.text,/首碰错误/);
  assert.equal(v.visit.kind,'foul');
});

test('同一杆只触发一次，进球与白球落袋的表情有别，重摆清空反应',()=>{
  const v=setup('snooker'),g=v.game;
  g.strike(40,0,0);observe(v,g,0);g.moving=false;
  g.report.first=7;g.report.pots.push({i:7,p:0});
  const beat=observe(v,g,100);
  assert.equal(beat.kind,'pot');assert.equal(observe(v,g,2800).time,100);
  assert.ok(expression('bar',950,beat).smile>.6);
  g.strike(40,0,0);observe(v,g,3100);g.moving=false;
  g.report.pots.push({i:1,p:2},{i:0,p:0});
  const foul=observe(v,g,4000);
  assert.ok(expression('coat',4700,foul).worry>.5);
  g.reset();assert.equal(observe(v,g,5000),null);
});

test('眼睛先看向轻触位置，头部跟随再回正，打招呼只抬空手',()=>{
  const v=setup('eight');
  conversation(v,'greet');
  const chat=v.visit;
  followEyes(chat,.9,-.84,1800);
  const early=expression('coat',1810,null,chat),late=expression('coat',2150,null,chat);
  assert.ok(early.gazeX>.5&&early.turn===0&&late.turn>.12);
  assert.equal(late.raise,1);assert.equal(expression('coat',3600,null,chat).raise,0);
  assert.equal(expression('coat',3600,null,chat).turn,0);
  conversation(v,'swap');conversation(v,'greet');
  assert.equal(expression('bar',1780,null,v.visit).raise,0);
  assert.ok(expression('coat',1510).blink>.9);
  assert.ok(expression('coat',1510,null,null,1).blink<.2);
  assert.equal(expression('coat',1800).blink,0);
});
