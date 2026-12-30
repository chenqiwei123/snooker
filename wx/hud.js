import {choices,drawZone,prompt,placementHint,zone} from '../src/placement.js';
import { name, slogan } from './brand.js';
import { cues } from '../src/cues.js';
import { packs } from '../src/voicepack.js';
import { label, pool, targetName, player, cpu, over, needCall, pocketName } from '../src/rules.js';
import { title, lessons, task, examLength, clearanceTip } from '../src/drills.js';
import { describe } from '../src/replay.js';
import { rest, gate } from '../src/stroke.js';
import { patterns,soloLine,soloGuide,remaining } from '../src/solo.js';
const gold='#ffcf72', white='#fff9e9', mint='#69efc2', muted='#a9c9bf', ink='#071f1c';
export class Hud {
  constructor(c,s,box){
    this.c=c;this.s=s;this.hits=[];Object.assign(this,box);
  }
  box(x,y,w,h,fill,r=11,border){
    if(!(w>0&&h>0))return;
    const c=this.c;r=Math.max(0,Math.min(r,w/2,h/2));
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
  // A vertical rail of 42px icon buttons at the left or right edge, bottom aligned just above the
  // power bar so the thumb finds it in the same place every time.
  rail(base,items,left,lift=0){
    const size=42,gap=7,x=left?9:this.w-9-size;
    let y=base+88-lift-items.length*(size+gap)+gap;
    for(const [kind,action,style,label,name] of items){this.icon(kind,x,y,size,action,style,label,name);y+=size+gap;}
  }
  icon(kind,x,y,size,action,style='',label,name){
    const c=this.c,cx=x+size/2,cy=y+size/2,k=size/2-7;
    const accent=style==='on',warn=style==='warn';
    const ink=accent?mint:warn?'#ffbb9b':style==='gold'?gold:white;
    this.box(x,y,size,size,accent?'#0f3f37ea':'#08211de6',size*.32,accent?mint:'#30544d');
    c.save();c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=1.8;c.lineCap='round';c.lineJoin='round';
    if(kind==='home'){
      c.beginPath();c.moveTo(cx-k,cy-1);c.lineTo(cx,cy-k*1.02);c.lineTo(cx+k,cy-1);c.stroke();
      c.beginPath();c.moveTo(cx-k*.7,cy-1);c.lineTo(cx-k*.7,cy+k);c.lineTo(cx+k*.7,cy+k);c.lineTo(cx+k*.7,cy-1);c.stroke();
    }else if(kind==='rack'){
      this.dot(cx,cy-k*.42,k*.2,ink);this.dot(cx-k*.44,cy+k*.34,k*.2,ink);this.dot(cx+k*.44,cy+k*.34,k*.2,ink);
      this.dot(cx,cy+k*.86,k*.15,'rgba(255,255,255,.5)');
    }else if(kind==='prone'){
      c.beginPath();c.moveTo(cx-k,cy+k*.66);c.lineTo(cx+k*.95,cy-k*.66);c.stroke();
      this.dot(cx-k*.62,cy+k*.78,k*.21,ink);
    }else if(kind==='stand'){
      c.beginPath();c.moveTo(cx,cy+k*.92);c.lineTo(cx,cy-k*.6);c.stroke();
      c.beginPath();c.moveTo(cx-k*.5,cy-k*.12);c.lineTo(cx,cy-k*.72);c.lineTo(cx+k*.5,cy-k*.12);c.stroke();
    }else if(kind==='help'){
      c.beginPath();c.arc(cx,cy-k*.22,k*.46,Math.PI*.92,Math.PI*.28);c.stroke();
      this.dot(cx,cy+k*.62,k*.15,ink);
    }else if(kind==='replay'){
      c.beginPath();c.moveTo(cx-k*.55,cy-k*.82);c.lineTo(cx+k*.72,cy);c.lineTo(cx-k*.55,cy+k*.82);c.closePath();c.fill();
    }else if(kind==='spin'){
      c.beginPath();c.arc(cx,cy,k*.92,0,Math.PI*2);c.stroke();
      const sp=this.s.spin||{x:0,y:0};
      this.dot(cx+sp.x*k*.55,cy-sp.y*k*.55,k*.23,'#e2543c');
    }else if(kind==='chalk'){
      c.beginPath();c.moveTo(cx-k*.82,cy+k*.34);c.lineTo(cx-k*.3,cy-k*.34);c.lineTo(cx+k*.82,cy-k*.34);c.lineTo(cx+k*.3,cy+k*.34);c.closePath();c.stroke();
    }else if(kind==='minus'||kind==='plus'){
      c.beginPath();c.moveTo(cx-k*.62,cy);c.lineTo(cx+k*.62,cy);c.stroke();
      if(kind==='plus'){c.beginPath();c.moveTo(cx,cy-k*.62);c.lineTo(cx,cy+k*.62);c.stroke();}
    }
    c.restore();
    if(label)this.text(label,cx,y+size-8,9,style==='gold'?gold:muted,'center');
    this.hits.push({type:'button',x,y,w:size,h:size,action,name});
  }
  draw(){
    const {s,c,w,h,top,bottom}=this, g=s.g,d=g.drill,m=g.match,v=s.view,film=s.movie;
    this.hits.length=0;
    const x=w/2,base=h-bottom-144;
    if(s.tips.job){
      this.box(18,base+49,w-36,73,'#061b20ec',19);
      this.text('轻擦皮头 · 正在上粉',x,base+76,16,gold);
      this.box(35,base+96,(w-70)*s.tips.job.progress,4,mint,2);
      return;
    }
    if(s.placing&&!s.panel){
      if(!s.ready){this.text('助教正在摆球',x,h-bottom-34,15,gold);return;}
      drawZone(c,v,g);
      this.box(10,top,w-20,39,'#08191be6',16);
      this.text(prompt(g),x,top+20,15,gold,'center',true,w-46);
      const msg=s.placeError?'位置无效，保留上次合法落点':placementHint(g);
      this.text(msg,x,h-bottom-69,13,s.placeError?'#ffbb9b':mint,'center',true,w-26);
      this.row(h-bottom-48,choices(g).map(([key,txt])=>[txt,()=>s.confirmPosition(key),key==='ok'?'gold':'']),43);
      return;
    }
    if(v.walk?.defer){
      this.text(v.walk.moving?'选手走向出杆位…':'已就位 · 准备俯身',x,base+26,16,gold);
      return;
    }
    if(v.visit&&!s.panel){
      const width=Math.min(w-16,510),left=x-width/2,foot=h-bottom-8;
      const buttons=[['打招呼',()=>v.interact('greet')],['聊球形',()=>v.interact('tip')]];
      if(g.report)buttons.push(['评上一杆',()=>v.interact('last')]);
      if(v.real)buttons.push([v.visit.bar?'看球手':'去吧台',()=>v.interact('swap')]);
      buttons.push(['回球桌',()=>v.interact('back'),'gold']);
      this.box(left,foot-113,width,113,'#08191bf0',20);
      const caption=(v.visit.bar?'吧台':'球手')+'  ·  '+v.visit.text;
      c.font='15px sans-serif';
      const two=c.measureText(caption).width>width-24;
      let n=two?Math.ceil(caption.length/2):caption.length;
      if(two){
        for(let shift=0;shift<6;shift++){
          const mark=[n+shift,n-shift].find(i=>/[。！？，、]/.test(caption[i-1]));
          if(mark){n=mark;break;}
        }
        while(/[。！？，、]/.test(caption[n]))n++;
      }
      this.text(caption.slice(0,n),x,foot-(two?91:80),15,gold,'center',false,width-18);
      if(two)this.text(caption.slice(n),x,foot-69,14,white,'center',false,width-18);
      this.row(foot-49,buttons,41,left+7,width-14);
      return;
    }
    if(v.walk&&!s.panel){
      if(g.moving||s.returns?.length){
        this.text('观察走位',x,base+110,14,white);return;
      }
      this.box(12,top,Math.min(252,w-100),33,'#08191bcb',16);
      this.text(name,24,top+17,14,gold,'left',true);
      const score=m?player(m)+'  '+m.score.join(' ∶ '):(pool(g)?'中式八球':'斯诺克')+' · '+g.shots+' 杆';
      this.text(score,124,top+17,13,white,'left',false,w-225);
      const level=Math.round(s.tips.at(s.cueIndex)*100);
      const note=m?.breakWarning===m?.turn&&m&&!g.shots?'裁判提醒 · 再次开球散球不足将判负':v.walk.selected&&v.walk.moving?'正在走位 · 轻点台面停下':g.report?.tip?.miscue?'上一杆呲杆 · 擦粉后再试':'左右拖动绕台 · 松手即停 · 点台面走位';
      const width=Math.min(w-20,540),left=(w-width)/2;
      this.box(left,base+41,width,105,'#08191be0',20);
      this.text(note,x,base+63,14,white,'center',false,width-12);
      this.row(base+87,[['左移',()=>{}],['右移',()=>{}],
        [v.walk.nextView,()=>v.walk.cycle()],['粉'+level+'%',()=>s.chalk(),level<45?'warn':''],
        ['全桌',()=>{v.playerLed=false;v.preset('top');}],['趴台',()=>v.lower(),'gold']],44,left+8,width-16);
      this.hits[0].step=1;this.hits[1].step=-1;
      if(v.interact&&!v.rise&&s.ready)this.button(w-82,top+39,70,35,'互动',()=>v.interact('open'));
      if(g.report?.start&&s.ready&&!v.rise&&!g.drill?.exam)this.button(w-103,top+80,91,35,'上一杆对比',()=>s.replay(),'on');
      if(zone(g)&&!cpu(g))this.button(14,top+38,82,35,'摆母球',()=>{v.preset('top');s.placing=true;s.placeError=false;},'on');
      return;
    }
    if(v.entry){
      this.box(w/2-69,h-bottom-57,138,39,'#08191bce',18);
      this.text(v.entry.lean>0?'俯身瞄准':'走向出杆位',x,h-bottom-38,15,gold);return;
    }
    if(v.detail){
      const y=h-bottom-63;
      this.box(12,y-34,w-24,86,'#071a1bcf',24);
      this.text(label(g,v.detail.index)+'  ·  拖动环视，双指缩放',x,y-14,14,white);
      this.row(y,[['上一颗',()=>v.inspectBall(-1)],['下一颗',()=>v.inspectBall(1)],['回到球桌',()=>v.detail=null,'gold']],42,22,w-44);
      return;
    }
    // While the balls run and during the beat where the player stays on the cloth watching them,
    // the table owns the whole screen: no header, no observation captions, no shade bars, no side
    // buttons. The HUD comes back by itself once the player stands up to walk to the next stance.
    if((g.moving||s.cine)&&!film&&!s.panel&&s.cine?.phase!=='stroll')return;
    const low=v.mode==='cue'&&!s.panel&&!s.orbit&&!s.placing&&!film&&!d?.done&&m?.winner==null&&!cpu(g);
    if(low){
      // Leave the line from the white to the far rail completely clear.
      // Tools and scores are still available through the bottom row.
      if(s.drag?.type==='look'||s.drag?.type==='zoom'||s.drag?.type==='aim'&&s.drag.moved)return;
      if(v.scanning){
        this.button(x-55,h-bottom-42,110,38,'回正瞄准',()=>v.finishScan(),'on');
        return;
      }
      if(s.hand){this.power(base,true);return;}
      const y=h-bottom-43;
      if(v.immersive){
        this.button(12,y,86,40,'显示面板',()=>v.immersive=false);
        this.button(106,y,62,40,'起身',()=>v.station?v.stand():v.preset('top'));
        this.button(176,y,62,40,'看球',()=>v.startScan(),'on');
      }else{
        const items=this.tools();
        const spacing=4,size=Math.min(42,(w-16-spacing*8)/9);
        const start=(w-9*size-8*spacing)/2;
        items.forEach(([kind,fn,style,label,id],i)=>this.icon(kind,start+i*(size+spacing),y,size,fn,style,label,id));
        this.button(start+8*(size+spacing),y,size,size,'看球',()=>v.startScan(),'on');
      }
      this.power(base,true);
      return;
    }
    const shade=c.createLinearGradient(0,0,0,top+(film?148:120));
    shade.addColorStop(0,'#041613');shade.addColorStop(.7,'rgba(3,21,19,.93)');shade.addColorStop(1,'rgba(3,21,19,0)');
    c.fillStyle=shade;c.fillRect(0,0,w,top+(film?148:120));
    if(this.logo){c.save();c.beginPath();c.arc(31,top+17,16,0,Math.PI*2);c.clip();c.drawImage(this.logo,15,top+1,32,32);c.restore();}
    const titleX=this.logo?56:16;
    this.text(name,titleX,top+18,19,gold,'left',true);
    this.text(pool(g)?'中式八球':'斯诺克',titleX+c.measureText(name).width+13,top+19,13,muted,'left');
    const head=top+46;
    const info=film?'线路回放  ·  '+describe(film.source):d?.solo?d.name+'  ·  余 '+remaining(g).length+' 颗    连进 '+d.run+'    最佳 '+d.best:d?(d.exam?'测评 '+(d.index+1)+'/8':'练习')+'  ·  '+title(g,d.index):
      m?player(m,0)+'  '+m.score[0]+'  ∶  '+m.score[1]+'  '+player(m,1)+'   ·   局分 '+m.frames.join('–'):
      '自由练习    ·    '+g.shots+' 杆    /    已进 '+g.potted+' 球';
    this.text(info,x,head+6,17,white,'center',true,w-32);
    let line=d?.solo?soloLine(g):s.message||(d?task(g):'点球桌瞄准 · 按住力度条下拉再上推');
    if(m?.winner==null&&m)line=(s.message?s.message+'  ':'')+player(m)+' · '+targetName(g)+(needCall(g)&&m.call>=0?' · '+pocketName(m.call)+'袋':'');
    if(s.placing)line=(s.message==='请在可摆区域内选择空位'?s.message:'点空位摆白球')+({D:' · D 区内',line:' · 开球线后',any:' · 全台'}[m?.hand]||'');
    if(g.moving)line='击球中 · 力度 '+s.power+'%';
    if(film){
      line=film.summary;
      const tipX=w-35,tipY=top+19;
      this.dot(tipX,tipY,18,'#fff8dd');
      if(film.index){
        const a=tipX+11*film.original.side,b=tipY-11*film.original.top;
        this.dot(a,b,4.5,'#d35740');this.dot(a,b,2.5,'#fff8dd');
      }
      this.dot(tipX+11*film.source.side,tipY-11*film.source.top,3,'#004338');
      const words=film.message.replace('方向键','微调键');
      c.font='13px sans-serif';
      const n=c.measureText(words).width>w-20?Math.ceil(words.length/2):words.length;
      this.text(words.slice(0,n),x,head+54,13,white,'center',false,w-16);
      if(n<words.length)this.text(words.slice(n),x,head+72,13,white,'center',false,w-16);
    }
    this.text(line,x,head+32,14,mint,'center',false,w-24);
    const bar=c.createLinearGradient(0,base-24,0,base+30);
    bar.addColorStop(0,'rgba(3,20,18,0)');bar.addColorStop(1,'#061c19');c.fillStyle=bar;c.fillRect(0,base-24,w,h-base+24);
    if(film){
      this.box(6,base-39,w-12,44,'#061c19eb',14);
      this.row(base-36,film.options.map((t,i)=>[t,()=>s.selectTrial(i),film.index===i?'on':'']),36,10,w-20);
      this.text(film.time.toFixed(1)+' / '+film.duration.toFixed(1)+' 秒  ·  '+(film.sideStudy?film.legend:film.index?'红线原杆  白线试打  金线目标球':'只改上下击点  ·  白线母球  金线目标球'),x,base+15,12,muted,'center',false,w-22);
      this.box(18,base+30,w-36,5,'#315950');this.box(18,base+30,Math.max(3,(w-36)*film.time/film.duration),5,gold);
      this.row(base+50,[[film.playing?'暂停':film.time>=film.duration?'重播':'播放',()=>{if(film.time>=film.duration)s.seekMovie(0);film.playing=!film.playing;},'on'],
        [film.speed+' 倍',()=>film.speed=film.speed===1?.5:film.speed===.5?.25:1],['从头看',()=>{s.seekMovie(0);film.playing=true;}]]);
      const actions=[['返回球桌',()=>s.exitReplay(),'gold']];
      if(film.original.physics)actions.unshift([film.switchLabel,()=>{film.sideStudy=!film.sideStudy;s.selectTrial(0);}]);
      if(film.source.firstTime)actions.unshift(['看首碰',()=>{film.playing=false;s.seekMovie(film.source.firstTime); }]);
      this.row(base+98,actions);
    }else if(s.orbit){
      this.text((v.real?'江景球房':'经典球房')+'  ·  拖动环视，双指缩放',x,base+22,16,gold);
      this.row(base+57,[[v.real?'切到经典':'切到江景',()=>v.setRoom(!v.real,false)],
        ['俯视球桌',()=>{v.preset('top');s.orbit=false;}],['回到击球',()=>s.orbit=false,'gold']]);
    }else if(s.locked||cpu(g)){
      if(!s.locked)this.row(base+90,[['暂停比赛',()=>s.panel='home'],[g.report?'上一杆':'玩法',()=>g.report?s.replay():s.panel='help']]);
    }else if(d?.solo&&d.done){
      this.text(d.result.success?'完成练习 · '+g.shots+' 杆':'白球落袋 · 试着避开袋口',x,base+17,18,gold);
      this.row(base+50,[['换球形',()=>s.panel='solo'],['回放',()=>s.replay()],['重打尾球',()=>s.practice(null,-1,true)]]);
      this.row(base+99,[['重摆原形',()=>s.practice(d.initial,d.index),'gold']]);
    }else if(m?.winner!=null||d?.done){
      this.text(d?(d.result.success?'挑战成功':'再练一次，找到手感'):player(m,m.winner)+(over(m)?' 赢得比赛':' 赢得本局'),x,base+15,20,gold,'center',true);
      const options=[['球房',()=>s.panel='home'],['看回放',()=>s.replay()]];
      if(d&&!d.exam)options.push(['重试',()=>s.start('lesson',d.index)]);
      this.row(base+49,options);
      this.row(base+97,[[d?(d.exam&&d.results.length===examLength?'查看成绩':'下一题'):(over(m)?'再来一场':'下一局'),()=>s.next(),'gold']]);
    }else{
      if(d?.solo&&d.info)this.text(d.info,x,base-15,13,gold,'center',true,w-25);
      const controls=this.tools();
      this.rail(base,controls.slice(0,4),true,200);
      this.rail(base,controls.slice(4),false,200);
      if(s.placing&&!s.panel){
        this.row(base+91,[['取消摆球',()=>{s.placing=false;s.message='';},'on']],36,74,w-160);
        return;
      }
      this.power(base);
    }
    if(s.panel)this.modal();
  }
  tools(){
    const {s}=this,g=s.g,d=g.drill,m=g.match,v=s.view,prone=v.mode==='cue',level=s.tips.at(s.cueIndex);
    return [
      ['home',()=>{s.placing=false;s.panel='home';},'','','球房'],
      ['rack',()=>{s.panel=d?'coach':m?'stats':'solo';},d?.solo?'on':'','',d?.solo?'教练':d?'助教':m?'赛况':'练球'],
      [prone?'stand':'prone',()=>{s.placing=false;if(prone){s.restance=false;if(v.station)v.stand();else v.preset('top');}else v.lower();},prone?'on':'','',prone?'起身':'趴下'],
      [g.report?'replay':'help',()=>g.report?s.replay():s.panel='help','','',g.report?'回放':'玩法'],
      ['spin',()=>s.panel='spin','','','杆法'],
      ['chalk',()=>s.chalk(),level<.45?'warn':'gold',Math.round(level*100)+'%','擦巧粉'],
      ['minus',()=>v.aimAngle(g.angle-.00175),'','','−'],
      ['plus',()=>v.aimAngle(g.angle+.00175),'','','＋']
    ];
  }
  power(base,low=false){
      const {w,s}=this,g=s.g,m=g.match;
      if(needCall(g)&&m.call<0){
        if(low)this.button(w/2-45,base+47,90,40,'选袋',()=>s.panel='call','gold');
        else this.button(18,base+94,w-36,43,'选袋',()=>s.panel='call','gold');
        return;
      }
      // A vertical stroke bar on the handed side of the screen: drag down to draw the cue back,
      // push up past the gold line to strike. Right-handed players get it on the right edge.
      const edge=low?26:72,cx=s.side==='left'?edge:w-edge,top=base-104,bottom=base+78,size=bottom-top;
      const clamp01=x=>Math.max(0,Math.min(1,x));
      const f=clamp01(s.hand?.x??rest),y=bottom-size*f;
      this.box(cx-4,top,8,size,'#36544e',4);
      this.box(cx-4,y,8,Math.max(2,bottom-y),gold,4);
      const gy=bottom-size*gate;
      this.box(cx-8,gy-1,16,3,gold);
      this.dot(cx,y,7,white);
      const draw=s.hand?Math.round(Math.max(0,s.hand.gap-.012)*100):0;
      this.text(s.hand?'回拉 '+draw+' cm · 向上推过金线出杆':'按住滑块向下回拉，再向上推过金线',w/2,low?base+83:base+108,12,gold,'center',true,w-88);
      this.hits.push({type:'power',axis:'y',left:cx-17,size,bottom,x:cx-17,y:top,w:34,h:size});
  }
  modal(){
    const {w,h,c,s,top,bottom}=this,g=s.g,d=g.drill,m=g.match,k=s.panel,b=s.book,o=s.config;
    const close=()=>{s.placing=false;s.panel='';s.botTime=Date.now()+1100;};
    const open=panel=>()=>s.panel=panel;
    this.hits.length=0;c.fillStyle='rgba(0,10,9,.74)';c.fillRect(0,top+39,w,h-top-39);
    const a=top+42, available=h-a-bottom-12,step=k==='home'?Math.min(54,(available-130)/8):Math.min(54,(available-80)/8.7);
    this.box(10,a,w-20,available,'#0b2421',22,'#44645b');
    const names={home:'球房',acoustics:'听辨球声',lessons:'经典球形',coach:'本杆助教',record:'我的战绩',spin:'母球击点',help:'玩法',match:'对战设置',stats:'本局赛况',call:'黑八指定袋口',confirm:'重新开局',concede:'本局认输'};
    names.solo='单人练球';if(d?.solo)names.coach='随台教练';names.equipment='我的球杆';names.speech='裁判与助教';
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
    if(k==='solo'){
      const saved=s.savedShapes[s.mode];
      row(['导入比赛球形图片',()=>{s.editBoard();s.editor.importPhoto();},'on']);
      row(['自由摆球',()=>s.editBoard(),'gold'],saved?['我的球形',()=>s.editBoard(saved)]:['从空台开始',()=>{
        s.editBoard();s.editor.points.fill(null,1);
      }]);
      for(let j=0;j<patterns.length;j+=2){
        const cw=(w-60)/2,ch=step*1.39;
        for(const i of [j,j+1]){
          const l=26+(i-j)*(cw+8),[name,,dots]=patterns[i],on=d?.solo&&d.index===i;
          this.box(l,y,cw,ch-7,on?'#174a41':'#11352f',12,on?mint:'#2e554c');
          const tw=Math.min(cw*.39,(ch-17)*1.82),th=tw*.5,cy=y+(ch-7)*.5,cx=l+10+tw*.5;
          this.box(l+10,cy-th/2,tw,th,pool(g)?'#185979':'#14634b',4,'#917356');
          for(const [u,v] of dots)this.dot(cx+u*tw*.45,cy+v*th*.43,dots.length>9?1.3:2,gold);
          this.dot(cx-.17*tw,cy+.266*th,1.9,white);
          const mid=l+(cw+tw+12)/2;
          this.text(name,mid,cy-8,15,on?mint:white,'center',true,cw-tw-21);
          this.text(dots.length+' 球',mid,cy+11,12,muted);
          this.hits.push({x:l,y,w:cw,h:ch-7,type:'button',action:()=>s.practice(null,i)});
        }
        y+=ch;
      }
      note('金环是目标球，青环是下一球，大金圈是白球落点');
      row(['经典单项 · 14 组',open('lessons')],['八杆测评',()=>start('exam')]);
      row(['返回球桌',close]);
    }else if(k==='home'){
      note(slogan,gold);
      row(['中式八球',()=>start('free',0,'eight'),pool(g)?'on':''],['斯诺克',()=>start('free',0,'snooker'),!pool(g)?'on':'']);
      row(['电脑陪练',()=>{o.kind='cpu';s.panel='match';},'gold'],['同屏对战',()=>{o.kind='local';s.panel='match';},'gold']);
      row(['单人练球',()=>{if((m&&m.winner==null)||(d?.exam&&!d.done)){
        this.nextAction=()=>{s.start('free');s.panel='solo';};s.panel='confirm';
      }else s.panel='solo';},'on'],['八杆测评',()=>start('exam')],['战绩',open('record')]);
      row(['换球杆 · '+cues[s.cueIndex].name,open('equipment')],['语音包',open('speech')]);
      row(['玩法说明',open('help')],['听辨球声',open('acoustics')],[s.sound?'声音 开':'声音 关',()=>{s.sound=!s.sound;if(s.sound)s.audio.unlock();else s.audio.pause();}]);
      if(!m&&!d)row(['摆白球',()=>{close();s.placing=true;s.view.preset('top');}],[s.assist?'辅助线 开':'辅助线 关',()=>s.assist=!s.assist],
        ['撤销',()=>{s.message=g.undo()?'已撤销上一杆':'暂无可撤销的击球';close();}] );
      if(m)row(['本局赛况',open('stats')]);
      if(d)row(['本杆提示',open('coach')]);
      const back=['回到球桌',close,'on'];
      if(s.view.setRoom){
        const v=s.view;
        if(s.ready)row(['绕台看球',()=>{close();v.playerLed=true;v.walkAround();},'gold'],['沉浸趴台',()=>{close();v.immerse();},'on'],['球面特写',()=>{close();v.inspectBall();}]);
        row([v.real?'切到经典':'切到江景',()=>{close();v.setRoom(!v.real);},'gold'],
          ['环视球房',()=>{close();s.orbit=true;v.preset('free');v.pitch=.23;v.azimuth=-.34;}],back);
      }else row(back);
      note(s.view.setRoom?'沉浸趴台会临时关闭辅助线，起身恢复':'当前使用平面球桌 · 3D 球房需要 WebGL 2');
    }else if(k==='equipment'){
      note('每支球杆单独记录粉量，趴下可看杆头');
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
      row([s.tips.automatic?'自动擦巧粉 · 开':'自动擦巧粉 · 关',()=>{s.tips.automatic=!s.tips.automatic;s.save();},s.tips.automatic?'on':'']);
      note('运杆方向决定球杆在画面的哪一侧，也决定力度条的左右位置',gold);
      row(['运杆在右',()=>s.setSide('right'),s.side==='right'?'on':''],['运杆在左',()=>s.setSide('left'),s.side==='left'?'on':'']);
      row(['使用'+cues[s.cueIndex].name+'球杆',close,'gold']);
    }else if(k==='acoustics'){
      const hear=(text,type,v,tangent=0)=>[text,()=>{
        s.sound=true;s.audio.unlock();s.demo=null;
        if(type==='roll')s.demo={v,start:Date.now()};
        else s.effects(type,v,0,tangent,0,0);
        s.save();
      }];
      note('点选试听会开启声音，不会改变球位');
      note('撞球时听清脆的碰击，薄切时声音更轻',gold);
      row(hear('轻碰','ball',.32),hear('正撞','ball',3.35),hear('薄切','ball',.66,3.28));
      note('碰库时听橡胶和木框的低音',gold);
      row(hear('轻碰库','rail',.54),hear('重碰库','rail',3.76));
      note('滚动时听台呢摩擦声随球速减弱',gold);
      row(hear('慢滚','roll',.52),hear('快滚','roll',3.8));
      row(hear('出杆','cue',3),hear('落袋','pocket',1.6));
      row(['返回球房',open('home'),'on']);
    }else if(k==='speech'){
      note('点选即试听并保存，裁判和助教可分别设置');
      for(const [role,t] of [['ref','裁判 · 开球、换手、得分与判罚'],['coach','助教 · 练习、走位与清台提示']]){
        note(t,gold);
        const pack=id=>[packs[id],()=>s.chooseVoice(role,id),s.voices[role]===id?'on':''];
        row(pack('m'),pack('f'),pack('off'));row(pack('en'),pack('ef'));
        y+=12;
      }
      note(s.sound?'中文与英文均可离线播放':'选择声线会同时开启声音');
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
      row(['自由摆球 · 清台练习',open('solo')]);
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
    }else if(k==='coach'&&d?.solo){
      const compact=(t,color=muted)=>{
        this.text(t,w/2,y+step*.25,14,color,'center',false,w-50);y+=step*.56;
      };
      soloGuide(g).forEach((t,i)=>compact(t,i===0?gold:i===5?mint:white));
      if(d.info)compact('上杆 · '+d.info,gold);
      if(d.solution)row(['慢动作示范',()=>s.replay(true)],['参考瞄准',()=>{s.hint();close();},'gold']);
      row([d.coaching?'提示线 开':'提示线 关',()=>{d.coaching=!d.coaching;s.save();}],
        ['调整摆球',()=>s.editBoard()]);
      row(...(d.before?[['重打上杆',()=>s.practice(null,-1,true)]]:[]),['重摆原形',()=>s.practice(d.initial,d.index)]);
      row(['换球形',open('solo')],['自己打',close,'on']);
    }else if(k==='coach'){
      note(task(g),gold);
      if(!d.exam){
        const lesson=d.order&&!d.done?clearanceTip(g):lessons[d.index][2].replace('方向键','微调键');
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
      for(const ids of [[2,1],[3,0],[5,4]])row(...ids.map(p=>[pocketName(p),()=>{m.call=p;close();if(!s.view.station)s.view.preset('top');},m.call===p?'on':'']));
    }else{
      for(const t of ['点球桌定方向，双指捏合可缩放。','趴下后横拖微调，点看球可自由转头。','竖拖也可抬眼低头，点回正瞄准继续。','点击 − / ＋，每次微调约 0.1°。','趴下击球后跟随首碰球，拖动可接管视线。','绕台时按站位趴下，起身后留在原位。','点杆法，击点偏上为跟杆，偏下为拉杆。','擦巧粉补充抓力，减少偏杆打滑。','按住力度条向下回拉，再向上推过金线。','运杆在右或在左，可在我的球杆里切换。','比赛中点赛况可摆自由球或查看罚分。','白色通道看母球，金色看首碰球。','在练球中导入全台图，校准后可手动调整。'])note(t);
      row(['开始练习',close,'gold']);
    }
  }
}
