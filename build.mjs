import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
const read=p=>readFile(p,'utf8');
const license=await read('node_modules/three/LICENSE');
const result=await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,legalComments:'inline',banner:{js:'/* Three.js\n'+license+'*/'},target:'es2020',format:'iife'});
const styles=(await read('src/style.css'))+'\n'+(await read('src/club.css'));
const html=(await read('src/shell.html')).replace('/*STYLE*/',()=>styles).replace('/*GAME*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'));
await writeFile('index.html',html);
console.log('Built offline index.html');
