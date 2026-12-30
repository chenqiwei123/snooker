import test from 'node:test';
import assert from 'node:assert/strict';
import {Practice,surfaceImpulse,step} from '../src/game.js';
import {attacks,potLine,simulate} from '../src/coach.js';
import {setup,refreshHints,assess} from '../src/drills.js';
import {Replay,demonstration,describe} from '../src/replay.js';
import {Session} from '../wx/session.js';
import {TableCamera} from '../src/camera.js';

const near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);
const energy=b=>b.vx**2+b.vz**2+.4*(b.rx**2+b.rz**2+b.spin**2);
test('球面摩擦守恒平面动量，不制造能量或让接触面反向滑动',()=>{
  for(const normal of [.01,.5,2,7])for(const spin of [-2,0,.004,1.7])for(const roll of [-1.7,0,2]){
    const a={vx:normal*.019,vz:.004,rx:roll,rz:0,spin};
    const b={vx:normal*.981,vz:0,rx:0,rz:0,spin:0};
    const initial=energy(a)+energy(b);
    const delta=surfaceImpulse(a,b,1,0,b.vx);
    near(a.vx+b.vx,normal);near(a.vz+b.vz,.004);
    assert.ok(energy(a)+energy(b)<=initial+1e-9);
    const after=a.vz-b.vz-a.spin-b.spin;
    assert.ok(delta*after>=-1e-10&&Math.abs(after)<=Math.abs(delta)+1e-10);
  }
});
test('同样切角下，快速滑行球的摩擦偏角小于慢速滑行球',()=>{
  const deflection=v=>{
    const a={vx:0,vz:v*.5,spin:0,rx:0,rz:0},b={...a,vz:0},r={};
    surfaceImpulse(a,b,1,0,v*.981*Math.cos(Math.PI/6),r);
    return r.throwAngle;
  };
  assert.ok(deflection(.9)>deflection(3));
  assert.ok(deflection(3)>deflection(6));
});

for(const mode of ['eight','snooker']){
  function contact(side){
    const g=new Practice(mode),sounds=[];
    g.balls.length=2;g.angle=0;
    Object.assign(g.cue,{x:-.3,z:0});Object.assign(g.balls[1],{x:0,z:0});
    g.sound=(...args)=>sounds.push(args);
    g.strike(48,side,-.05);
    while(g.moving&&!g.report.first)g.tick();
    return {g,sound:sounds.find(e=>e[0]==='ball')};
  }
  test(mode+' 正撞不加塞时直出，左右塞改变目标球初速方向并传递反向侧旋',()=>{
    const {g:a,sound:left}=contact(-.55),{g:b,sound:right}=contact(.55);
    const {g:c,sound:centre}=contact(0);
    near(c.report.throwAngle,0);near(c.balls[1].vz,0);
    assert.ok(a.balls[1].vz>0&&a.balls[1].spin>0&&a.cue.spin<0);
    near(a.balls[1].vz,-b.balls[1].vz);near(a.report.throwAngle,-b.report.throwAngle);
    near(left[1],centre[1]);near(left[3],-right[3]);
    assert.ok(Math.abs(left[3])>Math.abs(centre[3]));
  });
  test(mode+' 同一杆切换左右塞只改侧旋，抵消偏移保留原力度、高低杆、方向和原始记录',()=>{
    const r=demonstration(mode,9),before=structuredClone(r),m=new Replay(r);
    assert.ok(Math.abs(r.throwAngle)>1);
    m.select(1);const low=m.source;
    m.sideStudy=true;
    for(const i of [0,1,2,3,4]){
      assert.ok(m.select(i));
      const s=m.source;
      near(s.angle,r.angle);near(s.top,r.top);near(s.v,r.v);
      assert.equal(s.first,r.first);
      if(i===1)assert.ok(s.side<0);
      if(i===2)near(s.side,0);
      if(i===3)assert.ok(s.side>0);
      if(i===4){near(s.throwAngle,0,1e-5);near(s.sideSlip,0,1e-6);}
      assert.equal(m.stop,null);
      if(i)assert.equal(m.reference,r.target);
      m.playing=false;m.seek(s.firstTime);
      const [[a,b],[c,d]]=m.plane;
      const angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
      near((angle(c,d)-angle(a,b))*180/Math.PI,s.throwAngle,1e-5);
      m.seek(s.time);assert.deepEqual(m.game.report.target,s.target);
    }
    m.sideStudy=false;m.select(1);assert.equal(m.source,low);
    assert.deepEqual(r,before);
  });
  test(mode+' 红点随真实旋转积分，倒放和分段播放得到一致朝向',()=>{
    const r=demonstration(mode,9),m=new Replay(r);
    m.sideStudy=true;m.select(3);const t=m.source.firstTime;
    m.seek(t);const orientation=m.orientation.clone();
    assert.ok(Math.abs(orientation.w)<.9999);
    m.seek(m.duration);m.seek(0);near(m.orientation.w,1);
    for(let i=1;i<5;i++)m.seek(t*i/5);
    m.seek(t);near(orientation.dot(m.orientation),1);
    m.seek(t+step*8);assert.ok(Math.abs(orientation.dot(m.orientation))<.9999);
  });
  test(mode+' 教练补偿减小目标球进袋方向误差，原几何瞄准点不变',()=>{
    const g=new Practice(mode),d=setup(g,2),s={...attacks(g).find(a=>a.p===d.p),...d.solution};
    const aim=g.angle,adjusted=potLine(g,s);
    const error=shot=>{
      const r=simulate(g,shot).report;
      return Math.abs(Math.atan2(r.axis[1],r.axis[0])+r.throwAngle*Math.PI/180-.61);
    };
    assert.ok(error(adjusted)<error(s)*.05);
    near(g.angle,aim);
  });
  test(mode+' 旧录像保留原始球路，旧翻袋练习只更新教练的参考方向',()=>{
    const g=new Practice(mode),d=setup(g,10);
    d.solution.angle=mode==='eight'?-.606:-.6041;
    const original=g.angle,old=new Practice(mode);
    old.balls=structuredClone(g.balls);old.legacy=true;old.angle=d.solution.angle;
    old.strike(d.solution.power,0,d.solution.top);
    while(old.moving)old.tick();
    delete old.report.physics;
    const m=new Replay(old.report);m.seek(m.duration);
    assert.deepEqual(m.game.report.path,old.report.path);
    assert.deepEqual(m.game.report.pots,old.report.pots);
    assert.equal(m.game.report.throwAngle,undefined);
    refreshHints(g);near(g.angle,original);
    const corrected=simulate(g,d.solution);corrected.drill=d;
    assert.equal(assess(corrected).success,true);
  });
  test(mode+' 定杆、高杆、低杆和长距离拉回的示范停在落点圈中心一厘米以内',()=>{
    for(const k of [5,6,7,13]){
      const g=new Practice(mode),d=setup(g,k),t=simulate(g,d.solution);
      assert.ok(Math.hypot(t.cue.x-d.zone.x,t.cue.z-d.zone.z)<.01);
    }
  });
  test(mode+' 先碰库的解球不提供抵消推荐',()=>{
    const m=new Replay(demonstration(mode,12));m.sideStudy=true;
    assert.equal(m.select(4),false);assert.match(m.message,/直接/);
    assert.equal(m.source,m.original);
  });
}
test('微信版左右塞和高低杆使用独立缓存和击点，退出后不改台面与粉量',()=>{
  const v=Object.assign(new TableCamera(),{roll(){},load(g){this.game=g;}});
  const s=new Session({getStorageSync(){},setStorageSync(){}},v,{unlock(){}});
  s.start('lesson',9);
  const old=JSON.stringify([s.g,s.spin,s.power,s.tips]);
  s.replay(true);const m=s.movie;
  m.playing=false;s.seekMovie(m.source.firstTime);
  m.sideStudy=true;s.selectTrial(3);
  assert.ok(m.atContact);assert.match(describe(m.source),/右塞55% 低杆26%/);
  m.sideStudy=false;s.selectTrial(3);
  assert.ok(m.atContact);near(m.source.top,.55);near(m.source.side,0);
  s.exitReplay();assert.equal(JSON.stringify([s.g,s.spin,s.power,s.tips]),old);
});
