import {Practice,step} from './game.js';

// Simulate only the readable portion of the shot, with the same cloth, pockets,
// spin and contact solver as play. Never touch a live shot or emit any sounds.
export function projectShot(game,power,spin){
  const trial=new Practice(game.bed.mode);
  trial.bed=game.bed;
  trial.balls=game.balls.map(b=>({...b}));
  trial.angle=game.angle;
  trial.strike(power,spin.x,spin.y);
  const out={white:[],gold:[],contact:null};
  const r=trial.report;
  if(!r)return out;
  const add=(path,b)=>{
    if(!b||b.down)return;
    const last=path[path.length-1];
    if(!last||Math.hypot(b.x-last.x,b.z-last.z)>.001)path.push({x:b.x,z:b.z});
  };
  add(out.white,trial.cue);
  const extra=game.bed.mode==='eight'?1.1:1.35;
  let rails=0,cut=false;
  for(let tick=1;trial.moving&&tick<=Math.round(4/step);tick++){
    trial.tick();
    const ball=trial.balls[r.first];
    const hit=!out.contact&&r.first;
    if(hit){
      out.contact={x:trial.cue.x,z:trial.cue.z};
      out.gold.push({x:game.balls[r.first].x,z:game.balls[r.first].z});
    }
    const bounce=rails!==r.rails.length;
    rails=r.rails.length;
    cut=r.contacts>1||rails>1||r.first&&r.time-r.firstTime>extra||r.distance>game.bed.L*2.65;
    if(hit||bounce||cut||tick%10===0||!trial.moving){
      add(out.white,trial.cue);
      if(r.first)add(out.gold,ball);
    }
    if(cut)break;
  }
  return out;
}
export function forecast(view,g,power,spin){
  const key=[power,spin.x,spin.y,g.angle,...g.balls.flatMap(b=>b.down?['-']:[b.x,b.z])].join('/');
  const v=view.prediction;
  if(v&&v.game===g&&v.key===key)return v.result;
  const result=projectShot(g,power,spin);
  view.prediction={game:g,key,result};
  return result;
}
// A radius on either side of the centre path. Split turns at the cushion
// rather than stretching a long, sharp miter beyond it.
export function corridor(path,r){
  const strips=[];
  let strip;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],x=b.x-a.x,z=b.z-a.z,n=Math.hypot(x,z);
    if(n<1e-5)continue;
    const u=-z/n,v=x/n;
    const last=strip?.[strip.length-1];
    if(!last||last.u*u+last.v*v<.68){
      strip=[{...a,u,v}];strips.push(strip);
    }else{
      const k=1/(1+last.u*u+last.v*v);
      last.u=(u+last.u)*k;last.v=(v+last.v)*k;
    }
    strip.push({...b,u,v});
  }
  return strips.map(s=>s.map(({x,z,u,v})=>[[x-u*r,z-v*r],[x+u*r,z+v*r]]));
}
