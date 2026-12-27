import test from 'node:test';
import assert from 'node:assert/strict';
import {Practice} from '../src/game.js';
import {begin,adjudicate,allowedPlace,eligible,snookered} from '../src/rules.js';
import {choices,decide,offerDecision,zone,pendingDecision} from '../src/placement.js';
import {plan} from '../src/coach.js';
import {Session} from '../wx/session.js';
import {TableCamera} from '../src/camera.js';
import {effects} from '../wx/audio.js';
import {findBed,recognize} from '../src/recognition.js';
import {validLayout} from '../src/solo.js';

function table(mode='snooker'){
  const g=new Practice(mode);begin(g,{kind:'local'});return g;
}
function shot(g,first,ids=[],rails=[],extra={}){
  g.shots++;
  for(const i of ids)if(i)g.balls[i].down=true;
  g.report={first,pots:ids.map(i=>({i,p:5})),rails:rails.map(i=>({i,after:true})),...extra};
  return adjudicate(g);
}
function machine(){
  let save;
  const clips=[],sounds=[];
  const api={getStorageSync:()=>save,setStorageSync:(key,val)=>save=val,
    createInnerAudioContext:()=>({onEnded(){},onError(){},stop(){},destroy(){},play(){clips.push(this.src);}})};
  const create=()=>new Session(api,Object.assign(new TableCamera(),{width:390,height:844,playerLed:true,roll(){},load(g){this.game=g;}}),
    {...effects(api),play:(kind)=>sounds.push(kind),unlock(){}});
  return {create,sounds,clips};
}
function scratch(g){
  Object.assign(g.cue,{x:0,z:-.18});g.angle=-Math.PI/2;g.strike(45,0,0);
  for(let n=0;n<8000&&g.moving;n++)g.tick();
  assert.equal(g.moving,false);assert.equal(g.report.pots[0].i,0);
}
test('WeChat scratch in actual physics preserves D placement through a save, blocks shots and allows a second move',()=>{
  const {create}=machine(),s=create();s.select('snooker');begin(s.g,{kind:'local'});
  scratch(s.g);s.finish(1000);
  assert.equal(s.placing,true);assert.equal(s.view.mode,'top');
  for(let n=1;n<=16;n++)s.advance(1000+50*n,.05);
  const resumed=create(),g=resumed.g,line=g.bed.baulk-g.bed.L;
  assert.ok(resumed.placing&&resumed.ready);assert.equal(zone(g),'D');
  assert.equal(g.match.turn,1);assert.deepEqual(g.match.score,[0,4]);
  assert.ok(allowedPlace(g,line-.292,0));assert.ok(allowedPlace(g,line,.13));
  assert.ok(!allowedPlace(g,line,0));assert.ok(!allowedPlace(g,line-.293,0));
  assert.ok(!allowedPlace(g,line+.00001,.14));
  resumed.fire({power:32,draw:1,speed:1,gap:.02});assert.ok(!resumed.shot);
  resumed.view.world=(x,z)=>({x,z});
  resumed.put(line-.11,.14);resumed.put(0,.14);
  assert.equal(resumed.placeError,true);assert.equal(g.cue.x,line-.11);
  resumed.put(line-.13,-.12);resumed.confirmPosition('ok');
  assert.equal(g.cue.z,-.12);assert.ok(!pendingDecision(g)&&resumed.view.walk);
  assert.ok(!create().placing);assert.equal(create().g.cue.x,line-.13);
});
test('free practice respects the discipline on an in-off',()=>{
  for(const mode of ['eight','snooker']){
    const g=new Practice(mode);scratch(g);assert.ok(offerDecision(g));
    assert.equal(zone(g),mode==='eight'?'any':'D');
    assert.ok(decide(g,'ok'));assert.ok(!pendingDecision(g));
  }
});
function blocked(){
  const g=table();
  g.balls.forEach((b,i)=>b.down=![0,7,4,6].includes(i));
  Object.assign(g.cue,{x:-1,z:0});Object.assign(g.balls[7],{x:1,z:0});
  Object.assign(g.balls[4],{x:0,z:0});return g;
}
test('free ball requires at least one edge blocked on every possible target',()=>{
  const g=blocked();g.match.hand=null;
  assert.ok(snookered(g));
  g.match.hand='D';assert.ok(!snookered(g),'an alternative spot in the D is clear');
  shot(g,0);assert.ok(g.match.freeBall&&offerDecision(g));assert.ok(!zone(g));
  assert.equal(decide(g,'next'),false);assert.deepEqual(eligible(g),[4]);
  assert.ok(decide(g,'ok'));assert.equal(shot(g,4,[4]).points,1);
  assert.equal(g.match.phase,'color');assert.equal(g.balls[4].down,false);
  assert.deepEqual(g.match.score,[0,5]);
});
test('the computer can nominate and aim at an unblocked substitute',()=>{
  const g=blocked();g.match.kind='cpu';
  Object.assign(g.balls[6],{x:-.5,z:-g.bed.W/2});
  shot(g,0);assert.ok(g.match.freeBall);assert.ok(!offerDecision(g));
  const strike=plan(g,()=>.5);
  assert.equal(g.match.nomination,6);assert.equal(strike.i,6);
});
test('requesting play again waives a nominated free ball and retains the penalty',()=>{
  const g=blocked();shot(g,0);offerDecision(g);decide(g,'next');
  assert.ok(decide(g,'again'));assert.deepEqual(eligible(g),[7]);assert.equal(g.match.turn,0);
  assert.ok(!g.match.freeBall&&!pendingDecision(g));assert.deepEqual(g.match.score,[0,4]);
  shot(g,0,[0]);offerDecision(g);assert.ok(!decide(g,'again'));
  assert.ok(pendingDecision(g));assert.equal(zone(g),'D');assert.ok(decide(g,'ok'));
});
test('two successive reds cost seven and the cue in hand cannot block a colour spot',()=>{
  const g=table();shot(g,7,[7]);assert.equal(shot(g,8).penalty,7);
  const {x,z}=g.balls[4];Object.assign(g.cue,{x,z});
  shot(g,4,[0,4]);assert.deepEqual([g.balls[4].x,g.balls[4].z],[x,z]);
  assert.ok(allowedPlace(g,g.cue.x,g.cue.z));
});
test('CBSA insufficient spread counts distinct object balls and gives all three options',()=>{
  for(const key of ['self','opponent','ok']){
    const g=table('eight');shot(g,1,[],[1,1,2,3,0]);assert.ok(offerDecision(g));
    assert.deepEqual(choices(g).map(c=>c[0]),['opponent','self','ok']);assert.ok(decide(g,key));
    assert.equal(g.match.turn,key==='opponent'?0:1);
    assert.equal(zone(g),key==='ok'?'any':'line');
    if(key==='opponent'){shot(g,1,[],[2]);assert.equal(g.match.winner,1);}
  }
  const a=table('eight');assert.equal(shot(a,5,[],[1,2,3,4]).foul,'');
  assert.equal(a.match.hand,null);assert.deepEqual(a.match.groups,[0,0]);
});
test('eight on break, eight plus cue, line restriction and ordinary scratch differ',()=>{
  const a=table('eight');shot(a,5,[5]);assert.ok(!a.balls[5].down);
  assert.equal(a.match.turn,0);assert.equal(a.match.winner,null);
  const g=table('eight');shot(g,1,[0,5]);offerDecision(g);
  assert.equal(g.match.winner,null);assert.ok(!g.balls[5].down);
  assert.deepEqual(choices(g).map(c=>c[0]),['ok']);assert.equal(zone(g),'line');
  const line=g.bed.baulk-g.bed.L;
  assert.ok(!allowedPlace(g,line,.16)&&allowedPlace(g,line-.01,.16));
  assert.ok(shot(g,1,[],[2],{start:[null,[line-.2,0]]}).foul);assert.equal(zone(g),'any');
  const b=table('eight');b.shots=1;b.match.hand=null;b.match.groups=[1,2];
  b.balls.forEach(o=>{if(o.id&&o.id<8)o.down=true;});
  shot(b,5,[0]);assert.equal(b.match.winner,null);assert.equal(zone(b),'any');
});
test('cross-group combination keeps table open and ends the visit',()=>{
  const g=table('eight');shot(g,1,[],[1,2,3,4]);assert.equal(shot(g,1,[2]).foul,'');
  assert.deepEqual(g.match.groups,[0,0]);assert.equal(g.match.turn,0);
});
test('automatic chalk is opt-in, waits during placement, restores only the active tip and persists',()=>{
  const {create,sounds}=machine(),s=create();s.advance(500,.05);assert.ok(!s.tips.job&&!s.tips.automatic);
  s.tips.automatic=true;s.placing=true;s.advance(600,.05);assert.ok(!s.tips.job);
  s.placing=false;s.advance(700,.05);assert.ok(s.tips.job);assert.deepEqual(sounds,['chalk']);
  s.advance(2021,.05);assert.equal(s.tips.at(0),1);assert.equal(s.tips.at(1),.74);
  const restored=create();assert.ok(restored.tips.automatic);restored.advance(3000,.05);
  assert.ok(!restored.tips.job);
});
test('independent English referee and coaching selections reach the WeChat audio player',()=>{
  const {create,clips}=machine(),s=create();
  s.chooseVoice('ref','ef');s.chooseVoice('coach','en');create().announce('ref','p7');
  assert.deepEqual(clips,['voices/ef/break.mp3','voices/en/zone.mp3','voices/ef/p7.mp3']);
});

function cluster(){
 const width=900,height=500,data=new Uint8ClampedArray(width*height*4);
 const objects=[
 [110,125,[237,232,226]], [240,240,[220,19,26]], [258,240,[254,205,25]],
 [249,224,[120,46,198]], [497,9,[243,112,25]], [650,298,[17,16,15]], [400,260,[25,86,136]],
 [564,211,[227,11,23],true]];
 for(let v=0;v<400;v++)for(let u=0;u<800;u++){
   const shade=.77+.23*u/800;
   let col=[19,140,193].map(a=>a*shade);
   for(const [x,y,c,stripe] of objects){
    const d=Math.hypot(u-x,v-y);
    if(d<=9){col=stripe&&Math.abs(v-y)>=4?[247,246,243]:c;break;}
    if(Math.hypot(u-x-2,v-y-4)<10)col=col.map(a=>a*.63);
   }
   data.set([...col,255],((v+50)*width+u+50)*4);
 }
 return {width,height,data,objects};
}
function reds(){
 const width=900,height=500,data=new Uint8ClampedArray(width*height*4);
 const objects=[[110,125,[237,232,226]]];
 for(let j=0;j<5;j++)for(let i=0;i<=j;i++)objects.push([600+j*10.2,200+(i-j*.5)*11.8,[234,25,22]]);
 for(let v=0;v<400;v++)for(let u=0;u<800;u++){
   const shade=.77+.23*u/800;
   let col=[19,140,193].map(a=>a*shade);
   for(const [x,y,c,stripe] of objects){
    const d=Math.hypot(u-x,v-y);
    if(d<=5.88){col=stripe&&Math.abs(v-y)>=4?[247,246,243]:c;break;}
    if(Math.hypot(u-x-2,v-y-2)<6)col=col.map(a=>a*.63);
   }
   data.set([...col,255],((v+50)*width+u+50)*4);
 }
 return {width,height,data,objects};
}

test('blue cloth, uneven light, shadows, nearby colours, striped red, rail and dark blue',()=>{
  const im=cluster(),g=new Practice('eight'),result=recognize(g,im,findBed(im));
  assert.equal(result.count,8);assert.ok(result.hasCue&&validLayout(g,result.points));
  [0,3,1,4,5,8,2,11].forEach((id,i)=>{
    const [u,v]=result.points[g.balls.findIndex(b=>b.id===id)], [x,y]=im.objects[i];
    assert.ok(Math.hypot(400+400*u/g.bed.L-x,200+200*v/g.bed.W-y)<3,'ball '+id);
  });
});
function tilted(){
  // Render analytic spheres by ray intersection with a known pinhole camera.
  const width=980,height=580,data=new Uint8ClampedArray(width*height*4);
  const radius=.05715/2,up=2.6,back=2.1,f=910,D=Math.hypot(up,back),c=up/D,s=back/D;
  const objects=[[-.91,.24,[244,240,232],0],[.68,-.38,[228,26,29],3],[.86,.25,[21,20,19],8],[-.78,-.43,[245,207,21],1]];
  for(let v=0;v<height;v++)for(let u=0;u<width;u++){
    const x=(u-width/2)/f,y=(v-height/2)/f,dy=-c-s*y,dz=-s+c*y;
    const t=-up/dy;
    if(Math.abs(t*x)>1.27||Math.abs(back+t*dz)>.635)continue;
    let color=[29,147,103];
    for(const [a,b,col] of objects){
      const dot=a*x+(radius-up)*dy+(b-back)*dz;
      const d=a*a+(radius-up)**2+(b-back)**2-dot*dot/(1+x*x+y*y);
      if(d<radius*radius){color=col;break;}
    }
    data.set([...color,255],4*(u+width*v));
  }
  return {width,height,data,objects};
}
test('camera pose corrects ball-centre parallax in a tilted four-ball photo',()=>{
  const image=tilted(),g=new Practice('eight'),r=recognize(g,image,findBed(image));
  assert.equal(r.count,4);assert.ok(Math.abs(r.camera.h-2.6)<.05);
  let sum=0;
  for(const [a,b,,n] of image.objects){
    const [x,z]=r.points[g.balls.findIndex(ball=>ball.id===n)];
    const error=Math.hypot(x-a,z-b);sum+=error;
    assert.ok(error<.012,'ball '+n);
  }
  assert.ok(sum/4<.008);
});

test('fifteen touching reds are split into separate legal positions',()=>{
  const im=reds(),g=new Practice('snooker'),result=recognize(g,im,findBed(im));
  assert.equal(result.count,16);assert.ok(result.hasCue&&validLayout(g,result.points));
  assert.equal(result.points.slice(7).filter(Boolean).length,15);
});
