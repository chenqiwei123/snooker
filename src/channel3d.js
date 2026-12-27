import * as T from 'three';
import {mesh} from './table.js';
import {forecast,corridor} from './channel.js';

export function helpers(root,game){
  const {r}=game.bed;
  const group=new T.Group();root.add(group);
  const mat=(color,opacity)=>new T.MeshBasicMaterial({color,opacity,transparent:true,side:T.DoubleSide,depthWrite:false});
  const ring=mesh(group,new T.RingGeometry(r*.91,r,48),mat(0xfffbed,.92));
  const ghost=mesh(group,new T.CircleGeometry(r*.9,48),mat(0xfffbed,.13));
  const dot=mesh(group,new T.SphereGeometry(.0028,10,8),mat(0xffffff,.87));
  function channel(color){
    const geo=new T.BufferGeometry(),tri=[];
    // Four points per cross section for narrow edges and translucent centre.
    const pos=new T.BufferAttribute(new Float32Array(512*4*3),3).setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',pos);
    const o=new T.Mesh(geo,[mat(color,.16),mat(color,.71)]);o.frustumCulled=false;
    group.add(o);
    return path=>{
      const strips=corridor(path,r);tri.length=0;
      let offset=0;
      const lengths=[];
      for(const strip of strips){
        lengths.push(strip.length);
        for(const [[x,z],[a,b]] of strip){
          for(const f of [0,.046,.954,1])pos.setXYZ(offset++,x+(a-x)*f,.0026,z+(b-z)*f);
        }
      }
      geo.clearGroups();
      for(let j=0;j<2;j++){
        let base=0,start=tri.length;
        for(const len of lengths){
          for(let i=0;i<len-1;i++)for(const side of j?[0,2]:[1]){
            const k=base+4*i+side;
            tri.push(k,k+1,k+4,k+4,k+1,k+5);
          }
          base+=4*len;
        }
        geo.addGroup(start,tri.length-start,j);
      }
      if(!geo.index)geo.setIndex(new T.BufferAttribute(new Uint16Array(512*18),1).setUsage(T.DynamicDrawUsage));
      geo.index.array.set(tri);geo.index.needsUpdate=true;pos.needsUpdate=true;
      geo.setDrawRange(0,tri.length);o.visible=tri.length>0;
    };
  }
  const white=channel(0xf2fff9),gold=channel(0xffcf6a);
  let prior;
  return (visible,view,power,spin)=>{
    group.visible=visible;
    if(!visible)return;
    const prediction=forecast(view,game,power,spin);
    if(prediction!==prior){
      white(prediction.white);gold(prediction.gold);prior=prediction;
    }
    for(const o of [ring,ghost,dot]){
      o.visible=!!prediction.contact;
      if(o.visible){
        const {x,z}=prediction.contact;o.position.set(x,r,z);
        o.quaternion.copy(view.camera.quaternion);
      }
    }
  };
}
