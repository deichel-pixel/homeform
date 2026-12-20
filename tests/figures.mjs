import assert from 'node:assert/strict';
import { EXERCISES } from '../js/exercises.js';
import { computePose, samplePose, hotOf } from '../js/figure.js';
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
 for(let k=0;k<24;k++){
  const u=k/24,P=computePose(samplePose(ex,u),ex.view),frames=rig(ex,P,u);
  for(const [name,frame] of Object.entries(frames)){
   assert.ok(frame.flat().every(Number.isFinite),ex.id+' '+name);
  }
  if(k%6)continue;
  body.close=!!ex.db&&k===18;
  body.small=k===12;
  body.paint(P,u,k*15,k===12,k===6?.9:0,{x:-180,y:-280,width:360,height:440});
  assert.ok(body.pix.some((v,i)=>i%4===3&&v),ex.id+' empty');
 }
}
console.log(EXERCISES.length+' exercises passed');
