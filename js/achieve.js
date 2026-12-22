// HomeForm – Erfolge: Abzeichen, die nach dem Workout oder Fitnesstest freigeschaltet werden
import { streak, weeks } from './progress.js';

const count = (n) => (S) => S.history.length >= n;
const minutes = (S) => S.history.reduce((a, h) => a + (+h.secs || 0), 0) / 60;
// Letzter Fitnesstest besser als alle davor (gleicher Test)
const record = (S) => {
  const t = S.tests, last = t[t.length - 1];
  if (t.length < 2 || !last.results) return false;
  return Object.entries(last.results).some(([k, v]) => {
    const old = t.slice(0, -1).map((x) => x.results?.[k]).filter((x) => typeof x === 'number');
    return old.length && v > Math.max(...old);
  });
};
export const BADGES = [
  { id: 'first', ic: '🌱', t: 'Erstes Workout', ok: count(1) },
  { id: 'w10', ic: '💪', t: '10 Workouts', ok: count(10) },
  { id: 'w25', ic: '🔥', t: '25 Workouts', ok: count(25) },
  { id: 'w50', ic: '🏅', t: '50 Workouts', ok: count(50) },
  { id: 'w100', ic: '🏆', t: '100 Workouts', ok: count(100) },
  { id: 'week', ic: '📅', t: 'Erstes Wochenziel erreicht', ok: (S) => weeks(S).some((w) => w.goal > 0 && w.done >= w.goal) },
  { id: 'streak4', ic: '⚡', t: '4 Wochen am Stück', ok: (S) => streak(S) >= 4 },
  { id: 'streak12', ic: '🚀', t: '12 Wochen am Stück', ok: (S) => streak(S) >= 12 },
  { id: 'min500', ic: '⏱️', t: '500 Trainingsminuten', ok: (S) => minutes(S) >= 500 },
  { id: 'min1000', ic: '⌛', t: '1000 Trainingsminuten', ok: (S) => minutes(S) >= 1000 },
  { id: 'var50', ic: '🧭', t: '50 verschiedene Übungen', ok: (S) => new Set(Object.keys(S.seen || {}).map((k) => k.replace('~', ''))).size >= 50 },
  { id: 'own', ic: '🛠️', t: 'Erstes eigenes Workout', ok: (S) => S.history.some((h) => h.custom) },
  { id: 'record', ic: '📈', t: 'Neuer Testrekord', ok: record },
];
// Erfolge, die mit diesem Stand neu dazukommen
export const newBadges = (S) => BADGES.filter((b) => !(S.badges || {})[b.id] && b.ok(S));
