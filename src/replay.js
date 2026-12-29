import {Practice,step,clamp} from './game.js';
import {lessons,setup,assess,clearanceTip} from './drills.js';
import {simulate} from './coach.js';

// All demonstrations must satisfy the exact same checks as a player's attempt.
export function demonstration(mode,index,current=null){
  const live=index===8&&current?.drill?.order&&current.bed.mode===mode;
  const layout=live?current:new Practice(mode),d=live?current.drill:setup(layout,index);
  if(!d.solution)return null;
  const trial=simulate(layout,d.solution);
  if(d.order){
    const r=trial.report,s=d.solution;
    if(trial.moving||r.together||r.first!==d.target||r.pots.length!==1||r.pots[0].i!==d.target)return null;
    return {...r,sequence:clearanceTip(layout),solo:true,zone:s.zone,p:s.p};
  }
  trial.drill=d;
  if(!assess(trial)?.success)throw Error('示范球形未通过校验');
  return {...trial.report,lesson:index,zone:d.zone,p:d.p};
}
export function describe(r){
  const vert=r.top<-.09?'低':r.top>.09?'高':'';
  const side=r.side<-.09?'左':r.side>.09?'右':'';
  const amount=Math.round(Math.hypot(r.side,r.top)*100);
  return (side+vert||'中')+'杆'+(amount?' '+amount+'%':'')+' · 力度 '+r.power+'%';
}
export const variants=['原杆','低杆','中杆','高杆','找滑行'];
function launch(r,top=r.top){
  const g=new Practice(r.mode);
  r.start.forEach((p,i)=>{
    if(p)Object.assign(g.balls[i],{x:p[0],z:p[1],spin:p[2]||0});
    else g.balls[i].down=true;
  });
  if(r.zone||r.p!=null)g.drill={zone:r.zone,p:r.p};
  g.angle=r.angle;g.strike(r.power,r.side,top);
  return g;
}
function trial(r,top,contactOnly=false){
  const g=launch(r,top);
  for(let i=0;i<10000&&g.moving;i++){
    g.tick();
    if(contactOnly&&g.report.first)break;
  }
  return g.report;
}
function direct(r){
  return r.first&&!r.together&&!r.rails?.some(e=>!e.i&&!e.after);
}
// Re-aiming would destroy the comparison. Only vary vertical spin, with
// the original actual launch velocity and side spin, on a private table.
function variant(r,index){
  const limit=Math.sqrt(Math.max(0,1-r.side*r.side));
  if(limit<.01)return {note:'侧旋已接近击点边界，先减小加塞量。'};
  const height=Math.min(.55,limit);
  let top=[r.top,-height,0,height][index],note='';
  if(index===4){
    if(!direct(r))return {note:'找滑行需要直接击中一颗球，试试直线定杆练习。'};
    let lo=-Math.min(.95,limit),hi=0;
    const probe=t=>{
      const a=trial(r,t,true);
      return direct(a)&&a.first===r.first?a.rollRatio:null;
    };
    const low=probe(lo),high=probe(hi);
    if(high==null||(low!=null&&low>0)||high<0)
      return {note:'当前条件下找不到稳定的滑行击点。缩短球距或调整力度再试。'};
    for(let i=0;i<9;i++){
      const mid=(hi+lo)*.5,roll=probe(mid);
      // A very low tip can make the white stop short. Move toward
      // centre until it reaches the ball, then verify the final hit.
      if(roll!=null&&roll>0)hi=mid;else lo=mid;
    }
    top=(hi+lo)*.5;
  }
  const alt=trial(r,top);
  if(index===4&&(!direct(alt)||alt.first!==r.first||Math.abs(alt.rollRatio)>.04))
    return {note:'当前球形无法稳定形成滑行首碰。'};
  return {source:{...alt,rotations:r.rotations,zone:r.zone,p:r.p},note};
}
const scratch=r=>r.pots.some(p=>!p.i);
export function impactText(r){
  if(!r.first)return '未碰球';
  if(r.together)return '同时首碰';
  if(!direct(r))return '先碰库';
  if(!Number.isFinite(r.rollRatio))return r.cut==null?'查看首碰':'切角 '+r.cut.toFixed(1)+'°';
  return r.rollRatio<-.085?'首碰有后旋':r.rollRatio>.085?'首碰有前旋':'首碰近似滑行';
}
function comparison(old,r){
  if(scratch(r))return '试打白球落袋';
  if(scratch(old))return '原杆落袋，试打白球留台';
  if(!old.first&&!r.first)return '两杆均未碰球';
  if(!old.first||r.first!==old.first)return '首碰目标不同';
  const a=old.path[old.path.length-1],b=r.path[r.path.length-1];
  if(!a||!b)return '';
  return '两落点相距 '+Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/10)+' cm';
}
export class Replay{
  constructor(report){
    this.original=this.source=report;this.duration=report.time;
    this.index=0;this.cache=[];this.note='';
    this.speed=report.lesson!=null||report.solo?.5:1;this.playing=true;
    this.reset();
  }
  select(index){
    if(!Number.isInteger(index)||index<0||index>=variants.length)return false;
    const candidate=index===0?{source:this.original}:this.cache[index]??=variant(this.original,index);
    this.note=candidate.note||'';
    if(!candidate.source)return false;
    this.index=index;this.source=candidate.source;this.duration=this.source.time;
    this.playing=true;this.reset();
    return true;
  }
  get atContact(){
    return !this.playing&&this.source.firstTime&&Math.abs(this.time-this.source.firstTime)<step*.51;
  }
  // Keep the collision large enough to inspect on a phone. During playback
  // the camera pulls back as the faster ball crosses the detailed area.
  get closeup(){
    const r=this.game.report;
    if(!this.study||!r.first||!r.axis)return null;
    const delta=this.time-r.firstTime;
    const u=clamp((delta-.025)/clamp(.58/Math.max(.1,r.v),.15,.55),0,1);
    if(u>=1)return null;
    const [x,z]=r.start[r.first],[nx,nz]=r.axis,d=2*this.game.bed.r;
    return {x:x-nx*d,z:z-nz*d,amount:1-u*u*(3-2*u)};
  }
  get plane(){
    const a=this.game.report;
    if(!(this.atContact||this.closeup)||!a.axis||!direct(a))return null;
    const [nx,nz]=a.axis,{r,L,W}=this.game.bed,[bx,bz]=a.start[a.first];
    const x=bx-nx*2*r,z=bz-nz*2*r;
    const side=Math.sin(a.angle)*nx-Math.cos(a.angle)*nz<0?-1:1;
    const point=(along,cross)=>[1000*(x+r*(nx*along-side*nz*cross)),1000*(z+r*(nz*along+side*nx*cross))];
    function arm(i,j,count){
      const out=[point(0,0)];
      for(let d=.25;d<=count;d+=.25){
        const p=point(i*d,j*d);
        if(Math.abs(p[0])>L*1000||Math.abs(p[1])>W*1000)break;
        out[1]=p;
      }
      return out;
    }
    const cross=arm(0,1,8),normal=arm(1,0,8);
    if(a.cut<2)cross.unshift(...arm(0,-1,5).slice(1));
    const bracket=[point(1.25,0),point(1.25,1.25),point(0,1.25)];
    return [cross,normal,bracket.every(([a,b])=>Math.abs(a)<1000*L&&Math.abs(b)<1000*W)?bracket:[]];
  }
  get reference(){return this.index?this.original.path:null;}
  get stop(){
    const line=this.reference;
    return line&&!scratch(this.original)?line[line.length-1]:null;
  }
  get summary(){
    const r=this.source;
    return [impactText(r),this.index?comparison(this.original,r):''].filter(Boolean).join(' · ');
  }
  reset(){
    const r=this.source;
    this.game=launch(r);
    this.time=this.ticks=0;this.study=false;
    this.extra=[];this.other=r.pots.find(e=>e.i&&e.i!==r.first)?.i;
  }
  // Rewind by re-simulating the saved initial positions without live scoring.
  seek(time,sound,roll,rewind){
    const to=clamp(time,0,this.duration),ticks=Math.round(to/step);
    if(this.ticks>ticks){this.reset();rewind?.();}
    const g=this.game;
    g.sound=sound;
    if(!this.ticks&&ticks)sound?.(this.source.tip?.miscue?'miscue':'cue',this.source.v,g.cue.x,Math.hypot(this.source.top,this.source.side)*this.source.v,g.cue.z,0);
    while(this.ticks<ticks&&g.moving){
      const b=g.balls[this.other];
      if(b&&!b.down){
        const point=[Math.round(b.x*1000),Math.round(b.z*1000)],prev=this.extra[this.extra.length-1];
        if(!prev||Math.hypot(point[0]-prev[0],point[1]-prev[1])>10)this.extra.push(point);
      }
      g.tick();this.ticks++;roll?.(g,step);
    }
    if(!g.moving&&g.report.pots.some(e=>!e.i))g.cue.down=true;
    this.time=to;if(to>=this.duration)this.playing=false;
    if(this.atContact)this.study=true;
  }
  get message(){
    const r=this.source;
    if(this.note)return this.note;
    if(this.atContact&&direct(this.game.report)&&r.top<-.09&&r.rollRatio>.085)
      return '白球在途中从后旋变成前旋。继续播放，看它怎样偏离青色切线。';
    if(this.atContact&&direct(this.game.report))return this.game.report.cut<2?
      '金线是两球中心连线。正撞时，白球没有明显前后旋才容易定住。':
      '金线是两球中心连线，青线是垂直切线。观察白球偏到哪一侧。';
    if(this.index){
      if(!r.first)return '这次没有碰到目标球。只改变上下击点，也可能改变白球能跑多远。';
      if(r.first!==this.original.first)return '两杆首碰目标不同，先观察白球是否碰库或提前停下。';
      if(r.together)return '同时接触两球。看两颗目标球怎样分开。';
      if(!direct(r))return '先碰库会改变速度和旋转，比较反弹后白球的线路。';
      if(r.rollRatio<-.085)return '首碰仍有后旋。看白球从切线往回弯，再比较红线。';
      if(r.rollRatio>.085)return r.top<0?'击点虽低，白球到达目标球时已转为前旋。试试缩短球距。':'首碰时有前旋。看白球从切线往前弯，再比较红线。';
      return r.cut<3?'首碰接近滑行，正撞后白球应在碰撞点附近停下。':'滑行切球时，白球沿切线分离，与目标球初始方向接近直角。';
    }
    if(r.together)return r.mode==='eight'?'两球同时首碰，合法球优先判定。':'同时首碰要看球权。两红同时首碰须以红球为目标。';
    if(r.sequence)return r.sequence;
    if(r.lesson!=null)return lessons[r.lesson][2];
    if(!r.first)return '观察白球的实际路线，检查是否瞄偏或力度不足。';
    if(!this.game.report.first)return '留意首碰位置，白线是母球，金线是首碰球。';
    if(r.pots.some(e=>!e.i))return '白球落袋。看分离方向，下一杆尝试调整高低杆避开袋口。';
    if(!direct(r))return '先碰库后碰球。观察白球从库边反弹到首碰点的方向。';
    if(r.cut>45)return '薄切保留了较多母球速度。留意白球的下一次碰库。';
    const roll=r.rollRatio??r.rollAtHit;
    return roll<-.085?'首碰时仍有后旋。看白球如何向瞄准线后方偏移。':
      roll>.085?'首碰时白球有前旋。观察它离开切线后向前滚动的距离。':
      '首碰时接近滑行，正撞时白球趋于停住，切球时两条路线接近垂直。';
  }
}