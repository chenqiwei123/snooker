import * as T from 'three';
import {bartender} from './cast.js';
import {form,faceMesh,cord} from './player.js';

// The room staff share a sculpted base, with separate head and body
// meshes. Bake clothing, hands and props into one vertex-colour pass.
const sphere=new T.SphereGeometry(1,16,12),block=new T.BoxGeometry(1,1,1);
const baked=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide});
function combine(parts){
  const positions=[],colours=[],indices=[],p=new T.Vector3();
  parts.updateMatrixWorld();
  for(const m of parts.children){
    const geo=m.geometry,points=geo.attributes.position,col=geo.attributes.color;
    const start=positions.length/3,c=m.material.color;
    for(let i=0;i<points.count;i++){
      p.fromBufferAttribute(points,i).applyMatrix4(m.matrix);
      positions.push(p.x,p.y,p.z);
      colours.push(c.r*(col?col.getX(i):1),c.g*(col?col.getY(i):1),c.b*(col?col.getZ(i):1));
    }
    for(const i of geo.index.array)indices.push(i+start);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return new T.Mesh(geo,baked);
}
export function assistant(parent,id,x,z,angle){
  const root=new T.Group();parent.add(root);root.name=['随台教练','比赛助教','吧台服务员'][id];
  root.position.set(x,-.78,z);root.rotation.y=angle;root.scale.setScalar([.985,1.018,.965][id]);
  if(id===2)return bartender(root,x,z,angle);
  const clothes=new T.Group(),face=new T.Group(),up=new T.Vector3(0,1,0);
  const mat=value=>({color:new T.Color(value)});
  const ink=mat('#151b29'),shoe=mat('#18171b'),ivory=mat('#fff1d7'),gold=mat('#ecb66d');
  const skin=mat(['#e8ac88','#d59374','#ecb18c'][id]),hair=mat(['#261916','#18141b','#492c22'][id]);
  const uniform=mat(['#185b57','#762639','#232636'][id]),shirt=id===1?ink:ivory;
  function shape(parent,m,geo,x,y,z,w,h,d){
    const item=new T.Mesh(geo,m);parent.add(item);item.scale.set(w,h,d);item.position.set(x,y,z);return item;
  }
  const blob=(parent,m,...p)=>shape(parent,m,sphere,...p);
  const box=(m,...p)=>shape(clothes,m,block,...p);
  const line=(a,b,r,m,taper=.8)=>{
    const delta=new T.Vector3(...b).sub(new T.Vector3(...a)),len=delta.length();
    const o=form(clothes,m,[[-.016,r*.7],[.018,r],[len*.56,r*.91],[len,r*taper],[len+.007,r*.55*taper]].map(([y,w])=>[y,w,w]),12);
    o.quaternion.setFromUnitVectors(up,delta.normalize());o.position.set(...a);
  };
  for(const s of [-1,1]){
    const e=s*.075,ankle=[e+s*.033,.075,s*.052],knee=[e,.46,s*.052+.036];
    line([e,.86,0],knee,.08,ink,.72);line(knee,ankle,.056,ink,.59);
    blob(clothes,shoe,ankle[0],.047,ankle[2]+.039,.048,.046,.12).rotation.y=s*.12;
    box(gold,ankle[0],.047,ankle[2]+.094,.048,.012,.014);
  }
  form(clothes,ink,[[.737,.137,.09],[.795,.166,.115],[.873,.159,.118],[.953,.125,.084]],20);
  form(clothes,uniform,[[.852,.168,.12],[.91,.151,.107],[.99,.123,.087],[1.09,.128,.095],[1.22,.16,.125,.014],[1.28,.171,.114,.01],[1.36,.176,.083],[1.39,.083,.064]],24);
  form(clothes,shirt,[[1.302,.083,.094],[1.375,.075,.085],[1.417,.063,.069]],18);
  for(const s of [-1,1]){
    cord(clothes,gold,.0024,[[s*.078,1.377,.048],[s*.062,1.268,.123],[0,1.1,.104]]);
    const shoulder=[s*.169,1.316,0],elbow=[s*.222,1.025,.038];
    let wrist=[s*.042,.936,.188];
    if(id===0&&s===1)wrist=[.29,1.21,.18];
    line(shoulder,elbow,.061,shirt,.69);line(elbow,wrist,.044,shirt,.69);
    blob(clothes,shirt,...shoulder,.062,.061,.063);
    blob(clothes,shirt,...elbow,.045,.044,.043);
    blob(clothes,skin,...wrist,.034,.046,.029).rotation.z=s*.62;
    for(let i=0;i<4;i++)blob(clothes,skin,wrist[0]-s*.014,wrist[1]-.023+i*.014,wrist[2]+.02,.023,.008,.011);
    if(id===0&&s===1){
      line([.307,.026,.196],[.307,1.49,.196],.014,mat('#cf9c65'),.4);
      line([.307,.026,.196],[.307,.57,.196],.015,ink,.83);
    }
    if(id===1)blob(clothes,ivory,s*.026,1.365,.092,.029,.016,.009).rotation.z=.24*s;
  }
  box(gold,-.1,1.273,.112,.062,.022,.007).rotation.y=-.48;
  for(let i=0;i<4;i++)blob(clothes,gold,0,.914+i*.054,.109-.019*Math.sin(i*.96),.006,.006,.004);
  if(id===1){box(shoe,0,.915,.156,.195,.232,.015).rotation.x=-.13;box(gold,0,1.022,.15,.08,.012,.015);}
  // Contour the cheek and chin, tint lips and add catchlights.
  const geom=faceMesh().clone(),points=geom.attributes.position,c=geom.attributes.color;
  for(let i=0;i<points.count;i++){
    const u=Math.abs(points.getX(i)),v=points.getY(i),w=points.getZ(i);
    const chin=Math.exp(-(((v-.097)/.042)**2)),lip=w>.075&&v>.091&&v<.107&&u<.024;
    points.setX(i,points.getX(i)*(1-.11*chin));
    c.setXYZ(i,Math.min(1,c.getX(i)*1.29),c.getY(i)*(lip?.54:1.41),c.getZ(i)*(lip?.98:1.5));
  }
  face.add(new T.Mesh(geom,mat('#ffffff')));
  blob(face,hair,0,.216,-.014,.097,.099,.115);
  blob(face,hair,0,.164,-.047,.092,.118,.079);
  for(const s of [-1,1]){
    const eyeX=s*.032;
    blob(face,ivory,eyeX,.163,.085,.015,.006,.012);
    blob(face,shoe,eyeX,.163,.096,.0056,.0057,.0026);
    blob(face,ivory,eyeX-.002,.164,.099,.0014,.0014,.001);
    cord(face,hair,.0019,[[s*.016,.163,.095],[eyeX,.169,.098],[s*.052,.166,.089]]);
    cord(face,hair,.0022,[[s*.014,.177,.104],[eyeX,.18,.103],[s*.051,.177,.092]]);
    blob(face,gold,s*.085,.131,.012,.005,.01,.005);
    const fringe=blob(face,hair,s*.055,.242,.064,.048,.043,.052);
    fringe.rotation.z=-s*.65;
    blob(face,hair,s*.08,.177,.008,.018,.073,.054);
    if(id!==1)blob(face,hair,s*.073,.084,-.058,.033,id===0?.144:.104,.052);
    cord(face,hair,.006,[[s*.035,.261,.104],[s*.077,.211,.077],[s*.082,.155,.051],[s*.077,.103,.05]]);
  }
  if(id===1)blob(face,hair,0,.268,-.10,.062,.061,.063);
  if(id===0)blob(face,hair,0,.108,-.122,.054,.172,.042).rotation.x=.31;
  const body=combine(clothes),head=combine(face);root.add(body,head);
  head.position.y=1.389;head.scale.set(.927,.965,.955);
  return (eye,cue,rotation,now=performance.now(),beat)=>{
    const dx=eye.x*Math.cos(rotation)-eye.z*Math.sin(rotation)-x;
    const dz=eye.z*Math.cos(rotation)+eye.x*Math.sin(rotation)-z;
    root.visible=dz>.54||Math.abs(dx)>1.05;
    if(!root.visible)return;
    const u=cue.x*Math.cos(rotation)-cue.z*Math.sin(rotation)-x;
    const v=cue.z*Math.cos(rotation)+cue.x*Math.sin(rotation)-z;
    const t=beat?(now-beat.time)*.001-id*.19:4;
    const response=t>0&&t<1.45?Math.sin(t*Math.PI/1.45)**2:0;
    const nod=beat?.kind==='pot'?response*.23*Math.sin(t*8):0;
    head.rotation.y=T.MathUtils.clamp(Math.atan2(u,v)-angle,-.58,.58);
    head.rotation.x=Math.atan2(.76,Math.hypot(u,v))*.68+nod;
    head.rotation.z=(beat?.kind==='foul'?.11*response:0)+.012*Math.sin(now*.00146+id);
    body.scale.y=1+.0016*Math.sin(now*.00182+id);
  };
}
