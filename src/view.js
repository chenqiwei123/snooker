import * as T from 'three';
import { materials,canvasMap } from './materials.js';
import { mesh,plain,makeTable } from './table.js';
import { clamp } from './game.js';
import {helpers} from './channel3d.js';
import {travel} from './stroke.js';
import {cues,cueId} from './cues.js';
import { bridge,shaft,lines } from './stance.js';
import {loft} from './loft.js';
import {player,chalkScene} from './player.js';
import {TableLens} from './lens.js';
import {RoomProbe,packOptics,contactShadow} from './optics.js';
import { room } from './room.js';

import {observe,conversation,followEyes} from './people.js';
import {TableCamera} from './camera.js';
const half=Math.PI/2;
const v3=(...args)=>new T.Vector3(...args);

// Brass cross rest with rubber feet and an ash handle. Local X goes
// down the shaft towards the player. The saddle sits under the shaft.
function crossRest(root,m){
  const rest=new T.Group();root.add(rest);
  const rubber=plain('#211d1a');
  const rod=(a,b,r,mat)=>{
    const d=b.clone().sub(a);
    const o=mesh(rest,new T.CylinderGeometry(r,r,d.length(),14),mat);
    o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());
    return o;
  };
  for(const s of [-1,1]){
    rod(v3(0,.004,-s*.032),v3(0,.055,s*.023),.0038,m.brass);
    rod(v3(0,.003,-s*.033),v3(0,.009,-s*.027),.0044,rubber);
    mesh(rest,new T.SphereGeometry(.0042,12,8),m.brass,0,.055,s*.023);
  }
  rod(v3(0,.033,0),v3(.046,.033,-.004),.008,m.brass);
  const handle=mesh(rest,new T.CylinderGeometry(.013,.007,1,22),m.shaft('#bc884d',0));
  return {rest,place(p,side){
    const h=p.y+p.rise*(p.distance-p.contact);
    rest.position.set(p.handX,0,p.handZ);rest.rotation.y=Math.PI-p.a;
    rest.scale.set(1,clamp((h-.01)/.036,.6,2.6),side);
    const d=v3(Math.max(1.26,p.edge+.27),.084,-.097);
    handle.position.copy(d).multiplyScalar(.5).add(v3(.046,.033,-.004));
    handle.scale.y=d.length();handle.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());
  }};
}
function putBalls(root,game,m){
  const r=game.bed.r;
  const sphere=new T.SphereGeometry(r,80,52);
  const patch=new T.PlaneGeometry(8.6*r,8.6*r);
  patch.rotateX(-half);
  const ao=contactShadow(r);
  return game.balls.map((b,i)=>{
    const ball=mesh(root,sphere,m.ball(b,i));
    // Number badges face slightly different directions in a fresh rack.
    ball.rotation.order='YXZ';
    ball.rotation.set(-.89+.35*Math.cos(i*1.9),Math.sin(i*4.8)*.72,Math.sin(i*2)*.67);
    const shadow=mesh(root,patch,ao);
    return {ball,shadow,orientation:ball.quaternion.clone()};
  });
}
export function cueStick(root,m,id){
  const cue=new T.Group();root.add(cue);
  const {tip,butt,shaft,ring,ferrule}=cues[id];
  const black=plain('#15161a'),band=plain(ring);
  const finish=m.shaft(shaft,id),handle=m.shaft(butt,1);
  const leather=new T.MeshStandardMaterial({color:'#473128',roughness:.83});
  const chalk=new T.MeshStandardMaterial({color:'#427d93',roughness:.94});
  const ferruleMat=id?new T.MeshStandardMaterial({color:ferrule,roughness:.4}):m.brass;
  function section(mat,a,b,r0,r1=r0){
    const geo=new T.CylinderGeometry(r1,r0,b-a,48);
    // Use one continuous wood coordinate across the two shaft tapers.
    geo.translate(0,(a+b)/2,0);
    const o=mesh(cue,geo,mat);
    o.rotation.z=-half;
  }
  // The rounded chalk crown is tangent to the ball at the local origin.
  const crown=mesh(cue,new T.SphereGeometry(1,32,16),chalk,.0019,0,0);
  cue.userData.chalk=chalk;
  crown.scale.set(.0019,tip,tip);
  section(leather,.0019,.006,tip);
  section(black,.006,.0067,tip);
  const collar=[.017,.025,.011][id];
  section(ferruleMat,.0067,collar,tip,tip+.0001);
  section(finish,collar,.185,tip+.0001,id===1?.00655:tip+.00085);
  section(finish,.185,.746,id===1?.00655:tip+.00085,.01055);
  section(black,.746,.769,.01058);
  section(band,.749,.751,.01065);
  section(band,.764,.766,.01065);
  section(handle,.769,1.13,.01065,.014);
  section(band,1.13,1.135,.014);
  section(id===1?m.ebony:handle,1.135,1.428,.014,.0158);
  section(band,1.428,1.433,.01585);
  section(black,1.433,1.462,.0158);
  section(band,1.462,1.464,.01585);
  section(black,1.464,1.477,.0158,.014);
  // Four inlaid points on the forearm follow the taper of the butt.
  for(let k=0;k<4;k++){
    const path=[],ix=[];
    for(let i=0;i<=20;i++){
      const f=i/20;
      for(const sign of [-1,1]){
        const a=k*half+sign*f*.47;
        const r=.0108+.00335*(.11+.251*f)/.361;
        path.push(.879+.251*f,Math.cos(a)*r,Math.sin(a)*r);
      }
      if(i){const j=2*i-2;ix.push(j,j+1,j+2,j+1,j+2,j+3);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(path,3));
    g.setIndex(ix);g.computeVertexNormals();mesh(cue,g,band);
  }
  return cue;
}
function trainingMarks(root){
  const mat=new T.MeshBasicMaterial({color:0xffd077,transparent:true,opacity:.92,depthWrite:false,side:T.DoubleSide});
  const zone=mesh(root,new T.RingGeometry(.92,1,64),mat);
  const fill=mesh(root,new T.CircleGeometry(.99,64),mat.clone());
  fill.material.opacity=.13;
  const pocket=mesh(root,new T.RingGeometry(.92,1,64),mat);
  const marks=[0xffce64,0x67ffe3,0xffffff].map(color=>{
    const m=mat.clone();m.color.setHex(color);
    return mesh(root,new T.RingGeometry(.85,1,48),m);
  });
  for(const o of [pocket,zone,fill,...marks])o.rotation.x=-half;
  return g=>{
    const d=g.drill?.solo&&!g.drill.coaching?null:g.drill;
    const goal=d?.zone,p=d?.p??g.match?.call;
    const s=d?.solo&&!g.moving&&d.solution;
    marks.forEach((o,i)=>{
      const b=s&&[g.balls[s.i],g.balls[s.next],s.ghost][i];
      o.visible=!!b;
      if(b){o.position.set(b.x,.0014,b.z);o.scale.setScalar(g.bed.r*(i===2?1:1.46));}
    });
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

export class View extends TableCamera {
  constructor(canvas){
    super();
    this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
    this.scene=new T.Scene();
    this.lens=new TableLens();
    this.probe=new RoomProbe(Math.max(innerWidth,innerHeight)>=1100?512:256);
    canvas.addEventListener?.('webglcontextrestored',()=>{this.probe.invalidate();this.lens.lastRoom=null;});
    this.scene.background=new T.Color('#141311');
    this.classic=new T.Group();this.scene.add(this.classic);
    this.real=false;
    this.scene.add(new T.HemisphereLight('#fff2dd','#685647',1.7));
    const sun=new T.DirectionalLight('#ffeacb',1.38);sun.position.set(-2,4,2);this.scene.add(sun);
    this.tables=new Map();
    this.resize();this.preset('free');
  }
  setRoom(real,compose=true){
    if(real&&!this.loft)this.loft=loft(this.scene);
    this.real=!!real;
    if(this.loft)this.loft.root.visible=this.real;
    this.classic.visible=!this.real;
    if(compose&&!this.fixed&&this.mode!=='cue'){
      this.preset('free');
      this.pitch=.23;this.azimuth=-.34;
    }
  }
  load(game){
    this.game=game;
    if(!this.tables.has(game)){
      const root=new T.Group(),m=materials(game.bed);
      this.scene.add(root);
      makeTable(root,game.bed,m);
      const sticks=[];
      const getCue=i=>sticks[i]??=cueStick(root,m,i);
      const shadowMap=canvasMap(128,64,(ctx,w,h)=>{
        const g=ctx.createLinearGradient(0,0,0,h);
        g.addColorStop(0,'#0000');g.addColorStop(.5,'#0009');g.addColorStop(1,'#0000');
        ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        // Soften the tip's shadow in the penumbra of the broad fixture.
        const fade=ctx.createLinearGradient(0,0,w,0);
        fade.addColorStop(0,'#0000');fade.addColorStop(.055,'#000');fade.addColorStop(.77,'#000b');fade.addColorStop(1,'#0000');
        ctx.globalCompositeOperation='destination-in';ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
      });
      const shadow=mesh(root,new T.PlaneGeometry(1,.076).rotateX(-half).translate(.5,0,0),
        new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:.53,depthWrite:false}));
      this.tables.set(game,{root,m,floor:root.getObjectByName('roomFloor'),balls:putBalls(root,game,m),getCue,shadow,line:helpers(root,game),marks:trainingMarks(root),glove:whiteGlove(root),hand:bridge(root),trails:lines(root)});
    }
    for(const [g,t] of this.tables)t.root.visible=g===game;
    this.active=this.tables.get(game);
  }
  resize(){
    this.width=innerWidth;this.height=innerHeight;
    this.renderer.setPixelRatio(Math.min(2,Math.max(devicePixelRatio,1.35),Math.sqrt(4800000/(innerWidth*innerHeight))));
    this.renderer.setSize(innerWidth,innerHeight,false);
  }
  interact(action){
    conversation(this,action);
  }
  lookHere(x,y){
    if(this.visit)followEyes(this.visit,(2*x/this.width-1)*(this.visit.bar?1:this.hand),1-2*y/this.height,this.now());
  }
  portrait(){
    const w=this.walk,c=this.camera,bar=this.visit.bar;
    const floor=w.floor;
    if(bar){
      c.position.set(3.88,floor+1.58,.64);
      c.lookAt(5.10,floor+1.485,.646);
    }else{
      const yaw=w.yaw+.17*this.hand;
      const narrow=clamp((1-c.aspect)*3,0,1),back=.88+.27*narrow;
      const side=(.025+.061*narrow)*this.hand;
      c.position.set(w.x+back*Math.sin(yaw),floor+1.69,w.z+back*Math.cos(yaw));
      c.lookAt(w.x+side*Math.cos(yaw),floor+1.605,w.z-side*Math.sin(yaw));
    }
    c.fov=2*Math.atan((bar?.245:.35)/Math.min(1,c.aspect*1.17))*180/Math.PI;
    c.updateProjectionMatrix();c.updateMatrixWorld();
  }
  draw({power,spin,assist,chalking=null,coating=.74,stroke=0,placing=false,returning=null,waiting=false,movie=null}){
    const {active:t,camera}=this;
    const game=movie?.game||this.game;
    const cue=t.getCue(cueId(this.cueIndex));
    if(t.cue&&cue!==t.cue)t.cue.visible=false;
    t.cue=cue;
    const pose=this.fixed||this.rise?.shot||shaft(game,spin);
    if(this.station&&pose.edge>1.12&&pose.clear)pose.long=true;
    this.frame(pose,undefined,movie?.closeup);
    const now=this.now(),beat=movie?null:observe(this,game,now);
    if(this.visit&&(!this.walk||game.moving||chalking||movie))this.visit=null;
    if(this.visit)this.portrait();
    const profile=this.profileShot||this.rise?.profile;
    const walking=this.walk||this.entry||(profile?this.station:null);
    const staging=!!(walking||chalking);
    if(t.actor)t.actor.root.visible=false;
    if(t.chalk)t.chalk.root.visible=false;
    this.closeUp=!!chalking||!!this.visit;
    cue.userData.chalk.color.set('#684531').lerp(new T.Color('#559fbd'),chalking?Math.max(coating,Math.min(1,chalking.progress*1.6)):coating);
    if(chalking){
      t.chalk??=chalkScene(t.root);t.chalk.root.visible=true;t.chalk.update(chalking,this,cue);
    }
    t.m.loftMode.value=Number(this.real);
    t.floor.scale.setScalar(this.real?13.36/60:1);
    const watching=game.moving&&game.balls[game.report?.first]||game.cue;
    if(this.real)this.loft.update(camera,game.bed,watching,now,beat,this.visit);
    else if(!this.classic.children.length)room(this.classic);
    this.probe.bind(this,t);
    const suggested=!placing&&!staging&&!this.detail&&!this.immersive&&game.drill?.solo&&game.drill.coaching&&!game.moving&&game.drill.solution;
    t.m.optics.cueMarks.value=movie?.orientation?1:0;
    if(movie?.orientation)t.balls[0].ball.quaternion.copy(movie.orientation);
    t.trails(movie||(suggested?{game:{report:suggested}}:null),this.units);
    const {r,L,W}=game.bed;
    game.balls.forEach((b,i)=>{
      const {ball,shadow}=t.balls[i];
      ball.visible=!b.down||b.fall>0;
      shadow.visible=!b.down;
      ball.position.set(b.x,b.down?r-.215*(1-b.fall/.22)**2:r,b.z);
      shadow.position.set(b.x,.0004,b.z);
      shadow.scale.setScalar(1);
    });
    t.marks(placing||staging||this.detail?{bed:game.bed}:this.immersive?{bed:game.bed,match:game.match}:game);
    t.glove.visible=!!returning;
    if(returning){
      const {i,from,progress}=returning;
      const {ball,shadow}=t.balls[i],target=game.balls[i];
      const f=Math.min(1,progress*1.24),q=f*f*(3-2*f);
      ball.position.set(from.x+(target.x-from.x)*q,r+.17*Math.sin(f*Math.PI),from.z+(target.z-from.z)*q);
      shadow.position.set(ball.position.x,.0004,ball.position.z);
      shadow.scale.setScalar(1+1.5*(1-q));
      t.glove.position.copy(ball.position);
      t.glove.position.y+=r*.8+Math.max(0,progress-.8)*.94;
      t.glove.material.opacity=clamp((1-progress)*7,0,1);
    }
    const {x,z,dx,dz,a,side,y,rise,edge,contact,distance,handX,handZ,clear}=pose;
    const active=!this.detail&&!movie&&!game.moving&&!placing&&!waiting&&!returning&&!this.fixed;
    const age=game.report?.time??0;
    // The bridge stays planted through impact. Ease the cue back below
    // the field of view instead of raising the butt through the eye.
    const follow=this.fixed&&!this.gaze.wide&&age<.84&&(game.moving||movie);
    // While the body paces the rails the cue is racked, not floating over the bed.
    const visible=!!(active||follow||this.profileShot||walking?.lean)&&!this.walk?.defer;
    const supported=visible&&clear&&this.mode==='cue'&&!chalking&&(!walking||walking.blend>.64);
    t.hand.visible=!!(supported&&!pose.long);
    if(t.support)t.support.rest.visible=false;
    if(t.extension)t.extension.visible=false;
    if(supported&&pose.long){
      t.support??=crossRest(t.root,t.m);
      t.support.place(pose,this.hand);t.support.rest.visible=true;
      t.extension??=mesh(t.root,new T.CylinderGeometry(.016,.015,1,24),plain('#332b27'));
      t.extension.visible=true;
    }
    t.cue.visible=t.shadow.visible=visible;
    if(visible&&!chalking){
      let {pull,lift}=travel(pose,power,stroke,this.profileShot&&this.fixed?{...game.report,time:Math.min(age,.36)}:follow?game.report:null);
      if(follow&&this.mode==='cue'&&!this.profileShot){
        const k=clamp((age-.35)/.49,0,1);
        lift=0;pull+=k*k*.32;
      }
      t.cue.position.set(x-dx*pull-dz*side,y+rise*(pull-contact)+lift,z-dz*pull+dx*side);
      t.cue.quaternion.setFromUnitVectors(v3(1,0,0),v3(-dx,rise,-dz).normalize());
      if(t.extension?.visible){
        const d=v3(1,0,0).applyQuaternion(t.cue.quaternion);
        const length=pose.edge-.96;
        t.extension.scale.y=length;
        t.extension.position.copy(t.cue.position).addScaledVector(d,1.46+.5*length);
        t.extension.quaternion.setFromUnitVectors(v3(0,1,0),d);
      }
      t.shadow.position.set(t.cue.position.x+dx*.018,.0008,t.cue.position.z+dz*.018);
      t.shadow.rotation.y=Math.PI-a;
      t.shadow.scale.x=Math.max(.001,Math.min(1.45,edge-pull));
      if(t.hand.visible){
        const retract=follow?clamp((age-.43)/.41,0,1)**2:0;
        t.hand.position.set(handX-dx*.54*retract,0,handZ-dz*.54*retract);
        t.hand.scale.z=this.hand;
        t.hand.rotation.y=-a;
        t.hand.scale.y=clamp((y+rise*(distance-contact))/.045,.75,1.36);
      }
    }
    if(!chalking&&walking&&(!walking.first||this.visit)&&(profile||(walking.blend??0)<.64)){
      cue.visible=true;
      t.actor??=player(t.root);t.actor.root.visible=true;
      if(this.profileShot&&!this.entry){
        walking.lean=1;walking.yaw=Math.atan2(dx,dz);
      }
      const co=Math.cos(walking.yaw),si=Math.sin(walking.yaw);
      walking.address=(x-walking.x)*si+(z-walking.z)*co;
      walking.bridge=v3(((handX-walking.x)*co-(handZ-walking.z)*si)*(walking.hand??1),
        -walking.floor+.037,(handX-walking.x)*si+(handZ-walking.z)*co);
      t.actor.update(walking,cue,now,beat,this.visit);
      t.shadow.visible=t.hand.visible=false;
    }
    if(!chalking&&!this.visit&&walking?.first&&(walking.blend??0)<.36)cue.visible=t.shadow.visible=t.hand.visible=false;
    if(chalking){t.shadow.visible=t.hand.visible=false;cue.visible=true;}
    const head=t.m.optics.head.value;
    head.w=0;
    if(t.actor?.root.visible){
      const at=t.actor.skull.localToWorld(v3(0,.115,.048));head.set(at.x,at.y,at.z,.088);
    }else if(!chalking&&this.mode==='cue'&&!this.gaze.wide&&(!this.entry||this.entry.blend>.65)){
      const at=camera.position;head.set(at.x-.085*dx,at.y+.018,at.z-.085*dz,.088);
    }
    packOptics(t.m.optics,t.balls,game.balls,cue,t.hand,this.cueIndex,r);
    t.line(!staging&&active&&assist&&!this.immersive,this,power,spin);
    this.lens.render(this,t);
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
