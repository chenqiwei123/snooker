import * as T from 'three';
import {cues,cueId} from './cues.js';

// One light fixture in world units. The model, its mirror image and the
// penumbra on the baize are all derived from the same diffuser dimensions.
export const panels={y:1.312,spacing:.586,across:.202,width:.514,depth:.322};
export const capacity=22;
const colours=cues.map(c=>new T.Color(c.shaft));
const u=value=>({value});
export function opticalState(){
  return {
    roomImage:u(null),roomSize:u(0),
    centres:u(new Float32Array(capacity*4)),
    pigments:u(new Float32Array(capacity*4)),
    spins:u(new Float32Array(capacity*4)),
    cueOrigin:u(new T.Vector4()),cueRay:u(new T.Vector3()),cueWood:u(new T.Color()),
    cueMarks:u(0),head:u(new T.Vector4()),palm:u(new T.Vector4()),count:u(0)
  };
}

// Use the final transforms after the replay, fall and referee animations.
// Colour slots are independent of ball numbers (the 15 reds have no number).
export function packOptics(o,meshes,balls,cue,hand,id,radius){
  const n=o.count.value=Math.min(meshes.length,capacity);
  for(let i=0;i<n;i++){
    const mesh=meshes[i].ball,p=mesh.position,b=balls[i],k=4*i;
    const centres=o.centres.value,colour=o.pigments.value;
    centres[k]=p.x;centres[k+1]=p.y;centres[k+2]=p.z;
    centres[k+3]=mesh.visible&&p.y>0?radius:0;
    mesh.material.uniforms.tint.value.toArray(colour,k);
    colour[k+3]=b.id;
    mesh.quaternion.toArray(o.spins.value,k);
  }
  const index=cueId(id);
  o.cueOrigin.value.set(cue.position.x,cue.position.y,cue.position.z,cue.visible?cues[index].tip:0);
  o.cueRay.value.set(1,0,0).applyQuaternion(cue.quaternion);
  o.cueWood.value.copy(colours[index]);
  const p=hand.position;
  o.palm.value.set(p.x,.028*hand.scale.y,p.z,hand.visible?1:0);
}

// Cache only static surroundings. A sphere at each ball's centre would
// require 132 extra passes per moving frame on a full snooker table.
export class RoomProbe{
  constructor(size=256){
    this.size=size;
    this.cache=new Map();
  }
  invalidate(){
    for(const t of this.cache.values())t.dispose();
    this.cache.clear();
  }
  bind(view,table){
    const {renderer,real,scene,loft}=view;
    const u=table.m.optics;
    if(!this.cache.has(real)){
      const target=new T.WebGLCubeRenderTarget(this.size,{
        minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,depthBuffer:true
      });
      const probe=new T.CubeCamera(.04,90,target);
      probe.position.set(0,.03,0);
      const old=renderer.getRenderTarget(),visible=table.root.visible;
      // No balls, coach overlays, HUD, cue or light rig in the static capture.
      // The much nearer light rig is intersected separately in the shader.
      try{
        table.root.visible=false;
        if(real){loft.update(probe,{mode:'eight'});loft.lamp.visible=false;}
        probe.update(renderer,scene);
        this.cache.set(real,target);
      }catch(e){
        target.dispose();this.cache.set(real,null);
        console.warn('球房倒影不可用，保留球桌与近物反射',e.message);
      }finally{
        table.root.visible=visible;
        renderer.setRenderTarget(old);
        if(real)loft.update(view.camera,view.game.bed);
      }
    }
    const target=this.cache.get(real);
    u.roomImage.value=target?.texture||null;
    u.roomSize.value=target?this.size:0;
  }
}

export const environment=`
uniform samplerCube roomImage;
uniform float roomSize;
const float panelY=${panels.y};
const vec2 pitch=vec2(${panels.spacing},${panels.across});
const vec2 cellHalf=vec2(${panels.width*.5},${panels.depth*.5});

// Parallax-correct room lookup. Reflected rays originate on each ball,
// not at the centre of the room. Camera and ball motion change the ray.
vec3 roomRay(vec3 p,vec3 d,float mip){
  if(roomSize<1.)return vec3(.042,.036,.031);
  float span=mix(4.8,6.54,loftMode);
  vec3 walls=vec3(span,2.84,span);
  vec3 extent=mix(vec3(-span,-.8,-span),walls,step(vec3(0.),d));
  vec3 invD=(step(vec3(0.),d)*2.-1.)/max(abs(d),vec3(.00001));
  vec3 t=(extent-p)*invD;
  vec3 dir=p+d*min(min(t.x,t.z),t.y)-vec3(0.,.03,0.);
  return textureLod(roomImage,dir,mip).rgb;
}
vec3 lightRig(vec3 p,vec3 d,float blur){
  vec2 hit=p.xz+d.xz*((panelY-p.y)/max(.01,d.y));
  vec2 centre=vec2((clamp(floor(hit.x/pitch.x),-2.,1.)+.5)*pitch.x,pitch.y);
  vec2 edge=abs(vec2(hit.x,abs(hit.y))-centre)-cellHalf;
  vec2 spread=vec2(blur);
  if(blur<.01)spread+=fwidth(hit)*.38;
  spread=clamp(spread,.004,.11);
  vec2 area=1.-smoothstep(-spread,spread,edge);
  float border=length(max(edge,vec2(0.)));
  float halo=exp(-border*11.);
  float lamps=area.x*area.y*(1.-.19*length(edge+cellHalf));
  float cover=1.-smoothstep(0.,.032,max(abs(hit.x)-1.18,abs(hit.y)-.416));
  return smoothstep(.05,.26,d.y)*vec3(lamps,halo,cover);
}
`;

export const reflections=environment+`
uniform vec4 centres[${capacity}],pigments[${capacity}],spins[${capacity}];
uniform vec4 cueOrigin,palm,head;
uniform vec3 cueRay,cueWood;
uniform int count,ballSlot;
uniform float cueMarks;

vec3 enamel(vec3 base,float number,vec3 localDir,float blur,float lod){
  vec3 ivory=vec3(.987,.965,.888);
  // Six antipodal training marks are in object space. Apply the same
  // coverage function to the actual sphere and its reflected image.
  if(number<-.5){
    vec3 a=abs(localDir);
    float edge=max(a.x,max(a.y,a.z));
    float d=sqrt(max(0.,1.-edge*edge));
    float w=clamp(blur,.008,.12);
    float mask=(1.-smoothstep(.155-w,.155+w,d))*(1.-smoothstep(.10,.25,blur));
    return mix(base,vec3(.79,.025,.058),mask);
  }
  if(number<.5)return base;
  if(number>8.5)base=mix(base,ivory,smoothstep(.566-blur,.566+blur,abs(localDir.y)));
  vec2 uv=vec2(localDir.x*sign(localDir.z),localDir.y);
  float badge=1.-smoothstep(.422-blur,.422+blur,length(uv));
  vec2 index=vec2(mod(number-1.,4.),floor((number-1.)/4.));
  vec2 address=(clamp(uv/.9+.5,.001,.999)+index)*.25;
  float digit=textureLod(nums,address,clamp(lod,0.,7.)).r;
  return mix(base,mix(ivory,vec3(.033,.031,.038),digit),badge);
}
// Ray against the actual shaft axis, using its tapers and tip radius.
float cueHit(vec3 p,vec3 d,out float along){
  vec3 a=cueOrigin.xyz-p;
  float f=dot(d,cueRay),k=max(1.-f*f,.00001);
  along=clamp((dot(a,d)*f-dot(a,cueRay))/k,0.,1.47);
  vec3 dp=a+along*cueRay;
  float front=dot(dp,d);
  float radius=cueOrigin.w+.007*along;
  float h2=radius*radius-dot(dp,dp)+front*front;
  return h2>0.&&front>0.?max(.00001,front-sqrt(max(0.,h2))):100.;
}
vec3 reflectedScene(vec3 p,vec3 d,vec3 n,float footprint,float lod,vec3 rig,out float shade,out vec3 bounce){
  vec3 radiance=roomRay(p,d,lod);
  radiance*=2.15*(1.-.96*rig.z);
  // Radiance in linear space, allowing the lamps to be brighter than white.
  radiance+=vec3(1.,.944,.827)*(15.8*rig.x+.31*rig.y);
  float limit=30.;
  // Intersect the actual playfield, rail nose and openings before distant walls.
  vec2 exitGap=table-sign(d.xz)*p.xz;
  vec2 rail=exitGap/max(abs(d.xz),vec2(.000001));
  float bound=max(.0001,min(rail.x,rail.y));
  float bedT=p.y/max(.000001,-d.y);
  if(d.y<0.&&bedT<bound){
    vec2 loc=p.xz+bedT*d.xz;
    float gap=length(table-abs(loc));
    float pocket=min(gap,length(vec2(loc.x,table.y-abs(loc.y))));
    float shadeAtEdge=smoothstep(.0,.07,min(table.x-abs(loc.x),table.y-abs(loc.y)));
    radiance=cloth*cloth*(.25+.21*shadeAtEdge)*smoothstep(hole*.65,hole,pocket);
    limit=bedT;
  }else if(p.y+bound*d.y<.043){
    vec2 loc=abs(p.xz+bound*d.xz);
    float opening=min(length(table-loc),length(vec2(loc.x,table.y-loc.y)));
    radiance=cloth*cloth*.39*smoothstep(.040,.092,opening);
    limit=bound;
  }
  float nearest=limit;
  int other=-1;
  shade=1.;bounce=vec3(0.);
  for(int i=0;i<${capacity};i++){
    if(i>=count)break;
    if(i==ballSlot||centres[i].w<=0.)continue;
    vec3 delta=centres[i].xyz-p;
    float radius=centres[i].w;
    float dd=dot(delta,delta);
    float axis=dot(delta,d);
    float radial=radius*radius;
    float blocked=radial/max(dd,radial)*max(0.,dot(n,delta)*inversesqrt(max(dd,.00001)));
    shade*=1.-.55*blocked;
    bounce+=pigments[i].rgb*pigments[i].rgb*(.14*blocked);
    float h2=radial-dd+axis*axis;
    if(axis>0.&&h2>=0.){
      float dist=axis-sqrt(h2);
      if(dist>=-.0001&&dist<nearest){nearest=dist;other=i;}
    }
  }
  if(other>=0){
    vec3 normal=normalize(p+nearest*d-centres[other].xyz);
    vec4 q=spins[other];
    vec3 localDir=normal+2.*cross(q.xyz,cross(q.xyz,normal)-q.w*normal);
    vec4 paint=pigments[other];
    float gloss=clamp(footprint*nearest/centres[other].w,.002,.16);
    vec3 enamelCol=enamel(paint.rgb,other==0?-cueMarks:paint.a,localDir,gloss,log2(280.*gloss));
    // The reflected neighbour is also polished. Resolve its lamp image
    // using the incoming ray as the observer, without recursing into the rack.
    vec3 ray=reflect(d,normal);
    vec3 light=lightRig(p+nearest*d,ray,clamp(gloss*1.7,.012,.11));
    float fres=.048+.952*pow(1.-clamp(dot(-d,normal),0.,1.),5.);
    vec3 diffuse=sRGBTransferEOTF(vec4(enamelCol,1.)).rgb*(.52+.46*normal.y);
    vec3 shine=vec3(1.,.944,.827)*(15.8*light.x+.31*light.y);
    radiance=mix(diffuse,shine+vec3(.045)+cloth*cloth*.29*max(0.,-ray.y),fres);
  }
  // Proxy for the shooter's face and hair. The room probe is static, so
  // evaluating this silhouette here lets it move even while balls roll.
  if(head.w>0.){
    vec3 scale=vec3(1.,.78,.90);
    vec3 ray=d*scale,rel=(head.xyz-p)*scale;
    float depth=dot(rel,ray)/dot(ray,ray);
    vec3 at=depth*ray-rel;
    float chord=head.w*head.w-dot(at,at);
    if(chord>0.){
      float hit=depth-sqrt(chord/dot(ray,ray));
      if(hit>0.&&hit<nearest){
        vec3 point=hit*ray-rel;
        float upper=smoothstep(.031,.053,point.y);
        radiance=mix(vec3(.32,.145,.08),vec3(.022,.014,.011),upper)*(.73+point.y*3.);
        nearest=hit;
      }
    }
  }
  if(cueOrigin.w>0.){
    float shaftT;
    float dist=cueHit(p,d,shaftT);
    if(dist<nearest){
      vec3 dye=shaftT<.006?vec3(.20,.42,.49):shaftT<.020?vec3(.72,.62,.46):cueWood;
      radiance=dye*.8;
      nearest=dist;
    }
    if(palm.w>0.){
      vec3 offset=palm.xyz+.046*vec3(-cueRay.z,0.,cueRay.x)-p;
      float t=dot(offset,d);
      if(t>0.&&t<nearest&&length(offset-t*d)<.048)radiance=vec3(.013,.018,.024);
    }
  }
  return radiance;
}
`;

// Eight penumbrae cast by the real light panels. Their positions move
// relative to the ball as it travels from centre table towards the cushions.
export function contactShadow(r){
  return new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{radius:{value:r}},
    vertexShader:`
      varying vec2 offset;varying vec2 centre;
      void main(){
        centre=modelMatrix[3].xz;
        vec4 p=modelMatrix*vec4(position,1.);
        offset=p.xz-centre;gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 offset;varying vec2 centre;
      uniform float radius;
      void main(){
        vec2 p=offset/radius;
        float d=length(p);
        float ambient=.72*exp(-dot(p,p)*1.67)+.13*exp(-d*1.35);
        float shade=0.,total=0.;
        for(int i=0;i<4;i++)for(int j=0;j<2;j++){
          vec2 source=vec2((float(i)-1.5)*${panels.spacing},(float(j)*2.-1.)*${panels.across});
          vec2 dir=(centre-source)/(${panels.y}-radius);
          float weight=1./(1.+dot(dir,dir));
          vec2 relative=p-dir;
          float s=dot(relative,dir);
          float edge=sqrt(max(0.,dot(relative,relative)-s*s*weight));
          shade+=weight*(1.-smoothstep(.73,1.28,edge));total+=weight;
        }
        float soft=.42*shade/total;
        gl_FragColor=vec4(.005,.042,.048,(ambient+(1.-ambient)*soft)*(1.-smoothstep(3.4,4.3,d)));
      }`});
}
