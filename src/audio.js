import {MediaEffects} from './media.js';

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
const tau=Math.PI*2;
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
  clearDelayed();
  primed=false;lastStatus=undefined;
  media?.stop();
  if(master)master.gain.value=0;
}
export function mute(){muted=true;pause();}

// Frequencies and decay times are sound-design parameters, in Hz and seconds.
export function profile(type,normal,tangent=0,pool=false){
  const head=normal/(Math.hypot(normal,tangent)||1);
  const force=1-Math.exp(-normal*.64);
  const bright=.23+.49*force+.28*head;
  const pitch=(pool?.93:1)*(.82+.25*bright);
  const body={
    ball:[[1260,.0027,.45],[2380,.0035,.69],[3790,.0022,bright*.6],[6340,.0016,bright*.39]],
    cue:[[330,.011,.45],[720,.006,.55],[1650,.003,.5],[4100,.002,.35*bright]],
    rail:[[104,.022,.39],[212,.014,.64],[438,.007,.35],[1020,.003,.17]],
    pocket:[[94,.032,.45],[194,.018,.67],[375,.012,.41],[833,.007,.27]]
  }[type];
  const level=(type==='pocket'?.17+.19*force:.36*Math.pow(force,.58))*(.64+.36*head);
  return {body,level,bright,pitch,head};
}
export function samples(rate,type,normal,tangent=0,pool=false){
  const {body,level,bright,pitch,head}=profile(type,normal,tangent,pool);
  const len={ball:.125,cue:.125,rail:.16,pocket:.26}[type];
  const index=type==='cue'?0:type==='ball'?(head<.55?2:normal>2?3:1):4;
  const ratio=(type==='rail'?1.53:1)*pitch*48000/rate;
  const mix=type==='ball'?.88:type==='cue'?.78:type==='rail'?.32:.66;
  const wave=new Float32Array(Math.ceil(rate*len));
  let seed=8831,low=0;
  for(let i=0;i<wave.length;i++){
    const t=i/rate;
    let v=0;
    for(const [f,d,a] of body)v+=a*Math.sin(t*tau*f*pitch)*Math.exp(-t/(d*(.68+.5*bright)));
    const rnd=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1;
    low+=(rnd-low)*(type==='ball'?.64:type==='cue'?.32:.12);
    const scrape=type==='ball'?(.15+.58*(1-head)):type==='pocket'?.62:.33;
    v+=low*(.72*Math.exp(-t/.0014)+scrape*Math.exp(-t/(type==='ball'?.004:.012)));
    if(type==='pocket'){
      // Ball in the leather jaws, then two softer net/return impacts.
      for(const [start,amp] of [[.052,.52],[.126,.28]]){
        if(t>start)v+=amp*(Math.sin((t-start)*tau*312)+low*2)*Math.exp(-(t-start)/.018);
      }
    }
    if(bank){
      const offset=i*ratio,k=Math.floor(offset),j=index*4800+k;
      const sample=k<(index===4?9407:4799)?(bank[j]+(bank[j+1]-bank[j])*(offset-k))/32768:0;
      v=v*(1-mix)+sample*mix*(type==='ball'?2.3:1.65);
    }
    wave[i]=v*level;
  }
  return wave;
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
