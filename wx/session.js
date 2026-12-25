import { Practice, step, clamp } from '../src/game.js';
import { begin, allowedPlace, cpu, needCall, over, defaults, adjudicate, concede } from '../src/rules.js';
import { lessons, setup, assess, reportCard, examLength } from '../src/drills.js';
import { verdict, opening, feedback } from '../src/referee.js';
import { Replay, demonstration } from '../src/replay.js';
import { plan } from '../src/coach.js';
import { cueId } from '../src/cues.js';
import { callFor,packs } from '../src/voicepack.js';
import { tipGap,backswing } from '../src/stroke.js';

const key='xiangdai.table.1';
const neutral=()=>({x:0,y:0});
export class Session {
  constructor(api,view,audio){
    this.api=api; this.view=view; this.audio=audio;
    this.tables={}; this.panel=''; this.message='';
    this.spin=neutral(); this.power=68; this.assist=true; this.sound=true;
    this.voices={ref:'m',coach:'f'};
    this.cueIndex=0;
    this.config={...defaults}; this.book={wins:0,frames:0,drills:{},tests:[]};
    let state;
    try{state=JSON.parse(api.getStorageSync(key)||'null');}catch{}
    const mode=state?.mode==='snooker'?'snooker':'eight';
    this.select(mode);
    const g=this.g;
    if(state?.balls?.length===g.balls.length&&state.balls.every(b=>Number.isFinite(b.x+b.z))&&Number.isFinite(state.angle)){
      for(const k of ['balls','shots','angle','report','drill','match'])g[k]=state[k];
      for(const k of ['assist','sound','manual','power','spin','book','config','message'])if(state[k]!=null)this[k]=state[k];
    }
    this.view.cueIndex=this.cueIndex=cueId(state?.cueIndex);
    for(const role of ['ref','coach']){
      const choice=state?.voices?.[role];
      if(Object.keys(packs).includes(choice))this.voices[role]=choice;
    }
    this.effects=(...args)=>{if(this.sound)this.audio.play(...args);};
    this.botTime=Date.now()+1300;
  }
  chooseCue(i){
    this.view.cueIndex=this.cueIndex=cueId(i);
    this.save();
  }
  chooseVoice(role,choice){
    if(!['ref','coach'].includes(role)||!Object.keys(packs).includes(choice))return;
    this.voices[role]=choice;
    this.audio.silence?.();
    if(choice!=='off'){
      this.sound=true;this.audio.unlock();
      this.announce(role,role==='ref'?'break':'zone');
    }
    this.save();
  }
  announce(role,key){
    const voice=this.voices[role];
    if(!this.sound||voice==='off'||!key)return;
    this.audio.speak?.(voice,key,()=>{this.message='语音播放失败，已保留文字提示';this.wake?.();});
  }
  select(mode){
    const g=this.g=this.tables[mode]??=new Practice(mode);
    this.mode=mode;
    g.sound=(...args)=>this.effects(...args);
    this.view.load(g); this.view.preset('top');
  }
  save(){
    if(this.g.moving||this.shot||this.movie||this.botMove)return;
    const {balls,angle,shots,report,drill,match}=this.g;
    const {mode,sound,assist,power,spin,manual,book,config,message}=this;
    const short=match&&{...match,log:match.log.slice(-24).map(({report,...e})=>e)};
    try{
      this.api.setStorageSync(key,JSON.stringify({mode,sound,assist,power,spin,manual,book,config,message,voices:this.voices,cueIndex:this.cueIndex,
        balls,angle,shots,report,drill,match:short}));
    }catch{this.message='本机未能存档，请检查可用空间';}
  }
  start(kind,index=0,results=[]){
    this.audio.silence?.();
    const g=this.g, previous=g.match;
    this.resetInput(); this.view.preset('top'); this.panel=''; this.movie=null;
    this.placing=false; this.message=''; this.spin=neutral(); this.power=this.mode==='eight'?68:45;
    if(kind==='cpu'||kind==='local'||kind==='next'){
      if(kind!=='next')this.config.kind=kind;
      begin(g,this.config,kind==='next'?previous:null);
      this.message=opening(g.match);
      this.announce('ref','break');
      this.botTime=Date.now()+1000;
    }else if(kind==='lesson'||kind==='exam'){
      setup(g,index,kind==='exam',results); this.power=32;
    }else{
      g.reset(); g.match=null; g.drill=null;
    }
    this.save();
  }
  get locked(){return !!(this.g.moving||this.shot||this.returns?.length);}
  get ready(){
    return !this.locked&&!this.movie&&!cpu(this.g)&&this.g.match?.winner==null&&!this.g.drill?.done;
  }
  get guide(){
    return !this.g.drill?.exam&&(this.g.match?this.g.match.guide:this.assist);
  }
  resetInput(){this.hand=null; this.drag=null; this.stroke=0;}
  put(x,y){
    if(!this.placing||!this.ready)return;
    const p=this.view.world(x,y);
    if(!p||!allowedPlace(this.g,p.x,p.z)){
      this.message='请在可摆区域内选择空位';return;
    }
    Object.assign(this.g.cue,{x:p.x,z:p.z});
    this.placing=false; this.message='母球已就位';this.save();
  }
  hint(){
    const d=this.g.drill,s=d?.solution;
    if(!s||d.exam||!this.ready)return;
    d.hinted=true; this.g.angle=s.angle; this.spin={x:s.side,y:s.top};
    this.power=s.power; this.message='已对准参考线 · 力度 '+s.power+'%';this.save();
  }
  replay(demo=false){
    if(this.locked||this.g.drill?.exam&&!this.g.drill.done)return;
    const r=demo?demonstration(this.mode,this.g.drill.index):this.g.report;
    if(!r)return;
    this.audio.silence?.();
    this.movie=new Replay(r);this.panel='';this.placing=false;
    this.view.preset('top');this.resetInput();
  }
  exitReplay(){
    this.movie=null; this.botTime=Date.now()+1100;this.view.preset('top');
  }
  fire(input=null,bot=false,now=Date.now()){
    if(this.panel||this.placing||this.locked||this.movie||(!bot&&!this.ready))return;
    if(needCall(this.g)&&this.g.match.call<0){this.panel='call';this.resetInput();return;}
    this.audio.silence?.();
    this.resetInput();
    if(input)this.power=input.power;
    this.shot={input,start:now,duration:input?clamp(input.gap*1000/(.45+.055*input.power),12,62):508,bot};
    this.message='';
  }
  archive(){
    const {match:m,drill:d}=this.g,b=this.book;
    if(m?.winner!=null&&!m.recorded){
      m.recorded=true;b.frames++;if(m.winner===0)b.wins++;
    }
    if(d?.done&&!d.recorded){
      d.recorded=true;
      if(d.exam){
        if(d.results.length===examLength){
          const {score,grade,recommend,sections}=reportCard(d.results);
          b.tests.unshift({score,grade,recommend,sections,mode:this.mode});b.tests.length=Math.min(10,b.tests.length);
        }
      }else if(d.result.success){
        const k=this.mode+d.index;b.drills[k]=(b.drills[k]||0)+1;
      }
    }
    this.save();
  }
  giveUp(){
    concede(this.g); this.message=verdict(this.g);this.panel='';this.archive();
    this.announce('ref',callFor(this.g));
  }
  finish(now){
    const g=this.g, m=g.match;
    if(m){
      const event=adjudicate(g);
      this.message=verdict(g,event);
      this.announce('ref',callFor(g,event));
      if(m.log.length>24)m.log.shift();
    }else if(g.drill){assess(g); this.message=g.drill.info;}
    else this.message=feedback(g)||'本杆未进 · 试试调整角度';
    if(!m)this.announce('coach',callFor(g));
    const ids=m?m.returns:g.report.pots.some(e=>!e.i)?[0]:[];
    this.returns=ids.map(i=>{
      const pot=g.report.pots.find(e=>e.i===i);
      return {i,from:pot?g.bed.pockets[pot.p]:g.report.start[i]?{x:g.report.start[i][0],z:g.report.start[i][1]}:g.balls[i],progress:0};
    });
    if(this.botMove){
      this.power=this.botMove.power; this.spin=this.botMove.spin; this.botMove=null;
    }
    this.botTime=now+1900+this.returns.length*640;
    this.archive();
  }
  advance(now,dt){
    const g=this.g,v=this.view, film=this.movie;
    if(this.panel)return false;
    if(film){
      if(film.playing)film.seek(film.time+dt*film.speed,this.effects,(game,t)=>v.roll(t,game));
      return film.playing;
    }
    if(this.returns?.length){
      const a=this.returns[0];a.progress+=dt/.64;
      if(a.progress>=1)this.returns.shift();
    }
    if(cpu(g)&&!this.locked&&now>=this.botTime){
      this.botMove={power:this.power,spin:this.spin};
      const p=plan(g);
      g.angle=p.angle;g.match.call=needCall(g)?p.p:-1;
      this.spin={x:p.side,y:p.top};this.power=p.power;
      this.fire(null,true,now);
    }
    if(this.hand){
      this.hand.advance(now);this.stroke=this.hand.gap-tipGap(this.power);
    }
    if(this.shot){
      const {start,input,duration,bot}=this.shot,t=now-start;
      this.stroke=backswing(this.power,t/1000,input,duration/1000);
      if(t>=duration){
        this.shot=null;this.stroke=0;
        if(v.mode==='cue')v.lock(this.spin,now);
        g.strike(this.power,this.spin.x,this.spin.y);
        if(input)g.report.stroke={draw:input.draw,speed:input.speed};
        if(!bot&&this.power>22)this.api.vibrateShort?.({type:this.power>70?'heavy':this.power>45?'medium':'light',fail(){}});
        this.elapsed=0;dt=0;
      }
    }
    if(g.moving){
      this.elapsed+=dt;
      while(this.elapsed>=step&&g.moving){g.tick();v.roll(step,g);this.elapsed-=step;}
      v.standIfDue(now,true);
      if(!g.moving)this.finish(now);
    }
    return !!(this.locked||this.hand||v.rise||v.bend||cpu(g));
  }
  next(){
    const d=this.g.drill,m=this.g.match;
    if(m?.winner!=null)return this.start(over(m)?m.kind:'next');
    if(!d?.done)return;
    if(d.exam){
      if(d.results.length===examLength){this.panel='record';return;}
      this.start('exam',d.index+1,d.results);
    }else this.start('lesson',(d.index+1)%lessons.length);
  }
}
