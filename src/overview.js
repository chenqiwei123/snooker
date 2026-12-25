// The low view foreshortens the table, especially on phones. This inset
// keeps the whole layout readable and lets the player look toward a spot.
const X=x=>240+221*x,Y=z=>128+110*z;
export function drawMap(canvas,g){
  const {L,W}=g.bed,c=canvas.getContext('2d');
  c.clearRect(0,0,480,256);
  c.fillStyle=g.bed.mode==='snooker'?'#16634e':'#145479';
  c.fillRect(15,14,450,228);
  const dot=(x,y,r,tint)=>{
    c.fillStyle=tint;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
  };
  c.strokeStyle='#fffc';c.lineWidth=2;
  for(const x of [-1,0,1])for(const z of [-1,1])dot(X(x),Y(z),13,'#090909');
  for(const b of g.balls){
    if(b.down)continue;
    const x=X(b.x/L),y=Y(b.z/W);
    if(Math.hypot(b.vx,b.vz)>.07){
      c.strokeStyle=b.tint+'99';c.lineWidth=5;
      c.beginPath();c.moveTo(x,y);
      c.lineTo(x-clampTail(221*b.vx/L),y-clampTail(110*b.vz/W));c.stroke();
    }
    dot(x,y,8,b.id>8?'#fff':'#16130f');dot(x,y,6.8,b.tint);dot(x-2,y-2.2,1.8,'#ffffffce');
  }
}
const clampTail=v=>Math.sign(v)*Math.min(26,Math.abs(v)*.10);
export function lookAtMap(view,canvas,event){
  const box=canvas.getBoundingClientRect(),{L,W}=view.game.bed;
  const point={x:((event.clientX-box.left)*480/box.width-240)*L/221,
    z:((event.clientY-box.top)*256/box.height-128)*W/110};
  let target=point,best=L*.107;
  for(const b of view.game.balls){
    const dist=Math.hypot(b.x-point.x,b.z-point.z);
    if(!b.down&&dist<best){target=b;best=dist;}
  }
  view.center();
  view.frame(view.fixed);
  view.gaze.manual=true;
  const eye=view.camera.position,x=target.x-eye.x,z=target.z-eye.z;
  view.gaze.yaw=Math.atan2(z,x)-view.fixed.a;
  view.gaze.tilt=Math.atan2(eye.y-view.game.bed.r,Math.hypot(x,z))-Math.atan2(eye.y-.026,1.135);
}
