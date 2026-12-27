import {raster} from './photo.js';

export function pickPhoto(){
  return new Promise((resolve,reject)=>{
    const input=document.createElement('input');
    input.type='file';input.accept='image/jpeg,image/png,image/webp,image/bmp';
    input.hidden=true;
    (document.querySelector('dialog[open]:last-of-type')||document.body).appendChild(input);
    const clear=()=>{input.remove();window.removeEventListener('focus',refocus);};
    const refocus=()=>setTimeout(()=>{if(input.isConnected&&!input.files?.length){clear();resolve(null);}},600);
    window.addEventListener('focus',refocus,{once:true});
    input.oncancel=()=>{clear();resolve(null);};
    input.onchange=async()=>{
      const file=input.files?.[0];clear();
      if(!file){resolve(null);return;}
      const path=URL.createObjectURL(file);
      try{
        const img=new Image();
        await new Promise((ready,fail)=>{img.onload=ready;img.onerror=fail;img.src=path;});
        resolve(raster(img,()=>document.createElement('canvas')));
      }catch{reject(Error('请选择清晰的 JPG 或 PNG 图片'));}
      finally{URL.revokeObjectURL(path);}
    };
    try{input.click();}catch(error){clear();reject(error);}
  });
}
