const tau=Math.PI*2;
// Frequencies and decay times are sound-design parameters, in Hz and seconds.
export function profile(type,normal,tangent=0,pool=false){
  const head=normal/(Math.hypot(normal,tangent)||1);
  const force=1-Math.exp(-normal*.64);
  const bright=.23+.49*force+.28*head;
  const pitch=(pool?.93:1)*(.82+.25*bright);
  const body={
    ball:[[1260,.0027,.45],[2380,.0035,.69],[3790,.0022,bright*.6],[6340,.0016,bright*.39]],
    miscue:[[419,.012,.3],[1630,.009,.61],[3710,.006,.47],[6120,.005,.3]],
    cue:[[330,.011,.45],[720,.006,.55],[1650,.003,.5],[4100,.002,.35*bright]],
    rail:[[104,.029,.52],[212,.016,.59],[438,.008,.31*bright],[1110,.004,.24*bright*bright],[2450,.0019,.12*bright]],
    pocket:[[94,.032,.45],[194,.018,.67],[375,.012,.41],[833,.007,.27]]
  }[type];
  const level=(type==='pocket'?.17+.19*force:.36*Math.pow(force,.58))*(.64+.36*head);
  return {body,level,bright,pitch,head};
}
// A cue rotates under four short chalk passes, timed to chalkScene().
function brush(rate){
  const wave=new Float32Array(Math.round(rate*1.32));
  let seed=527,fast=0,slow=0;
  for(let i=0;i<wave.length;i++){
    const t=i/wave.length,a=t*tau*4;
    const n=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1;
    fast+=(n-fast)*Math.min(1,21000/rate);
    slow+=(n-slow)*Math.min(1,5400/rate);
    const contact=Math.max(0,Math.min(1,(t-.14)*18,(.88-t)*20));
    const friction=.14+.86*Math.max(0,.37+.63*Math.cos(a))**1.25;
    wave[i]=(fast-slow)*contact*friction*(.218+.034*Math.sin(a*3));
  }
  return wave;
}
export function renderImpact(rate,type,normal,tangent=0,pool=false,bank){
  if(type==='chalk')return brush(rate);
  const {body,level,bright,pitch,head}=profile(type,normal,tangent,pool);
  const len={ball:.125,miscue:.11,cue:.125,rail:.16,pocket:.26}[type];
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
    if(type==='rail'){
      // A rubber nose compresses first, then excites the wooden rail.
      const t0=t-.003;
      v*=.74;
      if(t0>0)v+=(.20*Math.sin(2*tau*88*t0)+low*.54)*Math.exp(-t0/.024);
    }
    if(type==='pocket'){
      // Ball in the leather jaws, then two softer net/return impacts.
      for(const [start,amp] of [[.052,.52],[.126,.28]]){
        if(t>start)v+=amp*(Math.sin((t-start)*tau*312)+low*2)*Math.exp(-(t-start)/.018);
      }
    }
    if(type==='miscue'){
      v+=(rnd-low)*.68*Math.exp(-t/.012)+.42*Math.sin(tau*t*(2550-15600*t))*Math.exp(-t/.018);
    }
    if(bank&&type!=='rail'&&type!=='miscue'){
      const offset=i*ratio,k=Math.floor(offset),j=index*4800+k;
      const sample=k<(index===4?9407:4799)?(bank[j]+(bank[j+1]-bank[j])*(offset-k))/32768:0;
      v=v*(1-mix)+sample*mix*(type==='ball'?2.3:1.65);
    }
    wave[i]=v*level;
  }
  return wave;
}

// Loopable felt noise. Low thrum, granular surface, very slight unevenness.
export function rollWave(rate){
  const data=new Float32Array(rate),overlap=Math.floor(rate*.045);
  let seed=712,body=0,cloth=0,bass=0,nap=0,texture=0,bed=0;
  // Smooth the leading edge of the fine grain. Most of the energy of a
  // rolling ball should sit well below the sharp attack of a ball collision.
  for(let i=0;i<rate+overlap;i++){
    const n=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1;
    cloth+=(n-cloth)*Math.min(1,7800/rate);
    nap+=(cloth-nap)*Math.min(1,3000/rate);
    body+=(nap-body)*Math.min(1,1110/rate);
    bed+=(body-bed)*Math.min(1,1480/rate);
    bass+=(bed-bass)*Math.min(1,420/rate);
    texture+=(n-texture)*Math.min(1,115/rate);
    const t=i/rate;
    const grain=(nap-body)*.34+(cloth-nap)*.048;
    const rumble=(bed-bass)*1.74+(body-bed)*.52;
    const v=(rumble+grain)*(.68+.078*Math.sin(t*tau*9)+.05*Math.sin(t*tau*25)+texture*2.1);
    if(i<rate)data[i]=v;
    else{const j=i-rate;data[j]=v*(1-j/overlap)+data[j]*j/overlap;}
  }
  return data;
}
export function motion(game,view){
  if(!game?.moving)return null;
  let mass=0,peak=0,slide=0,x=0,z=0;
  for(const b of game.balls){
    if(b.down)continue;
    const v=Math.hypot(b.vx,b.vz);
    if(v<.025)continue;
    mass+=v;x+=v*b.x;z+=v*b.z;peak=Math.max(v,peak);
    slide+=Math.min(v,Math.hypot(b.rx-b.vx,b.rz-b.vz));
  }
  if(!mass)return null;
  const k=1-Math.exp(-peak*.79),slip=slide/mass;
  const space=view?.listener?.(x/mass,z/mass);
  return {volume:(space?.gain??1)*Math.min(.34,(.115+.055*Math.sqrt(mass/peak)+.045*slip)*k**.74),
    rate:.52+1.22*k+.31*slip,pan:space?.pan??Math.max(-.8,Math.min(.8,x/mass*.5))};
}
export class Rolling{
  update(ctx,destination,state){
    if(!state){
      if(this.source){
        const last=this.source,now=this.ctx.currentTime||0;
        this.param(this.gain.gain,0);
        try{last.stop(now+.085);}catch{}
        this.source=null;
      }
      return;
    }
    if(!this.source||this.ctx!==ctx){
      if(this.source)this.update(null,null,null);
      if(this.ctx!==ctx){
        this.ctx=ctx;
        const wave=rollWave(24000);
        this.buffer=ctx.createBuffer(1,wave.length,24000);
        this.buffer.getChannelData(0).set(wave);
      }
      const src=ctx.createBufferSource(),gain=ctx.createGain();
      let pan;
      try{pan=ctx.createStereoPanner?.();}catch{}
      src.buffer=this.buffer;src.loop=true;gain.gain.value=0;src.connect(gain);
      if(pan){gain.connect(pan);pan.connect(destination);}else gain.connect(destination);
      src.onended=()=>{src.disconnect?.();gain.disconnect?.();pan?.disconnect?.();};
      src.start(0);this.source=src;this.gain=gain;this.pan=pan;
    }
    this.param(this.gain.gain,state.volume);
    this.param(this.source.playbackRate,state.rate);
    if(this.pan)this.param(this.pan.pan,state.pan);
  }
  param(p,v){
    if(!p)return;
    if(p.setTargetAtTime)p.setTargetAtTime(v,this.ctx.currentTime||0,.019);
    else p.value=v;
  }
}
