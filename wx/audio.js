import {renderImpact,Rolling,motion} from '../src/acoustics.js';
import {voicePath} from '../src/voicepack.js';
// Keep a single commentary channel separate from the overlapping table impacts.
export function effects(api){
  let speaker;
  function silence(){
    const previous=speaker;speaker=null;
    if(previous)try{previous.stop();previous.destroy();}catch{}
  }
  function speak(voice,key,fail){
    silence();
    if(!key||voice==='off')return;
    try{
      const player=speaker=api.createInnerAudioContext();
      const release=()=>{
        if(speaker!==player)return;
        speaker=null;player.destroy();
      };
      player.onEnded(release);
      player.onError(()=>{if(speaker===player){release();fail?.();}});
      player.volume=.91;
      player.src=voicePath(voice,key);
      player.play();
    }catch{silence();fail?.();}
  }
  let context,bank,ready=false,last=0,count=0;
  const playing=new Set(),voices=[];
  const files=['cue','soft','cut','hard','drop','rail','rail-hard','chalk','miscue'];
  const roller=new Rolling(),cache=new Map();
  let fallbackRoll,rolling=false;
  function roll(g,view){
    const state=ready?motion(g,view):null;
    try{
      roller.update(context,context?.destination,bank?state:null);
      if(state&&!bank){
        if(!fallbackRoll){
          fallbackRoll=api.createInnerAudioContext();
          fallbackRoll.src='audio/roll.wav';fallbackRoll.loop=true;
        }
        fallbackRoll.volume=state.volume;
        if(!rolling||Math.abs(fallbackRoll.playbackRate-state.rate)>.08)fallbackRoll.playbackRate=state.rate;
        if(!rolling){fallbackRoll.play();rolling=true;}
      }else if(rolling){fallbackRoll.stop();rolling=false;}
    }catch{}
  }
  function unlock(){
    if(!ready){
      ready=true;
      try{
        context=api.createWebAudioContext?.();
        if(context){
          bank=new Int16Array(28608);
          files.slice(0,5).forEach((file,i)=>{
            const raw=api.getFileSystemManager().readFileSync('audio/'+file+'.wav');
            bank.set(new Int16Array(raw,44),i*4800);
          });
        }
      }catch{bank=null;}
    }
    try{if(context?.state==='suspended')context.resume();}catch{}
  }
  function play(type,normal,x,tangent=0,z=0,stamp=0,pool=true,space){
    if(!ready||normal<.06)return;
    const now=Date.now();
    if(now-last>24){count=0;last=now;}
    if(type==='ball'&&++count>4)return;
    const head=normal/(Math.hypot(normal,tangent)||1),force=1-Math.exp(-normal*.66);
    const i=type==='chalk'?7:type==='miscue'?8:type==='cue'?0:type==='rail'?(normal>1.7?6:5):type!=='ball'?4:head<.56?2:normal>2?3:1;
    const speed=type==='chalk'?1:.78+.25*force+.09*head;
    const volume=(type==='rail'?.38:.96)*(.58+.42*head)*Math.sqrt(force);
    if(bank){
      try{
        const source=context.createBufferSource(),amp=context.createGain();
        const intensity=normal<.42?.27:normal<.84?.64:normal<1.55?1.18:normal<2.7?2:normal<4.3?3.35:5.3;
        const angle=head<.5?2.5:head<.83?.85:0;
        const key=[type,intensity,angle,pool].join('/');
        if(!cache.has(key)){
          const wave=renderImpact(48000,type,intensity,intensity*angle,pool,bank);
          const buffer=context.createBuffer(1,wave.length,48000);
          buffer.getChannelData(0).set(wave);
          if(cache.size>=30)cache.delete(cache.keys().next().value);
          cache.set(key,buffer);
        }
        source.buffer=cache.get(key);
        source.playbackRate.value=.985+.033*force;
        amp.gain.value=(space?.gain??1)*Math.min(1.15,Math.sqrt(normal/intensity))/Math.sqrt(1+playing.size*.29);
        let pan;
        source.connect(amp);
        if(space&&context.createStereoPanner){
          try{pan=context.createStereoPanner();pan.pan.value=space.pan;}catch{pan=null;}
        }
        if(pan){amp.connect(pan);pan.connect(context.destination);}else amp.connect(context.destination);
        playing.add(source);
        source.onended=()=>{playing.delete(source);source.disconnect?.();amp.disconnect?.();pan?.disconnect?.();};
        source.start();return;
      }catch{bank=null;}
    }
    try{
      let voice=voices.find(v=>v.file===i&&v.audio.paused);
      if(!voice){
        if(voices.length>=8)voices.shift().audio.destroy();
        voice={file:i,audio:api.createInnerAudioContext()};voices.push(voice);
        voice.audio.src='audio/'+files[i]+'.wav';
      }
      voice.audio.volume=Math.min(1,volume*(space?.gain??1));voice.audio.playbackRate=speed;voice.audio.play();
    }catch{}
  }
  function pause(){
    roll(null);
    silence();
    for(const src of playing)try{src.stop();}catch{}
    playing.clear();for(const v of voices)v.audio.stop();
  }
  return {unlock,play,pause,speak,silence,roll,close(){pause();fallbackRoll?.destroy();voices.forEach(v=>v.audio.destroy());context?.close?.();}};
}
