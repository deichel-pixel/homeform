import assert from 'node:assert/strict';
import { EXERCISES } from '../js/exercises.js';
import { animatedPose, hotOf } from '../js/figure.js';
import { rig, Body3D } from '../js/body3d.js';

// Render without browser dependencies, including the actual depth buffer.
globalThis.window={devicePixelRatio:1};
globalThis.document={createElement:()=>({
 clientWidth:150,clientHeight:150,style:{},setAttribute(){},
 getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}})
})};
assert.equal(EXERCISES.length,164);
for(const ex of EXERCISES){
 const body=new Body3D({classList:{contains:()=>true},appendChild(){}},ex,hotOf(ex));
 let last;
 for(let k=0;k<=100;k++){
  const u=(k%100)/100,P=animatedPose(ex,u);
  const previous=animatedPose(ex,(u+1-Math.min(.065,110/ex.cycle))%1);
  const frames=rig(ex,P,u,previous);
  for(const s of [-1,1]){
    for(const part of ['arm','fore','hand','thumb','finger0_','finger1_','finger2_','finger3_']){
      assert.ok(frames[part+s],ex.id+' missing '+part);
    }
    const palm=frames['hand'+s];
    for(const axis of palm.slice(1))assert.ok(Math.abs(Math.hypot(...axis)-1)<1e-5,ex.id+' hand axis');
    if(last&&!ex.db&&!ex.band&&!ex.bar){
      for(const axis of [1,2]){
        const cos=palm[axis].reduce((a,v,i)=>a+v*last['hand'+s][axis][i],0);
        assert.ok(cos>0.5,ex.id+' abrupt hand rotation at '+u);
      }
    }
    if(['pushup','chairDip','inclinePushup'].includes(ex.id))assert.ok(palm[3][1]<-.99,ex.id+' support');
  }
  if(ex.band==='feet'){
    for(const s of [-1,1]){
      const [a,,d]=frames['strap'+s], [z,y,x]=P[s===1?'R':'L'].hand;
      assert.ok(a.every((v,i)=>Math.abs(v+d[i]-[x,y,z][i])<1e-5),ex.id+' band attachment');
    }
  }
  if(ex.id==='armCircles'){
    const [x,y]=P.R.hand;
    assert.ok(Math.abs(Math.hypot(x,y-P.sh[1])-20)<.2,'circular arm path');
  }
  if(ex.id==='tableRow')assert.ok(frames.upper[3][1]>.9,'row faces up');
  if(ex.id==='burpee'&&k===78)assert.ok(P.R.hand[1]>P.head[1]+32,'jump reach');
  if(ex.id==='stepTouchPull'&&last){
    assert.ok([-1,1].some(s=>{
      const a=frames['foot'+s][0],b=last['foot'+s][0];
      return a.every((v,i)=>Math.abs(v-b[i])<1e-5);
    }),'step without planted foot');
  }
  if(['sumoSquat','sideLunge','deepSquatHold','russianTwist','claspedFold'].includes(ex.id)){
    const a=frames.hand1,b=frames['hand-1'];
    assert.ok(Math.hypot(...a[0].map((v,i)=>v-b[0][i]))>4.5,ex.id+' palm gap');
    assert.ok(a[2].every((v,i)=>Math.abs(v-b[2][i])<1e-5),ex.id+' parallel hands');
  }
  if(ex.band==='hands')assert.ok(frames.strap,ex.id+' missing strap');
  if(['arnoldPress','wristCurl','reverseWristCurl'].includes(ex.id)){
    assert.ok(frames.weight1[0][0]-frames['weight-1'][0][0]>=29,ex.id+' weight spacing');
  }
  if(['wristCurl','reverseWristCurl'].includes(ex.id)){
    if(last)assert.deepEqual(frames.hand1[0],last.hand1[0],ex.id+' wrist moved');
    if(k===0||k===50)assert.ok((frames.weight1[0][1]-60)*(k===0?-1:1)>3,ex.id+' curl direction');
  }
  if(['dbCurl','frontRaise','dbRdl','zottmanCurl'].includes(ex.id)&&!k){
    assert.ok(P.R.hand[2]-P.L.hand[2]>60,ex.id+' dumbbell clearance');
  }
  if(['bicycleCrunch','hipHinge','lungeTwist'].includes(ex.id)){
    for(const q of [P.L,P.R])assert.ok(Math.hypot(...q.hand.map((v,i)=>v-P.head[i]))>12,ex.id+' hand inside head');
  }
  if(ex.id==='diamondPushup'){
    for(const q of [P.L,P.R]){
      const delta=q.elbow.map((v,i)=>v-P.sh[i]);
      const front=frames.upper[3].reduce((sum,v,i)=>sum+v*delta[2-i],0);
      assert.ok(Math.hypot(q.elbow[2]/20,front/12)>1,'elbow inside chest');
    }
  }
  const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  if(ex.id==='windmill'&&(k===25||k===75)){
    const [low,high]=k===25?[P.R,P.L]:[P.L,P.R];
    const tip=low.hand.map((v,i)=>v+15*(v-low.elbow[i])/27);
    assert.ok(distance(tip,high.toe)<6,'opposite foot out of reach');
    assert.ok(high.hand[1]-high.sh[1]>54,'upper arm not vertical');
  }
  if(ex.id==='seatedTwist'){
    assert.ok(distance(P.R.hand,[-19,4.2,22])<.1,'support hand moved');
    if(k>=32&&k<=76){
      assert.ok(P.R.ankle[2]<P.L.ankle[2],'leg not crossed');
      assert.ok(distance(P.L.elbow,P.R.knee)<14,'elbow too far from knee');
      assert.ok(frames.head[3][2]<.1,'gaze not over back shoulder');
      assert.ok(distance(P.L.hand,P.L.sh)>55.5,'front arm not straight');
      assert.ok(P.L.elbow[2]>P.R.knee[2]+8&&P.L.hand[2]>P.R.knee[2]+25,'front arm on the wrong side of the knee');
      const chest=[P.R.sh[2]-P.L.sh[2],P.L.sh[0]-P.R.sh[0]],arm=[P.L.hand[0]-P.L.sh[0],P.L.hand[2]-P.L.sh[2]];
      assert.ok((chest[0]*arm[0]+chest[1]*arm[1])/Math.hypot(...chest)/Math.hypot(...arm)>.97,'arm not in chest direction');
    }
  }
  // Vergleich mit dem Übungsheft
  if(ex.id==='lyingTwist'&&k>=30&&k<=76){
    assert.ok(distance(P.L.knee,P.R.knee)<17,'knees apart');
    assert.ok(P.R.knee[1]<12&&P.R.knee[2]>40,'knees not lowered to the side');
  }
  if(ex.id==='catCow'&&k===0){
    assert.ok(distance(P.L.hand,P.L.sh)>54,'cat arms bent');
    assert.ok(P.head[1]<P.sh[1]-10,'cat chin not tucked');
  }
  if(ex.id==='figureFour'&&k>=50&&k<=60){
    const th=P.L.knee.map((v,i)=>v-P.L.hip[i]);
    for(const q of [P.L,P.R])assert.ok((q.hand[0]-P.L.hip[0])*th[1]-(q.hand[1]-P.L.hip[1])*th[0]>200,'hands not behind thigh');
  }
  if(ex.id==='seatedHamstring'&&k===60)assert.ok(distance(P.R.hand,P.R.ankle)<13,'hands miss feet');
  if(ex.id==='sideKneeElbow'&&k%50===0){
    const q=k===50?P.L:P.R;
    assert.ok(distance(q.elbow,q.knee)<12,'side crunch misses knee');
  }
  last=frames;
  for(const [name,frame] of Object.entries(frames)){
   assert.ok(frame.flat().every(Number.isFinite),ex.id+' '+name);
  }
  if(k%25||k===100)continue;
  body.close=!!ex.db&&k===75;
  body.small=k===50;
  body.paint(P,u,k*3.6,k===50,k===25?.9:0,{x:-180,y:-280,width:360,height:440},previous);
  assert.ok(body.pix.some((v,i)=>i%4===3&&v),ex.id+' empty');
 }
}
console.log(EXERCISES.length+' exercises passed');
