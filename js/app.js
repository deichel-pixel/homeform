// HomeForm – App (Onboarding, Test, Plan, Player, Anpassung, Joker, Streak, Sicherung, Material)
// i18n zuerst laden: übersetzt Übungsdaten und startet die Übersetzung der Anzeige
import { LANGS, LANG, setLang, LOCALE, num } from './i18n.js';
import { Figure, enableRotate, canTop } from './figure.js';
import { weekBars, testLine } from './charts.js';
import { EXERCISES, byId, EQUIP_LABEL, PHASE_LABEL, MUSCLE_GROUP } from './exercises.js';
import {
  LEVELS, TAKT, MINUTES, FOCUS_LABEL, effDays, splitFor, splitName,
  buildWorkout, buildCustom, available, noisy, timeline, retimeline, totalSecs, alternatives, bestAlternative,
  describe, stepLabel, hardId, FORMAT_LABEL, FORMAT_INFO, continueIdx, rankedAlternatives,
  migrateProfile, allocate, adjWeights, itemLabel, dbItems, dbText, materials, trainedMuscles,
} from './plan.js';
import {
  JOKER_MONTH, JOKER_MAX, accrueJokers, planBlock, blockDays, unblock, skipOf, isFixedBlocked,
  weekGoal, weekDone, streak, weeks, applyFeedback, adaptText, isoOf, dateOf,
} from './progress.js';
import { BADGES, newBadges } from './achieve.js';

// ---------- Konstanten ----------
const KEY = 'homeform.v1';
const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const GOALS = {
  lose: { ic: '🔥', t: 'Abnehmen', d: 'Mehr Cardio und HIIT, viel Bewegung' },
  muscle: { ic: '💪', t: 'Muskeln aufbauen', d: 'Mehr Kraftübungen, schwerere Varianten' },
  fit: { ic: '⚡', t: 'Allgemein fit', d: 'Ausgewogene Mischung aus Kraft und Ausdauer' },
};
const ISSUES = { knee: 'Knie', back: 'Rücken', shoulder: 'Schulter', wrist: 'Handgelenk' };
const DB_WEIGHTS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 7.5, 8, 9, 10, 12, 12.5, 14, 15, 16, 17.5, 20, 22.5, 24, 25, 30];
const PLATES = [0.5, 1, 1.25, 2, 2.5, 5, 10];
const HANDLES = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5];
const FEEDBACK = { easy: 'Zu leicht', ok: 'Passt', hard: 'Zu schwer' };
const TESTS = {
  pushup: { ex: 'pushup', title: 'Liegestütze', mode: 'max', unit: 'Wdh.', th: [10, 25],
    how: 'Mach so viele saubere Liegestütze wie möglich am Stück. Körper gerade, Brust fast bis zum Boden. Schaffst du keinen, trag 0 ein.' },
  squat: { ex: 'squat', title: 'Kniebeugen in 1 Minute', mode: 'timed', secs: 60, unit: 'Wdh.', th: [25, 40],
    how: 'Mach in 60 Sekunden so viele Kniebeugen wie möglich. Oberschenkel mindestens bis parallel zum Boden. Zähl mit, die App stoppt die Zeit.' },
  plank: { ex: 'plank', title: 'Plank halten', mode: 'hold', unit: 'Sek.', th: [60, 120],
    how: 'Halte den Unterarmstütz so lange wie möglich mit geradem Körper. Tipp auf „Fertig“, sobald die Hüfte absackt.' },
  pullup: { ex: 'pullup', title: 'Klimmzüge', mode: 'max', unit: 'Wdh.', th: [1, 8],
    how: 'Mach so viele Klimmzüge wie möglich: Kinn über die Stange, unten ganz strecken. Schaffst du keinen, trag 0 ein.' },
};

// ---------- Speicher ----------
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const DEFAULTS = () => ({ profile: null, settings: { sound: true, vibrate: true, askTime: true, volume: 100 }, tests: [], history: [], planIdx: 0, current: null, jokers: null, skips: [], custom: [], seen: {}, adapt: { vol: 0, diff: 0, w: {}, run: 0 } });
const S = Object.assign(DEFAULTS(), load());
migrateProfile(S.profile);
if (S.settings.askTime === undefined) S.settings.askTime = true;
if (S.settings.askSore === undefined) S.settings.askSore = true;
if (S.settings.volume === undefined) S.settings.volume = 100;
// Eigene Workouts prüfen (z. B. aus einer alten oder fremden Sicherung): nur bekannte Übungen, sinnvolle Zahlen
S.custom = (Array.isArray(S.custom) ? S.custom : []).filter((c) => c && Array.isArray(c.ex)).map((c) => ({
  id: String(c.id), name: String(c.name || 'Mein Workout'), ex: c.ex.filter((x) => byId(x)),
  rounds: Math.min(8, Math.max(1, +c.rounds || 3)), work: Math.min(90, Math.max(15, +c.work || 40)), warm: !!c.warm, cool: !!c.cool,
})).filter((c) => c.ex.length);
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

// Leises Training: dauerhaft (Profil) oder nur heute. prof() = Profil, wie es heute gilt
const quietNow = () => !!S.profile?.quiet || S.quietDate === today();
const prof = () => (quietNow() ? { ...S.profile, quiet: true } : S.profile);

// ---------- Namenssuche in der Übungsübersicht ----------
// Groß/klein, Akzente, Binde- und Leerzeichen sind egal; „liegestuetz“ und „liegestutz“ finden beide „Liegestütz“.
const plain = (s) => s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`´"“”„]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const umlaut = (s) => s.replace(/([aou])e/g, '$1'); // ae/oe/ue wie ä/ö/ü
// −1 = kein Treffer, 0 = Name beginnt so, 1 = ein Wort beginnt so, 2 = kommt irgendwo vor
function nameMatch(name, query) {
  const test = (n, q) => {
    if (!q) return -1;
    const hay = `${n} ${n.replace(/ /g, '')}`, words = q.split(' ');
    if (!words.every((w) => hay.includes(w))) return -1;
    return n.startsWith(q) || n.replace(/ /g, '').startsWith(q.replace(/ /g, '')) ? 0 : ` ${n}`.includes(` ${words[0]}`) ? 1 : 2;
  };
  const n = plain(name), q = plain(query), r = [test(n, q), test(umlaut(n), umlaut(q))].filter((x) => x >= 0);
  return r.length ? Math.min(...r) : -1;
}

// ---------- Muskelgruppen für den Filter in der Übungsübersicht ----------
const MUSCLE_GROUPS = ['Brust', 'Rücken', 'Schultern', 'Bizeps', 'Trizeps', 'Unterarme', 'Bauch', 'Po', 'Oberschenkel', 'Waden', 'Hüfte', 'Ausdauer'];
const LIB = { f: 'all', m: '', q: '' }; // Filter, Muskel, Suchtext
const DISCLAIMER = 'Hinweis: HomeForm ersetzt keine ärztliche Beratung. Bei Schmerzen, Verletzungen oder Erkrankungen sprich vor dem Training mit einer Ärztin oder einem Arzt. Training auf eigene Gefahr.';

// ---------- Hilfen ----------
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app'), tabbar = $('#tabbar'), modal = $('#modal');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtDate = (iso) => new Date(iso + 'T12:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
const kg = num;
const scoreOf = (k, v) => { const t = TESTS[k].th; return v < t[0] ? 0 : v <= t[1] ? 1 : 2; };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function equipLabel(p) {
  const items = dbItems(p);
  const out = [items.length ? 'Kurzhanteln: ' + items.map(itemLabel).join(', ') : 'Keine Kurzhanteln'];
  if (p.bar) out.push('Klimmzugstange');
  if (p.bands) out.push('Widerstandsbänder');
  if (p.box) out.push('Kiste als Bank');
  return out.join(' · ');
}

// ---------- Material-Editor (Onboarding und Profil) ----------
// E = { db: { items }, bar, bands, box }
function equipBody(E) {
  const sel = (act, v, val, list) => `<select class="sel" data-chg="${act}" data-v="${v}">${list.map((x) => `<option value="${x}" ${x == val ? 'selected' : ''}>${kg(x)} kg</option>`).join('')}</select>`;
  const cnt = (v, n, act = 'cnt') => `<span class="mini"><button data-act="${act}" data-v="${v}:-1" aria-label="Weniger">−</button><b>${n}</b><button data-act="${act}" data-v="${v}:1" aria-label="Mehr">+</button></span>`;
  const del = (act, v) => `<button class="back sm" data-act="${act}" data-v="${v}" aria-label="Entfernen">✕</button>`;
  const range = (l) => (l.length ? `${kg(l[0])}–${kg(l[l.length - 1])} kg` : '–');
  const items = E.db.items.map((it, i) => {
    if (it.type === 'fixed') {
      return `<div class="dbitem">
        <div class="row spread"><b>Feste Hantel${it.count > 1 ? 'n' : ''}</b>${del('del', i)}</div>
        <div class="row spread"><span class="small muted">Gewicht pro Hantel</span>${sel('fkg', i, it.kg, DB_WEIGHTS)}</div>
        <div class="row spread"><span class="small muted">Anzahl</span>${cnt(i, it.count)}</div>
      </div>`;
    }
    const one = [...adjWeights(it, 1).keys()], pair = it.count >= 2 ? [...adjWeights(it, 2).keys()] : [];
    return `<div class="dbitem">
      <div class="row spread"><b>Verstellbare Hantel${it.count > 1 ? 'n' : ''}</b>${del('del', i)}</div>
      <div class="row spread"><span class="small muted">Anzahl Griffe</span>${cnt(i, it.count)}</div>
      <div class="row spread"><span class="small muted">Ein Griff wiegt</span>${sel('handle', i, it.handle, HANDLES)}</div>
      <p class="small muted" style="margin-top:4px">Deine Platten (Anzahl insgesamt)</p>
      ${it.plates.map((pl, k) => `<div class="row spread">${sel('pkg', `${i}:${k}`, pl.kg, PLATES)}${cnt(`${i}:${k}`, pl.count, 'pcnt')}${del('pdel', `${i}:${k}`)}</div>`).join('')}
      <button class="link" data-act="padd" data-v="${i}" style="color:var(--accent);text-align:left">+ Platte hinzufügen</button>
      <p class="small muted">Möglich: einzeln ${range(one)}${it.count >= 2 ? `, als Paar ${range(pair)}` : ''}. Im Workout bleibt sie auf einem Gewicht.</p>
    </div>`;
  }).join('');
  const yn = (key, label, hint) => `
    <div class="card stack"><div><h3>${label}</h3><p class="small muted">${hint}</p></div>
      <div class="seg"><button class="chip ${E[key] ? 'on' : ''}" data-act="yn" data-v="${key}:1">Ja</button><button class="chip ${!E[key] ? 'on' : ''}" data-act="yn" data-v="${key}:0">Nein</button></div>
    </div>`;
  return `
    <div class="card stack"><h3>Kurzhanteln</h3>
      ${items || '<p class="small muted">Noch keine. Füge alles hinzu, was du hast, z. B. 2 feste 3-kg-Hanteln, eine verstellbare und eine feste 5-kg-Hantel.</p>'}
      <div class="row"><button class="btn ghost" data-act="addFixed">+ Feste</button><button class="btn ghost" data-act="addAdj">+ Verstellbare</button></div>
    </div>
    ${yn('bar', 'Klimmzugstange', 'Z. B. im Türrahmen')}
    ${yn('bands', 'Widerstandsbänder', 'Gummibänder für Kraftübungen')}
    ${yn('box', 'Kiste als Bank', 'Stabile Kiste, Hocker oder Truhe (ca. 40 cm hoch), auf die du dich mit dem Rücken legen kannst. Dann kommen Bank-Übungen dazu.')}`;
}
function equipActions(E, redraw) {
  const it = (i) => E.db.items[+i];
  const nums = (v) => String(v).split(':').map(Number);
  return {
    addFixed: () => { E.db.items.push({ type: 'fixed', kg: 5, count: 2 }); redraw(); },
    addAdj: () => { E.db.items.push({ type: 'adj', count: 1, handle: 2, plates: [{ kg: 2.5, count: 4 }, { kg: 1.25, count: 4 }] }); redraw(); },
    del: (i) => { E.db.items.splice(+i, 1); redraw(); },
    cnt: (v) => { const [i, d] = nums(v); const x = it(i); x.count = Math.max(1, Math.min(x.type === 'adj' ? 4 : 6, x.count + d)); redraw(); },
    fkg: (i, val) => { it(i).kg = +val; redraw(); },
    handle: (i, val) => { it(i).handle = +val; redraw(); },
    pkg: (v, val) => { const [i, k] = nums(v); it(i).plates[k].kg = +val; redraw(); },
    pcnt: (v) => { const [i, k, d] = nums(v); const pl = it(i).plates[k]; pl.count = Math.max(1, Math.min(24, pl.count + d)); redraw(); },
    pdel: (v) => { const [i, k] = nums(v); it(i).plates.splice(k, 1); redraw(); },
    padd: (i) => { it(i).plates.push({ kg: 1.25, count: 4 }); redraw(); },
    yn: (v) => { const [k, b] = v.split(':'); E[k] = b === '1'; redraw(); },
  };
}

// ---------- Ton, Vibration, Bildschirm an ----------
const Sound = {
  ctx: null,
  init() {
    if (this.ctx) return;
    // iOS: "ambient" mischt sich mit Spotify statt die Musik zu stoppen
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {}
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    this.ctx = new C();
    // Kompressor + Nachverstärkung: so laut wie möglich, ohne zu verzerren
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -24; comp.knee.value = 6; comp.ratio.value = 12; comp.attack.value = 0.002; comp.release.value = 0.1;
    this.out = this.ctx.createGain();
    this.out.gain.value = 2.4;
    comp.connect(this.out).connect(this.ctx.destination);
    this.bus = comp;
  },
  // Lautstärke aus dem Profil: 0–100 %
  beep(f = 880, d = 0.14) {
    if (!S.settings.sound) return;
    this.init();
    const c = this.ctx;
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    const vol = (S.settings.volume ?? 100) / 100;
    if (vol <= 0) return;
    const t = c.currentTime, g = c.createGain();
    // Grundton + Obertöne (Rechteck leiser beigemischt) klingen durchdringender als ein reiner Sinus
    for (const [type, mul, lvl] of [['sine', 1, 1], ['square', 1, 0.35], ['sine', 2, 0.3]]) {
      const o = c.createOscillator(), og = c.createGain();
      o.type = type; o.frequency.value = f * mul; og.gain.value = lvl;
      o.connect(og).connect(g);
      o.start(t); o.stop(t + d + 0.03);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.setValueAtTime(vol, t + d * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    g.connect(this.bus);
  },
  tick() { this.beep(880, 0.14); Vib.buzz(60); },
  go() { this.beep(1175, 0.4); Vib.buzz(180); },
  side() { this.beep(988, 0.14); setTimeout(() => this.beep(988, 0.14), 190); Vib.buzz([90, 80, 90]); },
  done() { this.beep(1175, 0.2); setTimeout(() => this.beep(1568, 0.45), 220); Vib.buzz([200, 100, 200]); },
};
const Vib = { buzz(p) { if (S.settings.vibrate && navigator.vibrate) navigator.vibrate(p); } };
const Wake = {
  lock: null, want: false,
  async on() { this.want = true; try { if ('wakeLock' in navigator && !this.lock) { this.lock = await navigator.wakeLock.request('screen'); this.lock.addEventListener('release', () => (this.lock = null)); } } catch {} },
  off() { this.want = false; try { this.lock?.release(); } catch {} this.lock = null; },
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Wake.want) Wake.on(); });

// ---------- Rendern ----------
let ACT = {}, MACT = {}, timer = null;
const stopTimer = () => { clearInterval(timer); timer = null; };

function mountFigs(root) {
  root.querySelectorAll('[data-fig]').forEach((el) => {
    new Figure(el, byId(el.dataset.fig), { mirror: el.hasAttribute('data-mir') });
    if (el.hasAttribute('data-rot')) {
      enableRotate(el);
      el.addEventListener('yaw', () => document.querySelectorAll(`[data-bar="${el.id}"] button`).forEach((b) => b.classList.remove('on')));
    }
  });
}
function render(html, actions, opts = {}) {
  stopTimer();
  ACT = actions || {};
  app.innerHTML = html;
  tabbar.hidden = !opts.tab;
  tabbar.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === opts.tab));
  mountFigs(app);
  if (!opts.keepScroll) window.scrollTo(0, 0);
}
app.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]');
  if (t && !t.disabled && ACT[t.dataset.act]) ACT[t.dataset.act](t.dataset.v, t, e);
});
// Auswahlfelder (select) melden sich über data-chg
app.addEventListener('change', (e) => {
  const t = e.target.closest('[data-chg]');
  if (t && ACT[t.dataset.chg]) ACT[t.dataset.chg](t.dataset.v, t.value, e);
});
modal.addEventListener('click', (e) => {
  if (e.target === modal) return closeModal();
  const t = e.target.closest('[data-act]');
  if (t && MACT[t.dataset.act]) MACT[t.dataset.act](t.dataset.v, t, e);
});
tabbar.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (b) TABS[b.dataset.tab]();
});
// Blickwinkel-Knöpfe (überall)
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-yaw]');
  if (!b) return;
  const f = document.getElementById(b.dataset.for)?._fig;
  if (!f) return;
  const spin = b.dataset.yaw === 'spin';
  if (spin) f.setSpin(!f.spinning);
  else if (b.dataset.yaw === 'top') f.setTop(true);
  else f.setYaw(+b.dataset.yaw);
  b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b && (!spin || f.spinning)));
});
function openModal(html, actions) {
  MACT = actions || {};
  const still = !modal.hidden; // schon offen: ohne erneutes Hochfahren neu zeichnen
  modal.innerHTML = `<div class="sheet${still ? ' still' : ''}">${html}</div>`;
  modal.hidden = false;
  mountFigs(modal);
}
function closeModal() { modal.hidden = true; modal.innerHTML = ''; MACT = {}; }

let figN = 0;
const fig = (id, cls = 'lg') => `<div class="figbox ${cls}" data-fig="${id}"></div>`;
const ANGLES = [['0', 'Seite'], ['45', 'Schräg'], ['90', 'Vorne'], ['180', 'Andere Seite'], ['spin', '360°']];
const figRot = (id, cls = 'lg', mirror = false) => {
  const fid = 'fx' + ++figN;
  return `<div class="figbox ${cls}" id="${fid}" data-fig="${id}" data-rot${mirror ? ' data-mir' : ''}></div>
    <div class="anglebar" data-bar="${fid}">${(canTop(byId(id)) ? [...ANGLES.slice(0, 4), ['top', 'Oben'], ANGLES[4]] : ANGLES).map(([v, t]) => `<button data-yaw="${v}" data-for="${fid}">${t}</button>`).join('')}</div>`;
};
const footer = (label, ok = true, act = 'next') =>
  `<div class="footer"><div><button class="btn" data-act="${act}" ${ok ? '' : 'disabled'}>${label}</button></div></div>`;

// =====================================================================
// Onboarding
// =====================================================================
let D = null;
const OB = ['welcome', 'goal', 'days', 'blocked', 'minutes', 'equipment', 'issues', 'testIntro'];
const testKeys = () => ['pushup', 'squat', 'plank', ...(D.bar ? ['pullup'] : [])];

function startOnboarding() {
  D = { goal: null, days: 3, blocked: [], minutes: 30, db: { items: [] }, bar: false, bands: false, box: false, issues: [], tests: {}, retest: false };
  obGo(0);
}
function startRetest() {
  D = { ...JSON.parse(JSON.stringify(S.profile)), tests: {}, retest: true };
  testGo(0, 'intro');
}
// Welche angegebenen Beschwerden belastet dieser Test?
const testHurts = (k) => byId(TESTS[k].ex).stress.filter((s) => (D.issues || []).includes(s)).map((s) => ISSUES[s]);
function obGo(i) { D.i = i; OBS[OB[i]](); }

function obHead(pos) {
  const total = (D.retest ? 0 : OB.length) + testKeys().length + 1;
  const pct = Math.round((pos / total) * 100);
  return `<div class="obhead">
    ${pos > 0 || D.retest ? '<button class="back" data-act="back" aria-label="Zurück">‹</button>' : '<span style="width:40px"></span>'}
    <div class="progress"><i style="width:${pct}%"></i></div>
  </div>`;
}
const obBack = () => () => obGo(D.i - 1);
const obNext = () => () => (D.i + 1 < OB.length ? obGo(D.i + 1) : testGo(0, 'intro'));

const OBS = {
  welcome() {
    render(`
      <div class="stack-lg" style="padding-top:20px">
        <div><p class="accent" style="font-weight:800;letter-spacing:.08em">HOMEFORM</p>
        <h1 style="font-size:36px;margin-top:6px">Dein Training.<br>Zuhause.</h1></div>
        <div class="chips"><span class="tag acc">Kostenlos</span><span class="tag acc">Ohne Anmeldung</span><span class="tag acc">Auch offline</span></div>
        ${fig('jumpingJack')}
        <p class="muted">In wenigen Minuten zu deinem Plan: ein paar Fragen und ein kurzer Fitnesstest, damit die Workouts genau zu dir passen.</p>
        <p class="small muted">${DISCLAIMER}</p>
        <div class="card stack"><h3>Sprache</h3><div class="seg">${Object.entries(LANGS).map(([k, n]) => `<button class="chip ${LANG === k ? 'on' : ''}" data-act="lang" data-v="${k}">${n}</button>`).join('')}</div></div>
      </div>
      ${footer('Los geht’s')}`, { next: obNext(), lang: setLang });
  },

  goal() {
    const opts = Object.entries(GOALS).map(([k, g]) => `
      <button class="option ${D.goal === k ? 'on' : ''}" data-act="pick" data-v="${k}">
        <span class="ic">${g.ic}</span><span><div class="t">${g.t}</div><div class="d">${g.d}</div></span>
      </button>`).join('');
    render(`${obHead(1)}
      <div class="stack-lg"><h2>Was ist dein Ziel?</h2><div class="stack">${opts}</div></div>
      ${footer('Weiter', !!D.goal)}`,
    { back: obBack(), next: obNext(), pick: (v) => { D.goal = v; OBS.goal(); } }, { keepScroll: true });
  },

  days() {
    render(`${obHead(2)}
      <div class="stack-lg">
        <div class="stack"><h2>Wie oft willst du pro Woche trainieren?</h2>
        <p class="muted">Für Einsteiger sind 2–3 Tage ideal. Jede Muskelgruppe sollte mindestens 2× pro Woche drankommen.</p></div>
        <div class="stepper">
          <button data-act="dec" aria-label="Weniger">−</button>
          <div class="val">${D.days}</div>
          <button data-act="inc" aria-label="Mehr">+</button>
        </div>
        <p style="text-align:center" class="muted">Tage pro Woche</p>
        <div class="card stack"><p class="small muted">Dein Trainingsaufbau</p>
          <h3>${splitName(D.days)}</h3>
          <div class="splitlist">${splitFor(D.days).map((s) => `<span class="tag acc">${s}</span>`).join('')}</div>
        </div>
      </div>
      ${footer('Weiter')}`,
    {
      back: obBack(), next: obNext(),
      dec: () => { D.days = Math.max(2, D.days - 1); OBS.days(); },
      inc: () => { D.days = Math.min(6, D.days + 1); OBS.days(); },
    });
  },

  blocked() {
    const free = 7 - D.blocked.length;
    const chips = WEEKDAYS.map((d, i) => `<button class="chip ${D.blocked.includes(i) ? 'on' : ''}" data-act="tog" data-v="${i}">${d}</button>`).join('');
    let note = '';
    if (free < 1) note = '<div class="note">Mindestens ein Tag muss frei bleiben.</div>';
    else if (free < D.days) note = `<div class="note">Du hast nur ${free} freie ${free === 1 ? 'Tag' : 'Tage'}. HomeForm plant deshalb mit <b>${free}</b> statt ${D.days} Trainingstagen (${splitName(free)}).</div>`;
    render(`${obHead(3)}
      <div class="stack-lg">
        <div class="stack"><h2>An welchen Tagen kannst du grundsätzlich nicht?</h2>
        <p class="muted">Diese Tage werden nie verplant und kosten keine Joker. Spontane Ausnahmen wie Weihnachten kannst du später einzeln sperren.</p></div>
        <div class="chips">${chips}</div>
        ${note || '<p class="small muted">Keine Auswahl = du kannst an jedem Tag.</p>'}
      </div>
      ${footer('Weiter', free >= 1)}`,
    {
      back: obBack(), next: obNext(),
      tog: (v) => { v = +v; D.blocked = D.blocked.includes(v) ? D.blocked.filter((x) => x !== v) : [...D.blocked, v].sort(); OBS.blocked(); },
    }, { keepScroll: true });
  },

  minutes() {
    const m = MINUTES[D.minutes];
    render(`${obHead(4)}
      <div class="stack-lg">
        <div class="stack"><h2>Wie lange soll ein Workout dauern?</h2>
        <p class="muted">Aufwärmen und Dehnen sind schon mit drin.</p></div>
        ${minuteChips(D.minutes)}
        <div class="card">
          <div class="stat"><span>Aufwärmen</span><b>≈ ${m[0]} Min.</b></div>
          <div class="stat"><span>Workout</span><b>≈ ${m[1]} Min.</b></div>
          <div class="stat"><span>Dehnen</span><b>≈ ${m[2]} Min.</b></div>
        </div>
        ${D.minutes >= 45 ? '<p class="small muted">Falls du beim Test als Anfänger eingestuft wirst, bekommst du bei langen Workouts längere Pausen und mehr Dehnen.</p>' : ''}
      </div>
      ${footer('Weiter')}`,
    { back: obBack(), next: obNext(), pick: (v) => { D.minutes = +v; OBS.minutes(); } }, { keepScroll: true });
  },

  equipment() {
    render(`${obHead(5)}
      <div class="stack-lg">
        <div class="stack"><h2>Welche Geräte hast du zuhause?</h2><p class="muted">Ohne Geräte geht auch. Dann trainierst du mit dem eigenen Körpergewicht. Im Profil kannst du das jederzeit ändern.</p></div>
        ${equipBody(D)}
      </div>
      ${footer('Weiter')}`,
    { back: obBack(), next: obNext(), ...equipActions(D, () => OBS.equipment()) }, { keepScroll: true });
  },

  issues() {
    const none = D.issues.length === 0;
    render(`${obHead(6)}
      <div class="stack-lg">
        <div class="stack"><h2>Hast du Beschwerden?</h2>
        <p class="muted">Übungen, die diese Stellen stark belasten, lässt HomeForm weg. Im Workout kannst du außerdem jede Übung tauschen.</p></div>
        <div class="chips">
          <button class="chip ${none ? 'on' : ''}" data-act="none">Keine</button>
          ${Object.entries(ISSUES).map(([k, t]) => `<button class="chip ${D.issues.includes(k) ? 'on' : ''}" data-act="tog" data-v="${k}">${t}</button>`).join('')}
        </div>
        <div class="note plain">HomeForm ersetzt keinen Arzt. Bei Schmerzen, Verletzungen oder Vorerkrankungen sprich vor dem Training mit einem Arzt oder Physiotherapeuten.</div>
      </div>
      ${footer('Weiter')}`,
    {
      back: obBack(), next: obNext(),
      none: () => { D.issues = []; OBS.issues(); },
      tog: (v) => { D.issues = D.issues.includes(v) ? D.issues.filter((x) => x !== v) : [...D.issues, v]; OBS.issues(); },
    }, { keepScroll: true });
  },

  testIntro() {
    const list = testKeys().map((k, i) => `<div class="stat"><span>${i + 1}. ${TESTS[k].title}${testHurts(k).length ? ' <span class="accent" aria-hidden="true">⚠</span>' : ''}</span><span class="muted small">${TESTS[k].mode === 'timed' ? '60 Sek.' : TESTS[k].mode === 'hold' ? 'halten' : 'max.'}</span></div>`).join('');
    render(`${obHead(7)}
      <div class="stack-lg">
        <div class="stack"><h2>Kurzer Fitnesstest</h2>
        <p class="muted">Damit dein Plan weder zu leicht noch zu schwer ist. Dauert ca. 5 Minuten, zwischen den Tests kannst du dich ausruhen.</p></div>
        <div class="card">${list}</div>
        ${testKeys().some((k) => testHurts(k).length) ? '<div class="note">⚠ belastet eine Stelle, an der du Beschwerden hast. Diese Tests kannst du einzeln überspringen, sie zählen dann nicht für dein Level.</div>' : ''}
        <div class="note plain">Leg das Handy so hin, dass du es sehen kannst. Musik (z. B. Spotify) kann weiterlaufen. Die App piept nur kurz und vibriert.</div>
        <button class="btn ghost" data-act="sound">🔊 Ton testen</button>
        <button class="link muted" data-act="skiptest" style="align-self:center">Test überspringen, Level selbst wählen</button>
      </div>
      ${footer('Test starten')}`,
    { back: obBack(), next: () => testGo(0, 'intro'), sound: () => Sound.done(), skiptest: skipTest });
  },
};

// ---------- Test ----------
function testGo(idx, phase, preset) {
  const keys = testKeys();
  if (idx >= keys.length) return Object.keys(D.tests).length ? showResult() : skipTest(); // alle übersprungen: Level selbst wählen
  const k = keys[idx], T = TESTS[k];
  const pos = (D.retest ? 0 : OB.length) + idx;
  const head = `${obHead(pos)}<p class="small muted">Test ${idx + 1} von ${keys.length}</p>`;
  const back = () => (idx > 0 ? testGo(idx - 1, 'intro') : D.retest ? TABS.progress() : obGo(OB.length - 1));
  const hurts = testHurts(k);

  if (phase === 'intro') {
    Wake.off();
    render(`${head}
      <div class="stack-lg" style="margin-top:6px">
        <h2>${T.title}</h2>
        <div>${figRot(T.ex)}</div>
        <p class="muted">${T.how}</p>
        ${hurts.length ? `<div class="note stack" style="gap:8px"><b>Dieser Test belastet: ${hurts.join(', ')}</b><span class="small">Bei Schmerzen lieber auslassen. Er zählt dann nicht für dein Level.</span><button class="link" data-act="leave" style="color:var(--accent)">Diesen Test überspringen →</button></div>` : ''}
        <button class="link" data-act="skip">Kann ich nicht → 0 eintragen</button>
        <button class="link muted" data-act="skiptest">${D.retest ? 'Ganzen Test überspringen' : 'Test überspringen, Level selbst wählen'}</button>
      </div>
      ${footer('Starten')}`,
    {
      back,
      skiptest: skipTest,
      next: () => { Sound.init(); Wake.on(); testGo(idx, 'countdown'); },
      skip: () => testGo(idx, 'input', 0),
      leave: () => { delete D.tests[k]; testGo(idx + 1, 'intro'); },
    });
    return;
  }

  if (phase === 'countdown') {
    let n = 3;
    render(`${head}<h2>${T.title}</h2><div class="bigcount" id="cd">3</div><p class="muted" style="text-align:center">Mach dich bereit …</p>`,
      { back: () => testGo(idx, 'intro') });
    Sound.tick();
    timer = setInterval(() => {
      n--;
      if (n > 0) { $('#cd').textContent = n; Sound.tick(); }
      else { Sound.go(); testGo(idx, 'run'); }
    }, 1000);
    return;
  }

  if (phase === 'run') {
    const C = 2 * Math.PI * 100;
    const timed = T.mode === 'timed';
    const t0 = Date.now();
    render(`${head}
      <div class="stack-lg">
        <h2>${T.title}</h2>
        <div style="max-width:260px;margin:0 auto">${fig(T.ex, '')}</div>
        <div class="timer">
          <svg viewBox="0 0 220 220"><circle class="bg" cx="110" cy="110" r="100"/><circle class="fg" id="ring" cx="110" cy="110" r="100" stroke-dasharray="${C}" stroke-dashoffset="${timed ? 0 : C}"/></svg>
          <div class="num"><div><span id="tnum">${timed ? T.secs : '0:00'}</span><small>${timed ? 'Sekunden' : 'läuft'}</small></div></div>
        </div>
      </div>
      ${footer(timed ? 'Abbrechen' : 'Fertig')}`,
    {
      back: () => testGo(idx, 'intro'),
      next: () => {
        stopTimer();
        if (timed) testGo(idx, 'intro');
        else testGo(idx, 'input', T.mode === 'hold' ? Math.floor((Date.now() - t0) / 1000) : undefined);
      },
    });
    let lastBeep = null;
    timer = setInterval(() => {
      const el = (Date.now() - t0) / 1000;
      if (timed) {
        const left = Math.max(0, T.secs - el);
        const s = Math.ceil(left);
        $('#tnum').textContent = s;
        $('#ring').setAttribute('stroke-dashoffset', String(C * (1 - left / T.secs)));
        if (s <= 3 && s > 0 && s !== lastBeep) { lastBeep = s; Sound.tick(); }
        if (left <= 0) { Sound.done(); stopTimer(); testGo(idx, 'input'); }
      } else {
        $('#tnum').textContent = mmss(el);
        $('#ring').setAttribute('stroke-dashoffset', String(C * (1 - (el % 60) / 60)));
      }
    }, 100);
    return;
  }

  if (phase === 'input') {
    Wake.off();
    const val = preset ?? D.tests[k] ?? 0;
    const q = T.mode === 'hold' ? 'Wie viele Sekunden hast du gehalten?' : 'Wie viele hast du geschafft?';
    render(`${head}
      <div class="stack-lg" style="margin-top:6px">
        <div class="stack"><h2>${T.title}</h2><p class="muted">${q}</p></div>
        <div class="stepper">
          <button data-act="dec" aria-label="Weniger">−</button>
          <input id="val" type="number" inputmode="numeric" min="0" max="999" value="${val}">
          <button data-act="inc" aria-label="Mehr">+</button>
        </div>
        <p style="text-align:center" class="muted">${T.unit}</p>
        <button class="link" data-act="redo" style="display:block;margin:0 auto">↻ Test wiederholen</button>
      </div>
      ${footer(idx + 1 < keys.length ? 'Weiter zum nächsten Test' : 'Auswertung')}`,
    {
      back: () => testGo(idx, 'intro'),
      dec: () => { const i = $('#val'); i.value = Math.max(0, (+i.value || 0) - 1); },
      inc: () => { const i = $('#val'); i.value = Math.min(999, (+i.value || 0) + 1); },
      redo: () => testGo(idx, 'intro'),
      next: () => { D.tests[k] = Math.max(0, Math.round(+$('#val').value || 0)); testGo(idx + 1, 'intro'); },
    });
  }
}

function evaluate(tests) {
  const scores = Object.fromEntries(Object.entries(tests).map(([k, v]) => [k, scoreOf(k, v)]));
  const vals = Object.values(scores);
  const level = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  return { scores, level };
}

// Test überspringen. Wiederholung: Erinnerung kommt in 7 Tagen wieder. Ersteinrichtung: Level selbst wählen.
function skipTest() {
  Wake.off();
  if (D.retest) {
    S.profile.testSnooze = isoOf(new Date(Date.now() + 7 * 864e5));
    save();
    D = null;
    TABS.home();
    toast('Test übersprungen. Die Erinnerung kommt in 7 Tagen wieder.');
    return;
  }
  const hint = ['Wenige Liegestütze, wenig Sport bisher', 'Regelmäßig etwas Sport, ein paar Liegestütze am Stück', 'Trainierst schon länger, 25+ Liegestütze'];
  openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>Level selbst wählen</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      <p class="muted small">Ohne Test schätzt du dich selbst ein. Den Test kannst du später unter „Fortschritt“ jederzeit machen.</p>
      <div class="stack">${LEVELS.map((l, i) => `<button class="option" data-act="lvl" data-v="${i}"><span><span class="t">${l}</span><br><span class="small muted">${hint[i]}</span></span></button>`).join('')}</div>
    </div>`,
  { close: closeModal, lvl: (v) => { closeModal(); D.tests = {}; finish(+v); } });
}

function showResult() {
  Wake.off();
  const { scores, level } = evaluate(D.tests);
  const [w, r] = TAKT[level];
  const keys = testKeys();
  const prev = D.retest ? S.tests[S.tests.length - 1] : null;
  const rows = keys.map((k) => {
    if (D.tests[k] === undefined) return `<div class="stat"><span>${TESTS[k].title}</span><span class="muted">übersprungen</span></div>`;
    const before = prev && prev.results?.[k] !== undefined ? `<span class="small muted"> (vorher ${prev.results[k]})</span>` : '';
    return `<div class="stat"><span>${TESTS[k].title}</span><span><b>${D.tests[k]}</b> ${TESTS[k].unit}${before} · <span class="lvl lvl${scores[k]}">${LEVELS[scores[k]]}</span></span></div>`;
  }).join('');
  const eff = effDays(D);
  render(`${obHead((D.retest ? 0 : OB.length) + keys.length)}
    <div class="stack-lg">
      <div class="stack"><p class="muted">Dein Level</p><div class="hero">${LEVELS[level]}</div></div>
      <div class="card">${rows}</div>
      <div class="card stack">
        <div class="stat"><span>Takt im Workout</span><b>${w} s Übung / ${r} s Pause</b></div>
        <div class="stat"><span>Trainingstage</span><b>${eff} pro Woche</b></div>
        <div class="stat"><span>Aufbau</span><b>${splitName(eff)}</b></div>
        <div class="stat"><span>Dauer</span><b>${D.minutes} Min.</b></div>
      </div>
      <p class="small muted">Alle 4 Wochen wiederholst du den Test. Dann passt HomeForm dein Level an.</p>
    </div>
    ${footer(D.retest ? 'Ergebnis speichern' : 'Plan erstellen')}`,
  { back: () => testGo(keys.length - 1, 'intro'), next: () => finish(level) });
}

function finish(level) {
  const entry = { date: today(), results: { ...D.tests }, level };
  if (D.retest) {
    if (level !== S.profile.level) S.adapt.diff = 0; // neues Level ersetzt die Stufen-Anpassung
    S.profile.level = level;
    S.profile.lastTest = today();
  } else {
    const { goal, days, blocked, minutes, db, bar, bands, box, issues } = D;
    S.profile = { goal, days, blocked, minutes, db, bar, bands, box, issues, level, created: S.profile?.created || today(), lastTest: today(), excluded: S.profile?.excluded || [] };
    S.planIdx = 0;
    S.pull = null;
    S.adapt = DEFAULTS().adapt;
    accrueJokers(S);
  }
  S.current = null; // Plan mit neuem Level/Profil neu erstellen
  if (Object.keys(entry.results).length) S.tests.push(entry);
  clearRun();
  const won = award();
  save();
  const wasRetest = D.retest;
  D = null;
  // Wiederholungstest: gleich zeigen, wie sich die Werte entwickelt haben
  if (wasRetest) { showProgress(true); if (won.length) { confetti(); toast(`Neuer Erfolg: ${won.map((b) => b.t).join(', ')}`); } } else TABS.home();
}

// =====================================================================
// Plan & aktuelles Workout
// =====================================================================
// Dauer-Auswahl (Einrichtung, Profil, Start-Fenster)
const minuteChips = (sel, act = 'pick') => `<div class="seg six">${Object.keys(MINUTES).map((k) => `<button class="chip ${sel == k ? 'on' : ''}" data-act="${act}" data-v="${k}"><b style="font-size:20px">${k}</b><br><span class="small">Min.</span></button>`).join('')}</div>`;

// Aktuelles Workout. ov = andere Dauer nur für dieses Workout (gilt nur am gewählten Tag)
// Welches Workout heute dran ist. S.pull: ein späterer Tag wurde wegen starkem Muskelkater vorgezogen
//   { at: a, to: b } → heute kommt b statt a; danach geht es mit a weiter
//   { skip: b }      → b ist schon erledigt und wird übersprungen, wenn er an der Reihe wäre
const planIdxNow = () => (S.pull && S.pull.at === S.planIdx ? S.pull.to : S.planIdx);
function currentWorkout() {
  const c = S.current, idx = planIdxNow();
  if (!c || c.idx !== idx || c.v !== 8 || !!c.quiet !== quietNow() || (c.ov && c.ovDate !== today())) {
    S.current = buildWorkout(prof(), idx, S.adapt, S.seen);
    save();
  }
  return S.current;
}
function setWorkoutMinutes(m) {
  const p = prof();
  const idx = planIdxNow();
  const old = S.current && S.current.idx === idx ? S.current : null;
  if (m === p.minutes) S.current = buildWorkout(p, idx, S.adapt, S.seen);
  else S.current = { ...buildWorkout({ ...p, minutes: m }, idx, S.adapt, S.seen), ov: m, ovDate: today() };
  if (old) keepSwaps(old, S.current);
  save();
}
// Getauschte oder rausgestrichene Übungen in das neu geplante Workout (andere Dauer) übernehmen
function keepSwaps(old, w) {
  for (const [orig, nid] of Object.entries(old.repl || {})) {
    const i = w.main.indexOf(orig);
    if (i < 0 || w.main.includes(nid) || (w.quiet && noisy(byId(nid)))) continue;
    w.main = w.main.map((x, k) => (k === i ? nid : x));
    (w.repl ||= {})[orig] = nid;
    if (old.swaps && old.swaps[nid]) (w.swaps ||= {})[nid] = old.swaps[nid];
  }
  Object.assign(w, allocate(S.profile, w.main, S.adapt));
}
// „Heute leise“ an/aus: Workout mit gleicher Dauer neu planen
function toggleQuiet() {
  const m = workoutMinutes(currentWorkout());
  S.quietDate = S.quietDate === today() ? null : today();
  setWorkoutMinutes(m);
}
const quietRow = () => (S.profile.quiet ? '<p class="small muted">🤫 Leises Training ist im Profil eingeschaltet: keine Sprünge.</p>'
  : `<div class="toggle"><span>🤫 Heute leise, ohne Sprünge</span><button class="switch ${quietNow() ? 'on' : ''}" data-act="quiet" aria-label="Heute leise, ohne Sprünge"></button></div>`);
const workoutMinutes = (w) => w.ov || S.profile.minutes;

// Start: fragt nach der Dauer (abschaltbar). Andere Dauer → angepasste Vorschau, dann Start.
function startFlow(soreDone = false) {
  const w = currentWorkout();
  if (!soreDone && S.settings.askSore) return showSoreAsk();
  if (w.ov || !S.settings.askTime) startWorkout();
  else showTimeAsk(true);
}

// ---------- Muskelkater vor dem Start ----------
// Bereiche → Muskelgruppen (MUSCLE_GROUP). „Ganzkörper“ belastet Beine, Brust und Schultern.
const SORE = {
  legs: { t: 'Beine', g: ['Oberschenkel', 'Waden', 'Hüfte'] }, glutes: { t: 'Po', g: ['Po'] },
  chest: { t: 'Brust', g: ['Brust'] }, back: { t: 'Rücken', g: ['Rücken'] },
  arms: { t: 'Arme', g: ['Bizeps', 'Trizeps', 'Unterarme'] }, shoulders: { t: 'Schultern', g: ['Schultern'] }, core: { t: 'Bauch', g: ['Bauch'] },
};
// Belastet die Übung einen der Bereiche stark? (Haupt- oder zweiter Muskel)
function soreHits(id, groups) {
  return byId(id).muscles.slice(0, 2).some((m) => (m === 'Ganzkörper' ? ['Oberschenkel', 'Brust', 'Schultern'] : [MUSCLE_GROUP[m]]).some((g) => groups.includes(g)));
}
const soreShare = (w, groups) => w.main.filter((id) => soreHits(id, groups)).length / Math.max(1, w.main.length);

function showSoreAsk() {
  const sel = new Set();
  let level = null;
  const draw = () => openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>Muskelkater?</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      <p class="muted small">Tipp an, wo du Muskelkater hast. Bei leichtem Muskelkater trainierst du normal, bei starkem passt HomeForm das Workout an.</p>
      <div class="chips">${Object.entries(SORE).map(([k, a]) => `<button class="chip ${sel.has(k) ? 'on' : ''}" data-act="area" data-v="${k}">${a.t}</button>`).join('')}</div>
      ${sel.size ? `<div class="stack"><p class="small"><b>Wie stark?</b></p><div class="seg">
        <button class="chip ${level === 'light' ? 'on' : ''}" data-act="lvl" data-v="light">Leicht<br><span class="small muted">zieht etwas</span></button>
        <button class="chip ${level === 'strong' ? 'on' : ''}" data-act="lvl" data-v="strong">Stark<br><span class="small muted">tut bei Bewegung weh</span></button></div></div>` : ''}
      <button class="btn" data-act="go" ${sel.size && !level ? 'disabled' : ''}>${sel.size ? 'Weiter' : 'Kein Muskelkater, los geht’s'}</button>
      <p class="small muted">Diese Frage kannst du im Profil ausschalten.</p>
    </div>`,
  {
    close: closeModal,
    area: (k) => { if (sel.has(k)) sel.delete(k); else sel.add(k); if (!sel.size) level = null; draw(); },
    lvl: (v) => { level = v; draw(); },
    go: () => {
      closeModal();
      if (!sel.size) return startFlow(true);
      const groups = [...sel].flatMap((k) => SORE[k].g);
      const names = [...sel].map((k) => SORE[k].t).join(', ');
      if (level === 'light') { toast('Locker anfangen, das Aufwärmen hilft gegen Muskelkater.'); return startFlow(true); }
      const w = currentWorkout();
      if (soreShare(w, groups) >= 0.5) return showSoreFocus(groups, names);
      const n = soreSwap(w, groups, false);
      toast(n ? `Muskelkater (${names}): ${n} ${n === 1 ? 'Übung' : 'Übungen'} getauscht.` : 'Keine Übung belastet diese Stelle stark.');
      startFlow(true);
    },
  });
  draw();
}

// Betroffene Übungen nur für heute tauschen. easier: leichtere Variante derselben Übung bevorzugen.
function soreSwap(w, groups, easier) {
  let n = 0;
  for (const id of [...w.main]) {
    if (!soreHits(id, groups)) continue;
    const e = byId(id);
    let nid = null;
    if (easier) {
      if (e.easier && !w.main.includes(e.easier)) nid = e.easier;
      else nid = rankedAlternatives(prof(), w, id).find((a) => a.level < e.level)?.id || null;
    } else {
      // Platz der schwereren Übung: erst andere schwere, sonst eine normale Übung (dann mit normaler Zeit)
      nid = rankedAlternatives(prof(), w, id).find((a) => !soreHits(a.id, groups))?.id
        || rankedAlternatives(prof(), { ...w, hard: null }, id).find((a) => !soreHits(a.id, groups))?.id || null;
    }
    if (nid) { replaceEx(w, id, nid); n++; }
  }
  save();
  return n;
}

// Starker Muskelkater genau dort, wo heute der Schwerpunkt liegt (z. B. Beine am Beintag)
function showSoreFocus(groups, names) {
  const w = currentWorkout();
  const a = S.planIdx;
  // Vorziehen: der nächste Tag der Woche, der die Stelle schont (nur wenn gerade nichts vorgezogen ist)
  let next = null;
  const len = splitFor(effDays(S.profile)).length;
  for (let k = 1; !S.pull && k < len; k++) {
    const c = buildWorkout(prof(), a + k, S.adapt, S.seen);
    if (soreShare(c, groups) < 0.5) { next = c; break; }
  }
  const canPull = !!next;
  openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>Heute ist ${w.name} dran</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      <p class="muted small">Bei starkem Muskelkater (${names}) solltest du diese Muskeln heute nicht voll belasten. Was möchtest du tun?</p>
      ${canPull ? `<button class="option" data-act="pull"><span><span class="t">Erst ${next.name} machen</span><br><span class="small muted">${w.name} kommt danach dran, der Plan bleibt vollständig.</span></span></button>` : ''}
      <button class="option" data-act="easy"><span><span class="t">Heute leichter</span><br><span class="small muted">Leichtere Varianten für die betroffenen Übungen.</span></span></button>
      <button class="option" data-act="normal"><span><span class="t">Trotzdem normal trainieren</span><br><span class="small muted">Wenn es beim Aufwärmen besser wird.</span></span></button>
    </div>`,
  {
    close: closeModal,
    pull: () => { closeModal(); S.pull = { at: a, to: next.idx }; S.current = null; save(); const nw = currentWorkout(); soreSwap(nw, groups, false); toast(`Heute ${nw.name}, ${w.name} kommt beim nächsten Mal.`); startFlow(true); },
    easy: () => { closeModal(); const n = soreSwap(w, groups, true); toast(n ? `${n} ${n === 1 ? 'Übung' : 'Übungen'} leichter gemacht.` : 'Keine leichtere Variante gefunden, trainier locker.'); startFlow(true); },
    normal: () => { closeModal(); startFlow(true); },
  });
}
function showTimeAsk(starting = false) {
  const std = S.profile.minutes;
  const cur = workoutMinutes(currentWorkout());
  let sel = cur;
  const draw = () => openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>Wie viel Zeit hast du?</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      <p class="muted small">Gilt nur für dieses Workout. Deine übliche Dauer sind ${std} Min.${starting ? ' Ausschalten kannst du diese Frage im Profil.' : ''}</p>
      ${minuteChips(sel)}
      ${quietRow()}
      <button class="btn" data-act="ok">${sel === cur && starting ? `Los mit ${sel} Min.` : sel === cur ? 'Übernehmen' : `${sel} Min. ansehen`}</button>
    </div>`,
  {
    close: closeModal,
    pick: (v) => { sel = +v; draw(); },
    quiet: () => { toggleQuiet(); draw(); },
    ok: () => {
      closeModal();
      if (sel === cur) { if (starting) startWorkout(); else showPreview(); return; }
      setWorkoutMinutes(sel);
      showPreview();
    },
  });
  draw();
}
const otherTime = '<button class="link small" data-act="time" style="color:var(--accent);display:block;margin:10px auto 0">Andere Dauer wählen</button>';
// Karte „Heute trainiert + Material“ (Startseite und Vorschau)
function materialCard(w) {
  const mat = materials(S.profile, w);
  return `<div class="card stack">
    <div><p class="small muted">Das trainierst du heute</p><p><b>${trainedMuscles(w).join(' · ')}</b></p></div>
    <div><p class="small muted" style="margin-bottom:4px">Material</p>${mat.length ? `<ul class="tips small">${mat.map((x) => `<li>${x}</li>`).join('')}</ul>` : '<p class="small">Kein Material nötig, nur etwas Platz</p>'}</div>
  </div>`;
}

function group(list) {
  const out = [];
  for (const x of list) {
    const last = out[out.length - 1];
    if (last && last.id === x.id) last.secs += x.secs;
    else out.push({ ...x });
  }
  // gleiche Übungen zusammenfassen
  const m = new Map();
  for (const x of out) m.set(x.id, (m.get(x.id) || 0) + x.secs);
  return [...m].map(([id, secs]) => ({ id, secs }));
}

// Abzeichen für die schwerere (kürzere) Übung
const hardTag = (w) => `<span class="tag hard">Schwer · ${w.hard.secs} s</span>`;
function exRow(id, sub, actions = '') {
  const e = byId(id);
  return `<div class="exrow">
    <button class="exrow-main" data-act="info" data-v="${id}">
      ${fig(id, 'mini')}
      <span><span class="t">${e.name}</span><span class="d">${sub}</span></span>
    </button>${actions}</div>`;
}

function showPreview(keep = false) {
  const w = currentWorkout();
  const mins = Math.round(totalSecs(w) / 60);
  const warm = group(w.warmup).map((x) => exRow(x.id, `${x.secs} s`)).join('');
  const row = (id) => {
    const e = byId(id);
    return exRow(id, [hardId(w) === id ? hardTag(w) : '', e.muscles.slice(0, 2).join(', '), dbText(w, id), e.sides ? 'Seiten im Wechsel' : ''].filter(Boolean).join(' · '),
      `<button class="swapbtn" data-act="swap" data-v="${id}" aria-label="${e.name} tauschen">⇄</button><button class="swapbtn" data-act="strike" data-v="${id}" aria-label="${e.name} rausstreichen">✕</button>`);
  };
  const rows = (idx) => idx.map((mi) => row(w.main[mi])).join('');
  const part = (t) => `<p class="blockhead" style="color:var(--text);font-size:14px">${t}</p>`;
  const HALF = '<div class="note small">⏸ <b>Halbzeit:</b> 1 Minute Pause</div>';
  const setHead = (b, i) => `<p class="blockhead">Block ${i} · ${b.works.length === 1 ? '1 Satz' : `${b.works.length} Sätze · ${b.setRest} s Satzpause`}</p>`;
  let main = '', sub = '';
  if (w.format === 'circuit') {
    main = rows(w.blocks[0].idx) + (w.half ? `<p class="small muted">Halbzeit nach Runde ${w.half.set + 1}: 1 Minute Pause.</p>` : '');
    sub = w.blocks[0].works.length > 1 ? `${w.blocks[0].works.length} Runden, ${w.blocks[0].setRest} s Pause dazwischen` : '';
  } else if (w.format === 'split') {
    const G = w.blocks.length / 2;
    main = part('Erste Hälfte') + w.blocks.slice(0, G).map((b, i) => setHead(b, i + 1) + rows(b.idx)).join('')
      + HALF + part('Zweite Hälfte') + `<p class="small muted">Alle ${G > 1 ? G + ' Blöcke' : 'Übungen'} noch einmal in gleicher Reihenfolge, je ${w.blocks[0].works.length} ${w.blocks[0].works.length === 1 ? 'Satz' : 'Sätze'}.</p>`;
    sub = `${w.blockRest} s Pause zwischen den Blöcken`;
  } else if (w.format === 'many') {
    main = w.blocks.map((b, i) => (w.half && i === w.half.block + 1 ? HALF : '') + setHead(b, i + 1) + rows(b.idx)).join('');
    sub = `${w.blockRest} s Pause zwischen den Blöcken`;
  } else if (w.format === 'mirror') {
    const P = w.blocks[0].works.length;
    main = part(`Hinweg${P > 1 ? ' (2×)' : ''}`) + rows(w.blocks[0].idx) + HALF + part(`Rückweg${P > 1 ? ' (2×)' : ''}`)
      + `<p class="small muted">Dieselben Übungen rückwärts: ${w.blocks[1].idx.map((mi) => byId(w.main[mi]).name).join(' → ')}</p>`;
    sub = `${w.rest} s Pause zwischen den Übungen`;
  } else {
    main = w.blocks.map((b, bi) => (bi === 1 ? HALF : '') + `<p class="blockhead">${w.blocks.length > 1 ? `Pyramide ${bi + 1} · ` : ''}${b.works.join(' → ')} s</p>` + rows(b.idx)).join('')
      + (w.blocks.length === 1 ? `<p class="small muted">Halbzeit nach der Stufe mit ${w.blocks[0].works[w.half.set]} s: 1 Minute Pause.</p>` : '');
    sub = `${w.blocks[0].setRest} s Pause zwischen den Stufen`;
  }
  const cool = group(w.cooldown).map((x) => exRow(x.id, `${x.secs} s${byId(x.id).sides ? ' · beide Seiten' : ''}`)).join('');
  render(`
    <div class="obhead"><button class="back" data-act="back" aria-label="Zurück">‹</button><span class="muted small">Workout ${w.idx + 1}</span></div>
    <div class="stack-lg">
      <div class="stack"><h1>${w.name}</h1><p class="muted">${FOCUS_LABEL[w.focus]}</p></div>
      ${w.ov ? `<div class="note small">Heute <b>${w.ov} Min.</b> statt deiner üblichen ${S.profile.minutes} Min. Ab dem nächsten Workout gilt wieder deine übliche Dauer. <button class="link" data-act="time" style="color:var(--accent)">Ändern</button></div>` : ''}
      ${materialCard(w)}
      <div class="card row spread small">
        <span><b>${mins}</b> Min.</span><span><b>${w.main.length}</b> Übungen</span><span><b>${FORMAT_LABEL[w.format]}</b> Format</span><span><b>${w.format === 'pyramid' ? '20–' + Math.max(...w.blocks[0].works) : w.work}/${w.rest}</b> s</span>
      </div>
      <div class="note small"><b>${describe(w)}.</b> ${FORMAT_INFO[w.format]}${w.half ? ' Zur Halbzeit gibt es 1 Minute Pause.' : ''}</div>
      ${quietRow()}
      <section class="stack"><h3>Aufwärmen <span class="muted small">≈ ${Math.round(w.warmup.reduce((a, x) => a + x.secs, 0) / 60)} Min.</span></h3>${warm}</section>
      <section class="stack"><h3>Workout <span class="muted small">${sub}</span></h3>${main}
        <p class="small muted">Mit ⇄ kommt sofort eine ähnliche Übung, nochmal tippen bringt die nächste.</p></section>
      <section class="stack"><h3>Dehnen <span class="muted small">≈ ${Math.round(w.cooldown.reduce((a, x) => a + x.secs, 0) / 60)} Min.</span></h3>${cool}</section>
    </div>
    <div class="footer"><div><button class="btn" data-act="next">Workout starten</button>${otherTime}</div></div>`,
  {
    back: () => TABS.home(),
    next: () => startFlow(),
    time: () => showTimeAsk(false),
    quiet: () => { toggleQuiet(); showPreview(true); },
    info: (id) => showExercise(id),
    swap: (id) => { if (swapNext(id)) showPreview(true); },
    strike: (id) => showStrike(id),
  }, { keepScroll: keep });
}

// Übung tauschen und Hanteln neu zuteilen. Läuft das Workout schon, bleibt die verstellbare Hantel auf ihrem Gewicht.
function replaceEx(w, id, nid) {
  const i = w.main.indexOf(id);
  if (i >= 0) w.main = w.main.map((x, k) => (k === i ? nid : x));
  // Merken, was ersetzt wurde (Original → jetzt), damit es eine andere Dauer übersteht
  w.repl ||= {};
  const orig = Object.keys(w.repl).find((k) => w.repl[k] === id) || id;
  if (orig === nid) delete w.repl[orig]; else w.repl[orig] = nid;
  Object.assign(w, allocate(S.profile, w.main, S.adapt, PL ? w.adjSet : null));
}

// Übung rausstreichen: nur heute oder dauerhaft, Ersatz wird automatisch gewählt
function showStrike(id) {
  const w = currentWorkout();
  const e = byId(id);
  const alt = bestAlternative(prof(), w, id);
  openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>${e.name} rausstreichen</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      ${alt ? `<div class="stack"><p class="muted small">Stattdessen kommt eine ähnliche Übung:</p>
        <div class="exrow"><div class="exrow-main">${fig(alt.id, 'mini')}<span><span class="t">${alt.name}</span><span class="d">${alt.muscles.slice(0, 2).join(', ')}</span></span></div></div></div>
        <button class="btn" data-act="today">Nur heute ersetzen</button>
        <button class="btn ghost" data-act="never">Nie mehr vorschlagen</button>
        <p class="small muted">„Nie mehr vorschlagen“ kannst du im Profil unter „Ausgeschlossene Übungen“ rückgängig machen.</p>`
      : '<p class="muted">Mit deinen Geräten gibt es gerade keine passende Ersatzübung.</p>'}
    </div>`,
  {
    close: closeModal,
    today: () => { replaceEx(w, id, alt.id); save(); closeModal(); showPreview(); },
    never: () => {
      S.profile.excluded = [...new Set([...(S.profile.excluded || []), id])];
      replaceEx(w, id, alt.id);
      save(); closeModal(); showPreview();
    },
  });
}

// Tauschen per Tipp: ähnlichste Übung kommt sofort, jeder weitere Tipp bringt die nächste Alternative.
// Nach der letzten Alternative kommt wieder die ursprüngliche Übung.
function swapNext(id) {
  const w = PL ? PL.w : currentWorkout();
  w.swaps = w.swaps || {};
  const st = w.swaps[id] || { orig: id, list: rankedAlternatives(prof(), w, id).map((e) => e.id), pos: -1 };
  const cycle = [...st.list, st.orig];
  let nid = null;
  for (let k = 1; k <= cycle.length; k++) {
    const c = cycle[(st.pos + k) % cycle.length];
    // Nie eine Übung, die schon im Workout steht (auch nicht die ursprüngliche), sonst stünde sie doppelt drin
    if (c === id || w.main.includes(c)) continue;
    nid = c; st.pos = (st.pos + k) % cycle.length; break;
  }
  if (!nid) { toast('Mit deinen Geräten gibt es gerade keine Alternative.'); return null; }
  delete w.swaps[id];
  w.swaps[nid] = st;
  replaceEx(w, id, nid);
  save();
  toast(`Getauscht: ${byId(nid).name}`);
  return nid;
}
function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.toggle('up', !!PL);
  t.classList.add('show');
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.classList.remove('show'), 1800);
}

// =====================================================================
// Workout-Player
// =====================================================================
let PL = null;

// Laufendes Workout sichern: Wird die App geschlossen, kann man bis zu 2 Stunden später weitermachen
const RUN = 'homeform.run', RUN_MAX = 2 * 36e5;
function saveRun() {
  if (!PL) return;
  try { localStorage.setItem(RUN, JSON.stringify({ w: PL.w, steps: PL.steps, i: PL.i, left: PL.left, active: PL.active, did: PL.did, ts: Date.now() })); } catch {}
}
const clearRun = () => localStorage.removeItem(RUN);
function openRun() {
  try {
    const r = JSON.parse(localStorage.getItem(RUN));
    if (!r) return null;
    const age = Date.now() - r.ts;
    const ok = S.profile && age >= 0 && age < RUN_MAX && r.w.main.every((x) => byId(x)) && r.steps.length && r.steps.every((s) => s.kind !== 'work' || byId(s.id));
    if (!ok) { clearRun(); return null; }
    const sum = (l) => l.reduce((a, s) => a + s.secs, 0);
    const all = sum(r.steps), rest = r.steps[r.i] ? sum(r.steps.slice(r.i)) - r.steps[r.i].secs + r.left : 0;
    return { ...r, pct: Math.min(100, Math.floor((1 - rest / all) * 100)), min: Math.max(0, Math.ceil(rest / 60)) };
  } catch { clearRun(); return null; }
}
function resumeRun() {
  const r = openRun();
  if (!r) return TABS.home();
  // Dasselbe Objekt wie im Plan, damit ein Tausch auch dort gespeichert wird
  if (!r.w.custom && r.w.idx === planIdxNow()) S.current = r.w;
  PL = { w: r.w, steps: r.steps, i: r.i, left: r.left, paused: true, active: r.active || 0, did: r.did || {} };
  Sound.init();
  Wake.on();
  if (!PL.steps[PL.i]) return workoutDone();
  renderPlayer(); // startet pausiert, damit man sich in Ruhe bereit machen kann
  startTick();
}
const runText = (r) => `${r.w.name} · ${r.pct} % geschafft · noch ${r.min} Min.`;
const runCard = (r) => (r ? `<div class="note stack" style="gap:8px"><b>Training fortsetzen?</b><span class="small">${runText(r)}</span>
  <span class="row" style="gap:18px"><button class="link" data-act="resume" style="color:var(--accent)">Fortsetzen →</button><button class="link muted" data-act="drop">Verwerfen</button></span></div>` : '');
function askResume() {
  const r = openRun();
  if (!r) return;
  openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>Training fortsetzen?</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      <p class="muted">${runText(r)}</p>
      <div class="progress"><i style="width:${r.pct}%"></i></div>
      <div class="stack"><button class="btn" data-act="go">Fortsetzen</button><button class="btn ghost" data-act="again">Neu starten</button></div>
    </div>`,
  {
    close: closeModal,
    go: () => { closeModal(); resumeRun(); },
    again: () => {
      closeModal(); clearRun(); TABS.home();
      const c = r.w.custom && S.custom.find((x) => x.id === r.w.custom);
      if (c) startCustom(c); else startFlow();
    },
  });
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveRun(); });
window.addEventListener('pagehide', saveRun);

// Als gemacht zählt eine Übung erst, wenn mindestens die Hälfte der Zeit gelaufen ist ('~' = Aufwärmen/Dehnen)
function markDone(st, left = 0) {
  if (st && st.kind === 'work' && left <= st.secs / 2) PL.did[(st.phase === 'main' ? '' : '~') + st.id] = 1;
}

function startWorkout(w = currentWorkout()) {
  PL = { w, steps: timeline(w), i: 0, left: 0, paused: false, active: 0, did: {} };
  Sound.init();
  Wake.on();
  playerStep(0);
}

function playerStep(i) {
  PL.i = i;
  const st = PL.steps[i];
  PL.left = st ? st.secs : 0;
  saveRun();
  if (!st) return workoutDone();
  renderPlayer();
  if (st.kind === 'work') Sound.go();
  startTick();
}

// Übung mit beiden Seiten in einem Satz (st.side 'RL'): 0 = rechte Seite, 1 = Wechselpause, 2 = linke Seite
const sideHalf = (st) => (st.secs - st.sw) / 2;
const sidePhase = (st, left) => (st.side !== 'RL' ? 0 : left > sideHalf(st) + st.sw ? 0 : left > sideHalf(st) ? 1 : 2);
const sideNow = (st, left) => (st.side === 'RL' ? (sidePhase(st, left) ? 'L' : 'R') : st.side);
const SIDE_NAME = { R: 'Rechte Seite', L: 'Linke Seite' };
const sideTag = (side) => (side === 'L' ? `<i>←</i><span>${SIDE_NAME.L}</span>` : `<span>${SIDE_NAME.R}</span><i>→</i>`);
// Zeigt die Animation die andere Seite als die, die dran ist?
const isMirrored = (id, side) => !!side && side !== byId(id).shows;

const stepTip = (e) => (e.griff && PL.i % 2 === 0 ? 'Griff: ' + e.griff : e.tips[PL.i % e.tips.length]);

// Seitenwechsel innerhalb eines Satzes: Abzeichen, Figur und Hinweis umstellen, ohne den Player neu aufzubauen
function tickSide(st) {
  const sp = sidePhase(st, PL.left);
  if (sp !== PL.sp) {
    PL.sp = sp;
    if (sp === 1) Sound.side(); else if (sp === 2) Sound.go();
    const tag = $('#sidetag'), side = sideNow(st, PL.left);
    if (tag) tag.innerHTML = sideTag(side);
    $('.pfig .figbox')?._fig?.setMirror(isMirrored(st.id, side));
    $('.pfig .anglebar button.on')?.classList.remove('on');
    const b = $('#swb'), note = $('#sidenote');
    if (b) b.hidden = sp !== 1;
    if (note) note.textContent = stepTip(byId(st.id));
    PL.swn = null;
  }
  if (sp === 1) {
    const n = Math.ceil(PL.left - sideHalf(st));
    if (n !== PL.swn) {
      PL.swn = n;
      const el = $('#swn');
      if (el) el.textContent = n;
      if (n <= 3 && n > 0) Sound.tick();
    }
  }
}

function startTick() {
  stopTimer();
  let last = Date.now();
  let lastSec = Math.ceil(PL.left);
  const C = 2 * Math.PI * 100;
  timer = setInterval(() => {
    const now = Date.now();
    const dt = Math.max(0, (now - last) / 1000); // Uhr zurückgestellt (z. B. Zeitumstellung): keine negative Zeit
    last = now;
    if (PL.paused) return;
    const st = PL.steps[PL.i];
    PL.left -= dt;
    PL.active += dt; // reine Trainingszeit, ohne Pause-Knopf
    if (now - (PL.saved || 0) > 5000) { PL.saved = now; saveRun(); }
    const s = Math.max(0, Math.ceil(PL.left));
    const num = $('#tnum');
    if (num) num.textContent = s;
    $('#ring')?.setAttribute('stroke-dashoffset', String(C * (1 - Math.max(0, PL.left) / st.secs)));
    const pct = mainPct();
    $('#pbar')?.style.setProperty('width', `${pct}%`);
    const pt = $('#ppct');
    if (pt) pt.textContent = `${Math.floor(pct)} %`;
    if (s !== lastSec) { lastSec = s; if (s <= 3 && s > 0) Sound.tick(); }
    if (st.side === 'RL' && PL.left > 0) tickSide(st);
    if (PL.left <= 0) {
      // War die App im Hintergrund (z. B. Musik-App), kann mehr Zeit vergangen sein als der Schritt hatte:
      // ganze verpasste Schritte überspringen und den Rest vom nächsten abziehen.
      let over = -PL.left, i = PL.i + 1;
      markDone(st);
      while (PL.steps[i] && over >= PL.steps[i].secs) { markDone(PL.steps[i]); over -= PL.steps[i].secs; i++; }
      playerStep(i);
      if (PL && PL.steps[i] && over > 0.2) { PL.left -= over; renderPlayer(); startTick(); }
    }
  }, 100);
}

// Fortschritt nur im Hauptteil: Aufwärmen 0 %, Dehnen 100 %
function mainPct() {
  const st = PL.steps[PL.i];
  if (!st || st.phase === 'cooldown') return 100;
  if (st.phase === 'warmup') return 0;
  let done = 0, total = 0;
  PL.steps.forEach((s, k) => {
    if (s.phase !== 'main' || s.intro) return;
    total += s.secs;
    if (k < PL.i) done += s.secs;
  });
  if (!st.intro) done += st.secs - Math.max(0, PL.left);
  return total ? Math.min(100, (done / total) * 100) : 0;
}

function phaseLabel(st, w) {
  if (st.phase === 'warmup') return 'Aufwärmen';
  if (st.phase === 'cooldown') return st.kind === 'rest' ? st.label : 'Dehnen';
  if (st.kind === 'work') return stepLabel(w, st);
  return st.label || 'Pause';
}

function renderPlayer() {
  const { w } = PL;
  const st = PL.steps[PL.i];
  const work = st.kind === 'work';
  const id = work ? st.id : st.next;
  const e = byId(id);
  const C = 2 * Math.PI * 100;
  const tip = stepTip(e);
  const canSwap = st.phase === 'main' && (work || st.next);
  // Seite: in der Pause schon die der nächsten Übung zeigen
  const sst = work ? st : PL.steps[PL.i + 1] || st;
  const side = work ? sideNow(st, PL.left) : sst.side === 'RL' ? 'R' : sst.side;
  PL.sp = work ? sidePhase(st, PL.left) : 0;
  PL.swn = null;
  const note = PL.sp ? tip : sst.side === 'RL' ? (work ? 'Zur Hälfte gibt es 5 s Pause zum Seitenwechsel.' : 'Erst rechts, dann links, mit 5 s zum Wechseln.')
    : sst.side === 'R' ? 'Nur rechts, links kommt beim nächsten Mal.' : tip;
  render(`
    <div class="player ${work ? 'is-work' : 'is-rest'}">
      <div class="obhead">
        <button class="back" data-act="close" aria-label="Workout beenden">✕</button>
        ${st.phase === 'warmup' || st.intro ? '<span style="flex:1"></span>' : `<div class="progress"><i id="pbar" style="width:${mainPct()}%"></i></div>
        <span id="ppct" class="pct">${Math.floor(mainPct())} %</span>`}
      </div>
      <p class="phase">${phaseLabel(st, w)}</p>
      <div class="pfig">${figRot(id, 'lg', isMirrored(id, side))}
        ${work && st.side === 'RL' ? `<div class="swb" id="swb" ${PL.sp === 1 ? '' : 'hidden'}><b>Seite wechseln!</b><span id="swn">${st.sw}</span></div>` : ''}</div>
      <div class="stack" style="margin-top:14px">
        <div class="row spread">
          <h2>${work ? '' : '<span class="muted small" style="display:block;font-weight:600">Als Nächstes</span>'}${e.name}</h2>
          <button class="back favbig ${isFav(id) ? 'on' : ''}" data-act="fav" aria-label="Favorit" aria-pressed="${isFav(id)}">${isFav(id) ? '♥' : '♡'}</button>
        </div>
        ${side ? `<div class="sidetag" id="sidetag">${sideTag(side)}</div>` : ''}
        ${hardId(w) === id || dbText(w, id) ? `<div class="row" style="gap:6px;flex-wrap:wrap">${hardId(w) === id ? hardTag(w) : ''}${dbText(w, id) ? `<span class="tag acc">🏋 ${dbText(w, id)}</span>` : ''}</div>` : ''}
        <p class="muted small" id="sidenote">${note}</p>
      </div>
      <div class="prow">
        <div class="timer sm">
          <svg viewBox="0 0 220 220"><circle class="bg" cx="110" cy="110" r="100"/><circle class="fg" id="ring" cx="110" cy="110" r="100" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - PL.left / st.secs)}"/></svg>
          <div class="num"><div><span id="tnum">${Math.ceil(PL.left)}</span><small>${work ? 'Sekunden' : 'Pause'}</small></div></div>
        </div>
        ${work ? '' : '<button class="chip plus" data-act="more" aria-label="Pause um 15 Sekunden verlängern">+15 s</button>'}
      </div>
      ${st.phase === 'warmup' ? '<div class="row" style="justify-content:center;margin-top:8px"><button class="chip plus" data-act="nowarm">Schon warm? Aufwärmen überspringen</button></div>' : ''}
      <div class="controls">
        <button data-act="prev" aria-label="Zurück">⏮</button>
        <button class="big" data-act="pause" aria-label="${PL.paused ? 'Weiter' : 'Pause'}">${PL.paused ? '▶' : '⏸'}</button>
        <button data-act="skip" aria-label="Überspringen">⏭</button>
        ${canSwap ? `<button data-act="swap" aria-label="Übung tauschen">⇄</button>` : ''}
      </div>
    </div>`,
  {
    close: () => {
      if (confirm('Workout beenden? Du kannst es bis zu 2 Stunden lang fortsetzen.')) { saveRun(); stopTimer(); Wake.off(); PL = null; TABS.home(); }
    },
    pause: () => {
      PL.paused = !PL.paused;
      document.querySelectorAll('.pfig .figbox').forEach((f) => f._fig?.setPaused(PL.paused));
      const b = $('[data-act=pause]');
      b.textContent = PL.paused ? '▶' : '⏸';
      b.setAttribute('aria-label', PL.paused ? 'Weiter' : 'Pause');
      saveRun();
    },
    prev: () => {
      const i = Math.max(0, PL.i - (PL.steps[PL.i].secs - PL.left < 2 && PL.i > 0 ? 1 : 0));
      // Ab hier neu verteilen: Wurde inzwischen getauscht, kommt auch beim Zurückgehen die neue Übung mit der passenden Seite
      if (i < PL.i) PL.steps = retimeline(PL.w, PL.steps, i);
      playerStep(i);
    },
    skip: () => { markDone(PL.steps[PL.i], PL.left); playerStep(PL.i + 1); },
    // Schon warm (z. B. nach einem Spaziergang): direkt zum „Gleich geht’s los“ vor dem Hauptteil
    nowarm: () => playerStep(PL.steps.findIndex((s) => s.phase !== 'warmup')),
    // Mehr Erholung: Pause um 15 s verlängern (der Schritt wird dafür länger, damit Ring und Fortschritt stimmen)
    more: () => {
      PL.steps[PL.i] = { ...PL.steps[PL.i], secs: PL.steps[PL.i].secs + 15 };
      PL.left += 15;
      renderPlayer();
      startTick();
    },
    // Herz: nur den Knopf ändern, der Timer und die Figur laufen weiter
    fav: (_, b) => {
      toggleFav(id);
      const on = isFav(id);
      b.textContent = on ? '♥' : '♡';
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    },
    swap: () => {
      if (!swapNext(id)) return;
      PL.steps = retimeline(PL.w, PL.steps, PL.i);
      const ns = PL.steps[PL.i];
      // Während der Übung: neue Übung bekommt die volle Zeit. In der Pause läuft die Restpause weiter.
      if (ns.kind === 'work') PL.left = ns.secs;
      renderPlayer();
      startTick();
    },
  });
  if (PL.paused) document.querySelectorAll('.pfig .figbox').forEach((f) => f._fig?.setPaused(true));
}

function workoutDone() {
  stopTimer();
  Wake.off();
  Sound.done();
  const { w } = PL;
  const secs = Math.round(PL.active);
  const did = Object.keys(PL.did);
  const nDone = w.main.filter((id) => PL.did[id]).length;
  const entry = { date: today(), ts: Date.now(), idx: w.custom ? null : w.idx, name: w.name, secs, ex: did.filter((k) => k[0] !== '~'), ...(w.custom ? { custom: true } : {}) };
  // Nur wirklich gemachte Übungen gelten als „dran gewesen“. Ein eigenes Workout zählt wie das Workout vor dem nächsten Plan-Tag.
  const seenAt = w.custom ? planIdxNow() - 1 : w.idx;
  const seen = { ...S.seen };
  did.forEach((k) => { seen[k] = Math.max(seen[k] ?? -1, seenAt); });
  const won = newBadges({ ...S, history: [...S.history, entry], seen });
  if (won.length) confetti();
  let fb = null;
  const draw = () => render(`
    <div class="stack-lg" style="padding-top:24px;text-align:center">
      <div style="font-size:64px">🏆</div>
      <div class="stack"><h1>Geschafft!</h1><p class="muted">${w.name} ist erledigt.</p></div>
      <div class="card row spread small" style="text-align:left">
        <span><b>${mmss(secs)}</b><br>Dauer</span><span><b>${nDone < w.main.length ? `${nDone}/${w.main.length}` : nDone}</b><br>Übungen</span><span><b>${FORMAT_LABEL[w.format]}</b><br>Format</span>
      </div>
      ${won.length ? `<div class="card stack"><p class="accent"><b>${won.length === 1 ? 'Neuer Erfolg!' : 'Neue Erfolge!'}</b></p><div class="badges">${won.map(badge).join('')}</div></div>` : ''}
      ${nDone < w.main.length ? '<p class="small muted">Übersprungene Übungen kommen bald wieder dran.</p>' : ''}
      <div class="stack" style="text-align:left"><h3>Wie war das Workout?</h3>
        <div class="seg">${Object.entries(FEEDBACK).map(([k, t]) => `<button class="chip ${fb === k ? 'on' : ''}" data-act="fb" data-v="${k}">${t}</button>`).join('')}</div>
        ${w.custom ? '' : `<p class="small muted">Zu leicht oder zu schwer? HomeForm passt Takt, Gewichte und nach zweimal gleichem Feedback auch die Übungen an.</p>`}
      </div>
    </div>
    ${footer('Speichern', !!fb)}`,
  {
    fb: (v) => { fb = v; draw(); },
    next: () => {
      S.history.push({ ...entry, feedback: fb });
      S.seen = seen;
      clearRun();
      if (w.custom) { award(); save(); PL = null; TABS.home(); return; } // der Plan wartet, kein Einfluss auf Takt und Stufe
      if (S.pull && S.pull.at !== undefined && w.idx === S.pull.to) { S.planIdx = S.pull.at; S.pull = { skip: S.pull.to }; }
      else {
        S.planIdx = w.idx + 1;
        if (S.pull && S.pull.skip === S.planIdx) S.planIdx++;
        if (S.pull && S.pull.skip !== undefined && S.planIdx > S.pull.skip) S.pull = null;
      }
      applyFeedback(S, w, fb);
      S.current = null;
      award();
      save();
      PL = null;
      TABS.home();
    },
  });
  draw();
}

// =====================================================================
// Startseite, Übungen, Profil
// =====================================================================
const TABS = {
  home() {
    const p = S.profile;
    const eff = effDays(p);
    const seq = splitFor(eff);
    const w = currentWorkout();
    const mins = Math.round(totalSecs(w) / 60);
    const pos = w.idx % seq.length;
    const days = Math.floor((Date.now() - new Date(p.lastTest + 'T12:00')) / 864e5);
    const goal = weekGoal(S), done = weekDone(S), st = streak(S);
    const t = today();
    const skipToday = skipOf(S, t), restDay = isFixedBlocked(p, t);
    const title = done >= goal && goal > 0 ? 'Wochenziel erreicht! 🎉'
      : skipToday ? 'Heute gesperrt' : restDay ? 'Heute ist Ruhetag' : 'Heute dran';
    const upcoming = S.skips.filter((x) => x.date >= t);
    const run = openRun();
    render(`
      <div class="stack-lg">
        <div><p class="muted">${new Date().toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>${title}</h1>
          ${skipToday || restDay ? `<p class="small muted" style="margin-top:4px">Du kannst trotzdem trainieren. Das nächste Workout wartet hier auf dich.</p>` : ''}</div>
        ${runCard(run)}
        <div class="card stack">
          ${fig(w.main[0])}
          <div class="row spread"><h2>${w.name}</h2><span class="tag acc">${LEVELS[p.level]}</span></div>
          <p class="muted small">${FOCUS_LABEL[w.focus]}<br>${mins} Min. · ${describe(w)}</p>
          <button class="btn" data-act="start">Workout starten</button>
          <button class="btn ghost" data-act="preview">Übungen ansehen und anpassen</button>
          ${otherTime}
        </div>
        ${materialCard(w)}
        ${days >= 28 && !(p.testSnooze && p.testSnooze > today()) ? testReminder(days) : ''}
        <div class="card">
          <div class="stat"><span>Diese Woche</span><b>${done} von ${goal} Workouts${goal < eff ? ` <span class="small muted">(Joker: ${eff - goal})</span>` : ''}</b></div>
          <div class="progress" style="margin:4px 0 10px"><i style="width:${goal ? Math.min(100, (done / goal) * 100) : 100}%"></i></div>
          <div class="stat"><span>Streak</span><b>${st ? `🔥 ${st} ${st === 1 ? 'Woche' : 'Wochen'}` : 'noch keiner'}</b></div>
          <div class="stat"><span>Workouts gesamt</span><b>${S.history.length}</b></div>
        </div>
        <div class="card stack">
          <div class="row spread"><h3>Tage sperren</h3><span class="tag ${S.jokers.balance ? 'acc' : ''}">🃏 ${S.jokers.balance} Joker</span></div>
          ${S.settings.jokerInfo ? '' : `<div class="note stack" style="gap:8px"><b>Was sind Joker?</b><span class="small">Freie Tage ohne Nachteil: Setzt du einen Joker, sinkt dein Wochenziel um eins und dein Streak bleibt. Jeden Monat bekommst du ${JOKER_MONTH} neue, sammeln kannst du bis zu ${JOKER_MAX}.</span><button class="link" data-act="jokerok" style="color:var(--accent)">Verstanden</button></div>`}
          <p class="small muted">Du kannst an einem Tag nicht, z. B. an Weihnachten? Sperr ihn. Jeder gesperrte Tag kostet einen Joker und senkt dein Wochenziel, dein Streak bleibt. Deine festen Ruhetage kosten nichts.</p>
          ${upcoming.length ? `<div class="chips">${upcoming.map((x) => `<span class="tag ${x.joker ? 'acc' : ''}">${dateOf(x.date).toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' })}${x.joker ? ' 🃏' : ''}</span>`).join('')}</div>` : ''}
          <button class="btn ghost" data-act="block">Tage sperren oder freigeben</button>
        </div>
        <div class="card stack"><h3>Dein Wochenrhythmus</h3>
          <p class="small muted">${splitName(eff)}. Die Workouts laufen der Reihe nach. Verpasst du einen Tag, rutscht das Workout einfach nach.</p>
          <div class="splitlist">${seq.map((s, i) => `<span class="tag ${i === pos ? 'acc' : ''}">${i + 1}. ${s}</span>`).join('')}</div>
        </div>
      </div>`, { retest: startRetest, progress: () => showProgress(), resume: resumeRun, drop: () => { clearRun(); TABS.home(); }, jokerok: () => { S.settings.jokerInfo = true; save(); const y = scrollY; TABS.home(); window.scrollTo(0, y); }, start: () => startFlow(), preview: showPreview, time: () => showTimeAsk(false), block: () => showBlock() }, { tab: 'home' });
  },

  library(filter = LIB.f, keep = false) {
    LIB.f = filter;
    const m = LIB.m;
    // Muskelfilter: alle Übungen, die die Gruppe trainieren; Hauptmuskel (erste Stelle) zuerst
    const rank = (e) => { const i = e.muscles.findIndex((x) => MUSCLE_GROUP[x] === m); return i < 0 ? -1 : i === 0 ? 0 : 1; };
    const favs = S.profile.fav || [];
    let list = EXERCISES.filter((e) => filter === 'all' || (filter === 'fav' ? favs.includes(e.id) : e.phases.includes(filter) || e.equip === filter || e.needs === filter));
    if (m) list = list.filter((e) => rank(e) >= 0).sort((a, b) => rank(a) - rank(b));
    const f = (k, t) => `<button class="chip ${filter === k ? 'on' : ''}" data-act="filter" data-v="${k}">${t}</button>`;
    const card = (e) => `
          <button class="excard" data-act="open" data-v="${e.id}">
            <span class="favbtn ${favs.includes(e.id) ? 'on' : ''}" data-act="fav" data-v="${e.id}" role="button" aria-label="Favorit">${favs.includes(e.id) ? '♥' : '♡'}</span>
            ${fig(e.id, '')}
            <div class="t">${e.name}</div><div class="d">${e.muscles.join(', ')}</div>
          </button>`;
    render(`
      <div class="stack-lg">
        <div class="stack"><h1>Übungen</h1><p class="muted small">${EXERCISES.length} Übungen, alle animiert. Tipp eine Übung an, um sie aus allen Winkeln zu sehen.</p></div>
        <div class="searchbox"><input id="libq" type="text" inputmode="search" enterkeyhint="search" placeholder="Übung suchen" aria-label="Übung suchen" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><button id="libx" data-act="clearq" aria-label="Suche löschen" hidden>✕</button></div>
        <div class="stack-lg" id="libfilter">${customCard()}<div class="chips">${f('all', 'Alle')}${f('fav', '♥ Favoriten')}${f('warmup', 'Aufwärmen')}${f('main', 'Workout')}${f('cooldown', 'Dehnen')}${f('db', 'Kurzhanteln')}${f('bar', 'Stange')}${f('box', 'Kiste')}</div>
        <select class="sel wide" data-chg="muscle" aria-label="Nach Muskel filtern">
          <option value="">Alle Muskeln</option>${MUSCLE_GROUPS.map((g) => `<option value="${g}" ${m === g ? 'selected' : ''}>${g}</option>`).join('')}
        </select></div>
        <p class="small muted" id="libinfo"></p>
        <div class="grid" id="libgrid"></div>
      </div>`,
    { filter: (v) => { LIB.q = ''; TABS.library(v); }, muscle: (_, v) => { LIB.q = ''; LIB.m = v; TABS.library(); }, newc: () => showBuilder(), editc: (v) => showBuilder(S.custom.find((c) => c.id === v)), playc: (v) => startCustom(S.custom.find((c) => c.id === v)), clearq: () => { inp.value = ''; LIB.q = ''; show(); inp.focus(); }, open: (v) => showExercise(v), fav: (v) => { toggleFav(v); TABS.library(filter, true); } }, { tab: 'library', keepScroll: keep || filter !== 'all' || !!m });

    // Suche nach dem Namen, immer durch alle Übungen. Beim Tippen wird nur die Liste angepasst, nicht die Seite:
    // sonst verliert das Feld den Fokus und am Handy geht die Tastatur zu.
    const inp = $('#libq'), grid = $('#libgrid'), info = $('#libinfo');
    let shown = null; // was gerade in der Liste steht: 'filter' oder 'all'
    const fill = (what, items) => {
      if (shown === what) return;
      shown = what;
      grid.innerHTML = items.map(card).join('');
      mountFigs(grid);
    };
    const show = () => {
      const q = LIB.q.trim();
      $('#libx').hidden = !LIB.q;
      $('#libfilter').hidden = !!q; // Filter gelten bei der Suche nicht; ohne sie stehen die Treffer über der Tastatur
      if (!q) {
        // Alle Übungen ohne Filter: dieselbe Liste wie bei der Suche, nur ohne Auswahl und in alter Reihenfolge
        fill(list.length === EXERCISES.length ? 'all' : 'filter', list);
        [...grid.children].forEach((c) => { c.hidden = false; c.style.order = ''; });
        info.textContent = m ? `${list.length} Übungen für ${m}${list.length ? ', Hauptmuskel zuerst' : ''}.`
          : filter === 'fav' && !list.length ? 'Noch keine Favoriten. Tipp bei einer Übung auf ♡, dann kommt sie in deinen Workouts etwas öfter dran.' : '';
        info.hidden = !info.textContent;
        return;
      }
      fill('all', EXERCISES);
      let n = 0;
      EXERCISES.forEach((e, i) => {
        const r = nameMatch(e.name, q), c = grid.children[i];
        c.hidden = r < 0;
        c.style.order = r * 1000 + i; // Treffer am Namensanfang zuerst
        if (r >= 0) n++;
      });
      info.hidden = false;
      info.textContent = n === 1 ? '1 Übung gefunden' : n ? `${n} Übungen gefunden` : 'Keine Übung mit diesem Namen. Leer das Feld mit ✕, dann kannst du nach Muskeln filtern.';
    };
    inp.value = LIB.q;
    inp.addEventListener('input', () => { LIB.q = inp.value; show(); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); }); // Tastatur schließen
    show();
  },

  // Fortschritt: Zahlen, Kalender, Erfolge, Kurven, Verlauf. fresh = gerade einen Test gemacht
  progress(fresh = false, keep = false) {
    if (!keep) CAL = null;
    const hist = S.tests.map((t, i) => {
      const prev = S.tests[i - 1];
      // || {}: alte oder beschädigte Sicherungen ohne Ergebnisse dürfen das Profil nicht lahmlegen
      const res = Object.entries(t.results || {}).filter(([k]) => TESTS[k]).map(([k, v]) => {
        const d = prev && prev.results && prev.results[k] !== undefined ? v - prev.results[k] : 0;
        return `${TESTS[k].title.split(' ')[0]} ${v}${d ? ` <span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}</span>` : ''}`;
      }).join(' · ');
      return `<div class="stat"><span>${fmtDate(t.date)}</span><span class="small" style="text-align:right">${res} · <span class="lvl lvl${t.level}">${LEVELS[t.level] ?? ''}</span></span></div>`;
    }).reverse().join('');
    const wo = S.history.slice(-8).reverse().map((h) => `
      <div class="stat"><span>${fmtDate(h.date)} · ${h.name}</span><span class="small muted">${mmss(h.secs)}${h.feedback ? ' · ' + FEEDBACK[h.feedback] : ''}</span></div>`).join('') || '<p class="small muted">Noch keine Workouts.</p>';
    render(`
      <div class="stack-lg">
        <h1>Fortschritt</h1>
        ${progressCard(fresh)}
        ${calendarCard()}
        ${badgeCard()}
        <div class="card stack"><h3>Letzte Workouts</h3><div>${wo}</div>
          ${S.history.length ? '<button class="btn ghost" data-act="history">Ganzen Verlauf ansehen</button>' : ''}</div>
        <div class="card stack"><h3>Testergebnisse</h3><div>${hist || '<p class="small muted">Noch kein Test.</p>'}</div>
          <button class="btn ghost" data-act="retest">${hist ? 'Test wiederholen' : 'Fitnesstest machen'}</button></div>
      </div>`,
    {
      retest: startRetest, history: showHistory, tip: (v) => toast(v), day: showDay,
      month: (v) => { CAL = v; TABS.progress(false, true); },
    }, { tab: 'progress', keepScroll: keep });
  },

  profile() {
    const p = S.profile;
    const eff = effDays(p);
    const [w, r] = TAKT[p.level];
    const ad = adaptText(S.adapt);
    const sw = (k, label) => `<div class="toggle"><span>${label}</span><button class="switch ${S.settings[k] ? 'on' : ''}" data-act="set" data-v="${k}" aria-label="${label}"></button></div>`;
    render(`
      <div class="stack-lg">
        <h1>Profil</h1>
        <div class="card">
          <div class="stat"><span>Ziel</span><b>${GOALS[p.goal].t}</b></div>
          <div class="stat"><span>Level</span><b class="lvl lvl${p.level}">${LEVELS[p.level]}</b></div>
          <div class="stat"><span>Takt</span><b>${w} s / ${r} s</b></div>
          <div class="stat"><span>Trainingstage</span><b>${eff} pro Woche${eff < p.days ? ` (statt ${p.days})` : ''}</b></div>
          <div class="stat"><span>Nie an</span><b>${p.blocked.length ? p.blocked.map((i) => WEEKDAYS[i]).join(', ') : 'keine Sperrtage'}</b></div>
          <div class="stat"><span>Dauer</span><b>${p.minutes} Min.</b></div>
          <div class="stat"><span>Geräte</span><b class="small" style="text-align:right">${equipLabel(p)}</b></div>
          <div class="stat"><span>Beschwerden</span><b>${p.issues.length ? p.issues.map((i) => ISSUES[i]).join(', ') : 'keine'}</b></div>
          <button class="btn ghost" data-act="week" style="margin-top:8px">Woche & Dauer ändern</button>
          <button class="btn ghost" data-act="equip" style="margin-top:8px">Material ändern</button>
        </div>
        <div class="card stack"><h3>Anpassung durch dein Feedback</h3>
          ${ad.length ? `<ul class="tips">${ad.map((x) => `<li>${x}</li>`).join('')}</ul><button class="btn ghost" data-act="unadapt">Anpassung zurücksetzen</button>` : '<p class="small muted">Noch keine. Bewerte nach dem Workout mit „zu leicht“ oder „zu schwer“, dann passt HomeForm Takt, Gewichte und Übungen an.</p>'}</div>
        <div class="card stack"><h3>Sprache</h3><div class="seg">${Object.entries(LANGS).map(([k, n]) => `<button class="chip ${LANG === k ? 'on' : ''}" data-act="lang" data-v="${k}">${n}</button>`).join('')}</div></div>
        <div class="card"><div class="toggle"><span>🤫 Leises Training<br><span class="small muted">Keine Sprünge, kein Laufen auf der Stelle</span></span><button class="switch ${p.quiet ? 'on' : ''}" data-act="quiet" aria-label="Leises Training"></button></div></div>
        <div class="card">${sw('sound', 'Pieptöne')}${sw('vibrate', 'Vibration')}${sw('askTime', 'Vor dem Start nach der Dauer fragen')}${sw('askSore', 'Vor dem Start nach Muskelkater fragen')}
          ${S.settings.sound ? `<div class="stack" style="margin-top:8px"><div class="row spread small"><span>Lautstärke</span><b id="volv">${S.settings.volume} %</b></div>
            <input type="range" class="range" min="10" max="100" step="10" value="${S.settings.volume}" data-chg="vol" aria-label="Lautstärke"></div>` : ''}
          <button class="btn ghost" data-act="sound" style="margin-top:8px">🔊 Ton testen</button></div>
        ${(p.excluded || []).length ? `<div class="card stack"><h3>Ausgeschlossene Übungen</h3>
          ${p.excluded.map((x) => `<div class="stat"><span>${byId(x)?.name || x}</span><button class="link" data-act="allow" data-v="${x}" style="color:var(--accent)">Wieder erlauben</button></div>`).join('')}</div>` : ''}
        <div class="card stack"><h3>Sicherung</h3>
          <p class="small muted">Deine Daten liegen nur auf diesem Gerät. Speichere ab und zu eine Sicherung, z. B. vor einem Handywechsel.</p>
          <button class="btn ghost" data-act="export">Sicherung speichern</button>
          <button class="btn ghost" data-act="import">Sicherung laden</button></div>
        <div class="stack">
          <button class="btn ghost" data-act="redo">Plan neu einrichten</button>
          <button class="btn danger" data-act="reset">Alle Daten löschen</button>
        </div>
        <p class="small muted" style="text-align:center">${DISCLAIMER}</p>
        <p class="small muted" style="text-align:center">HomeForm · Version 1.4 · © 2026 deichel-pixel</p>
      </div>`,
    {
      quiet: () => { p.quiet = !p.quiet; save(); const y = scrollY; TABS.profile(); window.scrollTo(0, y); },
      equip: showEquipEdit,
      week: showWeekEdit,
      sound: () => Sound.done(),
      lang: setLang,
      vol: (_, v) => { S.settings.volume = +v; save(); const e = document.getElementById('volv'); if (e) e.textContent = v + ' %'; Sound.go(); },
      allow: (x) => { p.excluded = p.excluded.filter((y) => y !== x); save(); TABS.profile(); },
      export: exportData,
      import: importData,
      unadapt: () => { if (confirm('Anpassung zurücksetzen? Takt, Gewichte und Übungsstufe gelten wieder wie nach deinem Test.')) { S.adapt = DEFAULTS().adapt; S.current = null; save(); TABS.profile(); } },
      set: (k) => { S.settings[k] = !S.settings[k]; save(); TABS.profile(); window.scrollTo(0, document.body.scrollHeight); },
      redo: () => { if (confirm('Plan neu einrichten? Deine Testergebnisse und Workouts bleiben gespeichert.')) startOnboarding(); },
      reset: () => {
        if (confirm('Wirklich alle Daten löschen? Das kann nicht rückgängig gemacht werden.')) {
          PL = null; clearRun(); localStorage.removeItem(KEY); location.reload();
        }
      },
    }, { tab: 'profile' });
  },
};

// ---------- Material ändern (Profil) ----------
function showEquipEdit() {
  const p = S.profile;
  const E = JSON.parse(JSON.stringify({ db: p.db, bar: !!p.bar, bands: !!p.bands, box: !!p.box }));
  const draw = (keep = true) => render(`
    <div class="obhead"><button class="back" data-act="back" aria-label="Zurück">‹</button><span class="muted small">Profil</span></div>
    <div class="stack-lg">
      <div class="stack"><h2>Dein Material</h2><p class="muted small">Ändere es, wann immer sich etwas ändert. Das nächste Workout wird danach passend neu geplant.</p></div>
      ${equipBody(E)}
    </div>
    ${footer('Speichern')}`,
  {
    ...equipActions(E, () => draw()),
    back: () => TABS.profile(),
    next: () => { Object.assign(p, E); S.current = null; clearRun(); save(); TABS.profile(); },
  }, { keepScroll: keep });
  draw(false);
}

// ---------- Woche & Dauer ändern (Profil) ----------
function showWeekEdit() {
  const p = S.profile;
  const E = { days: p.days, blocked: [...p.blocked], minutes: p.minutes };
  const draw = (keep = true) => {
    const free = 7 - E.blocked.length, eff = Math.max(1, Math.min(E.days, free));
    render(`
    <div class="obhead"><button class="back" data-act="back" aria-label="Zurück">‹</button><span class="muted small">Profil</span></div>
    <div class="stack-lg">
      <div class="stack"><h2>Woche & Dauer</h2><p class="muted small">Ändern geht jederzeit, ohne neuen Test. Das nächste Workout wird danach passend neu geplant.</p></div>
      <div class="stack"><h3>Trainingstage pro Woche</h3>
        <div class="stepper"><button data-act="dec" aria-label="Weniger">−</button><div class="val">${E.days}</div><button data-act="inc" aria-label="Mehr">+</button></div>
        <div class="splitlist">${splitFor(eff).map((s) => `<span class="tag acc">${s}</span>`).join('')}</div></div>
      <div class="stack"><h3>An diesen Tagen nie</h3>
        <div class="chips">${WEEKDAYS.map((d, i) => `<button class="chip ${E.blocked.includes(i) ? 'on' : ''}" data-act="tog" data-v="${i}">${d}</button>`).join('')}</div>
        ${free < 1 ? '<div class="note">Mindestens ein Tag muss frei bleiben.</div>'
          : free < E.days ? `<div class="note small">Nur ${free} freie ${free === 1 ? 'Tag' : 'Tage'}: HomeForm plant mit <b>${free}</b> statt ${E.days} Trainingstagen.</div>`
          : '<p class="small muted">Diese Tage werden nie verplant und kosten keine Joker.</p>'}</div>
      <div class="stack"><h3>Übliche Dauer</h3>${minuteChips(E.minutes)}
        <p class="small muted">Für einzelne Workouts kannst du vor dem Start eine andere Dauer wählen.</p></div>
    </div>
    ${footer('Speichern', free >= 1)}`,
    {
      back: () => TABS.profile(),
      dec: () => { E.days = Math.max(2, E.days - 1); draw(); },
      inc: () => { E.days = Math.min(6, E.days + 1); draw(); },
      tog: (v) => { v = +v; E.blocked = E.blocked.includes(v) ? E.blocked.filter((x) => x !== v) : [...E.blocked, v].sort(); draw(); },
      pick: (v) => { E.minutes = +v; draw(); },
      next: () => {
        const before = splitFor(effDays(p)).join();
        Object.assign(p, E);
        const seq = splitFor(effDays(p));
        if (seq.join() !== before) { S.planIdx = continueIdx(S.planIdx, S.history.filter((h) => !h.custom).pop()?.name, seq); S.pull = null; }
        S.current = null;
        clearRun();
        save();
        TABS.profile();
      },
    }, { keepScroll: keep });
  };
  draw(false);
}

// ---------- Tage sperren (Joker) ----------
function showBlock(from = today(), to = from) {
  const t = today();
  const plan = planBlock(S, from, to);
  const upcoming = S.skips.filter((x) => x.date >= t);
  const cost = !plan.days.length ? (plan.fixed || plan.already ? 'Diese Tage sind schon frei.' : 'Bitte gültigen Zeitraum wählen.')
    : `${plan.days.length} Tag${plan.days.length > 1 ? 'e' : ''} sperren: ${plan.joker} Joker`
      + (plan.noJoker ? `, ${plan.noJoker} ohne Joker (Wochenziel bleibt, Streak kann brechen)` : '')
      + (plan.fixed ? `. ${plan.fixed} fester Ruhetag kostet nichts` : '') + '.';
  openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>Tage sperren</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      <div class="card stat"><span>Joker übrig</span><b>🃏 ${S.jokers.balance} von max. ${JOKER_MAX}</b></div>
      <p class="small muted">Jeden Monat kommen ${JOKER_MONTH} Joker dazu. Ein Tag kostet einen Joker.</p>
      <div class="dates">
        <label>Von<input type="date" id="bf" value="${from}" min="${t}"></label>
        <label>Bis<input type="date" id="bt" value="${to}" min="${from}"></label>
      </div>
      <p class="note ${plan.days.length ? '' : 'plain'}">${cost}</p>
      <button class="btn" data-act="do" ${plan.days.length ? '' : 'disabled'}>Sperren</button>
      ${upcoming.length ? `<div class="stack"><h3>Gesperrt</h3>${upcoming.map((x) => `
        <div class="stat"><span>${dateOf(x.date).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <span class="row" style="gap:10px"><span class="small muted">${x.joker ? '🃏 Joker' : 'ohne Joker'}</span><button class="back" data-act="free" data-v="${x.date}" aria-label="Freigeben">✕</button></span></div>`).join('')}
        <p class="small muted">Freigeben gibt den Joker zurück.</p></div>` : ''}
    </div>`,
  {
    close: () => { closeModal(); TABS.home(); },
    do: () => { blockDays(S, from, to); save(); TABS.home(); showBlock(); },
    free: (d) => { unblock(S, d, t); save(); TABS.home(); showBlock(from, to); },
  });
  const f = $('#bf'), b = $('#bt');
  f.addEventListener('change', () => showBlock(f.value, b.value < f.value ? f.value : b.value));
  b.addEventListener('change', () => showBlock(f.value, b.value));
}

// ---------- Fortschritt (Profil) ----------
// Hinweis auf der Startseite: letzter Test ist 4 Wochen her, mit den letzten Werten als Ansporn
function testReminder(days) {
  const last = S.tests[S.tests.length - 1];
  const vals = Object.entries(last?.results || {}).filter(([k]) => TESTS[k])
    .map(([k, v]) => `${TESTS[k].title.split(' ')[0]} ${v}${TESTS[k].unit === 'Sek.' ? ' s' : ''}`).join(' · ');
  return `<div class="note stack" style="gap:6px"><span>Dein letzter Test ist ${days} Tage her. Zeit für einen neuen Test!</span>
    ${vals ? `<span class="small">Zuletzt: ${vals}. Schaffst du mehr?</span>` : ''}
    <span class="row" style="gap:14px;flex-wrap:wrap"><button class="link" data-act="retest" style="color:var(--accent)">Jetzt testen →</button>${S.tests.length ? '<button class="link" data-act="progress" style="color:var(--accent)">Fortschritt ansehen</button>' : ''}</span></div>`;
}
// Menüpunkt „Fortschritt“ öffnen; nach einem neuen Test die neuen Punkte hervorheben
function showProgress(fresh = false) {
  TABS.progress(fresh);
  if (fresh) document.getElementById('progress')?.scrollIntoView({ block: 'start' });
  if (fresh) toast('Test gespeichert, hier ist dein Fortschritt');
}
function progressCard(fresh = false) {
  if (!S.history.length && !S.tests.length) return '<div class="note plain">Nach deinem ersten Workout siehst du hier, was du geschafft hast.</div>';
  const dm = (x) => x.toLocaleDateString(LOCALE, { day: 'numeric', month: 'numeric' });
  const wl = weeks(S).slice(0, 8).reverse();
  const bars = wl.map((w) => {
    const end = new Date(w.ws); end.setDate(end.getDate() + 6);
    return { label: dm(w.ws), done: w.done, goal: w.goal, tip: `${dm(w.ws)}–${dm(end)}: ${w.done} von ${w.goal} Workouts` };
  });
  const tw = wl[wl.length - 1] || { done: 0, goal: 0 };
  const tiles = `<div class="tiles">
    <div><b>${streak(S)}</b><span>Wochen am Stück</span></div>
    <div><b>${S.history.length}</b><span>Workouts gesamt</span></div>
    <div><b>${tw.done}/${tw.goal}</b><span>Diese Woche</span></div></div>`;
  const tests = Object.keys(TESTS).map((k) => {
    const pts = S.tests.filter((t) => t.results && typeof t.results[k] === 'number')
      .map((t) => ({ v: t.results[k], label: dm(dateOf(t.date)), tip: `${fmtDate(t.date)}: ${t.results[k]} ${TESTS[k].unit}` }));
    if (!pts.length) return '';
    const n = pts.length, d = n > 1 ? pts[n - 1].v - pts[n - 2].v : 0;
    const delta = fresh && d ? ` <span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}</span>` : '';
    return `<div class="stack" style="gap:2px"><p class="small"><b>${TESTS[k].title}</b> <span class="muted">(${TESTS[k].unit})</span>${delta}</p>${testLine(pts, fresh)}</div>`;
  }).join('');
  return `<div class="card stack" id="progress">${tiles}
    ${S.history.length ? `<div class="stack" style="gap:2px"><p class="small"><b>Workouts pro Woche</b> <span class="muted">· Strich = Wochenziel, orange = geschafft</span></p>${weekBars(bars)}</div>` : ''}
    ${tests}
    <p class="small muted">Tipp auf einen Balken oder Punkt für die genauen Werte.</p></div>`;
}

// ---------- Kalender ----------
let CAL = null; // gezeigter Monat 'JJJJ-MM', null = aktueller
function calendarCard() {
  const cur = today().slice(0, 7), ym = CAL || cur;
  const [y, m] = ym.split('-').map(Number);
  const shift = (n) => isoOf(new Date(y, m - 1 + n, 1, 12)).slice(0, 7);
  const first = [S.profile.created || today(), ...S.history.map((h) => h.date)].sort()[0].slice(0, 7);
  const last = [cur, ...S.skips.map((s) => s.date.slice(0, 7))].sort().pop();
  const days = new Date(y, m, 0).getDate(), lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const cells = Array(lead).fill('<span></span>');
  for (let d = 1; d <= days; d++) {
    const iso = `${ym}-${String(d).padStart(2, '0')}`;
    const done = S.history.some((h) => h.date === iso), skip = skipOf(S, iso), rest = isFixedBlocked(S.profile, iso);
    const cls = done ? 'done' : skip ? 'joker' : rest ? 'rest' : '';
    const what = done ? 'geschafft' : skip ? (skip.joker ? 'Joker' : 'gesperrt') : rest ? 'Ruhetag' : '';
    cells.push(`<button class="${cls}${iso === today() ? ' now' : ''}" ${what ? `data-act="day" data-v="${iso}"` : 'disabled'}><span>${d}</span>${what ? `<span class="sr">${what}</span>` : ''}</button>`);
  }
  const n = S.history.filter((h) => h.date.startsWith(ym)).length;
  return `<div class="card stack">
    <div class="row spread"><button class="back sm" data-act="month" data-v="${shift(-1)}" aria-label="Voriger Monat" ${ym <= first ? 'disabled' : ''}>‹</button>
      <h3>${new Date(y, m - 1, 1).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })}</h3>
      <button class="back sm" data-act="month" data-v="${shift(1)}" aria-label="Nächster Monat" ${ym >= last ? 'disabled' : ''}>›</button></div>
    <div class="cal">${WEEKDAYS.map((d) => `<b>${d}</b>`).join('')}${cells.join('')}</div>
    <div class="legend small muted"><span><i class="done"></i>geschafft</span><span><i class="joker"></i>Joker</span><span><i class="rest"></i>Ruhetag</span></div>
    <p class="small muted">${n === 1 ? '1 Workout in diesem Monat.' : `${n} Workouts in diesem Monat.`}</p></div>`;
}
function showDay(iso) {
  const list = S.history.filter((h) => h.date === iso);
  if (!list.length) {
    const s = skipOf(S, iso);
    return toast(s ? (s.joker ? 'Joker eingesetzt: Wochenziel um 1 gesenkt.' : 'Gesperrter Tag ohne Joker.') : 'Fester Ruhetag.');
  }
  openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>${dateOf(iso).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })}</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      ${list.map((h) => `<div class="card stack"><div class="row spread"><h3>${h.name}</h3><b>${mmss(h.secs)}</b></div>
        ${h.feedback ? `<p class="small muted">${FEEDBACK[h.feedback] || ''}</p>` : ''}
        ${Array.isArray(h.ex) ? `<ul class="tips small">${h.ex.filter((x) => byId(x)).map((x) => `<li>${byId(x).name}</li>`).join('') || '<li>Keine Übung ganz gemacht</li>'}</ul>` : '<p class="small muted">Bei älteren Workouts wurden die Übungen noch nicht gespeichert.</p>'}</div>`).join('')}
    </div>`, { close: closeModal });
}

// ---------- Erfolge ----------
const badge = (b) => `<div class="badge"><span>${b.ic}</span><b>${b.t}</b></div>`;
// Neue Erfolge eintragen und zurückgeben
function award() {
  const n = newBadges(S);
  if (n.length) S.badges = { ...(S.badges || {}), ...Object.fromEntries(n.map((b) => [b.id, today()])) };
  return n;
}
function badgeCard() {
  const have = BADGES.filter((b) => (S.badges || {})[b.id]), open = BADGES.length - have.length;
  return `<div class="card stack"><h3>Erfolge</h3>
    ${have.length ? `<div class="badges">${have.map(badge).join('')}</div>` : ''}
    <p class="small muted">${!open ? 'Du hast alle Erfolge!' : open === 1 ? 'Noch 1 Erfolg wartet auf dich.' : `Noch ${open} Erfolge warten auf dich.`}</p></div>`;
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('div'), col = ['#ff7a1a', '#3ecf8e', '#ffd166', '#5aa9ff', '#ff5a7a'];
  c.className = 'confetti';
  c.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${col[i % 5]};animation-delay:${(Math.random() * 0.6).toFixed(2)}s;--x:${Math.round(Math.random() * 160 - 80)}px"></i>`).join('');
  document.body.appendChild(c);
  setTimeout(() => c.remove(), 3200);
}

// ---------- Eigene Workouts ----------
const customW = (c) => buildCustom(prof(), c, S.adapt, S.seen, S.history.length);
const nEx = (n) => (n === 1 ? '1 Übung' : `${n} Übungen`), nRounds = (n) => (n === 1 ? '1 Runde' : `${n} Runden`);
function customCard() {
  return `<div class="card stack"><div class="row spread"><h3>Eigene Workouts</h3><button class="link" data-act="newc" style="color:var(--accent)">+ Neu</button></div>
    ${S.custom.map((c) => `<div class="exrow"><button class="exrow-main" data-act="editc" data-v="${c.id}">${fig(c.ex[0], 'mini')}<span><span class="t">${c.name}</span><span class="d">${nEx(c.ex.length)} · ${nRounds(c.rounds)} · ${Math.round(totalSecs(customW(c)) / 60)} Min.</span></span></button>
      <button class="swapbtn play" data-act="playc" data-v="${c.id}" aria-label="Workout starten">▶</button></div>`).join('')
      || '<p class="small muted">Stell dir aus den Übungen dein eigenes Training zusammen. Es zählt fürs Wochenziel, dein Plan wartet solange.</p>'}</div>`;
}
const startCustom = (c) => { if (c) startWorkout(customW(c)); };
const CUSTOM_MAX = 12;
function showBuilder(c) {
  const B = c ? { ...c, ex: [...c.ex] } : { id: null, name: '', ex: [], rounds: 3, work: 40, warm: true, cool: true };
  // Der Name landet später in HTML: Zeichen, die dort etwas bedeuten, fliegen raus
  const clean = (s) => s.replace(/[<>"'`&]/g, '').trim().slice(0, 40);
  const store = () => {
    B.name = clean(B.name) || 'Mein Workout';
    if (!B.id) { B.id = 'c' + Date.now(); S.custom.push(B); } else S.custom = S.custom.map((x) => (x.id === B.id ? B : x));
    save();
    return B;
  };
  const draw = (keep = true) => {
    render(`
    <div class="obhead"><button class="back" data-act="back" aria-label="Zurück">‹</button><span class="muted small">Eigene Workouts</span></div>
    <div class="stack-lg">
      <div class="stack"><h2>${c ? 'Workout bearbeiten' : 'Neues Workout'}</h2>
        <div class="searchbox"><input id="cname" type="text" maxlength="40" placeholder="Name, z. B. Morgenrunde" aria-label="Name des Workouts" autocomplete="off"></div></div>
      <div class="stack"><div class="row spread"><h3>Übungen</h3><span class="small muted">${B.ex.length} von ${CUSTOM_MAX}</span></div>
        ${B.ex.map((id, i) => `<div class="exrow"><button class="exrow-main" data-act="info" data-v="${id}">${fig(id, 'mini')}<span><span class="t">${byId(id).name}</span><span class="d">${byId(id).muscles.slice(0, 2).join(', ')}</span></span></button>
          <button class="swapbtn" data-act="up" data-v="${i}" aria-label="Nach oben" ${i ? '' : 'disabled'}>↑</button><button class="swapbtn" data-act="out" data-v="${i}" aria-label="Entfernen">✕</button></div>`).join('')}
        <button class="btn ghost" data-act="add">+ Übungen auswählen</button></div>
      <div class="stack"><h3>Runden</h3><div class="stepper"><button data-act="dec" aria-label="Weniger">−</button><div class="val">${B.rounds}</div><button data-act="inc" aria-label="Mehr">+</button></div></div>
      <div class="stack"><h3>Zeit pro Übung</h3><div class="seg">${[20, 30, 40, 45, 60].map((s) => `<button class="chip ${B.work === s ? 'on' : ''}" data-act="work" data-v="${s}">${s} s</button>`).join('')}</div></div>
      <div class="card"><div class="toggle"><span>Aufwärmen, 3 Min.</span><button class="switch ${B.warm ? 'on' : ''}" data-act="flip" data-v="warm" aria-label="Aufwärmen"></button></div>
        <div class="toggle"><span>Dehnen, 3 Min.</span><button class="switch ${B.cool ? 'on' : ''}" data-act="flip" data-v="cool" aria-label="Dehnen"></button></div></div>
      ${B.ex.length ? `<p class="muted">Dauer: etwa ${Math.max(1, Math.round(totalSecs(customW(B)) / 60))} Min.</p>
      <p class="small muted">Die Pausen setzt HomeForm passend zu deinem Level.</p>
      <button class="btn ghost" data-act="play">Speichern und starten</button>` : ''}
      ${c ? '<button class="btn danger" data-act="del">Workout löschen</button>' : ''}
    </div>
    ${footer('Speichern', B.ex.length > 0)}`,
    {
      back: () => TABS.library(),
      info: (id) => showExercise(id),
      up: (i) => { i = +i; [B.ex[i - 1], B.ex[i]] = [B.ex[i], B.ex[i - 1]]; draw(); },
      out: (i) => { B.ex.splice(+i, 1); draw(); },
      dec: () => { B.rounds = Math.max(1, B.rounds - 1); draw(); },
      inc: () => { B.rounds = Math.min(8, B.rounds + 1); draw(); },
      work: (v) => { B.work = +v; draw(); },
      flip: (k) => { B[k] = !B[k]; draw(); },
      add: () => pickExercises(B.ex, draw),
      next: () => { store(); TABS.library(); toast('Workout gespeichert'); },
      play: () => startCustom(store()),
      del: () => { if (confirm('Dieses Workout löschen?')) { S.custom = S.custom.filter((x) => x.id !== B.id); save(); TABS.library(); } },
    }, { keepScroll: keep });
    const n = $('#cname');
    n.value = B.name;
    n.addEventListener('input', () => { B.name = n.value; });
  };
  draw(false);
}
// Auswahl-Fenster: alle Kraft- und Cardio-Übungen, die mit dem eigenen Material gehen. list wird direkt geändert.
function pickExercises(list, done) {
  const all = available({ ...S.profile, level: 2, issues: [], excluded: [] }, 1).filter((e) => e.cats.length);
  const hurts = (e) => e.stress.filter((s) => S.profile.issues.includes(s)).map((s) => ISSUES[s]);
  const mark = (b, id) => { const on = list.includes(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('.ck').textContent = on ? '✓' : '+'; };
  const count = () => { $('#pickok').textContent = list.length ? `Fertig (${list.length})` : 'Fertig'; };
  const close = () => { closeModal(); done(); };
  openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>Übungen auswählen</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      <div class="searchbox"><input id="pickq" type="text" inputmode="search" enterkeyhint="search" placeholder="Übung suchen" aria-label="Übung suchen" maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false"></div>
      <div class="picklist">${all.map((e) => `<button class="pickrow" data-act="tog" data-v="${e.id}">${fig(e.id, 'mini')}<span><span class="t">${e.name}</span><span class="d">${e.muscles.slice(0, 2).join(', ')}</span>${hurts(e).length ? `<span class="d warn">belastet: ${hurts(e).join(', ')}</span>` : ''}</span><i class="ck">+</i></button>`).join('')}</div>
      <button class="btn pickok" id="pickok" data-act="close"></button>
    </div>`,
  {
    close,
    tog: (id, b) => {
      const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1);
      else if (list.length >= CUSTOM_MAX) return toast(`Mehr als ${CUSTOM_MAX} Übungen gehen nicht.`);
      else list.push(id);
      mark(b, id); count();
    },
  });
  const rows = [...modal.querySelectorAll('.pickrow')], q = $('#pickq');
  rows.forEach((b) => mark(b, b.dataset.v));
  count();
  q.addEventListener('input', () => {
    const s = q.value.trim();
    rows.forEach((b, i) => { const r = s ? nameMatch(all[i].name, s) : 0; b.hidden = r < 0; b.style.order = r * 1000 + i; });
  });
}

// ---------- Verlauf ----------
function showHistory() {
  const list = weeks(S).map((wk) => {
    const end = new Date(wk.ws); end.setDate(end.getDate() + 6);
    const d = (x) => x.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
    const ok = wk.goal === 0 || wk.done >= wk.goal;
    return `<div class="card">
      <div class="row spread"><b>${d(wk.ws)} – ${d(end)}</b><span class="tag ${ok ? 'acc' : ''}">${wk.done} von ${wk.goal}${ok ? ' ✓' : ''}</span></div>
      ${wk.items.map((h) => `<div class="stat"><span class="small">${dateOf(h.date).toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric' })} · ${h.name}</span><span class="small muted">${mmss(h.secs)}${h.feedback ? ' · ' + FEEDBACK[h.feedback] : ''}</span></div>`).join('')}
    </div>`;
  }).join('');
  openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>Verlauf</h2><button class="back" data-act="close" aria-label="Schließen">✕</button></div>
      <div class="stack">${list || '<p class="muted">Noch keine Workouts.</p>'}</div>
    </div>`, { close: closeModal });
}

// ---------- Sicherung ----------
function exportData() {
  const blob = new Blob([JSON.stringify({ app: 'HomeForm', version: 1, exported: new Date().toISOString(), data: S }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `homeform-sicherung-${today()}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
// Fremde Sicherungen können manipuliert sein: Zeichen, mit denen sich HTML oder
// Attribute einschleusen lassen, fliegen aus allen Texten und Schlüsseln raus.
function cleanImport(v, depth = 0) {
  if (depth > 12) return null;
  if (typeof v === 'string') return v.replace(/[<>"'`&]/g, '').slice(0, 500);
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'boolean' || v === null) return v;
  if (Array.isArray(v)) return v.slice(0, 5000).map((x) => cleanImport(x, depth + 1));
  if (typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      o[cleanImport(k)] = cleanImport(x, depth + 1);
    }
    return o;
  }
  return null;
}
function importData() {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'application/json,.json';
  inp.onchange = async () => {
    const file = inp.files[0];
    if (!file) return;
    try {
      const j = JSON.parse(await file.text());
      const data = cleanImport(j.app === 'HomeForm' ? j.data : j);
      if (!data || typeof data !== 'object' || Array.isArray(data) || !data.profile || typeof data.profile !== 'object' || !Array.isArray(data.history)) throw new Error('kein HomeForm-Backup');
      if (!confirm(`Sicherung vom ${j.exported ? new Date(j.exported).toLocaleDateString(LOCALE) : 'unbekannten Datum'} laden? Deine aktuellen Daten werden ersetzt.`)) return;
      PL = null; clearRun();
      localStorage.setItem(KEY, JSON.stringify(Object.assign(DEFAULTS(), data)));
      location.reload();
    } catch (e) {
      alert('Diese Datei ist keine gültige HomeForm-Sicherung.');
    }
  };
  inp.click();
}

function showExercise(id) {
  const e = byId(id);
  const lvl = ['', 'leicht', 'mittel', 'schwer'][e.level];
  const link = (x, t) => (x ? `<button class="btn ghost" data-act="go" data-v="${x}">${t}: ${byId(x).name}</button>` : '');
  openModal(`
    <div class="stack-lg">
      <div class="row spread"><h2>${e.name}</h2><span class="row" style="gap:8px"><button class="back favbig ${isFav(e.id) ? 'on' : ''}" data-act="fav" aria-label="Favorit">${isFav(e.id) ? '♥' : '♡'}</button><button class="back" data-act="close" aria-label="Schließen">✕</button></span></div>
      <div>${figRot(e.id)}</div>
      ${isFav(e.id) ? '<p class="small muted">♥ Favorit: kommt in deinen Workouts etwas öfter dran.</p>' : ''}
      <div class="chips"><span class="tag acc">${EQUIP_LABEL[e.equip]}</span>${e.needs === 'box' ? '<span class="tag acc">Kiste als Bank</span>' : ''}${e.gear ? `<span class="tag">${e.gear}</span>` : ''}${e.loud ? '<span class="tag">mit Sprüngen</span>' : ''}<span class="tag">${lvl}</span>${e.phases.map((p) => `<span class="tag">${PHASE_LABEL[p]}</span>`).join('')}</div>
      <p class="muted">${e.muscles.join(' · ')}${e.sides ? ' · beide Seiten' : ''}</p>
      ${e.griff ? `<div class="note"><b>Griff:</b> ${e.griff}</div>` : ''}
      <div class="card"><h3 style="margin-bottom:10px">So geht’s</h3><ul class="tips">${e.tips.map((t) => `<li>${t}</li>`).join('')}${e.sides ? `<li>${e.phases.includes('main') ? 'Die Seite wechselt von Satz zu Satz. Kommt die Übung nur einmal vor, hast du zur Hälfte 5 s Zeit zum Wechseln.' : 'Zur Hälfte hast du 5 s Zeit zum Seitenwechsel.'}</li>` : ''}</ul></div>
      ${link(e.easier, 'Leichter')}${link(e.harder, 'Schwerer')}
    </div>`,
  { close: () => { closeModal(); if (document.querySelector('#tabbar .on')?.dataset.tab === 'library') TABS.library(LIB.f, true); }, go: (v) => showExercise(v), fav: () => { toggleFav(id); showExercise(id); } });
}
const isFav = (id) => (S.profile?.fav || []).includes(id);
// Favorit an/aus. Eine Favoriten-Übung wird dabei wieder erlaubt, falls sie ausgeschlossen war.
function toggleFav(id) {
  const p = S.profile;
  p.fav = isFav(id) ? p.fav.filter((x) => x !== id) : [...(p.fav || []), id];
  if (isFav(id)) p.excluded = (p.excluded || []).filter((x) => x !== id);
  save();
  toast(isFav(id) ? `♥ ${byId(id).name} kommt jetzt öfter dran` : `${byId(id).name} ist kein Favorit mehr`);
}

// ---------- Start ----------
if (S.profile && accrueJokers(S)) save();
// Schon Erreichtes ohne Feier eintragen (erstes Öffnen mit dieser Version oder geladene Sicherung)
if (S.profile && (award().length || !S.badges)) { S.badges ||= {}; save(); }
if (S.profile) { TABS.home(); askResume(); }
else startOnboarding();
