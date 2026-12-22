import test from 'node:test';
import assert from 'node:assert/strict';
import {Practice,guide,step} from '../src/game.js';

function finish(g){
  for(let n=0;n<30/step && g.moving;n++)g.tick();
  assert.equal(g.moving,false,'ball motion must settle');
  assert.ok(g.balls.every(b=>Number.isFinite(b.x+b.z+b.vx+b.vz)));
}
for(const mode of ['snooker','eight']){
  test(mode+' rack and initial aim',()=>{
    const g=new Practice(mode);
    const {balls,bed}=g;
    const {hit}=guide(bed,balls,g.angle);
    for(let i=0;i<balls.length;i++) for(let j=0;j<i;j++)
      assert.ok(Math.hypot(balls[i].x-balls[j].x,balls[i].z-balls[j].z)>=2*bed.r);
    if(mode==='snooker'){
      assert.equal(balls.length,22);assert.ok(balls.indexOf(hit)>=7);
      assert.ok(Math.hypot(g.cue.x+bed.L-bed.baulk,g.cue.z)<.292);
    }else{
      assert.equal(balls.length,16);assert.equal(balls[5].id,8);
      assert.equal(hit.id,1);assert.equal(new Set(balls.map(b=>b.id)).size,16);
      assert.notEqual(balls[11].id>8,balls[15].id>8);
    }
  });
  test(mode+' clean pockets, scratches and undo',()=>{
    for(const pocket of new Practice(mode).bed.pockets){
      const g=new Practice(mode);
      g.balls.length=2;
      const a=Math.atan2(pocket.z,pocket.x);
      const px=Math.cos(a),pz=Math.sin(a);
      Object.assign(g.cue,{x:pocket.x-.60*px,z:pocket.z-.60*pz});
      Object.assign(g.balls[1],{x:pocket.x-.29*px,z:pocket.z-.29*pz});
      const original=structuredClone(g.balls);
      g.angle=a;
      g.strike(54,0,0);finish(g);
      assert.equal(g.potted,1,'missed pocket at '+pocket.x+', '+pocket.z);
      assert.ok(g.undo());assert.deepEqual(g.balls,original);
      g.balls.length=1;g.strike(58,0,0);finish(g);
      assert.equal(g.cue.down,false);
      assert.ok(g.cue.px===pocket.x && g.cue.pz===pocket.z);
      assert.ok(g.free(g.cue.x,g.cue.z));
    }
  });
  test(mode+' rebounds and side spin',()=>{
    const g=new Practice(mode);g.balls.length=1;
    g.angle=-Math.PI/2;g.strike(52,.9,0);
    for(let i=0;i<500&&g.cue.vz<=0;i++)g.tick();
    assert.ok(g.cue.vz>0 && Math.abs(g.cue.vx)>.01);
    finish(g);
  });
  test(mode+' power, repeated breaks and undo',()=>{
    const g=new Practice(mode);
    for(const power of [1,20,50,65,90,100]){
      const original=structuredClone(g.balls);
      g.strike(power,0,0);finish(g);
      if(power>60)assert.ok(g.balls.slice(1).some((b,i)=>Math.hypot(b.x-original[i+1].x,b.z-original[i+1].z)>.15));
      assert.ok(g.undo());assert.deepEqual(g.balls,original);
    }
    g.strike(90,0,0);g.tick();
    assert.equal(g.undo(),true);assert.equal(g.moving,false);assert.equal(g.shots,0);
  });
}
test('a low strike draws the cue ball back after a short straight shot',()=>{
  const g=new Practice('eight');
  g.balls.length=2;
  Object.assign(g.cue,{x:-.22,z:0});
  Object.assign(g.balls[1],{x:0,z:0});
  g.strike(55,0,-1);
  for(let i=0;i<100;i++)g.tick();
  assert.ok(g.cue.vx<-.2);
});
