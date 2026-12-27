import test from 'node:test';
import assert from 'node:assert/strict';
import {Practice} from '../src/game.js';
import {Board} from '../src/board.js';
import {restorePlan,validLayout,pattern,patterns,layout,soloReport,beginSolo,retryShot,soloGuide,previewShot,remaining} from '../src/solo.js';
import {Session} from '../wx/session.js';
import {TableCamera} from '../src/camera.js';
import {callFor} from '../src/voicepack.js';
import {bindTouches} from '../wx/controls.js';
import {Hud} from '../wx/hud.js';

function strike(g,s){
  g.angle=s.angle;g.strike(s.power,s.side,s.top);
  for(let i=0;i<8500&&g.moving;i++)g.tick();
  assert.ok(!g.moving);
  soloReport(g);
}
for(const mode of ['eight','snooker']){
  for(const [index,[name,,positions]] of patterns.entries()){
    test(mode+' · '+name+' · 每杆动线可复现，连续清台',()=>{
      const g=new Practice(mode);
      assert.ok(beginSolo(g,pattern(g,index),index));
      const d=g.drill;
      assert.equal(remaining(g).length,positions.length);
      for(let j=0;j<d.total&&!d.done;j++){
        const s=d.solution,original=layout(g);
        assert.ok(s&&soloGuide(g).every(t=>!/(NaN|undefined)/.test(t)));
        const demo=previewShot(g);
        assert.deepEqual(layout(g),original);
        assert.equal(demo.first,s.i);
        assert.ok(demo.pots.some(e=>e.i===s.i&&e.p===s.p));
        strike(g,s);
        assert.deepEqual(g.report.path,demo.path);
        assert.equal(g.report.first,s.i);
        assert.ok(Math.hypot(g.cue.x-s.zone.x,g.cue.z-s.zone.z)<1e-6);
        assert.equal(callFor(g),d.done?'clear':'zone');
      }
      assert.ok(d.done&&d.result.success);
      assert.equal(d.best,d.total);
      assert.equal(d.solution,null);
      assert.equal(remaining(g).length,0);
      assert.ok(retryShot(g));assert.ok(!d.done);
      assert.equal(remaining(g).length,1);
      assert.ok(beginSolo(g,d.initial,index));assert.equal(g.shots,0);
    });
  }
  test(mode+' · 自摆支持每一颗球，拦截重叠、袋口、缺母球、越界和空台',()=>{
    const g=new Practice(mode),saved=layout(g);
    assert.ok(validLayout(g,saved));
    const board=new Board(g,saved,()=>{});
    for(let i=0;i<g.balls.length;i++){
      const pos=[(Math.floor(i/5)-2)*.24,(i%5-2)*.16];
      board.moveBall(i,pos);assert.deepEqual(board.points[i],pos);
    }
    assert.ok(validLayout(g,board.points));
    const valid=board.points;
    for(const p of [valid[0],[g.bed.L,.1],[g.bed.L-g.bed.r,g.bed.W-g.bed.r],[NaN,0]]){
      board.moveBall(1,p);assert.ok(board.message);assert.equal(board.points,valid);
    }
    assert.ok(!validLayout(g,saved.map((p,i)=>i?null:p)));
    assert.ok(!beginSolo(g,[null,...saved.slice(1)]));
    assert.deepEqual(layout(g),saved);
  });
}
test('球堆阻挡时不伪造直进示范，旧存档缺少下一球袋口时补算',()=>{
  const g=new Practice('eight');
  assert.ok(beginSolo(g,layout(g)));
  assert.equal(previewShot(g),null);
  assert.match(soloGuide(g)[0],/直进/);
  beginSolo(g,pattern(g,1),1);
  const before=layout(g);
  delete g.drill.solution.travel;delete g.drill.solution.nextPocket;
  restorePlan(g);
  assert.deepEqual(layout(g),before);
  assert.ok(Number.isInteger(g.drill.solution.nextPocket)&&g.drill.solution.travel>0);
  assert.ok(soloGuide(g).every(t=>!/(NaN|undefined)/.test(t)));
});
test('实战失误后重打还原原位、连进和瞄准，不会混入战绩',()=>{
  const g=new Practice('eight');beginSolo(g,pattern(g,1),1);
  strike(g,g.drill.solution);
  const points=layout(g);
  strike(g,{power:3,angle:.33,top:0,side:0});
  assert.equal(g.drill.run,0);assert.equal(g.drill.best,1);
  assert.equal(g.drill.done,false);assert.ok(g.drill.info.includes('空杆'));
  assert.ok(retryShot(g));assert.equal(g.shots,1);assert.equal(g.angle,.33);
  assert.deepEqual(layout(g),points);assert.equal(g.drill.run,1);
  assert.ok(!retryShot(g));
});
test('微信面板实操 · 球盘拖放、保存、示范隔离、打球、重打和存档恢复',()=>{
  let state;
  const api={getStorageSync:()=>state,setStorageSync:(k,v)=>state=v};
  const create=()=>new Session(api,Object.assign(new TableCamera(),{load(g){this.game=g;},roll(){}}),
    {unlock(){},play(){},speak(){}});
  const s=create(),labels=new Map();
  const ctx=new Proxy({fillText:(t,x,y)=>labels.set(t,[x,y]),measureText:t=>({width:t.length*14}),
    createLinearGradient:()=>({addColorStop(){}}),arcTo:(a,b,c,d,r)=>assert.ok(r>=0)}, {get:(o,k)=>o[k]??(()=>{})});
  const hud=new Hud(ctx,s,{w:390,h:844,top:48,bottom:28,scale:1});
  // Side-rail icons carry no text, so record them under their semantic name for tapping.
  const icon=hud.icon.bind(hud);
  hud.icon=(kind,x,y,size,...args)=>{labels.set(args[3]||kind,[x+size/2,y+size/2]);icon(kind,x,y,size,...args);};
  const touch=bindTouches(s,hud,()=>{});
  const draw=()=>{labels.clear();if(s.editor)s.editor.draw(ctx,390,844,48,28);else hud.draw();};
  const event=([x,y])=>({touches:[{clientX:x,clientY:y}],changedTouches:[{clientX:x,clientY:y}]});
  function click(t){
    assert.ok(labels.has(t),t);
    const e=event(labels.get(t));touch.start(e);touch.end(e);draw();
  }
  draw();click('练球');click('从空台开始');
  const draft=s.editor,button=draft.buttons.find(b=>b.i===1);
  const p=event([button.x+10,button.y+10]),q=event(draft.xy([.4,.25]));
  touch.start(p);touch.move(q);touch.end(q);draw();
  assert.ok(draft.points[1]);click('保存并开练');
  assert.ok(s.g.drill.solo&&s.g.drill.solution);
  assert.deepEqual(create().savedShapes.eight,layout(s.g));
  click('教练');click('换球形');click('五筒');
  const points=layout(s.g);
  click('教练');click('慢动作示范');
  assert.equal(s.movie.speed,.5);s.movie.seek(s.movie.duration);s.exitReplay();
  assert.deepEqual(layout(s.g),points);draw();click('教练');click('参考瞄准');
  const power=s.power,spin=s.spin;
  s.fire({power:s.power,draw:.65,speed:3,gap:.012},false,1000);
  for(let i=1;i<=400&&s.locked;i++)s.advance(1000+i*50,.05);
  assert.equal(s.g.drill.run,1);
  draw();click('教练');click('重打上杆');
  assert.equal(s.power,power);assert.deepEqual(s.spin,spin);
  assert.equal(s.g.drill.run,0);
  const loaded=create();assert.deepEqual(layout(loaded.g),points);
  assert.deepEqual(loaded.book.drills,{});
  assert.equal(loaded.savedShapes.eight.filter(Boolean).length,2);
});
