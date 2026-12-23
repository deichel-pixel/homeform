import { Body3D } from './body3d.js';
// HomeForm – Figur-Engine (3D, drehbar)
// Posen werden in einer 2D-Ebene geschrieben und in 3D angehoben:
//   view 'side'  → Seitenebene: u = vorwärts (X), v = hoch (Y), Seitenabstand = Z
//   view 'front' → Frontalebene: u = seitlich (Z), v = hoch (Y), Tiefe = X
// 3D: X = vorwärts, Y = hoch, Z = rechte Körperseite. Boden bei Y = 0, Einheit ≈ cm.
//
// Pose-Format (in der Schreibebene):
//   hip:   [u, v]           Hüftpunkt
//   torso: Grad             0 = aufrecht, positiv = nach +u geneigt
//   head:  Grad             Kopfneigung relativ zum Oberkörper
//   aL/aR: { h:[u,v], b, z, k, kz }  Handziel (IK), b = Beugerichtung ±1, z = Seitenabstand, k = Ellbogen-Zielpunkt (optional)
//   lL/lR: { f:[u,v], ft, b, z }  Knöchelziel (IK), ft = Fußwinkel in Grad
//   tw:    Grad             Oberkörper-Drehung (nur Seitenansicht), z. B. Russian Twist
//   hz/sz: seitliche Verschiebung von Hüfte bzw. Schultern (nur Seitenansicht), sz = hz wenn nicht gesetzt
//   aL/aR.str: Arm bleibt gestreckt (Hand in voller Armlänge Richtung Ziel)
//   aL/aR.reach: Hand immer in diesem Abstand zur Schulter (fester Ellbogenwinkel, z. B. Fliegende)
//   aL/aR.hh: true | [seitlich, vor, hoch] – Hand am Hinterkopf, Ellbogen zeigt zu diesem Pol (Körperachsen), folgt torso/cb/tw
//   join: beide Hände an EINER Hantel, Arme gestreckt, aL.h gibt die Richtung (Swing, Holzhacker)
//   kp/kpz: Pol für Ellbogen bzw. Knie (Gelenk zeigt in diese Richtung, Ziel wird exakt erreicht)
//   lL/lR.fo: Fuß nach außen gedreht in Grad (nur Seitenansicht, z. B. Sumo)
// Übungs-Felder: db true (Paar) | 'one' (eine Hantel, beide Hände) | 'R' (eine Hantel rechts), props [{u0,u1,v0,v1,w0,w1}] Kiste/Stuhl/Wand, band 'feet' | [u,v] Bandanker, towel true = Band als Handtuch zeichnen

export const SEG = { torso: 52, neck: 9, head: 11, ua: 29, fa: 27, th: 44, sh: 43, foot: 17 };
const D2R = Math.PI / 180;
const NS = 'http://www.w3.org/2000/svg';
const SW = 19, HW = 9; // halbe Schulter- und Hüftbreite

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => mul(a, 1 / (len(a) || 1));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function ik(A, T, l1, l2, bend, hinge) {
  const d = sub(T, A);
  const dist = len(d);
  const dc = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, dist));
  const dh = norm(d);
  let n = cross(hinge, dh);
  if (len(n) < 1e-4) n = cross([0, 1, 0], dh);
  n = norm(n);
  let c = (l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc);
  c = Math.min(1, Math.max(-1, c));
  const a = Math.acos(c) * bend;
  const J = add(A, add(mul(dh, l1 * Math.cos(a)), mul(n, l1 * Math.sin(a))));
  return [J, add(J, mul(norm(sub(T, J)), l2))];
}

// IK mit Pol: das Gelenk liegt in der Ebene durch A, T und P, auf der Seite von P (Ziel wird exakt erreicht)
function ikPole(A, T, P, l1, l2) {
  const d = sub(T, A);
  const dist = len(d);
  const dc = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, dist));
  const dh = norm(d);
  const pv = sub(P, A);
  let n = sub(pv, mul(dh, dot(pv, dh)));
  if (len(n) < 1e-4) n = cross([0, 0, 1], dh);
  n = norm(n);
  const c = Math.min(1, Math.max(-1, (l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc)));
  const a = Math.acos(c);
  const J = add(A, add(mul(dh, l1 * Math.cos(a)), mul(n, l1 * Math.sin(a))));
  return [J, add(J, mul(norm(sub(T, J)), l2))];
}

// Gelenk zeigt gezielt auf K (Ellbogen/Knie), Rest folgt dem Ziel
function aim(A, K, T, l1, l2) {
  const J = add(A, mul(norm(sub(K, A)), l1));
  return [J, add(J, mul(norm(sub(T, J)), l2))];
}

export function computePose(p, view) {
  const side = view !== 'front';
  const hz = side ? p.hz || 0 : 0, sz = side ? p.sz ?? hz : 0, wz = (hz + sz) / 2;
  const liftR = (u, v, w = 0) => (side ? [u, v, w] : [w, v, u]);
  const lift = liftR;
  const hinge = side ? [0, 0, 1] : [-1, 0, 0];
  // Wirbelsäule in zwei Hälften: unten im Winkel torso, oben zusätzlich um cb gebogen (Crunch, Kobra …)
  const ang = (deg) => [Math.sin(deg * D2R), Math.cos(deg * D2R)];
  const t0 = p.torso || 0, t1 = t0 + (p.cb || 0), tm = t0 + (p.cb || 0) / 2;
  const d0 = ang(t0), d1 = ang(t1);
  const hip = p.hip;
  const half = SEG.torso / 2;
  const waist = [hip[0] + d0[0] * half, hip[1] + d0[1] * half];
  const sh = [waist[0] + d1[0] * half, waist[1] + d1[1] * half];
  const pp = (deg) => [Math.cos(deg * D2R), -Math.sin(deg * D2R)];
  const perpS = pp(t1), perpH = pp(t0), perpW = pp(tm);
  const hdir = ang(t1 + (p.head || 0));
  const out = {
    hip: lift(hip[0], hip[1], hz),
    waist: lift(waist[0], waist[1], wz),
    sh: lift(sh[0], sh[1], sz),
    neck: lift(sh[0] + hdir[0] * SEG.neck, sh[1] + hdir[1] * SEG.neck, sz),
    head: lift(sh[0] + hdir[0] * (SEG.neck + SEG.head), sh[1] + hdir[1] * (SEG.neck + SEG.head), sz),
  };
  const tw = (p.tw || 0) * D2R;
  const shOf = (sg) => (side ? [sh[0] + perpS[0] * Math.sin(tw) * SW * sg, sh[1] + perpS[1] * Math.sin(tw) * SW * sg, Math.cos(tw) * SW * sg + sz] : lift(sh[0] + perpS[0] * SW * sg, sh[1] + perpS[1] * SW * sg));
  // join: beide Hände halten EINE Hantel mit gestreckten Armen. Ziel = aL.h als Richtung;
  // die Hände treffen sich in dem Punkt, den beide Arme gerade noch erreichen.
  let joinT = null;
  if (p.join && p.aL && p.aL.h) {
    const SL = shOf(-1), SR = shOf(1), M = mul(add(SL, SR), 0.5);
    const dir = norm(sub(lift(p.aL.h[0], p.aL.h[1], (p.aL.z ?? 0) + sz), M));
    const Lm = SEG.ua + SEG.fa - 0.8;
    let d = Infinity;
    for (const S0 of [SL, SR]) {
      const w = sub(M, S0), b = dot(dir, w), disc = b * b - dot(w, w) + Lm * Lm;
      if (disc > 0) d = Math.min(d, -b + Math.sqrt(disc));
    }
    if (d < Infinity) joinT = add(M, mul(dir, d));
  }
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? -1 : 1;
    const shS = shOf(sg);
    const wW = (SW + HW) / 2;
    const waistS = side ? [waist[0] + perpW[0] * Math.sin(tw / 2) * wW * sg, waist[1] + perpW[1] * Math.sin(tw / 2) * wW * sg, Math.cos(tw / 2) * wW * sg + wz] : lift(waist[0] + perpW[0] * wW * sg, waist[1] + perpW[1] * wW * sg);
    const hipS = side ? lift(hip[0], hip[1], sg * HW + hz) : lift(hip[0] + perpH[0] * HW * sg, hip[1] + perpH[1] * HW * sg);
    const a = p['a' + s] || {};
    // Arm-Ziele wandern mit den Schultern seitlich mit (sz)
    let aT = a.h ? lift(a.h[0], a.h[1], (a.z ?? (side ? sg * 20 : 0)) + sz) : add(shS, [0, -56, 0]);
    // str: Arm bleibt gestreckt, die Hand liegt immer in voller Armlänge in Zielrichtung (Swing, Holzhacker)
    if (joinT) aT = joinT;
    else if (a.str) {
      // str als Anteil 0…1: zwischen einem gestreckten und einem gebeugten Schlüsselbild geht der Arm weich über
      const wS = a.str === true ? 1 : a.str;
      const S0 = add(shS, mul(norm(sub(aT, shS)), SEG.ua + SEG.fa - 0.3));
      aT = wS >= 1 ? S0 : add(mul(aT, 1 - wS), mul(S0, wS));
    }
    else if (a.reach) aT = add(shS, mul(norm(sub(aT, shS)), a.reach));
    // hh: Hand am Hinterkopf, Ellbogen zeigt seitlich weg; folgt Neigung (torso/cb) und Drehung (tw)
    let hhPole = null;
    if (a.hh && side) {
      const U = [d1[0], d1[1], 0];
      const Lx = [perpS[0] * Math.sin(tw), perpS[1] * Math.sin(tw), Math.cos(tw)];
      const Fx = [perpS[0] * Math.cos(tw), perpS[1] * Math.cos(tw), -Math.sin(tw)];
      aT = add(add(add(out.head, mul(U, -2)), mul(Fx, -9)), mul(Lx, sg * 7));
      const [pl, pf, pu] = Array.isArray(a.hh) ? a.hh : [40, 6, 4];
      hhPole = add(add(add(shS, mul(Lx, sg * pl)), mul(Fx, pf)), mul(U, pu));
    }
    const [elbow, hand] = hhPole
      ? ikPole(shS, aT, hhPole, SEG.ua, SEG.fa)
      : a.kp
      ? ikPole(shS, aT, lift(a.kp[0], a.kp[1], (a.kpz ?? (side ? sg * 20 : 0)) + sz), SEG.ua, SEG.fa)
      : a.k
      ? aim(shS, lift(a.k[0], a.k[1], (a.kz ?? (side ? sg * 20 : 0)) + sz), aT, SEG.ua, SEG.fa)
      : ik(shS, aT, SEG.ua, SEG.fa, a.b ?? (side ? -1 : (s === 'L' ? 1 : -1)), hinge);
    const l = p['l' + s] || {};
    const lT = l.f ? lift(l.f[0], l.f[1], l.z ?? (side ? sg * 10 : 0)) : add(hipS, [0, -86, 0]);
    const [knee, ankle] = l.kp
      ? ikPole(hipS, lT, lift(l.kp[0], l.kp[1], l.kpz ?? (side ? sg * 10 : 0)), SEG.th, SEG.sh)
      : l.k
      ? aim(hipS, lift(l.k[0], l.k[1], l.kz ?? (side ? sg * 10 : 0)), lT, SEG.th, SEG.sh)
      : ik(hipS, lT, SEG.th, SEG.sh, l.b ?? (side ? 1 : (s === 'L' ? -1 : 1)), hinge);
    // Fußwinkel: fest (ft) oder relativ zum Schienbein (fr, 90 = rechtwinklig)
    let ftDeg = l.ft ?? -12;
    if (l.fr !== undefined && side) ftDeg = Math.atan2(ankle[1] - knee[1], ankle[0] - knee[0]) / D2R + l.fr;
    const ft = ftDeg * D2R;
    const fo = (l.fo || 0) * D2R;
    const toe = side
      ? add(ankle, [Math.cos(ft) * Math.cos(fo) * SEG.foot, Math.sin(ft) * SEG.foot, sg * Math.cos(ft) * Math.sin(fo) * SEG.foot])
      : add(ankle, [14, -5, sg * 3]);
    // Po (hinter der Hüfte) und Schulterkappe, für die Muskelmarkierung
    const glute = side ? add(hipS, [-perpH[0] * 6, -perpH[1] * 6 - 2, -sg * 2]) : add(hipS, [-6, -2, 0]);
    out[s] = { sh: shS, waist: waistS, hip: hipS, elbow, hand, knee, ankle, toe, glute };
  }
  return out;
}

// Ganze Figur an der Körpermitte spiegeln (andere Seite): Z = Körperseite wechselt das Vorzeichen
function flipPose(P) {
  const f = (q) => [q[0], q[1], -q[2]], o = {};
  for (const k in P) o[k] = Array.isArray(P[k]) ? f(P[k]) : Object.fromEntries(Object.entries(P[k]).map(([n, q]) => [n, f(q)]));
  return o;
}

// ---- Interpolation ----
function lerpVal(a, b, t) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a)) return a.map((v, i) => lerpVal(v, b[i], t));
  if (typeof a === 'object' && a && b && typeof b === 'object') {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = lerpVal(a[k], b[k], t);
    return o;
  }
  return a;
}
const EASE = { sine: (x) => (1 - Math.cos(Math.PI * x)) / 2, linear: (x) => x };

// Fehlende Werte mit den Standardwerten füllen, damit z. B. ein Fußwinkel,
// der nur in einem Keyframe steht, sauber vom Standardwinkel aus überblendet wird.
const NORM = new WeakMap();
function normPose(p, view) {
  let n = NORM.get(p);
  if (n) return n;
  const side = view !== 'front';
  n = { ...p, torso: p.torso ?? 0, head: p.head ?? 0, tw: p.tw ?? 0, cb: p.cb ?? 0, hz: p.hz ?? 0 };
  if (p.sz === undefined) delete n.sz;
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? -1 : 1;
    if (p['a' + s]?.h) n['a' + s] = { z: side ? sg * 20 : 0, ...p['a' + s], str: p['a' + s].str ? 1 : 0 };
    if (p['l' + s]?.f) n['l' + s] = { z: side ? sg * 10 : 0, ...(p['l' + s].fr === undefined ? { ft: -12 } : {}), ...p['l' + s] };
  }
  NORM.set(p, n);
  return n;
}

export function samplePose(ex, u) {
  const keys = ex.keys;
  if (keys.length === 1) return keys[0].pose;
  let i = keys.length - 1;
  for (let k = 0; k < keys.length; k++) if (keys[k].t <= u) i = k;
  const a = keys[i];
  const ni = (i + 1) % keys.length;
  const b = keys[ni];
  const tb = ni === 0 ? 1 + b.t : b.t;
  const local = Math.min(1, Math.max(0, (u - a.t) / (tb - a.t || 1)));
  return lerpVal(normPose(a.pose, ex.view), normPose(b.pose, ex.view), (EASE[ex.ease] || EASE.sine)(local));
}

// Achsen: vorwärts, hoch, seitlich. Die Stützpunkte bleiben fest.

// Anpassungen erfolgen auf der berechneten Pose, nie auf den gespeicherten Keyframes.
function adjustContacts(ex,p,u) {
  const id=ex.id;
  const t=Math.min(1,u/.25,(1-u)/.2);
  const hold=t*t*(3-2*t);
  const phase=u*2*Math.PI, wave=Math.cos(phase);
  const ease=v=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,v)));
  const U=norm(sub(p.sh,p.waist)),R=norm(sub(p.R.sh,p.L.sh)),F=norm(cross(U,R));
  // Lokale Ziele folgen der Drehung von Schultergürtel und Kopf.
  const local=(f,y,r)=>add(mul(F,f),add(mul(U,y),mul(R,r)));
  const chest=(...v)=>add(p.sh,local(...v));
  if(id==='stepTouchPull'){
    const a=4*u,shift=ease(a-.5)-ease(a-2.5);
    const delta=[0,88+2*wave*wave-p.hip[1],-20+40*shift-p.hip[2]];
    for(const k of ['hip','waist','sh','neck','head'])p[k]=add(p[k],delta);
    for(const q of [p.L,p.R])for(const k of ['hip','waist','sh','hand','elbow'])q[k]=add(q[k],delta);
  }
  if(id==='calfStretch'){
    // Den Oberkörper mit nach vorne nehmen, damit die Hände das Knie erreichen.
    const delta=mul([31,-23,0],hold);
    for(const key of ['sh','head','neck'])p[key]=add(p[key],delta);
    p.waist=add(p.waist,mul(delta,.5));
    for(const q of [p.L,p.R]){
      q.sh=add(q.sh,delta);
      q.waist=add(q.waist,mul(delta,.5));
    }
  }
  for(const s of [-1,1]){
    const q=s===1?p.R:p.L;
    const target=(point,pole)=>{
      q.hand=point;
      q.elbow=ikPole(q.sh,point,add(q.sh,pole),SEG.ua,SEG.fa)[0];
    };
    const blend=(a,b,k)=>add(mul(a,1-k),mul(b,k));
    const reach=(point,pole)=>{
      [q.elbow,q.hand]=ikPole(q.sh,point,add(q.sh,pole),SEG.ua,SEG.fa);
    };
    const straight=dir=>{
      q.elbow=add(q.sh,mul(norm(dir),SEG.ua));
      q.hand=add(q.elbow,mul(norm(dir),SEG.fa));
    };
    if(['sideReach','armSwings','dbSideBend','armCircles','neckStretch','bandPress'].includes(id)){
      q.hip=add(p.hip,[0,0,s*9]);
      q.ankle=[0,7,s*11];
      q.knee=add(blend(q.hip,q.ankle,.51),[3,0,0]);
      q.toe=add(q.ankle,[17,-4,0]);
    }
    switch(id){
      case 'armCircles':
        straight([.38*Math.sin(phase),.38*wave,s]);
        break;
      case 'gobletSquat':
        q.hand=chest(27,-11,s*8);
        q.elbow=ikPole(q.sh,chest(25,-11,s*8),chest(14,-40,s*26),29,31)[0];
        break;
      case 'sumoSquat':
      case 'sideLunge':
      case 'deepSquatHold':
      case 'russianTwist': {
        const twist=id==='russianTwist';
        reach(chest(twist?39:28,twist?-22:-14,s*2.35),local(5,-32,s*14));
        break;
      }
      case 'reverseCrunch': {
        const shin=norm(sub(q.ankle,q.knee));
        const angle=(67-13*wave)*D2R;
        q.toe=add(q.ankle,mul([shin[0]*Math.cos(angle)-shin[1]*Math.sin(angle),shin[1]*Math.cos(angle)+shin[0]*Math.sin(angle),0],17));
        break;
      }
      case 'plankShoulderTaps': {
        const lift=Math.max(0,s*Math.sin(phase))**2;
        const point=blend([40,3,s*21],chest(14,-4,-s*6),lift);
        point[1]-=10*Math.sin(Math.PI*lift);
        reach(point,local(12,-26,18*s));
        break;
      }
      case 'burpee': {
        const lift=ease((u-.6)/.18)-ease((u-.78)/.22);
        if(u>=.6){
          const angle=3.12*lift;
          const start=norm(sub([s===1?41:38,4,20*s],[35.2,63.46,s*19]));
          const dir=blend(start,[Math.sin(angle),-Math.cos(angle),s*.055],ease((u-.6)/.07));
          straight(dir);
        }else{
          const down=add(q.sh,mul(norm([0,-1,s*.055]),56));
          reach(blend(down,q.hand,ease(u/.12)),[-1,-.2,.65*s]);
        }
        break;
      }
      case 'skaters':
      case 'skaterStep': {
        const swing=(id==='skaters'?1:-1)*s*wave;
        const front=Math.max(0,-swing),back=Math.max(0,swing);
        reach(add(q.sh,[23+12*front-55*back,-39+25*front+8*back,s*(12-37*front+6*back)]),[-22,-24,s*21]);
        break;
      }
      case 'torsoTwist':
        reach(chest(29,-7,s*10),local(6,-32,s*14));
        break;
      case 'crossKneeRaise': {
        const pull=Math.max(0,s*Math.sin(phase))**2;
        reach(add(p.head,local(-6,-5,s*13)),local(7+pull*30,1-pull*36,s*(40-18*pull)));
        break;
      }
      case 'neckStretch':
        if(s<0){
          const a=1.98*hold;
          q.elbow=add(q.sh,[0,-29*Math.cos(a),-29*Math.sin(a)]);
          const b=4.02*hold;
          q.hand=add(q.elbow,[0,-27*Math.cos(b),-27*Math.sin(b)]);
        }else straight([0,-1,.19]);
        break;
      case 'tricepStretch': {
        if(s>0){
          const a=3.19*hold,b=5.58*hold;
          q.elbow=add(q.sh,mul(norm([Math.sin(a),-Math.cos(a),-.13*hold]),29));
          q.hand=add(q.elbow,mul(norm([Math.sin(b),-Math.cos(b),-.36*hold]),27));
        }else{
          const a=hold*2.32;
          reach(add(q.sh,[46*Math.sin(a)-28*hold**4,-51*Math.cos(a),25*hold**2]),[4,10,-32]);
        }
        break;
      }
      case 'shoulderStretch':
        if(s>0){
          const lift=Math.sin(hold*Math.PI/2),a=1.56*lift,b=.84*lift;
          q.elbow=add(q.sh,mul([Math.sin(a)*Math.cos(b),-Math.cos(a),-Math.sin(a)*Math.sin(b)],29));
          q.hand=add(q.elbow,mul([Math.sin(a)*Math.cos(1.48*lift),-Math.cos(a),-Math.sin(a)*Math.sin(1.48*lift)],27));
        }else reach(add(q.sh,[6+21*hold+11*Math.sin(hold*Math.PI),-55+47*hold,15*hold]),[8,-25,-18]);
        break;
      case 'stepTouchPull': {
        // Erst den führenden Fuß versetzen, dann mit dem anderen nachsetzen.
        const a=u*4,v=s>0?a:a-1;
        const pull=(1-Math.cos(phase*2))/2;
        reach(add(q.sh,[14+15*pull,53-56*pull,s*3]),[2,-18,s*15]);
        const z=s>0? -10+40*(ease(v)-ease(v-3)): -30+40*(ease(v)-ease(v-1));
        const lift=Math.sin(Math.PI*(a%1))**2*((a<1||a>=3)===(s>0)?1:0);
        q.ankle=[0,7+7*lift,z];
        q.toe=add(q.ankle,[17,-4-2*lift,0]);
        q.knee=ikPole(q.hip,q.ankle,add(q.hip,[35,-35,0]),44,43)[0];
        break;
      }
      case 'dbSideBend':
        if(s>0)straight([0,-1,.22-.17*(1-wave)/2]);
        else reach([-1,93,-27],[0,-25,-19]);
        break;
      case 'sideReach': {
        // Seitlicher Bogen statt gerader Interpolation durch die Schulter.
        const lift=Math.max(0,-s*Math.sin(2*Math.PI*u))**2;
        const a=.1+3.46*lift;
        const dir=[0,-Math.cos(a),s*Math.sin(a)];
        q.elbow=add(q.sh,mul(dir,SEG.ua));
        q.hand=add(q.elbow,mul(dir,SEG.fa));
        break;
      }
      case 'sidePlank':
        q.ankle=[0,s===1?7:21,-85];
        q.toe=add(q.ankle,[17,-4,0]);
        q.knee=blend(q.hip,q.ankle,.51);
        q.elbow=s===1?[0,4,50]:q.elbow;
        break;
      case 'tableRow':
        q.ankle=[98,7,s*10];
        q.toe=add(q.ankle,[4,16,0]);
        q.knee=blend(q.hip,q.ankle,.51);
        target([-34,72,s*30],[25,-8,s*14]);
        break;
      case 'doorRow':
        target([21,124+4*s,s*7],[-8,-18,s*18]);
        break;
      case 'calfStretch':
        if(s===-1){
          q.ankle=blend(q.ankle,[-34,7,-10],hold);
          q.toe=add(q.ankle,[17,-4,0]);
          q.knee=blend(q.knee,blend(q.hip,q.ankle,.5),hold);
        }
        break;
      case 'crunch':
        q.elbow[1]=Math.max(6,q.elbow[1]);
        break;
      case 'hinduPushup':
        target(q.hand,[-20,0,s*21]);
        q.elbow[1]=Math.max(6,q.elbow[1]);
        q.knee[1]=Math.max(6,q.knee[1]);
        break;
      case 'puppyPose':
        q.elbow[1]=Math.max(5.5,q.elbow[1]);
        break;
      case 'tuckLSit':
        q.hand=[1,12.5,s*26];
        q.elbow=blend(q.sh,q.hand,.52);
        break;
      case 'arnoldPress':
        target([q.hand[0],q.hand[1],s*Math.max(15,Math.abs(q.hand[2]))],[12,-24,14*s]);
        break;
      case 'wristCurl':
      case 'reverseWristCurl':
        q.elbow=[29,60,s*15];
        break;
      case 'bandPullApart':
      case 'towelRow':
        q.hand[0]+=6;
        break;
    }
  }
}

// Abstand der Hantelmitte von der Körpermitte, einschließlich der Scheiben.
const gripSpacing={
  dbCurl:35,frontRaise:33,zottmanCurl:35,dbRdl:34,dbLunge:28,boxStepUp:28,
  hammerCurl:27,farmersWalk:27,kickback:28,dbRow:26,lateralRaise:28,
  oneArmRowBench:35,renegadeRow:26
};
const contactPoses=new Set([
  'overheadTricep','oneArmOverheadTricep','arnoldPress','dbThruster','dbSwing','dbWoodchop',
  'quadStretch','diamondPushup','hipCircles','hipThrust','chestStretch','claspedFold',
  'tricepStretch','shoulderStretch','bicycleCrunch','lungeTwist','hipHinge','armSwings',
  'kneeHug','reachUp','figureFour','butterfly','calfStretch','threadNeedle','happyBaby',
  'kneeToChest','wristStretch','standingHamstring','skaterStep','standingClimber'
]);
const relaxedHands=new Set(['stepUp','jumpLunge','march','skipping','starJump','latStretch']);
function refinePose(p,id,u){
  const spacing=gripSpacing[id],loose=relaxedHands.has(id);
  if(!spacing&&!loose&&!contactPoses.has(id))return;
  const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  const t=smooth(Math.min(u/.25,(1-u)/.2));
  const mix=(a,b,k)=>add(a,mul(sub(b,a),k));
  const R=norm(sub(p.R.sh,p.L.sh)),U=norm(sub(p.sh,p.waist)),F=norm(cross(U,R));
  for(const s of [-1,1]){
    const q=s>0?p.R:p.L;
    const move=(point,pole)=>{
      [q.elbow,q.hand]=ikPole(q.sh,point,add(q.sh,pole),SEG.ua,SEG.fa);
    };
    const widen=(gap,k=1)=>{
      const dz=Math.max(0,gap-s*q.hand[2])*k*s;
      q.hand[2]+=dz;
      q.elbow[2]+=dz*.52;
    };
    if(spacing&&(id!=='oneArmRowBench'||s>0)){
      const down=Math.min(1,Math.max(0,(p.sh[1]-q.hand[1])/46));
      widen(spacing,['dbCurl','frontRaise','zottmanCurl','lateralRaise'].includes(id) ? .5+.5*down : 1);
    }
    if(loose)widen(29,smooth((p.sh[1]-q.hand[1]-16)/31));
    switch(id){
      case 'overheadTricep':
      case 'oneArmOverheadTricep':
        if(s>0||id==='overheadTricep'){
          const k=smooth((189-q.hand[1])/34);
          q.hand[0]-=9*k;
          q.elbow[0]-=5*k;
        }
        break;
      case 'arnoldPress':
      case 'dbThruster': {
        const d=Math.max(0,24-q.hand[0]+p.sh[0])*smooth((p.sh[1]+40-q.hand[1])/30);
        move(add(q.hand,[d,0,0]),[10,-25,19*s]);
        break;
      }
      case 'dbSwing':
        q.knee[2]=s*26;
        q.ankle[2]=s*25;q.toe[2]=s*29;
        q.hand[0]+=9*smooth((110-q.hand[1])/45);
        q.elbow[0]+=5;q.elbow[2]+=s*7;
        break;
      case 'dbWoodchop':
        q.elbow[0]+=5;q.hand[0]+=5;
        break;
      case 'quadStretch':
        if(s===1)move(mix([2,91,27],add(q.ankle,[5,6,12]),t),[-8,-24,19]);
        else widen(26);
        break;
      case 'diamondPushup':
        move([41,3,6*s],[-22,0,20*s]);
        break;
      case 'hipCircles':
      case 'hipThrust':
        move(add(p.hip,[1,10,24*s]),[-18,4,36*s]);
        break;
      case 'chestStretch':
      case 'claspedFold': {
        const a=id==='chestStretch'?.12+.94*t:.63+1.01*t;
        const gap=id==='chestStretch'?25*(1-smooth((t-.18)/.82))+2.6:2.6;
        const d=Math.sqrt(55*55-(19-gap)**2);
        move(add(p.sh,add(mul(R,gap*s),add(mul(F,-d*Math.sin(a)),mul(U,-d*Math.cos(a))))),mul(R,s));
        break;
      }
      case 'tricepStretch':
      case 'shoulderStretch':
        widen(28,1-smooth(t/.46));
        if(id==='shoulderStretch'){
          if(s>0){q.elbow[0]+=4*t;q.hand[0]+=3*t}
          else {
            const k=smooth((t-.51)/.49);
            move([8+28*k+8*Math.sin(Math.PI*k),90+49*k,-28+23*k],[25,-18,-16]);
          }
        }
        break;
      case 'bicycleCrunch':
      case 'lungeTwist':
      case 'hipHinge': {
        const point=add(p.head,add(mul(R,13*s),add(mul(F,-7),mul(U,-5))));
        const pole=add(mul(R,34*s),mul(F,12));
        move(point,id==='bicycleCrunch'?add(pole,mul(U,-24*Math.max(0,-s*Math.cos(2*Math.PI*u)))):pole);
        break;
      }
      case 'armSwings': {
        const crossBody=smooth((19-q.hand[2]*s)/43);
        q.elbow[0]+=13*crossBody;q.hand[0]+=11*crossBody;
        const above=Math.tanh((q.hand[1]-p.sh[1])*.8);
        q.elbow[1]+=above*8*crossBody;q.hand[1]+=above*7*crossBody;
        q.elbow=add(q.sh,mul(norm(sub(q.elbow,q.sh)),29));
        q.hand=add(q.elbow,mul(norm(sub(q.hand,q.elbow)),27));
        break;
      }
      case 'kneeHug': {
        const knee=p.R.knee[1]>p.L.knee[1]?p.R.knee:p.L.knee;
        const k=smooth((knee[1]-52)/50);
        move(mix([6,91,s*27],add(knee,[9,3,9*s]),k),[6,-22,27*s]);
        break;
      }
      case 'reachUp':
        widen(28,smooth((p.sh[1]-q.hand[1])/35));
        break;
      case 'figureFour': {
        const th=norm(sub(p.L.knee,p.L.hip));
        if(s>0){
          // Der Knöchel liegt quer auf dem Oberschenkel und wandert mit ihm zur Brust.
          const c=smooth(Math.min((u-.05)/.17,(.995-u)/.135));
          const rest=add(mix(p.L.hip,p.L.knee,.86),[-11*th[1],11*th[0],-5]);
          q.ankle=add(mix(q.ankle,rest,c),[0,20*Math.sin(Math.PI*c),0]);
          q.knee=ikPole(q.hip,q.ankle,mix([30,50,12],[10,60,75],c),SEG.th,SEG.sh)[0];
          q.toe=add(q.ankle,mul(norm(mix(sub(q.toe,q.ankle),[-8*th[1]+6,8*th[0]+10,-6],c)),SEG.foot));
        }
        // Hände unter dem Schienbein durch hinter den Oberschenkel, also auf die Seite der Füße.
        const k=smooth(Math.min((u-.3)/.2,(.73-u)/.12));
        const pt=add(mix(p.L.hip,p.L.knee,.45),[8*th[1],-8*th[0],s*4]);
        move(mix([-21,26,23*s],pt,k),[4,6,34*s]);
        if(s>0)q.elbow[2]+=6*k;
        break;
      }
      case 'butterfly':
        move([34,23,s*9],[26,-20,22*s]);
        break;
      case 'calfStretch':
        move(mix([7,91,30*s],add(p.R.knee,[7,14,11*s]),t),[4,-17,27*s]);
        break;
      case 'standingHamstring': {
        const th=norm(sub(q.knee,q.hip));
        move(mix(q.hand,add(mix(q.hip,q.knee,.72),[-9*th[1],9*th[0],s*2]),t),[-14,-10,s*26]);
        break;
      }
      case 'threadNeedle':
        if(s<0)move([57,4,-27],[-3,0,-20]);
        else move([q.hand[0]-10,q.hand[1],q.hand[2]],[-22,0,7]);
        break;
      case 'happyBaby':
        move(mix([-31,60,22*s],add(q.ankle,[-8,1,s*11]),t),[-16,35,s*6]);
        break;
      case 'kneeToChest':
        move(mix([-3,6,s*28],add(p.R.knee,[4,9.5,s*6]),t),[-2,6,s*30]);
        break;
      case 'wristStretch':
        widen(28,1-smooth(t/.68));
        if(s<0)q.hand[2]-=9*t;
        break;
      case 'skaterStep':
        move(q.hand,[-9,-23,s*34]);
        break;
      case 'standingClimber':
        widen(20);
        break;
    }
  }
}

const ramp=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)));
const tween=(a,b,t)=>add(a,mul(sub(b,a),t));

// Die Schulterachse dreht sich mit der Vorbeuge. Beide Arme bleiben lang.
function windmillPose(u){
  const swing=Math.sin(2*Math.PI*u),k=swing*swing,side=Math.sign(swing);
  const p=computePose({hip:[-22*k,90-10.1*k],torso:76*k,tw:82*side*k,head:-9*k},'side');
  const yaw=-side*25*k*D2R,c=Math.cos(yaw),s=Math.sin(yaw);
  const rotate=([x,y,z])=>[p.hip[0]+(x-p.hip[0])*c-z*s,y,(x-p.hip[0])*s+z*c];
  for(const key of ['waist','sh','neck','head'])p[key]=rotate(p[key]);
  for(const sign of [-1,1]){
    const q=sign>0?p.R:p.L;
    q.sh=rotate(q.sh);q.waist=rotate(q.waist);
    q.ankle=[0,7,sign*32];q.toe=[16,3,sign*36];
    q.knee=ikPole(q.hip,q.ankle,[36,43,sign*31],44,43)[0];
    const down=sign===side;
    const goal=down?norm(sub([14,5,-sign*35],q.sh)):[0,1,0];
    const dir=norm(tween(norm(sub(q.sh,p.sh)),goal,k*k));
    q.elbow=add(q.sh,mul(dir,29));
    q.hand=add(q.elbow,mul(dir,27));
  }
  return p;
}

// Becken und beide Beine kippen gemeinsam zur Seite, die Knie bleiben zusammen.
function lyingTwistPose(ex,u){
  const p=computePose(samplePose(ex,0),'side');
  const k=ramp(Math.min(u/.27,(1-u)/.22,1)),tilt=62*k*D2R;
  p.hip=add(p.hip,[0,4.5*k,0]);
  for(const s of [-1,1]){
    const q=s>0?p.R:p.L;
    const thigh=norm(sub(q.knee,q.hip)),shin=norm(sub(q.ankle,q.knee)),foot=norm(sub(q.toe,q.ankle));
    q.hip=add(p.hip,[0,-s*9*Math.sin(tilt),s*9*Math.cos(tilt)]);
    q.knee=add(q.hip,mul(norm(tween(thigh,s>0?[.34,-.06,.94]:[.34,-.13,.95],k)),44));
    q.ankle=add(q.knee,mul(norm(tween(shin,s>0?[.95,-.03,-.3]:[.95,-.1,-.3],k)),43));
    q.toe=add(q.ankle,mul(norm(tween(foot,[.42,-.08,.9],k)),17));
  }
  return p;
}

const TWIST_ARM=[.46,-.5,.74];
// Erst den Fuß über das lange Bein heben, dann zur aufgestellten Seite drehen.
function seatedTwistPose(u){
  const t=Math.min(u/.31,(1-u)/.23,1);
  const lift=ramp(t/.67),turn=ramp((t-.32)/.68);
  // Aufrecht drehen, der Blick geht weiter über die hintere Schulter.
  const p=computePose({hip:[0,10],torso:-8+6*turn,tw:-55*turn,head:5-4*turn},'side');
  p.look=38*turn;
  const {L,R}=p;
  L.ankle=[86,8,-10];L.knee=[43,9,-10];L.toe=[89,25,-10];
  R.ankle=[86-50*lift,7+21*Math.sin(Math.PI*lift),10-31*ramp((lift-.28)/.72)];
  R.knee=ikPole(R.hip,R.ankle,[24,65,7],44,43)[0];
  const a=(78-90*lift)*D2R;
  R.toe=add(R.ankle,[17*Math.cos(a),17*Math.sin(a),0]);
  R.sh[1]-=4;
  R.hand=[-19,4.2,22];
  R.elbow=ikPole(R.sh,R.hand,[-28,33,40],29,27)[0];
  // Linker Arm: erst nach vorn heben, über das Knie führen, dann gestreckt
  // rechts am Knie vorbei in Blickrichtung der Brust.
  const k=ramp(t);
  const path=(...d)=>{
    while(d.length>1)d=d.slice(1).map((v,i)=>tween(d[i],v,k));
    return norm(d[0]);
  };
  const upper=path([.03,-.95,-.34],[1.1,-.35,-.5],[1,.65,.3],TWIST_ARM);
  const fore=path([.8,-.58,0],[1.1,-.1,-.3],[1,.75,.4],TWIST_ARM);
  L.elbow=add(L.sh,mul(upper,29));
  L.hand=add(L.elbow,mul(fore,27));
  return p;
}

// Schulter, Schläfe und Ellbogen folgen der Seitneigung. Das Standbein bleibt belastet.
function sideKneePose(u){
  const wave=Math.cos(2*Math.PI*u),k=wave*wave,side=Math.sign(wave);
  const p=computePose({hip:[-3*side*k,93-5*k],torso:side*30*k,cb:side*19*k},'front');
  const up=norm(sub(p.sh,p.waist)),right=norm(sub(p.R.sh,p.L.sh));
  for(const sign of [-1,1]){
    const q=sign>0?p.R:p.L,raise=side===sign?k:0;
    q.hip=add(p.hip,[0,0,sign*9]);
    const planted=[0,7,sign*13];
    const start=ikPole(q.hip,planted,[38,48,sign*12],44,43)[0];
    const angle=2.0*raise;
    const kneeDir=norm([.13+.49*raise+.32*Math.sin(raise*Math.PI),-Math.cos(angle),sign*Math.sin(angle)]);
    const moving=ramp(raise/.16);
    q.knee=tween(start,add(q.hip,mul(kneeDir,44)),moving);
    const shin=norm([-.13-.13*raise,-1,sign*(.05+.12*raise)]);
    q.ankle=tween(planted,add(q.knee,mul(shin,43)),moving);
    q.toe=add(q.ankle,[16,-4-4*raise,sign*3]);
    const temple=add(p.head,add([6*raise,0,0],add(mul(up,-7-4*raise),mul(right,sign*13))));
    const pole=add(q.sh,[4+18*raise,4-36*raise,sign*35*(1-raise)]);
    [q.elbow,q.hand]=ikPole(q.sh,temple,pole,29,27);
  }
  return p;
}

export function animatedPose(ex,u) {
  if(ex.id==='windmill')return windmillPose(u);
  if(ex.id==='seatedTwist')return seatedTwistPose(u);
  if(ex.id==='lyingTwist')return lyingTwistPose(ex,u);
  if(ex.id==='sideKneeElbow')return sideKneePose(u);
  const pose=computePose(samplePose(ex,u),ex.view);
  adjustContacts(ex,pose,u);
  if(ex.id==='latStretch'){
    for(const s of [-1,1]){
      const q=s===1?pose.R:pose.L,d=len(sub(q.hand,q.sh));
      q.hand[0]+=Math.max(0,1-d*d/2500)*36;
      [q.elbow,q.hand]=ikPole(q.sh,q.hand,add(q.sh,[-.5,0,s]),SEG.ua,SEG.fa);
    }
  }
  refinePose(pose,ex.id,u);
  return pose;
}

// ---- Zeichnen ----
const FIGS = new Set();
const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
 for(const entry of entries){
   const f=entry.target._fig;
   if(f){f.visible=entry.isIntersecting;if(!f.visible) f.body.release();else f.lastView=null;}
 }
});
let running = false;
let last = 0;
function loop(now) {
  if (!FIGS.size) { running = false; return; }
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  for (const f of FIGS) f.draw(now, dt);
  requestAnimationFrame(loop);
}
function ensureLoop() { if (!running) { running = true; last = 0; requestAnimationFrame(loop); } }

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const P2 = (q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1);
const path = (...p) => 'M' + p.map(P2).join(' L');

// Kleines Bild der Handhaltung von oben (z. B. Diamant-Liegestütz)
const HANDS = {
  diamond: `<svg viewBox="-32 -20 64 44" aria-hidden="true">
    <polygon points="0,-11 -9,0 0,11 9,0" class="gap"/>
    <ellipse cx="-19" cy="0" rx="9" ry="12" class="palm"/><ellipse cx="19" cy="0" rx="9" ry="12" class="palm"/>
    <path d="M-14 -8 L0 -11 M-14 8 L0 11 M14 -8 L0 -11 M14 8 L0 11" class="fing"/>
    <path d="M-25 -9 L-27 -17 M-21 -11 L-21 -19 M-16 -10 L-14 -17 M25 -9 L27 -17 M21 -11 L21 -19 M16 -10 L14 -17" class="fing thin"/>
  </svg><span>Handhaltung</span>`,
};

export const defaultYaw = (ex) => ex.yaw ?? (ex.id==='armCircles'?45:ex.view === 'front' ? 80 : 22);

// Draufsicht nur bei Bodenübungen (Liegen, Sitzen, Stütz): Hüfte am Anfang tief, keine Stange
export const canTop = (ex) => !ex.bar && ex.keys[0].pose.hip[1] < 60;
const PITCH = 70; // Grad, von schräg oben

// Muskelmarkierung: Muskelnamen → Körperbereiche
//   up = Brustkorb/oberer Rücken, lo = Bauch/unterer Rücken, shd = Schulter, ua = Oberarm, fa = Unterarm,
//   th = Oberschenkel, sh = Unterschenkel, gl = Po
const MUSCLE = {
  Brust: ['up'], obereBrust: ['up'], Rücken: ['up'], obererRücken: ['up'],
  untererRücken: ['lo'], Bauch: ['lo'], untererBauch: ['lo'], Core: ['lo'], seitlicherBauch: ['lo'], Rumpf: ['lo'],
  Schultern: ['shd'], vordereSchultern: ['shd'], hintereSchultern: ['shd'], seitlicheSchultern: ['shd'],
  Bizeps: ['ua'], Trizeps: ['ua'], Unterarme: ['fa'],
  Beine: ['th'], vordereOberschenkel: ['th'], hintereOberschenkel: ['th'], Innenschenkel: ['th'], Hüftbeuger: ['th'],
  Po: ['gl'], seitlicherPo: ['gl'], Hüfte: ['gl'], Waden: ['sh'],
  'Handgelenk-Strecker':['fa'],Griffkraft:['fa'],
  Ganzkörper: ['th', 'up', 'ua'], Ausdauer: [],
};
export function hotOf(ex) {
  if (ex.hot) return new Set(ex.hot);
  const out = new Set();
  for (const m of ex.muscles || []) for (const r of MUSCLE[m.replace(/\s+/g, '')] || []) out.add(r);
  return out;
}

// Fester Ausschnitt über den gesamten Zyklus: Auch Zehen, Finger und Hanteln
// bleiben beim Drehen sichtbar. Nur einmal pro Übung berechnen.
const bounds = new WeakMap();
export function boundsFor(ex) {
  if (bounds.has(ex)) return bounds.get(ex);
  const b = { x0: -110, y0: -8, w: 220, h: 214, ...ex.box };
  const cu = b.x0 + b.w / 2;
  const cx = ex.view === 'front' ? 0 : cu, cz = ex.view === 'front' ? cu : 0;
  let radius = b.w / 2, bottom = b.y0, top = b.y0 + b.h;
  function include([x,y,z], pad) {
    radius = Math.max(radius, Math.hypot(x-cx,z-cz) + pad);
    bottom = Math.min(bottom, y-pad);
    top = Math.max(top, y+pad);
  }
  for (let i=0; i<24; i++) {
    const p = animatedPose(ex,i/24);
    include(p.head,15);
    for (const q of [p.L,p.R]) {
      include(q.hand,ex.db==='one'?25:19);
      include(q.toe,10);
      include(q.ankle,11);
      include(q.knee,10);
      include(q.elbow,10);
      include(q.hip,16);
      include(q.sh,12);
    }
  }
  const box = {x0:cu-radius, w:2*radius, y0:bottom, h:top-bottom};
  bounds.set(ex,box);
  return box;
}

export class Figure {
  constructor(host, ex, opts = {}) {
    this.host = host;
    this.ex = ex;
    this.yaw = opts.yaw ?? defaultYaw(ex);
    // top: Übung startet in der Draufsicht (Bauchlage, Arme bewegen sich flach über dem Boden)
    this.top = !!ex.top && opts.yaw === undefined && canTop(ex);
    if (this.top) this.yaw = 0;
    this.mir = false;
    if (opts.mirror) this.setMirror(true);
    this.spinning = false;
    this.paused = false;
    this.t0 = performance.now();
    host._fig = this;
    this.build();
    FIGS.add(this);
    ensureLoop();
  }
  build() {
    const ex = this.ex;
    this.box = boundsFor(ex);
    this.host.innerHTML = '';
    const svg = (this.svg = el('svg', { class: 'fig', role: 'img', 'aria-label': ex.name }));
    const root = el('g', { transform: 'scale(1,-1)' }, svg);
    const back = el('g', {}, root);
    this.bands = [];
    this.floor = ex.noFloor ? null : el('line', { class: 'fig-floor' }, back);
    this.shadow = ex.noFloor ? null : el('ellipse', { class: 'fig-shadow', cy: -1 }, back);
    this.bar = ex.bar ? el('line', { class: 'fig-bar' }, back) : null;
    this.props = (ex.props || []).map((b) => ({ b, e: el('path', { class: 'fig-prop' }, back) }));
    if(Array.isArray(ex.band)) for(const side of ['L','R']){
      this.bands.push({side,e:el('path',{class:'fig-band'+(ex.towel?' towel':'')},back)});
    }
    this.host.appendChild(svg);
    this.body=new Body3D(this.host,ex,hotOf(ex));
    if(ex.db && this.host.hasAttribute('data-rot')){
      const button=document.createElement('button');
      button.type='button';
      button.className='gripZoom';
      const labels=({en:['Grip','Full body'],es:['Agarre','Cuerpo entero']})[document.documentElement.lang]||['Griff','Ganze Figur'];
      button.textContent=labels[0];
      button.setAttribute('aria-pressed','false');
      button.addEventListener('pointerdown',e=>e.stopPropagation());
      button.onclick=()=>{
        this.body.close=!this.body.close;
        if(this.body.close){
          this.previousView={yaw:this.yaw,top:this.top,spinning:this.spinning};
          const neutral=ex.grip==='x'||ex.grip==='xs'||ex.id==='dbSideBend';
          this.setYaw(neutral?195:76);
        }else Object.assign(this,this.previousView);
        button.textContent=labels[+this.body.close];
        button.setAttribute('aria-pressed',String(this.body.close));
        this.svg.style.visibility=this.body.close?'hidden':'';
        this.lastView=null;
      };
      this.host.appendChild(button);
    }
    this.visible=!observer;
    observer?.observe(this.host);
    if (ex.handShape && HANDS[ex.handShape] && !this.host.classList.contains('mini')) {
      const d = document.createElement('div');
      d.className = 'handinset';
      d.innerHTML = HANDS[ex.handShape];
      this.host.appendChild(d);
    }
    this.lastView = null;
    this.draw(performance.now(), 0);
  }
  // keepTop: Wischen in der Draufsicht dreht nur, ohne sie zu verlassen
  setYaw(y, keepTop = false) { this.yaw = ((y % 360) + 360) % 360; this.spinning = false; if (!keepTop) this.top = false; }
  setTop(on) { this.top = !!on && canTop(this.ex); if (this.top) { this.yaw = 0; this.spinning = false; } }
  setSpin(on) { this.spinning = on; }
  // Andere Körperseite zeigen. Der Blickwinkel wird mitgespiegelt, damit die arbeitende Seite vorn bleibt.
  setMirror(on) {
    if (!!on === this.mir) return;
    this.mir = !!on;
    if (!this.top) this.yaw = (540 - this.yaw) % 360;
    this.lastView = null;
  }
  pose(u) { const P = animatedPose(this.ex,u); return this.mir ? flipPose(P) : P; }
  setPaused(p) {
    if (p === this.paused) return;
    if (p) this.pauseAt = performance.now();
    else if (this.pauseAt) this.t0 += performance.now() - this.pauseAt;
    this.paused = p;
  }
  destroy() { observer?.unobserve(this.host); this.body.release(); FIGS.delete(this); }
  draw(now, dt) {
    if (!this.host.isConnected) { this.destroy(); return; }
    if(!this.visible)return;
    if (this.spinning) this.yaw = (this.yaw + dt * 45) % 360;
    const viewKey = this.yaw + (this.top ? 't' : '');
    const viewChanged = viewKey !== this.lastView;
    if(!viewChanged && (this.paused || now-this.lastDraw<(this.body.small?100:32)))return;
    this.lastDraw=now;
    const t = this.paused ? this.pauseAt : now;
    const ex = this.ex, mz = this.mir ? -1 : 1;
    const c = Math.cos(this.yaw * D2R), s = Math.sin(this.yaw * D2R);
    const ph = this.top ? PITCH * D2R : 0, cp = Math.cos(ph), sp = Math.sin(ph);
    const pr = (q) => { const d = q[0] * s + q[2] * c; return [q[0] * c - q[2] * s, q[1] * cp - d * sp]; };
    const b = this.box;
    if (viewChanged) {
      if (this.top) {
        // Bildausschnitt aus der ganzen Bewegung bestimmen, Seitenverhältnis wie sonst
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let k = 0; k < 12; k++) {
          const Q = this.pose(k / 12);
          for (const q of [Q.hip, Q.sh, Q.head, ...['L', 'R'].flatMap((z) => Object.values(Q[z]))]) {
            const v = pr(q);
            x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]);
          }
        }
        const pad = 24, ar = b.w / b.h;
        let w = x1 - x0 + 2 * pad, h = y1 - y0 + 2 * pad;
        if (w / h > ar) h = w / ar; else w = h * ar;
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        this.svg.setAttribute('viewBox', `${(cx - w / 2).toFixed(1)} ${(-cy - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
      } else {
        // Bildausschnitt mitdrehen: Mittelpunkt der Schreibebene projizieren
        const cu = b.x0 + b.w / 2;
        const cx = ex.view === 'front' ? -cu * mz * s : cu * c;
        const x0 = cx - b.w / 2;
        this.svg.setAttribute('viewBox', `${x0.toFixed(1)} ${-(b.y0 + b.h)} ${b.w} ${b.h}`);
        if (this.floor) { this.floor.setAttribute('x1', x0 - 20); this.floor.setAttribute('x2', x0 + b.w + 20); this.floor.setAttribute('y1', -1.5); this.floor.setAttribute('y2', -1.5); }
      }
      if (this.floor) this.floor.style.display = this.top ? 'none' : '';
      if (this.shadow) this.shadow.style.display = this.top ? 'none' : '';
      this.svg.classList.toggle('top', this.top);
      if (this.bar) {
        const a = pr([6, ex.bar + 3, -55]), z = pr([6, ex.bar + 3, 55]);
        this.bar.setAttribute('x1', a[0]); this.bar.setAttribute('x2', z[0]);
        this.bar.setAttribute('y1', a[1]); this.bar.setAttribute('y2', z[1]);
      }
      for (const pr2 of this.props) {
        const b2 = pr2.b, pts = [];
        for (const u of [b2.u0, b2.u1]) for (const v of [b2.v0, b2.v1]) for (const w of [b2.w0 ?? -28, b2.w1 ?? 28])
          pts.push(pr(ex.view === 'front' ? [w, v, u * mz] : [u, v, w * mz]));
        pr2.e.setAttribute('d', path(...hull(pts)) + 'Z');
      }
      this.lastView = viewKey;
    }
    const u = ((t - this.t0) / ex.cycle) % 1;
    const raw=animatedPose(ex,u);
    const P=this.mir?flipPose(raw):raw;
    for(const {side,e} of this.bands){
      const q=P[side],sg=(side==='L'?-1:1)*mz;
      const anchor=ex.view==='front'?[0,ex.band[1],ex.band[0]*mz+sg*8]:[ex.band[0],ex.band[1],sg*8];
      e.setAttribute('d',path(pr(anchor),pr(q.hand)));
    }
    if(this.shadow&&!this.top){
      const center=pr(mul(add(P.L.ankle,P.R.ankle),.5));
      this.shadow.setAttribute('cx',center[0]);this.shadow.setAttribute('rx',46);this.shadow.setAttribute('ry',4);
    }
    const lag = Math.min(.065, 110 / ex.cycle);
    const previous = ex.bar || ex.band || ex.db && ex.db!=='R' || ex.keys.length===1
      ? raw : animatedPose(ex,(u+1-lag)%1);
    this.body.paint(raw,u,this.yaw,this.mir,ph,this.svg.viewBox.baseVal,previous);
  }

}

// Konvexe Hülle (für Requisiten)
function hull(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

// ---- Drehen per Wischen ----
export function enableRotate(host) {
  let sx = null, sy0 = 0;
  host.style.touchAction = 'pan-y';
  host.addEventListener('pointerdown', (e) => { if (!host._fig) return; sx = e.clientX; sy0 = host._fig.yaw; host.setPointerCapture(e.pointerId); });
  host.addEventListener('pointermove', (e) => { if (sx === null || !host._fig) return; host._fig.setYaw(sy0 - (e.clientX - sx) * 0.7, true); host.dispatchEvent(new CustomEvent('yaw')); });
  const end = () => { sx = null; };
  host.addEventListener('pointerup', end);
  host.addEventListener('pointercancel', end);
}
