// Mois et records : calendrier des séances et records personnels.

import { icon } from '../icons.js';
import { getState } from '../store.js';
import { allExercises, WORKOUTS, DAY_KEYS } from '../data/workouts.js';
import { record, formatSet } from '../training.js';
import { startDate } from '../program.js';
import { monthName, isoDate, addDays, dateShort, dateLong, parseIso, esc } from '../format.js';

export default {
  tab: 'seance',
  render(el, params) {
    const today = new Date();
    const [y, m] = (params.m || '').split('-').map(Number);
    const month = y && m ? new Date(y, m - 1, 1) : new Date(today.getFullYear(), today.getMonth(), 1);
    const prev = new Date(month.getFullYear(), month.getMonth() - 1, 1);
    const next = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    const key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}`;

    const workouts = getState().workouts;
    const doneDates = new Set(workouts.map((w) => w.date));
    const start = startDate();
    const todayIso = isoDate(today);
    const startIso = isoDate(start);

    // Grille du lundi au dimanche
    const offset = (month.getDay() + 6) % 7;
    const first = addDays(month, -offset);
    const lastOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const cells = Math.ceil((offset + lastOfMonth.getDate()) / 7) * 7;
    let grid = '';
    for (let i = 0; i < cells; i += 1) {
      const d = addDays(first, i);
      const iso = isoDate(d);
      const inMonth = d.getMonth() === month.getMonth();
      const planned = WORKOUTS[DAY_KEYS[d.getDay()]] && !WORKOUTS[DAY_KEYS[d.getDay()]].optionnelle;
      let cls = 'day';
      if (!inMonth) cls += ' day--out';
      if (doneDates.has(iso)) cls += ' day--done';
      else if (inMonth && planned && iso >= startIso && iso < todayIso) cls += ' day--missed';
      else if (iso < todayIso) cls += ' day--past';
      if (iso === todayIso) cls += ' day--today';
      grid += `<span class="${cls}">${d.getDate()}</span>`;
    }

    const recs = allExercises()
      .map((ex) => ({ ex, rec: record(ex.id) }))
      .filter((r) => r.rec);

    const count = workouts.length;
    el.innerHTML = `
      <header class="screen-head">
        <a class="back" href="#/seance">${icon('chevronLeft', 22)}<span>Séance</span></a>
        <div class="screen-head-row">
          <div class="screen-head-main">
            <p class="kicker">${count} séance${count > 1 ? 's' : ''} depuis le ${esc(dateLong(start).replace(/^\S+ /, ''))}</p>
            <h1 class="screen-title">${monthName(month.getMonth())}${month.getFullYear() !== today.getFullYear() ? ` ${month.getFullYear()}` : ''}</h1>
          </div>
          <div class="screen-head-right">
            <a class="icon-btn" href="#/seance/mois?m=${key(prev)}" aria-label="Mois précédent">${icon('chevronLeft', 22)}</a>
            <a class="icon-btn" href="#/seance/mois?m=${key(next)}" aria-label="Mois suivant">${icon('chevronRight', 22)}</a>
          </div>
        </div>
      </header>
      <section class="card cal">
        <div class="cal-grid">
          ${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d) => `<span class="cal-head">${d}</span>`).join('')}
          ${grid}
        </div>
        <div class="cal-legend">
          <span><i class="lg lg--done"></i>Faite</span>
          <span><i class="lg lg--missed"></i>Manquée</span>
          <span><i class="lg lg--today"></i>Aujourd’hui</span>
        </div>
      </section>
      <section class="card">
        <p class="label">Records personnels</p>
        ${recs.length ? `<div class="list">
          ${recs.map(({ ex, rec }) => `
            <a class="list-row list-row--2" href="#/seance/exercice?id=${ex.id}">
              <span class="row-text"><span class="row-label">${esc(ex.nom)}</span><span class="row-sub">${dateShort(parseIso(rec.date))}</span></span>
              <b class="${rec.kg > 0 ? 'accent' : ''} rec-val">${formatSet(rec, ex)}</b>
            </a>`).join('')}
        </div>` : '<p class="card-text muted" style="margin-top:8px">Tes records apparaîtront après ta première séance.</p>'}
      </section>`;
  },
};
