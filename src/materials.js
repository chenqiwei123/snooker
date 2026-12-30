import {opticalState,environment,reflections} from './optics.js';
import * as T from 'three';

export function canvasMap(w,h,paint){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'),w,h);
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=8;
  return map;
}

function grain(){
  const N=512, a=new Uint8Array(N*N*4);
  let seed=872;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<a.length;i+=4){
    a[i]=random()*256;
    a[i+1]=random()*256;
    a[i+2]=random()*256;
    a[i+3]=255;
  }
  const map=new T.DataTexture(a,N,N);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

const vertexShader=`
varying vec3 local, pos, norm;
varying vec2 tex;
void main(){
  local=position;
  vec4 p=modelMatrix*vec4(position,1.);
  pos=p.xyz;
  norm=normalize(mat3(modelMatrix)*normal);
  tex=uv;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
const header=`
varying vec3 pos, norm, local;
varying vec2 tex;
uniform vec2 table;
uniform float hole, baulk, pool, loftMode;
uniform vec3 cloth;
uniform sampler2D grain;
float sq(float x){return x*x;}
float sat(float t){return clamp(t,0.,1.);}
float noise(vec2 st){return texture2D(grain,st/512.).r-.5;}
float dust(){return texture2D(grain,gl_FragCoord.xy/512.).b-.5;}
float wood(vec2 uv){
  float ripple=noise(uv*vec2(1.6,18.))*.04+noise(uv*vec2(8.,30.))*.006;
  uv.y+=ripple+sin(uv.x*11.+uv.y*23.)*.004;
  float g=noise(uv*vec2(5.,440.))*.27+noise(uv*vec2(30.,850.))*.18;
  g+=noise(uv*vec2(8.,96.))*.23+noise(uv*vec2(2.,16.))*.32;
  return 1.+g+sin(uv.y*1120.)*.04;
}
float roomLight(vec3 p){
  vec2 uv=p.xz/table;
  return .74+.21*exp(-sq(uv.x)*2.-sq(uv.y)*.8)+.11*exp(-sq(abs(uv.x)-.64)*12.-sq(uv.y));
}
`;

const felt=`
void main(){
  vec2 p=pos.xz, q=abs(p), gap=table-q;
  float pocket=min(length(gap+.020),length(vec2(p.x,gap.y+.047)));
  if(pocket<hole) discard;
  if(min(gap.x,gap.y)<-.069)discard;
  vec2 uv=p/table;
  vec2 rail=vec2(gap.x+.045*(1.-smoothstep(.04,.1,gap.y)),
                 gap.y+.042*(1.-smoothstep(.038,.09,min(gap.x,q.x))));
  float edge=min(rail.x,rail.y);
  float ao=1.-.35*exp(-max(0.,edge)*60.)-.105*exp(-max(0.,edge)*13.);
  ao*=.49+.51*smoothstep(hole,hole+.04,pocket);
  vec2 stitch=vec2(p.x+p.y*.57,p.y-p.x*.31)*1550.;
  float threads=(1.-smoothstep(.35,1.15,length(fwidth(stitch))))*sin(6.283*stitch.x)*sin(6.283*stitch.y);
  float n=noise(p*870.)*.082+dust()*.024+noise(p*195.)*.026+noise(p*8.)*.019+threads*.034;
  n+=.023*noise(p*vec2(52.,1470.))+.018*noise(p*vec2(300.,210.));
  float light=roomLight(pos)*1.102+.024*sin(uv.x*8.3+.7)-.125*dot(uv,uv);
  float nap=pow(1.-max(0.,normalize(cameraPosition-pos).y),3.);
  light+=.066*nap*(1.-.38*uv.x*uv.x)-.032*uv.y;
  vec3 col=cloth*(light+n)+vec3(n*.38)+vec3(.035,.02,.019)*light*light;
  // Side light from the windows, with a warmer pool under the overhead lamp.
  col+=loftMode*(vec3(.029,.016,.002)*exp(-dot(uv,uv)*1.5)
    +vec3(.004,.023,.038)*(.75+.4*uv.y-.35*uv.x));
  col+=vec3(.024,.028,.026)*nap*light*light;
  float width=max(fwidth(p.x),fwidth(p.y))*.65;
  float l=abs(p.x-baulk);
  float line=1.-smoothstep(.0009-width,.0009+width,l);
  if(pool<.5){
    float d=length(vec2(p.x-baulk,p.y));
    float D=1.-smoothstep(.001-width,.001+width,abs(d-.292));
    if(p.x<baulk) line=max(line,D);
    float spot=min(length(vec2(p.x-table.x*.5,p.y)), min(length(p),length(vec2(p.x-table.x+.324,p.y))));
    spot=min(spot,length(vec2(p.x-baulk,q.y-.292)));
    line=max(line,1.-smoothstep(.005,.005+width,spot));
  }else{
    float spot=length(vec2(p.x-table.x*.5,p.y));
    line=max(line,1.-smoothstep(.006,.006+width,spot));
  }
  col=mix(col,vec3(.93,.98,.88),line*.79);
  gl_FragColor=vec4(col*ao,1.);
}`;

const floor=`
void main(){
  vec2 uv=pos.xz;
  vec2 p=uv*mat2(.819,.574,-.574,.819);
  float board=.19;
  float k=floor(p.y/board);
  p.x+=fract(sin(k*54.31)*3953.52)*2.3;
  vec2 size=vec2(1.45,board),id=floor(p/size);
  vec2 d=abs(fract(p/size)-.5);
  vec2 seam=(.5-d)*size;
  float m=min(seam.x,seam.y);
  float v=wood(p+id*vec2(2.3,6.8));
  float light=(.89+.21*noise(id+.5)+.12*sin(id.x+id.y*4.))*v;
  light*=.67+.33*smoothstep(0.,.0027,m);
  light+=.085*exp(-sq((m-.0028)/.0016));
  vec2 a=abs(uv);
  vec2 c=max(vec2(0.),a-table+vec2(.09,.048));
  float shadow=.115+.885*smoothstep(.01,.65,length(c));
  vec2 chair=vec2(min(abs(a.x-table.x+.124),abs(a.x-table.x*.32)),a.y-table.y+.116);
  shadow*=1.-.91*exp(-dot(chair,chair)*12.);
  float rim=.42*exp(-sq((a.x-table.x-.48)*1.5)-sq((a.y-.19)*.9));
  rim+=.31*exp(-sq((a.y-table.y-.5)*1.9)-sq(uv.x*.59));
  float vign=exp(-.115*dot(uv,uv));
  vec3 col=vec3(.245,.206,.176)*light*shadow*(.24+vign*.65+rim);
  float wash=smoothstep(.9,4.3,max(a.x,a.y))*(.64+.36*light);
  float panel=smoothstep(.015,.22,abs(fract((uv.y+uv.x)*.84)-.5));
  col+=loftMode*shadow*(vec3(.077,.051,.032)*light+wash*vec3(.08,.13,.18)*(.58+.42*panel));
  vec2 bay=vec2(min(a.x,a.y),max(a.x,a.y));
  float lampPool=exp(-dot(bay-vec2(.56,5.39),bay-vec2(.56,5.39))*.96);
  float edgeLights=exp(-sq((bay.x-5.12)*1.34)-sq((bay.y-5.68)*1.39));
  col+=loftMode*vec3(.25,.158,.073)*(lampPool+.61*edgeLights)*light;
  col+=vec3(.022,.024,.028)+vec3(.013*dust());
  gl_FragColor=linearToOutputTexel(sRGBTransferEOTF(vec4(col,1.)));
}`;
const rubber=`
void main(){
  vec3 N=normalize(norm);
  float h=smoothstep(.018,.042,pos.y);
  float n=noise(pos.xz*460.)*.05+dust()*.04;
  vec3 col=cloth*(.38+.58*max(0.,N.y)+n)+n*.28;
  col*=roomLight(pos)*(.72+.31*h);
  col+=vec3(.12,.18,.135)*smoothstep(.034,.04,pos.y)*(1.-abs(N.y))+.015;
  gl_FragColor=vec4(col,1.);
}`;

const timber=`${environment}
uniform vec3 stain;
uniform float axis;
void main(){
  vec3 v=normalize(cameraPosition-pos);
  vec3 N=normalize(norm);
  vec3 r=reflect(-v,N);
  vec2 p=axis<.5?pos.xz:pos.zx;
  float g=wood(p+vec2(axis,pos.y*1.47));
  if(stain.r>.88)g=mix(1.,g,.28);
  float h=smoothstep(-.34,.02,pos.y);
  float a=roomLight(pos)*(.27+.64*h)*(.75+.36*N.y+.1*N.z+.09*N.x);
  vec3 diffuse=stain*pow(g,1.55)*a;
  float spec=pow(1.-sat(dot(v,N)),4.);
  vec3 refl=vec3(.042,.039,.038)*(.4+.6*h);
  float band=exp(-sq((p.x+.94)/.47))+.8*exp(-sq((p.x-.74)/.67));
  refl+=vec3(.13,.113,.10)*(.22+band)*max(0.,r.y);
  vec3 lpos=pos+r*max(.1,(1.33-pos.y)/max(.07,r.y));
  float lamp=exp(-sq(lpos.z*1.9)-sq(lpos.x*.59))*smoothstep(.05,.55,r.y);
  refl+=lamp*vec3(.37,.34,.32);
  refl+=vec3(.8,.74,.63)*spec*.72;
  refl+=vec3(.35,.28,.22)*exp(-sq((r.y-.32)*11.))*h;
  vec3 reflected=roomRay(pos,r,3.1);
  float glaze=(.16+.28*spec)*smoothstep(-.32,-.04,pos.y);
  vec3 varnish=diffuse+refl*(.24+.24*h)+dust()*.011;
  varnish+=glaze*sqrt(reflected);
  gl_FragColor=vec4(varnish,1.);
}`;
const brass=`${environment}
uniform vec3 tint;
void main(){
  vec3 v=normalize(cameraPosition-pos), N=normalize(norm);
  vec3 R=reflect(-v,N);
  float fres=pow(1.-sat(dot(v,N)),3.);
  float sparkle=.06*noise(pos.xz*vec2(180.,1200.))+.07*dust();
  float shine=.27+.33*smoothstep(-.18,.92,R.y)+.21*N.y;
  shine+=.16*cos(pos.x*19.+pos.z*16.+N.x*3.);
  shine+=.21*exp(-sq((R.z+.66)*9.))+.38*exp(-sq((R.y-.23)*13.));
  shine+=.32*exp(-sq((R.x-.29)*12.));
  shine+=.072*sin((pos.x*.55+pos.z)*61.);
  vec3 col=tint*(shine+sparkle)*(.58+.42*smoothstep(-.25,.04,pos.y));
  col+=vec3(.44,.39,.28)*(fres+max(0.,shine-.94));
  col=col*.83+tint*sqrt(roomRay(pos,R,2.6))*.57;
  gl_FragColor=vec4(col,1.);
}`;

const resin=`
uniform vec3 tint;
uniform sampler2D nums;
uniform float num;
${reflections}
void main(){
  vec3 n=normalize(norm),v=normalize(cameraPosition-pos);
  vec3 l=normalize(local);
  float footprint=max(length(dFdx(n)),length(dFdy(n)));
  float facing=sat(dot(n,v));
  vec3 base=enamel(tint,ballSlot==0?-cueMarks:num,l,max(.005,footprint*.62),log2(max(.5,footprint*263.)));
  // Fine surface wear rotates with the sphere, while the light stays fixed.
  vec3 polish=texture2D(grain,(l.xy*181.+l.z*119.)/512.).rgb-.5;
  vec3 r=reflect(-v,normalize(n+polish*.0032));
  float lod=clamp(log2(max(1.,roomSize*.49*footprint)),.25,5.4);
  vec3 rig=lightRig(pos,r,.008);
  float occlusion;
  vec3 nearby;
  vec3 env=reflectedScene(pos,r,n,footprint,lod,rig,occlusion,nearby);

  // Integrate the eight panels as area lights and include the blue/green
  // bounce from the local cloth. A narrower occlusion band seats the ball.
  float key=0.,weights=0.;
  for(int i=0;i<4;i++)for(int j=0;j<2;j++){
    vec3 emitter=vec3((float(i)-1.5)*pitch.x,panelY,(float(j)*2.-1.)*pitch.y);
    vec3 w=emitter-pos;
    float weight=1./dot(w,w);
    key+=weight*max(0.,(dot(n,normalize(w))+.14)/1.14);
    weights+=weight;
  }
  key/=weights;
  float heel=smoothstep(-1.,-.42,n.y);
  vec3 felt=cloth*cloth;
  vec3 surface=sRGBTransferEOTF(vec4(base,1.)).rgb;
  vec3 soft=vec3(.124,.137,.155)+vec3(.81,.786,.73)*key;
  soft+=vec3(.14,.15,.17)*(.5+.5*n.y);
  soft+=loftMode*vec3(.035,.049,.072)*(.48-.42*n.z);
  float low=1.-smoothstep(-.7,.12,n.y);
  soft+=low*felt*.54;
  float rim=min(table.x-abs(pos.x),table.y-abs(pos.z));
  soft*=.74+.26*smoothstep(.0,.1,rim);
  vec3 diffuse=(surface*(soft+nearby)+felt*low*.024+nearby*.14)*occlusion;
  diffuse*=.09+.91*heel;
  // Uncoated phenolic resin. Schlick reflectance, with a gentle
  // highlight shoulder instead of a white sprite or painted glints.
  float fres=.048+.952*pow(1.-facing,5.);
  vec3 colour=diffuse*(1.-fres)+env*fres*(.12+.88*heel);
  colour+=rig.y*vec3(.011,.010,.009)*occlusion;
  colour+=polish.r*.0026;
  colour=max(vec3(.0001),colour);
  vec3 bright=max(colour-.69,vec3(0.));
  colour=min(colour,vec3(.69))+.31*(1.-exp(-bright/.31));
  gl_FragColor=sRGBTransferOETF(vec4(colour,1.));
}`;

const cueFinish=`${environment}
uniform vec3 stain;
uniform float weave;
void main(){
  // Cylinder local Y follows its length. The grain moves through the bridge
  // with the shaft, while the strip reflection remains under the ceiling lamp.
  vec3 v=normalize(cameraPosition-pos),n=normalize(norm),R=reflect(-v,n);
  float a=local.y;
  float t=local.x*1000.+local.z*330.;
  float bend=.26*sin(a*17.+t*.41)+.26*noise(vec2(a*12.,t*.8));
  float fibre=noise(vec2(a*34.,(t+bend)*5.7));
  float vein=noise(vec2(a*7.,(t+bend)*1.6));
  float grain=.91+fibre*.27+vein*.18+.058*sin(4.6*t+bend*3.+a*21.);
  grain+=noise(vec2(a*62.,(t+bend)*14.))*.14+noise(vec2(a*287.,t*3.))*.065;
  if(weave<.5){
    float arch=t*.43-.6*cos(a*12.)+a*5.7;
    grain-=.20*pow(max(0.,cos(6.28*arch)),9.);
  }else if(weave>1.5){
    vec2 f=vec2(a*900.+t*1.8,a*900.-t*1.8);
    float fade=1.-smoothstep(.16,.9,fwidth(f.x));
    grain=1.+.22*fibre+fade*.27*sin(3.14*f.x)*sin(3.14*f.y);
  }
  vec3 col=stain*grain*(.63+.30*n.y-.12*n.x+.04*n.z);
  float ridge=pow(sat(R.y),10.);
  float sheen=pow(sat(dot(n,normalize(vec3(-.18,1.,-.4)))),36.);
  float band=exp(-sq((R.y-.77)*12.));
  col+=vec3(1.,.96,.89)*(.056*ridge+.047*band+.067*sheen)*(1.+.17*fibre);
  col+=vec3(.13,.15,.16)*pow(1.-sat(dot(v,n)),7.);
  col+=cloth*.14*max(0.,-n.y);
  col+=sqrt(roomRay(pos,R,3.6))*(.066+.16*pow(1.-sat(dot(v,n)),3.));
  col*=.72+.28*smoothstep(.0,.72,abs(dot(n,v)));
  gl_FragColor=vec4(col,1.);
}`;

let sharedGrain;
export function materials(bed) {
  const pool=bed.mode==='eight', {L,W}=bed;
  const texture=sharedGrain??=grain();
  // Snooker balls have no number badges.
  const nums=pool?canvasMap(1024,1024,(ctx,w,h)=>{
    ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='white';ctx.textBaseline='middle';ctx.textAlign='center';
    for(let i=0;i<15;i++){
      ctx.font='bold '+(i<9?176:148)+'px Arial';
      const x=i%4*256+128,y=(3-Math.floor(i/4))*256+135;
      ctx.fillText(i+1,x,y);
      if(i===5||i===8)ctx.fillRect(x-31,y+63,62,8);
    }
  }):null;
  const rgb=c=>new T.Color(c).convertLinearToSRGB();
  const loftMode={value:0},optics=opticalState();
  const common={
    grain:texture,table:new T.Vector2(L,W),hole:bed.hole,baulk:bed.baulk-L,
    pool:+pool, cloth:rgb(pool?'#107b9e':'#087b4a')
  };
  function shader(fragment,values={}){
    const uniforms=Object.fromEntries(Object.entries({...common,...values}).map(([n,value])=>[n,{value}]));
    Object.assign(uniforms,optics,{loftMode});
    return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:header+fragment,side:T.DoubleSide});
  }
  const wood=(axis,color)=>shader(timber,{stain:rgb(color),axis});
  const golden=color=>shader(brass,{tint:rgb(color)});
  const stain=pool?'#382826':'#682c18';
  return {
    optics,loftMode,floor:shader(floor),felt:shader(felt),rubber:shader(rubber),
    wood:[wood(0,stain),wood(1,stain)],dark:wood(0,'#311811'),
    shaft:(color,weave)=>shader(cueFinish,{stain:rgb(color),weave}),
    ebony:wood(0,'#231414'),
    brass:golden(pool?'#d2c2a2':'#e8b970'),bronze:golden('#a27039'),
    ball:({tint,id},ballSlot)=>shader(resin,{tint:rgb(tint),num:id,nums,ballSlot})
  };
}
