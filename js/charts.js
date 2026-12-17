// HomeForm – kleine SVG-Diagramme fürs Profil (ohne Bibliothek)
// Balken: Workouts pro Woche (Ziel erreicht = Akzentfarbe, sonst grau) mit Zielmarke.
// Linien: Testergebnisse über die Zeit, je Test ein eigenes kleines Diagramm (eigene Einheit, eine Achse).
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// weeks: [{ label, done, goal, tip }] älteste zuerst
export function weekBars(weeks) {
  const W = 320, H = 124, top = 18, bottom = 22, gap = 8;
  const max = Math.max(1, ...weeks.map((w) => Math.max(w.done, w.goal)));
  const bw = (W - gap * (weeks.length - 1)) / weeks.length;
  const y = (v) => top + (H - top - bottom) * (1 - v / max);
  const base = H - bottom;
  const out = [`<line x1="0" x2="${W}" y1="${base}" y2="${base}" class="ch-axis"/>`];
  weeks.forEach((w, i) => {
    const x = i * (bw + gap), ok = w.goal > 0 && w.done >= w.goal, h = base - y(w.done);
    if (w.done > 0) {
      const r = Math.min(4, bw / 2, h);
      // oben abgerundet, unten gerade auf der Grundlinie
      out.push(`<path class="ch-bar${ok ? ' ok' : ''}" d="M${x} ${base} V${base - h + r} Q${x} ${base - h} ${x + r} ${base - h} H${x + bw - r} Q${x + bw} ${base - h} ${x + bw} ${base - h + r} V${base} Z"/>`);
    }
    if (w.goal > 0) out.push(`<line class="ch-goal" x1="${x - 2}" x2="${x + bw + 2}" y1="${y(w.goal)}" y2="${y(w.goal)}"/>`);
    if (i === weeks.length - 1 || w.done === max) out.push(`<text class="ch-val" x="${x + bw / 2}" y="${Math.min(y(w.done), w.goal ? y(w.goal) : 1e9) - 5}">${w.done}</text>`);
    out.push(`<text class="ch-lab" x="${x + bw / 2}" y="${H - 6}">${esc(w.label)}</text>`);
    out.push(`<rect class="ch-hit" data-act="tip" x="${x - gap / 2}" y="0" width="${bw + gap}" height="${H}" data-v="${esc(w.tip)}"/>`);
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Workouts pro Woche">${out.join('')}</svg>`;
}

// points: [{ v, label, tip }] älteste zuerst
export function testLine(points, fresh = false) {
  const W = 320, H = 92, padX = 18, top = 18, bottom = 20;
  const vals = points.map((p) => p.v);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi === lo) { hi += 1; lo = Math.max(0, lo - 1); }
  const x = (i) => (points.length === 1 ? W / 2 : padX + (W - 2 * padX) * (i / (points.length - 1)));
  const y = (v) => top + (H - top - bottom) * (1 - (v - lo) / (hi - lo));
  const out = [`<line x1="0" x2="${W}" y1="${H - bottom + 6}" y2="${H - bottom + 6}" class="ch-axis"/>`];
  if (points.length > 1) out.push(`<polyline class="ch-line" points="${points.map((p, i) => `${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')}"/>`);
  points.forEach((p, i) => {
    out.push(`<circle class="ch-dot${fresh && i === points.length - 1 ? ' new' : ''}" cx="${x(i)}" cy="${y(p.v)}" r="4.5"/>`);
    // Nur erster und letzter Wert beschriftet, sonst wird es unruhig
    if (i === 0 || i === points.length - 1) {
      const anchor = points.length === 1 ? 'middle' : i === 0 ? 'start' : 'end';
      out.push(`<text class="ch-val" text-anchor="${anchor}" x="${x(i) + (anchor === 'start' ? -4 : anchor === 'end' ? 4 : 0)}" y="${y(p.v) - 9}">${p.v}</text>`);
      out.push(`<text class="ch-lab" text-anchor="${anchor}" x="${x(i) + (anchor === 'start' ? -4 : anchor === 'end' ? 4 : 0)}" y="${H - 2}">${esc(p.label)}</text>`);
    }
    out.push(`<rect class="ch-hit" data-act="tip" x="${x(i) - 16}" y="0" width="32" height="${H}" data-v="${esc(p.tip)}"/>`);
  });
  return `<svg class="chart sm" viewBox="0 0 ${W} ${H}" role="img">${out.join('')}</svg>`;
}
