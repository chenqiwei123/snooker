import { name, slogan } from './brand.js';
import { cues } from '../src/cues.js';
import { packs } from '../src/voicepack.js';
import { pool, targetName, player, cpu, over, needCall, pocketName } from '../src/rules.js';
import { title, lessons, task, examLength } from '../src/drills.js';
import { describe } from '../src/replay.js';
import { rest } from '../src/stroke.js';
const gold='#ffcf72', white='#fff9e9', mint='#69efc2', muted='#a9c9bf', ink='#071f1c';
export class Hud {
  constructor(c,s,box){
    this.c=c;this.s=s;this.hits=[];Object.assign(this,box);
  }
  box(x,y,w,h,fill,r=11,border){
    const c=this.c;r=Math.min(r,w/2,h/2);
    c.beginPath(); c.moveTo(x+r,y);
    c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
    c.fillStyle=fill;c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=1;c.stroke();}
  }
  dot(x,y,r,color){
    const c=this.c;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill();
  }
  text(t,x,y,size=15,color=white,align='center',bold=false,max){
    const c=this.c;
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    const font=n=>(bold?'bold ':'')+n+'px sans-serif';
    c.font=font(size);
    if(max&&c.measureText(t).width>max)c.font=font(Math.max(10,Math.floor(size*max/c.measureText(t).width)));
    c.fillText(t,x,y);
  }
  button(x,y,w,h,t,action,style=''){
    const accent=style==='on'||style==='gold';
    this.box(x,y,w,h,style==='gold'?gold:style==='on'?mint:style==='warn'?'#512d29':'#163933',Math.min(14,h*.32),accent?null:'#30544d');
    this.text(t,x+w/2,y+h/2+1,h>=48?18:15,accent?ink:style==='warn'?'#ffbb9b':white,'center',true,w-8);
    this.hits.push({type:'button',x,y,w,h,action});
  }
  row(y,items,h=40,x=16,w=this.w-32){
    const n=items.length,a=(w-(n-1)*7)/n;
    items.forEach(([t,f,k],i)=>this.button(x+(a+7)*i,y,a,h,t,f,k));
  }
  draw(){
    const {s,c,w,h,top,bottom}=this, g=s.g,d=g.drill,m=g.match,v=s.view,film=s.movie;
    this.hits.length=0;
    const x=w/2,base=h-bottom-144;
    const shade=c.createLinearGradient(0,0,0,top+120);
    shade.addColorStop(0,'#041613');shade.addColorStop(.7,'rgba(3,21,19,.93)');shade.addColorStop(1,'rgba(3,21,19,0)');
    c.fillStyle=shade;c.fillRect(0,0,w,top+120);
    if(this.logo){c.save();c.beginPath();c.arc(31,top+17,16,0,Math.PI*2);c.clip();c.drawImage(this.logo,15,top+1,32,32);c.restore();}
    const titleX=this.logo?56:16;
    this.text(name,titleX,top+18,19,gold,'left',true);
    this.text(pool(g)?'中式八球':'斯诺克',titleX+c.measureText(name).width+13,top+19,13,muted,'left');
    const head=top+46;
    const info=film?'线路回放  ·  '+describe(film.source):d?(d.exam?'测评 '+(d.index+1)+'/8':'练习')+'  ·  '+title(g,d.index):
      m?player(m,0)+'  '+m.score[0]+'  ∶  '+m.score[1]+'  '+player(m,1)+'   ·   局分 '+m.frames.join('–'):
      '自由练习    ·    '+g.shots+' 杆    /    已进 '+g.potted+' 球';
    this.text(info,x,head+6,17,white,'center',true,w-32);
    let line=s.message||(d?task(g):'点球桌瞄准，双指缩放，拖动力度条后击球');
    if(m?.winner==null&&m)line=(s.message?s.message+'  ':'')+player(m)+' · '+targetName(g)+(needCall(g)&&m.call>=0?' · '+pocketName(m.call)+'袋':'');
    if(s.placing)line=(s.message==='请在可摆区域内选择空位'?s.message:'点空位摆白球')+({D:' · D 区内',line:' · 开球线后',any:' · 全台'}[m?.hand]||'');
    if(g.moving)line=v.fixed?(v.gaze.manual?'手动观察':g.report.first?'跟随目标球 · 拖动可自由观察':'沿杆观察'):'击球中 · 力度 '+s.power+'%';
    if(film)line=film.message.replace('方向键','微调键');
    this.text(line,x,head+32,14,mint,'center',false,w-24);
    const bar=c.createLinearGradient(0,base-24,0,base+30);
    bar.addColorStop(0,'rgba(3,20,18,0)');bar.addColorStop(1,'#061c19');c.fillStyle=bar;c.fillRect(0,base-24,w,h-base+24);
    if(film){
      this.text(film.time.toFixed(1)+' / '+film.duration.toFixed(1)+' 秒    ·    白线 母球     金线 目标球',x,base+9,13,muted);
      this.box(18,base+30,w-36,5,'#315950');this.box(18,base+30,Math.max(3,(w-36)*film.time/film.duration),5,gold);
      this.row(base+50,[[film.playing?'暂停':film.time>=film.duration?'重播':'播放',()=>{if(film.time>=film.duration)film.seek(0);film.playing=!film.playing;},'on'],
        [film.speed+' 倍',()=>film.speed=film.speed===1?.5:film.speed===.5?.25:1],['从头看',()=>{film.seek(0);film.playing=true;}]]);
      this.row(base+98,[['返回球桌',()=>s.exitReplay(),'gold']]);
    }else if(s.locked||cpu(g)){
      this.text(cpu(g)&&!g.moving?'电脑正在瞄准…':s.returns?.length?'助教正在复位':'观察母球走位',x,base+55,17,gold);
      if(!s.locked)this.row(base+90,[['暂停比赛',()=>s.panel='home'],[g.report?'上一杆':'玩法',()=>g.report?s.replay():s.panel='help']]);
    }else if(m?.winner!=null||d?.done){
      this.text(d?(d.result.success?'挑战成功':'再练一次，找到手感'):player(m,m.winner)+(over(m)?' 赢得比赛':' 赢得本局'),x,base+15,20,gold,'center',true);
      const options=[['球房',()=>s.panel='home'],['看回放',()=>s.replay()]];
      if(d&&!d.exam)options.push(['重试',()=>s.start('lesson',d.index)]);
      this.row(base+49,options);
      this.row(base+97,[[d?(d.exam&&d.results.length===examLength?'查看成绩':'下一题'):(over(m)?'再来一场':'下一局'),()=>s.next(),'gold']]);
    }else{
      const action=d?'助教':m?'赛况':'训练';
      this.row(base,[
        ['球房',()=>{s.placing=false;s.panel='home';}],[action,()=>s.panel=d?'coach':m?'stats':'lessons'],
        [v.mode==='cue'?'起身':'趴下',()=>{s.placing=false;v.mode==='cue'?v.preset('top'):v.lower();},v.mode==='cue'?'on':''],
        [g.report?'回放':'玩法',()=>g.report?s.replay():s.panel='help']
      ],36);
      this.button(16,base+47,52,36,'−',()=>g.angle-=.00175);
      this.button(75,base+47,52,36,'＋',()=>g.angle+=.00175);
      this.button(134,base+47,87,36,'',()=>s.panel='spin');this.text('杆法',146,base+66,15,white,'left',true);
      this.dot(201,base+65,10,white);this.dot(201+7*s.spin.x,base+65-7*s.spin.y,3,'#c4412c');
      this.button(228,base+47,w-244,36,s.manual?'运杆 · 切换点按':'点按 · 切换运杆',()=>s.manual=!s.manual);
      if(s.placing&&!s.panel){
        this.row(base+91,[['取消摆球',()=>{s.placing=false;s.message='';},'on']]);
        return;
      }
      const end=w-(s.manual?28:119),left=28, y=base+118;
      const f=s.manual?(s.hand?.x??rest):(s.power-3)/97;
      this.box(left,y,end-left,6,'#36544e');this.box(left,y,Math.max(4,(end-left)*f),6,gold);
      this.dot(left+(end-left)*f,y+3,10,white);
      this.text(s.manual?'先向左拉杆，再快速向右推过金线':'力度  '+s.power+'%',left,y-16,13,gold,'left',true);
      if(s.manual){this.box(left+(end-left)*.94,y-9,3,24,gold);}
      this.hits.push({type:'power',left,size:end-left,x:12,y:y-22,w:end-left+29,h:48});
      if(!s.manual)this.button(w-101,base+93,85,48,needCall(g)&&m.call<0?'选袋':'击球',()=>s.fire(),'gold');
    }
    if(s.panel)this.modal();
  }
  modal(){
    const {w,h,c,s,top,bottom}=this,g=s.g,d=g.drill,m=g.match,k=s.panel,b=s.book,o=s.config;
    const close=()=>{s.placing=false;s.panel='';s.botTime=Date.now()+1100;};
    const open=panel=>()=>s.panel=panel;
    this.hits.length=0;c.fillStyle='rgba(0,10,9,.74)';c.fillRect(0,0,w,h);
    const a=top+42, available=h-a-bottom-12,step=Math.min(54,(available-80)/8.7);
    this.box(10,a,w-20,available,'#0b2421',22,'#44645b');
    const names={home:'球房',lessons:'经典球形',coach:'本杆助教',record:'我的战绩',spin:'母球击点',help:'玩法',match:'对战设置',stats:'本局赛况',call:'黑八指定袋口',confirm:'重新开局',concede:'本局认输'};
    names.equipment='我的球杆';names.speech='裁判与助教';
    this.text(names[k],29,a+32,22,gold,'left',true);
    this.button(w-91,a+14,63,36,'返回',close);
    let y=a+67;
    const row=(...items)=>{this.row(y,items,step-8,26,w-52);y+=step;};
    const note=(t,color=muted)=>{this.text(t,w/2,y+12,14,color,'center',false,w-54);y+=31;};
    const pick=(text,key,items)=>{note(text);row(...items.map(([t,val])=>[t,()=>o[key]=val,o[key]===val?'on':'']));};
    const start=(kind,i=0,mode=s.mode)=>{
      if((g.match&&g.match.winner==null||g.drill?.exam&&!g.drill.done||g.shots&&!m&&!d)&&s.panel!=='confirm'){
        this.nextAction=()=>{s.select(mode);s.start(kind,i);};s.panel='confirm';
      }else{s.select(mode);s.start(kind,i);}
    };
    if(k==='home'){
      note(slogan,gold);
      row(['中式八球',()=>start('free',0,'eight'),pool(g)?'on':''],['斯诺克',()=>start('free',0,'snooker'),!pool(g)?'on':'']);
      row(['电脑陪练',()=>{o.kind='cpu';s.panel='match';},'gold'],['同屏对战',()=>{o.kind='local';s.panel='match';},'gold']);
      row(['经典球形',open('lessons')],['八杆测评',()=>start('exam')],['战绩',open('record')]);
      row(['换球杆 · '+cues[s.cueIndex].name,open('equipment')],['语音包',open('speech')]);
      row(['玩法说明',open('help')],[s.sound?'声音 开':'声音 关',()=>{s.sound=!s.sound;if(s.sound)s.audio.unlock();else s.audio.pause();}]);
      if(!m&&!d)row(['摆白球',()=>{close();s.placing=true;s.view.preset('top');}],[s.assist?'辅助线 开':'辅助线 关',()=>s.assist=!s.assist],
        ['撤销',()=>{s.message=g.undo()?'已撤销上一杆':'暂无可撤销的击球';close();}] );
      if(m)row(['本局赛况',open('stats')]);
      if(d)row(['本杆提示',open('coach')]);
      row(['回到球桌',close,'on']);
      note('点击球种开新局 · 进度保存在这台设备');
    }else if(k==='equipment'){
      note('选择球杆，返回球桌后可趴下查看杆头');
      cues.forEach((spec,i)=>{
        const active=i===s.cueIndex;
        const left=26,right=w-26,height=step*1.55;
        this.box(left,y,right-left,height,active?'#184d40':'#112f2b',14,active?mint:'#30544d');
        this.text(spec.name,42,y+21,17,active?mint:white,'left',true);
        this.text(spec.label,w-43,y+21,14,muted,'right');
        const ty=y+height-20;
        const stick=(x,end,r,h,color)=>{
          c.fillStyle=color;c.beginPath();c.moveTo(x,ty-r);c.lineTo(end,ty-h);
          c.lineTo(end,ty+h);c.lineTo(x,ty+r);c.closePath();c.fill();
        };
        stick(44,55,3,3,spec.ferrule);stick(55,w*.55,3,5,spec.shaft);
        stick(w*.55,w-46,5,7,spec.butt);stick(w*.55,w*.55+5,5,5,spec.ring);
        stick(w-62,w-57,7,7,spec.ring);stick(41,44,3,3,'#5293bd');
        stick(54,w-49,.4,.7,'rgba(255,255,255,.28)');
        this.hits.push({type:'button',x:left,y,w:right-left,h:height,action:()=>s.chooseCue(i)});
        y+=height+10;
      });
      note('仅改变外观，击球力度和旋转规则保持一致');
      row(['使用'+cues[s.cueIndex].name+'球杆',close,'gold']);
    }else if(k==='speech'){
      note('点选即试听并保存，裁判和助教可分别设置');
      for(const [role,t] of [['ref','裁判 · 开球、换手、得分与判罚'],['coach','助教 · 练习、走位与清台提示']]){
        note(t,gold);
        row(...Object.entries(packs).map(([id,label])=>[label,()=>s.chooseVoice(role,id),s.voices[role]===id?'on':'']));
        y+=12;
      }
      note(s.sound?'比赛中始终保留文字提示':'声音总开关已关闭，选择声线会同时开启声音');
      row(['返回球桌',close,'gold']);
    }else if(k==='concede'){
      note('认输后，对手将赢得本局。');
      row(['继续比赛',close],['确认认输',()=>s.giveUp(),'warn']);
    }else if(k==='confirm'){
      note('开始新局会替换当前球桌，已记入的战绩保留。');
      row(['继续当前局',close],['开始新局',this.nextAction,'gold']);
    }else if(k==='match'){
      note((pool(g)?'中式八球':'斯诺克')+'  ·  '+(o.kind==='cpu'?'电脑陪练':'双人轮流击球'),gold);
      if(o.kind==='cpu')pick('陪练难度','level',[['入门',0],['进阶',1],['高手',2]]);
      pick('赛制','race',[['一局定胜负',1],['三局两胜',2],['五局三胜',3]]);
      if(pool(g))row([o.strict?'碰库规则 开':'碰库规则 关',()=>o.strict=!o.strict],[o.called?'黑八指袋 开':'黑八指袋 关',()=>o.called=!o.called]);
      else pick('红球数量','reds',[['6 颗',6],['10 颗',10],['15 颗',15]]);
      row([o.guide?'辅助线 开':'辅助线 关',()=>o.guide=!o.guide],[o.first?(o.kind==='cpu'?'电脑先手':'玩家 2 先手'):(o.kind==='cpu'?'我方先手':'玩家 1 先手'),()=>o.first=1-o.first]);
      row(['开始比赛',()=>start(o.kind),'gold']);
    }else if(k==='lessons'){
      for(let i=0;i<lessons.length;i+=2)row(...[i,i+1].map(j=>[(b.drills[s.mode+j]?'✓ ':'')+title(g,j),()=>start('lesson',j)]));
      note('完成一杆后，可回看白球与目标球路线');
    }else if(k==='spin'){
      note('点选白球上的击球位置，离球心越远旋转越强');
      const r=Math.min(115,(available-220)/2),x=w/2,cy=y+r+19;
      const ball=c.createRadialGradient(x-r*.3,cy-r*.4,1,x,cy,r);
      ball.addColorStop(0,'#ffffff');ball.addColorStop(.7,'#f7f2dd');ball.addColorStop(1,'#afac98');
      this.dot(x,cy,r,ball);
      this.text('高杆',x,cy-r+23,14,ink);this.text('低杆',x,cy+r-23,14,ink);
      this.text('左',x-r+21,cy,14,ink);this.text('右',x+r-21,cy,14,ink);
      this.dot(x+s.spin.x*r*.73,cy-s.spin.y*r*.73,9,'#d94027');
      this.hits.push({type:'spin',x:x-r,y:cy-r,w:r*2,h:2*r,r:r*.73,cx:x,cy});
      y=cy+r+19;
      row(['恢复中杆',()=>s.spin={x:0,y:0}],['确定',close,'gold']);
    }else if(k==='coach'){
      note(task(g),gold);
      if(!d.exam){
        const lesson=lessons[d.index][2].replace('方向键','微调键');
        for(let i=0;i<lesson.length;i+=20)note(lesson.slice(i,i+20),white);
        if(d.solution)row(['看慢动作',()=>s.replay(true)],['参考瞄准',()=>{s.hint();close();},'gold']);
        row(['重练本题',()=>s.start('lesson',d.index)],['其他球形',open('lessons')]);
      }else note('测评时关闭辅助线和参考瞄准。');
    }else if(k==='record'){
      note('完赛 '+b.frames+' 局   ·   玩家一胜 '+b.wins+' 局');
      note('已通过 '+Object.keys(b.drills).filter(t=>t.startsWith(s.mode)).length+' / 14 个经典球形');
      const r=b.tests[0];
      if(r){
        note('最近测评 · '+(r.mode==='eight'?'中八':'斯诺克')+'  '+r.score+' 分  '+r.grade,gold);
        r.sections.forEach(t=>note(t.name+'    '+t.rate+'%'));
        row(['推荐练习 · '+lessons[r.recommend][0],()=>start('lesson',r.recommend,r.mode),'on']);
      }else note('完成八杆测评，看看哪里还需要练习。');
      row(['开始八杆测评',()=>start('exam'),'gold']);
    }else if(k==='stats'){
      note('第 '+m.number+' 局  ·  '+m.race+' 局先胜  ·  '+m.frames.join(' 比 '),gold);
      for(let i=0;i<2;i++)note(player(m,i)+'   '+m.stats[i].shots+' 杆    进球 '+m.stats[i].pots+'    犯规 '+m.stats[i].fouls);
      m.log.slice(-3).forEach(t=>note('第 '+t.shot+' 杆  '+t.summary));
      if(m.hand&&!cpu(g))row(['摆白球',()=>{close();s.placing=true;s.view.preset('top');},'on']);
      if(needCall(g)&&!cpu(g))row(['指定黑八袋口',open('call')]);
      if(!cpu(g)&&m.winner==null)row(['本局认输',open('concede'),'warn']);
    }else if(k==='call'){
      note('按俯视球桌的位置选袋，选好后再击球。');
      for(const ids of [[2,1],[3,0],[5,4]])row(...ids.map(p=>[pocketName(p),()=>{m.call=p;close();s.view.preset('top');},m.call===p?'on':'']));
    }else{
      for(const t of ['点球桌定方向，双指捏合可缩放。','点击 − / ＋，每次微调约 0.1°。','趴下击球后跟随首碰球，拖动可接管视线。','目标球落袋、球停或满三秒自动起身。','点杆法，击点偏上为跟杆，偏下为拉杆。','点按模式先拖力度条，再按击球。','运杆模式先向左拉，再向右推过金线。','比赛中点赛况可摆自由球或查看罚分。','自由练习点训练，可学翻袋、借球和走位。'])note(t);
      row(['开始练习',close,'gold']);
    }
  }
}
