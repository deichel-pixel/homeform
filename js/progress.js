// HomeForm – Fortschritt: Joker, Sperrtage, Wochenziel, Streak, Anpassung nach Feedback
import { effDays } from './plan.js';

export const JOKER_MONTH = 7;
export const JOKER_MAX = 14;
const DAY = 864e5;

export const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dateOf = (iso) => new Date(iso + 'T12:00');
const monthKey = (d = new Date()) => isoOf(d).slice(0, 7);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function weekStart(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

// ---------- Joker ----------
// Jeden Monat kommen 7 Joker dazu, angespart wird bis höchstens 14.
export function accrueJokers(S) {
  const now = monthKey();
  if (!S.jokers) { S.jokers = { balance: JOKER_MONTH, month: now }; return true; }
  let [y, m] = S.jokers.month.split('-').map(Number);
  let changed = false;
  while (`${y}-${String(m).padStart(2, '0')}` < now) {
    m++; if (m > 12) { m = 1; y++; }
    S.jokers.balance = Math.min(JOKER_MAX, S.jokers.balance + JOKER_MONTH);
    changed = true;
  }
  if (changed) S.jokers.month = now;
  return changed;
}

export const isFixedBlocked = (p, iso) => p.blocked.includes((dateOf(iso).getDay() + 6) % 7);
export const skipOf = (S, iso) => (S.skips || []).find((s) => s.date === iso);

// Was würde das Sperren von from bis to kosten? (ohne zu speichern)
export function planBlock(S, from, to) {
  const out = { days: [], fixed: 0, already: 0, joker: 0, noJoker: 0 };
  if (!from || !to || to < from) return out;
  let bal = S.jokers.balance;
  for (let d = dateOf(from), n = 0; isoOf(d) <= to && n < 62; d = addDays(d, 1), n++) {
    const iso = isoOf(d);
    if (isFixedBlocked(S.profile, iso)) { out.fixed++; continue; }
    if (skipOf(S, iso)) { out.already++; continue; }
    const joker = bal > 0;
    if (joker) { bal--; out.joker++; } else out.noJoker++;
    out.days.push({ date: iso, joker });
  }
  return out;
}

export function blockDays(S, from, to) {
  const plan = planBlock(S, from, to);
  S.skips = (S.skips || []).concat(plan.days).sort((a, b) => a.date.localeCompare(b.date));
  S.jokers.balance -= plan.joker;
  return plan;
}

// Sperre aufheben: Joker für heute oder später kommen zurück
export function unblock(S, iso, today) {
  const s = skipOf(S, iso);
  if (!s) return;
  S.skips = S.skips.filter((x) => x !== s);
  if (s.joker && iso >= today) S.jokers.balance = Math.min(JOKER_MAX, S.jokers.balance + 1);
}

// ---------- Wochenziel und Streak ----------
// Jeder Joker-Tag der Woche senkt das Wochenziel um 1. Tage ohne Joker senken es nicht.
export function weekGoal(S, ws = weekStart()) {
  const a = isoOf(ws), b = isoOf(addDays(ws, 6));
  const jokers = (S.skips || []).filter((s) => s.joker && s.date >= a && s.date <= b).length;
  return Math.max(0, effDays(S.profile) - jokers);
}
export function weekDone(S, ws = weekStart()) {
  const a = ws.getTime(), b = addDays(ws, 7).getTime();
  return S.history.filter((h) => h.ts >= a && h.ts < b).length;
}

// Streak in Wochen: erreichte Wochenziele am Stück.
// Wochen mit Ziel 0 (alles per Joker gesperrt) zählen nicht, brechen den Streak aber auch nicht.
// Die laufende Woche zählt erst, wenn ihr Ziel erreicht ist.
export function streak(S) {
  const first = weekStart(dateOf(S.profile.created || isoOf(new Date())));
  let n = 0;
  for (let k = 0; k < 520; k++) {
    const ws = weekStart(addDays(weekStart(), -7 * k));
    if (ws < first) break;
    const g = weekGoal(S, ws), d = weekDone(S, ws);
    if (g === 0) continue;
    if (d >= g) n++;
    else if (k > 0) break;
  }
  return n;
}

// Alle Wochen seit Start (neueste zuerst) für den Verlauf
export function weeks(S) {
  const first = weekStart(dateOf(S.profile.created || isoOf(new Date())));
  const out = [];
  for (let k = 0; k < 520; k++) {
    const ws = weekStart(addDays(weekStart(), -7 * k));
    if (ws < first) break;
    const a = ws.getTime(), b = addDays(ws, 7).getTime();
    out.push({ ws, goal: weekGoal(S, ws), done: weekDone(S, ws), items: S.history.filter((h) => h.ts >= a && h.ts < b) });
  }
  return out;
}

// ---------- Anpassung nach Feedback ----------
// zu leicht: Takt 10 % dichter, Hanteln +2 kg; zweimal hintereinander: Übungen eine Stufe schwerer.
// zu schwer: genau umgekehrt. passt: nichts ändern.
export function applyFeedback(S, w, fb) {
  const A = (S.adapt ||= { vol: 0, diff: 0, w: {}, run: 0 });
  A.lastFb = fb; // nach „zu schwer“ pausiert die schwerere Übung bis zum nächsten anderen Feedback
  if (fb !== 'easy' && fb !== 'hard') { A.run = 0; return; }
  const s = fb === 'easy' ? 1 : -1;
  A.vol = clamp(A.vol + s, -2, 3);
  for (const id of Object.keys(w.weights || {})) A.w[id] = clamp((A.w[id] || 0) + 2 * s, -6, 10);
  A.run = (Math.sign(A.run || 0) === s ? A.run : 0) + s;
  if (Math.abs(A.run) >= 2) { A.diff = clamp(A.diff + s, -1, 1); A.run = 0; }
}

export function adaptText(A) {
  if (!A) return [];
  const out = [];
  if (A.vol) out.push(`Takt ${A.vol > 0 ? '+' : ''}${A.vol * 10} % ${A.vol > 0 ? 'dichter (mehr Arbeit, weniger Pause)' : 'lockerer (weniger Arbeit, mehr Pause)'}`);
  if (A.diff) out.push(A.diff > 0 ? 'Übungen eine Stufe schwerer' : 'Übungen eine Stufe leichter');
  const ws = Object.entries(A.w || {}).filter(([, v]) => v);
  if (ws.length) out.push(`Hantelgewichte angepasst bei ${ws.length} Übung${ws.length > 1 ? 'en' : ''}`);
  return out;
}
