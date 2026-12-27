import {Replay,describe} from './replay.js';
import {lessons} from './drills.js';
import {shaft} from './stance.js';
import {name} from '../wx/brand.js';
const $=id=>document.getElementById(id);
export class Cinema{
  constructor(view,schedule,effect,onExit){
    Object.assign(this,{view,schedule,effect,onExit});
    $('angle').onclick=()=>this.camera(view.mode!=='cue');
    $('leave').onclick=()=>this.close();
    $('copyShot').onclick=()=>this.close(this.movie.source.lesson);
    $('repeat').onclick=()=>this.restart();
    $('pause').onclick=()=>{
      const m=this.movie;
      if(m.time>=m.duration)return this.restart();
      m.playing=!m.playing;this.last=performance.now();schedule();
    };
    $('speed').onclick=()=>{
      const m=this.movie;
      m.speed=m.speed===1?.25:m.speed===.25?.5:1;
      schedule();
    };
    $('contact').onclick=()=>this.scrub(this.movie.source.firstTime);
    $('time').oninput=()=>this.scrub(this.movie.duration*Number($('time').value)/1000);
  }
  open(r){
    const v=this.view;
    this.old={};
    for(const k of ['mode','azimuth','pitch','zoom','focus','fixed','bend','gaze','immersive'])this.old[k]=v[k];
    this.rotations=v.active.balls.map(o=>o.ball.quaternion.clone());
    this.movie=new Replay(r);this.rewind();
    this.last=performance.now();this.camera(false);
    $('filmTitle').textContent=name+' · '+(r.lesson!=null?lessons[r.lesson][0]:'球路回放');
    $('filmData').textContent=describe(r)+(r.cut!=null?' · 切角 '+r.cut.toFixed(1)+'°':'');
    $('mark').hidden=$('contact').disabled=!r.firstTime;
    $('mark').style.left=100*(r.firstTime||0)/r.time+'%';
    $('copyShot').hidden=r.lesson==null;
    $('cinema').hidden=false;document.body.classList.add('screening');
  }
  rewind(){
    const r=this.movie.source;
    this.view.active.balls.forEach(({ball,orientation},i)=>{
      if(r.rotations)ball.quaternion.fromArray(r.rotations[i]);
      else ball.quaternion.copy(orientation);
    });
    this.fixed=shaft(this.movie.game,{x:r.side,y:r.top});
  }
  camera(cue){
    this.view.preset(cue?'cue':'top');
    if(cue)this.view.fixed=this.fixed;
    $('angle').textContent=cue?'俯视看':'沿杆看';
    this.schedule();
  }
  scrub(time){this.movie.playing=false;this.seek(time);this.schedule();}
  restart(){this.scrub(0);this.movie.playing=true;this.last=performance.now();}
  seek(time,sound){
    this.movie.seek(time,sound,(g,dt)=>this.view.roll(dt,g),()=>this.rewind());
  }
  draw(now){
    const m=this.movie;
    if(m.playing)this.seek(m.time+Math.min(.1,Math.max(0,now-this.last)/1000)*m.speed,this.effect);
    this.last=now;
    $('time').value=m.time/m.duration*1000;
    $('seconds').textContent=m.time.toFixed(2)+' / '+m.duration.toFixed(2)+' s';
    $('pause').textContent=m.playing?'暂停':m.time>=m.duration?'再看':'继续';
    $('speed').textContent=m.speed+'×';
    if($('comment').textContent!==m.message)$('comment').textContent=m.message;
    this.view.draw({movie:m,power:m.source.power,spin:{x:m.source.side,y:m.source.top}});
    if(m.playing)this.schedule();
  }
  close(lesson){
    this.view.active.balls.forEach(({ball},i)=>ball.quaternion.copy(this.rotations[i]));
    Object.assign(this.view,this.old);this.movie=null;
    $('cinema').hidden=true;document.body.classList.remove('screening');
    this.onExit(lesson);
  }
}
