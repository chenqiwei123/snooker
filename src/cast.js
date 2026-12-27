import * as T from 'three';
import {unzlibSync} from 'three/addons/libs/fflate.module.js';
import {faceMaterial} from './face.js';
import {expression} from './people.js';
import coat from './cast/coat.js';
import bar from './cast/bar.js';

const cache=new Map();
const V=(...p)=>new T.Vector3(...p);
function unpack(data){
  const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const bytes=new Uint8Array(Math.floor(data.replace(/=+$/,'').length*.75));
  let word=0,j=0,bits=0;
  for(let i=0;i<data.length&&data[i]!=='=';i++){
    word=(word<<6)|abc.indexOf(data[i]);bits+=6;
    if(bits>=8){bits-=8;bytes[j++]=word>>>bits;}
  }
  return unzlibSync(bytes);
}
function geometry(asset){
  const geo=new T.BufferGeometry(),n=asset.count,raw=unpack(asset.mesh);
  const pos=new Float32Array(n*3),uv=new Uint16Array(n*2),norm=new Int8Array(n*3);
  const joints=new Uint8Array(n*4),weights=new Uint8Array(n*4),rgb=new Uint8Array(n*3);
  const ushort=(i,k)=>raw[k*n+i]+(raw[(k+1)*n+i]<<8);
  for(let i=0;i<n;i++){
    for(let k=0;k<3;k++){
      pos[i*3+k]=((ushort(i,2*k)<<16)>>16)/16000;
      norm[i*3+k]=raw[(10+k)*n+i];
      rgb[i*3+k]=Math.round(255*(raw[(20+k)*n+i]/255)**2.2);
    }
    uv[i*2]=ushort(i,6);uv[i*2+1]=ushort(i,8);
    let sum=0;
    for(let k=0;k<4;k++){
      joints[i*4+k]=raw[(13+k)*n+i];
      const weight=k<3?raw[(17+k)*n+i]:255-sum;
      weights[i*4+k]=weight;sum+=weight;
    }
  }
  for(const [key,array,size,normalized] of [['position',pos,3,false],['uv',uv,2,true],['normal',norm,3,true],
    ['color',rgb,3,true],['skinIndex',joints,4,false],['skinWeight',weights,4,true]])
    geo.setAttribute(key,new T.BufferAttribute(array,size,normalized));
  const index=raw.slice(23*n);
  geo.setIndex(new T.BufferAttribute(new Uint16Array(index.buffer,index.byteOffset,index.byteLength/2),1));
  const eyes=new Uint8Array(n);
  const part=asset.parts.find(p=>p[0]==='Eyes');
  if(part)for(let i=part[1];i<part[1]+part[2];i++)eyes[geo.index.array[i]]=1;
  geo.setAttribute('eyePart',new T.BufferAttribute(eyes,1));
  return geo;
}
function loadMaterial(asset){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:asset===coat?.56:.81,side:T.DoubleSide});
  if(asset===coat){
    // Preserve the dark wool in warm light while letting a cool edging
    // light catch the folds of the coat, cap and leather gloves.
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float edge=pow(1.0-max(dot(normal,normalize(vViewPosition)),0.0),3.);
        float textile=1.0-smoothstep(.045,.23,max(diffuseColor.r,diffuseColor.g));
        outgoingLight*=1.+.68*textile;
        outgoingLight+=vec3(.030,.046,.067)*edge*(.35+.65*textile);
        #include <opaque_fragment>
      `);
    };
  }
  // Vertex colours are sampled from the same atlas and cover the first
  // frame, and devices which cannot decode an inline JPEG.
  const make=()=>typeof wx!=='undefined'&&wx.createImage?wx.createImage():typeof Image==='function'?new Image():null;
  function read(key){
    const image=make();
    if(!image)return;
    image.onload=()=>{
      const map=new T.Texture(image);
      map.anisotropy=4;
      if(key==='diffuse'){
        map.colorSpace=T.SRGBColorSpace;m.map=map;m.vertexColors=false;
      }else{
        m.normalMap=map;m.normalScale.setScalar(asset===coat?.58:.42);
      }
      map.needsUpdate=m.needsUpdate=true;
    };
    image.src='data:image/jpeg;base64,'+asset[key];
  }
  try{read('diffuse');read('normal');}catch{}
  faceMaterial(m,asset===bar);
  return m;
}

// Bone transforms are expressed in model space, independent of the original
// file's axis conventions. Only inverse bind matrices depend on the rest pose.
export function cast(parent,role){
  const asset=role==='coat'?coat:bar;
  if(!cache.has(asset))cache.set(asset,{geo:geometry(asset),mat:loadMaterial(asset)});
  const {geo,mat}=cache.get(asset),body=new T.SkinnedMesh(geo,mat);
  body.name=role==='coat'?'Man in Coat':'Slightly Tense Girl';
  const rest={},bones={},inverses=[];
  for(const [name,xyz] of Object.entries(asset.rest)){
    const bone=bones[name]=new T.Bone();
    bone.name=name;bone.position.copy(rest[name]=V(...xyz));
    body.add(bone);inverses.push(new T.Matrix4().makeTranslation(...xyz.map(v=>-v)));
  }
  body.bind(new T.Skeleton(Object.values(bones),inverses),new T.Matrix4());
  body.frustumCulled=false;parent.add(body);
  function place(name,p,q){
    const b=bones[name];b.position.copy(p);b.quaternion.copy(q);
  }
  function child(name,parent,q){
    const b=bones[parent];
    const p=rest[name].clone().sub(rest[parent]).applyQuaternion(b.quaternion).add(b.position);
    place(name,p,q??b.quaternion);return p;
  }
  return {body,bones,rest,place,child};
}

export function bartender(root,x,z,angle){
  const {body,child}=cast(root,'bar');
  root.scale.setScalar(1.035);
  let yaw=0,pitch=0,last;
  return (eye,cue,a,now=performance.now(),beat,visit)=>{
    const f=expression('bar',now,beat,visit);
    body.material.userData.express(f);
    const u=cue.x*Math.cos(a)-cue.z*Math.sin(a)-x;
    const v=cue.z*Math.cos(a)+cue.x*Math.sin(a)-z;
    const dt=last==null?1:Math.min(.1,Math.max(0,(now-last)*.001));last=now;
    const t=now*.001,k=1-Math.exp(-dt*5);
    const aim=f.chat?.12:T.MathUtils.clamp(Math.atan2(u,v)-angle,-.36,.36);
    const tilt=f.chat?-.067:T.MathUtils.clamp(Math.atan2(.72,Math.hypot(u,v))-.065,0,.22);
    yaw+=(aim+f.turn-yaw)*k;
    pitch+=(tilt+f.pitch-pitch)*k;
    const breath=Math.sin(t*1.68+.45);
    const set=(name,from,rx,ry,rz)=>child(name,from,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')));
    set('Chest','Base',.007*breath,yaw*.20,.011*Math.sin(t*.61));
    set('Neck','Chest',pitch*.45,yaw*.6,-.012);
    set('Head','Neck',pitch+.009*breath,yaw+.017*Math.sin(t*.75),-.064+f.roll);
  };
}
