import {pickPhoto} from './photo-web.js';
import {Board} from './board.js';

export function editBoard(g,points,save,choose=false){
  const dialog=document.createElement('dialog'),canvas=document.createElement('canvas');
  dialog.setAttribute('aria-label','自由摆球');
  dialog.style.cssText='padding:0;margin:auto;border:0;border-radius:16px;max-width:100vw;max-height:100dvh;background:#071d1b;overflow:hidden';
  canvas.style.cssText='display:block;touch-action:none;position:static;cursor:grab';
  dialog.appendChild(canvas);document.body.appendChild(dialog);
  const c=canvas.getContext('2d'),board=new Board(g,points,draft=>{
    dialog.close();
    if(draft)save(draft);
  });
  let scale,w,h;
  function draw(){board.draw(c,w,h,16,12);}
  function fit(){
    const width=Math.min(1140,innerWidth),height=Math.min(890,innerHeight);
    scale=width>height?Math.min(width/890,height/465,1.25):Math.min(width/390,height/670,1.32);
    w=width/scale;h=height/scale;
    const dpi=Math.min(2,devicePixelRatio);
    dialog.style.width=width+'px';dialog.style.height=height+'px';
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    canvas.width=width*dpi;canvas.height=height*dpi;
    c.setTransform(scale*dpi,0,0,scale*dpi,0,0);
    board.drag=null;draw();
  }
  board.pick=pickPhoto;board.repaint=()=>{if(dialog.open)draw();};
  dialog.onclose=()=>{window.removeEventListener('resize',fit);dialog.remove();};
  for(const [type,method] of [['pointerdown','start'],['pointermove','move'],['pointerup','end']]){
    canvas.addEventListener(type,e=>{
      if(!e.isPrimary||method!=='start'&&!board.drag)return;
      if(method==='start')canvas.setPointerCapture(e.pointerId);
      const bounds=canvas.getBoundingClientRect();
      board[method]((e.clientX-bounds.left)/scale,(e.clientY-bounds.top)/scale);
      if(dialog.open)draw();
    });
  }
  canvas.onpointercancel=()=>{board.drag=null;draw();};
  dialog.showModal();window.addEventListener('resize',fit);fit();if(choose)board.importPhoto();
}
