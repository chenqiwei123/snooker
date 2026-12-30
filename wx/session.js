import {Tips} from '../src/grip.js';
import * as T from 'three';
import { Practice, step, clamp } from '../src/game.js';
import { begin, cpu, needCall, over, defaults, adjudicate, concede } from '../src/rules.js';
import { lessons, setup, assess, reportCard, examLength, refreshHints } from '../src/drills.js';
import { verdict, opening, feedback } from '../src/referee.js';
import { Replay, demonstration } from '../src/replay.js';
import { plan } from '../src/coach.js';
import { cueId } from '../src/cues.js';
import { callFor,packs } from '../src/voicepack.js';
import { tipGap,backswing } from '../src/stroke.js';
import {offerDecision,pendingDecision,positionAt,decide} from '../src/placement.js';
import { Walk } from '../src/walk.js';

import { Board } from '../src/board.js';
import { layout,validLayout,beginSolo,pattern,soloReport,previewShot,retryShot } from '../src/solo.js';

const key='xiangdai.table.1';
const neutral=()=>({x:0,y:0});
const ball=new T.Vector3();
// Beat lengths of the between-shots camera: hold on the cloth, walk the rails, then drop back down.
const watchHold=2000, strollHold=520, dropHold=180;

// Bounded eye-turn inside the prone stance: never swing over the cushions toward floor/lamps/
// windows, and never cut to the standing overview. Reports whether the ball being watched is still
// inside the frame, because the prone view is only ~14° wide — once the ball has left it the honest
// thing is to stand up to the overview rather than keep swivelling at the wall.
// Exported for unit tests.
export function trackStanceView(v,now){
  const p=v.fixed,g=v.game,gaze=v.gaze;
  if(!p||!gaze||!g||gaze.manual)return true;
  const prev=p.lastLook??now,dt=clamp((now-prev)/1000,0,.1);p.lastLook=now;
  const r=g.report;
  // Watch the object ball while it is running, then the cue ball once it has travelled away. A cue
  // ball that stopped within arm's reach is under the chin and cannot be followed, so in that case
  // the eye simply stays down the line of the shot — which is what you would actually see.
  let fx=p.x+Math.cos(p.a)*1.2,fz=p.z+Math.sin(p.a)*1.2;
  const first=r?.first!=null?g.balls?.[r.first]:null;
  if(first&&first!==g.cue&&!first.down&&!r.pots?.some(e=>e.i===r.first)){fx=first.x;fz=first.z;}
  else if(g.cue&&!g.cue.down&&Math.hypot(g.cue.x-p.x,g.cue.z-p.z)>.75){fx=g.cue.x;fz=g.cue.z;}
  ball.set(fx,.028,fz);
  v.camera?.updateMatrixWorld?.();
  ball.project(v.camera);
  // A frame that has not been laid out yet lives at the origin, where the projection blows up; keep
  // the head where it was rather than letting a NaN reach the camera and freeze the whole frame.
  if(!Number.isFinite(ball.x)||!Number.isFinite(ball.y))return true;
  // ndc.z past 1 means the point is behind the eye: the projection mirrors it into the frame, so the
  // ball would look "in view" while actually sitting behind the player's head.
  const onScreen=Math.abs(ball.x)<1.02&&Math.abs(ball.y)<1.02&&ball.z<1;
  if(!onScreen)return false;
  const k=1-Math.exp(-Math.max(dt,.016)/.16);
  // Ball off to the right of the frame: swing the head right. Ball high in the frame: lift the chin.
  gaze.yaw=clamp(gaze.yaw+ball.x*.45*k,-.3,.3);
  gaze.tilt=clamp(gaze.tilt-(ball.y-.1)*.35*k,-.02,.08);
  gaze.manual=false;
  return true;
}
export class Session {
  constructor(api,view,audio){
    this.api=api; this.view=view; this.audio=audio;
    this.tables={}; this.panel=''; this.message='';
    this.spin=neutral(); this.power=68; this.assist=false; this.sound=true; this.restance=false;
    this.voices={ref:'m',coach:'f'};
    this.cueIndex=0;
    this.config={...defaults}; this.book={wins:0,frames:0,drills:{},tests:[]};
    let state;
    try{state=JSON.parse(api.getStorageSync(key)||'null');}catch{}
    this.tips=new Tips(state?.tips,state?.autoChalk);
    const mode=state?.mode==='snooker'?'snooker':'eight';
    this.select(mode);
    if(state?.real!==false)this.view.setRoom?.(true,!!state?.real);
    this.savedShapes={};
    for(const mode of ['eight','snooker']){
      const points=state?.savedShapes?.[mode];
      if(points&&validLayout(new Practice(mode),points))this.savedShapes[mode]=points;
    }
    const g=this.g;
    if(state?.balls?.length===g.balls.length&&state.balls.every(b=>Number.isFinite(b.x+b.z))&&Number.isFinite(state.angle)){
      for(const k of ['balls','shots','angle','report','drill','match'])g[k]=state[k];
      for(const k of ['sound','power','spin','book','config','message'])if(state[k]!=null)this[k]=state[k];
    }
    if(!state?.tips){this.config.guide=false;if(g.drill?.solo)g.drill.coaching=false;if(g.match)g.match.guide=false;}
    else this.assist=!!state.assist;
    refreshHints(g);
    if(pendingDecision(g)){this.placing=true;this.view.preset('top');}
    this.view.cueIndex=this.cueIndex=cueId(state?.cueIndex);
    this.side=state?.side==='left'?'left':'right';
    for(const role of ['ref','coach']){
      const choice=state?.voices?.[role];
      if(Object.keys(packs).includes(choice))this.voices[role]=choice;
    }
    this.effects=(kind,normal,x,tangent,z,time)=>{
      if(this.sound)this.audio.play(kind,normal,x,tangent,z,time,this.mode==='eight',
        this.panel==='acoustics'?null:this.view.listener?.(x,z));
    };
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
    this.view.load(g); this.view.preset('cue'); this.restance=false;
  }
  save(){
    if(this.g.moving||this.shot||this.movie||this.botMove)return;
    const {balls,angle,shots,report,drill,match}=this.g;
    const {mode,sound,assist,power,spin,book,config,message}=this;
    const short=match&&{...match,log:match.log.slice(-24).map(({report,...e})=>e)};
    try{
      this.api.setStorageSync(key,JSON.stringify({mode,sound,assist,power,spin,book,config,message,tips:this.tips.levels,autoChalk:this.tips.automatic,savedShapes:this.savedShapes,real:!!this.view.real,voices:this.voices,cueIndex:this.cueIndex,side:this.side,
        balls,angle,shots,report,drill,match:short}));
    }catch{this.message='本机未能存档，请检查可用空间';}
  }
  start(kind,index=0,results=[]){
    this.audio.silence?.();
    const g=this.g, previous=g.match;
    this.resetInput(); this.view.preset('cue'); this.restance=false; this.panel=''; this.movie=null;
    this.placing=false; this.message=''; this.spin=neutral(); this.power=this.mode==='eight'?68:45;
    if(kind==='cpu'||kind==='local'||kind==='next'){
      if(kind!=='next')this.config.kind=kind;
      begin(g,this.config,kind==='next'?previous:null);
      this.message=opening(g.match);
      this.announce('ref','break');
      this.botTime=Date.now()+1000;
      if(this.view.playerLed!=null){this.view.playerLed=true;if(!cpu(g))this.view.walkAround();}
    }else if(kind==='lesson'||kind==='exam'){
      setup(g,index,kind==='exam',results); this.power=32;
    }else{
      g.reset(); g.match=null; g.drill=null;
      if(this.view.playerLed!=null){this.view.playerLed=true;this.view.walkAround();}
    }
    this.save();
  }
  editBoard(points=layout(this.g)){
    this.resetInput();this.panel='';this.placing=false;
    this.editor=new Board(this.g,points,draft=>{
      this.editor=null;
      if(draft){
        this.savedShapes[this.mode]=draft;
        this.practice(draft);
      }else this.panel='solo';
    });
    this.editor.pick=this.pick;this.editor.repaint=this.wake;
  }
  practice(points,index=-1,redo=false){
    const g=this.g;
    const prior=redo&&g.report;
    if(redo){if(!retryShot(g))return;}
    else if(!beginSolo(g,points||pattern(g,index),index))return;
    this.audio.silence?.();
    this.resetInput();this.view.preset('cue');this.restance=false;this.panel='';this.placing=false;
    this.power=prior?prior.power:32;this.spin=prior?{x:prior.side,y:prior.top}:neutral();this.message='';this.save();
  }
  chalk(now=Date.now()){
    if(!this.ready||this.hand||this.view.walk?.defer||this.orbit||this.view.detail)return;
    this.view.walk?.stop();
    this.tips.start(this.cueIndex,now);
    this.effects('chalk',1.8,0,0,0,0);
  }
  // Right- or left-handed delivery. The prone eye offset mirrors with it (the cue shows up on the
  // chosen side of the frame) and the vertical stroke bar moves to that edge of the screen.
  set side(v){this._side=v==='left'?'left':'right';if(this.view)this.view.hand=this._side==='left'?-1:1;}
  get side(){return this._side||(this._side='right');}
  setSide(v){
    this.side=v;
    this.message=v==='left'?'运杆改到左侧':'运杆改到右侧';
    this.save();
  }
  get locked(){return !!(this.view.entry||this.tips.job||this.g.moving||this.shot||this.returns?.length||this.cine);}
  get ready(){
    return !this.editor&&!this.locked&&!this.movie&&!cpu(this.g)&&this.g.match?.winner==null&&!this.g.drill?.done;
  }
  get guide(){
    return this.g.drill?.solo?this.g.drill.coaching:!this.g.drill?.exam&&(this.g.match?this.g.match.guide:this.assist);
  }
  resetInput(){
    if(this.drag?.step||this.drag?.walking)this.view.stopWalk();
    this.hand=null;this.drag=null;this.stroke=0;
  }
  put(x,y){
    if(!this.placing||!this.ready||(this.g.match&&!this.g.match.hand))return;
    this.placeError=!positionAt(this.g,this.view,x,y);
    this.message=this.placeError?'请在可摆区域内选择空位':'母球已就位';
  }
  confirmPosition(key){
    if(!this.placing||!this.ready)return;
    if(!decide(this.g,key)){this.save();return;}
    this.placing=false;this.placeError=false;this.message='';this.restance=false;
    this.view.preset('top');
    if(this.view.playerLed&&!cpu(this.g))this.view.walkAround();
    this.save();
  }
  hint(){
    const d=this.g.drill,s=d?.solution;
    if(!s||d.exam||!this.ready)return;
    if(d.solo)d.coaching=true;
    d.hinted=true; this.g.angle=s.angle; this.spin={x:s.side,y:s.top};
    if(this.view.station){this.view.stand();this.view.walk.target(this.g,s.angle);}
    this.power=s.power; this.message='已对准参考线 · 力度 '+s.power+'%';this.save();
  }
  replay(demo=false){
    if(this.locked||this.g.drill?.exam&&!this.g.drill.done)return;
    const r=demo?(this.g.drill.solo?previewShot(this.g):demonstration(this.mode,this.g.drill.index,this.g)):this.g.report;
    if(!r?.start||this.movie)return;
    this.audio.silence?.();
    this.restoreReplay=this.view.saveView();
    this.movie=new Replay(r);this.panel='';this.placing=false;
    this.view.preset('top');this.resetInput();this.resetMovieBalls();
  }
  resetMovieBalls(){
    const poses=this.movie.source.rotations;
    this.view.active?.balls?.forEach(({ball,orientation},i)=>{
      if(poses?.[i])ball.quaternion.fromArray(poses[i]);
      else ball.quaternion.copy(orientation);
    });
  }
  selectTrial(i){
    const pinned=this.movie.atContact;
    if(this.movie.select(i)){
      this.resetMovieBalls();
      if(pinned&&this.movie.source.firstTime){
        this.movie.playing=false;this.seekMovie(this.movie.source.firstTime);
      }
    }
  }
  seekMovie(time){
    this.movie.seek(time,null,(game,t)=>this.view.roll(t,game),()=>this.resetMovieBalls());
  }
  exitReplay(){
    this.movie=null;this.botTime=Date.now()+1100;
    this.restoreReplay?.();this.restoreReplay=null;
  }
  fire(input=null,bot=false,now=Date.now()){
    if(!bot&&(!input||!(input.draw>0&&input.speed>0)))return;
    if(this.panel||this.editor||this.orbit||this.view.scanning||this.view.walk||this.view.detail||this.placing||this.locked||this.movie||(!bot&&!this.ready))return;
    if(needCall(this.g)&&this.g.match.call<0){this.panel='call';this.resetInput();return;}
    this.audio.silence?.();
    this.resetInput();
    if(input)this.power=input.power;
    this.shot={input,start:now,duration:input?clamp(input.gap*1000/(.45+.055*input.power),12,62):508,bot};
    // After this shot settles the player is put back down on the cue, ready for the next one.
    this.restance=true;
    // The clock on the prone observation starts at the strike, not when the balls stop.
    this.cine={phase:'watch',at:now};
    // Remember where this shot was played from, so the walk between shots starts there.
    try{this.fromSpot=new Walk(this.g,now).spot(this.g);}catch{this.fromSpot=null;}
    this.message='';
  }
  archive(){
    const {match:m,drill:d}=this.g,b=this.book;
    if(m?.winner!=null&&!m.recorded){
      m.recorded=true;b.frames++;if(m.winner===0)b.wins++;
    }
    if(d?.done&&!d.solo&&!d.recorded){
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
    }else if(g.drill?.solo){soloReport(g);this.message=g.drill.info;}
    else if(g.drill){assess(g); this.message=g.drill.info;}
    else this.message=feedback(g)||'本杆未进 · 试试调整角度';
    if(g.report.tip?.slip>.04)this.message='偏杆打滑 · 请擦巧粉  '+this.message;
    if(!m)this.announce('coach',callFor(g));
    const ids=m?m.returns:g.report.pots.some(e=>!e.i)?[0]:[];
    this.returns=ids.map(i=>{
      const pot=g.report.pots.find(e=>e.i===i);
      return {i,from:pot?g.bed.pockets[pot.p]:g.report.start[i]?{x:g.report.start[i][0],z:g.report.start[i][1]}:g.balls[i],progress:0};
    });
    if(this.botMove){
      this.power=this.botMove.power; this.spin=this.botMove.spin; this.botMove=null;
      if(this.view.playerLed&&!cpu(g)&&m?.winner==null){
        this.restance=false;this.cine=null;
        this.view.preset('free');this.view.walkAround();
      }
    }
    if(offerDecision(g)){
      this.cine=null;this.restance=false;this.resetInput();
      this.placing=true;this.placeError=false;this.view.preset('top');
    }
    this.botTime=now+1900+this.returns.length*640;
    this.archive();
  }
  advance(now,dt){
    const g=this.g,v=this.view, film=this.movie;
    // The entry blend releases itself in the camera when frames are being drawn; the session also
    // releases it here so a headless or stalled update loop can never leave the table locked.
    if(v.entry&&v.bend!=null&&now-v.bend>=1250){v.entry=null;v.bend=null;}
    if(this.tips.job){
      if(this.tips.advance(now)){this.message='已擦巧粉 · 偏杆抓力恢复';this.save();}
      return !!this.tips.job;
    }
    if(this.tips.needsChalk(this.cueIndex)&&!v.visit&&this.ready&&!this.placing&&!this.panel&&!this.drag&&!this.hand&&!v.walk?.moving&&!v.scanning&&!v.detail&&!this.orbit){
      this.chalk(now);return true;
    }
    if(v.walk&&!v.walk.defer&&!this.locked&&!cpu(g))return !!(v.walk.moving||v.rise);
    if(this.panel||this.editor||this.orbit||v.detail)return false;
    if(film){
      if(film.playing)film.seek(film.time+dt*film.speed,this.effects,(game,t)=>v.roll(t,game));
      return film.playing;
    }
    if(this.returns?.length){
      const a=this.returns[0];a.progress+=dt/.64;
      if(a.progress>=1)this.returns.shift();
    }
    if(v.walk&&!v.walk.defer&&(cpu(g)||g.match?.winner!=null||g.drill?.done))v.preset('top');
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
        if(input)this.tips.apply(g,this.cueIndex,this.power,this.spin);
        else g.strike(this.power,this.spin.x,this.spin.y);
        if(v.active?.balls)g.report.rotations=v.active.balls.map(o=>o.ball.quaternion.toArray());
        if(input)g.report.stroke={draw:input.draw,speed:input.speed};
        if(!bot&&this.power>22)this.api.vibrateShort?.({type:this.power>70?'heavy':this.power>45?'medium':'light',fail(){}});
        this.elapsed=0;dt=0;
      }
    }
    if(g.moving){
      this.elapsed+=dt;
      while(this.elapsed>=step&&g.moving){g.tick();v.roll(step,g);this.elapsed-=step;}
      // No cutting away while the balls run: the player stays down at the cloth and the prone
      // camera swings after the object ball, exactly what you would see with your chin on the cue.
      if(!g.moving)this.finish(now);
    }
    if(this.restance&&!this.panel&&!this.orbit&&!v.detail){
      if(v.station){
        // Player-led shots resume at the same rail. Stage the CPU and
        // completed frames in overview so the result controls stay usable.
        if(v.standIfDue(now,true)){
          this.restance=false;this.cine=null;
          if(cpu(g)||g.match?.winner!=null||g.drill?.done)v.preset('top');
        }
      }else this.settle(now,dt);
    }
    return !!(this.locked||this.hand||v.rise||v.bend||cpu(g));
  }
  // The shot's own little piece of theatre: stay prone and watch the object ball run, then stand up
  // into the overhead overview, walk the rails to the next stance and drop back onto the cue.
  settle(now,dt){
    const v=this.view,g=this.g;
    if(this.panel||this.orbit||v.detail){this.cine=null;return;}
    if(this.placing){v.preset('top');this.restance=false;this.cine=null;return;}
    const c=this.cine;
    if(!c||c.phase==='watch'){
      // Still down on the cloth with the eyes on the object ball. The player stands up as soon as
      // that ball drops — or after two seconds, whichever comes first.
      const at=c?c.at:now;
      this.cine=c||{phase:'watch',at};
      const seen=trackStanceView(v,now);
      const first=g.report?.first,null_=first==null||first<0;
      const potted=!null_&&!!g.report.pots?.some(e=>e.i===first);
      // The ball has rolled out of a ~14° prone frame: standing up to the overview is the only honest
      // way to keep watching it, and staring at the cloth beside it is exactly the "I cannot see what
      // happened" complaint. Give the eye a third of a second to catch a ball running across it first.
      const lost=!seen&&now-at>380;
      if(!potted&&!lost&&now-at<watchHold)return;
      // Up and back out to the whole table: the rest of the shot plays out in the overview.
      v.preset('top');v.insets={top:42,bottom:24};
      this.cine={phase:'overview',at:now};
      return;
    }
    if(c.phase==='overview'){
      if(g.moving||this.shot)return;
      // Balls settled: walk the rails to the next place to stand.
      v.stroll(now,this.fromSpot);
      this.cine={phase:'stroll',at:now};
      this.message='选手走向出杆位…';
      return;
    }
    if(c.phase==='stroll'){
      const moving=!!v.walk?.moving;
      if(moving&&now-c.at<(v.walk.duration||0)+500)return;
      if(now-c.at<strollHold)return;
      this.cine={phase:'drop',at:now};
      this.message='已就位 · 准备俯身';
      return;
    }
    if(now-c.at<dropHold)return;
    v.lower(now);
    this.restance=false;this.cine=null;this.message='';
  }
  next(){
    const d=this.g.drill,m=this.g.match;
    if(m?.winner!=null)return this.start(over(m)?m.kind:'next');
    if(!d?.done)return;
    if(d.solo)return this.practice(d.initial,d.index);
    if(d.exam){
      if(d.results.length===examLength){this.panel='record';return;}
      this.start('exam',d.index+1,d.results);
    }else this.start('lesson',(d.index+1)%lessons.length);
  }
}
