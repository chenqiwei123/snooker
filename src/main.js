import {drawMap,lookAtMap} from './overview.js';
import {Stroke,rest,gate,idleGap,tipGap} from './stroke.js';
import {Cinema} from './cinema.js';
import {demonstration} from './replay.js';
import {Announcer,opening,verdict,feedback} from './referee.js';
import {Practice,step,clamp} from './game.js';
import {View} from './view.js';
import * as audio from './audio.js';
import {pool,begin,adjudicate,allowedPlace,over,concede,cpu,player,needCall,label,targetName} from './rules.js';
import {Club,load,save,archive,handText,lastTable,selected} from './club.js';
import {plan} from './coach.js';
import {setup,assess,lessons,task} from './drills.js';
const $=id=>document.getElementById(id), canvas=$('scene');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const games={snooker:null,eight:null};
let loadingScreen=$('opening');
const options={power:65,spin:{x:0,y:0},assist:true,placing:false,stroke:0};
let view,game,club,sound=true,shot=null,elapsed=0,last=0,queued=false,timer,gesture;
let pending=[],computerTimer,automatic=false,manual={power:65,x:0,y:0},botShot=null;
let hand=null,manualMode=false,classicPower=65;
try{manualMode=localStorage.getItem('cuecraft-stroke')==='manual';}catch{}
let preference=true,cinema,auto=true;
try{auto=localStorage.getItem('cuecraft-auto')!=='off';}catch{}
const announcer=new Announcer(()=>{
  const hint=$('voiceHint');
  if(hint)hint.textContent='当前环境无法播放中文报分，请检查设备中文语音或在系统浏览器打开。';
  else $('sound').title='中文语音不可用，已保留文字提示';
});
function speak(text){if(sound)announcer.speak(text);}
function effect(type,normal,x,tangent,z,time){
  if(sound)audio.play(type,normal,x,tangent,z,cinema.movie?0:time,pool(game),view.listener(x,z));
}
function filmed(r){
  if(!r?.start||r.mode!==game.bed.mode||busy())return;
  clearTimeout(computerTimer);announcer.stop();closePanels();
  if(sound)audio.enable();
  cinema.open(r);
}
function restore(lesson){
  if(lesson!=null)command('drill'+lesson);
  else{checkCamera();ready();queueCPU();schedule();}
}
const pointers=new Map();
const busy=()=>!!hand||!!cinema?.movie||!!shot||!!game?.moving||pending.length>0;
const locked=()=>busy()||options.placing||cpu(game)||game.match?.winner!=null||game.drill?.done;
const modal=()=>!!document.querySelector('dialog[open]');
const canPlace=()=>!game.drill&&(!game.match||!!game.match.hand);
const restricted=()=>game.drill?.exam||game.match?.guide===false;

function notify(text){
  clearTimeout(timer);
  $('toast').textContent=text;$('toast').style.opacity=1;
  timer=setTimeout(()=>$('toast').style.opacity=0,2850);
}
function icon(button,id){$(button).querySelector('use').setAttribute('href','#'+id);}
function listenForSound(){
  const button=$('sound'),label=button.querySelector('span');
  let wechat=/MicroMessenger/i.test(navigator.userAgent)||!!window.WeixinJSBridge;
  let interacted=false,previousSession;
  function show(prompt=''){
    label.textContent=prompt;label.hidden=!prompt;
    button.classList.toggle('unlock',!!prompt);
    button.title=prompt||(sound?'关闭音效':'开启音效');
    button.setAttribute('aria-label',prompt||'音效');
    button.setAttribute('aria-pressed',sound&&!prompt);
    icon('sound',sound?'audio':'mute');
  }
  function session(active){
    // Use the media volume on supported WeChat WebViews, only after user interaction.
    try{
      const s=navigator.audioSession;
      if(!wechat||!s)return;
      if(active&&previousSession==null){
        previousSession=s.type;s.type='playback';
      }else if(!active&&previousSession!=null){
        s.type=previousSession;previousSession=undefined;
      }
    }catch{}
  }
  audio.observe(state=>{
    if(!sound)return;
    const blocked=state==='blocked',hint=$('audioHint');
    show(blocked?'恢复声音':'');
    if(hint&&blocked)hint.textContent='播放被阻止，请再点一次兼容音效，或从微信菜单在浏览器打开。';
    if(hint&&state==='media'&&!audio.compatible())hint.textContent='标准音效不可用，已尝试兼容播放。';
  });
  function resume(){
    if(sound&&interacted&&!document.hidden){
      session(true);audio.recover();announcer.resume();
    }
  }
  function activate(e){
    if(!sound||button.contains(e.target)||e.repeat)return;
    interacted=true;resume();
  }
  for(const event of ['touchend','pointerup','click','keydown']){
    document.addEventListener(event,activate,{capture:true,passive:true});
  }
  function bridgeReady(){
    wechat=true;
    if(!interacted&&sound)show('开启声音');
    else resume();
  }
  document.addEventListener('WeixinJSBridgeReady',bridgeReady);
  if(wechat)bridgeReady();
  const pause=()=>{audio.pause();session(false);};
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',resume);
  window.addEventListener('focus',resume);
  button.onclick=e=>{
    sound=!label.hidden||!sound;interacted=true;
    show();session(sound);
    if(!sound){audio.mute();announcer.stop();return;}
    audio.enable();announcer.resume();
    if(!e.isTrusted)return; // The coach already has a specific audition to play.
    if(wechat)notify('试听碰球声 · 听不到时可在助教里选“兼容音效”');
    audio.play('ball',3.2,0,0,0,0,pool(game));
  };
}
function ready(){
  const m=game.match,d=game.drill;
  const free=!m&&!d;
  const showHand=manualMode&&!cpu(game);
  document.body.classList.toggle('manual',showHand);
  $('runner').hidden=$('backLabel').hidden=!showHand;
  $('method').disabled=locked();
  $('method').setAttribute('aria-pressed',showHand);
  $('method').textContent=showHand?'⇄ 点按击球':'⇄ 手动运杆';
  $('modeTip').innerHTML=showHand?'<kbd>M</kbd>点按模式':'<kbd>Space</kbd>击球';
  $('runner').setAttribute('aria-disabled',!!locked()&&!hand);
  if(!hand&&!shot){
    options.stroke=showHand?idleGap-tipGap(options.power):0;
    paintHand();
  }
  $('watch').hidden=!game.report?.start||busy();
  const observing=view.mode==='cue'&&!!view.fixed;
  document.body.classList.toggle('looking',observing);
  $('observe').hidden=!observing;
  $('wide').setAttribute('aria-pressed',view.gaze.wide);
  $('stance').disabled=!observing&&(busy()||cpu(game)||options.placing);
  $('stance').setAttribute('aria-pressed',view.mode==='cue');
  $('stance').querySelector('span').textContent=view.mode==='cue'?'起身':'趴台';
  $('stance').title=view.mode==='cue'?'起身看全桌 (V)':'趴台瞄准 (V)';
  $('undo').hidden=!free;
  $('reset').hidden=!!m||!!d?.exam;
  $('shoot').disabled=locked()||observing;
  $('shoot').querySelector('span').textContent=pending.length?'复位中':busy()?'击球中':cpu(game)?'电脑':d?.done||m?.winner!=null?'已结束':'击球';
  $('undo').disabled=!free||!game.history.length||busy()||options.placing||pending.length;
  $('reset').disabled=!!m||d?.exam||busy();
  $('reset').querySelector('span').textContent=d?'重练':'重摆';
  $('reset').title=m?'比赛中不可重摆':d?.exam?'测评中不可重摆':'重新摆球 (R)';
  options.waiting=!!d?.done||m?.winner!=null;
  options.assist=preference&&!restricted()&&!cpu(game);
  $('assist').disabled=!!restricted()||cpu(game);
  $('assist').setAttribute('aria-pressed',!!options.assist);
  $('camera').disabled=!!hand;
  $('spin').disabled=locked();
  $('power').disabled=locked();
  $('clubBar').inert=busy();
  $('analysis').disabled=busy();$('help').disabled=busy();
  canvas.style.cursor=observing||locked()?'grab':'crosshair';
  club.refresh();
}
function power(v){
  $('power').value=options.power=v;
  $('power').style.setProperty('--value',v+'%');
  $('percent').textContent=v+'%';
}
function queueCPU(){
  clearTimeout(computerTimer);
  if(!cpu(game)||busy()||modal())return;
  computerTimer=setTimeout(()=>{
    if(!cpu(game)||busy()||modal())return;
    if(announcer.current&&performance.now()-lastCall<5200){queueCPU();return;}
    if(botShot){shoot(true);return;}
    if(view.mode==='cue')camera('free');
    botShot=plan(game);
    automatic=true;manual={power:options.power,...options.spin};
    game.angle=botShot.angle;game.match.call=needCall(game)?botShot.p:-1;
    power(botShot.power);spin(botShot.side,botShot.top);ready();schedule();
    queueCPU();
  },botShot?900:game.shots?3100:1300);
}
function restoreControls(){
  if(automatic){power(manual.power);spin(manual.x,manual.y);}
  automatic=false;botShot=null;
}
function returnBalls(ids){
  for(const i of ids){
    const b=game.balls[i],dest=game.report.pots.find(e=>e.i===i);
    if(b.down)continue;
    const from=dest?game.bed.pockets[dest.p]:game.history.at(-1)?.balls[i];
    if(from)pending.push({i,from,progress:0});
  }
}
let lastCall=0;
function settled(){
  lastCall=performance.now();
  restoreControls();
  const {match:m,drill:d,report:r}=game;
  if(m){
    const result=adjudicate(game);
    returnBalls(m.returns);
    speak(verdict(game,result));
    notify('裁判 · '+player(m,result.turn)+' '+result.summary+(m.winner==null?'　'+player(m)+'击球 · '+targetName(game):''));
    archive(game);
  }else if(d){
    const result=assess(game);
    if(result)archive(game);else save(game);
    notify('助教 · '+d.info);speak(feedback(game));
  }else{
    speak(feedback(game));
    const count=r.pots.filter(e=>e.i).length;
    if(r.pots.some(e=>!e.i)){returnBalls([0]);notify('助教 · 白球落袋，已放回开球区');}
    else if(game.potted===game.balls.length-1)notify('已清台 · 共 '+game.shots+' 杆');
    else if(count)notify('本杆入袋 '+count+' 颗 · 已进 '+game.potted+' 颗');
    save(game);
  }
  if(!pending.length)afterReturn();
  else ready();
}
function afterReturn(){
  options.returning=null;ready();queueCPU();
  if(game.match?.winner!=null)club.open('details');
  if(game.drill?.exam&&game.drill.results.length===8)club.open('card');
}
function schedule(){
  if(!queued){queued=true;requestAnimationFrame(render);}
}
function render(now){
  queued=false;
  if(cinema.movie){cinema.draw(now);return;}
  let dt=last?Math.min(.1,(now-last)/1000):0;
  last=now;
  if(pending.length){
    const entry=pending[0];entry.progress+=dt/.67;options.returning=entry;
    if(entry.progress>=1){
      pending.shift();options.returning=pending[0]||null;
      if(!pending.length)afterReturn();
    }
  }
  if(hand){
    hand.stroke.advance(now);
    options.stroke=hand.stroke.gap-tipGap(options.power);
    paintHand(hand.stroke);
  }
  if(shot){
    const t=Math.max(0,(now-shot.start)/1000);
    const gap=tipGap(options.power);
    const pull=.052+.0013*options.power;
    // Measured backswing, brief pause, then accelerate into the cue ball.
    if(shot.input){
      const f=clamp(t/shot.duration,0,1);
      options.stroke=shot.input.gap*(1-f)-gap;
    }else{
      options.stroke=t<.29?pull*Math.sin(t/.29*Math.PI*.5):
        pull-(pull+gap)*clamp((t-.38)/.128,0,1)**2;
    }
    if(t>=shot.duration){
      const input=shot.input;
      shot=null;options.stroke=0;
      if(view.mode==='cue')view.lock(options.spin,now);
      game.strike(options.power,options.spin.x,options.spin.y);
      if(input){
        game.report.stroke={draw:input.draw,speed:input.speed};
        vibrate(input.touch,Math.round(6+.26*options.power));
      }
      if(view.fixed)$('hitPower').textContent=options.power+'%';
      if(pool(game)){
        const rotations=view.active.balls.map(b=>b.ball.quaternion.clone());
        game.history.at(-1).rotations=rotations;
        game.report.rotations=rotations.map(q=>q.toArray());
      }
      elapsed=dt=0;ready();
    }
  }
  if(game.moving){
    elapsed+=dt;
    while(elapsed>=step&&game.moving){game.tick();view.roll(step);elapsed-=step;}
    if(view.standIfDue(now,!reducedMotion.matches)){
      pointers.clear();gesture=null;
      checkCamera();
      if(game.moving)ready();
    }
    if(!game.moving)settled();
  }
  view.draw(options);
  if(loadingScreen){loadingScreen.remove();loadingScreen=null;}
  $('miniTable').hidden=!view.fixed||!view.gaze.wide;
  if(!$('miniTable').hidden)drawMap($('map'),game);
  if(busy()||view.bend!=null||view.rise)schedule();
}
function closePanels(){
  for(const n of ['spin','camera']){$(n+'Panel').hidden=true;$(n).setAttribute('aria-expanded','false');}
}
function camera(mode){
  if(hand)return;
  if(mode==='cue'&&busy()){notify('球停稳后可沿杆瞄准');return;}
  if(view.fixed){pointers.clear();gesture=null;}
  if(mode==='cue'&&!reducedMotion.matches)view.lower();
  else view.preset(mode);
  checkCamera();closePanels();ready();schedule();
}
function checkCamera(){
  document.body.classList.toggle('low',view.mode==='cue');
  $('auto').setAttribute('aria-pressed',auto);
  $('auto').textContent='自动趴台 · '+(auto?'开':'关');
  document.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.view===view.mode));
}
function clearAction(){
  clearTimeout(computerTimer);announcer.stop();restoreControls();pending=[];options.returning=null;
  pointers.clear();gesture=null;
  shot=null;elapsed=0;options.stroke=0;options.placing=false;
  closePanels();
}
function change(mode){
  if(game===games[mode])return;
  if(busy()){notify('请等本杆结束后再切换球桌');return;}
  clearAction();
  clearTimeout(timer);$('toast').style.opacity=0;$('toast').textContent='';
  if(!games[mode]){
    games[mode]=new Practice(mode);
    load(games[mode]);
  }
  game=games[mode];game.sound=effect;
  for(const k of Object.keys(games))$(k).setAttribute('aria-pressed',k===mode);
  selected(mode);view.load(game);camera('free');
  power(game.drill?36:game.match&&pool(game)&&!game.shots?82:65);classicPower=options.power;spin(0,0);ready();queueCPU();
}
function aim(point){
  if(!point||locked())return;
  const dx=point.x-game.cue.x,dz=point.z-game.cue.z;
  if(Math.hypot(dx,dz)>game.bed.r)game.angle=Math.atan2(dz,dx);
  schedule();
}
function defaultStance(){
  return auto&&view.mode==='free'&&view.zoom===1&&view.azimuth===0&&view.pitch===.913;
}
function shoot(bot=false,input=null){
  if(modal()||busy()||(!bot&&locked()))return;
  if(game.match&&needCall(game)&&game.match.call<0){club.open('call');return;}
  if(sound)audio.enable();
  gesture=null;pointers.clear();
  announcer.stop();closePanels();
  if(!bot&&!input&&defaultStance())camera('cue');
  if(input)view.bend=null;
  shot={input,duration:input?clamp(input.gap/(.45+.055*input.power),.012,.062):.508,
    start:Math.max(performance.now(),view.bend==null?0:view.bend+530)};
  ready();schedule();
}
function spin(x,y){
  const len=Math.max(1,Math.hypot(x,y));
  x/=len;y/=len;
  if(Math.hypot(x,y)<.1)x=y=0;
  options.spin={x,y};
  const style=document.documentElement.style;
  style.setProperty('--spin-x',(50+40*x)+'%');style.setProperty('--spin-y',(50-40*y)+'%');
  const horizontal=x<-.2?'左':x>.2?'右':'',vertical=y>.2?'高':y<-.2?'低':'';
  $('spinName').textContent=(horizontal||vertical?horizontal+vertical:'中')+'杆';
  schedule();
}
function choosePoint(e){
  const rect=$('pad').getBoundingClientRect();
  spin(((e.clientX-rect.left)/rect.width-.5)*2.5,(.5-(e.clientY-rect.top)/rect.height)*2.5);
}
function reset(){
  if(game.match||game.drill?.exam||busy())return;
  if(game.drill){command('retry');return;}
  clearAction();game.reset();spin(0,0);camera('free');ready();save(game);notify('已重新摆球');
  view.active.balls.forEach(({ball,orientation})=>ball.quaternion.copy(orientation));
}
function undo(){
  if(game.drill||game.match||pending.length)return;
  const rotations=game.history.at(-1)?.rotations;
  if(busy()||options.placing||!game.undo())return;
  if(rotations)view.active.balls.forEach(({ball},i)=>ball.quaternion.copy(rotations[i]));
  clearAction();camera('free');ready();schedule();save(game);notify('已撤销');
}
function command(action,config){
  if(action==='soundOn'){
    if(!sound)$('sound').click();
    return;
  }
  if(busy())return;
  const {match:m,drill:d}=game;
  if(action.startsWith('demo')){filmed(demonstration(game.bed.mode,+action.slice(4)));return;}
  if(action.startsWith('film')){
    filmed(action==='film'?game.report:m.log.find(e=>e.shot===+action.slice(4))?.report);return;
  }
  if(action==='hint'){
    if(!d?.solution||d.exam||d.done)return;
    const s=d.solution;d.hinted=true;game.angle=s.angle;
    power(s.power);spin(s.side,s.top);preference=true;
    ready();schedule();save(game);classicPower=s.power;notify(manualMode?'已瞄准 · 参考力度 '+s.power+'%，切换点按可按参考力度出杆':'助教已瞄准 · 按空格试打');return;
  }
  if(action.startsWith('bag')){
    m.call=+action.slice(3);ready();save(game);schedule();return;
  }
  if(action==='confirm'){concede(game);speak(verdict(game));archive(game);ready();schedule();club.open('details');return;}
  clearAction();clearTimeout(timer);$('toast').style.opacity=0;
  if(action==='begin')begin(game,config);
  else if(action==='nextFrame')begin(game,m,over(m)?null:m);
  else if(action==='free'){game.reset();game.match=null;game.drill=null;}
  else if(action==='exam')setup(game,0,true);
  else if(action.startsWith('drill'))setup(game,+action.slice(5));
  else if(action==='retry'&&d&&!d.exam)setup(game,d.index,false,[],d.attempt+1);
  else if(action==='next'&&d)setup(game,(d.index+1)%lessons.length,d.exam,d.results);
  else return;
  view.active.balls.forEach(({ball,orientation})=>ball.quaternion.copy(orientation));
  camera('free');spin(0,0);power(game.drill?36:pool(game)?82:65);ready();save(game);queueCPU();
  classicPower=options.power;
  if(game.drill)notify('助教 · '+task(game));
  if(game.match){
    if(sound)audio.enable();
    lastCall=performance.now();
    speak(opening(game.match));
    notify('裁判 · '+player(game.match)+'开球，'+handText(game));
  }
}
function paintHand(s){
  const bar=$('strokeBar');
  const cm=Math.max(0,(s?.gap??idleGap)-idleGap)*100;
  $('length').textContent=Math.round(cm)+' cm';
  bar.style.setProperty('--pos',Math.min(gate,s?.x??rest)*100+'%');
  bar.style.setProperty('--resist',Math.min(1,cm/18.4));
  bar.classList.toggle('active',!!s);
  $('actionNote').textContent=!s?'左拉试杆 · 右推过金线出杆':
    s.farthest>rest*.91?'向左拉杆':s.toward?'向右过线出杆 · 松手取消':cm>12?'长拉 · 向右送杆':cm>6?'中拉 · 向右送杆':'轻拉 · 向右送杆';
}
function vibrate(touch,ms){
  if(touch&&navigator.vibrate&&!reducedMotion.matches)navigator.vibrate(ms);
}
function toggleMethod(){
  if(locked()||view.fixed)return;
  manualMode=!manualMode;
  try{localStorage.setItem('cuecraft-stroke',manualMode?'manual':'click');}catch{}
  if(manualMode){
    classicPower=options.power;
    if(defaultStance())camera('cue');
  }else power(classicPower);
  ready();schedule();
}
function startStroke(e){
  if(!manualMode||e.button!==0||locked()||modal()||view.fixed||pointers.size)return;
  e.preventDefault();
  if(game.match&&needCall(game)&&game.match.call<0){club.open('call');return;}
  if(sound)audio.enable();
  announcer.stop();closePanels();
  if(defaultStance())camera('cue');
  const bar=$('strokeBar'),box=bar.getBoundingClientRect();
  bar.setPointerCapture(e.pointerId);
  const x=(e.clientX-box.left)/box.width;
  hand={id:e.pointerId,box,offset:Math.abs(x-rest)<.085?rest-x:0,
    touch:e.pointerType==='touch',level:0,stroke:new Stroke(e.timeStamp)};
  hand.stroke.move(x+hand.offset,e.timeStamp);
  ready();schedule();
}
function moveStroke(e){
  if(!hand||e.pointerId!==hand.id)return;
  const {stroke,box,offset,touch}=hand;
  const result=stroke.move((e.clientX-box.left)/box.width+offset,e.timeStamp);
  const level=Math.floor((rest-stroke.goal)*4);
  if(level>hand.level){hand.level=level;vibrate(touch,3+3*level);}
  if(result){
    hand=null;
    power(result.power);
    paintHand();
    shoot(false,{...result,touch});
  }
  schedule();
}
function cancelStroke(e){
  if(!hand||(e?.pointerId!=null&&hand.id!==e.pointerId))return;
  hand=null;ready();schedule();
}
function gesturePair(){
  const [p,q]=pointers.values();
  return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.hypot(p.x-q.x,p.y-q.y)};
}
function finishGesture(e){
  if(!pointers.has(e.pointerId))return;
  pointers.delete(e.pointerId);
  if(gesture?.kind==='place'){
    if(!gesture.saved&&view.mode!=='cue'&&e.type==='pointerup')notify('拖动白球可重新摆放');
    if(gesture.saved)save(game);
    options.placing=false;
  }
  gesture=null;
  if(!cinema.movie)ready();
  schedule();
}
function centerLook(wide=false){
  if(!view.fixed)return;
  view.center(wide);
  $('wide').setAttribute('aria-pressed',wide);
  schedule();
}
function listen(){
  listenForSound();
  $('method').onclick=toggleMethod;
  const bar=$('strokeBar');
  bar.onpointerdown=startStroke;bar.onpointermove=moveStroke;
  bar.onpointerup=e=>{moveStroke(e);cancelStroke(e);};
  bar.onpointercancel=bar.onlostpointercapture=cancelStroke;
  window.addEventListener('blur',cancelStroke);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelStroke();});
  $('map').onclick=e=>{
    if(view.fixed){lookAtMap(view,$('map'),e);ready();schedule();}
  };
  $('wide').onclick=()=>centerLook(!view.gaze.wide);
  $('straight').onclick=()=>centerLook();
  canvas.ondblclick=()=>centerLook();
  window.addEventListener('resize',()=>{view.resize();club.refresh();schedule();});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(hand||shot||cinema.movie&&!view.fixed)return;
    view.magnify(Math.exp(-e.deltaY*.0013),e.clientX,e.clientY);schedule();
  },{passive:false});
  canvas.onpointerdown=e=>{
    if(hand||(cinema.movie&&!view.fixed)||e.button!==0&&e.button!==2)return;
    if(busy()&&view.mode==='cue'&&!view.fixed)return;
    const x=e.clientX,y=e.clientY;
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x,y});
    if(pointers.size>1){
      if(gesture?.kind==='aim')game.angle=gesture.before;
      options.placing=false;gesture={kind:'pinch',...gesturePair()};return;
    }
    if(view.fixed){gesture={kind:'look',x,y};canvas.style.cursor='grabbing';return;}
    const p=view.world(x,y),r=game.bed.r;
    const kind=e.button===2||locked()?'rotate':view.mode==='cue'?'fine':
      canPlace()&&p&&Math.hypot(p.x-game.cue.x,p.z-game.cue.z)<Math.max(r*1.24,view.units*10)?'place':'aim';
    gesture={kind,x,y,before:game.angle};
    if(kind==='place'){options.placing=true;ready();schedule();}
    if(kind==='aim')aim(p);
    if(kind==='rotate')canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{
    if(hand||cinema.movie&&!view.fixed)return;
    const x=e.clientX,y=e.clientY;
    if(!pointers.has(e.pointerId)||!gesture){
      if(!locked()&&view.mode!=='cue'){
        const p=view.world(x,y);
        canvas.style.cursor=canPlace()&&p&&Math.hypot(p.x-game.cue.x,p.z-game.cue.z)<game.bed.r*1.3?'move':'crosshair';
      }
      return;
    }
    pointers.set(e.pointerId,{x,y});
    const dx=x-gesture.x,dy=y-gesture.y;
    switch(gesture.kind){
      case 'pinch':{
        if(pointers.size<2)return;
        const p=gesturePair();
        view.orbit(p.x-gesture.x,p.y-gesture.y);
        if(gesture.d>0)view.magnify(p.d/gesture.d,p.x,p.y);
        Object.assign(gesture,p);if(!cinema.movie)checkCamera();schedule();return;
      }
      case 'look':view.look(dx,dy);break;
      case 'rotate':view.orbit(dx,dy);checkCamera();break;
      case 'place':{
        const p=view.world(x,y);
        if(p&&allowedPlace(game,p.x,p.z)){
          if(!gesture.saved){game.save();gesture.saved=true;}
          game.cue.x=p.x;game.cue.z=p.z;
        }break;
      }
      case 'aim':aim(view.world(x,y));break;
      case 'fine':game.angle+=dx*(Math.abs(dx)<3?.00038:.00165)/view.zoom;break;
    }
    gesture.x=x;gesture.y=y;schedule();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finishGesture;
  $('spin').onclick=$('camera').onclick=e=>{
    const button=e.currentTarget,p=$(button.id+'Panel'),open=p.hidden;
    closePanels();p.hidden=!open;button.setAttribute('aria-expanded',open);
  };
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('aside,#spin,#camera'))closePanels();
  });
  document.querySelectorAll('[data-view]').forEach(el=>el.onclick=()=>camera(el.dataset.view));
  $('pad').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);choosePoint(e);};
  $('pad').onpointermove=e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))choosePoint(e);};
  $('center').onclick=()=>spin(0,0);
  $('power').oninput=()=>{
    options.power=Number($('power').value);
    $('power').style.setProperty('--value',options.power+'%');
    $('percent').textContent=options.power+'%';schedule();
  };
  $('stance').onclick=()=>camera(view.mode==='cue'?'free':'cue');
  $('auto').onclick=()=>{
    auto=!auto;
    try{localStorage.setItem('cuecraft-auto',auto?'on':'off');}catch{}
    checkCamera();
  };
  $('watch').onclick=()=>filmed(game.report);
  $('shoot').onclick=()=>shoot();
  $('undo').onclick=undo;
  $('reset').onclick=reset;
  for(const mode of Object.keys(games))$(mode).onclick=()=>change(mode);
  $('assist').onclick=()=>{
    preference=!preference;ready();schedule();
  };
  $('help').onclick=()=>{
    $('stats').textContent=(game===games.eight?'中式八球':'斯诺克')+'　·　已击 '+game.shots+' 杆';
    $('instructions').showModal();
  };
  $('dismiss').onclick=()=>$('instructions').close();
  $('instructions').onclick=e=>{
    const box=$('instructions').getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)$('instructions').close();
  };
  $('fullscreen').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
    catch{notify('当前浏览器不支持全屏');}
  };
  document.onfullscreenchange=()=>{
    icon('fullscreen',document.fullscreenElement?'contract':'expand');
    $('fullscreen').title=document.fullscreenElement?'退出全屏 (F)':'全屏 (F)';
  };
  for(const id of ['instructions','club'])$(id).addEventListener('close',queueCPU);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||modal())return;
    if(cinema.movie){
      if(e.key==='Escape')cinema.close();
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('pause').click();}
      return;
    }
    if(hand){if(e.key==='Escape')cancelStroke();return;}
    if(e.key==='Escape'){closePanels();camera('free');return;}
    if(e.code==='Space'){e.preventDefault();if(!e.repeat&&!manualMode)shoot();return;}
    if(view.fixed&&e.code.startsWith('Arrow')){
      e.preventDefault();
      view.look(({ArrowLeft:25,ArrowRight:-25})[e.code]||0,({ArrowUp:22,ArrowDown:-22})[e.code]||0);
      schedule();return;
    }
    if(e.target===$('power')&&e.code.startsWith('Arrow'))return;
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
      e.preventDefault();if(!locked()){game.angle+=(e.code==='ArrowRight'?1:-1)*(e.shiftKey?.00032:.0016);schedule();}
      return;
    }
    if(e.repeat)return;
    const action={KeyM:'method',KeyB:'watch',KeyV:'stance',KeyF:'fullscreen',KeyH:'help',KeyZ:'undo',KeyG:'assist',KeyR:'reset',KeyA:'analysis'}[e.code];
    if(action&&!$(action).hidden)$(action).click();
    if(e.code==='KeyC')camera({free:'top',top:'cue',cue:'free'}[view.mode]);
  });
}
try{
  club=new Club(()=>game,command,announcer);
  view=new View(canvas);cinema=new Cinema(view,schedule,effect,restore);change(lastTable());listen();
}catch(error){
  loadingScreen?.remove();
  $('error').hidden=false;
  $('error').textContent='无法启动 3D 场景，请用支持 WebGL 2 的 Chrome 或 Edge 打开。'+error.message;
  console.error(error);
}
