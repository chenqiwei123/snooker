import { Matrix4,Vector4,Vector3 } from 'three';
import { TableCamera } from '../src/camera.js';
import { shaft } from '../src/stance.js';
import {forecast,corridor} from '../src/channel.js';
import { travel } from '../src/stroke.js';
import { cues,cueId } from '../src/cues.js';

// Canvas 2D uses the same camera, with geometry clipped in homogeneous space before division.
export class CanvasTable extends TableCamera {
  constructor(canvas,box){
    super();
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.matrix=new Matrix4();
    this.configure(box);
  }
  configure(b){
    const {canvas}=this;
    this.width=b.w;this.height=b.h;this.insets={top:8,bottom:8};
    canvas.width=Math.round(b.w*b.dpr);canvas.height=Math.round(b.h*b.dpr);
    this.ctx.setTransform(b.dpr,0,0,b.dpr,0,0);
  }
  load(game){this.game=game;}
  roll(){}
  present(){}
  draw({power,spin,assist,stroke,placing,waiting,movie,returning}){
    const c=this.ctx,g=movie?.game||this.game,pose=this.fixed||shaft(g,spin);
    this.frame(pose,undefined,movie?.closeup);
    const {r,L,W,hole,pockets,baulk}=g.bed,w=this.width,h=this.height;
    const M=this.matrix.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse);
    const project=(x,z,y=0)=>new Vector4(x,y,z,1).applyMatrix4(M);
    const xy=p=>[(1+p.x/p.w)*w*.5,(1-p.y/p.w)*h*.5];
    const radius=(p,a)=>a*this.camera.projectionMatrix.elements[5]*h*.5/p.w;
    function path(points,color,line=0){
      const list=points.map(p=>project(...p)),near=.045;
      const out=[];
      for(let i=0;i<list.length;i++){
        const p=list[i],q=list[(i+1)%list.length];
        if(p.w>=near)out.push(xy(p));
        if((p.w>=near)!==(q.w>=near))out.push(xy(p.clone().lerp(q,(near-p.w)/(q.w-p.w))));
      }
      if(!out.length)return;
      c.beginPath();c.moveTo(...out[0]);
      for(let j=1;j<out.length;j++)c.lineTo(...out[j]);
      if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke();}
      else{c.closePath();c.fillStyle=color;c.fill();}
    }
    function ring(x,z,a,color,line=0,y=0){
      path(Array.from({length:36},(_,i)=>[x+a*Math.cos(i*Math.PI/18),z+a*Math.sin(i*Math.PI/18),y]),color,line);
    }
    const border=(size,col,y=0)=>path([[-L-size,W+size,y],[-L-size,-W-size,y],[L+size,-W-size,y],[L+size,W+size,y]],col);
    const bg=c.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#031815');bg.addColorStop(.35,'#173935');bg.addColorStop(1,'#031310');c.fillStyle=bg;c.fillRect(0,0,w,h);
    const cloth=c.createRadialGradient(w/2,h*.42,0,w*.5,h*.55,h*.58);
    cloth.addColorStop(0,'#159467');cloth.addColorStop(1,'#045943');
    border(.145,'#140f0b');border(.129,'#cba269');border(.119,'#452519');border(.081,'#623622');
    border(.056,'#09281e');border(.048,'#0f5942');border(.013,'#35a77b');border(0,cloth);
    for(let i=-3;i<=3;i++)for(const side of [-1,1]){
      if(i)ring(i*L/4,side*(W+.093),.009,'#ffebbc');
      if(Math.abs(i)<2)ring(side*(L+.093),i*W/2,.009,'#ffebbc');
    }
    path([[baulk-L,-W],[baulk-L,W]],'rgba(255,255,255,.45)',1);
    if(g.bed.mode==='snooker')path(Array.from({length:41},(_,i)=>[baulk-L-.292*Math.sin(i*Math.PI/40),.292*Math.cos(i*Math.PI/40)]),'rgba(255,255,255,.46)',1);
    pockets.forEach((p,i)=>{
      ring(p.x,p.z,hole*1.25,'#9f7443');ring(p.x,p.z,hole*1.08,'#050c0c');
      if(g.drill?.coaching!==false&&(g.drill?.p??g.match?.call)===i)ring(p.x,p.z,hole*1.3,'#ffcb5d',3);
    });
    const zone=g.drill?.coaching!==false&&g.drill?.zone;
    if(zone)ring(zone.x,zone.z,zone.r,'#ffd477',2);
    const ready=!waiting&&!movie&&!g.moving&&!placing&&!returning&&!this.fixed;
    if(ready&&assist){
      const predicted=forecast(this,g,power,spin);
      for(const [points,rgb] of [[predicted.white,'245,255,254'],[predicted.gold,'255,203,92']]){
        for(const strip of corridor(points,r)){
          const edge=i=>strip.map(pair=>[...pair[i],.0026]);
          const a=edge(0),b=edge(1);
          path(a.concat(b.slice().reverse()),'rgba('+rgb+',.17)');
          for(const side of [a,b])path(side,'rgba('+rgb+',.72)',1);
        }
      }
      if(predicted.contact)ring(predicted.contact.x,predicted.contact.z,r,'#fff9da',1.3,r);
    }
    const suggested=g.drill?.solo&&g.drill.coaching&&!g.moving&&g.drill.solution;
    if(suggested){
      const s=suggested;
      const b=g.balls[s.i];ring(b.x,b.z,r*1.46,'#ffce64',1.8);
      if(s.next){const n=g.balls[s.next];ring(n.x,n.z,r*1.46,'#67ffe3',1.8);}
      ring(s.ghost.x,s.ghost.z,r,'#fff',1.4);
    }
    if(movie||suggested){
      const preview=movie?g.report:suggested;
      movie?.plane?.forEach((ps,i)=>{
        if(ps.length>1)path(ps.map(([x,z])=>[x/1000,z/1000,.003]),i===1?'#ffce64':'#68ffdb',2);
      });
      if(movie?.reference)path(movie.reference.map(([x,z])=>[x/1000,z/1000,.0014]),'#ff826f',2.5);
      if(movie?.stop)ring(movie.stop[0]/1000,movie.stop[1]/1000,r*1.1,'#ff917c',2);
      [preview.path,preview.target,movie?.extra||[]].forEach((ps,i)=>{
        if(ps.length>1)path(ps.map(([x,z])=>[x/1000,z/1000,.002]),['#fffbe8','#ffcb54','#70ffff'][i],2);
      });
    }
    const circle=(x,y,a,color)=>{
      c.beginPath();c.arc(x,y,a,0,2*Math.PI);c.fillStyle=color;c.fill();
    };
    const balls=[];
    g.balls.forEach((b,i)=>{
      if(b.down&&b.fall<=0)return;
      let {x,z}=b,y=r;
      if(returning?.i===i){
        const t=Math.min(1,returning.progress*1.3);
        x+=(returning.from.x-x)*(1-t);z+=(returning.from.z-z)*(1-t);y+=.17*Math.sin(t*Math.PI);
      }
      const p=project(x,z,y);
      if(p.w<.07)return;
      const a=radius(p,r)*(b.down?b.fall/.22:1);
      if(a<.5)return;
      ring(x,z,r*1.13,'rgba(0,12,6,.36)');
      balls.push({p,b,a});
    });
    for(const {p,b,a} of balls.sort((u,v)=>v.p.w-u.p.w)){
      const [x,y]=xy(p);
      if(x<-a||x>w+a||y<-a||y>h+a)continue;
      circle(x,y,a,b.tint);
      if(b===g.cue&&movie?.orientation&&a>4){
        const q=this.camera.quaternion.clone().invert().multiply(movie.orientation);
        c.save();c.clip();
        for(let k=0;k<3;k++){
          const normal=new Vector3().setComponent(k,1).applyQuaternion(q);
          if(normal.z<0)normal.negate();
          if(normal.z<.04)continue;
          c.save();c.translate(x+a*normal.x,y-a*normal.y);
          c.rotate(Math.atan2(-normal.y,normal.x));c.scale(normal.z,1);
          circle(0,0,a*.155,'#be1021');c.restore();
        }
        c.restore();
      }
      if(b.id>8){
        c.save();c.clip();c.fillStyle='#fff7db';c.fillRect(x-a,y-a,a*2,a*.47);c.fillRect(x-a,y+a*.53,a*2,a*.47);c.restore();
      }
      const sheen=c.createLinearGradient(x,y-a,x,y+a);
      sheen.addColorStop(0,'rgba(0,0,0,.15)');sheen.addColorStop(.22,'rgba(255,253,236,.09)');
      sheen.addColorStop(.6,'rgba(0,9,7,.21)');sheen.addColorStop(.88,'rgba(0,36,24,.55)');sheen.addColorStop(1,'rgba(0,0,0,.79)');
      circle(x,y,a,sheen);
      if(b.id&&a>4){
        circle(x,y,a*.54,'#fffbe9');c.fillStyle='#151818';c.textAlign='center';c.textBaseline='middle';
        c.font='bold '+Math.max(6,a*.77)+'px sans-serif';c.fillText(String(b.id),x,y+.2);
      }
      if(a>7){
        c.fillStyle='rgba(255,255,245,.92)';
        for(let n=-2;n<2;n++){
          const u=(n+.5)*.184;
          c.fillRect(x+a*(u-.12),y-a*(.68-u*u*.54),a*.16,a*.09);
        }
        circle(x+.52*a,y-.43*a,.05*a,'rgba(255,255,255,.76)');
      }else circle(x-.32*a,y-.55*a,.146*a,'rgba(255,255,255,.85)');
    }
    if(ready||this.fixed&&g.report?.time<.84){
      const {x,z,dx,dz,side,y,rise,contact}=pose;
      const {pull,lift}=travel(pose,power,stroke,ready?null:g.report);
      const style=cues[cueId(this.cueIndex)],tip=style.tip;
      const pt=(d,l)=>[x-dx*d-dz*(side+l),z-dz*d+dx*(side+l),y+rise*(d-contact)+lift];
      function section(a,b,r0,r1,color){
        path([pt(a+pull,r0),pt(a+pull,-r0),pt(b+pull,-r1),pt(b+pull,r1)],color);
      }
      section(.76,1.46,.011,.016,style.butt);section(.74,.76,.011,.011,style.ring);
      section(.02,.74,tip,.011,style.shaft);
      path([pt(pull+.02,tip*.48),pt(pull+.74,.005)],'rgba(255,255,255,.43)',1);
      section(.006,.02,tip,tip,style.ferrule);section(.002,.006,tip,tip,'#492b20');
      section(0,.002,tip*.92,tip,'#73a1b3');
    }
  }
}
