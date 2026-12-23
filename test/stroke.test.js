import test from 'node:test';
import assert from 'node:assert/strict';
import {Stroke,rest,gate,gapAt,idleGap} from '../src/stroke.js';

function swing(x,duration,frames=24){
  const s=new Stroke(0);
  s.move(x,0);
  s.advance(230);
  let result;
  for(let i=1;i<=frames;i++){
    const t=i/frames;
    result=s.move(x+(gate-x)*t,230+duration*t)??result;
  }
  return result;
}
test('a tap, an unarmed push or repetitions short of the line never shoot',()=>{
  const s=new Stroke(0);
  assert.equal(s.move(1,5),undefined);
  for(let n=1;n<8;n++){
    assert.equal(s.move(.36,250*n),undefined);
    assert.equal(s.move(gate-.01,250*n+150),undefined);
  }
  const shot=s.move(gate+.01,2060);
  assert.ok(shot.power>0);
  assert.equal(s.move(1,2100),undefined);
  assert.equal(s.move(.15,2180),undefined);
});
test('draw resistance increases and the tip stays behind the ball',()=>{
  const short=new Stroke(0),long=new Stroke(0);
  short.move(.66,0);long.move(.05,0);
  short.advance(25);long.advance(25);
  assert.ok((rest-short.x)/.15>(rest-long.x)/.76);
  assert.equal(gapAt(rest),idleGap);
  assert.equal(gapAt(gate),0);
  for(let i=0;i<=100;i++)assert.ok(gapAt(i/100)>=0&&gapAt(i/100)<=.208);
});
test('a faster final stroke and a longer backswing increase delivered power',()=>{
  for(const duration of [110,220,440,880]){
    const powers=[.70,.54,.39,.18,0].map(x=>swing(x,duration).power);
    assert.ok(powers.every((v,i)=>v<=100&&v>0&&(!i||v>powers[i-1])),powers);
  }
  assert.ok(swing(.28,190).power>swing(.28,550).power);
  assert.ok(swing(0,130).power>90);
  assert.ok(swing(.68,580).power<14);
});
test('the same gesture at different input frequencies has comparable power',()=>{
  for(const duration of [120,300,600]){
    const slow=swing(.15,duration,8),fast=swing(.15,duration,72);
    assert.ok(Math.abs(slow.power-fast.power)<=2);
  }
});
test('the last short backswing replaces the long rehearsal',()=>{
  const s=new Stroke(0);
  s.move(0,0);s.move(.85,300);s.move(.61,550);
  const result=s.move(.96,870);
  assert.ok(result.draw<.35);
  assert.ok(result.power<30);
});