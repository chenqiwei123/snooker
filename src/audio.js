let context,output,master,voices=0,epoch=0,lastHit=-1,bank;
// Five isolated mono attacks. The build embeds the 48 kHz PCM for offline play.
export function installPCM(bytes){
  bank=new Int16Array(Uint8Array.from(bytes).buffer);
}
if(typeof __FOLEY__==='string')installPCM(Uint8Array.from(atob(__FOLEY__),c=>c.charCodeAt(0)));
const tau=Math.PI*2;
export function enable(){
  if(!window.AudioContext)return;
  if(!context){
    context=new AudioContext();
    master=context.createGain();
    output=context.createDynamicsCompressor();
    output.threshold.value=-12;output.knee.value=9;output.ratio.value=6;
    output.attack.value=.001;output.release.value=.11;
    master.connect(output);output.connect(context.destination);
    for(const [seconds,amount] of [[.012,.115],[.023,.076],[.041,.044],[.069,.024]]){
      const bounce=context.createDelay(.1),filter=context.createBiquadFilter(),gain=context.createGain();
      filter.frequency.value=3500;bounce.delayTime.value=seconds;gain.gain.value=amount;
      master.connect(bounce);bounce.connect(filter);filter.connect(gain);gain.connect(output);
    }
  }
  master.gain.value=1;
  if(context.state==='suspended')context.resume();
}
export function mute(){if(master)master.gain.value=0;}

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
  if(!context||context.state!=='running')return;
  const now=context.currentTime;
  if(type==='cue'||!stamp){epoch=now+.008;lastHit=-1;}
  if(type==='ball'&&(voices>=14||(stamp-lastHit<.003&&normal<.55)))return;
  let when=Math.max(now,Math.min(now+.08,epoch+stamp));
  if(type==='ball'){
    lastHit=stamp;
    when+=Math.min(.017,.0014*voices);
  }
  const rate=context.sampleRate,data=samples(rate,type,normal,tangent,pool);
  const buffer=context.createBuffer(1,data.length,rate);buffer.copyToChannel(data,0);
  const source=context.createBufferSource(),pan=context.createStereoPanner(),gain=context.createGain();
  source.buffer=buffer;
  pan.pan.value=Math.max(-.9,Math.min(space?.pan??x*.51,.9));
  gain.gain.value=(space?.gain??.96)/Math.sqrt(1+.33*voices);
  source.connect(gain);gain.connect(pan);pan.connect(master);
  voices++;source.onended=()=>{voices--;pan.disconnect();};source.start(when);
}
