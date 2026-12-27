import {prepare} from './solo.js';
import {Vector3} from 'three';
import {allowedPlace,freeOptions,names,pool,cpu,player,begin} from './rules.js';

// Same decisions, legal region and placement plane on web and WeChat.
export const zone=g=>g.match?g.match.hand:g.report?.practiceHand;
const canPlace=g=>!g.drill||g.drill.solo&&!g.drill.done;
export const pendingDecision=g=>!!(g.report?.decision&&canPlace(g)&&!cpu(g)&&g.match?.winner==null);
export function offerDecision(g){
  const r=g.report,m=g.match;
  if(!r||!canPlace(g)||m?.winner!=null||cpu(g))return false;
  if(!m&&r.pots.some(p=>p.i===0))r.practiceHand=pool(g)?'any':'D';
  r.decision=!!(zone(g)||m?.freeBall||m?.playAgain);
  if(zone(g)&&!allowedPlace(g,g.cue.x,g.cue.z)){
    const line=g.bed.baulk-g.bed.L;
    outer:for(let j=1;j<=11;j++)for(let n=-12;n<=12;n++){
      const x=line-.024*j,z=n*.023;
      if(allowedPlace(g,x,z)){Object.assign(g.cue,{x,z});break outer;}
    }
  }
  return r.decision;
}
export function prompt(g){
  const m=g.match,z=zone(g);
  const points=m?.playAgain?m.log[m.log.length-1]?.penalty:0;
  const who=m?player(m)+(points?' +'+points+' 分':'')+' · ':'';
  if(m?.freeBall)return who+(m.nomination?'自由球指定为'+names[m.nomination]:'可指定自由球或照常击球');
  if(m?.playAgain&&!z)return who+'对方犯规 · 可让对方继续打';
  if(m?.breakChoice==='weak')return '不足四球碰库 · 接受台面可全台摆球';
  return who+({D:'D 区手中球 · 半圆内或线上',line:'线后自由球 · 开球线后',any:'全台自由球'}[z]||'放置母球');
}
export function placementHint(g){
  const m=g.match;
  if(m?.breakChoice==='weak')return '若让原方重开，再次散球不足将判负';
  if(m?.playAgain&&!m.hand&&!m.freeBall)return '保留罚分，从当前球位继续';
  if(m?.freeBall&&!m.hand)return '点击指定切换代打球';
  return '点击或拖动母球，避开袋口和其他球';
}
export function positionAt(g,v,x,y){
  const p=v.world(x,y);
  if(!p||!allowedPlace(g,p.x,p.z))return false;
  Object.assign(g.cue,{x:p.x,z:p.z});
  return true;
}
export function choices(g){
  const m=g.match,choices=[];
  if(m?.freeBall)choices.push(['next','指定 · '+(names[m.nomination]&&m.nomination?names[m.nomination]:'不指定')]);
  if(m?.playAgain)choices.push(['again','让对方打']);
  if(m?.breakChoice==='weak')choices.push(['opponent','原方重开']);
  if(m?.breakChoice==='weak')choices.push(['self','我方重开']);
  choices.push(['ok',zone(g)||!m?'确认球位':'确认击球']);
  return choices;
}
export function decide(g,key){
  const m=g.match;
  if(key==='next'){
    const ids=[0,...freeOptions(g)];
    m.nomination=ids[(ids.indexOf(m.nomination||0)+1)%ids.length];
    return false;
  }
  if(key==='again'&&m?.playAgain){
    // WPBSA 3.12(f), 3.13. Retain the resulting layout and the awarded foul points.
    m.turn=1-m.turn;m.playAgain=m.freeBall=false;m.nomination=null;
    g.report.decision=!!(m.hand&&!cpu(g));
    return !g.report.decision;
  }
  if(key==='self'||key==='opponent'){
    if(m?.breakChoice!=='weak')return false;
    const t=key==='self'?m.turn:1-m.turn;
    begin(g,{...m,first:t});
    Object.assign(g.match,{first:m.first,number:m.number,frames:m.frames,breakWarning:key==='opponent'?t:null});
  }else{
    if((zone(g)||!m)&&!allowedPlace(g,g.cue.x,g.cue.z))return false;
    if(g.report)g.report.decision=false;
    if(m){m.breakChoice=null;m.playAgain=false;}
    if(g.drill?.solo)prepare(g);
  }
  return true;
}
export function drawZone(ctx,v,g){
  const {L,W,r,baulk}=g.bed,z=zone(g),line=baulk-L;
  if(!z&&g.match)return;
  const p=new Vector3(),map=(x,y)=>{
    p.set(x,r,y).project(v.camera);
    return [(1+p.x)*.5*v.width,(1-p.y)*.5*v.height];
  };
  ctx.save();ctx.beginPath();
  if(z==='D'){
    for(let i=0;i<=80;i++){
      const a=i*Math.PI/80;
      ctx[i?'lineTo':'moveTo'](...map(line-.292*Math.sin(a),.292*Math.cos(a)));
    }
  }else{
    const end=z==='line'?line:L-r;
    ctx.moveTo(...map(-L+r,-W+r));ctx.lineTo(...map(end,-W+r));
    ctx.lineTo(...map(end,W-r));ctx.lineTo(...map(-L+r,W-r));
  }
  ctx.closePath();ctx.fillStyle='rgba(114,255,212,.15)';ctx.fill();
  ctx.lineWidth=1.8;ctx.strokeStyle='#96ffe0';ctx.stroke();
  const [x,y]=map(g.cue.x,g.cue.z),edge=map(g.cue.x+r,g.cue.z);
  ctx.beginPath();ctx.arc(x,y,Math.max(9,Math.hypot(x-edge[0],y-edge[1])+4),0,Math.PI*2);
  ctx.strokeStyle='#ffe29b';ctx.stroke();ctx.restore();
}
