import {clamp} from './game.js';

// Axis runs from full withdrawal (0) to the contact mark (0.94).
export const rest=.81, gate=.94;
export const idleGap=.023;
const maxGap=.207;
export const tipGap=power=>.023+power*.00037;
const depth=x=>clamp((rest-x)/rest,0,1);
export function gapAt(x){
  if(x>=rest)return idleGap*clamp((gate-x)/(gate-rest),0,1);
  // Less movement per millimetre of drag near maximum extension.
  const f=depth(x);
  return idleGap+(maxGap-idleGap)*f*(1.3-.3*f);
}

export class Stroke{
  constructor(time){
    this.x=this.goal=rest;
    this.time=this.moved=time;
    this.back=0;this.farthest=rest;
    this.speed=0;this.fired=false;this.toward=false;
  }
  advance(time){
    const dt=Math.max(0,time-this.time);
    this.time=Math.max(this.time,time);
    // Closed-form damping, in milliseconds. Short feathering stays responsive.
    const pull=this.goal<this.x;
    const load=depth(Math.min(this.goal,this.x));
    const tau=pull?14+60*load*load:9+13*load;
    this.x+=(this.goal-this.x)*(1-Math.exp(-dt/tau));
    this.back=Math.max(this.back,depth(this.x));
  }
  move(position,time){
    if(this.fired)return;
    const x=clamp(position,0,1),delta=x-this.goal;
    const dt=Math.max(1,time-this.moved);
    this.advance(time);
    if(Math.abs(delta)<.0001)return;
    // A new backswing replaces the previous rehearsal. Measure only forward
    // travel, with a short velocity window so a pause at the back is allowed.
    if(delta<0){
      if(this.toward&&this.goal-x>.002){
        this.farthest=x;
        this.back=depth(this.x);
      }
      this.toward=false;
      this.speed=0;
      this.farthest=Math.min(this.farthest,x);
    }else{
      this.toward=true;
      const w=Math.exp(-dt/52);
      this.speed=this.speed*w+Math.min(12,delta*1000/dt)*(1-w);
    }
    this.goal=x;
    this.moved=time;
    if(x<gate||!this.toward||depth(this.farthest)<.09)return;
    const draw=clamp(.78*this.back+.22*depth(this.farthest),0,1);
    const pace=clamp((this.speed-.12)/5.6,0,1);
    this.fired=true;
    // Limit an impulsive flick with no draw, even at high pointer speed.
    const power=Math.round(clamp(3+draw*(23+54*pace)+22*pace,3,100));
    return {power,draw,speed:this.speed,gap:gapAt(this.x)};
  }
  get gap(){return gapAt(this.x);}
}
