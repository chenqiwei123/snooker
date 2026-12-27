import {Photo} from './photo.js';
import {layout,placeError,ballOrder,validLayout} from './solo.js';
import {pool,label} from './rules.js';
import {Practice} from './game.js';
import {name as gameName} from '../wx/brand.js';

const gold='#ffd17e',mint='#71edc4',cream='#fff9e9',muted='#a3c6be',ink='#071f1e';
const inside=(b,x,y)=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h;
const clone=a=>a.map(p=>p&&p.slice());
// An isolated draft: editing and cancelling never change a live rack or its history.
export class Board{
  constructor(g,points,exit){
    this.g=g;this.points=clone(points);this.exit=exit;this.order=ballOrder(g);
    this.selected=0;this.history=[];this.message='';
  }
  async importPhoto(){
    if(!this.pick)return;
    try{
      const image=await this.pick();
      if(!image)return;
      this.photo=new Photo(this.g,image);this.palette=null;this.drag=null;
    }catch(e){this.message=e.message||'选图失败，可继续手动摆球';if(this.photo)this.photo.message=this.message;}
    this.repaint?.();
  }
  commit(points){
    if(this.history.length>=40)this.history.shift();
    this.history.push(this.points);this.points=points;this.palette=null;this.message='';
  }
  replace(points){this.commit(points);this.selected=0;}
  moveBall(i,p){
    const error=placeError(this.g,this.points,i,...p);
    if(error){this.message=error;return;}
    const a=clone(this.points);a[i]=p;this.commit(a);
  }
  start(x,y){
    this.message='';
    const hit=this.buttons.find(b=>inside(b,x,y));
    if(this.photo&&hit?.corner!=null){this.drag={corner:hit.corner};return;}
    if(this.photo&&!hit)return;
    if(hit&&hit.i==null){this.drag={hit};this.palette=null;return;}
    if(!hit&&!inside(this.table,x,y))return;
    let id=hit?.i;
    if(!hit){
      let best=Math.max(14,this.g.bed.r*this.scale*1.45);
      this.points.forEach((p,i)=>{
        if(!p)return;
        const [u,v]=this.xy(p),d=Math.hypot(x-u,y-v);
        if(d<best){id=i;best=d;}
      });
    }
    if(this.imported&&hit?.i!=null)this.palette=id;
    else if(this.imported&&this.palette!=null&&id!=null&&id!==this.palette){
      const a=clone(this.points),from=this.palette;this.palette=null;
      if(id===0&&!a[from]){this.message='请先放好白球，再交换球号';return;}
      [a[id],a[from]]=[a[from],a[id]];this.commit(a);this.selected=from;return;
    }else this.palette=null;
    if(id!=null)this.selected=id;
    this.drag={x,y,id:this.selected,pick:id!=null};
  }
  move(x,y){
    const d=this.drag;
    if(d?.corner!=null){this.photo.move(d.corner,x,y);return;}
    if(d&&!d.hit&&Math.hypot(x-d.x,y-d.y)>3)d.p=this.world(x,y);
  }
  end(x,y){
    const d=this.drag;if(!d)return;
    this.drag=null;
    if(d.corner!=null){this.photo.move(d.corner,x,y);this.photo.scan();return;}
    if(d.hit){if(inside(d.hit,x,y))d.hit.action();return;}
    if(!d.pick||d.p||Math.hypot(x-d.x,y-d.y)>4){this.palette=null;this.moveBall(d.id,this.world(x,y));}
  }
  draw(c,w,h,top,bottom){
    const {g,points,selected:id}=this,{L,W,r}=g.bed,wide=w>h;
    this.buttons=[];
    c.fillStyle='#071d1b';c.fillRect(0,0,w,h);
    function box(x,y,w,h,fill,r=9){
      c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
      c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill();
    }
    function text(s,x,y,n=14,col=cream,align='center',bold=false){
      c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;
      c.font=(bold?'bold ':'')+n+'px sans-serif';c.fillText(s,x,y);
    }
    function dot(x,y,r,color,border=false){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      if(border){c.strokeStyle=color;c.lineWidth=2;c.stroke();}else{c.fillStyle=color;c.fill();}
    }
    const btn=(x,y,w,h,title,action,accent=false)=>{
      box(x,y,w,h,accent?gold:'#19443d',10);text(title,x+w/2,y+h/2+1,15,accent?ink:cream,'center',true);
      this.buttons.push({x,y,w,h,action});
    };
    const title=pool(g)?'中八':'斯诺克';
    text(gameName,18,top+17,19,gold,'left',true);
    if(this.photo){this.photo.draw(c,w,h,top,bottom,text,btn,this);return;}
    if(this.pick){
      const right=wide?w-20:Math.min(w-16,268);
      btn(right-92,top+1,92,33,'导入球形',()=>this.importPhoto());
    }
    text('自由摆球   ·   '+title+'   /   '+(points.filter(Boolean).length-1)+' 颗目标球',18,top+42,14,muted,'left');
    const panelW=wide?Math.min(w*.43,445):Math.min(w,510),px=wide?w-panelW:(w-panelW)/2;
    const ty=top+67,by=wide?h-bottom-18:h-bottom-232;
    const left=wide?w-panelW:w;
    const scale=this.scale=Math.min((left-48)/2/(wide?L:W),(by-ty-24)/2/(wide?W:L));
    const cx=left/2,cy=(ty+by)/2;
    const xy=this.xy=([x,z])=>wide?[cx+x*scale,cy+z*scale]:[cx-z*scale,cy+x*scale];
    this.world=(x,y)=>wide?[(x-cx)/scale,(y-cy)/scale]:[(y-cy)/scale,(cx-x)/scale];
    const u=(wide?L:W)*scale,v=(wide?W:L)*scale;
    this.table={x:cx-u-12,y:cy-v-12,w:u*2+24,h:v*2+24};
    box(cx-u-14,cy-v-14,2*u+28,2*v+28,'#694337',16);
    box(cx-u-6,cy-v-6,2*u+12,2*v+12,pool(g)?'#18779a':'#158160',9);
    box(cx-u,cy-v,u*2,v*2,pool(g)?'#115f80':'#10654a',3);
    const line=(a,b,color)=>{
      c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
    };
    for(let j=-3;j<4;j++){
      const x=L*j/4;
      line(xy([x,-W]),xy([x,W]),j?'#ffffff24':'#ffffff52');
      for(const side of [-1,1])dot(...xy([x,side*(W+10/scale)]),1.6,gold);
    }
    for(let j=-1;j<2;j++)line(xy([-L,W*j/2]),xy([L,W*j/2]),j?'#ffffff24':'#ffffff52');
    for(const side of [-1,1])for(const k of [-1,0,1])dot(...xy([L*k,W*side]),g.bed.hole*scale+.8,'#031716');
    const ball=(i,x,y,a,ring)=>{
      const b=g.balls[i];
      if(ring)dot(x,y,a+3,gold,true);
      dot(x+.7,y+1,a,'#00151380');dot(x,y,a,b.tint);
      if(b.id>8)for(const k of [-1,1]){
        c.save();c.beginPath();c.arc(x,y,a,0,2*Math.PI);c.clip();
        c.fillStyle=cream;c.fillRect(x-a,y+k*.57*a,2*a,k*a);c.restore();
      }
      if(b.id&&a>=6){
        dot(x,y,a*.6,cream);text(b.id,x,y+.4,Math.min(a*.91,12),ink,'center',true);
      }else if(a>10&&!pool(g)&&i>=7)text(i-6,x,y,10,cream,'center',true);
      dot(x-a*.32,y-a*.52,a*.15,'#ffffff99');
    };
    const ghost=this.drag?.p;
    points.forEach((p,i)=>{if(p&&(!ghost||i!==id))ball(i,...xy(p),r*scale,i===id);});
    let error='';
    if(ghost){
      const [x,y]=xy(ghost);
      error=placeError(g,points,id,...ghost);
      const col=error?'#ff947e':mint;
      line([x-24,y],[x+24,y],col);line([x,y-24],[x,y+24],col);
      ball(id,x,y,r*scale,false);dot(x,y,r*scale+5,col,true);
      if(y>ty+47){dot(x,y-37,21,ink);ball(id,x,y-37,15,false);}
    }
    const start=wide?(ty+by)/2-126:h-bottom-209;
    const name=label(g,id)+(!pool(g)&&id>=7?' '+(id-6):'');
    text(error||this.message||('已选'+name+' · 拖动球，或选球后点台面'),px+panelW/2,start+4,14,error||this.message?'#ffb18b':mint);
    const rowW=panelW-32,x=px+16,n=this.order.length/2,cell=rowW/n;
    this.order.forEach((i,j)=>{
      const l=x+cell*(j%n),y=start+21+Math.floor(j/n)*38;
      box(l+1,y,cell-2,35,id===i?'#816234':points[i]?'#28554e':'#102e2c',7);
      ball(i,l+cell/2,y+17,Math.min(13,cell*.38),false);
      if(points[i])dot(l+cell-6,y+5,2,mint);
      this.buttons.push({x:l,y,w:cell,h:37,i});
    });
    const third=(rowW-14)/3;
    btn(x,start+103,third,38,'收起此球',()=>{
      this.palette=null;
      if(!id){this.message='母球需要留在台面上';return;}
      if(!points[id])return;
      const a=clone(points);a[id]=null;this.commit(a);
    });
    btn(x+third+7,start+103,third,38,'只留白球',()=>this.replace(points.map((p,i)=>i?null:p)));
    btn(x+2*third+14,start+103,third,38,'摆满全台',()=>this.replace(layout(new Practice(g.bed.mode))));
    btn(x,start+150,third*.74,45,'取消',()=>this.exit(null));
    btn(x+third*.74+7,start+150,third*.88,45,'撤销',()=>{
      if(this.history.length)this.points=this.history.pop();else this.message='已经是最初的球形';
    });
    btn(x+third*1.62+14,start+150,third*1.38,45,'保存并开练',()=>{
      if(!validLayout(g,points)){this.message=points.filter(Boolean).length<2?'先摆一颗目标球':'请移开重叠或贴近袋口的球';return;}
      this.exit(clone(points));
    },true);
  }
}
