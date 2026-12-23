import * as T from 'three';
import { materials,canvasMap } from './materials.js';
import { mesh,plain,makeTable } from './table.js';
import { guide,clamp } from './game.js';
import {tipGap} from './stroke.js';
import { bridge,shaft,stanceCamera,lines } from './stance.js';
import { room } from './room.js';

const up=new T.Vector3(0,1,0);
const half=Math.PI/2;
const v3=(...args)=>new T.Vector3(...args);

function putBalls(root,game,m){
  const r=game.bed.r;
  const sphere=new T.SphereGeometry(r,48,32);
  const patch=new T.PlaneGeometry(4.7*r,4.7*r);
  patch.rotateX(-half);
  const map=canvasMap(128,128,(ctx,w,h)=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64);
    for(const [stop,alpha] of [[0,.96],[.23,.86],[.36,.48],[.47,.27],[.62,.12],[.84,.03],[1,0]]){
      g.addColorStop(stop,'rgba(4,13,10,'+alpha+')');
    }
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  });
  map.colorSpace=T.SRGBColorSpace;
  const ao=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  return game.balls.map((b,i)=>{
    const ball=mesh(root,sphere,m.ball(b));
    // Number badges face slightly different directions in a fresh rack.
    ball.rotation.order='YXZ';
    ball.rotation.set(-.89+.35*Math.cos(i*1.9),Math.sin(i*4.8)*.72,Math.sin(i*2)*.67);
    const shadow=mesh(root,patch,ao);
    return {ball,shadow,orientation:ball.quaternion.clone()};
  });
}
function cueStick(root,m){
  const cue=new T.Group();root.add(cue);
  const black=plain('#191716'),ivory=plain('#fff4d7');
  function section(mat,a,b,r0,r1){
    const o=mesh(cue,new T.CylinderGeometry(r1,r0,b-a,36),mat,(a+b)/2,0,0);
    o.rotation.z=-half;
  }
  section(plain('#417895'),0,.006,.0045,.0056);
  section(black,.006,.008,.0056,.00565);
  section(m.brass,.008,.023,.0057,.0058);
  section(m.maple,.023,.81,.0058,.0108);
  section(m.brass,.81,.824,.0109,.011);
  section(m.maple,.824,1.16,.0111,.014);
  section(m.ebony,1.16,1.464,.014,.016);
  section(m.brass,1.43,1.439,.016,.016);
  section(ivory,1.44,1.457,.016,.016);
  section(black,1.464,1.484,.016,.014);
  // Tapered dark splices in the ash shaft.
  for(let k=0;k<4;k++){
    const path=[];
    for(let i=0;i<=20;i++){
      const f=i/20;
      for(const sign of [-1,1]){
        const a=k*half+sign*f*Math.PI/4;
        const r=.01172+f*.0024;
        path.push(.89+.27*f,Math.cos(a)*r,Math.sin(a)*r);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(path,3));
    const ix=[];
    for(let j=0;j<40;j+=2)ix.push(j,j+1,j+2,j+1,j+2,j+3);
    g.setIndex(ix);g.computeVertexNormals();mesh(cue,g,black);
  }
  return cue;
}
function helpers(root,game){
  const {r}=game.bed;
  const group=new T.Group();root.add(group);
  const map=canvasMap(128,16,(ctx)=>{
    ctx.fillStyle='white';ctx.fillRect(0,0,85,16);
  });
  map.wrapS=T.RepeatWrapping;
  function strip(col,alpha,texture){
    const plane=new T.PlaneGeometry(1,1);plane.rotateX(-half);plane.translate(.5,0,0);
    const o=mesh(group,plane,new T.MeshBasicMaterial({color:col,transparent:true,opacity:alpha,map:texture||null,depthWrite:false,side:T.DoubleSide}));
    return (x,z,dx,dz,dist,w)=>{
      o.visible=dist>.001;
      o.position.set(x,r,z);o.rotation.y=-Math.atan2(dz,dx);o.scale.set(dist,1,w);
      if(texture)texture.repeat.x=dist/(r*1.72);
    };
  }
  const path=strip(0xffffff,.84,map),target=strip(0xffedba,.85),deflect=strip(0xffffff,.67);
  const ring=mesh(group,new T.RingGeometry(.87*r,r,64),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.91,side:T.DoubleSide}));
  ring.rotation.x=-half;
  const ghost=mesh(group,new T.CircleGeometry(r,64),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false}));
  ghost.rotation.x=-half;
  const dot=mesh(group,new T.SphereGeometry(.0038,12,8),plain('#fff'));
  return function update(visible,camera,scale) {
    group.visible=visible;
    if(!visible)return;
    const {x,z,dist,hit,dx,dz}=guide(game.bed,game.balls,game.angle);
    const w=clamp(scale*1.52,.0015,.0068);
    const c=game.cue;
    path(c.x+dx*r*1.4,c.z+dz*r*1.4,dx,dz,dist-r*2.4,w);
    ring.position.set(x,r,z);ghost.position.copy(ring.position);dot.position.copy(ring.position);
    ring.quaternion.copy(camera.quaternion);ghost.quaternion.copy(ring.quaternion);
    let ox=0,oz=0;
    if(hit){
      ox=(hit.x-x)/(2*r);oz=(hit.z-z)/(2*r);
      const onward=guide(game.bed,[hit,...game.balls.slice(1).filter(b=>b!==hit)],Math.atan2(oz,ox));
      target(hit.x+ox*r,hit.z+oz*r,ox,oz,Math.min(.156,onward.dist-r),w);
    }else target(0,0,1,0,0,w);
    const dotp=ox*dx+oz*dz,tx=dx-dotp*ox,tz=dz-dotp*oz;
    const len=Math.hypot(tx,tz);
    const free=hit?guide(game.bed,[{x,z},...game.balls.slice(1).filter(b=>b!==hit)],Math.atan2(tz,tx)).dist:0;
    deflect(x+tx*r/(len||1),z+tz*r/(len||1),tx,tz,Math.min(free-r,.19*len),w*.8);
  };
}

function trainingMarks(root){
  const mat=new T.MeshBasicMaterial({color:0xffd077,transparent:true,opacity:.92,depthWrite:false,side:T.DoubleSide});
  const zone=mesh(root,new T.RingGeometry(.92,1,64),mat);
  const fill=mesh(root,new T.CircleGeometry(.99,64),mat.clone());
  fill.material.opacity=.13;
  const pocket=mesh(root,new T.RingGeometry(.92,1,64),mat);
  for(const o of [pocket,zone,fill])o.rotation.x=-half;
  return g=>{
    const goal=g.drill?.zone,p=g.drill?.p??g.match?.call;
    zone.visible=fill.visible=!!goal;
    if(goal)for(const o of [fill,zone]){
      o.position.set(goal.x,.001,goal.z);o.scale.setScalar(goal.r);
    }
    pocket.visible=p>=0;
    if(pocket.visible){
      const dest=g.bed.pockets[p];
      pocket.position.set(dest.x,.054,dest.z);pocket.scale.setScalar(g.bed.hole*1.17);
    }
  };
}

function whiteGlove(root){
  const map=canvasMap(256,256,ctx=>{
    ctx.translate(22,0);
    ctx.fillStyle='#191d23';ctx.fillRect(60,0,96,69);
    ctx.fillStyle='#d7ac61';ctx.fillRect(60,51,96,5);
    const glove=ctx.createLinearGradient(40,60,152,80);
    glove.addColorStop(0,'#b6b8bd');glove.addColorStop(.5,'#fffefa');glove.addColorStop(1,'#d6d6d4');
    ctx.fillStyle=glove;ctx.strokeStyle='#777c84';ctx.lineWidth=2;
    function shape(x,y,w,h,r){
      ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.stroke();
    }
    shape(65,61,86,37,5);
    shape(54,86,107,93,26);
    for(let j=0;j<4;j++)shape(54+24*j,133,27,67+[0,13,6,-10][j],14);
    ctx.save();ctx.rotate(-.32);shape(89,148,31,69,16);ctx.restore();
    ctx.fillRect(57,121,95,28);
  });
  map.colorSpace=T.SRGBColorSpace;
  const glove=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
  glove.scale.setScalar(.236);glove.center.set(.5,.16);root.add(glove);glove.visible=false;
  return glove;
}

export class View {
  constructor(canvas){
    this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
    this.scene=new T.Scene();
    this.scene.background=new T.Color('#141311');
    room(this.scene);
    this.camera=new T.PerspectiveCamera(34,1,.025,50);
    this.scene.add(new T.HemisphereLight('#fff2dd','#685647',1.7));
    const sun=new T.DirectionalLight('#ffeacb',1.38);sun.position.set(-2,4,2);this.scene.add(sun);
    this.tables=new Map();
    this.ray=new T.Raycaster();
    this.resize();this.preset('free');
  }
  load(game){
    this.game=game;
    if(!this.tables.has(game)){
      const root=new T.Group(),m=materials(game.bed);
      this.scene.add(root);
      makeTable(root,game.bed,m);
      const cue=cueStick(root,m);
      const shadowMap=canvasMap(128,64,(ctx,w,h)=>{
        const g=ctx.createLinearGradient(0,0,0,h);
        g.addColorStop(0,'#0000');g.addColorStop(.5,'#0009');g.addColorStop(1,'#0000');
        ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      });
      const shadow=mesh(root,new T.PlaneGeometry(1,.052).rotateX(-half).translate(.5,0,0),
        new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:.53,depthWrite:false}));
      this.tables.set(game,{root,balls:putBalls(root,game,m),cue,shadow,line:helpers(root,game),marks:trainingMarks(root),glove:whiteGlove(root),hand:bridge(root),trails:lines(root)});
    }
    for(const [g,t] of this.tables)t.root.visible=g===game;
    this.active=this.tables.get(game);
  }
  resize(){
    this.width=innerWidth;this.height=innerHeight;
    this.renderer.setPixelRatio(Math.min(2,Math.max(devicePixelRatio,1.35),Math.sqrt(4800000/(innerWidth*innerHeight))));
    this.renderer.setSize(innerWidth,innerHeight,false);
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
  }
  standIfDue(now,animate){
    // Only live shots have a deadline. A replay owns its camera until the viewer switches.
    const deadline=this.fixed?.standAt;
    if(deadline==null||(this.game.moving&&now<deadline))return false;
    const c=this.camera, distance=this.gaze.wide?c.position.length():1.135;
    this.preset('free');
    if(animate){
      this.rise={start:now,rotation:c.quaternion.clone(),fov:c.fov,distance,
        focus:c.getWorldDirection(v3()).multiplyScalar(distance).add(c.position)};
    }
    return true;
  }
  look(dx,dy){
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
    const topSpace=portrait?174:h<=500?96:h<=690?123:clamp(h*.178,155,185);
    const bottomSpace=portrait?184:clamp(h*.209,94,240);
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
  draw({power,spin,assist,stroke=0,placing=false,returning=null,waiting=false,movie=null}){
    const {active:t,camera}=this;
    const game=movie?.game||this.game;
    const pose=this.fixed||shaft(game,spin);
    this.frame(pose);
    t.trails(movie,this.units);
    const {r,L,W}=game.bed;
    game.balls.forEach((b,i)=>{
      const {ball,shadow}=t.balls[i];
      ball.visible=!b.down||b.fall>0;
      shadow.visible=!b.down;
      ball.position.set(b.x,b.down?r-.215*(1-b.fall/.22)**2:r,b.z);
      shadow.position.set(b.x+.10*r,.0004,b.z+.1*r);
      shadow.scale.set(1+Math.abs(b.x/L)*.12,1,1.03);
    });
    t.marks(game);
    t.glove.visible=!!returning;
    if(returning){
      const {i,from,progress}=returning;
      const {ball,shadow}=t.balls[i],target=game.balls[i];
      const f=Math.min(1,progress*1.24),q=f*f*(3-2*f);
      ball.position.set(from.x+(target.x-from.x)*q,r+.17*Math.sin(f*Math.PI),from.z+(target.z-from.z)*q);
      shadow.position.set(ball.position.x+.003,.001,ball.position.z+.005);
      t.glove.position.copy(ball.position);
      t.glove.position.y+=r*.8+Math.max(0,progress-.8)*.94;
      t.glove.material.opacity=clamp((1-progress)*7,0,1);
    }
    const {x,z,dx,dz,a,side,y,rise,edge,contact,distance,handX,handZ,clear}=pose;
    const active=!movie&&!game.moving&&!placing&&!waiting&&!returning&&!this.fixed;
    const age=game.report?.time??0;
    const follow=this.fixed&&!this.gaze.wide&&age<.84&&(game.moving||movie);
    const visible=!!(active||follow);
    t.hand.visible=!!(visible&&clear&&this.mode==='cue');
    t.cue.visible=t.shadow.visible=visible;
    if(visible){
      let pull=contact+tipGap(power)+stroke;
      if(follow){
        const forward=Math.min(1,age/.117);
        const through=Math.min(.025+game.report.power*.00077,Math.max(0,edge-.04));
        pull=contact-through*forward*(2-forward)+.45*Math.max(0,(age-.39)/.45)**2;
      }
      const lift=follow?.11*Math.max(0,(age-.49)/.35)**2:0;
      t.cue.position.set(x-dx*pull-dz*side,y+rise*(pull-contact)+lift,z-dz*pull+dx*side);
      t.cue.quaternion.setFromUnitVectors(v3(1,0,0),v3(-dx,rise,-dz).normalize());
      t.shadow.position.set(t.cue.position.x+.004,.0008,t.cue.position.z+.011);
      t.shadow.rotation.y=Math.PI-a;
      t.shadow.scale.x=Math.max(.001,Math.min(1.45,edge-pull));
      if(t.hand.visible){
        t.hand.position.set(handX,0,handZ);
        t.hand.rotation.y=-a;
        t.hand.scale.y=clamp((y+rise*(distance-contact))/.045,.75,1.36);
      }
    }
    t.line(active&&assist,camera,this.units);
    this.renderer.render(this.scene,camera);
  }
  roll(dt,game=this.game){
    for(let i=0;i<game.balls.length;i++){
      const b=game.balls[i];
      if(!b.down && b.id && (b.rx||b.rz||b.spin)){
        const axis=v3(b.rz,b.spin,-b.rx),a=axis.length()*dt/game.bed.r;
        this.active.balls[i].ball.rotateOnWorldAxis(axis.normalize(),a);
      }
    }
  }
}
