import * as T from 'three';
import {clamp} from './game.js';
import {Walk} from './walk.js';
import {shaft,stanceCamera} from './stance.js';

const up=new T.Vector3(0,1,0);
const half=Math.PI/2;
const v3=(...args)=>new T.Vector3(...args);

// Perspective and shot timing are shared by the WebGL room and the mobile canvas table.
export class TableCamera {
  constructor(){
    this.camera=new T.PerspectiveCamera(34,1,.025,105);
    this.ray=new T.Raycaster();
    // +1 keeps the cue on the right of the prone frame, -1 mirrors it to the left.
    this.hand=1;
  }
  now(){return performance.now();}
  preset(mode){
    this.visit=null;this.station=null;this.scanning=false;this.showTools=false;
    this.immersive=false;this.detail=null;this.walk=this.entry=null;this.cueBlend=null;
    this.mode=mode;this.zoom=1;this.fixed=null;this.bend=null;this.rise=null;this.gaze={yaw:0,tilt:0,wide:false};
    this.azimuth=0;
    this.pitch=mode==='top'?half:mode==='cue'?.235:.913;
    this.focus=v3(0,0,0);
  }
  // Preserve the physical stance as well as the lens when watching a shot.
  saveView(){
    const saved={};
    this.walk?.stop();
    for(const k of ['mode','azimuth','pitch','zoom','focus','fixed','bend','gaze','immersive',
      'walk','entry','station','rise','scanning','showTools','detail','visit','cueBlend','insets'])
      saved[k]=this[k];
    const rotations=this.active?.balls?.map(o=>o.ball.quaternion.clone());
    return ()=>{
      Object.assign(this,saved);
      if(this.walk)this.walk.last=this.now();
      rotations?.forEach((q,i)=>this.active.balls[i].ball.quaternion.copy(q));
    };
  }
  // Inspection has its own orbit and magnification. Leaving it restores the
  // exact playing camera without modifying aim, shot settings or ball poses.
  inspectBall(step=0){
    const {balls,bed,moving}=this.game;
    if(moving||this.fixed)return;
    const order=balls.map((_,i)=>i).filter(i=>!balls[i].down);
    if(!order.length)return;
    if(bed.mode==='eight')order.sort((a,b)=>balls[a].id-balls[b].id);
    let d=this.detail;
    if(!d){
      const black=order.find(i=>bed.mode==='eight'?balls[i].id===8:i===6);
      d=this.detail={index:black??order[0],angle:2.83,pitch:.23,zoom:1};
    }
    d.index=order[(order.indexOf(d.index)+step+order.length)%order.length];
    this.bend=null;this.rise=null;
  }
  detailFrame(){
    const {detail:d,camera:c,game:g}=this,{r,L,W}=g.bed;
    const b=g.balls[d.index],dx=Math.cos(d.angle),dz=Math.sin(d.angle);
    // Rise over covering balls in a tight rack. Keep a small parallax gap
    // between the line of sight and obstructions including the cushion.
    const distance=r*8;
    const rail=Math.min((L-Math.sign(dx)*b.x)/Math.max(.00001,Math.abs(dx)),
      (W-Math.sign(dz)*b.z)/Math.max(.00001,Math.abs(dz)));
    let pitch=Math.max(d.pitch,Math.atan2(.059-r,Math.max(r,rail)));
    for(const other of g.balls){
      if(other===b||other.down)continue;
      const x=other.x-b.x,z=other.z-b.z;
      const along=dx*x+dz*z;
      if(along<=0||along>distance+2*r)continue;
      const across=x*dz-z*dx;
      const margin=Math.sqrt(Math.max(0,(1.59*r)**2-across**2));
      if(margin>0)pitch=Math.max(pitch,Math.asin(Math.min(.95,margin/along)));
    }
    const reach=distance*Math.cos(pitch);
    c.position.set(b.x+reach*dx,r+distance*Math.sin(pitch),b.z+reach*dz);
    c.lookAt(b.x,r,b.z);
    c.fov=2*Math.atan(.32/(d.zoom*Math.min(1,c.aspect*1.2)))*180/Math.PI;
    c.updateProjectionMatrix();c.updateMatrixWorld();this.units=distance/this.height;
  }
  walkAround(){
    if(this.game.moving||this.fixed)return;
    this.preset('free');this.walk=new Walk(this.game,this.now(),this.hand);
  }
  // Small changes can be made with the planted bridge. Turning farther
  // means getting up and walking to a new shooting line.
  aimAngle(a){
    const g=this.game;
    if(!this.station){g.angle=a;return;}
    const base=this.station.angle(g),d=a-base;
    g.angle=base+clamp(Math.atan2(Math.sin(d),Math.cos(d)),-.21,.21);
  }
  holdStep(direction){
    if(this.walk&&!this.walk.defer)this.walk.hold(direction,this.now());
  }
  stopWalk(){
    if(this.walk&&!this.walk.defer)this.walk.stop();
  }
  sight(x,y){
    if(!this.walk||this.walk.defer||this.game.moving)return;
    const p=this.world(x,y),g=this.game;
    if(!p||Math.abs(p.x)>g.bed.L+.04||Math.abs(p.z)>g.bed.W+.04)return;
    if(Math.hypot(p.x-g.cue.x,p.z-g.cue.z)>g.bed.r){
      this.walk.target(g,Math.atan2(p.z-g.cue.z,p.x-g.cue.x));
    }
  }
  orbit(dx,dz){
    if(this.walk){if(!this.walk.defer)this.walk.move(dx,dz);return;}
    if(this.detail){
      this.detail.angle+=dx*.009;
      this.detail.pitch=clamp(this.detail.pitch+dz*.006,.075,1.47);
      return;
    }
    if(this.mode==='cue'||this.fixed){this.look(dx,dz);return;}
    this.mode='free';
    this.azimuth-=dx*.007;
    this.pitch=clamp(this.pitch+dz*.006,.17,half);
  }
  world(x,y){
    this.ray.setFromCamera({x:x/this.width*2-1,y:1-y/this.height*2},this.camera);
    return this.ray.ray.intersectPlane(new T.Plane(up,-this.game.bed.r),v3());
  }
  magnify(factor,x,y){
    if(this.walk){this.walk.zoom=clamp(this.walk.zoom*factor,.82,1.55);return;}
    if(this.detail){this.detail.zoom=clamp(this.detail.zoom*factor,.56,1.64);return;}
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
  immerse(animate=true){
    if(this.mode!=='cue'){
      if(animate)this.lower();else this.preset('cue');
    }
    this.showTools=false;this.immersive=true;
  }
  lower(now=this.now(),animate=true){
    if(this.game.moving||this.fixed||this.entry)return;
    const prior=this.walk||this.station;
    if(prior&&!prior.defer){
      prior.stop();
      this.game.angle=prior.angle(this.game);
    }
    this.preset('cue');
    this.station=prior&&!prior.defer?prior:null;
    if(animate){this.entry=prior;this.bend=now;}
  }
  stand(now=this.now(),animate=true){
    const w=this.station,c=this.camera,shot=this.fixed??w?.lastPose,profile=this.profileShot;
    this.preset('free');
    if(!w)return;
    w.stop();w.blend=0;w.lean=0;w.last=now;this.walk=w;
    if(animate)this.rise={start:now,eye:c.position.clone(),q:c.quaternion.clone(),fov:c.fov,shot,profile};
  }
  // Keep the whole table on screen while the body walks the rails from where the last shot was
  // taken to the next stance. The camera never follows the walker here.
  stroll(now=performance.now(),from=null){
    if(this.detail)return false;
    // A three-quarter overview, not the straight-down plan: the floor around the rails has to stay
    // in frame so the body walking it is actually visible while the whole bed is on screen.
    this.pitch=1.12;
    const g=this.game,w=new Walk(g,now,this.hand);
    // In automatic presentation only, a white that ran to the opposite
    // end needs a new stance. Face back into play from that end.
    const p=w.at(w.dist),{x,z}=g.cue;
    if(!g.drill&&!g.match&&Math.hypot(p.x-x,p.y-z)>1.92&&Math.hypot(x,z)>.32)
      g.angle=Math.atan2(-z,-x);
    w.defer=true;
    w.dist=from??w.dist;
    const n=w.length,goal=w.spot(this.game),d=goal-w.dist;
    w.start=w.dist;w.goal=w.dist+d-n*Math.round(d/n);
    w.duration=Math.abs(w.goal-w.start)*1250;
    w.time=w.duration>200?now:null;
    if(w.time==null)w.dist=w.goal;
    w.x=w.at(w.dist).x;w.z=w.at(w.dist).y;
    this.walk=w;
    return true;
  }
  easeToCue(duration=420,now=performance.now()){
    const c=this.camera;
    this.preset('cue');
    this.cueBlend={start:now,duration,fromPos:c.position.clone(),fromQuat:c.quaternion.clone(),fromFov:c.fov};
  }
  lock(spin,now){
    this.entry=null;this.cueBlend=null;this.showTools=false;
    if(this.scanning)this.finishScan();
    this.fixed=shaft(this.game,spin);
    this.fixed.long=!!(this.station&&this.fixed.edge>1.12&&this.fixed.clear);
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
    const x=b.x-p.x+(p.eyeBack??.635)*p.dx,z=b.z-p.z+(p.eyeBack??.635)*p.dz;
    const distance=Math.hypot(x,z);
    if(distance<.13)return false;
    const height=p.eyeHeight??Math.max(.154,.106+p.rise*.64);
    const yaw=Math.atan2(z,x)-p.a;
    const tilt=Math.atan2(height-g.bed.r,distance)-(p.eyePitch??Math.atan2(height-.026,1.135));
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
    if(this.station){this.stand(now,animate);return true;}
    const c=this.camera, distance=this.gaze.wide?c.position.length():1.135;
    this.preset('free');
    if(animate){
      this.rise={start:now,rotation:c.quaternion.clone(),fov:c.fov,distance,
        focus:c.getWorldDirection(v3()).multiplyScalar(distance).add(c.position)};
    }
    return true;
  }
  startScan(){
    if(this.mode!=='cue'||this.fixed||this.scanning||this.entry||this.walk)return;
    this.scanning=true;this.showTools=false;this.aimZoom=this.zoom;
  }
  finishScan(){
    if(this.scanning)this.zoom=this.aimZoom;
    this.scanning=false;
    this.gaze={yaw:0,tilt:0,wide:false};
  }
  look(dx,dy){
    if(!dx&&!dy)return;
    if(!this.fixed)this.startScan();
    if(!this.scanning&&!this.fixed)return;
    this.gaze.manual=true;
    // Pan the picture under the finger. Rotating the head never rotates
    // the cue or moves the eye, and remains independent of aim sensitivity.
    const gain=clamp(this.camera.fov*Math.PI/180/this.height,.00065,.0026);
    const pitch=this.basePitch??.13;
    this.gaze.yaw=clamp(this.gaze.yaw-dx*gain*1.5,-.86,.86);
    this.gaze.tilt=clamp(this.gaze.tilt-dy*gain*1.25,-Math.min(.46,pitch+.08),.40);
  }
  center(wide=false){
    this.finishScan();
    this.gaze.wide=wide;
    this.zoom=1;
  }
  listener(x,z){
    const p=v3(x,.028,z).applyMatrix4(this.camera.matrixWorldInverse);
    return {pan:clamp(p.x/(this.mode==='cue'?Math.max(.6,-p.z*.6):1.85),-.9,.9),
      gain:this.mode==='cue'?1.1/(1+Math.max(0,-p.z-.63)*.21):.91};
  }
  frame(pose,now=this.now(),hit=null){
    const {width:w,height:h,camera:c,game,mode}=this;
    const {L,W,r}=game.bed, portrait=h>w,vertical=h>w*1.38;
    c.aspect=w/h;
    c.up.copy(up);
    this.profileShot=false;
    if(this.walk&&!this.walk.defer){
      const w=this.walk,from=this.rise;
      const u=from?clamp((now-from.start)/760,0,1):1,k=u*u*(3-2*u);
      w.frame(this,pose,now,1-k);
      w.blend=1-k;
      if(from){
        c.quaternion.slerp(from.q,1-k);
        c.position.lerp(from.eye,1-k);
        c.fov+=(from.fov-c.fov)*(1-k);
        c.updateMatrixWorld();c.updateProjectionMatrix();
        if(u===1)this.rise=null;
      }
      return;
    }
    if(this.detail)return this.detailFrame();
    if(mode==='cue'){
      const inset=this.cueInset??(portrait?160:w<1024?90:0);
      const bottomLimit=clamp(1-2*inset/h,.37,.67);
      const t=this.bend==null?1:clamp((now-this.bend)/(this.entry?1190:530),0,1);
      if(t>=1){this.bend=this.entry=null;}
      if(this.entry){
        const a=this.entry;
        // A strolling body keeps its own pace; only the frame is blended, never re-derived.
        if(a.defer){a.walkTo(now);a.face(pose,1);}else a.frame(this,pose,now,t);
        const f=clamp((t-.40)/.60,0,1),k=f*f*(3-2*f);
        a.blend=k;
        stanceCamera(c,pose,this.zoom,1,this.gaze,this.hand,bottomLimit);
        c.position.lerp(a.eye,1-k);c.quaternion.slerp(a.q,1-k);
        c.fov+=(a.fov-c.fov)*(1-k);
        c.updateProjectionMatrix();c.updateMatrixWorld();
      }else stanceCamera(c,pose,this.zoom,t,this.gaze,this.hand,bottomLimit);
      this.basePitch=pose.eyePitch;
      // Preserve the side view through delivery for reachable shots.
      // Looking around, a long rest or a tight rail uses the eye camera.
      const player=this.station;
      if(player)player.lastPose=pose;
      if(player?.profile&&!this.scanning&&!this.gaze.wide&&!this.gaze.manual&&!this.immersive&&!pose.long&&pose.clear&&pose.rise<.20){
        const w=player,back=(pose.x-w.x)*pose.dx+(pose.z-w.z)*pose.dz;
        if(back>.89&&back<1.43){
          this.profileShot=true;
          const t=this.entry?.blend??1;
          const side=(portrait?2.12:1.59)/this.zoom;
          const eye=v3(w.x-pose.dz*side*this.hand+.24*pose.dx,.50,w.z+pose.dx*side*this.hand+.24*pose.dz);
          const target=v3(w.x+pose.dx*.37,.20,w.z+pose.dz*.37);
          if(this.entry){c.position.copy(w.eye);c.quaternion.copy(w.q);c.fov=w.fov;}
          c.position.lerp(eye,t);
          c.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,target,up)),t);
          c.fov+=((portrait?70:46)-c.fov)*t;
          c.updateMatrixWorld();c.updateProjectionMatrix();
        }
      }
      if(this.cueBlend){
        const b=this.cueBlend,u=clamp((now-b.start)/b.duration,0,1),k=u*u*(3-2*u);
        c.position.lerpVectors(b.fromPos,c.position,k);
        c.quaternion.slerpQuaternions(b.fromQuat,c.quaternion,k);
        c.fov=b.fromFov+(c.fov-b.fromFov)*k;
        c.updateProjectionMatrix();c.updateMatrixWorld();
        if(u>=1)this.cueBlend=null;
      }
      this.units=.0015;
      return;
    }
    const a=this.azimuth+(vertical?half:0),b=this.pitch,D=mode==='top'?L*13:L*3.25;
    const out=v3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
    // The overview stays on the table: a little lean towards the walker, no more, so the bed never
    // slides off centre.
    const focus=this.walk?.defer?v3(this.walk.x*.08,0,this.walk.z*.08):this.focus;
    const eye=focus.clone().addScaledVector(out,D);
    c.position.copy(eye);c.up.set(-Math.sin(a)*Math.sin(b),Math.cos(b),-Math.cos(a)*Math.sin(b));
    c.lookAt(focus);c.updateMatrixWorld();
    let left=0,right=0,front=0,back=0;
    // Fit the rails' outer walkway too while a body is pacing it, so the walker never leaves frame.
    const pad=this.walk?.defer?0.3:0.14;
    const fits=[];
    for(const i of [-1,1])for(const j of [-1,1])fits.push(v3((L+pad)*i,.04,(W+pad)*j));
    if(this.walk?.defer){
      // Sample the walker's body itself, so the whole figure stays in shot without shrinking the bed
      // more than it has to.
      const {x,z}=this.walk;
      fits.push(v3(x-.22,.02,z-.22),v3(x+.22,.02,z+.22),v3(x,1.86,z));
    }
    for(const q of fits){
      const p=q.add(focus).applyMatrix4(c.matrixWorldInverse);
      left=Math.min(left,-p.x/p.z);right=Math.max(right,-p.x/p.z);
      back=Math.max(back,-p.y/p.z);front=Math.min(front,-p.y/p.z);
    }
    const topSpace=this.insets?.top??(portrait?44:h<=500?96:h<=690?123:clamp(h*.178,155,185));
    const bottomSpace=this.insets?.bottom??(portrait?56:clamp(h*.209,94,240));
    const safeH=Math.max(this.insets?.fitWidth?64:h*.39,h-topSpace-bottomSpace);
    // While the body walks between shots the overview pulls back just enough to keep the rails and
    // the walker on screen; the aiming overview keeps the bed edge to edge.
    const walkRoom=1;
    let f=(mode==='top'&&portrait&&!this.insets?.fitWidth?safeH/(back-front):Math.min(w*(portrait?.98:.94)/(right-left),safeH/(back-front)))*this.zoom*walkRoom;
    if(hit&&mode==='top'){
      const detail=Math.max(f,D*Math.min(w,safeH)/(r*20));
      f+=(detail-f)*hit.amount;
      // Interpolate in screen space so the contact stays inside the
      // uncovered part of the cloth throughout the pullback.
      const weight=detail*hit.amount/f;
      c.position.x+=(hit.x-focus.x)*weight;
      c.position.z+=(hit.z-focus.z)*weight;
      c.updateMatrixWorld();
    }
    c.fov=2*Math.atan(h/(2*f))*180/Math.PI;
    const yShift=(bottomSpace-topSpace)/h;
    let framing=1;
    if(this.rise){
      // Pull back around the point the player was watching, then frame the whole table.
      const from=this.rise,t=clamp((now-from.start)/420,0,1),k=1-t*t*(3-2*t);
      c.quaternion.slerp(from.rotation,k);
      c.position.set(0,0,D+(from.distance-D)*k).applyQuaternion(c.quaternion)
        .add(focus.clone().lerp(from.focus,k));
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
    if(this.walk?.defer)this.walk.stroll(this,pose,now);
  }
}
