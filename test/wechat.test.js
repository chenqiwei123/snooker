import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Session } from '../wx/session.js';
import { TableCamera } from '../src/camera.js';
import { bindTouches } from '../wx/controls.js';
import { cpu } from '../src/rules.js';

function setup(){
  let record,played=[];
  const api={setStorageSync:(k,v)=>record=v,getStorageSync:()=>record};
  const create=()=>new Session(api,Object.assign(new TableCamera(),{roll(){},load(g){this.game=g;}}),
    {play:(type)=>played.push(type),unlock(){}});
  return {s:create(),create,played};
}
function settle(s,now){
  for(let i=0;i<500&&s.locked;i++)s.advance(now+=50,.05);
  assert.equal(s.locked,false);
  return now;
}
test('WeChat lesson: real shot audio events, result, replay isolation and saved progress',()=>{
  const {s,create,played}=setup();
  s.start('lesson',7);s.hint();s.fire({power:s.power,draw:.65,speed:3,gap:.012},false,1000);settle(s,1000);
  assert.equal(s.g.drill.result.success,true);
  assert.ok(['cue','ball','pocket'].every(k=>played.includes(k)));
  const before=JSON.stringify(s.g.balls);
  s.replay();s.movie.seek(s.movie.duration);s.exitReplay();
  assert.equal(JSON.stringify(s.g.balls),before);
  const saved=create();
  assert.equal(saved.book.drills.eight7,1);
  assert.equal(saved.g.drill.done,true);
  assert.equal(saved.g.shots,1);
  assert.equal(JSON.stringify(saved.g.balls),before);
});
test('WeChat eight-shot test restores at question boundaries and grades once',()=>{
  let {s,create}=setup();s.select('snooker');s.start('exam');
  for(let i=0;i<8;i++){
    assert.equal(s.guide,false);
    const {solution}=s.g.drill;
    s.hint();assert.equal(s.g.drill.hinted,false);
    s.g.angle=solution.angle;s.power=solution.power;s.spin={x:solution.side,y:solution.top};
    s.fire({power:s.power,draw:.65,speed:3,gap:.012},false,1000);settle(s,1000);
    s=create();assert.equal(s.g.drill.results.length,i+1);s.next();
  }
  assert.equal(s.panel,'record');assert.equal(s.book.tests.length,1);
  assert.equal(s.book.tests[0].sections.length,3);
});
test('WeChat same-screen foul, race and computer first shot',t=>{
  const {s,create}=setup();s.config.race=2;s.start('local');s.power=3;
  s.fire({power:s.power,draw:.65,speed:3,gap:.012},false,1000);settle(s,1000);
  assert.equal(s.g.match.turn,1);assert.equal(s.g.match.stats[0].fouls,1);
  assert.equal(s.g.match.hand,'line');
  s.giveUp();s.next();assert.equal(s.g.match.number,2);assert.deepEqual(s.g.match.frames,[1,0]);
  // A random successful break can start a legal second shot before the
  // end of the observation sequence. Test this single break without jitter.
  const jitter=t.mock.method(Math,'random',()=>.5);
  s.config.first=1;s.start('cpu');s.advance(s.botTime+1,.01);
  jitter.mock.restore();
  assert.ok(cpu(s.g)&&s.shot.bot);
  settle(s,s.botTime+1);
  assert.equal(create().g.shots,1);
  assert.equal(s.g.match.stats[1].shots,1);
});
test('WeChat manual pull then push fires once; cancellation never strikes',()=>{
  const {s}=setup();
  const button={x:0,y:0,w:300,h:50,type:'power',left:0,size:300};
  const controls=bindTouches(s,{hits:[button],scale:1},()=>{});
  const event=x=>({touches:[{clientX:x,clientY:20}]});
  controls.start(event(240));controls.move(event(5));controls.cancel();assert.ok(!s.shot);
  controls.start(event(240));controls.move(event(5));controls.move(event(293));controls.end(event(299));
  assert.ok(s.shot.input);settle(s,s.shot.start);
  assert.equal(s.g.shots,1);assert.ok(s.g.report.stroke.draw>0);
});
test('WeChat hides an unfinished stroke without corrupting the last stable table',()=>{
  const {s,create}=setup();s.start('lesson',2);s.fire({power:s.power,draw:.65,speed:3,gap:.012},false,1000);s.advance(1600,.05);
  assert.ok(s.g.moving);s.save();
  const saved=create();assert.equal(saved.g.moving,false);assert.equal(saved.g.shots,0);assert.equal(saved.g.drill.index,2);
});

for(const mode of ['minigame','miniprogram'])test(mode+' bundled entry runs with wx only, including unsupported WebGL2, without a browser DOM',()=>{
  const file=path=>readFileSync(new URL('../微信版/'+mode+'/'+path,import.meta.url));
  const mini=mode==='minigame',config=JSON.parse(file('project.config.json'));
  assert.equal(config.compileType,mini?'game':'miniprogram');
  assert.equal(config.description,'杆杆响袋桌球');
  if(mini){
    assert.equal(config.projectname,config.description);
    assert.equal(config.appid,'wxf74e1e3e8e5d21da');
  }else assert.notEqual(config.appid,'wxf74e1e3e8e5d21da');
  const events={},labels=[],frames=[],gradient={addColorStop(){}};
  const ctx=new Proxy({fillText:t=>labels.push(t),measureText:t=>({width:t.length*15}),
    createRadialGradient:()=>gradient,createLinearGradient:()=>gradient},
    {get:(o,k)=>{
      // Older WeChat runtimes do not implement roundRect; do not let the generic no-op mask it.
      if(k==='roundRect')return o[k];
      return o[k]??(()=>{});
    }});
  const canvas={getContext(type){if(type==='webgl2')throw Error('unsupported');return ctx;},
    requestAnimationFrame:f=>frames.push(f)};
  const wx={createCanvas:()=>canvas,getWindowInfo:()=>({windowWidth:390,windowHeight:844,pixelRatio:2}),
    getMenuButtonBoundingClientRect:()=>({top:48}),
    createSelectorQuery(){return {in(){return this;},select(){return this;},fields(){return this;},
      exec(f){f([{node:canvas,width:390,height:844}]);}};},
    getStorageSync(){},setStorageSync(){},onShow(){},onHide(){}};
  for(const t of ['Start','Move','End','Cancel'])wx['onTouch'+t]=f=>events[t.toLowerCase()]=f;
  const sandbox={wx,Page:p=>{Object.assign(events,p);events.onReady();}};
  try{
    vm.runInNewContext(file(mini?'game.js':'pages/table/index.js').toString(),sandbox,{timeout:3000});
    assert.equal(typeof ctx.roundRect,'function');
    frames.shift()();assert.ok(labels.some(x=>x.includes('向下回拉'))&&!labels.includes('击球'));assert.ok(!labels.includes(config.description));
    // The second bottom icon opens practice without covering the sightline.
    const e={touches:[{clientX:69,clientY:810}]};
    events.start(e);events.end(e);frames.shift()();
    assert.ok(labels.includes('单人练球'),'bottom icon opens the practice panel');
    assert.ok(labels.includes(config.description));
    for(const name of ['soft','cut','hard','cue','drop','rail','rail-hard','roll']){
      const wav=file('audio/'+name+'.wav');assert.equal(wav.readUInt32LE(40),wav.length-44);
    }
  }catch(err){throw Error(err.message+' '+err.stack.split('\n').filter(t=>t.includes(' at ')).slice(-7).join('\n'));}
});
