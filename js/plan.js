// HomeForm – Plan-Generator
import { EXERCISES, byId } from './exercises.js';

export const LEVELS = ['Anfänger', 'Mittel', 'Fortgeschritten'];
export const TAKT = [[30, 20], [40, 20], [40, 15]];
export const MINUTES = { 20: [3, 14, 3], 30: [4, 22, 4], 45: [5, 35, 5], 60: [6, 48, 6] };

export const effDays = (p) => Math.max(1, Math.min(p.days, 7 - p.blocked.length));

export function splitFor(n) {
  return {
    1: ['Ganzkörper'],
    2: ['Ganzkörper A', 'Ganzkörper B'],
    3: ['Ganzkörper A', 'Ganzkörper B', 'Ganzkörper C'],
    4: ['Oberkörper A', 'Unterkörper A', 'Oberkörper B', 'Unterkörper B'],
    5: ['Oberkörper', 'Unterkörper', 'Push', 'Pull', 'Beine'],
    6: ['Push A', 'Pull A', 'Beine A', 'Push B', 'Pull B', 'Beine B'],
  }[n];
}
export function splitName(n) {
  return n <= 3 ? 'Ganzkörper' : n === 4 ? 'Ober-/Unterkörper' : n === 5 ? 'Ober-/Unterkörper + Push/Pull/Beine' : 'Push/Pull/Beine, 2× pro Woche';
}

// Reihenfolge der Übungs-Kategorien pro Trainingstag (abwechselnd, damit sich Muskeln erholen)
const TEMPLATES = {
  full: ['legs', 'push', 'pull', 'core', 'cardio', 'legs', 'push', 'core', 'pull', 'cardio'],
  upper: ['push', 'pull', 'core', 'push', 'pull', 'cardio', 'push', 'pull', 'core', 'cardio'],
  lower: ['legs', 'core', 'legs', 'cardio', 'legs', 'core', 'legs', 'cardio', 'core', 'legs'],
  push: ['push', 'core', 'push', 'cardio', 'push', 'core', 'push', 'cardio', 'core', 'push'],
  pull: ['pull', 'core', 'pull', 'cardio', 'pull', 'core', 'pull', 'cardio', 'core', 'pull'],
  legs: ['legs', 'legs', 'core', 'legs', 'cardio', 'legs', 'core', 'legs', 'cardio', 'core'],
};
export const FOCUS_LABEL = { full: 'Ganzkörper', upper: 'Oberkörper', lower: 'Unterkörper', push: 'Drücken: Brust, Schultern, Trizeps', pull: 'Ziehen: Rücken, Bizeps', legs: 'Beine und Po' };

export function focusOf(name) {
  if (/Ganz/.test(name)) return 'full';
  if (/Ober/.test(name)) return 'upper';
  if (/Unter/.test(name)) return 'lower';
  if (/Push/.test(name)) return 'push';
  if (/Pull/.test(name)) return 'pull';
  return 'legs';
}

function slotsFor(focus, goal, n) {
  let s = TEMPLATES[focus].slice(0, n);
  const main = TEMPLATES[focus][0];
  if (goal === 'lose') s = s.map((c, i) => (i % 3 === 2 && c !== 'cardio' ? 'cardio' : c));
  if (goal === 'muscle') s = s.map((c) => (c === 'cardio' ? main : c));
  return s;
}

// Kleiner Zufallsgenerator mit Startwert: gleicher Plan-Index → gleiches Workout
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function available(p, diff = 0) {
  const eq = new Set(['none']);
  if (p.db.mode !== 'none') eq.add('db');
  if (p.bar) eq.add('bar');
  if (p.bands) eq.add('band');
  // Anfänger ≤1, Mittel ≤2, Fortgeschritten ≤3; Feedback verschiebt die Grenze um eine Stufe
  const maxLvl = Math.max(1, p.level + 1 + (p.level === 2 ? 1 : 0) + diff);
  const out = p.excluded || [];
  return EXERCISES.filter((e) => eq.has(e.equip) && e.level <= maxLvl && !e.stress.some((s) => p.issues.includes(s)) && !out.includes(e.id));
}

function pick(cands, used, p, rand, diff = 0) {
  if (!cands.length) return null;
  const target = p.level + 1 + diff;
  const scored = cands.map((e) => ({
    e,
    s: (used.has(e.id) ? 10 : 0) + Math.abs(e.level - target) * 1.5 + rand() * 2,
  }));
  scored.sort((a, b) => a.s - b.s);
  return scored[0].e;
}

// Empfohlenes Hantelgewicht (kg pro Hantel)
const DB_TARGET = {
  dbCurl: [5, 8, 10], hammerCurl: [5, 8, 10], dbPress: [5, 8, 12], dbRow: [6, 10, 14],
  floorPress: [6, 10, 14], floorFly: [4, 6, 8], lateralRaise: [2, 4, 6], frontRaise: [2, 4, 6],
  overheadTricep: [6, 8, 12], kickback: [3, 5, 7], gobletSquat: [8, 12, 16], dbRdl: [8, 12, 16],
  dbLunge: [5, 8, 12], reverseFly: [2, 4, 6],
  arnoldPress: [4, 7, 10], dbThruster: [5, 8, 12], renegadeRow: [4, 6, 10], dbPullover: [5, 8, 12],
  dbSwing: [8, 12, 16], dbWoodchop: [4, 6, 8],
};
export function suggestWeight(p, id, adj = 0) {
  const base = DB_TARGET[id];
  if (!base || p.db.mode === 'none') return null;
  let t = base[p.level] + (p.goal === 'muscle' ? 2 : 0) + adj;
  if (p.db.mode === 'adjustable') return Math.max(1, Math.min(p.db.max, Math.round(t / 2.5) * 2.5));
  const have = [...p.db.fixed].sort((a, b) => a - b);
  const fit = have.filter((w) => w <= t);
  return fit.length ? fit[fit.length - 1] : have[0];
}

export function alternatives(p, w, id) {
  const ex = byId(id);
  const avail = available(p, w.diff || 0);
  const inUse = new Set(w.main);
  let alts = avail.filter((e) => e.id !== id && !inUse.has(e.id) && e.cats.some((c) => ex.cats.includes(c)));
  if (alts.length < 2) alts = alts.concat(avail.filter((e) => e.cats.length && e.id !== id && !inUse.has(e.id) && !alts.includes(e)));
  return alts;
}

// A = Anpassung aus dem Feedback: { vol: -2..+3 (je 10 % dichter), diff: -1..+1 (Übungsstufe), w: { übung: kg } }
// Beste ähnliche Übung als Ersatz: gleiche Kategorie, passende Stufe, möglichst gleiche Muskeln
export function bestAlternative(p, w, id) {
  const ex = byId(id);
  const target = p.level + 1 + (w.diff || 0);
  const score = (e) => (e.cats[0] === ex.cats[0] ? 0 : 2) + Math.abs(e.level - target) * 0.8
    - e.muscles.filter((m) => ex.muscles.includes(m)).length * 0.6 + (e.equip === ex.equip ? 0 : 0.3);
  const alts = alternatives(p, w, id);
  alts.sort((a, b) => score(a) - score(b));
  return alts[0] || null;
}

export function buildWorkout(p, idx, A = {}) {
  const vol = A.vol || 0, diff = A.diff || 0, adj = A.w || {};
  const eff = effDays(p);
  const seq = splitFor(eff);
  const name = seq[idx % seq.length];
  const focus = focusOf(name);
  const r5 = (x) => Math.round(x / 5) * 5;
  const work = r5(TAKT[p.level][0] * (1 + 0.1 * vol));
  const rest = Math.max(10, r5(TAKT[p.level][1] * (1 - 0.1 * vol)));
  const [wMin, mMin, cMin] = MINUTES[p.minutes];
  const beginnerLong = p.level === 0 && p.minutes >= 45;
  const n = p.minutes <= 30 ? 6 : 8;
  const roundRest = beginnerLong ? 120 : 60;
  const mainMin = beginnerLong ? mMin - 4 : mMin;
  const rand = rng(idx * 7919 + 17);
  const avail = available(p, diff);
  const mainPool = avail.filter((e) => e.cats.length);

  // Keine Wiederholungen: erst unbenutzte Übungen der Kategorie, dann ähnliche, dann notfalls doppelt.
  // Leichte/schwere Variante derselben Übung (z. B. Knie-Liegestütz/Liegestütz) zählen als eine.
  const used = new Set();
  const main = [];
  const fresh = (list) => list.filter((x) => !used.has(x.id));
  const fallback = { push: ['core', 'pull'], pull: ['core', 'push'], legs: ['core', 'cardio'], core: ['cardio', 'legs'], cardio: ['core', 'legs'] };
  for (const cat of slotsFor(focus, p.goal, n)) {
    const inCat = (c) => mainPool.filter((x) => x.cats.includes(c));
    const e = pick(fresh(inCat(cat)), used, p, rand, diff)
      || pick(fresh(inCat(fallback[cat][0])), used, p, rand, diff)
      || pick(fresh(inCat(fallback[cat][1])), used, p, rand, diff)
      || pick(fresh(mainPool), used, p, rand, diff)
      || pick(inCat(cat), used, p, rand, diff)
      || pick(mainPool, used, p, rand, diff);
    if (!e) continue;
    used.add(e.id);
    if (e.easier) used.add(e.easier);
    if (e.harder) used.add(e.harder);
    main.push(e.id);
  }

  // Aufwärmen: 30 s je Übung, ohne Pause
  const warmPool = avail.filter((e) => e.phases.includes('warmup'));
  const warmOrder = ['armCircles', 'jumpingJack', 'hipCircles', 'squat', 'torsoTwist', 'highKnees', 'shadowBoxing', 'buttKicks', 'birdDog', 'inchworm', 'deadBug', 'gluteBridge', 'fireHydrant', 'bandPullApart', 'calfRaise'].filter((id) => warmPool.some((e) => e.id === id));
  const warmup = [];
  // Jedes Workout eine andere Auswahl, aber immer in der Reihenfolge der Liste (erst Stehen, dann Boden)
  const wi = [];
  for (let i = 0; i < Math.round((wMin * 60) / 30); i++) wi.push((i + idx * 3) % warmOrder.length);
  wi.sort((a, b) => a - b).forEach((k) => warmup.push({ id: warmOrder[k], secs: 30 }));

  // Dehnen: 40 s je Übung (beidseitige 60 s mit Seitenwechsel)
  const coolPool = ['forwardFold', 'quadStretch', 'childPose', 'cobra', 'chestStretch', 'tricepStretch', 'hipFlexorStretch', 'shoulderStretch', 'seatedHamstring', 'lyingTwist'].filter((id) => avail.some((e) => e.id === id));
  const coolIds = coolPool.length ? coolPool : ['forwardFold'];
  const cooldown = [];
  let left = (cMin + (beginnerLong ? 4 : 0)) * 60;
  for (let i = 0; left > 15; i++) {
    const id = coolIds[(i + idx * 2) % coolIds.length];
    const secs = byId(id).sides ? 60 : 40;
    cooldown.push({ id, secs: Math.min(secs, left) });
    left -= secs;
  }

  const weights = {};
  for (const id of main) { const kg = suggestWeight(p, id, adj[id] || 0); if (kg) weights[id] = kg; }
  const format = FORMAT_ORDER[idx % FORMAT_ORDER.length];
  const { blocks, blockRest } = makeBlocks(format, main.length, mainMin * 60, p.level, work, rest, roundRest);
  return { idx, name, focus, diff, vol, format, work, rest, roundRest, blockRest, blocks, main, warmup, cooldown, weights };
}

// ---- Workout-Formate ----
// Zirkel:   alle Übungen nacheinander, dann die nächste Runde
// Sätze:    Blöcke aus 2–3 Übungen, jeder Block mehrere Sätze, dann der nächste Block
// Pyramide: gleiche Übungen, Arbeitszeit pro Runde 20 → 30 → 40 → 30 → 20 s (Zeit-Pyramide)
export const FORMAT_LABEL = { circuit: 'Zirkel', sets: 'Sätze', pyramid: 'Pyramide' };
export const FORMAT_INFO = {
  circuit: 'Alle Übungen nacheinander, danach die nächste Runde.',
  sets: 'Je 2–3 Übungen im Wechsel, mehrere Sätze hintereinander, dann der nächste Block.',
  pyramid: 'Gleiche Übungen in jeder Runde, die Arbeitszeit steigt und fällt wieder.',
};
const FORMAT_ORDER = ['sets', 'circuit', 'sets', 'pyramid'];
const PEAKS = [[20, 30, 20], [20, 30, 40, 30, 20], [20, 30, 40, 50, 40, 30, 20]];

const blockSecs = (b) => b.works.reduce((a, wk, s) => a + b.idx.length * wk + (b.idx.length - 1) * b.rest + (s < b.works.length - 1 ? b.setRest : 0), 0);
export const mainSecs = (w) => w.blocks.reduce((a, b) => a + blockSecs(b), 0) + (w.blocks.length - 1) * w.blockRest;

function chunks(n, size) {
  const out = [];
  for (let i = 0; i < n; i += size) out.push([...Array(Math.min(size, n - i)).keys()].map((k) => i + k));
  if (out.length > 1 && out[out.length - 1].length === 1) out[out.length - 2].push(out.pop()[0]);
  return out;
}

function makeBlocks(format, n, target, level, work, rest, roundRest) {
  const all = [...Array(n).keys()];
  const cands = [];
  if (format === 'circuit') {
    for (let r = 2; r <= 8; r++) cands.push({ blocks: [{ idx: all, works: Array(r).fill(work), rest, setRest: roundRest }], blockRest: 0 });
  } else if (format === 'sets') {
    const groups = chunks(n, 3);
    const setRest = level === 0 ? 45 : 30;
    for (let s = 2; s <= 6; s++) cands.push({ blocks: groups.map((idx) => ({ idx, works: Array(s).fill(work), rest, setRest })), blockRest: roundRest });
  } else {
    const peaks = level === 0 ? PEAKS.slice(0, 2) : PEAKS;
    const setRest = level === 0 ? 45 : 30;
    for (const works of peaks) {
      cands.push({ blocks: [{ idx: all, works, rest, setRest }], blockRest: 0 });
      cands.push({ blocks: chunks(n, Math.ceil(n / 2)).map((idx) => ({ idx, works, rest, setRest })), blockRest: roundRest });
    }
  }
  let best = cands[0], bd = Infinity;
  for (const c of cands) { const d = Math.abs(mainSecs(c) - target); if (d < bd) { bd = d; best = c; } }
  return best;
}

// Kurzbeschreibung des Ablaufs, z. B. „2 Blöcke à 3 Übungen × 3 Sätze“
export function describe(w) {
  const b = w.blocks, n = w.main.length;
  if (w.format === 'circuit') return `Zirkel: ${n} Übungen × ${b[0].works.length} Runden`;
  if (w.format === 'sets') {
    const sz = [...new Set(b.map((x) => x.idx.length))].sort();
    return `${b.length} Blöcke ${sz.length > 1 ? 'mit ' + sz.join('–') : 'à ' + sz[0]} Übungen × ${b[0].works.length} Sätze`;
  }
  return `Zeit-Pyramide ${b[0].works.join('-')} s${b.length > 1 ? `, ${b.length} Durchgänge` : ''}`;
}

// Überschrift im Player für einen Übungsschritt
export function stepLabel(w, st) {
  const b = w.blocks[st.block];
  const S = b.works.length, k = b.idx.length;
  if (w.format === 'circuit') return `Runde ${st.set + 1} von ${S} · Übung ${st.j + 1} von ${k}`;
  if (w.format === 'sets') return `Block ${st.block + 1} von ${w.blocks.length} · Satz ${st.set + 1} von ${S} · Übung ${st.j + 1}/${k}`;
  return `Pyramide${w.blocks.length > 1 ? ' ' + (st.block + 1) : ''} · Stufe ${st.set + 1} von ${S} · ${st.secs} s`;
}

// Ablauf für den Player
export function timeline(w) {
  const steps = [];
  const id = (bi, j) => w.main[w.blocks[bi].idx[j]];
  w.warmup.forEach((x) => steps.push({ kind: 'work', phase: 'warmup', id: x.id, secs: x.secs }));
  steps.push({ kind: 'rest', phase: 'main', secs: 15, next: id(0, 0), label: 'Gleich geht’s los' });
  w.blocks.forEach((b, bi) => {
    b.works.forEach((wk, s) => {
      b.idx.forEach((mi, j) => {
        steps.push({ kind: 'work', phase: 'main', id: w.main[mi], secs: wk, block: bi, set: s, j });
        if (j < b.idx.length - 1) steps.push({ kind: 'rest', phase: 'main', secs: b.rest, next: id(bi, j + 1) });
        else if (s < b.works.length - 1) {
          const label = w.format === 'circuit' ? `Runde ${s + 1} geschafft`
            : w.format === 'sets' ? `Satz ${s + 1} von ${b.works.length} geschafft`
              : `Nächste Stufe: ${b.works[s + 1]} s`;
          steps.push({ kind: 'rest', phase: 'main', secs: b.setRest, next: id(bi, 0), label });
        } else if (bi < w.blocks.length - 1) {
          steps.push({ kind: 'rest', phase: 'main', secs: w.blockRest, next: id(bi + 1, 0), label: w.format === 'pyramid' ? 'Pyramide geschafft' : `Block ${bi + 1} geschafft` });
        }
      });
    });
  });
  steps.push({ kind: 'rest', phase: 'cooldown', secs: 10, next: w.cooldown[0]?.id, label: 'Super! Jetzt dehnen' });
  w.cooldown.forEach((x) => steps.push({ kind: 'work', phase: 'cooldown', id: x.id, secs: x.secs }));
  return steps;
}

export const totalSecs = (w) => timeline(w).reduce((a, s) => a + s.secs, 0);
