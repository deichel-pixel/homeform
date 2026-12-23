// Variante C – körperlokale Flächen, Beleuchtung und Tiefenpuffer (ohne externe Bibliotheken).
const pi=Math.PI,rad=pi/180,{sin,cos,sqrt,abs,max,min}=Math;
const plus=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),unit=a=>mul(a,1/(Math.hypot(...a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mix=(a,b,f)=>plus(a,mul(sub(b,a),f)),clamp=x=>max(0,min(1,x));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];

function frame(p,q,axis=X){
 let y=unit(sub(q,p));if(!dot(y,y))y=Y;
 let z=cross(axis,y);
 if(dot(z,z)<1e-6)z=cross(abs(y[0])<.9?X:Y,y);
 z=unit(z);return [p,cross(y,z),y,z];
}
function at([p,x,y,z],a,b,c){return plus(p,plus(mul(x,a),plus(mul(y,b),mul(z,c))))}
// Local Y points from the first joint to the second. Profiles are rings [height,width,depth,forward].
function geometry(rows,style,part,side,small){
 const n=small?12:part==='thigh'||part==='body'?56:32, verts=[],idx=[];
 const steps=small?1:part==='thigh'?5:part==='body'?5:3;
 const end=(rows.length-1)*steps;
 for(let j=0;j<=end;j++){
 let i=min(rows.length-2,Math.floor(j/steps)),u=j/steps-i;
 let [h,width,d,offset]=[0,1,2,3].map(k=>{let [a,b,c,e]=[-1,0,1,2].map(m=>rows[max(0,min(rows.length-1,i+m))][k]||0);return b+.5*u*(c-a+u*(2*a-5*b+4*c-e+u*(3*(b-c)+e-a)))});
 for(let k=0;k<n;k++){
 let w=width,f=offset,r=k*2*pi/n,s=sin(r),c=cos(r),o=-s*side,t=0,l=1,fac=1;
 let bump=(a,b)=>Math.exp(-a*a-b*b);
 if(part==='thigh'){
 // Local front is +Z, outward is X * side.
 let a=Math.atan2(o,c),quad=((h-21)/19)**2+((a-.08)/1.42)**2,inner=((h-15)/14)**2+((a+1.62)/.51)**2;
 {
 t=quad<1||((h-23)/16)**2+((a-.98)/.55)**2<1||((h-30)/10)**2+((a+.59)/.45)**2<1?1:inner<1?2:0;
 fac+=.095*bump((h-19)/13,a/.42)+.1*bump((h-22)/15,(a-1)/.5)+.1*bump((h-31)/8,(a+.6)/.45);
 l-=.15*bump((h-23)/14,(a-.48)/.12)+.13*bump((h-26)/11,(a+.32)/.115);
 }}

 if(part==='body'){
 let a=abs(s),fr=max(0,c),back=max(0,-c);
 fac+=fr*(.105*bump((h-42)/6,(a-.5)/.37)+.045*bump((h-26)/11,(a-.21)/.15))+.07*back*bump((h-39)/10,(a-.45)/.32);
 l-=fr*(.18*bump((h-40)/9,a/.055)+.16*bump((h-36.5-2*a*a)/.86,(a-.48)/.38)+.12*bump((h-24)/11,(a-.47)/.075)+.09*bump((h-23)/12,a/.04))+back*.24*bump((h-32)/20,a/.085);
  if(style===2){
 let rib=bump((h-41)/5.7,(a-.52)/.38),ab=bump((h-26)/11,(a-.22)/.16);
 fac+=fr*(.12*rib+.075*ab*(.63+.37*cos((h-26)*pi/3))+.05*bump((h-27)/8,(a-.75)/.18))+back*(.12*bump((h-42)/7,(a-.56)/.3)+.09*bump((h-32)/13,(a-.21)/.15));
 w*=1+.045*bump((h-40)/9,0)-.025*bump((h-19)/6,0)
 }
 if(h>15&&h<35)l-=fr*.09*Math.exp(-((a/.37)**4))*Math.pow(abs(cos((h-17)*pi/6)),10);
 }
  if(style===2){
 if(part==='arm')fac+=.19*bump((h-16)/7,(c-1)/.4)+.11*bump((h-12)/8,(c+1)/.48);
 if(part==='fore')fac+=.09*bump((h-9)/7,(abs(s)-1)/.3);
 if(part==='shin')fac+=.16*bump((h-13)/8,(c+1)/.45)+.06*bump((h-14)/9,(o-.8)/.45);
 if(part==='thigh')fac+=.085*bump((h-18)/13,(o-.8)/.45)+.09*bump((h-18)/14,(c+1)/.42);
 }
 if(part==='glute'){w*=1+.011*h;f+=.014*h*h}


 // Materialnummern ab 6 sind anatomische Bereiche, unabhängig von der Übung.
 if(part==='thigh')t=t===1?6:t===2?7:c<-.2?8:0;
 else if(part==='body')t=h<8&&c<-.25?9:h<36?(c<-.45?10:c>.45?11:12):h<51?(c>.26?13:c<-.2?14:0):0;
 else if(part==='glute')t=9;
 else if(part==='arm')t=h<8?15:h<26?(c>0?16:17):0;
 else if(part==='delt')t=15;
 else if(part==='fore')t=h<22?18:0;
 else if(part==='shin')t=h>1&&h<29&&c<0?19:0;
 else if(part==='weight')t=3;
 verts.push([s*w*fac,h,f+c*d*fac,t,l]);
 if(j){let b=j*n+k,a=b-n,e=j*n+(k+1)%n;idx.push(a,b,e,a,e,e-n)}
 }}
 for(let j=0;j<=end;j++)for(let k=0;k<n;k++){
 let v=(a,b)=>verts[max(0,min(end,j+a))*n+(k+n+b)%n].slice(0,3);
 let normal=unit(cross(sub(v(0,1),v(0,-1)),sub(v(1,0),v(-1,0))));
 verts[j*n+k].push(...normal)}
 return {verts,idx:new Uint16Array(idx),buf:new Float32Array(verts.length*6)}
}
function oval(x,y,z){return Array.from({length:11},(_,i)=>{let r=pi*(i/10-.5);return [y*sin(r),x*cos(r),z*cos(r)]})}

// Variable-radius tubes following each curled finger around the handle.
function digit(path,material){
 const verts=[],idx=[],n=14,end=(path.length-1)*4;
 const point=u=>{
 let i=min(path.length-2,Math.floor(u)),q=u-i;
 return path[i].map((_,k)=>{
 let [a,b,c,d]=[-1,0,1,2].map(j=>path[max(0,min(path.length-1,i+j))][k]);
 return b+.5*q*(c-a+q*(2*a-5*b+4*c-d+q*(3*(b-c)+d-a)))
 })};
 let x=X;
 for(let j=0;j<=end;j++){
 let [a,b,c,r]=point(j/4),v=unit(sub(point(min(end,j+.1)/4).slice(0,3),point(max(0,j-.1)/4).slice(0,3)));
 if(abs(dot(x,v))>.999)x=abs(v[1])<.9?Y:Z;
 let z=unit(cross(x,v));x=cross(v,z);
 for(let k=0;k<n;k++){
 let angle=k*2*pi/n,N=plus(mul(x,sin(angle)),mul(z,cos(angle)));
 verts.push([...plus([a,b,c],mul(N,r)),material,1,...N]);
 if(j){let b=j*n+k,a=b-n,e=j*n+(k+1)%n;idx.push(a,b,e,a,e,e-n)}
 }}
 return {verts,idx:new Uint16Array(idx),buf:new Float32Array(verts.length*6)}
}
const soleProfile=[[-7,.1,.1,3],[-5,3.6,3.6,3.7],[0,4.2,5.2,5.2],[7,4.5,3.8,3.8],[14,5,2.7,2.65],[19,4.6,2.25,2.25],[21,.1,.1,2]];

// Beide Hände werden im selben lokalen Koordinatensystem wie die Hantel
// gezeichnet. Dadurch halten Finger und Scheibe auch bei Drehungen Kontakt.
function sharedWrist(id,s){
 if(id==='dbWoodchop')return [-6,s*15,0];
 if(id==='dbSwing')return [s*8.9,-4,0];
 return [s*8.2,.25,id==='gobletSquat'?-2:0];
}
function sharedMesh(meshes,s,id){
 const put=(part,path,material=5)=>meshes.push([part+s,digit(path,material)]);
 const wrist=sharedWrist(id,s);
 if(id==='dbWoodchop'){
   put('hand',[[...wrist,2.4],[-4,s*14.5,0,2.5],[0,s*14,0,2.3],[3,s*13.4,0,1.6]]);
   for(let i=0;i<4;i++){
     const z=(i-1.5)*1.8;
     put('finger'+i+'_',[[0,s*14,z*.7,1.1],[4,s*13.2,z,1],[6.9,s*11.8,z,.95],[7.3,s*9,z,.94],[7,s*7,z,.7],[6.9,s*6.6,z,.1]]);
   }
   put('thumb',[[-5,s*14,0,1.4],[-4,s*13.2,s*3,1.25],[-3,s*12.3,s*6.7,1.1],[-1,s*9,s*7.4,.95],[0,s*8,s*7.4,.12]],4);
 }else if(id==='dbSwing'){
   put('hand',[[...wrist,2.1],[s*5.2,-2.8,0,2.4],[s*3.7,0,0,2.15],[s*3.3,2,0,1.95],[s*3.1,3.9,0,1.1]]);
   for(let i=0;i<4;i++){
     const y=(i-1.5)*1.9;
     put('finger'+i+'_',[[s*3.4,y,0,1],[s*2.35,y,s*1.75,1],[s*.7,y,s*2.27,.92],[-s*.95,y,s*2.18,.86],[-s*1.7,y,s*1.62,.65],[-s*1.95,y,s*1.51,.1]]);
   }
   put('thumb',[[s*3.8,-3.6,0,1.45],[s*3.35,-3.8,-s*2,1.25],[s*1.8,-3.6,-s*3.35,1],[s*.4,-2.8,-s*3.9,.85],[0,-2.4,-s*3.8,.12]],4);
 }else{
   put('hand',[[...wrist,2.25],[s*5.6,2.3,0,2.55],[s*5.6,4,0,2],[s*6.7,5.3,0,1.6]]);
   for(let i=0;i<4;i++){
     const z=(i-1.5)*1.86;
     const r=Math.sqrt(7.5**2-z*z);
     put('finger'+i+'_',[[s*5,3.5,z*.68,1.18],[s*(r-.5),5,z,1.02],[s*r,7.2,z,.94],[s*r,10.6,z,.93],[s*(r-.85),12.4,z,.9],[s*(r-2.2),12.8,z,.73],[s*(r-2.6),12.8,z,.08]]);
   }
   put('thumb',[[s*5.6,2,0,1.5],[s*4.3,3.6,-2.3,1.32],[s*2.8,4.85,-3.45,1.1],[s*1.5,5,-4.32,.81],[s*.95,5,-4.5,.1]],4);
 }
}

const cache=new Map(), surfaces=new Map();
function model(ex,small){
 const m=2,meshes=[];
 const key=[ex.db==='one'?ex.id:ex.db||false,!!ex.bar,ex.band==='hands'?ex.id:ex.band==='feet'?'feet':!!ex.band,punches.has(ex.id),small].join('/');
 if(cache.has(key))return cache.get(key);

 const add=(name,rows,part=name,s=1)=>{
   const id=name+':'+small+':'+(part==='hand'&&rows[0][0]===-1);
   if(!surfaces.has(id))surfaces.set(id,geometry(rows,m,part,s,small));
   meshes.push([name,surfaces.get(id)]);
 };
 add('body',m? [[-9,.3,.3],[-6,11,7],[1,16,10],[9,16,10],[17,13,9],[26,14.3,10],[36,17.7,11],[43,19.5,11.3],[49,20,9.3],[53,17,7],[56,9,5.8],[58,.2,.2]]:[[-8,.1,.1],[-4,13,8],[6,15,10],[20,13,9],[45,19,10],[51,18,8],[55,9,5],[56,.1,.1]]);
 add('neck',[[49,.1,.1],[52,6,6],[59,5.1,5.6],[65,5,5],[67,.1,.1]]);
 add('head',m? [[-11,.1,.1,6],[-10,4,4,4.4],[-7,6.6,7.3,1.8],[-1,8.1,9.8],[5,8,9.6,-.6],[9,5.7,7,-.9],[11,.1,.1,-1]]:oval(8.7,10.7,9.3));
 if(ex.band==='feet')for(const s of [-1,1])add('strap'+s,[[0,1.3,1.3],[1,1.3,1.3]]);
 if(ex.band==='hands')add('strap',[[0,1.3,1.3],[1,1.3,1.3]]);
 for(let s of [-1,1]){
 let limb=(name,rows)=>add(name+s,rows,name,s);
 limb('glute',oval(m?8.55:8.25,10.4,6.6));
 limb('thigh',[[-7,.1,.1],[-4,7,7],[2,9.3,10.6],[10,9.5,10.9],[20,8.9,10],[30,7.6,8.1],[38,5.9,6.4],[44,5.5,5.8],[48,3.8,4],[49,.1,.1]]);
 limb('shin',[[-5,.1,.1],[-2,5,5],[3,5.6,6],[12,6.3,7,-1.2],[18,5.9,6.6,-1.5],[30,3.9,4.6,-.9],[40,3.1,3.7],[45,3,3],[47,.1,.1]]);
 limb('foot',soleProfile);
 limb('arm',[[-6,.1,.1],[-4,5.8,5.7],[2,7.2,7.4],[8,6.2,6.5],[15,5.4,6],[20,5,5.6],[27,3.9,4.2],[30,3.8,3.8],[34,.1,.1]]);
 limb('fore',[[-4,.1,.1],[0,4,4],[7,4.7,4.8],[14,4,4.3],[25,2.7,2.6],[29,2.5,2.5],[31,.1,.1]]);
 const db=ex.db&&(ex.db!=='R'||s===1);
 const closed=db||ex.bar||ex.band||punches.has(ex.id);
 if(closed){
 if(db&&(ex.db!=='one'||s===1))limb('weight',[[-12,0,0],[-11.9,5.6,5.6],[-11,6.6,6.6],[-7,6.6,6.6],[-6,5.7,5.7],[-5.9,1.35,1.35],[-5.4,1.35,1.35],[5.4,1.35,1.35],[5.9,1.35,1.35],[6,5.7,5.7],[7,6.6,6.6],[11,6.6,6.6],[11.9,5.6,5.6],[12,0,0]]);

 if(ex.db==='one'){
   sharedMesh(meshes,s,ex.id);
 }else{
 limb('hand',[[-1,1.8,1.6],[0,2.8,2.4],[2,3.65,2.15,-.65],[4,4.25,1.65,-1.55],[6.2,4.3,1.4,-2.05],[7.6,3.9,1.05,-2.15],[8.2,.1,.1,-2]]);
 for(let i=0;i<4;i++){
 let x=-s*(3.06-i*2.04),r=[1.01,1.04,.98,.89][i],d=[0,.18,0,-.44][i];
 let path=[[4.9,-2.1,.4],[6.6,-2.3,1],[8+d,-1.98,1.04],[9.05+d,-.9,1],[9.13+d,.6,.96],[8.2+d,1.92,.94],[6.7,2.38,.92],[5.3-d,2.1,.85],[4.8-d,1.8,.58],[4.6-d,1.6,.05]];
 meshes.push(['finger'+i+'_'+s,digit(path.map(([y,z,w])=>[x,y,z,r*w]),5)])
 }
 meshes.push(['thumb'+s,digit([[1,1,.1,.55],[2.5,2,.38,1.68],[3.55,3.26,1,1.47],[3.8,4.3,2.47,1.27],[3.05,5.25,3.52,1.18],[1.72,5.95,3.95,1.12],[.8,6.3,3.98,.8],[.44,6.42,3.88,.08]].map(([x,y,z,r])=>[-s*x,y,z,r]),4)]);
 }
 }else{
   limb('hand',[[-2,.1,.1],[0,2.7,2.3],[5,3.9,1.9],[8,3.9,1.3],[9,.1,.1]]);
   for(let i=0;i<4;i++){
    const x=-s*(2.85-i*1.9),y=[15,16,15,13][i];
    meshes.push(['finger'+i+'_'+s,digit([[x,6,0,.7],[x,8,0,.96],[x*1.13,11,.16,.9],[x*1.23,y-.7,.45,.75],[x*1.23,y,.48,.06]],5)]);
   }
 }
 if(m){if(!closed)limb('thumb',oval(1.35,3.7,1.35));limb('ear',oval(1.05,2.1,1.35));limb('delt',oval(6.7,7.9,7))}
 }
 cache.set(key,meshes);return meshes
}
const bg=[232,237,246],orange=[255,122,34],gold=[255,191,126];
function drawMesh(mesh,F,M,m,cam){
 const {verts,buf,idx}=mesh,{zbuf,pix,W,H,scale,ox,oy}=M;
 const transform=v=>[dot(v,cam[0]),dot(v,cam[1]),dot(v,cam[2])];
 let [p,x,y,z]=F.map(transform);
 const bend=F===M.frames.body;
 const lower=bend&&M.frames.lower.map(transform);
 const upper=bend&&M.frames.upper.map(transform);
 for(let i=0,j=0;i<verts.length;i++,j+=6){
 let v=verts[i],a=v[0],b=v[1],c=v[2],l=v[4],r=v[5],s=v[6],t=v[7];
 if(bend){
  const k=clamp((b-19)/14);
  x=mix(lower[1],upper[1],k);y=mix(lower[2],upper[2],k);z=mix(lower[3],upper[3],k);
  p=mix(lower[0],sub(upper[0],mul(upper[2],26)),k);
 }
 buf[j]=ox+scale*(p[0]+x[0]*a+y[0]*b+z[0]*c);
 buf[j+1]=oy-scale*(p[1]+x[1]*a+y[1]*b+z[1]*c);
 buf[j+2]=p[2]+x[2]*a+y[2]*b+z[2]*c;
 let nx=x[0]*r+y[0]*s+z[0]*t,ny=x[1]*r+y[1]*s+z[1]*t,nz=x[2]*r+y[2]*s+z[2]*t;
 let light=max(0,-.48*nx+.72*ny+.50*nz),rim=max(0,nx*.87+ny*.37-nz*.32),shine=max(0,-.29*nx+.4*ny+.86*nz);
 let color=M.palette[v[3]];
 let lum=m===0?.89+.09*light:m===1?l*(.69+.34*light+.05*ny):l*(.41+.58*light+.10*ny+.09*nz);
 let spec=m===2?85*rim**4+55*shine**24:0;
 for(let h=0;h<3;h++)buf[j+3+h]=min(255,color[h]*lum+spec*(.78+h*.16)+(m===2?h*9*(1-light):0))
 }
 for(let i=0;i<idx.length;i+=3){
 let A=idx[i]*6,B=idx[i+1]*6,C=idx[i+2]*6,ax=buf[A],ay=buf[A+1],bx=buf[B],by=buf[B+1],cx=buf[C],cy=buf[C+1];
 let dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,D=dx*ey-dy*ex;
 if(D<.00001)continue;
 let x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(W-1,Math.floor(max(ax,bx,cx))),y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(H-1,Math.floor(max(ay,by,cy)));
 let du=ey/D,dv=-dy/D;
 for(let py=y0;py<=y1;py++){
 let u=((x0-ax)*ey-(py-ay)*ex)/D,v=((py-ay)*dx-(x0-ax)*dy)/D;
 for(let px=x0,j=py*W+x0;px<=x1;px++,j++,u+=du,v+=dv){
 let w=1-u-v;if(w<-.00001||u<-.00001||v<-.00001)continue;
 let depth=buf[A+2]*w+buf[B+2]*u+buf[C+2]*v;if(depth<=zbuf[j])continue;
 zbuf[j]=depth;let q=j*4;
 for(let k=0;k<3;k++)pix[q+k]=buf[A+3+k]*w+buf[B+3+k]*u+buf[C+3+k]*v;
 pix[q+3]=255
 }}}
}
const teal=[58,231,211],finger=[221,232,248],steel=[111,132,165];
function palette(ex,hot,side){
 const p=[bg,orange,gold,steel,teal,finger,...Array(14).fill(bg)];
 if(punches.has(ex.id))p[4]=finger;
 const on=r=>hot.has(r)||hot.has(r+'.'+side);
 const has=s=>ex.muscles.some(m=>m.includes(s));
 if(on('th')){
  if(has('hintere'))p[8]=orange;
  if(has('Innenschenkel'))p[7]=orange;
  if(has('Beine')||has('vordere')||has('Hüftbeuger')||(!has('hintere')&&!has('Innenschenkel')))p[6]=orange;
  if(has('Beine'))p[7]=gold;
 }
 if(on('gl'))p[9]=orange;
 if(on('lo')){
  if(has('Rücken')||has('Rumpf'))p[10]=orange;
  if(has('seitlicher')||has('Core')||has('Rumpf'))p[12]=orange;
  if(!has('seitlicher')&&(!has('unterer Rücken')||has('Bauch')))p[11]=orange;
 }
 if(on('up')){
  if(has('Brust')||has('Ganzkörper'))p[13]=orange;
  if(has('Rücken')||has('Ganzkörper'))p[14]=orange;
 }
 if(on('shd'))p[15]=ex.muscles[0].includes('Schulter')?orange:gold;
 if(on('ua')){
  if(!has('Trizeps')||has('Bizeps'))p[16]=has('Rücken')?gold:orange;
  if(!has('Bizeps')||has('Trizeps'))p[17]=has('Brust')?gold:orange;
 }
 if(on('fa'))p[18]=orange;
 if(on('sh'))p[19]=orange;
 return p;
}

// HomeForm: vorwärts, hoch, seitlich. Modell: seitlich, hoch, vorwärts.
const xyz=([a,b,c])=>[c,b,a];
const between=(a,b)=>mix(a,b,.5);
const rotate=(x,y,t)=>plus(mul(x,cos(t)),mul(y,sin(t)));
const negative=v=>mul(v,-1);
function limb(a,b,axis,length){
 const f=frame(a,b,axis);
 f[2]=mul(sub(b,a),1/length);
 return f;
}
function gripAxis(ex,s,u,f){
 if(ex.id==='floorFly'||ex.id==='benchFly')return frame([0,0,0],f,mul(Z,s))[1];
 const neutral=ex.grip==='x'||ex.grip==='xs'||ex.id==='dbSideBend'||ex.band;
 let x=frame([0,0,0],f,negative(X))[1];
 let z=cross(x,f);
 if(neutral){
  // Daumen folgt dem Unterarm, Handfläche zeigt zur Körpermitte.
  if(ex.id==='lateralRaise'||ex.id==='reverseFly')
    return frame([0,0,0],f,mul(Z,-s))[1];
  return mul(z,-s);
 }
 if(ex.id==='zottmanCurl'||ex.id==='arnoldPress'){
  const r=ex.id==='zottmanCurl'?clamp((u-.35)/.10)-clamp((u-.90)/.10):clamp(min(u,1-u)/.30);
  return rotate(x,z,-s*pi*r);
 }
 if(['frontRaise','dbRdl','reverseWristCurl','dbPress','floorPress','benchPress','pullup','negativePullup','deadHang','hangingLegRaise','hangingKneeRaise'].includes(ex.id))x=negative(x);
 return x;
}

const joinedHands=new Set(['sumoSquat','sideLunge','deepSquatHold','russianTwist','claspedFold']);
const punches = new Set(['shadowBoxing', 'uppercuts', 'overheadPunch', 'boxKnee']);
const overhead = new Set(['jumpingJack','stepJacks','starJump','armCircles','sideReach','latStretch','neckStretch','shoulderStretch']);
const horizontal = new Set(['armSwings','proneYTW','pronePulldown','reverseSnowAngel']);
const onBench = new Set(['chairDip','inclinePushup','oneArmRowBench','tuckLSit']);
const floorReach = new Set(['superman','birdDog','childPose','puppyPose','proneYTW','pronePulldown']);
function smooth(lo,hi,value) {
  const t=clamp((value-lo)/(hi-lo));
  return t*t*(3-2*t);
}

// Freie Hände folgen dem Unterarm mit etwas Verzögerung. Die verzögerte
// Pose kommt aus dem Übungszyklus, damit auch Pause und Spiegelung stimmen.
function freeHand(p,ex,s,u,hand,elbow,previous) {
  const id=ex.id, f=unit(sub(hand,elbow));
  const old=unit(sub(xyz(previous.hand),xyz(previous.elbow)));
  const velocity=sub(hand,xyz(previous.hand));
  const swing=clamp(Math.hypot(...velocity)/20);
  const fist=punches.has(id);
  const bench=onBench.has(id)?ex.props[0].v1:0;
  const height=hand[1]-bench;
  const roll={forwardFold:65,inchworm:59,burpee:58}[id]||19;
  const contact=1-smooth(5,roll,height);
  const reach=floorReach.has(id)||overhead.has(id)||id==='reachUp';
  const relax=(1-contact)*(reach?.25:1);
  // Die Schwerkraft senkt lockere Hände, die Finger folgen zeitversetzt.
  const trail=plus(mul(sub(old,f),.38),mul(velocity,-.004));
  const offset=plus(mul(trail,min(1,.24/(Math.hypot(...trail)||1))),mul(Y,-.16*relax));
  let dir=unit(plus(f,fist?[0,0,0]:offset));
  const wide=overhead.has(id),flat=horizontal.has(id);
  let lateral=frame([0,0,0],dir,wide?Z:flat?Y:X);
  let x=wide?mul(lateral[3],-1):flat?lateral[3]:mul(lateral[3],s);
  if(id==='sideReach') x=rotate(x,lateral[1],-s*.55);
  else if(id==='armCircles') x=mul(lateral[1],-s);
  else if(wide) x=rotate(x,lateral[1],-s*(1-smooth(-1,.25,dir[1]))*1.35);
  if(flat) x=rotate(x,lateral[1],id==='armSwings'?s*1.1:0);
  if(!wide&&!flat){
    const pronation=floorReach.has(id)?1.35:id==='squat'||id==='speedSquat'?1.28*smooth(.25,.95,dir[2]):.18+.3*swing;
    x=rotate(x,lateral[1],pronation);
  }
  if(fist){
    const extension=clamp(Math.hypot(...sub(hand,p['arm'+s][0]))/56);
    x=rotate(x,lateral[1],id==='uppercuts'?-.95:smooth(.62,.98,extension)*1.45);
  }
  if(id==='wristStretch'&&s===1){
    const held=smooth(.03,.25,u)*(1-smooth(.8,.99,u));
    dir=unit(mix(dir,[0,-1,.1],held));
    x=mix(x,rotate(negative(X),Z,smooth(.45,.65,u)*pi),held);
  }
  if(['forwardFold','inchworm','burpee'].includes(id)){
    // Die Handfläche schon vor dem Aufsetzen nach unten drehen.
    x=unit(mix(x,X,1-smooth(18,76,height)));
  }
  if(contact>0){
    // Stützpunkte bleiben stabil, auch wenn der Ellbogen wandert.
    const forward=id==='sidePlank'?[s,0,0]:id==='diamondPushup'?unit([-.09*s,0,1]):Z;
    const planted=cross(forward,negative(Y));
    const angle=Math.acos(max(-1,min(1,dot(dir,forward))));
    if(angle>.001 && angle<pi-.001){
      dir=unit(plus(mul(dir,sin((1-contact)*angle)),mul(forward,sin(contact*angle))));
    }else dir=unit(mix(dir,forward,contact));
    x=mix(x,planted,contact);
  }
  let curl=0;
  const held=smooth(0,.25,u)*(1-smooth(.8,1,u));
  if(joinedHands.has(id)){
    const axis=p.upper[1],up=p.upper[2],front=p.upper[3];
    dir=id==='claspedFold'?unit(sub(hand,at(p.upper,0,26,0))):unit(plus(up,mul(front,.55)));
    dir=unit(sub(dir,mul(axis,dot(dir,axis))));
    x=mul(cross(dir,axis),-s);
  }else if(id==='chestStretch'){
    dir=unit(sub(hand,at(p.upper,0,26,0)));
    x=mul(cross(dir,p.upper[1]),-s);
  }else if(id==='hipCircles'||id==='hipThrust'){
    dir=unit(plus(mul(p.upper[2],-1),mul(p.upper[3],.38)));
    x=mul(cross(dir,p.upper[1]),-s);
  }else if(id==='butterfly'){
    dir=unit([0,-.6,.8]);x=X;curl=.5;
  }else if(id==='torsoTwist'){
    dir=unit(plus(p.upper[3],mul(p.upper[2],.54)));
    x=mul(cross(dir,p.upper[1]),-s);
  }else if(['crossKneeRaise','sideKneeElbow','hipHinge','lungeTwist','bicycleCrunch'].includes(id)){
    dir=unit(plus(p.upper[2],mul(p.upper[3],-.25)));
    x=mul(cross(dir,p.upper[1]),-s);
  }else if(id==='armCircles'){
    dir=f;x=mul(cross(f,Y),-1);
  }else if(id==='neckStretch'&&s<0){
    dir=unit(mix(f,[.8,-.45,0],.57*held));
    x=Z;
  }else if(id==='tricepStretch'){
    dir=s>0?rotate(f,cross(f,X),.60*held):unit(mix(f,[.8,-.52,-.25],held*.88));
    x=s>0?X:Z;
  }else if(id==='shoulderStretch'){
    const angle=.28+2.9*smooth(.3,1,held);
    dir=s>0?f:[0,-cos(angle),sin(angle)];x=s>0?unit(cross(f,Z)):X;
  }else if(id==='figureFour'||id==='happyBaby'){
    dir=unit(mix(f,id==='figureFour'?[s*.2,-.95,.25]:[-s*.16,.79,.58],held));
    x=X;
  }else if(id==='windmill'){
    dir=f;x=mul(cross(dir,p.upper[2]),s);
  }else if(id==='seatedTwist'){
    dir=s>0?unit([.3,-.21,-1]):f;x=X;
  }else if(id==='tableRow'){
    dir=unit([0,1,-.15*s]);
    x=mul(Z,s);
    curl=1.36;
  }else if(id==='doorRow'){
    dir=Z;x=mul(Y,-s);curl=1.25;
  }else if(id==='calfStretch'||id==='standingHamstring'){
    dir=unit(mix(dir,[-s*.14,-.94,.34],held));
    x=mix(x,X,held);
    curl=.32*held;
  }else if(id==='quadStretch'&&s===1){
    dir=unit(mix(dir,[0,-.52,-1],held));
    x=mix(x,Y,held);
    curl=1.32*held;

  }

  const palm=frame(hand,plus(hand,dir),x);
  p['hand'+s]=palm;
  if(fist){
    for(let i=0;i<4;i++)p['finger'+i+'_'+s]=palm;
    p['thumb'+s]=palm;
    return;
  }
  const bend=id==='windmill'||id==='seatedTwist'||id==='chestStretch'||joinedHands.has(id)||id==='crossKneeRaise'||id==='sideKneeElbow'?0:relax*(.25+.22*swing)+curl;
  for(let i=0;i<4;i++){
    const angle=bend*(.72+.21*i);
    const y=rotate(palm[2],palm[3],angle);
    const pivot=at(palm,0,7,0);
    p['finger'+i+'_'+s]=[sub(pivot,mul(y,7)),palm[1],y,cross(palm[1],y)];
  }
  const thumb=at(palm,-s*3.65,4.7,.45);
  const tip=at(palm,-s*(5.6-bend),8,joinedHands.has(id)?0:1+2*bend);
  p['thumb'+s]=frame(thumb,tip,palm[1]);
}

// Den tiefsten Punkt der geformten Sohle bestimmen. Der Knöchel folgt
// der Ferse, sobald die Zehen den Boden berühren.
const grounded = new Set([
 'pushup','plank','mountainClimber','inclinePushup','diamondPushup','widePushup',
 'pikePushup','plankShoulderTaps','burpee','plankJacks','inchworm','archerPushup',
 'hinduPushup','bearCrawl','renegadeRow','pushupHold','negativePushup','legSwingSide',
 'lungeTwist','squatReach','reachUp','downDog','toeSquat','skipping','sidePlank','tableRow'
]);
function groundLift(foot,lock=false){
 const [p,x,y,z]=foot;
 let low=lock?Infinity:0;
 for(const [h,w,d,f] of soleProfile){
   const bottom=p[1]+h*y[1]+f*z[1]-Math.hypot(w*x[1],d*z[1]);
   low=min(low,bottom);
 }
 return -low;
}
function sharedFrame(ex,center,sh){
 const reach=unit(sub(center,sh));
 if(ex.id==='dbWoodchop'){
   const transverse=frame(sh,center,X)[1];
   return frame(center,plus(center,transverse),reach);
 }
 const axis=ex.oneAxis==='arm'?reach:Y;
 return frame(center,plus(center,axis),X);
}

export function rig(ex,P,u,previous=P){
 const hip=xyz(P.hip),sh=xyz(P.sh),head=xyz(P.head),waist=xyz(P.waist);
 const right=sub(xyz(P.R.sh),xyz(P.L.sh)),body=frame(hip,sh,right);
 const lower=frame(hip,waist,sub(xyz(P.R.hip),xyz(P.L.hip)));
 const upper=frame(waist,sh,right),neck=frame(sh,head,right);
 neck[0]=at(neck,0,-52,0);
 // look: Kopf dreht weiter als die Schultern (Grad, zur rechten Seite)
 if(P.look){
  const x=rotate(neck[1],negative(neck[3]),P.look*rad);
  neck[1]=x;neck[3]=cross(x,neck[2]);
 }
 let p={body,neck,head:[head,...neck.slice(1)],lower,upper};
 const center=between(xyz(P.L.hand),xyz(P.R.hand));
 const shared=ex.db==='one';
 if(ex.band==='hands'){
   const a=xyz(P.L.hand),z=xyz(P.R.hand);
   p.strap=limb(a,z,Y,1);
 }
 const grip=shared?sharedFrame(ex,center,sh):null;
 for(const s of [-1,1]){
  const q=P[s===1?'R':'L'];
  let h=xyz(q.hip),k=xyz(q.knee),a=xyz(q.ankle),toe=xyz(q.toe),shoulder=xyz(q.sh),elbow=xyz(q.elbow),hand=xyz(q.hand);
  p['ear'+s]=[at(p.head,s*7.8,-1,-.8),...neck.slice(1)];
  p['glute'+s]=[at(lower,s*7.35,1,-5.3),...lower.slice(1)];
  if(ex.id==='dbSwing'||ex.id==='dbWoodchop'){
    elbow=plus(elbow,mul(grip[ex.id==='dbSwing'?1:2],s*5));
  }
  const side=negative(lower[1]);
  p['thigh'+s]=limb(h,k,side,44);
  p['shin'+s]=limb(k,a,side,43);
  const foot=frame(a,toe,negative(X));
  // Der Zielpunkt der Zehen liegt unterhalb des Knöchels.
  const forward=rotate(foot[2],foot[3],.22),sole=cross(foot[1],forward);
  const soleFrame=[sub(a,mul(sole,7)),foot[1],forward,sole];
  if(grounded.has(ex.id)){
    const lift=groundLift(soleFrame,ex.id==='downDog');
    soleFrame[0][1]+=lift;
    p['shin'+s]=limb(k,plus(a,[0,lift,0]),side,43);
  }
  p['foot'+s]=soleFrame;
  let arm=limb(shoulder,elbow,negative(upper[1]),29);
  p['arm'+s]=arm;p['delt'+s]=[at(arm,-s,2.4,0),...arm.slice(1)];
  const db=ex.db&&(ex.db!=='R'||s===1);
  if(ex.band==='feet'){
    const anchor=plus(a,[s*6,-5,9]);
    p['strap'+s]=limb(anchor,hand,X,1);
  }
  if(shared){
   if(s===1)p.weight1=grip;
   const wrist=at(grip,...sharedWrist(ex.id,s));
   p['fore'+s]=limb(elbow,wrist,negative(upper[1]),29.5);
   p['hand'+s]=p['thumb'+s]=grip;
   for(let i=0;i<4;i++)p['finger'+i+'_'+s]=grip;
  }else if(db||ex.bar||ex.band){
   if(ex.bar)hand=[hand[0],ex.bar+3,6];
   let f=unit(sub(hand,elbow)),x=gripAxis(ex,s,u,f);
   let wrist=sub(hand,mul(f,6.65));
   if(ex.id==='wristCurl'||ex.id==='reverseWristCurl'){
    wrist=[s*15,60,54];
    const flex=-(ex.id==='wristCurl' ? .69 : .52)*cos(u*2*pi);
    f=[0,sin(flex),cos(flex)];
    hand=plus(wrist,mul(f,6.65));
    x=ex.id==='wristCurl'?negative(X):X;
   }
   const grip=frame(wrist,hand,x);
   p['fore'+s]=limb(elbow,wrist,negative(upper[1]),27);
   p['hand'+s]=p['thumb'+s]=grip;
   for(let i=0;i<4;i++)p['finger'+i+'_'+s]=grip;
   if(db){
    p['weight'+s]=frame(hand,plus(hand,grip[1]),f);
   }
  }else{
   const fore=limb(elbow,hand,negative(upper[1]),27);
   p['fore'+s]=fore;
   freeHand(p,ex,s,u,hand,elbow,previous[s===1?'R':'L']);
  }
 }
 return p;
}

export class Body3D {
 constructor(host,ex,hot){
  this.ex=ex;
  this.small=!host.classList.contains('lg');
  this.colors=[palette(ex,hot,'L'),palette(ex,hot,'R')];
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.className='body3d';
  host.appendChild(canvas);
  this.ctx=canvas.getContext('2d');
  this.canvas=canvas;
  this.close=false;
 }
 release(){
  this.image=this.pix=this.zbuf=null;
  this.canvas.width=1;
 }
 paint(P,u,yaw,mirror,pitch,box,previous=P){
  const {canvas,ctx,ex}=this;
  if(this.close && !pitch)pitch=.24;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||!box.width||!box.height)return;
  const ratio=min(window.devicePixelRatio||1,this.small?1:1.75,850/max(w,h));
  const W=Math.round(w*ratio),H=Math.round(h*ratio);
  if(!this.image||W!==this.W||H!==this.H){
   canvas.width=this.W=W;canvas.height=this.H=H;
   this.image=ctx.createImageData(W,H);this.pix=this.image.data;this.zbuf=new Float32Array(W*H);
  }
  const a=(mirror?yaw-90:90-yaw)*rad,horizontal=mirror?1:-1;
  const cam=[[cos(a),0,-sin(a)],[-sin(a)*sin(pitch),cos(pitch),-cos(a)*sin(pitch)],[sin(a)*cos(pitch),sin(pitch),cos(a)*cos(pitch)]];
  canvas.style.transform=mirror?'none':'scaleX(-1)';
  this.scale=min(W/box.width,H/box.height);
  this.ox=W/2-horizontal*(box.x+box.width/2)*this.scale;
  this.oy=H/2-(box.y+box.height/2)*this.scale;
  const frames=this.frames=rig(ex,P,u,previous);
  if(this.close){
   const center=frames.weight1[0];
   this.scale=min(W,H)/(ex.db==='one'?43:35);
   this.ox=W/2-dot(center,cam[0])*this.scale;
   this.oy=H/2+dot(center,cam[1])*this.scale;
  }
  this.pix.fill(0);this.zbuf.fill(-1e5);
  for(const [name,mesh] of model(ex,this.small)){
   if(this.close&&!/^(weight|fore|hand|thumb|finger[0-3]_)(-?1)$/.test(name))continue;
   if(this.close&&name.endsWith('-1')&&ex.db!=='one')continue;
   this.palette=name.startsWith('strap')?[ex.towel?[148,202,255]:[74,237,173]]:this.colors[name.endsWith('-1')?0:1];
   drawMesh(mesh,frames[name],this,2,cam);
  }
  ctx.putImageData(this.image,0,0);
 }
}
