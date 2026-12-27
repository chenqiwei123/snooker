import * as T from 'three';
import {clamp} from './game.js';

const ease=x=>x*x*(3-2*x);
const vec=(...a)=>new T.Vector3(...a);
// Arc length, in metres, around the actual rails with space for hips, shoes
// and the carrying hand. Rounded corners keep yaw continuous at the pockets.
export class Walk{
  constructor(g,now,hand=1){
    this.hand=hand;
    const {L,W,mode}=g.bed,r=.57,h=Math.PI/2,p=this.path=new T.Path();
    p.moveTo(-L,-W-r);
    p.lineTo(L,-W-r);p.absarc(L,-W,r,-h,0,false);
    p.lineTo(L+r,W);p.absarc(L,W,r,0,h,false);
    p.lineTo(-L,W+r);p.absarc(-L,W,r,h,2*h,false);
    p.lineTo(-L-r,-W);p.absarc(-L,-W,r,2*h,3*h,false);
    this.length=p.getLength();
    this.dist=this.goal=this.spot(g);
    const start=this.at(this.dist);this.x=start.x;this.z=start.y;
    this.last=now;this.zoom=1;this.height=1.05;this.floor=mode==='eight'?-.78:-.822;
    this.lean=0;this.gait=0;this.moving=false;this.step=0;this.stride=0;
  }
  at(s){return this.path.getPoint(((s/this.length)%1+1)%1);}
  // Invert the stance geometry. The cue line runs beside the body's
  // centre, through the grip, and the forward intersection is the white.
  angle(g){
    const p=this.at(this.dist),x=g.cue.x-p.x,z=g.cue.z-p.y;
    return Math.atan2(z,x)-Math.asin(this.hand*.155/Math.hypot(x,z));
  }
  spot(g,a=g.angle){
    const {x,z}=g.cue,dx=Math.cos(a),dz=Math.sin(a);
    const error=p=>(p.y-z)*dx-(p.x-x)*dz+this.hand*.155;
    // The offset origin lies inside the convex walkway. Only the back
    // intersection changes from positive to negative along this path.
    let lo=0,hi=this.length;
    for(let i=1;i<=64;i++){
      const s=i*this.length/64;
      if(error(this.at(lo))>=0&&error(this.at(s))<=0){hi=s;break;}
      lo=s;
    }
    for(let i=0;i<24;i++){
      const mid=(lo+hi)/2;
      if(error(this.at(mid))>0)lo=mid;else hi=mid;
    }
    return (lo+hi)*.5;
  }
  target(g,a){
    const n=this.length,d=this.spot(g,a)-this.dist;
    this.goal=this.dist+d-n*Math.round(d/n);
    this.selected=this.moving=true;
  }
  stop(){
    this.selected=this.moving=false;
    this.time=null;this.goal=this.dist;this.stride=0;this.held=0;this.manualStep=0;
  }
  cycle(){
    if(this.first){this.first=false;this.profile=true;}
    else if(this.profile)this.profile=false;
    else this.first=true;
  }
  get nextView(){return this.first?'侧拍':this.profile?'跟拍':'人眼';}
  // A drag is a displacement, never a destination. Do not queue up a
  // walk to finish after the finger has stopped or reversed direction.
  move(dx,dy){
    if(!dx&&!dy)return;
    if(this.selected||this.held)this.stop();
    const shift=-dx*.0032;
    this.dist+=shift;this.goal=this.dist;
    this.manualStep=(this.manualStep||0)+shift;
    this.height=clamp(this.height+dy*.0027,.73,1.86);
    this.moving=!!this.manualStep;
  }
  hold(direction,now){
    this.stop();
    this.last=now;
    this.dist+=direction*.045;this.goal=this.dist;
    this.held=direction;this.moving=true;
  }
  // Advance along the rails without touching the camera, so an overview shot of the whole table
  // can keep playing while the body walks across it.
  walkTo(now){
    const dt=clamp((now-this.last)*.001,0,.065);
    this.last=now;
    const prior=this.dist;
    if(this.time!=null){
      const f=this.duration?clamp((now-this.time)/this.duration,0,1):1;
      this.dist=this.start+(this.goal-this.start)*ease(f);
      if(f>=1)this.time=null;
    }else if(this.held){
      this.dist+=this.held*.62*dt;this.goal=this.dist;
    }else if(this.selected){
      const delta=this.goal-prior;
      this.dist+=clamp(delta*(1-Math.exp(-dt*8)),-.95*dt,.95*dt);
      if(Math.abs(this.goal-this.dist)<.002)this.dist=this.goal;
    }
    const shift=this.dist-prior+(this.manualStep||0);
    this.manualStep=0;
    this.step+=Math.abs(shift)*Math.PI/.28;
    this.stride=shift&&dt?clamp(shift/dt,-1,1):0;
    this.gait+=(this.stride-this.gait)*(1-Math.exp(-dt*14));
    this.moving=!!(this.held||this.goal!==this.dist||this.stride);
    const p=this.at(this.dist);this.x=p.x;this.z=p.y;
    return dt;
  }
  face(pose,t){
    this.lean=ease(clamp(t*1.42,0,1));
    const inward=Math.atan2(-this.x,-this.z),da=Math.atan2(pose.dx,pose.dz)-inward;
    this.yaw=inward+Math.atan2(Math.sin(da),Math.cos(da))*this.lean;
  }
  // Walk the rails while the overview keeps the camera. The current framing is remembered so the
  // drop into the stance blends out of exactly what the player is looking at.
  stroll(view,pose,now){
    // Upright on the walk: the body only folds over the cue once it reaches the next stance, which
    // the drop blend does on the way back down.
    this.walkTo(now);this.face(pose,0);
    const c=view.camera;
    this.eye=c.position.clone();this.q=c.quaternion.clone();this.fov=c.fov;
  }
  frame(view,pose,now,t){
    const {camera:c}=view;
    this.walkTo(now);
    this.face(pose,t);
    const p=this.at(this.dist);
    const turn=Math.atan2(pose.x-p.x,pose.z-p.y)-this.yaw;
    this.glance=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-.66,.66);
    this.nod=clamp(Math.atan2(.79,Math.hypot(pose.x-p.x,pose.z-p.y))-.12,.16,.52);
    // Third-person shoulder framing leaves a clear view of the bed.
    const dx=Math.sin(this.yaw),dz=Math.cos(this.yaw);
    const portrait=c.aspect<.88,back=(portrait?2.45:1.94)/this.zoom;
    const side=back*(portrait?.49:.56);
    const headBob=.014*this.stride*Math.sin(this.step*2);
    const look=vec(p.x+dx*2.18,.25,p.y+dz*2.18);
    c.position.set(p.x-dx*back-dz*side,this.height+headBob+(portrait?.24:.06)-.28*this.lean,p.y-dz*back+dx*side);
    c.fov=portrait?63:49;c.lookAt(look);c.updateMatrixWorld();c.updateProjectionMatrix();
    if(this.first){
      const eyeHeight=clamp(.86+(this.height-1.05)*.34,.69,1.11);
      c.position.set(p.x+dx*.092,eyeHeight+headBob,p.y+dz*.092);
      c.fov=clamp((portrait?89:68)/this.zoom,38,102);
      c.lookAt(0,-.095,0);c.updateMatrixWorld();c.updateProjectionMatrix();
    }
    if(this.profile){
      const d=(portrait?1.42:1.28)/this.zoom;
      c.position.set(p.x+(dx*.69-dz*.85*this.hand)*d,this.height-.23+headBob,p.y+(dz*.69+dx*.85*this.hand)*d);
      c.fov=portrait?54:42;
      c.lookAt(p.x+dx*.15,.65-.24*this.lean,p.y+dz*.15);
      c.updateMatrixWorld();c.updateProjectionMatrix();
    }
    this.eye=c.position.clone();this.q=c.quaternion.clone();this.fov=c.fov;
    view.units=.002;
  }
}
