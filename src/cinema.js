import {Replay,describe,variants} from './replay.js';
import {lessons} from './drills.js';
import {shaft} from './stance.js';
import {name} from '../wx/brand.js';
const $=id=>document.getElementById(id);
export class Cinema{
  constructor(view,schedule,effect,onExit){
    Object.assign(this,{view,schedule,effect,onExit});
    this.choices=variants.map((name,index)=>{
      const button=document.createElement('button');
      button.textContent=name;
      button.onclick=()=>{
        const pinned=this.movie.atContact;
        if(this.movie.select(index)){
          this.rewind();this.last=performance.now();
          if(this.view.mode==='cue')this.view.fixed=this.fixed;
          if(pinned&&this.movie.source.firstTime)this.scrub(this.movie.source.firstTime);
        }
        this.caption();this.schedule();
      };
      $('trialChoices').append(button);return button;
    });
    $('trialAxis').onclick=()=>{
      this.movie.sideStudy=!this.movie.sideStudy;
      this.choices[0].click();
    };
    $('angle').onclick=()=>this.camera(view.mode!=='cue');
    $('leave').onclick=()=>this.close();
    $('copyShot').onclick=()=>this.close(this.movie.original.lesson);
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
    this.restore=this.view.saveView();
    this.movie=new Replay(r);this.rewind();
    this.last=performance.now();this.camera(false);
    this.caption();
    $('cinema').hidden=false;document.body.classList.add('screening');
  }
  caption(){
    const m=this.movie,r=m.source,{lesson}=m.original;
    this.frameBox=null;
    this.choices.forEach((button,i)=>{
      button.textContent=m.options[i];
      button.setAttribute('aria-pressed',i===m.index);
    });
    $('trialAxis').hidden=!m.original.physics;
    $('trialAxis').textContent=m.switchLabel;
    $('trialChoices').setAttribute('aria-label',m.sideStudy?'同一杆只改左右击点':'同一杆只改上下击点');
    const [old,tip]=$('tipMap').children;
    old.hidden=!m.index;
    for(const [dot,shot] of [[old,m.original],[tip,r]]){
      dot.style.left=50+30.5*shot.side+'%';
      dot.style.top=50-30.5*shot.top+'%';
    }
    $('trialResult').textContent=m.legend+'\n'+m.summary;
    $('filmTitle').textContent=name+' · '+(lesson!=null?lessons[lesson][0]:'球路回放');
    $('filmData').textContent=describe(r)+(!r.together&&r.cut!=null?' · 切角 '+r.cut.toFixed(1)+'°':'');
    $('mark').hidden=$('contact').disabled=!r.firstTime;
    $('mark').style.left=100*(r.firstTime||0)/r.time+'%';
    $('copyShot').hidden=lesson==null;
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
    const v=this.view;
    if(v.mode==='top'){
      if(!this.frameBox||this.frameBox.w!==v.width||this.frameBox.h!==v.height||this.frameBox.text!==m.message){
        const top=$('reelTop').getBoundingClientRect().bottom+6;
        const bottom=v.height-$('reelBottom').getBoundingClientRect().top+6;
        this.frameBox={w:v.width,h:v.height,text:m.message,top,bottom,fitWidth:true};
      }
      v.insets=this.frameBox;
    }
    this.view.draw({movie:m,power:m.source.power,spin:{x:m.source.side,y:m.source.top}});
    if(m.playing)this.schedule();
  }
  close(lesson){
    this.restore();this.restore=null;this.movie=null;this.frameBox=null;
    $('cinema').hidden=true;document.body.classList.remove('screening');
    this.onExit(lesson);
  }
}
