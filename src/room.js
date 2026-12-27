import {name} from '../wx/brand.js';
import * as T from 'three';
import { canvasMap } from './materials.js';
import { mesh } from './table.js';

// A painted interior on four inward-facing walls stays in perspective when orbiting.
// The soft focus keeps distant surfaces separate from the aim plane.
function interior(c,w,h,scale){
  c.scale(scale,scale);
  const rect=(x,y,a,b,fill)=>{c.fillStyle=fill;c.fillRect(x,y,a,b);};
  function light(x,y,rx,ry,col){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,.02,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,'transparent');
    rect(-1,-1,2,2,g);c.restore();
  }
  function stripe(x,y,width,height,colors,side=false){
    const grad=c.createLinearGradient(x,y,side?x+width:x,side?y:y+height);
    colors.forEach((k,i)=>grad.addColorStop(i/(colors.length-1),k));
    rect(x,y,width,height,grad);
  }
  const mahogany=['#0d0908','#482416','#2c1912','#110d0a','#211710'];
  const gold=['#45230f','#cf9452','#ffda8c','#593215','#9b5e24'];
  rect(0,0,w,h,'#161d1b');
  for(let x=0;x<w;x+=12){
    rect(x,0,3,h,'#0a100e55');rect(x+4,0,1,h,'#ffffff0c');
  }
  rect(0,790,w,490,'#1c100b');
  for(let x=0;x<w;x+=192){
    stripe(x,805,190,460,mahogany,true);
    stripe(x+12,830,165,393,mahogany);
    rect(x+20,843,148,372,'#20120e');
    stripe(x+17,827,156,6,gold);
  }
  stripe(0,764,w,45,mahogany);stripe(0,776,w,3,gold);
  stripe(0,1186,w,94,mahogany);
  for(let x=192;x<w;x+=768){
    light(x,488,447,675,'#e4963f80');
    light(x,620,240,387,'#e3a65768');
    stripe(x-17,377,34,200,mahogany,true);
    stripe(x-4,378,8,175,gold,true);
    c.save();
    c.shadowBlur=50*scale;c.shadowColor='#ffb350';
    stripe(x-16,398,32,137,['#d98d3e','#fff0a5','#fffde9','#ffe298','#d2833c'],true);
    c.restore();
    stripe(x-20,390,40,13,gold,true);stripe(x-20,531,40,15,gold,true);
    light(x,468,123,189,'#ffc36455');
  }
  for(const x of [570,2502]){
    rect(x-103,422,211,510,'#100b09');
    for(let j=-3;j<=3;j++){
      stripe(x+j*24-5,453,10,358,['#60402a','#c79562','#644431'],true);
      stripe(x+j*24-6,798,12,109,mahogany,true);
    }
    for(const y of [504,860,906])stripe(x-112,y,224,22,mahogany);
    stripe(x-110,511,220,2,gold);
  }
  for(const x of [1308,2076]){
    light(x,425,280,425,'#b99c6633');
    rect(x-195,308,390,310,'#100c09');
    rect(x-184,319,368,288,'#926739');rect(x-180,323,360,280,'#2a2015');
    rect(x-157,346,314,234,'#08130e');
    c.save();c.translate(x,460);
    c.fillStyle='#ae844b';c.strokeStyle='#ae844b';c.lineWidth=4;
    c.beginPath();c.moveTo(0,-74);c.lineTo(-48,8);c.lineTo(48,8);c.closePath();c.stroke();
    for(let [a,b] of [[0,-42],[-16,-13],[16,-13]]){c.beginPath();c.arc(a,b,13,0,Math.PI*2);c.fill();}
    c.textAlign='center';c.font='bold 38px sans-serif';c.fillText(name,0,70);c.restore();
  }
  for(let x=0;x<w;x+=768){
    light(x+340,1132,387,200,'#030303da');
    stripe(x+49,828,583,267,['#100c0c','#3d221c','#221312','#130a09','#0a0707']);
    for(let i=0;i<11;i++)for(let j=0;j<3;j++){
      const a=x+79+i*50+(j%2)*22,b=846+j*39;
      light(a,b,34,23,'#a65a352f');light(a+12,b+16,17,17,'#030201e6');
    }
    stripe(x+46,994,595,104,['#1d100f','#4c2920','#261313','#0b0707']);
    for(const a of [x+25,x+600])stripe(a,950,66,196,['#0a0606','#361c18','#120c0b'],true);
  }
  stripe(0,0,w,860,['#060706','#07080991','#08090a11','#06060855']);
  stripe(0,0,w,h,['#000b','#0000','#0000','#060606c4'],true);
  c.setTransform(1,0,0,1,0,0);
  if(!c.canvas||!('filter' in c))return;
  c.filter='blur('+(3*scale)+'px)';c.drawImage(c.canvas,0,0);c.filter='none';
}
export function room(scene){
  // The wall is intentionally out of focus. Match its texture to the display.
  const scale=Math.max(innerWidth,innerHeight)<=1200?.5:1;
  const map=canvasMap(3072*scale,1280*scale,c=>interior(c,3072,1280,scale));
  map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map});
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    const wall=mesh(scene,new T.PlaneGeometry(9.6,4),mat,-4.8*Math.sin(a),1.16,-4.8*Math.cos(a));
    wall.rotation.y=a;
  }
}
