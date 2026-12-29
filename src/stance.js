import * as T from 'three';
import {mesh} from './table.js';
export {bridge} from './glove.js';
import {clamp} from './game.js';

export function shaft(game,spin){
  const {r,L,W}=game.bed,{x,z}=game.cue;
  const a=game.angle,dx=Math.cos(a),dz=Math.sin(a);
  const side=spin.x*r*.61;
  let y=r+spin.y*r*.61;
  const edge=Math.min((L+Math.sign(dx)*x)/Math.abs(dx),(W+Math.sign(dz)*z)/Math.abs(dz));
  let rise=clamp((.063-y)/Math.max(.05,edge-r),.055,.58);
  for(const b of game.balls.slice(1)){
    if(b.down)continue;
    const range=(x-b.x)*dx+(z-b.z)*dz;
    if(range>.04&&range<1.45&&Math.abs((x-b.x)*dz-(z-b.z)*dx-side)<r+.012)
      rise=Math.max(rise,Math.min(.72,(2*r+.012-y)/range));
  }
  const distance=clamp(edge-.12,.19,.265);
  let contact=Math.sqrt(Math.max(0,r*r-side*side-(y-r)**2));
  rise=Math.max(rise,(.045-y)/(distance-contact));
  // On a rail the butt is elevated. Swing the contact point around the
  // ball with the shaft instead of burying the ferrule in the cushion.
  if(edge<.23){
    const turn=Math.atan(rise)*clamp((.23-edge)/.14,0,1);
    const v=y-r,c=Math.cos(turn),s=Math.sin(turn);
    y=r+v*c+contact*s;contact=contact*c-v*s;
  }
  const handX=x-dx*distance-dz*side,handZ=z-dz*distance+dx*side;
  const clear=edge>distance+.15&&!game.balls.slice(1).some(b=>!b.down&&Math.hypot(b.x-handX,b.z-handZ)<.175);
  return {x,z,dx,dz,a,side,y,rise,edge,contact,distance,handX,handZ,clear,L,W,r};
}

export function stanceCamera(c,pose,zoom,blend,gaze={},hand=1,bottomLimit=.67){
  const {x,z,dx,dz,rise,L,W,a,r=.028}=pose;
  const t=1-blend*blend*(3-2*blend);
  const extra=pose.long?clamp(pose.edge-.99,0,2.74):0;
  // Keep the head behind the shaft even when the white touches the
  // cushion. Its rubber nose is 34 mm high, the rubber top 42 mm, and
  // the cap farther back is 46 mm (see table.js). Raise the sightline
  // just enough to clear those surfaces, without crowding the ball.
  const back=pose.edge??Math.min((L+Math.sign(dx)*x)/Math.abs(dx),(W+Math.sign(dz)*z)/Math.abs(dz));
  const ahead=Math.min((L-Math.sign(dx)*x)/Math.abs(dx),(W-Math.sign(dz)*z)/Math.abs(dz));
  const distance=.635+extra+t*.52;
  const sightSlope=(.047-r)/Math.max(r,back);
  const height=Math.max(.154,.106+rise*distance+extra*.06,r+sightSlope*distance)+t*.88;
  const wide=gaze.wide;
  // Frame the near ball and the entire forward line together. Aim
  // between their apparent elevations and include the ball silhouette.
  const near=Math.atan2(height-r,distance);
  const far=Math.atan2(height-r,distance+Math.max(.9,ahead));
  const radius=Math.asin(r/Math.hypot(height-r,distance));
  let pitch=(near+far)*.5;
  const halfSpan=(near-far)*.5+radius;
  // On short screens leave room for the controls below the white. Use
  // more of the open sky above the table before widening the lens.
  const fit=2*Math.atan(Math.tan(halfSpan)/Math.min(.67,(bottomLimit+.80)/2))*180/Math.PI;
  const normal=(c.aspect<.85?35:32)-8*Math.min(1,extra)+4*t;
  c.position.set(x-distance*dx,height,z-distance*dz);
  const fov=Math.max(normal,fit);
  pitch=Math.max(pitch,near+radius-Math.atan(bottomLimit*Math.tan(fov*Math.PI/360)));
  c.fov=Math.min(105,fov/zoom);
  if(wide){
    // Fit the four corners at the original eye height, from behind the rail.
    const width=Math.min(1.8,Math.max(.91,c.aspect*.76));
    let back=0;
    for(const u of [L+.12,-L-.12])for(const v of [W+.12,-W-.12]){
      back=Math.max(back,Math.abs(u*dz-v*dx)/width-u*dx-v*dz);
    }
    back=Math.max(back,Math.abs(dx)*L+Math.abs(dz)*W+1.06);
    c.position.set(-dx*back,height,-dz*back);
    pitch=Math.atan2(height-.02,back);
    c.fov=2*Math.atan(width/c.aspect)*180/Math.PI/zoom;
  }
  if(!wide){pose.eyeBack=distance;pose.eyeHeight=height;pose.eyePitch=pitch;}
  const yaw=a+(gaze.yaw||0);
  pitch=clamp(pitch+(gaze.tilt||0),-.15,1.39);
  c.lookAt(c.position.x+Math.cos(yaw),height-Math.tan(pitch),c.position.z+Math.sin(yaw));
  c.updateProjectionMatrix();c.updateMatrixWorld();
}

export function lines(parent){
  const strips=[0xfffdf2,0xffbb42,0x64f4f2,0xff826f,0x68ffdb,0xffce64,0x68ffdb].map((color,i)=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array((i>=4?4:2048)*18),3).setUsage(T.DynamicDrawUsage));
    const o=mesh(parent,geo,new T.MeshBasicMaterial({color,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.92}));
    o.frustumCulled=false;
    return o;
  });
  // A hollow marker is the white's original resting point. Do not put
  // one at the replacement position of a ball that went in a pocket.
  const stop=mesh(parent,new T.RingGeometry(.83,1,40),new T.MeshBasicMaterial({color:0xff917c,side:T.DoubleSide}));
  stop.rotation.x=-Math.PI/2;stop.visible=false;
  strips[3].renderOrder=-1;strips[3].material.opacity=.83;
  return movieScale;
  function movieScale(movie,scale){
    const r=movie?.game.report,paths=[r?.path,r?.target,movie?.extra,movie?.reference,...(movie?.plane||[])];
    const at=movie?.stop;
    stop.visible=!!at;
    if(at){
      stop.position.set(at[0]/1000,.0023,at[1]/1000);
      stop.scale.setScalar(movie.game.bed.r*1.1);
    }
    strips.forEach((o,i)=>{
      const line=paths[i];
      o.visible=!!line&&line.length>1;
      if(!o.visible)return;
      const width=clamp(scale*1.45,.0035,.011),pos=o.geometry.attributes.position;
      let k=0;
      for(let j=1;j<Math.min(line.length,2049);j++){
        const x=line[j-1][0]/1000,z=line[j-1][1]/1000,u=line[j][0]/1000,v=line[j][1]/1000;
        const f=width/(Math.hypot(u-x,v-z)||1),a=(v-z)*f,b=(x-u)*f;
        const h=i===3?.0014:.0018+.0002*i;
        for(const [px,pz] of [[x+a,z+b],[x-a,z-b],[u+a,v+b],[u+a,v+b],[x-a,z-b],[u-a,v-b]])pos.setXYZ(k++,px,h,pz);
      }
      pos.needsUpdate=true;o.geometry.setDrawRange(0,k);
    });
  }
}