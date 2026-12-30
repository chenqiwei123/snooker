import {clamp} from './game.js';
import {attacks,dist,simulate,potLine} from './coach.js';
import {pool,label,pocketName} from './rules.js';

const line=(n,end)=>Array.from({length:n},(_,i)=>[end*(2*i/(n-1)-1),0]);
export const patterns=[
  ['一字形','五球短排 · 练定杆和小幅走位',line(5,.56)],
  ['五筒','四角加中心 · 留出下一球角度',[[-.5,-.5],[-.5,.5],[0,0],[.5,-.5],[.5,.5]]],
  ['十字形','先处理挡路球，避免撞散球形',[...line(3,.38),[0,-.55],[0,.55]]],
  ['T 字形','横排转纵排，练跨区衔接',[...line(5,.56),[.56,-.48],[.56,.48]]],
  ['九球一字','沿长轴逐步移动，少跑远台',line(9,.77)],
  ['十五球蛇彩','控制分离角，连续短距离叫球',line(15,.82)]
];
export const remaining=g=>g.balls.map((b,i)=>!b.down&&i).filter(Boolean);
export const layout=g=>g.balls.map(b=>b.down?null:[b.x,b.z]);
export const ballOrder=g=>pool(g)?g.balls.map((_,i)=>i).sort((a,b)=>g.balls[a].id-g.balls[b].id):
  [0,3,1,2,4,5,6,...g.balls.slice(7).map((_,i)=>7+i)];
export function pattern(g,index){
  const {L,W}=g.bed,points=patterns[index][2],a=g.balls.map(()=>null);
  const ids=pool(g)?ballOrder(g).slice(1):points.map((_,i)=>i+7);
  a[0]=[-.38*L,.62*W];
  points.forEach(([x,z],j)=>a[ids[j]]=[x*L,z*W]);
  return a;
}
export function placeError(g,points,id,x,z){
  const {L,W,r,hole,pockets}=g.bed;
  if(!Number.isFinite(x+z)||Math.abs(x)>L-r||Math.abs(z)>W-r)return '球心需离库边至少半颗球';
  if(pockets.some(p=>Math.hypot(p.x-x,p.z-z)<hole+r*.6))return '离袋口太近，往台内移一点';
  if(points.some((p,i)=>i!==id&&p&&Math.hypot(p[0]-x,p[1]-z)<2*r-1e-7))return '两球重叠，请留出空间';
  return '';
}
export function validLayout(g,points){
  return Array.isArray(points)&&points.length===g.balls.length&&!!points[0]&&points.slice(1).some(Boolean)&&
    points.every((p,i)=>p===null||Array.isArray(p)&&p.length===2&&!placeError(g,points,i,p[0],p[1]));
}
function arrange(g,points){
  g.reset();g.match=null;
  g.balls.forEach((b,i)=>{
    b.down=!points[i];
    if(!b.down)[b.x,b.z]=points[i];
  });
}
export function beginSolo(g,points,index=-1){
  if(!validLayout(g,points))return false;
  arrange(g,points);
  const d=g.drill={solo:true,index,name:patterns[index]?.[0]||'自摆球形',initial:layout(g),coaching:false,
    total:remaining(g).length,run:0,best:0,done:false,info:'',hinted:false};
  prepare(g);
  g.angle=d.solution?d.solution.angle+.045:0;
  return true;
}
// Shortlist direct pots geometrically, then play them on a separate, silent table.
// Only verified pots can become a demonstration. The next shot is a sight line.
export function recommend(g,order=null){
  const shots=attacks(g,g.cue,order?[order[0]]:remaining(g));
  let best=null;
  for(const shot of shots.slice(0,4)){
    for(const [factor,top] of [[.78,0],[1,-.38],[.76,.36],[1.08,0]]){
      const s=potLine(g,{...shot,power:clamp(Math.round(shot.power*factor),14,88),top});
      const trial=simulate(g,s),r=trial.report;
      if(trial.moving||r.first!==s.i||r.pots.some(e=>!e.i)||!r.pots.some(e=>e.i===s.i&&e.p===s.p))continue;
      if(order&&(r.together||r.pots.length!==1))continue;
      const ids=order?order.slice(1,2):remaining(trial),next=attacks(trial,trial.cue,ids)[0];
      const rails=r.rails.filter(e=>!e.i).length;
      const score=s.rank*.8+(next?next.rank:ids.length?8:-1)+.17*r.distance+.28*rails+.32*(r.contacts-1)+Math.abs(top)*.08+3*(r.pots.length-1);
      if(!best||score<best.score){
        const {x,z}=trial.cue;
        best={...s,physics:r.physics,score,rails,next:next?.i,nextPocket:next?.p,nextCut:next?.cut,
          roll:r.rollRatio??r.rollAtHit,travel:Math.max(0,r.distance-dist(g.cue,s.ghost)),zone:{x,z,r:pool(g)?.105:.125},path:r.path,target:r.target};
      }
      if(!ids.length)return best;
    }
  }
  return best;
}
export function prepare(g){
  const d=g.drill,s=d.solution=d.done?null:recommend(g);
  d.target=s?.i;d.p=s?.p??-1;d.zone=s?.zone;
}
export function restorePlan(g){
  const d=g.drill;
  if(d?.solo&&!d.done&&(!d.solution?.physics||d.solution.travel==null))prepare(g);
  if(d?.order&&!d.done&&!d.solution?.physics)d.solution=recommend(g,d.order.slice(d.stage));
}
export function previewShot(g){
  const d=g.drill,s=d.solution;
  if(!s)return null;
  return {...simulate(g,s).report,zone:s.zone,p:s.p,solo:true};
}
export function soloGuide(g){
  const d=g.drill,s=d.solution;
  if(d.done)return [d.info,'最高连进 '+d.best+' 颗 · 共打 '+g.shots+' 杆','重摆原形，再试一次。'];
  if(!s)return ['暂未找到稳妥的直进线路。',remaining(g).length>1?'试着薄碰外侧球，打开球堆。':'先看翻袋线路，留意白球不要跟袋。','也可以重新摆球，留一条进攻线。'];
  const mm=Math.round(Math.abs(s.top)*g.bed.r*610);
  const contact=s.top===0?'打球心':'球心下方 '+mm+' mm';
  const cue=s.top>0?'球心上方 '+mm+' mm':contact;
  const aim=s.cut<3?'直球，瞄准目标球中心':'切角约 '+Math.round(s.cut)+'°，瞄白色虚球中心';
  const next=s.next?'接打'+label(g,s.next)+(s.nextPocket!=null?'进'+pocketName(s.nextPocket)+'袋':'')+'，留约 '+Math.round(s.nextCut)+'°':
    remaining(g).length===1?'收尾先求进球，别让白球跟袋。':'下一球没有明显直线，留意解球。';
  const reason=s.roll<-.085?'撞球时仍有后旋，白球会往回收':
    s.roll>.085?(s.top<0?'低击点减缓前冲，触球时仍有前旋':'触球时有前旋，白球会向前弯'):
    s.cut>5?'触球时接近滑行，先沿切线分离':'触球时接近滑行，减少前后跑动';
  const distance=s.travel!=null?'约 '+Math.round(s.travel*100)+' cm':'';
  return [label(g,s.i)+'进'+pocketName(s.p)+'袋 · '+(s.top>0?'高杆':s.top<0?'低杆':'中杆')+' '+s.power+'%',aim,
    cue+'，沿瞄准线平稳送杆',reason,
    '碰后走'+distance+(s.rails?'，吃 '+s.rails+' 库':'，不吃库')+'停进金圈',next];
}
export function soloLine(g){
  const d=g.drill;
  if(d.done)return d.info;
  if(!d.coaching)return '自主练习 · 连进 '+d.run+' 颗';
  return d.solution?soloGuide(g)[0]+' · 白球进金圈':'暂无稳妥直线 · 点教练看建议';
}
export function soloReport(g){
  const d=g.drill,r=g.report,s=d.solution;
  d.before={points:r.start.map(p=>p&&p.slice(0,2)),angle:r.angle,shots:g.shots-1,run:d.run,best:d.best};
  const scratch=r.pots.some(e=>!e.i),pots=r.pots.filter(e=>e.i).length;
  const planned=s&&r.first===s.i&&r.pots.some(e=>e.i===s.i&&e.p===s.p);
  const error=planned?dist(g.cue,s.zone):null;
  const close=planned&&error<=s.zone.r;
  d.run=scratch||!pots?0:d.run+pots;
  d.best=Math.max(d.run,d.best);
  d.done=!remaining(g).length;
  const delta=s&&Math.atan2(Math.sin(r.angle-s.angle),Math.cos(r.angle-s.angle))*180/Math.PI;
  let tip;
  if(scratch)tip='白球落袋，连进中断。换击点避开袋口。';
  else if(!pots){
    tip=!r.first?'空杆，先对准目标球。':'没进球，连进中断。';
    if(s&&Math.abs(delta)>.12&&Math.abs(delta)<12)tip+='重打时'+(delta>0?'逆':'顺')+'时针调 '+Math.abs(delta).toFixed(1)+'°';
    else if(s&&Math.abs(delta)<=.12&&r.power<s.power)tip+='加力到 '+s.power+'% 试试。';
  }else if(planned){
    tip='连进 '+d.run+' 颗 · '+(close?'走位到位':'白球偏离圈心 '+Math.round(error*100)+' cm');
    if(!close){
      if(Math.abs(r.top-s.top)>.12)tip+='，击点试着'+(r.top>s.top?'下移':'上移');
      else if(Math.abs(r.power-s.power)>=3)tip+='，试着'+(r.power>s.power?'减':'加')+'力到 '+s.power+'%';
      else if(Math.abs(r.side)>.09)tip+='，先去掉侧旋';
    }
  }else tip='连进 '+d.run+' 颗 · 重新观察下一球';
  d.voice=scratch?'scratch':!pots?(!r.first?'target':'miss'):d.done?'clear':close?'zone':planned?'position':'nice';
  d.info=d.done?(scratch?'最后一杆白球落袋，未完成清台':d.run===d.total?'一杆清台！连进 '+d.total+' 颗':'完成清台 · 最高连进 '+d.best+' 颗'):tip;
  d.result=d.done?{success:!scratch,scratch}:null;
  prepare(g);
}
export function retryShot(g){
  const d=g.drill,b=d?.before;
  if(!b)return false;
  arrange(g,b.points);g.angle=b.angle;g.shots=b.shots;
  Object.assign(d,{run:b.run,best:b.best,done:false,result:null,before:null,info:'',voice:null});
  prepare(g);
  return true;
}
