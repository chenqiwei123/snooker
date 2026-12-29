import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {Practice,step} from '../src/game.js';
import {setup,assess} from '../src/drills.js';
import {adjudicate,begin} from '../src/rules.js';
import {demonstration,Replay} from '../src/replay.js';
import {TableCamera} from '../src/camera.js';
import {Session} from '../wx/session.js';
import {conversation} from '../src/people.js';

function match(mode){
  const g=new Practice(mode);
  begin(g,{kind:'local'});g.match.hand=null;g.shots=1;
  return g;
}
function split(mode,i,j,dx=0){
  const g=match(mode),{r}=g.bed;
  g.balls.forEach((b,n)=>b.down=!!n&&n!==i&&n!==j);
  Object.assign(g.cue,{x:0,z:0});
  Object.assign(g.balls[i],{x:.16+dx,z:r});
  Object.assign(g.balls[j],{x:.16,z:-r});
  g.angle=0;g.strike(65,0,0);
  for(let n=0;n<100&&g.moving&&!g.report.first;n++)g.tick();
  return g;
}
function rule(g,together,ids=[]){
  g.shots++;
  ids.forEach(i=>g.balls[i].down=true);
  return adjudicate(g,{first:together[0],together,pots:ids.map(i=>({i,p:5})),rails:[{i:1,after:true}]});
}
for(const mode of ['eight','snooker']){
  const [i,j]=mode==='eight'?[1,2]:[7,8];
  test(mode+' 正对两球缝，首碰记录两球，速度镜像对称',()=>{
    const g=split(mode,i,j),a=g.balls[i],b=g.balls[j];
    assert.deepEqual(g.report.together,[i,j]);
    assert.ok(a.vx>0&&a.vz>0);
    assert.ok(Math.abs(a.vx-b.vx)+Math.abs(a.vz+b.vz)<1e-9);
    assert.ok(Math.abs(g.cue.vz)<1e-9);
    assert.equal(g.report.contacts,2);
  });
  test(mode+' 前后只差 0.2 毫米也能分出先后，和球号无关',()=>{
    for(const [a,b] of [[i,j],[j,i]]){
      const g=split(mode,a,b,.0002);
      assert.equal(g.report.first,b);
      assert.equal(g.report.together,undefined);
    }
  });
  test(mode+' 极薄球在时间步中间擦过，首碰不漏记，滚动不误判为滑行',()=>{
    const g=match(mode),{r}=g.bed;
    g.balls.forEach((b,n)=>b.down=!!n&&n!==i);
    Object.assign(g.cue,{x:0,z:0});g.angle=0;
    g.strike(100,0,1/1.28);
    Object.assign(g.balls[i],{x:g.report.v*step/2,z:2*r-.000002});
    g.tick();
    assert.equal(g.report.first,i);assert.ok(g.report.cut>89);
    assert.ok(g.report.rollAtHit<.085&&g.report.rollRatio>.99);
  });
  test(mode+' 同杆比较固定球形、方向、出球速度和侧旋，返回原杆时没有改分或写入原记录',()=>{
    const original=demonstration(mode,2),copy=structuredClone(original);
    const m=new Replay(original);
    for(const index of [1,2,3,4,0]){
      assert.equal(m.select(index),true);
      const r=m.source;
      assert.equal(r.angle,original.angle);assert.equal(r.v,original.v);
      assert.equal(r.side,original.side);assert.deepEqual(r.start,original.start);
      if(index===4){
        assert.ok(Math.abs(r.rollRatio)<.04);
        assert.match(m.summary,/滑行.*相距 \d+ cm/);
      }else if(index)assert.equal(r.top,[0,-.55,0,.55][index]);
      m.seek(m.duration);
      assert.deepEqual(m.game.report.path,r.path);
      assert.equal(m.reference,index?original.path:null);
      assert.deepEqual(m.stop,index?original.path.at(-1):null);
    }
    assert.deepEqual(m.original,copy);
  });
  test(mode+' 首碰特写对准碰撞点，切线垂直于连心线，续播自动拉回全桌',()=>{
    const m=new Replay(demonstration(mode,2));m.playing=false;m.seek(m.source.firstTime);
    const [[a,b],[c,d],corner]=m.plane;
    assert.equal(corner.length,3);assert.deepEqual(a,c);
    assert.ok(Math.abs((b[0]-a[0])*(d[0]-c[0])+(b[1]-a[1])*(d[1]-c[1]))<1e-5);
    const v=Object.assign(new TableCamera(),{game:m.game,insets:{top:160,bottom:180,fitWidth:true}});
    v.preset('top');
    for(const [width,height] of [[375,720],[1200,750]]){
      Object.assign(v,{width,height});
      v.frame(null,0,m.closeup);
      const p=new Vector3(a[0]/1000,0,a[1]/1000).project(v.camera);
      assert.ok(Math.abs(p.x)<1e-6&&Math.abs((1-p.y)*height/2-(height-20)/2)<1);
      assert.ok(m.game.bed.r*2/v.units>=35);
    }
    m.playing=true;m.seek(m.time+.045);
    assert.ok(m.closeup.amount<1&&m.closeup.amount>0);
    m.seek(m.duration);assert.equal(m.closeup,null);assert.equal(m.plane,null);
  });
  test(mode+' 连续清台示范逐杆跟随实际球形，只有当前目标入袋，换击点不推进练习',()=>{
    const g=new Practice(mode),d=setup(g,8);
    for(const [i,target] of d.order.entries()){
      const before=JSON.stringify(g),r=demonstration(mode,8,g);
      assert.equal(r.first,target);
      assert.deepEqual(r.pots.map(p=>p.i),[target]);
      assert.deepEqual(r.start[0].slice(0,2),[g.cue.x,g.cue.z]);
      assert.equal(r.start.filter(Boolean).length,d.order.length+1-i);
      const m=new Replay(r);
      assert.equal(m.message,r.sequence);m.select(3);m.seek(m.duration);
      assert.equal(JSON.stringify(g),before);
      g.angle=r.angle;g.strike(r.power,r.side,r.top);
      while(g.moving)g.tick();
      assess(g);assert.equal(d.stage,i+1);
    }
    assert.ok(d.result.success);assert.equal(demonstration(mode,8,g),null);
  });
  test(mode+' 解球或力度不足时不提供误导性的滑行击点',()=>{
    for(const i of [12,0]){
      const r=demonstration(mode,i),m=new Replay(r);
      assert.equal(m.select(4),false);assert.equal(m.source,r);
      assert.match(m.message,/直接击中|力度/);
    }
  });
}
test('中八难判先后的合法与非法目标球按合法球优先，分得清时照常判错球',()=>{
  for(const order of [[1,2],[2,1]]){
    const g=match('eight');g.match.groups=[2,1];
    const event=rule(g,order);
    assert.equal(event.first,2);assert.equal(event.foul,'');
  }
  const g=split('eight',2,1,.0002);g.match.groups=[2,1];
  assert.equal(adjudicate(g).foul,'首碰错误');
});
test('斯诺克同时首碰两红合法，打红时同时碰红黑罚七分',()=>{
  assert.equal(rule(match('snooker'),[7,8]).foul,'');
  for(const order of [[7,6],[6,7]]){
    const event=rule(match('snooker'),order);
    assert.match(event.foul,/同时首碰/);assert.equal(event.penalty,7);
    assert.deepEqual(event.score,[0,7]);
  }
});
test('斯诺克指定自由球和目标球一起进袋，红球各计一分，清彩只记目标球分',()=>{
  for(const [on,points] of [[7,2],[3,2],[4,5]]){
    const g=match('snooker'),m=g.match;
    if(on<7){m.phase='clear';m.on=on;g.balls.slice(7).forEach(b=>b.down=true);}
    m.freeBall=true;m.nomination=6;
    const event=rule(g,[on,6],[on,6]);
    assert.equal(event.foul,'');assert.equal(event.points,points);
    assert.equal(g.balls[6].down,false);assert.equal(g.balls[on].down,true);
    if(on===4)assert.equal(m.on,5);
  }
});
test('移动版在首碰暂停时可换击点，退出时保留原站位和比赛状态',()=>{
  const v=Object.assign(new TableCamera(),{roll(){},load(g){this.game=g;}});
  const s=new Session({getStorageSync(){},setStorageSync(){}},v,{unlock(){}});
  s.g.report=demonstration(s.mode,2);s.g.shots=1;v.walkAround();
  const old=v.walk,save=JSON.stringify(s.g);
  s.replay();s.movie.playing=false;s.seekMovie(s.movie.source.firstTime);
  s.selectTrial(4);assert.ok(s.movie.atContact&&s.movie.closeup);
  assert.equal(s.movie.index,4);s.exitReplay();
  assert.equal(v.walk,old);assert.equal(JSON.stringify(s.g),save);
});
test('评上一杆按接触时的旋转解释低杆变前旋',()=>{
  const game=new Practice('snooker'),v={game,walk:{stop(){}},now:()=>1};
  game.report={top:-.3,first:7,pots:[],rollRatio:1};
  conversation(v,'last');assert.match(v.visit.text,/偏低.*前旋/);
});
