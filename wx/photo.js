import {raster} from '../src/photo.js';

export function photoFromAlbum(api,source){
  if(api.pickLayoutPhoto)return api.pickLayoutPhoto();
  return new Promise((resolve,reject)=>{
    const fail=e=>/cancel/i.test(e?.errMsg||'')?resolve(null):reject(Error('无法读取图片，请检查相册权限'));
    function success(res){
      const path=res.tempFiles?.[0]?.tempFilePath||res.tempFilePaths?.[0];
      if(!path){fail();return;}
      const image=source?.createImage?.()||api.createImage?.();
      if(!image){fail();return;}
      image.onerror=fail;
      image.onload=()=>{
        try{
          resolve(raster(image,(width,height)=>api.createCanvas?.()||
            api.createOffscreenCanvas({type:'2d',width,height})));
        }catch{reject(Error('读取失败，请改用清晰的 JPG 或 PNG'));}
      };
      image.src=path;
    }
    const args={count:1,sourceType:['album'],sizeType:['original'],success,fail};
    if(api.chooseMedia){
      const fallback=e=>{
        if(api.chooseImage&&/unsupported|not support|not implement|未支持|不支持/i.test(e?.errMsg||e?.message||''))api.chooseImage(args);
        else fail(e);
      };
      try{api.chooseMedia({...args,mediaType:['image'],fail:fallback});}catch(e){fallback(e);}
    }
    else if(api.chooseImage)api.chooseImage(args);
    else reject(Error('当前环境不支持选图，可手动摆球'));
  });
}
