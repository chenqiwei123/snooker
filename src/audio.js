import {MediaEffects,wavURL} from './media.js';
import {renderImpact,Rolling,rollWave,motion} from './acoustics.js';
export {profile} from './acoustics.js';
const roller=new Rolling();
let clothPlayer;
export function rolling(game,view){
  const state=muted||globalThis.document?.hidden?null:motion(game,view);
  try{
    roller.update(context,master,!usingMedia&&context?.state==='running'?state:null);
    if(usingMedia&&state){
      if(!clothPlayer){
        clothPlayer=new Audio();clothPlayer.loop=true;
        clothPlayer.src=wavURL(rollWave(24000),24000);
      }
      clothPlayer.volume=state.volume;clothPlayer.playbackRate=state.rate;
      if(clothPlayer.paused)clothPlayer.play()?.catch(()=>{});
    }else if(clothPlayer&&!clothPlayer.paused)clothPlayer.pause();
  }catch{}
}

let context,master,voices=0,epoch=0,lastHit=-1,bank;
let media,muted=false,compat=false,usingMedia=false,blocked=false,onStatus=()=>{};
let delayed,delayTimer,primed=false,lastStatus;
try{compat=localStorage.getItem('cuecraft-compat')==='on';}catch{}
export function compatible(){return compat;}
export function observe(fn){onStatus=fn;}
function report(ok){
  if(muted||globalThis.document?.hidden)return;
  blocked=!ok;
  const status=ok?(usingMedia?'media':'ready'):'blocked';
  if(status===lastStatus)return;
  lastStatus=status;onStatus(status);
}
function clearDelayed(){
  clearTimeout(delayTimer);delayed=null;
}
function flush(){
  const next=delayed;
  clearDelayed();
  if(next&&!muted&&performance.now()-next.time<250)play(...next.args);
}
function useMedia(){
  if(muted||globalThis.document?.hidden)return;
  if(master)master.gain.value=0;
  usingMedia=true;
  try{
    if(!media)media=new MediaEffects(samples,ok=>{if(usingMedia)report(ok);});
    if(delayed)flush();
    else{media.prime();primed=true;}
  }catch{clearDelayed();report(false);}
}
export function setCompatible(value){
  mute();
  compat=value;
  try{localStorage.setItem('cuecraft-compat',value?'on':'off');}catch{}
  usingMedia=false;
  enable();
}
// Five isolated mono attacks. The build embeds the 48 kHz PCM for offline play.
export function installPCM(bytes){
  bank=new Int16Array(Uint8Array.from(bytes).buffer);
}
export function unpackPCM(base64){
  const raw=atob(base64),pcm=new Int16Array(raw.length);
  let count=0,sample=0,slope=0;
  for(let i=0;i<raw.length;){
    let n=0,shift=0,byte;
    do{
      byte=raw.charCodeAt(i++);
      n|=(byte&127)<<shift;shift+=7;
    }while(byte&128);
    slope+=(n>>>1)^-(n&1);
    sample+=slope;pcm[count++]=sample;
  }
  return pcm.subarray(0,count);
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
  const el=document.getElementById('foley');
  if(!el)return;
  bank=unpackPCM(el.textContent);
  media?.sounds.clear();
  el.remove();
},{once:true});
function createContext(){
  const Constructor=window.AudioContext||window.webkitAudioContext;
  const ctx=new Constructor();
  try{
    const input=ctx.createGain(),output=ctx.createDynamicsCompressor();
    output.threshold.value=-12;output.knee.value=9;output.ratio.value=6;
    output.attack.value=.001;output.release.value=.11;
    input.connect(output);output.connect(ctx.destination);
    if(ctx.createDelay&&ctx.createBiquadFilter){
      for(const [seconds,amount] of [[.012,.115],[.023,.076],[.041,.044],[.069,.024]]){
        const bounce=ctx.createDelay(.1),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
        filter.frequency.value=3500;bounce.delayTime.value=seconds;gain.gain.value=amount;
        input.connect(bounce);bounce.connect(filter);filter.connect(gain);gain.connect(output);
      }
    }
    context=ctx;master=input;primed=false;voices=0;
    ctx.onstatechange=()=>{
      if(ctx!==context||muted||usingMedia)return;
      if(ctx.state==='running'){report(true);flush();}
      else primed=false;
    };
  }catch(e){ctx.close?.()?.catch(()=>{});throw e;}
}

export function enable(){
  muted=false;
  if(globalThis.document?.hidden)return;
  if(blocked)lastStatus=undefined;
  if(compat||usingMedia){
    if(!usingMedia||blocked||!primed)useMedia();
    return;
  }
  try{
    if(!context||context.state==='closed')createContext();
    master.gain.value=1;
    const ctx=context;
    if(ctx.state!=='running'){
      // iOS may report "interrupted" after leaving WeChat or taking a call.
      const failed=()=>{
        if(ctx===context&&!muted&&!usingMedia&&ctx.state!=='running')useMedia();
      };
      ctx.resume().then(()=>{
        if(ctx===context&&!muted&&!usingMedia&&ctx.state==='running'){report(true);flush();}
      },failed);
    }
    if(!primed||ctx.state!=='running'){
      // Start a real node within the gesture, before the backswing animation.
      const node=ctx.createBufferSource();
      node.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
      node.connect(master);node.start(0);
      primed=true;
      if(ctx.state==='running')report(true);
    }
  }catch{useMedia();}
}
export function recover(){
  if(!muted&&(blocked||!primed||!usingMedia&&context?.state!=='running'))enable();
}
export function pause(){
  rolling(null);
  clearDelayed();
  primed=false;lastStatus=undefined;
  media?.stop();
  if(master)master.gain.value=0;
}
export function mute(){muted=true;pause();}

export function samples(rate,type,normal,tangent=0,pool=false){
  return renderImpact(rate,type,normal,tangent,pool,bank);
}
export function play(type,normal,x,tangent=0,z=0,stamp=0,pool=false,space){
  if(muted||globalThis.document?.hidden)return;
  if(usingMedia){
    // A rack can produce many simultaneous contacts. Keep the first attack audible.
    if(type==='cue'||!stamp)lastHit=-1;
    if(type==='ball'){
      if(stamp-lastHit<.015)return;
      lastHit=stamp;
    }
    media?.play(type,normal,tangent,pool);return;
  }
  if(!context)return;
  if(context.state!=='running'){
    // Preserve the first cue or audition while resume() is pending. Never replay stale impacts.
    if(!delayed){
      delayed={args:[type,normal,x,tangent,z,stamp,pool,space],time:performance.now()};
      delayTimer=setTimeout(useMedia,160);
    }
    return;
  }
  try{webEffect(type,normal,x,tangent,stamp,pool,space);}
  catch{
    useMedia();
    media?.play(type,normal,tangent,pool);
  }
}
function webEffect(type,normal,x,tangent,stamp,pool,space){
  const now=context.currentTime;
  if(type==='cue'||!stamp){epoch=now+.008;lastHit=-1;}
  if(type==='ball'&&(voices>=14||(stamp-lastHit<.003&&normal<.55)))return;
  let when=Math.max(now,Math.min(now+.08,epoch+stamp));
  if(type==='ball'){
    lastHit=stamp;
    when+=Math.min(.017,.0014*voices);
  }
  const rate=context.sampleRate,data=samples(rate,type,normal,tangent,pool);
  const buffer=context.createBuffer(1,data.length,rate);
  buffer.getChannelData(0).set(data);
  const source=context.createBufferSource(),pan=context.createStereoPanner?.(),gain=context.createGain();
  source.buffer=buffer;
  gain.gain.value=(space?.gain??.96)/Math.sqrt(1+.33*voices);
  source.connect(gain);
  if(pan){
    pan.pan.value=Math.max(-.9,Math.min(space?.pan??x*.51,.9));
    gain.connect(pan);pan.connect(master);
  }else gain.connect(master);
  const ctx=context;
  source.onended=()=>{if(ctx===context)voices--;pan?.disconnect();};
  source.start(when);voices++;
}
