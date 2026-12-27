import {pool,over,groups} from './rules.js';
import {lines,voicePath,packs,phrase} from './voicepack.js';

const seat=(m,t=m.turn)=>m.kind==='cpu'?(t?'电脑':'你'):t?'二号选手':'一号选手';
const win=m=>seat(m,m.winner)+(over(m)?'赢得比赛':'赢得本局');
export function opening(m){return '第'+m.number+'局，'+seat(m)+'开球。';}
export function verdict(g,event){
  const m=g.match;
  if(!event)return seat(m)+'认输，'+win(m)+'。';
  const {foul,points,turn,penalty}=event;
  const next='请'+seat(m)+'击球',words=[];
  if(foul){
    words.push('犯规',foul.replace('黑 8','黑八'));
    if(!pool(g))words.push(seat(m,1-turn)+'加'+penalty+'分');
    else if(m.winner==null)words.push(m.hand==='line'?'线后自由球':'自由球');
  }else if(!pool(g)&&points)words.push('单杆'+m.run+'分');
  else if(pool(g)&&event.assigned)words.push(seat(m,turn)+'打'+groups[m.groups[turn]]);
  else if(pool(g)&&m.returns.includes(g.balls.findIndex(b=>b.id===8)))words.push('黑八复位');
  else if(pool(g)&&points&&m.winner==null)words.push('进'+points+'球，继续击球');
  if(m.winner!=null){
    if(!pool(g))words.push(m.score.join('比'));
    words.push(win(m));
  }else if(m.tiebreak)words.push('平分，重摆黑球',next);
  else if(!points)words.push(next);
  return words.join('，')+'。';
}
export function feedback(g){
  const r=g.report,d=g.drill;
  if(r.pots.some(e=>!e.i))return '母球落袋。';
  if(d){
    if(d.solo)return d.info;
    if(d.result?.success)return d.zone?'进球，走位到位。':'挑战成功。';
    if(d.result?.pot&&d.result.hit&&d.zone)return '球进了，母球没有停在圈内。';
    if(!d.done)return '已连进'+d.stage+'球。';
    return !r.first?'没有碰到目标球。':r.first!==d.target?'首碰球错误。':'本次未完成。';
  }
  if(g.potted===g.balls.length-1)return '清台。共用'+g.shots+'杆。';
  return r.pots.length?'进'+r.pots.length+'球。':'';
}
export class Announcer{
  constructor(unavailable){
    this.unavailable=unavailable;
    this.voices={ref:'device',coach:'device'};
    for(const role of ['ref','coach']){
      try{
        const pack=localStorage.getItem('cuecraft-pack-'+role);
        if(Object.keys(packs).includes(pack))this.voices[role]=pack;
      }catch{}
    }
    try{this.synth=globalThis.speechSynthesis;}catch{}
    this.enabled=true;
    try{this.enabled=localStorage.getItem('cuecraft-voice')!=='off';}catch{}
    try{this.synth?.getVoices();}catch{}
  }
  resume(){
    if(!this.enabled)return;
    try{
      if(!this.synth)this.synth=globalThis.speechSynthesis;
      if(this.synth?.paused)this.synth.resume();
    }catch{}
  }
  set(value){
    this.enabled=value;
    try{localStorage.setItem('cuecraft-voice',value?'on':'off');}catch{}
    if(!value)this.stop();
  }
  stop(){
    if(this.clip){
      this.clip.pause();this.clip=null;this.current=null;
    }
    if(this.current){this.current=null;try{this.synth.cancel();}catch{}}
  }
  choose(role,value){
    this.stop();
    this.voices[role]=value;
    try{localStorage.setItem('cuecraft-pack-'+role,value);}catch{}
  }
  call(role,key,text,preview=false,display=()=>{}){
    this.stop();
    const pack=this.voices[role];
    if(!this.enabled||pack==='off')return;
    const en=pack==='en'||pack==='ef';
    if(pack==='device'||!key)return en?undefined:this.speak(text,preview,display);
    const fallback=()=>{
      this.clip=this.current=null;
      this.speak(en?phrase(pack,key):text||lines[key],preview,display,en);
    };
    try{
      this.library??=JSON.parse(document.getElementById('voices').textContent);
      const sound=this.current=this.clip=new Audio('data:audio/mpeg;base64,'+this.library[voicePath(pack,key)]);
      sound.volume=.91;
      sound.onended=()=>{
        if(sound!==this.clip)return;
        this.current=this.clip=null;display('试听完成 · '+packs[pack]);
      };
      sound.onerror=()=>{if(this.clip===sound)fallback();};
      sound.play().catch(sound.onerror);
    }catch{fallback();}
  }
  speak(text,preview=false,display=()=>{},en=false){
    this.stop();
    if(!text||!this.enabled)return;
    const fail=()=>{if(!this.warned||preview)this.unavailable();this.warned=true;};
    this.resume();
    if(!this.synth||!globalThis.SpeechSynthesisUtterance)return fail();
    let voices=[],line;
    try{voices=this.synth.getVoices().filter(v=>en?/^en/i.test(v.lang):/^zh([-_](CN|Hans|SG|TW)|$)/i.test(v.lang));}catch{}
    const priority=v=>(/^zh[-_](CN|Hans)/i.test(v.lang)?4:0)+(v.localService?2:0)+(v.default?1:0);
    const voice=voices.sort((a,b)=>priority(b)-priority(a))[0];
    try{line=new SpeechSynthesisUtterance(text);}catch{return fail();}
    line.lang=voice?.lang||(en?'en-GB':'zh-CN');
    if(voice)line.voice=voice;
    line.rate=1.02;line.pitch=.96;line.volume=.84;
    this.current=line;
    line.onstart=()=>{if(this.current===line)display('正在播放 · '+text);};
    line.onend=()=>{
      if(this.current!==line)return;
      this.current=null;
      display('试听完成 · '+(voice?.name||'设备默认中文语音'));
    };
    line.onerror=()=>{if(this.current===line){this.current=null;fail();}};
    try{
      this.synth.speak(line);
      if(preview)setTimeout(()=>{
        if(this.current===line&&!this.synth.speaking){this.stop();fail();}
      },5500);
    }catch{line.onerror();}
  }
}
