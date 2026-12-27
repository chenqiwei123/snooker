import {name} from '../wx/brand.js';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap } from './materials.js';

export function mesh(group,geometry,material,x=0,y=0,z=0){
  const object=new T.Mesh(geometry,material);
  group.add(object); object.position.set(x,y,z);
  return object;
}
export const plain=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
// The two fixed table layouts reuse dimensions. Only the transforms differ.
const shapes=new Map();
function shared(key,create){
  if(!shapes.has(key))shapes.set(key,create());
  return shapes.get(key);
}
function block(group,m,x,y,z,a,b,c,bevel=.003){
  const box=shared(['box',a,b,c,bevel].join(),()=>bevel?new RoundedBoxGeometry(a,b,c,2,bevel):new T.BoxGeometry(a,b,c));
  return mesh(group,box,m,x,y,z);
}
function lathe(group,m,x,z,profile,n=48){
  const leg=shared(['leg',n,profile].join(),()=>new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),n));
  return mesh(group,leg,m,x,0,z);
}
function loop(group,m,x,y,z,rad,tube){
  const o=mesh(group,shared(['loop',rad,tube].join(),()=>new T.TorusGeometry(rad,tube,8,56)),m,x,y,z);
  o.rotation.x=Math.PI/2;
  return o;
}
function plate(group,m,points,top,h,bevel){
  const s=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z)));
  const geo=new T.ExtrudeGeometry(s,{depth:h,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3});
  const o=mesh(group,geo,m,0,top,0);o.rotation.x=Math.PI/2;
}
function arc(x,z,r,start,end,n=22){
  return Array.from({length:n+1},(_,i)=>{
    const a=start+(end-start)*i/n;
    return [x+r*Math.cos(a),z+r*Math.sin(a)];
  });
}

// One local mesh for each pocket shape, turned towards its own corner or side.
function pocketNet(hole,reach){
  // Sweep the two sets of helical threads into one indexed buffer. Each
  // cross-section has four vertices, just like the original round strands.
  const steps=18,positions=[],indices=[];
  const tangent=new T.Vector3(),across=new T.Vector3(),out=new T.Vector3();
  for(const dir of [-1,1])for(let i=0;i<16;i++){
    const twist=dir*Math.PI*.95;
    for(let j=0;j<=steps;j++){
      const t=j/steps,a=i*Math.PI/8+t*twist,rad=hole*(1-.27*t);
      const c=Math.cos(a),s=Math.sin(a),base=positions.length/3;
      tangent.set(-.27*hole*c-rad*twist*s,-.196,reach-.27*hole*s+rad*twist*c).normalize();
      across.set(c,0,s).cross(tangent).normalize();
      out.crossVectors(tangent,across);
      for(let k=0;k<4;k++){
        const v=k%2?across:out,r=k<2?.0018:-.0018;
        positions.push(rad*c+v.x*r,-.196*t+v.y*r,reach*t+rad*s+v.z*r);
        if(j){
          const prev=base+k-4,next=base+(k+1)%4-4;
          indices.push(prev,prev+4,next,next,prev+4,next+4);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

function fittings(group,bed,m){
  const {L,W,hole}=bed,pi=Math.PI;
  const edge=plain('#1b110d'),pocket=plain('#060507'),black=plain('#110e0b');
  const twine=new T.MeshLambertMaterial({color:'#b89a68',side:T.DoubleSide});
  const screw=new T.CylinderGeometry(.006,.006,.0015,16);
  const throat=new T.CylinderGeometry(hole+.002,hole*.78,.147,48,1,true);
  const base=new T.CylinderGeometry(hole,hole,.008,48);
  const sideNet=pocketNet(hole,.077),cornerNet=pocketNet(hole,Math.SQRT2*.058);
  for(const sign of [-1,1]) {
    const middle=[[-.104,.064],[-.104,.158],[-.087,.164],[.087,.164],[.104,.158],[.104,.064]];
    const inside=arc(0,.047,hole+.009,.24,pi-.24);
    plate(group,m.brass,[...middle,...inside].map(([x,z])=>[x,sign*(W+z)]),.044,.108,.003);
    for(const t of [-1,1]){
      const outer=[[-.09,.065],[-.09,.162],...arc(.05,.05,.112,pi/2,0),[.162,-.09],[.065,-.09]];
      const inn=arc(.02,.02,hole+.01,-.93,pi/2+.93);
      plate(group,m.brass,[...outer,...inn].map(([x,z])=>[t*(L+x),sign*(W+z)]),.044,.108,.0035);
      for(const [x,z] of [[.086,.122],[L-.064,.116],[L+.116,-.064]]){
        const a=t*x,c=sign*(W+z);
        mesh(group,screw,m.bronze,a,.048,c);
        block(group,edge,a,.049,c,.007,.0006,.0018,0).rotation.y=.46;
      }
    }
  }
  for(const {x,z} of bed.pockets){
    const side=!x, sx=Math.sign(x),sz=Math.sign(z);
    mesh(group,throat,pocket,x,-.073,z);
    mesh(group,base,pocket,x,-.09,z);
    loop(group,edge,x,-.003,z,hole,.004);
    // Raised leather facing only along the outer arc of each opening.
    const phi=side?(sz<0?pi:0):Math.atan2(sx,sz);
    const sweep=side?pi-.06:pi*1.045;
    const facing=mesh(group,new T.CylinderGeometry(hole+.005,hole+.002,.045,40,1,true,phi-sweep/2,sweep),black,x,.021,z);
    facing.material.side=T.DoubleSide;
    const lip=mesh(group,new T.TorusGeometry(hole+.006,.0052,10,48,sweep),edge,x,.042,z);
    lip.rotation.order='YXZ'; lip.rotation.x=pi/2; lip.rotation.y=phi-pi/2+sweep/2;
    const toX=side?0:sx*.058,toZ=sz*(side?.077:.058);
    const attachY=-.066;
    mesh(group,side?sideNet:cornerNet,twine,x,attachY,z).rotation.y=phi;
    loop(group,m.bronze,x+toX,attachY-.197,z+toZ,hole*.78,.005);
    loop(group,edge,x+toX,attachY-.21,z+toZ,hole*.79,.009);
    const funnel=mesh(group,new T.CylinderGeometry(hole*.945,hole*.62,.198,24,1,true),pocket,x+toX*.5,attachY-.1,z+toZ*.5);
    const a=funnel.geometry.attributes.position;
    for(let i=0;i<a.count;i++){
      a.setX(i,a.getX(i)-toX*a.getY(i)/.198);
      a.setZ(i,a.getZ(i)-toZ*a.getY(i)/.198);
    }
  }
}

function cushion(group,m,{path,ax,az},bed){
  const points=[],indices=[];
  const limit=ax?bed.L:bed.W;
  const section=[[.015,0],[.002,.029],[0,.034],[.001,.037],[.004,.0395],[.009,.041],[.016,.042],[.066,.042],[.066,0]];
  const w=section.length;
  for(let i=0;i<path.length;i++){
    const [x,z]=path[i],depth=0.066+limit-Math.abs(ax?x:z);
    for(let j=0;j<w;j++){
      const [a,y]=section[j],d=depth*a/.066;
      points.push(x+d*ax,y,z+d*az);
      if(i&&j){
        const n=i*w+j;
        indices.push(n-1-w,n-1,n,n-1-w,n,n-w);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();
  // The mirrored cushions share the same top-facing normals.
  const normals=geo.attributes.normal;
  if(normals.getY(7+w)<0)for(let i=0;i<normals.array.length;i++)normals.array[i]*=-1;
  mesh(group,geo,m.rubber);
}
function rails(group,bed,m){
  const {L,W}=bed;
  const pearl=plain('#eedcaf'),diamond=new T.OctahedronGeometry(.008);
  for(const rail of bed.rails){
    cushion(group,m,rail,bed);
    const {ax,az}=rail, cross=ax!==0, s=cross?1:Math.sign(rail.path[0][0]);
    const len=cross?W*2-.18:L-.194;
    const center=cross?0:s*(L*.5+.007);
    const g=new T.Group();
    group.add(g);
    if(cross){g.position.set(ax*L,0,0);g.rotation.y=ax*Math.PI/2;}
    else{g.position.set(center,0,az*W);g.rotation.y=az>0?0:Math.PI;}
    const finish=m.wood[+cross];
    block(g,finish,0,-.009,.114,len,.109,.10,.008);
    block(g,m.dark,0,-.053,.114,len,.022,.107,.005);
    block(g,m.bronze,0,-.036,.164,len,.003,.002,0);
    block(g,m.bronze,0,.037,.066,len,.009,.003,0);
    block(g,m.bronze,0,.0456,.15,len,.0006,.0016,0);
    for(let k=-1;k<=1;k++){
      const x=k*(cross?W/2:L/4);
      const d=mesh(g,diamond,pearl,x,.0455,.111);
      d.scale.set(.73,.16,1.38);
      if(bed.mode==='snooker')d.scale.set(.69,.15,.86);
    }
  }
}
function cabinet(group,bed,m){
  const {L,W}=bed, height=bed.mode==='eight'?.78:.822;
  const dark=plain('#150f0c'),stud=new T.SphereGeometry(.016,18,12);
  block(group,dark,0,-.092,0,2*L-.055,.14,2*W-.055,.018);
  for(const sign of [-1,1]){
    for(const cross of [false,true]){
      const side=new T.Group();
      group.add(side);
      side.rotation.y=cross?sign*Math.PI/2:(sign>0?0:Math.PI);
      const half=cross?W:L;
      if(cross)side.position.x=L*sign;else side.position.z=W*sign;
      const n=cross?1:2;
      for(let i=0;i<n;i++){
        const b=new T.Group();side.add(b);
        b.position.x=cross?0:(i===0?-1:1)*(half*.5);
        b.position.z=.051;
        const len=2*half/n-.132;
        block(b,m.wood[+cross],0,-.143,.041,len,.17,.092,.011);
        for(const [y,z,a,r,mat] of [[-.077,.102,.03,.014,m.dark],[-.094,.102,.004,.002,m.bronze],[-.195,.091,.004,.002,m.bronze],[-.213,.082,.029,.012,m.dark]]){
          block(b,mat,0,y,z,len+.01,a,.025,r);
        }
        for(const t of [-1,1]){
          const x=(len/2-.067)*t;
          block(b,m.dark,x,-.141,.092,.091,.086,.014,.007);
          mesh(b,stud,m.bronze,x,-.141,.097).scale.z=.49;
        }
      }
    }
    for(let t of [-1,1]){
      const leg=(x,z)=>{
        lathe(group,m.dark,x,z,[[-height,.112],[-height+.07,.115],[-height+.10,.088],[-height+.16,.075],[-.482,.095],[-.457,.112],[-.43,.117],[-.395,.123],[-.345,.118],[-.312,.097],[-.294,.099],[-.284,.116],[-.258,.116],[-.235,.127],[-.133,.13]]);
        for(const [y,r] of [[-height+.016,.115],[-height+.067,.115],[-.29,.113],[-.261,.115],[-.459,.111]]){
          loop(group,m.bronze,x,y,z,r,.006);
        }
        block(group,m.wood[0],x,-.172,z,.267,.153,.264,.019);
      };
      leg(sign*(L-.145),t*(W-.116));
      if(bed.mode==='snooker')leg(sign*L*.32,t*(W-.116));
    }
  }
  const mark=canvasMap(1024,128,(ctx,w,h)=>{
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d1a05a';
    ctx.font='bold 79px sans-serif';ctx.fillText(name,w/2,h/2);
  });
  mark.colorSpace=T.SRGBColorSpace;
  for(let t of [-1,1]){
    const g=new T.Group();group.add(g);
    g.position.set(0,-.143,t*(W+.14));g.rotation.y=t===1?0:Math.PI;
    for(const s of [-1,1]){
      mesh(g,new T.PlaneGeometry(.46,.058),new T.MeshBasicMaterial({map:mark,transparent:true}),s*L/2,0,0);
    }
  }
  const floor=mesh(group,new T.PlaneGeometry(60,60),m.floor,0,-height-.002,0);floor.name='roomFloor';floor.rotation.x=-Math.PI/2;
}
export function makeTable(group,bed,m){
  const {L,W}=bed;
  cabinet(group,bed,m);
  const bedMesh=mesh(group,new T.PlaneGeometry(2*L+.14,2*W+.14),m.felt);
  bedMesh.rotation.x=-Math.PI/2;
  rails(group,bed,m);
  fittings(group,bed,m);
}
