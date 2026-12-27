import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Practice} from '../src/game.js';
import {setup} from '../src/drills.js';
import {TableCamera} from '../src/camera.js';
import {shaft} from '../src/stance.js';
import {travel,tipGap,backswing} from '../src/stroke.js';
import {Session} from '../wx/session.js';
import {callFor,lines,voicePath} from '../src/voicepack.js';
function camera(g){
  const v=Object.assign(new TableCamera(),{game:g,width:390,height:844});
  v.preset('cue');v.lock({x:0,y:0},0);v.frame(v.fixed,0);
  return v;
}
for(const sign of [-1,1])test('固定眼位跟随首碰球，拖动接管后目标球落袋照常起身 '+sign,()=>{
  const g=new Practice('eight'),v=camera(g),p=v.fixed;
  const eye=v.camera.position.clone();
  g.strike(45,0,0);
  assert.equal(v.standIfDue(16,true),false);assert.equal(v.gaze.yaw,0);
  g.report.first=1;
  Object.assign(g.balls[1],{x:p.x+1,z:p.z+.55*sign});
  assert.equal(v.standIfDue(70,true),false);v.frame(p,70);
  assert.ok(sign*v.gaze.yaw>0&&Math.abs(v.gaze.yaw)<=.19);
  assert.deepEqual(v.camera.position,eye);
  v.look(42,0);const manual=v.gaze.yaw;
  assert.equal(v.standIfDue(125,true),false);assert.equal(v.gaze.yaw,manual);
  g.report.pots.push({i:2,p:0});assert.equal(v.standIfDue(155,true),false);
  g.report.pots.push({i:1,p:3});assert.equal(v.standIfDue(170,true),true);
  assert.ok(g.moving);assert.equal(v.mode,'free');assert.equal(v.rise.start,170);
  v.frame(null,590);assert.equal(v.rise,null);
});
for(const mode of ['eight','snooker']){
  test(mode+' 真实切球模拟在目标球落袋当帧起身，白球仍在运动',()=>{
    const g=new Practice(mode),s=setup(g,2).solution;
    g.angle=s.angle;const v=camera(g);
    g.strike(s.power,0,0);
    while(g.moving){
      g.tick();
      const now=g.report.time*1000;
      if(v.standIfDue(now,true))break;
      v.frame(v.fixed,now);
    }
    assert.ok(g.balls[g.report.first].down&&g.moving&&g.report.time<3);
    assert.ok(Math.hypot(g.cue.vx,g.cue.vz)>0);
    assert.equal(v.rise.start,g.report.time*1000);
  });
  test(mode+' 模拟运杆的杆头在撞击瞬间接触白球，后拉不过桥、送杆不穿台',()=>{
    for(const power of [3,40,100])for(const top of [-1,0,1]){
      const g=new Practice(mode),pose=shaft(g,{x:0,y:top});
      assert.ok(Math.abs(backswing(power,.508)+tipGap(power))<1e-8);
      const distance=travel(pose,power,backswing(power,.275)).pull;
      assert.ok(distance<pose.distance);
      const {pull}=travel(pose,power,0,{time:.14,power});
      assert.ok(pull<pose.contact&&pose.y+pose.rise*(pull-pose.contact)>=.007-1e-8);
    }
  });
}
test('微信记住球杆和两套独立语音，试音、开局、判罚、练习和静音不串音',()=>{
  let state;const calls=[];
  const api={getStorageSync:()=>state,setStorageSync:(k,v)=>state=v};
  const create=()=>new Session(api,Object.assign(new TableCamera(),{load(g){this.game=g;},roll(){}}),
    {unlock(){},silence(){},play(){},speak:(...args)=>calls.push(args.slice(0,2))});
  let s=create();s.chooseCue(2);s.chooseVoice('ref','f');s.chooseVoice('coach','m');
  s=create();assert.equal(s.view.cueIndex,2);assert.deepEqual(s.voices,{ref:'f',coach:'m'});
  const play=()=>{
    s.fire({power:s.power,draw:.65,speed:3,gap:.012},false,1000);
    for(let i=1;i<=480&&s.locked;i++)s.advance(1000+i*50,.05);
    assert.ok(!s.locked);
  };
  s.start('local');s.power=3;play();
  s.start('lesson',7);s.hint();play();
  assert.deepEqual(calls,[['f','break'],['m','zone'],['f','break'],['f','line'],['m','zone']]);
  s.chooseVoice('ref','off');s.start('local');assert.equal(calls.length,5);
  s.select('snooker');s.start('local');
  for(let p=4;p<=7;p++)assert.equal(callFor(s.g,{foul:true,penalty:p}),'p'+p);
  for(let p=1;p<=7;p++)assert.equal(callFor(s.g,{points:p}),'point'+p);
});
test('每个语音包包含全部 32 条非空短句，两个微信项目的音频与源文件相同',()=>{
  assert.equal(Object.keys(lines).length,32);
  for(const voice of ['m','f','en','ef'])for(const key in lines){
    const path=voicePath(voice,key),file=readFileSync('src/'+path);
    assert.ok(file.length>500);
    for(const dir of ['minigame','miniprogram'])assert.deepEqual(readFileSync('微信版/'+dir+'/'+path),file);
  }
});
