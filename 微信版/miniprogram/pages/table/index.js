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
(()=>{var Q=390,tt=844,st=1.6;function et(r){Q=r.w,tt=r.h,st=r.dpr}var j=()=>Date.now();var K=class{constructor(){this.signal={aborted:!1}}abort(){this.signal.aborted=!0}};var Ct=.002777777777777778,bo={snooker:{L:3.569/2,W:1.778/2,r:.0525/2,baulk:.737,hole:.064,rolling:.175},eight:{L:2.54/2,W:1.27/2,r:.05715/2,baulk:.635,hole:.061,rolling:.215}},F=(r,t,e)=>Math.min(e,Math.max(t,r));function Vt(r,t,e=!1){let n=Math.round(t.x*1e3),i=Math.round(t.z*1e3),s=r.length;if(s>=96){e&&(r[s-1]=[n,i]);return}if(s){let[o,a]=r[s-1],c=n-o,h=i-a;if(c*c+h*h<(e?1:400))return;if(s>=2&&!e){let l=o-r[s-2][0],u=a-r[s-2][1];if(l*c+u*h>0&&Math.abs(l*h-u*c)<Math.hypot(l,u)*1.5){r[s-1]=[n,i];return}}}r.push([n,i])}var ks=["#fff9e9","#ffb309","#1357ce","#ee1821","#732abb","#ff6c10","#007553","#941331","#101118"];function So(r,{L:t,r:e,baulk:n}){let i=[],s=(u,f,d,p=0)=>i.push({x:u,z:f,tint:d,id:p,vx:0,vz:0,rx:0,rz:0,spin:0,down:!1,fall:0}),o=r==="snooker",a=e*2+9e-5,c=n-t;s(c-(o?.144:.134),o?.203:0,ks[0]),o&&(s(c,-.292,"#009143"),s(c,0,"#97411d"),s(c,.292,"#ffdc09"),s(0,0,"#084bff"),s(t/2,0,"#ff7097"),s(t-.324,0,"#111118"));let h=[1,10,3,6,8,12,9,5,14,2,4,15,7,11,13],l=0;for(let u=0;u<5;u++)for(let f=0;f<=u;f++){let d=h[l++];s(t/2+(o?a+.001:0)+u*a*Math.sqrt(.75),(f-u/2)*a,o?"#ed071d":ks[d>8?d-8:d],o?0:d)}return i}function wo(r){let t=bo[r],{L:e,W:n,hole:i}=t,s=[],o=[],a=[],c=[[.049,.065],[.049,.046],[.052,.031],[.058,.019],[.067,.009],[.081,.002],[.096,0]],h=[[i-.006,.065],[i-.006,.037],[i-.004,.025],[i+.001,.015],[i+.011,.006],[i+.022,.0015],[i+.034,0]];function l(u,f,d){o.push({path:u,ax:f,az:d});for(let p=1;p<u.length;p++){let[m,g]=u[p-1],[_,S]=u[p],x=_-m,v=S-g;a.push({x:m,z:g,dx:x,dz:v,inv:1/(x*x+v*v)})}}for(let u of[-1,1]){s.push({x:0,z:u*(n+.047)}),l([...c.map(([f,d])=>[u*(e+d),f-n]),...c.map(([f,d])=>[u*(e+d),n-f]).reverse()],u,0);for(let f of[-1,1])s.push({x:u*(e+.02),z:f*(n+.02)}),l([...h.map(([d,p])=>[u*d,f*(n+p)]),...c.map(([d,p])=>[u*(e-d),f*(n+p)]).reverse()],0,f)}return{...t,mode:r,pockets:s,rails:o,edges:a}}function wn(r,t,e){let{r:n,L:i,W:s,edges:o,pockets:a}=r,{x:c,z:h}=t[0],l=Math.cos(e),u=Math.sin(e),f=null,d=5;function p(m,g,_,S){let x=m-c,v=g-h,b=x*l+v*u,M=x*u-v*l;if(b<=0||Math.abs(M)>=_)return;let E=Math.max(0,b-Math.sqrt(_*_-M*M));E<d&&(d=E,f=S)}for(let m of t)!m.down&&m!==t[0]&&p(m.x,m.z,2*n,m);for(let m of a)p(m.x,m.z,r.hole*.78,null);for(let m of o){p(m.x,m.z,n,null),p(m.x+m.dx,m.z+m.dz,n,null);let g=l*m.dz-u*m.dx;if(Math.abs(g)<1e-10)continue;let _=(m.x-c)*m.dz-(m.z-h)*m.dx;if(g*_<=0)continue;let S=(_-Math.sign(_)*n/Math.sqrt(m.inv))/g,x=((c+l*S-m.x)*m.dx+(h+u*S-m.z)*m.dz)*m.inv;S>=-1e-4&&S<d&&x>=0&&x<=1&&(d=Math.max(0,S),f=null)}return d===5&&(d=Math.min((i-Math.sign(l)*c)/Math.abs(l),(s-Math.sign(u)*h)/Math.abs(u))),{x:c+l*d,z:h+u*d,dist:d,hit:f,dx:l,dz:u}}function Ei(r,t){let e=.009951+.108*Math.exp(-1.088*r);return r>1e-10?Math.min(1/7,t*e/r):0}function Vs(r,t,e,n,i,s=null){let o=(r.vz-t.vz)*e-(r.vx-t.vx)*n-r.spin-t.spin,a=(r.rx+t.rx)*e+(r.rz+t.rz)*n,c=Math.hypot(o,a),h=Ei(c,i),l=h*o,u=2.5*h*a;return s&&(s.throwAngle=Math.atan2(l,i)*180/Math.PI,s.sideSlip=o,s.spinAtHit=r.spin),r.vx+=l*n,r.vz-=l*e,t.vx-=l*n,t.vz+=l*e,r.spin+=2.5*l,t.spin+=2.5*l,r.rx-=u*e,r.rz-=u*n,t.rx-=u*e,t.rz-=u*n,o}function To(r,t,e,n){let{balls:i,cue:s,bed:{r:o},report:a}=r,c=s.x-t,h=s.z-e,l=Math.hypot(c,h);if(l<1e-8||s.down)return;let u=c/l,f=h/l,d=o*2,p,m;for(let w=1;w<i.length;w++){let C=i[w];if(C.down||Math.abs(C.x-t)>d+l||Math.abs(C.z-e)>d+l)continue;let T=C.x-t,R=C.z-e,I=T*f-R*u;if(Math.abs(I)>=d)continue;let L=T*u+R*f-Math.sqrt(d*d-I*I);if(L<-1e-6||L>l)continue;let P=(T-L*u)/d,z=(R-L*f)/d,U=P*s.vx+z*s.vz;if(U<=0)continue;let O={j:w,reach:L,nx:P,nz:z,speed:U};!p||L<p.reach?(m=p,p=O):(!m||L<m.reach)&&(m=O)}if(!p||!m&&Math.hypot(i[p.j].x-s.x,i[p.j].z-s.z)<d)return;let g=p,_=m,S=n*(1-g.reach/l),x=_&&_.reach-g.reach<=1e-5,v=g.speed*.981,b=0;if(x){let w=g.nx*_.nx+g.nz*_.nz,C=1.962/(4-w*w);v=C*(2*g.speed-w*_.speed),b=C*(2*_.speed-w*g.speed),v<=0||b<=0?(v=g.speed*.981,b=0):a.together=[g.j,_.j]}let M=t+u*g.reach,E=e+f*g.reach;Hs(a,g.j,s,i[g.j],g.nx,g.nz,g.speed),Vt(a.path,{x:M,z:E},!0),s.x=M,s.z=E;function y(w,C){var I;let T=i[w.j];T.vx=C*w.nx,T.vz=C*w.nz,s.vx-=T.vx,s.vz-=T.vz;let R=a.physics&&!b?Vs(s,T,w.nx,w.nz,C,a):(f*w.nx-u*w.nz)*l/n;T.x+=T.vx*S,T.z+=T.vz*S,w.speed>.05&&(a.contacts++,a.peak=Math.max(a.peak,w.speed)),w.speed>.055&&((I=r.sound)==null||I.call(r,"ball",w.speed,M,-R,E,a.time))}y(g,v),b&&y(_,b),s.x+=s.vx*S,s.z+=s.vz*S}function Hs(r,t,e,n,i,s,o){r.first=t,r.cut=Math.atan2(Math.abs(e.vx*s-e.vz*i),o)*180/Math.PI,r.axis=[i,s],r.firstTime=r.time,r.rollAtHit=e.rx*i+e.rz*s,r.rollRatio=(e.rx*e.vx+e.rz*e.vz)/Math.max(1e-9,e.vx*e.vx+e.vz*e.vz),r.impact=o,Vt(r.target,n,!0)}var Ai=(r,t)=>.28+(r==="snooker"?6.7:8.4)*Math.pow(t/100,1.35),bt=class{constructor(t){this.bed=wo(t),this.history=[],this.reset()}reset(){this.balls=So(this.bed.mode,this.bed),this.report=null,this.angle=this.bed.mode==="snooker"?-.038:0,this.shots=0,this.moving=!1,this.history.length=0}get cue(){return this.balls[0]}get potted(){return this.balls.slice(1).filter(t=>t.down).length}save(){this.history.length>=50&&this.history.shift(),this.history.push({balls:this.balls.map(t=>({...t})),angle:this.angle,shots:this.shots})}undo(){if(!this.history.length)return!1;let{balls:t,angle:e,shots:n}=this.history.pop();return Object.assign(this,{balls:t,angle:e,shots:n}),this.moving=!1,this.report=null,!0}free(t,e){let{r:n,L:i,W:s,pockets:o,hole:a}=this.bed;return Math.abs(t)<=i-n&&Math.abs(e)<=s-n&&!o.some(c=>Math.hypot(c.x-t,c.z-e)<a)&&!this.balls.some(c=>!c.down&&c!==this.cue&&Math.hypot(c.x-t,c.z-e)<2*n+1e-4)}respot(){let{L:t,baulk:e,r:n}=this.bed;for(let i=0;i<1e3;i++){let s=e-t-.14+Math.cos(i*2.4)*n*.66*Math.sqrt(i),o=Math.sin(i*2.4)*n*.66*Math.sqrt(i);if(this.free(s,o)){Object.assign(this.cue,{x:s,z:o,down:!1,fall:0,vx:0,vz:0,rx:0,rz:0,spin:0});return}}}strike(t,e,n,i=null){var h;if(this.moving||this.cue.down)return;this.save(),this.shots++;let s=Ai(this.bed.mode,t),o=this.angle+((i==null?void 0:i.deflection)||0),a=s*Math.cos(o),c=s*Math.sin(o);Object.assign(this.cue,{vx:a,vz:c,rx:a*n*1.28,rz:c*n*1.28,spin:e*s*.97}),this.moving=!0,this.report={physics:this.legacy?0:1,power:t,side:e,top:n,v:s,angle:o,time:0,first:0,cut:null,impact:0,mode:this.bed.mode,start:this.balls.map(l=>l.down?null:[l.x,l.z,l.spin]),pots:[],rails:[],distance:0,contacts:0,peak:0,path:[],target:[]},Vt(this.report.path,this.cue),(h=this.sound)==null||h.call(this,i!=null&&i.miscue?"miscue":"cue",s,this.cue.x,Math.hypot(e,n)*s,this.cue.z,0)}sink(t,e){var n;t.down=!0,t.fall=.22,t.px=e.x,t.pz=e.z,this.report.pots.push({i:this.balls.indexOf(t),p:this.bed.pockets.indexOf(e)}),t===this.cue?Vt(this.report.path,t,!0):t===this.balls[this.report.first]&&Vt(this.report.target,t,!0),(n=this.sound)==null||n.call(this,"pocket",Math.hypot(t.vx,t.vz),t.x,0,t.z,this.report.time)}tick(t=Ct){var g,_,S;if(!this.moving)return;let{balls:e,bed:n}=this,{r:i,L:s,W:o,edges:a,pockets:c,hole:h,rolling:l}=n,u=this.report;u.time+=t,u.distance+=t*Math.hypot(this.cue.vx,this.cue.vz);let f=this.cue.x,d=this.cue.z,p=u.rails.length,m=!1;for(let x of e){if(x.down){x.fall>0&&(m=!0,x.fall=Math.max(0,x.fall-t),x.x+=(x.px-x.x)*t*22,x.z+=(x.pz-x.z)*t*22);continue}if(!x.vx&&!x.vz&&!x.rx&&!x.rz){u.physics&&(x.spin=0);continue}m=!0,x.x+=t*x.vx,x.z+=t*x.vz;let v=x.vx-x.rx,b=x.vz-x.rz,M=Math.hypot(v,b);if(M>1e-5){let y=Math.min(.2857142857142857,1.96*t/M);x.vx-=y*v,x.vz-=y*b,x.rx+=2.5*y*v,x.rz+=2.5*y*b}else{let y=Math.hypot(x.vx,x.vz),w=y<.009?0:Math.max(0,1-l*t/y);x.rx=x.vx*=w,x.rz=x.vz*=w}if(x.spin*=Math.exp(-.95*t),Math.abs(x.x)<s-i&&Math.abs(x.z)<o-i)continue;let E=c.find(y=>(y.x-x.x)**2+(y.z-x.z)**2<(h*.77)**2);if(E||Math.abs(x.x)>s+.056||Math.abs(x.z)>o+.056){this.sink(x,E||c.reduce((y,w)=>Math.hypot(x.x-y.x,x.z-y.z)<Math.hypot(x.x-w.x,x.z-w.z)?y:w));continue}for(let y of a){let w=F(((x.x-y.x)*y.dx+(x.z-y.z)*y.dz)*y.inv,0,1),C=x.x-y.x-w*y.dx,T=x.z-y.z-w*y.dz,R=C*C+T*T;if(R>=i*i||!R)continue;let I=Math.sqrt(R),L=C/I,P=T/I;x.x+=L*(i-I),x.z+=P*(i-I);let z=L*x.vx+P*x.vz;if(z>=0)continue;let U=-P*x.vx+L*x.vz,O=F(-x.spin*.28-U*.095,z*.35,-z*.35);x.vx-=1.81*z*L+O*P,x.vz-=1.81*z*P-O*L,x.spin+=O*1.6,x.rx*=.57,x.rz*=.57,u.rails.push({i:e.indexOf(x),after:!!u.first}),x===this.cue?Vt(u.path,x,!0):x===e[u.first]&&Vt(u.target,x,!0),z<-.06&&((g=this.sound)==null||g.call(this,"rail",-z,x.x,U,x.z,u.time))}}!u.first&&u.rails.length===p&&To(this,f,d,t);for(let x=0;x<3;x++){let v=!1;for(let b=0;b<e.length;b++){let M=e[b];if(!M.down)for(let E=b+1;E<e.length;E++){let y=e[E];if(y.down)continue;let w=y.x-M.x,C=y.z-M.z,T=w*w+C*C;if(T>=4*i*i||!T)continue;let R=Math.sqrt(T),I=(2*i-R)*.50001,L=w/R,P=C/R,z=M.vx-y.vx,U=M.vz-y.vz,O=w*z+C*U,H=z*z+U*U;if(O>0&&H>1e-7&&x===0){let G=(Math.sqrt(O*O+H*(4*i*i-T))-O)/H;G<=t*1.04&&(L=(w+z*G)/(2*i),P=(C+U*G)/(2*i))}M.x-=w/R*I,M.z-=C/R*I,y.x+=w/R*I,y.z+=C/R*I;let k=z*L+U*P;if(k<=0)continue;let q=z*P-U*L,$=!b&&!u.first;$&&Hs(u,E,M,y,L,P,k),!b&&k>.05&&Vt(u.path,M,!0),k>.05&&(u.contacts++,u.peak=Math.max(u.peak,k)),v=m=!0;let N=k*.981;M.vx-=N*L,M.vz-=N*P,y.vx+=N*L,y.vz+=N*P,u.physics&&(q=-Vs(M,y,L,P,N,$?u:null)),k>.055&&((_=this.sound)==null||_.call(this,"ball",k,M.x,q,M.z,u.time))}}if(!v)break}this.moving=m,(!m||Math.round(u.time/Ct)%12===0)&&(this.cue.down||Vt(u.path,this.cue,!m),u.first&&!e[u.first].down&&Vt(u.target,e[u.first],!m)),!u.first&&((S=this.match)==null?void 0:S.hand)==="line"&&this.cue.x>=this.bed.baulk-this.bed.L&&(u.crossedLine=!0),!m&&this.cue.down&&this.respot()}};var pe=["母球","绿球","棕球","黄球","蓝球","粉球","黑球"],me=[3,1,2,4,5,6],ie=r=>r===0?0:r>=7?1:me.indexOf(r)+2,J=r=>r.bed.mode==="eight",Et=(r,t)=>t?J(r)?r.balls[t].id+" 号":pe[t]||"红球":"母球",Ve=r=>r===8?0:r<8?1:2,An=["开放球局","全色","花色"],Eo=["上中","左上","左下","下中","右上","右下"];function zt(r){return(tt>Q*1.38?["右中","右上","左上","左中","右下","左下"]:Eo)[r]}var Ri={kind:"cpu",level:1,race:1,first:0,reds:15,guide:!1,strict:!0,called:!1,alternate:!0},dt=r=>r.match&&r.match.kind==="cpu"&&r.match.turn===1&&r.match.winner==null,Ht=(r,t=r.turn)=>r.kind==="cpu"?t?"电脑":"你":"玩家 "+(t+1),ge=r=>r.winner!=null&&r.frames[r.winner]>=r.race;function Cn(r,t={},e=null){r.reset(),r.drill=null;let n=e?e.number+1:1,{kind:i,level:s,race:o,first:a,reds:c,guide:h,strict:l,called:u,alternate:f}={...Ri,...t},d=e?e.alternate?1-e.opening:e.winner:a;r.match={kind:i,level:s,race:o,first:a,reds:c,guide:h,strict:l,called:u,alternate:f,number:n,opening:d,turn:d,hand:J(r)?"line":"D",phase:"red",on:0,groups:[0,0],score:[0,0],runs:[0,0],run:0,frames:e?[...e.frames]:[0,0],winner:null,reason:"",log:[],call:-1,returns:[],stats:[0,1].map(()=>({shots:0,good:0,fouls:0,pots:0}))},J(r)||r.balls.forEach((p,m)=>{m>=7+c&&(p.down=!0)}),r.angle=J(r)?0:Math.atan2(r.balls[6+c].z+.014-r.cue.z,r.balls[6+c].x-r.cue.x)}function Ft(r,t,e){var o,a;if(r.drill&&!(r.drill.solo&&!r.drill.done&&((o=r.report)!=null&&o.practiceHand))||!r.free(t,e))return!1;let n=r.match,i=n?n.hand:((a=r.report)==null?void 0:a.practiceHand)||"any",s=r.bed.baulk-r.bed.L;return i==="any"||i==="line"&&t<s||i==="D"&&t<=s+1e-9&&Math.hypot(t-s,e)<=.292000001}function xe(r,t=[],e=!1){let n=r.match,i=r.balls.map((a,c)=>c&&(!a.down||t.includes(c))?c:0).filter(Boolean);if(!n)return i;if(n.nomination&&!e)return[n.nomination];if(!J(r))return i.filter(a=>n.phase==="red"?a>=7:n.phase==="color"?a<=6:a===n.on);let s=n.groups[n.turn],o=i.filter(a=>{let c=Ve(r.balls[a].id);return c&&(!s||s===c)});return o.length?o:i.filter(a=>r.balls[a].id===8)}function Zt(r){var t;return J(r)&&((t=r.match)==null?void 0:t.called)&&r.shots>0&&xe(r).some(e=>r.balls[e].id===8)}function Ws(r){let t=r.match;return J(r)?r.shots?xe(r).some(e=>r.balls[e].id===8)?"黑 8":An[t.groups[t.turn]]:"开球":t.nomination?"自由球 · "+pe[t.nomination]:t.phase==="red"?"红球":t.phase==="color"?"任选彩球":pe[t.on]}function Xs(r,t,e,n){Object.assign(r.balls[t],{x:e,z:n,down:!1,fall:0,vx:0,vz:0,rx:0,rz:0,spin:0}),r.match.returns.includes(t)||r.match.returns.push(t)}function Gs(r,t,e,n){let{r:i,L:s,W:o}=r.bed;return Math.abs(e)<=s-i&&Math.abs(n)<=o-i&&r.balls.every((a,c)=>t===c||a.down||!c&&r.match.returns.includes(0)||Math.hypot(e-a.x,n-a.z)>2*i+1e-5)}function Tn(r,t){let e=new bt(r.bed.mode).balls;for(let n of t.sort((i,s)=>ie(s)-ie(i))){let i=J(r)?[e[1]]:[e[n],...me.slice().reverse().map(o=>e[o])],s=i.find(o=>Gs(r,n,o.x,o.z));if(!s){let{x:o,z:a}=i[0];for(let c of[1,-1]){for(let h=.001;Math.abs(o+c*h)<r.bed.L;h+=.001)if(Gs(r,n,o+c*h,a)){s={x:o+c*h,z:a};break}if(s)break}}s&&Xs(r,n,s.x,s.z)}}function qs(r,t=0){let{balls:e,match:n}=r,i=xe(r),s=r.bed.r*2;if(!i.length)return!1;let o=e.filter((c,h)=>h&&!c.down&&!i.includes(h)&&(!t||h===t));if(!o.length)return!1;function a(c,h){return i.some(l=>{let u=e[l].x-c,f=e[l].z-h,d=Math.hypot(u,f);if(d<=s)return!0;let p=Math.atan2(f,u),m=Math.asin(s/d),g=Math.sqrt(d*d-s*s);return[p-m,p+m].every(_=>{let S=Math.cos(_),x=Math.sin(_);return o.every(v=>{let b=v.x-c,M=v.z-h,E=b*S+M*x;return E<=0||E>=g||Math.abs(b*x-M*S)>=s-1e-7})})})}if(a(r.cue.x,r.cue.z))return!1;if(n.hand==="D"){let c=r.bed.baulk-r.bed.L;for(let h=0;h<=12;h++)for(let l=0;l<=48;l++){let u=Math.PI*l/48,f=.292*(12-h)/12,d=c-f*Math.sin(u),p=f*Math.cos(u);if(Ft(r,d,p)&&a(d,p))return!1}}return!0}function Rn(r){var t;return(t=r.match)!=null&&t.freeBall?me.filter(e=>e!==r.match.on&&!r.balls[e].down):[]}function Ci(r,t){r.match.hand=t;let e=r.bed.baulk-r.bed.L;if(!(t==="any"&&!r.cue.down&&Ft(r,r.cue.x,r.cue.z)))for(let n=0;n<2300;n++){let i=Math.sqrt(n)*.015,s=n*2.39996,o=e-.134+Math.cos(s)*i,a=Math.sin(s)*i;if(Ft(r,o,a)){Xs(r,0,o,a);return}}}function En(r,t,e){r.winner==null&&(r.winner=t,r.frames[t]++,r.reason=e,r.hand=null)}function Ys(r){let t=r.match;t&&t.winner==null&&En(t,1-t.turn,Ht(t)+"认输")}function Ao(r,t,e,n,i){var v,b;let s=r.match,o=s.turn,a=1-o,c=r.shots===1,h=M=>r.balls[M].id,l=e.find(M=>h(M)===8),u=t.rails.some(M=>M.after),f=new Set(t.rails.filter(M=>M.after&&M.i).map(M=>M.i)).size,d=(b=(v=t.together)==null?void 0:v.find(M=>i.includes(M)))!=null?b:t.first,p=n?"母球落袋":d?!c&&!i.includes(d)?"首碰错误":"":"未碰目标球";if(!p&&t.fromLine&&!c&&t.start){let M=t.start[d],E=r.bed.baulk-r.bed.L;M&&M[0]<E&&!t.crossedLine&&(p="线后球未越开球线")}!p&&s.strict&&!e.length&&(c&&f<4&&(p="开球未进球且不足四颗目标球碰库"),!c&&!u&&(p="碰球后未进球也未碰库")),l&&!c?(i.includes(l)?!p&&s.called&&t.pots.find(M=>M.i===l).p!==s.call&&(p="黑 8 未进指定袋"):p="提前打进黑 8",En(s,p?a:o,p||"合法打进黑 8")):l&&Tn(r,[l]);let m="";if(!p&&!c&&!s.groups[o]&&e.length&&!l){let M=Ve(h(d));e.some(E=>Ve(h(E))===M)&&(s.groups[o]=M,s.groups[a]=3-M,m="分组为"+An[M])}let g=e.filter(M=>Ve(h(M))===s.groups[o]&&h(M)!==8),_=p?0:c?e.length:g.length+(l?1:0);s.groups[0]&&(s.score=s.groups.map(M=>r.balls.slice(1).filter(E=>E.down&&Ve(E.id)===M).length));let S=c&&s.strict&&!!t.first&&!e.length&&!n&&f<4;return S&&s.breakWarning===o&&En(s,a,"再次开球不足四球碰库"),p&&s.winner==null&&(s.breakChoice=S?"weak":null,Ci(r,c&&!S?"line":"any")),{first:d,points:_,foul:p,info:c&&l?"黑 8 已复位":m,assigned:!!m}}function Co(r,t,e,n,i){let s=r.match,o=s.turn,a=1-o,{together:c}=t,h=r.balls.slice(7).filter(M=>!M.down).length,l=s.phase==="clear",u=l&&s.on===6,f=s.nomination,d=l?ie(s.on):1,p=f&&(c==null?void 0:c.includes(f))&&c.some(M=>i.includes(M)),m=c&&!p&&!(s.phase==="red"&&!f&&c.every(M=>M>=7)),g=p?f:t.first;s.nomination=null,s.freeBall=!1;let _=e.filter(M=>M!==f&&(!i.includes(M)||s.phase==="color"&&M!==g)),S=n?"母球落袋":g?m?"同时首碰"+c.map(M=>Et(r,M)).join("和"):(f?g!==f:!i.includes(g))?"首碰"+Et(r,g)+"错误":_.length?"误入"+Et(r,_[0]):"":"未碰目标球";!S&&f&&!e.length&&!(l&&s.on===5)&&qs(r,f)&&(S="用指定自由球做成障碍");let x=S?0:f?(l?Math.min(e.length,1):e.length)*d:e.reduce((M,E)=>M+ie(E),0),v="",b=0;return S?(b=Math.max(4,...m?c.map(M=>M===f?d:ie(M)):[],s.phase==="color"&&(g>=7||c!=null&&c.some(M=>M>=7))?7:0,l?ie(s.on):0,f&&g===f?d:ie(g),..._.map(ie)),s.score[a]+=b,v="对方 +"+b+" 分"):s.score[o]+=x,Tn(r,e.filter(M=>M<7&&(!l||S||M===f))),u&&(x||S)?s.score[o]!==s.score[a]?En(s,s.score[o]>s.score[a]?o:a,"决胜黑球"):(r.balls[6].down?Tn(r,[6]):(r.balls[6].down=!0,Tn(r,[6])),Ci(r,"D"),v+=" 平分重摆黑球",s.tiebreak=!0):l?x&&e.includes(s.on)&&(s.on=me[me.indexOf(s.on)+1]):s.phase==="red"&&x?s.phase="color":h?s.phase="red":(s.phase="clear",s.on=3),n&&s.winner==null&&Ci(r,"D"),{first:g,points:x,foul:S,info:v,penalty:b}}function In(r,t=r.report){let e=r.match,n=e.turn,i=t.pots.map(p=>p.i).filter(Boolean),s=t.pots.some(p=>!p.i);t.fromLine=e.hand==="line",e.breakChoice=null,e.playAgain=!1;let o=xe(r,i,!0);e.hand=null,e.returns=[],e.tiebreak=!1,s&&e.returns.push(0);let a=(J(r)?Ao:Co)(r,t,i,s,o),{points:c,foul:h,info:l}=a,u=e.stats[n];u.shots++,u.fouls+=+!!h,u.good+=+(c>0),h||(u.pots+=J(r)?c:i.length),e.run+=c,e.runs[n]=Math.max(e.runs[n],e.run),(!c||e.tiebreak)&&e.winner==null&&(e.turn=1-n,e.run=0),!J(r)&&h&&e.winner==null&&!e.tiebreak&&(e.playAgain=!dt(r),qs(r)&&(e.freeBall=!0,a.info+=" · 可指定自由球")),e.call=-1;let f=[h||(c?J(r)?"进 "+c+" 球":"得 "+c+" 分":"未得分"),a.info].filter(Boolean).join(" · "),d={turn:n,shot:r.shots,first:t.first,score:[...e.score],pots:i,summary:f,...a,report:t};return e.log.push(d),e.log.length>20&&delete e.log[e.log.length-21].report,d}var Jt=(r,t)=>Math.hypot(r.x-t.x,r.z-t.z),se=(r,t)=>Math.atan2(t.z-r.z,t.x-r.x);function pt(r,t,e){return{x:r.x+Math.cos(t)*e,z:r.z+Math.sin(t)*e}}function He(r,t){let{r:e,mode:n,rolling:i,pockets:s}=r.bed,o=r.balls[t.i],a=se(o,s[t.p]),c=Ai(n,t.power),h=c*t.top*1.28,l=Math.sign(c-h)*1.96,u=Math.abs(c-h)/(3.5*1.96),f=(c-.5*l*u)*u,d=a;for(let p=0;p<3;p++){let m=pt(o,d,-2*e),g=Jt(r.cue,m),_=se(r.cue,m),S=Math.cos(_-d);if(S<.18)return t;if(p===2)return{...t,angle:_,ghost:m,cut:Math.acos(F(S,-1,1))*180/Math.PI};let x=Math.min(f,g),v=Math.sqrt(Math.max(0,c*c-2*l*x)),b=Math.sqrt(Math.max(0,v*v-2*i*(g-x)));if(b<.05)return t;let M=2*x/(c+v),E=g>=f?b:h+2.5*l*M,y=t.side*c*.97*Math.exp(-.95*(M+2*(g-x)/(b+v))),w=b*Math.sin(_-d)-y,C=.981*b*S;d=a-Math.atan2(w*Ei(Math.hypot(w,E*S),C),C)}}function Zs(r,t,e,n){let i=e.x-t.x,s=e.z-t.z;return!r.balls.some((o,a)=>{if(!a||o.down||a===n)return!1;let c=F(((o.x-t.x)*i+(o.z-t.z)*s)/(i*i+s*s),0,1);return Math.hypot(o.x-t.x-i*c,o.z-t.z-s*c)<2.005*r.bed.r})}function Gt(r,t=r.cue,e=xe(r)){let{r:n,L:i,W:s,pockets:o}=r.bed,a=[];for(let c of e){let h=r.balls[c];for(let l=0;l<o.length;l++){let u=o[l],f=se(h,u),d=pt(h,f,-2*n);if(Math.abs(d.x)>i-n||Math.abs(d.z)>s-n)continue;let p=se(t,d),m=Math.cos(f-p);if(m<.29||!Zs(r,t,d,c)||!Zs(r,h,u,c))continue;let g=Jt(h,u),_=Jt(t,d),S=u.x?Math.min(Math.abs(Math.sin(f)),Math.abs(Math.cos(f))):Math.abs(Math.sin(f)),x=_*.82+g*.95+(1-m)*2.6+Math.max(0,.44-S)*3.7,v=F(Math.round((J(r)?23:26)+g*8+_*6+(1/m-1)*17),24,87);a.push({angle:p,i:c,p:l,power:v,top:0,side:0,rank:x,ghost:d,cut:Math.acos(F(m,-1,1))*180/Math.PI})}}return a.sort((c,h)=>c.rank-h.rank)}function Ro(r,t){var n;let e=null;for(let i of t){let s=se(r.cue,r.balls[i]),o=r.bed.r*1.45/Jt(r.cue,r.balls[i]);for(let a of[s,s+o,s-o]){let c=wn(r.bed,r.balls,a);t.includes(r.balls.indexOf(c.hit))&&(!e||e.dist>c.dist)&&(e={angle:a,dist:c.dist})}}if(!e){let{r:i,L:s,W:o}=r.bed;for(let a of t)for(let c of["x","z"])for(let h of[-1,1]){let l={...r.balls[a]};l[c]=2*h*((c==="x"?s:o)-i)-l[c];let u=se(r.cue,l),f=wn(r.bed,r.balls,u);if(f.hit||f.dist<.005)continue;let d=c==="x"?Math.PI-u:-u,p=pt(f,d,.002),m=wn(r.bed,[p,...r.balls.slice(1)],d);if(t.includes(r.balls.indexOf(m.hit)))return{angle:u,power:66,top:0,side:0,p:0}}}return{angle:(n=e==null?void 0:e.angle)!=null?n:se(r.cue,r.balls[t[0]]),power:J(r)?50:39,top:0,side:0,p:0}}function Te(r,t){var n;let e=new bt(r.bed.mode);e.bed=r.bed,e.balls=r.balls.map(i=>({...i})),e.angle=t.angle,e.shots=r.shots,((n=r.match)==null?void 0:n.hand)==="line"&&(e.match={hand:"line"}),e.strike(t.power,t.side,t.top);for(let i=0;i<8e3&&e.moving;i++)e.tick();return e}function Js(r,t=Math.random){var a,c,h,l;let e=r.match;if(e.freeBall&&!e.nomination){let u=Gt(r,r.cue,Rn(r))[0];u&&u.rank<((c=(a=Gt(r)[0])==null?void 0:a.rank)!=null?c:1/0)&&(e.nomination=u.i)}let n=xe(r),i=!r.shots&&J(r),s;if(i)s={angle:0,power:89,i:1,p:0,side:0,top:.15};else{if(e.hand){let f=(l=(h=Gt(r)[0])==null?void 0:h.rank)!=null?l:1/0,d=null,{L:p,W:m}=r.bed;for(let g of n)for(let _ of r.bed.pockets){let S=r.balls[g],x=pt(S,se(S,_),-.38);if(!Ft(r,x.x,x.z))continue;let v=Gt(r,x,[g])[0];v&&v.rank<f&&(f=v.rank,d=x)}if(!d&&e.hand!=="any")for(let g of[-.22,-.1,.1,.22]){let _={x:r.bed.baulk-p-.11,z:g*m};if(!Ft(r,_.x,_.z))continue;let S=Gt(r,_)[0];S&&S.rank<f&&(f=S.rank,d=_)}d&&Object.assign(r.cue,d)}let u=Gt(r).map(f=>He(r,f));if(s=u[0]||Ro(r,n),e.level===0&&u.length&&(s=u[Math.floor(t()*Math.min(3,u.length))]),e.level>0&&u.length){let f=-1/0;for(let d of u.slice(0,e.level===2?6:2)){let p=Te(r,d);p.match={...e,groups:e.groups.slice(),score:e.score.slice(),frames:e.frames.slice(),runs:e.runs.slice(),stats:e.stats.map(S=>({...S})),log:[],call:d.p};let m=In(p),g=e.level===2&&m.points&&p.match.winner==null?Gt(p)[0]:null,_=(m.foul?-30:m.points*3)-d.rank+(g?3-g.rank:0);_>f&&(s=d,f=_)}}}let o=i?.001:[.019,.0048,.0014][e.level];return{...s,angle:s.angle+(t()*2-1)*o,power:F(s.power+Math.round((t()*2-1)*(3-e.level)),10,100)}}var Ge=(r,t)=>Array.from({length:r},(e,n)=>[t*(2*n/(r-1)-1),0]),We=[["一字形","五球短排 · 练定杆和小幅走位",Ge(5,.56)],["五筒","四角加中心 · 留出下一球角度",[[-.5,-.5],[-.5,.5],[0,0],[.5,-.5],[.5,.5]]],["十字形","先处理挡路球，避免撞散球形",[...Ge(3,.38),[0,-.55],[0,.55]]],["T 字形","横排转纵排，练跨区衔接",[...Ge(5,.56),[.56,-.48],[.56,.48]]],["九球一字","沿长轴逐步移动，少跑远台",Ge(9,.77)],["十五球蛇彩","控制分离角，连续短距离叫球",Ge(15,.82)]],re=r=>r.balls.map((t,e)=>!t.down&&e).filter(Boolean),Xe=r=>r.balls.map(t=>t.down?null:[t.x,t.z]),Ii=r=>J(r)?r.balls.map((t,e)=>e).sort((t,e)=>r.balls[t].id-r.balls[e].id):[0,3,1,2,4,5,6,...r.balls.slice(7).map((t,e)=>7+e)];function $s(r,t){let{L:e,W:n}=r.bed,i=We[t][2],s=r.balls.map(()=>null),o=J(r)?Ii(r).slice(1):i.map((a,c)=>c+7);return s[0]=[-.38*e,.62*n],i.forEach(([a,c],h)=>s[o[h]]=[a*e,c*n]),s}function Ee(r,t,e,n,i){let{L:s,W:o,r:a,hole:c,pockets:h}=r.bed;return!Number.isFinite(n+i)||Math.abs(n)>s-a||Math.abs(i)>o-a?"球心需离库边至少半颗球":h.some(l=>Math.hypot(l.x-n,l.z-i)<c+a*.6)?"离袋口太近，往台内移一点":t.some((l,u)=>u!==e&&l&&Math.hypot(l[0]-n,l[1]-i)<2*a-1e-7)?"两球重叠，请留出空间":""}function qe(r,t){return Array.isArray(t)&&t.length===r.balls.length&&!!t[0]&&t.slice(1).some(Boolean)&&t.every((e,n)=>e===null||Array.isArray(e)&&e.length===2&&!Ee(r,t,n,e[0],e[1]))}function Ks(r,t){r.reset(),r.match=null,r.balls.forEach((e,n)=>{e.down=!t[n],e.down||([e.x,e.z]=t[n])})}function js(r,t,e=-1){var i;if(!qe(r,t))return!1;Ks(r,t);let n=r.drill={solo:!0,index:e,name:((i=We[e])==null?void 0:i[0])||"自摆球形",initial:Xe(r),coaching:!1,total:re(r).length,run:0,best:0,done:!1,info:"",hinted:!1};return Ae(r),r.angle=n.solution?n.solution.angle+.045:0,!0}function Ye(r,t=null){var i;let e=Gt(r,r.cue,t?[t[0]]:re(r)),n=null;for(let s of e.slice(0,4))for(let[o,a]of[[.78,0],[1,-.38],[.76,.36],[1.08,0]]){let c=He(r,{...s,power:F(Math.round(s.power*o),14,88),top:a}),h=Te(r,c),l=h.report;if(h.moving||l.first!==c.i||l.pots.some(m=>!m.i)||!l.pots.some(m=>m.i===c.i&&m.p===c.p)||t&&(l.together||l.pots.length!==1))continue;let u=t?t.slice(1,2):re(h),f=Gt(h,h.cue,u)[0],d=l.rails.filter(m=>!m.i).length,p=c.rank*.8+(f?f.rank:u.length?8:-1)+.17*l.distance+.28*d+.32*(l.contacts-1)+Math.abs(a)*.08+3*(l.pots.length-1);if(!n||p<n.score){let{x:m,z:g}=h.cue;n={...c,physics:l.physics,score:p,rails:d,next:f==null?void 0:f.i,nextPocket:f==null?void 0:f.p,nextCut:f==null?void 0:f.cut,roll:(i=l.rollRatio)!=null?i:l.rollAtHit,travel:Math.max(0,l.distance-Jt(r.cue,c.ghost)),zone:{x:m,z:g,r:J(r)?.105:.125},path:l.path,target:l.target}}if(!u.length)return n}return n}function Ae(r){var n;let t=r.drill,e=t.solution=t.done?null:Ye(r);t.target=e==null?void 0:e.i,t.p=(n=e==null?void 0:e.p)!=null?n:-1,t.zone=e==null?void 0:e.zone}function Qs(r){var e,n;let t=r.drill;t!=null&&t.solo&&!t.done&&(!((e=t.solution)!=null&&e.physics)||t.solution.travel==null)&&Ae(r),t!=null&&t.order&&!t.done&&!((n=t.solution)!=null&&n.physics)&&(t.solution=Ye(r,t.order.slice(t.stage)))}function tr(r){let t=r.drill,e=t.solution;return e?{...Te(r,e).report,zone:e.zone,p:e.p,solo:!0}:null}function Pi(r){let t=r.drill,e=t.solution;if(t.done)return[t.info,"最高连进 "+t.best+" 颗 · 共打 "+r.shots+" 杆","重摆原形，再试一次。"];if(!e)return["暂未找到稳妥的直进线路。",re(r).length>1?"试着薄碰外侧球，打开球堆。":"先看翻袋线路，留意白球不要跟袋。","也可以重新摆球，留一条进攻线。"];let n=Math.round(Math.abs(e.top)*r.bed.r*610),i=e.top===0?"打球心":"球心下方 "+n+" mm",s=e.top>0?"球心上方 "+n+" mm":i,o=e.cut<3?"直球，瞄准目标球中心":"切角约 "+Math.round(e.cut)+"°，瞄白色虚球中心",a=e.next?"接打"+Et(r,e.next)+(e.nextPocket!=null?"进"+zt(e.nextPocket)+"袋":"")+"，留约 "+Math.round(e.nextCut)+"°":re(r).length===1?"收尾先求进球，别让白球跟袋。":"下一球没有明显直线，留意解球。",c=e.roll<-.085?"撞球时仍有后旋，白球会往回收":e.roll>.085?e.top<0?"低击点减缓前冲，触球时仍有前旋":"触球时有前旋，白球会向前弯":e.cut>5?"触球时接近滑行，先沿切线分离":"触球时接近滑行，减少前后跑动",h=e.travel!=null?"约 "+Math.round(e.travel*100)+" cm":"";return[Et(r,e.i)+"进"+zt(e.p)+"袋 · "+(e.top>0?"高杆":e.top<0?"低杆":"中杆")+" "+e.power+"%",o,s+"，沿瞄准线平稳送杆",c,"碰后走"+h+(e.rails?"，吃 "+e.rails+" 库":"，不吃库")+"停进金圈",a]}function er(r){let t=r.drill;return t.done?t.info:t.coaching?t.solution?Pi(r)[0]+" · 白球进金圈":"暂无稳妥直线 · 点教练看建议":"自主练习 · 连进 "+t.run+" 颗"}function nr(r){let t=r.drill,e=r.report,n=t.solution;t.before={points:e.start.map(u=>u&&u.slice(0,2)),angle:e.angle,shots:r.shots-1,run:t.run,best:t.best};let i=e.pots.some(u=>!u.i),s=e.pots.filter(u=>u.i).length,o=n&&e.first===n.i&&e.pots.some(u=>u.i===n.i&&u.p===n.p),a=o?Jt(r.cue,n.zone):null,c=o&&a<=n.zone.r;t.run=i||!s?0:t.run+s,t.best=Math.max(t.run,t.best),t.done=!re(r).length;let h=n&&Math.atan2(Math.sin(e.angle-n.angle),Math.cos(e.angle-n.angle))*180/Math.PI,l;i?l="白球落袋，连进中断。换击点避开袋口。":s?o?(l="连进 "+t.run+" 颗 · "+(c?"走位到位":"白球偏离圈心 "+Math.round(a*100)+" cm"),c||(Math.abs(e.top-n.top)>.12?l+="，击点试着"+(e.top>n.top?"下移":"上移"):Math.abs(e.power-n.power)>=3?l+="，试着"+(e.power>n.power?"减":"加")+"力到 "+n.power+"%":Math.abs(e.side)>.09&&(l+="，先去掉侧旋"))):l="连进 "+t.run+" 颗 · 重新观察下一球":(l=e.first?"没进球，连进中断。":"空杆，先对准目标球。",n&&Math.abs(h)>.12&&Math.abs(h)<12?l+="重打时"+(h>0?"逆":"顺")+"时针调 "+Math.abs(h).toFixed(1)+"°":n&&Math.abs(h)<=.12&&e.power<n.power&&(l+="加力到 "+n.power+"% 试试。")),t.voice=i?"scratch":s?t.done?"clear":c?"zone":o?"position":"nice":e.first?"miss":"target",t.info=t.done?i?"最后一杆白球落袋，未完成清台":t.run===t.total?"一杆清台！连进 "+t.total+" 颗":"完成清台 · 最高连进 "+t.best+" 颗":l,t.result=t.done?{success:!i,scratch:i}:null,Ae(r)}function ir(r){let t=r.drill,e=t==null?void 0:t.before;return e?(Ks(r,e.points),r.angle=e.angle,r.shots=e.shots,Object.assign(t,{run:e.run,best:e.best,done:!1,result:null,before:null,info:"",voice:null}),Ae(r),!0):!1}function oe(r,t,e){let n=Math.max(r,t,e),i=n-Math.min(r,t,e);return i?((n===r?(t-e)/i:n===t?2+(e-r)/i:4+(r-t)/i)*60+360)%360:0}var $t=(r,t)=>Math.min(Math.abs(r-t),360-Math.abs(r-t)),Ze=(r,t)=>Math.hypot(r[0]-t[0],r[1]-t[1]);function sr({width:r,height:t,data:e}){let n=Math.max(1,Math.ceil(Math.max(r,t)/420)),i=Math.floor(r/n),s=Math.floor(t/n),o=new Uint8Array(i*s),a=new Int32Array(i*s);for(let T=0;T<s;T++)for(let R=0;R<i;R++){let I=(T*r+R)*n*4,L=e[I],P=e[I+1],z=e[I+2],U=oe(L,P,z);U>79&&U<225&&Math.max(P,z)>53&&Math.max(P,z)-L>26&&(o[T*i+R]=1)}let c=[];for(let T=0;T<o.length;T++){if(!o[T])continue;let R=1;a[0]=T,o[T]=0;for(let I=0;I<R;I++){let L=a[I];for(let P of[L-i,L+i,L-1,L+1])o[P]&&Math.abs(P%i-L%i)<=1&&(o[P]=0,a[R++]=P)}R>c.length&&(c=a.slice(0,R))}if(c.length<i*s*.055)return null;let h=i,l=0,u=s,f=0,d=new Int32Array(s).fill(i),p=new Int32Array(s).fill(-1),m=new Int32Array(i).fill(s),g=new Int32Array(i).fill(-1);for(let T of c){let R=T%i,I=T/i|0;h=Math.min(R,h),l=Math.max(R,l),u=Math.min(I,u),f=Math.max(I,f),d[I]=Math.min(R,d[I]),p[I]=Math.max(R,p[I]),m[R]=Math.min(I,m[R]),g[R]=Math.max(I,g[R])}function _(T,R,I){let L=I-R,P=0,z=0,U=T[R];for(let O=0;O<14;O++)for(let H=0;H<14;H++){let k=R+Math.round(L*(.07+O*.028)),q=I-Math.round(L*(.07+H*.028)),$=(T[q]-T[k])/(q-k),N=T[k]-$*k,G=0;for(let A=R;A<=I;A+=2)Math.abs(T[A]-$*A-N)<2.1&&G++;G>P&&(P=G,z=$,U=N)}for(let O=0;O<2;O++){let H=0,k=0,q=0,$=0,N=0;for(let A=R;A<=I;A++)Math.abs(T[A]-z*A-U)>(O?1.45:2.2)||(H+=A,k+=T[A],q+=A*A,$+=A*T[A],N++);let G=N*q-H*H;if(N<6||!G)break;z=($*N-H*k)/G,U=(k-z*H)/N}return[z,U]}let S=_(d,u,f),x=_(p,u,f),v=_(m,h,l),b=_(g,h,l);function M([T,R],[I,L]){let P=(T*L+R)/(1-T*I);return[F(P*n,0,r-1),F((I*P+L)*n,0,t-1)]}let E=(n-1)*.5,y=[M(S,v),M(x,v),M(x,b),M(S,b)].map(([T,R],I)=>[F(T+(I===0||I===3?-E:E),0,r-1),F(R+(I<2?-E:E),0,t-1)]);if(!Li(y,r,t))return null;let w=y.map((T,R)=>{let I=y[(R+1)%4],L=Ze(T,I),P=(T[1]-I[1])/L,z=(I[0]-T[0])/L,U=Math.min(52,Math.ceil(Math.min(l-h,f-u)*n*.074)),O=[];for(let q=0;q<U+5;q++){let $=[];for(let N=2;N<38;N++){let G=N/40,A=Math.round(T[0]*(1-G)+I[0]*G+P*q),B=(Math.round(T[1]*(1-G)+I[1]*G+z*q)*r+A)*4;$.push((e[B+1]+e[B+2])*.5)}O.push($.sort((N,G)=>N-G)[18])}let H=11,k=0;for(let q=3;q<=U;q++){let $=Math.min(O[q-3]-O[q],(O[q+4]-O[q])*1.5);$>H&&(H=$,k=q)}return[P*k,z*k]}),C=y.map(([T,R],I)=>[T+w[I][0]+w[(I+3)%4][0],R+w[I][1]+w[(I+3)%4][1]]);return Li(C,r,t)?C:y}function Li(r,t,e){return(r==null?void 0:r.length)!==4?!1:r.every(([n,i],s)=>{let[o,a]=r[(s+1)%4],[c,h]=r[(s+2)%4];return n>=0&&n<t&&i>=0&&i<e&&(o-n)*(h-a)-(a-i)*(c-o)>t*e*.018})}function rr([[r,t],[e,n],[i,s],[o,a]]){let c=e-i,h=n-s,l=o-i,u=a-s,f=c*u-l*h,d=r-e+i-o,p=t-n+s-a,m=(d*u-l*p)/f,g=(c*p-d*h)/f;return{x:r,y:t,a:e,b:n,i:o,j:a,g:m,k:g}}function Di(r){let{x:t,y:e,a:n,b:i,i:s,j:o,g:a,k:c}=rr(r);return(h,l)=>{let u=1+a*h+c*l;return[(t+(n-t+a*n)*h+(s-t+c*s)*l)/u,(e+(i-e+a*i)*h+(o-e+c*o)*l)/u]}}function Io(r,{width:t,height:e},{L:n,W:i}){let{x:s,y:o,a,b:c,i:h,j:l,g:u,k:f}=rr(r),d=t/2,p=e/2;if(Math.hypot(u,f)<.055)return null;let m=[(a-s+u*(a-d))/(2*n),(c-o+u*(c-p))/(2*n),u/(2*n)],g=[(h-s+f*(h-d))/(2*i),(l-o+f*(l-p))/(2*i),f/(2*i)],_=[s-d,o-p,1],S=(H,k)=>H[0]*k[0]+H[1]*k[1]+H[2]*k[2],x=2*m[2]*g[2],v=m[2]**2-g[2]**2,b=1-(2*S(m,g)*x+(S(m,m)-S(g,g))*v)/(x*x+v*v),M=Math.sqrt(b),E=Math.max(t,e);if(!(M>.4*E&&M<4*E))return null;for(let H of[m,g,_])H[2]*=M;let y=S(m,m),w=S(g,g),C=S(m,g),T=(y+w)*.5;if(Math.hypot(y-w,2*C)>.06*T)return null;let R=S(m,_),I=S(g,_),L=y*w-C*C,P=(R*w-I*C)/L,z=(I*y-R*C)/L,U=Math.sqrt((S(_,_)-P*R-z*I)/T);if(!(U>1&&U<14))return null;let O={x:-n-P,z:-i-z,h:U};return Math.hypot(O.x,O.z)<2.1*U?O:null}function Ui(r){return Ze(r[0],r[1])+Ze(r[2],r[3])>=Ze(r[1],r[2])+Ze(r[0],r[3])}function Po(r,t,e,n){let{width:i,height:s,data:o}=r,a=800,c=400,h=Di(e?t:[t[1],t[2],t[3],t[0]]),l=new Uint8Array(a*c*3),u=new Int32Array(36);for(let b=0;b<c;b++)for(let M=0;M<a;M++){let[E,y]=h(M/(a-1),b/(c-1)),w=4*(Math.round(y)*i+Math.round(E)),C=(b*a+M)*3,T=l[C]=o[w],R=l[C+1]=o[w+1],I=l[C+2]=o[w+2],L=oe(T,R,I);L>75&&L<231&&Math.max(R,I)-T>24&&u[L/10|0]++}let f=Math.max(...u);if(f<a*c*.065)throw Error("没找到蓝色或绿色台面，请调整四角");let d=0,p=0,m=u.indexOf(f)*10+5;for(let b=0;b<l.length;b+=21){let M=oe(l[b],l[b+1],l[b+2]);$t(M,m)<14&&(d+=Math.cos(M*Math.PI/180),p+=Math.sin(M*Math.PI/180))}let g=d||p?(Math.atan2(p,d)*180/Math.PI+360)%360:m,_=new Uint8Array(a*c);for(let b=0;b<_.length;b++){let M=b*3,E=l[M],y=l[M+1],w=l[M+2],C=Math.max(E,y,w),T=Math.min(E,y,w),R=C-T<Math.max(22,C*.22),I=$t(oe(E,y,w),g);_[b]=+(C<49||R&&(C>120||C<83)||!R&&(I>23||C>128&&I>14)||C>182&&T>C*.58)}let S=Math.round(n*2.35),x=Math.round(n*.85),v=_.slice();for(let b=S;b<c-S;b++)for(let M=S;M<a-S;M++){let E=b*a+M;if(_[E])continue;let y=E*3,w=0,C=0;for(let T=y;T<y+3;T++){let R=l[T-3*S],I=l[T+3*S],L=l[T-a*3*S],P=l[T+a*3*S];w=Math.max(w,Math.abs((R+I+L+P-Math.min(R,I,L,P)-Math.max(R,I,L,P))*.5-l[T])),C=Math.max(C,Math.max(R,I,L,P)-Math.min(R,I,L,P))}if(C<39&&w>Math.max(27,C*1.2)){let T=Math.max(l[y],l[y+1],l[y+2]),R=Math.max(l[y-3*S],l[y+1-3*S],l[y+2-3*S]);$t(oe(l[y],l[y+1],l[y+2]),g)<3.5&&Math.abs(l[y]/(T||1)-l[y-3*S]/(R||1))<.045&&(v[E-x]||v[E+x]||v[E-x*a]||v[E+x*a]||$t(oe(l[y-3*x],l[y-3*x+1],l[y-3*x+2]),g)>4||$t(oe(l[y-3*x*a],l[y-3*x*a+1],l[y-3*x*a+2]),g)>4)||(_[E]=1)}}return{w:a,h:c,rgb:l,mask:_}}function Lo({w:r,h:t,rgb:e,mask:n},i,s){let o=[],a=[],c=[],h=[];for(let f=0;f<32;f++){let d=f*Math.PI/16,p=Math.cos(d)*i,m=Math.sin(d)*i,g=_=>Math.round(p*_)+r*Math.round(m*_);c.push([g(.77),g(1.16),p,m]),h.push(g(.42),g(.7))}let l=Math.max(1,Math.round(.9*i));for(let f=l;f<t-l;f++)for(let d=l;d<r-l;d++){let p=f*r+d;if(!n[p])continue;let m=0,g=0,_=0,S=0;for(let x of h)m+=n[p+x]||0;if(!(m<43)){for(let[x,v,b,M]of c){if(d+b*1.16<0||d+b*1.16>=r||f+M*1.16<0||f+M*1.16>=t){S++;continue}n[p+v]||g++;let E=(p+x)*3,y=(p+v)*3,w=Math.max(Math.abs(e[E]-e[y]),Math.abs(e[E+1]-e[y+1]),Math.abs(e[E+2]-e[y+2]));n[p+x]&&w>25&&(_+=Math.min(w/92,1))}_<5||g+S<12&&_<13||o.push({x:d,y:f,score:m+g*.8+_*2+S*.55})}}let u=new Float32Array(r*t);for(let f of o)u[f.x+f.y*r]=f.score;o.sort((f,d)=>d.score-f.score);for(let f of o){if(a.some(T=>Math.hypot(f.x-T.x,f.y-T.y)<i*1.65))continue;let{x:d,y:p}=f;if(Math.min(d,r-d,Math.abs(d-r/2))<i*1.83&&Math.min(p,t-p)<i*1.85)continue;let m=0,g=0,_=0,S=0,x=0,v=0,b=0,M=0;for(let T=-l;T<=l;T++)for(let R=-l;R<=l;R++){if(R*R+T*T>i*i*.81)continue;let I=((T+p)*r+d+R)*3,L=e[I],P=e[I+1],z=e[I+2],U=Math.max(L,P,z),O=Math.min(L,P,z);if(m++,U>139&&U-O<U*.27)g++;else if(U<67&&U-O<39)_++;else if(U-O>32&&n[(T+p)*r+d+R]){let H=oe(L,P,z)*Math.PI/180;x+=Math.cos(H),v+=Math.sin(H),b+=(U-O)/U,M+=U,S++}}let E=0,y=0,w=0,C=Math.round(.43*i);for(let T=-C;T<=C;T++)for(let R=-C;R<=C;R++){let I=Math.max(0,1+(u[d+R+(p+T)*r]-f.score)/13);E+=R*I,y+=T*I,w+=I}if(a.push({...f,x:d+E/w,y:p+y/w,white:g/m,black:_/m,hue:(Math.atan2(v,x)*180/Math.PI+360)%360,bright:M/(S||1),sat:b/(S||1),fraction:S/m}),a.length>=(s==="eight"?24:32))break}if(s==="snooker"){let f=a.filter(d=>$t(d.hue,0)<18&&d.sat>.55);if(f.length>=3&&f.length<15){let d=m=>e[m*3]>88&&e[m*3]>e[m*3+1]*1.65&&e[m*3]>e[m*3+2]*1.6,p=[];for(let m=l;m<t-l;m++)for(let g=l;g<r-l;g++){let _=m*r+g;if(!d(_))continue;let S=0,x=3;for(let M of f){let E=Math.hypot(M.x-g,M.y-m)/i;E<2.32&&S++,x=Math.min(x,E)}if(x<1.72||S<3)continue;let v=0,b=0;for(let[M,E]of c)d(_+M)&&v++,(!d(_+E)||Math.abs(e[(_+M)*3]-e[(_+E)*3])>33)&&b++;v>=26&&b>=4&&p.push({x:g,y:m,score:v+b+6*x})}for(let m of p.sort((g,_)=>_.score-g.score))a.some(g=>Math.hypot(g.x-m.x,g.y-m.y)<i*1.72)||a.push({...m,white:0,black:0,hue:0,sat:.85,bright:e[(m.y*r+m.x)*3],fraction:.85})}}return a}function Do(r,t){let e=r.bed.mode==="eight",n=new Set(r.balls.map((u,f)=>f)),i=t.filter(u=>u.white>.53&&u.fraction<.3&&u.black<.21).sort((u,f)=>f.white-u.white)[0];i&&(i.id=0,n.delete(0));let s=u=>r.balls.findIndex(f=>f.id===u),o=e?s(8):6,a=t.filter(u=>u!==i&&u.black>.38).sort((u,f)=>f.black-u.black)[0];a&&(a.id=o,n.delete(o));let c=[[1,49],[2,224],[3,0],[4,275],[5,23],[6,142],[7,348]],h=[[1,145],[2,24],[3,51],[4,223],[5,337]],l=u=>u.fraction+.4*u.sat-.01*Math.min(...c.map(([f,d])=>$t(u.hue,d)));for(let u of t.slice().sort((f,d)=>l(d)-l(f))){if(u.id!=null||u.fraction<.15)continue;if(!e&&$t(u.hue,0)<19&&u.sat>.55&&!(u.hue>7&&u.hue<23&&u.bright<166))u.id=Array.from(n).find(d=>d>=7);else{let d=[];for(let[m,g]of e?c:h){let _=$t(g,u.hue);e&&m===7&&u.bright>173&&(_+=24),e&&m===3&&u.bright<=173&&(_+=21);for(let S of e?[s(m),s(m+8)]:[m])e&&m===4&&u.white>.4&&u.hue>240&&(_-=12),n.has(S)&&d.push([S,_+(e&&r.balls[S].id>8!=u.white>.25?28:0)])}let p=d.sort((m,g)=>m[1]-g[1])[0];p&&p[1]<72&&(u.id=p[0])}u.id!=null&&n.delete(u.id)}}function or(r,t,e,n){if(!Li(e,t.width,t.height))throw Error("请将四个角按顺序对准台呢内沿");n!=null||(n=Ui(e));let{L:i,W:s,r:o,mode:a}=r.bed,c=Po(t,e,n,o*400/i),h=Io(n?e:[e[1],e[2],e[3],e[0]],t,r.bed),l=Lo(c,o*c.w/(2*i),a);Do(r,l);let u=r.balls.map(()=>null),f=l.filter(g=>g.id!=null);for(let g of f){let _=(2*g.x/(c.w-1)-1)*i,S=(2*g.y/(c.h-1)-1)*s;h&&(_+=(h.x-_)*o/h.h,S+=(h.z-S)*o/h.h),g.u=F(_,-i+o,i-o),g.v=F(S,-s+o,s-o)}for(let g=0;g<16;g++)for(let _=0;_<f.length;_++)for(let S=0;S<_;S++){let x=f[_],v=f[S],b=x.u-v.u,M=x.v-v.v,E=Math.hypot(b,M);if(!E||E>=2*o+1e-4)continue;let y=(2*o+1e-4-E)/(2*E);x.u=F(x.u+b*y,-i+o,i-o),x.v=F(x.v+M*y,-s+o,s-o),v.u=F(v.u-b*y,-i+o,i-o),v.v=F(v.v-M*y,-s+o,s-o)}let d=(g,_,S)=>{for(let x=0;x<=48;x++){let v=o*Math.sqrt(x)*.102,b=F(_+Math.cos(2.4*x)*v,-i+o,i-o),M=F(S+Math.sin(2.4*x)*v,-s+o,s-o);if(!Ee(r,u,g,b,M))return u[g]=[b,M],!0}return!1},p=0;for(let g of f)d(g.id,g.u,g.v)&&p++;let m=!!u[0];if(p<=+m)throw Error("未找到目标球，请调整四角或换清晰全台图");if(!m)for(let g=0;g<100&&!u[0];g++)d(0,(-.79+g%10*.14)*i,(-.72+Math.floor(g/10)*.15)*s);return{points:u,hasCue:m,count:p,skipped:l.length-p,camera:h}}function ar(r,t){let e=r.naturalWidth||r.width,n=r.naturalHeight||r.height;if(!e||!n||Math.min(e,n)<96)throw Error("请选更清晰的全台照片");let i=Math.min(1,1440/Math.max(e,n)),s=Math.round(i*e),o=Math.round(i*n),a=t(s,o);a.width=s,a.height=o;let c=a.getContext("2d");c.drawImage(r,0,0,s,o);let h=c.getImageData(0,0,s,o).data;return{width:s,height:o,data:h,canvas:a}}var Pn=class{constructor(t,e){this.image=e;let{width:n,height:i}=e,s=sr(e);this.corners=s||[[.1*n,.1*i],[.9*n,.1*i],[.9*n,.9*i],[.1*n,.9*i]],this.game=t,s?this.scan():(this.message="未定位台面，请先拖动四角校准",this.result=null)}get wide(){var t;return(t=this.orientation)!=null?t:Ui(this.corners)}scan(){try{this.result=or(this.game,this.image,this.corners,this.wide);let t=this.result;this.message="识别 "+t.count+" 颗"+(t.hasCue?" · 请核对球色和位置":" · 未识别白球，请补放")+(t.skipped?" · 待核对 "+t.skipped+" 处":"")}catch(t){this.result=null,this.message=t.message||"识别失败，请换一张全台图"}}move(t,e,n){let{left:i,top:s,scale:o,image:{width:a,height:c}}=this;this.corners[t]=[F((e-i)/o,0,a-1),F((n-s)/o,0,c-1)],this.result=null,this.message="对准台呢内沿，松开重新识别"}draw(t,e,n,i,s,o,a,c){let{width:h,height:l,canvas:u}=this.image,f=n-s-112;this.scale=Math.min((e-48)/h,(f-i-97)/l);let d=h*this.scale,p=l*this.scale;this.left=(e-d)/2,this.top=(f+i+72-p)/2;let m=([x,v])=>[this.left+x*this.scale,this.top+v*this.scale];a((e>n?e-20:Math.min(e-16,268))-104,i+1,104,33,this.wide?"长边 横向":"长边 纵向",()=>{this.orientation=!this.wide,this.scan()}),o("拖动四角对准台呢内沿，方向不对可切换长边",e/2,i+55,14,"#a5c9be"),t.drawImage(u,this.left,this.top,d,p);let g=this.corners.map(m);t.beginPath(),t.moveTo(...g[0]);for(let x of g.slice(1))t.lineTo(...x);if(t.closePath(),t.lineWidth=2,t.strokeStyle="#6cffce",t.stroke(),this.result){let{L:x,W:v}=this.game.bed,[b,M,E,y]=g,w=Di(this.wide?g:[M,E,y,b]);this.result.points.forEach((C,T)=>{if(!C||!T&&!this.result.hasCue)return;let[R,I]=C,L=this.result.camera,P=this.game.bed.r;L&&(R+=(R-L.x)*P/(L.h-P),I+=(I-L.z)*P/(L.h-P));let[z,U]=w(.5+R/(2*x),.5+I/(2*v));t.strokeStyle=T?"#ffd274":"#fff",t.lineWidth=1.5,t.beginPath(),t.arc(z,U,Math.max(6,Math.max(d,p)*.013),0,Math.PI*2),t.stroke()})}g.forEach(([x,v],b)=>{t.fillStyle="#103e32",t.strokeStyle="#7effdc",t.lineWidth=2,t.beginPath(),t.arc(x,v,11,0,Math.PI*2),t.fill(),t.stroke(),o(b+1,x,v+1,12,"#fff"),c.buttons.push({x:x-23,y:v-23,w:46,h:46,corner:b})});let _=n-s;o(this.message,e/2,_-93,14,this.result?"#71edc4":"#ffbb8a"),o("仅本机识别 · 确认后可继续拖动修正",e/2,_-69,13,"#a3c6be");let S=(e-46)/3;a(16,_-52,S,42,"取消",()=>{c.photo=null,c.message=""}),a(23+S,_-52,S,42,"换图",()=>c.importPhoto()),a(30+2*S,_-52,S,42,this.result?"应用球形":"重新识别",()=>{if(!this.result){this.scan();return}c.replace(this.result.points),c.photo=null,c.imported=!0,c.message=this.result.hasCue?"已摆球 · 点球盘再点台上球可更正球号":"白球为暂放位置，请移动到正确位置"},!!this.result)}};function lr(r,t){return r.pickLayoutPhoto?r.pickLayoutPhoto():new Promise((e,n)=>{let i=a=>/cancel/i.test((a==null?void 0:a.errMsg)||"")?e(null):n(Error("无法读取图片，请检查相册权限"));function s(a){var l,u,f,d,p;let c=((u=(l=a.tempFiles)==null?void 0:l[0])==null?void 0:u.tempFilePath)||((f=a.tempFilePaths)==null?void 0:f[0]);if(!c){i();return}let h=((d=t==null?void 0:t.createImage)==null?void 0:d.call(t))||((p=r.createImage)==null?void 0:p.call(r));if(!h){i();return}h.onerror=i,h.onload=()=>{try{e(ar(h,(m,g)=>{var _;return((_=r.createCanvas)==null?void 0:_.call(r))||r.createOffscreenCanvas({type:"2d",width:m,height:g})}))}catch(m){n(Error("读取失败，请改用清晰的 JPG 或 PNG"))}},h.src=c}let o={count:1,sourceType:["album"],sizeType:["original"],success:s,fail:i};if(r.chooseMedia){let a=c=>{r.chooseImage&&/unsupported|not support|not implement|未支持|不支持/i.test((c==null?void 0:c.errMsg)||(c==null?void 0:c.message)||"")?r.chooseImage(o):i(c)};try{r.chooseMedia({...o,mediaType:["image"],fail:a})}catch(c){a(c)}}else r.chooseImage?r.chooseImage(o):n(Error("当前环境不支持选图，可手动摆球"))})}var Ot=[{name:"白蜡木",tip:.0049,shaft:"#d2a166",ferrule:"#b8904f",butt:"#271612",ring:"#d29c4e",label:"铜箍 · 9.8 mm"},{name:"枫木",tip:.00625,shaft:"#f1d396",ferrule:"#ede6cf",butt:"#7d2c1d",ring:"#eed4a1",label:"白箍 · 12.5 mm"},{name:"碳纤维",tip:.0059,shaft:"#38414a",ferrule:"#20242c",butt:"#11171a",ring:"#73c3ce",label:"黑箍 · 11.8 mm"}];function Wt(r){return Number.isInteger(r)&&Ot[r]?r:0}function Uo(r,t,e,n){let i=Math.min(1,Math.hypot(e,n)),s=Math.max(0,i-(.39+.61*r)),o=F(s*(1.22+t*.004),0,.9),a=1-o*.88,c=-e*o*(.075+.109*o);return{power:Math.max(1,Math.round(t*(1-o*.34))),x:e*a,y:n*a,slip:o,deflection:c,miscue:o>.04,wear:.041+.036*t/100+.124*i**2}}var Ln=class{constructor(t,e=!1){this.automatic=e===!0,this.levels=Ot.map((n,i)=>Number.isFinite(t==null?void 0:t[i])?F(t[i],0,1):.74),this.job=null}needsChalk(t){return this.automatic&&!this.job&&this.at(t)<.999}at(t){return this.levels[Wt(t)]}start(t,e){this.job||(this.job={id:Wt(t),start:e,progress:0})}advance(t){if(!this.job)return!1;let e=this.job;return e.progress=F((t-e.start)/1320,0,1),e.progress<1?!1:(this.levels[e.id]=1,this.job=null,!0)}apply(t,e,n,i){if(t.moving||t.cue.down)return;let s=this.at(e),o=Uo(s,n,i.x,i.y);return t.strike(o.power,o.x,o.y,o),this.levels[Wt(e)]=Math.max(0,s-o.wear),t.report.tip={level:s,slip:o.slip,miscue:o.miscue,deflection:o.deflection,aim:t.angle,requested:{power:n,x:i.x,y:i.y}},o}};/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var ls=0,cs=1,hs=2,us=3,fs=4,ds=5,ps=6,ms=7;var gs=300;var $i=1e3,$e=1001,Ki=1002;var Er=1006;var xs=1008;var Ar=1009;var Cr=1023;var Qe=2300,Hn=2301,kn=2302,ji=2400,Qi=2401,ts=2402;var _s="",Dt="srgb",es="srgb-linear",ns="linear",Vn="srgb";var Le=2e3,is=2001;var tn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,o=i.length;s<o;s++)i[s].call(this,t);t.target=null}}},St=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ni=Math.PI/180,ss=180/Math.PI;function vs(){let r=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(St[r&255]+St[r>>8&255]+St[r>>16&255]+St[r>>24&255]+"-"+St[t&255]+St[t>>8&255]+"-"+St[t>>16&15|64]+St[t>>24&255]+"-"+St[e&63|128]+St[e>>8&255]+"-"+St[e>>16&255]+St[e>>24&255]+St[n&255]+St[n>>8&255]+St[n>>16&255]+St[n>>24&255]).toLowerCase()}function rt(r,t,e){return Math.max(t,Math.min(e,r))}function No(r,t){return(r%t+t)%t}function Fi(r,t,e){return(1-e)*r+e*t}var ot=class r{constructor(t=0,e=0){r.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=rt(this.x,t.x,e.x),this.y=rt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=rt(this.x,t,e),this.y=rt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(rt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(rt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,o=this.y-t.y;return this.x=s*n-o*i+t.x,this.y=s*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},At=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,o,a){let c=n[i+0],h=n[i+1],l=n[i+2],u=n[i+3],f=s[o+0],d=s[o+1],p=s[o+2],m=s[o+3];if(a===0){t[e+0]=c,t[e+1]=h,t[e+2]=l,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=p,t[e+3]=m;return}if(u!==m||c!==f||h!==d||l!==p){let g=1-a,_=c*f+h*d+l*p+u*m,S=_>=0?1:-1,x=1-_*_;if(x>Number.EPSILON){let b=Math.sqrt(x),M=Math.atan2(b,_*S);g=Math.sin(g*M)/b,a=Math.sin(a*M)/b}let v=a*S;if(c=c*g+f*v,h=h*g+d*v,l=l*g+p*v,u=u*g+m*v,g===1-a){let b=1/Math.sqrt(c*c+h*h+l*l+u*u);c*=b,h*=b,l*=b,u*=b}}t[e]=c,t[e+1]=h,t[e+2]=l,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,o){let a=n[i],c=n[i+1],h=n[i+2],l=n[i+3],u=s[o],f=s[o+1],d=s[o+2],p=s[o+3];return t[e]=a*p+l*u+c*d-h*f,t[e+1]=c*p+l*f+h*u-a*d,t[e+2]=h*p+l*d+a*f-c*u,t[e+3]=l*p-a*u-c*f-h*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,o=t._order,a=Math.cos,c=Math.sin,h=a(n/2),l=a(i/2),u=a(s/2),f=c(n/2),d=c(i/2),p=c(s/2);switch(o){case"XYZ":this._x=f*l*u+h*d*p,this._y=h*d*u-f*l*p,this._z=h*l*p+f*d*u,this._w=h*l*u-f*d*p;break;case"YXZ":this._x=f*l*u+h*d*p,this._y=h*d*u-f*l*p,this._z=h*l*p-f*d*u,this._w=h*l*u+f*d*p;break;case"ZXY":this._x=f*l*u-h*d*p,this._y=h*d*u+f*l*p,this._z=h*l*p+f*d*u,this._w=h*l*u-f*d*p;break;case"ZYX":this._x=f*l*u-h*d*p,this._y=h*d*u+f*l*p,this._z=h*l*p-f*d*u,this._w=h*l*u+f*d*p;break;case"YZX":this._x=f*l*u+h*d*p,this._y=h*d*u+f*l*p,this._z=h*l*p-f*d*u,this._w=h*l*u-f*d*p;break;case"XZY":this._x=f*l*u-h*d*p,this._y=h*d*u-f*l*p,this._z=h*l*p+f*d*u,this._w=h*l*u+f*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],o=e[1],a=e[5],c=e[9],h=e[2],l=e[6],u=e[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(l-c)*d,this._y=(s-h)*d,this._z=(o-i)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(l-c)/d,this._x=.25*d,this._y=(i+o)/d,this._z=(s+h)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(s-h)/d,this._x=(i+o)/d,this._y=.25*d,this._z=(c+l)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-i)/d,this._x=(s+h)/d,this._y=(c+l)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(rt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,o=t._w,a=e._x,c=e._y,h=e._z,l=e._w;return this._x=n*l+o*a+i*h-s*c,this._y=i*l+o*c+s*a-n*h,this._z=s*l+o*h+n*c-i*a,this._w=o*l-n*a-i*c-s*h,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,s=this._z,o=this._w,a=o*t._w+n*t._x+i*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=i,this._z=s,this;let c=1-a*a;if(c<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*s+e*this._z,this.normalize(),this}let h=Math.sqrt(c),l=Math.atan2(h,a),u=Math.sin((1-e)*l)/h,f=Math.sin(e*l)/h;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class r{constructor(t=0,e=0,n=0){r.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(cr.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(cr.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,o=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*o,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*o,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,o=t.y,a=t.z,c=t.w,h=2*(o*i-a*n),l=2*(a*e-s*i),u=2*(s*n-o*e);return this.x=e+c*h+o*u-a*l,this.y=n+c*l+a*h-s*u,this.z=i+c*u+s*l-o*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=rt(this.x,t.x,e.x),this.y=rt(this.y,t.y,e.y),this.z=rt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=rt(this.x,t,e),this.y=rt(this.y,t,e),this.z=rt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(rt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,o=e.x,a=e.y,c=e.z;return this.x=i*c-s*a,this.y=s*o-n*c,this.z=n*a-i*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return zi.copy(this).projectOnVector(t),this.sub(zi)}reflect(t){return this.sub(zi.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(rt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},zi=new V,cr=new At,nt=class r{constructor(t,e,n,i,s,o,a,c,h){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,a,c,h)}set(t,e,n,i,s,o,a,c,h){let l=this.elements;return l[0]=t,l[1]=i,l[2]=a,l[3]=e,l[4]=s,l[5]=c,l[6]=n,l[7]=o,l[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,o=n[0],a=n[3],c=n[6],h=n[1],l=n[4],u=n[7],f=n[2],d=n[5],p=n[8],m=i[0],g=i[3],_=i[6],S=i[1],x=i[4],v=i[7],b=i[2],M=i[5],E=i[8];return s[0]=o*m+a*S+c*b,s[3]=o*g+a*x+c*M,s[6]=o*_+a*v+c*E,s[1]=h*m+l*S+u*b,s[4]=h*g+l*x+u*M,s[7]=h*_+l*v+u*E,s[2]=f*m+d*S+p*b,s[5]=f*g+d*x+p*M,s[8]=f*_+d*v+p*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],c=t[6],h=t[7],l=t[8];return e*o*l-e*a*h-n*s*l+n*a*c+i*s*h-i*o*c}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],c=t[6],h=t[7],l=t[8],u=l*o-a*h,f=a*c-l*s,d=h*s-o*c,p=e*u+n*f+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return t[0]=u*m,t[1]=(i*h-l*n)*m,t[2]=(a*n-i*o)*m,t[3]=f*m,t[4]=(l*e-i*c)*m,t[5]=(i*s-a*e)*m,t[6]=d*m,t[7]=(n*c-h*e)*m,t[8]=(o*e-n*s)*m,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,o,a){let c=Math.cos(s),h=Math.sin(s);return this.set(n*c,n*h,-n*(c*o+h*a)+o+t,-i*h,i*c,-i*(-h*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Oi.makeScale(t,e)),this}rotate(t){return this.premultiply(Oi.makeRotation(-t)),this}translate(t,e){return this.premultiply(Oi.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Oi=new nt;function Gn(r){return Gn("http://www.w3.org/1999/xhtml",r)}var hr={};function rs(r){r in hr||(hr[r]=!0,console.warn(r))}var ur=new nt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),fr=new nt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Fo(){let r={enabled:!0,workingColorSpace:es,spaces:{},convert:function(i,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===Vn&&(i.r=Qt(i.r),i.g=Qt(i.g),i.b=Qt(i.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Vn&&(i.r=De(i.r),i.g=De(i.g),i.b=De(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===_s?ns:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,o){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return rs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),r.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return rs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),r.colorSpaceToWorking(i,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[es]:{primaries:t,whitePoint:n,transfer:ns,toXYZ:ur,fromXYZ:fr,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Dt},outputColorSpaceConfig:{drawingBufferColorSpace:Dt}},[Dt]:{primaries:t,whitePoint:n,transfer:Vn,toXYZ:ur,fromXYZ:fr,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Dt}}}),r}var Lt=Fo();function Qt(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function De(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var Ce,Wn=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement=="undefined")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ce===void 0&&(Ce=Gn("canvas")),Ce.width=t.width,Ce.height=t.height;let i=Ce.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Ce}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement!="undefined"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&t instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&t instanceof ImageBitmap){let e=Gn("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let o=0;o<s.length;o++)s[o]=Qt(s[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Qt(e[n]/255)*255):e[n]=Qt(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},zo=0,Xn=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:zo++}),this.uuid=vs(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement!="undefined"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?s.push(Bi(i[o].image)):s.push(Bi(i[o]))}else s=Bi(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function Bi(r){return typeof HTMLImageElement!="undefined"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&r instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&r instanceof ImageBitmap?Wn.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Oo=0,ki=new V,Ue=class r extends tn{constructor(t=r.DEFAULT_IMAGE,e=r.DEFAULT_MAPPING,n=$e,i=$e,s=Er,o=xs,a=Cr,c=Ar,h=r.DEFAULT_ANISOTROPY,l=_s){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Oo++}),this.uuid=vs(),this.name="",this.source=new Xn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=o,this.anisotropy=h,this.format=a,this.internalFormat=null,this.type=c,this.offset=new ot(0,0),this.repeat=new ot(1,1),this.center=new ot(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new nt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=l,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(ki).x}get height(){return this.source.getSize(ki).y}get depth(){return this.source.getSize(ki).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==gs)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case $i:t.x=t.x-Math.floor(t.x);break;case $e:t.x=t.x<0?0:1;break;case Ki:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case $i:t.y=t.y-Math.floor(t.y);break;case $e:t.y=t.y<0?0:1;break;case Ki:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ue.DEFAULT_IMAGE=null;Ue.DEFAULT_MAPPING=gs;Ue.DEFAULT_ANISOTROPY=1;var Ne=class r{constructor(t=0,e=0,n=0,i=1){r.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*s,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*s,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*s,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,c=t.elements,h=c[0],l=c[4],u=c[8],f=c[1],d=c[5],p=c[9],m=c[2],g=c[6],_=c[10];if(Math.abs(l-f)<.01&&Math.abs(u-m)<.01&&Math.abs(p-g)<.01){if(Math.abs(l+f)<.1&&Math.abs(u+m)<.1&&Math.abs(p+g)<.1&&Math.abs(h+d+_-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(h+1)/2,v=(d+1)/2,b=(_+1)/2,M=(l+f)/4,E=(u+m)/4,y=(p+g)/4;return x>v&&x>b?x<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(x),i=M/n,s=E/n):v>b?v<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(v),n=M/i,s=y/i):b<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(b),n=E/s,i=y/s),this.set(n,i,s,e),this}let S=Math.sqrt((g-p)*(g-p)+(u-m)*(u-m)+(f-l)*(f-l));return Math.abs(S)<.001&&(S=1),this.x=(g-p)/S,this.y=(u-m)/S,this.z=(f-l)/S,this.w=Math.acos((h+d+_-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=rt(this.x,t.x,e.x),this.y=rt(this.y,t.y,e.y),this.z=rt(this.z,t.z,e.z),this.w=rt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=rt(this.x,t,e),this.y=rt(this.y,t,e),this.z=rt(this.z,t,e),this.w=rt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(rt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var Kt=new V,Vi=new V,Dn=new V,ae=new V,Hi=new V,Un=new V,Gi=new V,qn=class{constructor(t=new V,e=new V(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Kt)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Kt.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Kt.copy(this.origin).addScaledVector(this.direction,e),Kt.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Vi.copy(t).add(e).multiplyScalar(.5),Dn.copy(e).sub(t).normalize(),ae.copy(this.origin).sub(Vi);let s=t.distanceTo(e)*.5,o=-this.direction.dot(Dn),a=ae.dot(this.direction),c=-ae.dot(Dn),h=ae.lengthSq(),l=Math.abs(1-o*o),u,f,d,p;if(l>0)if(u=o*c-a,f=o*a-c,p=s*l,u>=0)if(f>=-p)if(f<=p){let m=1/l;u*=m,f*=m,d=u*(u+o*f+2*a)+f*(o*u+f+2*c)+h}else f=s,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+h;else f=-s,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+h;else f<=-p?(u=Math.max(0,-(-o*s+a)),f=u>0?-s:Math.min(Math.max(-s,-c),s),d=-u*u+f*(f+2*c)+h):f<=p?(u=0,f=Math.min(Math.max(-s,-c),s),d=f*(f+2*c)+h):(u=Math.max(0,-(o*s+a)),f=u>0?s:Math.min(Math.max(-s,-c),s),d=-u*u+f*(f+2*c)+h);else f=o>0?-s:s,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Vi).addScaledVector(Dn,f),d}intersectSphere(t,e){Kt.subVectors(t.center,this.origin);let n=Kt.dot(this.direction),i=Kt.dot(Kt)-n*n,s=t.radius*t.radius;if(i>s)return null;let o=Math.sqrt(s-i),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,o,a,c,h=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,f=this.origin;return h>=0?(n=(t.min.x-f.x)*h,i=(t.max.x-f.x)*h):(n=(t.max.x-f.x)*h,i=(t.min.x-f.x)*h),l>=0?(s=(t.min.y-f.y)*l,o=(t.max.y-f.y)*l):(s=(t.max.y-f.y)*l,o=(t.min.y-f.y)*l),n>o||s>i||((s>n||isNaN(n))&&(n=s),(o<i||isNaN(i))&&(i=o),u>=0?(a=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Kt)!==null}intersectTriangle(t,e,n,i,s){Hi.subVectors(e,t),Un.subVectors(n,t),Gi.crossVectors(Hi,Un);let o=this.direction.dot(Gi),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ae.subVectors(this.origin,t);let c=a*this.direction.dot(Un.crossVectors(ae,Un));if(c<0)return null;let h=a*this.direction.dot(Hi.cross(ae));if(h<0||c+h>o)return null;let l=-a*ae.dot(Gi);return l<0?null:this.at(l/o,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},vt=class r{constructor(t,e,n,i,s,o,a,c,h,l,u,f,d,p,m,g){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,a,c,h,l,u,f,d,p,m,g)}set(t,e,n,i,s,o,a,c,h,l,u,f,d,p,m,g){let _=this.elements;return _[0]=t,_[4]=e,_[8]=n,_[12]=i,_[1]=s,_[5]=o,_[9]=a,_[13]=c,_[2]=h,_[6]=l,_[10]=u,_[14]=f,_[3]=d,_[7]=p,_[11]=m,_[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/Re.setFromMatrixColumn(t,0).length(),s=1/Re.setFromMatrixColumn(t,1).length(),o=1/Re.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),h=Math.sin(i),l=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let f=o*l,d=o*u,p=a*l,m=a*u;e[0]=c*l,e[4]=-c*u,e[8]=h,e[1]=d+p*h,e[5]=f-m*h,e[9]=-a*c,e[2]=m-f*h,e[6]=p+d*h,e[10]=o*c}else if(t.order==="YXZ"){let f=c*l,d=c*u,p=h*l,m=h*u;e[0]=f+m*a,e[4]=p*a-d,e[8]=o*h,e[1]=o*u,e[5]=o*l,e[9]=-a,e[2]=d*a-p,e[6]=m+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*l,d=c*u,p=h*l,m=h*u;e[0]=f-m*a,e[4]=-o*u,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*l,e[9]=m-f*a,e[2]=-o*h,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*l,d=o*u,p=a*l,m=a*u;e[0]=c*l,e[4]=p*h-d,e[8]=f*h+m,e[1]=c*u,e[5]=m*h+f,e[9]=d*h-p,e[2]=-h,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*h,p=a*c,m=a*h;e[0]=c*l,e[4]=m-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*l,e[9]=-a*l,e[2]=-h*l,e[6]=d*u+p,e[10]=f-m*u}else if(t.order==="XZY"){let f=o*c,d=o*h,p=a*c,m=a*h;e[0]=c*l,e[4]=-u,e[8]=h*l,e[1]=f*u+m,e[5]=o*l,e[9]=d*u-p,e[2]=p*u-d,e[6]=a*l,e[10]=m*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Bo,t,ko)}lookAt(t,e,n){let i=this.elements;return Rt.subVectors(t,e),Rt.lengthSq()===0&&(Rt.z=1),Rt.normalize(),le.crossVectors(n,Rt),le.lengthSq()===0&&(Math.abs(n.z)===1?Rt.x+=1e-4:Rt.z+=1e-4,Rt.normalize(),le.crossVectors(n,Rt)),le.normalize(),Nn.crossVectors(Rt,le),i[0]=le.x,i[4]=Nn.x,i[8]=Rt.x,i[1]=le.y,i[5]=Nn.y,i[9]=Rt.y,i[2]=le.z,i[6]=Nn.z,i[10]=Rt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,o=n[0],a=n[4],c=n[8],h=n[12],l=n[1],u=n[5],f=n[9],d=n[13],p=n[2],m=n[6],g=n[10],_=n[14],S=n[3],x=n[7],v=n[11],b=n[15],M=i[0],E=i[4],y=i[8],w=i[12],C=i[1],T=i[5],R=i[9],I=i[13],L=i[2],P=i[6],z=i[10],U=i[14],O=i[3],H=i[7],k=i[11],q=i[15];return s[0]=o*M+a*C+c*L+h*O,s[4]=o*E+a*T+c*P+h*H,s[8]=o*y+a*R+c*z+h*k,s[12]=o*w+a*I+c*U+h*q,s[1]=l*M+u*C+f*L+d*O,s[5]=l*E+u*T+f*P+d*H,s[9]=l*y+u*R+f*z+d*k,s[13]=l*w+u*I+f*U+d*q,s[2]=p*M+m*C+g*L+_*O,s[6]=p*E+m*T+g*P+_*H,s[10]=p*y+m*R+g*z+_*k,s[14]=p*w+m*I+g*U+_*q,s[3]=S*M+x*C+v*L+b*O,s[7]=S*E+x*T+v*P+b*H,s[11]=S*y+x*R+v*z+b*k,s[15]=S*w+x*I+v*U+b*q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],o=t[1],a=t[5],c=t[9],h=t[13],l=t[2],u=t[6],f=t[10],d=t[14],p=t[3],m=t[7],g=t[11],_=t[15];return p*(+s*c*u-i*h*u-s*a*f+n*h*f+i*a*d-n*c*d)+m*(+e*c*d-e*h*f+s*o*f-i*o*d+i*h*l-s*c*l)+g*(+e*h*u-e*a*d-s*o*u+n*o*d+s*a*l-n*h*l)+_*(-i*a*l-e*c*u+e*a*f+i*o*u-n*o*f+n*c*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],c=t[6],h=t[7],l=t[8],u=t[9],f=t[10],d=t[11],p=t[12],m=t[13],g=t[14],_=t[15],S=u*g*h-m*f*h+m*c*d-a*g*d-u*c*_+a*f*_,x=p*f*h-l*g*h-p*c*d+o*g*d+l*c*_-o*f*_,v=l*m*h-p*u*h+p*a*d-o*m*d-l*a*_+o*u*_,b=p*u*c-l*m*c-p*a*f+o*m*f+l*a*g-o*u*g,M=e*S+n*x+i*v+s*b;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/M;return t[0]=S*E,t[1]=(m*f*s-u*g*s-m*i*d+n*g*d+u*i*_-n*f*_)*E,t[2]=(a*g*s-m*c*s+m*i*h-n*g*h-a*i*_+n*c*_)*E,t[3]=(u*c*s-a*f*s-u*i*h+n*f*h+a*i*d-n*c*d)*E,t[4]=x*E,t[5]=(l*g*s-p*f*s+p*i*d-e*g*d-l*i*_+e*f*_)*E,t[6]=(p*c*s-o*g*s-p*i*h+e*g*h+o*i*_-e*c*_)*E,t[7]=(o*f*s-l*c*s+l*i*h-e*f*h-o*i*d+e*c*d)*E,t[8]=v*E,t[9]=(p*u*s-l*m*s-p*n*d+e*m*d+l*n*_-e*u*_)*E,t[10]=(o*m*s-p*a*s+p*n*h-e*m*h-o*n*_+e*a*_)*E,t[11]=(l*a*s-o*u*s-l*n*h+e*u*h+o*n*d-e*a*d)*E,t[12]=b*E,t[13]=(l*m*i-p*u*i+p*n*f-e*m*f-l*n*g+e*u*g)*E,t[14]=(p*a*i-o*m*i-p*n*c+e*m*c+o*n*g-e*a*g)*E,t[15]=(o*u*i-l*a*i+l*n*c-e*u*c-o*n*f+e*a*f)*E,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,o=t.x,a=t.y,c=t.z,h=s*o,l=s*a;return this.set(h*o+n,h*a-i*c,h*c+i*a,0,h*a+i*c,l*a+n,l*c-i*o,0,h*c-i*a,l*c+i*o,s*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,o){return this.set(1,n,s,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,o=e._y,a=e._z,c=e._w,h=s+s,l=o+o,u=a+a,f=s*h,d=s*l,p=s*u,m=o*l,g=o*u,_=a*u,S=c*h,x=c*l,v=c*u,b=n.x,M=n.y,E=n.z;return i[0]=(1-(m+_))*b,i[1]=(d+v)*b,i[2]=(p-x)*b,i[3]=0,i[4]=(d-v)*M,i[5]=(1-(f+_))*M,i[6]=(g+S)*M,i[7]=0,i[8]=(p+x)*E,i[9]=(g-S)*E,i[10]=(1-(f+m))*E,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,s=Re.set(i[0],i[1],i[2]).length(),o=Re.set(i[4],i[5],i[6]).length(),a=Re.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),t.x=i[12],t.y=i[13],t.z=i[14],Bt.copy(this);let h=1/s,l=1/o,u=1/a;return Bt.elements[0]*=h,Bt.elements[1]*=h,Bt.elements[2]*=h,Bt.elements[4]*=l,Bt.elements[5]*=l,Bt.elements[6]*=l,Bt.elements[8]*=u,Bt.elements[9]*=u,Bt.elements[10]*=u,e.setFromRotationMatrix(Bt),n.x=s,n.y=o,n.z=a,this}makePerspective(t,e,n,i,s,o,a=Le,c=!1){let h=this.elements,l=2*s/(e-t),u=2*s/(n-i),f=(e+t)/(e-t),d=(n+i)/(n-i),p,m;if(c)p=s/(o-s),m=o*s/(o-s);else if(a===Le)p=-(o+s)/(o-s),m=-2*o*s/(o-s);else if(a===is)p=-o/(o-s),m=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return h[0]=l,h[4]=0,h[8]=f,h[12]=0,h[1]=0,h[5]=u,h[9]=d,h[13]=0,h[2]=0,h[6]=0,h[10]=p,h[14]=m,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(t,e,n,i,s,o,a=Le,c=!1){let h=this.elements,l=2/(e-t),u=2/(n-i),f=-(e+t)/(e-t),d=-(n+i)/(n-i),p,m;if(c)p=1/(o-s),m=o/(o-s);else if(a===Le)p=-2/(o-s),m=-(o+s)/(o-s);else if(a===is)p=-1/(o-s),m=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return h[0]=l,h[4]=0,h[8]=0,h[12]=f,h[1]=0,h[5]=u,h[9]=0,h[13]=d,h[2]=0,h[6]=0,h[10]=p,h[14]=m,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Re=new V,Bt=new vt,Bo=new V(0,0,0),ko=new V(1,1,1),le=new V,Nn=new V,Rt=new V,dr=new vt,pr=new At,en=class r{constructor(t=0,e=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],o=i[4],a=i[8],c=i[1],h=i[5],l=i[9],u=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(rt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-l,d),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(f,h),this._z=0);break;case"YXZ":this._x=Math.asin(-rt(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(rt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,h)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-rt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,h));break;case"YZX":this._z=Math.asin(rt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-l,h),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-rt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,h),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-l,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return dr.makeRotationFromQuaternion(t),this.setFromRotationMatrix(dr,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return pr.setFromEuler(this),this.setFromQuaternion(pr,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};en.DEFAULT_ORDER="XYZ";var nn=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Vo=0,mr=new V,Ie=new At,jt=new vt,Fn=new V,Je=new V,Ho=new V,Go=new At,gr=new V(1,0,0),xr=new V(0,1,0),_r=new V(0,0,1),vr={type:"added"},Wo={type:"removed"},Pe={type:"childadded",child:null},Wi={type:"childremoved",child:null},_e=class r extends tn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Vo++}),this.uuid=vs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let t=new V,e=new en,n=new At,i=new V(1,1,1);function s(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new vt},normalMatrix:{value:new nt}}),this.matrix=new vt,this.matrixWorld=new vt,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new nn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ie.setFromAxisAngle(t,e),this.quaternion.multiply(Ie),this}rotateOnWorldAxis(t,e){return Ie.setFromAxisAngle(t,e),this.quaternion.premultiply(Ie),this}rotateX(t){return this.rotateOnAxis(gr,t)}rotateY(t){return this.rotateOnAxis(xr,t)}rotateZ(t){return this.rotateOnAxis(_r,t)}translateOnAxis(t,e){return mr.copy(t).applyQuaternion(this.quaternion),this.position.add(mr.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(gr,t)}translateY(t){return this.translateOnAxis(xr,t)}translateZ(t){return this.translateOnAxis(_r,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(jt.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Fn.copy(t):Fn.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Je.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?jt.lookAt(Je,Fn,this.up):jt.lookAt(Fn,Je,this.up),this.quaternion.setFromRotationMatrix(jt),i&&(jt.extractRotation(i.matrixWorld),Ie.setFromRotationMatrix(jt),this.quaternion.premultiply(Ie.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(vr),Pe.child=t,this.dispatchEvent(Pe),Pe.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Wo),Wi.child=t,this.dispatchEvent(Wi),Wi.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),jt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),jt.multiply(t.parent.matrixWorld)),t.applyMatrix4(jt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(vr),Pe.child=t,this.dispatchEvent(Pe),Pe.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Je,t,Ho),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Je,Go,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let h=0,l=c.length;h<l;h++){let u=c[h];s(t.shapes,u)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,h=this.material.length;c<h;c++)a.push(s(t.materials,this.material[c]));i.material=a}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];i.animations.push(s(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),h=o(t.textures),l=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),h.length>0&&(n.textures=h),l.length>0&&(n.images=l),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function o(a){let c=[];for(let h in a){let l=a[h];delete l.metadata,c.push(l)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};_e.DEFAULT_UP=new V(0,1,0);_e.DEFAULT_MATRIX_AUTO_UPDATE=!0;_e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Rr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ce={h:0,s:0,l:0},zn={h:0,s:0,l:0};function Xi(r,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?r+(t-r)*6*e:e<1/2?t:e<2/3?r+(t-r)*6*(2/3-e):r}var mt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Dt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Lt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=Lt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Lt.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=Lt.workingColorSpace){if(t=No(t,1),e=rt(e,0,1),n=rt(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,o=2*n-s;this.r=Xi(o,s,t+1/3),this.g=Xi(o,s,t),this.b=Xi(o,s,t-1/3)}return Lt.colorSpaceToWorking(this,i),this}setStyle(t,e=Dt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Dt){let n=Rr[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Qt(t.r),this.g=Qt(t.g),this.b=Qt(t.b),this}copyLinearToSRGB(t){return this.r=De(t.r),this.g=De(t.g),this.b=De(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Dt){return Lt.workingToColorSpace(wt.copy(this),t),Math.round(rt(wt.r*255,0,255))*65536+Math.round(rt(wt.g*255,0,255))*256+Math.round(rt(wt.b*255,0,255))}getHexString(t=Dt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Lt.workingColorSpace){Lt.workingToColorSpace(wt.copy(this),e);let n=wt.r,i=wt.g,s=wt.b,o=Math.max(n,i,s),a=Math.min(n,i,s),c,h,l=(a+o)/2;if(a===o)c=0,h=0;else{let u=o-a;switch(h=l<=.5?u/(o+a):u/(2-o-a),o){case n:c=(i-s)/u+(i<s?6:0);break;case i:c=(s-n)/u+2;break;case s:c=(n-i)/u+4;break}c/=6}return t.h=c,t.s=h,t.l=l,t}getRGB(t,e=Lt.workingColorSpace){return Lt.workingToColorSpace(wt.copy(this),e),t.r=wt.r,t.g=wt.g,t.b=wt.b,t}getStyle(t=Dt){Lt.workingToColorSpace(wt.copy(this),t);let e=wt.r,n=wt.g,i=wt.b;return t!==Dt?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ce),this.setHSL(ce.h+t,ce.s+e,ce.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ce),t.getHSL(zn);let n=Fi(ce.h,zn.h,e),i=Fi(ce.s,zn.s,e),s=Fi(ce.l,zn.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},wt=new mt;mt.NAMES=Rr;function Ir(r){let t={};for(let e in r){t[e]={};for(let n in r[e]){let i=r[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Tt(r){let t={};for(let e=0;e<r.length;e++){let n=Ir(r[e]);for(let i in n)t[i]=n[i]}return t}var Yn=class extends _e{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vt,this.projectionMatrix=new vt,this.projectionMatrixInverse=new vt,this.coordinateSystem=Le,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},he=new V,yr=new ot,Mr=new ot,sn=class extends Yn{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ss*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ni*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ss*2*Math.atan(Math.tan(Ni*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){he.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(he.x,he.y).multiplyScalar(-t/he.z),he.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(he.x,he.y).multiplyScalar(-t/he.z)}getViewSize(t,e){return this.getViewBounds(t,yr,Mr),e.subVectors(Mr,yr)}setViewOffset(t,e,n,i,s,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ni*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,h=o.fullHeight;s+=o.offsetX*i/c,e-=o.offsetY*n/h,i*=o.width/c,n*=o.height/h}let a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var qi=new V,Xo=new V,qo=new nt,rn=class{constructor(t=new V(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=qi.subVectors(n,e).cross(Xo.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(qi),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let s=-(t.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||qo.getNormalMatrix(t),i=this.coplanarPoint(qi).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}};var It=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),s=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),s+=n.distanceTo(i),e.push(s),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,s=n.length,o;e?o=e:o=t*n[s-1];let a=0,c=s-1,h;for(;a<=c;)if(i=Math.floor(a+(c-a)/2),h=n[i]-o,h<0)a=i+1;else if(h>0)c=i-1;else{c=i;break}if(i=c,n[i]===o)return i/(s-1);let l=n[i],f=n[i+1]-l,d=(o-l)/f;return(i+d)/(s-1)}getTangent(t,e){let i=t-1e-4,s=t+1e-4;i<0&&(i=0),s>1&&(s=1);let o=this.getPoint(i),a=this.getPoint(s),c=e||(o.isVector2?new ot:new V);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new V,i=[],s=[],o=[],a=new V,c=new vt;for(let d=0;d<=t;d++){let p=d/t;i[d]=this.getTangentAt(p,new V)}s[0]=new V,o[0]=new V;let h=Number.MAX_VALUE,l=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);l<=h&&(h=l,n.set(1,0,0)),u<=h&&(h=u,n.set(0,1,0)),f<=h&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],a),o[0].crossVectors(i[0],s[0]);for(let d=1;d<=t;d++){if(s[d]=s[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(i[d-1],i[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(rt(i[d-1].dot(i[d]),-1,1));s[d].applyMatrix4(c.makeRotationAxis(a,p))}o[d].crossVectors(i[d],s[d])}if(e===!0){let d=Math.acos(rt(s[0].dot(s[t]),-1,1));d/=t,i[0].dot(a.crossVectors(s[0],s[t]))>0&&(d=-d);for(let p=1;p<=t;p++)s[p].applyMatrix4(c.makeRotationAxis(i[p],d*p)),o[p].crossVectors(i[p],s[p])}return{tangents:i,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Fe=class extends It{constructor(t=0,e=0,n=1,i=1,s=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new ot){let n=e,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(o?s=0:s=i),this.aClockwise===!0&&!o&&(s===i?s=-i:s=s-i);let a=this.aStartAngle+t*s,c=this.aX+this.xRadius*Math.cos(a),h=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let l=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,d=h-this.aY;c=f*l-d*u+this.aX,h=f*u+d*l+this.aY}return n.set(c,h)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Zn=class extends Fe{constructor(t,e,n,i,s,o){super(t,e,n,n,i,s,o),this.isArcCurve=!0,this.type="ArcCurve"}};function ys(){let r=0,t=0,e=0,n=0;function i(s,o,a,c){r=s,t=a,e=-3*s+3*o-2*a-c,n=2*s-2*o+a+c}return{initCatmullRom:function(s,o,a,c,h){i(o,a,h*(a-s),h*(c-o))},initNonuniformCatmullRom:function(s,o,a,c,h,l,u){let f=(o-s)/h-(a-s)/(h+l)+(a-o)/l,d=(a-o)/l-(c-o)/(l+u)+(c-a)/u;f*=l,d*=l,i(o,a,f,d)},calc:function(s){let o=s*s,a=o*s;return r+t*s+e*o+n*a}}}var On=new V,Yi=new ys,Zi=new ys,Ji=new ys,Jn=class extends It{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new V){let n=e,i=this.points,s=i.length,o=(s-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:c===0&&a===s-1&&(a=s-2,c=1);let h,l;this.closed||a>0?h=i[(a-1)%s]:(On.subVectors(i[0],i[1]).add(i[0]),h=On);let u=i[a%s],f=i[(a+1)%s];if(this.closed||a+2<s?l=i[(a+2)%s]:(On.subVectors(i[s-1],i[s-2]).add(i[s-1]),l=On),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(h.distanceToSquared(u),d),m=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(l),d);m<1e-4&&(m=1),p<1e-4&&(p=m),g<1e-4&&(g=m),Yi.initNonuniformCatmullRom(h.x,u.x,f.x,l.x,p,m,g),Zi.initNonuniformCatmullRom(h.y,u.y,f.y,l.y,p,m,g),Ji.initNonuniformCatmullRom(h.z,u.z,f.z,l.z,p,m,g)}else this.curveType==="catmullrom"&&(Yi.initCatmullRom(h.x,u.x,f.x,l.x,this.tension),Zi.initCatmullRom(h.y,u.y,f.y,l.y,this.tension),Ji.initCatmullRom(h.z,u.z,f.z,l.z,this.tension));return n.set(Yi.calc(c),Zi.calc(c),Ji.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new V().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function br(r,t,e,n,i){let s=(n-t)*.5,o=(i-e)*.5,a=r*r,c=r*a;return(2*e-2*n+s+o)*c+(-3*e+3*n-2*s-o)*a+s*r+e}function Yo(r,t){let e=1-r;return e*e*t}function Zo(r,t){return 2*(1-r)*r*t}function Jo(r,t){return r*r*t}function Ke(r,t,e,n){return Yo(r,t)+Zo(r,e)+Jo(r,n)}function $o(r,t){let e=1-r;return e*e*e*t}function Ko(r,t){let e=1-r;return 3*e*e*r*t}function jo(r,t){return 3*(1-r)*r*r*t}function Qo(r,t){return r*r*r*t}function je(r,t,e,n,i){return $o(r,t)+Ko(r,e)+jo(r,n)+Qo(r,i)}var on=class extends It{constructor(t=new ot,e=new ot,n=new ot,i=new ot){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ot){let n=e,i=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(je(t,i.x,s.x,o.x,a.x),je(t,i.y,s.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},$n=class extends It{constructor(t=new V,e=new V,n=new V,i=new V){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new V){let n=e,i=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(je(t,i.x,s.x,o.x,a.x),je(t,i.y,s.y,o.y,a.y),je(t,i.z,s.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},an=class extends It{constructor(t=new ot,e=new ot){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ot){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ot){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Kn=class extends It{constructor(t=new V,e=new V){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new V){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new V){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ln=class extends It{constructor(t=new ot,e=new ot,n=new ot){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ot){let n=e,i=this.v0,s=this.v1,o=this.v2;return n.set(Ke(t,i.x,s.x,o.x),Ke(t,i.y,s.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},jn=class extends It{constructor(t=new V,e=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new V){let n=e,i=this.v0,s=this.v1,o=this.v2;return n.set(Ke(t,i.x,s.x,o.x),Ke(t,i.y,s.y,o.y),Ke(t,i.z,s.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},cn=class extends It{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ot){let n=e,i=this.points,s=(i.length-1)*t,o=Math.floor(s),a=s-o,c=i[o===0?o:o-1],h=i[o],l=i[o>i.length-2?i.length-1:o+1],u=i[o>i.length-3?i.length-1:o+2];return n.set(br(a,c.x,h.x,l.x,u.x),br(a,c.y,h.y,l.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new ot().fromArray(i))}return this}},Sr=Object.freeze({__proto__:null,ArcCurve:Zn,CatmullRomCurve3:Jn,CubicBezierCurve:on,CubicBezierCurve3:$n,EllipseCurve:Fe,LineCurve:an,LineCurve3:Kn,QuadraticBezierCurve:ln,QuadraticBezierCurve3:jn,SplineCurve:cn}),Qn=class extends It{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Sr[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),s=0;for(;s<i.length;){if(i[s]>=n){let o=i[s]-n,a=this.curves[s],c=a.getLength(),h=c===0?0:1-o/c;return a.getPointAt(h,e)}s++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,s=this.curves;i<s.length;i++){let o=s[i],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let h=0;h<c.length;h++){let l=c[h];n&&n.equals(l)||(e.push(l),n=l)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new Sr[i.type]().fromJSON(i))}return this}},hn=class extends Qn{constructor(t){super(),this.type="Path",this.currentPoint=new ot,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new an(this.currentPoint.clone(),new ot(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let s=new ln(this.currentPoint.clone(),new ot(t,e),new ot(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,s,o){let a=new on(this.currentPoint.clone(),new ot(t,e),new ot(n,i),new ot(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new cn(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,s,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,i,s,o),this}absarc(t,e,n,i,s,o){return this.absellipse(t,e,n,n,i,s,o),this}ellipse(t,e,n,i,s,o,a,c){let h=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(t+h,e+l,n,i,s,o,a,c),this}absellipse(t,e,n,i,s,o,a,c){let h=new Fe(t,e,n,i,s,o,a,c);if(this.curves.length>0){let u=h.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(h);let l=h.getPoint(1);return this.currentPoint.copy(l),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}};function Bn(r,t){return!r||r.constructor===t?r:typeof t.BYTES_PER_ELEMENT=="number"?new t(r):Array.prototype.slice.call(r)}function ta(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}var ve=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];t:{e:{let o;n:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=e[++n],t<i)break e}o=e.length;break n}if(!(t>=s)){let a=e[1];t<a&&(n=2,s=a);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=e[--n-1],t>=s)break e}o=n,n=0;break n}break t}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let o=0;o!==i;++o)e[o]=n[s+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ti=class extends ve{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ji,endingEnd:ji}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,o=t+1,a=i[s],c=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case Qi:s=t,a=2*e-n;break;case ts:s=i.length-2,a=e+i[s]-i[s+1];break;default:s=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Qi:o=t,c=2*n-e;break;case ts:o=1,c=n+i[1]-i[0];break;default:o=t-1,c=e}let h=(n-e)*.5,l=this.valueSize;this._weightPrev=h/(e-a),this._weightNext=h/(c-n),this._offsetPrev=s*l,this._offsetNext=o*l}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,h=c-a,l=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),m=p*p,g=m*p,_=-f*g+2*f*m-f*p,S=(1+f)*g+(-1.5-2*f)*m+(-.5+f)*p+1,x=(-1-d)*g+(1.5+d)*m+.5*p,v=d*g-d*m;for(let b=0;b!==a;++b)s[b]=_*o[l+b]+S*o[h+b]+x*o[c+b]+v*o[u+b];return s}},ei=class extends ve{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,h=c-a,l=(n-e)/(i-e),u=1-l;for(let f=0;f!==a;++f)s[f]=o[h+f]*u+o[c+f]*l;return s}},ni=class extends ve{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Pt=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Bn(e,this.TimeBufferType),this.values=Bn(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Bn(t.times,Array),values:Bn(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ni(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ei(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ti(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Qe:e=this.InterpolantFactoryMethodDiscrete;break;case Hn:e=this.InterpolantFactoryMethodLinear;break;case kn:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Qe;case this.InterpolantFactoryMethodLinear:return Hn;case this.InterpolantFactoryMethodSmooth:return kn}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,s=0,o=i-1;for(;s!==i&&n[s]<t;)++s;for(;o!==-1&&n[o]>e;)--o;if(++o,s!==0||o!==i){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==s;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(i!==void 0&&ta(i))for(let a=0,c=i.length;a!==c;++a){let h=i[a];if(isNaN(h)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,h),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===kn,s=t.length-1,o=1;for(let a=1;a<s;++a){let c=!1,h=t[a],l=t[a+1];if(h!==l&&(a!==1||h!==t[0]))if(i)c=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let m=e[u+p];if(m!==e[f+p]||m!==e[d+p]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++o}}if(s>0){t[o]=t[s];for(let a=s*n,c=o*n,h=0;h!==n;++h)e[c+h]=e[a+h];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};Pt.prototype.ValueTypeName="";Pt.prototype.TimeBufferType=Float32Array;Pt.prototype.ValueBufferType=Float32Array;Pt.prototype.DefaultInterpolation=Hn;var ue=class extends Pt{constructor(t,e,n){super(t,e,n)}};ue.prototype.ValueTypeName="bool";ue.prototype.ValueBufferType=Array;ue.prototype.DefaultInterpolation=Qe;ue.prototype.InterpolantFactoryMethodLinear=void 0;ue.prototype.InterpolantFactoryMethodSmooth=void 0;var ii=class extends Pt{constructor(t,e,n,i){super(t,e,n,i)}};ii.prototype.ValueTypeName="color";var si=class extends Pt{constructor(t,e,n,i){super(t,e,n,i)}};si.prototype.ValueTypeName="number";var ri=class extends ve{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(i-e),h=t*a;for(let l=h+a;h!==l;h+=4)At.slerpFlat(s,0,o,h-a,o,h,c);return s}},un=class extends Pt{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new ri(this.times,this.values,this.getValueSize(),t)}};un.prototype.ValueTypeName="quaternion";un.prototype.InterpolantFactoryMethodSmooth=void 0;var fe=class extends Pt{constructor(t,e,n){super(t,e,n)}};fe.prototype.ValueTypeName="string";fe.prototype.ValueBufferType=Array;fe.prototype.DefaultInterpolation=Qe;fe.prototype.InterpolantFactoryMethodLinear=void 0;fe.prototype.InterpolantFactoryMethodSmooth=void 0;var oi=class extends Pt{constructor(t,e,n,i){super(t,e,n,i)}};oi.prototype.ValueTypeName="vector";var ai=class{constructor(t,e,n){let i=this,s=!1,o=0,a=0,c,h=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new K,this.itemStart=function(l){a++,s===!1&&i.onStart!==void 0&&i.onStart(l,o,a),s=!0},this.itemEnd=function(l){o++,i.onProgress!==void 0&&i.onProgress(l,o,a),o===a&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(l){i.onError!==void 0&&i.onError(l)},this.resolveURL=function(l){return c?c(l):l},this.setURLModifier=function(l){return c=l,this},this.addHandler=function(l,u){return h.push(l,u),this},this.removeHandler=function(l){let u=h.indexOf(l);return u!==-1&&h.splice(u,2),this},this.getHandler=function(l){for(let u=0,f=h.length;u<f;u+=2){let d=h[u],p=h[u+1];if(d.global&&(d.lastIndex=0),d.test(l))return p}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new K,this}}},Pr=new ai,li=class{constructor(t){this.manager=t!==void 0?t:Pr,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};li.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ms="\\[\\]\\.:\\/",ea=new RegExp("["+Ms+"]","g"),bs="[^"+Ms+"]",na="[^"+Ms.replace("\\.","")+"]",ia=/((?:WC+[\/:])*)/.source.replace("WC",bs),sa=/(WCOD+)?/.source.replace("WCOD",na),ra=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",bs),oa=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",bs),aa=new RegExp("^"+ia+sa+ra+oa+"$"),la=["material","materials","bones","map"],os=class{constructor(t,e,n){let i=n||ft.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ft=class r{constructor(t,e,n){this.path=e,this.parsedPath=n||r.parseTrackName(e),this.node=r.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new r.Composite(t,e,n):new r(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(ea,"")}static parseTrackName(t){let e=aa.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);la.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=r.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let h=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let l=0;l<t.length;l++)if(t[l].name===h){h=l;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(h!==void 0){if(t[h]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[h]}}let o=t[i];if(o===void 0){let h=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+h+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ft.Composite=os;ft.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ft.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ft.prototype.GetterByBindingType=[ft.prototype._getValue_direct,ft.prototype._getValue_array,ft.prototype._getValue_arrayElement,ft.prototype._getValue_toArray];ft.prototype.SetterByBindingTypeAndVersioning=[[ft.prototype._setValue_direct,ft.prototype._setValue_direct_setNeedsUpdate,ft.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_array,ft.prototype._setValue_array_setNeedsUpdate,ft.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_arrayElement,ft.prototype._setValue_arrayElement_setNeedsUpdate,ft.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_fromArray,ft.prototype._setValue_fromArray_setNeedsUpdate,ft.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var qh=new Float32Array(1);var wr=new vt,fn=class{constructor(t,e,n=0,i=1/0){this.ray=new qn(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new nn,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return wr.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(wr),this}intersectObject(t,e=!0,n=[]){return as(t,this,n,e),n.sort(Tr),n}intersectObjects(t,e=!0,n=[]){for(let i=0,s=t.length;i<s;i++)as(t[i],this,n,e);return n.sort(Tr),n}};function Tr(r,t){return r.distance-t.distance}function as(r,t,e,n){let i=!0;if(r.layers.test(t.layers)&&r.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let s=r.children;for(let o=0,a=s.length;o<a;o++)as(s[o],t,e,!0)}}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window!="undefined"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var fa=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,da=`#ifdef USE_ALPHAHASH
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
#endif`,pa=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ma=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ga=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,xa=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,_a=`#ifdef USE_AOMAP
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
#endif`,va=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ya=`#ifdef USE_BATCHING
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
#endif`,Ma=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ba=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Sa=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,wa=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ta=`#ifdef USE_IRIDESCENCE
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
#endif`,Ea=`#ifdef USE_BUMPMAP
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
#endif`,Aa=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ca=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ra=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ia=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Pa=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,La=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Da=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ua=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Na=`#define PI 3.141592653589793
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
} // validated`,Fa=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,za=`vec3 transformedNormal = objectNormal;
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
#endif`,Oa=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ba=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ka=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Va=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ha="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ga=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Wa=`#ifdef USE_ENVMAP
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
#endif`,Xa=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,qa=`#ifdef USE_ENVMAP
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
#endif`,Ya=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Za=`#ifdef USE_ENVMAP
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
#endif`,Ja=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,$a=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ka=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ja=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Qa=`#ifdef USE_GRADIENTMAP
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
}`,tl=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,el=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,nl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,il=`uniform bool receiveShadow;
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
#endif`,sl=`#ifdef USE_ENVMAP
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
#endif`,rl=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ol=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,al=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ll=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,cl=`PhysicalMaterial material;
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
#endif`,hl=`struct PhysicalMaterial {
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
}`,ul=`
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
#endif`,fl=`#if defined( RE_IndirectDiffuse )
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
#endif`,dl=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,pl=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ml=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gl=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,xl=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,_l=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,vl=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,yl=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ml=`#if defined( USE_POINTS_UV )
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
#endif`,bl=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Sl=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,wl=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Tl=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,El=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Al=`#ifdef USE_MORPHTARGETS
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
#endif`,Cl=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rl=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Il=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Pl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ll=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Dl=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ul=`#ifdef USE_NORMALMAP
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
#endif`,Nl=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Fl=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,zl=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ol=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Bl=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,kl=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Vl=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Hl=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Gl=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Wl=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Xl=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ql=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Yl=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Zl=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Jl=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,$l=`float getShadowMask() {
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
}`,Kl=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,jl=`#ifdef USE_SKINNING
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
#endif`,Ql=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tc=`#ifdef USE_SKINNING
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
#endif`,ec=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,nc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ic=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,sc=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,rc=`#ifdef USE_TRANSMISSION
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
#endif`,oc=`#ifdef USE_TRANSMISSION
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
#endif`,ac=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,lc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,uc=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,fc=`uniform sampler2D t2D;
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
}`,dc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,pc=`#ifdef ENVMAP_TYPE_CUBE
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
}`,mc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gc=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xc=`#include <common>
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
}`,_c=`#if DEPTH_PACKING == 3200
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
}`,vc=`#define DISTANCE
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
}`,yc=`#define DISTANCE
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
}`,Mc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,bc=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sc=`uniform float scale;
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
}`,wc=`uniform vec3 diffuse;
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
}`,Tc=`#include <common>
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
}`,Ec=`uniform vec3 diffuse;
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
}`,Ac=`#define LAMBERT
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
}`,Cc=`#define LAMBERT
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
}`,Rc=`#define MATCAP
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
}`,Ic=`#define MATCAP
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
}`,Pc=`#define NORMAL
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
}`,Lc=`#define NORMAL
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
}`,Dc=`#define PHONG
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
}`,Uc=`#define PHONG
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
}`,Nc=`#define STANDARD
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
}`,Fc=`#define STANDARD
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
}`,zc=`#define TOON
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
}`,Oc=`#define TOON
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
}`,Bc=`uniform float size;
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
}`,kc=`uniform vec3 diffuse;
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
}`,Vc=`#include <common>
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
}`,Hc=`uniform vec3 color;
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
}`,Gc=`uniform float rotation;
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
}`,Wc=`uniform vec3 diffuse;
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
}`,lt={alphahash_fragment:fa,alphahash_pars_fragment:da,alphamap_fragment:pa,alphamap_pars_fragment:ma,alphatest_fragment:ga,alphatest_pars_fragment:xa,aomap_fragment:_a,aomap_pars_fragment:va,batching_pars_vertex:ya,batching_vertex:Ma,begin_vertex:ba,beginnormal_vertex:Sa,bsdfs:wa,iridescence_fragment:Ta,bumpmap_pars_fragment:Ea,clipping_planes_fragment:Aa,clipping_planes_pars_fragment:Ca,clipping_planes_pars_vertex:Ra,clipping_planes_vertex:Ia,color_fragment:Pa,color_pars_fragment:La,color_pars_vertex:Da,color_vertex:Ua,common:Na,cube_uv_reflection_fragment:Fa,defaultnormal_vertex:za,displacementmap_pars_vertex:Oa,displacementmap_vertex:Ba,emissivemap_fragment:ka,emissivemap_pars_fragment:Va,colorspace_fragment:Ha,colorspace_pars_fragment:Ga,envmap_fragment:Wa,envmap_common_pars_fragment:Xa,envmap_pars_fragment:qa,envmap_pars_vertex:Ya,envmap_physical_pars_fragment:sl,envmap_vertex:Za,fog_vertex:Ja,fog_pars_vertex:$a,fog_fragment:Ka,fog_pars_fragment:ja,gradientmap_pars_fragment:Qa,lightmap_pars_fragment:tl,lights_lambert_fragment:el,lights_lambert_pars_fragment:nl,lights_pars_begin:il,lights_toon_fragment:rl,lights_toon_pars_fragment:ol,lights_phong_fragment:al,lights_phong_pars_fragment:ll,lights_physical_fragment:cl,lights_physical_pars_fragment:hl,lights_fragment_begin:ul,lights_fragment_maps:fl,lights_fragment_end:dl,logdepthbuf_fragment:pl,logdepthbuf_pars_fragment:ml,logdepthbuf_pars_vertex:gl,logdepthbuf_vertex:xl,map_fragment:_l,map_pars_fragment:vl,map_particle_fragment:yl,map_particle_pars_fragment:Ml,metalnessmap_fragment:bl,metalnessmap_pars_fragment:Sl,morphinstance_vertex:wl,morphcolor_vertex:Tl,morphnormal_vertex:El,morphtarget_pars_vertex:Al,morphtarget_vertex:Cl,normal_fragment_begin:Rl,normal_fragment_maps:Il,normal_pars_fragment:Pl,normal_pars_vertex:Ll,normal_vertex:Dl,normalmap_pars_fragment:Ul,clearcoat_normal_fragment_begin:Nl,clearcoat_normal_fragment_maps:Fl,clearcoat_pars_fragment:zl,iridescence_pars_fragment:Ol,opaque_fragment:Bl,packing:kl,premultiplied_alpha_fragment:Vl,project_vertex:Hl,dithering_fragment:Gl,dithering_pars_fragment:Wl,roughnessmap_fragment:Xl,roughnessmap_pars_fragment:ql,shadowmap_pars_fragment:Yl,shadowmap_pars_vertex:Zl,shadowmap_vertex:Jl,shadowmask_pars_fragment:$l,skinbase_vertex:Kl,skinning_pars_vertex:jl,skinning_vertex:Ql,skinnormal_vertex:tc,specularmap_fragment:ec,specularmap_pars_fragment:nc,tonemapping_fragment:ic,tonemapping_pars_fragment:sc,transmission_fragment:rc,transmission_pars_fragment:oc,uv_pars_fragment:ac,uv_pars_vertex:lc,uv_vertex:cc,worldpos_vertex:hc,background_vert:uc,background_frag:fc,backgroundCube_vert:dc,backgroundCube_frag:pc,cube_vert:mc,cube_frag:gc,depth_vert:xc,depth_frag:_c,distanceRGBA_vert:vc,distanceRGBA_frag:yc,equirect_vert:Mc,equirect_frag:bc,linedashed_vert:Sc,linedashed_frag:wc,meshbasic_vert:Tc,meshbasic_frag:Ec,meshlambert_vert:Ac,meshlambert_frag:Cc,meshmatcap_vert:Rc,meshmatcap_frag:Ic,meshnormal_vert:Pc,meshnormal_frag:Lc,meshphong_vert:Dc,meshphong_frag:Uc,meshphysical_vert:Nc,meshphysical_frag:Fc,meshtoon_vert:zc,meshtoon_frag:Oc,points_vert:Bc,points_frag:kc,shadow_vert:Vc,shadow_frag:Hc,sprite_vert:Gc,sprite_frag:Wc},W={common:{diffuse:{value:new mt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new nt},alphaMap:{value:null},alphaMapTransform:{value:new nt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new nt}},envmap:{envMap:{value:null},envMapRotation:{value:new nt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new nt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new nt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new nt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new nt},normalScale:{value:new ot(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new nt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new nt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new nt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new nt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new mt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new mt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new nt},alphaTest:{value:0},uvTransform:{value:new nt}},sprite:{diffuse:{value:new mt(16777215)},opacity:{value:1},center:{value:new ot(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new nt},alphaMap:{value:null},alphaMapTransform:{value:new nt},alphaTest:{value:0}}},Lr={basic:{uniforms:Tt([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.fog]),vertexShader:lt.meshbasic_vert,fragmentShader:lt.meshbasic_frag},lambert:{uniforms:Tt([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new mt(0)}}]),vertexShader:lt.meshlambert_vert,fragmentShader:lt.meshlambert_frag},phong:{uniforms:Tt([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new mt(0)},specular:{value:new mt(1118481)},shininess:{value:30}}]),vertexShader:lt.meshphong_vert,fragmentShader:lt.meshphong_frag},standard:{uniforms:Tt([W.common,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.roughnessmap,W.metalnessmap,W.fog,W.lights,{emissive:{value:new mt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:lt.meshphysical_vert,fragmentShader:lt.meshphysical_frag},toon:{uniforms:Tt([W.common,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.gradientmap,W.fog,W.lights,{emissive:{value:new mt(0)}}]),vertexShader:lt.meshtoon_vert,fragmentShader:lt.meshtoon_frag},matcap:{uniforms:Tt([W.common,W.bumpmap,W.normalmap,W.displacementmap,W.fog,{matcap:{value:null}}]),vertexShader:lt.meshmatcap_vert,fragmentShader:lt.meshmatcap_frag},points:{uniforms:Tt([W.points,W.fog]),vertexShader:lt.points_vert,fragmentShader:lt.points_frag},dashed:{uniforms:Tt([W.common,W.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:lt.linedashed_vert,fragmentShader:lt.linedashed_frag},depth:{uniforms:Tt([W.common,W.displacementmap]),vertexShader:lt.depth_vert,fragmentShader:lt.depth_frag},normal:{uniforms:Tt([W.common,W.bumpmap,W.normalmap,W.displacementmap,{opacity:{value:1}}]),vertexShader:lt.meshnormal_vert,fragmentShader:lt.meshnormal_frag},sprite:{uniforms:Tt([W.sprite,W.fog]),vertexShader:lt.sprite_vert,fragmentShader:lt.sprite_frag},background:{uniforms:{uvTransform:{value:new nt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:lt.background_vert,fragmentShader:lt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new nt}},vertexShader:lt.backgroundCube_vert,fragmentShader:lt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:lt.cube_vert,fragmentShader:lt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:lt.equirect_vert,fragmentShader:lt.equirect_frag},distanceRGBA:{uniforms:Tt([W.common,W.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:lt.distanceRGBA_vert,fragmentShader:lt.distanceRGBA_frag},shadow:{uniforms:Tt([W.lights,W.fog,{color:{value:new mt(0)},opacity:{value:1}}]),vertexShader:lt.shadow_vert,fragmentShader:lt.shadow_frag}};Lr.physical={uniforms:Tt([Lr.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new nt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new nt},clearcoatNormalScale:{value:new ot(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new nt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new nt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new nt},sheen:{value:0},sheenColor:{value:new mt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new nt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new nt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new nt},transmissionSamplerSize:{value:new ot},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new nt},attenuationDistance:{value:0},attenuationColor:{value:new mt(0)},specularColor:{value:new mt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new nt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new nt},anisotropyVector:{value:new ot},anisotropyMap:{value:null},anisotropyMapTransform:{value:new nt}}]),vertexShader:lt.meshphysical_vert,fragmentShader:lt.meshphysical_frag};var ye=(1+Math.sqrt(5))/2,ze=1/ye,f0=[new V(-ye,ze,0),new V(ye,ze,0),new V(-ze,0,ye),new V(ze,0,ye),new V(0,ye,-ze),new V(0,ye,ze),new V(-1,1,-1),new V(1,1,-1),new V(-1,1,1),new V(1,1,1)];var d0=new Float32Array(16),p0=new Float32Array(9),m0=new Float32Array(4);var g0={[ls]:cs,[hs]:ps,[fs]:ms,[us]:ds,[cs]:ls,[ps]:hs,[ms]:fs,[ds]:us};var te=[["直线入袋","基础","让白球、目标球和袋口排成一线。瞄准目标球中心，先用中杆熟悉这段距离。"],["长台直球","准度","距离越远，微小的瞄准偏差越明显。先站在球杆后方看准直线，再用方向键微调。"],["半球切入","角度","沿袋口到目标球的连线，向后退一个球直径，就是母球中心要到达的位置。约 30° 时可尝试瞄准目标球边缘。"],["薄球切入","角度","打薄时传给目标球的速度较少。留意白球横向分离，避免跟进另一只袋口。"],["贴库进攻","角度","先看目标球和库边的缝隙。瞄准袋口内沿，观察是先碰球还是先碰库。"],["直线定杆","走位","让母球在接触时接近滑行、不带明显前后旋。短距离可以稍打低一点，观察白球是否停在圆内。"],["高杆跟进","走位","击点上移，让母球在碰撞后继续向前滚。目标是进球后把白球送入前方的金圈。"],["低杆拉回","走位","近距离击打母球下部，保留后旋到撞球时。目标是把白球拉回后方金圈。"],["连续清台","衔接","先找最后一球的进攻线，再反推前一杆母球的落点。进一颗之前，先想好下一颗。"],["切球定分离线","滑行","首碰时保留滑行，看白线与金线近似垂直。再调高击点，观察白球怎样向前弯。"],["一库翻袋","翻袋","先找目标球的碰库点，再倒推出杆方向。库边会吸收速度，反弹角会有变化。"],["借球传进","组合球","先看远球到袋口的线，再从接触点往回找近球的方向。看金线怎样接上青线。"],["加塞一库解球","解球","直线被挡，先让白球吃一库。看侧旋怎样改变反弹方向，再回到中杆用相同力度和瞄准试一次。"],["长距离拉回","强低杆","用低击点和短的母球行程保留后旋。正撞后白球先减速再回拉，留意它经过起点、进入金圈的时机。"]];function ws(r,t){return t===8?J(r)?"三球清台":"清彩六球":te[t][0]}var pn=8,Xc=r=>r>=90?"精准稳健":r>=75?"进阶选手":r>=55?"稳定入门":r>=30?"基础成长":"起步练习",Dr=r=>J(r)?-.6037:-.60145;function Ss(r,t){let[e,n]=J(r)?{6:[20,.51],7:[34,-.61],13:[36,-.81]}[t]:{6:[21,.59],7:[38,-.62],13:[43,-.81]}[t];return{power:e,top:n}}function Ur(r){let t=r.drill;!t||t.done||(Qs(r),!(t.solo||!t.solution)&&([6,7,13].includes(t.index)&&Object.assign(t.solution,Ss(r,t.index)),t.index===10&&(t.solution.angle=Dr(r)),t.index===4&&Nr(r,t)))}function Nr(r,t){t.solution=He(r,{...t.solution,i:t.target,p:t.p}),t.ghost=t.solution.ghost}function ci(r,t,e=!1,n=[],i=1){r.reset(),r.match=null;let{W:s,L:o,r:a,pockets:c}=r.bed,h=J(r),l=t===4?4:5,u=c[l],f=t,d=r.drill={index:t,exam:e,results:n,attempt:i,done:!1,hinted:!1,p:l,stage:0,info:"",target:h?1:7};for(let M of r.balls.slice(1))M.down=!0;if(f>=9){let M=r.balls[d.target],E=r.balls[d.target+1],y=(C,T)=>Object.assign(C,T,{down:!1}),w=(C,T,R=0,I=0)=>{d.solution={angle:C,power:T,top:R,side:I},r.angle=C+.033};if(f===9||f===13){y(M,pt(u,.79,-.58));let C=pt(M,.79,-2*a);if(f===9){let T=.79-Math.PI/6;y(r.cue,pt(C,T,-.41)),w(T,h?38:45,-.258)}else{y(r.cue,pt(C,.79,-.21));let{power:T,top:R}=Ss(r,f);w(.79,T,R),d.zone={...pt(C,.79,h?-.69:-.86),r:.13}}}else f===10?(y(M,{x:.25*o,z:-.23*s}),y(r.cue,{x:M.x-.6,z:M.z+.45}),w(Dr(r),60,-.18)):f===11?(y(E,pt(u,.7,-.32)),y(M,pt(pt(E,.7,-2*a),.37,-.42)),y(r.cue,pt(pt(M,.37,-2*a),.13,-.5)),w(.13,37),d.final=d.target+1):f===12&&(y(M,pt(u,1.02,-.62*s)),y(r.cue,{x:-.03*o,z:.23*s}),y(E,{x:(M.x+r.cue.x)/2,z:(M.z+r.cue.z)/2}),w(h?-1.0912:-1.1292,63,0,.6));return d}if(f===8){d.order=h?[1,2,5]:me.slice(),d.target=d.order[0],d.p=-1;for(let M of d.order)r.balls[M].down=!1;if(h)for(let[M,[E,y]]of[[-.16,.58],[.52,-.42],[.76,.36]].entries())Object.assign(r.balls[d.order[M]],{x:E*o,z:y*s});return Object.assign(r.cue,{x:-.63*o,z:.11*s}),r.angle=.42,d.solution=Ye(r,d.order),d}let p=.61,m=[.42,.8,.53,.44,.61,.44,.44,.44][f],g=[.47,h?1.27:1.82,.55,.48,.47,.23,.21,.15][f],_=[0,0,30,52,15,0,0,0][f];f===4&&(p=-.112),f===1&&(p=.47),e&&(m+=.032,f<5&&(g+=.056));let S=r.balls[d.target];Object.assign(S,pt(u,p,-m),{down:!1});let x=pt(S,p,-2*a),v=p-_*Math.PI/180;Object.assign(r.cue,pt(x,v,-g));let b=f>=6?Ss(r,f):{power:(h?[24,31,41,51,25,47]:[26,34,51,64,28,59])[f],top:f===5?-.12:0};if(d.solution={angle:v,side:0,...b},d.ghost=x,f===4&&Nr(r,d),f>=5){let M=[0,.22,-.27][f-5];d.zone={...pt(x,p,M),r:[.065,.105,.12][f-5]}}return r.angle=v+(e?f%2?.083:-.069:f===0?.04:.078),d}function hi(r){let t=r.drill,e=t.solution;if(!e)return"这颗球没有找到稳妥的直进线路。试试翻袋，或重摆后调整上一杆的走位。";let n=t.order[t.stage+1],i=Et(r,e.i)+"进"+zt(e.p)+"袋。";return n?i+(e.next?"留角度接打"+Et(r,n)+"进"+zt(e.nextPocket)+"袋，预计切角 "+Math.round(e.nextCut)+"°。":"下一颗是"+Et(r,n)+"，这条路线难以直接衔接。"):i+"最后一球，收住白球避开袋口。"}function Ts(r){let t=r.drill,e=zt(t.p)+"袋";return t.index===9?"目标球进"+e+"，首碰时白球接近滑行。":t.index===10?"让目标球碰一次库后进"+e+"。":t.index===11?"先碰近球，借它将远球传进"+e+"。":t.index===12?"白球先碰一次库，绕过障碍把远球打进"+e+"。":t.order?(J(r)?"按 1、10、8 号顺序进球":"按黄、绿、棕、蓝、粉、黑顺序进球")+"，不中断。":"把目标球打进"+zt(t.p)+"袋"+(t.zone?"，白球停在金圈内。":"。")}function ui(r){var m;let t=r.drill,e=r.report;if(t.done)return;let n=e.first===t.target,i=e.pots.some(g=>!g.i),s=e.pots.some(g=>{var _;return g.i===((_=t.final)!=null?_:t.target)&&(t.p===-1||g.p===t.p)}),o=t.zone?Jt(r.cue,t.zone):0,a=t.solution?Math.atan2(Math.sin(e.angle-t.solution.angle),Math.cos(e.angle-t.solution.angle))*180/Math.PI:0,c=n&&s&&!i&&e.pots.length===1,h=t.index===9&&Math.abs((m=e.rollRatio)!=null?m:e.rollAtHit)>.085?"首碰时还有明显前旋或后旋，微调击点。":t.index===10&&e.rails.filter(g=>g.i===t.target).length!==1?"目标球需要恰好碰一次库。":t.index===12&&e.rails.filter(g=>!g.i&&!g.after).length!==1?"白球需要先碰一次库再碰目标球。":"",l=c&&!h&&(!t.zone||o<=t.zone.r),u=a>0?"逆时针":"顺时针",f=Math.abs(a)>.12?"尝试将出杆方向"+u+"微调 "+Math.abs(a).toFixed(1)+"°。":"方向接近参考线，试着改变力度。",d=i?"母球落袋，试着减力或改变击点。":n?s?e.pots.length!==1?"多颗球同时落袋，请按顺序单独打进。":h||(l?t.zone?"进球并完成走位！":"目标球入袋！":"白球距圈心 "+Math.round(o*100)+" cm。调整击点或力度。"):t.order?"进攻未果，检查下一杆的走位。":f:(e.first?"首碰球错误。":"没有碰到目标球。")+(t.order?"":f);if(t.order&&l&&(t.stage++,t.stage<t.order.length)){t.target=t.order[t.stage],t.info="已连进 "+t.stage+" 颗",t.solution=Ye(r,t.order.slice(t.stage));return}t.order&&(t.solution=null);let p=l?10:i||!n?0:c?6:2;return t.result={index:t.index,success:l,score:p,info:d,hinted:t.hinted,cut:e.cut,error:o,hit:n,pot:s,scratch:i,power:e.power},t.done=!0,t.info=d,t.exam&&t.results.push(t.result),t.result}function Fr(r){var i;let t=Math.round(r.reduce((s,o)=>s+o.score,0)/80*100),e=[["直线",[0,1]],["切球与贴库",[2,3,4]],["母球控制",[5,6,7]]].map(([s,o])=>{let a=r.filter(c=>o.includes(c.index));return{name:s,rate:Math.round(a.reduce((c,h)=>c+h.score,0)/(10*o.length)*100)}}),n=r.slice().sort((s,o)=>s.score-o.score)[0];return{score:t,grade:Xc(t),sections:e,results:r,recommend:(i=n==null?void 0:n.index)!=null?i:0}}var Oe={m:"沉稳男声",f:"清亮女声",en:"英语 · 沉静",ef:"英语 · 明快",off:"关闭"};var zr={break:"请开球。",one:"请一号选手击球。",two:"请二号选手击球。",you:"请您击球。",cpu:"轮到电脑击球。",again:"好球，请继续。",foul:"犯规。",free:"犯规，自由球。",line:"犯规，线后自由球。",p4:"犯规，罚四分。",p5:"犯规，罚五分。",p6:"犯规，罚六分。",p7:"犯规，罚七分。",win1:"一号选手获胜。",win2:"二号选手获胜。",win:"恭喜您获胜。",lose:"电脑获胜。",tie:"平分，重摆黑球。",point1:"一分。",point2:"两分。",point3:"三分。",point4:"四分。",point5:"五分。",point6:"六分。",point7:"七分。",nice:"漂亮，进球了！",zone:"好球！走位很准。",miss:"再来一杆，试着微调角度。",scratch:"母球落袋，注意控制力度。",position:"球进了，再练练白球走位。",target:"先看准目标球。",clear:"漂亮，清台了！"};function fi(r,t){var s,o;let e=r.match,n=r.drill,i=r.report;return e?e.winner!=null?e.kind==="cpu"?e.winner?"lose":"win":e.winner?"win2":"win1":t?e.tiebreak?"tie":t.foul?J(r)?e.hand==="line"?"line":"free":zr["p"+t.penalty]?"p"+t.penalty:"foul":t.points?!J(r)&&t.points<=7?"point"+t.points:"again":e.kind==="cpu"?e.turn?"cpu":"you":e.turn?"two":"one":"break":i?i.pots.some(a=>a.i===0)?"scratch":n?n.solo?n.voice:(s=n.result)!=null&&s.success?n.zone?"zone":n.order?"clear":"nice":n.done?!i.first||i.first!==n.target?"target":(o=n.result)!=null&&o.pot&&n.zone?"position":"miss":"nice":r.potted===r.balls.length-1?"clear":i.pots.length?"nice":i.first?null:"target":null}var Es=(r,t)=>"voices/"+r+"/"+t+".mp3";var Be=(r,t=r.turn)=>r.kind==="cpu"?t?"电脑":"你":t?"二号选手":"一号选手",Or=r=>Be(r,r.winner)+(ge(r)?"赢得比赛":"赢得本局");function Br(r){return"第"+r.number+"局，"+Be(r)+"开球。"}function As(r,t){let e=r.match;if(!t)return Be(e)+"认输，"+Or(e)+"。";let{foul:n,points:i,turn:s,penalty:o}=t,a="请"+Be(e)+"击球",c=[];return n?(c.push("犯规",n.replace("黑 8","黑八")),J(r)?e.winner==null&&c.push(e.hand==="line"?"线后自由球":"自由球"):c.push(Be(e,1-s)+"加"+o+"分")):!J(r)&&i?c.push("单杆"+e.run+"分"):J(r)&&t.assigned?c.push(Be(e,s)+"打"+An[e.groups[s]]):J(r)&&e.returns.includes(r.balls.findIndex(h=>h.id===8))?c.push("黑八复位"):J(r)&&i&&e.winner==null&&c.push("进"+i+"球，继续击球"),e.winner!=null?(J(r)||c.push(e.score.join("比")),c.push(Or(e))):e.tiebreak?c.push("平分，重摆黑球",a):i||c.push(a),c.join("，")+"。"}function kr(r){var n,i;let t=r.report,e=r.drill;return t.pots.some(s=>!s.i)?"母球落袋。":e?e.solo?e.info:(n=e.result)!=null&&n.success?e.zone?"进球，走位到位。":"挑战成功。":(i=e.result)!=null&&i.pot&&e.result.hit&&e.zone?"球进了，母球没有停在圈内。":e.done?t.first?t.first!==e.target?"首碰球错误。":"本次未完成。":"没有碰到目标球。":"已连进"+e.stage+"球。":r.potted===r.balls.length-1?"清台。共用"+r.shots+"杆。":t.pots.length?"进"+t.pots.length+"球。":""}function Hr(r,t,e=null){var a,c;let n=t===8&&((a=e==null?void 0:e.drill)==null?void 0:a.order)&&e.bed.mode===r,i=n?e:new bt(r),s=n?e.drill:ci(i,t);if(!s.solution)return null;let o=Te(i,s.solution);if(s.order){let h=o.report,l=s.solution;return o.moving||h.together||h.first!==s.target||h.pots.length!==1||h.pots[0].i!==s.target?null:{...h,sequence:hi(i),solo:!0,zone:l.zone,p:l.p}}if(o.drill=s,!((c=ui(o))!=null&&c.success))throw Error("示范球形未通过校验");return{...o.report,lesson:t,zone:s.zone,p:s.p}}function Gr(r){let t=n=>Math.round(100*Math.abs(n))+"%",e=[];return Math.abs(r.side)>=.005&&e.push((r.side<0?"左塞":"右塞")+t(r.side)),Math.abs(r.top)>=.005&&e.push((r.top<0?"低杆":"高杆")+t(r.top)),(e.join(" ")||"中杆")+" · 力度 "+r.power+"%"}var qc=["原杆","低杆","中杆","高杆","找滑行"],Yc=["原杆","左塞","不加塞","右塞","抵消偏移"];function Wr(r,t=r.top,e=r.side){let n=new bt(r.mode);return n.legacy=!r.physics,r.start.forEach((i,s)=>{i?Object.assign(n.balls[s],{x:i[0],z:i[1],spin:i[2]||0}):n.balls[s].down=!0}),(r.zone||r.p!=null)&&(n.drill={zone:r.zone,p:r.p}),n.angle=r.angle,n.strike(r.power,e,t),n}function Cs(r,t,e=!1,n=r.side){let i=Wr(r,t,n);for(let s=0;s<1e4&&i.moving&&(i.tick(),!(e&&i.report.first));s++);return i.report}function Ut(r){var t;return r.first&&!r.together&&!((t=r.rails)!=null&&t.some(e=>!e.i&&!e.after))}function Zc(r,t){let e=Math.sqrt(Math.max(0,1-r.top*r.top));if(e<.01)return{note:"上下击点已接近边界，先移向球心。"};let n=[r.side,-Math.min(.55,e),0,Math.min(.55,e)][t];if(t===4){if(!Ut(r)||!Number.isFinite(r.sideSlip))return{note:"抵消偏移需要白球直接接触一颗静止的目标球。"};let s=.97*r.v*Math.exp(-.95*r.firstTime);if(n=(r.sideSlip+r.spinAtHit)/s,!Number.isFinite(n)||Math.abs(n)>Math.min(e,.95))return{note:"这个角度需要的侧旋超出可用范围。试试打厚一点或缩短球距。"}}let i=Cs(r,r.top,!1,n);return t===4&&(!Ut(i)||i.first!==r.first||!(Math.abs(i.throwAngle)<.05))?{note:"这次无法稳定抵消摩擦偏移，请换一个角度。"}:{source:{...i,rotations:r.rotations,zone:r.zone,p:r.p}}}function Jc(r){if(!Number.isFinite(r.throwAngle))return"";let t=Math.abs(r.throwAngle);return t<.05?"目标球沿连心线出发":"目标球"+(r.throwAngle<0?"左":"右")+"偏 "+t.toFixed(1)+"° · 每米约 "+(Math.tan(t*Math.PI/180)*100).toFixed(1)+" cm"}function $c(r,t){let e=Math.sqrt(Math.max(0,1-r.side*r.side));if(e<.01)return{note:"侧旋已接近击点边界，先减小加塞量。"};let n=Math.min(.55,e),i=[r.top,-n,0,n][t],s="";if(t===4){if(!Ut(r))return{note:"找滑行需要直接击中一颗球，试试直线定杆练习。"};let a=-Math.min(.95,e),c=0,h=f=>{let d=Cs(r,f,!0);return Ut(d)&&d.first===r.first?d.rollRatio:null},l=h(a),u=h(c);if(u==null||l!=null&&l>0||u<0)return{note:"当前条件下找不到稳定的滑行击点。缩短球距或调整力度再试。"};for(let f=0;f<9;f++){let d=(c+a)*.5,p=h(d);p!=null&&p>0?c=d:a=d}i=(c+a)*.5}let o=Cs(r,i);return t===4&&(!Ut(o)||o.first!==r.first||Math.abs(o.rollRatio)>.04)?{note:"当前球形无法稳定形成滑行首碰。"}:{source:{...o,rotations:r.rotations,zone:r.zone,p:r.p},note:s}}var di=r=>r.pots.some(t=>!t.i);function Vr(r){return r.first?r.together?"同时首碰":Ut(r)?Number.isFinite(r.rollRatio)?r.rollRatio<-.085?"首碰有后旋":r.rollRatio>.085?"首碰有前旋":"首碰近似滑行":r.cut==null?"查看首碰":"切角 "+r.cut.toFixed(1)+"°":"先碰库":"未碰球"}function Kc(r,t){if(di(t))return"试打白球落袋";if(di(r))return"原杆落袋，试打白球留台";if(!r.first&&!t.first)return"两杆均未碰球";if(!r.first||t.first!==r.first)return"首碰目标不同";let e=r.path[r.path.length-1],n=t.path[t.path.length-1];return!e||!n?"":"两落点相距 "+Math.round(Math.hypot(e[0]-n[0],e[1]-n[1])/10)+" cm"}var pi=class{constructor(t){this.original=this.source=t,this.duration=t.time,this.index=0,this.cache=[],this.note="",this.sideStudy=!1,this.orientation=new At,this.delta=new At,this.axis=new V,this.speed=t.lesson!=null||t.solo?.5:1,this.playing=!0,this.reset()}get options(){return this.sideStudy?Yc:qc}get switchLabel(){return this.sideStudy?"比高低杆":"比左右塞"}get legend(){var t;return this.sideStudy?this.index?((t=this.reference)==null?void 0:t.length)>1?"红线原杆 · 金线试打":"金线为试打目标球":"只改左右击点":this.index?"红线原杆 · 白线试打":"只改上下击点"}select(t){var i,s;if(!Number.isInteger(t)||t<0||t>=this.options.length||this.sideStudy&&!this.original.physics)return!1;let e=this.sideStudy?4+t:t,n=t===0?{source:this.original}:(s=(i=this.cache)[e])!=null?s:i[e]=(this.sideStudy?Zc:$c)(this.original,t);return this.note=n.note||"",n.source?(this.index=t,this.source=n.source,this.duration=this.source.time,this.playing=!0,this.reset(),!0):!1}get atContact(){return!this.playing&&this.source.firstTime&&Math.abs(this.time-this.source.firstTime)<Ct*.51}get closeup(){let t=this.game.report;if(!this.study||!t.first||!t.axis)return null;let e=this.time-t.firstTime,n=F((e-.025)/F(.58/Math.max(.1,t.v),.15,.55),0,1);if(n>=1)return null;let[i,s]=t.start[t.first],[o,a]=t.axis,c=2*this.game.bed.r;return{x:i-o*c,z:s-a*c,amount:1-n*n*(3-2*n)}}get plane(){let t=this.game.report;if(!(this.atContact||this.closeup)||!t.axis||!Ut(t))return null;let[e,n]=t.axis,{r:i,L:s,W:o}=this.game.bed,[a,c]=t.start[t.first],h=a-e*2*i,l=c-n*2*i,u=Math.sin(t.angle)*e-Math.cos(t.angle)*n<0?-1:1,f=(_,S)=>[1e3*(h+i*(e*_-u*n*S)),1e3*(l+i*(n*_+u*e*S))];function d(_,S,x){let v=[f(0,0)];for(let b=.25;b<=x;b+=.25){let M=f(_*b,S*b);if(Math.abs(M[0])>s*1e3||Math.abs(M[1])>o*1e3)break;v[1]=M}return v}if(this.sideStudy&&Number.isFinite(t.throwAngle)){let _=t.throwAngle*Math.PI/180,S=v=>{let b=Math.cos(v),M=u*Math.sin(v),E=[f(2,0)];for(let y=.25;y<=7.5;y+=.25){let w=f(2+b*y,M*y);if(Math.abs(w[0])>s*1e3||Math.abs(w[1])>o*1e3)break;E[1]=w}return E},x=S(0);return x[0]=f(0,0),[x,S(_),[]]}let p=d(0,1,8),m=d(1,0,8);t.cut<2&&p.unshift(...d(0,-1,5).slice(1));let g=[f(1.25,0),f(1.25,1.25),f(0,1.25)];return[p,m,g.every(([_,S])=>Math.abs(_)<1e3*s&&Math.abs(S)<1e3*o)?g:[]]}get reference(){return this.index?this.sideStudy?this.source.first===this.original.first?this.original.target:null:this.original.path:null}get stop(){if(this.sideStudy)return null;let t=this.reference;return t&&!di(this.original)?t[t.length-1]:null}get summary(){let t=this.source;return this.sideStudy?Jc(t)||Vr(t):[Vr(t),this.index?Kc(this.original,t):""].filter(Boolean).join(" · ")}reset(){var e;let t=this.source;this.game=Wr(t),this.orientation.identity(),this.time=this.ticks=0,this.study=!1,this.extra=[],this.other=(e=t.pots.find(n=>n.i&&n.i!==t.first))==null?void 0:e.i}seek(t,e,n,i){var c;let s=F(t,0,this.duration),o=Math.round(s/Ct);this.ticks>o&&(this.reset(),i==null||i());let a=this.game;for(a.sound=e,!this.ticks&&o&&(e==null||e((c=this.source.tip)!=null&&c.miscue?"miscue":"cue",this.source.v,a.cue.x,Math.hypot(this.source.top,this.source.side)*this.source.v,a.cue.z,0));this.ticks<o&&a.moving;){let h=a.balls[this.other];if(h&&!h.down){let p=[Math.round(h.x*1e3),Math.round(h.z*1e3)],m=this.extra[this.extra.length-1];(!m||Math.hypot(p[0]-m[0],p[1]-m[1])>10)&&this.extra.push(p)}let{rx:l,rz:u,spin:f,down:d}=a.cue;if(a.tick(),this.ticks++,n==null||n(a,Ct),!d){let p=this.axis.set(u,f,-l),m=p.length()*Ct/a.bed.r;m&&this.orientation.premultiply(this.delta.setFromAxisAngle(p.normalize(),m))}}!a.moving&&a.report.pots.some(h=>!h.i)&&(a.cue.down=!0),this.time=s,s>=this.duration&&(this.playing=!1),this.atContact&&(this.study=!0)}get message(){var n;let t=this.source;if(this.note)return this.note;if(this.sideStudy){if(!t.first)return"白球未碰球，先检查方向和力度。";if(t.together)return"两颗球同时受力，无法单独判断一颗球的摩擦偏移。";if(!Ut(t))return"先碰库时，侧旋也会改变白球反弹方向。先比较反弹后的首碰位置。";if(this.atContact)return"青线是两球中心连线，金线是目标球初始方向。左右以沿杆向前看为准。";if(di(t))return"白球落袋了。对比不加塞的线路，检查碰库后白球的反弹方向。";if(this.index===4)return"接触面横向滑动接近零。留意白球的红点，碰库时侧旋仍会影响反弹。";if(this.index){let i=this.original.pots.find(o=>o.i===t.first),s=t.pots.find(o=>o.i===t.first);if(i&&!s)return"原杆进球，试打没进。瞄准方向相同，球间摩擦改变了目标球的路线。";if(!i&&s)return"试打进球。回到首碰，看看目标球出发时偏向了哪边。"}return"保持原出球方向和速度，比较左右塞。看白球上的红点如何旋转。"}if(this.atContact&&Ut(this.game.report)&&t.top<-.09&&t.rollRatio>.085)return"白球在途中从后旋变成前旋。继续播放，看它怎样偏离青色切线。";if(this.atContact&&Ut(this.game.report))return this.game.report.cut<2?"金线是两球中心连线。正撞时，白球没有明显前后旋才容易定住。":"金线是两球中心连线，青线是垂直切线。观察白球偏到哪一侧。";if(this.index)return t.first?t.first!==this.original.first?"两杆首碰目标不同，先观察白球是否碰库或提前停下。":t.together?"同时接触两球。看两颗目标球怎样分开。":Ut(t)?t.rollRatio<-.085?"首碰仍有后旋。看白球从切线往回弯，再比较红线。":t.rollRatio>.085?t.top<0?"击点虽低，白球到达目标球时已转为前旋。试试缩短球距。":"首碰时有前旋。看白球从切线往前弯，再比较红线。":t.cut<3?"首碰接近滑行，正撞后白球应在碰撞点附近停下。":"滑行切球时，白球沿切线分离，与目标球初始方向接近直角。":"先碰库会改变速度和旋转，比较反弹后白球的线路。":"这次没有碰到目标球。只改变上下击点，也可能改变白球能跑多远。";if(t.together)return t.mode==="eight"?"两球同时首碰，合法球优先判定。":"同时首碰要看球权。两红同时首碰须以红球为目标。";if(t.sequence)return t.sequence;if(t.lesson!=null)return te[t.lesson][2];if(!t.first)return"观察白球的实际路线，检查是否瞄偏或力度不足。";if(!this.game.report.first)return"留意首碰位置，白线是母球，金线是首碰球。";if(t.pots.some(i=>!i.i))return"白球落袋。看分离方向，下一杆尝试调整高低杆避开袋口。";if(!Ut(t))return"先碰库后碰球。观察白球从库边反弹到首碰点的方向。";if(t.cut>45)return"薄切保留了较多母球速度。留意白球的下一次碰库。";let e=(n=t.rollRatio)!=null?n:t.rollAtHit;return e<-.085?"首碰时仍有后旋。看白球如何向瞄准线后方偏移。":e>.085?"首碰时白球有前旋。观察它离开切线后向前滚动的距离。":"首碰时接近滑行，正撞时白球趋于停住，切球时两条路线接近垂直。"}};var Xt=.81,mn=.94,mi=.012,jc=.207,xi=r=>mi+r*55e-6,Rs=r=>r*r*(3-2*r);function qr(r,t,e,n){let i=xi(r);if(e)return e.gap*(1-F(t/n,0,1)**1.35)-i;let s=.037+.00152*r;if(t<.275)return s*Rs(t/.275);let o=F((t-.368)/.14,0,1);return s-(s+i)*o*o}function Yr(r,t,e,n){let{contact:i,rise:s,y:o,distance:a}=r;if(!n){let f=xi(t)+e,d=a-i-.017;return{pull:i+Math.min(f,d),lift:0}}let c=n.time,h=Math.min(.026+89e-5*n.power,(o-.007)/s),l=F(c/(.119-43e-5*n.power),0,1),u=Rs(F((c-.34)/.43,0,1));return{pull:i-h*l*(2-l)+u*.37,lift:.087*Rs(F((c-.48)/.35,0,1))}}var ke=r=>F((Xt-r)/Xt,0,1);function Xr(r){if(r>=Xt)return mi*F((mn-r)/(mn-Xt),0,1);let t=ke(r);return mi+(jc-mi)*t*(1.3-.3*t)}var gi=class{constructor(t){this.x=this.goal=Xt,this.time=this.moved=t,this.back=0,this.farthest=Xt,this.speed=0,this.fired=!1,this.toward=!1}advance(t){let e=Math.max(0,t-this.time);this.time=Math.max(this.time,t);let n=this.goal<this.x,i=ke(Math.min(this.goal,this.x)),s=n?14+60*i*i:9+13*i;this.x+=(this.goal-this.x)*(1-Math.exp(-e/s)),this.back=Math.max(this.back,ke(this.x))}move(t,e){if(this.fired)return;let n=F(t,0,1),i=n-this.goal,s=Math.max(1,e-this.moved);if(this.advance(e),Math.abs(i)<1e-4)return;if(i<0)this.toward&&this.goal-n>.002&&(this.farthest=n,this.back=ke(this.x)),this.toward=!1,this.speed=0,this.farthest=Math.min(this.farthest,n);else{this.toward=!0;let h=Math.exp(-s/52);this.speed=this.speed*h+Math.min(12,i*1e3/s)*(1-h)}if(this.goal=n,this.moved=e,n<mn||!this.toward||ke(this.farthest)<.09)return;let o=F(.78*this.back+.22*ke(this.farthest),0,1),a=F((this.speed-.12)/5.6,0,1);return this.fired=!0,{power:Math.round(F(3+o*(23+54*a)+22*a,3,100)),draw:o,speed:this.speed,gap:Xr(this.x)}}get gap(){return Xr(this.x)}};var de=r=>{var t;return r.match?r.match.hand:(t=r.report)==null?void 0:t.practiceHand},Zr=r=>!r.drill||r.drill.solo&&!r.drill.done,Jr=r=>{var t,e;return!!((t=r.report)!=null&&t.decision&&Zr(r)&&!dt(r)&&((e=r.match)==null?void 0:e.winner)==null)};function $r(r){let t=r.report,e=r.match;if(!t||!Zr(r)||(e==null?void 0:e.winner)!=null||dt(r))return!1;if(!e&&t.pots.some(n=>n.i===0)&&(t.practiceHand=J(r)?"any":"D"),t.decision=!!(de(r)||e!=null&&e.freeBall||e!=null&&e.playAgain),de(r)&&!Ft(r,r.cue.x,r.cue.z)){let n=r.bed.baulk-r.bed.L;t:for(let i=1;i<=11;i++)for(let s=-12;s<=12;s++){let o=n-.024*i,a=s*.023;if(Ft(r,o,a)){Object.assign(r.cue,{x:o,z:a});break t}}}return t.decision}function Kr(r){var s;let t=r.match,e=de(r),n=t!=null&&t.playAgain?(s=t.log[t.log.length-1])==null?void 0:s.penalty:0,i=t?Ht(t)+(n?" +"+n+" 分":"")+" · ":"";return t!=null&&t.freeBall?i+(t.nomination?"自由球指定为"+pe[t.nomination]:"可指定自由球或照常击球"):t!=null&&t.playAgain&&!e?i+"对方犯规 · 可让对方继续打":(t==null?void 0:t.breakChoice)==="weak"?"不足四球碰库 · 接受台面可全台摆球":i+({D:"D 区手中球 · 半圆内或线上",line:"线后自由球 · 开球线后",any:"全台自由球"}[e]||"放置母球")}function jr(r){let t=r.match;return(t==null?void 0:t.breakChoice)==="weak"?"若让原方重开，再次散球不足将判负":t!=null&&t.playAgain&&!t.hand&&!t.freeBall?"保留罚分，从当前球位继续":t!=null&&t.freeBall&&!t.hand?"点击指定切换代打球":"点击或拖动母球，避开袋口和其他球"}function Qr(r,t,e,n){let i=t.world(e,n);return!i||!Ft(r,i.x,i.z)?!1:(Object.assign(r.cue,{x:i.x,z:i.z}),!0)}function to(r){let t=r.match,e=[];return t!=null&&t.freeBall&&e.push(["next","指定 · "+(pe[t.nomination]&&t.nomination?pe[t.nomination]:"不指定")]),t!=null&&t.playAgain&&e.push(["again","让对方打"]),(t==null?void 0:t.breakChoice)==="weak"&&e.push(["opponent","原方重开"]),(t==null?void 0:t.breakChoice)==="weak"&&e.push(["self","我方重开"]),e.push(["ok",de(r)||!t?"确认球位":"确认击球"]),e}function eo(r,t){var n;let e=r.match;if(t==="next"){let i=[0,...Rn(r)];return e.nomination=i[(i.indexOf(e.nomination||0)+1)%i.length],!1}if(t==="again"&&(e!=null&&e.playAgain))return e.turn=1-e.turn,e.playAgain=e.freeBall=!1,e.nomination=null,r.report.decision=!!(e.hand&&!dt(r)),!r.report.decision;if(t==="self"||t==="opponent"){if((e==null?void 0:e.breakChoice)!=="weak")return!1;let i=t==="self"?e.turn:1-e.turn;Cn(r,{...e,first:i}),Object.assign(r.match,{first:e.first,number:e.number,frames:e.frames,breakWarning:t==="opponent"?i:null})}else{if((de(r)||!e)&&!Ft(r,r.cue.x,r.cue.z))return!1;r.report&&(r.report.decision=!1),e&&(e.breakChoice=null,e.playAgain=!1),(n=r.drill)!=null&&n.solo&&Ae(r)}return!0}function no(r,t,e){let{L:n,W:i,r:s,baulk:o}=e.bed,a=de(e),c=o-n;if(!a&&e.match)return;let h=new V,l=(p,m)=>(h.set(p,s,m).project(t.camera),[(1+h.x)*.5*t.width,(1-h.y)*.5*t.height]);if(r.save(),r.beginPath(),a==="D")for(let p=0;p<=80;p++){let m=p*Math.PI/80;r[p?"lineTo":"moveTo"](...l(c-.292*Math.sin(m),.292*Math.cos(m)))}else{let p=a==="line"?c:n-s;r.moveTo(...l(-n+s,-i+s)),r.lineTo(...l(p,-i+s)),r.lineTo(...l(p,i-s)),r.lineTo(...l(-n+s,i-s))}r.closePath(),r.fillStyle="rgba(114,255,212,.15)",r.fill(),r.lineWidth=1.8,r.strokeStyle="#96ffe0",r.stroke();let[u,f]=l(e.cue.x,e.cue.z),d=l(e.cue.x+s,e.cue.z);r.beginPath(),r.arc(u,f,Math.max(9,Math.hypot(u-d[0],f-d[1])+4),0,Math.PI*2),r.strokeStyle="#ffe29b",r.stroke(),r.restore()}var io=r=>r*r*(3-2*r),Qc=(...r)=>new V(...r),Me=class{constructor(t,e,n=1){this.hand=n;let{L:i,W:s,mode:o}=t.bed,a=.57,c=Math.PI/2,h=this.path=new hn;h.moveTo(-i,-s-a),h.lineTo(i,-s-a),h.absarc(i,-s,a,-c,0,!1),h.lineTo(i+a,s),h.absarc(i,s,a,0,c,!1),h.lineTo(-i,s+a),h.absarc(-i,s,a,c,2*c,!1),h.lineTo(-i-a,-s),h.absarc(-i,-s,a,2*c,3*c,!1),this.length=h.getLength(),this.dist=this.goal=this.spot(t);let l=this.at(this.dist);this.x=l.x,this.z=l.y,this.last=e,this.zoom=1,this.height=1.05,this.floor=o==="eight"?-.78:-.822,this.lean=0,this.gait=0,this.moving=!1,this.step=0,this.stride=0}at(t){return this.path.getPoint((t/this.length%1+1)%1)}angle(t){let e=this.at(this.dist),n=t.cue.x-e.x,i=t.cue.z-e.y;return Math.atan2(i,n)-Math.asin(this.hand*.155/Math.hypot(n,i))}spot(t,e=t.angle){let{x:n,z:i}=t.cue,s=Math.cos(e),o=Math.sin(e),a=l=>(l.y-i)*s-(l.x-n)*o+this.hand*.155,c=0,h=this.length;for(let l=1;l<=64;l++){let u=l*this.length/64;if(a(this.at(c))>=0&&a(this.at(u))<=0){h=u;break}c=u}for(let l=0;l<24;l++){let u=(c+h)/2;a(this.at(u))>0?c=u:h=u}return(c+h)*.5}target(t,e){let n=this.length,i=this.spot(t,e)-this.dist;this.goal=this.dist+i-n*Math.round(i/n),this.selected=this.moving=!0}stop(){this.selected=this.moving=!1,this.time=null,this.goal=this.dist,this.stride=0,this.held=0,this.manualStep=0}cycle(){this.first?(this.first=!1,this.profile=!0):this.profile?this.profile=!1:this.first=!0}get nextView(){return this.first?"侧拍":this.profile?"跟拍":"人眼"}move(t,e){if(!t&&!e)return;(this.selected||this.held)&&this.stop();let n=-t*.0032;this.dist+=n,this.goal=this.dist,this.manualStep=(this.manualStep||0)+n,this.height=F(this.height+e*.0027,.73,1.86),this.moving=!!this.manualStep}hold(t,e){this.stop(),this.last=e,this.dist+=t*.045,this.goal=this.dist,this.held=t,this.moving=!0}walkTo(t){let e=F((t-this.last)*.001,0,.065);this.last=t;let n=this.dist;if(this.time!=null){let o=this.duration?F((t-this.time)/this.duration,0,1):1;this.dist=this.start+(this.goal-this.start)*io(o),o>=1&&(this.time=null)}else if(this.held)this.dist+=this.held*.62*e,this.goal=this.dist;else if(this.selected){let o=this.goal-n;this.dist+=F(o*(1-Math.exp(-e*8)),-.95*e,.95*e),Math.abs(this.goal-this.dist)<.002&&(this.dist=this.goal)}let i=this.dist-n+(this.manualStep||0);this.manualStep=0,this.step+=Math.abs(i)*Math.PI/.28,this.stride=i&&e?F(i/e,-1,1):0,this.gait+=(this.stride-this.gait)*(1-Math.exp(-e*14)),this.moving=!!(this.held||this.goal!==this.dist||this.stride);let s=this.at(this.dist);return this.x=s.x,this.z=s.y,e}face(t,e){this.lean=io(F(e*1.42,0,1));let n=Math.atan2(-this.x,-this.z),i=Math.atan2(t.dx,t.dz)-n;this.yaw=n+Math.atan2(Math.sin(i),Math.cos(i))*this.lean}stroll(t,e,n){this.walkTo(n),this.face(e,0);let i=t.camera;this.eye=i.position.clone(),this.q=i.quaternion.clone(),this.fov=i.fov}frame(t,e,n,i){let{camera:s}=t;this.walkTo(n),this.face(e,i);let o=this.at(this.dist),a=Math.atan2(e.x-o.x,e.z-o.y)-this.yaw;this.glance=F(Math.atan2(Math.sin(a),Math.cos(a)),-.66,.66),this.nod=F(Math.atan2(.79,Math.hypot(e.x-o.x,e.z-o.y))-.12,.16,.52);let c=Math.sin(this.yaw),h=Math.cos(this.yaw),l=s.aspect<.88,u=(l?2.45:1.94)/this.zoom,f=u*(l?.49:.56),d=.014*this.stride*Math.sin(this.step*2),p=Qc(o.x+c*2.18,.25,o.y+h*2.18);if(s.position.set(o.x-c*u-h*f,this.height+d+(l?.24:.06)-.28*this.lean,o.y-h*u+c*f),s.fov=l?63:49,s.lookAt(p),s.updateMatrixWorld(),s.updateProjectionMatrix(),this.first){let m=F(.86+(this.height-1.05)*.34,.69,1.11);s.position.set(o.x+c*.092,m+d,o.y+h*.092),s.fov=F((l?89:68)/this.zoom,38,102),s.lookAt(0,-.095,0),s.updateMatrixWorld(),s.updateProjectionMatrix()}if(this.profile){let m=(l?1.42:1.28)/this.zoom;s.position.set(o.x+(c*.69-h*.85*this.hand)*m,this.height-.23+d,o.y+(h*.69+c*.85*this.hand)*m),s.fov=l?54:42,s.lookAt(o.x+c*.15,.65-.24*this.lean,o.y+h*.15),s.updateMatrixWorld(),s.updateProjectionMatrix()}this.eye=s.position.clone(),this.q=s.quaternion.clone(),this.fov=s.fov,t.units=.002}};var be="杆杆响袋桌球",so="杆杆响袋，越打越带派。";var _i="#ffd17e",Is="#71edc4",gn="#fff9e9",th="#a3c6be",Ps="#071f1e",Ls=(r,t,e)=>t>=r.x&&e>=r.y&&t<r.x+r.w&&e<r.y+r.h,xn=r=>r.map(t=>t&&t.slice()),vi=class{constructor(t,e,n){this.g=t,this.points=xn(e),this.exit=n,this.order=Ii(t),this.selected=0,this.history=[],this.message=""}async importPhoto(){var t;if(this.pick){try{let e=await this.pick();if(!e)return;this.photo=new Pn(this.g,e),this.palette=null,this.drag=null}catch(e){this.message=e.message||"选图失败，可继续手动摆球",this.photo&&(this.photo.message=this.message)}(t=this.repaint)==null||t.call(this)}}commit(t){this.history.length>=40&&this.history.shift(),this.history.push(this.points),this.points=t,this.palette=null,this.message=""}replace(t){this.commit(t),this.selected=0}moveBall(t,e){let n=Ee(this.g,this.points,t,...e);if(n){this.message=n;return}let i=xn(this.points);i[t]=e,this.commit(i)}start(t,e){this.message="";let n=this.buttons.find(s=>Ls(s,t,e));if(this.photo&&(n==null?void 0:n.corner)!=null){this.drag={corner:n.corner};return}if(this.photo&&!n)return;if(n&&n.i==null){this.drag={hit:n},this.palette=null;return}if(!n&&!Ls(this.table,t,e))return;let i=n==null?void 0:n.i;if(!n){let s=Math.max(14,this.g.bed.r*this.scale*1.45);this.points.forEach((o,a)=>{if(!o)return;let[c,h]=this.xy(o),l=Math.hypot(t-c,e-h);l<s&&(i=a,s=l)})}if(this.imported&&(n==null?void 0:n.i)!=null)this.palette=i;else if(this.imported&&this.palette!=null&&i!=null&&i!==this.palette){let s=xn(this.points),o=this.palette;if(this.palette=null,i===0&&!s[o]){this.message="请先放好白球，再交换球号";return}[s[i],s[o]]=[s[o],s[i]],this.commit(s),this.selected=o;return}else this.palette=null;i!=null&&(this.selected=i),this.drag={x:t,y:e,id:this.selected,pick:i!=null}}move(t,e){let n=this.drag;if((n==null?void 0:n.corner)!=null){this.photo.move(n.corner,t,e);return}n&&!n.hit&&Math.hypot(t-n.x,e-n.y)>3&&(n.p=this.world(t,e))}end(t,e){let n=this.drag;if(n){if(this.drag=null,n.corner!=null){this.photo.move(n.corner,t,e),this.photo.scan();return}if(n.hit){Ls(n.hit,t,e)&&n.hit.action();return}(!n.pick||n.p||Math.hypot(t-n.x,e-n.y)>4)&&(this.palette=null,this.moveBall(n.id,this.world(t,e)))}}draw(t,e,n,i,s){var G;let{g:o,points:a,selected:c}=this,{L:h,W:l,r:u}=o.bed,f=e>n;this.buttons=[],t.fillStyle="#071d1b",t.fillRect(0,0,e,n);function d(A,D,B,X,it,Y=9){t.beginPath(),t.moveTo(A+Y,D),t.arcTo(A+B,D,A+B,D+X,Y),t.arcTo(A+B,D+X,A,D+X,Y),t.arcTo(A,D+X,A,D,Y),t.arcTo(A,D,A+B,D,Y),t.closePath(),t.fillStyle=it,t.fill()}function p(A,D,B,X=14,it=gn,Y="center",Z=!1){t.textAlign=Y,t.textBaseline="middle",t.fillStyle=it,t.font=(Z?"bold ":"")+X+"px sans-serif",t.fillText(A,D,B)}function m(A,D,B,X,it=!1){t.beginPath(),t.arc(A,D,B,0,Math.PI*2),it?(t.strokeStyle=X,t.lineWidth=2,t.stroke()):(t.fillStyle=X,t.fill())}let g=(A,D,B,X,it,Y,Z=!1)=>{d(A,D,B,X,Z?_i:"#19443d",10),p(it,A+B/2,D+X/2+1,15,Z?Ps:gn,"center",!0),this.buttons.push({x:A,y:D,w:B,h:X,action:Y})},_=J(o)?"中八":"斯诺克";if(p(be,18,i+17,19,_i,"left",!0),this.photo){this.photo.draw(t,e,n,i,s,p,g,this);return}if(this.pick){let A=f?e-20:Math.min(e-16,268);g(A-92,i+1,92,33,"导入球形",()=>this.importPhoto())}p("自由摆球   ·   "+_+"   /   "+(a.filter(Boolean).length-1)+" 颗目标球",18,i+42,14,th,"left");let S=f?Math.min(e*.43,445):Math.min(e,510),x=f?e-S:(e-S)/2,v=i+67,b=f?n-s-18:n-s-232,M=f?e-S:e,E=this.scale=Math.min((M-48)/2/(f?h:l),(b-v-24)/2/(f?l:h)),y=M/2,w=(v+b)/2,C=this.xy=([A,D])=>f?[y+A*E,w+D*E]:[y-D*E,w+A*E];this.world=(A,D)=>f?[(A-y)/E,(D-w)/E]:[(D-w)/E,(y-A)/E];let T=(f?h:l)*E,R=(f?l:h)*E;this.table={x:y-T-12,y:w-R-12,w:T*2+24,h:R*2+24},d(y-T-14,w-R-14,2*T+28,2*R+28,"#694337",16),d(y-T-6,w-R-6,2*T+12,2*R+12,J(o)?"#18779a":"#158160",9),d(y-T,w-R,T*2,R*2,J(o)?"#115f80":"#10654a",3);let I=(A,D,B)=>{t.strokeStyle=B,t.lineWidth=1,t.beginPath(),t.moveTo(...A),t.lineTo(...D),t.stroke()};for(let A=-3;A<4;A++){let D=h*A/4;I(C([D,-l]),C([D,l]),A?"#ffffff24":"#ffffff52");for(let B of[-1,1])m(...C([D,B*(l+10/E)]),1.6,_i)}for(let A=-1;A<2;A++)I(C([-h,l*A/2]),C([h,l*A/2]),A?"#ffffff24":"#ffffff52");for(let A of[-1,1])for(let D of[-1,0,1])m(...C([h*D,l*A]),o.bed.hole*E+.8,"#031716");let L=(A,D,B,X,it)=>{let Y=o.balls[A];if(it&&m(D,B,X+3,_i,!0),m(D+.7,B+1,X,"#00151380"),m(D,B,X,Y.tint),Y.id>8)for(let Z of[-1,1])t.save(),t.beginPath(),t.arc(D,B,X,0,2*Math.PI),t.clip(),t.fillStyle=gn,t.fillRect(D-X,B+Z*.57*X,2*X,Z*X),t.restore();Y.id&&X>=6?(m(D,B,X*.6,gn),p(Y.id,D,B+.4,Math.min(X*.91,12),Ps,"center",!0)):X>10&&!J(o)&&A>=7&&p(A-6,D,B,10,gn,"center",!0),m(D-X*.32,B-X*.52,X*.15,"#ffffff99")},P=(G=this.drag)==null?void 0:G.p;a.forEach((A,D)=>{A&&(!P||D!==c)&&L(D,...C(A),u*E,D===c)});let z="";if(P){let[A,D]=C(P);z=Ee(o,a,c,...P);let B=z?"#ff947e":Is;I([A-24,D],[A+24,D],B),I([A,D-24],[A,D+24],B),L(c,A,D,u*E,!1),m(A,D,u*E+5,B,!0),D>v+47&&(m(A,D-37,21,Ps),L(c,A,D-37,15,!1))}let U=f?(v+b)/2-126:n-s-209,O=Et(o,c)+(!J(o)&&c>=7?" "+(c-6):"");p(z||this.message||"已选"+O+" · 拖动球，或选球后点台面",x+S/2,U+4,14,z||this.message?"#ffb18b":Is);let H=S-32,k=x+16,q=this.order.length/2,$=H/q;this.order.forEach((A,D)=>{let B=k+$*(D%q),X=U+21+Math.floor(D/q)*38;d(B+1,X,$-2,35,c===A?"#816234":a[A]?"#28554e":"#102e2c",7),L(A,B+$/2,X+17,Math.min(13,$*.38),!1),a[A]&&m(B+$-6,X+5,2,Is),this.buttons.push({x:B,y:X,w:$,h:37,i:A})});let N=(H-14)/3;g(k,U+103,N,38,"收起此球",()=>{if(this.palette=null,!c){this.message="母球需要留在台面上";return}if(!a[c])return;let A=xn(a);A[c]=null,this.commit(A)}),g(k+N+7,U+103,N,38,"只留白球",()=>this.replace(a.map((A,D)=>D?null:A))),g(k+2*N+14,U+103,N,38,"摆满全台",()=>this.replace(Xe(new bt(o.bed.mode)))),g(k,U+150,N*.74,45,"取消",()=>this.exit(null)),g(k+N*.74+7,U+150,N*.88,45,"撤销",()=>{this.history.length?this.points=this.history.pop():this.message="已经是最初的球形"}),g(k+N*1.62+14,U+150,N*1.38,45,"保存并开练",()=>{if(!qe(o,a)){this.message=a.filter(Boolean).length<2?"先摆一颗目标球":"请移开重叠或贴近袋口的球";return}this.exit(xn(a))},!0)}};var ro="xiangdai.table.1",Ds=()=>({x:0,y:0}),ee=new V,eh=2e3,nh=520,ih=180;function sh(r,t){var d,p,m,g,_;let e=r.fixed,n=r.game,i=r.gaze;if(!e||!i||!n||i.manual)return!0;let s=(d=e.lastLook)!=null?d:t,o=F((t-s)/1e3,0,.1);e.lastLook=t;let a=n.report,c=e.x+Math.cos(e.a)*1.2,h=e.z+Math.sin(e.a)*1.2,l=(a==null?void 0:a.first)!=null?(p=n.balls)==null?void 0:p[a.first]:null;if(l&&l!==n.cue&&!l.down&&!((m=a.pots)!=null&&m.some(S=>S.i===a.first))?(c=l.x,h=l.z):n.cue&&!n.cue.down&&Math.hypot(n.cue.x-e.x,n.cue.z-e.z)>.75&&(c=n.cue.x,h=n.cue.z),ee.set(c,.028,h),(_=(g=r.camera)==null?void 0:g.updateMatrixWorld)==null||_.call(g),ee.project(r.camera),!Number.isFinite(ee.x)||!Number.isFinite(ee.y))return!0;if(!(Math.abs(ee.x)<1.02&&Math.abs(ee.y)<1.02&&ee.z<1))return!1;let f=1-Math.exp(-Math.max(o,.016)/.16);return i.yaw=F(i.yaw+ee.x*.45*f,-.3,.3),i.tilt=F(i.tilt-(ee.y-.1)*.35*f,-.02,.08),i.manual=!1,!0}var _n=class{constructor(t,e,n){var a,c,h,l,u,f;this.api=t,this.view=e,this.audio=n,this.tables={},this.panel="",this.message="",this.spin=Ds(),this.power=68,this.assist=!1,this.sound=!0,this.restance=!1,this.voices={ref:"m",coach:"f"},this.cueIndex=0,this.config={...Ri},this.book={wins:0,frames:0,drills:{},tests:[]};let i;try{i=JSON.parse(t.getStorageSync(ro)||"null")}catch(d){}this.tips=new Ln(i==null?void 0:i.tips,i==null?void 0:i.autoChalk);let s=(i==null?void 0:i.mode)==="snooker"?"snooker":"eight";this.select(s),(i==null?void 0:i.real)!==!1&&((c=(a=this.view).setRoom)==null||c.call(a,!0,!!(i!=null&&i.real))),this.savedShapes={};for(let d of["eight","snooker"]){let p=(h=i==null?void 0:i.savedShapes)==null?void 0:h[d];p&&qe(new bt(d),p)&&(this.savedShapes[d]=p)}let o=this.g;if(((l=i==null?void 0:i.balls)==null?void 0:l.length)===o.balls.length&&i.balls.every(d=>Number.isFinite(d.x+d.z))&&Number.isFinite(i.angle)){for(let d of["balls","shots","angle","report","drill","match"])o[d]=i[d];for(let d of["sound","power","spin","book","config","message"])i[d]!=null&&(this[d]=i[d])}i!=null&&i.tips?this.assist=!!i.assist:(this.config.guide=!1,(u=o.drill)!=null&&u.solo&&(o.drill.coaching=!1),o.match&&(o.match.guide=!1)),Ur(o),Jr(o)&&(this.placing=!0,this.view.preset("top")),this.view.cueIndex=this.cueIndex=Wt(i==null?void 0:i.cueIndex),this.side=(i==null?void 0:i.side)==="left"?"left":"right";for(let d of["ref","coach"]){let p=(f=i==null?void 0:i.voices)==null?void 0:f[d];Object.keys(Oe).includes(p)&&(this.voices[d]=p)}this.effects=(d,p,m,g,_,S)=>{var x,v;this.sound&&this.audio.play(d,p,m,g,_,S,this.mode==="eight",this.panel==="acoustics"?null:(v=(x=this.view).listener)==null?void 0:v.call(x,m,_))},this.botTime=Date.now()+1300}chooseCue(t){this.view.cueIndex=this.cueIndex=Wt(t),this.save()}chooseVoice(t,e){var n,i;!["ref","coach"].includes(t)||!Object.keys(Oe).includes(e)||(this.voices[t]=e,(i=(n=this.audio).silence)==null||i.call(n),e!=="off"&&(this.sound=!0,this.audio.unlock(),this.announce(t,t==="ref"?"break":"zone")),this.save())}announce(t,e){var i,s;let n=this.voices[t];!this.sound||n==="off"||!e||(s=(i=this.audio).speak)==null||s.call(i,n,e,()=>{var o;this.message="语音播放失败，已保留文字提示",(o=this.wake)==null||o.call(this)})}select(t){var n,i;let e=this.g=(i=(n=this.tables)[t])!=null?i:n[t]=new bt(t);this.mode=t,e.sound=(...s)=>this.effects(...s),this.view.load(e),this.view.preset("cue"),this.restance=!1}save(){if(this.g.moving||this.shot||this.movie||this.botMove)return;let{balls:t,angle:e,shots:n,report:i,drill:s,match:o}=this.g,{mode:a,sound:c,assist:h,power:l,spin:u,book:f,config:d,message:p}=this,m=o&&{...o,log:o.log.slice(-24).map(({report:g,..._})=>_)};try{this.api.setStorageSync(ro,JSON.stringify({mode:a,sound:c,assist:h,power:l,spin:u,book:f,config:d,message:p,tips:this.tips.levels,autoChalk:this.tips.automatic,savedShapes:this.savedShapes,real:!!this.view.real,voices:this.voices,cueIndex:this.cueIndex,side:this.side,balls:t,angle:e,shots:n,report:i,drill:s,match:m}))}catch(g){this.message="本机未能存档，请检查可用空间"}}start(t,e=0,n=[]){var o,a;(a=(o=this.audio).silence)==null||a.call(o);let i=this.g,s=i.match;this.resetInput(),this.view.preset("cue"),this.restance=!1,this.panel="",this.movie=null,this.placing=!1,this.message="",this.spin=Ds(),this.power=this.mode==="eight"?68:45,t==="cpu"||t==="local"||t==="next"?(t!=="next"&&(this.config.kind=t),Cn(i,this.config,t==="next"?s:null),this.message=Br(i.match),this.announce("ref","break"),this.botTime=Date.now()+1e3,this.view.playerLed!=null&&(this.view.playerLed=!0,dt(i)||this.view.walkAround())):t==="lesson"||t==="exam"?(ci(i,e,t==="exam",n),this.power=32):(i.reset(),i.match=null,i.drill=null,this.view.playerLed!=null&&(this.view.playerLed=!0,this.view.walkAround())),this.save()}editBoard(t=Xe(this.g)){this.resetInput(),this.panel="",this.placing=!1,this.editor=new vi(this.g,t,e=>{this.editor=null,e?(this.savedShapes[this.mode]=e,this.practice(e)):this.panel="solo"}),this.editor.pick=this.pick,this.editor.repaint=this.wake}practice(t,e=-1,n=!1){var o,a;let i=this.g,s=n&&i.report;if(n){if(!ir(i))return}else if(!js(i,t||$s(i,e),e))return;(a=(o=this.audio).silence)==null||a.call(o),this.resetInput(),this.view.preset("cue"),this.restance=!1,this.panel="",this.placing=!1,this.power=s?s.power:32,this.spin=s?{x:s.side,y:s.top}:Ds(),this.message="",this.save()}chalk(t=Date.now()){var e,n;!this.ready||this.hand||(e=this.view.walk)!=null&&e.defer||this.orbit||this.view.detail||((n=this.view.walk)==null||n.stop(),this.tips.start(this.cueIndex,t),this.effects("chalk",1.8,0,0,0,0))}set side(t){this._side=t==="left"?"left":"right",this.view&&(this.view.hand=this._side==="left"?-1:1)}get side(){return this._side||(this._side="right")}setSide(t){this.side=t,this.message=t==="left"?"运杆改到左侧":"运杆改到右侧",this.save()}get locked(){var t;return!!(this.view.entry||this.tips.job||this.g.moving||this.shot||(t=this.returns)!=null&&t.length||this.cine)}get ready(){var t,e;return!this.editor&&!this.locked&&!this.movie&&!dt(this.g)&&((t=this.g.match)==null?void 0:t.winner)==null&&!((e=this.g.drill)!=null&&e.done)}get guide(){var t,e;return(t=this.g.drill)!=null&&t.solo?this.g.drill.coaching:!((e=this.g.drill)!=null&&e.exam)&&(this.g.match?this.g.match.guide:this.assist)}resetInput(){var t,e;((t=this.drag)!=null&&t.step||(e=this.drag)!=null&&e.walking)&&this.view.stopWalk(),this.hand=null,this.drag=null,this.stroke=0}put(t,e){!this.placing||!this.ready||this.g.match&&!this.g.match.hand||(this.placeError=!Qr(this.g,this.view,t,e),this.message=this.placeError?"请在可摆区域内选择空位":"母球已就位")}confirmPosition(t){if(!(!this.placing||!this.ready)){if(!eo(this.g,t)){this.save();return}this.placing=!1,this.placeError=!1,this.message="",this.restance=!1,this.view.preset("top"),this.view.playerLed&&!dt(this.g)&&this.view.walkAround(),this.save()}}hint(){let t=this.g.drill,e=t==null?void 0:t.solution;!e||t.exam||!this.ready||(t.solo&&(t.coaching=!0),t.hinted=!0,this.g.angle=e.angle,this.spin={x:e.side,y:e.top},this.view.station&&(this.view.stand(),this.view.walk.target(this.g,e.angle)),this.power=e.power,this.message="已对准参考线 · 力度 "+e.power+"%",this.save())}replay(t=!1){var n,i,s;if(this.locked||(n=this.g.drill)!=null&&n.exam&&!this.g.drill.done)return;let e=t?this.g.drill.solo?tr(this.g):Hr(this.mode,this.g.drill.index,this.g):this.g.report;!(e!=null&&e.start)||this.movie||((s=(i=this.audio).silence)==null||s.call(i),this.restoreReplay=this.view.saveView(),this.movie=new pi(e),this.panel="",this.placing=!1,this.view.preset("top"),this.resetInput(),this.resetMovieBalls())}resetMovieBalls(){var e,n;let t=this.movie.source.rotations;(n=(e=this.view.active)==null?void 0:e.balls)==null||n.forEach(({ball:i,orientation:s},o)=>{t!=null&&t[o]?i.quaternion.fromArray(t[o]):i.quaternion.copy(s)})}selectTrial(t){let e=this.movie.atContact;this.movie.select(t)&&(this.resetMovieBalls(),e&&this.movie.source.firstTime&&(this.movie.playing=!1,this.seekMovie(this.movie.source.firstTime)))}seekMovie(t){this.movie.seek(t,null,(e,n)=>this.view.roll(n,e),()=>this.resetMovieBalls())}exitReplay(){var t;this.movie=null,this.botTime=Date.now()+1100,(t=this.restoreReplay)==null||t.call(this),this.restoreReplay=null}fire(t=null,e=!1,n=Date.now()){var i,s;if(!(!e&&(!t||!(t.draw>0&&t.speed>0)))&&!(this.panel||this.editor||this.orbit||this.view.scanning||this.view.walk||this.view.detail||this.placing||this.locked||this.movie||!e&&!this.ready)){if(Zt(this.g)&&this.g.match.call<0){this.panel="call",this.resetInput();return}(s=(i=this.audio).silence)==null||s.call(i),this.resetInput(),t&&(this.power=t.power),this.shot={input:t,start:n,duration:t?F(t.gap*1e3/(.45+.055*t.power),12,62):508,bot:e},this.restance=!0,this.cine={phase:"watch",at:n};try{this.fromSpot=new Me(this.g,n).spot(this.g)}catch(o){this.fromSpot=null}this.message=""}}archive(){let{match:t,drill:e}=this.g,n=this.book;if((t==null?void 0:t.winner)!=null&&!t.recorded&&(t.recorded=!0,n.frames++,t.winner===0&&n.wins++),e!=null&&e.done&&!e.solo&&!e.recorded){if(e.recorded=!0,e.exam){if(e.results.length===pn){let{score:i,grade:s,recommend:o,sections:a}=Fr(e.results);n.tests.unshift({score:i,grade:s,recommend:o,sections:a,mode:this.mode}),n.tests.length=Math.min(10,n.tests.length)}}else if(e.result.success){let i=this.mode+e.index;n.drills[i]=(n.drills[i]||0)+1}}this.save()}giveUp(){Ys(this.g),this.message=As(this.g),this.panel="",this.archive(),this.announce("ref",fi(this.g))}finish(t){var s,o;let e=this.g,n=e.match;if(n){let a=In(e);this.message=As(e,a),this.announce("ref",fi(e,a)),n.log.length>24&&n.log.shift()}else(s=e.drill)!=null&&s.solo?(nr(e),this.message=e.drill.info):e.drill?(ui(e),this.message=e.drill.info):this.message=kr(e)||"本杆未进 · 试试调整角度";((o=e.report.tip)==null?void 0:o.slip)>.04&&(this.message="偏杆打滑 · 请擦巧粉  "+this.message),n||this.announce("coach",fi(e));let i=n?n.returns:e.report.pots.some(a=>!a.i)?[0]:[];this.returns=i.map(a=>{let c=e.report.pots.find(h=>h.i===a);return{i:a,from:c?e.bed.pockets[c.p]:e.report.start[a]?{x:e.report.start[a][0],z:e.report.start[a][1]}:e.balls[a],progress:0}}),this.botMove&&(this.power=this.botMove.power,this.spin=this.botMove.spin,this.botMove=null,this.view.playerLed&&!dt(e)&&(n==null?void 0:n.winner)==null&&(this.restance=!1,this.cine=null,this.view.preset("free"),this.view.walkAround())),$r(e)&&(this.cine=null,this.restance=!1,this.resetInput(),this.placing=!0,this.placeError=!1,this.view.preset("top")),this.botTime=t+1900+this.returns.length*640,this.archive()}advance(t,e){var o,a,c,h,l,u,f,d,p;let n=this.g,i=this.view,s=this.movie;if(i.entry&&i.bend!=null&&t-i.bend>=1250&&(i.entry=null,i.bend=null),this.tips.job)return this.tips.advance(t)&&(this.message="已擦巧粉 · 偏杆抓力恢复",this.save()),!!this.tips.job;if(this.tips.needsChalk(this.cueIndex)&&!i.visit&&this.ready&&!this.placing&&!this.panel&&!this.drag&&!this.hand&&!((o=i.walk)!=null&&o.moving)&&!i.scanning&&!i.detail&&!this.orbit)return this.chalk(t),!0;if(i.walk&&!i.walk.defer&&!this.locked&&!dt(n))return!!(i.walk.moving||i.rise);if(this.panel||this.editor||this.orbit||i.detail)return!1;if(s)return s.playing&&s.seek(s.time+e*s.speed,this.effects,(m,g)=>i.roll(g,m)),s.playing;if((a=this.returns)!=null&&a.length){let m=this.returns[0];m.progress+=e/.64,m.progress>=1&&this.returns.shift()}if(i.walk&&!i.walk.defer&&(dt(n)||((c=n.match)==null?void 0:c.winner)!=null||(h=n.drill)!=null&&h.done)&&i.preset("top"),dt(n)&&!this.locked&&t>=this.botTime){this.botMove={power:this.power,spin:this.spin};let m=Js(n);n.angle=m.angle,n.match.call=Zt(n)?m.p:-1,this.spin={x:m.side,y:m.top},this.power=m.power,this.fire(null,!0,t)}if(this.hand&&(this.hand.advance(t),this.stroke=this.hand.gap-xi(this.power)),this.shot){let{start:m,input:g,duration:_,bot:S}=this.shot,x=t-m;this.stroke=qr(this.power,x/1e3,g,_/1e3),x>=_&&(this.shot=null,this.stroke=0,i.mode==="cue"&&i.lock(this.spin,t),g?this.tips.apply(n,this.cueIndex,this.power,this.spin):n.strike(this.power,this.spin.x,this.spin.y),(l=i.active)!=null&&l.balls&&(n.report.rotations=i.active.balls.map(v=>v.ball.quaternion.toArray())),g&&(n.report.stroke={draw:g.draw,speed:g.speed}),!S&&this.power>22&&((f=(u=this.api).vibrateShort)==null||f.call(u,{type:this.power>70?"heavy":this.power>45?"medium":"light",fail(){}})),this.elapsed=0,e=0)}if(n.moving){for(this.elapsed+=e;this.elapsed>=Ct&&n.moving;)n.tick(),i.roll(Ct,n),this.elapsed-=Ct;n.moving||this.finish(t)}return this.restance&&!this.panel&&!this.orbit&&!i.detail&&(i.station?i.standIfDue(t,!0)&&(this.restance=!1,this.cine=null,(dt(n)||((d=n.match)==null?void 0:d.winner)!=null||(p=n.drill)!=null&&p.done)&&i.preset("top")):this.settle(t,e)),!!(this.locked||this.hand||i.rise||i.bend||dt(n))}settle(t,e){var o,a,c;let n=this.view,i=this.g;if(this.panel||this.orbit||n.detail){this.cine=null;return}if(this.placing){n.preset("top"),this.restance=!1,this.cine=null;return}let s=this.cine;if(!s||s.phase==="watch"){let h=s?s.at:t;this.cine=s||{phase:"watch",at:h};let l=sh(n,t),u=(o=i.report)==null?void 0:o.first,d=!(u==null||u<0)&&!!((a=i.report.pots)!=null&&a.some(m=>m.i===u)),p=!l&&t-h>380;if(!d&&!p&&t-h<eh)return;n.preset("top"),n.insets={top:42,bottom:24},this.cine={phase:"overview",at:t};return}if(s.phase==="overview"){if(i.moving||this.shot)return;n.stroll(t,this.fromSpot),this.cine={phase:"stroll",at:t},this.message="选手走向出杆位…";return}if(s.phase==="stroll"){if(!!((c=n.walk)!=null&&c.moving)&&t-s.at<(n.walk.duration||0)+500||t-s.at<nh)return;this.cine={phase:"drop",at:t},this.message="已就位 · 准备俯身";return}t-s.at<ih||(n.lower(t),this.restance=!1,this.cine=null,this.message="")}next(){let t=this.g.drill,e=this.g.match;if((e==null?void 0:e.winner)!=null)return this.start(ge(e)?e.kind:"next");if(t!=null&&t.done){if(t.solo)return this.practice(t.initial,t.index);if(t.exam){if(t.results.length===pn){this.panel="record";return}this.start("exam",t.index+1,t.results)}else this.start("lesson",(t.index+1)%te.length)}}};var vn={y:1.312,spacing:.586,across:.202,width:.514,depth:.322},yi=22,Mx=Ot.map(r=>new mt(r.shaft));var yn=`
uniform samplerCube roomImage;
uniform float roomSize;
const float panelY=${vn.y};
const vec2 pitch=vec2(${vn.spacing},${vn.across});
const vec2 cellHalf=vec2(${vn.width*.5},${vn.depth*.5});

// Parallax-correct room lookup. Reflected rays originate on each ball,
// not at the centre of the room. Camera and ball motion change the ray.
vec3 roomRay(vec3 p,vec3 d,float mip){
  if(roomSize<1.)return vec3(.042,.036,.031);
  float span=mix(4.8,6.54,loftMode);
  vec3 walls=vec3(span,2.84,span);
  vec3 extent=mix(vec3(-span,-.8,-span),walls,step(vec3(0.),d));
  vec3 invD=(step(vec3(0.),d)*2.-1.)/max(abs(d),vec3(.00001));
  vec3 t=(extent-p)*invD;
  vec3 dir=p+d*min(min(t.x,t.z),t.y)-vec3(0.,.03,0.);
  return textureLod(roomImage,dir,mip).rgb;
}
vec3 lightRig(vec3 p,vec3 d,float blur){
  vec2 hit=p.xz+d.xz*((panelY-p.y)/max(.01,d.y));
  vec2 centre=vec2((clamp(floor(hit.x/pitch.x),-2.,1.)+.5)*pitch.x,pitch.y);
  vec2 edge=abs(vec2(hit.x,abs(hit.y))-centre)-cellHalf;
  vec2 spread=vec2(blur);
  if(blur<.01)spread+=fwidth(hit)*.38;
  spread=clamp(spread,.004,.11);
  vec2 area=1.-smoothstep(-spread,spread,edge);
  float border=length(max(edge,vec2(0.)));
  float halo=exp(-border*11.);
  float lamps=area.x*area.y*(1.-.19*length(edge+cellHalf));
  float cover=1.-smoothstep(0.,.032,max(abs(hit.x)-1.18,abs(hit.y)-.416));
  return smoothstep(.05,.26,d.y)*vec3(lamps,halo,cover);
}
`,oo=yn+`
uniform vec4 centres[${yi}],pigments[${yi}],spins[${yi}];
uniform vec4 cueOrigin,palm,head;
uniform vec3 cueRay,cueWood;
uniform int count,ballSlot;
uniform float cueMarks;

vec3 enamel(vec3 base,float number,vec3 localDir,float blur,float lod){
  vec3 ivory=vec3(.987,.965,.888);
  // Six antipodal training marks are in object space. Apply the same
  // coverage function to the actual sphere and its reflected image.
  if(number<-.5){
    vec3 a=abs(localDir);
    float edge=max(a.x,max(a.y,a.z));
    float d=sqrt(max(0.,1.-edge*edge));
    float w=clamp(blur,.008,.12);
    float mask=(1.-smoothstep(.155-w,.155+w,d))*(1.-smoothstep(.10,.25,blur));
    return mix(base,vec3(.79,.025,.058),mask);
  }
  if(number<.5)return base;
  if(number>8.5)base=mix(base,ivory,smoothstep(.566-blur,.566+blur,abs(localDir.y)));
  vec2 uv=vec2(localDir.x*sign(localDir.z),localDir.y);
  float badge=1.-smoothstep(.422-blur,.422+blur,length(uv));
  vec2 index=vec2(mod(number-1.,4.),floor((number-1.)/4.));
  vec2 address=(clamp(uv/.9+.5,.001,.999)+index)*.25;
  float digit=textureLod(nums,address,clamp(lod,0.,7.)).r;
  return mix(base,mix(ivory,vec3(.033,.031,.038),digit),badge);
}
// Ray against the actual shaft axis, using its tapers and tip radius.
float cueHit(vec3 p,vec3 d,out float along){
  vec3 a=cueOrigin.xyz-p;
  float f=dot(d,cueRay),k=max(1.-f*f,.00001);
  along=clamp((dot(a,d)*f-dot(a,cueRay))/k,0.,1.47);
  vec3 dp=a+along*cueRay;
  float front=dot(dp,d);
  float radius=cueOrigin.w+.007*along;
  float h2=radius*radius-dot(dp,dp)+front*front;
  return h2>0.&&front>0.?max(.00001,front-sqrt(max(0.,h2))):100.;
}
vec3 reflectedScene(vec3 p,vec3 d,vec3 n,float footprint,float lod,vec3 rig,out float shade,out vec3 bounce){
  vec3 radiance=roomRay(p,d,lod);
  radiance*=2.15*(1.-.96*rig.z);
  // Radiance in linear space, allowing the lamps to be brighter than white.
  radiance+=vec3(1.,.944,.827)*(15.8*rig.x+.31*rig.y);
  float limit=30.;
  // Intersect the actual playfield, rail nose and openings before distant walls.
  vec2 exitGap=table-sign(d.xz)*p.xz;
  vec2 rail=exitGap/max(abs(d.xz),vec2(.000001));
  float bound=max(.0001,min(rail.x,rail.y));
  float bedT=p.y/max(.000001,-d.y);
  if(d.y<0.&&bedT<bound){
    vec2 loc=p.xz+bedT*d.xz;
    float gap=length(table-abs(loc));
    float pocket=min(gap,length(vec2(loc.x,table.y-abs(loc.y))));
    float shadeAtEdge=smoothstep(.0,.07,min(table.x-abs(loc.x),table.y-abs(loc.y)));
    radiance=cloth*cloth*(.25+.21*shadeAtEdge)*smoothstep(hole*.65,hole,pocket);
    limit=bedT;
  }else if(p.y+bound*d.y<.043){
    vec2 loc=abs(p.xz+bound*d.xz);
    float opening=min(length(table-loc),length(vec2(loc.x,table.y-loc.y)));
    radiance=cloth*cloth*.39*smoothstep(.040,.092,opening);
    limit=bound;
  }
  float nearest=limit;
  int other=-1;
  shade=1.;bounce=vec3(0.);
  for(int i=0;i<${yi};i++){
    if(i>=count)break;
    if(i==ballSlot||centres[i].w<=0.)continue;
    vec3 delta=centres[i].xyz-p;
    float radius=centres[i].w;
    float dd=dot(delta,delta);
    float axis=dot(delta,d);
    float radial=radius*radius;
    float blocked=radial/max(dd,radial)*max(0.,dot(n,delta)*inversesqrt(max(dd,.00001)));
    shade*=1.-.55*blocked;
    bounce+=pigments[i].rgb*pigments[i].rgb*(.14*blocked);
    float h2=radial-dd+axis*axis;
    if(axis>0.&&h2>=0.){
      float dist=axis-sqrt(h2);
      if(dist>=-.0001&&dist<nearest){nearest=dist;other=i;}
    }
  }
  if(other>=0){
    vec3 normal=normalize(p+nearest*d-centres[other].xyz);
    vec4 q=spins[other];
    vec3 localDir=normal+2.*cross(q.xyz,cross(q.xyz,normal)-q.w*normal);
    vec4 paint=pigments[other];
    float gloss=clamp(footprint*nearest/centres[other].w,.002,.16);
    vec3 enamelCol=enamel(paint.rgb,other==0?-cueMarks:paint.a,localDir,gloss,log2(280.*gloss));
    // The reflected neighbour is also polished. Resolve its lamp image
    // using the incoming ray as the observer, without recursing into the rack.
    vec3 ray=reflect(d,normal);
    vec3 light=lightRig(p+nearest*d,ray,clamp(gloss*1.7,.012,.11));
    float fres=.048+.952*pow(1.-clamp(dot(-d,normal),0.,1.),5.);
    vec3 diffuse=sRGBTransferEOTF(vec4(enamelCol,1.)).rgb*(.52+.46*normal.y);
    vec3 shine=vec3(1.,.944,.827)*(15.8*light.x+.31*light.y);
    radiance=mix(diffuse,shine+vec3(.045)+cloth*cloth*.29*max(0.,-ray.y),fres);
  }
  // Proxy for the shooter's face and hair. The room probe is static, so
  // evaluating this silhouette here lets it move even while balls roll.
  if(head.w>0.){
    vec3 scale=vec3(1.,.78,.90);
    vec3 ray=d*scale,rel=(head.xyz-p)*scale;
    float depth=dot(rel,ray)/dot(ray,ray);
    vec3 at=depth*ray-rel;
    float chord=head.w*head.w-dot(at,at);
    if(chord>0.){
      float hit=depth-sqrt(chord/dot(ray,ray));
      if(hit>0.&&hit<nearest){
        vec3 point=hit*ray-rel;
        float upper=smoothstep(.031,.053,point.y);
        radiance=mix(vec3(.32,.145,.08),vec3(.022,.014,.011),upper)*(.73+point.y*3.);
        nearest=hit;
      }
    }
  }
  if(cueOrigin.w>0.){
    float shaftT;
    float dist=cueHit(p,d,shaftT);
    if(dist<nearest){
      vec3 dye=shaftT<.006?vec3(.20,.42,.49):shaftT<.020?vec3(.72,.62,.46):cueWood;
      radiance=dye*.8;
      nearest=dist;
    }
    if(palm.w>0.){
      vec3 offset=palm.xyz+.046*vec3(-cueRay.z,0.,cueRay.x)-p;
      float t=dot(offset,d);
      if(t>0.&&t<nearest&&length(offset-t*d)<.048)radiance=vec3(.013,.018,.024);
    }
  }
  return radiance;
}
`;var Ax=`${yn}
uniform vec3 stain;
uniform float axis;
void main(){
  vec3 v=normalize(cameraPosition-pos);
  vec3 N=normalize(norm);
  vec3 r=reflect(-v,N);
  vec2 p=axis<.5?pos.xz:pos.zx;
  float g=wood(p+vec2(axis,pos.y*1.47));
  if(stain.r>.88)g=mix(1.,g,.28);
  float h=smoothstep(-.34,.02,pos.y);
  float a=roomLight(pos)*(.27+.64*h)*(.75+.36*N.y+.1*N.z+.09*N.x);
  vec3 diffuse=stain*pow(g,1.55)*a;
  float spec=pow(1.-sat(dot(v,N)),4.);
  vec3 refl=vec3(.042,.039,.038)*(.4+.6*h);
  float band=exp(-sq((p.x+.94)/.47))+.8*exp(-sq((p.x-.74)/.67));
  refl+=vec3(.13,.113,.10)*(.22+band)*max(0.,r.y);
  vec3 lpos=pos+r*max(.1,(1.33-pos.y)/max(.07,r.y));
  float lamp=exp(-sq(lpos.z*1.9)-sq(lpos.x*.59))*smoothstep(.05,.55,r.y);
  refl+=lamp*vec3(.37,.34,.32);
  refl+=vec3(.8,.74,.63)*spec*.72;
  refl+=vec3(.35,.28,.22)*exp(-sq((r.y-.32)*11.))*h;
  vec3 reflected=roomRay(pos,r,3.1);
  float glaze=(.16+.28*spec)*smoothstep(-.32,-.04,pos.y);
  vec3 varnish=diffuse+refl*(.24+.24*h)+dust()*.011;
  varnish+=glaze*sqrt(reflected);
  gl_FragColor=vec4(varnish,1.);
}`,Cx=`${yn}
uniform vec3 tint;
void main(){
  vec3 v=normalize(cameraPosition-pos), N=normalize(norm);
  vec3 R=reflect(-v,N);
  float fres=pow(1.-sat(dot(v,N)),3.);
  float sparkle=.06*noise(pos.xz*vec2(180.,1200.))+.07*dust();
  float shine=.27+.33*smoothstep(-.18,.92,R.y)+.21*N.y;
  shine+=.16*cos(pos.x*19.+pos.z*16.+N.x*3.);
  shine+=.21*exp(-sq((R.z+.66)*9.))+.38*exp(-sq((R.y-.23)*13.));
  shine+=.32*exp(-sq((R.x-.29)*12.));
  shine+=.072*sin((pos.x*.55+pos.z)*61.);
  vec3 col=tint*(shine+sparkle)*(.58+.42*smoothstep(-.25,.04,pos.y));
  col+=vec3(.44,.39,.28)*(fres+max(0.,shine-.94));
  col=col*.83+tint*sqrt(roomRay(pos,R,2.6))*.57;
  gl_FragColor=vec4(col,1.);
}`,Rx=`
uniform vec3 tint;
uniform sampler2D nums;
uniform float num;
${oo}
void main(){
  vec3 n=normalize(norm),v=normalize(cameraPosition-pos);
  vec3 l=normalize(local);
  float footprint=max(length(dFdx(n)),length(dFdy(n)));
  float facing=sat(dot(n,v));
  vec3 base=enamel(tint,ballSlot==0?-cueMarks:num,l,max(.005,footprint*.62),log2(max(.5,footprint*263.)));
  // Fine surface wear rotates with the sphere, while the light stays fixed.
  vec3 polish=texture2D(grain,(l.xy*181.+l.z*119.)/512.).rgb-.5;
  vec3 r=reflect(-v,normalize(n+polish*.0032));
  float lod=clamp(log2(max(1.,roomSize*.49*footprint)),.25,5.4);
  vec3 rig=lightRig(pos,r,.008);
  float occlusion;
  vec3 nearby;
  vec3 env=reflectedScene(pos,r,n,footprint,lod,rig,occlusion,nearby);

  // Integrate the eight panels as area lights and include the blue/green
  // bounce from the local cloth. A narrower occlusion band seats the ball.
  float key=0.,weights=0.;
  for(int i=0;i<4;i++)for(int j=0;j<2;j++){
    vec3 emitter=vec3((float(i)-1.5)*pitch.x,panelY,(float(j)*2.-1.)*pitch.y);
    vec3 w=emitter-pos;
    float weight=1./dot(w,w);
    key+=weight*max(0.,(dot(n,normalize(w))+.14)/1.14);
    weights+=weight;
  }
  key/=weights;
  float heel=smoothstep(-1.,-.42,n.y);
  vec3 felt=cloth*cloth;
  vec3 surface=sRGBTransferEOTF(vec4(base,1.)).rgb;
  vec3 soft=vec3(.124,.137,.155)+vec3(.81,.786,.73)*key;
  soft+=vec3(.14,.15,.17)*(.5+.5*n.y);
  soft+=loftMode*vec3(.035,.049,.072)*(.48-.42*n.z);
  float low=1.-smoothstep(-.7,.12,n.y);
  soft+=low*felt*.54;
  float rim=min(table.x-abs(pos.x),table.y-abs(pos.z));
  soft*=.74+.26*smoothstep(.0,.1,rim);
  vec3 diffuse=(surface*(soft+nearby)+felt*low*.024+nearby*.14)*occlusion;
  diffuse*=.09+.91*heel;
  // Uncoated phenolic resin. Schlick reflectance, with a gentle
  // highlight shoulder instead of a white sprite or painted glints.
  float fres=.048+.952*pow(1.-facing,5.);
  vec3 colour=diffuse*(1.-fres)+env*fres*(.12+.88*heel);
  colour+=rig.y*vec3(.011,.010,.009)*occlusion;
  colour+=polish.r*.0026;
  colour=max(vec3(.0001),colour);
  vec3 bright=max(colour-.69,vec3(0.));
  colour=min(colour,vec3(.69))+.31*(1.-exp(-bright/.31));
  gl_FragColor=sRGBTransferOETF(vec4(colour,1.));
}`,Ix=`${yn}
uniform vec3 stain;
uniform float weave;
void main(){
  // Cylinder local Y follows its length. The grain moves through the bridge
  // with the shaft, while the strip reflection remains under the ceiling lamp.
  vec3 v=normalize(cameraPosition-pos),n=normalize(norm),R=reflect(-v,n);
  float a=local.y;
  float t=local.x*1000.+local.z*330.;
  float bend=.26*sin(a*17.+t*.41)+.26*noise(vec2(a*12.,t*.8));
  float fibre=noise(vec2(a*34.,(t+bend)*5.7));
  float vein=noise(vec2(a*7.,(t+bend)*1.6));
  float grain=.91+fibre*.27+vein*.18+.058*sin(4.6*t+bend*3.+a*21.);
  grain+=noise(vec2(a*62.,(t+bend)*14.))*.14+noise(vec2(a*287.,t*3.))*.065;
  if(weave<.5){
    float arch=t*.43-.6*cos(a*12.)+a*5.7;
    grain-=.20*pow(max(0.,cos(6.28*arch)),9.);
  }else if(weave>1.5){
    vec2 f=vec2(a*900.+t*1.8,a*900.-t*1.8);
    float fade=1.-smoothstep(.16,.9,fwidth(f.x));
    grain=1.+.22*fibre+fade*.27*sin(3.14*f.x)*sin(3.14*f.y);
  }
  vec3 col=stain*grain*(.63+.30*n.y-.12*n.x+.04*n.z);
  float ridge=pow(sat(R.y),10.);
  float sheen=pow(sat(dot(n,normalize(vec3(-.18,1.,-.4)))),36.);
  float band=exp(-sq((R.y-.77)*12.));
  col+=vec3(1.,.96,.89)*(.056*ridge+.047*band+.067*sheen)*(1.+.17*fibre);
  col+=vec3(.13,.15,.16)*pow(1.-sat(dot(v,n)),7.);
  col+=cloth*.14*max(0.,-n.y);
  col+=sqrt(roomRay(pos,R,3.6))*(.066+.16*pow(1.-sat(dot(v,n)),3.));
  col*=.72+.28*smoothstep(.0,.72,abs(dot(n,v)));
  gl_FragColor=vec4(col,1.);
}`;function Mi(r,t){let{r:e,L:n,W:i}=r.bed,{x:s,z:o}=r.cue,a=r.angle,c=Math.cos(a),h=Math.sin(a),l=t.x*e*.61,u=e+t.y*e*.61,f=Math.min((n+Math.sign(c)*s)/Math.abs(c),(i+Math.sign(h)*o)/Math.abs(h)),d=F((.063-u)/Math.max(.05,f-e),.055,.58);for(let x of r.balls.slice(1)){if(x.down)continue;let v=(s-x.x)*c+(o-x.z)*h;v>.04&&v<1.45&&Math.abs((s-x.x)*h-(o-x.z)*c-l)<e+.012&&(d=Math.max(d,Math.min(.72,(2*e+.012-u)/v)))}let p=F(f-.12,.19,.265),m=Math.sqrt(Math.max(0,e*e-l*l-(u-e)**2));if(d=Math.max(d,(.045-u)/(p-m)),f<.23){let x=Math.atan(d)*F((.23-f)/.14,0,1),v=u-e,b=Math.cos(x),M=Math.sin(x);u=e+v*b+m*M,m=m*b-v*M}let g=s-c*p-h*l,_=o-h*p+c*l,S=f>p+.15&&!r.balls.slice(1).some(x=>!x.down&&Math.hypot(x.x-g,x.z-_)<.175);return{x:s,z:o,dx:c,dz:h,a,side:l,y:u,rise:d,edge:f,contact:m,distance:p,handX:g,handZ:_,clear:S,L:n,W:i,r:e}}function Us(r,t,e,n,i={},s=1,o=.67){var U;let{x:a,z:c,dx:h,dz:l,rise:u,L:f,W:d,a:p,r:m=.028}=t,g=1-n*n*(3-2*n),_=t.long?F(t.edge-.99,0,2.74):0,S=(U=t.edge)!=null?U:Math.min((f+Math.sign(h)*a)/Math.abs(h),(d+Math.sign(l)*c)/Math.abs(l)),x=Math.min((f-Math.sign(h)*a)/Math.abs(h),(d-Math.sign(l)*c)/Math.abs(l)),v=.635+_+g*.52,b=(.047-m)/Math.max(m,S),M=Math.max(.154,.106+u*v+_*.06,m+b*v)+g*.88,E=i.wide,y=Math.atan2(M-m,v),w=Math.atan2(M-m,v+Math.max(.9,x)),C=Math.asin(m/Math.hypot(M-m,v)),T=(y+w)*.5,R=(y-w)*.5+C,I=2*Math.atan(Math.tan(R)/Math.min(.67,(o+.8)/2))*180/Math.PI,L=(r.aspect<.85?35:32)-8*Math.min(1,_)+4*g;r.position.set(a-v*h,M,c-v*l);let P=Math.max(L,I);if(T=Math.max(T,y+C-Math.atan(o*Math.tan(P*Math.PI/360))),r.fov=Math.min(105,P/e),E){let O=Math.min(1.8,Math.max(.91,r.aspect*.76)),H=0;for(let k of[f+.12,-f-.12])for(let q of[d+.12,-d-.12])H=Math.max(H,Math.abs(k*l-q*h)/O-k*h-q*l);H=Math.max(H,Math.abs(h)*f+Math.abs(l)*d+1.06),r.position.set(-h*H,M,-l*H),T=Math.atan2(M-.02,H),r.fov=2*Math.atan(O/r.aspect)*180/Math.PI/e}E||(t.eyeBack=v,t.eyeHeight=M,t.eyePitch=T);let z=p+(i.yaw||0);T=F(T+(i.tilt||0),-.15,1.39),r.lookAt(r.position.x+Math.cos(z),M-Math.tan(T),r.position.z+Math.sin(z)),r.updateProjectionMatrix(),r.updateMatrixWorld()}var Ns=new V(0,1,0),Fs=Math.PI/2,Nt=(...r)=>new V(...r),bi=class{constructor(){this.camera=new sn(34,1,.025,105),this.ray=new fn,this.hand=1}now(){return j()}preset(t){this.visit=null,this.station=null,this.scanning=!1,this.showTools=!1,this.immersive=!1,this.detail=null,this.walk=this.entry=null,this.cueBlend=null,this.mode=t,this.zoom=1,this.fixed=null,this.bend=null,this.rise=null,this.gaze={yaw:0,tilt:0,wide:!1},this.azimuth=0,this.pitch=t==="top"?Fs:t==="cue"?.235:.913,this.focus=Nt(0,0,0)}saveView(){var n,i,s;let t={};(n=this.walk)==null||n.stop();for(let o of["mode","azimuth","pitch","zoom","focus","fixed","bend","gaze","immersive","walk","entry","station","rise","scanning","showTools","detail","visit","cueBlend","insets"])t[o]=this[o];let e=(s=(i=this.active)==null?void 0:i.balls)==null?void 0:s.map(o=>o.ball.quaternion.clone());return()=>{Object.assign(this,t),this.walk&&(this.walk.last=this.now()),e==null||e.forEach((o,a)=>this.active.balls[a].ball.quaternion.copy(o))}}inspectBall(t=0){let{balls:e,bed:n,moving:i}=this.game;if(i||this.fixed)return;let s=e.map((a,c)=>c).filter(a=>!e[a].down);if(!s.length)return;n.mode==="eight"&&s.sort((a,c)=>e[a].id-e[c].id);let o=this.detail;if(!o){let a=s.find(c=>n.mode==="eight"?e[c].id===8:c===6);o=this.detail={index:a!=null?a:s[0],angle:2.83,pitch:.23,zoom:1}}o.index=s[(s.indexOf(o.index)+t+s.length)%s.length],this.bend=null,this.rise=null}detailFrame(){let{detail:t,camera:e,game:n}=this,{r:i,L:s,W:o}=n.bed,a=n.balls[t.index],c=Math.cos(t.angle),h=Math.sin(t.angle),l=i*8,u=Math.min((s-Math.sign(c)*a.x)/Math.max(1e-5,Math.abs(c)),(o-Math.sign(h)*a.z)/Math.max(1e-5,Math.abs(h))),f=Math.max(t.pitch,Math.atan2(.059-i,Math.max(i,u)));for(let p of n.balls){if(p===a||p.down)continue;let m=p.x-a.x,g=p.z-a.z,_=c*m+h*g;if(_<=0||_>l+2*i)continue;let S=m*h-g*c,x=Math.sqrt(Math.max(0,(1.59*i)**2-S**2));x>0&&(f=Math.max(f,Math.asin(Math.min(.95,x/_))))}let d=l*Math.cos(f);e.position.set(a.x+d*c,i+l*Math.sin(f),a.z+d*h),e.lookAt(a.x,i,a.z),e.fov=2*Math.atan(.32/(t.zoom*Math.min(1,e.aspect*1.2)))*180/Math.PI,e.updateProjectionMatrix(),e.updateMatrixWorld(),this.units=l/this.height}walkAround(){this.game.moving||this.fixed||(this.preset("free"),this.walk=new Me(this.game,this.now(),this.hand))}aimAngle(t){let e=this.game;if(!this.station){e.angle=t;return}let n=this.station.angle(e),i=t-n;e.angle=n+F(Math.atan2(Math.sin(i),Math.cos(i)),-.21,.21)}holdStep(t){this.walk&&!this.walk.defer&&this.walk.hold(t,this.now())}stopWalk(){this.walk&&!this.walk.defer&&this.walk.stop()}sight(t,e){if(!this.walk||this.walk.defer||this.game.moving)return;let n=this.world(t,e),i=this.game;!n||Math.abs(n.x)>i.bed.L+.04||Math.abs(n.z)>i.bed.W+.04||Math.hypot(n.x-i.cue.x,n.z-i.cue.z)>i.bed.r&&this.walk.target(i,Math.atan2(n.z-i.cue.z,n.x-i.cue.x))}orbit(t,e){if(this.walk){this.walk.defer||this.walk.move(t,e);return}if(this.detail){this.detail.angle+=t*.009,this.detail.pitch=F(this.detail.pitch+e*.006,.075,1.47);return}if(this.mode==="cue"||this.fixed){this.look(t,e);return}this.mode="free",this.azimuth-=t*.007,this.pitch=F(this.pitch+e*.006,.17,Fs)}world(t,e){return this.ray.setFromCamera({x:t/this.width*2-1,y:1-e/this.height*2},this.camera),this.ray.ray.intersectPlane(new rn(Ns,-this.game.bed.r),Nt())}magnify(t,e,n){if(this.walk){this.walk.zoom=F(this.walk.zoom*t,.82,1.55);return}if(this.detail){this.detail.zoom=F(this.detail.zoom*t,.56,1.64);return}if(this.fixed){this.zoom=F(this.zoom*t,this.gaze.wide?1:.53,2.6);return}let i=this.zoom,s=this.world(e,n);if(this.zoom=F(i*t,1,this.mode==="cue"?1.68:3.5),!s||this.mode==="cue")return;this.zoom>i?this.focus.lerp(s,1-i/this.zoom):this.focus.multiplyScalar((this.zoom-1)/(i-1||1));let{L:o,W:a}=this.game.bed;this.focus.x=F(this.focus.x,-o,o),this.focus.z=F(this.focus.z,-a,a)}immerse(t=!0){this.mode!=="cue"&&(t?this.lower():this.preset("cue")),this.showTools=!1,this.immersive=!0}lower(t=this.now(),e=!0){if(this.game.moving||this.fixed||this.entry)return;let n=this.walk||this.station;n&&!n.defer&&(n.stop(),this.game.angle=n.angle(this.game)),this.preset("cue"),this.station=n&&!n.defer?n:null,e&&(this.entry=n,this.bend=t)}stand(t=this.now(),e=!0){var a;let n=this.station,i=this.camera,s=(a=this.fixed)!=null?a:n==null?void 0:n.lastPose,o=this.profileShot;this.preset("free"),n&&(n.stop(),n.blend=0,n.lean=0,n.last=t,this.walk=n,e&&(this.rise={start:t,eye:i.position.clone(),q:i.quaternion.clone(),fov:i.fov,shot:s,profile:o}))}stroll(t=j(),e=null){if(this.detail)return!1;this.pitch=1.12;let n=this.game,i=new Me(n,t,this.hand),s=i.at(i.dist),{x:o,z:a}=n.cue;!n.drill&&!n.match&&Math.hypot(s.x-o,s.y-a)>1.92&&Math.hypot(o,a)>.32&&(n.angle=Math.atan2(-a,-o)),i.defer=!0,i.dist=e!=null?e:i.dist;let c=i.length,h=i.spot(this.game),l=h-i.dist;return i.start=i.dist,i.goal=i.dist+l-c*Math.round(l/c),i.duration=Math.abs(i.goal-i.start)*1250,i.time=i.duration>200?t:null,i.time==null&&(i.dist=i.goal),i.x=i.at(i.dist).x,i.z=i.at(i.dist).y,this.walk=i,!0}easeToCue(t=420,e=j()){let n=this.camera;this.preset("cue"),this.cueBlend={start:e,duration:t,fromPos:n.position.clone(),fromQuat:n.quaternion.clone(),fromFov:n.fov}}lock(t,e){this.entry=null,this.cueBlend=null,this.showTools=!1,this.scanning&&this.finishScan(),this.fixed=Mi(this.game,t),this.fixed.long=!!(this.station&&this.fixed.edge>1.12&&this.fixed.clear),this.fixed.standAt=e+3e3,this.fixed.lastLook=e,this.bend=null}trackObject(t){var g,_,S,x;let{game:e,fixed:n,gaze:i}=this,s=e.report,o=F((t-n.lastLook)/1e3,0,.1);if(n.lastLook=t,!(s!=null&&s.first))return!1;let a=e.balls[s.first];if(a.down||s.pots.some(v=>v.i===s.first))return!0;if(i.manual||i.wide||!o)return!1;let c=a.x-n.x+((g=n.eyeBack)!=null?g:.635)*n.dx,h=a.z-n.z+((_=n.eyeBack)!=null?_:.635)*n.dz,l=Math.hypot(c,h);if(l<.13)return!1;let u=(S=n.eyeHeight)!=null?S:Math.max(.154,.106+n.rise*.64),f=Math.atan2(h,c)-n.a,d=Math.atan2(u-e.bed.r,l)-((x=n.eyePitch)!=null?x:Math.atan2(u-.026,1.135)),p=f-i.yaw,m=1-Math.exp(-o/.072);return i.yaw+=F(Math.atan2(Math.sin(p),Math.cos(p))*m,-o*3.4,o*3.4),i.tilt+=F((d-i.tilt)*m,-o*.85,o*.85),!1}standIfDue(t,e){var o;let n=(o=this.fixed)==null?void 0:o.standAt;if(n==null||this.game.moving&&t<n&&!this.trackObject(t))return!1;if(this.station)return this.stand(t,e),!0;let i=this.camera,s=this.gaze.wide?i.position.length():1.135;return this.preset("free"),e&&(this.rise={start:t,rotation:i.quaternion.clone(),fov:i.fov,distance:s,focus:i.getWorldDirection(Nt()).multiplyScalar(s).add(i.position)}),!0}startScan(){this.mode!=="cue"||this.fixed||this.scanning||this.entry||this.walk||(this.scanning=!0,this.showTools=!1,this.aimZoom=this.zoom)}finishScan(){this.scanning&&(this.zoom=this.aimZoom),this.scanning=!1,this.gaze={yaw:0,tilt:0,wide:!1}}look(t,e){var s;if(!t&&!e||(this.fixed||this.startScan(),!this.scanning&&!this.fixed))return;this.gaze.manual=!0;let n=F(this.camera.fov*Math.PI/180/this.height,65e-5,.0026),i=(s=this.basePitch)!=null?s:.13;this.gaze.yaw=F(this.gaze.yaw-t*n*1.5,-.86,.86),this.gaze.tilt=F(this.gaze.tilt-e*n*1.25,-Math.min(.46,i+.08),.4)}center(t=!1){this.finishScan(),this.gaze.wide=t,this.zoom=1}listener(t,e){let n=Nt(t,.028,e).applyMatrix4(this.camera.matrixWorldInverse);return{pan:F(n.x/(this.mode==="cue"?Math.max(.6,-n.z*.6):1.85),-.9,.9),gain:this.mode==="cue"?1.1/(1+Math.max(0,-n.z-.63)*.21):.91}}frame(t,e=this.now(),n=null){var U,O,H,k,q,$,N,G,A,D,B,X,it;let{width:i,height:s,camera:o,game:a,mode:c}=this,{L:h,W:l,r:u}=a.bed,f=s>i,d=s>i*1.38;if(o.aspect=i/s,o.up.copy(Ns),this.profileShot=!1,this.walk&&!this.walk.defer){let Y=this.walk,Z=this.rise,yt=Z?F((e-Z.start)/760,0,1):1,xt=yt*yt*(3-2*yt);Y.frame(this,t,e,1-xt),Y.blend=1-xt,Z&&(o.quaternion.slerp(Z.q,1-xt),o.position.lerp(Z.eye,1-xt),o.fov+=(Z.fov-o.fov)*(1-xt),o.updateMatrixWorld(),o.updateProjectionMatrix(),yt===1&&(this.rise=null));return}if(this.detail)return this.detailFrame();if(c==="cue"){let Y=(U=this.cueInset)!=null?U:f?160:i<1024?90:0,Z=F(1-2*Y/s,.37,.67),yt=this.bend==null?1:F((e-this.bend)/(this.entry?1190:530),0,1);if(yt>=1&&(this.bend=this.entry=null),this.entry){let ct=this.entry;ct.defer?(ct.walkTo(e),ct.face(t,1)):ct.frame(this,t,e,yt);let _t=F((yt-.4)/.6,0,1),gt=_t*_t*(3-2*_t);ct.blend=gt,Us(o,t,this.zoom,1,this.gaze,this.hand,Z),o.position.lerp(ct.eye,1-gt),o.quaternion.slerp(ct.q,1-gt),o.fov+=(ct.fov-o.fov)*(1-gt),o.updateProjectionMatrix(),o.updateMatrixWorld()}else Us(o,t,this.zoom,yt,this.gaze,this.hand,Z);this.basePitch=t.eyePitch;let xt=this.station;if(xt&&(xt.lastPose=t),xt!=null&&xt.profile&&!this.scanning&&!this.gaze.wide&&!this.gaze.manual&&!this.immersive&&!t.long&&t.clear&&t.rise<.2){let ct=xt,_t=(t.x-ct.x)*t.dx+(t.z-ct.z)*t.dz;if(_t>.89&&_t<1.43){this.profileShot=!0;let gt=(H=(O=this.entry)==null?void 0:O.blend)!=null?H:1,Yt=(f?2.12:1.59)/this.zoom,ne=Nt(ct.x-t.dz*Yt*this.hand+.24*t.dx,.5,ct.z+t.dx*Yt*this.hand+.24*t.dz),Sn=Nt(ct.x+t.dx*.37,.2,ct.z+t.dz*.37);this.entry&&(o.position.copy(ct.eye),o.quaternion.copy(ct.q),o.fov=ct.fov),o.position.lerp(ne,gt),o.quaternion.slerp(new At().setFromRotationMatrix(new vt().lookAt(ne,Sn,Ns)),gt),o.fov+=((f?70:46)-o.fov)*gt,o.updateMatrixWorld(),o.updateProjectionMatrix()}}if(this.cueBlend){let ct=this.cueBlend,_t=F((e-ct.start)/ct.duration,0,1),gt=_t*_t*(3-2*_t);o.position.lerpVectors(ct.fromPos,o.position,gt),o.quaternion.slerpQuaternions(ct.fromQuat,o.quaternion,gt),o.fov=ct.fromFov+(o.fov-ct.fromFov)*gt,o.updateProjectionMatrix(),o.updateMatrixWorld(),_t>=1&&(this.cueBlend=null)}this.units=.0015;return}let p=this.azimuth+(d?Fs:0),m=this.pitch,g=c==="top"?h*13:h*3.25,_=Nt(Math.sin(p)*Math.cos(m),Math.sin(m),Math.cos(p)*Math.cos(m)),S=(k=this.walk)!=null&&k.defer?Nt(this.walk.x*.08,0,this.walk.z*.08):this.focus,x=S.clone().addScaledVector(_,g);o.position.copy(x),o.up.set(-Math.sin(p)*Math.sin(m),Math.cos(m),-Math.cos(p)*Math.sin(m)),o.lookAt(S),o.updateMatrixWorld();let v=0,b=0,M=0,E=0,y=(q=this.walk)!=null&&q.defer?.3:.14,w=[];for(let Y of[-1,1])for(let Z of[-1,1])w.push(Nt((h+y)*Y,.04,(l+y)*Z));if(($=this.walk)!=null&&$.defer){let{x:Y,z:Z}=this.walk;w.push(Nt(Y-.22,.02,Z-.22),Nt(Y+.22,.02,Z+.22),Nt(Y,1.86,Z))}for(let Y of w){let Z=Y.add(S).applyMatrix4(o.matrixWorldInverse);v=Math.min(v,-Z.x/Z.z),b=Math.max(b,-Z.x/Z.z),E=Math.max(E,-Z.y/Z.z),M=Math.min(M,-Z.y/Z.z)}let C=(G=(N=this.insets)==null?void 0:N.top)!=null?G:f?44:s<=500?96:s<=690?123:F(s*.178,155,185),T=(D=(A=this.insets)==null?void 0:A.bottom)!=null?D:f?56:F(s*.209,94,240),R=Math.max((B=this.insets)!=null&&B.fitWidth?64:s*.39,s-C-T),L=(c==="top"&&f&&!((X=this.insets)!=null&&X.fitWidth)?R/(E-M):Math.min(i*(f?.98:.94)/(b-v),R/(E-M)))*this.zoom*1;if(n&&c==="top"){let Y=Math.max(L,g*Math.min(i,R)/(u*20));L+=(Y-L)*n.amount;let Z=Y*n.amount/L;o.position.x+=(n.x-S.x)*Z,o.position.z+=(n.z-S.z)*Z,o.updateMatrixWorld()}o.fov=2*Math.atan(s/(2*L))*180/Math.PI;let P=(T-C)/s,z=1;if(this.rise){let Y=this.rise,Z=F((e-Y.start)/420,0,1),yt=1-Z*Z*(3-2*Z);o.quaternion.slerp(Y.rotation,yt),o.position.set(0,0,g+(Y.distance-g)*yt).applyQuaternion(o.quaternion).add(S.clone().lerp(Y.focus,yt)),o.fov+=(Y.fov-o.fov)*yt,z=1-yt,o.updateMatrixWorld(),Z===1&&(this.rise=null)}o.updateProjectionMatrix(),o.projectionMatrix.elements[8]=(b+v)*L/i*z,o.projectionMatrix.elements[9]=((E+M)*L/s-P)*z,o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),this.units=g/L,(it=this.walk)!=null&&it.defer&&this.walk.stroll(this,t,e)}};function oh(r,t,e){let n=new bt(r.bed.mode);n.bed=r.bed,n.balls=r.balls.map(l=>({...l})),n.angle=r.angle,n.strike(t,e.x,e.y);let i={white:[],gold:[],contact:null},s=n.report;if(!s)return i;let o=(l,u)=>{if(!u||u.down)return;let f=l[l.length-1];(!f||Math.hypot(u.x-f.x,u.z-f.z)>.001)&&l.push({x:u.x,z:u.z})};o(i.white,n.cue);let a=r.bed.mode==="eight"?1.1:1.35,c=0,h=!1;for(let l=1;n.moving&&l<=Math.round(4/Ct);l++){n.tick();let u=n.balls[s.first],f=!i.contact&&s.first;f&&(i.contact={x:n.cue.x,z:n.cue.z},i.gold.push({x:r.balls[s.first].x,z:r.balls[s.first].z}));let d=c!==s.rails.length;if(c=s.rails.length,h=s.contacts>1||c>1||s.first&&s.time-s.firstTime>a||s.distance>r.bed.L*2.65,(f||d||h||l%10===0||!n.moving)&&(o(i.white,n.cue),s.first&&o(i.gold,u)),h)break}return i}function ao(r,t,e,n){let i=[e,n.x,n.y,t.angle,...t.balls.flatMap(a=>a.down?["-"]:[a.x,a.z])].join("/"),s=r.prediction;if(s&&s.game===t&&s.key===i)return s.result;let o=oh(t,e,n);return r.prediction={game:t,key:i,result:o},o}function lo(r,t){let e=[],n;for(let i=1;i<r.length;i++){let s=r[i-1],o=r[i],a=o.x-s.x,c=o.z-s.z,h=Math.hypot(a,c);if(h<1e-5)continue;let l=-c/h,u=a/h,f=n==null?void 0:n[n.length-1];if(!f||f.u*l+f.v*u<.68)n=[{...s,u:l,v:u}],e.push(n);else{let d=1/(1+f.u*l+f.v*u);f.u=(l+f.u)*d,f.v=(u+f.v)*d}n.push({...o,u:l,v:u})}return e.map(i=>i.map(({x:s,z:o,u:a,v:c})=>[[s-a*t,o-c*t],[s+a*t,o+c*t]]))}var qt=class extends bi{constructor(t,e){super(),this.canvas=t,this.ctx=t.getContext("2d"),this.matrix=new vt,this.configure(e)}configure(t){let{canvas:e}=this;this.width=t.w,this.height=t.h,this.insets={top:8,bottom:8},e.width=Math.round(t.w*t.dpr),e.height=Math.round(t.h*t.dpr),this.ctx.setTransform(t.dpr,0,0,t.dpr,0,0)}load(t){this.game=t}roll(){}present(){}draw({power:t,spin:e,assist:n,stroke:i,placing:s,waiting:o,movie:a,returning:c}){var O,H,k,q,$;let h=this.ctx,l=(a==null?void 0:a.game)||this.game,u=this.fixed||Mi(l,e);this.frame(u,void 0,a==null?void 0:a.closeup);let{r:f,L:d,W:p,hole:m,pockets:g,baulk:_}=l.bed,S=this.width,x=this.height,v=this.matrix.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse),b=(N,G,A=0)=>new Ne(N,A,G,1).applyMatrix4(v),M=N=>[(1+N.x/N.w)*S*.5,(1-N.y/N.w)*x*.5],E=(N,G)=>G*this.camera.projectionMatrix.elements[5]*x*.5/N.w;function y(N,G,A=0){let D=N.map(it=>b(...it)),B=.045,X=[];for(let it=0;it<D.length;it++){let Y=D[it],Z=D[(it+1)%D.length];Y.w>=B&&X.push(M(Y)),Y.w>=B!=Z.w>=B&&X.push(M(Y.clone().lerp(Z,(B-Y.w)/(Z.w-Y.w))))}if(X.length){h.beginPath(),h.moveTo(...X[0]);for(let it=1;it<X.length;it++)h.lineTo(...X[it]);A?(h.lineWidth=A,h.strokeStyle=G,h.stroke()):(h.closePath(),h.fillStyle=G,h.fill())}}function w(N,G,A,D,B=0,X=0){y(Array.from({length:36},(it,Y)=>[N+A*Math.cos(Y*Math.PI/18),G+A*Math.sin(Y*Math.PI/18),X]),D,B)}let C=(N,G,A=0)=>y([[-d-N,p+N,A],[-d-N,-p-N,A],[d+N,-p-N,A],[d+N,p+N,A]],G),T=h.createLinearGradient(0,0,0,x);T.addColorStop(0,"#031815"),T.addColorStop(.35,"#173935"),T.addColorStop(1,"#031310"),h.fillStyle=T,h.fillRect(0,0,S,x);let R=h.createRadialGradient(S/2,x*.42,0,S*.5,x*.55,x*.58);R.addColorStop(0,"#159467"),R.addColorStop(1,"#045943"),C(.145,"#140f0b"),C(.129,"#cba269"),C(.119,"#452519"),C(.081,"#623622"),C(.056,"#09281e"),C(.048,"#0f5942"),C(.013,"#35a77b"),C(0,R);for(let N=-3;N<=3;N++)for(let G of[-1,1])N&&w(N*d/4,G*(p+.093),.009,"#ffebbc"),Math.abs(N)<2&&w(G*(d+.093),N*p/2,.009,"#ffebbc");y([[_-d,-p],[_-d,p]],"rgba(255,255,255,.45)",1),l.bed.mode==="snooker"&&y(Array.from({length:41},(N,G)=>[_-d-.292*Math.sin(G*Math.PI/40),.292*Math.cos(G*Math.PI/40)]),"rgba(255,255,255,.46)",1),g.forEach((N,G)=>{var A,D,B,X;w(N.x,N.z,m*1.25,"#9f7443"),w(N.x,N.z,m*1.08,"#050c0c"),((A=l.drill)==null?void 0:A.coaching)!==!1&&((X=(D=l.drill)==null?void 0:D.p)!=null?X:(B=l.match)==null?void 0:B.call)===G&&w(N.x,N.z,m*1.3,"#ffcb5d",3)});let I=((O=l.drill)==null?void 0:O.coaching)!==!1&&((H=l.drill)==null?void 0:H.zone);I&&w(I.x,I.z,I.r,"#ffd477",2);let L=!o&&!a&&!l.moving&&!s&&!c&&!this.fixed;if(L&&n){let N=ao(this,l,t,e);for(let[G,A]of[[N.white,"245,255,254"],[N.gold,"255,203,92"]])for(let D of lo(G,f)){let B=Y=>D.map(Z=>[...Z[Y],.0026]),X=B(0),it=B(1);y(X.concat(it.slice().reverse()),"rgba("+A+",.17)");for(let Y of[X,it])y(Y,"rgba("+A+",.72)",1)}N.contact&&w(N.contact.x,N.contact.z,f,"#fff9da",1.3,f)}let P=((k=l.drill)==null?void 0:k.solo)&&l.drill.coaching&&!l.moving&&l.drill.solution;if(P){let N=P,G=l.balls[N.i];if(w(G.x,G.z,f*1.46,"#ffce64",1.8),N.next){let A=l.balls[N.next];w(A.x,A.z,f*1.46,"#67ffe3",1.8)}w(N.ghost.x,N.ghost.z,f,"#fff",1.4)}if(a||P){let N=a?l.report:P;(q=a==null?void 0:a.plane)==null||q.forEach((G,A)=>{G.length>1&&y(G.map(([D,B])=>[D/1e3,B/1e3,.003]),A===1?"#ffce64":"#68ffdb",2)}),a!=null&&a.reference&&y(a.reference.map(([G,A])=>[G/1e3,A/1e3,.0014]),"#ff826f",2.5),a!=null&&a.stop&&w(a.stop[0]/1e3,a.stop[1]/1e3,f*1.1,"#ff917c",2),[N.path,N.target,(a==null?void 0:a.extra)||[]].forEach((G,A)=>{G.length>1&&y(G.map(([D,B])=>[D/1e3,B/1e3,.002]),["#fffbe8","#ffcb54","#70ffff"][A],2)})}let z=(N,G,A,D)=>{h.beginPath(),h.arc(N,G,A,0,2*Math.PI),h.fillStyle=D,h.fill()},U=[];l.balls.forEach((N,G)=>{if(N.down&&N.fall<=0)return;let{x:A,z:D}=N,B=f;if((c==null?void 0:c.i)===G){let Y=Math.min(1,c.progress*1.3);A+=(c.from.x-A)*(1-Y),D+=(c.from.z-D)*(1-Y),B+=.17*Math.sin(Y*Math.PI)}let X=b(A,D,B);if(X.w<.07)return;let it=E(X,f)*(N.down?N.fall/.22:1);it<.5||(w(A,D,f*1.13,"rgba(0,12,6,.36)"),U.push({p:X,b:N,a:it}))});for(let{p:N,b:G,a:A}of U.sort((D,B)=>B.p.w-D.p.w)){let[D,B]=M(N);if(D<-A||D>S+A||B<-A||B>x+A)continue;if(z(D,B,A,G.tint),G===l.cue&&(a!=null&&a.orientation)&&A>4){let it=this.camera.quaternion.clone().invert().multiply(a.orientation);h.save(),h.clip();for(let Y=0;Y<3;Y++){let Z=new V().setComponent(Y,1).applyQuaternion(it);Z.z<0&&Z.negate(),!(Z.z<.04)&&(h.save(),h.translate(D+A*Z.x,B-A*Z.y),h.rotate(Math.atan2(-Z.y,Z.x)),h.scale(Z.z,1),z(0,0,A*.155,"#be1021"),h.restore())}h.restore()}G.id>8&&(h.save(),h.clip(),h.fillStyle="#fff7db",h.fillRect(D-A,B-A,A*2,A*.47),h.fillRect(D-A,B+A*.53,A*2,A*.47),h.restore());let X=h.createLinearGradient(D,B-A,D,B+A);if(X.addColorStop(0,"rgba(0,0,0,.15)"),X.addColorStop(.22,"rgba(255,253,236,.09)"),X.addColorStop(.6,"rgba(0,9,7,.21)"),X.addColorStop(.88,"rgba(0,36,24,.55)"),X.addColorStop(1,"rgba(0,0,0,.79)"),z(D,B,A,X),G.id&&A>4&&(z(D,B,A*.54,"#fffbe9"),h.fillStyle="#151818",h.textAlign="center",h.textBaseline="middle",h.font="bold "+Math.max(6,A*.77)+"px sans-serif",h.fillText(String(G.id),D,B+.2)),A>7){h.fillStyle="rgba(255,255,245,.92)";for(let it=-2;it<2;it++){let Y=(it+.5)*.184;h.fillRect(D+A*(Y-.12),B-A*(.68-Y*Y*.54),A*.16,A*.09)}z(D+.52*A,B-.43*A,.05*A,"rgba(255,255,255,.76)")}else z(D-.32*A,B-.55*A,.146*A,"rgba(255,255,255,.85)")}if(L||this.fixed&&(($=l.report)==null?void 0:$.time)<.84){let gt=function(Yt,ne,Sn,Bs,Mo){y([_t(Yt+Z,Sn),_t(Yt+Z,-Sn),_t(ne+Z,-Bs),_t(ne+Z,Bs)],Mo)},{x:N,z:G,dx:A,dz:D,side:B,y:X,rise:it,contact:Y}=u,{pull:Z,lift:yt}=Yr(u,t,i,L?null:l.report),xt=Ot[Wt(this.cueIndex)],ct=xt.tip,_t=(Yt,ne)=>[N-A*Yt-D*(B+ne),G-D*Yt+A*(B+ne),X+it*(Yt-Y)+yt];gt(.76,1.46,.011,.016,xt.butt),gt(.74,.76,.011,.011,xt.ring),gt(.02,.74,ct,.011,xt.shaft),y([_t(Z+.02,ct*.48),_t(Z+.74,.005)],"rgba(255,255,255,.43)",1),gt(.006,.02,ct,ct,xt.ferrule),gt(.002,.006,ct,ct,"#492b20"),gt(0,.002,ct*.92,ct,"#73a1b3")}}};var ut="#ffcf72",Mt="#fff9e9",kt="#69efc2",Se="#a9c9bf",Mn="#071f1c",Si=class{constructor(t,e,n){this.c=t,this.s=e,this.hits=[],Object.assign(this,n)}box(t,e,n,i,s,o=11,a){if(!(n>0&&i>0))return;let c=this.c;o=Math.max(0,Math.min(o,n/2,i/2)),c.beginPath(),c.moveTo(t+o,e),c.arcTo(t+n,e,t+n,e+i,o),c.arcTo(t+n,e+i,t,e+i,o),c.arcTo(t,e+i,t,e,o),c.arcTo(t,e,t+n,e,o),c.closePath(),c.fillStyle=s,c.fill(),a&&(c.strokeStyle=a,c.lineWidth=1,c.stroke())}dot(t,e,n,i){let s=this.c;s.beginPath(),s.arc(t,e,n,0,2*Math.PI),s.fillStyle=i,s.fill()}text(t,e,n,i=15,s=Mt,o="center",a=!1,c){let h=this.c;h.fillStyle=s,h.textAlign=o,h.textBaseline="middle";let l=u=>(a?"bold ":"")+u+"px sans-serif";h.font=l(i),c&&h.measureText(t).width>c&&(h.font=l(Math.max(10,Math.floor(i*c/h.measureText(t).width)))),h.fillText(t,e,n)}button(t,e,n,i,s,o,a=""){let c=a==="on"||a==="gold";this.box(t,e,n,i,a==="gold"?ut:a==="on"?kt:a==="warn"?"#512d29":"#163933",Math.min(14,i*.32),c?null:"#30544d"),this.text(s,t+n/2,e+i/2+1,i>=48?18:15,c?Mn:a==="warn"?"#ffbb9b":Mt,"center",!0,n-8),this.hits.push({type:"button",x:t,y:e,w:n,h:i,action:o})}row(t,e,n=40,i=16,s=this.w-32){let o=e.length,a=(s-(o-1)*7)/o;e.forEach(([c,h,l],u)=>this.button(i+(a+7)*u,t,a,n,c,h,l))}rail(t,e,n,i=0){let a=n?9:this.w-9-42,c=t+88-i-e.length*49+7;for(let[h,l,u,f,d]of e)this.icon(h,a,c,42,l,u,f,d),c+=49}icon(t,e,n,i,s,o="",a,c){let h=this.c,l=e+i/2,u=n+i/2,f=i/2-7,d=o==="on",m=d?kt:o==="warn"?"#ffbb9b":o==="gold"?ut:Mt;if(this.box(e,n,i,i,d?"#0f3f37ea":"#08211de6",i*.32,d?kt:"#30544d"),h.save(),h.strokeStyle=m,h.fillStyle=m,h.lineWidth=1.8,h.lineCap="round",h.lineJoin="round",t==="home")h.beginPath(),h.moveTo(l-f,u-1),h.lineTo(l,u-f*1.02),h.lineTo(l+f,u-1),h.stroke(),h.beginPath(),h.moveTo(l-f*.7,u-1),h.lineTo(l-f*.7,u+f),h.lineTo(l+f*.7,u+f),h.lineTo(l+f*.7,u-1),h.stroke();else if(t==="rack")this.dot(l,u-f*.42,f*.2,m),this.dot(l-f*.44,u+f*.34,f*.2,m),this.dot(l+f*.44,u+f*.34,f*.2,m),this.dot(l,u+f*.86,f*.15,"rgba(255,255,255,.5)");else if(t==="prone")h.beginPath(),h.moveTo(l-f,u+f*.66),h.lineTo(l+f*.95,u-f*.66),h.stroke(),this.dot(l-f*.62,u+f*.78,f*.21,m);else if(t==="stand")h.beginPath(),h.moveTo(l,u+f*.92),h.lineTo(l,u-f*.6),h.stroke(),h.beginPath(),h.moveTo(l-f*.5,u-f*.12),h.lineTo(l,u-f*.72),h.lineTo(l+f*.5,u-f*.12),h.stroke();else if(t==="help")h.beginPath(),h.arc(l,u-f*.22,f*.46,Math.PI*.92,Math.PI*.28),h.stroke(),this.dot(l,u+f*.62,f*.15,m);else if(t==="replay")h.beginPath(),h.moveTo(l-f*.55,u-f*.82),h.lineTo(l+f*.72,u),h.lineTo(l-f*.55,u+f*.82),h.closePath(),h.fill();else if(t==="spin"){h.beginPath(),h.arc(l,u,f*.92,0,Math.PI*2),h.stroke();let g=this.s.spin||{x:0,y:0};this.dot(l+g.x*f*.55,u-g.y*f*.55,f*.23,"#e2543c")}else t==="chalk"?(h.beginPath(),h.moveTo(l-f*.82,u+f*.34),h.lineTo(l-f*.3,u-f*.34),h.lineTo(l+f*.82,u-f*.34),h.lineTo(l+f*.3,u+f*.34),h.closePath(),h.stroke()):(t==="minus"||t==="plus")&&(h.beginPath(),h.moveTo(l-f*.62,u),h.lineTo(l+f*.62,u),h.stroke(),t==="plus"&&(h.beginPath(),h.moveTo(l,u-f*.62),h.lineTo(l,u+f*.62),h.stroke()));h.restore(),a&&this.text(a,l,n+i-8,9,o==="gold"?ut:Se,"center"),this.hits.push({type:"button",x:e,y:n,w:i,h:i,action:s,name:c})}draw(){var b,M,E,y,w,C,T,R,I,L;let{s:t,c:e,w:n,h:i,top:s,bottom:o}=this,a=t.g,c=a.drill,h=a.match,l=t.view,u=t.movie;this.hits.length=0;let f=n/2,d=i-o-144;if(t.tips.job){this.box(18,d+49,n-36,73,"#061b20ec",19),this.text("轻擦皮头 · 正在上粉",f,d+76,16,ut),this.box(35,d+96,(n-70)*t.tips.job.progress,4,kt,2);return}if(t.placing&&!t.panel){if(!t.ready){this.text("助教正在摆球",f,i-o-34,15,ut);return}no(e,l,a),this.box(10,s,n-20,39,"#08191be6",16),this.text(Kr(a),f,s+20,15,ut,"center",!0,n-46);let P=t.placeError?"位置无效，保留上次合法落点":jr(a);this.text(P,f,i-o-69,13,t.placeError?"#ffbb9b":kt,"center",!0,n-26),this.row(i-o-48,to(a).map(([z,U])=>[U,()=>t.confirmPosition(z),z==="ok"?"gold":""]),43);return}if((b=l.walk)!=null&&b.defer){this.text(l.walk.moving?"选手走向出杆位…":"已就位 · 准备俯身",f,d+26,16,ut);return}if(l.visit&&!t.panel){let P=Math.min(n-16,510),z=f-P/2,U=i-o-8,O=[["打招呼",()=>l.interact("greet")],["聊球形",()=>l.interact("tip")]];a.report&&O.push(["评上一杆",()=>l.interact("last")]),l.real&&O.push([l.visit.bar?"看球手":"去吧台",()=>l.interact("swap")]),O.push(["回球桌",()=>l.interact("back"),"gold"]),this.box(z,U-113,P,113,"#08191bf0",20);let H=(l.visit.bar?"吧台":"球手")+"  ·  "+l.visit.text;e.font="15px sans-serif";let k=e.measureText(H).width>P-24,q=k?Math.ceil(H.length/2):H.length;if(k){for(let $=0;$<6;$++){let N=[q+$,q-$].find(G=>/[。！？，、]/.test(H[G-1]));if(N){q=N;break}}for(;/[。！？，、]/.test(H[q]);)q++}this.text(H.slice(0,q),f,U-(k?91:80),15,ut,"center",!1,P-18),k&&this.text(H.slice(q),f,U-69,14,Mt,"center",!1,P-18),this.row(U-49,O,41,z+7,P-14);return}if(l.walk&&!t.panel){if(a.moving||(M=t.returns)!=null&&M.length){this.text("观察走位",f,d+110,14,Mt);return}this.box(12,s,Math.min(252,n-100),33,"#08191bcb",16),this.text(be,24,s+17,14,ut,"left",!0);let P=h?Ht(h)+"  "+h.score.join(" ∶ "):(J(a)?"中式八球":"斯诺克")+" · "+a.shots+" 杆";this.text(P,124,s+17,13,Mt,"left",!1,n-225);let z=Math.round(t.tips.at(t.cueIndex)*100),U=(h==null?void 0:h.breakWarning)===(h==null?void 0:h.turn)&&h&&!a.shots?"裁判提醒 · 再次开球散球不足将判负":l.walk.selected&&l.walk.moving?"正在走位 · 轻点台面停下":(y=(E=a.report)==null?void 0:E.tip)!=null&&y.miscue?"上一杆呲杆 · 擦粉后再试":"左右拖动绕台 · 松手即停 · 点台面走位",O=Math.min(n-20,540),H=(n-O)/2;this.box(H,d+41,O,105,"#08191be0",20),this.text(U,f,d+63,14,Mt,"center",!1,O-12),this.row(d+87,[["左移",()=>{}],["右移",()=>{}],[l.walk.nextView,()=>l.walk.cycle()],["粉"+z+"%",()=>t.chalk(),z<45?"warn":""],["全桌",()=>{l.playerLed=!1,l.preset("top")}],["趴台",()=>l.lower(),"gold"]],44,H+8,O-16),this.hits[0].step=1,this.hits[1].step=-1,l.interact&&!l.rise&&t.ready&&this.button(n-82,s+39,70,35,"互动",()=>l.interact("open")),(w=a.report)!=null&&w.start&&t.ready&&!l.rise&&!((C=a.drill)!=null&&C.exam)&&this.button(n-103,s+80,91,35,"上一杆对比",()=>t.replay(),"on"),de(a)&&!dt(a)&&this.button(14,s+38,82,35,"摆母球",()=>{l.preset("top"),t.placing=!0,t.placeError=!1},"on");return}if(l.entry){this.box(n/2-69,i-o-57,138,39,"#08191bce",18),this.text(l.entry.lean>0?"俯身瞄准":"走向出杆位",f,i-o-38,15,ut);return}if(l.detail){let P=i-o-63;this.box(12,P-34,n-24,86,"#071a1bcf",24),this.text(Et(a,l.detail.index)+"  ·  拖动环视，双指缩放",f,P-14,14,Mt),this.row(P,[["上一颗",()=>l.inspectBall(-1)],["下一颗",()=>l.inspectBall(1)],["回到球桌",()=>l.detail=null,"gold"]],42,22,n-44);return}if((a.moving||t.cine)&&!u&&!t.panel&&((T=t.cine)==null?void 0:T.phase)!=="stroll")return;if(l.mode==="cue"&&!t.panel&&!t.orbit&&!t.placing&&!u&&!(c!=null&&c.done)&&(h==null?void 0:h.winner)==null&&!dt(a)){if(((R=t.drag)==null?void 0:R.type)==="look"||((I=t.drag)==null?void 0:I.type)==="zoom"||((L=t.drag)==null?void 0:L.type)==="aim"&&t.drag.moved)return;if(l.scanning){this.button(f-55,i-o-42,110,38,"回正瞄准",()=>l.finishScan(),"on");return}if(t.hand){this.power(d,!0);return}let P=i-o-43;if(l.immersive)this.button(12,P,86,40,"显示面板",()=>l.immersive=!1),this.button(106,P,62,40,"起身",()=>l.station?l.stand():l.preset("top")),this.button(176,P,62,40,"看球",()=>l.startScan(),"on");else{let z=this.tools(),U=4,O=Math.min(42,(n-16-U*8)/9),H=(n-9*O-8*U)/2;z.forEach(([k,q,$,N,G],A)=>this.icon(k,H+A*(O+U),P,O,q,$,N,G)),this.button(H+8*(O+U),P,O,O,"看球",()=>l.startScan(),"on")}this.power(d,!0);return}let m=e.createLinearGradient(0,0,0,s+(u?148:120));m.addColorStop(0,"#041613"),m.addColorStop(.7,"rgba(3,21,19,.93)"),m.addColorStop(1,"rgba(3,21,19,0)"),e.fillStyle=m,e.fillRect(0,0,n,s+(u?148:120)),this.logo&&(e.save(),e.beginPath(),e.arc(31,s+17,16,0,Math.PI*2),e.clip(),e.drawImage(this.logo,15,s+1,32,32),e.restore());let g=this.logo?56:16;this.text(be,g,s+18,19,ut,"left",!0),this.text(J(a)?"中式八球":"斯诺克",g+e.measureText(be).width+13,s+19,13,Se,"left");let _=s+46,S=u?"线路回放  ·  "+Gr(u.source):c!=null&&c.solo?c.name+"  ·  余 "+re(a).length+" 颗    连进 "+c.run+"    最佳 "+c.best:c?(c.exam?"测评 "+(c.index+1)+"/8":"练习")+"  ·  "+ws(a,c.index):h?Ht(h,0)+"  "+h.score[0]+"  ∶  "+h.score[1]+"  "+Ht(h,1)+"   ·   局分 "+h.frames.join("–"):"自由练习    ·    "+a.shots+" 杆    /    已进 "+a.potted+" 球";this.text(S,f,_+6,17,Mt,"center",!0,n-32);let x=c!=null&&c.solo?er(a):t.message||(c?Ts(a):"点球桌瞄准 · 按住力度条下拉再上推");if((h==null?void 0:h.winner)==null&&h&&(x=(t.message?t.message+"  ":"")+Ht(h)+" · "+Ws(a)+(Zt(a)&&h.call>=0?" · "+zt(h.call)+"袋":"")),t.placing&&(x=(t.message==="请在可摆区域内选择空位"?t.message:"点空位摆白球")+({D:" · D 区内",line:" · 开球线后",any:" · 全台"}[h==null?void 0:h.hand]||"")),a.moving&&(x="击球中 · 力度 "+t.power+"%"),u){x=u.summary;let P=n-35,z=s+19;if(this.dot(P,z,18,"#fff8dd"),u.index){let H=P+11*u.original.side,k=z-11*u.original.top;this.dot(H,k,4.5,"#d35740"),this.dot(H,k,2.5,"#fff8dd")}this.dot(P+11*u.source.side,z-11*u.source.top,3,"#004338");let U=u.message.replace("方向键","微调键");e.font="13px sans-serif";let O=e.measureText(U).width>n-20?Math.ceil(U.length/2):U.length;this.text(U.slice(0,O),f,_+54,13,Mt,"center",!1,n-16),O<U.length&&this.text(U.slice(O),f,_+72,13,Mt,"center",!1,n-16)}this.text(x,f,_+32,14,kt,"center",!1,n-24);let v=e.createLinearGradient(0,d-24,0,d+30);if(v.addColorStop(0,"rgba(3,20,18,0)"),v.addColorStop(1,"#061c19"),e.fillStyle=v,e.fillRect(0,d-24,n,i-d+24),u){this.box(6,d-39,n-12,44,"#061c19eb",14),this.row(d-36,u.options.map((z,U)=>[z,()=>t.selectTrial(U),u.index===U?"on":""]),36,10,n-20),this.text(u.time.toFixed(1)+" / "+u.duration.toFixed(1)+" 秒  ·  "+(u.sideStudy?u.legend:u.index?"红线原杆  白线试打  金线目标球":"只改上下击点  ·  白线母球  金线目标球"),f,d+15,12,Se,"center",!1,n-22),this.box(18,d+30,n-36,5,"#315950"),this.box(18,d+30,Math.max(3,(n-36)*u.time/u.duration),5,ut),this.row(d+50,[[u.playing?"暂停":u.time>=u.duration?"重播":"播放",()=>{u.time>=u.duration&&t.seekMovie(0),u.playing=!u.playing},"on"],[u.speed+" 倍",()=>u.speed=u.speed===1?.5:u.speed===.5?.25:1],["从头看",()=>{t.seekMovie(0),u.playing=!0}]]);let P=[["返回球桌",()=>t.exitReplay(),"gold"]];u.original.physics&&P.unshift([u.switchLabel,()=>{u.sideStudy=!u.sideStudy,t.selectTrial(0)}]),u.source.firstTime&&P.unshift(["看首碰",()=>{u.playing=!1,t.seekMovie(u.source.firstTime)}]),this.row(d+98,P)}else if(t.orbit)this.text((l.real?"江景球房":"经典球房")+"  ·  拖动环视，双指缩放",f,d+22,16,ut),this.row(d+57,[[l.real?"切到经典":"切到江景",()=>l.setRoom(!l.real,!1)],["俯视球桌",()=>{l.preset("top"),t.orbit=!1}],["回到击球",()=>t.orbit=!1,"gold"]]);else if(t.locked||dt(a))t.locked||this.row(d+90,[["暂停比赛",()=>t.panel="home"],[a.report?"上一杆":"玩法",()=>a.report?t.replay():t.panel="help"]]);else if(c!=null&&c.solo&&c.done)this.text(c.result.success?"完成练习 · "+a.shots+" 杆":"白球落袋 · 试着避开袋口",f,d+17,18,ut),this.row(d+50,[["换球形",()=>t.panel="solo"],["回放",()=>t.replay()],["重打尾球",()=>t.practice(null,-1,!0)]]),this.row(d+99,[["重摆原形",()=>t.practice(c.initial,c.index),"gold"]]);else if((h==null?void 0:h.winner)!=null||c!=null&&c.done){this.text(c?c.result.success?"挑战成功":"再练一次，找到手感":Ht(h,h.winner)+(ge(h)?" 赢得比赛":" 赢得本局"),f,d+15,20,ut,"center",!0);let P=[["球房",()=>t.panel="home"],["看回放",()=>t.replay()]];c&&!c.exam&&P.push(["重试",()=>t.start("lesson",c.index)]),this.row(d+49,P),this.row(d+97,[[c?c.exam&&c.results.length===pn?"查看成绩":"下一题":ge(h)?"再来一场":"下一局",()=>t.next(),"gold"]])}else{c!=null&&c.solo&&c.info&&this.text(c.info,f,d-15,13,ut,"center",!0,n-25);let P=this.tools();if(this.rail(d,P.slice(0,4),!0,200),this.rail(d,P.slice(4),!1,200),t.placing&&!t.panel){this.row(d+91,[["取消摆球",()=>{t.placing=!1,t.message=""},"on"]],36,74,n-160);return}this.power(d)}t.panel&&this.modal()}tools(){let{s:t}=this,e=t.g,n=e.drill,i=e.match,s=t.view,o=s.mode==="cue",a=t.tips.at(t.cueIndex);return[["home",()=>{t.placing=!1,t.panel="home"},"","","球房"],["rack",()=>{t.panel=n?"coach":i?"stats":"solo"},n!=null&&n.solo?"on":"","",n!=null&&n.solo?"教练":n?"助教":i?"赛况":"练球"],[o?"stand":"prone",()=>{t.placing=!1,o?(t.restance=!1,s.station?s.stand():s.preset("top")):s.lower()},o?"on":"","",o?"起身":"趴下"],[e.report?"replay":"help",()=>e.report?t.replay():t.panel="help","","",e.report?"回放":"玩法"],["spin",()=>t.panel="spin","","","杆法"],["chalk",()=>t.chalk(),a<.45?"warn":"gold",Math.round(a*100)+"%","擦巧粉"],["minus",()=>s.aimAngle(e.angle-.00175),"","","−"],["plus",()=>s.aimAngle(e.angle+.00175),"","","＋"]]}power(t,e=!1){var _,S;let{w:n,s:i}=this,s=i.g,o=s.match;if(Zt(s)&&o.call<0){e?this.button(n/2-45,t+47,90,40,"选袋",()=>i.panel="call","gold"):this.button(18,t+94,n-36,43,"选袋",()=>i.panel="call","gold");return}let a=e?26:72,c=i.side==="left"?a:n-a,h=t-104,l=t+78,u=l-h,d=(x=>Math.max(0,Math.min(1,x)))((S=(_=i.hand)==null?void 0:_.x)!=null?S:Xt),p=l-u*d;this.box(c-4,h,8,u,"#36544e",4),this.box(c-4,p,8,Math.max(2,l-p),ut,4);let m=l-u*mn;this.box(c-8,m-1,16,3,ut),this.dot(c,p,7,Mt);let g=i.hand?Math.round(Math.max(0,i.hand.gap-.012)*100):0;this.text(i.hand?"回拉 "+g+" cm · 向上推过金线出杆":"按住滑块向下回拉，再向上推过金线",n/2,e?t+83:t+108,12,ut,"center",!0,n-88),this.hits.push({type:"power",axis:"y",left:c-17,size:u,bottom:l,x:c-17,y:h,w:34,h:u})}modal(){let{w:t,h:e,c:n,s:i,top:s,bottom:o}=this,a=i.g,c=a.drill,h=a.match,l=i.panel,u=i.book,f=i.config,d=()=>{i.placing=!1,i.panel="",i.botTime=Date.now()+1100},p=y=>()=>i.panel=y;this.hits.length=0,n.fillStyle="rgba(0,10,9,.74)",n.fillRect(0,s+39,t,e-s-39);let m=s+42,g=e-m-o-12,_=l==="home"?Math.min(54,(g-130)/8):Math.min(54,(g-80)/8.7);this.box(10,m,t-20,g,"#0b2421",22,"#44645b");let S={home:"球房",acoustics:"听辨球声",lessons:"经典球形",coach:"本杆助教",record:"我的战绩",spin:"母球击点",help:"玩法",match:"对战设置",stats:"本局赛况",call:"黑八指定袋口",confirm:"重新开局",concede:"本局认输"};S.solo="单人练球",c!=null&&c.solo&&(S.coach="随台教练"),S.equipment="我的球杆",S.speech="裁判与助教",this.text(S[l],29,m+32,22,ut,"left",!0),this.button(t-91,m+14,63,36,"返回",d);let x=m+67,v=(...y)=>{this.row(x,y,_-8,26,t-52),x+=_},b=(y,w=Se)=>{this.text(y,t/2,x+12,14,w,"center",!1,t-54),x+=31},M=(y,w,C)=>{b(y),v(...C.map(([T,R])=>[T,()=>f[w]=R,f[w]===R?"on":""]))},E=(y,w=0,C=i.mode)=>{var T;(a.match&&a.match.winner==null||(T=a.drill)!=null&&T.exam&&!a.drill.done||a.shots&&!h&&!c)&&i.panel!=="confirm"?(this.nextAction=()=>{i.select(C),i.start(y,w)},i.panel="confirm"):(i.select(C),i.start(y,w))};if(l==="solo"){let y=i.savedShapes[i.mode];v(["导入比赛球形图片",()=>{i.editBoard(),i.editor.importPhoto()},"on"]),v(["自由摆球",()=>i.editBoard(),"gold"],y?["我的球形",()=>i.editBoard(y)]:["从空台开始",()=>{i.editBoard(),i.editor.points.fill(null,1)}]);for(let w=0;w<We.length;w+=2){let C=(t-60)/2,T=_*1.39;for(let R of[w,w+1]){let I=26+(R-w)*(C+8),[L,,P]=We[R],z=(c==null?void 0:c.solo)&&c.index===R;this.box(I,x,C,T-7,z?"#174a41":"#11352f",12,z?kt:"#2e554c");let U=Math.min(C*.39,(T-17)*1.82),O=U*.5,H=x+(T-7)*.5,k=I+10+U*.5;this.box(I+10,H-O/2,U,O,J(a)?"#185979":"#14634b",4,"#917356");for(let[$,N]of P)this.dot(k+$*U*.45,H+N*O*.43,P.length>9?1.3:2,ut);this.dot(k-.17*U,H+.266*O,1.9,Mt);let q=I+(C+U+12)/2;this.text(L,q,H-8,15,z?kt:Mt,"center",!0,C-U-21),this.text(P.length+" 球",q,H+11,12,Se),this.hits.push({x:I,y:x,w:C,h:T-7,type:"button",action:()=>i.practice(null,R)})}x+=T}b("金环是目标球，青环是下一球，大金圈是白球落点"),v(["经典单项 · 14 组",p("lessons")],["八杆测评",()=>E("exam")]),v(["返回球桌",d])}else if(l==="home"){b(so,ut),v(["中式八球",()=>E("free",0,"eight"),J(a)?"on":""],["斯诺克",()=>E("free",0,"snooker"),J(a)?"":"on"]),v(["电脑陪练",()=>{f.kind="cpu",i.panel="match"},"gold"],["同屏对战",()=>{f.kind="local",i.panel="match"},"gold"]),v(["单人练球",()=>{h&&h.winner==null||c!=null&&c.exam&&!c.done?(this.nextAction=()=>{i.start("free"),i.panel="solo"},i.panel="confirm"):i.panel="solo"},"on"],["八杆测评",()=>E("exam")],["战绩",p("record")]),v(["换球杆 · "+Ot[i.cueIndex].name,p("equipment")],["语音包",p("speech")]),v(["玩法说明",p("help")],["听辨球声",p("acoustics")],[i.sound?"声音 开":"声音 关",()=>{i.sound=!i.sound,i.sound?i.audio.unlock():i.audio.pause()}]),!h&&!c&&v(["摆白球",()=>{d(),i.placing=!0,i.view.preset("top")}],[i.assist?"辅助线 开":"辅助线 关",()=>i.assist=!i.assist],["撤销",()=>{i.message=a.undo()?"已撤销上一杆":"暂无可撤销的击球",d()}]),h&&v(["本局赛况",p("stats")]),c&&v(["本杆提示",p("coach")]);let y=["回到球桌",d,"on"];if(i.view.setRoom){let w=i.view;i.ready&&v(["绕台看球",()=>{d(),w.playerLed=!0,w.walkAround()},"gold"],["沉浸趴台",()=>{d(),w.immerse()},"on"],["球面特写",()=>{d(),w.inspectBall()}]),v([w.real?"切到经典":"切到江景",()=>{d(),w.setRoom(!w.real)},"gold"],["环视球房",()=>{d(),i.orbit=!0,w.preset("free"),w.pitch=.23,w.azimuth=-.34}],y)}else v(y);b(i.view.setRoom?"沉浸趴台会临时关闭辅助线，起身恢复":"当前使用平面球桌 · 3D 球房需要 WebGL 2")}else if(l==="equipment")b("每支球杆单独记录粉量，趴下可看杆头"),Ot.forEach((y,w)=>{let C=w===i.cueIndex,T=26,R=t-26,I=_*1.55;this.box(T,x,R-T,I,C?"#184d40":"#112f2b",14,C?kt:"#30544d"),this.text(y.name,42,x+21,17,C?kt:Mt,"left",!0),this.text(y.label,t-43,x+21,14,Se,"right");let L=x+I-20,P=(z,U,O,H,k)=>{n.fillStyle=k,n.beginPath(),n.moveTo(z,L-O),n.lineTo(U,L-H),n.lineTo(U,L+H),n.lineTo(z,L+O),n.closePath(),n.fill()};P(44,55,3,3,y.ferrule),P(55,t*.55,3,5,y.shaft),P(t*.55,t-46,5,7,y.butt),P(t*.55,t*.55+5,5,5,y.ring),P(t-62,t-57,7,7,y.ring),P(41,44,3,3,"#5293bd"),P(54,t-49,.4,.7,"rgba(255,255,255,.28)"),this.hits.push({type:"button",x:T,y:x,w:R-T,h:I,action:()=>i.chooseCue(w)}),x+=I+10}),v([i.tips.automatic?"自动擦巧粉 · 开":"自动擦巧粉 · 关",()=>{i.tips.automatic=!i.tips.automatic,i.save()},i.tips.automatic?"on":""]),b("运杆方向决定球杆在画面的哪一侧，也决定力度条的左右位置",ut),v(["运杆在右",()=>i.setSide("right"),i.side==="right"?"on":""],["运杆在左",()=>i.setSide("left"),i.side==="left"?"on":""]),v(["使用"+Ot[i.cueIndex].name+"球杆",d,"gold"]);else if(l==="acoustics"){let y=(w,C,T,R=0)=>[w,()=>{i.sound=!0,i.audio.unlock(),i.demo=null,C==="roll"?i.demo={v:T,start:Date.now()}:i.effects(C,T,0,R,0,0),i.save()}];b("点选试听会开启声音，不会改变球位"),b("撞球时听清脆的碰击，薄切时声音更轻",ut),v(y("轻碰","ball",.32),y("正撞","ball",3.35),y("薄切","ball",.66,3.28)),b("碰库时听橡胶和木框的低音",ut),v(y("轻碰库","rail",.54),y("重碰库","rail",3.76)),b("滚动时听台呢摩擦声随球速减弱",ut),v(y("慢滚","roll",.52),y("快滚","roll",3.8)),v(y("出杆","cue",3),y("落袋","pocket",1.6)),v(["返回球房",p("home"),"on"])}else if(l==="speech"){b("点选即试听并保存，裁判和助教可分别设置");for(let[y,w]of[["ref","裁判 · 开球、换手、得分与判罚"],["coach","助教 · 练习、走位与清台提示"]]){b(w,ut);let C=T=>[Oe[T],()=>i.chooseVoice(y,T),i.voices[y]===T?"on":""];v(C("m"),C("f"),C("off")),v(C("en"),C("ef")),x+=12}b(i.sound?"中文与英文均可离线播放":"选择声线会同时开启声音"),v(["返回球桌",d,"gold"])}else if(l==="concede")b("认输后，对手将赢得本局。"),v(["继续比赛",d],["确认认输",()=>i.giveUp(),"warn"]);else if(l==="confirm")b("开始新局会替换当前球桌，已记入的战绩保留。"),v(["继续当前局",d],["开始新局",this.nextAction,"gold"]);else if(l==="match")b((J(a)?"中式八球":"斯诺克")+"  ·  "+(f.kind==="cpu"?"电脑陪练":"双人轮流击球"),ut),f.kind==="cpu"&&M("陪练难度","level",[["入门",0],["进阶",1],["高手",2]]),M("赛制","race",[["一局定胜负",1],["三局两胜",2],["五局三胜",3]]),J(a)?v([f.strict?"碰库规则 开":"碰库规则 关",()=>f.strict=!f.strict],[f.called?"黑八指袋 开":"黑八指袋 关",()=>f.called=!f.called]):M("红球数量","reds",[["6 颗",6],["10 颗",10],["15 颗",15]]),v([f.guide?"辅助线 开":"辅助线 关",()=>f.guide=!f.guide],[f.first?f.kind==="cpu"?"电脑先手":"玩家 2 先手":f.kind==="cpu"?"我方先手":"玩家 1 先手",()=>f.first=1-f.first]),v(["开始比赛",()=>E(f.kind),"gold"]);else if(l==="lessons"){for(let y=0;y<te.length;y+=2)v(...[y,y+1].map(w=>[(u.drills[i.mode+w]?"✓ ":"")+ws(a,w),()=>E("lesson",w)]));v(["自由摆球 · 清台练习",p("solo")])}else if(l==="spin"){b("点选白球上的击球位置，离球心越远旋转越强");let y=Math.min(115,(g-220)/2),w=t/2,C=x+y+19,T=n.createRadialGradient(w-y*.3,C-y*.4,1,w,C,y);T.addColorStop(0,"#ffffff"),T.addColorStop(.7,"#f7f2dd"),T.addColorStop(1,"#afac98"),this.dot(w,C,y,T),this.text("高杆",w,C-y+23,14,Mn),this.text("低杆",w,C+y-23,14,Mn),this.text("左",w-y+21,C,14,Mn),this.text("右",w+y-21,C,14,Mn),this.dot(w+i.spin.x*y*.73,C-i.spin.y*y*.73,9,"#d94027"),this.hits.push({type:"spin",x:w-y,y:C-y,w:y*2,h:2*y,r:y*.73,cx:w,cy:C}),x=C+y+19,v(["恢复中杆",()=>i.spin={x:0,y:0}],["确定",d,"gold"])}else if(l==="coach"&&(c!=null&&c.solo)){let y=(w,C=Se)=>{this.text(w,t/2,x+_*.25,14,C,"center",!1,t-50),x+=_*.56};Pi(a).forEach((w,C)=>y(w,C===0?ut:C===5?kt:Mt)),c.info&&y("上杆 · "+c.info,ut),c.solution&&v(["慢动作示范",()=>i.replay(!0)],["参考瞄准",()=>{i.hint(),d()},"gold"]),v([c.coaching?"提示线 开":"提示线 关",()=>{c.coaching=!c.coaching,i.save()}],["调整摆球",()=>i.editBoard()]),v(...c.before?[["重打上杆",()=>i.practice(null,-1,!0)]]:[],["重摆原形",()=>i.practice(c.initial,c.index)]),v(["换球形",p("solo")],["自己打",d,"on"])}else if(l==="coach")if(b(Ts(a),ut),c.exam)b("测评时关闭辅助线和参考瞄准。");else{let y=c.order&&!c.done?hi(a):te[c.index][2].replace("方向键","微调键");for(let w=0;w<y.length;w+=20)b(y.slice(w,w+20),Mt);c.solution&&v(["看慢动作",()=>i.replay(!0)],["参考瞄准",()=>{i.hint(),d()},"gold"]),v(["重练本题",()=>i.start("lesson",c.index)],["其他球形",p("lessons")])}else if(l==="record"){b("完赛 "+u.frames+" 局   ·   玩家一胜 "+u.wins+" 局"),b("已通过 "+Object.keys(u.drills).filter(w=>w.startsWith(i.mode)).length+" / 14 个经典球形");let y=u.tests[0];y?(b("最近测评 · "+(y.mode==="eight"?"中八":"斯诺克")+"  "+y.score+" 分  "+y.grade,ut),y.sections.forEach(w=>b(w.name+"    "+w.rate+"%")),v(["推荐练习 · "+te[y.recommend][0],()=>E("lesson",y.recommend,y.mode),"on"])):b("完成八杆测评，看看哪里还需要练习。"),v(["开始八杆测评",()=>E("exam"),"gold"])}else if(l==="stats"){b("第 "+h.number+" 局  ·  "+h.race+" 局先胜  ·  "+h.frames.join(" 比 "),ut);for(let y=0;y<2;y++)b(Ht(h,y)+"   "+h.stats[y].shots+" 杆    进球 "+h.stats[y].pots+"    犯规 "+h.stats[y].fouls);h.log.slice(-3).forEach(y=>b("第 "+y.shot+" 杆  "+y.summary)),h.hand&&!dt(a)&&v(["摆白球",()=>{d(),i.placing=!0,i.view.preset("top")},"on"]),Zt(a)&&!dt(a)&&v(["指定黑八袋口",p("call")]),!dt(a)&&h.winner==null&&v(["本局认输",p("concede"),"warn"])}else if(l==="call"){b("按俯视球桌的位置选袋，选好后再击球。");for(let y of[[2,1],[3,0],[5,4]])v(...y.map(w=>[zt(w),()=>{h.call=w,d(),i.view.station||i.view.preset("top")},h.call===w?"on":""]))}else{for(let y of["点球桌定方向，双指捏合可缩放。","趴下后横拖微调，点看球可自由转头。","竖拖也可抬眼低头，点回正瞄准继续。","点击 − / ＋，每次微调约 0.1°。","趴下击球后跟随首碰球，拖动可接管视线。","绕台时按站位趴下，起身后留在原位。","点杆法，击点偏上为跟杆，偏下为拉杆。","擦巧粉补充抓力，减少偏杆打滑。","按住力度条向下回拉，再向上推过金线。","运杆在右或在左，可在我的球杆里切换。","比赛中点赛况可摆自由球或查看罚分。","白色通道看母球，金色看首碰球。","在练球中导入全台图，校准后可手动调整。"])b(y);v(["开始练习",d,"gold"])}}};var we=Math.PI*2;function ah(r,t,e=0,n=!1){let i=t/(Math.hypot(t,e)||1),s=1-Math.exp(-t*.64),o=.23+.49*s+.28*i,a=(n?.93:1)*(.82+.25*o),c={ball:[[1260,.0027,.45],[2380,.0035,.69],[3790,.0022,o*.6],[6340,.0016,o*.39]],miscue:[[419,.012,.3],[1630,.009,.61],[3710,.006,.47],[6120,.005,.3]],cue:[[330,.011,.45],[720,.006,.55],[1650,.003,.5],[4100,.002,.35*o]],rail:[[104,.029,.52],[212,.016,.59],[438,.008,.31*o],[1110,.004,.24*o*o],[2450,.0019,.12*o]],pocket:[[94,.032,.45],[194,.018,.67],[375,.012,.41],[833,.007,.27]]}[r],h=(r==="pocket"?.17+.19*s:.36*Math.pow(s,.58))*(.64+.36*i);return{body:c,level:h,bright:o,pitch:a,head:i}}function lh(r){let t=new Float32Array(Math.round(r*1.32)),e=527,n=0,i=0;for(let s=0;s<t.length;s++){let o=s/t.length,a=o*we*4,c=(e=Math.imul(e,1664525)+1013904223>>>0)/2147483648-1;n+=(c-n)*Math.min(1,21e3/r),i+=(c-i)*Math.min(1,5400/r);let h=Math.max(0,Math.min(1,(o-.14)*18,(.88-o)*20)),l=.14+.86*Math.max(0,.37+.63*Math.cos(a))**1.25;t[s]=(n-i)*h*l*(.218+.034*Math.sin(a*3))}return t}function co(r,t,e,n=0,i=!1,s){if(t==="chalk")return lh(r);let{body:o,level:a,bright:c,pitch:h,head:l}=ah(t,e,n,i),u={ball:.125,miscue:.11,cue:.125,rail:.16,pocket:.26}[t],f=t==="cue"?0:t==="ball"?l<.55?2:e>2?3:1:4,d=(t==="rail"?1.53:1)*h*48e3/r,p=t==="ball"?.88:t==="cue"?.78:t==="rail"?.32:.66,m=new Float32Array(Math.ceil(r*u)),g=8831,_=0;for(let S=0;S<m.length;S++){let x=S/r,v=0;for(let[E,y,w]of o)v+=w*Math.sin(x*we*E*h)*Math.exp(-x/(y*(.68+.5*c)));let b=(g=Math.imul(g,1664525)+1013904223>>>0)/2147483648-1;_+=(b-_)*(t==="ball"?.64:t==="cue"?.32:.12);let M=t==="ball"?.15+.58*(1-l):t==="pocket"?.62:.33;if(v+=_*(.72*Math.exp(-x/.0014)+M*Math.exp(-x/(t==="ball"?.004:.012))),t==="rail"){let E=x-.003;v*=.74,E>0&&(v+=(.2*Math.sin(2*we*88*E)+_*.54)*Math.exp(-E/.024))}if(t==="pocket")for(let[E,y]of[[.052,.52],[.126,.28]])x>E&&(v+=y*(Math.sin((x-E)*we*312)+_*2)*Math.exp(-(x-E)/.018));if(t==="miscue"&&(v+=(b-_)*.68*Math.exp(-x/.012)+.42*Math.sin(we*x*(2550-15600*x))*Math.exp(-x/.018)),s&&t!=="rail"&&t!=="miscue"){let E=S*d,y=Math.floor(E),w=f*4800+y,C=y<(f===4?9407:4799)?(s[w]+(s[w+1]-s[w])*(E-y))/32768:0;v=v*(1-p)+C*p*(t==="ball"?2.3:1.65)}m[S]=v*a}return m}function ch(r){let t=new Float32Array(r),e=Math.floor(r*.045),n=712,i=0,s=0,o=0,a=0,c=0,h=0;for(let l=0;l<r+e;l++){let u=(n=Math.imul(n,1664525)+1013904223>>>0)/2147483648-1;s+=(u-s)*Math.min(1,7800/r),a+=(s-a)*Math.min(1,3e3/r),i+=(a-i)*Math.min(1,1110/r),h+=(i-h)*Math.min(1,1480/r),o+=(h-o)*Math.min(1,420/r),c+=(u-c)*Math.min(1,115/r);let f=l/r,d=(a-i)*.34+(s-a)*.048,m=((h-o)*1.74+(i-h)*.52+d)*(.68+.078*Math.sin(f*we*9)+.05*Math.sin(f*we*25)+c*2.1);if(l<r)t[l]=m;else{let g=l-r;t[g]=m*(1-g/e)+t[g]*g/e}}return t}function ho(r,t){var l,u,f;if(!(r!=null&&r.moving))return null;let e=0,n=0,i=0,s=0,o=0;for(let d of r.balls){if(d.down)continue;let p=Math.hypot(d.vx,d.vz);p<.025||(e+=p,s+=p*d.x,o+=p*d.z,n=Math.max(p,n),i+=Math.min(p,Math.hypot(d.rx-d.vx,d.rz-d.vz)))}if(!e)return null;let a=1-Math.exp(-n*.79),c=i/e,h=(l=t==null?void 0:t.listener)==null?void 0:l.call(t,s/e,o/e);return{volume:((u=h==null?void 0:h.gain)!=null?u:1)*Math.min(.34,(.115+.055*Math.sqrt(e/n)+.045*c)*a**.74),rate:.52+1.22*a+.31*c,pan:(f=h==null?void 0:h.pan)!=null?f:Math.max(-.8,Math.min(.8,s/e*.5))}}var wi=class{update(t,e,n){var i;if(!n){if(this.source){let s=this.source,o=this.ctx.currentTime||0;this.param(this.gain.gain,0);try{s.stop(o+.085)}catch(a){}this.source=null}return}if(!this.source||this.ctx!==t){if(this.source&&this.update(null,null,null),this.ctx!==t){this.ctx=t;let c=ch(24e3);this.buffer=t.createBuffer(1,c.length,24e3),this.buffer.getChannelData(0).set(c)}let s=t.createBufferSource(),o=t.createGain(),a;try{a=(i=t.createStereoPanner)==null?void 0:i.call(t)}catch(c){}s.buffer=this.buffer,s.loop=!0,o.gain.value=0,s.connect(o),a?(o.connect(a),a.connect(e)):o.connect(e),s.onended=()=>{var c,h,l;(c=s.disconnect)==null||c.call(s),(h=o.disconnect)==null||h.call(o),(l=a==null?void 0:a.disconnect)==null||l.call(a)},s.start(0),this.source=s,this.gain=o,this.pan=a}this.param(this.gain.gain,n.volume),this.param(this.source.playbackRate,n.rate),this.pan&&this.param(this.pan.pan,n.pan)}param(t,e){t&&(t.setTargetAtTime?t.setTargetAtTime(e,this.ctx.currentTime||0,.019):t.value=e)}};function uo(r){let t;function e(){let v=t;if(t=null,v)try{v.stop(),v.destroy()}catch(b){}}function n(v,b,M){if(e(),!(!b||v==="off"))try{let E=t=r.createInnerAudioContext(),y=()=>{t===E&&(t=null,E.destroy())};E.onEnded(y),E.onError(()=>{t===E&&(y(),M==null||M())}),E.volume=.91,E.src=Es(v,b),E.play()}catch(E){e(),M==null||M()}}let i,s,o=!1,a=0,c=0,h=new Set,l=[],u=["cue","soft","cut","hard","drop","rail","rail-hard","chalk","miscue"],f=new wi,d=new Map,p,m=!1;function g(v,b){let M=o?ho(v,b):null;try{f.update(i,i==null?void 0:i.destination,s?M:null),M&&!s?(p||(p=r.createInnerAudioContext(),p.src="audio/roll.wav",p.loop=!0),p.volume=M.volume,(!m||Math.abs(p.playbackRate-M.rate)>.08)&&(p.playbackRate=M.rate),m||(p.play(),m=!0)):m&&(p.stop(),m=!1)}catch(E){}}function _(){var v;if(!o){o=!0;try{i=(v=r.createWebAudioContext)==null?void 0:v.call(r),i&&(s=new Int16Array(28608),u.slice(0,5).forEach((b,M)=>{let E=r.getFileSystemManager().readFileSync("audio/"+b+".wav");s.set(new Int16Array(E,44),M*4800)}))}catch(b){s=null}}try{(i==null?void 0:i.state)==="suspended"&&i.resume()}catch(b){}}function S(v,b,M,E=0,y=0,w=0,C=!0,T){var O,H;if(!o||b<.06)return;let R=Date.now();if(R-a>24&&(c=0,a=R),v==="ball"&&++c>4)return;let I=b/(Math.hypot(b,E)||1),L=1-Math.exp(-b*.66),P=v==="chalk"?7:v==="miscue"?8:v==="cue"?0:v==="rail"?b>1.7?6:5:v!=="ball"?4:I<.56?2:b>2?3:1,z=v==="chalk"?1:.78+.25*L+.09*I,U=(v==="rail"?.38:.96)*(.58+.42*I)*Math.sqrt(L);if(s)try{let k=i.createBufferSource(),q=i.createGain(),$=b<.42?.27:b<.84?.64:b<1.55?1.18:b<2.7?2:b<4.3?3.35:5.3,N=I<.5?2.5:I<.83?.85:0,G=[v,$,N,C].join("/");if(!d.has(G)){let D=co(48e3,v,$,$*N,C,s),B=i.createBuffer(1,D.length,48e3);B.getChannelData(0).set(D),d.size>=30&&d.delete(d.keys().next().value),d.set(G,B)}k.buffer=d.get(G),k.playbackRate.value=.985+.033*L,q.gain.value=((O=T==null?void 0:T.gain)!=null?O:1)*Math.min(1.15,Math.sqrt(b/$))/Math.sqrt(1+h.size*.29);let A;if(k.connect(q),T&&i.createStereoPanner)try{A=i.createStereoPanner(),A.pan.value=T.pan}catch(D){A=null}A?(q.connect(A),A.connect(i.destination)):q.connect(i.destination),h.add(k),k.onended=()=>{var D,B,X;h.delete(k),(D=k.disconnect)==null||D.call(k),(B=q.disconnect)==null||B.call(q),(X=A==null?void 0:A.disconnect)==null||X.call(A)},k.start();return}catch(k){s=null}try{let k=l.find(q=>q.file===P&&q.audio.paused);k||(l.length>=8&&l.shift().audio.destroy(),k={file:P,audio:r.createInnerAudioContext()},l.push(k),k.audio.src="audio/"+u[P]+".wav"),k.audio.volume=Math.min(1,U*((H=T==null?void 0:T.gain)!=null?H:1)),k.audio.playbackRate=z,k.audio.play()}catch(k){}}function x(){g(null),e();for(let v of h)try{v.stop()}catch(b){}h.clear();for(let v of l)v.audio.stop()}return{unlock:_,play:S,pause:x,speak:n,silence:e,roll:g,close(){var v;x(),p==null||p.destroy(),l.forEach(b=>b.audio.destroy()),(v=i==null?void 0:i.close)==null||v.call(i)}}}var hh=r=>{var t,e;return[(t=r.clientX)!=null?t:r.x,(e=r.clientY)!=null?e:r.y]},bn=new V;function fo(r,t,e){function n(l){return hh(l).map(u=>u/t.scale)}function i(l,u,f){let d=r.g,p=d.cue,m=null,g=1156;for(let S of d.balls){if(S.down||S===p||(bn.set(S.x,.028,S.z).project(l.camera),bn.z>1||bn.z<-1))continue;let x=(bn.x+1)*.5*l.width,v=(1-bn.y)*.5*l.height,b=(x-u)**2+(v-f)**2;b<g&&(g=b,m=S)}if(m)return l.aimAngle(Math.atan2(m.z-p.z,m.x-p.x)),!0;let _=l.world(u,f);return _&&Math.hypot(_.z-p.z,_.x-p.x)>.35?(l.aimAngle(Math.atan2(_.z-p.z,_.x-p.x)),!0):!1}let s=l=>{let[u,f]=n(l[0]),[d,p]=n(l[1]);return Math.hypot(u-d,f-p)};function o(l,u,f){let d=r.view,p=u-l.last,m=f-l.py;if(l.type==="aim"&&d.mode==="cue"&&r.ready&&!l.moved){let g=u-l.x0;if(m=f-l.y0,Math.hypot(g,m)<5)return;l.moved=!0,p=g,Math.abs(m)>Math.abs(g)*1.2&&(l.type="look",d.startScan())}if(l.walking){if(!l.moved&&Math.hypot(u-l.x0,f-l.y0)<5)return;l.moved=!0}if(l.type==="power"){let g=l.axis==="y"?F((l.bottom-f)/l.size,0,1):F((u-l.left)/l.size,0,1);if(r.hand){let _=r.hand.move(g,Date.now());if(_){r.fire(_);return}}}else if(l.type==="spin"){let g=(u-l.cx)/l.r,_=(l.cy-f)/l.r,S=Math.max(1,Math.hypot(g,_));r.spin=Math.hypot(g,_)<.09?{x:0,y:0}:{x:g/S,y:_/S}}else if(l.type==="aim"&&r.ready&&!r.placing){if(d.mode==="cue")d.aimAngle(r.g.angle+p*.0018);else if(!l.pick){let g=d.world(u,f),_=r.g.cue;g&&Math.hypot(g.z-_.z,g.x-_.x)>.03&&(r.g.angle=Math.atan2(g.z-_.z,g.x-_.x))}}else l.type==="put"?r.put(u,f):l.type==="orbit"?d.orbit(p,m):l.type==="look"&&(d.fixed||d.scanning)&&d.look(p,m);l.last=u,l.py=f}function a(l){var S,x;let u=r.view;if((S=r.tips)!=null&&S.job||u.entry||(x=u.walk)!=null&&x.defer)return;r.sound&&r.audio.unlock();let f=l.touches;if(!(f!=null&&f.length))return;if(r.editor){f.length===1?r.editor.start(...n(f[0])):r.editor.drag=null,e();return}if(u.visit&&f.length>1)return;if(f.length>1){if(r.resetInput(),!r.panel&&!r.placing){let[v,b]=n(f[0]),[M,E]=n(f[1]);u.walk&&u.stopWalk(),r.drag={type:"zoom",dist:s(f),cx:(v+M)/2,cy:(b+E)/2}}return}let[d,p]=n(f[0]),m=t.hits.find(v=>d>=v.x&&d<v.x+v.w&&p>=v.y&&p<v.y+v.h);if(!m&&u.visit){r.drag={type:"face",last:d,py:p},u.lookHere(d,p),e();return}if(!m&&(r.panel||r.movie))return;let g=(m==null?void 0:m.type)||(r.orbit||u.walk||u.detail?"orbit":u.fixed||u.scanning?"look":r.placing?"put":"aim"),_=r.drag={...m,type:g,x0:d,y0:p,last:d,py:p};if(_.step){u.holdStep(_.step),e();return}if(g==="orbit"&&u.walk&&(_.walking=!0,_.stopping=!!(u.walk.selected&&u.walk.moving),u.stopWalk()),g==="aim"&&u.mode!=="cue"&&r.ready&&!r.placing&&i(u,d,p)&&(_.pick=!0),g==="power"){if(!r.ready){r.resetInput();return}if(Zt(r.g)&&r.g.match.call<0){r.panel="call",r.resetInput(),e();return}r.hand=new gi(Date.now()),r.hand.goal=Xt}o(_,d,p),e()}function c(l){let u=r.view,f=r.drag,d=l.touches;if(r.editor&&(d!=null&&d.length)){r.editor.move(...n(d[0])),e();return}if(!f||!(d!=null&&d.length))return;let[p,m]=n(d[0]);if(f.type==="face"){u.lookHere(p,m),e();return}if(f.type==="zoom"&&d.length>1){let[g,_]=n(d[1]),S=s(d),x=(p+g)/2,v=(m+_)/2,b=x-f.cx,M=v-f.cy;u.mode==="cue"&&(r.ready||u.fixed)&&Math.hypot(b,M)>Math.abs(S-f.dist)*.6+1&&u.look(b,M),f.dist>0&&S>0&&u.magnify(S/f.dist,x,v),Object.assign(f,{dist:S,cx:x,cy:v})}else f.type!=="button"&&o(f,p,m);e()}function h(l){var p,m;if(r.editor){(p=l.changedTouches)!=null&&p.length?r.editor.end(...n(l.changedTouches[0])):r.editor.drag=null,e();return}let u=r.drag;if(!u)return;let[f,d]=(m=l.changedTouches)!=null&&m.length?n(l.changedTouches[0]):[u.last,u.py];u.walking&&(r.view.stopWalk(),u.walking=!1,!u.stopping&&!u.moved&&Math.hypot(f-u.x0,d-u.y0)<5&&r.view.sight(f,d)),u.type==="aim"&&r.view.mode==="cue"&&r.ready&&!u.moved&&Math.hypot(f-u.x0,d-u.y0)<5&&i(r.view,f,d),u.type==="button"&&!u.step&&f>=u.x-4&&f<=u.x+u.w+4&&d>=u.y-4&&d<=u.y+u.h+4&&u.action(),u.type==="put"&&r.put(f,d),u.type==="power"&&o(u,f,d),r.resetInput(),r.panel||r.save(),e()}return{start:a,move:c,end:h,cancel:()=>{r.editor&&(r.editor.drag=null),r.resetInput(),e()}}}var po=new WeakSet,mo=new WeakSet;function uh(r){var s,o,a,c,h,l,u,f;let t=0,e=0,n=0,i=0;if(typeof r=="number")t=e=n=i=r;else if(Array.isArray(r)){let[d=0,p=d,m=d,g=p]=r;r.length===2?(t=n=d,e=i=p):r.length===3?(t=d,e=i=p,n=m):(t=d,e=p,n=m,i=g)}else r&&typeof r=="object"&&(t=(o=(s=r.tl)!=null?s:r.topLeft)!=null?o:0,e=(c=(a=r.tr)!=null?a:r.topRight)!=null?c:0,n=(l=(h=r.br)!=null?h:r.bottomRight)!=null?l:0,i=(f=(u=r.bl)!=null?u:r.bottomLeft)!=null?f:0);return{tl:t,tr:e,br:n,bl:i}}function go(r,t,e,n,i){let s=Number(r)||0,o=Number(t)||0,a=Number(e)||0,c=Number(n)||0;a<0&&(s+=a,a=-a),c<0&&(o+=c,c=-c);let h=Math.min(a,c)/2,l=g=>Math.max(0,Math.min(h,Number(g)||0)),u=uh(i),f=l(u.tl),d=l(u.tr),p=l(u.br),m=l(u.bl);this.moveTo(s+f,o),d>0?this.arcTo(s+a,o,s+a,o+c,d):this.lineTo(s+a,o),p>0?this.arcTo(s+a,o+c,s,o+c,p):this.lineTo(s+a,o+c),m>0?this.arcTo(s,o+c,s,o,m):this.lineTo(s,o+c),f>0?this.arcTo(s,o,s+a,o,f):this.lineTo(s,o),this.closePath()}function fh(r){if(!r||mo.has(r)||typeof r.roundRect=="function")return r;try{r.roundRect=go,mo.add(r)}catch(t){}return r}function zs(r){var e;if(!r||po.has(r))return r;let t=(e=r.getContext)==null?void 0:e.bind(r);if(typeof t=="function")try{r.getContext=function(n,...i){let s=t(n,...i);return n==="2d"&&fh(s),s}}catch(n){}return po.add(r),r}function Os(r){if(!r||r.__roundRectCompatInstalled)return r;for(let t of["createCanvas","createOffscreenCanvas"]){let e=r[t];if(typeof e=="function")try{r[t]=function(...n){let i=e.apply(r,n);return zs(i)}}catch(n){}}try{Object.defineProperty(r,"__roundRectCompatInstalled",{value:!0,configurable:!0})}catch(t){try{r.__roundRectCompatInstalled=!0}catch(e){}}return typeof globalThis!="undefined"&&globalThis.wx&&globalThis.wx!==r&&Os(globalThis.wx),r}typeof CanvasRenderingContext2D!="undefined"&&CanvasRenderingContext2D.prototype&&typeof CanvasRenderingContext2D.prototype.roundRect!="function"&&(CanvasRenderingContext2D.prototype.roundRect=go);var dh="xiangdai.table.renderer";function xo(r=wx){var t,e,n;try{let i=((t=r.getDeviceInfo)==null?void 0:t.call(r))||((e=r.getSystemInfoSync)==null?void 0:e.call(r))||{},s=((n=r.getWindowInfo)==null?void 0:n.call(r))||{};return{platform:i.platform||s.platform||"unknown",system:i.system||s.system||"",sdkVersion:i.SDKVersion||s.SDKVersion||"",pixelRatio:s.pixelRatio||i.pixelRatio||1,windowWidth:s.windowWidth||i.windowWidth||0,windowHeight:s.windowHeight||i.windowHeight||0}}catch(i){return{platform:"unknown",system:"",sdkVersion:"",pixelRatio:1,windowWidth:0,windowHeight:0}}}function _o(r=wx){var e;let t=typeof globalThis!="undefined"&&(globalThis.__TABLE_RENDERER_MODE__||globalThis.__TABLE_RENDERER__)||"";if(["auto","3d","2d"].includes(String(t).toLowerCase()))return String(t).toLowerCase();try{let n=(e=r.getStorageSync)==null?void 0:e.call(r,dh);if(["auto","3d","2d"].includes(String(n).toLowerCase()))return String(n).toLowerCase()}catch(n){}return"auto"}function Ti(r){let t=String(r||"未知原因");return t.length>72?t.slice(0,72)+"…":t}function vo(r,t){var a,c,h,l,u;let e=((a=r.getWindowInfo)==null?void 0:a.call(r))||r.getSystemInfoSync(),n=(t==null?void 0:t.width)||e.windowWidth||390,i=(t==null?void 0:t.height)||e.windowHeight||844,s=Math.min(n/390,i/670),o=Math.min(82*s,Math.max(8,((h=(c=r.getMenuButtonBoundingClientRect)==null?void 0:c.call(r))==null?void 0:h.top)||((l=e.safeArea)==null?void 0:l.top)||e.statusBarHeight||8));return{scale:s,w:n/s,h:i/s,dpr:Math.min(2,(e.pixelRatio||2)*s),top:o/s,bottom:Math.min(58,Math.max(10,(i-(((u=e.safeArea)==null?void 0:u.bottom)||i))/s+5))}}function yo(r,t,e,n){var E,y,w,C;Os(r),zs(t);let i=vo(r,n);et(i);let s=_o(r),o={mode:s,actual:"2d",reason:"",device:xo(r)};s==="2d"&&(o.reason="已手动指定平面渲染");let a,c=i;if(s!=="2d"){try{a=e==null?void 0:e(t,i,{mode:s,platform:o.device.platform})}catch(T){a=null,e&&(e.lastError=T)}a||(o.reason=Ti(((E=e==null?void 0:e.lastError)==null?void 0:E.message)||"WebGL2 初始化失败"),console.warn("[renderer] 3D 不可用，使用平面渲染：",(e==null?void 0:e.lastError)||o.reason))}a||(a=new qt(t,i)),o.actual=a instanceof qt?"2d":"3d",o.webgl=a.rendererInfo||null;let h=uo(r),l;try{l=new _n(r,a,h)}catch(T){if(a instanceof qt)throw T;console.error("3D 初始化失败，切换平面渲染",T),o.actual="2d",o.reason=Ti((T==null?void 0:T.message)||T),a=new qt(t,c),l=new _n(r,a,h)}o.actual==="2d"&&s!=="2d"&&!l.message&&(l.message="兼容2D渲染："+o.reason);try{Object.defineProperty(globalThis,"__SESSION__",{value:l,configurable:!0})}catch(T){}globalThis.__TABLE_RENDERER_INFO__=o,a.setRoom&&a.walkAround&&(a.playerLed=!0,!l.g.drill&&l.ready&&!l.placing&&a.walkAround());let u=new Si(a.ctx,l,i),f=((y=t.requestAnimationFrame)==null?void 0:y.bind(t))||requestAnimationFrame,d=!1,p=!1,m=!1,g=0,_=0;function S(){!d&&!p&&!m&&(d=!0,f(b))}function x(){S()}function v(T){if(!(a instanceof qt)){o.actual="2d",o.reason=Ti(T),globalThis.__TABLE_RENDERER_INFO__=o;try{let R=new qt(t,c);l.g&&R.load(l.g),R.preset(a.mode||"top"),R.ctx.setTransform(c.dpr,0,0,c.dpr,0,0),R.cueIndex=l.cueIndex,l.orbit=!1,l.view=R,a=R,u.c=R.ctx,T&&!l.message&&(l.message="已切换平面渲染："+T),x()}catch(R){_++<3&&console.error("downgrade",R)}}}function b(){var R,I;if(d=!1,p||m)return;a.failed&&v(a.reason);let T=!1;try{let L=Date.now(),P=g?Math.min(.1,(L-g)/1e3):0;if(g=L,l.editor){let{w:O,h:H,top:k,bottom:q}=c;l.editor.draw(a.ctx,O,H,k,q),S();return}T=l.advance(L,P);let z=l.movie?l.movie.playing&&l.movie.game:l.g;if(l.demo&&l.panel==="acoustics"&&l.sound&&L-l.demo.start<1500){let O=l.demo.v*(1-(L-l.demo.start)/1500);z={moving:!0,balls:[{x:0,vx:O,vz:0,rx:O,rz:0}]},T=!0}else l.demo=null;h.roll(l.sound?z:null,l.demo?null:a),l.placing&&!l.panel?((R=a.savedInsets)!=null||(a.savedInsets=a.insets),a.insets={top:c.top+52,bottom:c.bottom+86}):a.savedInsets&&(a.insets=a.savedInsets,a.savedInsets=null),l.movie&&(a.insets={top:c.top+135,bottom:c.bottom+184,fitWidth:!0}),a.cueInset=c.bottom+86,a.draw({chalking:l.tips.job,coating:l.tips.at(l.cueIndex),power:l.power,spin:l.spin,stroke:l.stroke||0,assist:l.guide,placing:l.placing,waiting:!l.ready&&!l.shot,returning:(I=l.returns)==null?void 0:I[0],movie:l.movie});let U=a.ctx;if(U&&U.fillRect){U.save();try{U.setTransform(1,0,0,1,0,0),U.globalAlpha=1,U.globalCompositeOperation="source-over",U.fillStyle="#0b1f1c",U.fillRect(0,0,Math.ceil(c.w*c.dpr)+2,Math.ceil(c.h*c.dpr)+2)}finally{U.restore()}}a.present(),u.draw()}catch(L){if(_++<3&&console.error("frame",L),!(a instanceof qt))v(L&&L.message?L.message:String(L));else try{a.ctx.fillStyle="#061c19",a.ctx.fillRect(0,0,c.w,c.h)}catch(P){}}S()}l.wake=x,l.pick=()=>lr(r,t);let M=((w=t.createImage)==null?void 0:w.call(t))||((C=r.createImage)==null?void 0:C.call(r));return M&&(M.onload=()=>{u.logo=M,x()},M.src=n?"/logo.png":"logo.png"),x(),{...fo(l,u,x),resize(T){let R=vo(r,T);et(R),c=R,Object.assign(u,R),a.configure(R),l.resetInput(),x()},hide(){p=!0,l.demo=null,l.resetInput(),a.stopWalk(),l.save(),h.pause()},show(){p=!1,g=0,x()},close(){m=!0,l.save(),h.close()}}}Page({onReady(){this.attachTable()},attachTable(){wx.createSelectorQuery().in(this).select("#table").fields({node:!0,size:!0}).exec(r=>{let t=r[0];this.closed||!(t!=null&&t.node)||!t.width||!t.height||(this.table?this.table.resize(t):this.table=yo(wx,t.node,null,t))})},onResize(){this.attachTable()},onShow(){var r;(r=this.table)==null||r.show()},onHide(){var r;(r=this.table)==null||r.hide()},onUnload(){var r;this.closed=!0,(r=this.table)==null||r.close()},start(r){var t;(t=this.table)==null||t.start(r)},move(r){var t;(t=this.table)==null||t.move(r)},end(r){var t;(t=this.table)==null||t.end(r)},cancel(){var r;(r=this.table)==null||r.cancel()}});})();
