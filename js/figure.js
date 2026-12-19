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

// ---- Zeichnen ----
const FIGS = new Set();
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

export const defaultYaw = (ex) => ex.yaw ?? (ex.view === 'front' ? 80 : 22);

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
  Ganzkörper: ['th', 'up', 'ua'], Ausdauer: [],
};
export function hotOf(ex) {
  if (ex.hot) return new Set(ex.hot);
  const out = new Set();
  for (const m of ex.muscles || []) for (const r of MUSCLE[m.replace(/\s+/g, '')] || []) out.add(r);
  return out;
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
    this.box = Object.assign({ x0: -110, y0: -8, w: 220, h: 214 }, ex.box || {});
    this.host.innerHTML = '';
    const svg = (this.svg = el('svg', { class: 'fig', role: 'img', 'aria-label': ex.name }));
    const root = el('g', { transform: 'scale(1,-1)' }, svg);
    const back = el('g', {}, root);
    this.gFig = el('g', {}, root);
    this.floor = ex.noFloor ? null : el('line', { class: 'fig-floor' }, back);
    this.shadow = ex.noFloor ? null : el('ellipse', { class: 'fig-shadow', cy: -1 }, back);
    this.bar = ex.bar ? el('line', { class: 'fig-bar' }, back) : null;
    this.props = (ex.props || []).map((b) => ({ b, e: el('path', { class: 'fig-prop' }, back) }));
    const hot = (this.hot = hotOf(ex));
    const items = (this.items = []);
    const mk = (kind, tag, cls, side, region) => {
      // Bereich markiert für beide Seiten (z. B. 'ua') oder nur eine Seite ('ua.R')
      const on = region && (hot.has(region) || (side && hot.has(region + '.' + side)));
      const e = el(tag, { class: cls + (on ? ' hot' : '') }, this.gFig);
      const it = { kind, e, side, depth: 0 };
      items.push(it);
      return it;
    };
    for (const s of ['L', 'R']) {
      mk('th', 'path', 'fig-leg', s, 'th');
      mk('shin', 'path', 'fig-leg', s, 'sh');
      mk('foot', 'path', 'fig-foot', s);
      if (hot.has('gl') || hot.has('gl.' + s)) mk('glute', 'circle', 'fig-glute hot', s).e.setAttribute('r', 7);
      mk('ua', 'path', 'fig-arm', s, 'ua');
      mk('fa', 'path', 'fig-arm', s, 'fa');
      if (hot.has('shd') || hot.has('shd.' + s)) mk('delt', 'circle', 'fig-delt hot', s).e.setAttribute('r', 7.5);
      mk('hand', 'circle', 'fig-hand', s).e.setAttribute('r', 4.8);
      if (ex.db && (ex.db === 'one' ? s === 'L' : ex.db === 'R' ? s === 'R' : true)) { mk('db', 'path', 'fig-db', s); mk('dbp', 'path', ex.db === 'one' ? 'fig-dbp big' : 'fig-dbp', s); }
      if (ex.band && (ex.band !== 'hands' || s === 'L')) mk('band', 'path', ex.towel ? 'fig-band towel' : 'fig-band', s);
    }
    mk('up', 'path', 'fig-torso', null, 'up');
    mk('lo', 'path', 'fig-torso', null, 'lo');
    mk('neck', 'path', 'fig-neck');
    mk('head', 'circle', 'fig-head').e.setAttribute('r', SEG.head);
    this.host.appendChild(svg);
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
  pose(u) { const P = computePose(samplePose(this.ex, u), this.ex.view); return this.mir ? flipPose(P) : P; }
  setPaused(p) {
    if (p === this.paused) return;
    if (p) this.pauseAt = performance.now();
    else if (this.pauseAt) this.t0 += performance.now() - this.pauseAt;
    this.paused = p;
  }
  destroy() { FIGS.delete(this); }
  draw(now, dt) {
    if (!this.host.isConnected) { this.destroy(); return; }
    if (this.spinning) this.yaw = (this.yaw + dt * 45) % 360;
    const viewKey = this.yaw + (this.top ? 't' : '');
    const viewChanged = viewKey !== this.lastView;
    if (this.paused && !viewChanged) return;
    const t = this.paused ? this.pauseAt : now;
    const ex = this.ex, mz = this.mir ? -1 : 1;
    const c = Math.cos(this.yaw * D2R), s = Math.sin(this.yaw * D2R);
    const ph = this.top ? PITCH * D2R : 0, cp = Math.cos(ph), sp = Math.sin(ph);
    const pr = (q) => { const d = q[0] * s + q[2] * c; return [q[0] * c - q[2] * s, q[1] * cp - d * sp]; };
    const dp = (q) => (q[0] * s + q[2] * c) * cp + q[1] * sp;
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
    const P = this.pose(u);
    const avg = (pts) => pts.reduce((a, q) => a + dp(q), 0) / pts.length;
    const torsoPts = [P.L.sh, P.R.sh, P.R.waist, P.R.hip, P.L.hip, P.L.waist];
    const torsoD = avg(torsoPts);
    const limbD = {};
    for (const z of ['L', 'R']) { const q = P[z]; limbD[z] = { arm: avg([q.sh, q.elbow, q.hand]), leg: avg([q.hip, q.knee, q.ankle]) }; }
    for (const it of this.items) {
      const e = it.e;
      let pts, depth = null, farD = null;
      if (it.side) {
        const q = P[it.side], L = limbD[it.side];
        switch (it.kind) {
          case 'th': pts = [q.hip, q.knee]; depth = farD = L.leg; break;
          case 'shin': pts = [q.knee, q.ankle]; depth = L.leg + 0.05; farD = L.leg; break;
          case 'foot': pts = [q.ankle, q.toe]; farD = L.leg; break;
          case 'glute': pts = [q.glute]; depth = dp(q.glute) + 0.3; farD = dp(q.hip); break;
          case 'ua': pts = [q.sh, q.elbow]; depth = farD = L.arm; break;
          case 'fa': pts = [q.elbow, q.hand]; depth = L.arm + 0.05; farD = L.arm; break;
          case 'delt': pts = [q.sh]; depth = L.arm + 0.1; farD = L.arm; break;
          case 'hand': pts = [q.hand]; break;
          case 'band': {
            const sg = (it.side === 'L' ? -1 : 1) * mz;
            if (ex.band === 'hands') pts = [P.L.hand, P.R.hand];
            else {
              const an = ex.band === 'feet' ? q.ankle : (ex.view === 'front' ? [0, ex.band[1], ex.band[0] * mz + sg * 8] : [ex.band[0], ex.band[1], sg * 8]);
              pts = [an, q.hand];
            }
            break;
          }
          default: {
            // Hantel: Griffrichtung zeigt, wie sie gehalten wird.
            // grip 'z' = quer (Handflächen vorn/hinten), 'x' = neutral (Handflächen zueinander), db 'one' = eine Hantel senkrecht mit beiden Händen
            let cc, ax;
            if (ex.db === 'one') {
              cc = mul(add(P.L.hand, P.R.hand), 0.5);
              // oneAxis 'arm': Hantel hängt bzw. zeigt in Armrichtung (Swing, Pullover, Holzhacker), sonst senkrecht
              ax = ex.oneAxis === 'arm' ? norm(sub(cc, mul(add(P.L.sh, P.R.sh), 0.5))) : [0, 1, 0];
            }
            else {
              cc = q.hand;
              const f = norm(sub(q.hand, q.elbow));
              const base = ex.grip === 'x' ? [1, 0, 0] : [0, 0, 1];
              // 'xs': neutraler Griff, Hantel dreht mit dem Unterarm in der Seitenebene (kein Umklappen, wenn der Unterarm waagerecht ist)
              let v = ex.grip === 'xs' ? cross([0, 0, 1], f) : sub(base, mul(f, dot(base, f)));
              if (len(v) < 0.3) v = [0, 1, 0];
              ax = norm(v);
            }
            const hl = ex.db === 'one' ? 11 : 9;
            pts = [add(cc, mul(ax, -hl)), add(cc, mul(ax, hl))];
          }
        }
      } else if (it.kind === 'up') { pts = [P.L.sh, P.R.sh, P.R.waist, P.L.waist]; depth = torsoD; }
      else if (it.kind === 'lo') { pts = [P.L.waist, P.R.waist, P.R.hip, P.L.hip]; depth = torsoD - 0.01; }
      else if (it.kind === 'neck') pts = [P.sh, P.neck];
      else pts = [P.head];
      it.depth = (depth ?? avg(pts)) + (it.kind === 'hand' ? 0.5 : it.kind === 'head' ? 0.2 : 0);
      const sp2 = pts.map(pr);
      if (it.kind === 'hand' || it.kind === 'head' || it.kind === 'glute' || it.kind === 'delt') { e.setAttribute('cx', sp2[0][0].toFixed(1)); e.setAttribute('cy', sp2[0][1].toFixed(1)); }
      else if (it.kind === 'up' || it.kind === 'lo') e.setAttribute('d', path(...sp2) + 'Z');
      else if (it.kind === 'dbp') e.setAttribute('d', `M${P2(sp2[0])} h0.01 M${P2(sp2[1])} h0.01`);
      else e.setAttribute('d', path(...sp2));
      if (it.side) e.classList.toggle('far', (farD ?? it.depth) < torsoD - 3);
    }
    if (this.shadow && !this.top) {
      const fx = (pr(P.L.ankle)[0] + pr(P.R.ankle)[0] + pr(P.hip)[0]) / 3;
      this.shadow.setAttribute('cx', fx.toFixed(1));
      this.shadow.setAttribute('rx', 46);
      this.shadow.setAttribute('ry', 4);
    }
    const sorted = [...this.items].sort((a, b2) => a.depth - b2.depth);
    let changed = false;
    for (let i = 0; i < sorted.length; i++) if (this.gFig.children[i] !== sorted[i].e) { changed = true; break; }
    if (changed) for (const it of sorted) this.gFig.appendChild(it.e);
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
