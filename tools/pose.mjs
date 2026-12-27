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
    if(geo.attributes.color)entry.colors=Array.from(geo.attributes.color.array);
  }
  scene.push(entry);nodes.push(o);
  for(const child of o.children)visit(child,id);
}
visit(model.root);visit(cue);
for(let i=0;i<=72;i+=2){
  const phase=Math.max(0,Math.min(1,(Math.min(i,72-i)-5)/24));
  const w={x:0,z:0,floor:0,yaw:0,step:0,stride:0,lean:phase*phase*(3-2*phase),nod:.37,glance:-.06};
  cue.position.set(-.155,.811,1.135);
  cue.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),new T.Vector3(0,.064,-1).normalize());
  model.update(w,cue);
  nodes.forEach((o,j)=>{
    const pose=[...o.position.toArray(),o.quaternion.w,o.quaternion.x,o.quaternion.y,o.quaternion.z,...o.scale.toArray()];
    const prev=scene[j].poses.at(-1);
    if(!prev||pose.some((x,k)=>x!==prev[1][k])){
      if(prev&&prev[0]<i-1)scene[j].poses.push([i-1,prev[1]]);
      scene[j].poses.push([i+1,pose]);
    }
  });
}
writeFileSync(process.argv[2],JSON.stringify(scene));
