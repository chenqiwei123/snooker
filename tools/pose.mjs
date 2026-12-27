// Export the actual game rig in a short posing sequence for editing in Blender.
// node tools/pose.mjs path/to/pose.json
import {writeFileSync} from 'node:fs';
import * as T from 'three';
import {player} from '../src/player.js';
import {cueStick} from '../src/view.js';
const grad={addColorStop(){}};
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>grad,fillRect(){}})})};
const group=new T.Group(),model=player(group);
const material=color=>new T.MeshStandardMaterial({color});
const cue=cueStick(group,{shaft:material,brass:material('#ceb77c'),ebony:material('#242325')},0);
cue.name='球杆';model.root.name='球手';model.skull.name='头颈';
const scene=[],nodes=[];
function visit(o,parent=-1){
  if(o.material?.transparent)return;
  const id=scene.length,geo=o.geometry,m=o.material;
  const entry={name:o.name||(o.isMesh?'部件':'关节'),parent,poses:[]};
  if(geo){
    entry.verts=Array.from(geo.attributes.position.array);
    entry.tris=geo.index?Array.from(geo.index.array):Array.from({length:geo.attributes.position.count},(_,i)=>i);
    entry.rgb=m.color.toArray();entry.roughness=m.roughness??.65;entry.metal=m.metalness??0;
    const c=geo.attributes.color;
    if(c)entry.colors=Array.from(c.array,x=>c.normalized?x/255:x);
    if(o.isSkinnedMesh)entry.deformations=[];
  }
  scene.push(entry);nodes.push(o);
  for(const child of o.children)visit(child,id);
}
visit(model.root);visit(cue);
for(let i=0;i<=72;i+=2){
  const phase=Math.max(0,Math.min(1,(Math.min(i,72-i)-5)/24));
  const w={x:0,z:0,floor:0,yaw:0,step:0,stride:0,lean:phase*phase*(3-2*phase),nod:.37,glance:-.06};
  w.address=1.16;w.bridge=new T.Vector3(-.155,.817,.895);
  const pull=i<=36?.135*T.MathUtils.smoothstep(i,28,36):
    .135-.205*T.MathUtils.smoothstep(i,36,40)+.07*T.MathUtils.smoothstep(i,42,48);
  cue.position.set(-.155,.811+.064*pull,1.135-pull);
  cue.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),new T.Vector3(0,.064,-1).normalize());
  model.update(w,cue,i*1000/24);
  nodes.forEach((o,j)=>{
    if(o.isSkinnedMesh){
      const points=[],p=new T.Vector3();
      for(let k=0;k<o.geometry.attributes.position.count;k++)o.getVertexPosition(k,p).toArray(points,k*3);
      scene[j].deformations.push([i+1,points.map(x=>+x.toFixed(5))]);
    }
    const pose=[...o.position.toArray(),o.quaternion.w,o.quaternion.x,o.quaternion.y,o.quaternion.z,...o.scale.toArray()];
    const prev=scene[j].poses.at(-1);
    if(!prev||pose.some((x,k)=>x!==prev[1][k])){
      if(prev&&prev[0]<i-1)scene[j].poses.push([i-1,prev[1]]);
      scene[j].poses.push([i+1,pose]);
    }
  });
}
writeFileSync(process.argv[2],JSON.stringify(scene));
