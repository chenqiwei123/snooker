import {clamp} from './game.js';
import {placeError} from './solo.js';

// Everything here works on a local RGBA buffer. The camera image stays out of
// the table state, exported layouts and storage.
function hue(r,g,b){
  const hi=Math.max(r,g,b),d=hi-Math.min(r,g,b);
  return d?((hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:0;
}
const arc=(a,b)=>Math.min(Math.abs(a-b),360-Math.abs(a-b));
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Largest connected region of green/blue baize, with other hues rejected
// before fitting sides. Extrapolating the sides excludes the pocket cutouts.
export function findBed({width,height,data}){
  const step=Math.max(1,Math.ceil(Math.max(width,height)/420));
  const w=Math.floor(width/step),h=Math.floor(height/step);
  const mask=new Uint8Array(w*h),queue=new Int32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*width+x)*step*4,r=data[i],g=data[i+1],b=data[i+2],a=hue(r,g,b);
    if(a>79&&a<225&&Math.max(g,b)>53&&Math.max(g,b)-r>26)mask[y*w+x]=1;
  }
  let region=[];
  for(let p=0;p<mask.length;p++){
    if(!mask[p])continue;
    let n=1;queue[0]=p;mask[p]=0;
    for(let j=0;j<n;j++){
      const i=queue[j];
      for(const k of [i-w,i+w,i-1,i+1])if(mask[k]&&Math.abs(k%w-i%w)<=1){
        mask[k]=0;queue[n++]=k;
      }
    }
    if(n>region.length)region=queue.slice(0,n);
  }
  if(region.length<w*h*.055)return null;
  let loX=w,hiX=0,loY=h,hiY=0;
  const left=new Int32Array(h).fill(w),right=new Int32Array(h).fill(-1);
  const top=new Int32Array(w).fill(h),bottom=new Int32Array(w).fill(-1);
  for(const i of region){
    const x=i%w,y=i/w|0;
    loX=Math.min(x,loX);hiX=Math.max(x,hiX);loY=Math.min(y,loY);hiY=Math.max(y,hiY);
    left[y]=Math.min(x,left[y]);right[y]=Math.max(x,right[y]);
    top[x]=Math.min(y,top[x]);bottom[x]=Math.max(y,bottom[x]);
  }
  // Robust line consensus tolerates score graphics and a partially visible cue.
  function fit(side,lo,hi){
    const n=hi-lo;
    let best=0,m=0,c=side[lo];
    for(let j=0;j<14;j++)for(let k=0;k<14;k++){
      const a=lo+Math.round(n*(.07+j*.028)),b=hi-Math.round(n*(.07+k*.028));
      const u=(side[b]-side[a])/(b-a),v=side[a]-u*a;
      let votes=0;
      for(let i=lo;i<=hi;i+=2)if(Math.abs(side[i]-u*i-v)<2.1)votes++;
      if(votes>best){best=votes;m=u;c=v;}
    }
    // Refine from the inliers. A two-sample fit alone can move the
    // distant corners by several centimetres in an oblique broadcast.
    for(let pass=0;pass<2;pass++){
      let sx=0,sy=0,xx=0,xy=0,count=0;
      for(let i=lo;i<=hi;i++){
        if(Math.abs(side[i]-m*i-c)>(pass?1.45:2.2))continue;
        sx+=i;sy+=side[i];xx+=i*i;xy+=i*side[i];count++;
      }
      const det=count*xx-sx*sx;
      if(count<6||!det)break;
      m=(xy*count-sx*sy)/det;c=(sy-m*sx)/count;
    }
    return [m,c];
  }
  const a=fit(left,loY,hiY),b=fit(right,loY,hiY),c=fit(top,loX,hiX),d=fit(bottom,loX,hiX);
  function meet([m,x0],[n,y0]){
    const x=(m*y0+x0)/(1-m*n);
    return [clamp(x*step,0,width-1),clamp((n*x+y0)*step,0,height-1)];
  }
  const bias=(step-1)*.5;
  const points=[meet(a,c),meet(b,c),meet(b,d),meet(a,d)].map(([x,y],i)=>[
    clamp(x+(i===0||i===3?-bias:bias),0,width-1),clamp(y+(i<2?-bias:bias),0,height-1)]);
  if(!validQuad(points,width,height))return null;
  // A cushion covered in the same cloth often joins the component. Inspect
  // inward scanlines for the narrow contact shadow under the cushion nose.
  const inset=points.map((start,i)=>{
    const end=points[(i+1)%4],span=length(start,end);
    const dx=(start[1]-end[1])/span,dy=(end[0]-start[0])/span;
    const depth=Math.min(52,Math.ceil(Math.min(hiX-loX,hiY-loY)*step*.074)),values=[];
    for(let offset=0;offset<depth+5;offset++){
      const samples=[];
      for(let j=2;j<38;j++){
        const s=j/40,x=Math.round(start[0]*(1-s)+end[0]*s+dx*offset),y=Math.round(start[1]*(1-s)+end[1]*s+dy*offset);
        const k=(y*width+x)*4;
        samples.push((data[k+1]+data[k+2])*.5);
      }
      values.push(samples.sort((a,b)=>a-b)[18]);
    }
    let best=11,dist=0;
    for(let j=3;j<=depth;j++){
      const score=Math.min(values[j-3]-values[j],(values[j+4]-values[j])*1.5);
      if(score>best){best=score;dist=j;}
    }
    return [dx*dist,dy*dist];
  });
  const inner=points.map(([x,y],i)=>[x+inset[i][0]+inset[(i+3)%4][0],y+inset[i][1]+inset[(i+3)%4][1]]);
  return validQuad(inner,width,height)?inner:points;
}
export function validQuad(q,w,h){
  if(q?.length!==4)return false;
  return q.every(([x,y],i)=>{
    const [a,b]=q[(i+1)%4],[u,v]=q[(i+2)%4];
    return x>=0&&x<w&&y>=0&&y<h&&(a-x)*(v-b)-(b-y)*(u-a)>w*h*.018;
  });
}
// Project the unit square onto a quadrilateral using homogeneous coordinates.
function coefficients([[x,y],[a,b],[u,v],[i,j]]){
  const dx=a-u,dy=b-v,ex=i-u,ey=j-v,det=dx*ey-ex*dy;
  const tx=x-a+u-i,ty=y-b+v-j;
  const g=(tx*ey-ex*ty)/det,k=(dx*ty-tx*dy)/det;
  return {x,y,a,b,i,j,g,k};
}
export function homography(q){
  const {x,y,a,b,i,j,g,k}=coefficients(q);
  return (s,t)=>{
    const m=1+g*s+k*t;
    return [(x+(a-x+g*a)*s+(i-x+k*i)*t)/m,(y+(b-y+g*b)*s+(j-y+k*j)*t)/m];
  };
}
// Estimate camera pose from the two perpendicular, equally scaled table
// axes. This assumes square pixels and an approximately centred principal
// point. Under weak perspective the focal length is ill-conditioned, so
// retain the planar result for scans, diagrams and poorly aligned crops.
function cameraPose(q,{width,height},{L,W}){
  const {x,y,a,b,i,j,g,k}=coefficients(q),cx=width/2,cy=height/2;
  if(Math.hypot(g,k)<.055)return null;
  const u=[(a-x+g*(a-cx))/(2*L),(b-y+g*(b-cy))/(2*L),g/(2*L)];
  const v=[(i-x+k*(i-cx))/(2*W),(j-y+k*(j-cy))/(2*W),k/(2*W)];
  const t=[x-cx,y-cy,1];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const p=2*u[2]*v[2],d=u[2]**2-v[2]**2;
  const f2=1-(2*dot(u,v)*p+(dot(u,u)-dot(v,v))*d)/(p*p+d*d);
  const f=Math.sqrt(f2),side=Math.max(width,height);
  if(!(f>.4*side&&f<4*side))return null;
  for(const a of [u,v,t])a[2]*=f;
  const uu=dot(u,u),vv=dot(v,v),uv=dot(u,v),scale=(uu+vv)*.5;
  if(Math.hypot(uu-vv,2*uv)>.06*scale)return null;
  const ut=dot(u,t),vt=dot(v,t),det=uu*vv-uv*uv;
  const du=(ut*vv-vt*uv)/det,dv=(vt*uu-ut*uv)/det;
  const h=Math.sqrt((dot(t,t)-du*ut-dv*vt)/scale);
  if(!(h>1&&h<14))return null;
  const pose={x:-L-du,z:-W-dv,h};
  return Math.hypot(pose.x,pose.z)<2.1*h?pose:null;
}
export function wideBed(q){
  return length(q[0],q[1])+length(q[2],q[3])>=length(q[1],q[2])+length(q[0],q[3]);
}
function rectify(image,q,wide,radius){
  const {width,height,data}=image,w=800,h=400;
  const map=homography(wide?q:[q[1],q[2],q[3],q[0]]);
  const rgb=new Uint8Array(w*h*3),bins=new Int32Array(36);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const [u,v]=map(x/(w-1),y/(h-1));
    const pos=4*(Math.round(v)*width+Math.round(u)),j=(y*w+x)*3;
    const r=rgb[j]=data[pos],g=rgb[j+1]=data[pos+1],b=rgb[j+2]=data[pos+2];
    const h0=hue(r,g,b);
    if(h0>75&&h0<231&&Math.max(g,b)-r>24)bins[h0/10|0]++;
  }
  const peak=Math.max(...bins);
  if(peak<w*h*.065)throw Error('没找到蓝色或绿色台面，请调整四角');
  let hc=0,hs=0;
  const peakHue=bins.indexOf(peak)*10+5;
  for(let j=0;j<rgb.length;j+=21){
    const angle=hue(rgb[j],rgb[j+1],rgb[j+2]);
    if(arc(angle,peakHue)<14){hc+=Math.cos(angle*Math.PI/180);hs+=Math.sin(angle*Math.PI/180);}
  }
  const cloth=hc||hs?(Math.atan2(hs,hc)*180/Math.PI+360)%360:peakHue;
  const mask=new Uint8Array(w*h);
  for(let i=0;i<mask.length;i++){
    const j=i*3,r=rgb[j],g=rgb[j+1],b=rgb[j+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
    const neutral=hi-lo<Math.max(22,hi*.22);
    const diff=arc(hue(r,g,b),cloth);
    mask[i]=+(hi<49||neutral&&(hi>120||hi<83)||!neutral&&(diff>23||hi>128&&diff>14)||hi>182&&lo>hi*.58);
  }
  // Estimate local baize at the scale of a ball. A dark blue ball
  // may have almost exactly the hue of the cloth. Require contrast on
  // opposite sides, so a shadow edge does not become a row of balls.
  const jump=Math.round(radius*2.35),near=Math.round(radius*.85);
  const hueMask=mask.slice();
  for(let y=jump;y<h-jump;y++)for(let x=jump;x<w-jump;x++){
    const i=y*w+x;if(mask[i])continue;
    const j=i*3;
    let delta=0,spread=0;
    for(let k=j;k<j+3;k++){
      const a=rgb[k-3*jump],b=rgb[k+3*jump],c=rgb[k-w*3*jump],d=rgb[k+w*3*jump];
      delta=Math.max(delta,Math.abs((a+b+c+d-Math.min(a,b,c,d)-Math.max(a,b,c,d))*.5-rgb[k]));
      spread=Math.max(spread,Math.max(a,b,c,d)-Math.min(a,b,c,d));
    }
    if(spread<39&&delta>Math.max(27,spread*1.2)){
      // A cast shadow dims cloth without materially changing its hue or
      // saturation. Ignore that skirt when locating the geometric centre.
      const v=Math.max(rgb[j],rgb[j+1],rgb[j+2]);
      const ref=Math.max(rgb[j-3*jump],rgb[j+1-3*jump],rgb[j+2-3*jump]);
      const stillCloth=arc(hue(rgb[j],rgb[j+1],rgb[j+2]),cloth)<3.5&&
        Math.abs(rgb[j]/(v||1)-rgb[j-3*jump]/(ref||1))<.045;
      const shadow=stillCloth&&(hueMask[i-near]||hueMask[i+near]||hueMask[i-near*w]||hueMask[i+near*w]||
        arc(hue(rgb[j-3*near],rgb[j-3*near+1],rgb[j-3*near+2]),cloth)>4||
        arc(hue(rgb[j-3*near*w],rgb[j-3*near*w+1],rgb[j-3*near*w+2]),cloth)>4);
      if(!shadow)mask[i]=1;
    }
  }
  return {w,h,rgb,mask};
}
function circles({w,h,rgb,mask},radius,mode){
  const candidates=[],result=[],ring=[],core=[];
  // Score pairs of samples across the circumference. In a cluster, the
  // outside of one ball may be another ball, rather than green cloth.
  for(let j=0;j<32;j++){
    const a=j*Math.PI/16,dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;
    const offset=n=>Math.round(dx*n)+w*Math.round(dy*n);
    ring.push([offset(.77),offset(1.16),dx,dy]);
    core.push(offset(.42),offset(.7));
  }
  const margin=Math.max(1,Math.round(.90*radius));
  for(let y=margin;y<h-margin;y++)for(let x=margin;x<w-margin;x++){
    const k=y*w+x;
    if(!mask[k])continue;
    let fill=0,clear=0,contrast=0,edge=0;
    for(const d of core)fill+=mask[k+d]||0;
    if(fill<43)continue;
    for(const [a,b,dx,dy] of ring){
      if(x+dx*1.16<0||x+dx*1.16>=w||y+dy*1.16<0||y+dy*1.16>=h){edge++;continue;}
      if(!mask[k+b])clear++;
      const ii=(k+a)*3,jj=(k+b)*3;
      const jump=Math.max(Math.abs(rgb[ii]-rgb[jj]),Math.abs(rgb[ii+1]-rgb[jj+1]),Math.abs(rgb[ii+2]-rgb[jj+2]));
      if(mask[k+a]&&jump>25)contrast+=Math.min(jump/92,1);
    }
    if(contrast<5||clear+edge<12&&contrast<13)continue;
    candidates.push({x,y,score:fill+clear*.8+contrast*2+edge*.55});
  }
  const scores=new Float32Array(w*h);
  for(const p of candidates)scores[p.x+p.y*w]=p.score;
  candidates.sort((a,b)=>b.score-a.score);
  for(const p of candidates){
    if(result.some(b=>Math.hypot(p.x-b.x,p.y-b.y)<radius*1.65))continue;
    const {x,y}=p;
    if(Math.min(x,w-x,Math.abs(x-w/2))<radius*1.83&&Math.min(y,h-y)<radius*1.85)continue;
    let count=0,light=0,dark=0,chroma=0,dx=0,dy=0,sat=0,brightness=0;
    for(let b=-margin;b<=margin;b++)for(let a=-margin;a<=margin;a++){
      if(a*a+b*b>radius*radius*.81)continue;
      const i=((b+y)*w+x+a)*3,r=rgb[i],g=rgb[i+1],blue=rgb[i+2];
      const hi=Math.max(r,g,blue),lo=Math.min(r,g,blue);
      count++;
      if(hi>139&&hi-lo<hi*.27)light++;
      else if(hi<67&&hi-lo<39)dark++;
      else if(hi-lo>32&&mask[(b+y)*w+x+a]){
        const theta=hue(r,g,blue)*Math.PI/180;
        dx+=Math.cos(theta);dy+=Math.sin(theta);sat+=(hi-lo)/hi;brightness+=hi;chroma++;
      }
    }
    // A projected sphere can give several almost equal maxima along
    // its longer axis. Use the centre of that peak instead of taking
    // the first scanned pixel, while keeping adjacent balls separate.
    let sx=0,sy=0,total=0;
    const window=Math.round(.43*radius);
    for(let j=-window;j<=window;j++)for(let i=-window;i<=window;i++){
      const weight=Math.max(0,1+(scores[x+i+(y+j)*w]-p.score)/13);
      sx+=i*weight;sy+=j*weight;total+=weight;
    }
    result.push({...p,x:x+sx/total,y:y+sy/total,white:light/count,black:dark/count,hue:(Math.atan2(dy,dx)*180/Math.PI+360)%360,
      bright:brightness/(chroma||1),sat:sat/(chroma||1),fraction:chroma/count});
    if(result.length>=(mode==='eight'?24:32))break;
  }
  // A red surrounded by other reds has very little cloth on its rim.
  // Search the remaining red cores for a full disk, three near neighbours
  // and actual boundary evidence. Never complete a rack from its shape.
  if(mode==='snooker'){
    const reds=result.filter(b=>arc(b.hue,0)<18&&b.sat>.55);
    if(reds.length>=3&&reds.length<15){
      const red=k=>rgb[k*3]>88&&rgb[k*3]>rgb[k*3+1]*1.65&&rgb[k*3]>rgb[k*3+2]*1.6;
      const inner=[];
      for(let y=margin;y<h-margin;y++)for(let x=margin;x<w-margin;x++){
        const k=y*w+x;
        if(!red(k))continue;
        let near=0,minimum=3;
        for(const b of reds){
          const d=Math.hypot(b.x-x,b.y-y)/radius;
          if(d<2.32)near++;
          minimum=Math.min(minimum,d);
        }
        if(minimum<1.72||near<3)continue;
        let solid=0,outline=0;
        for(const [a,b] of ring){
          if(red(k+a))solid++;
          if(!red(k+b)||Math.abs(rgb[(k+a)*3]-rgb[(k+b)*3])>33)outline++;
        }
        if(solid>=26&&outline>=4)inner.push({x,y,score:solid+outline+6*minimum});
      }
      for(const p of inner.sort((a,b)=>b.score-a.score)){
        if(result.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<radius*1.72))continue;
        result.push({...p,white:0,black:0,hue:0,sat:.85,bright:rgb[(p.y*w+p.x)*3],fraction:.85});
      }
    }
  }
  return result;
}
function assign(g,detections){
  const pool=g.bed.mode==='eight',available=new Set(g.balls.map((_,i)=>i));
  const cue=detections.filter(b=>b.white>.53&&b.fraction<.30&&b.black<.21).sort((a,b)=>b.white-a.white)[0];
  if(cue){cue.id=0;available.delete(0);}
  const byNumber=n=>g.balls.findIndex(b=>b.id===n);
  const black=pool?byNumber(8):6;
  const dark=detections.filter(b=>b!==cue&&b.black>.38).sort((a,b)=>b.black-a.black)[0];
  if(dark){dark.id=black;available.delete(black);}
  const poolColors=[[1,49],[2,224],[3,0],[4,275],[5,23],[6,142],[7,348]];
  const snooker=[[1,145],[2,24],[3,51],[4,223],[5,337]];
  const priority=b=>b.fraction+.4*b.sat-.01*Math.min(...poolColors.map(([n,h])=>arc(b.hue,h)));
  for(const b of detections.slice().sort((a,b)=>priority(b)-priority(a))){
    if(b.id!=null||b.fraction<.15)continue;
    const red=!pool&&arc(b.hue,0)<19&&b.sat>.55&&!(b.hue>7&&b.hue<23&&b.bright<166);
    if(red){b.id=Array.from(available).find(i=>i>=7);}
    else{
      const options=[];
      for(const [n,h] of pool?poolColors:snooker){
        let penalty=arc(h,b.hue);
        if(pool&&n===7&&b.bright>173)penalty+=24;
        if(pool&&n===3&&b.bright<=173)penalty+=21;
        for(const id of pool?[byNumber(n),byNumber(n+8)]:[n]){
          if(pool&&n===4&&b.white>.4&&b.hue>240)penalty-=12;
          if(available.has(id))options.push([id,penalty+(pool&&((g.balls[id].id>8)!==(b.white>.25))?28:0)]);
        }
      }
      const best=options.sort((a,b)=>a[1]-b[1])[0];
      if(best&&best[1]<72)b.id=best[0];
    }
    if(b.id!=null)available.delete(b.id);
  }
}
export function recognize(g,image,q,wide){
  if(!validQuad(q,image.width,image.height))throw Error('请将四个角按顺序对准台呢内沿');
  wide??=wideBed(q);
  const {L,W,r,mode}=g.bed,table=rectify(image,q,wide,r*400/L);
  const camera=cameraPose(wide?q:[q[1],q[2],q[3],q[0]],image,g.bed);
  const list=circles(table,r*table.w/(2*L),mode);
  assign(g,list);
  const points=g.balls.map(()=>null);
  // Resolve small overlap errors symmetrically in metric coordinates.
  // Never anchor a whole cluster to the first colour the detector found.
  const fitted=list.filter(b=>b.id!=null);
  for(const b of fitted){
    // The rectified centre lies on the camera ray at cloth height.
    // Move it back along that ray by one ball radius in elevation.
    let u=(2*b.x/(table.w-1)-1)*L,v=(2*b.y/(table.h-1)-1)*W;
    if(camera){u+=(camera.x-u)*r/camera.h;v+=(camera.z-v)*r/camera.h;}
    b.u=clamp(u,-L+r,L-r);b.v=clamp(v,-W+r,W-r);
  }
  for(let n=0;n<16;n++)for(let i=0;i<fitted.length;i++)for(let j=0;j<i;j++){
    const a=fitted[i],b=fitted[j],dx=a.u-b.u,dy=a.v-b.v,d=Math.hypot(dx,dy);
    if(!d||d>=2*r+.0001)continue;
    const k=(2*r+.0001-d)/(2*d);
    a.u=clamp(a.u+dx*k,-L+r,L-r);a.v=clamp(a.v+dy*k,-W+r,W-r);
    b.u=clamp(b.u-dx*k,-L+r,L-r);b.v=clamp(b.v-dy*k,-W+r,W-r);
  }
  const spot=(id,x,z)=>{
    for(let k=0;k<=48;k++){
      const d=r*Math.sqrt(k)*.102;
      const a=clamp(x+Math.cos(2.4*k)*d,-L+r,L-r),b=clamp(z+Math.sin(2.4*k)*d,-W+r,W-r);
      if(!placeError(g,points,id,a,b)){points[id]=[a,b];return true;}
    }
    return false;
  };
  let count=0;
  for(const b of fitted)if(spot(b.id,b.u,b.v))count++;
  const hasCue=!!points[0];
  if(count<=+hasCue)throw Error('未找到目标球，请调整四角或换清晰全台图');
  if(!hasCue)for(let i=0;i<100&&!points[0];i++)spot(0,(-.79+(i%10)*.14)*L,(-.72+Math.floor(i/10)*.15)*W);
  return {points,hasCue,count,skipped:list.length-count,camera};
}
