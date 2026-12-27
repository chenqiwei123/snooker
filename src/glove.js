import * as T from 'three';
import {mesh} from './table.js';

// Sections are [distance along cue, centre height, sideways offset,
// half height, half width] in mm. Each strip has a continuous normal
// through the wrist, knuckles and fingertip rather than hard joint caps.
function sleeve(sections,mat,root){
  const n=36,m=(sections.length-1)*6,verts=[],index=[],coords=[];
  const curves=[0,1,2,3,4].map(col=>new T.SplineCurve(sections.map((p,i)=>new T.Vector2(i,p[col]))));
  function surface(t,a,lift=0){
    let [x,y,z,b,c]=curves.map(curve=>curve.getPoint(t).y);
    const h=Math.cos(a),k=Math.sin(a);
    return new T.Vector3(x,y+(Math.max(.06,b)+lift)*h,z+(Math.max(.06,c)+lift)*k).multiplyScalar(.001);
  }
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
    const v=surface(i/m,Math.PI*2*j/n);
    verts.push(v.x,v.y,v.z);coords.push(i/m,j/n);
    if(i&&j){
      const a=i*(n+1)+j;
      index.push(a-n-2,a-n-1,a,a-n-2,a,a-1);
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  geom.setIndex(index);geom.computeVertexNormals();
  const normal=geom.getAttribute('normal'),v=new T.Vector3(),w=new T.Vector3();
  for(let i=0;i<=m;i++){
    const a=i*(n+1);
    v.fromBufferAttribute(normal,a).add(w.fromBufferAttribute(normal,a+n)).normalize();
    normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(a+n,v.x,v.y,v.z);
  }
  mesh(root,geom,mat);
  return surface;
}
export function weave(base,knit){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{base:{value:new T.Vector3(...base)},knit:{value:knit}},
    vertexShader:`
      varying vec3 P,N;varying vec2 st;
      void main(){
        P=position*1000.;N=normalize(normalMatrix*normal);st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 P,N; varying vec2 st;
      uniform vec3 base;uniform float knit;
      void main(){
        vec3 n=normalize(N);
        vec2 v=vec2(P.x+P.z*.4,P.z+P.y*.65);
        float visible=1.-smoothstep(.19,1.2,length(fwidth(v)));
        float weave=.5*cos(v.x*9.+v.y*7.)+.5*sin(v.x*8.-v.y*8.);
        float speckle=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.61,78.22)))*341.23)-.5;
        float patches=sin(v.y*.95+v.x*.56+1.6*sin(v.x*.3))*.032;
        float seams=smoothstep(.35,.98,cos((st.y+.11)*25.13));
        float smudge=exp(-pow(abs(P.z)*.043,2.))*smoothstep(15.,43.,P.y);
        float value=.5+.53*max(0.,n.y)+.11*n.x+.22*abs(n.z)+patches;
        float grazing=pow(1.-abs(n.z),3.);
        float ao=smoothstep(0.,27.,P.y);
        vec3 colour=base*value*(.59+.41*ao);
        colour+=vec3(.092,.113,.14)*(grazing+.24*seams)*ao;
        colour+=vec3(.06,.099,.12)*smudge*(.65+.5*speckle);
        colour+=(visible*weave*.033+speckle*.026)*knit;
        gl_FragColor=vec4(colour,1.);
      }`});
}
export function bridge(parent){
  const root=new T.Group();parent.add(root);
  const textile=weave([.114,.136,.164],1),arm=weave([.053,.061,.074],.82);
  const cuff=weave([.066,.082,.095],1);
  const trim=new T.MeshStandardMaterial({color:0xc09d65,roughness:.64});
  const tape=new T.MeshStandardMaterial({color:0x444f5d,roughness:.96});
  function seam(s,start,end,a,b,material,r=.00049){
    const pts=Array.from({length:32},(_,i)=>{
      const f=i/31;
      return s(start+(end-start)*f,a+(b-a)*f,.16);
    });
    mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,r,6,false),material);
  }
  sleeve([[-382,79,-281,54,62],[-225,58,-174,44,52],[-161,46,-132,38,46],
    [-132,38,-110,34,42],[-118,35,-101,34,39],[-107,31,-94,29,37],[-104,31,-93,25,34]],arm,root);
  const band=sleeve([[-116,34,-99,30,39],[-111,33,-96,34,40],[-97,30,-86,31,37],
    [-88,29,-80,30,38],[-86,29,-79,25,35]],cuff,root);
  seam(band,.33,.33,-1.95,1.95,tape,.00083);
  seam(band,.68,.68,-1.9,1.9,trim,.00061);
  const back=sleeve([[-107,31,-91,24,30],[-87,27,-80,26,36],[-69,24,-66,23,43],
    [-50,25,-56,24,47],[-35,27,-53,25,45],[-19,27,-50,25,42],
    [-6,25,-49,22,40],[7,24,-49,17,37],[13,22,-47,7,26],[15,22,-47,0,0]],textile,root);
  seam(back,.22,.66,-.35,.42,tape,.00072);
  seam(back,.23,.65,-.30,.48,trim,.00032);
  seam(back,.2,.6,.78,.95,tape,.00062);
  seam(back,.18,.65,-.95,-.84,tape,.00062);
  const fingers=[
    [[-35,28,-24,13,15],[-18,32,-20.4,15,14],[0,35,-17,13,12],[18,34,-17.6,12,11],
      [39,27,-17,10,10],[59,14,-14,8,9],[74,8,-13,7,8],[80,7,-13,5,6],[83,7,-13,0,0]],
    [[-23,26,-37,18,16],[-1,30,-39,16,13],[19,29,-41,13,11],[49,21,-45,10,10],[71,11,-45,9,8],[87,7,-46,7,8],[94,7,-46,4,5],[95,7,-46,0,0]],
    [[-26,24,-62,18,15],[-3,27,-62,15,12],[23,22,-69,12,10],[44,15,-77,10,9],[65,8,-84,7,8],[75,7,-86,6,7],[80,7,-87,0,0]],
    [[-32,21,-81,13,12],[-7,21,-83,12,10],[12,16,-96,10,9],[27,10,-103,8,8],[38,7,-109,6,7],[43,7,-111,0,0]],
    [[-69,21,-42,14,16],[-50,23,-24,18,18],[-35,23,-9,16,16],[-25,23,5,12,14],
      [-13,30,14,12,12],[2,36,16,11,10],[10,37,16,9,9],[16,37,16,5,6],[18,37,16,0,0]]
  ];
  fingers.forEach((points,i)=>{
    const s=sleeve(points,textile,root);
    seam(s,.19,.89,i===4?-.6:.84,i===4?-.9:.97,tape,.00034);
    if(i!==4)seam(s,.28,.8,-1.,-1.13,tape,.00031);
  });
  const shade=mesh(root,new T.PlaneGeometry(.277,.203),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;void main(){
      vec2 p=st-.5;gl_FragColor=vec4(.01,.018,.022,.65*exp(-19.*dot(p,p)));}`
  }),-.009,.0006,-.052);
  shade.rotation.x=-Math.PI/2;
  return root;
}
