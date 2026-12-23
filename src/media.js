// Keep the compatibility path self-contained, including when index.html is offline.
export function wavURL(samples,rate){
  const bytes=new Uint8Array(44+samples.length*2),data=new DataView(bytes.buffer);
  const word=(i,n)=>data.setUint16(i,n,true);
  const long=(i,n)=>data.setUint32(i,n,true);
  for(const [offset,text] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']]){
    for(let i=0;i<text.length;i++)bytes[offset+i]=text.charCodeAt(i);
  }
  long(4,bytes.length-8);long(16,16);word(20,1);word(22,1);
  long(24,rate);long(28,rate*2);word(32,2);word(34,16);long(40,bytes.length-44);
  samples.forEach((v,i)=>word(44+2*i,Math.round(32767*Math.max(-1,Math.min(1,v)))));
  let binary='';
  for(let i=0;i<bytes.length;i+=4096)binary+=String.fromCharCode(...bytes.subarray(i,i+4096));
  return 'data:audio/wav;base64,'+btoa(binary);
}

// Reuse the same elements that received play() inside the user's tap.
export class MediaEffects{
  constructor(sample,onResult){
    this.sample=sample;this.onResult=onResult;
    this.sounds=new Map();
    this.channels=Array.from({length:4},()=>new Audio());
    this.index=0;
    this.silence=wavURL(new Float32Array(480),48000);
  }
  start(channel,url){
    // Older play promises can settle after a new sound took over the same channel.
    const ticket=this.latest={};
    const result=ok=>{
      if(this.latest===ticket)this.onResult(ok);
    };
    try{
      if(channel.src!==url)channel.src=url;
      else channel.currentTime=0;
      const playback=channel.play();
      if(playback)playback.then(()=>result(true),()=>result(false));
      else result(true);
    }catch{result(false);}
  }
  prime(){
    for(const channel of this.channels)this.start(channel,this.silence);
  }
  play(type,normal,tangent,pool){
    // A small fixed set of WAVs avoids encoding on every collision in a break.
    const thin=type==='ball'&&normal<Math.abs(tangent)*.66;
    const strength=normal<.65?.42:normal<2?1.45:3.6;
    const key=[type,strength,thin,pool].join('/');
    if(!this.sounds.has(key)){
      const wave=this.sample(48000,type,strength,thin?strength*3:0,pool);
      this.sounds.set(key,wavURL(wave,48000));
    }
    this.start(this.channels[this.index++%this.channels.length],this.sounds.get(key));
  }
  stop(){
    this.latest=null;
    for(const channel of this.channels)channel.pause();
  }
}
