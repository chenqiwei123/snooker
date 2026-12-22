import {Practice,step,clamp} from './game.js';
import {View} from './view.js';
import * as audio from './audio.js';
import {pool,begin,adjudicate,allowedPlace,over,concede,cpu,player,needCall,label,targetName} from './rules.js';
import {Club,load,save,archive,handText,lastTable,selected} from './club.js';
import {plan} from './coach.js';
import {setup,assess,lessons,task} from './drills.js';
const $=id=>document.getElementById(id), canvas=$('scene');
const games={snooker:new Practice('snooker'),eight:new Practice('eight')};
const options={power:65,spin:{x:0,y:0},assist:true,placing:false,stroke:0};
let view,game,club,sound=true,shot=null,elapsed=0,last=0,queued=false,timer,gesture;
let pending=[],computerTimer,automatic=false,manual={power:65,x:0,y:0},botShot=null;
let preference=true;
const pointers=new Map();
const busy=()=>!!shot||!!game?.moving||pending.length>0;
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
function ready(){
  const m=game.match,d=game.drill;
  const free=!m&&!d;
  $('shoot').disabled=locked();
  $('shoot').querySelector('span').textContent=pending.length?'复位中':busy()?'击球中':cpu(game)?'电脑':d?.done||m?.winner!=null?'已结束':'击球';
  $('undo').disabled=!free||!game.history.length||!!shot||options.placing||pending.length;
  $('reset').disabled=!!m||d?.exam||busy();
  $('reset').querySelector('span').textContent=d?'重练':'重摆';
  $('reset').title=m?'比赛中不可重摆':d?.exam?'测评中不可重摆':'重新摆球 (R)';
  options.waiting=!!d?.done||m?.winner!=null;
  options.assist=preference&&!restricted()&&!cpu(game);
  $('assist').disabled=!!restricted()||cpu(game);
  $('assist').setAttribute('aria-pressed',!!options.assist);
  $('spin').disabled=locked();
  $('power').disabled=locked();
  $('clubBar').inert=busy();
  $('analysis').disabled=busy();$('help').disabled=busy();
  canvas.style.cursor=locked()?'grab':'crosshair';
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
    if(botShot){shoot(true);return;}
    botShot=plan(game);
    automatic=true;manual={power:options.power,...options.spin};
    game.angle=botShot.angle;game.match.call=needCall(game)?botShot.p:-1;
    power(botShot.power);spin(botShot.side,botShot.top);ready();schedule();
    queueCPU();
  },botShot?780:1100);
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
function settled(){
  restoreControls();
  const {match:m,drill:d,report:r}=game;
  if(m){
    const result=adjudicate(game);
    returnBalls(m.returns);
    notify('裁判 · '+player(m,result.turn)+' '+result.summary+(m.winner==null?'　'+player(m)+'击球 · '+targetName(game):''));
    archive(game);
  }else if(d){
    const result=assess(game);
    if(result)archive(game);else save(game);
    notify('助教 · '+d.info);
  }else{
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
  let dt=last?Math.min(.1,(now-last)/1000):0;
  last=now;
  if(pending.length){
    const entry=pending[0];entry.progress+=dt/.67;options.returning=entry;
    if(entry.progress>=1){
      pending.shift();options.returning=pending[0]||null;
      if(!pending.length)afterReturn();
    }
  }
  if(shot){
    const t=(now-shot.start)/1000;
    const pull=.04+.0018*options.power;
    options.stroke=t<.19?pull*Math.sin(t/.19*Math.PI*.5):pull-(pull+.033+options.power*.00053)*((t-.19)/.095)**2;
    if(t>=.285){
      shot=null;options.stroke=0;
      if(view.mode==='cue')camera('free');
      game.strike(options.power,options.spin.x,options.spin.y);
      if(game===games.eight)game.history.at(-1).rotations=view.active.balls.map(b=>b.ball.quaternion.clone());
      elapsed=dt=0;club.refresh();
    }
  }
  if(game.moving){
    elapsed+=dt;
    while(elapsed>=step&&game.moving){game.tick();elapsed-=step;}
    view.roll(dt);
    if(!game.moving){
      settled();
    }
  }
  view.draw(options);
  if(busy())schedule();
}
function closePanels(){
  for(const n of ['spin','camera']){$(n+'Panel').hidden=true;$(n).setAttribute('aria-expanded','false');}
}
function camera(mode){
  if(mode==='cue'&&busy()){notify('球停稳后可沿杆瞄准');return;}
  view.preset(mode);checkCamera();closePanels();schedule();
}
function checkCamera(){
  document.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.view===view.mode));
}
function clearAction(){
  clearTimeout(computerTimer);restoreControls();pending=[];options.returning=null;
  pointers.clear();gesture=null;
  shot=null;elapsed=0;options.stroke=0;options.placing=false;
  closePanels();
}
function change(mode){
  if(game===games[mode])return;
  if(busy()){notify('请等本杆结束后再切换球桌');return;}
  clearAction();
  clearTimeout(timer);$('toast').style.opacity=0;
  game=games[mode];game.sound=(...args)=>{if(sound)audio.play(...args,pool(game));};
  for(const k of Object.keys(games))$(k).setAttribute('aria-pressed',k===mode);
  selected(mode);view.load(game);camera('free');
  power(game.drill?36:game.match&&pool(game)&&!game.shots?82:65);spin(0,0);ready();queueCPU();
}
function aim(point){
  if(!point||locked())return;
  const dx=point.x-game.cue.x,dz=point.z-game.cue.z;
  if(Math.hypot(dx,dz)>game.bed.r)game.angle=Math.atan2(dz,dx);
  schedule();
}
function shoot(bot=false){
  if(modal()||busy()||(!bot&&locked()))return;
  if(game.match&&needCall(game)&&game.match.call<0){club.open('call');return;}
  if(sound)audio.enable();
  closePanels();shot={start:performance.now()};ready();schedule();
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
  if(shot||options.placing||!game.undo())return;
  if(rotations)view.active.balls.forEach(({ball},i)=>ball.quaternion.copy(rotations[i]));
  clearAction();ready();schedule();save(game);notify('已撤销');
}
function command(action,config){
  if(action==='soundOn'){
    if(!sound)$('sound').click();
    return;
  }
  if(busy())return;
  const {match:m,drill:d}=game;
  if(action==='hint'){
    if(!d?.solution||d.exam||d.done)return;
    const s=d.solution;d.hinted=true;game.angle=s.angle;
    power(s.power);spin(s.side,s.top);preference=true;
    ready();schedule();save(game);notify('助教已瞄准 · 按空格试打');return;
  }
  if(action.startsWith('bag')){
    m.call=+action.slice(3);ready();save(game);schedule();return;
  }
  if(action==='confirm'){concede(game);archive(game);ready();schedule();club.open('details');return;}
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
  if(game.drill)notify('助教 · '+task(game));
  if(game.match)notify('裁判 · '+player(game.match)+'开球，'+handText(game));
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
  gesture=null;ready();schedule();
}
function listen(){
  window.addEventListener('resize',()=>{view.resize();club.refresh();schedule();});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    view.magnify(Math.exp(-e.deltaY*.0013),e.clientX,e.clientY);schedule();
  },{passive:false});
  canvas.onpointerdown=e=>{
    if(e.button!==0&&e.button!==2)return;
    const x=e.clientX,y=e.clientY;
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x,y});
    if(pointers.size>1){
      if(gesture?.kind==='aim')game.angle=gesture.before;
      options.placing=false;gesture={kind:'pinch',...gesturePair()};return;
    }
    const p=view.world(x,y),r=game.bed.r;
    const kind=e.button===2||locked()?'rotate':view.mode==='cue'?'fine':
      canPlace()&&p&&Math.hypot(p.x-game.cue.x,p.z-game.cue.z)<Math.max(r*1.24,view.units*10)?'place':'aim';
    gesture={kind,x,y,before:game.angle};
    if(kind==='place'){options.placing=true;ready();schedule();}
    if(kind==='aim')aim(p);
    if(kind==='rotate')canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{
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
        Object.assign(gesture,p);checkCamera();schedule();return;
      }
      case 'rotate':view.orbit(dx,dy);checkCamera();break;
      case 'place':{
        const p=view.world(x,y);
        if(p&&allowedPlace(game,p.x,p.z)){
          if(!gesture.saved){game.save();gesture.saved=true;}
          game.cue.x=p.x;game.cue.z=p.z;
        }break;
      }
      case 'aim':aim(view.world(x,y));break;
      case 'fine':game.angle+=dx*.002/view.zoom;break;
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
  $('shoot').onclick=()=>shoot();
  $('undo').onclick=undo;
  $('reset').onclick=reset;
  for(const mode of Object.keys(games))$(mode).onclick=()=>change(mode);
  $('assist').onclick=()=>{
    preference=!preference;ready();schedule();
  };
  $('sound').onclick=()=>{
    sound=!sound;if(sound)audio.enable();else audio.mute();
    icon('sound',sound?'audio':'mute');$('sound').title=sound?'关闭音效':'开启音效';
    $('sound').setAttribute('aria-pressed',sound);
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
    if(e.key==='Escape'){closePanels();camera('free');return;}
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)shoot();return;}
    if(e.target===$('power')&&e.code.startsWith('Arrow'))return;
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
      e.preventDefault();if(!locked()){game.angle+=(e.code==='ArrowRight'?1:-1)*(e.shiftKey?.00032:.0016);schedule();}
      return;
    }
    if(e.repeat)return;
    const action={KeyF:'fullscreen',KeyH:'help',KeyZ:'undo',KeyG:'assist',KeyR:'reset',KeyA:'analysis'}[e.code];
    if(action)$(action).click();
    if(e.code==='KeyC')camera({free:'top',top:'cue',cue:'free'}[view.mode]);
  });
}
try{
  for(const g of Object.values(games))load(g);
  club=new Club(()=>game,command);
  view=new View(canvas);change(lastTable());listen();
}catch(error){
  $('error').hidden=false;
  $('error').textContent='无法启动 3D 场景，请用支持 WebGL 2 的 Chrome 或 Edge 打开。'+error.message;
  console.error(error);
}
