import {renderImpact,rollWave} from './src/acoustics.js';
import { build } from 'esbuild';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { name, slogan, bio } from './wx/brand.js';
import { voiceAssets } from './build-voices.mjs';
const voiceFiles=await voiceAssets();

const root='微信版',licence=await readFile('node_modules/three/LICENSE','utf8');
const gameAppId='wxf74e1e3e8e5d21da';
const foley=await readFile('src/foley.wav');
const json=(file,values)=>writeFile(file,JSON.stringify(values,null,2)+'\n');

async function project(game){
  const dir=root+'/'+(game?'minigame':'miniprogram');
  const entry=game?'game.js':'pages/table/index.js';
  await mkdir(dir+'/audio',{recursive:true});
  if(!game)await mkdir(dir+'/pages/table',{recursive:true});
  let old;
  try{old=JSON.parse(await readFile(dir+'/project.config.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
  // Never let the mini game AppID leak into the mini program folder: WeChat packs that project
  // as a game and every page file (app.wxss, app.json, pages/*) fails the source package check.
  const keep=old?.appid&&(!game?old.appid!==gameAppId:true)?old.appid:null;
  await json(dir+'/project.config.json',{
    description:name,projectname:game?name:name+'-小程序',
    appid:keep||(game?gameAppId:''),compileType:game?'game':'miniprogram',
    setting:{es6:false,enhance:false,minified:false,urlCheck:true,uploadWithSourceMap:false}
  });
  if(game)await json(dir+'/game.json',{deviceOrientation:'portrait',showStatusBar:false});
  else{
    await json(dir+'/app.json',{pages:['pages/table/index'],window:{
      navigationBarTitleText:name,navigationStyle:'custom',navigationBarTextStyle:'white',backgroundColor:'#061c19',pageOrientation:'portrait'
    }});
    await writeFile(dir+'/app.js','App({});\n');
    await writeFile(dir+'/app.wxss','page, canvas {width:100%;height:100%;margin:0;background:#061c19;overflow:hidden;} canvas {display:block;width:100vw;height:100vh;}\n');
    await json(dir+'/pages/table/index.json',{disableScroll:true});
    await writeFile(dir+'/pages/table/index.wxml','<canvas type="2d" id="table" bindtouchstart="start" catchtouchmove="move" bindtouchend="end" bindtouchcancel="cancel"></canvas>\n');
  }
  await copyFile('wx/logo.png',dir+'/logo.png');
  for(const voice of ['m','f','en','ef'])await mkdir(dir+'/voices/'+voice,{recursive:true});
  for(const path of Object.keys(voiceFiles))await copyFile('src/'+path,dir+'/'+path);
  // Split the five existing recorded hits into individual packaged sound assets.
  for(const [i,file] of ['cue','soft','cut','hard','drop'].entries()){
    const raw=foley.subarray(44+i*9600,i===4?undefined:44+(i+1)*9600);
    const wav=Buffer.concat([foley.subarray(0,44),raw]);
    wav.writeUInt32LE(wav.length-8,4);wav.writeUInt32LE(raw.length,40);
    await writeFile(dir+'/audio/'+file+'.wav',wav);
  }
  for(const [name,pcm] of [['rail',renderImpact(24000,'rail',.79)],['rail-hard',renderImpact(24000,'rail',3.9)],['roll',rollWave(24000)],['chalk',renderImpact(24000,'chalk',1.8)],['miscue',renderImpact(24000,'miscue',2.5)]]){
    const wav=Buffer.alloc(44+pcm.length*2);foley.copy(wav,0,0,44);
    wav.writeUInt32LE(wav.length-8,4);wav.writeUInt32LE(24000,24);wav.writeUInt32LE(48000,28);wav.writeUInt32LE(wav.length-44,40);
    pcm.forEach((v,i)=>wav.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+i*2));
    await writeFile(dir+'/audio/'+name+'.wav',wav);
  }
  const result=await build({
    entryPoints:[game?'wx/game.js':'wx/page.js'],outfile:dir+'/'+entry,metafile:true,bundle:true,minify:true,
    target:'es2018',format:'iife',charset:'utf8',legalComments:'inline',banner:{js:'/* Three.js\n'+licence+'*/'},
    inject:['wx/surface.js'],define:{
      'document.createElement':'canvasElement','document.createElementNS':'createElementNS',
      'performance.now':'gameTime',
      'innerHeight':'wxHeight','innerWidth':'wxWidth','devicePixelRatio':'wxPixelRatio',
      'globalThis.innerHeight':'wxHeight','globalThis.innerWidth':'wxWidth'
    }
  });
  console.log(dir,Math.round(Object.values(result.metafile.outputs)[0].bytes/1024)+' KiB JS');
}
await project(true);
await project(false);
await writeFile(root+'/微信介绍.txt',name+'\n\n'+slogan+'\n\n'+bio+'\n');

// Browser-only local preview. Nothing in these adapters is included in either WeChat package.
const assets={...voiceFiles};
for(const sound of ['cue','soft','cut','hard','drop','rail','rail-hard','roll','chalk','miscue']){
  const file='audio/'+sound+'.wav';
  assets[file]=(await readFile(root+'/minigame/'+file)).toString('base64');
}
const picker=await build({stdin:{contents:"import {pickPhoto} from './src/photo-web.js';window.openLayoutPhoto=pickPhoto;",resolveDir:process.cwd()},bundle:true,write:false,minify:true,target:'es2018'});
const game=picker.outputFiles[0].text+(await readFile(root+'/minigame/game.js','utf8')),icon=await readFile('wx/logo.png');
const html=(await readFile('wx/preview.html','utf8')).replaceAll('__NAME__',name).replaceAll('__SLOGAN__',slogan)
  .replace('__ICON__',icon.toString('base64')).replace('__AUDIO__',JSON.stringify(assets))
  .replace('/*GAME*/',()=>game.replaceAll('</script','<\\/script'));
await writeFile(root+'/本地试玩.html',html);
