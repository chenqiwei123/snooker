/* Three.js
The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
(()=>{var Y=390,Z=844,j=1.6;function J(r){Y=r.w,Z=r.h,j=r.dpr}var $=()=>Date.now();var W=class{constructor(){this.signal={aborted:!1}}abort(){this.signal.aborted=!0}};var Tt=.002777777777777778,_s={snooker:{L:3.569/2,W:1.778/2,r:.0525/2,baulk:.737,hole:.064,rolling:.175},eight:{L:2.54/2,W:1.27/2,r:.05715/2,baulk:.635,hole:.061,rolling:.215}},L=(r,t,e)=>Math.min(e,Math.max(t,r));function wt(r,t,e=!1){let n=Math.round(t.x*1e3),i=Math.round(t.z*1e3),s=r.length;if(!(s>=96)){if(s){let[o,l]=r[s-1],c=n-o,a=i-l;if(c*c+a*a<(e?1:400))return;if(s>=2&&!e){let u=o-r[s-2][0],h=l-r[s-2][1];if(u*c+h*a>0&&Math.abs(u*a-h*c)<Math.hypot(u,h)*1.5){r[s-1]=[n,i];return}}}r.push([n,i])}}var xi=["#fff9e9","#ffb309","#1357ce","#ee1821","#732abb","#ff6c10","#007553","#941331","#101118"];function vs(r,{L:t,r:e,baulk:n}){let i=[],s=(h,f,d,m=0)=>i.push({x:h,z:f,tint:d,id:m,vx:0,vz:0,rx:0,rz:0,spin:0,down:!1,fall:0}),o=r==="snooker",l=e*2+9e-5,c=n-t;s(c-(o?.144:.134),o?.203:0,xi[0]),o&&(s(c,-.292,"#009143"),s(c,0,"#97411d"),s(c,.292,"#ffdc09"),s(0,0,"#084bff"),s(t/2,0,"#ff7097"),s(t-.324,0,"#111118"));let a=[1,10,3,6,8,12,9,5,14,2,4,15,7,11,13],u=0;for(let h=0;h<5;h++)for(let f=0;f<=h;f++){let d=a[u++];s(t/2+(o?l+.001:0)+h*l*Math.sqrt(.75),(f-h/2)*l,o?"#ed071d":xi[d>8?d-8:d],o?0:d)}return i}function ys(r){let t=_s[r],{L:e,W:n,hole:i}=t,s=[],o=[],l=[],c=[[.049,.065],[.049,.046],[.052,.031],[.058,.019],[.067,.009],[.081,.002],[.096,0]],a=[[i-.006,.065],[i-.006,.037],[i-.004,.025],[i+.001,.015],[i+.011,.006],[i+.022,.0015],[i+.034,0]];function u(h,f,d){o.push({path:h,ax:f,az:d});for(let m=1;m<h.length;m++){let[p,g]=h[m-1],[x,y]=h[m],S=x-p,v=y-g;l.push({x:p,z:g,dx:S,dz:v,inv:1/(S*S+v*v)})}}for(let h of[-1,1]){s.push({x:0,z:h*(n+.047)}),u([...c.map(([f,d])=>[h*(e+d),f-n]),...c.map(([f,d])=>[h*(e+d),n-f]).reverse()],h,0);for(let f of[-1,1])s.push({x:h*(e+.02),z:f*(n+.02)}),u([...a.map(([d,m])=>[h*d,f*(n+m)]),...c.map(([d,m])=>[h*(e-d),f*(n+m)]).reverse()],0,f)}return{...t,mode:r,pockets:s,rails:o,edges:l}}function Kt(r,t,e){let{r:n,L:i,W:s,edges:o,pockets:l}=r,{x:c,z:a}=t[0],u=Math.cos(e),h=Math.sin(e),f=null,d=5;function m(p,g,x,y){let S=p-c,v=g-a,b=S*u+v*h,w=S*h-v*u;if(b<=0||Math.abs(w)>=x)return;let E=Math.max(0,b-Math.sqrt(x*x-w*w));E<d&&(d=E,f=y)}for(let p of t)!p.down&&p!==t[0]&&m(p.x,p.z,2*n,p);for(let p of l)m(p.x,p.z,r.hole*.78,null);for(let p of o){m(p.x,p.z,n,null),m(p.x+p.dx,p.z+p.dz,n,null);let g=u*p.dz-h*p.dx;if(Math.abs(g)<1e-10)continue;let x=(p.x-c)*p.dz-(p.z-a)*p.dx;if(g*x<=0)continue;let y=(x-Math.sign(x)*n/Math.sqrt(p.inv))/g,S=((c+u*y-p.x)*p.dx+(a+h*y-p.z)*p.dz)*p.inv;y>=-1e-4&&y<d&&S>=0&&S<=1&&(d=Math.max(0,y),f=null)}return d===5&&(d=Math.min((i-Math.sign(u)*c)/Math.abs(u),(s-Math.sign(h)*a)/Math.abs(h))),{x:c+u*d,z:a+h*d,dist:d,hit:f,dx:u,dz:h}}var _t=class{constructor(t){this.bed=ys(t),this.history=[],this.reset()}reset(){this.balls=vs(this.bed.mode,this.bed),this.report=null,this.angle=this.bed.mode==="snooker"?-.038:0,this.shots=0,this.moving=!1,this.history.length=0}get cue(){return this.balls[0]}get potted(){return this.balls.slice(1).filter(t=>t.down).length}save(){this.history.length>=50&&this.history.shift(),this.history.push({balls:this.balls.map(t=>({...t})),angle:this.angle,shots:this.shots})}undo(){if(!this.history.length)return!1;let{balls:t,angle:e,shots:n}=this.history.pop();return Object.assign(this,{balls:t,angle:e,shots:n}),this.moving=!1,this.report=null,!0}free(t,e){let{r:n,L:i,W:s,pockets:o,hole:l}=this.bed;return Math.abs(t)<=i-n&&Math.abs(e)<=s-n&&!o.some(c=>Math.hypot(c.x-t,c.z-e)<l)&&!this.balls.some(c=>!c.down&&c!==this.cue&&Math.hypot(c.x-t,c.z-e)<2*n+1e-4)}respot(){let{L:t,baulk:e,r:n}=this.bed;for(let i=0;i<1e3;i++){let s=e-t-.14+Math.cos(i*2.4)*n*.66*Math.sqrt(i),o=Math.sin(i*2.4)*n*.66*Math.sqrt(i);if(this.free(s,o)){Object.assign(this.cue,{x:s,z:o,down:!1,fall:0,vx:0,vz:0,rx:0,rz:0,spin:0});return}}}strike(t,e,n){var l;if(this.moving||this.cue.down)return;this.save(),this.shots++;let i=.28+(this.bed.mode==="snooker"?6.7:8.4)*Math.pow(t/100,1.35),s=i*Math.cos(this.angle),o=i*Math.sin(this.angle);Object.assign(this.cue,{vx:s,vz:o,rx:s*n*1.28,rz:o*n*1.28,spin:e*i*.97}),this.moving=!0,this.report={power:t,side:e,top:n,v:i,angle:this.angle,time:0,first:0,cut:null,impact:0,mode:this.bed.mode,start:this.balls.map(c=>c.down?null:[c.x,c.z,c.spin]),pots:[],rails:[],distance:0,contacts:0,peak:0,path:[],target:[]},wt(this.report.path,this.cue),(l=this.sound)==null||l.call(this,"cue",i,this.cue.x,Math.hypot(e,n)*i,this.cue.z,0)}sink(t,e){var n;t.down=!0,t.fall=.22,t.px=e.x,t.pz=e.z,this.report.pots.push({i:this.balls.indexOf(t),p:this.bed.pockets.indexOf(e)}),t===this.cue?wt(this.report.path,t,!0):t===this.balls[this.report.first]&&wt(this.report.target,t,!0),(n=this.sound)==null||n.call(this,"pocket",Math.hypot(t.vx,t.vz),t.x,0,t.z,this.report.time)}tick(t=Tt){var d,m;if(!this.moving)return;let{balls:e,bed:n}=this,{r:i,L:s,W:o,edges:l,pockets:c,hole:a,rolling:u}=n,h=this.report;h.time+=t,h.distance+=t*Math.hypot(this.cue.vx,this.cue.vz);let f=!1;for(let p of e){if(p.down){p.fall>0&&(f=!0,p.fall=Math.max(0,p.fall-t),p.x+=(p.px-p.x)*t*22,p.z+=(p.pz-p.z)*t*22);continue}if(!p.vx&&!p.vz&&!p.rx&&!p.rz)continue;f=!0,p.x+=t*p.vx,p.z+=t*p.vz;let g=p.vx-p.rx,x=p.vz-p.rz,y=Math.hypot(g,x);if(y>1e-5){let v=Math.min(.2857142857142857,1.96*t/y);p.vx-=v*g,p.vz-=v*x,p.rx+=2.5*v*g,p.rz+=2.5*v*x}else{let v=Math.hypot(p.vx,p.vz),b=v<.009?0:Math.max(0,1-u*t/v);p.rx=p.vx*=b,p.rz=p.vz*=b}if(p.spin*=Math.exp(-.95*t),Math.abs(p.x)<s-i&&Math.abs(p.z)<o-i)continue;let S=c.find(v=>(v.x-p.x)**2+(v.z-p.z)**2<(a*.77)**2);if(S||Math.abs(p.x)>s+.056||Math.abs(p.z)>o+.056){this.sink(p,S||c.reduce((v,b)=>Math.hypot(p.x-v.x,p.z-v.z)<Math.hypot(p.x-b.x,p.z-b.z)?v:b));continue}for(let v of l){let b=L(((p.x-v.x)*v.dx+(p.z-v.z)*v.dz)*v.inv,0,1),w=p.x-v.x-b*v.dx,E=p.z-v.z-b*v.dz,_=w*w+E*E;if(_>=i*i||!_)continue;let M=Math.sqrt(_),T=w/M,I=E/M;p.x+=T*(i-M),p.z+=I*(i-M);let U=T*p.vx+I*p.vz;if(U>=0)continue;let G=-I*p.vx+T*p.vz,X=L(-p.spin*.28-G*.095,U*.35,-U*.35);p.vx-=1.81*U*T+X*I,p.vz-=1.81*U*I-X*T,p.spin+=X*1.6,p.rx*=.57,p.rz*=.57,h.rails.push({i:e.indexOf(p),after:!!h.first}),p===this.cue?wt(h.path,p,!0):p===e[h.first]&&wt(h.target,p,!0),U<-.06&&((d=this.sound)==null||d.call(this,"rail",-U,p.x,G,p.z,h.time))}}for(let p=0;p<3;p++){let g=!1;for(let x=0;x<e.length;x++){let y=e[x];if(!y.down)for(let S=x+1;S<e.length;S++){let v=e[S];if(v.down)continue;let b=v.x-y.x,w=v.z-y.z,E=b*b+w*w;if(E>=4*i*i||!E)continue;let _=Math.sqrt(E),M=(2*i-_)*.50001,T=b/_,I=w/_,U=y.vx-v.vx,G=y.vz-v.vz,X=b*U+w*G,q=U*U+G*G;if(X>0&&q>1e-7&&p===0){let ft=(Math.sqrt(X*X+q*(4*i*i-E))-X)/q;ft<=t*1.04&&(T=(b+U*ft)/(2*i),I=(w+G*ft)/(2*i))}y.x-=b/_*M,y.z-=w/_*M,v.x+=b/_*M,v.z+=w/_*M;let z=U*T+G*I;if(z<=0)continue;let et=U*I-G*T;!x&&!h.first&&(h.first=S,h.cut=Math.atan2(Math.abs(et),z)*180/Math.PI,h.firstTime=h.time,h.rollAtHit=y.rx*T+y.rz*I,h.impact=z,wt(h.target,v,!0)),!x&&z>.05&&wt(h.path,y,!0),z>.05&&(h.contacts++,h.peak=Math.max(h.peak,z)),g=f=!0;let H=z*.981;y.vx-=H*T,y.vz-=H*I,v.vx+=H*T,v.vz+=H*I,z>.055&&((m=this.sound)==null||m.call(this,"ball",z,y.x,et,y.z,h.time))}}if(!g)break}this.moving=f,(!f||Math.round(h.time/Tt)%12===0)&&(this.cue.down||wt(h.path,this.cue,!f),h.first&&!e[h.first].down&&wt(h.target,e[h.first],!f)),!f&&this.cue.down&&this.respot()}};var yi=["母球","绿球","棕球","黄球","蓝球","粉球","黑球"],Qt=[3,1,2,4,5,6],jt=r=>r===0?0:r>=7?1:Qt.indexOf(r)+2,O=r=>r.bed.mode==="eight",_i=(r,t)=>t?O(r)?r.balls[t].id+" 号":yi[t]||"红球":"母球",xe=r=>r===8?0:r<8?1:2,Ne=["开放球局","全色","花色"],Ms=["上中","左上","左下","下中","右上","右下"];function te(r){return(Z>Y*1.38?["右中","右上","左上","左中","右下","左下"]:Ms)[r]}var Mn={kind:"cpu",level:1,race:1,first:0,reds:15,guide:!0,strict:!0,called:!1,alternate:!0},Mt=r=>r.match&&r.match.kind==="cpu"&&r.match.turn===1&&r.match.winner==null,Vt=(r,t=r.turn)=>r.kind==="cpu"?t?"电脑":"你":"玩家 "+(t+1),Ht=r=>r.winner!=null&&r.frames[r.winner]>=r.race;function Mi(r,t={},e=null){r.reset(),r.drill=null;let n=e?e.number+1:1,{kind:i,level:s,race:o,first:l,reds:c,guide:a,strict:u,called:h,alternate:f}={...Mn,...t},d=e?e.alternate?1-e.opening:e.winner:l;r.match={kind:i,level:s,race:o,first:l,reds:c,guide:a,strict:u,called:h,alternate:f,number:n,opening:d,turn:d,hand:O(r)?"line":"D",phase:"red",on:0,groups:[0,0],score:[0,0],runs:[0,0],run:0,frames:e?[...e.frames]:[0,0],winner:null,reason:"",log:[],call:-1,returns:[],stats:[0,1].map(()=>({shots:0,good:0,fouls:0,pots:0}))},O(r)||r.balls.forEach((m,p)=>{p>=7+c&&(m.down=!0)}),r.angle=O(r)?0:Math.atan2(r.balls[6+c].z+.014-r.cue.z,r.balls[6+c].x-r.cue.x)}function kt(r,t,e){if(r.drill||!r.free(t,e))return!1;let n=r.match;if(!n)return!0;let i=r.bed.baulk-r.bed.L;return n.hand==="any"||n.hand==="line"&&t<i||n.hand==="D"&&t<=i&&Math.hypot(t-i,e)<=.292}function ee(r,t=[]){let e=r.match,n=r.balls.map((o,l)=>l&&(!o.down||t.includes(l))?l:0).filter(Boolean);if(!e)return n;if(!O(r))return n.filter(o=>e.phase==="red"?o>=7:e.phase==="color"?o<=6:o===e.on);let i=e.groups[e.turn],s=n.filter(o=>{let l=xe(r.balls[o].id);return l&&(!i||i===l)});return s.length?s:n.filter(o=>r.balls[o].id===8)}function Et(r){var t;return O(r)&&((t=r.match)==null?void 0:t.called)&&r.shots>0&&ee(r).some(e=>r.balls[e].id===8)}function Si(r){let t=r.match;return O(r)?r.shots?ee(r).some(e=>r.balls[e].id===8)?"黑 8":Ne[t.groups[t.turn]]:"开球":t.phase==="red"?"红球":t.phase==="color"?"任选彩球":yi[t.on]}function bi(r,t,e,n){Object.assign(r.balls[t],{x:e,z:n,down:!1,fall:0,vx:0,vz:0,rx:0,rz:0,spin:0}),r.match.returns.includes(t)||r.match.returns.push(t)}function vi(r,t,e,n){let{r:i,L:s,W:o}=r.bed;return Math.abs(e)<=s-i&&Math.abs(n)<=o-i&&r.balls.every((l,c)=>t===c||l.down||Math.hypot(e-l.x,n-l.z)>2*i+1e-5)}function Ue(r,t){let e=new _t(r.bed.mode).balls;for(let n of t.sort((i,s)=>jt(s)-jt(i))){let i=O(r)?[e[1]]:[e[n],...Qt.slice().reverse().map(o=>e[o])],s=i.find(o=>vi(r,n,o.x,o.z));if(!s){let{x:o,z:l}=i[0];for(let c of[1,-1]){for(let a=.001;Math.abs(o+c*a)<r.bed.L;a+=.001)if(vi(r,n,o+c*a,l)){s={x:o+c*a,z:l};break}if(s)break}}s&&bi(r,n,s.x,s.z)}}function yn(r,t){r.match.hand=t;let e=r.bed.baulk-r.bed.L;if(!(t==="any"&&kt(r,r.cue.x,r.cue.z)))for(let n=0;n<2300;n++){let i=Math.sqrt(n)*.015,s=n*2.39996,o=e-.134+Math.cos(s)*i,l=Math.sin(s)*i;if(kt(r,o,l)){bi(r,0,o,l);return}}}function Sn(r,t,e){r.winner==null&&(r.winner=t,r.frames[t]++,r.reason=e,r.hand=null)}function wi(r){let t=r.match;t&&t.winner==null&&Sn(t,1-t.turn,Vt(t)+"认输")}function Ss(r,t,e,n,i){let s=r.match,o=s.turn,l=1-o,c=r.shots===1,a=y=>r.balls[y].id,u=e.find(y=>a(y)===8),h=t.rails.some(y=>y.after),f=new Set(t.rails.filter(y=>y.after&&y.i).map(y=>y.i)).size,d=n?"母球落袋":t.first?i.includes(t.first)?"":"首碰错误":"未碰目标球";!d&&s.strict&&!e.length&&(c&&f<4&&(d="开球未进球且不足四颗目标球碰库"),!c&&!h&&(d="碰球后未进球也未碰库")),u&&!c?(i.includes(u)?!d&&s.called&&t.pots.find(y=>y.i===u).p!==s.call&&(d="黑 8 未进指定袋"):d="提前打进黑 8",Sn(s,d?l:o,d||"合法打进黑 8")):u&&Ue(r,[u]);let m="";if(!d&&!c&&!s.groups[o]&&e.length&&!u){let y=xe(a(t.first));e.some(S=>xe(a(S))===y)&&(s.groups[o]=y,s.groups[l]=3-y,m="分组为"+Ne[y])}let p=e.filter(y=>xe(a(y))===s.groups[o]&&a(y)!==8),g=d?0:c?e.length:p.length+(u?1:0);return s.groups[0]&&(s.score=s.groups.map(y=>r.balls.slice(1).filter(S=>S.down&&xe(S.id)===y).length)),d&&s.winner==null&&yn(r,c?"line":"any"),{points:g,foul:d,info:c&&u?"黑 8 已复位":m,assigned:!!m}}function bs(r,t,e,n,i){let s=r.match,o=s.turn,l=1-o,{first:c}=t,a=r.balls.slice(7).filter(x=>!x.down).length,u=s.phase==="clear",h=u&&s.on===6,f=e.filter(x=>!i.includes(x)||s.phase==="color"&&x!==c),d=n?"母球落袋":c?i.includes(c)?f.length?"误入"+_i(r,f[0]):"":"首碰"+_i(r,c)+"错误":"未碰目标球",m=d?0:e.reduce((x,y)=>x+jt(y),0),p="",g=0;return d?(g=Math.max(4,u?jt(s.on):0,jt(c),...f.map(jt)),s.score[l]+=g,p="对方 +"+g+" 分"):s.score[o]+=m,(!u||d)&&Ue(r,e.filter(x=>x<7)),h&&(m||d)?s.score[o]!==s.score[l]?Sn(s,s.score[o]>s.score[l]?o:l,"决胜黑球"):(r.balls[6].down?Ue(r,[6]):(r.balls[6].down=!0,Ue(r,[6])),yn(r,"D"),p+=" 平分重摆黑球",s.tiebreak=!0):u?m&&(s.on=Qt[Qt.indexOf(s.on)+1]):s.phase==="red"&&m?s.phase="color":a?s.phase="red":(s.phase="clear",s.on=3),n&&s.winner==null&&yn(r,"D"),{points:m,foul:d,info:p,penalty:g}}function Fe(r,t=r.report){let e=r.match,n=e.turn,i=t.pots.map(m=>m.i).filter(Boolean),s=t.pots.some(m=>!m.i),o=ee(r,i);e.hand=null,e.returns=[],e.tiebreak=!1,s&&e.returns.push(0);let l=(O(r)?Ss:bs)(r,t,i,s,o),{points:c,foul:a,info:u}=l,h=e.stats[n];h.shots++,h.fouls+=+!!a,h.good+=+(c>0),a||(h.pots+=O(r)?c:i.length),e.run+=c,e.runs[n]=Math.max(e.runs[n],e.run),(!c||e.tiebreak)&&e.winner==null&&(e.turn=1-n,e.run=0),e.call=-1;let f=[a||(c?O(r)?"进 "+c+" 球":"得 "+c+" 分":"未得分"),u].filter(Boolean).join(" · "),d={turn:n,shot:r.shots,first:t.first,score:[...e.score],pots:i,summary:f,...l,report:t};return e.log.push(d),e.log.length>20&&delete e.log[e.log.length-21].report,d}var ve=(r,t)=>Math.hypot(r.x-t.x,r.z-t.z),ne=(r,t)=>Math.atan2(t.z-r.z,t.x-r.x);function rt(r,t,e){return{x:r.x+Math.cos(t)*e,z:r.z+Math.sin(t)*e}}function Ti(r,t,e,n){let i=e.x-t.x,s=e.z-t.z;return!r.balls.some((o,l)=>{if(!l||o.down||l===n)return!1;let c=L(((o.x-t.x)*i+(o.z-t.z)*s)/(i*i+s*s),0,1);return Math.hypot(o.x-t.x-i*c,o.z-t.z-s*c)<2.005*r.bed.r})}function _e(r,t=r.cue,e=ee(r)){let{r:n,L:i,W:s,pockets:o}=r.bed,l=[];for(let c of e){let a=r.balls[c];for(let u=0;u<o.length;u++){let h=o[u],f=ne(a,h),d=rt(a,f,-2*n);if(Math.abs(d.x)>i-n||Math.abs(d.z)>s-n)continue;let m=ne(t,d),p=Math.cos(f-m);if(p<.29||!Ti(r,t,d,c)||!Ti(r,a,h,c))continue;let g=ve(a,h),x=ve(t,d),y=h.x?Math.min(Math.abs(Math.sin(f)),Math.abs(Math.cos(f))):Math.abs(Math.sin(f)),S=x*.82+g*.95+(1-p)*2.6+Math.max(0,.44-y)*3.7,v=L(Math.round((O(r)?23:26)+g*8+x*6+(1/p-1)*17),24,87);l.push({angle:m,i:c,p:u,power:v,top:0,side:0,rank:S,ghost:d,cut:Math.acos(L(p,-1,1))*180/Math.PI})}}return l.sort((c,a)=>c.rank-a.rank)}function ws(r,t){var n;let e=null;for(let i of t){let s=ne(r.cue,r.balls[i]),o=r.bed.r*1.45/ve(r.cue,r.balls[i]);for(let l of[s,s+o,s-o]){let c=Kt(r.bed,r.balls,l);t.includes(r.balls.indexOf(c.hit))&&(!e||e.dist>c.dist)&&(e={angle:l,dist:c.dist})}}if(!e){let{r:i,L:s,W:o}=r.bed;for(let l of t)for(let c of["x","z"])for(let a of[-1,1]){let u={...r.balls[l]};u[c]=2*a*((c==="x"?s:o)-i)-u[c];let h=ne(r.cue,u),f=Kt(r.bed,r.balls,h);if(f.hit||f.dist<.005)continue;let d=c==="x"?Math.PI-h:-h,m=rt(f,d,.002),p=Kt(r.bed,[m,...r.balls.slice(1)],d);if(t.includes(r.balls.indexOf(p.hit)))return{angle:h,power:66,top:0,side:0,p:0}}}return{angle:(n=e==null?void 0:e.angle)!=null?n:ne(r.cue,r.balls[t[0]]),power:O(r)?50:39,top:0,side:0,p:0}}function bn(r,t){let e=new _t(r.bed.mode);e.bed=r.bed,e.balls=r.balls.map(n=>({...n})),e.angle=t.angle,e.shots=r.shots,e.strike(t.power,t.side,t.top);for(let n=0;n<8e3&&e.moving;n++)e.tick();return e}function Ei(r,t=Math.random){var l,c;let e=r.match,n=ee(r),i=!r.shots&&O(r),s;if(i)s={angle:0,power:89,i:1,p:0,side:0,top:.15};else{if(e.hand){let u=(c=(l=_e(r)[0])==null?void 0:l.rank)!=null?c:1/0,h=null,{L:f,W:d}=r.bed;for(let m of n)for(let p of r.bed.pockets){let g=r.balls[m],x=rt(g,ne(g,p),-.38);if(!kt(r,x.x,x.z))continue;let y=_e(r,x,[m])[0];y&&y.rank<u&&(u=y.rank,h=x)}if(!h&&e.hand!=="any")for(let m of[-.22,-.1,.1,.22]){let p={x:r.bed.baulk-f-.11,z:m*d};if(!kt(r,p.x,p.z))continue;let g=_e(r,p)[0];g&&g.rank<u&&(u=g.rank,h=p)}h&&Object.assign(r.cue,h)}let a=_e(r);if(s=a[0]||ws(r,n),e.level===0&&a.length&&(s=a[Math.floor(t()*Math.min(3,a.length))]),e.level>0&&a.length){let u=-1/0;for(let h of a.slice(0,e.level===2?6:2)){let f=bn(r,h);f.match={...e,groups:e.groups.slice(),score:e.score.slice(),frames:e.frames.slice(),runs:e.runs.slice(),stats:e.stats.map(g=>({...g})),log:[],call:h.p};let d=Fe(f),m=e.level===2&&d.points&&f.match.winner==null?_e(f)[0]:null,p=(d.foul?-30:d.points*3)-h.rank+(m?3-m.rank:0);p>u&&(s=h,u=p)}}}let o=i?.001:[.019,.0048,.0014][e.level];return{...s,angle:s.angle+(t()*2-1)*o,power:L(s.power+Math.round((t()*2-1)*(3-e.level)),10,100)}}var At=[["直线入袋","基础","让白球、目标球和袋口排成一线。瞄准目标球中心，先用中杆熟悉这段距离。"],["长台直球","准度","距离越远，微小的瞄准偏差越明显。先站在球杆后方看准直线，再用方向键微调。"],["半球切入","角度","沿袋口到目标球的连线，向后退一个球直径，就是母球中心要到达的位置。约 30° 时可尝试瞄准目标球边缘。"],["薄球切入","角度","打薄时传给目标球的速度较少。留意白球横向分离，避免跟进另一只袋口。"],["贴库进攻","角度","先看目标球和库边的缝隙。瞄准袋口内沿，观察是先碰球还是先碰库。"],["直线定杆","走位","让母球在接触时接近滑行、不带明显前后旋。短距离可以稍打低一点，观察白球是否停在圆内。"],["高杆跟进","走位","击点上移，让母球在碰撞后继续向前滚。目标是进球后把白球送入前方的金圈。"],["低杆拉回","走位","近距离击打母球下部，保留后旋到撞球时。目标是把白球拉回后方金圈。"],["连续清台","衔接","先找最后一球的进攻线，再反推前一杆母球的落点。进一颗之前，先想好下一颗。"],["切球定分离线","滑行","首碰时保留滑行，看白线与金线近似垂直。再调高击点，观察白球怎样向前弯。"],["一库翻袋","翻袋","先找目标球的碰库点，再倒推出杆方向。库边会吸收速度，反弹角会有变化。"],["借球传进","组合球","先看远球到袋口的线，再从接触点往回找近球的方向。看金线怎样接上青线。"],["加塞一库解球","解球","直线被挡，先让白球吃一库。看侧旋怎样改变反弹方向，再回到中杆用相同力度和瞄准试一次。"],["长距离拉回","强低杆","用低击点和短的母球行程保留后旋。正撞后白球先减速再回拉，留意它经过起点、进入金圈的时机。"]];function wn(r,t){return t===8?O(r)?"三球清台":"清彩六球":At[t][0]}var ye=8,Ts=r=>r>=90?"精准稳健":r>=75?"进阶选手":r>=55?"稳定入门":r>=30?"基础成长":"起步练习";function Oe(r,t,e=!1,n=[],i=1){r.reset(),r.match=null;let{W:s,L:o,r:l,pockets:c}=r.bed,a=O(r),u=t===4?4:5,h=c[u],f=t,d=r.drill={index:t,exam:e,results:n,attempt:i,done:!1,hinted:!1,p:u,stage:0,info:"",target:a?1:7};for(let w of r.balls.slice(1))w.down=!0;if(f>=9){let w=r.balls[d.target],E=r.balls[d.target+1],_=(T,I)=>Object.assign(T,I,{down:!1}),M=(T,I,U=0,G=0)=>{d.solution={angle:T,power:I,top:U,side:G},r.angle=T+.033};if(f===9||f===13){_(w,rt(h,.79,-.58));let T=rt(w,.79,-2*l);if(f===9){let I=.79-Math.PI/6;_(r.cue,rt(T,I,-.41)),M(I,a?38:45,-.258)}else _(r.cue,rt(T,.79,-.21)),M(.79,a?35:42,-.8),d.zone={...rt(T,.79,a?-.69:-.86),r:.13}}else f===10?(_(w,{x:.25*o,z:-.23*s}),_(r.cue,{x:w.x-.6,z:w.z+.45}),M(a?-.606:-.6041,60,-.18)):f===11?(_(E,rt(h,.7,-.32)),_(w,rt(rt(E,.7,-2*l),.37,-.42)),_(r.cue,rt(rt(w,.37,-2*l),.13,-.5)),M(.13,37),d.final=d.target+1):f===12&&(_(w,rt(h,1.02,-.62*s)),_(r.cue,{x:-.03*o,z:.23*s}),_(E,{x:(w.x+r.cue.x)/2,z:(w.z+r.cue.z)/2}),M(a?-1.0912:-1.1292,63,0,.6));return d}if(f===8){d.order=a?[1,2,5]:Qt.slice(),d.target=d.order[0],d.p=-1;for(let w of d.order)r.balls[w].down=!1;if(a)for(let[w,[E,_]]of[[-.16,.58],[.52,-.42],[.76,.36]].entries())Object.assign(r.balls[d.order[w]],{x:E*o,z:_*s});return Object.assign(r.cue,{x:-.63*o,z:.11*s}),r.angle=.42,d}let m=.61,p=[.42,.8,.53,.44,.61,.44,.44,.44][f],g=[.47,a?1.27:1.82,.55,.48,.47,.23,.21,.15][f],x=[0,0,30,52,15,0,0,0][f];f===4&&(m=-.112),f===1&&(m=.47),e&&(p+=.032,f<5&&(g+=.056));let y=r.balls[d.target];Object.assign(y,rt(h,m,-p),{down:!1});let S=rt(y,m,-2*l),v=m-x*Math.PI/180;Object.assign(r.cue,rt(S,v,-g));let b=(a?[24,31,41,51,25,47,18,31]:[26,34,51,64,28,59,19,35])[f];if(d.solution={angle:v,top:[0,0,0,0,0,-.12,.55,-.62][f],side:0,power:b},d.ghost=S,f>=5){let w=[0,.22,-.27][f-5];d.zone={...rt(S,m,w),r:[.065,.105,.12][f-5]}}return r.angle=v+(e?f%2?.083:-.069:f===0?.04:.078),d}function Tn(r){let t=r.drill,e=te(t.p)+"袋";return t.index===9?"目标球进"+e+"，首碰时白球接近滑行。":t.index===10?"让目标球碰一次库后进"+e+"。":t.index===11?"先碰近球，借它将远球传进"+e+"。":t.index===12?"白球先碰一次库，绕过障碍把远球打进"+e+"。":t.order?(O(r)?"按 1、10、8 号顺序进球":"按黄、绿、棕、蓝、粉、黑顺序进球")+"，不中断。":"把目标球打进"+te(t.p)+"袋"+(t.zone?"，白球停在金圈内。":"。")}function Be(r){let t=r.drill,e=r.report;if(t.done)return;let n=e.first===t.target,i=e.pots.some(p=>!p.i),s=e.pots.some(p=>{var g;return p.i===((g=t.final)!=null?g:t.target)&&(t.p===-1||p.p===t.p)}),o=t.zone?ve(r.cue,t.zone):0,l=t.solution?Math.atan2(Math.sin(e.angle-t.solution.angle),Math.cos(e.angle-t.solution.angle))*180/Math.PI:0,c=n&&s&&!i&&e.pots.length===1,a=t.index===9&&Math.abs(e.rollAtHit)>.14?"首碰时还有明显前旋或后旋，微调击点。":t.index===10&&e.rails.filter(p=>p.i===t.target).length!==1?"目标球需要恰好碰一次库。":t.index===12&&e.rails.filter(p=>!p.i&&!p.after).length!==1?"白球需要先碰一次库再碰目标球。":"",u=c&&!a&&(!t.zone||o<=t.zone.r),h=l>0?"逆时针":"顺时针",f=Math.abs(l)>.12?"尝试将出杆方向"+h+"微调 "+Math.abs(l).toFixed(1)+"°。":"方向接近参考线，试着改变力度。",d=i?"母球落袋，试着减力或改变击点。":n?s?e.pots.length!==1?"多颗球同时落袋，请按顺序单独打进。":a||(u?t.zone?"进球并完成走位！":"目标球入袋！":"白球距圈心 "+Math.round(o*100)+" cm。调整击点或力度。"):t.order?"进攻未果，检查下一杆的走位。":f:(e.first?"首碰球错误。":"没有碰到目标球。")+(t.order?"":f);if(t.order&&u&&(t.stage++,t.stage<t.order.length)){t.target=t.order[t.stage],t.info="已连进 "+t.stage+" 颗";return}let m=u?10:i||!n?0:c?6:2;return t.result={index:t.index,success:u,score:m,info:d,hinted:t.hinted,cut:e.cut,error:o,hit:n,pot:s,scratch:i,power:e.power},t.done=!0,t.info=d,t.exam&&t.results.push(t.result),t.result}function Ai(r){var i;let t=Math.round(r.reduce((s,o)=>s+o.score,0)/80*100),e=[["直线",[0,1]],["切球与贴库",[2,3,4]],["母球控制",[5,6,7]]].map(([s,o])=>{let l=r.filter(c=>o.includes(c.index));return{name:s,rate:Math.round(l.reduce((c,a)=>c+a.score,0)/(10*o.length)*100)}}),n=r.slice().sort((s,o)=>s.score-o.score)[0];return{score:t,grade:Ts(t),sections:e,results:r,recommend:(i=n==null?void 0:n.index)!=null?i:0}}var ie={m:"沉稳男声",f:"清亮女声",off:"关闭"},Ci={break:"请开球。",one:"请一号选手击球。",two:"请二号选手击球。",you:"请您击球。",cpu:"轮到电脑击球。",again:"好球，请继续。",foul:"犯规。",free:"犯规，自由球。",line:"犯规，线后自由球。",p4:"犯规，罚四分。",p5:"犯规，罚五分。",p6:"犯规，罚六分。",p7:"犯规，罚七分。",win1:"一号选手获胜。",win2:"二号选手获胜。",win:"恭喜您获胜。",lose:"电脑获胜。",tie:"平分，重摆黑球。",point1:"一分。",point2:"两分。",point3:"三分。",point4:"四分。",point5:"五分。",point6:"六分。",point7:"七分。",nice:"漂亮，进球了！",zone:"好球！走位很准。",miss:"再来一杆，试着微调角度。",scratch:"母球落袋，注意控制力度。",position:"球进了，再练练白球走位。",target:"先看准目标球。",clear:"漂亮，清台了！"};function ze(r,t){var s,o;let e=r.match,n=r.drill,i=r.report;return e?e.winner!=null?e.kind==="cpu"?e.winner?"lose":"win":e.winner?"win2":"win1":t?e.tiebreak?"tie":t.foul?O(r)?e.hand==="line"?"line":"free":Ci["p"+t.penalty]?"p"+t.penalty:"foul":t.points?!O(r)&&t.points<=7?"point"+t.points:"again":e.kind==="cpu"?e.turn?"cpu":"you":e.turn?"two":"one":"break":i?i.pots.some(l=>l.i===0)?"scratch":n?(s=n.result)!=null&&s.success?n.zone?"zone":n.order?"clear":"nice":n.done?!i.first||i.first!==n.target?"target":(o=n.result)!=null&&o.pot&&n.zone?"position":"miss":"nice":r.potted===r.balls.length-1?"clear":i.pots.length?"nice":i.first?null:"target":null}var En=(r,t)=>"voices/"+r+"/"+t+".mp3";var se=(r,t=r.turn)=>r.kind==="cpu"?t?"电脑":"你":t?"二号选手":"一号选手",Ri=r=>se(r,r.winner)+(Ht(r)?"赢得比赛":"赢得本局");function Ii(r){return"第"+r.number+"局，"+se(r)+"开球。"}function An(r,t){let e=r.match;if(!t)return se(e)+"认输，"+Ri(e)+"。";let{foul:n,points:i,turn:s,penalty:o}=t,l="请"+se(e)+"击球",c=[];return n?(c.push("犯规",n.replace("黑 8","黑八")),O(r)?e.winner==null&&c.push(e.hand==="line"?"线后自由球":"自由球"):c.push(se(e,1-s)+"加"+o+"分")):!O(r)&&i?c.push("单杆"+e.run+"分"):O(r)&&t.assigned?c.push(se(e,s)+"打"+Ne[e.groups[s]]):O(r)&&e.returns.includes(r.balls.findIndex(a=>a.id===8))?c.push("黑八复位"):O(r)&&i&&e.winner==null&&c.push("进"+i+"球，继续击球"),e.winner!=null?(O(r)||c.push(e.score.join("比")),c.push(Ri(e))):e.tiebreak?c.push("平分，重摆黑球",l):i||c.push(l),c.join("，")+"。"}function Pi(r){var n,i;let t=r.report,e=r.drill;return t.pots.some(s=>!s.i)?"母球落袋。":e?(n=e.result)!=null&&n.success?e.zone?"进球，走位到位。":"挑战成功。":(i=e.result)!=null&&i.pot&&e.result.hit&&e.zone?"球进了，母球没有停在圈内。":e.done?t.first?t.first!==e.target?"首碰球错误。":"本次未完成。":"没有碰到目标球。":"已连进"+e.stage+"球。":r.potted===r.balls.length-1?"清台。共用"+r.shots+"杆。":t.pots.length?"进"+t.pots.length+"球。":""}function Li(r,t){var s;let e=new _t(r),n=Oe(e,t),i=bn(e,n.solution);if(i.drill=n,!((s=Be(i))!=null&&s.success))throw Error("示范球形未通过校验");return{...i.report,lesson:t,zone:n.zone,p:n.p}}function Di(r){let t=r.top<-.09?"低":r.top>.09?"高":"",e=r.side<-.09?"左":r.side>.09?"右":"",n=Math.round(Math.hypot(r.side,r.top)*100);return(e+t||"中")+"杆"+(n?" "+n+"%":"")+" · 力度 "+r.power+"%"}var ke=class{constructor(t){this.source=t,this.duration=t.time,this.speed=t.lesson!=null?.5:1,this.playing=!0,this.reset()}reset(){var n;let t=this.source,e=this.game=new _t(t.mode);t.start.forEach((i,s)=>{i?Object.assign(e.balls[s],{x:i[0],z:i[1],spin:i[2]||0}):e.balls[s].down=!0}),(t.zone||t.p!=null)&&(e.drill={zone:t.zone,p:t.p}),e.angle=t.angle,e.strike(t.power,t.side,t.top),this.time=this.ticks=0,this.extra=[],this.other=(n=t.pots.find(i=>i.i&&i.i!==t.first))==null?void 0:n.i}seek(t,e,n,i){let s=L(t,0,this.duration),o=Math.round(s/Tt);this.ticks>o&&(this.reset(),i==null||i());let l=this.game;for(l.sound=e,!this.ticks&&o&&(e==null||e("cue",this.source.v,l.cue.x,Math.hypot(this.source.top,this.source.side)*this.source.v,l.cue.z,0));this.ticks<o&&l.moving;){let c=l.balls[this.other];if(c&&!c.down){let a=[Math.round(c.x*1e3),Math.round(c.z*1e3)],u=this.extra[this.extra.length-1];(!u||Math.hypot(a[0]-u[0],a[1]-u[1])>10)&&this.extra.push(a)}l.tick(),this.ticks++,n==null||n(l,Tt)}!l.moving&&l.report.pots.some(c=>!c.i)&&(l.cue.down=!0),this.time=s,s>=this.duration&&(this.playing=!1)}get message(){let t=this.source;return t.lesson!=null?At[t.lesson][2]:t.first?this.game.report.first?t.pots.some(e=>!e.i)?"白球落袋。看分离方向，下一杆尝试调整高低杆避开袋口。":t.cut>45?"薄切保留了较多母球速度。留意白球的下一次碰库。":t.rollAtHit<-.14?"首碰时仍有后旋。看白球如何向瞄准线后方偏移。":t.rollAtHit>.14?"首碰时白球有前旋。观察它离开切线后向前滚动的距离。":"首碰时接近滑行，正撞时白球趋于停住，切球时两条路线接近垂直。":"留意首碰位置，白线是母球，金线是首碰球。":"观察白球的实际路线，检查是否瞄偏或力度不足。"}};var Gt=[{name:"白蜡木",tip:.0049,shaft:"#d2a166",ferrule:"#b8904f",butt:"#271612",ring:"#d29c4e",label:"铜箍 · 9.8 mm"},{name:"枫木",tip:.00625,shaft:"#f1d396",ferrule:"#ede6cf",butt:"#7d2c1d",ring:"#eed4a1",label:"白箍 · 12.5 mm"},{name:"碳纤维",tip:.0059,shaft:"#38414a",ferrule:"#20242c",butt:"#11171a",ring:"#73c3ce",label:"黑箍 · 11.8 mm"}];function Me(r){return Number.isInteger(r)&&Gt[r]?r:0}var St=.81,Cn=.94,Ve=.012,Es=.207,Ge=r=>Ve+r*55e-6,Rn=r=>r*r*(3-2*r);function Ni(r,t,e,n){let i=Ge(r);if(e)return e.gap*(1-L(t/n,0,1)**1.35)-i;let s=.037+.00152*r;if(t<.275)return s*Rn(t/.275);let o=L((t-.368)/.14,0,1);return s-(s+i)*o*o}function Fi(r,t,e,n){let{contact:i,rise:s,y:o,distance:l}=r;if(!n){let f=Ge(t)+e,d=l-i-.017;return{pull:i+Math.min(f,d),lift:0}}let c=n.time,a=Math.min(.026+89e-5*n.power,(o-.007)/s),u=L(c/(.119-43e-5*n.power),0,1),h=Rn(L((c-.34)/.43,0,1));return{pull:i-a*u*(2-u)+h*.37,lift:.087*Rn(L((c-.48)/.35,0,1))}}var re=r=>L((St-r)/St,0,1);function Ui(r){if(r>=St)return Ve*L((Cn-r)/(Cn-St),0,1);let t=re(r);return Ve+(Es-Ve)*t*(1.3-.3*t)}var He=class{constructor(t){this.x=this.goal=St,this.time=this.moved=t,this.back=0,this.farthest=St,this.speed=0,this.fired=!1,this.toward=!1}advance(t){let e=Math.max(0,t-this.time);this.time=Math.max(this.time,t);let n=this.goal<this.x,i=re(Math.min(this.goal,this.x)),s=n?14+60*i*i:9+13*i;this.x+=(this.goal-this.x)*(1-Math.exp(-e/s)),this.back=Math.max(this.back,re(this.x))}move(t,e){if(this.fired)return;let n=L(t,0,1),i=n-this.goal,s=Math.max(1,e-this.moved);if(this.advance(e),Math.abs(i)<1e-4)return;if(i<0)this.toward&&this.goal-n>.002&&(this.farthest=n,this.back=re(this.x)),this.toward=!1,this.speed=0,this.farthest=Math.min(this.farthest,n);else{this.toward=!0;let a=Math.exp(-s/52);this.speed=this.speed*a+Math.min(12,i*1e3/s)*(1-a)}if(this.goal=n,this.moved=e,n<Cn||!this.toward||re(this.farthest)<.09)return;let o=L(.78*this.back+.22*re(this.farthest),0,1),l=L((this.speed-.12)/5.6,0,1);return this.fired=!0,{power:Math.round(L(3+o*(23+54*l)+22*l,3,100)),draw:o,speed:this.speed,gap:Ui(this.x)}}get gap(){return Ui(this.x)}};var Oi="xiangdai.table.1",Bi=()=>({x:0,y:0}),We=class{constructor(t,e,n){var l,c;this.api=t,this.view=e,this.audio=n,this.tables={},this.panel="",this.message="",this.spin=Bi(),this.power=68,this.assist=!0,this.sound=!0,this.voices={ref:"m",coach:"f"},this.cueIndex=0,this.config={...Mn},this.book={wins:0,frames:0,drills:{},tests:[]};let i;try{i=JSON.parse(t.getStorageSync(Oi)||"null")}catch(a){}let s=(i==null?void 0:i.mode)==="snooker"?"snooker":"eight";this.select(s);let o=this.g;if(((l=i==null?void 0:i.balls)==null?void 0:l.length)===o.balls.length&&i.balls.every(a=>Number.isFinite(a.x+a.z))&&Number.isFinite(i.angle)){for(let a of["balls","shots","angle","report","drill","match"])o[a]=i[a];for(let a of["assist","sound","manual","power","spin","book","config","message"])i[a]!=null&&(this[a]=i[a])}this.view.cueIndex=this.cueIndex=Me(i==null?void 0:i.cueIndex);for(let a of["ref","coach"]){let u=(c=i==null?void 0:i.voices)==null?void 0:c[a];Object.keys(ie).includes(u)&&(this.voices[a]=u)}this.effects=(...a)=>{this.sound&&this.audio.play(...a)},this.botTime=Date.now()+1300}chooseCue(t){this.view.cueIndex=this.cueIndex=Me(t),this.save()}chooseVoice(t,e){var n,i;!["ref","coach"].includes(t)||!Object.keys(ie).includes(e)||(this.voices[t]=e,(i=(n=this.audio).silence)==null||i.call(n),e!=="off"&&(this.sound=!0,this.audio.unlock(),this.announce(t,t==="ref"?"break":"zone")),this.save())}announce(t,e){var i,s;let n=this.voices[t];!this.sound||n==="off"||!e||(s=(i=this.audio).speak)==null||s.call(i,n,e,()=>{var o;this.message="语音播放失败，已保留文字提示",(o=this.wake)==null||o.call(this)})}select(t){var n,i;let e=this.g=(i=(n=this.tables)[t])!=null?i:n[t]=new _t(t);this.mode=t,e.sound=(...s)=>this.effects(...s),this.view.load(e),this.view.preset("top")}save(){if(this.g.moving||this.shot||this.movie||this.botMove)return;let{balls:t,angle:e,shots:n,report:i,drill:s,match:o}=this.g,{mode:l,sound:c,assist:a,power:u,spin:h,manual:f,book:d,config:m,message:p}=this,g=o&&{...o,log:o.log.slice(-24).map(({report:x,...y})=>y)};try{this.api.setStorageSync(Oi,JSON.stringify({mode:l,sound:c,assist:a,power:u,spin:h,manual:f,book:d,config:m,message:p,voices:this.voices,cueIndex:this.cueIndex,balls:t,angle:e,shots:n,report:i,drill:s,match:g}))}catch(x){this.message="本机未能存档，请检查可用空间"}}start(t,e=0,n=[]){var o,l;(l=(o=this.audio).silence)==null||l.call(o);let i=this.g,s=i.match;this.resetInput(),this.view.preset("top"),this.panel="",this.movie=null,this.placing=!1,this.message="",this.spin=Bi(),this.power=this.mode==="eight"?68:45,t==="cpu"||t==="local"||t==="next"?(t!=="next"&&(this.config.kind=t),Mi(i,this.config,t==="next"?s:null),this.message=Ii(i.match),this.announce("ref","break"),this.botTime=Date.now()+1e3):t==="lesson"||t==="exam"?(Oe(i,e,t==="exam",n),this.power=32):(i.reset(),i.match=null,i.drill=null),this.save()}get locked(){var t;return!!(this.g.moving||this.shot||(t=this.returns)!=null&&t.length)}get ready(){var t,e;return!this.locked&&!this.movie&&!Mt(this.g)&&((t=this.g.match)==null?void 0:t.winner)==null&&!((e=this.g.drill)!=null&&e.done)}get guide(){var t;return!((t=this.g.drill)!=null&&t.exam)&&(this.g.match?this.g.match.guide:this.assist)}resetInput(){this.hand=null,this.drag=null,this.stroke=0}put(t,e){if(!this.placing||!this.ready)return;let n=this.view.world(t,e);if(!n||!kt(this.g,n.x,n.z)){this.message="请在可摆区域内选择空位";return}Object.assign(this.g.cue,{x:n.x,z:n.z}),this.placing=!1,this.message="母球已就位",this.save()}hint(){let t=this.g.drill,e=t==null?void 0:t.solution;!e||t.exam||!this.ready||(t.hinted=!0,this.g.angle=e.angle,this.spin={x:e.side,y:e.top},this.power=e.power,this.message="已对准参考线 · 力度 "+e.power+"%",this.save())}replay(t=!1){var n,i,s;if(this.locked||(n=this.g.drill)!=null&&n.exam&&!this.g.drill.done)return;let e=t?Li(this.mode,this.g.drill.index):this.g.report;e&&((s=(i=this.audio).silence)==null||s.call(i),this.movie=new ke(e),this.panel="",this.placing=!1,this.view.preset("top"),this.resetInput())}exitReplay(){this.movie=null,this.botTime=Date.now()+1100,this.view.preset("top")}fire(t=null,e=!1,n=Date.now()){var i,s;if(!(this.panel||this.placing||this.locked||this.movie||!e&&!this.ready)){if(Et(this.g)&&this.g.match.call<0){this.panel="call",this.resetInput();return}(s=(i=this.audio).silence)==null||s.call(i),this.resetInput(),t&&(this.power=t.power),this.shot={input:t,start:n,duration:t?L(t.gap*1e3/(.45+.055*t.power),12,62):508,bot:e},this.message=""}}archive(){let{match:t,drill:e}=this.g,n=this.book;if((t==null?void 0:t.winner)!=null&&!t.recorded&&(t.recorded=!0,n.frames++,t.winner===0&&n.wins++),e!=null&&e.done&&!e.recorded){if(e.recorded=!0,e.exam){if(e.results.length===ye){let{score:i,grade:s,recommend:o,sections:l}=Ai(e.results);n.tests.unshift({score:i,grade:s,recommend:o,sections:l,mode:this.mode}),n.tests.length=Math.min(10,n.tests.length)}}else if(e.result.success){let i=this.mode+e.index;n.drills[i]=(n.drills[i]||0)+1}}this.save()}giveUp(){wi(this.g),this.message=An(this.g),this.panel="",this.archive(),this.announce("ref",ze(this.g))}finish(t){let e=this.g,n=e.match;if(n){let s=Fe(e);this.message=An(e,s),this.announce("ref",ze(e,s)),n.log.length>24&&n.log.shift()}else e.drill?(Be(e),this.message=e.drill.info):this.message=Pi(e)||"本杆未进 · 试试调整角度";n||this.announce("coach",ze(e));let i=n?n.returns:e.report.pots.some(s=>!s.i)?[0]:[];this.returns=i.map(s=>{let o=e.report.pots.find(l=>l.i===s);return{i:s,from:o?e.bed.pockets[o.p]:e.report.start[s]?{x:e.report.start[s][0],z:e.report.start[s][1]}:e.balls[s],progress:0}}),this.botMove&&(this.power=this.botMove.power,this.spin=this.botMove.spin,this.botMove=null),this.botTime=t+1900+this.returns.length*640,this.archive()}advance(t,e){var o,l,c;let n=this.g,i=this.view,s=this.movie;if(this.panel)return!1;if(s)return s.playing&&s.seek(s.time+e*s.speed,this.effects,(a,u)=>i.roll(u,a)),s.playing;if((o=this.returns)!=null&&o.length){let a=this.returns[0];a.progress+=e/.64,a.progress>=1&&this.returns.shift()}if(Mt(n)&&!this.locked&&t>=this.botTime){this.botMove={power:this.power,spin:this.spin};let a=Ei(n);n.angle=a.angle,n.match.call=Et(n)?a.p:-1,this.spin={x:a.side,y:a.top},this.power=a.power,this.fire(null,!0,t)}if(this.hand&&(this.hand.advance(t),this.stroke=this.hand.gap-Ge(this.power)),this.shot){let{start:a,input:u,duration:h,bot:f}=this.shot,d=t-a;this.stroke=Ni(this.power,d/1e3,u,h/1e3),d>=h&&(this.shot=null,this.stroke=0,i.mode==="cue"&&i.lock(this.spin,t),n.strike(this.power,this.spin.x,this.spin.y),u&&(n.report.stroke={draw:u.draw,speed:u.speed}),!f&&this.power>22&&((c=(l=this.api).vibrateShort)==null||c.call(l,{type:this.power>70?"heavy":this.power>45?"medium":"light",fail(){}})),this.elapsed=0,e=0)}if(n.moving){for(this.elapsed+=e;this.elapsed>=Tt&&n.moving;)n.tick(),i.roll(Tt,n),this.elapsed-=Tt;i.standIfDue(t,!0),n.moving||this.finish(t)}return!!(this.locked||this.hand||i.rise||i.bend||Mt(n))}next(){let t=this.g.drill,e=this.g.match;if((e==null?void 0:e.winner)!=null)return this.start(Ht(e)?e.kind:"next");if(t!=null&&t.done)if(t.exam){if(t.results.length===ye){this.panel="record";return}this.start("exam",t.index+1,t.results)}else this.start("lesson",(t.index+1)%At.length)}};/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var ti=0,ei=1,ni=2,ii=3,si=4,ri=5,oi=6,ai=7;var li=300;var Hn=1e3,be=1001,Gn=1002;var ts=1006;var es=1008;var ns=1009;var is=1023;var we=2300,Qe=2301,Ke=2302,Wn=2400,Xn=2401,qn=2402;var ci="",xt="srgb",Yn="srgb-linear",Zn="linear",je="srgb";var he=2e3,Jn=2001;var Te=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,o=i.length;s<o;s++)i[s].call(this,t);t.target=null}}},at=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var In=Math.PI/180,$n=180/Math.PI;function hi(){let r=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(at[r&255]+at[r>>8&255]+at[r>>16&255]+at[r>>24&255]+"-"+at[t&255]+at[t>>8&255]+"-"+at[t>>16&15|64]+at[t>>24&255]+"-"+at[e&63|128]+at[e>>8&255]+"-"+at[e>>16&255]+at[e>>24&255]+at[n&255]+at[n>>8&255]+at[n>>16&255]+at[n>>24&255]).toLowerCase()}function B(r,t,e){return Math.max(t,Math.min(e,r))}function As(r,t){return(r%t+t)%t}function Pn(r,t,e){return(1-e)*r+e*t}var pt=class r{constructor(t=0,e=0){r.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=B(this.x,t.x,e.x),this.y=B(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=B(this.x,t,e),this.y=B(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(B(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,o=this.y-t.y;return this.x=s*n-o*i+t.x,this.y=s*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Pt=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,o,l){let c=n[i+0],a=n[i+1],u=n[i+2],h=n[i+3],f=s[o+0],d=s[o+1],m=s[o+2],p=s[o+3];if(l===0){t[e+0]=c,t[e+1]=a,t[e+2]=u,t[e+3]=h;return}if(l===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=p;return}if(h!==p||c!==f||a!==d||u!==m){let g=1-l,x=c*f+a*d+u*m+h*p,y=x>=0?1:-1,S=1-x*x;if(S>Number.EPSILON){let b=Math.sqrt(S),w=Math.atan2(b,x*y);g=Math.sin(g*w)/b,l=Math.sin(l*w)/b}let v=l*y;if(c=c*g+f*v,a=a*g+d*v,u=u*g+m*v,h=h*g+p*v,g===1-l){let b=1/Math.sqrt(c*c+a*a+u*u+h*h);c*=b,a*=b,u*=b,h*=b}}t[e]=c,t[e+1]=a,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,i,s,o){let l=n[i],c=n[i+1],a=n[i+2],u=n[i+3],h=s[o],f=s[o+1],d=s[o+2],m=s[o+3];return t[e]=l*m+u*h+c*d-a*f,t[e+1]=c*m+u*f+a*h-l*d,t[e+2]=a*m+u*d+l*f-c*h,t[e+3]=u*m-l*h-c*f-a*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,o=t._order,l=Math.cos,c=Math.sin,a=l(n/2),u=l(i/2),h=l(s/2),f=c(n/2),d=c(i/2),m=c(s/2);switch(o){case"XYZ":this._x=f*u*h+a*d*m,this._y=a*d*h-f*u*m,this._z=a*u*m+f*d*h,this._w=a*u*h-f*d*m;break;case"YXZ":this._x=f*u*h+a*d*m,this._y=a*d*h-f*u*m,this._z=a*u*m-f*d*h,this._w=a*u*h+f*d*m;break;case"ZXY":this._x=f*u*h-a*d*m,this._y=a*d*h+f*u*m,this._z=a*u*m+f*d*h,this._w=a*u*h-f*d*m;break;case"ZYX":this._x=f*u*h-a*d*m,this._y=a*d*h+f*u*m,this._z=a*u*m-f*d*h,this._w=a*u*h+f*d*m;break;case"YZX":this._x=f*u*h+a*d*m,this._y=a*d*h+f*u*m,this._z=a*u*m-f*d*h,this._w=a*u*h-f*d*m;break;case"XZY":this._x=f*u*h-a*d*m,this._y=a*d*h-f*u*m,this._z=a*u*m+f*d*h,this._w=a*u*h+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],o=e[1],l=e[5],c=e[9],a=e[2],u=e[6],h=e[10],f=n+l+h;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-c)*d,this._y=(s-a)*d,this._z=(o-i)*d}else if(n>l&&n>h){let d=2*Math.sqrt(1+n-l-h);this._w=(u-c)/d,this._x=.25*d,this._y=(i+o)/d,this._z=(s+a)/d}else if(l>h){let d=2*Math.sqrt(1+l-n-h);this._w=(s-a)/d,this._x=(i+o)/d,this._y=.25*d,this._z=(c+u)/d}else{let d=2*Math.sqrt(1+h-n-l);this._w=(o-i)/d,this._x=(s+a)/d,this._y=(c+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(B(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,o=t._w,l=e._x,c=e._y,a=e._z,u=e._w;return this._x=n*u+o*l+i*a-s*c,this._y=i*u+o*c+s*l-n*a,this._z=s*u+o*a+n*c-i*l,this._w=o*u-n*l-i*c-s*a,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,s=this._z,o=this._w,l=o*t._w+n*t._x+i*t._y+s*t._z;if(l<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,l=-l):this.copy(t),l>=1)return this._w=o,this._x=n,this._y=i,this._z=s,this;let c=1-l*l;if(c<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*s+e*this._z,this.normalize(),this}let a=Math.sqrt(c),u=Math.atan2(a,l),h=Math.sin((1-e)*u)/a,f=Math.sin(e*u)/a;return this._w=o*h+this._w*f,this._x=n*h+this._x*f,this._y=i*h+this._y*f,this._z=s*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class r{constructor(t=0,e=0,n=0){r.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(zi.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(zi.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,o=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*o,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*o,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,o=t.y,l=t.z,c=t.w,a=2*(o*i-l*n),u=2*(l*e-s*i),h=2*(s*n-o*e);return this.x=e+c*a+o*h-l*u,this.y=n+c*u+l*a-s*h,this.z=i+c*h+s*u-o*a,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=B(this.x,t.x,e.x),this.y=B(this.y,t.y,e.y),this.z=B(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=B(this.x,t,e),this.y=B(this.y,t,e),this.z=B(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,o=e.x,l=e.y,c=e.z;return this.x=i*c-s*l,this.y=s*o-n*c,this.z=n*l-i*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ln.copy(this).projectOnVector(t),this.sub(Ln)}reflect(t){return this.sub(Ln.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(B(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ln=new P,zi=new Pt,D=class r{constructor(t,e,n,i,s,o,l,c,a){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,l,c,a)}set(t,e,n,i,s,o,l,c,a){let u=this.elements;return u[0]=t,u[1]=i,u[2]=l,u[3]=e,u[4]=s,u[5]=c,u[6]=n,u[7]=o,u[8]=a,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,o=n[0],l=n[3],c=n[6],a=n[1],u=n[4],h=n[7],f=n[2],d=n[5],m=n[8],p=i[0],g=i[3],x=i[6],y=i[1],S=i[4],v=i[7],b=i[2],w=i[5],E=i[8];return s[0]=o*p+l*y+c*b,s[3]=o*g+l*S+c*w,s[6]=o*x+l*v+c*E,s[1]=a*p+u*y+h*b,s[4]=a*g+u*S+h*w,s[7]=a*x+u*v+h*E,s[2]=f*p+d*y+m*b,s[5]=f*g+d*S+m*w,s[8]=f*x+d*v+m*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],l=t[5],c=t[6],a=t[7],u=t[8];return e*o*u-e*l*a-n*s*u+n*l*c+i*s*a-i*o*c}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],l=t[5],c=t[6],a=t[7],u=t[8],h=u*o-l*a,f=l*c-u*s,d=a*s-o*c,m=e*h+n*f+i*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let p=1/m;return t[0]=h*p,t[1]=(i*a-u*n)*p,t[2]=(l*n-i*o)*p,t[3]=f*p,t[4]=(u*e-i*c)*p,t[5]=(i*s-l*e)*p,t[6]=d*p,t[7]=(n*c-a*e)*p,t[8]=(o*e-n*s)*p,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,o,l){let c=Math.cos(s),a=Math.sin(s);return this.set(n*c,n*a,-n*(c*o+a*l)+o+t,-i*a,i*c,-i*(-a*o+c*l)+l+e,0,0,1),this}scale(t,e){return this.premultiply(Dn.makeScale(t,e)),this}rotate(t){return this.premultiply(Dn.makeRotation(-t)),this}translate(t,e){return this.premultiply(Dn.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Dn=new D;function tn(r){return tn("http://www.w3.org/1999/xhtml",r)}var ki={};function Kn(r){r in ki||(ki[r]=!0,console.warn(r))}var Vi=new D().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Hi=new D().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Cs(){let r={enabled:!0,workingColorSpace:Yn,spaces:{},convert:function(i,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===je&&(i.r=It(i.r),i.g=It(i.g),i.b=It(i.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===je&&(i.r=ue(i.r),i.g=ue(i.g),i.b=ue(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ci?Zn:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,o){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return Kn("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),r.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return Kn("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),r.colorSpaceToWorking(i,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[Yn]:{primaries:t,whitePoint:n,transfer:Zn,toXYZ:Vi,fromXYZ:Hi,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:xt},outputColorSpaceConfig:{drawingBufferColorSpace:xt}},[xt]:{primaries:t,whitePoint:n,transfer:je,toXYZ:Vi,fromXYZ:Hi,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:xt}}}),r}var gt=Cs();function It(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function ue(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var oe,en=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement=="undefined")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{oe===void 0&&(oe=tn("canvas")),oe.width=t.width,oe.height=t.height;let i=oe.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=oe}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement!="undefined"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&t instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&t instanceof ImageBitmap){let e=tn("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let o=0;o<s.length;o++)s[o]=It(s[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(It(e[n]/255)*255):e[n]=It(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Rs=0,nn=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Rs++}),this.uuid=hi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement!="undefined"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let o=0,l=i.length;o<l;o++)i[o].isDataTexture?s.push(Un(i[o].image)):s.push(Un(i[o]))}else s=Un(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function Un(r){return typeof HTMLImageElement!="undefined"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&r instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&r instanceof ImageBitmap?en.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Is=0,Nn=new P,fe=class r extends Te{constructor(t=r.DEFAULT_IMAGE,e=r.DEFAULT_MAPPING,n=be,i=be,s=ts,o=es,l=is,c=ns,a=r.DEFAULT_ANISOTROPY,u=ci){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Is++}),this.uuid=hi(),this.name="",this.source=new nn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=o,this.anisotropy=a,this.format=l,this.internalFormat=null,this.type=c,this.offset=new pt(0,0),this.repeat=new pt(1,1),this.center=new pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new D,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Nn).x}get height(){return this.source.getSize(Nn).y}get depth(){return this.source.getSize(Nn).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==li)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Hn:t.x=t.x-Math.floor(t.x);break;case be:t.x=t.x<0?0:1;break;case Gn:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Hn:t.y=t.y-Math.floor(t.y);break;case be:t.y=t.y<0?0:1;break;case Gn:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};fe.DEFAULT_IMAGE=null;fe.DEFAULT_MAPPING=li;fe.DEFAULT_ANISOTROPY=1;var Ee=class r{constructor(t=0,e=0,n=0,i=1){r.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*s,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*s,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*s,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,c=t.elements,a=c[0],u=c[4],h=c[8],f=c[1],d=c[5],m=c[9],p=c[2],g=c[6],x=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-p)<.01&&Math.abs(m-g)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+p)<.1&&Math.abs(m+g)<.1&&Math.abs(a+d+x-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(a+1)/2,v=(d+1)/2,b=(x+1)/2,w=(u+f)/4,E=(h+p)/4,_=(m+g)/4;return S>v&&S>b?S<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(S),i=w/n,s=E/n):v>b?v<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(v),n=w/i,s=_/i):b<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(b),n=E/s,i=_/s),this.set(n,i,s,e),this}let y=Math.sqrt((g-m)*(g-m)+(h-p)*(h-p)+(f-u)*(f-u));return Math.abs(y)<.001&&(y=1),this.x=(g-m)/y,this.y=(h-p)/y,this.z=(f-u)/y,this.w=Math.acos((a+d+x-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=B(this.x,t.x,e.x),this.y=B(this.y,t.y,e.y),this.z=B(this.z,t.z,e.z),this.w=B(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=B(this.x,t,e),this.y=B(this.y,t,e),this.z=B(this.z,t,e),this.w=B(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var Ct=new P,Fn=new P,Xe=new P,Dt=new P,On=new P,qe=new P,Bn=new P,sn=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ct)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ct.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ct.copy(this.origin).addScaledVector(this.direction,e),Ct.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Fn.copy(t).add(e).multiplyScalar(.5),Xe.copy(e).sub(t).normalize(),Dt.copy(this.origin).sub(Fn);let s=t.distanceTo(e)*.5,o=-this.direction.dot(Xe),l=Dt.dot(this.direction),c=-Dt.dot(Xe),a=Dt.lengthSq(),u=Math.abs(1-o*o),h,f,d,m;if(u>0)if(h=o*c-l,f=o*l-c,m=s*u,h>=0)if(f>=-m)if(f<=m){let p=1/u;h*=p,f*=p,d=h*(h+o*f+2*l)+f*(o*h+f+2*c)+a}else f=s,h=Math.max(0,-(o*f+l)),d=-h*h+f*(f+2*c)+a;else f=-s,h=Math.max(0,-(o*f+l)),d=-h*h+f*(f+2*c)+a;else f<=-m?(h=Math.max(0,-(-o*s+l)),f=h>0?-s:Math.min(Math.max(-s,-c),s),d=-h*h+f*(f+2*c)+a):f<=m?(h=0,f=Math.min(Math.max(-s,-c),s),d=f*(f+2*c)+a):(h=Math.max(0,-(o*s+l)),f=h>0?s:Math.min(Math.max(-s,-c),s),d=-h*h+f*(f+2*c)+a);else f=o>0?-s:s,h=Math.max(0,-(o*f+l)),d=-h*h+f*(f+2*c)+a;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(Fn).addScaledVector(Xe,f),d}intersectSphere(t,e){Ct.subVectors(t.center,this.origin);let n=Ct.dot(this.direction),i=Ct.dot(Ct)-n*n,s=t.radius*t.radius;if(i>s)return null;let o=Math.sqrt(s-i),l=n-o,c=n+o;return c<0?null:l<0?this.at(c,e):this.at(l,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,o,l,c,a=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return a>=0?(n=(t.min.x-f.x)*a,i=(t.max.x-f.x)*a):(n=(t.max.x-f.x)*a,i=(t.min.x-f.x)*a),u>=0?(s=(t.min.y-f.y)*u,o=(t.max.y-f.y)*u):(s=(t.max.y-f.y)*u,o=(t.min.y-f.y)*u),n>o||s>i||((s>n||isNaN(n))&&(n=s),(o<i||isNaN(i))&&(i=o),h>=0?(l=(t.min.z-f.z)*h,c=(t.max.z-f.z)*h):(l=(t.max.z-f.z)*h,c=(t.min.z-f.z)*h),n>c||l>i)||((l>n||n!==n)&&(n=l),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ct)!==null}intersectTriangle(t,e,n,i,s){On.subVectors(e,t),qe.subVectors(n,t),Bn.crossVectors(On,qe);let o=this.direction.dot(Bn),l;if(o>0){if(i)return null;l=1}else if(o<0)l=-1,o=-o;else return null;Dt.subVectors(this.origin,t);let c=l*this.direction.dot(qe.crossVectors(Dt,qe));if(c<0)return null;let a=l*this.direction.dot(On.cross(Dt));if(a<0||c+a>o)return null;let u=-l*Dt.dot(Bn);return u<0?null:this.at(u/o,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ct=class r{constructor(t,e,n,i,s,o,l,c,a,u,h,f,d,m,p,g){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,l,c,a,u,h,f,d,m,p,g)}set(t,e,n,i,s,o,l,c,a,u,h,f,d,m,p,g){let x=this.elements;return x[0]=t,x[4]=e,x[8]=n,x[12]=i,x[1]=s,x[5]=o,x[9]=l,x[13]=c,x[2]=a,x[6]=u,x[10]=h,x[14]=f,x[3]=d,x[7]=m,x[11]=p,x[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/ae.setFromMatrixColumn(t,0).length(),s=1/ae.setFromMatrixColumn(t,1).length(),o=1/ae.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,o=Math.cos(n),l=Math.sin(n),c=Math.cos(i),a=Math.sin(i),u=Math.cos(s),h=Math.sin(s);if(t.order==="XYZ"){let f=o*u,d=o*h,m=l*u,p=l*h;e[0]=c*u,e[4]=-c*h,e[8]=a,e[1]=d+m*a,e[5]=f-p*a,e[9]=-l*c,e[2]=p-f*a,e[6]=m+d*a,e[10]=o*c}else if(t.order==="YXZ"){let f=c*u,d=c*h,m=a*u,p=a*h;e[0]=f+p*l,e[4]=m*l-d,e[8]=o*a,e[1]=o*h,e[5]=o*u,e[9]=-l,e[2]=d*l-m,e[6]=p+f*l,e[10]=o*c}else if(t.order==="ZXY"){let f=c*u,d=c*h,m=a*u,p=a*h;e[0]=f-p*l,e[4]=-o*h,e[8]=m+d*l,e[1]=d+m*l,e[5]=o*u,e[9]=p-f*l,e[2]=-o*a,e[6]=l,e[10]=o*c}else if(t.order==="ZYX"){let f=o*u,d=o*h,m=l*u,p=l*h;e[0]=c*u,e[4]=m*a-d,e[8]=f*a+p,e[1]=c*h,e[5]=p*a+f,e[9]=d*a-m,e[2]=-a,e[6]=l*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*a,m=l*c,p=l*a;e[0]=c*u,e[4]=p-f*h,e[8]=m*h+d,e[1]=h,e[5]=o*u,e[9]=-l*u,e[2]=-a*u,e[6]=d*h+m,e[10]=f-p*h}else if(t.order==="XZY"){let f=o*c,d=o*a,m=l*c,p=l*a;e[0]=c*u,e[4]=-h,e[8]=a*u,e[1]=f*h+p,e[5]=o*u,e[9]=d*h-m,e[2]=m*h-d,e[6]=l*u,e[10]=p*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Ps,t,Ls)}lookAt(t,e,n){let i=this.elements;return dt.subVectors(t,e),dt.lengthSq()===0&&(dt.z=1),dt.normalize(),Ut.crossVectors(n,dt),Ut.lengthSq()===0&&(Math.abs(n.z)===1?dt.x+=1e-4:dt.z+=1e-4,dt.normalize(),Ut.crossVectors(n,dt)),Ut.normalize(),Ye.crossVectors(dt,Ut),i[0]=Ut.x,i[4]=Ye.x,i[8]=dt.x,i[1]=Ut.y,i[5]=Ye.y,i[9]=dt.y,i[2]=Ut.z,i[6]=Ye.z,i[10]=dt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,o=n[0],l=n[4],c=n[8],a=n[12],u=n[1],h=n[5],f=n[9],d=n[13],m=n[2],p=n[6],g=n[10],x=n[14],y=n[3],S=n[7],v=n[11],b=n[15],w=i[0],E=i[4],_=i[8],M=i[12],T=i[1],I=i[5],U=i[9],G=i[13],X=i[2],q=i[6],z=i[10],et=i[14],H=i[3],ft=i[7],bt=i[11],A=i[15];return s[0]=o*w+l*T+c*X+a*H,s[4]=o*E+l*I+c*q+a*ft,s[8]=o*_+l*U+c*z+a*bt,s[12]=o*M+l*G+c*et+a*A,s[1]=u*w+h*T+f*X+d*H,s[5]=u*E+h*I+f*q+d*ft,s[9]=u*_+h*U+f*z+d*bt,s[13]=u*M+h*G+f*et+d*A,s[2]=m*w+p*T+g*X+x*H,s[6]=m*E+p*I+g*q+x*ft,s[10]=m*_+p*U+g*z+x*bt,s[14]=m*M+p*G+g*et+x*A,s[3]=y*w+S*T+v*X+b*H,s[7]=y*E+S*I+v*q+b*ft,s[11]=y*_+S*U+v*z+b*bt,s[15]=y*M+S*G+v*et+b*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],o=t[1],l=t[5],c=t[9],a=t[13],u=t[2],h=t[6],f=t[10],d=t[14],m=t[3],p=t[7],g=t[11],x=t[15];return m*(+s*c*h-i*a*h-s*l*f+n*a*f+i*l*d-n*c*d)+p*(+e*c*d-e*a*f+s*o*f-i*o*d+i*a*u-s*c*u)+g*(+e*a*h-e*l*d-s*o*h+n*o*d+s*l*u-n*a*u)+x*(-i*l*u-e*c*h+e*l*f+i*o*h-n*o*f+n*c*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],l=t[5],c=t[6],a=t[7],u=t[8],h=t[9],f=t[10],d=t[11],m=t[12],p=t[13],g=t[14],x=t[15],y=h*g*a-p*f*a+p*c*d-l*g*d-h*c*x+l*f*x,S=m*f*a-u*g*a-m*c*d+o*g*d+u*c*x-o*f*x,v=u*p*a-m*h*a+m*l*d-o*p*d-u*l*x+o*h*x,b=m*h*c-u*p*c-m*l*f+o*p*f+u*l*g-o*h*g,w=e*y+n*S+i*v+s*b;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/w;return t[0]=y*E,t[1]=(p*f*s-h*g*s-p*i*d+n*g*d+h*i*x-n*f*x)*E,t[2]=(l*g*s-p*c*s+p*i*a-n*g*a-l*i*x+n*c*x)*E,t[3]=(h*c*s-l*f*s-h*i*a+n*f*a+l*i*d-n*c*d)*E,t[4]=S*E,t[5]=(u*g*s-m*f*s+m*i*d-e*g*d-u*i*x+e*f*x)*E,t[6]=(m*c*s-o*g*s-m*i*a+e*g*a+o*i*x-e*c*x)*E,t[7]=(o*f*s-u*c*s+u*i*a-e*f*a-o*i*d+e*c*d)*E,t[8]=v*E,t[9]=(m*h*s-u*p*s-m*n*d+e*p*d+u*n*x-e*h*x)*E,t[10]=(o*p*s-m*l*s+m*n*a-e*p*a-o*n*x+e*l*x)*E,t[11]=(u*l*s-o*h*s-u*n*a+e*h*a+o*n*d-e*l*d)*E,t[12]=b*E,t[13]=(u*p*i-m*h*i+m*n*f-e*p*f-u*n*g+e*h*g)*E,t[14]=(m*l*i-o*p*i-m*n*c+e*p*c+o*n*g-e*l*g)*E,t[15]=(o*h*i-u*l*i+u*n*c-e*h*c-o*n*f+e*l*f)*E,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,o=t.x,l=t.y,c=t.z,a=s*o,u=s*l;return this.set(a*o+n,a*l-i*c,a*c+i*l,0,a*l+i*c,u*l+n,u*c-i*o,0,a*c-i*l,u*c+i*o,s*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,o){return this.set(1,n,s,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,o=e._y,l=e._z,c=e._w,a=s+s,u=o+o,h=l+l,f=s*a,d=s*u,m=s*h,p=o*u,g=o*h,x=l*h,y=c*a,S=c*u,v=c*h,b=n.x,w=n.y,E=n.z;return i[0]=(1-(p+x))*b,i[1]=(d+v)*b,i[2]=(m-S)*b,i[3]=0,i[4]=(d-v)*w,i[5]=(1-(f+x))*w,i[6]=(g+y)*w,i[7]=0,i[8]=(m+S)*E,i[9]=(g-y)*E,i[10]=(1-(f+p))*E,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,s=ae.set(i[0],i[1],i[2]).length(),o=ae.set(i[4],i[5],i[6]).length(),l=ae.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),t.x=i[12],t.y=i[13],t.z=i[14],vt.copy(this);let a=1/s,u=1/o,h=1/l;return vt.elements[0]*=a,vt.elements[1]*=a,vt.elements[2]*=a,vt.elements[4]*=u,vt.elements[5]*=u,vt.elements[6]*=u,vt.elements[8]*=h,vt.elements[9]*=h,vt.elements[10]*=h,e.setFromRotationMatrix(vt),n.x=s,n.y=o,n.z=l,this}makePerspective(t,e,n,i,s,o,l=he,c=!1){let a=this.elements,u=2*s/(e-t),h=2*s/(n-i),f=(e+t)/(e-t),d=(n+i)/(n-i),m,p;if(c)m=s/(o-s),p=o*s/(o-s);else if(l===he)m=-(o+s)/(o-s),p=-2*o*s/(o-s);else if(l===Jn)m=-o/(o-s),p=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return a[0]=u,a[4]=0,a[8]=f,a[12]=0,a[1]=0,a[5]=h,a[9]=d,a[13]=0,a[2]=0,a[6]=0,a[10]=m,a[14]=p,a[3]=0,a[7]=0,a[11]=-1,a[15]=0,this}makeOrthographic(t,e,n,i,s,o,l=he,c=!1){let a=this.elements,u=2/(e-t),h=2/(n-i),f=-(e+t)/(e-t),d=-(n+i)/(n-i),m,p;if(c)m=1/(o-s),p=o/(o-s);else if(l===he)m=-2/(o-s),p=-(o+s)/(o-s);else if(l===Jn)m=-1/(o-s),p=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return a[0]=u,a[4]=0,a[8]=0,a[12]=f,a[1]=0,a[5]=h,a[9]=0,a[13]=d,a[2]=0,a[6]=0,a[10]=m,a[14]=p,a[3]=0,a[7]=0,a[11]=0,a[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},ae=new P,vt=new ct,Ps=new P(0,0,0),Ls=new P(1,1,1),Ut=new P,Ye=new P,dt=new P,Gi=new ct,Wi=new Pt,Ae=class r{constructor(t=0,e=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],o=i[4],l=i[8],c=i[1],a=i[5],u=i[9],h=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(B(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(f,a),this._z=0);break;case"YXZ":this._x=Math.asin(-B(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(l,d),this._z=Math.atan2(c,a)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(B(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-o,a)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-B(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,a));break;case"YZX":this._z=Math.asin(B(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,a),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(l,d));break;case"XZY":this._z=Math.asin(-B(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,a),this._y=Math.atan2(l,s)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Gi.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Gi,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Wi.setFromEuler(this),this.setFromQuaternion(Wi,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ae.DEFAULT_ORDER="XYZ";var Ce=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Ds=0,Xi=new P,le=new Pt,Rt=new ct,Ze=new P,Se=new P,Us=new P,Ns=new Pt,qi=new P(1,0,0),Yi=new P(0,1,0),Zi=new P(0,0,1),Ji={type:"added"},Fs={type:"removed"},ce={type:"childadded",child:null},zn={type:"childremoved",child:null},Wt=class r extends Te{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ds++}),this.uuid=hi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let t=new P,e=new Ae,n=new Pt,i=new P(1,1,1);function s(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ct},normalMatrix:{value:new D}}),this.matrix=new ct,this.matrixWorld=new ct,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ce,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return le.setFromAxisAngle(t,e),this.quaternion.multiply(le),this}rotateOnWorldAxis(t,e){return le.setFromAxisAngle(t,e),this.quaternion.premultiply(le),this}rotateX(t){return this.rotateOnAxis(qi,t)}rotateY(t){return this.rotateOnAxis(Yi,t)}rotateZ(t){return this.rotateOnAxis(Zi,t)}translateOnAxis(t,e){return Xi.copy(t).applyQuaternion(this.quaternion),this.position.add(Xi.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(qi,t)}translateY(t){return this.translateOnAxis(Yi,t)}translateZ(t){return this.translateOnAxis(Zi,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Rt.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ze.copy(t):Ze.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Se.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Rt.lookAt(Se,Ze,this.up):Rt.lookAt(Ze,Se,this.up),this.quaternion.setFromRotationMatrix(Rt),i&&(Rt.extractRotation(i.matrixWorld),le.setFromRotationMatrix(Rt),this.quaternion.premultiply(le.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ji),ce.child=t,this.dispatchEvent(ce),ce.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Fs),zn.child=t,this.dispatchEvent(zn),zn.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Rt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Rt.multiply(t.parent.matrixWorld)),t.applyMatrix4(Rt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ji),ce.child=t,this.dispatchEvent(ce),ce.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Se,t,Us),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Se,Ns,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(l=>({...l})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(l,c){return l[c.uuid]===void 0&&(l[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){let c=l.shapes;if(Array.isArray(c))for(let a=0,u=c.length;a<u;a++){let h=c[a];s(t.shapes,h)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let l=[];for(let c=0,a=this.material.length;c<a;c++)l.push(s(t.materials,this.material[c]));i.material=l}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let l=0;l<this.children.length;l++)i.children.push(this.children[l].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let l=0;l<this.animations.length;l++){let c=this.animations[l];i.animations.push(s(t.animations,c))}}if(e){let l=o(t.geometries),c=o(t.materials),a=o(t.textures),u=o(t.images),h=o(t.shapes),f=o(t.skeletons),d=o(t.animations),m=o(t.nodes);l.length>0&&(n.geometries=l),c.length>0&&(n.materials=c),a.length>0&&(n.textures=a),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=i,n;function o(l){let c=[];for(let a in l){let u=l[a];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};Wt.DEFAULT_UP=new P(0,1,0);Wt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Wt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ss={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Nt={h:0,s:0,l:0},Je={h:0,s:0,l:0};function kn(r,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?r+(t-r)*6*e:e<1/2?t:e<2/3?r+(t-r)*6*(2/3-e):r}var ot=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=xt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,gt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=gt.workingColorSpace){return this.r=t,this.g=e,this.b=n,gt.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=gt.workingColorSpace){if(t=As(t,1),e=B(e,0,1),n=B(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,o=2*n-s;this.r=kn(o,s,t+1/3),this.g=kn(o,s,t),this.b=kn(o,s,t-1/3)}return gt.colorSpaceToWorking(this,i),this}setStyle(t,e=xt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,o=i[1],l=i[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=xt){let n=ss[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=It(t.r),this.g=It(t.g),this.b=It(t.b),this}copyLinearToSRGB(t){return this.r=ue(t.r),this.g=ue(t.g),this.b=ue(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=xt){return gt.workingToColorSpace(lt.copy(this),t),Math.round(B(lt.r*255,0,255))*65536+Math.round(B(lt.g*255,0,255))*256+Math.round(B(lt.b*255,0,255))}getHexString(t=xt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=gt.workingColorSpace){gt.workingToColorSpace(lt.copy(this),e);let n=lt.r,i=lt.g,s=lt.b,o=Math.max(n,i,s),l=Math.min(n,i,s),c,a,u=(l+o)/2;if(l===o)c=0,a=0;else{let h=o-l;switch(a=u<=.5?h/(o+l):h/(2-o-l),o){case n:c=(i-s)/h+(i<s?6:0);break;case i:c=(s-n)/h+2;break;case s:c=(n-i)/h+4;break}c/=6}return t.h=c,t.s=a,t.l=u,t}getRGB(t,e=gt.workingColorSpace){return gt.workingToColorSpace(lt.copy(this),e),t.r=lt.r,t.g=lt.g,t.b=lt.b,t}getStyle(t=xt){gt.workingToColorSpace(lt.copy(this),t);let e=lt.r,n=lt.g,i=lt.b;return t!==xt?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Nt),this.setHSL(Nt.h+t,Nt.s+e,Nt.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Nt),t.getHSL(Je);let n=Pn(Nt.h,Je.h,e),i=Pn(Nt.s,Je.s,e),s=Pn(Nt.l,Je.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},lt=new ot;ot.NAMES=ss;function rs(r){let t={};for(let e in r){t[e]={};for(let n in r[e]){let i=r[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function ht(r){let t={};for(let e=0;e<r.length;e++){let n=rs(r[e]);for(let i in n)t[i]=n[i]}return t}var rn=class extends Wt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ct,this.projectionMatrix=new ct,this.projectionMatrixInverse=new ct,this.coordinateSystem=he,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ft=new P,$i=new pt,Ki=new pt,Re=class extends rn{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=$n*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(In*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return $n*2*Math.atan(Math.tan(In*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ft.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ft.x,Ft.y).multiplyScalar(-t/Ft.z),Ft.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ft.x,Ft.y).multiplyScalar(-t/Ft.z)}getViewSize(t,e){return this.getViewBounds(t,$i,Ki),e.subVectors(Ki,$i)}setViewOffset(t,e,n,i,s,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(In*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,a=o.fullHeight;s+=o.offsetX*i/c,e-=o.offsetY*n/a,i*=o.width/c,n*=o.height/a}let l=this.filmOffset;l!==0&&(s+=t*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Vn=new P,Os=new P,Bs=new D,Ie=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Vn.subVectors(n,e).cross(Os.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Vn),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let s=-(t.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Bs.getNormalMatrix(t),i=this.coplanarPoint(Vn).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}};function $e(r,t){return!r||r.constructor===t?r:typeof t.BYTES_PER_ELEMENT=="number"?new t(r):Array.prototype.slice.call(r)}function zs(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}var Xt=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];n:{t:{let o;e:{i:if(!(t<i)){for(let l=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===l)break;if(s=i,i=e[++n],t<i)break t}o=e.length;break e}if(!(t>=s)){let l=e[1];t<l&&(n=2,s=l);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=e[--n-1],t>=s)break t}o=n,n=0;break e}break n}for(;n<o;){let l=n+o>>>1;t<e[l]?o=l:n=l+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let o=0;o!==i;++o)e[o]=n[s+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},on=class extends Xt{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Wn,endingEnd:Wn}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,o=t+1,l=i[s],c=i[o];if(l===void 0)switch(this.getSettings_().endingStart){case Xn:s=t,l=2*e-n;break;case qn:s=i.length-2,l=e+i[s]-i[s+1];break;default:s=t,l=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Xn:o=t,c=2*n-e;break;case qn:o=1,c=n+i[1]-i[0];break;default:o=t-1,c=e}let a=(n-e)*.5,u=this.valueSize;this._weightPrev=a/(e-l),this._weightNext=a/(c-n),this._offsetPrev=s*u,this._offsetNext=o*u}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,l=this.valueSize,c=t*l,a=c-l,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(n-e)/(i-e),p=m*m,g=p*m,x=-f*g+2*f*p-f*m,y=(1+f)*g+(-1.5-2*f)*p+(-.5+f)*m+1,S=(-1-d)*g+(1.5+d)*p+.5*m,v=d*g-d*p;for(let b=0;b!==l;++b)s[b]=x*o[u+b]+y*o[a+b]+S*o[c+b]+v*o[h+b];return s}},an=class extends Xt{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,l=this.valueSize,c=t*l,a=c-l,u=(n-e)/(i-e),h=1-u;for(let f=0;f!==l;++f)s[f]=o[a+f]*h+o[c+f]*u;return s}},ln=class extends Xt{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},mt=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=$e(e,this.TimeBufferType),this.values=$e(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:$e(t.times,Array),values:$e(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ln(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new an(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new on(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case we:e=this.InterpolantFactoryMethodDiscrete;break;case Qe:e=this.InterpolantFactoryMethodLinear;break;case Ke:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return we;case this.InterpolantFactoryMethodLinear:return Qe;case this.InterpolantFactoryMethodSmooth:return Ke}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,s=0,o=i-1;for(;s!==i&&n[s]<t;)++s;for(;o!==-1&&n[o]>e;)--o;if(++o,s!==0||o!==i){s>=o&&(o=Math.max(o,1),s=o-1);let l=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*l,o*l)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let l=0;l!==s;l++){let c=n[l];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,l,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,l,c,o),t=!1;break}o=c}if(i!==void 0&&zs(i))for(let l=0,c=i.length;l!==c;++l){let a=i[l];if(isNaN(a)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,l,a),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Ke,s=t.length-1,o=1;for(let l=1;l<s;++l){let c=!1,a=t[l],u=t[l+1];if(a!==u&&(l!==1||a!==t[0]))if(i)c=!0;else{let h=l*n,f=h-n,d=h+n;for(let m=0;m!==n;++m){let p=e[h+m];if(p!==e[f+m]||p!==e[d+m]){c=!0;break}}}if(c){if(l!==o){t[o]=t[l];let h=l*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[h+d]}++o}}if(s>0){t[o]=t[s];for(let l=s*n,c=o*n,a=0;a!==n;++a)e[c+a]=e[l+a];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};mt.prototype.ValueTypeName="";mt.prototype.TimeBufferType=Float32Array;mt.prototype.ValueBufferType=Float32Array;mt.prototype.DefaultInterpolation=Qe;var Ot=class extends mt{constructor(t,e,n){super(t,e,n)}};Ot.prototype.ValueTypeName="bool";Ot.prototype.ValueBufferType=Array;Ot.prototype.DefaultInterpolation=we;Ot.prototype.InterpolantFactoryMethodLinear=void 0;Ot.prototype.InterpolantFactoryMethodSmooth=void 0;var cn=class extends mt{constructor(t,e,n,i){super(t,e,n,i)}};cn.prototype.ValueTypeName="color";var hn=class extends mt{constructor(t,e,n,i){super(t,e,n,i)}};hn.prototype.ValueTypeName="number";var un=class extends Xt{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,l=this.valueSize,c=(n-e)/(i-e),a=t*l;for(let u=a+l;a!==u;a+=4)Pt.slerpFlat(s,0,o,a-l,o,a,c);return s}},Pe=class extends mt{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new un(this.times,this.values,this.getValueSize(),t)}};Pe.prototype.ValueTypeName="quaternion";Pe.prototype.InterpolantFactoryMethodSmooth=void 0;var Bt=class extends mt{constructor(t,e,n){super(t,e,n)}};Bt.prototype.ValueTypeName="string";Bt.prototype.ValueBufferType=Array;Bt.prototype.DefaultInterpolation=we;Bt.prototype.InterpolantFactoryMethodLinear=void 0;Bt.prototype.InterpolantFactoryMethodSmooth=void 0;var fn=class extends mt{constructor(t,e,n,i){super(t,e,n,i)}};fn.prototype.ValueTypeName="vector";var dn=class{constructor(t,e,n){let i=this,s=!1,o=0,l=0,c,a=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new W,this.itemStart=function(u){l++,s===!1&&i.onStart!==void 0&&i.onStart(u,o,l),s=!0},this.itemEnd=function(u){o++,i.onProgress!==void 0&&i.onProgress(u,o,l),o===l&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return a.push(u,h),this},this.removeHandler=function(u){let h=a.indexOf(u);return h!==-1&&a.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=a.length;h<f;h+=2){let d=a[h],m=a[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new W,this}}},os=new dn,pn=class{constructor(t){this.manager=t!==void 0?t:os,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};pn.DEFAULT_MATERIAL_NAME="__DEFAULT";var ui="\\[\\]\\.:\\/",ks=new RegExp("["+ui+"]","g"),fi="[^"+ui+"]",Vs="[^"+ui.replace("\\.","")+"]",Hs=/((?:WC+[\/:])*)/.source.replace("WC",fi),Gs=/(WCOD+)?/.source.replace("WCOD",Vs),Ws=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fi),Xs=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fi),qs=new RegExp("^"+Hs+Gs+Ws+Xs+"$"),Ys=["material","materials","bones","map"],jn=class{constructor(t,e,n){let i=n||K.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},K=class r{constructor(t,e,n){this.path=e,this.parsedPath=n||r.parseTrackName(e),this.node=r.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new r.Composite(t,e,n):new r(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(ks,"")}static parseTrackName(t){let e=qs.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);Ys.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let o=0;o<s.length;o++){let l=s[o];if(l.name===e||l.uuid===e)return l;let c=n(l.children);if(c)return c}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=r.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let a=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===a){a=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(a!==void 0){if(t[a]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[a]}}let o=t[i];if(o===void 0){let a=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+a+"."+i+" but it wasn't found.",t);return}let l=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?l=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};K.Composite=jn;K.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};K.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};K.prototype.GetterByBindingType=[K.prototype._getValue_direct,K.prototype._getValue_array,K.prototype._getValue_arrayElement,K.prototype._getValue_toArray];K.prototype.SetterByBindingTypeAndVersioning=[[K.prototype._setValue_direct,K.prototype._setValue_direct_setNeedsUpdate,K.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[K.prototype._setValue_array,K.prototype._setValue_array_setNeedsUpdate,K.prototype._setValue_array_setMatrixWorldNeedsUpdate],[K.prototype._setValue_arrayElement,K.prototype._setValue_arrayElement_setNeedsUpdate,K.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[K.prototype._setValue_fromArray,K.prototype._setValue_fromArray_setNeedsUpdate,K.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Cl=new Float32Array(1);var ji=new ct,Le=class{constructor(t,e,n=0,i=1/0){this.ray=new sn(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new Ce,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return ji.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ji),this}intersectObject(t,e=!0,n=[]){return Qn(t,this,n,e),n.sort(Qi),n}intersectObjects(t,e=!0,n=[]){for(let i=0,s=t.length;i<s;i++)Qn(t[i],this,n,e);return n.sort(Qi),n}};function Qi(r,t){return r.distance-t.distance}function Qn(r,t,e,n){let i=!0;if(r.layers.test(t.layers)&&r.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let s=r.children;for(let o=0,l=s.length;o<l;o++)Qn(s[o],t,e,!0)}}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window!="undefined"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var sr=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,rr=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,or=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ar=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,lr=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,cr=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,hr=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,ur=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,fr=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,dr=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,pr=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,mr=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,gr=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,xr=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,_r=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,vr=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,yr=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Mr=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Sr=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,br=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,wr=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Tr=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Er=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Ar=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Cr=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Rr=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Ir=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Pr=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Lr=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Dr=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ur="gl_FragColor = linearToOutputTexel( gl_FragColor );",Nr=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Fr=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Or=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Br=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,zr=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,kr=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Vr=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Hr=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Gr=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Wr=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Xr=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,qr=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Yr=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Zr=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Jr=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,$r=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Kr=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,jr=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Qr=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,to=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,eo=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,no=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,io=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,so=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,ro=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,oo=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ao=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lo=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,co=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ho=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,uo=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,fo=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,po=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mo=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,go=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,xo=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,_o=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,vo=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,yo=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Mo=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,So=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,bo=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,wo=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,To=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Eo=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ao=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Co=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ro=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Io=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Po=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Lo=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Do=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Uo=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,No=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Fo=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Oo=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Bo=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,zo=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ko=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Vo=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Ho=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Go=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Wo=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Xo=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,qo=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Yo=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Zo=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jo=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,$o=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ko=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,jo=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Qo=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ta=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ea=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,na=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ia=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,sa=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ra=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,oa=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,aa=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,la=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ca=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ha=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ua=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,fa=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,da=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,pa=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ma=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ga=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,xa=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,_a=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,va=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ya=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ma=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sa=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ba=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wa=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ta=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ea=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Aa=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ca=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Ra=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ia=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Pa=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,La=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Da=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ua=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Na=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Fa=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Oa=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,F={alphahash_fragment:sr,alphahash_pars_fragment:rr,alphamap_fragment:or,alphamap_pars_fragment:ar,alphatest_fragment:lr,alphatest_pars_fragment:cr,aomap_fragment:hr,aomap_pars_fragment:ur,batching_pars_vertex:fr,batching_vertex:dr,begin_vertex:pr,beginnormal_vertex:mr,bsdfs:gr,iridescence_fragment:xr,bumpmap_pars_fragment:_r,clipping_planes_fragment:vr,clipping_planes_pars_fragment:yr,clipping_planes_pars_vertex:Mr,clipping_planes_vertex:Sr,color_fragment:br,color_pars_fragment:wr,color_pars_vertex:Tr,color_vertex:Er,common:Ar,cube_uv_reflection_fragment:Cr,defaultnormal_vertex:Rr,displacementmap_pars_vertex:Ir,displacementmap_vertex:Pr,emissivemap_fragment:Lr,emissivemap_pars_fragment:Dr,colorspace_fragment:Ur,colorspace_pars_fragment:Nr,envmap_fragment:Fr,envmap_common_pars_fragment:Or,envmap_pars_fragment:Br,envmap_pars_vertex:zr,envmap_physical_pars_fragment:$r,envmap_vertex:kr,fog_vertex:Vr,fog_pars_vertex:Hr,fog_fragment:Gr,fog_pars_fragment:Wr,gradientmap_pars_fragment:Xr,lightmap_pars_fragment:qr,lights_lambert_fragment:Yr,lights_lambert_pars_fragment:Zr,lights_pars_begin:Jr,lights_toon_fragment:Kr,lights_toon_pars_fragment:jr,lights_phong_fragment:Qr,lights_phong_pars_fragment:to,lights_physical_fragment:eo,lights_physical_pars_fragment:no,lights_fragment_begin:io,lights_fragment_maps:so,lights_fragment_end:ro,logdepthbuf_fragment:oo,logdepthbuf_pars_fragment:ao,logdepthbuf_pars_vertex:lo,logdepthbuf_vertex:co,map_fragment:ho,map_pars_fragment:uo,map_particle_fragment:fo,map_particle_pars_fragment:po,metalnessmap_fragment:mo,metalnessmap_pars_fragment:go,morphinstance_vertex:xo,morphcolor_vertex:_o,morphnormal_vertex:vo,morphtarget_pars_vertex:yo,morphtarget_vertex:Mo,normal_fragment_begin:So,normal_fragment_maps:bo,normal_pars_fragment:wo,normal_pars_vertex:To,normal_vertex:Eo,normalmap_pars_fragment:Ao,clearcoat_normal_fragment_begin:Co,clearcoat_normal_fragment_maps:Ro,clearcoat_pars_fragment:Io,iridescence_pars_fragment:Po,opaque_fragment:Lo,packing:Do,premultiplied_alpha_fragment:Uo,project_vertex:No,dithering_fragment:Fo,dithering_pars_fragment:Oo,roughnessmap_fragment:Bo,roughnessmap_pars_fragment:zo,shadowmap_pars_fragment:ko,shadowmap_pars_vertex:Vo,shadowmap_vertex:Ho,shadowmask_pars_fragment:Go,skinbase_vertex:Wo,skinning_pars_vertex:Xo,skinning_vertex:qo,skinnormal_vertex:Yo,specularmap_fragment:Zo,specularmap_pars_fragment:Jo,tonemapping_fragment:$o,tonemapping_pars_fragment:Ko,transmission_fragment:jo,transmission_pars_fragment:Qo,uv_pars_fragment:ta,uv_pars_vertex:ea,uv_vertex:na,worldpos_vertex:ia,background_vert:sa,background_frag:ra,backgroundCube_vert:oa,backgroundCube_frag:aa,cube_vert:la,cube_frag:ca,depth_vert:ha,depth_frag:ua,distanceRGBA_vert:fa,distanceRGBA_frag:da,equirect_vert:pa,equirect_frag:ma,linedashed_vert:ga,linedashed_frag:xa,meshbasic_vert:_a,meshbasic_frag:va,meshlambert_vert:ya,meshlambert_frag:Ma,meshmatcap_vert:Sa,meshmatcap_frag:ba,meshnormal_vert:wa,meshnormal_frag:Ta,meshphong_vert:Ea,meshphong_frag:Aa,meshphysical_vert:Ca,meshphysical_frag:Ra,meshtoon_vert:Ia,meshtoon_frag:Pa,points_vert:La,points_frag:Da,shadow_vert:Ua,shadow_frag:Na,sprite_vert:Fa,sprite_frag:Oa},C={common:{diffuse:{value:new ot(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new D},alphaMap:{value:null},alphaMapTransform:{value:new D},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new D}},envmap:{envMap:{value:null},envMapRotation:{value:new D},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new D}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new D}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new D},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new D},normalScale:{value:new pt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new D},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new D}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new D}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new D}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ot(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ot(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new D},alphaTest:{value:0},uvTransform:{value:new D}},sprite:{diffuse:{value:new ot(16777215)},opacity:{value:1},center:{value:new pt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new D},alphaMap:{value:null},alphaMapTransform:{value:new D},alphaTest:{value:0}}},as={basic:{uniforms:ht([C.common,C.specularmap,C.envmap,C.aomap,C.lightmap,C.fog]),vertexShader:F.meshbasic_vert,fragmentShader:F.meshbasic_frag},lambert:{uniforms:ht([C.common,C.specularmap,C.envmap,C.aomap,C.lightmap,C.emissivemap,C.bumpmap,C.normalmap,C.displacementmap,C.fog,C.lights,{emissive:{value:new ot(0)}}]),vertexShader:F.meshlambert_vert,fragmentShader:F.meshlambert_frag},phong:{uniforms:ht([C.common,C.specularmap,C.envmap,C.aomap,C.lightmap,C.emissivemap,C.bumpmap,C.normalmap,C.displacementmap,C.fog,C.lights,{emissive:{value:new ot(0)},specular:{value:new ot(1118481)},shininess:{value:30}}]),vertexShader:F.meshphong_vert,fragmentShader:F.meshphong_frag},standard:{uniforms:ht([C.common,C.envmap,C.aomap,C.lightmap,C.emissivemap,C.bumpmap,C.normalmap,C.displacementmap,C.roughnessmap,C.metalnessmap,C.fog,C.lights,{emissive:{value:new ot(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:F.meshphysical_vert,fragmentShader:F.meshphysical_frag},toon:{uniforms:ht([C.common,C.aomap,C.lightmap,C.emissivemap,C.bumpmap,C.normalmap,C.displacementmap,C.gradientmap,C.fog,C.lights,{emissive:{value:new ot(0)}}]),vertexShader:F.meshtoon_vert,fragmentShader:F.meshtoon_frag},matcap:{uniforms:ht([C.common,C.bumpmap,C.normalmap,C.displacementmap,C.fog,{matcap:{value:null}}]),vertexShader:F.meshmatcap_vert,fragmentShader:F.meshmatcap_frag},points:{uniforms:ht([C.points,C.fog]),vertexShader:F.points_vert,fragmentShader:F.points_frag},dashed:{uniforms:ht([C.common,C.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:F.linedashed_vert,fragmentShader:F.linedashed_frag},depth:{uniforms:ht([C.common,C.displacementmap]),vertexShader:F.depth_vert,fragmentShader:F.depth_frag},normal:{uniforms:ht([C.common,C.bumpmap,C.normalmap,C.displacementmap,{opacity:{value:1}}]),vertexShader:F.meshnormal_vert,fragmentShader:F.meshnormal_frag},sprite:{uniforms:ht([C.sprite,C.fog]),vertexShader:F.sprite_vert,fragmentShader:F.sprite_frag},background:{uniforms:{uvTransform:{value:new D},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:F.background_vert,fragmentShader:F.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new D}},vertexShader:F.backgroundCube_vert,fragmentShader:F.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:F.cube_vert,fragmentShader:F.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:F.equirect_vert,fragmentShader:F.equirect_frag},distanceRGBA:{uniforms:ht([C.common,C.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:F.distanceRGBA_vert,fragmentShader:F.distanceRGBA_frag},shadow:{uniforms:ht([C.lights,C.fog,{color:{value:new ot(0)},opacity:{value:1}}]),vertexShader:F.shadow_vert,fragmentShader:F.shadow_frag}};as.physical={uniforms:ht([as.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new D},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new D},clearcoatNormalScale:{value:new pt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new D},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new D},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new D},sheen:{value:0},sheenColor:{value:new ot(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new D},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new D},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new D},transmissionSamplerSize:{value:new pt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new D},attenuationDistance:{value:0},attenuationColor:{value:new ot(0)},specularColor:{value:new ot(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new D},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new D},anisotropyVector:{value:new pt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new D}}]),vertexShader:F.meshphysical_vert,fragmentShader:F.meshphysical_frag};var qt=(1+Math.sqrt(5))/2,de=1/qt,tm=[new P(-qt,de,0),new P(qt,de,0),new P(-de,0,qt),new P(de,0,qt),new P(0,qt,-de),new P(0,qt,de),new P(-1,1,-1),new P(1,1,-1),new P(-1,1,1),new P(1,1,1)];var em=new Float32Array(16),nm=new Float32Array(9),im=new Float32Array(4);var sm={[ti]:ei,[ni]:oi,[si]:ai,[ii]:ri,[ei]:ti,[oi]:ni,[ai]:si,[ri]:ii};var Ba=(...r)=>new P(...r),gm=Ba(0,1,0);function mn(r,t){let{r:e,L:n,W:i}=r.bed,{x:s,z:o}=r.cue,l=r.angle,c=Math.cos(l),a=Math.sin(l),u=t.x*e*.61,h=e+t.y*e*.61,f=Math.min((n+Math.sign(c)*s)/Math.abs(c),(i+Math.sign(a)*o)/Math.abs(a)),d=L((.063-h)/Math.max(.05,f-e),.055,.58);for(let S of r.balls.slice(1)){if(S.down)continue;let v=(s-S.x)*c+(o-S.z)*a;v>.04&&v<1.45&&Math.abs((s-S.x)*a-(o-S.z)*c-u)<e+.012&&(d=Math.max(d,Math.min(.72,(2*e+.012-h)/v)))}let m=L(f-.12,.19,.265),p=Math.sqrt(e*e-u*u-(h-e)**2);d=Math.max(d,(.045-h)/(m-p));let g=s-c*m-a*u,x=o-a*m+c*u,y=f>m+.15&&!r.balls.slice(1).some(S=>!S.down&&Math.hypot(S.x-g,S.z-x)<.175);return{x:s,z:o,dx:c,dz:a,a:l,side:u,y:h,rise:d,edge:f,contact:p,distance:m,handX:g,handZ:x,clear:y,L:n,W:i}}function cs(r,t,e,n,i={}){let{x:s,z:o,dx:l,dz:c,rise:a,L:u,W:h,a:f}=t,d=1-n*n*(3-2*n),m=.635+d*.52,p=Math.max(.154,.106+a*.64)+d*.88,g=i.wide,x=Math.atan2(p-.026,m+.5+.55*d);if(r.position.set(s-m*l,p,o-m*c),r.fov=(36+6*d)/e,g){let S=Math.min(1.8,Math.max(.91,r.aspect*.76)),v=0;for(let b of[u+.12,-u-.12])for(let w of[h+.12,-h-.12])v=Math.max(v,Math.abs(b*c-w*l)/S-b*l-w*c);v=Math.max(v,Math.abs(l)*u+Math.abs(c)*h+1.06),r.position.set(-l*v,p,-c*v),x=Math.atan2(p-.02,v),r.fov=2*Math.atan(S/r.aspect)*180/Math.PI/e}let y=f+(i.yaw||0);x=L(x+(i.tilt||0),-.15,1.39),r.lookAt(r.position.x+Math.cos(y),p-Math.tan(x),r.position.z+Math.sin(y)),r.updateProjectionMatrix(),r.updateMatrixWorld()}var hs=new P(0,1,0),di=Math.PI/2,pe=(...r)=>new P(...r),gn=class{constructor(){this.camera=new Re(34,1,.025,50),this.ray=new Le}preset(t){this.mode=t,this.zoom=1,this.fixed=null,this.bend=null,this.rise=null,this.gaze={yaw:0,tilt:0,wide:!1},this.azimuth=0,this.pitch=t==="top"?di:t==="cue"?.235:.913,this.focus=pe(0,0,0)}orbit(t,e){if(this.fixed){this.look(t,e);return}this.mode==="cue"&&this.preset("free"),this.mode="free",this.azimuth-=t*.007,this.pitch=L(this.pitch+e*.006,.17,di)}world(t,e){return this.ray.setFromCamera({x:t/this.width*2-1,y:1-e/this.height*2},this.camera),this.ray.ray.intersectPlane(new Ie(hs,-this.game.bed.r),pe())}magnify(t,e,n){if(this.fixed){this.zoom=L(this.zoom*t,this.gaze.wide?1:.53,2.6);return}let i=this.zoom,s=this.world(e,n);if(this.zoom=L(i*t,1,this.mode==="cue"?1.68:3.5),!s||this.mode==="cue")return;this.zoom>i?this.focus.lerp(s,1-i/this.zoom):this.focus.multiplyScalar((this.zoom-1)/(i-1||1));let{L:o,W:l}=this.game.bed;this.focus.x=L(this.focus.x,-o,o),this.focus.z=L(this.focus.z,-l,l)}lower(){this.preset("cue"),this.bend=$()}lock(t,e){this.fixed=mn(this.game,t),this.fixed.standAt=e+3e3,this.fixed.lastLook=e,this.bend=null}trackObject(t){let{game:e,fixed:n,gaze:i}=this,s=e.report,o=L((t-n.lastLook)/1e3,0,.1);if(n.lastLook=t,!(s!=null&&s.first))return!1;let l=e.balls[s.first];if(l.down||s.pots.some(g=>g.i===s.first))return!0;if(i.manual||i.wide||!o)return!1;let c=l.x-n.x+.635*n.dx,a=l.z-n.z+.635*n.dz,u=Math.hypot(c,a);if(u<.13)return!1;let h=Math.max(.154,.106+n.rise*.64),f=Math.atan2(a,c)-n.a,d=Math.atan2(h-e.bed.r,u)-Math.atan2(h-.026,1.135),m=f-i.yaw,p=1-Math.exp(-o/.072);return i.yaw+=L(Math.atan2(Math.sin(m),Math.cos(m))*p,-o*3.4,o*3.4),i.tilt+=L((d-i.tilt)*p,-o*.85,o*.85),!1}standIfDue(t,e){var o;let n=(o=this.fixed)==null?void 0:o.standAt;if(n==null||this.game.moving&&t<n&&!this.trackObject(t))return!1;let i=this.camera,s=this.gaze.wide?i.position.length():1.135;return this.preset("free"),e&&(this.rise={start:t,rotation:i.quaternion.clone(),fov:i.fov,distance:s,focus:i.getWorldDirection(pe()).multiplyScalar(s).add(i.position)}),!0}look(t,e){(t||e)&&(this.gaze.manual=!0);let n=L(this.camera.fov*Math.PI/180/this.height,.0012,.004);this.gaze.yaw-=t*n*1.8,this.gaze.tilt=L(this.gaze.tilt-e*n*1.35,-.18,1.26)}center(t=!1){this.gaze={yaw:0,tilt:0,wide:t},this.zoom=1}listener(t,e){let n=pe(t,.028,e).applyMatrix4(this.camera.matrixWorldInverse);return{pan:L(n.x/(this.mode==="cue"?Math.max(.6,-n.z*.6):1.85),-.9,.9),gain:this.mode==="cue"?1.1/(1+Math.max(0,-n.z-.63)*.21):.91}}frame(t,e=$()){var U,G,X,q;let{width:n,height:i,camera:s,game:o,mode:l}=this,{L:c,W:a,r:u}=o.bed,h=i>n,f=i>n*1.38;if(s.aspect=n/i,s.up.copy(hs),l==="cue"){let z=this.bend==null?1:L((e-this.bend)/530,0,1);z>=1&&(this.bend=null),cs(s,t,this.zoom,z,this.gaze),this.units=.0015;return}let d=this.azimuth+(f?di:0),m=this.pitch,p=l==="top"?c*13:c*3.25,g=pe(Math.sin(d)*Math.cos(m),Math.sin(m),Math.cos(d)*Math.cos(m)),x=this.focus.clone().addScaledVector(g,p);s.position.copy(x),s.up.set(-Math.sin(d)*Math.sin(m),Math.cos(m),-Math.cos(d)*Math.sin(m)),s.lookAt(this.focus),s.updateMatrixWorld();let y=0,S=0,v=0,b=0;for(let z of[-1,1])for(let et of[-1,1]){let H=pe((c+.14)*z,.04,(a+.14)*et).add(this.focus).applyMatrix4(s.matrixWorldInverse);y=Math.min(y,-H.x/H.z),S=Math.max(S,-H.x/H.z),b=Math.max(b,-H.y/H.z),v=Math.min(v,-H.y/H.z)}let w=(G=(U=this.insets)==null?void 0:U.top)!=null?G:h?174:i<=500?96:i<=690?123:L(i*.178,155,185),E=(q=(X=this.insets)==null?void 0:X.bottom)!=null?q:h?184:L(i*.209,94,240),_=Math.max(i*.39,i-w-E),M=Math.min(n*(h?.938:.886)/(S-y),_/(b-v))*this.zoom;s.fov=2*Math.atan(i/(2*M))*180/Math.PI;let T=(E-w)/i,I=1;if(this.rise){let z=this.rise,et=L((e-z.start)/420,0,1),H=1-et*et*(3-2*et);s.quaternion.slerp(z.rotation,H),s.position.set(0,0,p+(z.distance-p)*H).applyQuaternion(s.quaternion).add(this.focus.clone().lerp(z.focus,H)),s.fov+=(z.fov-s.fov)*H,I=1-H,s.updateMatrixWorld(),et===1&&(this.rise=null)}s.updateProjectionMatrix(),s.projectionMatrix.elements[8]=(S+y)*M/n*I,s.projectionMatrix.elements[9]=((b+v)*M/i-T)*I,s.projectionMatrixInverse.copy(s.projectionMatrix).invert(),this.units=p/M}};var Yt=class extends gn{constructor(t,e){super(),this.canvas=t,this.ctx=t.getContext("2d"),this.matrix=new ct,this.configure(e)}configure(t){let{canvas:e}=this;this.width=t.w,this.height=t.h,this.insets={top:t.top+101,bottom:t.bottom+156},e.width=Math.round(t.w*t.dpr),e.height=Math.round(t.h*t.dpr),this.ctx.setTransform(t.dpr,0,0,t.dpr,0,0)}load(t){this.game=t}roll(){}present(){}draw({power:t,spin:e,assist:n,stroke:i,placing:s,waiting:o,movie:l,returning:c}){var et,H,ft,bt;let a=this.ctx,u=(l==null?void 0:l.game)||this.game,h=this.fixed||mn(u,e);this.frame(h);let{r:f,L:d,W:m,hole:p,pockets:g,baulk:x}=u.bed,y=this.width,S=this.height,v=this.matrix.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse),b=(A,k,R=0)=>new Ee(A,R,k,1).applyMatrix4(v),w=A=>[(1+A.x/A.w)*y*.5,(1-A.y/A.w)*S*.5],E=(A,k)=>k*this.camera.projectionMatrix.elements[5]*S*.5/A.w;function _(A,k,R=0){let N=A.map(nt=>b(...nt)),V=.045,tt=[];for(let nt=0;nt<N.length;nt++){let st=N[nt],yt=N[(nt+1)%N.length];st.w>=V&&tt.push(w(st)),st.w>=V!=yt.w>=V&&tt.push(w(st.clone().lerp(yt,(V-st.w)/(yt.w-st.w))))}if(tt.length){a.beginPath(),a.moveTo(...tt[0]);for(let nt=1;nt<tt.length;nt++)a.lineTo(...tt[nt]);R?(a.lineWidth=R,a.strokeStyle=k,a.stroke()):(a.closePath(),a.fillStyle=k,a.fill())}}function M(A,k,R,N,V=0,tt=0){_(Array.from({length:36},(nt,st)=>[A+R*Math.cos(st*Math.PI/18),k+R*Math.sin(st*Math.PI/18),tt]),N,V)}let T=(A,k,R=0)=>_([[-d-A,m+A,R],[-d-A,-m-A,R],[d+A,-m-A,R],[d+A,m+A,R]],k),I=a.createLinearGradient(0,0,0,S);I.addColorStop(0,"#031815"),I.addColorStop(.35,"#173935"),I.addColorStop(1,"#031310"),a.fillStyle=I,a.fillRect(0,0,y,S);let U=a.createRadialGradient(y/2,S*.42,0,y*.5,S*.55,S*.58);U.addColorStop(0,"#159467"),U.addColorStop(1,"#045943"),T(.145,"#140f0b"),T(.129,"#cba269"),T(.119,"#452519"),T(.081,"#623622"),T(.056,"#09281e"),T(.048,"#0f5942"),T(.013,"#35a77b"),T(0,U);for(let A=-3;A<=3;A++)for(let k of[-1,1])A&&M(A*d/4,k*(m+.093),.009,"#ffebbc"),Math.abs(A)<2&&M(k*(d+.093),A*m/2,.009,"#ffebbc");_([[x-d,-m],[x-d,m]],"rgba(255,255,255,.45)",1),u.bed.mode==="snooker"&&_(Array.from({length:41},(A,k)=>[x-d-.292*Math.sin(k*Math.PI/40),.292*Math.cos(k*Math.PI/40)]),"rgba(255,255,255,.46)",1),g.forEach((A,k)=>{var R,N,V;M(A.x,A.z,p*1.25,"#9f7443"),M(A.x,A.z,p*1.08,"#050c0c"),((V=(R=u.drill)==null?void 0:R.p)!=null?V:(N=u.match)==null?void 0:N.call)===k&&M(A.x,A.z,p*1.3,"#ffcb5d",3)});let G=(et=u.drill)==null?void 0:et.zone;G&&M(G.x,G.z,G.r,"#ffd477",2);let X=!o&&!l&&!u.moving&&!s&&!c&&!this.fixed;if(X&&n){let A=Kt(u.bed,u.balls,u.angle);(H=a.setLineDash)==null||H.call(a,[4,5]),_([[u.cue.x,u.cue.z,f],[A.x,A.z,f]],"rgba(255,255,255,.82)",1.5),(ft=a.setLineDash)==null||ft.call(a,[]),M(A.x,A.z,f,"#fff9da",1.3,f),A.hit&&_([[A.hit.x,A.hit.z,f],[A.hit.x+3*(A.hit.x-A.x),A.hit.z+3*(A.hit.z-A.z),f]],"#ffda86",2)}l&&[u.report.path,u.report.target,l.extra].forEach((A,k)=>{A.length>1&&_(A.map(([R,N])=>[R/1e3,N/1e3,.002]),["#fffbe8","#ffcb54","#70ffff"][k],2)});let q=(A,k,R,N)=>{a.beginPath(),a.arc(A,k,R,0,2*Math.PI),a.fillStyle=N,a.fill()},z=[];u.balls.forEach((A,k)=>{if(A.down&&A.fall<=0)return;let{x:R,z:N}=A,V=f;if((c==null?void 0:c.i)===k){let st=Math.min(1,c.progress*1.3);R+=(c.from.x-R)*(1-st),N+=(c.from.z-N)*(1-st),V+=.17*Math.sin(st*Math.PI)}let tt=b(R,N,V);if(tt.w<.07)return;let nt=E(tt,f)*(A.down?A.fall/.22:1);nt<.5||(M(R,N,f*1.13,"rgba(0,12,6,.36)"),z.push({p:tt,b:A,a:nt}))});for(let{p:A,b:k,a:R}of z.sort((N,V)=>V.p.w-N.p.w)){let[N,V]=w(A);if(N<-R||N>y+R||V<-R||V>S+R)continue;q(N,V,R,k.tint),k.id>8&&(a.save(),a.clip(),a.fillStyle="#fff7db",a.fillRect(N-R,V-R,R*2,R*.47),a.fillRect(N-R,V+R*.53,R*2,R*.47),a.restore());let tt=a.createLinearGradient(N,V-R,N,V+R);if(tt.addColorStop(0,"rgba(0,0,0,.15)"),tt.addColorStop(.22,"rgba(255,253,236,.09)"),tt.addColorStop(.6,"rgba(0,9,7,.21)"),tt.addColorStop(.88,"rgba(0,36,24,.55)"),tt.addColorStop(1,"rgba(0,0,0,.79)"),q(N,V,R,tt),k.id&&R>4&&(q(N,V,R*.54,"#fffbe9"),a.fillStyle="#151818",a.textAlign="center",a.textBaseline="middle",a.font="bold "+Math.max(6,R*.77)+"px sans-serif",a.fillText(String(k.id),N,V+.2)),R>7){a.fillStyle="rgba(255,255,245,.92)";for(let nt=-2;nt<2;nt++){let st=(nt+.5)*.184;a.fillRect(N+R*(st-.12),V-R*(.68-st*st*.54),R*.16,R*.09)}q(N+.52*R,V-.43*R,.05*R,"rgba(255,255,255,.76)")}else q(N-.32*R,V-.55*R,.146*R,"rgba(255,255,255,.85)")}if(X||this.fixed&&((bt=u.report)==null?void 0:bt.time)<.84){let Jt=function($t,ge,mi,gi,xs){_([Zt($t+yt,mi),Zt($t+yt,-mi),Zt(ge+yt,-gi),Zt(ge+yt,gi)],xs)},{x:A,z:k,dx:R,dz:N,side:V,y:tt,rise:nt,contact:st}=h,{pull:yt,lift:gs}=Fi(h,t,i,X?null:u.report),me=Gt[Me(this.cueIndex)],Lt=me.tip,Zt=($t,ge)=>[A-R*$t-N*(V+ge),k-N*$t+R*(V+ge),tt+nt*($t-st)+gs];Jt(.76,1.46,.011,.016,me.butt),Jt(.74,.76,.011,.011,me.ring),Jt(.02,.74,Lt,.011,me.shaft),_([Zt(yt+.02,Lt*.48),Zt(yt+.74,.005)],"rgba(255,255,255,.43)",1),Jt(.006,.02,Lt,Lt,me.ferrule),Jt(.002,.006,Lt,Lt,"#492b20"),Jt(0,.002,Lt*.92,Lt,"#73a1b3")}}};var pi="杆杆响袋桌球",us="杆杆响袋，越打越带派。";var ut="#ffcf72",zt="#fff9e9",xn="#69efc2",_n="#a9c9bf",De="#071f1c",vn=class{constructor(t,e,n){this.c=t,this.s=e,this.hits=[],Object.assign(this,n)}box(t,e,n,i,s,o=11,l){let c=this.c;o=Math.min(o,n/2,i/2),c.beginPath(),c.moveTo(t+o,e),c.arcTo(t+n,e,t+n,e+i,o),c.arcTo(t+n,e+i,t,e+i,o),c.arcTo(t,e+i,t,e,o),c.arcTo(t,e,t+n,e,o),c.closePath(),c.fillStyle=s,c.fill(),l&&(c.strokeStyle=l,c.lineWidth=1,c.stroke())}dot(t,e,n,i){let s=this.c;s.beginPath(),s.arc(t,e,n,0,2*Math.PI),s.fillStyle=i,s.fill()}text(t,e,n,i=15,s=zt,o="center",l=!1,c){let a=this.c;a.fillStyle=s,a.textAlign=o,a.textBaseline="middle";let u=h=>(l?"bold ":"")+h+"px sans-serif";a.font=u(i),c&&a.measureText(t).width>c&&(a.font=u(Math.max(10,Math.floor(i*c/a.measureText(t).width)))),a.fillText(t,e,n)}button(t,e,n,i,s,o,l=""){let c=l==="on"||l==="gold";this.box(t,e,n,i,l==="gold"?ut:l==="on"?xn:l==="warn"?"#512d29":"#163933",Math.min(14,i*.32),c?null:"#30544d"),this.text(s,t+n/2,e+i/2+1,i>=48?18:15,c?De:l==="warn"?"#ffbb9b":zt,"center",!0,n-8),this.hits.push({type:"button",x:t,y:e,w:n,h:i,action:o})}row(t,e,n=40,i=16,s=this.w-32){let o=e.length,l=(s-(o-1)*7)/o;e.forEach(([c,a,u],h)=>this.button(i+(l+7)*h,t,l,n,c,a,u))}draw(){var v,b,w;let{s:t,c:e,w:n,h:i,top:s,bottom:o}=this,l=t.g,c=l.drill,a=l.match,u=t.view,h=t.movie;this.hits.length=0;let f=n/2,d=i-o-144,m=e.createLinearGradient(0,0,0,s+120);m.addColorStop(0,"#041613"),m.addColorStop(.7,"rgba(3,21,19,.93)"),m.addColorStop(1,"rgba(3,21,19,0)"),e.fillStyle=m,e.fillRect(0,0,n,s+120),this.logo&&(e.save(),e.beginPath(),e.arc(31,s+17,16,0,Math.PI*2),e.clip(),e.drawImage(this.logo,15,s+1,32,32),e.restore());let p=this.logo?56:16;this.text(pi,p,s+18,19,ut,"left",!0),this.text(O(l)?"中式八球":"斯诺克",p+e.measureText(pi).width+13,s+19,13,_n,"left");let g=s+46,x=h?"线路回放  ·  "+Di(h.source):c?(c.exam?"测评 "+(c.index+1)+"/8":"练习")+"  ·  "+wn(l,c.index):a?Vt(a,0)+"  "+a.score[0]+"  ∶  "+a.score[1]+"  "+Vt(a,1)+"   ·   局分 "+a.frames.join("–"):"自由练习    ·    "+l.shots+" 杆    /    已进 "+l.potted+" 球";this.text(x,f,g+6,17,zt,"center",!0,n-32);let y=t.message||(c?Tn(l):"点球桌瞄准，双指缩放，拖动力度条后击球");(a==null?void 0:a.winner)==null&&a&&(y=(t.message?t.message+"  ":"")+Vt(a)+" · "+Si(l)+(Et(l)&&a.call>=0?" · "+te(a.call)+"袋":"")),t.placing&&(y=(t.message==="请在可摆区域内选择空位"?t.message:"点空位摆白球")+({D:" · D 区内",line:" · 开球线后",any:" · 全台"}[a==null?void 0:a.hand]||"")),l.moving&&(y=u.fixed?u.gaze.manual?"手动观察":l.report.first?"跟随目标球 · 拖动可自由观察":"沿杆观察":"击球中 · 力度 "+t.power+"%"),h&&(y=h.message.replace("方向键","微调键")),this.text(y,f,g+32,14,xn,"center",!1,n-24);let S=e.createLinearGradient(0,d-24,0,d+30);if(S.addColorStop(0,"rgba(3,20,18,0)"),S.addColorStop(1,"#061c19"),e.fillStyle=S,e.fillRect(0,d-24,n,i-d+24),h)this.text(h.time.toFixed(1)+" / "+h.duration.toFixed(1)+" 秒    ·    白线 母球     金线 目标球",f,d+9,13,_n),this.box(18,d+30,n-36,5,"#315950"),this.box(18,d+30,Math.max(3,(n-36)*h.time/h.duration),5,ut),this.row(d+50,[[h.playing?"暂停":h.time>=h.duration?"重播":"播放",()=>{h.time>=h.duration&&h.seek(0),h.playing=!h.playing},"on"],[h.speed+" 倍",()=>h.speed=h.speed===1?.5:h.speed===.5?.25:1],["从头看",()=>{h.seek(0),h.playing=!0}]]),this.row(d+98,[["返回球桌",()=>t.exitReplay(),"gold"]]);else if(t.locked||Mt(l))this.text(Mt(l)&&!l.moving?"电脑正在瞄准…":(v=t.returns)!=null&&v.length?"助教正在复位":"观察母球走位",f,d+55,17,ut),t.locked||this.row(d+90,[["暂停比赛",()=>t.panel="home"],[l.report?"上一杆":"玩法",()=>l.report?t.replay():t.panel="help"]]);else if((a==null?void 0:a.winner)!=null||c!=null&&c.done){this.text(c?c.result.success?"挑战成功":"再练一次，找到手感":Vt(a,a.winner)+(Ht(a)?" 赢得比赛":" 赢得本局"),f,d+15,20,ut,"center",!0);let E=[["球房",()=>t.panel="home"],["看回放",()=>t.replay()]];c&&!c.exam&&E.push(["重试",()=>t.start("lesson",c.index)]),this.row(d+49,E),this.row(d+97,[[c?c.exam&&c.results.length===ye?"查看成绩":"下一题":Ht(a)?"再来一场":"下一局",()=>t.next(),"gold"]])}else{let E=c?"助教":a?"赛况":"训练";if(this.row(d,[["球房",()=>{t.placing=!1,t.panel="home"}],[E,()=>t.panel=c?"coach":a?"stats":"lessons"],[u.mode==="cue"?"起身":"趴下",()=>{t.placing=!1,u.mode==="cue"?u.preset("top"):u.lower()},u.mode==="cue"?"on":""],[l.report?"回放":"玩法",()=>l.report?t.replay():t.panel="help"]],36),this.button(16,d+47,52,36,"−",()=>l.angle-=.00175),this.button(75,d+47,52,36,"＋",()=>l.angle+=.00175),this.button(134,d+47,87,36,"",()=>t.panel="spin"),this.text("杆法",146,d+66,15,zt,"left",!0),this.dot(201,d+65,10,zt),this.dot(201+7*t.spin.x,d+65-7*t.spin.y,3,"#c4412c"),this.button(228,d+47,n-244,36,t.manual?"运杆 · 切换点按":"点按 · 切换运杆",()=>t.manual=!t.manual),t.placing&&!t.panel){this.row(d+91,[["取消摆球",()=>{t.placing=!1,t.message=""},"on"]]);return}let _=n-(t.manual?28:119),M=28,T=d+118,I=t.manual?(w=(b=t.hand)==null?void 0:b.x)!=null?w:St:(t.power-3)/97;this.box(M,T,_-M,6,"#36544e"),this.box(M,T,Math.max(4,(_-M)*I),6,ut),this.dot(M+(_-M)*I,T+3,10,zt),this.text(t.manual?"先向左拉杆，再快速向右推过金线":"力度  "+t.power+"%",M,T-16,13,ut,"left",!0),t.manual&&this.box(M+(_-M)*.94,T-9,3,24,ut),this.hits.push({type:"power",left:M,size:_-M,x:12,y:T-22,w:_-M+29,h:48}),t.manual||this.button(n-101,d+93,85,48,Et(l)&&a.call<0?"选袋":"击球",()=>t.fire(),"gold")}t.panel&&this.modal()}modal(){let{w:t,h:e,c:n,s:i,top:s,bottom:o}=this,l=i.g,c=l.drill,a=l.match,u=i.panel,h=i.book,f=i.config,d=()=>{i.placing=!1,i.panel="",i.botTime=Date.now()+1100},m=_=>()=>i.panel=_;this.hits.length=0,n.fillStyle="rgba(0,10,9,.74)",n.fillRect(0,0,t,e);let p=s+42,g=e-p-o-12,x=Math.min(54,(g-80)/8.7);this.box(10,p,t-20,g,"#0b2421",22,"#44645b");let y={home:"球房",lessons:"经典球形",coach:"本杆助教",record:"我的战绩",spin:"母球击点",help:"玩法",match:"对战设置",stats:"本局赛况",call:"黑八指定袋口",confirm:"重新开局",concede:"本局认输"};y.equipment="我的球杆",y.speech="裁判与助教",this.text(y[u],29,p+32,22,ut,"left",!0),this.button(t-91,p+14,63,36,"返回",d);let S=p+67,v=(..._)=>{this.row(S,_,x-8,26,t-52),S+=x},b=(_,M=_n)=>{this.text(_,t/2,S+12,14,M,"center",!1,t-54),S+=31},w=(_,M,T)=>{b(_),v(...T.map(([I,U])=>[I,()=>f[M]=U,f[M]===U?"on":""]))},E=(_,M=0,T=i.mode)=>{var I;(l.match&&l.match.winner==null||(I=l.drill)!=null&&I.exam&&!l.drill.done||l.shots&&!a&&!c)&&i.panel!=="confirm"?(this.nextAction=()=>{i.select(T),i.start(_,M)},i.panel="confirm"):(i.select(T),i.start(_,M))};if(u==="home")b(us,ut),v(["中式八球",()=>E("free",0,"eight"),O(l)?"on":""],["斯诺克",()=>E("free",0,"snooker"),O(l)?"":"on"]),v(["电脑陪练",()=>{f.kind="cpu",i.panel="match"},"gold"],["同屏对战",()=>{f.kind="local",i.panel="match"},"gold"]),v(["经典球形",m("lessons")],["八杆测评",()=>E("exam")],["战绩",m("record")]),v(["换球杆 · "+Gt[i.cueIndex].name,m("equipment")],["语音包",m("speech")]),v(["玩法说明",m("help")],[i.sound?"声音 开":"声音 关",()=>{i.sound=!i.sound,i.sound?i.audio.unlock():i.audio.pause()}]),!a&&!c&&v(["摆白球",()=>{d(),i.placing=!0,i.view.preset("top")}],[i.assist?"辅助线 开":"辅助线 关",()=>i.assist=!i.assist],["撤销",()=>{i.message=l.undo()?"已撤销上一杆":"暂无可撤销的击球",d()}]),a&&v(["本局赛况",m("stats")]),c&&v(["本杆提示",m("coach")]),v(["回到球桌",d,"on"]),b("点击球种开新局 · 进度保存在这台设备");else if(u==="equipment")b("选择球杆，返回球桌后可趴下查看杆头"),Gt.forEach((_,M)=>{let T=M===i.cueIndex,I=26,U=t-26,G=x*1.55;this.box(I,S,U-I,G,T?"#184d40":"#112f2b",14,T?xn:"#30544d"),this.text(_.name,42,S+21,17,T?xn:zt,"left",!0),this.text(_.label,t-43,S+21,14,_n,"right");let X=S+G-20,q=(z,et,H,ft,bt)=>{n.fillStyle=bt,n.beginPath(),n.moveTo(z,X-H),n.lineTo(et,X-ft),n.lineTo(et,X+ft),n.lineTo(z,X+H),n.closePath(),n.fill()};q(44,55,3,3,_.ferrule),q(55,t*.55,3,5,_.shaft),q(t*.55,t-46,5,7,_.butt),q(t*.55,t*.55+5,5,5,_.ring),q(t-62,t-57,7,7,_.ring),q(41,44,3,3,"#5293bd"),q(54,t-49,.4,.7,"rgba(255,255,255,.28)"),this.hits.push({type:"button",x:I,y:S,w:U-I,h:G,action:()=>i.chooseCue(M)}),S+=G+10}),b("仅改变外观，击球力度和旋转规则保持一致"),v(["使用"+Gt[i.cueIndex].name+"球杆",d,"gold"]);else if(u==="speech"){b("点选即试听并保存，裁判和助教可分别设置");for(let[_,M]of[["ref","裁判 · 开球、换手、得分与判罚"],["coach","助教 · 练习、走位与清台提示"]])b(M,ut),v(...Object.entries(ie).map(([T,I])=>[I,()=>i.chooseVoice(_,T),i.voices[_]===T?"on":""])),S+=12;b(i.sound?"比赛中始终保留文字提示":"声音总开关已关闭，选择声线会同时开启声音"),v(["返回球桌",d,"gold"])}else if(u==="concede")b("认输后，对手将赢得本局。"),v(["继续比赛",d],["确认认输",()=>i.giveUp(),"warn"]);else if(u==="confirm")b("开始新局会替换当前球桌，已记入的战绩保留。"),v(["继续当前局",d],["开始新局",this.nextAction,"gold"]);else if(u==="match")b((O(l)?"中式八球":"斯诺克")+"  ·  "+(f.kind==="cpu"?"电脑陪练":"双人轮流击球"),ut),f.kind==="cpu"&&w("陪练难度","level",[["入门",0],["进阶",1],["高手",2]]),w("赛制","race",[["一局定胜负",1],["三局两胜",2],["五局三胜",3]]),O(l)?v([f.strict?"碰库规则 开":"碰库规则 关",()=>f.strict=!f.strict],[f.called?"黑八指袋 开":"黑八指袋 关",()=>f.called=!f.called]):w("红球数量","reds",[["6 颗",6],["10 颗",10],["15 颗",15]]),v([f.guide?"辅助线 开":"辅助线 关",()=>f.guide=!f.guide],[f.first?f.kind==="cpu"?"电脑先手":"玩家 2 先手":f.kind==="cpu"?"我方先手":"玩家 1 先手",()=>f.first=1-f.first]),v(["开始比赛",()=>E(f.kind),"gold"]);else if(u==="lessons"){for(let _=0;_<At.length;_+=2)v(...[_,_+1].map(M=>[(h.drills[i.mode+M]?"✓ ":"")+wn(l,M),()=>E("lesson",M)]));b("完成一杆后，可回看白球与目标球路线")}else if(u==="spin"){b("点选白球上的击球位置，离球心越远旋转越强");let _=Math.min(115,(g-220)/2),M=t/2,T=S+_+19,I=n.createRadialGradient(M-_*.3,T-_*.4,1,M,T,_);I.addColorStop(0,"#ffffff"),I.addColorStop(.7,"#f7f2dd"),I.addColorStop(1,"#afac98"),this.dot(M,T,_,I),this.text("高杆",M,T-_+23,14,De),this.text("低杆",M,T+_-23,14,De),this.text("左",M-_+21,T,14,De),this.text("右",M+_-21,T,14,De),this.dot(M+i.spin.x*_*.73,T-i.spin.y*_*.73,9,"#d94027"),this.hits.push({type:"spin",x:M-_,y:T-_,w:_*2,h:2*_,r:_*.73,cx:M,cy:T}),S=T+_+19,v(["恢复中杆",()=>i.spin={x:0,y:0}],["确定",d,"gold"])}else if(u==="coach")if(b(Tn(l),ut),c.exam)b("测评时关闭辅助线和参考瞄准。");else{let _=At[c.index][2].replace("方向键","微调键");for(let M=0;M<_.length;M+=20)b(_.slice(M,M+20),zt);c.solution&&v(["看慢动作",()=>i.replay(!0)],["参考瞄准",()=>{i.hint(),d()},"gold"]),v(["重练本题",()=>i.start("lesson",c.index)],["其他球形",m("lessons")])}else if(u==="record"){b("完赛 "+h.frames+" 局   ·   玩家一胜 "+h.wins+" 局"),b("已通过 "+Object.keys(h.drills).filter(M=>M.startsWith(i.mode)).length+" / 14 个经典球形");let _=h.tests[0];_?(b("最近测评 · "+(_.mode==="eight"?"中八":"斯诺克")+"  "+_.score+" 分  "+_.grade,ut),_.sections.forEach(M=>b(M.name+"    "+M.rate+"%")),v(["推荐练习 · "+At[_.recommend][0],()=>E("lesson",_.recommend,_.mode),"on"])):b("完成八杆测评，看看哪里还需要练习。"),v(["开始八杆测评",()=>E("exam"),"gold"])}else if(u==="stats"){b("第 "+a.number+" 局  ·  "+a.race+" 局先胜  ·  "+a.frames.join(" 比 "),ut);for(let _=0;_<2;_++)b(Vt(a,_)+"   "+a.stats[_].shots+" 杆    进球 "+a.stats[_].pots+"    犯规 "+a.stats[_].fouls);a.log.slice(-3).forEach(_=>b("第 "+_.shot+" 杆  "+_.summary)),a.hand&&!Mt(l)&&v(["摆白球",()=>{d(),i.placing=!0,i.view.preset("top")},"on"]),Et(l)&&!Mt(l)&&v(["指定黑八袋口",m("call")]),!Mt(l)&&a.winner==null&&v(["本局认输",m("concede"),"warn"])}else if(u==="call"){b("按俯视球桌的位置选袋，选好后再击球。");for(let _ of[[2,1],[3,0],[5,4]])v(..._.map(M=>[te(M),()=>{a.call=M,d(),i.view.preset("top")},a.call===M?"on":""]))}else{for(let _ of["点球桌定方向，双指捏合可缩放。","点击 − / ＋，每次微调约 0.1°。","趴下击球后跟随首碰球，拖动可接管视线。","目标球落袋、球停或满三秒自动起身。","点杆法，击点偏上为跟杆，偏下为拉杆。","点按模式先拖力度条，再按击球。","运杆模式先向左拉，再向右推过金线。","比赛中点赛况可摆自由球或查看罚分。","自由练习点训练，可学翻袋、借球和走位。"])b(_);v(["开始练习",d,"gold"])}}};function fs(r){let t;function e(){let p=t;if(t=null,p)try{p.stop(),p.destroy()}catch(g){}}function n(p,g,x){if(e(),!(!g||p==="off"))try{let y=t=r.createInnerAudioContext(),S=()=>{t===y&&(t=null,y.destroy())};y.onEnded(S),y.onError(()=>{t===y&&(S(),x==null||x())}),y.volume=.91,y.src=En(p,g),y.play()}catch(y){e(),x==null||x()}}let i,s,o=!1,l=0,c=0,a=new Set,u=[],h=["cue","soft","cut","hard","drop"];function f(){var p;if(!o){o=!0;try{i=(p=r.createWebAudioContext)==null?void 0:p.call(r),i&&(s=h.map(g=>{let x=r.getFileSystemManager().readFileSync("audio/"+g+".wav"),y=new Int16Array(x,44),S=i.createBuffer(1,y.length,48e3),v=S.getChannelData(0);for(let b=0;b<y.length;b++)v[b]=y[b]/32768;return S}))}catch(g){s=null}}try{(i==null?void 0:i.state)==="suspended"&&i.resume()}catch(g){}}function d(p,g,x,y=0){if(!o||g<.06)return;let S=Date.now();if(S-l>24&&(c=0,l=S),p==="ball"&&++c>4)return;let v=g/(Math.hypot(g,y)||1),b=1-Math.exp(-g*.66),w=p==="cue"?0:p!=="ball"?4:v<.56?2:g>2?3:1,E=(p==="rail"?1.54:1)*(.84+.15*b+.07*v),_=(p==="rail"?.38:.96)*(.58+.42*v)*Math.sqrt(b);if(s)try{let M=i.createBufferSource(),T=i.createGain();M.buffer=s[w],M.playbackRate.value=E,T.gain.value=_,M.connect(T),T.connect(i.destination),a.add(M),M.onended=()=>{var I,U;a.delete(M),(I=M.disconnect)==null||I.call(M),(U=T.disconnect)==null||U.call(T)},M.start();return}catch(M){s=null}try{let M=u.find(T=>T.file===w&&T.audio.paused);M||(u.length>=8&&u.shift().audio.destroy(),M={file:w,audio:r.createInnerAudioContext()},u.push(M),M.audio.src="audio/"+h[w]+".wav"),M.audio.volume=_,M.audio.playbackRate=E,M.audio.play()}catch(M){}}function m(){e();for(let p of a)try{p.stop()}catch(g){}a.clear();for(let p of u)p.audio.stop()}return{unlock:f,play:d,pause:m,speak:n,silence:e,close(){var p;m(),u.forEach(g=>g.audio.destroy()),(p=i==null?void 0:i.close)==null||p.call(i)}}}var za=r=>{var t,e;return[(t=r.clientX)!=null?t:r.x,(e=r.clientY)!=null?e:r.y]};function ds(r,t,e){function n(a){return za(a).map(u=>u/t.scale)}let i=a=>{let[u,h]=n(a[0]),[f,d]=n(a[1]);return Math.hypot(u-f,h-d)};function s(a,u,h){let f=r.view,d=u-a.last;if(a.type==="power"){let m=L((u-a.left)/a.size,0,1);if(r.hand){let p=r.hand.move(m,Date.now());if(p){r.fire(p);return}}else r.power=Math.round(3+97*m)}else if(a.type==="spin"){let m=(u-a.cx)/a.r,p=(a.cy-h)/a.r,g=Math.max(1,Math.hypot(m,p));r.spin=Math.hypot(m,p)<.09?{x:0,y:0}:{x:m/g,y:p/g}}else if(a.type==="aim"&&r.ready&&!r.placing)if(f.mode==="cue")r.g.angle+=d*.0018;else{let m=f.world(u,h),p=r.g.cue;m&&Math.hypot(m.z-p.z,m.x-p.x)>.03&&(r.g.angle=Math.atan2(m.z-p.z,m.x-p.x))}else a.type==="look"&&f.fixed&&f.look(d,h-a.py);a.last=u,a.py=h}function o(a){let u=r.view;r.sound&&r.audio.unlock();let h=a.touches;if(!(h!=null&&h.length))return;if(h.length>1){r.resetInput(),r.panel||(r.drag={type:"zoom",dist:i(h)});return}let[f,d]=n(h[0]),m=t.hits.find(x=>f>=x.x&&f<x.x+x.w&&d>=x.y&&d<x.y+x.h);if(!m&&r.panel)return;let p=(m==null?void 0:m.type)||(u.fixed?"look":r.placing?"put":"aim"),g=r.drag={...m,type:p,x0:f,y0:d,last:f,py:d};if(p==="power"&&r.manual){if(Et(r.g)&&r.g.match.call<0){r.panel="call",r.resetInput(),e();return}r.hand=new He(Date.now()),r.hand.goal=St}s(g,f,d),e()}function l(a){let u=r.view,h=r.drag,f=a.touches;if(!h||!(f!=null&&f.length))return;let[d,m]=n(f[0]);if(h.type==="zoom"&&f.length>1){let[p,g]=n(f[1]),x=i(f);h.dist>0&&x>0&&u.magnify(x/h.dist,(d+p)/2,(m+g)/2),h.dist=x}else h.type!=="button"&&s(h,d,m);e()}function c(a){var d;let u=r.drag;if(!u)return;let[h,f]=(d=a.changedTouches)!=null&&d.length?n(a.changedTouches[0]):[u.last,u.py];u.type==="button"&&h>=u.x-4&&h<=u.x+u.w+4&&f>=u.y-4&&f<=u.y+u.h+4&&u.action(),u.type==="put"&&r.put(h,f),u.type==="power"&&s(u,h,f),r.resetInput(),r.panel||r.save(),e()}return{start:o,move:l,end:c,cancel:()=>{r.resetInput(),e()}}}function ps(r,t){var l,c,a,u,h;let e=((l=r.getWindowInfo)==null?void 0:l.call(r))||r.getSystemInfoSync(),n=(t==null?void 0:t.width)||e.windowWidth,i=(t==null?void 0:t.height)||e.windowHeight,s=Math.min(n/390,i/670),o=Math.max(8,((a=(c=r.getMenuButtonBoundingClientRect)==null?void 0:c.call(r))==null?void 0:a.top)||((u=e.safeArea)==null?void 0:u.top)||e.statusBarHeight||8);return{scale:s,w:n/s,h:i/s,dpr:Math.min(2,(e.pixelRatio||2)*s),top:o/s,bottom:Math.max(10,(i-(((h=e.safeArea)==null?void 0:h.bottom)||i))/s+5)}}function ms(r,t,e,n){var v,b,w;let i=ps(r,n);J(i);let s,o=i;try{s=e==null?void 0:e(t,i)}catch(E){s=null}s||(s=new Yt(t,i));let l=fs(r),c=new We(r,s,l),a=new vn(s.ctx,c,i),u=((v=t.requestAnimationFrame)==null?void 0:v.bind(t))||requestAnimationFrame,h=!1,f=!1,d=!1,m=0,p=0;function g(){!h&&!f&&!d&&(h=!0,u(y))}function x(E){if(!(s instanceof Yt))try{let _=new Yt(t,o);c.g&&_.load(c.g),_.preset(s.mode||"top"),_.ctx.setTransform(o.dpr,0,0,o.dpr,0,0),_.cueIndex=c.cueIndex,c.view=_,s=_,a.c=_.ctx,E&&!c.message&&(c.message="已切换平面渲染："+E),g()}catch(_){p++<3&&console.error("downgrade",_)}}function y(){var _;if(h=!1,f||d)return;s.failed&&x(s.reason);let E=!1;try{let M=Date.now(),T=m?Math.min(.1,(M-m)/1e3):0;m=M,E=c.advance(M,T),s.draw({power:c.power,spin:c.spin,stroke:c.stroke||0,assist:c.guide,placing:c.placing,waiting:!c.ready&&!c.shot,returning:(_=c.returns)==null?void 0:_[0],movie:c.movie}),s.present(),a.draw()}catch(M){if(p++<3&&console.error("frame",M),!(s instanceof Yt))x(M&&M.message?M.message:String(M));else try{s.ctx.fillStyle="#061c19",s.ctx.fillRect(0,0,o.w,o.h)}catch(T){}}(E||s.failed)&&g()}c.wake=g;let S=((b=t.createImage)==null?void 0:b.call(t))||((w=r.createImage)==null?void 0:w.call(r));return S&&(S.onload=()=>{a.logo=S,g()},S.src=n?"/logo.png":"logo.png"),g(),{...ds(c,a,g),resize(E){let _=ps(r,E);J(_),o=_,Object.assign(a,_),s.configure(_),c.resetInput(),g()},hide(){f=!0,c.resetInput(),c.save(),l.pause()},show(){f=!1,m=0,g()},close(){d=!0,c.save(),l.close()}}}Page({onReady(){this.attachTable()},attachTable(){wx.createSelectorQuery().in(this).select("#table").fields({node:!0,size:!0}).exec(r=>{let t=r[0];this.closed||!(t!=null&&t.node)||!t.width||!t.height||(this.table?this.table.resize(t):this.table=ms(wx,t.node,null,t))})},onResize(){this.attachTable()},onShow(){var r;(r=this.table)==null||r.show()},onHide(){var r;(r=this.table)==null||r.hide()},onUnload(){var r;this.closed=!0,(r=this.table)==null||r.close()},start(r){var t;(t=this.table)==null||t.start(r)},move(r){var t;(t=this.table)==null||t.move(r)},end(r){var t;(t=this.table)==null||t.end(r)},cancel(){var r;(r=this.table)==null||r.cancel()}});})();
