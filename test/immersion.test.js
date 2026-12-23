import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PerspectiveCamera,Vector3} from 'three';
import {Practice} from '../src/game.js';
import {shaft,stanceCamera} from '../src/stance.js';
import {Replay,demonstration} from '../src/replay.js';
import {setup} from '../src/drills.js';
import {simulate} from '../src/coach.js';
import {begin,adjudicate} from '../src/rules.js';
import {opening,verdict,feedback} from '../src/referee.js';
import {installPCM,samples} from '../src/audio.js';

for(const mode of ['snooker','eight']){
  test(mode+' shot stays locked to the eyes through all movement, head turns independently',()=>{
    const g=new Practice(mode),c=new PerspectiveCamera(36,16/9,.025,50);
    const p=shaft(g,{x:0,y:0});
    stanceCamera(c,p,1,1);
    const eye=c.position.clone(),look=c.quaternion.clone();
    g.strike(70,0,0);
    while(g.moving){
      g.tick();
      stanceCamera(c,p,1,1);
      assert.ok(eye.equals(c.position)&&look.equals(c.quaternion));
    }
    stanceCamera(c,p,1.3,1,{yaw:.4,tilt:.1});
    assert.ok(eye.equals(c.position)&&!look.equals(c.quaternion));
    assert.equal(g.angle,p.a);
    stanceCamera(c,p,1,1);
    assert.ok(eye.equals(c.position)&&look.equals(c.quaternion));
  });
  test(mode+' low panorama covers every rail corner in portrait and landscape',()=>{
    const g=new Practice(mode);
    for(const aspect of [390/844,1,16/9,2.2])for(let i=0;i<36;i++){
      g.angle=i*Math.PI/18;
      const p=shaft(g,{x:.2,y:-.4}),c=new PerspectiveCamera(36,aspect,.025,50);
      stanceCamera(c,p,1,1);
      const height=c.position.y;
      stanceCamera(c,p,1,1,{wide:true});
      assert.equal(c.position.y,height);
      for(const x of [-p.L,p.L])for(const z of [-p.W,p.W]){
        const v=new Vector3(x,g.bed.r,z).project(c);
        assert.ok(Math.abs(v.x)<1&&Math.abs(v.y)<1&&Math.abs(v.z)<1);
      }
    }
  });
  test(mode+' examples, saved replay, backward scrubbing and resuming match the real shot',()=>{
    for(const index of [0,1,2,3,4,5,6,7,9,10,11,12,13]){
      const r=demonstration(mode,index);
      const movie=new Replay(JSON.parse(JSON.stringify(r)));
      movie.seek(r.time);
      movie.seek(r.firstTime);
      assert.equal(movie.game.report.first,r.first);
      movie.seek(r.time);
      assert.deepEqual(movie.game.report.path,r.path);
      assert.deepEqual(movie.game.report.pots,r.pots);
      assert.deepEqual(movie.game.report.target,r.target);
      assert.deepEqual(movie.game.report.rails,r.rails);
      assert.ok(movie.game.report.pots.every(e=>e.i));
      assert.equal(movie.game.match,undefined);
      if(index===11)assert.ok(movie.extra.length>3);
    }
  });
  test(mode+' replay leaves live match, ball positions and score untouched',()=>{
    const g=new Practice(mode);
    begin(g);g.strike(83,.12,-.3);
    while(g.moving)g.tick();
    adjudicate(g);
    const before=JSON.stringify(g),movie=new Replay(g.report),sounds=[];
    movie.seek(movie.duration,t=>sounds.push(t));
    assert.ok(sounds.includes('cue')&&sounds.includes('ball'));
    assert.equal(JSON.stringify(g),before);
    assert.deepEqual(movie.game.report.rails,g.report.rails);
  });
  test(mode+' side spin makes the one-cushion escape possible',()=>{
    const g=new Practice(mode),d=setup(g,12);
    const trial=simulate(g,{...d.solution,side:0});
    assert.notEqual(trial.report.first,d.target);
  });
}
test('spoken result reflects actual break, foul, next player and ball-in-hand',()=>{
  const g=new Practice('snooker');begin(g,{kind:'duet'});
  assert.match(opening(g),/一号选手开球/);
  const pot=i=>{
    g.balls[i].down=true;
    return adjudicate(g,{first:i,rails:[],pots:[{i,p:1}]});
  };
  assert.match(verdict(g,pot(7)),/单杆1分/);
  assert.match(verdict(g,pot(6)),/单杆8分/);
  assert.match(verdict(g,pot(4)),/犯规.*二号选手加5分.*二号选手击球/);
  const h=new Practice('eight');begin(h);h.shots=1;
  assert.match(verdict(h,adjudicate(h,{first:0,rails:[],pots:[]})),/犯规.*线后自由球.*电脑击球/);
  assert.match(feedback({report:{pots:[{i:0}]}}),/母球落袋/);
});
test('sample blend at playing levels is audible, unclipped and has a quiet tail',()=>{
  installPCM(readFileSync('src/foley.wav').subarray(44));
  for(const pool of [true,false])for(const type of ['cue','ball','rail','pocket']){
    for(const speed of [.1,.35,.8,2,4,8]){
      const data=samples(48000,type,speed,.5,pool);
      const peak=Math.max(...data.map(Math.abs));
      assert.ok(peak>.005&&peak<1,type+' peak '+peak);
      assert.ok(Math.abs(data.at(-1))<.002);
    }
  }
})