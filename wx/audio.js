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
  const files=['cue','soft','cut','hard','drop'];
  function unlock(){
    if(!ready){
      ready=true;
      try{
        context=api.createWebAudioContext?.();
        if(context){
          bank=files.map(file=>{
            const raw=api.getFileSystemManager().readFileSync('audio/'+file+'.wav');
            const pcm=new Int16Array(raw,44);
            const buffer=context.createBuffer(1,pcm.length,48000),data=buffer.getChannelData(0);
            for(let i=0;i<pcm.length;i++)data[i]=pcm[i]/32768;
            return buffer;
          });
        }
      }catch{bank=null;}
    }
    try{if(context?.state==='suspended')context.resume();}catch{}
  }
  function play(type,normal,x,tangent=0){
    if(!ready||normal<.06)return;
    const now=Date.now();
    if(now-last>24){count=0;last=now;}
    if(type==='ball'&&++count>4)return;
    const head=normal/(Math.hypot(normal,tangent)||1),force=1-Math.exp(-normal*.66);
    const i=type==='cue'?0:type!=='ball'?4:head<.56?2:normal>2?3:1;
    const speed=(type==='rail'?1.54:1)*(.84+.15*force+.07*head);
    const volume=(type==='rail'?.38:.96)*(.58+.42*head)*Math.sqrt(force);
    if(bank){
      try{
        const source=context.createBufferSource(),amp=context.createGain();
        source.buffer=bank[i];source.playbackRate.value=speed;amp.gain.value=volume;
        source.connect(amp);amp.connect(context.destination);playing.add(source);
        source.onended=()=>{playing.delete(source);source.disconnect?.();amp.disconnect?.();};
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
      voice.audio.volume=volume;voice.audio.playbackRate=speed;voice.audio.play();
    }catch{}
  }
  function pause(){
    silence();
    for(const src of playing)try{src.stop();}catch{}
    playing.clear();for(const v of voices)v.audio.stop();
  }
  return {unlock,play,pause,speak,silence,close(){pause();voices.forEach(v=>v.audio.destroy());context?.close?.();}};
}
