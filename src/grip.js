import {clamp} from './game.js';
import {cues,cueId} from './cues.js';

// Fraction of the contact area covered with chalk, per tip. This is a
// gameplay model, not a calibrated coefficient of friction. A central hit
// requires little tangential impulse. At the edge dry leather can skid.
export function transfer(level,power,x,y){
  const offset=Math.min(1,Math.hypot(x,y));
  const excess=Math.max(0,offset-(.39+.61*level));
  const slip=clamp(excess*(1.22+power*.004),0,.9);
  const factor=1-slip*.88;
  // Lateral skid pushes the white away from the striking side. Preserve
  // the address angle for undo and store actual velocity for replay.
  const deflection=-x*slip*(.075+.109*slip);
  return {power:Math.max(1,Math.round(power*(1-slip*.34))),x:x*factor,y:y*factor,slip,deflection,miscue:slip>.04,
    wear:.041+.036*power/100+.124*offset**2};
}
export class Tips{
  constructor(saved,automatic=false){
    this.automatic=automatic===true;
    this.levels=cues.map((_,i)=>Number.isFinite(saved?.[i])?clamp(saved[i],0,1):.74);
    this.job=null;
  }
  needsChalk(id){return this.automatic&&!this.job&&this.at(id)<.999;}
  at(id){return this.levels[cueId(id)];}
  start(id,now){if(!this.job)this.job={id:cueId(id),start:now,progress:0};}
  advance(now){
    if(!this.job)return false;
    const j=this.job;
    j.progress=clamp((now-j.start)/1320,0,1);
    if(j.progress<1)return false;
    this.levels[j.id]=1;
    this.job=null;
    return true;
  }
  apply(g,id,power,spin){
    if(g.moving||g.cue.down)return;
    const level=this.at(id);
    const result=transfer(level,power,spin.x,spin.y);
    g.strike(result.power,result.x,result.y,result);
    this.levels[cueId(id)]=Math.max(0,level-result.wear);
    g.report.tip={level,slip:result.slip,miscue:result.miscue,deflection:result.deflection,aim:g.angle,requested:{power,x:spin.x,y:spin.y}};
    return result;
  }
}
