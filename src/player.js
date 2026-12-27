import * as T from 'three';
import {coatPlayer} from './coat.js';
import packed from './portrait.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mesh} from './table.js';
import {weave} from './glove.js';
import {canvasMap} from './materials.js';
import {clamp} from './game.js';

const V=(...p)=>new T.Vector3(...p),pi=Math.PI;
const up=V(0,1,0),axis=V(1,0,0);
function material(color,roughness=.78,metalness=0){
  return new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
const sphere=new T.SphereGeometry(1,26,18);
function oval(parent,m,x,y,z,w,h,d){
  const o=mesh(parent,sphere,m,x,y,z);o.scale.set(w,h,d);return o;
}
// Smooth elliptical cross sections with a tailored silhouette. Ring values
// give height, half-width, half-depth and forward offset, in metres.
export function form(parent,m,sections,n=32){
  const p=[],indices=[],uv=[];
  const splines=[1,2,3].map(j=>new T.SplineCurve(sections.map(a=>new T.Vector2(a[0],a[j]||0))));
  const length=(sections.length-1)*4;
  for(let k=0;k<=length;k++){
    const t=k/length,[a,b,c]=splines.map(s=>s.getPoint(t));
    for(let i=0;i<=n;i++){
      const u=i/n,angle=u*2*pi;
      p.push(a.y*Math.sin(angle),a.x,b.y*Math.cos(angle)+c.y);
      uv.push(u,t);
      if(k&&i){
        const q=k*(n+1)+i;
        indices.push(q-n-2,q-n-1,q,q-n-2,q,q-1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  return mesh(parent,geo,m);
}
export function cord(parent,mat,r,points){
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(pt=>V(...pt))),22,r,7,false),mat);
}
function shade(parent){
  const map=canvasMap(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,63);
    for(const [f,a] of [[0,.94],[.42,.68],[1,0]])g.addColorStop(f,'rgba(0,0,0,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  return mesh(parent,new T.PlaneGeometry(.96,.87).rotateX(-pi/2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,.003,0);
}
let portrait;
export function faceMesh(){
  if(portrait)return portrait;
  // The mini game runtime may lack atob. Read the same packed little-endian
  // vertex/index data on all platforms, only when the avatar is first shown.
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const data=new Uint8Array(Math.floor(packed.replace(/=+$/,'').length*.75));
  let word=0,bits=0,j=0;
  for(let i=0;i<packed.length&&packed[i]!=='=';i++){
    word=(word<<6)|alphabet.indexOf(packed[i]);bits+=6;
    if(bits>=8){bits-=8;data[j++]=(word>>>bits)&255;}
  }
  const input=new DataView(data.buffer),n=input.getUint32(0,true);
  const points=new Float32Array(3*n),index=new Uint16Array((data.length-4-6*n)/2);
  for(let i=0;i<points.length;i++)points[i]=input.getInt16(4+2*i,true)/80000;
  for(let i=0;i<index.length;i++)index[i]=input.getUint16(4+6*n+2*i,true);
  const colors=[],color=new T.Color();
  for(let i=0;i<points.length;i+=3){
    const x=Math.abs(points[i])*1000,y=points[i+1]*1000,z=points[i+2]*1000;
    // Tuck the scan into the collar, fading the cut edge below the shirt.
    const neck=clamp((63-y)/38,0,1);
    points[i]*=1-.16*neck;
    points[i+1]-=.045*neck*neck;
    points[i+2]=points[i+2]*(1-.24*neck)-.003*neck;
    const spot=(cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
    // Sharper temple, cheek and jaw planes under the room lights.
    const jaw=spot(48,109,27,33);
    points[i]*=1-.065*jaw;
    points[i+2]+=.0038*spot(0,84,28,17)*(z>50?1:0);
    color.set('#cc9071');
    if(z>48){
      color.lerp(new T.Color('#a8604b'),spot(45,138,23,14)*.48);
      color.lerp(new T.Color('#704032'),spot(32,163,24,10)*.75);
      color.lerp(new T.Color('#9e534c'),spot(0,99,22,6));
      color.lerp(new T.Color('#502c27'),spot(0,98,19,1.4));
      color.lerp(new T.Color('#562d26'),spot(8,120,5,3));
      color.lerp(new T.Color('#574438'),clamp((109-y)/45,0,.32));
    }
    if(x>77)color.lerp(new T.Color('#9d533b'),.42);
    if(y<87)color.multiplyScalar(.73+.27*clamp((y-49)/38,0,1));
    if(z<-35&&y>71){
      const fade=clamp((y-75-Math.max(0,x-24)*.95)/32,0,1);
      color.lerp(new T.Color('#30211c'),fade);
    }
    colors.push(color.r,color.g,color.b);
  }
  portrait=new T.BufferGeometry();
  portrait.setAttribute('position',new T.BufferAttribute(points,3));
  portrait.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  portrait.setIndex(new T.BufferAttribute(index,1));portrait.computeVertexNormals();
  return portrait;
}
export function player(parent){
  const root=group(parent);
  shade(root);
  return coatPlayer(root);
}

// Hold the chalk like a small brush. The open face is a recessed disc and
// moves across the tip, which stays at the origin of this local frame.
export function chalkScene(parent){
  const root=group(parent),hand=group(root),cube=group(hand);
  const paper=material('#153853'),blue=material('#4d96bc',.98),dust=material('#81bdd0');
  const mark=material('#e5c391',.53),rubber=material('#384254'),fabric=weave([.162,.188,.21],1);
  const side=.024;
  mesh(cube,new RoundedBoxGeometry(side,.021,side,4,.0018),paper,0,.013,0);
  for(const y of [.004,.005,.020])mesh(cube,new RoundedBoxGeometry(.0241,.00042,.0241,1,.00015),mark,0,y,0);
  mesh(cube,new RoundedBoxGeometry(.0237,.0021,.0237,3,.00054),blue,0,.0019,0);
  const well=mesh(cube,new T.RingGeometry(0,.0114,60,22),dust,0,.0006,0);
  const pos=well.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getY(i);
    pos.setZ(i,-.0021*Math.exp(-(x*x+z*z)/.000037));
  }
  well.geometry.computeVertexNormals();well.rotation.x=pi/2;
  // A small foil diamond on the wrapper.
  mesh(cube,new T.BoxGeometry(.006,.006,.00024),mark,0,.012,.012).rotation.z=pi/4;
  mesh(cube,new T.BoxGeometry(.003,.003,.00028),paper,0,.012,.012).rotation.z=pi/4;
  function finger(points,r){
    const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    const tube=new T.TubeGeometry(curve,40,r,24);
    const shape=mesh(hand,tube,fabric);
    const tip=mesh(hand,new T.SphereGeometry(r,24,16),fabric);
    tip.geometry.translate(...curve.getPoint(1).toArray());
    return shape;
  }
  finger([[-.065,.059,-.007],[-.045,.039,.001],[-.026,.028,.003],[-.021,.009,.003]],.0104);
  finger([[-.047,.059,-.009],[-.01,.042,-.001],[.013,.033,.002],[.020,.014,.001]],.0087);
  finger([[-.049,.048,-.02],[-.01,.035,-.022],[.009,.015,-.022],[.005,.009,-.02]],.0092);
  finger([[-.062,.041,-.034],[-.026,.015,-.034],[-.008,.01,-.028]],.0091);
  oval(hand,fabric,-.061,.054,-.022,.043,.039,.04).rotation.z=.46;
  oval(hand,fabric,-.097,.087,-.024,.045,.071,.042).rotation.z=.67;
  for(const s of [-1,1])cord(hand,rubber,.00031,[[s*.014,.009,.008],[s*.019,.012,.011],[s*.022,.018,.011],[s*.021,.024,.008]]);
  const grains=[];
  for(let i=0;i<34;i++)grains.push(oval(root,i%3?blue:dust,0,0,0,.00022,.00019,.00015));
  return {root,update(job,view,cue){
    const t=job.progress,a=t*pi*8;
    const f=clamp(Math.min(t/.19,(1-t)/.19),0,1),blend=f*f*(3-2*f);
    const {camera:c}=view;
    c.position.set(.043,.405,.169);c.up.copy(up);
    c.lookAt(0,.446,0);c.fov=c.aspect<.8?49:30;
    c.updateProjectionMatrix();c.updateMatrixWorld();
    root.position.set(0,.436,0);root.rotation.z=-.32+.054*Math.cos(a);
    root.updateMatrixWorld();
    hand.position.set(-.058*(1-blend)+.0046*Math.sin(a),.048*(1-blend)-.002,.002*Math.cos(a));
    hand.rotation.z=-.16*Math.sin(a);hand.rotation.y=-.093*Math.cos(a);
    cue.position.copy(root.position);
    cue.quaternion.setFromUnitVectors(axis,V(0,-1,0).applyQuaternion(root.quaternion));
    cue.rotateX(t*6.4);
    grains.forEach((o,i)=>{
      const d=t*4-i/12,age=d-Math.floor(d);
      o.visible=t>.22&&t<.91&&age<.8;
      o.position.set(Math.sin(i*9)*(.007+age*.02),-.075*age*age,.006+.018*age*Math.sin(i*17));
    });
  }};
}
