// HomeForm – Plan-Generator
import { EXERCISES, byId, MUSCLE_GROUP } from './exercises.js';
import { num } from './i18n.js';

export const LEVELS = ['Anfänger', 'Mittel', 'Fortgeschritten'];
export const TAKT = [[30, 20], [40, 20], [40, 15]];
export const MINUTES = { 5: [1, 3, 1], 10: [2, 6, 2], 15: [2, 10, 3], 20: [3, 14, 3], 30: [4, 22, 4], 45: [5, 35, 5], 60: [6, 48, 6] };

export const effDays = (p) => Math.max(1, Math.min(p.days, 7 - p.blocked.length));

// Wochenplan: bis 3 Tage Ganzkörper, ab 4 Tagen zusätzlich ein Fullbody- und ein Cardio-Tag
export function splitFor(n) {
  return {
    1: ['Ganzkörper'],
    2: ['Ganzkörper A', 'Ganzkörper B'],
    3: ['Ganzkörper A', 'Ganzkörper B', 'Ganzkörper C'],
    4: ['Oberkörper', 'Unterkörper', 'Cardio', 'Fullbody'],
    5: ['Push', 'Pull', 'Beine', 'Cardio', 'Fullbody'],
    6: ['Push', 'Pull', 'Beine', 'Cardio', 'Oberkörper', 'Fullbody'],
  }[n];
}
// Nach einer Änderung der Wochenaufteilung: Planindex so wählen, dass es nach dem zuletzt trainierten
// Bereich sinnvoll weitergeht. Gibt es den Tag auch im neuen Plan, kommt der danach; sonst der erste Tag,
// der andere Muskeln trainiert. idx bleibt dabei ≥ dem bisherigen Index (Formate laufen weiter).
const REGION = { full: ['up', 'low'], upper: ['up'], push: ['up'], pull: ['up'], lower: ['low'], legs: ['low'], cardio: [] };
export function continueIdx(idx, lastName, seq) {
  let pos = 0;
  if (lastName) {
    const same = seq.indexOf(lastName);
    if (same >= 0) pos = (same + 1) % seq.length;
    else {
      const last = REGION[focusOf(lastName)];
      const free = seq.findIndex((n) => !REGION[focusOf(n)].some((r) => last.includes(r)));
      pos = free >= 0 ? free : 0;
    }
  }
  let i = idx;
  while (i % seq.length !== pos) i++;
  return i;
}
export function splitName(n) {
  if (n <= 3) return 'Ganzkörper';
  if (n === 4) return 'Ober-/Unterkörper + Cardio + Fullbody';
  if (n === 5) return 'Push/Pull/Beine + Cardio + Fullbody';
  return 'Push/Pull/Beine + Cardio + Fullbody, zusätzlich Oberkörper';
}

// Reihenfolge der Übungs-Kategorien pro Trainingstag (abwechselnd, damit sich Muskeln erholen)
const TEMPLATES = {
  full: ['legs', 'push', 'pull', 'core', 'cardio', 'legs', 'push', 'core', 'pull', 'cardio'],
  upper: ['push', 'pull', 'core', 'push', 'pull', 'cardio', 'push', 'pull', 'core', 'cardio'],
  lower: ['legs', 'core', 'legs', 'cardio', 'legs', 'core', 'legs', 'cardio', 'core', 'legs'],
  push: ['push', 'core', 'push', 'cardio', 'push', 'core', 'push', 'cardio', 'core', 'push'],
  pull: ['pull', 'core', 'pull', 'cardio', 'pull', 'core', 'pull', 'cardio', 'core', 'pull'],
  legs: ['legs', 'legs', 'core', 'legs', 'cardio', 'legs', 'core', 'legs', 'cardio', 'core'],
  cardio: Array(10).fill('cardio'),
};
// Welche Übungs-Kategorien an welchem Tag vorkommen dürfen (Planer, Tauschen und Rausstreichen)
export const DAY_CATS = {
  full: ['legs', 'push', 'pull', 'core', 'cardio', 'fore'], upper: ['push', 'pull', 'core', 'cardio', 'fore'],
  lower: ['legs', 'core', 'cardio'], push: ['push', 'core', 'cardio'], pull: ['pull', 'core', 'cardio', 'fore'],
  legs: ['legs', 'core', 'cardio'], cardio: ['cardio'],
};
// Muskelgruppen, auf die Aufwärmen und Dehnen an diesem Tag zielen
const ALLG = ['Brust', 'Rücken', 'Schultern', 'Bizeps', 'Trizeps', 'Unterarme', 'Bauch', 'Po', 'Oberschenkel', 'Waden', 'Hüfte', 'Ausdauer'];
const FOCUS_GROUPS = {
  full: ALLG, upper: ['Brust', 'Rücken', 'Schultern', 'Bizeps', 'Trizeps', 'Unterarme'], push: ['Brust', 'Schultern', 'Trizeps'],
  pull: ['Rücken', 'Bizeps', 'Unterarme', 'Schultern'], lower: ['Oberschenkel', 'Po', 'Hüfte', 'Waden'], legs: ['Oberschenkel', 'Po', 'Hüfte', 'Waden'],
  cardio: ['Oberschenkel', 'Po', 'Hüfte', 'Waden', 'Ausdauer'],
};
export const FOCUS_LABEL = {
  full: 'Ganzkörper', upper: 'Oberkörper', lower: 'Unterkörper', push: 'Drücken: Brust, Schultern, Trizeps',
  pull: 'Ziehen: Rücken, Bizeps, Unterarme', legs: 'Beine und Po', cardio: 'Cardio: Ausdauer, möglichst leise',
};

export function focusOf(name) {
  if (/Ganz|Full/.test(name)) return 'full';
  if (/Cardio/.test(name)) return 'cardio';
  if (/Ober/.test(name)) return 'upper';
  if (/Unter/.test(name)) return 'lower';
  if (/Push/.test(name)) return 'push';
  if (/Pull/.test(name)) return 'pull';
  return 'legs';
}

function slotsFor(focus, goal, n, idx = 0) {
  const T = TEMPLATES[focus];
  let s = Array.from({ length: n }, (_, i) => T[i % T.length]);
  // Kurze Workouts (unter 5 Übungen): erster Platz bleibt der Schwerpunkt, die übrigen wandern reihum
  // durch die Vorlage. Sonst kämen z. B. bei 10 Minuten nie Bauch- oder Cardio-Übungen dran.
  // Ganzkörper hat keinen Schwerpunkt, dort wandert auch der erste Platz mit.
  if (n < 5 && focus === 'full') s = Array.from({ length: n }, (_, i) => T[(idx * n + i) % T.length]);
  else if (n < 5) {
    const rest = T.slice(1);
    s = [T[0], ...Array.from({ length: n - 1 }, (_, i) => rest[(idx + i) % rest.length])];
  }
  const main = T[0];
  if (focus !== 'cardio') {
    // Abnehmen: mehr Cardio. Ersetzt wird nur, was mehrfach im Workout steht, sonst fiele z. B. der einzige Zug-Platz weg
    if (goal === 'lose') {
      const cnt = {};
      s.forEach((c) => { cnt[c] = (cnt[c] || 0) + 1; });
      s = s.map((c, i) => { if (i % 3 === 2 && c !== 'cardio' && cnt[c] > 1) { cnt[c]--; return 'cardio'; } return c; });
    }
    // Muskelaufbau: Cardio-Plätze werden Kraft, nur jedes dritte Workout bleibt einer, damit auch Cardio-Übungen mal drankommen
    if (goal === 'muscle') {
      let kept = idx % 3 !== 2;
      s = s.map((c) => { if (c !== 'cardio') return c; if (!kept) { kept = true; return c; } return main; });
    }
  }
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

// =====================================================================
// Material
// =====================================================================
// p.db.items: [{ type: 'fixed', kg, count }, { type: 'adj', count, handle, plates: [{ kg, count }] }]
// p.bar, p.bands, p.box (Kiste als Bank)
export const dbItems = (p) => p?.db?.items || [];
const r2 = (x) => Math.round(x * 100) / 100;
const kgs = (n) => num(r2(n));

// Altes Format (mode/fixed/max) in die Hantel-Liste umwandeln
export function migrateProfile(p) {
  if (!p) return p;
  if (!p.db || !Array.isArray(p.db.items)) {
    const old = p.db || { mode: 'none' };
    const items = [];
    if (old.mode === 'fixed') for (const kg of old.fixed || []) items.push({ type: 'fixed', kg, count: 2 });
    if (old.mode === 'adjustable') {
      const per = Math.max(1, Math.ceil(((old.max || 20) - 2) / 5));
      items.push({ type: 'adj', count: 2, handle: 2, plates: [{ kg: 2.5, count: per * 4 }] });
    }
    p.db = { items };
  }
  if (p.box === undefined) p.box = false;
  return p;
}

// Mögliche Gewichte einer verstellbaren Hantel, wenn n Hanteln gleich beladen werden.
// Pro Seite gleich viele Platten. Ergebnis: Map kg → Platten pro Seite (schwerste zuerst)
export function adjWeights(it, n = 1) {
  const res = new Map();
  const pl = (it.plates || []).filter((x) => x.kg > 0 && x.count > 0).sort((a, b) => b.kg - a.kg);
  const rec = (i, sum, used) => {
    if (i === pl.length) {
      const kg = r2((it.handle || 0) + 2 * sum);
      const prev = res.get(kg);
      if (!prev || used.length < prev.length) res.set(kg, used);
      return;
    }
    const max = Math.min(8, Math.floor(pl[i].count / (2 * n)));
    for (let k = 0; k <= max; k++) rec(i + 1, sum + k * pl[i].kg, [...used, ...Array(k).fill(pl[i].kg)]);
  };
  rec(0, 0, []);
  return new Map([...res].sort((a, b) => a[0] - b[0]));
}
export const loadText = (load) => (load && load.length ? 'pro Seite ' + load.map(kgs).join(' + ') : 'nur der Griff');

export function itemLabel(it) {
  if (it.type === 'fixed') return `${it.count}× fest ${kgs(it.kg)} kg`;
  const one = [...adjWeights(it, 1).keys()];
  return `${it.count}× verstellbar ${one.length ? kgs(one[0]) + '–' + kgs(one[one.length - 1]) : kgs(it.handle || 0)} kg`;
}

export const dbNeed = (e) => e.dbN || (e.db === 'one' ? 1 : 2);
const BENCH_OF = { floorPress: 'benchPress', floorFly: 'benchFly', skullCrusher: 'benchSkullCrusher', dbPullover: 'benchPullover' };

// Leises Training (p.quiet): keine Sprünge und kein Laufen auf der Stelle
export const noisy = (e) => !!e.loud || e.id === 'jogInPlace';
export function available(p, diff = 0) {
  const items = dbItems(p);
  const eq = new Set(['none']);
  if (items.length) eq.add('db');
  if (p.bar) eq.add('bar');
  if (p.bands) eq.add('band');
  const pair = items.some((it) => it.count >= 2);
  // Anfänger ≤1, Mittel ≤2, Fortgeschritten ≤3; Feedback verschiebt die Grenze um eine Stufe
  const maxLvl = Math.max(1, p.level + 1 + (p.level === 2 ? 1 : 0) + diff);
  const out = p.excluded || [];
  const list = EXERCISES.filter((e) => eq.has(e.equip)
    && (!e.needs || (e.needs === 'box' && p.box))
    && !(e.equip === 'db' && !pair && dbNeed(e) === 2)
    && !(p.quiet && noisy(e))
    && e.level <= maxLvl && !e.stress.some((s) => p.issues.includes(s)) && !out.includes(e.id));
  // Mit Kiste werden Bodenübungen zur Bank-Variante
  const ids = new Set(list.map((e) => e.id));
  return list.filter((e) => !(BENCH_OF[e.id] && ids.has(BENCH_OF[e.id])));
}

// Wie viele Workouts ist eine Übung her? Nie benutzte zählen wie sehr lange her.
// So kommt jede Übung irgendwann dran: je länger sie fehlt, desto eher wird sie gewählt.
// „never“ kommt zum Plan-Index dazu: nie benutzte Übungen sind immer „länger her“ als jede benutzte.
const ageOf = (seen, idx, id, never) => (seen && seen[id] !== undefined ? Math.max(0, idx - seen[id]) : idx + never);

function pick(cands, used, p, rand, diff = 0, age = () => 0) {
  if (!cands.length) return null;
  const target = p.level + 1 + diff;
  const scored = cands.map((e) => ({
    e,
    // Sprünge (laut) etwas seltener nehmen; lange nicht dran gewesen = deutlich bevorzugt
    // Favoriten (♥) etwas bevorzugt: wirkt als wäre sie gut drei Workouts länger nicht dran gewesen
    s: (used.has(e.id) ? 10 : 0) + Math.abs(e.level - target) * 1.5 + (e.loud ? 1.6 : 0) + rand() * 2 - age(e.id) * 1.5
      - ((p.fav || []).includes(e.id) ? 5 : 0),
  }));
  scored.sort((a, b) => a.s - b.s);
  return scored[0].e;
}

// Empfohlenes Hantelgewicht (kg pro Hantel) für Anfänger / Mittel / Fortgeschritten
const DB_TARGET = {
  dbCurl: [5, 8, 10], hammerCurl: [5, 8, 10], dbPress: [5, 8, 12], dbRow: [6, 10, 14],
  floorPress: [6, 10, 14], floorFly: [4, 6, 8], lateralRaise: [2, 4, 6], frontRaise: [2, 4, 6],
  overheadTricep: [6, 8, 12], kickback: [3, 5, 7], gobletSquat: [8, 12, 16], dbRdl: [6, 10, 16], dbSideBend: [6, 10, 14],
  dbLunge: [5, 8, 12], reverseFly: [2, 4, 6],
  arnoldPress: [4, 7, 10], dbThruster: [5, 8, 12], renegadeRow: [4, 6, 10], dbPullover: [5, 8, 12],
  dbSwing: [8, 12, 16], dbWoodchop: [4, 6, 8],
  wristCurl: [3, 5, 7], reverseWristCurl: [2, 3, 5], zottmanCurl: [4, 6, 8], farmersWalk: [8, 12, 16],
  oneArmOverheadTricep: [3, 5, 7], skullCrusher: [3, 5, 7],
  benchPress: [6, 10, 14], benchFly: [4, 6, 8], benchSkullCrusher: [3, 5, 7], benchPullover: [5, 8, 12],
  oneArmRowBench: [6, 10, 14], boxStepUp: [4, 6, 10],
};
const targetKg = (p, id, adj = 0) => Math.max(1, DB_TARGET[id][p.level] + (p.goal === 'muscle' ? 2 : 0) + adj);

// Hanteln für ein Workout zuteilen.
// Feste Hanteln wie vorhanden; jede verstellbare Hantel bleibt das ganze Workout auf EINEM Gewicht,
// gewählt so, dass vor allem die schweren Übungen passen (Abweichung wird mit dem Zielgewicht gewichtet).
// keep: Gewichte der verstellbaren Hanteln beibehalten (Tausch während des Workouts)
export function allocate(p, main, A = {}, keep = null) {
  const adjA = A.w || {};
  const items = dbItems(p);
  const out = { weights: {}, dbUse: {}, adjSet: [] };
  const need = main.filter((id) => DB_TARGET[id] && byId(id).equip === 'db')
    .map((id) => ({ id, t: targetKg(p, id, adjA[id] || 0), n: dbNeed(byId(id)) }));
  if (!need.length || !items.length) return out;
  const fixedOpts = items.map((it, i) => ({ it, i })).filter((x) => x.it.type === 'fixed')
    .map(({ it, i }) => ({ kg: it.kg, n: it.count, src: 'fixed', i }));
  const costOf = (o, x) => (o.kg <= x.t ? x.t - o.kg : (o.kg - x.t) * 1.6);
  const assign = (opts) => {
    let total = 0;
    const res = {};
    for (const x of need) {
      let c = opts.filter((o) => o.n >= x.n);
      if (!c.length) c = opts;
      let best = null, bc = Infinity;
      for (const o of c) { const k = costOf(o, x); if (k < bc) { bc = k; best = o; } }
      res[x.id] = best;
      total += (best ? bc : 50) * x.t;
    }
    return { res, total };
  };
  const chosen = [];
  items.forEach((it, i) => {
    if (it.type !== 'adj') return;
    const pairs = it.count >= 2 ? adjWeights(it, 2) : new Map();
    const list = [...pairs].map(([kg, load]) => ({ kg, n: it.count, src: 'adj', i, load }));
    for (const [kg, load] of adjWeights(it, 1)) if (!pairs.has(kg)) list.push({ kg, n: 1, src: 'adj', i, load });
    if (!list.length) return;
    const kept = keep && keep.find((k) => k.i === i);
    let best = list[0];
    if (kept) best = list.reduce((b, o) => (Math.abs(o.kg - kept.kg) < Math.abs(b.kg - kept.kg) ? o : b));
    else {
      let bt = Infinity;
      for (const o of list) { const { total } = assign([...fixedOpts, ...chosen, o]); if (total < bt - 1e-9) { bt = total; best = o; } }
    }
    chosen.push(best);
  });
  const { res } = assign([...fixedOpts, ...chosen]);
  for (const x of need) {
    const o = res[x.id];
    if (!o) continue;
    out.weights[x.id] = o.kg;
    out.dbUse[x.id] = { kg: o.kg, n: x.n, src: o.src, i: o.i };
  }
  out.adjSet = chosen.filter((o) => Object.values(out.dbUse).some((u) => u.src === 'adj' && u.i === o.i))
    .map((o) => ({ i: o.i, kg: o.kg, load: o.load }));
  return out;
}

// „schwere: verstellbare 12 kg“ / „leichte: 3-kg-Paar“
export function dbText(w, id) {
  const u = w.dbUse && w.dbUse[id];
  if (!u) return w.weights && w.weights[id] ? `2 × ${kgs(w.weights[id])} kg` : '';
  const base = u.src === 'adj'
    ? (u.n === 2 ? `2 verstellbare à ${kgs(u.kg)} kg` : `verstellbare ${kgs(u.kg)} kg`)
    : (u.n === 2 ? `${kgs(u.kg)}-kg-Paar` : `eine ${kgs(u.kg)}-kg-Hantel`);
  const all = [...new Set(Object.values(w.dbUse).map((x) => x.kg))].sort((a, b) => a - b);
  if (all.length < 2) return base;
  const role = u.kg === all[all.length - 1] ? 'schwere' : u.kg === all[0] ? 'leichte' : 'mittlere';
  return `${role}: ${base}`;
}

// Was heute trainiert wird (häufigste Muskeln im Hauptteil)
export function trainedMuscles(w, max = 5) {
  const c = new Map();
  w.main.forEach((id) => byId(id).muscles.forEach((m, k) => c.set(m, (c.get(m) || 0) + (k === 0 ? 2 : 1))));
  return [...c].sort((a, b) => b[1] - a[1]).slice(0, max).map(([m]) => m);
}

// Material für das Workout
export function materials(p, w) {
  const out = [];
  const items = dbItems(p);
  const sets = new Map();
  for (const u of Object.values(w.dbUse || {})) {
    const k = u.src + u.i;
    const s = sets.get(k) || { ...u, pair: false };
    if (u.n === 2) s.pair = true;
    sets.set(k, s);
  }
  const list = [...sets.values()].sort((a, b) => b.kg - a.kg);
  const roles = [...new Set(list.map((x) => x.kg))].sort((a, b) => a - b);
  for (const s of list) {
    const role = roles.length < 2 ? '' : s.kg === roles[roles.length - 1] ? ' (schwere)' : s.kg === roles[0] ? ' (leichte)' : ' (mittlere)';
    if (s.src === 'adj') {
      const a = (w.adjSet || []).find((x) => x.i === s.i);
      const n = s.pair && (items[s.i]?.count || 1) >= 2 ? '2 verstellbare Hanteln' : 'Verstellbare Hantel';
      out.push(`${n}${role} auf ${kgs(s.kg)} kg: ${loadText(a && a.load)}`);
    } else out.push(`${s.pair ? kgs(s.kg) + '-kg-Paar' : 'Eine ' + kgs(s.kg) + '-kg-Hantel'}${role}`);
  }
  const all = [...w.main, ...w.warmup.map((x) => x.id), ...w.cooldown.map((x) => x.id)].map(byId);
  if (all.some((e) => e.equip === 'bar')) out.push('Klimmzugstange');
  if (all.some((e) => e.equip === 'band')) out.push('Widerstandsband');
  if (all.some((e) => e.needs === 'box')) out.push('Kiste als Bank');
  for (const g of new Set(all.map((e) => e.gear).filter(Boolean))) out.push(g);
  return out;
}

// Schwerere Übung (eine Stufe über der eigenen) für Einsteiger und Mittel, kürzer gemacht.
// Liefert die Stufe oder 0, wenn es für dieses Level keine gibt.
export const hardLevel = (p, diff = 0) => {
  const l = p.level < 2 ? p.level + 2 + diff : 0;
  return l >= 2 && l <= 3 ? l : 0;
};
// ID der schwereren Übung im Workout (nach einem Tausch auf eine normale Übung: keine)
export function hardId(w) {
  if (!w.hard || !w.main) return null;
  const id = w.main[w.hard.idx];
  return id && byId(id).level >= w.hard.lvl ? id : null;
}
const hardSlot = (w, id) => !!(w.hard && w.main && w.main.indexOf(id) === w.hard.idx);

// Kategorie eines Platzes im Workout (wofür die Übung dort steht, z. B. 'core' am Push-Tag)
export function slotCat(w, i) {
  const day = DAY_CATS[w.focus] || DAY_CATS.full;
  const c = w.slotCats && w.slotCats[i];
  if (c && day.includes(c)) return c;
  return byId(w.main[i]).cats.find((x) => day.includes(x)) || day[0];
}

// Ersatz für eine Übung: gleiche Kategorie wie ihr Platz, nie etwas, das nicht zum Tag passt
export function alternatives(p, w, id) {
  const inUse = new Set(w.main);
  const day = DAY_CATS[w.focus] || DAY_CATS.full;
  const i = w.main.indexOf(id);
  const cat = i >= 0 ? slotCat(w, i) : byId(id).cats.find((x) => day.includes(x)) || day[0];
  const ok = (e) => e.id !== id && !inUse.has(e.id);
  // Platz der schwereren Übung: zuerst andere schwere Übungen (bleiben kurz), nur ohne solche normale
  if (hardSlot(w, id)) {
    const hard = available(p, (w.diff || 0) + 1).filter((e) => e.level === w.hard.lvl && ok(e) && e.cats.includes(cat));
    if (hard.length) return hard;
  }
  const avail = available(p, w.diff || 0);
  const same = avail.filter((e) => ok(e) && e.cats.includes(cat));
  if (same.length >= 2) return same;
  return same.concat(avail.filter((e) => ok(e) && !same.includes(e) && e.cats.some((c) => day.includes(c))));
}

// A = Anpassung aus dem Feedback: { vol: -2..+3 (je 10 % dichter), diff: -1..+1 (Übungsstufe), w: { übung: kg } }
// Beste ähnliche Übung als Ersatz: gleiche Kategorie, passende Stufe, möglichst gleiche Muskeln
export function rankedAlternatives(p, w, id) {
  const ex = byId(id);
  const target = hardSlot(w, id) ? w.hard.lvl : p.level + 1 + (w.diff || 0);
  // Cardio-Übung (z. B. am Fullbody-Tag): Cardio-Ersatz zuerst. Übungen aus dem Workout davor ans Ende.
  const avoid = new Set(w.prev || []);
  const i = w.main.indexOf(id), cat = i >= 0 ? slotCat(w, i) : ex.cats[0];
  const score = (e) => (e.cats.includes(cat) ? 0 : 5) + (e.cats[0] === ex.cats[0] ? 0 : 1) + Math.abs(e.level - target) * 0.8
    + (ex.cats.includes('cardio') && !e.cats.includes('cardio') ? 4 : 0) + (avoid.has(e.id) ? 6 : 0)
    - e.muscles.filter((m) => ex.muscles.includes(m)).length * 0.6 + (e.equip === ex.equip ? 0 : 0.3) + (e.loud ? 0.5 : 0);
  return alternatives(p, w, id).sort((a, b) => score(a) - score(b));
}
export function bestAlternative(p, w, id) {
  return rankedAlternatives(p, w, id)[0] || null;
}

export function buildWorkout(p, idx, A = {}, seen = {}) {
  const ageM = (id) => ageOf(seen, idx, id, 30);
  // Aufwärmen/Dehnen haben ein eigenes Gedächtnis (Schlüssel mit ~), damit sie den Hauptteil nicht beeinflussen
  const ageP = (id) => ageOf(seen, idx, '~' + id, 20);
  const vol = A.vol || 0, diff = A.diff || 0;
  const eff = effDays(p);
  const seq = splitFor(eff);
  const name = seq[idx % seq.length];
  const focus = focusOf(name);
  const r5 = (x) => Math.round(x / 5) * 5;
  const work = r5(TAKT[p.level][0] * (1 + 0.1 * vol));
  const rest = Math.max(10, r5(TAKT[p.level][1] * (1 - 0.1 * vol)));
  const [wMin, mMin, cMin] = MINUTES[p.minutes];
  const beginnerLong = p.level === 0 && p.minutes >= 45;
  const express = p.minutes <= 5; // 5 Minuten: kurzer Zirkel ohne Halbzeitpause
  const base = p.minutes <= 10 ? 3 : p.minutes <= 15 ? 4 : p.minutes <= 30 ? 6 : 8;
  const roundRest = 30; // Pause zwischen Blöcken bzw. Runden; 1 Minute gibt es nur zur Halbzeit
  const mainMin = beginnerLong ? mMin - 4 : mMin;
  const rand = rng(idx * 7919 + 17);
  const avail = available(p, diff);
  const mainPool = avail.filter((e) => e.cats.length);

  // Format zuerst: es bestimmt, wie viele Übungen es werden
  // Die Zeit-Pyramide (Stufen ab 20 s) nur an Cardio-Tagen; an Krafttagen kommt stattdessen das nächste Format
  let format = FORMAT_ORDER[idx % FORMAT_ORDER.length];
  if (format === 'pyramid' && focus !== 'cardio') format = FORMAT_ORDER[(idx + 1) % FORMAT_ORDER.length];
  if (express) format = 'circuit';
  // Cardio-Tage: nur so viele Übungen, wie es verschiedene Cardio-Übungen gibt (Varianten zählen einmal)
  const cardioIds = new Set(mainPool.filter((x) => x.cats.includes('cardio')).map((x) => x.id));
  const maxN = focus === 'cardio' ? [...cardioIds].filter((id) => { const e = byId(id); return !(e.easier && cardioIds.has(e.easier)); }).length : Infinity;
  const size = makeBlocks(format, base, mainMin * 60, p.level, work, rest, roundRest, null, maxN).n;

  // Ab und zu (etwa jedes 2. Workout) eine schwerere Übung, dafür nur halb so lang.
  // Nicht bei der Pyramide und nicht, wenn das letzte Workout „zu schwer“ war.
  const hl = hardLevel(p, diff);
  const hrand = rng(idx * 6007 + 3);
  const wantHard = hl && format !== 'pyramid' && A.lastFb !== 'hard' && hrand() < 0.6;
  // Übungen aus dem Workout davor (z. B. Beintag) kommen am Cardio-Tag nicht gleich wieder, wenn es genug andere gibt
  const prev = Object.keys(seen).filter((k) => k[0] !== '~' && seen[k] === idx - 1);
  const notPrev = (list) => list.filter((e) => !prev.includes(e.id));
  const hardPool = wantHard ? available(p, diff + 1).filter((e) => e.level === hl && e.cats.length && !(focus === 'cardio' && prev.includes(e.id))) : [];
  let hardIdx = null;

  // Keine Wiederholungen: erst unbenutzte Übungen der Kategorie, dann ähnliche, dann notfalls doppelt.
  // Leichte/schwere Variante derselben Übung (z. B. Knie-Liegestütz/Liegestütz) zählen als eine.
  const used = new Set();
  const main = [];
  const fresh = (list) => list.filter((x) => !used.has(x.id));
  const inCat = (c) => mainPool.filter((x) => x.cats.includes(c));
  // Nur Übungen, die zum Tag passen (z. B. am Push-Tag keine Zug- oder Beinübung, am Cardio-Tag nur Cardio)
  const dayCats = DAY_CATS[focus];
  const dayPool = mainPool.filter((x) => x.cats.some((c) => dayCats.includes(c)));
  const fb = (cat, k) => (dayCats.includes(fallback[cat][k]) ? fallback[cat][k] : cat);
  const slotCats = [];
  const fallback = { push: ['core', 'pull'], pull: ['core', 'push'], legs: ['core', 'cardio'], core: ['cardio', 'legs'], cardio: ['core', 'legs'], fore: ['pull', 'core'] };
  const slots = slotsFor(focus, p.goal, size, idx);
  // Eine Unterarm-Übung an Pull- und Oberkörper-Tagen (wenn Hanteln oder Stange da sind)
  // Jedes zweite Mal und erst ab 3 Übungen, sonst verdrängt sie bei kurzen Workouts die Zug-Übungen.
  // Bei reinen Ganzkörper-Plänen (2–3 Tage) ebenso, sonst kämen Unterarm-Übungen dort nie dran.
  if (['pull', 'upper', 'full'].includes(focus) && size >= 3 && Math.floor(idx / seq.length) % 2 === 1 && inCat('fore').length) slots[slots.length - 1] = 'fore';
  // Schwerere Übung vorab festlegen: die am längsten fehlende, die zu einem Platz von heute passt (nicht der erste).
  const catAt = (si) => (focus === 'cardio' ? 'cardio' : slots[si]);
  const hardSlots = (e) => slots.map((_, si) => si).filter((si) => (si > 0 || slots.length === 1) && e.cats.includes(catAt(si)));
  const hardEx = pick(hardPool.filter((e) => hardSlots(e).length), used, p, rand, diff + 1, ageM);
  let hardAt = -1;
  if (hardEx) {
    const at = hardSlots(hardEx);
    hardAt = at[Math.floor(hrand() * at.length)];
    for (const id of [hardEx.id, hardEx.easier, hardEx.harder]) if (id) used.add(id);
  }
  // Kleine Auswahl (z. B. Ziehen ohne Geräte): Ist die Kategorie heute schon dran und wäre es wieder eine
  // Übung vom letzten Mal, geht der Platz an eine ähnliche Kategorie. So wiederholt sich weniger direkt.
  const hadCat = new Set();
  const notStale = (list, cat) => (hadCat.has(cat) ? list.filter((e) => ageM(e.id) > 1) : list);
  for (const [si, cat] of slots.entries()) {
    const isHard = si === hardAt;
    if (isHard) hardIdx = main.length;
    const e = isHard ? hardEx : (focus === 'cardio'
      ? pick(notPrev(fresh(inCat('cardio'))), used, p, rand, diff, ageM) || pick(fresh(inCat('cardio')), used, p, rand, diff, ageM)
        || pick(notPrev(inCat('cardio')), used, p, rand, diff, ageM) || pick(inCat('cardio'), used, p, rand, diff, ageM)
      : pick(notStale(fresh(inCat(cat)), cat), used, p, rand, diff, ageM)
        || pick(notStale(fresh(inCat(fb(cat, 0))), fb(cat, 0)), used, p, rand, diff, ageM)
        || pick(fresh(inCat(fb(cat, 1))), used, p, rand, diff, ageM)
        || pick(fresh(dayPool), used, p, rand, diff, ageM)
        || pick(inCat(cat), used, p, rand, diff, ageM)
        || pick(dayPool, used, p, rand, diff, ageM));
    hadCat.add(cat);
    if (!e) continue;
    used.add(e.id);
    if (e.easier) used.add(e.easier);
    if (e.harder) used.add(e.harder);
    main.push(e.id);
    const want = isHard ? catAt(si) : focus === 'cardio' ? 'cardio' : cat;
    slotCats.push(e.cats.includes(want) ? want : e.cats.find((c) => dayCats.includes(c)) || want);
  }

  // Aufwärmen: 30 s je Übung, ohne Pause
  // Passend zum Trainingstag (Muskelgruppen) plus Zufall, jedes Workout eine neue Mischung.
  // Reihenfolge: erst Puls hoch (Ausdauer), dann im Stehen, zuletzt am Boden.
  const wrand = rng(idx * 104729 + 7);
  const wantG = FOCUS_GROUPS[focus];
  const fit = (e) => e.muscles.some((m) => wantG.includes(MUSCLE_GROUP[m]));
  const pickPrep = (pool, n) => pool
    .map((e) => ({ e, s: (fit(e) ? 2 : 0) + wrand() * 2.2 - (e.loud ? 0.8 : 0) + ageP(e.id) * 0.2 + ((p.fav || []).includes(e.id) ? 0.8 : 0) }))
    .sort((a, b) => b.s - a.s).slice(0, n).map((x) => x.e);
  const onFloor = (e) => e.keys[0].pose.hip[1] < 60;
  const warmPool = avail.filter((e) => e.phases.includes('warmup'));
  const nWarm = Math.round((wMin * 60) / 30);
  let warmSel = pickPrep(warmPool, nWarm);
  // Mindestens eine Übung, die den Puls hebt
  const pulse = (e) => e.muscles.includes('Ausdauer');
  if (!warmSel.some(pulse)) {
    const p0 = pickPrep(warmPool.filter(pulse), 1)[0];
    if (p0) warmSel = [p0, ...warmSel.slice(0, nWarm - 1)];
  }
  const ord = (e) => (pulse(e) && !onFloor(e) ? 0 : onFloor(e) ? 2 : 1);
  const warmup = warmSel.sort((a, b) => ord(a) - ord(b)).map((e) => ({ id: e.id, secs: 30 }));

  // Dehnen: 40 s je Übung (beidseitige 60 s mit Seitenwechsel), immer mit Trizeps-Dehnung
  // Dehnen ebenfalls passend zum Tag plus Zufall; erst im Stehen, dann am Boden
  const coolAll = avail.filter((e) => e.phases.includes('cooldown'));
  const coolPool = coolAll.map((e) => e.id);
  const coolIds = coolPool.length ? pickPrep(coolAll.filter((e) => e.id !== 'tricepStretch'), coolAll.length)
    .map((e) => e.id) : ['forwardFold'];
  const coolTotal = (cMin + (beginnerLong ? 4 : 0)) * 60;
  const full = (id) => (byId(id).sides ? 60 : 40);
  const hasT = !express && coolPool.includes('tricepStretch');
  let cool = [];
  let left = coolTotal - (hasT ? full('tricepStretch') : 0);
  for (let i = 0; left > 15 && i < coolIds.length; i++) {
    const id = coolIds[i];
    if (id === 'tricepStretch') continue;
    cool.push(id);
    left -= full(id);
  }
  cool = cool.sort((a, b) => onFloor(byId(a)) - onFloor(byId(b)));
  // Trizeps-Dehnung im Stehen, also nach den Übungen im Stehen und vor denen am Boden
  if (hasT) cool.splice(cool.filter((id) => !onFloor(byId(id))).length, 0, 'tricepStretch');
  const cooldown = cool.map((id) => ({ id, secs: full(id) }));
  // Überhang beim letzten Nicht-Trizeps-Eintrag kürzen (Trizeps behält die volle Zeit)
  const over = cooldown.reduce((a, x) => a + x.secs, 0) - coolTotal;
  const lastO = [...cooldown].reverse().find((x) => x.id !== 'tricepStretch');
  if (over > 0 && lastO) lastO.secs = Math.max(20, lastO.secs - over);

  const hard = hardIdx === null ? null : { idx: hardIdx, lvl: hl, secs: Math.max(15, r5(work / 2)) };
  // Mit der kürzeren Übung neu planen, damit die Gesamtdauer wieder passt
  const { blocks, blockRest, half } = makeBlocks(format, base, mainMin * 60, p.level, work, rest, roundRest, main.length, maxN, hard);
  const db = allocate(p, main, A);
  return { v: 8, quiet: !!p.quiet, idx, name, focus, prev, slotCats, diff, vol, format, work, rest, roundRest, blockRest, half, blocks, main, warmup, cooldown, hard, ...db };
}

// ---------- Eigene Workouts ----------
// c: { id, name, ex: [Übungen], rounds, work, warm, cool }. Läuft als Zirkel, Pausen kommen aus dem Level.
// n: laufende Nummer, damit Aufwärmen und Dehnen wechseln
export function buildCustom(p, c, A = {}, seen = {}, n = 0) {
  const prep = buildWorkout({ ...p, days: 3, blocked: [], minutes: 20 }, n, A, seen);
  const all = c.ex.map((_, i) => i), R = c.rounds;
  return {
    v: 8, custom: c.id, quiet: !!p.quiet, idx: -1, name: c.name, focus: 'full', prev: [], slotCats: [], diff: 0, vol: A.vol || 0,
    format: 'circuit', work: c.work, rest: prep.rest, roundRest: 30, blockRest: 0,
    half: R >= 4 ? { block: 0, set: Math.round(R / 2) - 1 } : null,
    blocks: [{ idx: all, works: Array(R).fill(c.work), rest: prep.rest, setRest: 30 }],
    main: [...c.ex], warmup: c.warm ? prep.warmup : [], cooldown: c.cool ? prep.cooldown : [], hard: null, ...allocate(p, c.ex, A),
  };
}

// =====================================================================
// Workout-Formate (alle mit 1 Minute Pause zur Halbzeit)
// =====================================================================
// Sätze geteilt: Blöcke à 3 (2–4) Übungen, je 2 Sätze; nach der Halbzeit alle Blöcke noch einmal mit 2 Sätzen
// Viele Blöcke:  mehr verschiedene Übungen, Blöcke à 3, je 2 Sätze
// Vor & zurück:  jede Übung einmal, nach der Halbzeit dieselben rückwärts
// Zirkel:        alle Übungen nacheinander, dann die nächste Runde
// Zeit-Pyramide: gleiche Übungen, Arbeitszeit pro Runde 20 → 30 → 40 → 30 → 20 s
export const FORMAT_LABEL = { split: 'Sätze geteilt', many: 'Viele Blöcke', mirror: 'Vor & zurück', circuit: 'Zirkel', pyramid: 'Zeit-Pyramide', sets: 'Sätze' };
export const FORMAT_INFO = {
  split: 'Meist 3 Übungen im Wechsel, 2 Sätze, dann der nächste Block. Nach der Halbzeit kommen alle Blöcke noch einmal mit 2 Sätzen.',
  many: 'Viele verschiedene Übungen, meist 3 im Wechsel, 2 Sätze pro Block (an Cardio-Tagen auch mehr), dann der nächste Block.',
  mirror: 'Jede Übung einmal hintereinander. Nach der Halbzeit dieselben Übungen in umgekehrter Reihenfolge.',
  circuit: 'Alle Übungen nacheinander, danach die nächste Runde.',
  pyramid: 'Gleiche Übungen in jeder Runde, die Arbeitszeit steigt und fällt wieder.',
};
const FORMAT_ORDER = ['split', 'circuit', 'many', 'mirror', 'pyramid'];
const PEAKS = [[20, 30, 20], [20, 30, 40, 30, 20], [20, 30, 40, 50, 40, 30, 20]];
export const HALF_SECS = 60;

function chunks(n, size) {
  const out = [];
  for (let i = 0; i < n; i += size) out.push([...Array(Math.min(size, n - i)).keys()].map((k) => i + k));
  if (out.length > 1 && out[out.length - 1].length === 1) out[out.length - 2].push(out.pop()[0]);
  return out;
}

const setLabel = (w, b, s) => (w.format === 'circuit' ? `Runde ${s + 1} geschafft`
  : w.format === 'pyramid' ? `Nächste Stufe: ${b.works[s + 1]} s`
    : w.format === 'mirror' ? `Durchgang ${s + 1} geschafft`
      : `Satz ${s + 1} von ${b.works.length} geschafft`);
const blockNo = (w, bi) => (w.format === 'split' ? (bi % (w.blocks.length / 2)) + 1 : bi + 1);

// Schritte des Hauptteils (auch für Kandidaten ohne Übungs-IDs, dann stehen Indizes drin)
function mainSteps(w) {
  const steps = [];
  const B = w.blocks;
  const idAt = (bi, j) => (w.main ? w.main[B[bi].idx[j]] : B[bi].idx[j]);
  // Schwerere Übung: kürzere Arbeitszeit (nach Tausch auf eine normale Übung wieder normal)
  const hard = w.hard && (!w.main || byId(w.main[w.hard.idx]).level >= w.hard.lvl) ? w.hard : null;
  B.forEach((b, bi) => b.works.forEach((wk, s) => b.idx.forEach((mi, j) => {
    steps.push({ kind: 'work', phase: 'main', id: idAt(bi, j), secs: hard && mi === hard.idx ? hard.secs : wk, block: bi, set: s, j, hard: !!(hard && mi === hard.idx) });
    if (j < b.idx.length - 1) { steps.push({ kind: 'rest', phase: 'main', secs: b.rest, next: idAt(bi, j + 1) }); return; }
    const lastS = s === b.works.length - 1;
    if (lastS && bi === B.length - 1) return;
    const next = lastS ? idAt(bi + 1, 0) : idAt(bi, 0);
    const secs = lastS ? w.blockRest : b.setRest;
    if (w.half && w.half.block === bi && w.half.set === s) {
      steps.push({ kind: 'rest', phase: 'main', secs: Math.max(HALF_SECS, secs), next, label: 'Halbzeit! 1 Minute Pause', half: true });
      return;
    }
    const label = !lastS ? setLabel(w, b, s)
      : w.format === 'pyramid' ? 'Pyramide geschafft' : w.format === 'mirror' ? 'Hinweg geschafft' : `Block ${blockNo(w, bi)} geschafft`;
    steps.push({ kind: 'rest', phase: 'main', secs, next, label });
  })));
  return steps;
}
export const mainSecs = (w) => mainSteps(w).reduce((a, s) => a + s.secs, 0);

// Kandidaten bauen und den nehmen, der am besten zur Zielzeit passt.
// fixN: Anzahl Übungen steht schon fest (zweiter Aufruf mit der tatsächlichen Übungszahl)
// maxN: höchstens so viele verschiedene Übungen (Cardio-Tag); „Viele Blöcke“ nimmt dann bis zu 4 Sätze
function makeBlocks(format, base, target, level, work, rest, roundRest, fixN = null, maxN = Infinity, hard = null) {
  const setRest = level === 0 ? 45 : 30;
  const cands = [];
  const ns = (list) => (fixN ? [fixN] : list.filter((n) => n <= maxN).concat(list.every((n) => n > maxN) ? [Math.max(2, maxN)] : []));
  const add = (c, n, extra = 0) => cands.push({ ...c, format, n, extra, hard });
  if (format === 'circuit' && target <= 240) {
    // Express: 2–3 Übungen, 1–3 Runden, keine Halbzeitpause
    for (const n of ns([3, 2])) for (let r = 1; r <= 3; r++) add({ blocks: [{ idx: [...Array(n).keys()], works: Array(r).fill(work), rest, setRest: rest }], blockRest: 0, half: null }, n);
  } else if (format === 'circuit') {
    for (const n of ns([base])) {
      const all = [...Array(n).keys()];
      for (let r = 2; r <= 8; r++) add({ blocks: [{ idx: all, works: Array(r).fill(work), rest, setRest: roundRest }], blockRest: 0, half: { block: 0, set: Math.round(r / 2) - 1 } }, n);
    }
  } else if (format === 'split' || format === 'many') {
    for (const n of ns(format === 'split' ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24])) {
      const groups = chunks(n, 3);
      const mk = (idx, part, S = 2) => ({ idx, works: Array(S).fill(work), rest, setRest, part });
      if (format === 'split') {
        // Sehr kurze Workouts (≤ 8 Min. Hauptteil) dürfen 1 Satz pro Hälfte haben
        for (const S of target <= 480 ? [1, 2] : [2]) {
          const blocks = [...groups.map((g) => mk(g, 1, S)), ...groups.map((g) => mk(g, 2, S))];
          add({ blocks, blockRest: roundRest, half: { block: groups.length - 1, set: S - 1 } }, n);
        }
      } else {
        const h = Math.ceil(groups.length / 2);
        for (const S of maxN < Infinity ? [2, 3, 4] : [2]) {
          const blocks = groups.map((g, i) => mk(g, i < h ? 1 : 2, S));
          add({ blocks, blockRest: roundRest, half: groups.length > 1 ? { block: h - 1, set: S - 1 } : { block: 0, set: Math.floor((S - 1) / 2) } }, n);
        }
      }
    }
  } else if (format === 'mirror') {
    for (const n of ns([3, 4, 5, 6, 7, 8, 9, 10, 11, 12])) for (const pass of maxN < Infinity ? [1, 2, 3] : [1, 2]) {
      const all = [...Array(n).keys()];
      add({ blocks: [{ idx: all, works: Array(pass).fill(work), rest, setRest, part: 1 }, { idx: [...all].reverse(), works: Array(pass).fill(work), rest, setRest, part: 2 }], blockRest: 0, half: { block: 0, set: pass - 1 } }, n, pass >= 2 ? 90 * (pass - 1) : 0);
    }
  } else {
    const peaks = level === 0 ? PEAKS.slice(0, 2) : PEAKS;
    for (const n of ns([base])) for (const works of peaks) {
      const all = [...Array(n).keys()];
      add({ blocks: [{ idx: all, works, rest, setRest }], blockRest: 0, half: { block: 0, set: Math.floor(works.length / 2) } }, n);
      const two = chunks(n, Math.ceil(n / 2));
      if (two.length > 1) add({ blocks: two.map((idx) => ({ idx, works, rest, setRest })), blockRest: roundRest, half: { block: 0, set: works.length - 1 } }, n);
    }
  }
  let best = cands[0], bd = Infinity;
  for (const c of cands) { const d = Math.abs(mainSecs(c) - target) + c.extra; if (d < bd) { bd = d; best = c; } }
  return best;
}

// Kurzbeschreibung des Ablaufs, z. B. „2 Blöcke à 3 Übungen × 2 Sätze, nach der Halbzeit nochmal“
export function describe(w) {
  const b = w.blocks, n = w.main.length;
  if (w.format === 'circuit') { const r = b[0].works.length; return `Zirkel: ${n} ${n === 1 ? 'Übung' : 'Übungen'} × ${r} ${r === 1 ? 'Runde' : 'Runden'}`; }
  const sz = (list) => { const u = [...new Set(list.map((x) => x.idx.length))].sort(); return u.length > 1 ? `mit ${u[0]}–${u[u.length - 1]}` : `à ${u[0]}`; };
  if (w.format === 'split') { const G = b.length / 2; const S = b[0].works.length; return `${G} ${G === 1 ? 'Block' : 'Blöcke'} ${sz(b)} Übungen × ${S} ${S === 1 ? 'Satz' : 'Sätze'}, nach der Halbzeit nochmal`; }
  if (w.format === 'many') return `${b.length} Blöcke ${sz(b)} Übungen × ${b[0].works.length} Sätze`;
  if (w.format === 'mirror') return `${n} Übungen ${b[0].works.length > 1 ? b[0].works.length + '× ' : ''}vorwärts, nach der Halbzeit rückwärts`;
  if (w.format === 'pyramid') return `Zeit-Pyramide ${b[0].works.join('-')} s${b.length > 1 ? `, ${b.length} Durchgänge` : ''}`;
  return `${b.length} Blöcke × ${b[0].works.length} Sätze`;
}

// Überschrift im Player für einen Übungsschritt
export function stepLabel(w, st) {
  const b = w.blocks[st.block];
  const S = b.works.length, k = b.idx.length;
  if (w.format === 'circuit') return `Runde ${st.set + 1} von ${S} · Übung ${st.j + 1} von ${k}`;
  if (w.format === 'split') return `${b.part}. Hälfte · Block ${blockNo(w, st.block)} von ${w.blocks.length / 2} · Satz ${st.set + 1}/${S} · Übung ${st.j + 1}/${k}`;
  if (w.format === 'many') return `Block ${st.block + 1} von ${w.blocks.length} · Satz ${st.set + 1}/${S} · Übung ${st.j + 1}/${k}`;
  if (w.format === 'mirror') return `${st.block === 0 ? 'Hinweg' : 'Rückweg'}${S > 1 ? ` · Durchgang ${st.set + 1}/${S}` : ''} · Übung ${st.j + 1} von ${k}`;
  // Übungsnummer dazu, sonst sehen alle Übungen einer Stufe gleich aus und es wirkt, als hinge die App
  if (w.format === 'pyramid') return `Pyramide${w.blocks.length > 1 ? ' ' + (st.block + 1) : ''} · Stufe ${st.set + 1} von ${S} · ${st.secs} s · Übung ${st.j + 1}/${k}`;
  return `Block ${st.block + 1} · Satz ${st.set + 1} von ${S}`;
}

// ---------- Seitenwechsel ----------
// Übungen mit zwei Seiten (sides): gerade Anzahl im Hauptteil → Satz für Satz im Wechsel, je volle Zeit eine Seite.
// Ungerade Anzahl → beim letzten Mal beide Seiten mit 5 s Wechselpause. Aufwärmen und Dehnen (je 1×) → immer beide.
//   step.side: 'R' | 'L' | 'RL' (erst rechts, dann links; secs enthält dann die Wechselpause step.sw)
export const SIDE_SWITCH = 5;
// from: ab diesem Schritt neu verteilen; was davor schon trainiert wurde, zählt mit (Tausch mitten im Workout)
function assignSides(steps, from = 0) {
  const both = (k) => { steps[k] = { ...steps[k], side: 'RL', sw: SIDE_SWITCH, secs: steps[k].secs + SIDE_SWITCH }; };
  const todo = new Map(), bal = new Map(); // Übung → offene Schritte bzw. Vorsprung rechts gegenüber links
  steps.forEach((s, k) => {
    if (s.kind !== 'work' || !byId(s.id).sides) return;
    if (k < from) { if (s.phase === 'main') bal.set(s.id, (bal.get(s.id) || 0) + (s.side === 'R' ? 1 : s.side === 'L' ? -1 : 0)); return; }
    if (s.phase !== 'main') both(k);
    else if (todo.has(s.id)) todo.get(s.id).push(k);
    else todo.set(s.id, [k]);
  });
  for (const [id, ks] of todo) {
    const b = bal.get(id) || 0;
    let right = b <= 0;
    ks.forEach((k, n) => {
      if (n === ks.length - 1 && (ks.length + Math.abs(b)) % 2 === 1) { both(k); return; }
      steps[k] = { ...steps[k], side: right ? 'R' : 'L' };
      right = !right;
    });
  }
  return steps;
}

// Ablauf für den Player
export const timeline = (w) => assignSides(rawTimeline(w));
// Nach einem Tausch mitten im Workout: erledigte Schritte (und eine verlängerte Pause) bleiben, der Rest wird neu verteilt
export function retimeline(w, old, i) {
  const steps = rawTimeline(w).map((s, k) => (k < i ? old[k] : k === i && s.kind === 'rest' ? { ...s, secs: old[k].secs } : s));
  return assignSides(steps, i);
}
function rawTimeline(w) {
  const steps = [];
  w.warmup.forEach((x) => steps.push({ kind: 'work', phase: 'warmup', id: x.id, secs: x.secs }));
  steps.push({ kind: 'rest', phase: 'main', secs: 15, next: w.main[w.blocks[0].idx[0]], label: 'Gleich geht’s los', intro: true });
  steps.push(...mainSteps(w));
  if (w.cooldown.length) steps.push({ kind: 'rest', phase: 'cooldown', secs: 10, next: w.cooldown[0].id, label: 'Super! Jetzt dehnen' });
  w.cooldown.forEach((x) => steps.push({ kind: 'work', phase: 'cooldown', id: x.id, secs: x.secs }));
  return steps;
}

export const totalSecs = (w) => timeline(w).reduce((a, s) => a + s.secs, 0);
