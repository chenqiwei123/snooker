import {Practice,guide,clamp,slideFactor,launchSpeed} from './game.js';
import {eligible,pool,allowedPlace,adjudicate,freeOptions} from './rules.js';

export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x);
export function offset(p,a,d){
  return {x:p.x+Math.cos(a)*d,z:p.z+Math.sin(a)*d};
}
// Invert the surface-friction deflection for a direct pot. The shortlist
// uses an analytic slide-to-roll estimate; the final check is a real shot.
export function potLine(g,s){
  const {r,mode,rolling,pockets}=g.bed,object=g.balls[s.i],out=angle(object,pockets[s.p]);
  const v0=launchSpeed(mode,s.power),roll0=v0*s.top*1.28;
  const accel=Math.sign(v0-roll0)*1.96;
  const transition=Math.abs(v0-roll0)/(3.5*1.96);
  const run=(v0-.5*accel*transition)*transition;
  let axis=out;
  for(let i=0;i<3;i++){
    const ghost=offset(object,axis,-2*r),reach=dist(g.cue,ghost);
    const dir=angle(g.cue,ghost),cos=Math.cos(dir-axis);
    if(cos<.18)return s;
    if(i===2)return {...s,angle:dir,ghost,cut:Math.acos(clamp(cos,-1,1))*180/Math.PI};
    const travel=Math.min(run,reach);
    const v1=Math.sqrt(Math.max(0,v0*v0-2*accel*travel));
    const speed=Math.sqrt(Math.max(0,v1*v1-2*rolling*(reach-travel)));
    if(speed<.05)return s;
    const time=2*travel/(v0+v1);
    const roll=reach>=run?speed:roll0+2.5*accel*time;
    const spin=s.side*v0*.97*Math.exp(-.95*(time+2*(reach-travel)/(speed+v1)));
    const slip=speed*Math.sin(dir-axis)-spin,normal=.981*speed*cos;
    axis=out-Math.atan2(slip*slideFactor(Math.hypot(slip,roll*cos),normal),normal);
  }
}
function corridor(g,a,b,id){
  const u=b.x-a.x,v=b.z-a.z;
  return !g.balls.some((p,i)=>{
    if(!i||p.down||i===id)return false;
    const t=clamp(((p.x-a.x)*u+(p.z-a.z)*v)/(u*u+v*v),0,1);
    return Math.hypot(p.x-a.x-u*t,p.z-a.z-v*t)<2.005*g.bed.r;
  });
}
export function attacks(g,cue=g.cue,targets=eligible(g)){
  const {r,L,W,pockets}=g.bed,shots=[];
  for(const i of targets){
    const ball=g.balls[i];
    for(let p=0;p<pockets.length;p++){
      const dest=pockets[p],out=angle(ball,dest);
      const ghost=offset(ball,out,-2*r);
      if(Math.abs(ghost.x)>L-r||Math.abs(ghost.z)>W-r)continue;
      const dir=angle(cue,ghost),cos=Math.cos(out-dir);
      if(cos<.29||!corridor(g,cue,ghost,i)||!corridor(g,ball,dest,i))continue;
      const travel=dist(ball,dest),reach=dist(cue,ghost);
      const entry=dest.x?Math.min(Math.abs(Math.sin(out)),Math.abs(Math.cos(out))):Math.abs(Math.sin(out));
      const rank=reach*.82+travel*.95+(1-cos)*2.6+Math.max(0,.44-entry)*3.7;
      const power=clamp(Math.round((pool(g)?23:26)+travel*8+reach*6+(1/cos-1)*17),24,87);
      shots.push({angle:dir,i,p,power,top:0,side:0,rank,ghost,cut:Math.acos(clamp(cos,-1,1))*180/Math.PI});
    }
  }
  return shots.sort((a,b)=>a.rank-b.rank);
}
function escape(g,ids){
  let best=null;
  for(const i of ids){
    const a=angle(g.cue,g.balls[i]),delta=g.bed.r*1.45/dist(g.cue,g.balls[i]);
    for(const aim of [a,a+delta,a-delta]){
      const info=guide(g.bed,g.balls,aim);
      if(!ids.includes(g.balls.indexOf(info.hit)))continue;
      if(!best||best.dist>info.dist)best={angle:aim,dist:info.dist};
    }
  }
  if(!best){
    // A one-cushion escape when direct sight of every legal target is blocked.
    const {r,L,W}=g.bed;
    for(const i of ids){
      for(const axis of ['x','z'])for(const sign of [-1,1]){
        const virtual={...g.balls[i]};
        virtual[axis]=2*sign*((axis==='x'?L:W)-r)-virtual[axis];
        const aim=angle(g.cue,virtual),hit=guide(g.bed,g.balls,aim);
        if(hit.hit||hit.dist<.005)continue;
        const reflect=axis==='x'?Math.PI-aim:-aim;
        const point=offset(hit,reflect,.002);
        const rebound=guide(g.bed,[point,...g.balls.slice(1)],reflect);
        if(ids.includes(g.balls.indexOf(rebound.hit)))return {angle:aim,power:66,top:0,side:0,p:0};
      }
    }
  }
  return {angle:best?.angle??angle(g.cue,g.balls[ids[0]]),power:pool(g)?50:39,top:0,side:0,p:0};
}
export function simulate(g,s){
  const trial=new Practice(g.bed.mode);
  trial.bed=g.bed;
  trial.balls=g.balls.map(b=>({...b}));
  trial.angle=s.angle;trial.shots=g.shots;
  if(g.match?.hand==='line')trial.match={hand:'line'};
  trial.strike(s.power,s.side,s.top);
  for(let n=0;n<8000&&trial.moving;n++)trial.tick();
  return trial;
}
export function plan(g,random=Math.random){
  const m=g.match;
  if(m.freeBall&&!m.nomination){
    // Accept a free ball when it offers a clearer pot than the ball on.
    const substitute=attacks(g,g.cue,freeOptions(g))[0];
    if(substitute&&substitute.rank<(attacks(g)[0]?.rank??Infinity))m.nomination=substitute.i;
  }
  const targets=eligible(g);
  const opening=!g.shots&&pool(g);
  let action;
  if(opening)action={angle:0,power:89,i:1,p:0,side:0,top:.15};
  else{
    if(m.hand){
      let best=attacks(g)[0]?.rank??Infinity,position=null;
      const {L,W}=g.bed;
      for(const i of targets)for(const p of g.bed.pockets){
        const ball=g.balls[i],pos=offset(ball,angle(ball,p),-.38);
        if(!allowedPlace(g,pos.x,pos.z))continue;
        const shot=attacks(g,pos,[i])[0];
        if(shot&&shot.rank<best){best=shot.rank;position=pos;}
      }
      if(!position&&m.hand!=='any'){
        for(const dz of [-.22,-.1,.1,.22]){
          const pos={x:g.bed.baulk-L-.11,z:dz*W};
          if(!allowedPlace(g,pos.x,pos.z))continue;
          const shot=attacks(g,pos)[0];
          if(shot&&shot.rank<best){best=shot.rank;position=pos;}
        }
      }
      if(position)Object.assign(g.cue,position);
    }
    const shots=attacks(g).map(s=>potLine(g,s));
    action=shots[0]||escape(g,targets);
    if(m.level===0&&shots.length)action=shots[Math.floor(random()*Math.min(3,shots.length))];
    if(m.level>0&&shots.length){
      // Test the shortlisted shots against the same simulator and referee as the player.
      let best=-Infinity;
      for(const s of shots.slice(0,m.level===2?6:2)){
        const sim=simulate(g,s);
        sim.match={...m,groups:m.groups.slice(),score:m.score.slice(),frames:m.frames.slice(),runs:m.runs.slice(),
          stats:m.stats.map(t=>({...t})),log:[],call:s.p};
        const result=adjudicate(sim);
        const next=m.level===2&&result.points&&sim.match.winner==null?attacks(sim)[0]:null;
        const reward=(result.foul?-30:result.points*3)-s.rank+(next?3-next.rank:0);
        if(reward>best){action=s;best=reward;}
      }
    }
  }
  const spread=opening?.001:[.019,.0048,.0014][m.level];
  return {...action,angle:action.angle+(random()*2-1)*spread,power:clamp(action.power+Math.round((random()*2-1)*(3-m.level)),10,100)};
}
