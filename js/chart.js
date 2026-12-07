// Petit graphique en courbe, dessiné en SVG (pas de bibliothèque).

import { dec, dateShort, parseIso } from './format.js';

function niceStep(span) {
  for (const s of [0.5, 1, 2.5, 5, 10, 25, 50, 100]) {
    if (span / s <= 2) return s;
  }
  return 200;
}

/**
 * points : [{ date: 'AAAA-MM-JJ', y }]  ·  dots : points secondaires gris (facultatif)
 * Renvoie le code SVG.
 */
export function lineChart({ points, dots = [], height = 200, unit = '', markers = 'all', xLabels = 'auto', step: fixedStep }) {
  const W = 328; const H = height;
  const padL = 14; const padR = 48; const padT = 16; const padB = 34;
  const all = [...points, ...dots];
  if (!points.length) return '';
  const ys = all.map((p) => p.y);
  let min = Math.min(...ys); let max = Math.max(...ys);
  if (max - min < 2) { const pad = (2 - (max - min)) / 2; min -= pad; max += pad; }
  const step = fixedStep || niceStep(max - min);
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;

  const t = (d) => parseIso(d).getTime();
  const t0 = t(all.reduce((a, p) => (p.date < a ? p.date : a), all[0].date));
  const t1 = t(all.reduce((a, p) => (p.date > a ? p.date : a), all[0].date));
  const x = (d) => (t1 === t0 ? padL + (W - padL - padR) / 2 : padL + ((t(d) - t0) / (t1 - t0)) * (W - padL - padR));
  const y = (v) => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB);

  let grid = '';
  for (let v = lo; v <= hi + 1e-9; v += step) {
    grid += `<line x1="${padL - 14}" x2="${W - padR + 8}" y1="${y(v)}" y2="${y(v)}" class="ch-grid"/>`
      + `<text x="${W - 4}" y="${y(v) + 5}" class="ch-ylab" text-anchor="end">${dec(v)}${unit}</text>`;
  }

  // Étiquettes de dates : au plus 4, réparties
  const n = points.length;
  const idx = xLabels === 'ends' ? [0, n - 1] : n <= 4 ? points.map((_, i) => i) : [0, Math.round((n - 1) / 3), Math.round((2 * (n - 1)) / 3), n - 1];
  const xl = [...new Set(idx)].map((i) => {
    const p = points[i];
    const anchor = n === 1 ? 'middle' : i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
    const dx = anchor === 'start' ? -6 : anchor === 'end' ? 6 : 0;
    return `<text x="${x(p.date) + dx}" y="${H - 8}" class="ch-xlab" text-anchor="${anchor}">${dateShort(parseIso(p.date))}</text>`;
  }).join('');

  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)} ${y(p.y).toFixed(1)}`).join(' ');
  const dotsSvg = dots.map((p) => `<circle cx="${x(p.date)}" cy="${y(p.y)}" r="3" class="ch-dot"/>`).join('');
  const pts = points.map((p, i) => (markers === 'last' && i !== n - 1 ? '' : `<circle cx="${x(p.date)}" cy="${y(p.y)}" r="${i === n - 1 ? 7 : 5}" class="ch-pt"/>`)).join('');

  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe">${grid}${dotsSvg}<path d="${path}" class="ch-line"/>${pts}${xl}</svg>`;
}
