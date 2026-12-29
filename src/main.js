import {choices,drawZone,offerDecision,pendingDecision,positionAt,decide,prompt,placementHint,zone} from './placement.js';
import {Tips} from './grip.js';
import {editBoard} from './board-dialog.js';
import {pattern,layout,beginSolo,retryShot,soloReport,soloLine,previewShot} from './solo.js';
import {savedBoard,saveBoard} from './club.js';
import {drawMap,lookAtMap} from './overview.js';
import {Stroke,rest,gate,idleGap,tipGap,backswing} from './stroke.js';
import {Cinema} from './cinema.js';
import {demonstration} from './replay.js';
import {Announcer,opening,verdict,feedback} from './referee.js';
import {callFor} from './voicepack.js';
import {cueId} from './cues.js';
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
const options={power:65,spin:{x:0,y:0},assist:false,placing:false,stroke:0};
let view,game,club,sound=true,shot=null,elapsed=0,last=0,queued=false,timer,gesture;
let pending=[],computerTimer,automatic=false,manual={power:65,x:0,y:0},botShot=null;
let arranging=false,idleFrame;
let hand=null,preference=false,cinema,auto=true,tipState;
try{tipState=JSON.parse(localStorage.getItem('cuecraft-tips'));}catch{}
const tips=new Tips(tipState);
function saveTips(){try{localStorage.setItem('cuecraft-tips',JSON.stringify(tips.levels));}catch{}}
try{auto=localStorage.getItem('cuecraft-auto')!=='off';}catch{}
const announcer=new Announcer(()=>{
  const hint=$('voiceHint');
  if(hint)hint.textContent='当前环境无法播放中文报分，请检查设备中文语音或在系统浏览器打开。';
  else $('sound').title='中文语音不可用，已保留文字提示';
});
function speak(text,event){if(sound)announcer.call(game.match?'ref':'coach',callFor(game,event),text);}
function effect(type,normal,x,tangent,z,time){
  if(sound)audio.play(type,normal,x,tangent,z,cinema.movie?0:time,pool(game),view.listener(x,z));
}
function filmed(r){
  if(!r?.start||r.mode!==game.bed.mode||busy()||(game.drill?.exam&&!game.drill.done))return;
  clearTimeout(computerTimer);announcer.stop();closePanels();
  if(sound)audio.enable();
  cinema.open(r);
}
function restore(lesson){
  if(lesson!=null)command('drill'+lesson);
  else{checkCamera();ready();queueCPU();schedule();}
}
const pointers=new Map();
const busy=()=>!!tips.job||!!hand||!!cinema?.movie||!!shot||!!game?.moving||pending.length>0;
const unavailable=()=>arranging||!!view.scanning||!!view.entry||!!view.detail||busy()||options.placing||cpu(game)||game.match?.winner!=null||game.drill?.done;
const locked=()=>!!view.walk||unavailable();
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
function showPlacement(){
  if(cpu(game)||busy()||!game||!zone(game)&&!game.match?.freeBall&&!game.match?.playAgain)return;
  arranging=true;options.placing=true;closePanels();pointers.clear();gesture=null;
  view.preset('top');checkCamera();
  $('placeTitle').textContent=prompt(game);
  $('placeHint').textContent=placementHint(game);
  const buttons=$('placeActions');buttons.replaceChildren();
  for(const [key,title] of choices(game)){
    const b=document.createElement('button');b.textContent=title;
    b.onclick=()=>{
      if(!decide(game,key)){save(game);showPlacement();return;}
      arranging=options.placing=false;save(game);view.insets=null;
      if(key==='opponent')notify('裁判提醒 · 再次开球散球不足将判负');
      if(view.playerLed&&!cpu(game))view.walkAround();
      checkCamera();ready();queueCPU();schedule();
    };
    buttons.append(b);
  }
  ready();schedule();
}
function putWhite(x,y){
  if(!zone(game))return;
  const ok=positionAt(game,view,x,y);
  $('placeHint').textContent=ok?'可继续移动，确认后再瞄准':'位置无效，保留上次合法落点';
  schedule();
}
function ready(){
  const m=game.match,d=game.drill;
  const free=!m&&!d;
  document.body.classList.toggle('arranging',arranging);
  $('placeMap').hidden=$('placeCard').hidden=!arranging;
  $('placeAgain').hidden=arranging||!zone(game)||cpu(game)||!!busy()||!!view.detail||view.mode==='cue';
  document.body.classList.toggle('immersive',!!view.immersive);
  document.body.classList.toggle('scanning',!!view.scanning);
  document.body.classList.toggle('aimTools',!!view.showTools);
  document.body.classList.toggle('sighting',!!gesture?.moved&&view.mode==='cue');
  $('aimTools').textContent=view.showTools?'收起':'菜单';
  $('aimTools').setAttribute('aria-expanded',!!view.showTools);
  $('immerse').disabled=$('inspect').disabled=!!locked();
  document.body.classList.toggle('inspecting',!!view.detail);
  $('detailBar').hidden=!view.detail;
  if(view.detail)$('detailName').textContent=label(game,view.detail.index);
  document.body.classList.add('manual');
  document.body.classList.toggle('walking',!!(view.walk||view.entry));
  document.body.classList.toggle('chalking',!!tips.job);
  $('meet').hidden=!view.walk||!!view.visit||unavailable()||!!view.walk.defer;
  $('studyShot').hidden=$('meet').hidden||!game.report?.start||!!game.drill?.exam;
  $('conversation').hidden=!view.visit;
  if(view.visit){
    $('who').textContent=view.visit.bar?'吧台':'球手';
    $('line').textContent=view.visit.text;
    $('swapPerson').hidden=!view.real;
    $('swapPerson').textContent=view.visit.bar?'看球手':'去吧台';
    $('lastShot').hidden=!game.report;
    $('placeAgain').hidden=true;
  }
  $('walkBar').hidden=!view.walk||!!tips.job||!!view.visit;
  $('walkInfo').hidden=!view.walk||busy()||!!view.visit;
  if(view.walk){
    const table=pool(game)?'中式八球':'斯诺克';
    $('walkScore').textContent=m?player(m)+' · '+targetName(game)+'　'+m.score.join(' ∶ '):table+'　'+game.shots+' 杆 · 已进 '+game.potted+' 球';
    $('walkEyes').textContent=view.walk.nextView;
    $('walkLow').disabled=$('walkChalk').disabled=busy()||cpu(game);
    $('walkChalk').textContent='擦粉 '+Math.round(tips.at(view.cueIndex)*100)+'%';
    $('walkChalk').classList.toggle('dry',tips.at(view.cueIndex)<.45);
    $('walkNote').textContent=game.moving?'观察走位 · 等球停稳再出杆':view.walk.selected&&view.walk.moving?'正在走位 · 轻点台面停下':'左右拖动绕台 · 站位决定方向 · 点台面走位';
  }
  $('walk').disabled=$('chalk').disabled=!!locked();
  const level=tips.at(view.cueIndex);
  $('chalk').textContent='擦巧粉 '+Math.round(level*100)+'%';
  $('chalk').classList.toggle('dry',level<.45);
  if(!hand)$('runner').closest('.powerBox').style.translate='';
  $('runner').setAttribute('aria-disabled',!!locked()&&!hand);
  if(!hand&&!shot){
    options.stroke=cpu(game)?0:idleGap-tipGap(options.power);
    paintHand();
  }
  $('watch').hidden=!game.report?.start||busy()||!!(game.drill?.exam&&!game.drill.done);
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
  $('undo').disabled=!free||!game.history.length||busy()||options.placing||pending.length;
  $('reset').disabled=!!m||d?.exam||busy();
  $('reset').querySelector('span').textContent=d?'重练':'重摆';
  $('reset').title=m?'比赛中不可重摆':d?.exam?'测评中不可重摆':'重新摆球 (R)';
  options.waiting=!!d?.done||m?.winner!=null;
  options.assist=d?.solo?d.coaching:preference&&!restricted()&&!cpu(game);
  $('assist').disabled=!!restricted()||cpu(game);
  $('assist').setAttribute('aria-pressed',!!options.assist);
  $('camera').disabled=!!hand;
  $('spin').disabled=locked();
  $('clubBar').inert=busy();
  $('analysis').disabled=busy();$('help').disabled=busy();
  canvas.style.cursor=observing||locked()?'grab':'crosshair';
  club.refresh();
}
function power(v){options.power=v;}
function queueCPU(){
  clearTimeout(computerTimer);
  if(!cpu(game)||busy()||modal())return;
  computerTimer=setTimeout(()=>{
    if(!cpu(game)||busy()||modal())return;
    if(announcer.current&&performance.now()-lastCall<5200){queueCPU();return;}
    if(botShot){shoot(true);return;}
    if(view.mode==='cue'||view.walk)camera('free');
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
  const fromBot=automatic;
  restoreControls();
  const {match:m,drill:d,report:r}=game;
  if(m){
    const result=adjudicate(game);
    returnBalls(m.returns);
    speak(verdict(game,result),result);
    notify('裁判 · '+player(m,result.turn)+' '+result.summary+(m.winner==null?'　'+player(m)+'击球 · '+targetName(game):''));
    archive(game);
  }else if(d?.solo){
    soloReport(game);
    if(r.pots.some(e=>!e.i))returnBalls([0]);
    notify('教练 · '+d.info);speak(feedback(game));save(game);
  }else if(d){
    const result=assess(game);
    if(result)archive(game);else save(game);
    notify('助教 · '+d.info);speak(feedback(game));
  }else{
    speak(feedback(game));
    const count=r.pots.filter(e=>e.i).length;
    if(r.pots.some(e=>!e.i)){returnBalls([0]);notify('助教 · 白球落袋，请重新摆放母球');}
    else if(game.potted===game.balls.length-1)notify('已清台 · 共 '+game.shots+' 杆');
    else if(count)notify('本杆入袋 '+count+' 颗 · 已进 '+game.potted+' 颗');
    save(game);
  }
  if(view.walk&&(cpu(game)||m?.winner!=null||d?.done)){view.preset('free');checkCamera();}
  if(fromBot&&view.playerLed&&!cpu(game)&&m?.winner==null)view.walkAround();
  if(offerDecision(game))save(game);
  if(!pending.length)afterReturn();
  else ready();
}
function afterReturn(){
  options.returning=null;
  if(pendingDecision(game)){showPlacement();return;}
  ready();queueCPU();
  if(game.match?.winner!=null)club.open('details');
  if(game.drill?.exam&&game.drill.results.length===8)club.open('card');
}
function schedule(){
  if(!queued){queued=true;requestAnimationFrame(render);}
}
function render(now){
  queued=false;
  if(cinema.movie){
    cinema.draw(now);audio.rolling(sound&&cinema.movie.playing?cinema.movie.game:null,view);return;
  }
  let dt=last?Math.min(.1,(now-last)/1000):0;
  last=now;
  if(tips.needsChalk(view.cueIndex)&&!view.visit&&!unavailable()&&!modal()&&!view.walk?.moving&&!view.walk?.defer&&!pointers.size)chalk();
  if(tips.advance(now)){saveTips();ready();notify('已擦巧粉 · 偏杆抓力恢复');}
  options.chalking=tips.job;options.coating=tips.at(view.cueIndex);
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
    options.stroke=backswing(options.power,t,shot.input,shot.duration);
    if(t>=shot.duration){
      const input=shot.input;
      shot=null;options.stroke=0;
      if(view.mode==='cue')view.lock(options.spin,now);
      if(input){
        const contact=tips.apply(game,view.cueIndex,options.power,options.spin);saveTips();
        if(contact?.miscue)notify('呲杆 · 旋转减弱，下一杆前请擦巧粉');
      }else game.strike(options.power,options.spin.x,options.spin.y);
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
  audio.rolling(sound?game:null,view);
  const entering=!!view.entry,walking=!!view.walk?.moving;
  if(arranging)view.insets={top:20,bottom:Math.min(126,innerHeight*.3)};
  view.draw(options);
  if(arranging){
    const overlay=$('placeMap'),scale=Math.min(2,devicePixelRatio||1);
    overlay.width=Math.round(innerWidth*scale);overlay.height=Math.round(innerHeight*scale);
    const ctx=overlay.getContext('2d');ctx.scale(scale,scale);drawZone(ctx,view,game);
  }
  if(entering&&!view.entry||walking&&!view.walk?.moving)ready();
  if(loadingScreen){loadingScreen.remove();loadingScreen=null;}
  $('miniTable').hidden=!view.fixed||!view.gaze.wide;
  if(!$('miniTable').hidden)drawMap($('map'),game);
  if(busy()||view.bend!=null||view.rise||view.walk?.moving)schedule();
  else if(!document.hidden&&!modal()&&(view.walk||view.station?.profile||view.real&&view.mode!=='top')){
    clearTimeout(idleFrame);
    idleFrame=setTimeout(schedule,view.visit?30:view.walk||view.station?.profile?54:120);
  }
}
function closePanels(){
  for(const n of ['spin','camera']){$(n+'Panel').hidden=true;$(n).setAttribute('aria-expanded','false');}
}
function camera(mode){
  if(hand)return;
  if(mode==='cue'&&busy()){notify('球停稳后可沿杆瞄准');return;}
  if(view.fixed){pointers.clear();gesture=null;}
  if(mode==='cue')view.lower(view.now(),!reducedMotion.matches);
  else view.preset(mode);
  checkCamera();closePanels();ready();schedule();
}
function checkCamera(){
  $('roomSwitch').textContent=view.real?'切到经典球房':'切到江景球房';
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
  const switching=!!game;
  game=games[mode];game.sound=effect;
  for(const k of Object.keys(games))$(k).setAttribute('aria-pressed',k===mode);
  selected(mode);view.load(game);camera('free');
  if(pendingDecision(game))showPlacement();
  else if(switching&&!game.drill&&!cpu(game)&&game.match?.winner==null)walk();
  power(game.drill?36:game.match&&pool(game)&&!game.shots?82:65);spin(0,0);ready();queueCPU();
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
  if(modal()||busy()||(!bot&&(!input||locked())))return;
  if(game.match&&needCall(game)&&game.match.call<0){club.open('call');return;}
  if(sound)audio.enable();
  gesture=null;pointers.clear();
  announcer.stop();closePanels();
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
  if(action==='autoChalk'){tips.automatic=config;schedule();return;}
  if(action==='cueChange'){
    view.cueIndex=cueId(config);
    ready();schedule();return;
  }
  if(action==='soundOn'){
    if(!sound)$('sound').click();
    return;
  }
  if(busy())return;
  const {match:m,drill:d}=game;
  if(['editBoard','loadBoard','saveDraft','importBoard'].includes(action)||action.startsWith('pattern')){
    if((m&&m.winner==null)||(d?.exam&&!d.done))return;
    if(action==='editBoard'||action==='loadBoard'||action==='importBoard'){
      editBoard(game,action==='loadBoard'?savedBoard(game):layout(game),draft=>command('saveDraft',draft),action==='importBoard');return;
    }
  }
  if(d?.solo){
    if(action==='showShot'){if(d.solution)filmed(previewShot(game));return;}
    if(action==='toggleGuide'){d.coaching=!d.coaching;ready();save(game);schedule();return;}
  }
  if(action.startsWith('demo')){filmed(demonstration(game.bed.mode,+action.slice(4),game));return;}
  if(action.startsWith('film')){
    filmed(action==='film'?game.report:m.log.find(e=>e.shot===+action.slice(4))?.report);return;
  }
  if(action==='hint'){
    if(!d?.solution||d.exam||d.done)return;
    if(d.solo)d.coaching=true;
    const s=d.solution;d.hinted=true;game.angle=s.angle;
    if(view.station){view.stand();view.walk.target(game,s.angle);}
    power(s.power);spin(s.side,s.top);preference=true;
    ready();schedule();save(game);notify((view.walk?'正走向参考站位':'已瞄准')+' · 参考力度 '+s.power+'%，请自行运杆');return;
  }
  if(action.startsWith('bag')){
    m.call=+action.slice(3);ready();save(game);schedule();return;
  }
  if(action==='confirm'){concede(game);speak(verdict(game));archive(game);ready();schedule();club.open('details');return;}
  clearAction();clearTimeout(timer);$('toast').style.opacity=0;
  const prior=game.report;
  if(action==='saveDraft'){
    if(!beginSolo(game,config))return;
    saveBoard(game,config);
  }else if(action.startsWith('pattern')){
    const i=+action.slice(7);beginSolo(game,pattern(game,i),i);
  }else if(action==='retry'&&d?.solo)beginSolo(game,d.initial,d.index);
  else if(action==='againShot'&&d?.solo){if(!retryShot(game))return;}
  else if(action==='begin')begin(game,config);
  else if(action==='nextFrame')begin(game,m,over(m)?null:m);
  else if(action==='free'){game.reset();game.match=null;game.drill=null;}
  else if(action==='exam')setup(game,0,true);
  else if(action.startsWith('drill'))setup(game,+action.slice(5));
  else if(action==='retry'&&d&&!d.exam)setup(game,d.index,false,[],d.attempt+1);
  else if(action==='next'&&d)setup(game,(d.index+1)%lessons.length,d.exam,d.results);
  else return;
  view.active.balls.forEach(({ball,orientation})=>ball.quaternion.copy(orientation));
  if(action==='begin'||action==='nextFrame')preference=!!game.match.guide;
  if(action==='free'||action.startsWith('drill'))preference=false;
  camera(game.drill?.solo?'top':'free');
  if(['begin','nextFrame'].includes(action))view.playerLed=true;
  if(['free','begin','nextFrame'].includes(action)&&!cpu(game))walk();
  if(action==='againShot'&&prior){spin(prior.side,prior.top);power(prior.power);}
  else{spin(0,0);power(game.drill?36:pool(game)?82:65);}
  ready();save(game);queueCPU();
  if(game.drill)notify('助教 · '+(game.drill.solo?soloLine(game):task(game)));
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
function chalk(){
  if((view.walk?busy()||cpu(game):locked())||view.fixed||pointers.size)return;
  view.walk?.stop();
  if(sound)audio.enable();
  closePanels();tips.start(view.cueIndex,performance.now());effect('chalk',1.8,0,0,0,0);ready();notify('轻擦皮头 · 正在上粉');schedule();
}
function walk(){
  if(locked()||view.fixed)return;
  view.playerLed=true;
  if(view.station)view.stand(view.now(),!reducedMotion.matches);else view.walkAround();
  closePanels();checkCamera();ready();schedule();
}
function startStroke(e){
  if(e.button!==0||locked()||modal()||view.fixed||pointers.size)return;
  e.preventDefault();
  if(game.match&&needCall(game)&&game.match.call<0){club.open('call');return;}
  if(sound)audio.enable();
  announcer.stop();closePanels();
  const bar=$('strokeBar'),box=bar.getBoundingClientRect();
  if(defaultStance()||view.showTools){
    // Keep the slider under the finger while automatic lowering changes
    // the layout. Leave it in its new position once the stroke ends.
    if(defaultStance())camera('cue');
    else{view.showTools=false;ready();}
    const next=bar.getBoundingClientRect();
    const powerBox=bar.closest('.powerBox');
    const scale=powerBox.getBoundingClientRect().width/powerBox.offsetWidth;
    powerBox.style.translate=((box.left-next.left)/scale)+'px '+((box.top-next.top)/scale)+'px';
  }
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
  if(gesture?.kind==='walk'){
    view.stopWalk();
    if(!gesture.stopping&&!gesture.moved&&e.type==='pointerup'&&Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY)<5)
      view.sight(e.clientX,e.clientY);
  }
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
  if(view.scanning){gesture=null;pointers.clear();view.finishScan();ready();schedule();return;}
  if(!view.fixed)return;
  view.center(wide);
  $('wide').setAttribute('aria-pressed',wide);
  schedule();
}
function inspect(step){
  if(hand||cinema.movie||(!view.detail&&locked()))return;
  if(step===null)view.detail=null;
  else view.inspectBall(step);
  gesture=null;pointers.clear();closePanels();ready();schedule();
}
function listen(){
  $('inspect').onclick=()=>inspect(0);
  $('exitDetail').onclick=()=>inspect(null);
  $('nextBall').onclick=()=>inspect(1);
  $('prevBall').onclick=()=>inspect(-1);
  $('immerse').onclick=$('restoreHud').onclick=()=>{
    if(hand||cinema.movie)return;
    if(view.immersive)view.immersive=false;
    else{
      if(locked())return;
      view.immerse(!reducedMotion.matches);
    }
    checkCamera();closePanels();ready();schedule();
  };
  $('roomSwitch').onclick=()=>{
    view.setRoom(!view.real,!busy()&&!options.placing);
    try{localStorage.setItem('cuecraft-room',view.real?'loft':'club');}catch{}
    checkCamera();closePanels();ready();schedule();
  };
  listenForSound();
  $('placeAgain').onclick=showPlacement;
  $('walkChalk').onclick=$('chalk').onclick=chalk;
  $('walk').onclick=walk;
  $('walkLow').onclick=()=>camera('cue');
  $('walkEyes').onclick=()=>{if(view.walk){view.walk.cycle();ready();schedule();}};
  for(const [id,action] of Object.entries({meet:'open',greet:'greet',tip:'tip',swapPerson:'swap',lastShot:'last',leaveChat:'back'})){
    $(id).onclick=()=>{
      if(!view.walk||busy()||pointers.size||view.rise)return;
      stepKey=stepPointer=null;
      view.interact(action);ready();schedule();
    };
  }
  $('walkBack').onclick=()=>{view.playerLed=false;camera('free');};
  let stepKey=null,stepPointer=null;
  function releaseStep(){
    stepKey=stepPointer=null;
    view.stopWalk();ready();schedule();
  }
  for(const [id,dir] of [['walkLeft',1],['walkRight',-1]]){
    const b=$(id);
    b.onpointerdown=e=>{
      if(e.button!==0||!view.walk||stepPointer!=null)return;
      b.setPointerCapture(e.pointerId);stepPointer=e.pointerId;
      view.holdStep(dir);ready();schedule();
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      if(e.pointerId===stepPointer)releaseStep();
    };
    b.onclick=e=>{if(e.detail===0&&view.walk){view.holdStep(dir);releaseStep();}};
  }
  document.addEventListener('keyup',e=>{if(e.code===stepKey)releaseStep();});
  $('scan').onclick=()=>{if(!locked()){closePanels();view.startScan();ready();schedule();}};
  $('scanBack').onclick=()=>centerLook();
  $('aimTools').onclick=()=>{closePanels();view.showTools=!view.showTools;ready();};
  const bar=$('strokeBar');
  bar.onpointerdown=startStroke;bar.onpointermove=moveStroke;
  bar.onpointerup=e=>{moveStroke(e);cancelStroke(e);};
  bar.onpointercancel=bar.onlostpointercapture=cancelStroke;
  function cancelInput(){
    cancelStroke();pointers.clear();gesture=null;options.placing=arranging;
    releaseStep();
  }
  window.addEventListener('blur',cancelInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput();});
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
    if(view.visit||arranging||hand||view.entry||tips.job||shot||cinema.movie&&!view.fixed)return;
    view.magnify(Math.exp(-e.deltaY*.0013),e.clientX,e.clientY);schedule();
  },{passive:false});
  canvas.onpointerdown=e=>{
    if(view.visit){view.lookHere(e.clientX,e.clientY);schedule();return;}
    if(hand||tips.job||view.entry||(cinema.movie&&!view.fixed)||e.button!==0&&e.button!==2)return;
    if(busy()&&view.mode==='cue'&&!view.fixed)return;
    const x=e.clientX,y=e.clientY;
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x,y});
    if(arranging){gesture={kind:'hand',x,y};putWhite(x,y);return;}
    if(pointers.size>1){
      if(gesture?.kind==='aim')game.angle=gesture.before;
      if(view.walk)view.stopWalk();
      options.placing=false;gesture={kind:'pinch',...gesturePair()};return;
    }
    if(view.walk){
      const stopping=!!(view.walk.selected&&view.walk.moving);
      view.stopWalk();gesture={kind:'walk',stopping,x,y,startX:x,startY:y};return;
    }
    if(view.mode==='cue'&&!view.detail&&!view.fixed&&(view.scanning||e.button===2)){
      view.startScan();gesture={kind:'scan',x,y};ready();return;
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
    if(view.visit){if(e.buttons){view.lookHere(e.clientX,e.clientY);schedule();}return;}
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
        if(view.mode!=='cue'||Math.hypot(p.x-gesture.x,p.y-gesture.y)>1+.6*Math.abs(p.d-gesture.d))
          view.orbit(p.x-gesture.x,p.y-gesture.y);
        if(view.mode==='cue'&&!gesture.moved){gesture.moved=true;ready();}
        if(gesture.d>0)view.magnify(p.d/gesture.d,p.x,p.y);
        Object.assign(gesture,p);if(!cinema.movie)checkCamera();schedule();return;
      }
      case 'hand':putWhite(x,y);break;
      case 'walk':
        if(!gesture.moved&&Math.hypot(dx,dy)<5)return;
        gesture.moved=true;view.orbit(dx,dy);break;
      case 'scan':
      case 'look':
        if(!gesture.moved){gesture.moved=true;ready();}
        view.look(dx,dy);break;
      case 'rotate':view.orbit(dx,dy);checkCamera();break;
      case 'place':{
        const p=view.world(x,y);
        if(p&&allowedPlace(game,p.x,p.z)){
          if(!gesture.saved){game.save();gesture.saved=true;}
          game.cue.x=p.x;game.cue.z=p.z;
        }break;
      }
      case 'aim':aim(view.world(x,y));break;
      case 'fine':
        if(!gesture.moved){
          if(Math.hypot(dx,dy)<(e.pointerType==='mouse'?2:5))return;
          gesture.moved=true;view.showTools=false;
          if(Math.abs(dy)>Math.abs(dx)*1.2){
            gesture.kind='scan';view.look(dx,dy);ready();break;
          }
          ready();
        }
        view.aimAngle(game.angle+dx*(Math.abs(dx)<3?.00038:.00165)/view.zoom);break;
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
  $('stance').onclick=()=>view.station&&!busy()?walk():camera(view.mode==='cue'?'free':'cue');
  $('auto').onclick=()=>{
    auto=!auto;
    try{localStorage.setItem('cuecraft-auto',auto?'on':'off');}catch{}
    checkCamera();
  };
  $('studyShot').onclick=$('watch').onclick=()=>filmed(game.report);
  $('undo').onclick=undo;
  $('reset').onclick=reset;
  for(const mode of Object.keys(games))$(mode).onclick=()=>change(mode);
  $('assist').onclick=()=>{
    if(game.drill?.solo){command('toggleGuide');return;}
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
  for(const id of ['instructions','club'])$(id).addEventListener('close',()=>{queueCPU();schedule();});
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||modal()||arranging)return;
    if(cinema.movie){
      if(e.key==='Escape')cinema.close();
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('pause').click();}
      return;
    }
    if(hand){if(e.key==='Escape')cancelStroke();return;}
    if(tips.job||view.entry&&e.key!=='Escape')return;
    if(view.walk){
      if(view.visit){
        if(e.key==='Escape'||e.code==='KeyE'&&!e.repeat)$('leaveChat').click();
        return;
      }
      if(e.code==='KeyB'&&!e.repeat&&!$('studyShot').hidden)$('studyShot').click();
      else if(e.code==='KeyE'&&!e.repeat&&!$('meet').hidden)$('meet').click();
      else if(e.code==='KeyW'||e.key==='Escape')$('walkBack').click();
      else if(e.code==='KeyV')camera('cue');
      else if(e.code==='KeyQ'&&!e.repeat)chalk();
      else if(e.code==='KeyC'&&!e.repeat)$('walkEyes').click();
      else if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
        e.preventDefault();
        if(!e.repeat){stepKey=e.code;view.holdStep(['ArrowLeft','KeyA'].includes(e.code)?1:-1);ready();schedule();}
      }
      return;
    }
    if(view.detail){
      if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
      if(e.key==='Escape'||(e.code==='KeyJ'&&!e.repeat))inspect(null);
      if(e.code==='ArrowLeft'||e.code==='ArrowRight')inspect(e.code==='ArrowRight'?1:-1);
      if(e.code==='KeyF'&&!e.repeat)$('fullscreen').click();
      return;
    }
    if(view.scanning&&e.key==='Escape'){centerLook();return;}
    if(e.code==='KeyJ'&&!e.repeat){inspect(0);return;}
    if(e.key==='Escape'){closePanels();camera('free');return;}
    if(e.code==='KeyI'&&!e.repeat){$('restoreHud').click();return;}
    if(e.code==='Space'){e.preventDefault();return;}
    if(e.code==='KeyW'&&!e.repeat){walk();return;}
    if((view.fixed||view.scanning||view.mode==='cue'&&['ArrowUp','ArrowDown'].includes(e.code))&&e.code.startsWith('Arrow')){
      if(!view.fixed&&!view.scanning){view.startScan();ready();}
      e.preventDefault();
      view.look(({ArrowLeft:25,ArrowRight:-25})[e.code]||0,({ArrowUp:22,ArrowDown:-22})[e.code]||0);
      schedule();return;
    }
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
      e.preventDefault();if(!locked()){view.aimAngle(game.angle+(e.code==='ArrowRight'?1:-1)*(e.shiftKey?.00032:.0016));schedule();}
      return;
    }
    if(e.repeat)return;
    const action={KeyQ:'chalk',KeyB:'watch',KeyV:'stance',KeyF:'fullscreen',KeyH:'help',KeyZ:'undo',KeyG:'assist',KeyR:'reset',KeyA:'analysis'}[e.code];
    if(action&&!$(action).hidden)$(action).click();
    if(e.code==='KeyC')camera({free:'top',top:'cue',cue:'free'}[view.mode]);
  });
}
try{
  club=new Club(()=>game,command,announcer);
  view=new View(canvas);view.cueIndex=club.cueIndex;tips.automatic=club.autoChalk;
  cinema=new Cinema(view,schedule,effect,restore);change(lastTable());listen();
  try{
    const room=localStorage.getItem('cuecraft-room');
    if(room!=='club'){view.setRoom(true,room==='loft'&&!arranging);checkCamera();}
  }catch{}
  view.playerLed=true;
  if(!game.drill&&!cpu(game)&&game.match?.winner==null)walk();
}catch(error){
  loadingScreen?.remove();
  $('error').hidden=false;
  $('error').textContent='无法启动 3D 场景，请用支持 WebGL 2 的 Chrome 或 Edge 打开。'+error.message;
  console.error(error);
}
