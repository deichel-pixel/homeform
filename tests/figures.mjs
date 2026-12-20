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
  if(ex.band==='hands')assert.ok(frames.strap,ex.id+' missing strap');
  if(['arnoldPress','wristCurl','reverseWristCurl'].includes(ex.id)){
    assert.ok(frames.weight1[0][0]-frames['weight-1'][0][0]>=29,ex.id+' weight spacing');
  }
  if(['wristCurl','reverseWristCurl'].includes(ex.id)){
    if(last)assert.deepEqual(frames.hand1[0],last.hand1[0],ex.id+' wrist moved');
    if(k===0||k===50)assert.ok((frames.weight1[0][1]-60)*(k===0?-1:1)>3,ex.id+' curl direction');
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
