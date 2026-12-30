/** Table coordinates are in metres, with +x from baulk to black, +z toward yellow. */
export const step = 1 / 360;
export const configs = {
  snooker: { L: 3.569/2, W: 1.778/2, r: .0525/2, baulk: .737, hole: .064, rolling: .175 },
  eight: { L: 2.54/2, W: 1.27/2, r: .05715/2, baulk: .635, hole: .061, rolling: .215 }
};
export const clamp = (a,b,c) => Math.min(c,Math.max(b,a));
// Compact sampled paths in millimetres. Keep turning points even on short rebounds.
function track(path,b,force=false){
  const x=Math.round(b.x*1000),z=Math.round(b.z*1000),n=path.length;
  if(n>=96){if(force)path[n-1]=[x,z];return;}
  if(n){
    const [u,v]=path[n-1],dx=x-u,dz=z-v;
    if(dx*dx+dz*dz<(force?1:400))return;
    if(n>=2&&!force){
      const a=u-path[n-2][0],c=v-path[n-2][1];
      if(a*dx+c*dz>0&&Math.abs(a*dz-c*dx)<Math.hypot(a,c)*1.5){path[n-1]=[x,z];return;}
    }
  }
  path.push([x,z]);
}
const palette = ['#fff9e9','#ffb309','#1357ce','#ee1821','#732abb','#ff6c10','#007553','#941331','#101118'];

function makeRack(mode, {L,r,baulk}) {
  const balls=[];
  const add=(x,z,tint,id=0)=>balls.push({x,z,tint,id,vx:0,vz:0,rx:0,rz:0,spin:0,down:false,fall:0});
  const snooker=mode==='snooker';
  const d=r*2+.00009, start=baulk-L;
  add(start-(snooker?.144:.134),snooker?.203:0,palette[0]);
  if(snooker){
    add(start,-.292,'#009143');
    add(start,0,'#97411d');
    add(start,.292,'#ffdc09');
    add(0,0,'#084bff');
    add(L/2,0,'#ff7097');
    add(L-.324,0,'#111118');
  }
  // 8 in the middle and different groups at the two rear corners.
  const order=[1,10,3,6,8,12,9,5,14,2,4,15,7,11,13];
  let i=0;
  for(let row=0;row<5;row++) for(let j=0;j<=row;j++){
    const n=order[i++];
    add(L/2+(snooker?d+.001:0)+row*d*Math.sqrt(.75), (j-row/2)*d,
      snooker?'#ed071d':palette[n>8?n-8:n],snooker?0:n);
  }
  return balls;
}

// The same rounded cushion outlines drive geometry, collision and the aiming guide.
export function makeBed(mode) {
  const spec=configs[mode], {L,W,hole}=spec;
  const pockets=[],rails=[],edges=[];
  const corner=[[.049,.065],[.049,.046],[.052,.031],[.058,.019],[.067,.009],[.081,.002],[.096,0]];
  const side=[[hole-.006,.065],[hole-.006,.037],[hole-.004,.025],[hole+.001,.015],[hole+.011,.006],[hole+.022,.0015],[hole+.034,0]];
  function rail(path,ax,az) {
    rails.push({path,ax,az});
    for(let i=1;i<path.length;i++) {
      const [x,z]=path[i-1], [x2,z2]=path[i], dx=x2-x,dz=z2-z;
      edges.push({x,z,dx,dz,inv:1/(dx*dx+dz*dz)});
    }
  }
  for(const s of [-1,1]){
    pockets.push({x:0,z:s*(W+.047)});
    rail([...corner.map(([a,b])=>[s*(L+b),a-W]),
          ...corner.map(([a,b])=>[s*(L+b),W-a]).reverse()],s,0);
    for(const t of [-1,1]){
      pockets.push({x:s*(L+.02),z:t*(W+.02)});
      rail([...side.map(([a,b])=>[s*a,t*(W+b)]),
            ...corner.map(([a,b])=>[s*(L-a),t*(W+b)]).reverse()],0,t);
    }
  }
  return {...spec,mode,pockets,rails,edges};
}
export function guide(bed,balls,angle){
  const {r,L,W,edges,pockets}=bed;
  const {x,z}=balls[0], dx=Math.cos(angle), dz=Math.sin(angle);
  let hit=null,dist=5;
  function circle(px,pz,rad,obj){
    const a=px-x,b=pz-z,along=a*dx+b*dz,cross=a*dz-b*dx;
    if(along<=0||Math.abs(cross)>=rad) return;
    const d=Math.max(0,along-Math.sqrt(rad*rad-cross*cross));
    if(d<dist){dist=d;hit=obj;}
  }
  for(const b of balls) if(!b.down&&b!==balls[0]) circle(b.x,b.z,2*r,b);
  for(const p of pockets) circle(p.x,p.z,bed.hole*.78,null);
  for(const e of edges){
    circle(e.x,e.z,r,null); circle(e.x+e.dx,e.z+e.dz,r,null);
    const den=dx*e.dz-dz*e.dx;
    if(Math.abs(den)<1e-10) continue;
    const side=(e.x-x)*e.dz-(e.z-z)*e.dx;
    if(den*side<=0) continue;
    const d=(side-Math.sign(side)*r/Math.sqrt(e.inv))/den;
    const t=((x+dx*d-e.x)*e.dx+(z+dz*d-e.z)*e.dz)*e.inv;
    if(d>=-.0001 && d<dist && t>=0 && t<=1){dist=Math.max(0,d);hit=null;}
  }
  if(dist===5)dist=Math.min((L-Math.sign(dx)*x)/Math.abs(dx),(W-Math.sign(dz)*z)/Math.abs(dz));
  return {x:x+dx*dist,z:z+dz*dist,dist,hit,dx,dz};
}
// Equal solid spheres with surface speeds expressed in m/s (spin = r * omega).
// Use a speed-dependent ball/ball friction fit (Alciatore, TP A-14).
// Both contacts must receive the same and opposite linear impulse. The
// relative sliding speed changes by 2 + 2 * (5/2) per unit tangent impulse.
// Vertical translation is constrained to the bed, but top/draw still
// contributes to the sliding speed and the torque on both balls.
export function slideFactor(slip,normal){
  const friction=.009951+.108*Math.exp(-1.088*slip);
  return slip>1e-10?Math.min(1/7,normal*friction/slip):0;
}
export function surfaceImpulse(a,b,nx,nz,normal,first=null){
  const horizontal=(a.vz-b.vz)*nx-(a.vx-b.vx)*nz-a.spin-b.spin;
  const vertical=(a.rx+b.rx)*nx+(a.rz+b.rz)*nz;
  const slip=Math.hypot(horizontal,vertical);
  const k=slideFactor(slip,normal);
  const t=k*horizontal,roll=2.5*k*vertical;
  if(first){
    first.throwAngle=Math.atan2(t,normal)*180/Math.PI;
    first.sideSlip=horizontal;
    first.spinAtHit=a.spin;
  }
  a.vx+=t*nz;a.vz-=t*nx;
  b.vx-=t*nz;b.vz+=t*nx;
  a.spin+=2.5*t;b.spin+=2.5*t;
  a.rx-=roll*nx;a.rz-=roll*nz;
  b.rx-=roll*nx;b.rz-=roll*nz;
  return horizontal;
}

// Before the first collision the object balls are stationary. In a tight
// split the cue can reach two balls within one tick. Resolve the earlier
// contact first, even when that ball has the higher array index.
function splitHit(table,x,z,dt){
  const {balls,cue:a,bed:{r},report}=table;
  const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz);
  if(d<1e-8||a.down)return;
  const ux=dx/d,uz=dz/d,diameter=r*2;
  let first,second;
  for(let j=1;j<balls.length;j++){
    const b=balls[j];
    if(b.down||Math.abs(b.x-x)>diameter+d||Math.abs(b.z-z)>diameter+d)continue;
    const px=b.x-x,pz=b.z-z,across=px*uz-pz*ux;
    if(Math.abs(across)>=diameter)continue;
    const reach=px*ux+pz*uz-Math.sqrt(diameter*diameter-across*across);
    if(reach<-.000001||reach>d)continue;
    const nx=(px-reach*ux)/diameter,nz=(pz-reach*uz)/diameter;
    const speed=nx*a.vx+nz*a.vz;
    if(speed<=0)continue;
    const hit={j,reach,nx,nz,speed};
    if(!first||reach<first.reach){second=first;first=hit;}
    else if(!second||reach<second.reach)second=hit;
  }
  if(!first)return;
  // Ordinary overlaps use the existing solver. A thin graze can enter
  // and leave the contact circle between two consecutive samples.
  if(!second&&Math.hypot(balls[first.j].x-a.x,balls[first.j].z-a.z)<diameter)return;
  const h=first,k=second,remain=dt*(1-h.reach/d);
  // 0.01 mm is the numerical tie tolerance, not an entire frame.
  const simultaneous=k&&k.reach-h.reach<=.00001;
  let p=h.speed*.981,q=0;
  if(simultaneous){
    const dot=h.nx*k.nx+h.nz*k.nz;
    const factor=1.962/(4-dot*dot);
    p=factor*(2*h.speed-dot*k.speed);q=factor*(2*k.speed-dot*h.speed);
    if(p<=0||q<=0){p=h.speed*.981;q=0;}
    else report.together=[h.j,k.j];
  }
  const cx=x+ux*h.reach,cz=z+uz*h.reach;
  firstContact(report,h.j,a,balls[h.j],h.nx,h.nz,h.speed);
  track(report.path,{x:cx,z:cz},true);
  a.x=cx;a.z=cz;
  function impulse(hit,strength){
    const b=balls[hit.j];
    b.vx=strength*hit.nx;b.vz=strength*hit.nz;
    a.vx-=b.vx;a.vz-=b.vz;
    // The coupled two-normal solve above is kept symmetric on an exact split.
    const slip=report.physics&&!q?surfaceImpulse(a,b,hit.nx,hit.nz,strength,report):
      (uz*hit.nx-ux*hit.nz)*d/dt;
    b.x+=b.vx*remain;b.z+=b.vz*remain;
    if(hit.speed>.05){report.contacts++;report.peak=Math.max(report.peak,hit.speed);}
    if(hit.speed>.055)table.sound?.('ball',hit.speed,cx,-slip,cz,report.time);
  }
  impulse(h,p);if(q)impulse(k,q);
  a.x+=a.vx*remain;a.z+=a.vz*remain;
}
function firstContact(record,j,a,b,nx,nz,speed){
  record.first=j;record.cut=Math.atan2(Math.abs(a.vx*nz-a.vz*nx),speed)*180/Math.PI;
  record.axis=[nx,nz];
  record.firstTime=record.time;record.rollAtHit=a.rx*nx+a.rz*nz;
  // Measure rolling along the incoming path, not the line of centres.
  // A thin cut can have a tiny normal component even at full roll.
  record.rollRatio=(a.rx*a.vx+a.rz*a.vz)/Math.max(1e-9,a.vx*a.vx+a.vz*a.vz);
  record.impact=speed;
  track(record.target,b,true);
}

export const launchSpeed=(mode,power)=>.28+(mode==='snooker'?6.7:8.4)*Math.pow(power/100,1.35);
export class Practice {
  constructor(mode){
    this.bed=makeBed(mode);
    this.history=[];
    this.reset();
  }
  reset(){
    this.balls=makeRack(this.bed.mode,this.bed);
    this.report=null;
    this.angle=this.bed.mode==='snooker'?-.038:0;
    this.shots=0;
    this.moving=false;
    this.history.length=0;
  }
  get cue(){return this.balls[0];}
  get potted(){return this.balls.slice(1).filter(b=>b.down).length;}
  save(){
    if(this.history.length>=50)this.history.shift();
    this.history.push({balls:this.balls.map(b=>({...b})),angle:this.angle,shots:this.shots});
  }
  undo(){
    if(!this.history.length) return false;
    const {balls,angle,shots}=this.history.pop();
    Object.assign(this,{balls,angle,shots});
    this.moving=false;
    this.report=null;
    return true;
  }
  free(x,z){
    const {r,L,W,pockets,hole}=this.bed;
    return Math.abs(x)<=L-r && Math.abs(z)<=W-r &&
      !pockets.some(p=>Math.hypot(p.x-x,p.z-z)<hole) &&
      !this.balls.some(b=>!b.down&&b!==this.cue&&Math.hypot(b.x-x,b.z-z)<2*r+.0001);
  }
  respot(){
    const {L,baulk,r}=this.bed;
    for(let i=0;i<1000;i++){
      const x=baulk-L-.14+Math.cos(i*2.4)*r*.66*Math.sqrt(i),z=Math.sin(i*2.4)*r*.66*Math.sqrt(i);
      if(this.free(x,z)){
        Object.assign(this.cue,{x,z,down:false,fall:0,vx:0,vz:0,rx:0,rz:0,spin:0});
        return;
      }
    }
  }
  strike(power,side,top,contact=null){
    if(this.moving||this.cue.down) return;
    this.save(); this.shots++;
    const v=launchSpeed(this.bed.mode,power);
    const angle=this.angle+(contact?.deflection||0);
    const vx=v*Math.cos(angle),vz=v*Math.sin(angle);
    Object.assign(this.cue,{vx,vz,rx:vx*top*1.28,rz:vz*top*1.28,spin:side*v*.97});
    this.moving=true;
    this.report={physics:this.legacy?0:1,power,side,top,v,angle,time:0,first:0,cut:null,impact:0,
      mode:this.bed.mode,start:this.balls.map(b=>b.down?null:[b.x,b.z,b.spin]),
      pots:[],rails:[],distance:0,contacts:0,peak:0,path:[],target:[]};
    track(this.report.path,this.cue);
    this.sound?.(contact?.miscue?'miscue':'cue',v,this.cue.x,Math.hypot(side,top)*v,this.cue.z,0);
  }
  sink(b,pocket){
    b.down=true; b.fall=.22; b.px=pocket.x; b.pz=pocket.z;
    this.report.pots.push({i:this.balls.indexOf(b),p:this.bed.pockets.indexOf(pocket)});
    if(b===this.cue)track(this.report.path,b,true);
    else if(b===this.balls[this.report.first])track(this.report.target,b,true);
    this.sound?.('pocket',Math.hypot(b.vx,b.vz),b.x,0,b.z,this.report.time);
  }
  tick(dt=step){
    if(!this.moving)return;
    const {balls,bed}=this, {r,L,W,edges,pockets,hole,rolling}=bed;
    const record=this.report;
    record.time+=dt;
    record.distance+=dt*Math.hypot(this.cue.vx,this.cue.vz);
    const startX=this.cue.x,startZ=this.cue.z,railCount=record.rails.length;
    let busy=false;
    for(const b of balls){
      if(b.down){
        if(b.fall>0){
          busy=true; b.fall=Math.max(0,b.fall-dt);
          b.x+=(b.px-b.x)*dt*22; b.z+=(b.pz-b.z)*dt*22;
        }
        continue;
      }
      if(!b.vx&&!b.vz&&!b.rx&&!b.rz){
        if(record.physics)b.spin=0;
        continue;
      }
      busy=true;
      b.x+=dt*b.vx; b.z+=dt*b.vz;
      // rx,rz are the rolling velocities implied by the ball's horizontal angular velocity.
      const sx=b.vx-b.rx,sz=b.vz-b.rz, slip=Math.hypot(sx,sz);
      if(slip>1e-5){
        const k=Math.min(1/3.5,1.96*dt/slip);
        b.vx-=k*sx; b.vz-=k*sz;
        b.rx+=2.5*k*sx; b.rz+=2.5*k*sz;
      }else{
        const v=Math.hypot(b.vx,b.vz);
        const k=v<.009?0:Math.max(0,1-rolling*dt/v);
        b.rx=b.vx*=k; b.rz=b.vz*=k;
      }
      b.spin*=Math.exp(-.95*dt);
      if(Math.abs(b.x)<L-r && Math.abs(b.z)<W-r) continue;
      const pocket=pockets.find(p=>(p.x-b.x)**2+(p.z-b.z)**2<(hole*.77)**2);
      if(pocket||Math.abs(b.x)>L+.056||Math.abs(b.z)>W+.056){
        this.sink(b,pocket||pockets.reduce((a,c)=>Math.hypot(b.x-a.x,b.z-a.z)<Math.hypot(b.x-c.x,b.z-c.z)?a:c)); continue;
      }
      for(const e of edges){
        const t=clamp(((b.x-e.x)*e.dx+(b.z-e.z)*e.dz)*e.inv,0,1);
        const x=b.x-e.x-t*e.dx, z=b.z-e.z-t*e.dz;
        const len2=x*x+z*z;
        if(len2>=r*r||!len2)continue;
        const len=Math.sqrt(len2),nx=x/len,nz=z/len;
        b.x+=nx*(r-len); b.z+=nz*(r-len);
        const vn=nx*b.vx+nz*b.vz;
        if(vn>=0)continue;
        const tangent=-nz*b.vx+nx*b.vz;
        const kick=clamp(-b.spin*.28-tangent*.095,vn*.35,-vn*.35);
        b.vx-=1.81*vn*nx+kick*nz; b.vz-=1.81*vn*nz-kick*nx;
        b.spin+=kick*1.6;
        b.rx*=.57; b.rz*=.57;
        record.rails.push({i:balls.indexOf(b),after:!!record.first});
        if(b===this.cue)track(record.path,b,true);
        else if(b===balls[record.first])track(record.target,b,true);
        if(vn<-.06)this.sound?.('rail',-vn,b.x,tangent,b.z,record.time);
      }
    }
    if(!record.first&&record.rails.length===railCount)splitHit(this,startX,startZ,dt);
    // Iterations also resolve simultaneous contacts in a tightly packed break.
    for(let n=0;n<3;n++){
      let contact=false;
      for(let i=0;i<balls.length;i++){
        const a=balls[i];
        if(a.down)continue;
        for(let j=i+1;j<balls.length;j++){
          const b=balls[j];
          if(b.down)continue;
          const x=b.x-a.x, z=b.z-a.z, d2=x*x+z*z;
          if(d2>=4*r*r||!d2) continue;
          const d=Math.sqrt(d2),shift=(2*r-d)*.50001;
          let nx=x/d,nz=z/d;
          const ux=a.vx-b.vx,uz=a.vz-b.vz,closing=x*ux+z*uz,uu=ux*ux+uz*uz;
          // Recover the line of centres at contact for glancing, fast collisions.
          if(closing>0&&uu>1e-7&&n===0){
            const rewind=(Math.sqrt(closing*closing+uu*(4*r*r-d2))-closing)/uu;
            if(rewind<=dt*1.04){nx=(x+ux*rewind)/(2*r);nz=(z+uz*rewind)/(2*r);}
          }
          a.x-=x/d*shift; a.z-=z/d*shift; b.x+=x/d*shift; b.z+=z/d*shift;
          const speed=ux*nx+uz*nz;
          if(speed<=0)continue;
          let tangent=ux*nz-uz*nx;
          const first=!i&&!record.first;
          if(first)firstContact(record,j,a,b,nx,nz,speed);
          if(!i&&speed>.05)track(record.path,a,true);
          if(speed>.05){record.contacts++;record.peak=Math.max(record.peak,speed);}
          contact=busy=true;
          const impulse=speed*.981;
          a.vx-=impulse*nx; a.vz-=impulse*nz;
          b.vx+=impulse*nx; b.vz+=impulse*nz;
          if(record.physics)tangent=-surfaceImpulse(a,b,nx,nz,impulse,first?record:null);
          if(speed>.055)this.sound?.('ball',speed,a.x,tangent,a.z,record.time);
        }
      }
      if(!contact)break;
    }
    this.moving=busy;
    if(!busy||Math.round(record.time/step)%12===0){
      if(!this.cue.down)track(record.path,this.cue,!busy);
      if(record.first&&!balls[record.first].down)track(record.target,balls[record.first],!busy);
    }
    if(!record.first&&this.match?.hand==='line'&&this.cue.x>=this.bed.baulk-this.bed.L)record.crossedLine=true;
    if(!busy && this.cue.down)this.respot();
  }
}
