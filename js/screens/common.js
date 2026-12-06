// Morceaux d'écran réutilisés : en-tête, carte « bientôt disponible ».

import { esc, cap, dateLong } from '../format.js';
import { icon } from '../icons.js';
import { programInfo } from '../program.js';

/**
 * En-tête d'écran.
 * kicker : petite ligne au-dessus du titre · back : { label, href } · right : HTML à droite.
 */
export function header({ kicker = '', title, back, right = '', titleClass = '', rightOnKicker = false }) {
  if (rightOnKicker) {
    return `
    <header class="screen-head">
      <div class="kicker-row"><p class="kicker">${kicker}</p><div class="screen-head-right">${right}</div></div>
      <h1 class="screen-title ${titleClass}">${esc(title)}</h1>
    </header>`;
  }
  return `
    <header class="screen-head ${back ? 'has-back' : ''}">
      ${back ? `<a class="back" href="${back.href}">${icon('chevronLeft', 22)}<span>${esc(back.label)}</span></a>` : ''}
      <div class="screen-head-row">
        <div class="screen-head-main">
          ${kicker ? `<p class="kicker">${kicker}</p>` : ''}
          <h1 class="screen-title ${titleClass}">${esc(title)}</h1>
        </div>
        ${right ? `<div class="screen-head-right">${right}</div>` : ''}
      </div>
    </header>`;
}

/** « Lundi 28 décembre · semaine 4 » */
export function todayKicker(date = new Date()) {
  const p = programInfo(date);
  let suffix;
  if (p.before) suffix = p.daysLeft === 1 ? 'reprise demain' : `reprise dans ${p.daysLeft} jours`;
  else if (p.after) suffix = 'programme terminé';
  else suffix = `semaine ${p.week}`;
  return `${esc(cap(dateLong(date)))} · ${suffix}`;
}

export function soon(step, what) {
  return `
    <section class="card card--soon">
      <p class="label">Étape ${step}</p>
      <p class="soon-title">Bientôt ici</p>
      <p class="muted">${esc(what)}</p>
    </section>`;
}
