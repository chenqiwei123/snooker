import * as T from 'three';

// Landmarks are in millimetres in the two source meshes' rest spaces.
// Deform before skinning, so the same expression follows a camera turn,
// a mirrored stance or a change in neck pitch without world-space drift.
const vertex=`
  vec3 p=position*1000.;
  #ifdef BAR_FACE
    vec2 f=p.xy-vec2(-125.,1505.);
    f=mat2(.991,-.133,.133,.991)*f;
    float front=smoothstep(73.,101.,p.z);
    float spacing=29.;
    float lip=-63.;
  #else
    vec2 f=p.xy-vec2(0.,1669.);
    float front=smoothstep(71.,96.,p.z)*(1.-smoothstep(25.,29.,f.y));
    float spacing=30.;
    float lip=-71.;
  #endif
  front*=smoothstep(-135.,-96.,f.y)*(1.-smoothstep(55.,78.,abs(f.x)));
  vFeatures=vec4(f,front,eyePart);
  if(front>0.){
    float side=f.x<0.?-1.:1.;
    float x=abs(f.x);
    float dx=x-spacing;
    float closeLid=mix(mood.x,1.,attention.z);
    float wish=mood.y-.62*attention.w;
    float brow=exp(-sqFeature(dx/21.)-sqFeature((f.y-16.)/8.));
    float cheek=exp(-sqFeature((x-34.)/19.)-sqFeature((f.y+30.)/21.));
    float lipY=f.y-lip;
    float corner=exp(-sqFeature((x-22.)/14.)-sqFeature(lipY/12.));
    float lower=1.-smoothstep(-6.,2.,lipY);
    float lips=1.-smoothstep(14.,36.,x);
    vec3 shift=vec3(side*(corner*wish*2.65+cheek*mood.y*.74),
      corner*wish*4.7+cheek*mood.y*2.4+brow*mood.z*(2.8+.48*side),
      cheek*mood.y*1.1-corner*wish*.7);
    shift.y-=mood.w*lower*(1.-smoothstep(25.,61.,x))*3.3;
    shift.z-=mood.w*lower*lips*1.05;
    #ifndef BAR_FACE
      if(eyePart>.5){
        vec3 center=vec3(30.*side,1673.,90.);
        vec3 e=p-center;
        vec2 a=attention.xy*vec2(.22,.19)+vec2(-side*.023,-.18);
        e.xz=mat2(cos(a.x),-sin(a.x),sin(a.x),cos(a.x))*e.xz;
        e.yz=mat2(cos(a.y),-sin(a.y),sin(a.y),cos(a.y))*e.yz;
        shift=e+center-p;
        shift.z-=closeLid*3.95;
      }else{
        float cover=(1.-smoothstep(11.8,17.,abs(dx)))*(1.-smoothstep(5.,12.,abs(f.y)));
        shift.y+=(-1.1+.010*dx*dx-f.y)*1.045*cover*closeLid;
        shift.z+=1.95*cover*closeLid;
      }
    #endif
    transformed+=shift*front*.001;
  }
`;

// The scanned bartender has no separate eyeballs. Shade the cornea,
// lid margins and iris on her curved eye sockets. Antialias and fade the
// fine features at a distance so they don't sparkle across the table.
const fragment=`
  vec2 f=vFeatures.xy;
  float face=vFeatures.z;
  float ax=abs(f.x);
  float aa=max(.24,fwidth(f.y)*.65);
  float detail=1.-smoothstep(1.3,5.,aa);
  if(face>0.){
    float socket=exp(-sqFeature((ax-29.)/18.)-sqFeature(f.y/13.));
    diffuseColor.rgb*=1.+face*vec3(.09,.081,.074)*(1.+1.7*socket);
    #ifdef BAR_FACE
      float lip=f.y+63.;
      vec2 eye=vec2(ax-29.,f.y);
      float side=f.x<0.?-1.:1.;
      float strength=detail*face;
      if(abs(eye.x)<21.&&abs(eye.y)<18.){
        float u=eye.x/13.6;
        float arc=max(0.,1.-u*u);
        float openEye=(1.-mood.x)*(1.-attention.z);
        float base=eye.x*.066-1.1;
        float top=base+arc*(7.25*openEye-1.);
        float bottom=base-arc*(2.5*openEye+1.);
        vec2 rel=eye-vec2(side*attention.x*3.9-.75,attention.y*3.2+.48);
        float radius=length(rel);
        vec3 sclera=vec3(.53,.46,.40)*(.53+.43*arc)*(.6+.4*smoothstep(.0,4.,top-eye.y));
        vec3 iris=mix(vec3(.034,.017,.012),vec3(.155,.079,.032),(1.-smoothstep(-4.,3.,rel.y)));
        iris*=.53+.47*(1.-smoothstep(3.8,5.15,radius));
        iris=mix(vec3(.005,.003,.004),iris,smoothstep(1.7,2.55,radius));
        vec3 vitreous=mix(iris,sclera,smoothstep(4.85-aa,5.1+aa,radius));
        float glint=length(rel-vec2(-1.38*side,1.84));
        vitreous+=vec3(.74,.68,.57)*(1.-smoothstep(.27,.95+aa,glint));
        float lid=smoothstep(bottom-aa,bottom+aa,eye.y)*(1.-smoothstep(top-aa,top+aa,eye.y))*openEye;
        diffuseColor.rgb=mix(diffuseColor.rgb,vitreous,strength*lid*min(1.,arc*9.));
        float lash=1.-smoothstep(.23,.79+aa,abs(eye.y-top));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.013,.01),strength*lash*smoothstep(0.,.27,arc)*.91);
        float arch=14.6-4.4*sqFeature((eye.x-5.)/16.);
        float brow=(1.-smoothstep(.3,2.45+aa,abs(eye.y-arch)))*(1.-smoothstep(11.,21.,abs(eye.x)));
        diffuseColor.rgb*=1.-.46*brow*strength;
      }
    #else
      float lip=f.y+71.;
      if(mood.x>.45&&vFeatures.w<.5){
        float lidLine=f.y+1.45;
        float margin=1.-smoothstep(10.,16.,abs(ax-30.));
        diffuseColor.rgb*=1.-.48*margin*detail*mood.x*(1.-smoothstep(.36,1.2+aa,abs(lidLine)));
      }
      if(vFeatures.w>.5){
        float highlight=length(vec2(abs(f.x-1.2)-30.,f.y-2.65));
        diffuseColor.rgb+=vec3(.75,.70,.56)*(1.-smoothstep(.2,.85+aa,highlight))*detail;
      }
    #endif
    if(ax<28.&&abs(lip)<12.){
      float arc=1.-smoothstep(11.,25.,ax);
      float line=lip-.64*cos(ax*.40)+mood.w*.94;
      float seam=(1.-smoothstep(.08,.76+aa,abs(line)-mood.w*1.52*arc))*arc;
      float blush=exp(-sqFeature(lip/5.))*arc;
      diffuseColor.rgb*=mix(vec3(1.),vec3(.98,.72,.73),blush*face*detail);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.057,.012,.012),face*detail*seam*.81);
    }
  }
`;

export function faceMaterial(m,bar){
  const mood=new T.Vector4(0,0,0,0),attention=new T.Vector4(0,0,0,0);
  const header='float sqFeature(float a){return a*a;}\n'+(bar?'#define BAR_FACE\n':'')+'uniform vec4 mood,attention; varying vec4 vFeatures;\n';
  const base=m.onBeforeCompile;
  m.onBeforeCompile=(shader,renderer)=>{
    base.call(m,shader,renderer);
    Object.assign(shader.uniforms,{mood:{value:mood},attention:{value:attention}});
    shader.vertexShader=header+'attribute float eyePart;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex);
    shader.fragmentShader=header+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+fragment);
  };
  m.customProgramCacheKey=()=>bar?'bar-face':'coat-face';
  m.userData.express=f=>{
    mood.set(f.blink,f.smile,f.brow,f.jaw);
    attention.set(f.gazeX,f.gazeY,f.squint,f.worry);
  };
}
