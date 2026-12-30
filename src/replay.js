import {Quaternion,Vector3} from 'three';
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
  const percent=n=>Math.round(100*Math.abs(n))+'%';
  const parts=[];
  if(Math.abs(r.side)>=.005)parts.push((r.side<0?'左塞':'右塞')+percent(r.side));
  if(Math.abs(r.top)>=.005)parts.push((r.top<0?'低杆':'高杆')+percent(r.top));
  return (parts.join(' ')||'中杆')+' · 力度 '+r.power+'%';
}
export const variants=['原杆','低杆','中杆','高杆','找滑行'];
const across=['原杆','左塞','不加塞','右塞','抵消偏移'];
function launch(r,top=r.top,side=r.side){
  const g=new Practice(r.mode);
  g.legacy=!r.physics;
  r.start.forEach((p,i)=>{
    if(p)Object.assign(g.balls[i],{x:p[0],z:p[1],spin:p[2]||0});
    else g.balls[i].down=true;
  });
  if(r.zone||r.p!=null)g.drill={zone:r.zone,p:r.p};
  g.angle=r.angle;g.strike(r.power,side,top);
  return g;
}
function trial(r,top,contactOnly=false,side=r.side){
  const g=launch(r,top,side);
  for(let i=0;i<10000&&g.moving;i++){
    g.tick();
    if(contactOnly&&g.report.first)break;
  }
  return g.report;
}
function direct(r){
  return r.first&&!r.together&&!r.rails?.some(e=>!e.i&&!e.after);
}
// Vary one coordinate at a time. Keep the original measured launch
// direction and speed even on a shot with a deflected cue tip.
function sideways(r,index){
  const limit=Math.sqrt(Math.max(0,1-r.top*r.top));
  if(limit<.01)return {note:'上下击点已接近边界，先移向球心。'};
  let side=[r.side,-Math.min(.55,limit),0,Math.min(.55,limit)][index];
  if(index===4){
    if(!direct(r)||!Number.isFinite(r.sideSlip))
      return {note:'抵消偏移需要白球直接接触一颗静止的目标球。'};
    // No pre-impact rail: changing only sidespin leaves the incoming
    // speed, flight time and angle intact. Solve for zero lateral slip.
    const transfer=.97*r.v*Math.exp(-.95*r.firstTime);
    side=(r.sideSlip+r.spinAtHit)/transfer;
    if(!Number.isFinite(side)||Math.abs(side)>Math.min(limit,.95))
      return {note:'这个角度需要的侧旋超出可用范围。试试打厚一点或缩短球距。'};
  }
  const alt=trial(r,r.top,false,side);
  if(index===4&&(!direct(alt)||alt.first!==r.first||!(Math.abs(alt.throwAngle)<.05)))
    return {note:'这次无法稳定抵消摩擦偏移，请换一个角度。'};
  return {source:{...alt,rotations:r.rotations,zone:r.zone,p:r.p}};
}
export function throwText(r){
  if(!Number.isFinite(r.throwAngle))return '';
  const deg=Math.abs(r.throwAngle);
  if(deg<.05)return '目标球沿连心线出发';
  return '目标球'+(r.throwAngle<0?'左':'右')+'偏 '+deg.toFixed(1)+'° · 每米约 '+(Math.tan(deg*Math.PI/180)*100).toFixed(1)+' cm';
}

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
    this.index=0;this.cache=[];this.note='';this.sideStudy=false;
    this.orientation=new Quaternion();this.delta=new Quaternion();this.axis=new Vector3();
    this.speed=report.lesson!=null||report.solo?.5:1;this.playing=true;
    this.reset();
  }
  get options(){return this.sideStudy?across:variants;}
  get switchLabel(){return this.sideStudy?'比高低杆':'比左右塞';}
  get legend(){
    if(this.sideStudy){
      if(!this.index)return '只改左右击点';
      return this.reference?.length>1?'红线原杆 · 金线试打':'金线为试打目标球';
    }
    return this.index?'红线原杆 · 白线试打':'只改上下击点';
  }
  select(index){
    if(!Number.isInteger(index)||index<0||index>=this.options.length||this.sideStudy&&!this.original.physics)return false;
    const key=this.sideStudy?4+index:index;
    const candidate=index===0?{source:this.original}:this.cache[key]??=
      (this.sideStudy?sideways:variant)(this.original,index);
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
    if(this.sideStudy&&Number.isFinite(a.throwAngle)){
      const delta=a.throwAngle*Math.PI/180;
      // Both lines originate at the object centre, not the cue centre.
      const outgoing=angle=>{
        const u=Math.cos(angle),v=side*Math.sin(angle),points=[point(2,0)];
        for(let d=.25;d<=7.5;d+=.25){
          const p=point(2+u*d,v*d);
          if(Math.abs(p[0])>L*1000||Math.abs(p[1])>W*1000)break;
          points[1]=p;
        }
        return points;
      };
      const centre=outgoing(0);centre[0]=point(0,0);
      return [centre,outgoing(delta),[]];
    }
    const cross=arm(0,1,8),normal=arm(1,0,8);
    if(a.cut<2)cross.unshift(...arm(0,-1,5).slice(1));
    const bracket=[point(1.25,0),point(1.25,1.25),point(0,1.25)];
    return [cross,normal,bracket.every(([a,b])=>Math.abs(a)<1000*L&&Math.abs(b)<1000*W)?bracket:[]];
  }
  get reference(){
    if(!this.index)return null;
    if(this.sideStudy)return this.source.first===this.original.first?this.original.target:null;
    return this.original.path;
  }
  get stop(){
    if(this.sideStudy)return null;
    const line=this.reference;
    return line&&!scratch(this.original)?line[line.length-1]:null;
  }
  get summary(){
    const r=this.source;
    if(this.sideStudy)return throwText(r)||impactText(r);
    return [impactText(r),this.index?comparison(this.original,r):''].filter(Boolean).join(' · ');
  }
  reset(){
    const r=this.source;
    this.game=launch(r);
    this.orientation.identity();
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
      const {rx,rz,spin,down}=g.cue;
      g.tick();this.ticks++;roll?.(g,step);
      if(!down){
        const axis=this.axis.set(rz,spin,-rx),angle=axis.length()*step/g.bed.r;
        if(angle)this.orientation.premultiply(this.delta.setFromAxisAngle(axis.normalize(),angle));
      }
    }
    if(!g.moving&&g.report.pots.some(e=>!e.i))g.cue.down=true;
    this.time=to;if(to>=this.duration)this.playing=false;
    if(this.atContact)this.study=true;
  }
  get message(){
    const r=this.source;
    if(this.note)return this.note;
    if(this.sideStudy){
      if(!r.first)return '白球未碰球，先检查方向和力度。';
      if(r.together)return '两颗球同时受力，无法单独判断一颗球的摩擦偏移。';
      if(!direct(r))return '先碰库时，侧旋也会改变白球反弹方向。先比较反弹后的首碰位置。';
      if(this.atContact)return '青线是两球中心连线，金线是目标球初始方向。左右以沿杆向前看为准。';
      if(scratch(r))return '白球落袋了。对比不加塞的线路，检查碰库后白球的反弹方向。';
      if(this.index===4)return '接触面横向滑动接近零。留意白球的红点，碰库时侧旋仍会影响反弹。';
      if(this.index){
        const old=this.original.pots.find(p=>p.i===r.first),pot=r.pots.find(p=>p.i===r.first);
        if(old&&!pot)return '原杆进球，试打没进。瞄准方向相同，球间摩擦改变了目标球的路线。';
        if(!old&&pot)return '试打进球。回到首碰，看看目标球出发时偏向了哪边。';
      }
      return '保持原出球方向和速度，比较左右塞。看白球上的红点如何旋转。';
    }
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