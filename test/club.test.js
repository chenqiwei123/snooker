import test from 'node:test';
import assert from 'node:assert/strict';
import {Practice} from '../src/game.js';
import {profile,samples} from '../src/audio.js';
import {begin,adjudicate,allowedPlace,colors,eligible,needCall,concede,over} from '../src/rules.js';
import {plan,simulate} from '../src/coach.js';
import {setup,assess,reportCard} from '../src/drills.js';

function table(mode,config){
  const g=new Practice(mode);begin(g,config);return g;
}
function result(g,first,ids=[],rails=[]){
  const pots=ids.map(i=>({i,p:5}));
  for(const i of ids)if(i)g.balls[i].down=true;
  g.shots++;
  return adjudicate(g,{first,pots,rails:rails.map(i=>({i,after:true}))});
}
test('snooker 147 clearance, spot, final colours and best of three',()=>{
  const g=table('snooker',{race:2}),m=g.match;
  for(let i=7;i<=21;i++){
    assert.equal(result(g,i,[i]).points,1);assert.equal(m.phase,'color');
    assert.equal(result(g,6,[6]).points,7);assert.equal(g.balls[6].down,false);
  }
  for(const i of colors){assert.deepEqual(eligible(g),[i]);result(g,i,[i]);}
  assert.equal(m.winner,0);assert.equal(m.score[0],147);assert.equal(m.runs[0],147);
  assert.equal(over(m),false);
  begin(g,m,m);assert.equal(g.match.turn,1);concede(g);assert.equal(over(g.match),true);
});
test('snooker foul shoots opponent ahead, wrong colour respotted, D restriction',()=>{
  const g=table('snooker',{reds:6});
  assert.equal(eligible(g).length,6);
  assert.ok(!allowedPlace(g,0,0));
  assert.ok(result(g,6,[0,6]).foul);assert.equal(g.match.score[1],7);
  assert.equal(g.match.hand,'D');assert.ok(allowedPlace(g,g.cue.x,g.cue.z));assert.equal(g.balls[6].down,false);
  result(g,0);assert.deepEqual(g.match.score,[4,7]);assert.equal(g.match.hand,null);
});
test('snooker blocked colour goes to highest available spot',()=>{
  const g=table('snooker');
  result(g,7,[7]);g.balls[6].down=true;
  const x=g.balls[6].x;
  g.balls[8].x=g.balls[4].x;g.balls[8].z=g.balls[4].z;
  result(g,4,[4]);assert.equal(g.balls[4].x,x);
});
test('final black tie gives a playable re-spotted black',()=>{
  const g=table('snooker'),m=g.match;
  m.phase='clear';m.on=6;m.score=[0,7];
  for(let i=1;i<g.balls.length;i++)g.balls[i].down=i!==6;
  result(g,6,[6]);assert.equal(m.winner,null);assert.equal(m.hand,'D');assert.equal(m.turn,1);
  result(g,0);assert.equal(m.winner,0);assert.deepEqual(m.score,[14,7]);
});
test('eight ball break stays open, makes groups, grants ball in hand, early black loses',()=>{
  const g=table('eight'),m=g.match;
  result(g,1,[1]);assert.deepEqual(m.groups,[0,0]);
  result(g,2,[2]);assert.deepEqual(m.groups,[2,1]);assert.deepEqual(m.score,[1,1]);
  const foul=result(g,3);assert.ok(foul.foul);assert.ok(allowedPlace(g,0,0));
  result(g,5,[5]);assert.equal(m.winner,0);
});
test('eight ball strict and relaxed rails and break respot',()=>{
  const g=table('eight');
  result(g,1,[5]);assert.equal(g.balls[5].down,false);
  assert.ok(result(g,1).foul);assert.equal(g.match.hand,'any');
  const a=table('eight');assert.ok(result(a,1,[],[1,1,2,3]).foul);assert.equal(a.match.hand,'any');assert.equal(a.match.breakChoice,'weak');
  const b=table('eight',{strict:false});assert.equal(result(b,1).foul,'');
});
test('called black requires the correct pocket and no scratch',()=>{
  for(const [p,scratch,win] of [[5,false,0],[4,false,1],[5,true,1]]){
    const g=table('eight',{called:true});
    g.match.groups=[1,2];g.shots=1;
    for(const b of g.balls)if(b.id&&b.id<8)b.down=true;
    assert.ok(needCall(g));g.match.call=p;result(g,5,scratch?[5,0]:[5]);
    assert.equal(g.match.winner,win);
  }
});
for(const mode of ['snooker','eight']){
  test(mode+' 8 drills and 8 exam shots have reachable solutions',()=>{
    for(const exam of [true,false]){
      const g=new Practice(mode),results=[];
      for(let i=0;i<8;i++){
        const d=setup(g,i,exam,results);
        const trial=simulate(g,d.solution);trial.drill=d;
        assert.ok(assess(trial).success,'lesson '+i);
        assert.ok(trial.report.path.length>=2&&trial.report.target.length>=2);
        assert.ok(!trial.report.pots.some(p=>p.i===0));
      }
      if(exam){
        const card=reportCard(results);assert.equal(card.score,100);assert.equal(card.results.length,8);
        assert.ok(card.sections.every(s=>s.rate===100));
      }
    }
  });
  test(mode+' two computer players finish under match rules',()=>{
    const g=table(mode,{level:2,called:true,reds:6});
    while(g.shots<80&&g.match.winner==null){
      const a=plan(g,()=>.45);g.angle=a.angle;g.match.call=a.p;
      g.strike(a.power,a.side,a.top);
      for(let k=0;k<8000&&g.moving;k++)g.tick();
      assert.ok(!g.moving);adjudicate(g);
    }
    assert.ok(over(g.match));
    assert.ok(g.match.stats.every(s=>s.shots>0));assert.equal(g.match.log.length,g.shots);
  });
}
test('sound depends on normal speed, contact angle, material and ball size',()=>{
  const soft=profile('ball',.32),hard=profile('ball',3.2),thin=profile('ball',.62,3.14);
  assert.ok(hard.level>soft.level&&hard.bright>thin.bright);
  assert.notEqual(soft.pitch,profile('ball',.32,1).pitch);
  assert.notEqual(soft.pitch,profile('ball',.32,0,true).pitch);
  for(const type of ['ball','cue','rail','pocket']){
    const wave=samples(48000,type,4,.3);
    assert.ok(wave.some(n=>Math.abs(n)>.1));
    assert.ok(wave.every(n=>Math.abs(n)<1));
  }
});
