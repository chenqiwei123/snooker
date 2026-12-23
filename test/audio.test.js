import test from 'node:test';
import assert from 'node:assert/strict';
import {wavURL} from '../src/media.js';
import {Announcer} from '../src/referee.js';

let next=0;
async function fixture(t,initial='suspended'){
  const contexts=[],played=[],elements=[],results=[];
  class Context {
    constructor(){
      this.sampleRate=48000;this.currentTime=0;
      this.state=initial;this.destination={};contexts.push(this);
    }
    createGain(){return {connect(){},gain:{}};}
    createDynamicsCompressor(){
      return {connect(){},threshold:{},knee:{},ratio:{},attack:{},release:{}};
    }
    createBuffer(_channels,size){
      const data=new Float32Array(size);
      return {getChannelData:()=>data};
    }
    createBufferSource(){
      return {connect(){},start(){played.push(this.buffer.getChannelData(0));}};
    }
    resume(){return new Promise((ok,fail)=>{this.ok=ok;this.fail=fail;});}
    run(){this.state='running';this.onstatechange();this.ok?.();}
  }
  class Audio{
    constructor(){elements.push(this);this.plays=0;}
    play(){this.plays++;this.stopped=false;return Promise.resolve();}
    pause(){this.stopped=true;}
  }
  globalThis.window={webkitAudioContext:Context};
  globalThis.Audio=Audio;
  t.after(()=>{delete globalThis.window;delete globalThis.Audio;});
  const audio=await import('../src/audio.js?test='+next++);
  audio.observe(status=>results.push(status));
  return {audio,contexts,played,elements,results};
}

test('first tap starts a node immediately and an audition waits for the suspended context',async t=>{
  const {audio,contexts,played,results}=await fixture(t);
  audio.enable();
  assert.equal(played[0].length,1);
  audio.play('cue',4,0);
  assert.equal(played.length,1);
  contexts[0].run();
  await Promise.resolve();
  assert.equal(played.length,2);
  assert.ok(played[1].some(v=>Math.abs(v)>.02));
  assert.equal(results.at(-1),'ready');
});

test('foreground recovery handles iOS interruption, closed contexts and explicit mute',async t=>{
  const {audio,contexts,played}=await fixture(t,'running');
  audio.enable();audio.pause();
  const ctx=contexts[0];
  ctx.state='interrupted';ctx.onstatechange();audio.recover();
  assert.equal(typeof ctx.ok,'function');
  ctx.run();audio.play('rail',2,0);
  assert.ok(played.at(-1).length>10);
  ctx.state='closed';audio.recover();
  assert.equal(contexts.length,2);
  audio.mute();
  const count=played.length;
  audio.recover();audio.play('ball',2,0);
  assert.equal(played.length,count);
});

test('muting during a delayed resume discards the queued sound',async t=>{
  const {audio,contexts,played}=await fixture(t);
  audio.enable();audio.play('ball',3,0);audio.mute();
  contexts[0].run();
  await Promise.resolve();
  assert.equal(played.length,1);
});

test('blocked Web Audio plays a WAV instead, with no duplicate after a late resume',async t=>{
  const {audio,contexts,played,elements,results}=await fixture(t);
  audio.enable();audio.play('ball',2,0);
  contexts[0].fail(Error('blocked'));
  await Promise.resolve();await Promise.resolve();
  assert.equal(results.at(-1),'media');
  assert.match(elements[0].src,/^data:audio\/wav;base64,/);
  contexts[0].run();
  assert.equal(played.length,1);
  audio.mute();
  assert.ok(elements.every(a=>a.stopped));
});

test('a resume promise that never settles cannot swallow the first sound',async t=>{
  const {audio,elements}=await fixture(t);
  t.mock.timers.enable({apis:['setTimeout']});
  audio.enable();audio.play('ball',3,0);
  t.mock.timers.tick(180);
  assert.ok(elements[0].src.length>3000);
});

test('compatibility can be selected even when the normal context reports running',async t=>{
  const {audio,played,elements}=await fixture(t,'running');
  audio.enable();audio.setCompatible(true);
  for(const type of ['cue','ball','rail','pocket'])audio.play(type,2,0);
  assert.equal(elements.length,4);
  assert.ok(elements.every(a=>a.src.length>3000));
  audio.setCompatible(false);audio.play('cue',3,0);
  assert.ok(elements.every(a=>a.stopped));
  assert.ok(played.at(-1).length>100);
});

test('missing Web Audio and rejected HTML playback offer a retry without throwing',async t=>{
  const {audio,results}=await fixture(t);
  delete window.webkitAudioContext;
  const prototype=Audio.prototype,play=prototype.play;
  prototype.play=()=>Promise.reject(Error('gesture required'));
  audio.enable();audio.play('cue',2,0);
  await Promise.resolve();
  assert.equal(results.at(-1),'blocked');
  prototype.play=play;audio.recover();audio.play('cue',2,0);
  await Promise.resolve();
  assert.equal(results.at(-1),'media');
});

test('fallback audio is self-contained, signed 16-bit mono PCM',()=>{
  const data=Buffer.from(wavURL(new Float32Array([-1,0,1]),48000).split(',')[1],'base64');
  assert.equal(data.toString('ascii',0,4),'RIFF');
  assert.equal(data.toString('ascii',8,12),'WAVE');
  assert.equal(data.readUInt16LE(22),1);
  assert.equal(data.readUInt32LE(24),48000);
  assert.equal(data.readUInt16LE(34),16);
  assert.equal(data.readUInt32LE(40),6);
  assert.equal(data.readInt16LE(44),-32767);
  assert.equal(data.readInt16LE(48),32767);
});

test('a partial speech API does not stop the game or prevent Chinese voice selection',t=>{
  let resumed=false,spoken;
  globalThis.speechSynthesis={paused:true,resume(){resumed=true;},speak(line){spoken=line;}};
  globalThis.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
  t.after(()=>{delete globalThis.speechSynthesis;delete globalThis.SpeechSynthesisUtterance;});
  const announcer=new Announcer(()=>assert.fail('speech should work'));
  announcer.speak('第一局');
  assert.ok(resumed);assert.equal(spoken.lang,'zh-CN');
  announcer.stop();
});
