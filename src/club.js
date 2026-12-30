import {pool,player,groups,targetName,needCall,pocketName,over,label,cpu,defaults} from './rules.js';
import {demonstration,describe,impactText,throwText} from './replay.js';
import {title,task,lessons,reportCard,examLength,clearanceTip,refreshHints} from './drills.js';
import {patterns,soloGuide,remaining,validLayout} from './solo.js';
import {guide} from './game.js';
import {cues,cueId} from './cues.js';
import {packs,lines,phrase} from './voicepack.js';
import {play,enable,compatible,setCompatible} from './audio.js';

const $=id=>document.getElementById(id);
const icon=name=>'<svg><use href="#'+name+'"/></svg>';
const btn=(act,text,cls='')=>'<button class="'+cls+'" data-act="'+act+'">'+text+'</button>';
const tabNames={play:'对战',train:'训练',exam:'测评',scores:'战绩',coach:'助教'};
const table=g=>pool(g)?'中八':'斯诺克';
const key='cuecraft-2-';
let local=true;
function read(k,def){
  try{return JSON.parse(localStorage.getItem(key+k))??def;}catch{local=false;return def;}
}
function write(k,v){
  try{localStorage.setItem(key+k,JSON.stringify(v));}catch{local=false;}
}
let savedBook;
function records(){
  return savedBook??=read('history',{frames:[],tests:[],drills:{}});
}
const date=()=>new Date().toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
export function lastTable(){return read('current','snooker')==='eight'?'eight':'snooker';}
export function savedBoard(g){
  const points=read('practice-'+g.bed.mode,null);
  return validLayout(g,points)?points:null;
}
export function saveBoard(g,points){write('practice-'+g.bed.mode,points);}
export function selected(mode){write('current',mode);}
export function save(g){
  const {match,drill,balls,angle,shots,report}=g;
  write(g.bed.mode,{match,drill,balls,angle,shots,report,manualStroke:true});
}
export function load(g){
  const state=read(g.bed.mode,null);
  if(state&&state.balls?.length===g.balls.length&&state.balls.every(b=>Number.isFinite(b.x+b.z))){
    const {balls,angle,shots,report,match,drill}=state;
    Object.assign(g,{balls,angle,shots,report,match,drill});
    if(!state.manualStroke&&g.drill?.solo)g.drill.coaching=false;
    refreshHints(g);
  }
}
export function archive(g){
  const book=records();
  const m=g.match,d=g.drill;
  if(m&&m.winner!=null&&!m.recorded){
    m.recorded=true;
    book.frames.unshift({date:date(),mode:table(g),kind:m.kind,level:m.level,winner:m.winner,reason:m.reason,score:m.score,frame:m.number,
      frames:m.frames,stats:m.stats,runs:m.runs,log:m.log.slice(-150).map(({report,...entry})=>entry),finished:over(m)});
    book.frames.length=Math.min(60,book.frames.length);
  }
  if(d?.done&&!d.solo&&!d.recorded){
    d.recorded=true;
    if(d.exam&&d.results.length===examLength){
      book.tests.unshift({date:date(),mode:table(g),...reportCard(d.results),results:d.results});
      book.tests.length=Math.min(24,book.tests.length);
    }
    if(!d.exam&&!d.hinted){
      const id=g.bed.mode+d.index;
      const count=book.drills[id]??={tries:0,good:0};
      count.tries++;count.good+=+d.result.success;
    }
  }
  write('history',book);save(g);
}
const level=['入门','稳健','挑战'];
export function modeName(g){
  return g.match?(g.match.kind==='cpu'?'电脑陪练':'同屏双人'):g.drill?(g.drill.exam?'技术测评':'球形训练'):'自由练习';
}
function chip(name,text,cls=''){
  return '<span class="chip '+cls+'"><strong>'+text+'</strong><small>'+name+'</small></span>';
}
export function handText(g){
  return ({D:'白球限 D 区',line:'白球限开球线后',any:'自由球 · 可拖动白球'})[g.match?.hand]||'';
}
function bar(g){
  const m=g.match,d=g.drill;
  let body='';
  if(m){
    const seat=t=>'<span class="seat '+(m.turn===t&&m.winner==null?'turn':'')+'"><span>'+player(m,t)+
      '<small>'+(pool(g)?groups[m.groups[t]]:'最高 '+m.runs[t])+' · '+m.frames[t]+' 局</small></span><b>'+m.score[t]+'</b></span>';
    const detail=m.winner!=null?player(m,m.winner)+'获胜':g.moving?'击球中':cpu(g)?'电脑思考中':targetName(g);
    const sub=m.winner!=null?'查看结果':handText(g)||(m.run?'连得 '+m.run+(pool(g)?' 球':' 分'):'第 '+m.number+' 局');
    body=btn('details',seat(0)+'<span class="versus">'+detail+'<small>'+sub+'</small></span>'+seat(1),'scoreButton');
    if(m.winner==null&&!cpu(g)&&needCall(g))body+=btn('call',m.call<0?'指定袋口':pocketName(m.call)+'袋','hot');
    if(m.winner!=null)body+=btn('nextFrame',over(m)?'再赛一场':'下一局','hot');
  }else if(d?.solo){
    const s=d.solution;
    const status=d.done?'最高连进 '+d.best+' 颗':d.coaching&&s?label(g,s.i)+'进'+pocketName(s.p)+'袋 · '+s.power+'%':'余 '+remaining(g).length+' 颗';
    body=btn('coach','<span>'+d.name+' · 连进 '+d.run+'<small>'+status+'</small></span>','courseName')+
      btn('coach',icon('tutor')+' 教练','hot')+(d.before?btn('againShot','重打','outline'):'');
  }else if(d){
    const head=d.exam?(d.index+1)+' / 8　':'';
    const status=d.done?(d.result.success?'挑战成功':d.result.scratch?'母球落袋':'未达成'):d.order?'目标 · '+label(g,d.target):'进'+pocketName(d.p)+'袋'+(d.zone?' · 白球入圈':'');
    body=btn('coach','<span>'+head+title(g,d.index)+'<small>'+status+'</small></span>','courseName');
    if(!d.exam&&!d.done)body+=btn('coach',icon('tutor')+' 提示','hot');
    if(d.done){
      if(!d.exam)body+=btn('retry','再练','outline');
      body+=btn('next',d.exam&&d.index===7?'成绩单':d.exam?'下一题':'下一组','hot');
    }
  }
  return btn('menu',icon('menu')+'<span>球房</span>','menu')+body;
}
function option(name,text,options,value){
  return '<div class="option"><label>'+text+'</label><div>'+options.map(([v,s])=>
    '<button data-option="'+name+'" data-value="'+v+'" aria-pressed="'+(v===value)+'">'+s+'</button>').join('')+'</div></div>';
}
function playPage(g,c){
  return '<h2>'+table(g)+'对战</h2>'+
    option('kind','对手',[['cpu','电脑陪练'],['duet','同屏双人']],c.kind)+
    (c.kind==='cpu'?option('level','电脑水平',level.map((s,i)=>[i,s]),c.level):'')+
    option('race','赛制',[[1,'单局'],[2,'三局两胜'],[3,'五局三胜']],c.race)+
    option('first','先开球',[[0,player(c,0)],[1,player(c,1)]],c.first)+
    (c.race>1?option('alternate','后续开球',[[true,'轮流'],[false,'胜方']],c.alternate):'')+
    (pool(g)?option('strict','碰库要求',[[true,'严格'],[false,'宽松']],c.strict)+
      option('called','黑 8 袋口',[[false,'任意袋'],[true,'指定袋']],c.called):
      option('reds','红球数',[[6,'6 颗'],[10,'10 颗'],[15,'15 颗']],c.reds))+
    option('guide','辅助线',[[true,'允许'],[false,'禁用']],c.guide)+
    '<details><summary>查看本场判罚规则</summary>'+rules(g,c)+'</details>'+
    '<p class="subtext">开始新比赛会替换本桌当前球局。另一张球桌的进度会保留。</p>'+
    btn('begin','开始比赛','primary');
}
function rules(g,m){
  return pool(g)?
    '<p>开球后保持开放。开球进黑 8 时将其复位。开球后，首次合法打进与首碰球同组的球即可定组。开球可先碰任意目标球，此后分组前不可先碰黑 8。</p>'+
    '<p>'+(m.strict?'开球无进球需至少四颗目标球碰库。之后每杆碰到目标球后，必须有球进袋或碰库。':'本场免除开球及常规击球的碰库要求。')+
    '常规犯规后可全台摆球。开球白球落袋后可在线后摆球，开球不足四球碰库且无进球时可选重开。</p>'+
    '<p>清完本组球后，须另起一杆打黑 8。提前进黑或进黑同时犯规判负。'+(m.called?'打黑 8 前点击“指定袋口”，进错袋判负。':'黑 8 可进任意袋。')+'记分牌显示本组已落袋的球数，胜负看黑 8 和局数。</p>':
    '<p>每颗红球 1 分。进红后选一颗彩球，默认以首碰彩球为准。合法打进后彩球复位，继续打红球。最后一颗红球入袋后仍可打一次彩球。</p>'+
    '<p>清彩按黄 2、绿 3、棕 4、蓝 5、粉 6、黑 7 的顺序。空杆、首碰错误、误入非目标球或白球落袋，按涉及球值罚给对手 4 至 7 分。白球落袋后回 D 区。</p>'+
    '<p>仅剩黑球时，进球或犯规即结算。平分则重置黑球，换手从 D 区决胜。母球落袋后可在 D 区摆球。犯规后被障碍球遮挡时可指定自由球。可让犯规方按现有球位继续打。无意识救球复位和申诉未模拟。</p>';
}
function picture(g,k){
  const z=k===4?6:39;
  const x=k===8?45:74,cy=k===4?9:26;
  const bg=pool(g)?'#185879':'#0e6949';
  const balls=k===8?'<circle cx="65" cy="13" r="3" fill="#ecad26"/><circle cx="75" cy="32" r="3" fill="#161414"/>':'';
  return '<svg class="mini" viewBox="0 0 96 46" aria-hidden="true"><rect x="1" y="1" width="94" height="44" rx="6" fill="'+bg+'" stroke="#966b43" stroke-width="2"/>'+
    [4,48,92].map(x=>[4,42].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="3.4" fill="#0a1210"/>').join('')).join('')+
    '<path stroke="#ffffff90" d="M '+(k===1?11:33)+' '+[5,4,22,36,22,6,6,6,20][k]+' L'+x+' '+cy+' L92 '+z+'"/>'+
    '<circle cx="'+(k===1?11:33)+'" cy="'+[5,4,22,36,22,6,6,6,20][k]+'" r="3.3" fill="#fff"/><circle cx="'+x+'" cy="'+cy+'" r="3.2" fill="'+(pool(g)?'#ffc349':'#ff4146')+'"/>'+balls+
    (k>=5&&k<=7?'<circle cx="'+[69,83,50][k-5]+'" cy="'+[22,33,14][k-5]+'" r="5" stroke="#f6dd7d"/>':'')+'</svg>';
}
function master(g,i){
  const r=demonstration(g.bed.mode,i);
  const pt=([x,z])=>[(48+x*.044/g.bed.L).toFixed(1),(23+z*.019/g.bed.W).toFixed(1)];
  const line=(path,col)=>'<polyline stroke="'+col+'" stroke-width="1.15" points="'+path.map(pt).join(' ')+'"/>';
  const diagram='<svg class="mini" viewBox="0 0 96 46" aria-hidden="true"><rect width="96" height="46" rx="5" fill="'+(pool(g)?'#165878':'#14583e')+'"/>'+
    [4,48,92].map(x=>[4,42].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#08110d"/>').join('')).join('')+
    line(r.path,'#fff')+line(r.target,'#ffd17a')+r.start.map((p,j)=>p?'<circle cx="'+(48+p[0]*44/g.bed.L)+'" cy="'+(23+p[1]*19/g.bed.W)+'" r="2.15" fill="'+(j?'#ffbd55':'white')+'"/>':'').join('')+'</svg>';
  return btn('demo'+i,diagram+'<span><strong>'+title(g,i)+'</strong><small>'+describe(r)+'</small></span><b>看示范 ›</b>','master');
}
function train(g){
  const book=records();
  const solo=(g.match&&g.match.winner==null)||(g.drill?.exam&&!g.drill.done)?'':'<h2>单人练球</h2><p>自由选球，连续进球挑战一杆清台。金环为本杆目标，青环为下一颗，金圈为白球落点。</p>'+
    btn('editBoard','自由摆球','primary')+btn('importBoard','导入比赛球形图片','demo')+(savedBoard(g)?btn('loadBoard','我的球形','quiet'):'')+
    '<div class="lessonGrid">'+patterns.map(([name,note,points],i)=>{
      const balls=points.map(([x,z])=>'<circle cx="'+(48+43*x)+'" cy="'+(23+20*z)+'" r="2.1" fill="#ffcc72"/>').join('');
      return btn('pattern'+i,'<svg class="mini" viewBox="0 0 96 46" aria-hidden="true"><rect width="96" height="46" rx="6" fill="'+(pool(g)?'#185879':'#0e6949')+'"/>'+balls+'<circle cx="32" cy="35" r="2.3" fill="#fff"/></svg><strong>'+name+'</strong><small>'+note+'</small>','lesson');
    }).join('')+'</div>';
  return solo+'<h2>高手杆法</h2><p>先看慢动作，再点“我来练”复现球形。只看示范不会替换当前球局。</p>'+lessons.slice(9).map((_,k)=>master(g,k+9)).join('')+'<h3>经典球形</h3><p>'+table(g)+' · 选一组开始训练。金环标记目标袋或白球落点，助教示范不计成绩。</p><div class="lessonGrid">'+
    lessons.slice(0,9).map((l,i)=>{
      const b=book.drills[g.bed.mode+i];
      return btn('drill'+i,picture(g,i)+'<strong>'+title(g,i)+'</strong><small>'+l[1]+(b?' · '+b.good+'/'+b.tries:'')+'</small>','lesson');
    }).join('')+'</div>';
}
function exam(g){
  return '<h2>八杆技术测评</h2><p>每个球形只打一次。测评期间关闭辅助线、助教示范、移球和撤销。预计用时 3–6 分钟。</p>'+
   '<div class="rowChips">'+chip('直线准度','2 杆')+chip('切球与贴库','3 杆')+chip('母球控制','3 杆')+'</div>'+
   '<h3>如何计分</h3><p>目标球进指定袋并完成走位得 10 分。进球但白球没有入圈得 6 分。合法碰球但未进指定袋得 2 分。空杆或白球落袋得 0 分。总分折算为百分制。</p>'+
   '<p class="subtext">仅反映本游戏中的这组练习表现，不能替代线下比赛评级。开始后将替换本桌当前球局。</p>'+btn('exam','开始测评','primary');
}
function card(g,data){
  return '<h2>'+data.grade+' · '+data.score+' 分</h2><p>'+ (data.mode||table(g))+' · 八杆技术测评</p>'+
    data.sections.map(s=>'<div class="meterRow">'+s.name+'<i><b style="width:'+s.rate+'%"></b></i>'+s.rate+'%</div>').join('')+
    '<div class="testRows">'+data.results.map(r=>'<div>'+title(g,r.index)+'<b>'+r.score+' 分</b></div>').join('')+'</div>'+
    '<p>'+lessons[data.recommend][2]+'</p>'+btn('drill'+data.recommend,'专项训练 · '+title(g,data.recommend),'primary');
}
function log(m){
  return '<h3>逐杆记录</h3><div class="log">'+m.log.slice().reverse().map(e=>{
    const row='<small>#'+e.shot+'　'+player(m,e.turn)+'</small><span class="'+(e.foul?'warning':'')+'">'+e.summary+'</span><b>'+e.score.join(' : ')+(e.report?'　›':'')+'</b>';
    return e.report?btn('review'+e.shot,row,'saved'):'<div>'+row+'</div>';
  }).join('')+'</div>';
}
function stats(m){
  return '<div class="rowChips">'+[0,1].map(t=>{
    const a=m.stats[t];
    return chip(a.shots+' 杆 · '+a.fouls+' 次犯规 · 最高 '+m.runs[t],player(m,t)+'　'+m.score[t]);
  }).join('')+'</div>';
}
function details(g){
  const m=g.match;
  return '<h2>'+(m.winner!=null?player(m,m.winner)+(over(m)?'赢得比赛':'赢得本局'):'第 '+m.number+' 局 · '+targetName(g))+'</h2>'+
    '<p>'+table(g)+' · '+(m.kind==='cpu'?level[m.level]+'陪练':'同屏双人')+' · '+m.frames.join(' 比 ')+' · 抢 '+m.race+' 局　'+m.reason+'</p>'+stats(m)+
    (m.winner!=null?btn('nextFrame',over(m)?'再赛一场':'开始下一局','primary'):'')+
    '<details><summary>本场规则</summary>'+rules(g,m)+'</details>'+log(m)+
    (m.winner==null&&!cpu(g)?btn('resign','认输本局','quiet'):'');
}
function scores(){
  const book=records();
  return '<h2>我的战绩</h2><p class="subtext">'+(local?'仅存于当前浏览器。最近 60 局和 24 次测评可在这里查看。':'当前浏览器未允许本地存储，记录仅在本页有效。')+'</p>'+
    '<h3>技术测评</h3>'+(book.tests.map((d,i)=>btn('test'+i,'<small>'+d.date+'　'+d.mode+'</small><span>'+d.grade+'</span><b>'+d.score+' 分 ›</b>','saved')).join('')||'<p>完成一次测评即可查看分项表现。</p>')+
    '<h3>已结束的对局</h3>'+(book.frames.map((f,i)=>btn('frame'+i,'<small>'+f.date+'　'+f.mode+'</small><span>'+player(f,f.winner)+'获胜 · 第 '+f.frame+' 局</span><b>'+f.score.join(' : ')+' ›</b>','saved')).join('')||'<p>完成首局后，这里会保留比分和逐杆记录。</p>');
}
function route(g,r){
  if(!r.path?.length)return '';
  const {L,W}=g.bed;
  const pt=([x,z])=>[(200+x*.19/L).toFixed(1),(100+z*.09/W).toFixed(1)];
  const dot=(a,b,c,d)=>'<circle cx="'+a+'" cy="'+b+'" r="'+c+'" fill="'+d+'"/>';
  function path(data,col){
    if(!data?.length)return '';
    const list=data.map(pt);
    return '<polyline fill="none" stroke="'+col+'" stroke-width="1.75" points="'+list.join(' ')+'"/>'+
      dot(...list[0],4,col)+dot(...list.at(-1),4.6,col)+dot(...list.at(-1),2,'#16231f');
  }
  return '<div class="trace"><svg viewBox="0 0 400 200" aria-label="俯视球路图"><rect x="5" y="5" width="390" height="190" rx="10" fill="'+(pool(g)?'#114b6a':'#11543b')+'" stroke="#74442e" stroke-width="6"/>'+
    [10,200,390].map(x=>[10,190].map(y=>dot(x,y,7,'#110e0c')).join('')).join('')+
    path(r.path,'#fff')+path(r.target,'#ffca6a')+'</svg><small>白线为母球，金线为首碰球。实心点起步，空心圈结束。</small></div>';
}
function coach(g,event=g.match?.log.at(-1),club){
  const {enabled:voice,voices}=club.announcer;
  const d=g.drill,r=event?.report||g.report,m=g.match;
  let content='<h2>'+ (d?.solo?d.name+' · 随台教练':d?title(g,d.index):'助教复盘')+'</h2>';
  if(d?.solo){
    content+='<div class="coachNote">'+soloGuide(g).join('<br>')+'</div>';
    if(!d.done&&d.info)content+='<p>上杆 · '+d.info+'</p>';
    if(d.solution){
      content+=btn('showShot','慢动作示范','demo')+btn('hint','参考瞄准','primary');
      if(voices.coach==='device')content+=btn('talkShot','听本杆讲解','quiet');
    }
    if(!d.done)content+=btn('toggleGuide',d.coaching?'关闭提示线':'开启提示线','quiet');
    if(d.before)content+=btn('againShot','重打上一杆','quiet');
    content+=btn('retry','重摆原形','quiet')+btn('editBoard','调整摆球','quiet');
  }
  content+='<div class="option"><label>我的球杆</label><div>'+cues.map((cue,i)=>
    '<button data-act="stick'+i+'" aria-pressed="'+(i===club.cueIndex)+'">'+cue.name+'</button>').join('')+
    '</div></div><small id="cueHint">'+cues[club.cueIndex].label+' · 每支球杆单独记录粉量</small>';
  content+='<div class="option voiceRow"><label>自动擦巧粉</label><div>'+btn('autoChalk',club.autoChalk?'已开启':'手动 · 默认')+'</div></div>';
  content+='<div class="option voiceRow"><label>球声试听</label><div>'+
    ['标准音效','兼容音效'].map((name,i)=>'<button data-act="effects'+i+'" aria-pressed="'+(compatible()===!!i)+'">'+name+'</button>').join('')+
    '</div></div><small id="audioHint" role="status">听不到球声？点“兼容音效”试试。</small>';
  content+='<div class="option voiceRow"><label>裁判播报</label><div>'+btn('toggleVoice',voice?'已开启':'已关闭')+btn('listenVoice','试听裁判')+'</div></div><small id="voiceHint"></small>';
  for(const [role,title] of [['ref','裁判'],['coach','助教']]){
    content+='<div class="option voiceRow"><label>'+title+'语音</label><div>'+
      Object.entries({device:'设备',...packs}).map(([id,name])=>'<button data-act="pack-'+role+'-'+id+'" aria-pressed="'+(id===voices[role])+'">'+name+'</button>').join('')+'</div></div>';
  }
  if(r?.start&&(!d?.exam||d.done))content+=btn('film'+(event?.shot??''),icon('history')+' 回放'+(event?'第 '+event.shot+' 杆':'上一杆')+' · '+describe(r),'demo');
  if(d&&!d.solo){
    content+='<p>'+task(g)+'</p>';
    if(!d.exam||d.done)content+='<div class="coachNote">'+lessons[d.index][2]+'</div>';
    if(d.order&&!d.done)content+='<p>'+clearanceTip(g)+'</p>';
    if(!d.exam&&d.solution)content+=btn('demo'+d.index,'慢动作示范 · '+title(g,d.index),'demo');
    if(d.done)content+='<p>'+d.info+'</p>';
    if(d.exam&&!d.done)return content+'<p>本题独立完成，出杆后可以查看反馈。</p>'+btn('close','返回测评','primary');
    if(d.done)content+=btn('next',d.exam?(d.index===7?'查看成绩单':'下一题'):'下一组','primary')+(!d.exam?btn('retry','再练一次','quiet'):'');
    else if(!d.exam&&d.solution){
      const s=d.solution;
      content+='<p>'+describe(s)+'。示范会调整瞄准和击点，按参考力度自行运杆。</p>'+btn('hint','查看示范瞄准','primary');
    }
  }
  if(m)content+='<p>裁判提示 · '+(m.winner==null?player(m)+'击球，目标为'+targetName(g)+'。'+handText(g):m.reason)+'</p>';
  if(r){
    const hit=r.together?'同时首碰 '+r.together.map(i=>label(g,i)).join('、'):r.first?label(g,r.first):'空杆';
    const deg=r.together||r.cut==null?'—':r.cut.toFixed(1)+'°';
    content+='<h3>'+(event?'第 '+event.shot+' 杆 · '+player(m,event.turn):'上一杆')+' · '+hit+'</h3>'+route(g,r)+'<div class="rowChips">'+chip('出杆力度',r.power+'%')+chip('切球角度',deg)+chip('正向碰速',r.impact.toFixed(2)+' m/s')+'</div>'+
      '<p>白球初速 '+r.v.toFixed(2)+' m/s，走过 '+r.distance.toFixed(2)+' m。共 '+r.contacts+' 次明显球碰球，'+r.rails.length+' 次碰库，'+
      (r.pots.length?r.pots.map(e=>label(g,e.i)+'进'+pocketName(e.p)+'袋').join('、'):'没有进球')+'。</p>';
    if(r.tip)content+='<p>皮头覆粉 '+Math.round(r.tip.level*100)+'% · '+(r.tip.slip>.04?'偏杆呲杆，旋转减弱。方向偏差 '+(Math.abs(r.tip.deflection||0)*180/Math.PI).toFixed(1)+'°，实际力度 '+r.power+'%。擦粉后再试，或把击点移向球心。':'接触稳定。')+'</p>';
    if(r.stroke){
      const cm=Math.round(18.4*r.stroke.draw*(1.3-.3*r.stroke.draw));
      const pace=r.stroke.speed<1.75?'轻送':r.stroke.speed<3.6?'平送':'快送';
      content+='<p>手动运杆 · 回拉约 '+cm+' cm · '+pace+'。'+
        (r.power>70?'试试保持回拉长度，放慢前送，比较白球走位。':'保持同一瞄准线，下次只改变前送速度，比较母球停点。')+'</p>';
    }
    const advice=!r.first?'空杆。先看实际瞄准线是否碰到目标球，再确认力度够不够。':
      r.pots.some(e=>!e.i)?'白球落袋。下次先看分离线会不会指向袋口，再调整高低杆和力度。':
      r.together?(pool(g)?'这杆同时碰到两颗球，无法区分先后时按合法球优先。':'检查两球是否都是当前可击打的红球，或分别是指定自由球和目标球。'):
      !r.rails.some(e=>!e.i&&!e.after)&&r.top<-.09&&r.rollRatio>.085?'虽然击点偏低，首碰时白球已经转为前旋。试着缩短球距，观察击点相同时能不能保留后旋。':
      r.cut>42?'这杆切得较薄，白球保留的横向速度较大。进攻前先预判白球撞库后的路线。':
      r.cut<10?'这杆接近正撞。想定住白球，试着在碰撞时让它仍处于滑行状态。想跟进则保留前旋。':
      '这杆有明显切角。无前后旋时，白球会近似沿目标球路线的垂线分离。再用高低杆改变后续走向。';
    content+='<div class="coachNote">'+(event?event.summary+'。':'')+(r.first&&!r.together?impactText(r)+'。':'')+
      (Math.abs(r.throwAngle)>=.05?throwText(r)+'，可在回放里点「比左右塞」。':'')+advice+'</div>';
  }else if(!d){
    const hit=guide(g.bed,g.balls,g.angle).hit;
    content+='<p>当前方向预计先碰'+(hit?label(g,g.balls.indexOf(hit)):'库边或袋口')+'。完成一杆后，这里会记录角度、速度、走位和进袋情况。</p>';
  }
  return content+'<h3>听一听碰撞的区别</h3><div class="audition">'+btn('tip','出杆')+btn('light','轻碰')+btn('heavy','正撞')+btn('thin','薄切')+btn('softCushion','轻碰库')+btn('cushion','重碰库')+btn('sink','落袋')+'</div>'+
    '<p class="subtext">正向碰速指两球沿连心线靠近的速度。同样出杆力度下，切得越薄，分给目标球的速度通常越少。音效根据碰速、切角、球型和观察位置混合。可选择设备中文语音或离线短句播报。</p>';
}
export class Club {
  constructor(current,action,announcer){
    this.announcer=announcer;
    this.cueIndex=cueId(read('cue',0));
    this.autoChalk=read('autoChalk',false)===true;
    this.current=current;this.action=action;
    $('tabs').innerHTML=Object.entries(tabNames).map(([k,t])=>'<button data-page="'+k+'">'+t+'</button>').join('');
    document.addEventListener('click',e=>{
      const el=e.target.closest('button');
      if(!el)return;
      const {page,act,option,value}=el.dataset;
      if(page)this.open(page);
      if(option){
        this.config[option]=value==='true'?true:value==='false'?false:isNaN(+value)?value:+value;
        this.open('play',true);
      }
      if(act)this.click(act);
    });
    $('analysis').onclick=()=>this.open('coach');
    $('exitClub').onclick=()=>this.close();
    $('club').onclick=e=>{
      if(e.target!==$('club'))return;
      const b=e.target.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)this.close();
    };
  }
  refresh(){
    const g=this.current(),active=!!(g.match||g.drill);
    $('modeName').textContent=modeName(g);
    $('lobby').hidden=active;$('scoreBar').hidden=!active;
    $('scoreBar').innerHTML=active?bar(g):'';
  }
  close(){ $('club').close(); }
  open(page,keep=false){
    const g=this.current(),m=g.match;
    if(!this.config||(!keep&&page==='play')){
      const settings=read('settings'+g.bed.mode,{});
      this.config={...defaults,...settings,guide:!!(settings.manualStroke&&settings.guide)};
    }
    const pages={play:()=>playPage(g,this.config),train:()=>train(g),scores,coach:()=>coach(g,undefined,this),exam:()=>exam(g),
      details:()=>details(g),card:()=>card(g,reportCard(g.drill.results)),
      call:()=>'<h2>指定黑 8 袋口</h2><p>以默认全桌视角为准，选中的袋口会亮起金环。</p><div class="pockets">'+(innerHeight>innerWidth*1.38?[2,1,3,0,5,4]:[1,0,4,2,3,5]).map(i=>btn('bag'+i,pocketName(i)+'袋')).join('')+'</div>',
      resign:()=>'<h2>确认认输本局？</h2><p>本局将判给对手并记录比分。</p>'+btn('confirm','确认认输','primary')+btn('close','返回球桌','quiet')};
    this.show(pages[page](),page);
  }
  show(html,page){
    const g=this.current();
    $('tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.page===page));
    $('panel').innerHTML=html+((g.match||g.drill)&&!['resign','call'].includes(page)?'<div class="backlinks">'+
      (g.match&&page!=='details'?btn('details','本局详情'):'')+btn('free','回到自由练习')+'</div>':'');
    if(!$('club').open)$('club').showModal();
    $('club').scrollTop=0;
  }
  click(a){
    const g=this.current();
    if(a==='talkShot'&&g.drill?.solo){
      this.action('soundOn');this.announcer.set(true);
      const script=soloGuide(g).join('。').replaceAll('°','度').replaceAll(' mm','毫米').replaceAll(' cm','厘米').replace(/(\d+)%/g,'力度百分之$1');
      this.announcer.speak(script);return;
    }
    if(a==='menu')return this.open(g.match?'details':'train');
    if(a.startsWith('review'))return this.show(coach(g,g.match.log.find(e=>e.shot===+a.slice(6)),this),'coach');
    if(a==='autoChalk'){
      this.autoChalk=!this.autoChalk;write('autoChalk',this.autoChalk);
      this.action('autoChalk',this.autoChalk);
      document.querySelector('[data-act="autoChalk"]').textContent=this.autoChalk?'已开启':'手动 · 默认';
      return;
    }
    if(a.startsWith('stick')){
      this.cueIndex=cueId(+a.slice(5));
      write('cue',this.cueIndex);this.action('cueChange',this.cueIndex);
      document.querySelectorAll('[data-act^="stick"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===a));
      $('cueHint').textContent=cues[this.cueIndex].label+' · 已换杆，返回球桌查看';
      return;
    }
    if(a.startsWith('pack-')){
      const [,role,id]=a.split('-');
      this.announcer.choose(role,id);
      document.querySelectorAll('[data-act^="pack-'+role+'-"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===a));
      if(id==='off'){$('voiceHint').textContent='已关闭该角色的语音';return;}
      this.action('soundOn');this.announcer.set(true);
      document.querySelector('[data-act="toggleVoice"]').textContent='已开启';
      const key=role==='ref'?'break':'zone',status=$('voiceHint');
      status.textContent='试听 · '+phrase(id,key);
      this.announcer.call(role,key,lines[key],true,t=>status.textContent=t);return;
    }
    if(['details','coach','call','resign'].includes(a))return this.open(a);
    if(a.startsWith('test'))return this.show(card(g,records().tests[+a.slice(4)]),'scores');
    if(a.startsWith('frame')){
      const m=records().frames[+a.slice(5)];
      return this.show('<h2>'+m.mode+' · '+player(m,m.winner)+'获胜</h2><p>'+m.date+' · '+m.reason+' · 局数 '+m.frames.join(' 比 ')+'</p>'+stats(m)+log(m),'scores');
    }
    if(a==='effects0'||a==='effects1'){
      this.action('soundOn');
      const compat=a==='effects1';
      document.querySelectorAll('[data-act^="effects"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===a));
      $('audioHint').textContent=compat?'试听兼容音效 · 碰球':'试听标准音效 · 碰球';
      setCompatible(compat);
      play('ball',3.2,0,0,0,0,pool(g));
      return;
    }
    if(a==='toggleVoice'){
      this.announcer.set(!this.announcer.enabled);
      if(this.announcer.enabled)this.action('soundOn');
      document.querySelector('[data-act="toggleVoice"]').textContent=this.announcer.enabled?'已开启':'已关闭';
      $('voiceHint').textContent='';
      return;
    }
    if(a==='listenVoice'){
      if(this.announcer.voices.ref==='off'){$('voiceHint').textContent='请先选择裁判语音';return;}
      this.action('soundOn');
      this.announcer.set(true);
      document.querySelector('[data-act="toggleVoice"]').textContent='已开启';
      $('voiceHint').textContent='试听 · '+phrase(this.announcer.voices.ref,'p4');
      const status=$('voiceHint');
      this.announcer.call('ref','p4',lines.p4,true,t=>{status.textContent=t;});return;
    }
    if(['light','heavy','thin','softCushion','cushion','tip','sink'].includes(a)){
      this.action('soundOn');
      enable();
      const [n,t]=({tip:[3,0],sink:[1.8,0],light:[.32,0],heavy:[3.2,0],thin:[.62,3.14],softCushion:[.55,0],cushion:[3.5,0]})[a];
      play(({tip:'cue',sink:'pocket',softCushion:'rail',cushion:'rail'})[a]||'ball',n,0,t,0,0,pool(g));return;
    }
    if(a==='begin')write('settings'+g.bed.mode,{...this.config,manualStroke:true});
    if(a==='next'&&g.drill.exam&&g.drill.index===7)return this.open('card');
    this.close();
    if(a!=='close')this.action(a,this.config);
  }
}
