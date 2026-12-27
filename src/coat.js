import * as T from 'three';
import {expression} from './people.js';
import {cast} from './cast.js';
import {clamp} from './game.js';

const V=(...args)=>new T.Vector3(...args);
const Q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const X=V(1,0,0),pi=Math.PI;

// Solve the joint in the plane defined by the target and an anatomical
// pole. The pole interpolates from an elbow behind the hip to a high
// pendulum elbow. In particular the shoulder does not chase the cue tip.
function joint(start,end,pole,l1,l2){
  const dir=end.clone().sub(start),d=Math.max(.001,dir.length());dir.normalize();
  const along=clamp((l1*l1-l2*l2+d*d)/(2*d),0,d);
  pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  return start.clone().addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(Math.max(.0001,l1*l1-along*along)));
}

export function coatPlayer(root){
  const {body,bones,rest,place,child}=cast(root,'coat');
  const skull=bones.Head;
  // Rotate about the original joint axes. A small longitudinal correction
  // accounts for the source rig's short humeri and long forearms.
  function link(name,next,p,end){
    const from=rest[next].clone().sub(rest[name]),to=end.clone().sub(p);
    const ratio=clamp(to.length()/from.length(),.83,1.32);
    place(name,p,new T.Quaternion().setFromUnitVectors(from.normalize(),to.normalize()));
    const scale=bones[name].scale;
    if(Math.abs(from.x)>.8)scale.x=ratio;
    else if(Math.abs(from.y)>.8)scale.y=ratio;
  }
  function fingers(side,q,grip){
    const s=side==='Right'?-1:1;
    let parent=side+'Hand';
    for(let j=1;j<5;j++){
      const name=side+'HandIndex'+j;
      const curl=grip?[.98,1.87,2.82,2.96][j-1]:.057*j;
      child(name,parent,q.clone().multiply(Q(0,0,-s*curl)));
      parent=name;
    }
    child(side+'Thumb',side+'Hand',q.clone().multiply(Q(grip?.74:-.23,s*(grip?.62:.41),grip?.3:.27)));
  }
  function update(w,cue,now=performance.now(),beat,visit){
    const f=expression('coat',now,beat,visit,w.lean);
    body.material.userData.express(f);
    const b=w.lean,travel=w.gait??w.stride,step=w.step,move=travel*(1-b);
    const swing=Math.sin(step)*move,breath=Math.sin(now*.00166)*(1-b);
    root.position.set(w.x,w.floor,w.z);root.rotation.y=w.yaw;root.scale.x=w.hand??1;
    root.updateMatrixWorld(true);
    const cueAxis=X.clone().applyQuaternion(cue.quaternion);
    const tip=root.worldToLocal(cue.position.clone());
    const dir=root.worldToLocal(cue.position.clone().add(cueAxis)).sub(tip).normalize();
    // Shift weight over the cue as aim changes. Keep both feet planted
    // and ignore shaft travel along the shot line.
    const lateral=clamp(tip.x+.155,-.23,.23)*b;
    const anchor=w.address??tip.z;
    const elevation=clamp(dir.y,0,.59);
    const reach=clamp(anchor-1.10,-.22,.21);
    const forward=reach*.56*b;
    const hipHeight=.972-.052*b+.008*Math.cos(step*2)*Math.abs(move);
    const pivot=V(.015*swing+.124*b+lateral,hipHeight,forward-.066*b);
    const twist=-.47*b+.115*swing;
    const pitch=(1.835-elevation*.82-clamp(-w.floor-.78,0,.05)*2)*b;
    place('Hips',pivot,Q(.66*b,twist*.46,-.033*swing));
    child('Spine','Hips',Q(.04+pitch*.87,twist*.82,.036*b));
    child('Spine1','Spine',Q(.042+pitch,twist,.042*b-.02*swing));
    child('Spine2','Spine1',Q(.046+pitch+.007*breath,twist,.045*b-.04*swing).premultiply(Q(0,0,-.24*b)));
    const nod=f.chat?-.055:(w.nod??.29)*.62;
    const gaze=f.chat?.17:(w.glance??0)-.105*swing;
    child('Neck','Spine2',Q(.095+.88*b+f.pitch*.32,twist*.6+f.turn*.43,0));
    child('Head','Neck',Q((nod+f.pitch)*(1-b)+.17*b+.008*breath,
      (gaze+f.turn)*(1-b),.038*b-.017*swing+f.roll));

    skull.position.x-=.041*b;
    skull.position.y-=.014*b;
    child('HeadTop','Head');
    // Carry the selected cue tip-up. Once addressed, the grip has a
    // constant coordinate along the shaft for every feather and follow-through.
    const delivery=ease((b-.05)/.89);
    const gripDistance=clamp(anchor-.028,.84,1.37);
    const grip=V(-.306,.827+.012*swing,.14+.075*swing);
    const target=tip.clone().addScaledVector(dir,gripDistance);
    target.z=clamp(target.z,-.34,.32);target.y=clamp(target.y,.78,1.24);
    grip.lerp(target,delivery);
    const carry=V(.057,-.908,-.416).normalize().lerp(dir,delivery).normalize();
    const worldAxis=carry.clone();worldAxis.x*=root.scale.x;worldAxis.applyQuaternion(root.quaternion);
    cue.quaternion.setFromUnitVectors(X,worldAxis);
    cue.position.copy(root.localToWorld(grip.clone())).addScaledVector(worldAxis,-(.88+(gripDistance-.88)*delivery));
    const pivotZ=forward-.024;
    const wristAngle=delivery*.73*Math.atan2(pivotZ-grip.z,.38);
    const gripQ=Q(Math.atan2(carry.y,-carry.z)+wristAngle,-Math.atan2(carry.x,-carry.z),pi*.5);
    const backHand=grip.clone().add(V(.115,.036,-.004).applyQuaternion(gripQ));
    // The bridge stays fixed on the cloth, independent of the rear hand.
    const bridgeTip=w.bridge??V(-.155,.824,.82);
    const bridge=V(bridgeTip.x+.059,bridgeTip.y+.015,bridgeTip.z-.142);
    bridge.z=clamp(bridge.z,.41,.96);
    for(const side of ['Left','Right']){
      const s=side==='Left'?1:-1;
      const phase=step+(s<0?pi:0);
      const lift=.062*Math.max(0,Math.cos(phase))*Math.abs(move);
      // Triangular displacement cancels rail travel while a shoe bears weight.
      const slide=Math.asin(Math.sin(phase))*.28/pi*clamp(move/.63,-1,1);
      const ankle=V(.151*s+slide+.032*b*s,.103+lift,
        .05*s+.132*b*s+.045*Math.sin(phase)*move);
      const pelvis=child(side+'UpLeg','Hips');
      const knee=joint(pelvis,ankle,V(s*.27,0,1),.414,.412);
      link(side+'UpLeg',side+'Leg',pelvis,knee);
      link(side+'Leg',side+'Foot',knee,ankle);
      const shoe=Q(.19*lift/.062,s*(.14+.27*b)+.47*move,-s*lift*.45);
      place(side+'Foot',ankle,shoe);
      child(side+'ToeBase',side+'Foot',shoe);child(side+'Toe',side+'ToeBase',shoe);
      const clav=child(side+'Shoulder','Spine2');
      const shoulder=child(side+'Arm',side+'Shoulder');
      shoulder.z+=(s>0?.019:-.024)*b;
      shoulder.y+=(s<0?.073:.053)*b;
      link(side+'Shoulder',side+'Arm',clav,shoulder);
      const wrist=s<0?backHand:V(.277,.883,.044-.122*swing).lerp(bridge,ease(b));
      const pole=s<0?V(-.34+.31*b,.14+1.65*b,-1+.84*b):V(.34+.72*b,.14-.20*b,-1+.92*b);
      if(s>0&&f.raise){
        // Free hand only. Bring the wrist forward before lifting and
        // opening the palm, keeping the elbow below the shoulder.
        wrist.lerp(V(.232,1.487,.122),f.raise);
        wrist.z+=.08*Math.sin(pi*f.raise);
        pole.lerp(V(.53,-1,-.18),f.raise);
      }
      const elbow=joint(shoulder,wrist,pole,.293,.279);
      if(s<0){
        // During the stroke the elbow is supported by the shoulder. The
        // forearm swings past vertical, lifting the wrist at either end.
        const hinge=V(-.205+lateral,grip.y+.388+(grip.z-pivotZ)*dir.y/Math.max(.80,-dir.z),pivotZ);
        const offset=clamp(wrist.z-hinge.z,-.21,.21);
        hinge.y-=.52*offset*offset;
        elbow.lerp(hinge,ease((b-.70)/.30));
      }
      link(side+'Arm',side+'ForeArm',shoulder,elbow);
      link(side+'ForeArm',side+'Hand',elbow,wrist);
      const handQ=s<0?gripQ:Q(.05-.41*b,-1.53*b,-1.50*(1-b)-.044*b);
      if(s>0&&f.raise)handQ.slerp(Q(0,-1.46,1.54).premultiply(Q(0,0,f.wave)),ease(f.raise*1.77));
      place(side+'Hand',wrist,handQ);fingers(side,handQ,s<0);
    }
    root.updateMatrixWorld(true);
  }
  return {root,skull,body,bones,update};
}
