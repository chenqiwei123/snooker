import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {canvasMap} from './materials.js';
import {panels} from './optics.js';
import {assistant} from './staff.js';
import {name} from '../wx/brand.js';

const pi=Math.PI,half=pi/2;
const basic=opts=>new T.MeshBasicMaterial(opts);
const plane=new T.PlaneGeometry(1,1),cube=new T.BoxGeometry(1,1,1);
function face(parent,geo,mat,x,y,z,w=1,h=1,d=1){
  const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);
  return mesh;
}
function palette(w,h,paint){
  const map=canvasMap(w,h,paint);map.colorSpace=T.SRGBColorSpace;return map;
}
// One draw call per material and shape, including all the slats, upholstery
// and cue racks. Heights are given relative to the playing surface in metres.
function fixtures(group){
  const batches=new Map(),temp=new T.Object3D();
  function part(geometry,material,x,y,z,w,h,d,tint,tilt=0,turn=0,lean=0){
    let list=batches.get(geometry);
    if(!list)batches.set(geometry,list=new Map());
    let batch=list.get(material);
    if(!batch)list.set(material,batch=[]);
    temp.position.set(x,y,z);temp.rotation.set(tilt,turn,lean);temp.scale.set(w,h,d);temp.updateMatrix();
    batch.push([temp.matrix.clone(),new T.Color(tint)]);
  }
  return {part,finish(){
    for(const [geo,materials] of batches)for(const [mat,items] of materials){
      const mesh=new T.InstancedMesh(geo,mat,items.length);
      items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
      group.add(mesh);
    }
  }};
}
const skyShader=`
varying vec3 P;
void main(){
  vec3 r=normalize(P-cameraPosition);
  float h=max(0.,r.y);
  vec3 sky=mix(vec3(.99,.615,.39),vec3(.30,.41,.63),smoothstep(-.025,.115,h));
  sky=mix(sky,vec3(.045,.09,.19),smoothstep(.08,.37,h));
  float haze=sin(r.x*22.+r.z*12.+sin(r.y*80.))+sin(r.x*15.-r.y*180.);
  sky+=vec3(.13,.075,.04)*haze*exp(-abs(h-.08)*24.)*.3;
  gl_FragColor=linearToOutputTexel(sRGBTransferEOTF(vec4(sky,1.)));
}`;
const buildings=`
varying vec3 P;
varying vec3 N;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.21,83.37)))*4375.5);}
void main(){
  vec2 v=vec2((abs(N.x)>.5?P.z:P.x)*8.6,P.y*5.2);
  vec2 id=floor(v);vec2 cell=fract(v);
  float building=hash(floor(P.xz*abs(N.xz)*4.));
  float floorLight=hash(vec2(id.y,building));
  float k=hash(id+floor(vec2(P.x,P.z)*.25)),a=hash(id);
  vec3 wall=mix(vec3(.065,.095,.15),vec3(.213,.252,.32),smoothstep(16.,41.,length(P.xz)));
  wall*=.64+.3*abs(N.x)+.13*(1.-cell.y)+.12*building;
  // The glazed side of each tower picks up the warm horizon.
  wall+=vec3(.19,.083,.042)*exp(-.71*abs(P.y-.26))*building;
  vec2 s=abs(cell-.5);
  float mask=(1.-smoothstep(.24,.39,s.x))*(1.-smoothstep(.19,.36,s.y));
  vec3 glow=mix(vec3(.60,.83,1.),vec3(1.,.76,.43),smoothstep(.25,.6,.34*a+.48*floorLight+.18*building));
  float aa=smoothstep(.3,1.35,max(fwidth(v.x),fwidth(v.y)));
  float row=.65*floorLight+.35*building;
  float illumination=mix(mask*smoothstep(.78,.94,k+.2*row),.053+.073*row,aa);
  illumination*=.53+.47*row;
  wall+=glow*illumination*(.58+.2*a);
  wall=mix(wall,vec3(.53,.39,.42),.26*smoothstep(16.,43.,length(P.xz)));
  gl_FragColor=linearToOutputTexel(sRGBTransferEOTF(vec4(wall,1.)));
}`;
const river=`
varying vec3 P;
void main(){
  vec2 p=P.xz;
  float a=atan(p.y,p.x);
  float wave=sin(p.x*17.+p.y*88.)*.005+sin(length(p)*67.)*.009;
  float glint=pow(abs(sin((a+wave)*52.)),13.)*(.4+.6*sin(length(p)*112.));
  gl_FragColor=linearToOutputTexel(sRGBTransferEOTF(vec4(vec3(.08,.15,.214)+vec3(.96,.52,.22)*glint*.6,1.)));
}`;
function shader(fragmentShader,instances=false){
  const transform=instances?'modelMatrix*instanceMatrix':'modelMatrix';
  return new T.ShaderMaterial({vertexShader:`
    varying vec3 P;varying vec3 N;
    void main(){mat4 M=${transform};P=(M*vec4(position,1.)).xyz;
      N=normalize(mat3(M)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,fragmentShader,side:T.DoubleSide});
}
export function loft(parent){
  const root=new T.Group();root.name='江景球房';parent.add(root);
  const ceiling=new T.Group(),lamp=new T.Group();root.add(ceiling,lamp);
  let seed=493;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  face(root,new T.SphereGeometry(56,48,18),shader(skyShader),0,0,0);
  face(root,plane,shader(river),0,-1.19,0,110,110).rotation.x=-half;
  const city=fixtures(root),facade=shader(buildings,true),lit=basic({color:0xffffff});
  for(let i=0;i<148;i++){
    const a=i*2.39996,d=17+rnd()*24,x=d*Math.cos(a),z=d*Math.sin(a);
    const h=1.3+rnd()**2*5.4+(i%13?0:2.4),w=.75+rnd()*1.18;
    city.part(cube,facade,x,h/2-1.4,z,w,h,w*.9,0xffffff);
    if(i%4===0){
      city.part(cube,facade,x,h-1.18,z,w*.66,.44,w*.67,0xffffff);
      city.part(cube,lit,x,h-.95,z,w*.66,.045,w*.67,i%3?'#f79264':'#69c3fb');
      city.part(cube,lit,x,h-.56,z,.018,.78,.018,'#534555');
      city.part(cube,lit,x,h-.16,z,.044,.045,.044,'#fa5c53');
    }
  }
  city.finish();
  const shade=palette(128,128,(c,w,h)=>{
    const radial=c.createRadialGradient(64,64,0,64,64,63);
    for(const [r,a] of [[0,1],[.23,.77],[.62,.19],[1,0]])radial.addColorStop(r,'rgba(255,255,255,'+a+')');
    c.fillStyle=radial;c.fillRect(0,0,w,h);
  });
  const shadow=basic({map:shade,color:'#08070a',transparent:true,opacity:.88,depthWrite:false});
  const bloom=basic({map:shade,color:'#ffa250',transparent:true,opacity:.54,blending:T.AdditiveBlending,depthWrite:false});
  const soft=new T.MeshStandardMaterial({roughness:.85});
  // Each wall bay uses the same coordinates before the four rotations.
  // Bake the small pools of warm light into the instanced furnishings.
  soft.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 bayPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n bayPoint=(instanceMatrix*vec4(position,1.)).xyz; if(abs(modelMatrix[0].x)>.5)bayPoint.x=-bayPoint.x;');
    shader.fragmentShader='varying vec3 bayPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 delta=bayPoint-vec3(.56,.315,-5.39);
      vec3 sconce=vec3(abs(bayPoint.x)-5.17,(bayPoint.y-.69)*.56,bayPoint.z+6.03);
      float spill=.44/(.24+dot(delta,delta))+.38/(.09+dot(sconce,sconce)*2.7);
      float contact=smoothstep(-.78,-.11,bayPoint.y);
      outgoingLight*=mix(.34,.82,contact);
      outgoingLight+=diffuseColor.rgb*(vec3(1.,.60,.27)*spill+vec3(.014,.057,.12)*contact);
      #include <opaque_fragment>
    `);
  };
  const trim=new T.MeshStandardMaterial({roughness:.33,metalness:.32});
  const rounded=new RoundedBoxGeometry(1,1,1,2,.115),shaft=new T.CylinderGeometry(.58,1,1,12);
  const cylinder=new T.CylinderGeometry(1,1,1,24),leaf=new T.SphereGeometry(1,9,6);
  const sign=palette(1024,256,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle';c.shadowColor='#e4993a';c.shadowBlur=13;
    c.fillStyle='#ffdc94';c.font='bold 114px sans-serif';c.fillText(name,w/2,101);
    c.fillStyle='#d9a060';c.font='30px sans-serif';c.fillText('B I L L I A R D S    /    0 8',w/2,209);
  });
  const badge=basic({map:sign,transparent:true});
  const wallGroups=[],staff=[];
  for(let side=0;side<4;side++){
    const bay=new T.Group();root.add(bay);wallGroups.push(bay);bay.rotation.y=side*half;
    const {part,finish}=fixtures(bay);
    const box=(x,y,z,w,h,d,tint,mat=soft)=>part(cube,mat,x,y,z,w,h,d,tint);
    const brass='#b37e42',iron='#171c22',wood='#482819';
    const base=-.81,R=-6.6;
    const feet=(x,z,w,d)=>{face(bay,plane,shadow,x,-.777,z,w,d).rotation.x=-half;};
    const glow=(x,y,z,w,h)=>face(bay,plane,bloom,x,y,z,w,h);
    box(0,-.66,R,13.3,.42,.24,iron);
    box(0,-.435,R+.057,13.32,.043,.28,wood);
    box(0,-.403,R+.03,13.32,.013,.22,brass,trim);
    box(0,2.61,R,13.32,.72,.34,iron);
    box(0,2.23,R+.13,13.25,.026,.066,'#ffcc8c',lit);
    for(let j=-5;j<=5;j++){
      const x=j*1.19;
      box(x,.93,R,.054,2.74,.135,iron,trim);
      box(x+.023,.93,R+.07,.006,2.74,.013,'#998566',trim);
    }
    box(0,1.66,R,13.32,.048,.13,iron);
    for(const slot of [-4.68,4.68,...(side===2?[0]:[])]){
      const width=slot===0?3.18:1.73;
      box(slot,1,R+.21,width,3.68,.35,'#20110f');
      for(let j=0;j<width/.078;j++)box(slot-width/2+.038+.078*j,1,R+.39,.049,3.6,.07,
        j%3?'#563426':'#40251c');
      if(!slot){
        box(0,.75,R+.47,2.82,.9,.13,'#101918');
        for(const s of [-1,1])box(0,.75+s*.45,R+.545,2.83,.022,.018,brass,trim);
        face(bay,plane,badge,0,.75,R+.555,2.66,.69);continue;
      }
      const signX=slot+Math.sign(slot)*.49;
      glow(signX,.69,R+.46,.91,2.76);
      box(signX,.69,R+.5,.14,1.04,.06,iron);
      box(signX,.69,R+.57,.062,.81,.062,'#ffe1a1',lit);
      glow(signX,.69,R+.62,.35,1.44);
      const rack=slot-Math.sign(slot)*.24;
      box(rack,.18,R+.49,.768,1.72,.108,'#181213');
      for(let i=0;i<6;i++){
        const x=rack+(i-2.5)*.106;
        part(shaft,soft,x,.278,R+.6,.0105,1.156,.0105,i%3?'#eac088':'#e7d6ad');
        part(cylinder,trim,x,-.424,R+.6,.016,.38,.016,i%2?'#6e2e1e':'#1a1715');
        box(x,-.34,R+.6,.032,.023,.034,brass);
      }
      for(const y of [-.6,.59])box(rack,y,R+.635,.825,.065,.102,wood);
    }
    // One wall is a recessed drinks counter. Keep the walking apron
    // clear and batch the ribbing, illuminated shelves and glassware.
    if(side===3){
      box(0,.46,-6.28,5.86,2.66,.25,'#231b1c');
      box(0,.55,-6.13,5.6,2.37,.043,'#122627');
      for(const y of [.24,.69,1.14,1.59]){
        box(0,y,-5.96,5.7,.045,.4,wood);
        box(0,y-.028,-5.8,5.6,.016,.025,'#ffba68',lit);
      }
      for(const x of [-2.85,-.94,.94,2.85])box(x,.911,-5.92,.036,1.42,.42,brass,trim);
      for(const y of [.26,.71,1.16])for(let j=-14;j<=14;j++){
        if(j%5===0)continue;
        const x=j*.183,alt=(j+17)%4,h=.145+(j+17)%3*.033;
        const glass=['#255d56','#8c371f','#cca553','#3d4338'][alt];
        part(cylinder,trim,x,y+h/2,-5.89,.049,h,.049,glass);
        part(shaft,trim,x,y+h+.021,-5.89,.05,.05,.05,glass);
        part(cylinder,trim,x,y+h+.08,-5.89,.021,.09,.021,glass);
        part(cylinder,trim,x,y+h+.13,-5.89,.022,.024,.022,brass);
        part(cylinder,soft,x,y+h*.56,-5.89,.05,.066,.05,alt===1?'#292421':'#dfcaa0');
      }
      feet(0,-4.56,7.4,1.86);
      box(0,-.28,-4.56,5.92,1.04,.68,'#172628');
      for(let j=-40;j<=40;j++)box(j*.072,-.29,-4.205,.04,.88,.047,j%3?'#583120':'#73432d');
      box(0,.249,-4.56,6.09,.091,.91,'#101e24',trim);
      box(0,.173,-4.115,6.02,.021,.024,'#ffbb68',lit);
      box(0,-.695,-4.14,5.91,.055,.046,brass,trim);
      for(const x of [-2.31,-1.23,1.23,2.31]){
        feet(x,-3.67,.82,.81);
        part(cylinder,trim,x,-.75,-3.67,.213,.044,.213,iron);
        part(cylinder,trim,x,-.418,-3.67,.044,.635,.044,brass);
        part(cylinder,trim,x,-.5,-3.67,.136,.022,.136,brass);
        part(cylinder,trim,x,-.087,-3.67,.218,.028,.218,brass);
        part(cylinder,soft,x,-.025,-3.67,.224,.106,.224,'#284544');
        part(rounded,soft,x,.102,-3.85,.41,.24,.082,'#2a4341',-.15);
      }
      for(const x of [-1.97,0,1.97]){
        part(cylinder,trim,x,2.16,-4.53,.009,1.21,.009,iron);
        part(shaft,trim,x,1.49,-4.53,.18,.205,.18,brass);
        part(cylinder,lit,x,1.378,-4.53,.165,.012,.165,'#ffdda2');
        glow(x,1.36,-4.42,1.05,.85);
        for(const off of [-.096,.096])part(cylinder,soft,x+off,.369,-4.43,.046,.148,.046,'#ffe2b8');
      }
    }
    if(side!==2){
      const role=side===3?2:side;
      const x=[2.47,-2.53,.79][role],z=[-3.84,-3.93,-5.18][role];
      feet(x,z,.96,.68);
      staff.push([assistant(bay,role,x,z,[-.58,.48,-.21][role]),side*half]);
    }
    // Full-depth lounge seating with individual backrests, cushions and piping.
    if(side!==3)for(const x of [-2.05,2.05]){
      const z=R+.99;
      feet(x,z,4.4,1.92);
      box(x,base+.13,z,2.31,.22,.765,'#130e11');
      box(x,base+.227,z+.035,2.36,.028,.76,brass,trim);
      const fabric=side%2?'#532a21':'#25413d';
      for(let i=-1;i<=1;i++){
        const u=x+i*.676;
        part(rounded,soft,u,base+.325,z+.09,.67,.198,.735,fabric);
        part(rounded,soft,u,base+.633,z-.263,.668,.61,.225,fabric,-.16);
        for(let j=-1;j<=1;j++)part(leaf,trim,u+j*.17,base+.684,z-.154,.013,.012,.007,'#131a19');
        box(u,base+.344,z+.458,.622,.007,.005,'#976b50');
      }
      for(const s of [-1,1]){
        part(rounded,soft,x+s*1.106,base+.437,z,.19,.505,.85,fabric);
        part(rounded,soft,x+s*.766,base+.62,z+.016,.408,.394,.148,s>0?'#9f6741':'#a89875',-.38,0,s*-.22);
      }
      const desk=x*.8,Z=z+1.12;
      feet(desk,Z,1.74,1.33);
      part(cylinder,trim,desk,base+.30,Z,.497,.055,.497,wood);
      part(cylinder,trim,desk,base+.266,Z,.492,.012,.492,brass);
      part(cylinder,trim,desk,base+.15,Z,.049,.30,.049,iron);
      part(cylinder,trim,desk,base+.041,Z,.25,.038,.25,iron);
      for(let i=0;i<2;i++)part(cylinder,soft,desk+i*.143-.1,base+.402,Z,.04,.148,.04,'#cabda7');
    }
    for(const x of [-3.56,3.56]){
      const z=-5.32;
      feet(x,z,1.52,1.35);
      part(cylinder,trim,x,-.506,z,.23,.53,.23,'#29282c');
      part(cylinder,trim,x,-.265,z,.238,.026,.238,brass);
      for(let j=0;j<24;j++){
        const a=rnd()*pi*2,d=.10+rnd()*.29,v=.22+.71*rnd(),y=-.29+v*.54;
        part(leaf,soft,x+Math.cos(a)*d*.54,y,z+Math.sin(a)*d*.54,.057,v*.63,.028,
          ['#315438','#1d482e','#526534'][j%3],Math.sin(a)*d*1.6,0,-Math.cos(a)*d*1.6);
      }
    }
    // Offset the table lamp to keep the central aiming line free of glare.
    if(side!==3){
    const z=-5.39,lx=side%2?.56:-.56;
    feet(lx,z,.89,.87);
    part(cylinder,trim,lx,-.48,z,.16,.64,.16,'#252326');
    part(cylinder,trim,lx,-.14,z,.39,.046,.39,wood);
    part(cylinder,trim,lx,.039,z,.023,.36,.023,brass);
    part(shaft,lit,lx,.315,z,.18,.229,.18,'#ffd795');
    glow(lx,.31,z+.19,1.24,1.2);
    glow(lx,-.074,z+.25,.89,.37);
    }
    finish();
  }
  face(ceiling,cube,soft,0,2.912,0,13.7,.12,13.7).material=new T.MeshLambertMaterial({color:'#1e1d21'});
  const overhead=fixtures(ceiling);
  for(let i=-8;i<=8;i++)overhead.part(cube,trim,0,2.75,i*.79,13.26,.14,.11,'#352b26');
  overhead.finish();
  const light=fixtures(lamp);
  light.part(cube,trim,0,1.39,0,2.38,.115,.885,'#1e2224');
  light.part(cube,trim,0,1.339,0,2.41,.018,.902,'#dbab61');
  for(let i=-1.5;i<=1.5;i++)for(const side of [-1,1]){
    light.part(cube,lit,i*panels.spacing,panels.y+.011,side*panels.across,panels.width,.022,panels.depth,'#fff8e4');
    if(Math.abs(i)===1.5)light.part(cylinder,trim,i*panels.spacing,2.14,side*.29,.008,1.48,.008,'#17181b');
  }
  light.finish();
  const bar=root.getObjectByName('吧台服务员');
  return {root,lamp,bar,update(camera,bed,cue={x:0,z:0},now,beat,visit){
    const eye=camera.position;
    for(const [pose,angle] of staff)pose(eye,cue,angle,now,beat,visit);
    ceiling.visible=eye.y<2.72;lamp.visible=eye.y<1.27;
    // Keep the camera clear of any geometry behind the rail when zooming or orbiting.
    wallGroups.forEach((group,i)=>{
      const a=i*half;
      group.visible=(i===3&&visit?.bar)||eye.y<2.7&&-eye.x*Math.sin(a)-eye.z*Math.cos(a)<3.75;
      group.position.y=bed.mode==='snooker'?-.042:0;
    });
  }};
}
