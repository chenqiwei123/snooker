import * as T from 'three';
import {clamp} from './game.js';
import {shaft,stanceCamera} from './stance.js';

const up=new T.Vector3(0,1,0);
const half=Math.PI/2;
const v3=(...args)=>new T.Vector3(...args);

// Perspective and shot timing are shared by the WebGL room and the mobile canvas table.
export class TableCamera {
  constructor(){
    this.camera=new T.PerspectiveCamera(34,1,.025,50);
    this.ray=new T.Raycaster();
  }
  preset(mode){
    this.mode=mode;this.zoom=1;this.fixed=null;this.bend=null;this.rise=null;this.gaze={yaw:0,tilt:0,wide:false};
    this.azimuth=0;
    this.pitch=mode==='top'?half:mode==='cue'?.235:.913;
    this.focus=v3(0,0,0);
  }
  orbit(dx,dz){
    if(this.fixed){this.look(dx,dz);return;}
    if(this.mode==='cue')this.preset('free');
    this.mode='free';
    this.azimuth-=dx*.007;
    this.pitch=clamp(this.pitch+dz*.006,.17,half);
  }
  world(x,y){
    this.ray.setFromCamera({x:x/this.width*2-1,y:1-y/this.height*2},this.camera);
    return this.ray.ray.intersectPlane(new T.Plane(up,-this.game.bed.r),v3());
  }
  magnify(factor,x,y){
    if(this.fixed){
      this.zoom=clamp(this.zoom*factor,this.gaze.wide?1:.53,2.6);
      return;
    }
    const z=this.zoom, p=this.world(x,y);
    this.zoom=clamp(z*factor,1,this.mode==='cue'?1.68:3.5);
    if(!p||this.mode==='cue')return;
    if(this.zoom>z)this.focus.lerp(p,1-z/this.zoom);
    else this.focus.multiplyScalar((this.zoom-1)/(z-1||1));
    const {L,W}=this.game.bed;
    this.focus.x=clamp(this.focus.x,-L,L);this.focus.z=clamp(this.focus.z,-W,W);
  }
  lower(){
    this.preset('cue');
    this.bend=performance.now();
  }
  lock(spin,now){
    this.fixed=shaft(this.game,spin);
    this.fixed.standAt=now+3000;
    this.fixed.lastLook=now;
    this.bend=null;
  }
  // Follow the object ball from the player's eyes, never from a travelling camera.
  trackObject(now){
    const {game:g,fixed:p,gaze}=this,r=g.report;
    const dt=clamp((now-p.lastLook)/1000,0,.1);
    p.lastLook=now;
    if(!r?.first)return false;
    const b=g.balls[r.first];
    if(b.down||r.pots.some(e=>e.i===r.first))return true;
    if(gaze.manual||gaze.wide||!dt)return false;
    const x=b.x-p.x+.635*p.dx,z=b.z-p.z+.635*p.dz;
    const distance=Math.hypot(x,z);
    if(distance<.13)return false;
    const height=Math.max(.154,.106+p.rise*.64);
    const yaw=Math.atan2(z,x)-p.a;
    const tilt=Math.atan2(height-g.bed.r,distance)-Math.atan2(height-.026,1.135);
    const delta=yaw-gaze.yaw;
    const smooth=1-Math.exp(-dt/.072);
    gaze.yaw+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta))*smooth,-dt*3.4,dt*3.4);
    gaze.tilt+=clamp((tilt-gaze.tilt)*smooth,-dt*.85,dt*.85);
    return false;
  }
  standIfDue(now,animate){
    // Only live shots have a deadline. A replay owns its camera until the viewer switches.
    const deadline=this.fixed?.standAt;
    if(deadline==null)return false;
    if(this.game.moving&&now<deadline&&!this.trackObject(now))return false;
    const c=this.camera, distance=this.gaze.wide?c.position.length():1.135;
    this.preset('free');
    if(animate){
      this.rise={start:now,rotation:c.quaternion.clone(),fov:c.fov,distance,
        focus:c.getWorldDirection(v3()).multiplyScalar(distance).add(c.position)};
    }
    return true;
  }
  look(dx,dy){
    if(dx||dy)this.gaze.manual=true;
    const radians=clamp(this.camera.fov*Math.PI/180/this.height,.0012,.004);
    this.gaze.yaw-=dx*radians*1.8;
    this.gaze.tilt=clamp(this.gaze.tilt-dy*radians*1.35,-.18,1.26);
  }
  center(wide=false){
    this.gaze={yaw:0,tilt:0,wide};
    this.zoom=1;
  }
  listener(x,z){
    const p=v3(x,.028,z).applyMatrix4(this.camera.matrixWorldInverse);
    return {pan:clamp(p.x/(this.mode==='cue'?Math.max(.6,-p.z*.6):1.85),-.9,.9),
      gain:this.mode==='cue'?1.1/(1+Math.max(0,-p.z-.63)*.21):.91};
  }
  frame(pose,now=performance.now()){
    const {width:w,height:h,camera:c,game,mode}=this;
    const {L,W,r}=game.bed, portrait=h>w,vertical=h>w*1.38;
    c.aspect=w/h;
    c.up.copy(up);
    if(mode==='cue'){
      const t=this.bend==null?1:clamp((now-this.bend)/530,0,1);
      if(t>=1)this.bend=null;
      stanceCamera(c,pose,this.zoom,t,this.gaze);
      this.units=.0015;
      return;
    }
    const a=this.azimuth+(vertical?half:0),b=this.pitch,D=mode==='top'?L*13:L*3.25;
    const out=v3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
    const eye=this.focus.clone().addScaledVector(out,D);
    c.position.copy(eye);c.up.set(-Math.sin(a)*Math.sin(b),Math.cos(b),-Math.cos(a)*Math.sin(b));
    c.lookAt(this.focus);c.updateMatrixWorld();
    let left=0,right=0,front=0,back=0;
    for(const i of [-1,1])for(const j of [-1,1]){
      const p=v3((L+.14)*i,.04,(W+.14)*j).add(this.focus).applyMatrix4(c.matrixWorldInverse);
      left=Math.min(left,-p.x/p.z);right=Math.max(right,-p.x/p.z);
      back=Math.max(back,-p.y/p.z);front=Math.min(front,-p.y/p.z);
    }
    const topSpace=this.insets?.top??(portrait?174:h<=500?96:h<=690?123:clamp(h*.178,155,185));
    const bottomSpace=this.insets?.bottom??(portrait?184:clamp(h*.209,94,240));
    const safeH=Math.max(h*.39,h-topSpace-bottomSpace);
    const f=Math.min(w*(portrait?.938:.886)/(right-left),safeH/(back-front))*this.zoom;
    c.fov=2*Math.atan(h/(2*f))*180/Math.PI;
    const yShift=(bottomSpace-topSpace)/h;
    let framing=1;
    if(this.rise){
      // Pull back around the point the player was watching, then frame the whole table.
      const from=this.rise,t=clamp((now-from.start)/420,0,1),k=1-t*t*(3-2*t);
      c.quaternion.slerp(from.rotation,k);
      c.position.set(0,0,D+(from.distance-D)*k).applyQuaternion(c.quaternion)
        .add(this.focus.clone().lerp(from.focus,k));
      c.fov+=(from.fov-c.fov)*k;
      framing=1-k;
      c.updateMatrixWorld();
      if(t===1)this.rise=null;
    }
    c.updateProjectionMatrix();
    c.projectionMatrix.elements[8]=(right+left)*f/w*framing;
    c.projectionMatrix.elements[9]=((back+front)*f/h-yShift)*framing;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.units=D/f;
  }
}
