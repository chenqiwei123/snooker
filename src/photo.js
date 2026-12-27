import {findBed,recognize,homography,wideBed} from './recognition.js';
import {clamp} from './game.js';

export function raster(image,makeCanvas){
  const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
  if(!w||!h||Math.min(w,h)<96)throw Error('请选更清晰的全台照片');
  const k=Math.min(1,1440/Math.max(w,h)),width=Math.round(k*w),height=Math.round(k*h);
  const canvas=makeCanvas(width,height);
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0,width,height);
  const data=ctx.getImageData(0,0,width,height).data;
  return {width,height,data,canvas};
}
export class Photo{
  constructor(g,image){
    this.image=image;
    const {width:w,height:h}=image;
    const q=findBed(image);
    this.corners=q||[[.1*w,.1*h],[.9*w,.1*h],[.9*w,.9*h],[.1*w,.9*h]];
    this.game=g;
    if(q)this.scan();
    else{this.message='未定位台面，请先拖动四角校准';this.result=null;}
  }
  get wide(){return this.orientation??wideBed(this.corners);}
  scan(){
    try{
      this.result=recognize(this.game,this.image,this.corners,this.wide);
      const r=this.result;
      this.message='识别 '+r.count+' 颗'+(r.hasCue?' · 请核对球色和位置':' · 未识别白球，请补放')+(r.skipped?' · 待核对 '+r.skipped+' 处':'');
    }catch(e){this.result=null;this.message=e.message||'识别失败，请换一张全台图';}
  }
  move(i,x,y){
    const {left,top,scale,image:{width:w,height:h}}=this;
    this.corners[i]=[clamp((x-left)/scale,0,w-1),clamp((y-top)/scale,0,h-1)];
    this.result=null;this.message='对准台呢内沿，松开重新识别';
  }
  draw(c,w,h,top,bottom,text,btn,board){
    const {width:iw,height:ih,canvas}=this.image;
    const maxY=h-bottom-112;
    this.scale=Math.min((w-48)/iw,(maxY-top-97)/ih);
    const sw=iw*this.scale,sh=ih*this.scale;
    this.left=(w-sw)/2;this.top=(maxY+top+72-sh)/2;
    const xy=([x,y])=>[this.left+x*this.scale,this.top+y*this.scale];
    btn((w>h?w-20:Math.min(w-16,268))-104,top+1,104,33,this.wide?'长边 横向':'长边 纵向',()=>{
      this.orientation=!this.wide;this.scan();
    });
    text('拖动四角对准台呢内沿，方向不对可切换长边',w/2,top+55,14,'#a5c9be');
    c.drawImage(canvas,this.left,this.top,sw,sh);
    const corners=this.corners.map(xy);
    c.beginPath();c.moveTo(...corners[0]);for(const p of corners.slice(1))c.lineTo(...p);
    c.closePath();c.lineWidth=2;c.strokeStyle='#6cffce';c.stroke();
    if(this.result){
      const {L,W}=this.game.bed;
      const [a,b,d,e]=corners;
      const map=homography(this.wide?corners:[b,d,e,a]);
      this.result.points.forEach((point,i)=>{
        if(!point||(!i&&!this.result.hasCue))return;
        let [u,v]=point;
        const cam=this.result.camera,r=this.game.bed.r;
        if(cam){u+=(u-cam.x)*r/(cam.h-r);v+=(v-cam.z)*r/(cam.h-r);}
        const [x,y]=map(.5+u/(2*L),.5+v/(2*W));
        c.strokeStyle=i?'#ffd274':'#fff';c.lineWidth=1.5;
        c.beginPath();c.arc(x,y,Math.max(6,Math.max(sw,sh)*.013),0,Math.PI*2);c.stroke();
      });
    }
    corners.forEach(([x,y],corner)=>{
      c.fillStyle='#103e32';c.strokeStyle='#7effdc';c.lineWidth=2;
      c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.fill();c.stroke();
      text(corner+1,x,y+1,12,'#fff');board.buttons.push({x:x-23,y:y-23,w:46,h:46,corner});
    });
    const base=h-bottom;
    text(this.message,w/2,base-93,14,this.result?'#71edc4':'#ffbb8a');
    text('仅本机识别 · 确认后可继续拖动修正',w/2,base-69,13,'#a3c6be');
    const third=(w-46)/3;
    btn(16,base-52,third,42,'取消',()=>{board.photo=null;board.message='';});
    btn(23+third,base-52,third,42,'换图',()=>board.importPhoto());
    btn(30+2*third,base-52,third,42,this.result?'应用球形':'重新识别',()=>{
      if(!this.result){this.scan();return;}
      board.replace(this.result.points);board.photo=null;board.imported=true;
      board.message=this.result.hasCue?'已摆球 · 点球盘再点台上球可更正球号':'白球为暂放位置，请移动到正确位置';
    },!!this.result);
  }
}
