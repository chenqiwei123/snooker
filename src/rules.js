import {Practice} from './game.js';

export const names=['母球','绿球','棕球','黄球','蓝球','粉球','黑球'];
export const colors=[3,1,2,4,5,6];
export const value=i=>i===0?0:i>=7?1:colors.indexOf(i)+2;
export const pool=g=>g.bed.mode==='eight';
export const label=(g,i)=>!i?'母球':pool(g)?g.balls[i].id+' 号':names[i]||'红球';
export const group=id=>id===8?0:id<8?1:2;
export const groups=['开放球局','全色','花色'];
export const pocketNames=['上中','左上','左下','下中','右上','右下'];
export function pocketName(p){
  return (globalThis.innerHeight>globalThis.innerWidth*1.38?
    ['右中','右上','左上','左中','右下','左下']:pocketNames)[p];
}
export const defaults={kind:'cpu',level:1,race:1,first:0,reds:15,guide:false,strict:true,called:false,alternate:true};
export const cpu=g=>g.match && g.match.kind==='cpu'&&g.match.turn===1&&g.match.winner==null;
export const player=(m,t=m.turn)=>m.kind==='cpu'?(t?'电脑':'你'):'玩家 '+(t+1);
export const over=m=>m.winner!=null && m.frames[m.winner]>=m.race;
export function begin(g,config={},previous=null){
  g.reset();g.drill=null;
  const count=previous?previous.number+1:1;
  const {kind,level,race,first,reds,guide,strict,called,alternate}={...defaults,...config};
  const opening=previous?(previous.alternate?1-previous.opening:previous.winner):first;
  g.match={kind,level,race,first,reds,guide,strict,called,alternate,number:count,opening,turn:opening,
    hand:pool(g)?'line':'D',phase:'red',on:0,groups:[0,0],score:[0,0],runs:[0,0],run:0,
    frames:previous?[...previous.frames]:[0,0],winner:null,reason:'',log:[],call:-1,returns:[],
    stats:[0,1].map(()=>({shots:0,good:0,fouls:0,pots:0}))};
  if(!pool(g))g.balls.forEach((b,i)=>{if(i>=7+reds)b.down=true;});
  g.angle=pool(g)?0:Math.atan2((g.balls[6+reds].z+.014)-g.cue.z,g.balls[6+reds].x-g.cue.x);
}
export function allowedPlace(g,x,z){
  if((g.drill&&!(g.drill.solo&&!g.drill.done&&g.report?.practiceHand))||!g.free(x,z))return false;
  const m=g.match;
  const zone=m?m.hand:g.report?.practiceHand||'any';
  const line=g.bed.baulk-g.bed.L;
  return zone==='any'||zone==='line'&&x<line||zone==='D'&&x<=line+1e-9&&Math.hypot(x-line,z)<=.292000001;
}
export function eligible(g,include=[],original=false){
  const m=g.match;
  const ids=g.balls.map((b,i)=>i&&(!b.down||include.includes(i))?i:0).filter(Boolean);
  if(!m)return ids;
  if(m.nomination&&!original)return [m.nomination];
  if(!pool(g))return ids.filter(i=>m.phase==='red'?i>=7:m.phase==='color'?i<=6:i===m.on);
  const own=m.groups[m.turn];
  const targets=ids.filter(i=>{
    const side=group(g.balls[i].id);
    return side&&(!own||own===side);
  });
  return targets.length?targets:ids.filter(i=>g.balls[i].id===8);
}
export function needCall(g){
  return pool(g)&&g.match?.called&&g.shots>0&&eligible(g).some(i=>g.balls[i].id===8);
}
export function targetName(g){
  const m=g.match;
  if(pool(g))return !g.shots?'开球':eligible(g).some(i=>g.balls[i].id===8)?'黑 8':groups[m.groups[m.turn]];
  if(m.nomination)return '自由球 · '+names[m.nomination];
  return m.phase==='red'?'红球':m.phase==='color'?'任选彩球':names[m.on];
}
function place(g,i,x,z){
  Object.assign(g.balls[i],{x,z,down:false,fall:0,vx:0,vz:0,rx:0,rz:0,spin:0});
  if(!g.match.returns.includes(i))g.match.returns.push(i);
}
function available(g,i,x,z){
  const {r,L,W}=g.bed;
  return Math.abs(x)<=L-r&&Math.abs(z)<=W-r&&g.balls.every((b,j)=>i===j||b.down||(!j&&g.match.returns.includes(0))||Math.hypot(x-b.x,z-b.z)>2*r+.00001);
}
function restore(g,ids){
  const original=new Practice(g.bed.mode).balls;
  for(const i of ids.sort((a,b)=>value(b)-value(a))){
    const positions=pool(g)?[original[1]]:[original[i],...colors.slice().reverse().map(n=>original[n])];
    let point=positions.find(b=>available(g,i,b.x,b.z));
    if(!point){
      const {x,z}=positions[0];
      for(const side of [1,-1]){
        for(let d=.001;Math.abs(x+side*d)<g.bed.L;d+=.001){
          if(available(g,i,x+side*d,z)){point={x:x+side*d,z};break;}
        }
        if(point)break;
      }
    }
    if(point)place(g,i,point.x,point.z);
  }
}
// WPBSA 2.17. Test both external tangent strokes against all balls
// not on. An in-hand sighting is sampled across the entire D.
export function snookered(g,only=0){
  const {balls,match:m}=g,on=eligible(g),size=g.bed.r*2;
  if(!on.length)return false;
  const blockers=balls.filter((b,i)=>i&&!b.down&&!on.includes(i)&&(!only||i===only));
  if(!blockers.length)return false;
  function clear(x,z){
    return on.some(i=>{
      const u=balls[i].x-x,v=balls[i].z-z,d=Math.hypot(u,v);
      if(d<=size)return true;
      const a=Math.atan2(v,u),k=Math.asin(size/d),end=Math.sqrt(d*d-size*size);
      return [a-k,a+k].every(angle=>{
        const dx=Math.cos(angle),dz=Math.sin(angle);
        return blockers.every(b=>{
          const x0=b.x-x,z0=b.z-z,t=x0*dx+z0*dz;
          return t<=0||t>=end||Math.abs(x0*dz-z0*dx)>=size-1e-7;
        });
      });
    });
  }
  if(clear(g.cue.x,g.cue.z))return false;
  if(m.hand==='D'){
    const line=g.bed.baulk-g.bed.L;
    for(let j=0;j<=12;j++)for(let n=0;n<=48;n++){
      const a=Math.PI*n/48,r=.292*(12-j)/12,x=line-r*Math.sin(a),z=r*Math.cos(a);
      if(allowedPlace(g,x,z)&&clear(x,z))return false;
    }
  }
  return true;
}
export function freeOptions(g){
  if(!g.match?.freeBall)return [];
  return colors.filter(i=>i!==g.match.on&&!g.balls[i].down);
}
function hand(g,zone){
  g.match.hand=zone;
  const line=g.bed.baulk-g.bed.L;
  if(zone==='any'&&!g.cue.down&&allowedPlace(g,g.cue.x,g.cue.z))return;
  for(let i=0;i<2300;i++){
    const d=Math.sqrt(i)*.015,a=i*2.39996;
    const x=line-.134+Math.cos(a)*d,z=Math.sin(a)*d;
    if(allowedPlace(g,x,z)){place(g,0,x,z);return;}
  }
}
function win(m,t,reason){
  if(m.winner!=null)return;
  m.winner=t;m.frames[t]++;m.reason=reason;m.hand=null;
}
export function concede(g){
  const m=g.match;
  if(m&&m.winner==null)win(m,1-m.turn,player(m)+'认输');
}
function eight(g,report,ids,scratch,legal){
  const m=g.match,t=m.turn,other=1-t,opening=g.shots===1;
  const num=i=>g.balls[i].id,black=ids.find(i=>num(i)===8);
  const rail=report.rails.some(e=>e.after);
  const spread=new Set(report.rails.filter(e=>e.after&&e.i).map(e=>e.i)).size;
  // CBSA §10: give the legal ball priority only on an unresolved split.
  const first=report.together?.find(i=>legal.includes(i))??report.first;
  let foul=scratch?'母球落袋':!first?'未碰目标球':!opening&&!legal.includes(first)?'首碰错误':'';
  if(!foul&&report.fromLine&&!opening&&report.start){
    const start=report.start[first],line=g.bed.baulk-g.bed.L;
    if(start&&start[0]<line&&!report.crossedLine)foul='线后球未越开球线';
  }
  if(!foul&&m.strict&&!ids.length){
    if(opening&&spread<4)foul='开球未进球且不足四颗目标球碰库';
    if(!opening&&!rail)foul='碰球后未进球也未碰库';
  }
  if(black&&!opening){
    if(!legal.includes(black))foul='提前打进黑 8';
    else if(!foul&&m.called&&report.pots.find(e=>e.i===black).p!==m.call)foul='黑 8 未进指定袋';
    win(m,foul?other:t,foul||'合法打进黑 8');
  }else if(black)restore(g,[black]);
  let assigned='';
  if(!foul&&!opening&&!m.groups[t]&&ids.length&&!black){
    const firstGroup=group(num(first));
    if(ids.some(i=>group(num(i))===firstGroup)){
      m.groups[t]=firstGroup;m.groups[other]=3-firstGroup;
      assigned='分组为'+groups[firstGroup];
    }
  }
  const own=ids.filter(i=>group(num(i))===m.groups[t]&&num(i)!==8);
  const points=foul?0:opening?ids.length:own.length+(black?1:0);
  if(m.groups[0]){
    m.score=m.groups.map(side=>g.balls.slice(1).filter(b=>b.down&&group(b.id)===side).length);
  }
  // A complete miss or scratch takes precedence as a separate opening foul (§5.5).
  const weak=opening&&m.strict&&!!report.first&&!ids.length&&!scratch&&spread<4;
  if(weak&&m.breakWarning===t)win(m,other,'再次开球不足四球碰库');
  if(foul&&m.winner==null){
    m.breakChoice=weak?'weak':null;
    // A scratched cue has no position at which to accept the table (CBSA §5.4).
    hand(g,opening&&!weak?'line':'any');
  }
  const info=opening&&black?'黑 8 已复位':assigned;
  return {first,points,foul,info,assigned:!!assigned};
}
function snooker(g,report,ids,scratch,legal){
  const m=g.match,t=m.turn,other=1-t,{together}=report;
  const reds=g.balls.slice(7).filter(b=>!b.down).length;
  const clearing=m.phase==='clear',last=clearing&&m.on===6;
  const nominee=m.nomination,onValue=clearing?value(m.on):1;
  // WPBSA §3.6, 3.11(c) and 3.12. Only two reds on, or a nominated
  // free ball together with a ball on, may be struck simultaneously.
  const freePair=nominee&&together?.includes(nominee)&&together.some(i=>legal.includes(i));
  const doubleFoul=together&&!freePair&&!(m.phase==='red'&&!nominee&&together.every(i=>i>=7));
  const first=freePair?nominee:report.first;
  m.nomination=null;m.freeBall=false;
  const wrong=ids.filter(i=>i!==nominee&&(!legal.includes(i)||(m.phase==='color'&&i!==first)));
  let foul=scratch?'母球落袋':!first?'未碰目标球':doubleFoul?'同时首碰'+together.map(i=>label(g,i)).join('和'):(nominee?first!==nominee:!legal.includes(first))?'首碰'+label(g,first)+'错误':wrong.length?'误入'+label(g,wrong[0]):'';
  if(!foul&&nominee&&!ids.length&&!(clearing&&m.on===5)&&snookered(g,nominee))foul='用指定自由球做成障碍';
  const points=foul?0:nominee?(clearing?Math.min(ids.length,1):ids.length)*onValue:ids.reduce((s,i)=>s+value(i),0);
  let info='',penalty=0;
  if(foul){
    penalty=Math.max(4,...(doubleFoul?together.map(i=>i===nominee?onValue:value(i)):[]),m.phase==='color'&&(first>=7||together?.some(i=>i>=7))?7:0,clearing?value(m.on):0,nominee&&first===nominee?onValue:value(first),...wrong.map(value));
    m.score[other]+=penalty;info='对方 +'+penalty+' 分';
  }else m.score[t]+=points;
  restore(g,ids.filter(i=>i<7&&(!clearing||foul||i===nominee)));
  if(last&&(points||foul)){
    if(m.score[t]!==m.score[other])win(m,m.score[t]>m.score[other]?t:other,'决胜黑球');
    else{
      if(g.balls[6].down)restore(g,[6]);
      else{g.balls[6].down=true;restore(g,[6]);}
      hand(g,'D');info+=' 平分重摆黑球';m.tiebreak=true;
    }
  }else if(!clearing){
    if(m.phase==='red'&&points)m.phase='color';
    else if(reds)m.phase='red';
    else{m.phase='clear';m.on=3;}
  }else if(points&&ids.includes(m.on))m.on=colors[colors.indexOf(m.on)+1];
  if(scratch&&m.winner==null)hand(g,'D');
  return {first,points,foul,info,penalty};
}
export function adjudicate(g,r=g.report){
  const m=g.match,t=m.turn,ids=r.pots.map(p=>p.i).filter(Boolean),scratch=r.pots.some(p=>!p.i);
  r.fromLine=m.hand==='line';
  m.breakChoice=null;m.playAgain=false;
  const legal=eligible(g,ids,true);
  m.hand=null;m.returns=[];m.tiebreak=false;
  if(scratch)m.returns.push(0);
  const result=(pool(g)?eight:snooker)(g,r,ids,scratch,legal);
  const {points,foul,info}=result;
  const stat=m.stats[t];stat.shots++;stat.fouls+=+!!foul;stat.good+=+(points>0);
  if(!foul)stat.pots+=pool(g)?points:ids.length;
  m.run+=points;m.runs[t]=Math.max(m.runs[t],m.run);
  if((!points||m.tiebreak)&&m.winner==null){m.turn=1-t;m.run=0;}
  if(!pool(g)&&foul&&m.winner==null&&!m.tiebreak){
    m.playAgain=!cpu(g);
    if(snookered(g)){m.freeBall=true;result.info+=' · 可指定自由球';}
  }
  m.call=-1;
  const summary=[foul|| (points?(pool(g)?'进 '+points+' 球':'得 '+points+' 分'):'未得分'),result.info].filter(Boolean).join(' · ');
  const event={turn:t,shot:g.shots,first:r.first,score:[...m.score],pots:ids,summary,...result,report:r};
  m.log.push(event);
  if(m.log.length>20)delete m.log[m.log.length-21].report;
  return event;
}
