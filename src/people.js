import {clamp} from './game.js';
import {soloGuide} from './solo.js';
import {task,clearanceTip} from './drills.js';
import {attacks} from './coach.js';
import {label,pocketName,pool} from './rules.js';

const fade=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);};
const pulse=(t,a,b,c,d)=>fade(a,b,t)*(1-fade(c,d,t));

function verdict(g){
  const last=g.match?.log?.[g.match.log.length-1];
  // Storage restores the log and the shot as separate objects.
  return last&&(last.report===g.report||last.shot===g.shots)?last:null;
}

function result(g){
  const r=g.report,last=verdict(g);
  if(!r||g.moving)return null;
  // A scored match takes precedence over a raw pot (e.g. the wrong black).
  if(last)return last.foul?'foul':last.points>0?'pot':'miss';
  if(g.match)return null;
  if(r.pots.some(p=>p.i===0)||r.tip?.miscue||!r.first)return 'foul';
  return r.pots.length?'pot':'miss';
}

// Only observe a shot that actually ran in this view. Loading a saved game,
// switching tables and replaying a clip must not congratulate the player.
export function observe(view,g,now){
  if(!g.report||view.observed?.report!==g.report){
    view.observed=g.report?{report:g.report,live:!!g.moving}:null;
  }
  const o=view.observed;
  if(o?.live&&!g.moving&&!o.kind){
    o.kind=result(g);o.time=now;
  }
  return o?.kind&&now-o.time<3400?o:null;
}

function tip(g){
  const eight=pool(g);
  if(g.drill?.exam)return '测评这一杆，你先独立判断。结束后再一起复盘。';
  if(g.match?.hand||g.report?.practiceHand)return '先摆好母球，再找一条能看清目标球的线路。';
  if(g.drill?.solo){
    const guide=soloGuide(g);
    return guide[0]+'。'+(guide[3]||guide[1]);
  }
  if(g.drill?.order&&!g.drill.done)return clearanceTip(g);
  if(g.drill)return task(g);
  if(!g.shots&&(g.match||g.potted===0))
    return eight?'开球先打厚头球，出杆要直，留意白球能否停在台中。':'薄碰红球堆外侧，先想好怎样把白球送回开球区。';
  const shot=attacks(g).find(s=>{
    if(!eight)return g.match||s.i>=7||g.balls.slice(7).every(b=>b.down);
    if(g.balls[s.i].id!==8)return true;
    if(g.match)return g.match.call<0||s.p===g.match.call;
    return g.potted>=14;
  });
  if(!shot)return '直进线路不理想。先看防守，尽量把白球和目标球拉开。';
  return '试试'+label(g,shot.i)+'进'+pocketName(shot.p)+'袋。'+
    (shot.cut<12?'接近直线，稳住手架，先练定杆。':shot.cut<38?'中杆试打，先看白球分离的方向。':'切角较大，找准薄边，别急着加塞。');
}

function review(r,scored){
  if(r.together)return '这杆同时碰到两颗球。复盘时看两颗球分别从哪里散开。';
  if(r.rails?.some(e=>!e.i&&!e.after))return '白球先吃库了。回放时先找碰库点，再看反弹后的方向。';
  if(Number.isFinite(r.rollRatio)){
    if(r.top<-.09&&r.rollRatio>.085)return '击点偏低，但碰球时已经有前旋。缩短球距再试一次。';
    if(Math.abs(r.throwAngle)>=1&&Math.abs(r.side)>.1)
      return '目标球比连心线偏'+(r.throwAngle>0?'右':'左')+Math.abs(r.throwAngle).toFixed(1)+'°。点「比左右塞」，看看去掉侧旋的差别。';
    if(r.rollRatio<-.085)return '碰球时还带后旋。对比中杆，看看白球多拉回了多少。';
    if(r.rollRatio>.085)return '碰球时白球带前旋。试试「找滑行」，看看能少跟多远。';
    return r.cut<3?'接近正撞，碰球时白球也接近滑行。看它在碰撞点附近停住了吗？':
      '白球接近滑行。点「首碰」，看看白球走得有多贴近青色切线。';
  }
  return scored?'好球！再看看白球停的位置，下一杆顺不顺手？':'这杆没得分，回想一下接触点和白球落位。';
}

export function conversation(v,action){
  if(action==='back'){v.visit=null;return;}
  const w=v.walk,g=v.game;
  if(!w||w.defer||g.moving||v.rise||v.fixed)return;
  w.stop();
  const bar=!!v.real&&(action==='swap'?!v.visit?.bar:!!v.visit?.bar);
  const prior=result(g);
  let text=bar?'休息一会儿，还是聊聊这局球？':'站在这里，先看清下一杆。';
  let kind='idle';
  if(action==='greet'){
    text=bar?'你好呀，今天手感怎么样？':'你好！来，一起练两杆。';kind='greet';
  }else if(action==='tip'){
    text=tip(g);kind='tip';
  }else if(action==='last'&&prior){
    const last=verdict(g);
    text=last?.foul?'上一杆判了'+last.foul+'，先确认合法目标。':
      g.report.pots.some(p=>!p.i)?'白球落袋了。下次出杆前，先看看白球会往哪边走。':
      g.report.tip?.miscue?'刚刚呲杆了。补点巧粉，击点往中心收一点。':
      !g.report.first?'上一杆没碰到球，先检查瞄准线上有没有遮挡。':
      review(g.report,prior==='pot');
    kind=prior;
  }
  const time=v.now();
  const greeting=kind==='greet'?time:v.visit?.bar===bar?v.visit.greeting:null;
  v.visit={bar,kind,text,time,greeting};
}

export function followEyes(visit,x,y,now){
  const start=visit.look&&now-visit.look.time<260?visit.look.start:now;
  visit.look={x:clamp(x,-1,1),y:clamp(y,-1,1),time:now,start};
}

// In seconds, with different rhythms for the two faces. Short eyelid
// closures, slower cheek and brow movement, followed by the head.
export function expression(role,now,beat,visit,lean=0){
  const bar=role==='bar',chat=visit&&bar===visit.bar?visit:null;
  const event=chat||beat,t=now*.001+(bar?1.137:0);
  const age=event?(now-event.time)*.001-(bar&&!chat ? .13:0):99;
  const good=['greet','pot'].includes(event?.kind),sorry=['foul','miss'].includes(event?.kind);
  const think=event?.kind==='tip',speaking=chat&&chat.kind!=='idle';
  const nod=pulse(age,.08,.35,.4,.78),response=pulse(age,.10,.52,1.46,2.8);
  const look=chat?.look,attend=look?1-fade(.78,1.48,(now-look.time)*.001):0;
  const dx=(look?.x||0)*attend,dy=(look?.y||0)*attend;
  const lead=look?fade(.05,.32,(now-look.start)*.001):0;
  const smile=good?response*(bar?.95:.81):chat?.kind==='idle'?.15:0;
  const worry=sorry?response*(event.kind==='miss'?.45:1):0;
  const blinkTime=t%(bar?9.81:10.73);
  const blinkAt=u=>pulse(u,0,.072,.102,.235);
  const blink=Math.max(blinkAt(blinkTime-1.42),blinkAt(blinkTime-5.97),blinkAt(blinkTime-8.09),
    (good||think||sorry?blinkAt(age-(sorry?.13:.66)):0))*(1-.82*lean);
  const turn=think?pulse(age,.10,.32,.80,1.32):0;
  const talk=speaking?pulse(age,.18,.31,Math.min(2.8,chat.text.length*.115),3.1):0;
  const jaw=talk*(.45+.29*Math.sin(age*23)+.24*Math.sin(age*15+.13));
  const gazeX=.11*Math.sin(t*1.97)+.08*Math.tanh(4*Math.sin(t*3.2))+.8*dx-.75*turn;
  const gazeY=(chat?.04:-.28)+.07*Math.sin(t*1.62)+dy*.68-.44*turn-.48*worry;
  const brow=(good?.69:sorry?.46:think?.86:0)*pulse(age,.04,.26,.55,1.36)-lean*.51;
  const pitch=good?.137*nod:sorry?.14*response:think?.085*turn:0;
  const waveTime=!bar&&chat?.greeting!=null?(now-chat.greeting)*.001:99;
  const raise=pulse(waveTime,.03,.59,1.38,2.04);
  const wave=raise*Math.sin((waveTime-.55)*10.4)*.195;
  return {chat:!!chat,raise,wave,blink,smile,worry,brow,jaw,gazeX,gazeY,
    pitch:pitch-dy*.105*lead,turn:dx*.23*lead-turn*.24+worry*Math.sin(age*8)*.098,
    roll:.042*response*(bar?1:-1),squint:(bar?.035:.12)+.24*lean+.11*smile+.08*worry};
}
