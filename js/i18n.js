// HomeForm – Sprachen (Deutsch, Englisch, Spanisch)
// Der Code bleibt deutsch. Für Englisch/Spanisch:
//  1. Übungen (Name, Tipps, Griff) werden beim Start direkt in den Daten ersetzt (lang/ex-xx.js).
//  2. Alle übrigen Texte übersetzt ein Wörterbuch (lang/xx.js) beim Anzeigen: Jeder Textknoten im
//     Dokument wird nachgeschlagen. Schlüssel mit {} sind Muster, z. B. 'Getauscht: {}' → 'Swapped: {}'.
//     Eingesetzte Teile werden selbst wieder übersetzt. Im Ziel steht {} der Reihe nach oder {1}, {2} …
//  Logik und gespeicherte Daten bleiben deutsch, nur die Anzeige wechselt.
import { EXERCISES } from './exercises.js';

const LKEY = 'homeform.lang';
export const LANGS = { de: 'Deutsch', en: 'English', es: 'Español' };

function detect() {
  const s = localStorage.getItem(LKEY);
  if (s && LANGS[s]) return s;
  if (localStorage.getItem('homeform.v1')) return 'de'; // bestehende Nutzer bleiben bei Deutsch
  const n = (navigator.language || 'de').slice(0, 2).toLowerCase();
  return LANGS[n] ? n : 'de';
}
export const LANG = detect();
export const LOCALE = { de: 'de-DE', en: 'en-GB', es: 'es-ES' }[LANG];
export function setLang(l) {
  if (!LANGS[l] || l === LANG) return;
  localStorage.setItem(LKEY, l);
  location.reload();
}
// Dezimalzahl in der Schreibweise der Sprache (2,5 bzw. 2.5)
export const num = (n) => (LANG === 'en' ? String(n) : String(n).replace('.', ','));

const DICT = LANG === 'de' ? null : (await import(`./lang/${LANG}.js`)).default;
const EXT = LANG === 'de' ? null : (await import(`./lang/ex-${LANG}.js`)).default;

// ---- Übungen ----
if (EXT) {
  for (const e of EXERCISES) {
    const x = EXT[e.id];
    if (!x) continue;
    const [name, tips, griff] = x;
    if (name) e.name = name;
    if (tips && tips.length) e.tips = tips;
    if (griff) e.griff = griff;
  }
}

// ---- Wörterbuch ----
const EXACT = new Map();
const PATS = [];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
if (DICT) {
  for (const [k, v] of Object.entries(DICT)) {
    if (!k.includes('{}')) { EXACT.set(k, v); continue; }
    const parts = k.split('{}');
    const re = new RegExp('^' + parts.map(esc).join('([\\s\\S]*?)') + '$');
    PATS.push({ re, v, lit: parts.join('').length });
  }
  PATS.sort((a, b) => b.lit - a.lit); // genauere Muster zuerst
}
const fill = (v, caps) => {
  let i = 0;
  return v.replace(/\{(\d*)\}/g, (_, n) => (n ? caps[+n - 1] : caps[i++]) ?? '');
};
const CACHE = new Map();
const LETTER = /[A-Za-zÄÖÜäöüß]/;

export function tr(s) {
  if (!DICT || !s || !LETTER.test(s)) return s;
  const hit = CACHE.get(s);
  if (hit !== undefined) return hit;
  const r = trCore(s, 0);
  if (CACHE.size > 5000) CACHE.clear();
  CACHE.set(s, r);
  return r;
}
function trCore(s, depth) {
  // Leerraum am Rand behalten
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const [, a, core, b] = m;
  if (!core || !LETTER.test(core)) return s;
  return a + trInner(core, depth) + b;
}
function trInner(s, depth) {
  if (EXACT.has(s)) return EXACT.get(s);
  if (depth > 6) return s;
  for (const p of PATS) {
    const m = s.match(p.re);
    if (!m) continue;
    const caps = m.slice(1).map((c) => trCore(c, depth + 1));
    const r = fill(p.v, caps);
    if (r !== s) return r;
  }
  // Nummerierte Einträge wie „2. Kniebeugen in 1 Minute“ oder angehängte Teile wie „· Kniebeugen 30“
  const nm = s.match(/^(\d+\. |[·,] )([\s\S]+)$/);
  if (nm) {
    const r = trCore(nm[2], depth + 1);
    if (r !== nm[2]) return nm[1] + r;
  }
  // Satzzeichen am Ende abtrennen: „… nochmal.“ → Übersetzung von „… nochmal“ + „.“
  const pm = s.match(/^([\s\S]+?)([.:!])$/);
  if (pm) {
    const r = trCore(pm[1], depth + 1);
    if (r !== pm[1]) return r + pm[2];
  }
  // Listen wie „Rücken, Bizeps“ oder „30 Min. · Push“ stückweise übersetzen
  for (const sep of [' · ', ', ', ' / ']) {
    if (!s.includes(sep)) continue;
    const parts = s.split(sep);
    const out = parts.map((x) => trCore(x, depth + 1));
    if (out.some((x, i) => x !== parts[i])) return out.join(sep);
  }
  return s;
}

// ---- Anzeige automatisch übersetzen ----
const ATTRS = ['aria-label', 'title', 'placeholder'];
// Was wir selbst geschrieben haben, nicht nochmal übersetzen (sonst wird z. B. „So“ → „Do“ → „Ju“)
const DONE = new WeakMap();
function fixText(t) {
  const s = t.data;
  if (DONE.get(t) === s) return;
  const r = tr(s);
  DONE.set(t, r);
  if (r !== s) t.data = r;
}
function fixAttr(el, a) {
  const s = el.getAttribute(a);
  if (!s) return;
  const m = DONE.get(el) || {};
  if (m[a] === s) return;
  const r = tr(s);
  m[a] = r;
  DONE.set(el, m);
  if (r !== s) el.setAttribute(a, r);
}
function walk(n) {
  if (n.nodeType === 3) return fixText(n);
  if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
  for (const a of ATTRS) if (n.hasAttribute(a)) fixAttr(n, a);
  for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
}
if (DICT) {
  document.documentElement.lang = LANG;
  const obs = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') fixText(m.target);
      else if (m.type === 'attributes') fixAttr(m.target, m.attributeName);
      else m.addedNodes.forEach(walk);
    }
  });
  obs.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  walk(document.body);
  const oc = window.confirm.bind(window), oa = window.alert.bind(window);
  window.confirm = (msg) => oc(tr(String(msg)));
  window.alert = (msg) => oa(tr(String(msg)));
}
