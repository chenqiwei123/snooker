import * as T from 'three';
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
function cloth(color,amount){
  const m=material(color);
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 clothPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nclothPosition=position;');
    s.fragmentShader='varying vec3 clothPosition;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=clothPosition;
      float thread=sin(3100.*p.y+700.*p.x)*sin(2200.*p.x+900.*p.z);
      float filterWidth=length(fwidth(p));
      float fleck=fract(sin(dot(floor(gl_FragCoord.xy),vec2(20.17,88.73)))*31233.)-.5;
      float wrinkle=p.y*28.+p.z*6.+sin(p.x*23.+p.y*12.);
      float wave=(sin(wrinkle*2.8)+.6*sin(wrinkle*5.4))*.08;
      float cover=1.-smoothstep(.001,.0031,filterWidth);
      outgoingLight*=.87+${amount.toFixed(2)}*wave+.065*thread*cover+fleck*.06;
      outgoingLight+=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.)*vec3(.071,.056,.043);
      #include <opaque_fragment>
    `);
  };
  m.customProgramCacheKey=()=>String(amount);return m;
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
function limb(root,m,length,sections){
  const o=group(root);
  form(o,m,sections.map(([y,a,b])=>[y*length,a,b??a]),20);
  return (a,b)=>{
    o.position.copy(a);const delta=b.clone().sub(a);
    o.scale.y=delta.length()/length;
    o.quaternion.setFromUnitVectors(up,delta.normalize());
  };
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
// A continuous short taper around the ears, with a longer side-swept top.
// The swept seams are part of the same draw call as the hairline.
function coiffure(neck){
  const ring=[[.070,.045,-.056,.056],[.099,.064,-.073,.077],[.127,.074,-.085,.092],
    [.149,.077,-.095,.104],[.176,.081,-.098,.111],[.207,.084,-.103,.112],
    [.236,.083,-.094,.111],[.262,.074,-.077,.105],[.288,.058,-.045,.091],
    [.305,.032,-.004,.068],[.31,0,.031,.031]];
  const pos=[],col=[],idx=[],rows=56,n=208;
  const path=new T.CatmullRomCurve3(ring.map(([,r,b,f])=>V(r,b,f)),false,'catmullrom');
  for(let i=0;i<=n;i++){
    const a=2*pi*i/n,front=Math.cos(a),side=Math.sin(a);
    const start=.081+.098*clamp((front+.74)/.73,0,1)+.058*clamp((front-.40)/.33,0,1)
      -.029*Math.exp(-(((front-.245)/.086)**2))+.003*Math.cos(a*9)+.002*Math.sin(a*17)+.0016*Math.sin(a*77);
    for(let j=0;j<=rows;j++){
      const t=j/rows,y=start+(.31-start)*t;
      const k=Math.max(0,ring.findIndex(r=>r[0]>=y)-1);
      const p=path.getPoint((k+(y-ring[k][0])/(ring[k+1][0]-ring[k][0]))/(ring.length-1));
      const theta=a+.56*t*t+.15*Math.sin(3*t+side);
      const tuft=Math.cos(a*31+Math.sin(a*11)+1.1*t);
      const strand=Math.sin(a*85+Math.sin(a*21)+2*t);
      const ridges=(.00105*tuft+.00057*strand)*Math.sin(t*pi);
      const r=p.x+ridges,z=(p.z+p.y)*.5+((p.z-p.y)*.5+ridges)*Math.cos(theta);
      pos.push(r*Math.sin(theta)+.014*t*t,y+.0015*Math.sin(17*a)*(1-t),z);
      const dye=(.76+.17*tuft+.25*strand+.12*Math.sin(a*93+7*t))*(.63+.68*t);
      col.push(.035*dye,.022*dye,.017*dye);
      if(i&&j){
        const q=i*(rows+1)+j;
        idx.push(q-rows-2,q-1,q,q-rows-2,q,q-rows-1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  const m=material('#ffffff',.62);m.vertexColors=true;mesh(neck,geo,m);
}
function head(body,skin,hair){
  const neck=group(body,0,.555,.012);
  const complexion=material('#ffffff',.68);complexion.vertexColors=true;
  mesh(neck,faceMesh(),complexion);
  const sclera=material('#c3b3a3',.36),iris=material('#453027',.29),pupil=material('#170f10',.21);
  for(const s of [-1,1]){
    const eye=group(neck,s*.0318,.1632,.077);
    oval(eye,sclera,0,0,0,.0158,.0138,.0167);
    oval(eye,iris,0,-.0025,.0154,.0059,.0059,.0019);
    oval(eye,pupil,0,-.0025,.0167,.0031,.0031,.001);
    oval(eye,sclera,-.0018,-.0006,.0177,.00086,.00086,.0005);
    cord(neck,hair,.0021,[[.013*s,.176,.106],[.024*s,.177,.104],[.041*s,.179,.097],[.054*s,.175,.088]]);
    cord(neck,hair,.0012,[[.012*s,.178,.106],[.028*s,.179,.103],[.042*s,.18,.097],[.056*s,.175,.086]]);
  }
  coiffure(neck);
  return neck;
}
export function player(parent){
  const root=group(parent),hip=group(root),body=group(hip);
  const suit=cloth('#111927',.55),vest=cloth('#14383e',.9),shirt=cloth('#eee9df',1.2),leather=material('#251d1c',.4);
  const skin=material('#ba7c5b',.71),hair=material('#1c1615',.62),brass=material('#b49155',.32,.6);
  const glove=material('#212938'),seam=material('#425263'),sole=material('#0d1014');
  // Satin back and pressed trousers, welt seams, adjustment strap, collar.
  shade(root);
  form(hip,suit,[[-.135,.136,.06],[-.096,.165,.106],[-.045,.176,.124],
    [.012,.173,.116],[.032,.158,.107]]);
  form(hip,leather,[[-.019,.177,.13],[.005,.177,.13]]);
  form(body,shirt,[[.34,.181,.121],[.46,.19,.107],[.49,.185,.088],[.52,.14,.074],[.54,.085,.074]]);
  form(body,vest,[[-.019,.175,.133],[.006,.18,.136],[.074,.161,.112],[.139,.155,.107],
    [.225,.166,.118],[.375,.204,.136],[.466,.215,.124],[.498,.215,.122],
    [.518,.17,.108],[.537,.114,.085],[.544,.075,.069]]);
  form(body,shirt,[[.511,.096,.085],[.548,.095,.082],[.577,.083,.079],[.579,.068,.061]]);
  for(const s of [-1,1]){
    cord(body,seam,.00135,[[s*.096,0,-.113],[s*.077,.16,-.093],[s*.112,.369,-.112],[s*.147,.498,-.078]]);
    cord(body,suit,.0025,[[s*.19,.46,-.058],[s*.163,.5,-.076],[s*.085,.53,-.069]]);
    cord(body,brass,.0017,[[s*.106,.523,.044],[s*.077,.431,.126],[0,.29,.133]]);
  }
  cord(body,suit,.0018,[[0,0,-.137],[0,.15,-.109],[0,.38,-.137],[0,.523,-.098]]);
  const belt=mesh(body,new RoundedBoxGeometry(.239,.026,.009,2,.004),suit,0,.101,-.112);
  const beltPos=belt.geometry.attributes.position;
  for(let i=0;i<beltPos.count;i++){
    const x=beltPos.getX(i);
    beltPos.setZ(i,beltPos.getZ(i)+.111*(1-Math.sqrt(1-(x/.16)**2)));
  }
  belt.geometry.computeVertexNormals();
  mesh(belt,new T.BoxGeometry(.034,.022,.012),brass,.013,0,-.003);
  mesh(belt,new T.BoxGeometry(.023,.014,.013),suit,.013,0,-.005);
  // Starched bib and black bow tie above the single-breasted waistcoat.
  const bib=new T.BufferGeometry(),pts=[],ix=[];
  for(let i=0;i<=18;i++){
    const t=i/18,y=.298+.233*t,w=.082*t;
    const z=.141-.011*t-.046*t**8;
    for(let j=-6;j<=6;j++){
      const x=j*w/6;pts.push(x,y,z-.67*x*x);
      if(j>-6&&i){const k=pts.length/3-1;ix.push(k-14,k-13,k,k-14,k,k-1);}
    }
  }
  bib.setAttribute('position',new T.Float32BufferAttribute(pts,3));bib.setIndex(ix);bib.computeVertexNormals();
  mesh(body,bib,shirt);
  for(const s of [-1,1]){
    oval(body,suit,s*.028,.513,.117,.032,.022,.012).rotation.z=s*.23;
    const collar=new T.BufferGeometry();
    collar.setAttribute('position',new T.Float32BufferAttribute([
      .081*s,.553,.047,.025*s,.565,.082,.048*s,.473,.134,.009*s,.513,.117
    ],3));
    collar.setIndex([0,1,2,1,3,2]);collar.computeVertexNormals();mesh(body,collar,shirt);
    cord(body,seam,.002,[[.1*s,.24,.096],[.139*s,.246,.068],[.158*s,.25,.04]]);
  }
  oval(body,leather,0,.513,.122,.014,.015,.012);
  for(let i=0;i<5;i++)oval(body,brass,0,.046+i*.058,[.127,.113,.111,.12,.133][i],.0066,.0066,.0036);
  // Satin welt, pocket square, stitched shoulder yoke and collar piping.
  cord(body,brass,.0013,[[-.13,.482,-.102],[-.072,.472,-.12],[0,.469,-.127],[.072,.472,-.12],[.13,.482,-.102]]);
  cord(body,leather,.003,[[.058,.397,.131],[.093,.40,.123],[.143,.405,.097]]);
  for(let i=0;i<3;i++)oval(body,shirt,.081+i*.015,.409,.123-.005*i,.011,.013+i*.003,.003).rotation.z=.7-i*.32;
  const skull=head(body,skin,hair);
  const highlight=material('#382923',.59);
  for(let i=0;i<16;i++){
    const u=i/15-.5;
    cord(skull,i%4?hair:highlight,.0015,[[u*.132,.233-.016*Math.abs(u)+.006*Math.sin(i*8),.108-.068*u*u],
      [u*.132+.006,.264,.113-.075*u*u],[u*.107+.023,.302-.038*u*u,.08],
      [u*.081+.027,.312-.051*u*u,.028],[u*.095+.014,.286-.035*u*u,-.031]]);
  }
  const limbs=[];
  for(const s of [-1,1]){
    const foot=group(root),joint=oval(root,shirt,0,0,0,.051,.05,.048);
    const shoulderCap=oval(root,shirt,0,0,0,.066,.068,.068);
    oval(foot,sole,0,.021,.044,.054,.022,.14);
    oval(foot,leather,0,.051,.024,.052,.053,.112);
    oval(foot,leather,0,.043,.113,.05,.031,.068);
    const thigh=limb(root,suit,.448,[[0,.086],[.18,.092],[.57,.078],[.91,.059],[1.06,.059]]);
    const shin=limb(root,suit,.433,[[-.08,.061],[.14,.061],[.35,.065],[.73,.049],[.85,.056],[.9,.049],[1,.054]]);
    const arm=limb(root,shirt,.324,[[-.2,.022],[-.12,.064],[.12,.077],[.55,.061],[.81,.05],[.92,.054],[1.09,.045]]);
    const sleeve=limb(root,shirt,.284,[[-.13,.044],[.06,.051],[.19,.056],[.36,.048],[.57,.045],[.69,.041],[.74,.044],[.81,.038],[.84,.04],[1,.036]]);
    const cuff=limb(root,s===1?glove:shirt,.06,[[0,.038],[.05,.04],[.95,.037],[1,.035]]);
    const hand=group(root),fabric=s===1?glove:skin;
    oval(hand,fabric,s*.014,-.009,-.004,.024,.048,.032);
    for(let j=0;j<4;j++){
      const y=-.046+.019*j,d=.023-Math.abs(j-2)*.002;
      cord(hand,fabric,.009,[[s*.024,y+.005,.006],[s*.015,y,d],[-s*.009,y,d+.003],[-s*.023,y,.011],[-s*.019,y,0]]);
      oval(hand,fabric,-s*.019,y,0,.009,.009,.009);
    }
    oval(hand,fabric,-s*.013,.016,.014,.013,.032,.014).rotation.z=s*.62;
    limbs.push({joint,shoulderCap,s,thigh,shin,arm,sleeve,cuff,foot,hand});
  }
  const q=new T.Quaternion(),base=new T.Quaternion(),point=V();
  return {root,skull,update(w,cue){
    const b=w.lean,stride=w.stride*(1-b),swing=Math.sin(w.step)*stride;
    root.position.set(w.x,w.floor,w.z);root.rotation.y=w.yaw;root.scale.x=w.hand??1;
    const h=.934-.049*b+.016*Math.cos(w.step*2)*Math.abs(stride);
    hip.position.set(.022*swing,h,0);
    body.rotation.set(-.082+1.30*b,.09*swing-.25*b,-.034*swing+.045*b);
    skull.rotation.set((w.nod??.33)*(1-b)-.79*b,-.13*swing+.28*b+(w.glance??0)*(1-b),.019);
    root.updateMatrixWorld();
    // Carry the actual selected cue. Rotate about the grip into the shot line.
    const grip=V(-.279,h-.096,.091+.119*swing);
    base.setFromUnitVectors(axis,V(-.055,-.985,-.135).applyQuaternion(root.quaternion).normalize());
    const transition=clamp((b-.08)/.83,0,1);
    q.copy(base).slerp(cue.quaternion,transition);
    const pivot=.90+.32*b;
    const shift=axis.clone().applyQuaternion(q).multiplyScalar(pivot);
    const aimHand=cue.position.clone().addScaledVector(axis.clone().applyQuaternion(cue.quaternion),pivot);
    const local=root.worldToLocal(aimHand);
    // For long reaches keep the arm within its span until the eye camera
    // takes over. The body never stretches across the table.
    local.z=clamp(local.z,-.23,.48);local.y=clamp(local.y,.78,1.12);
    grip.lerp(local,transition);
    point.copy(grip).applyMatrix4(root.matrixWorld);
    const gripAxis=root.worldToLocal(point.clone().add(shift)).sub(grip).normalize();
    cue.position.copy(point).sub(shift);cue.quaternion.copy(q);
    for(const {joint,shoulderCap,s,thigh,shin,arm,sleeve,cuff,foot,hand} of limbs){
      const phase=w.step+(s<0?pi:0);
      const lift=.079*Math.max(0,Math.cos(phase))*Math.abs(stride);
      const ankle=V(.147*s+.096*swing*s,.076+lift,.051*s+.14*b*s+.051*Math.sin(phase)*stride);
      foot.position.copy(ankle);foot.position.y-=.076;foot.rotation.y=s*(.18+.39*b)+.5*stride;
      const pelvis=V(.096*s,h-.036,0);
      const knee=pelvis.clone().lerp(ankle,.5);knee.z+=.072+lift*1.25+.038*b;
      thigh(pelvis,knee);shin(knee,ankle);
      const shoulder=root.worldToLocal(body.localToWorld(V(.202*s,.441,0)));
      shoulderCap.position.copy(shoulder);
      const wrist=s<0?grip:V(.268,h-.13,.039-.138*swing).lerp(V(-.094,.82,.823),b);
      // Two-bone solution in the plane of the elbow. Keep the right elbow
      // high on the backswing, and the bridge arm extended down the table.
      const axisArm=wrist.clone().sub(shoulder);
      const span=axisArm.length();axisArm.normalize();
      const pole=V(s*.42,.12+(s<0?1.32*b:-.39*b),-1.);
      pole.addScaledVector(axisArm,-pole.dot(axisArm)).normalize();
      const elbow=shoulder.clone().lerp(wrist,.505)
        .addScaledVector(pole,Math.sqrt(Math.max(.002,.337**2-(span*.5)**2)));
      joint.position.copy(elbow);
      hand.position.copy(wrist);
      if(s>0)hand.rotation.x=-1.1*b;
      else hand.quaternion.setFromUnitVectors(V(0,-1,0),gripAxis);
      const end=wrist.clone().add(V(0,.045,-b*.021));
      arm(shoulder,elbow);sleeve(elbow,end);cuff(elbow.clone().lerp(end,.80),end);
    }
  }};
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
