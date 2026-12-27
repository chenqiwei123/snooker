import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {Practice} from '../src/game.js';
import {layout,validLayout} from '../src/solo.js';
import {forecast,projectShot,corridor} from '../src/channel.js';
import {motion,renderImpact,rollWave,Rolling} from '../src/acoustics.js';
import {findBed,recognize,validQuad,wideBed,homography} from '../src/recognition.js';
import {Photo} from '../src/photo.js';
import {photoFromAlbum} from '../wx/photo.js';
import {effects} from '../wx/audio.js';
import {Session} from '../wx/session.js';
import {bindTouches} from '../wx/controls.js';
import {View} from '../src/view.js';
import * as T from 'three';

const neutral={x:0,y:0};
for(const mode of ['eight','snooker']){
  test(mode+' 通道按实际直径绘制，首碰与实际物理解算一致，不动真球',()=>{
    const g=new Practice(mode),view={};g.angle=0;
    g.balls.forEach((b,i)=>b.down=i>1);
    Object.assign(g.cue,{x:-.5,z:.01});Object.assign(g.balls[1],{x:.22,z:0});
    const before=JSON.stringify(g);
    let events=0;g.sound=()=>events++;
    const p=forecast(view,g,38,neutral);
    assert.equal(forecast(view,g,38,neutral),p);
    assert.ok(p.contact&&p.gold.length>2);
    assert.deepEqual(p.gold[0],{x:.22,z:0});
    assert.notDeepEqual(forecast(view,g,38,{x:0,y:-.75}).white,p.white);
    assert.equal(forecast(view,g,4,neutral).contact,null);
    assert.equal(events,0);assert.equal(JSON.stringify(g),before);
    for(const [a,b] of corridor(p.white,g.bed.r)[0].slice(0,4)){
      assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-2*g.bed.r)<1e-6);
    }
    g.strike(38,0,0);
    while(!g.report.first&&g.moving)g.tick();
    assert.deepEqual(p.contact,{x:g.cue.x,z:g.cue.z});
    assert.equal(events,2);
  });
}
test('空台通道遇库会折返，轻推不会虚构远处碰库',()=>{
  const g=new Practice('eight');
  g.balls.slice(1).forEach(b=>b.down=true);g.angle=Math.PI/2;
  const {white}=projectShot(g,45,neutral);
  assert.ok(white.some(p=>p.z>g.bed.W-g.bed.r-.003));
  assert.ok(white.at(-1).z<0);assert.ok(corridor(white,g.bed.r).length>=2);
  const soft=projectShot(g,4,neutral);
  assert.ok(soft.white.at(-1).z<.35);
});

// Project coloured balls on baize into a synthetic trapezoidal camera frame.
// The inverse mapping below is independent of the production homography.
function broadcast(mode='eight',cue=true,vertical=false){
  const w=800,h=450,raw=new Uint8ClampedArray(w*h*4);
  const r=mode==='eight'?.01125:.00735;
  const spots=[[.48,.46,240,20,26],[.64,.77,24,65,241],[.82,.33,15,15,20]];
  if(cue)spots.push([.157,.28,249,247,233]);
  if(mode==='snooker')spots.push([.37,.6,216,12,18],[.52,.8,9,79,43]);
  for(let y=50;y<=390;y++)for(let x=45;x<=755;x++){
    const t=(y-50)/340,span=570+140*t,u=(x-115+70*t)/span,v=t*710/span;
    if(u<0||u>1)continue;
    let red=13,green=125,blue=mode==='eight'?165:67;
    for(const [a,b,R,G,B] of spots)if((a-u)**2+((b-v)*.5)**2<r*r){red=R;green=G;blue=B;}
    const i=4*(vertical?x*h+h-1-y:y*w+x);
    raw[i]=red;raw[i+1]=green;raw[i+2]=blue;raw[i+3]=255;
  }
  return {width:vertical?h:w,height:vertical?w:h,data:raw,canvas:{}};
}
for(const mode of ['eight','snooker'])for(const vertical of [true,false]){
  test(mode+' '+(vertical?'竖':'横')+'屏全台图自动找台、校正透视并识别白球、彩球和黑球',()=>{
    const g=new Practice(mode),image=broadcast(mode,true,vertical),q=findBed(image);
    assert.ok(q);assert.equal(wideBed(q),!vertical);
    const r=recognize(g,image,q);
    assert.equal(r.count,mode==='eight'?4:6);assert.ok(r.hasCue);
    assert.ok(validLayout(g,r.points));
    const spot=(i,u,v)=>{
      assert.ok(r.points[i]);
      assert.ok(Math.abs(r.points[i][0]/g.bed.L-(2*u-1))<.025);
      assert.ok(Math.abs(r.points[i][1]/g.bed.W-(2*v-1))<.025);
    };
    spot(0,.157,.28);
    spot(mode==='eight'?g.balls.findIndex(b=>b.id===8):6,.82,.33);
    spot(mode==='eight'?g.balls.findIndex(b=>b.id===2):4,.64,.77);
    if(mode==='snooker'){spot(1,.52,.8);assert.equal(r.points.slice(7).filter(Boolean).length,2);}
  });
}
test('拒绝交叉四角、空白图，白球缺失时提示补放',()=>{
  const g=new Practice('eight'),im=broadcast('eight',false);
  const q=findBed(im),map=homography(q);
  assert.equal(validQuad([q[0],q[2],q[1],q[3]],im.width,im.height),false);
  assert.ok(Math.abs(map(1,1)[0]-q[2][0])<1e-5);
  const p=new Photo(g,im);assert.ok(!p.result.hasCue&&validLayout(g,p.result.points));
  assert.match(p.message,/白球/);
  im.data.fill(0);
  assert.equal(new Photo(g,im).result,null);assert.throws(()=>recognize(g,im,q),/台面/);
});
function fakeCanvas(){
  const gradient={addColorStop(){}};
  const c=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient}, {get:(o,k)=>o[k]||(()=>{})});
  return {getContext:()=>c};
}
test('从微信相册到校准、应用、纠正球号、开练与恢复，全程只保存球位',async()=>{
  const im=broadcast();
  let saved,reads=0;
  const api={
    getStorageSync:()=>saved,setStorageSync:(_,s)=>{saved=s;},
    chooseMedia(opts){assert.deepEqual(opts.sourceType,['album']);opts.success({tempFiles:[{tempFilePath:'local-only.jpg'}]});},
    createImage:()=>({width:im.width,height:im.height,set src(path){assert.equal(path,'local-only.jpg');this.onload();}}),
    createCanvas:()=>({getContext:()=>({drawImage(){},getImageData(){reads++;return im;}})})
  };
  const view={preset(){},load(){}},s=new Session(api,view,{});
  s.pick=()=>photoFromAlbum(api,null);s.editBoard();
  const b=s.editor,old=layout(s.g),c=fakeCanvas().getContext();
  const draw=()=>b.draw(c,390,844,24,18);
  const tap=(x,y)=>{b.start(x,y);b.end(x,y);draw();};
  const hit=button=>tap(button.x+button.w/2,button.y+button.h/2);
  await b.importPhoto();draw();
  assert.equal(reads,1);assert.equal(b.photo.result.count,4);
  assert.deepEqual(b.points,old);
  const corner=b.buttons.find(o=>o.corner===0);
  b.start(corner.x+23,corner.y+23);b.move(corner.x+24,corner.y+23);
  assert.equal(b.photo.result,null);b.end(corner.x+24,corner.y+23);draw();
  assert.equal(b.photo.result.count,4);hit(b.buttons.at(-1));
  assert.equal(b.photo,null);assert.equal(b.points.filter(Boolean).length,4);
  const a=s.g.balls.findIndex(p=>p.id===3),n=s.g.balls.findIndex(p=>p.id===1);
  const oldPos=b.points[a];hit(b.buttons.find(o=>o.i===n));tap(...b.xy(oldPos));
  assert.deepEqual(b.points[n],oldPos);assert.equal(b.points[a],null);
  assert.deepEqual(layout(s.g),old);
  hit(b.buttons.at(-1));assert.equal(s.editor,null);
  assert.ok(s.g.drill.solo);assert.deepEqual(layout(s.g),b.points);
  assert.ok(!saved.includes('local-only')&&!saved.includes('canvas')&&!saved.includes('"data"'));
  assert.deepEqual(new Session(api,view,{}).savedShapes.eight,b.points);
});
test('微信选图取消不再请求，旧版选图接口可用',async()=>{
  let calls=0;
  const api={chooseMedia:o=>o.fail({errMsg:'cancel'}),chooseImage:o=>{calls++;o.fail({errMsg:'cancel'});}};
  assert.equal(await photoFromAlbum(api),null);assert.equal(calls,0);
  api.chooseMedia=o=>o.fail({errMsg:'not supported'});
  assert.equal(await photoFromAlbum(api),null);assert.equal(calls,1);
});
test('江景实例按需创建，环视、切场和恢复都不改球局',()=>{
  const savedDocument=globalThis.document;
  globalThis.document={createElement:fakeCanvas};
  try{
    let saved;
    const api={getStorageSync:()=>saved,setStorageSync:(_,v)=>saved=v};
    saved=JSON.stringify({real:false});
    const v=Object.assign(Object.create(View.prototype),{load(g){this.game=g;},scene:new T.Scene(),classic:new T.Group()});
    const s=new Session(api,v,{}),before=layout(s.g),angle=s.g.angle;
    assert.ok(!v.loft);v.setRoom(true);
    const room=v.loft;assert.ok(room.root.visible&&!v.classic.visible);
    let instances=0;room.root.traverse(o=>{if(o.isInstancedMesh)instances+=o.count;});assert.ok(instances>300);
    // Match the "环视球房" action. The prone camera now only turns the head.
    s.orbit=true;v.preset('free');s.sound=false;
    const events=bindTouches(s,{scale:1,hits:[]},()=>{});
    const touch=x=>({touches:[{clientX:x,clientY:180}]});
    events.start(touch(20));events.move(touch(200));events.end({changedTouches:touch(200).touches});
    assert.ok(v.azimuth<-1);assert.equal(s.g.angle,angle);assert.deepEqual(layout(s.g),before);
    s.fire();assert.ok(!s.shot);
    v.setRoom(false,false);assert.ok(v.classic.visible&&!room.root.visible);v.setRoom(true,false);assert.equal(v.loft,room);
    v.setRoom(false);new Session(api,v,{});assert.ok(v.real);
  }finally{if(savedDocument)globalThis.document=savedDocument;else delete globalThis.document;}
});
const energy=a=>a.reduce((s,v)=>s+v*v,0);
test('碰库、正撞、薄切与落袋声随入射速度和角度变化',()=>{
  for(const kind of ['cue','ball','rail']){
    const slow=renderImpact(24000,kind,.4),hard=renderImpact(24000,kind,4),thin=renderImpact(24000,kind,4,7);
    assert.ok(energy(slow)>0&&energy(hard)>energy(slow)*2);
    assert.ok(energy(thin)<energy(hard));assert.notEqual(hard[15]/hard[5],slow[15]/slow[5]);
  }
  assert.notEqual(renderImpact(24000,'rail',1).length,renderImpact(24000,'pocket',1).length);
});
test('滚动声随球速、球数和滑动改变，停球时淡出并释放节点',()=>{
  const g=new Practice('eight');assert.equal(motion(g),null);
  g.moving=true;
  const state=(v,rx)=>{Object.assign(g.cue,{vx:v,rx});return motion(g);};
  const slow=state(.25,.25),fast=state(3,3),slide=state(3,0);
  assert.ok(slow.volume<fast.volume&&slow.rate<fast.rate&&slide.rate>fast.rate);
  g.balls[1].vx=2;assert.ok(motion(g).volume>slide.volume);
  g.balls[1].down=true;assert.deepEqual(motion(g),slide);
  const sampler=rollWave(24000);assert.ok(energy(sampler)>1&&sampler.every(Number.isFinite));
  let starts=0,stopped=false;
  const ctx={currentTime:3,createBuffer:()=>({getChannelData:()=>new Float32Array(24000)}),
    createBufferSource:()=>({connect(){},start(){starts++;},stop(t){stopped=t;},playbackRate:{}}),
    createGain:()=>({connect(){},gain:{}})};
  const r=new Rolling();r.update(ctx,{},slow);r.update(ctx,{},fast);
  assert.equal(starts,1);assert.equal(r.source.playbackRate.value,fast.rate);
  r.update(null,null,null);assert.ok(stopped>3);assert.equal(r.source,null);
});
test('使用打包的五段原声混合碰撞，声像随观察角度变化',()=>{
  const hits=[],pans=[];
  const ctx={destination:{},currentTime:1,
    createBuffer(_,n){const pcm=new Float32Array(n);return {getChannelData:()=>pcm};},
    createStereoPanner(){const pan={};pans.push(pan);return {connect(){},pan};},
    createGain:()=>({gain:{},connect(){}}),
    createBufferSource:()=>({connect(){},playbackRate:{},start(){hits.push(this.buffer.getChannelData(0));},stop(){}})
  };
  const a=effects({createWebAudioContext:()=>ctx,getFileSystemManager:()=>({
    readFileSync:path=>Uint8Array.from(readFileSync(new URL('../微信版/minigame/'+path,import.meta.url))).buffer
  })});
  a.unlock();const g=new Practice('eight');g.strike(35,0,0);
  a.play('ball',.3,.5,0,.4,0,true,{pan:.5,gain:1});
  a.play('ball',4,.5,0,.4,0,true,{pan:-.5,gain:1});
  a.roll(g,{listener:()=>({pan:.8,gain:.93})});
  assert.deepEqual(pans.map(o=>o.value),[.5,-.5,.8]);
  assert.equal(hits.length,3);assert.ok(energy(hits[1])>energy(hits[0])*2);
  assert.ok(hits.every(samples=>samples.every(Number.isFinite)));
  a.close();
});
test('微信没有 WebAudio 时碰库仍区分轻重，暂停时滚动停止',()=>{
  const voices=[];
  const audio=effects({createInnerAudioContext(){const a={play(){this.paused=false;},stop(){this.paused=true;},destroy(){}};voices.push(a);return a;}});
  audio.unlock();audio.play('rail',.5,0);audio.play('rail',3,0);
  assert.deepEqual(voices.map(v=>v.src),['audio/rail.wav','audio/rail-hard.wav']);
  assert.ok(voices[1].volume>voices[0].volume);
  const g=new Practice('snooker');g.strike(42,0,0);audio.roll(g);
  assert.ok(voices[2].loop);audio.pause();assert.ok(voices[2].paused);audio.close();
});
