import { build } from 'esbuild';
import { voiceAssets } from './build-voices.mjs';
import { name } from './wx/brand.js';
import { readFile, writeFile } from 'node:fs/promises';
const read=p=>readFile(p,'utf8');
const license=await read('node_modules/three/LICENSE');
// The change in slope of the waveform is usually small. Store it losslessly
// as ZigZag unsigned varints instead of shipping two bytes for every sample.
function packPCM(pcm){
  const bytes=[];
  let last=0,slope=0;
  for(let i=0;i<pcm.length;i+=2){
    const sample=pcm.readInt16LE(i),delta=sample-last,change=delta-slope;
    let n=(change<<1)^(change>>31);
    while(n>=128){bytes.push((n&127)|128);n>>>=7;}
    bytes.push(n);
    last=sample;slope=delta;
  }
  return Buffer.from(bytes).toString('base64');
}
const foley=packPCM((await readFile('src/foley.wav')).subarray(44));
const result=await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,legalComments:'inline',banner:{js:'/* Three.js\n'+license+'*/'},target:'es2020',format:'iife'});
const styles=(await read('src/style.css'))+'\n'+(await read('src/club.css'))+'\n'+(await read('src/cinema.css'));
// Keep the standalone download, but let the browser run the table before the PCM tail arrives.
const voices=await voiceAssets();
const html=(await read('src/shell.html')).replaceAll('__NAME__',name).replace('/*STYLE*/',()=>styles)
  .replace('/*VOICES*/',()=>JSON.stringify(voices))
  .replace('/*GAME*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'))
  .replace('/*FOLEY*/',()=>foley);
await writeFile('index.html',html);
console.log('Built offline index.html');
