import {Practice,step,clamp} from './game.js';
import {lessons,setup,assess} from './drills.js';
import {simulate} from './coach.js';

// All demonstrations must satisfy the exact same checks as a player's attempt.
export function demonstration(mode,index){
  const layout=new Practice(mode),d=setup(layout,index);
  const trial=simulate(layout,d.solution);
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
export class Replay{
  constructor(report){
    this.source=report;this.duration=report.time;
    this.speed=report.lesson!=null||report.solo?.5:1;this.playing=true;
    this.reset();
  }
  reset(){
    const r=this.source,g=this.game=new Practice(r.mode);
    r.start.forEach((p,i)=>{
      if(p)Object.assign(g.balls[i],{x:p[0],z:p[1],spin:p[2]||0});
      else g.balls[i].down=true;
    });
    if(r.zone||r.p!=null)g.drill={zone:r.zone,p:r.p};
    g.angle=r.angle;g.strike(r.power,r.side,r.top);
    this.time=this.ticks=0;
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
  }
  get message(){
    const r=this.source;
    if(r.lesson!=null)return lessons[r.lesson][2];
    if(!r.first)return '观察白球的实际路线，检查是否瞄偏或力度不足。';
    if(!this.game.report.first)return '留意首碰位置，白线是母球，金线是首碰球。';
    if(r.pots.some(e=>!e.i))return '白球落袋。看分离方向，下一杆尝试调整高低杆避开袋口。';
    if(r.cut>45)return '薄切保留了较多母球速度。留意白球的下一次碰库。';
    return r.rollAtHit<-.14?'首碰时仍有后旋。看白球如何向瞄准线后方偏移。':
      r.rollAtHit>.14?'首碰时白球有前旋。观察它离开切线后向前滚动的距离。':
      '首碰时接近滑行，正撞时白球趋于停住，切球时两条路线接近垂直。';
  }
}