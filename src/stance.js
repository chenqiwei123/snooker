import * as T from 'three';
import {mesh} from './table.js';
import {clamp} from './game.js';
const vec=(...p)=>new T.Vector3(...p);
const up=vec(0,1,0);

// Open bridge, left hand in cue-local space. Fingers rest on the cloth.
export function bridge(parent){
  const root=new T.Group();parent.add(root);
  const fabric=new T.MeshStandardMaterial({color:0x292e42,roughness:.8});
  const trim=new T.MeshStandardMaterial({color:0xa98148,roughness:.72});
  const edge=new T.MeshStandardMaterial({color:0x0d111a,roughness:.98});
  const sphere=new T.SphereGeometry(1,24,18);
  function form(mat,x,y,z,a,b,c,tilt=0){
    const o=mesh(root,sphere,mat,x,y,z);o.scale.set(a,b,c);o.rotation.y=tilt;
  }
  function limb(mat,from,to,a,b){
    const p=vec(...from),q=vec(...to),axis=q.clone().sub(p);
    const o=mesh(root,new T.CylinderGeometry(b,a,axis.length(),24),mat);
    o.position.lerpVectors(p,q,.5);o.quaternion.setFromUnitVectors(up,axis.normalize());
    form(mat,...from,a,a,a);form(mat,...to,b,b,b);
  }
  const wrist=[-.085,.027,-.086];
  limb(edge,[-.34,.071,-.26],wrist,.049,.027);
  limb(trim,[-.109,.031,-.102],[-.105,.030,-.099],.029,.029);
  limb(fabric,wrist,[-.043,.027,-.057],.027,.03);
  form(fabric,-.034,.027,-.054,.056,.028,.043,-.47);
  const digits=[
    [[-.009,.031,-.025],[.029,.033,-.019],[.057,.017,-.014],[.073,.009,-.011]],
    [[.002,.028,-.047],[.043,.022,-.048],[.069,.011,-.048],[.087,.008,-.049]],
    [[-.004,.024,-.063],[.029,.019,-.078],[.055,.011,-.084],[.072,.008,-.088]],
    [[-.015,.021,-.08],[.007,.014,-.1],[.025,.009,-.109],[.036,.007,-.116]],
    [[-.055,.027,-.027],[-.036,.036,-.008],[-.016,.04,.004],[.006,.041,.01]]
  ];
  digits.forEach((points,j)=>{
    const widths=j===4?[.018,.015,.012,.010]:j===3?[.010,.008,.007,.006]:[.013,.010,.009,.0075];
    points.slice(1).forEach((p,i)=>limb(fabric,points[i],p,widths[i],widths[i+1]));
  });
  limb(trim,[-.024,.052,-.037],[.001,.044,-.03],.0007,.0007);
  limb(trim,[.001,.044,-.03],[.029,.042,-.025],.0007,.0007);
  const shade=mesh(root,new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0x081a16,transparent:true,opacity:.23,depthWrite:false}));
  shade.rotation.x=-Math.PI/2;shade.position.set(-.014,.0006,-.052);shade.scale.set(.092,.057,1);
  return root;
}
export function shaft(game,spin){
  const {r,L,W}=game.bed,{x,z}=game.cue;
  const a=game.angle,dx=Math.cos(a),dz=Math.sin(a);
  const side=spin.x*r*.61,y=r+spin.y*r*.61;
  const edge=Math.min((L+Math.sign(dx)*x)/Math.abs(dx),(W+Math.sign(dz)*z)/Math.abs(dz));
  let rise=clamp((.063-y)/Math.max(.05,edge-r),.055,.58);
  for(const b of game.balls.slice(1)){
    if(b.down)continue;
    const range=(x-b.x)*dx+(z-b.z)*dz;
    if(range>.04&&range<1.45&&Math.abs((x-b.x)*dz-(z-b.z)*dx-side)<r+.012)
      rise=Math.max(rise,Math.min(.72,(2*r+.012-y)/range));
  }
  const distance=clamp(edge-.12,.19,.265);
  const contact=Math.sqrt(r*r-side*side-(y-r)**2);
  rise=Math.max(rise,(.045-y)/(distance-contact));
  const handX=x-dx*distance-dz*side,handZ=z-dz*distance+dx*side;
  const clear=edge>distance+.15&&!game.balls.slice(1).some(b=>!b.down&&Math.hypot(b.x-handX,b.z-handZ)<.175);
  return {x,z,dx,dz,a,side,y,rise,edge,contact,distance,handX,handZ,clear,L,W};
}

export function stanceCamera(c,pose,zoom,blend,gaze={}){
  const {x,z,dx,dz,rise,L,W,a}=pose;
  const t=1-blend*blend*(3-2*blend);
  const distance=.635+t*.52,height=Math.max(.154,.106+rise*.64)+t*.88;
  const wide=gaze.wide;
  let pitch=Math.atan2(height-.026,distance+.50+.55*t);
  c.position.set(x-distance*dx,height,z-distance*dz);
  c.fov=(36+6*t)/zoom;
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
  const yaw=a+(gaze.yaw||0);
  pitch=clamp(pitch+(gaze.tilt||0),-.15,1.39);
  c.lookAt(c.position.x+Math.cos(yaw),height-Math.tan(pitch),c.position.z+Math.sin(yaw));
  c.updateProjectionMatrix();c.updateMatrixWorld();
}

export function lines(parent){
  const strips=[0xfffdf2,0xffbb42,0x64f4f2].map(color=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(2048*18),3).setUsage(T.DynamicDrawUsage));
    const o=mesh(parent,geo,new T.MeshBasicMaterial({color,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.92}));
    o.frustumCulled=false;
    return o;
  });
  return movieScale;
  function movieScale(movie,scale){
    const r=movie?.game.report,paths=[r?.path,r?.target,movie?.extra];
    strips.forEach((o,i)=>{
      const line=paths[i];
      o.visible=!!line&&line.length>1;
      if(!o.visible)return;
      const width=clamp(scale*1.45,.0035,.011),pos=o.geometry.attributes.position;
      let k=0;
      for(let j=1;j<Math.min(line.length,2049);j++){
        const x=line[j-1][0]/1000,z=line[j-1][1]/1000,u=line[j][0]/1000,v=line[j][1]/1000;
        const f=width/(Math.hypot(u-x,v-z)||1),a=(v-z)*f,b=(x-u)*f;
        const h=.0018+.0002*i;
        for(const [px,pz] of [[x+a,z+b],[x-a,z-b],[u+a,v+b],[u+a,v+b],[x-a,z-b],[u-a,v-b]])pos.setXYZ(k++,px,h,pz);
      }
      pos.needsUpdate=true;o.geometry.setDrawRange(0,k);
    });
  }
}