import {recommend,restorePlan} from './solo.js';
import {offset,dist,potLine} from './coach.js';
import {pool,pocketName,colors,label} from './rules.js';

export const lessons=[
  ['直线入袋','基础','让白球、目标球和袋口排成一线。瞄准目标球中心，先用中杆熟悉这段距离。'],
  ['长台直球','准度','距离越远，微小的瞄准偏差越明显。先站在球杆后方看准直线，再用方向键微调。'],
  ['半球切入','角度','沿袋口到目标球的连线，向后退一个球直径，就是母球中心要到达的位置。约 30° 时可尝试瞄准目标球边缘。'],
  ['薄球切入','角度','打薄时传给目标球的速度较少。留意白球横向分离，避免跟进另一只袋口。'],
  ['贴库进攻','角度','先看目标球和库边的缝隙。瞄准袋口内沿，观察是先碰球还是先碰库。'],
  ['直线定杆','走位','让母球在接触时接近滑行、不带明显前后旋。短距离可以稍打低一点，观察白球是否停在圆内。'],
  ['高杆跟进','走位','击点上移，让母球在碰撞后继续向前滚。目标是进球后把白球送入前方的金圈。'],
  ['低杆拉回','走位','近距离击打母球下部，保留后旋到撞球时。目标是把白球拉回后方金圈。'],
  ['连续清台','衔接','先找最后一球的进攻线，再反推前一杆母球的落点。进一颗之前，先想好下一颗。'],
  ['切球定分离线','滑行','首碰时保留滑行，看白线与金线近似垂直。再调高击点，观察白球怎样向前弯。'],
  ['一库翻袋','翻袋','先找目标球的碰库点，再倒推出杆方向。库边会吸收速度，反弹角会有变化。'],
  ['借球传进','组合球','先看远球到袋口的线，再从接触点往回找近球的方向。看金线怎样接上青线。'],
  ['加塞一库解球','解球','直线被挡，先让白球吃一库。看侧旋怎样改变反弹方向，再回到中杆用相同力度和瞄准试一次。'],
  ['长距离拉回','强低杆','用低击点和短的母球行程保留后旋。正撞后白球先减速再回拉，留意它经过起点、进入金圈的时机。']
];
export function title(g,k){
  return k===8?(pool(g)?'三球清台':'清彩六球'):lessons[k][0];
}
export const examLength=8;
export const grade=n=>n>=90?'精准稳健':n>=75?'进阶选手':n>=55?'稳定入门':n>=30?'基础成长':'起步练习';
const bankAim=g=>pool(g)?-.6037:-.60145;
// Calibrated so the reference finishes near the centre of each landing
// zone with the current cloth and surface friction. Same targets as before.
function address(g,k){
  const [power,top]=pool(g)?
    ({6:[20,.51],7:[34,-.61],13:[36,-.81]})[k]:
    ({6:[21,.59],7:[38,-.62],13:[43,-.81]})[k];
  return {power,top};
}
// Saved games keep their shot history, but the next hint must match the
// new physics. Refresh just the suggested aim, never the player's aim.
export function refreshHints(g){
  const d=g.drill;
  if(!d||d.done)return;
  restorePlan(g);
  if(d.solo||!d.solution)return;
  if([6,7,13].includes(d.index))Object.assign(d.solution,address(g,d.index));
  if(d.index===10)d.solution.angle=bankAim(g);
  if(d.index===4)aimRailCut(g,d);
}
function aimRailCut(g,d){
  d.solution=potLine(g,{...d.solution,i:d.target,p:d.p});
  d.ghost=d.solution.ghost;
}
export function setup(g,index,exam=false,results=[],attempt=1){
  g.reset();g.match=null;
  const {W,L,r,pockets}=g.bed,s=pool(g);
  const p=index===4?4:5,bag=pockets[p],k=index;
  const d=g.drill={index,exam,results,attempt,done:false,hinted:false,p,stage:0,info:'',target:s?1:7};
  for(const ball of g.balls.slice(1))ball.down=true;
  if(k>=9){
    const obj=g.balls[d.target],second=g.balls[d.target+1];
    const place=(b,p)=>Object.assign(b,p,{down:false});
    const set=(angle,power,top=0,side=0)=>{d.solution={angle,power,top,side};g.angle=angle+.033;};
    if(k===9||k===13){
      place(obj,offset(bag,.79,-.58));
      const ghost=offset(obj,.79,-2*r);
      if(k===9){
        const a=.79-Math.PI/6;
        place(g.cue,offset(ghost,a,-.41));set(a,s?38:45,-.258);
      }else{
        place(g.cue,offset(ghost,.79,-.21));
        const {power,top}=address(g,k);set(.79,power,top);
        d.zone={...offset(ghost,.79,s?-.69:-.86),r:.13};
      }
    }else if(k===10){
      place(obj,{x:.25*L,z:-.23*W});
      place(g.cue,{x:obj.x-.60,z:obj.z+.45});set(bankAim(g),60,-.18);
    }else if(k===11){
      place(second,offset(bag,.70,-.32));
      place(obj,offset(offset(second,.70,-2*r),.37,-.42));
      place(g.cue,offset(offset(obj,.37,-2*r),.13,-.50));set(.13,37);
      d.final=d.target+1;
    }else if(k===12){
      place(obj,offset(bag,1.02,-.62*W));
      place(g.cue,{x:-.03*L,z:.23*W});
      place(second,{x:(obj.x+g.cue.x)/2,z:(obj.z+g.cue.z)/2});
      set(s?-1.0912:-1.1292,63,0,.60);
    }
    return d;
  }
  if(k===8){
    d.order=s?[1,2,5]:colors.slice();
    d.target=d.order[0];
    d.p=-1;
    for(const i of d.order)g.balls[i].down=false;
    if(s){
      for(const [j,[x,z]] of [[-.16,.58],[.52,-.42],[.76,.36]].entries())
        Object.assign(g.balls[d.order[j]],{x:x*L,z:z*W});
    }
    Object.assign(g.cue,{x:-.63*L,z:.11*W});
    g.angle=.42;d.solution=recommend(g,d.order);
    return d;
  }
  let out=.61,objectDistance=[.42,.80,.53,.44,.61,.44,.44,.44][k];
  let reach=[.47,s?1.27:1.82,.55,.48,.47,.23,.21,.15][k];
  let cut=[0,0,30,52,15,0,0,0][k];
  if(k===4)out=-.112;
  if(k===1)out=.47;
  if(exam){
    objectDistance+=.032;
    if(k<5)reach+=.056;
  }
  const obj=g.balls[d.target];
  Object.assign(obj,offset(bag,out,-objectDistance),{down:false});
  const ghost=offset(obj,out,-2*r);
  const dir=out-cut*Math.PI/180;
  Object.assign(g.cue,offset(ghost,dir,-reach));
  const params=k>=6?address(g,k):{
    power:(s?[24,31,41,51,25,47]:[26,34,51,64,28,59])[k],top:k===5?-.12:0
  };
  d.solution={angle:dir,side:0,...params};
  d.ghost=ghost;
  if(k===4)aimRailCut(g,d);
  if(k>=5){
    const goal=[0,.22,-.27][k-5];
    d.zone={...offset(ghost,out,goal),r:[.065,.105,.12][k-5]};
  }
  g.angle=dir+(exam?(k%2?.083:-.069):k===0?.04:.078);
  return d;
}
export function clearanceTip(g){
  const d=g.drill,s=d.solution;
  if(!s)return '这颗球没有找到稳妥的直进线路。试试翻袋，或重摆后调整上一杆的走位。';
  const next=d.order[d.stage+1];
  const goal=label(g,s.i)+'进'+pocketName(s.p)+'袋。';
  if(!next)return goal+'最后一球，收住白球避开袋口。';
  return goal+(s.next?'留角度接打'+label(g,next)+'进'+pocketName(s.nextPocket)+'袋，预计切角 '+Math.round(s.nextCut)+'°。':
    '下一颗是'+label(g,next)+'，这条路线难以直接衔接。');
}
export function task(g){
  const d=g.drill;
  const pocket=pocketName(d.p)+'袋';
  if(d.index===9)return '目标球进'+pocket+'，首碰时白球接近滑行。';
  if(d.index===10)return '让目标球碰一次库后进'+pocket+'。';
  if(d.index===11)return '先碰近球，借它将远球传进'+pocket+'。';
  if(d.index===12)return '白球先碰一次库，绕过障碍把远球打进'+pocket+'。';
  if(d.order)return (pool(g)?'按 1、10、8 号顺序进球':'按黄、绿、棕、蓝、粉、黑顺序进球')+'，不中断。';
  return '把目标球打进'+pocketName(d.p)+'袋'+(d.zone?'，白球停在金圈内。':'。');
}
export function assess(g){
  const d=g.drill,r=g.report;
  if(d.done)return;
  const hit=r.first===d.target,scratch=r.pots.some(e=>!e.i);
  const pot=r.pots.some(e=>e.i===(d.final??d.target)&&(d.p===-1||e.p===d.p));
  const error=d.zone?dist(g.cue,d.zone):0;
  const line=d.solution?Math.atan2(Math.sin(r.angle-d.solution.angle),Math.cos(r.angle-d.solution.angle))*180/Math.PI:0;
  const valid=hit&&pot&&!scratch&&r.pots.length===1;
  const miss=d.index===9&&Math.abs(r.rollRatio??r.rollAtHit)>.085?'首碰时还有明显前旋或后旋，微调击点。':
    d.index===10&&r.rails.filter(e=>e.i===d.target).length!==1?'目标球需要恰好碰一次库。':
    d.index===12&&r.rails.filter(e=>!e.i&&!e.after).length!==1?'白球需要先碰一次库再碰目标球。':'';
  const success=valid&&!miss&&(!d.zone||error<=d.zone.r);
  const side=line>0?'逆时针':'顺时针';
  const tip=Math.abs(line)>.12?'尝试将出杆方向'+side+'微调 '+Math.abs(line).toFixed(1)+'°。':'方向接近参考线，试着改变力度。';
  let info=scratch?'母球落袋，试着减力或改变击点。':!hit?(r.first?'首碰球错误。':'没有碰到目标球。')+(d.order?'':tip):
    !pot?(d.order?'进攻未果，检查下一杆的走位。':tip):r.pots.length!==1?'多颗球同时落袋，请按顺序单独打进。':
    miss?miss:!success?'白球距圈心 '+Math.round(error*100)+' cm。调整击点或力度。':d.zone?'进球并完成走位！':'目标球入袋！';
  if(d.order&&success){
    d.stage++;
    if(d.stage<d.order.length){
      d.target=d.order[d.stage];d.info='已连进 '+d.stage+' 颗';
      d.solution=recommend(g,d.order.slice(d.stage));
      return;
    }
  }
  if(d.order)d.solution=null;
  const score=success?10:scratch||!hit?0:valid?6:2;
  d.result={index:d.index,success,score,info,hinted:d.hinted,cut:r.cut,error,hit,pot,scratch,power:r.power};
  d.done=true;d.info=info;
  if(d.exam)d.results.push(d.result);
  return d.result;
}
export function reportCard(results){
  const score=Math.round(results.reduce((a,b)=>a+b.score,0)/80*100);
  const sections=[['直线',[0,1]],['切球与贴库',[2,3,4]],['母球控制',[5,6,7]]].map(([name,ids])=>{
    const tasks=results.filter(b=>ids.includes(b.index));
    return {name,rate:Math.round(tasks.reduce((a,b)=>a+b.score,0)/(10*ids.length)*100)};
  });
  const weakest=results.slice().sort((a,b)=>a.score-b.score)[0];
  return {score,grade:grade(score),sections,results,recommend:weakest?.index??0};
}
