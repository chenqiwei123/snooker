import {readFile} from 'node:fs/promises';
import {lines,voicePath} from './src/voicepack.js';

export async function voiceAssets(){
  const files={};
  for(const voice of ['m','f','en','ef'])for(const key of Object.keys(lines)){
    const path=voicePath(voice,key);
    files[path]=(await readFile('src/'+path)).toString('base64');
  }
  return files;
}
