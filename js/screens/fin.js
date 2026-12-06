// Fin de séance : durée, séries, volume, records battus, ressenti, marche, note.

import { icon } from '../icons.js';
import { WORKOUTS, DAY_KEYS } from '../data/workouts.js';
import { active, summary, finish } from '../session.js';
import { formatSet } from '../training.js';
import { int, esc, cap, addDays } from '../format.js';
import { go } from '../nav.js';
import { toast } from '../ui.js';

/** Texte sous « Marche inclinée faite ». */
function walkHint(key) {
  const w = WORKOUTS[key];
  if (w.marche) return `${w.marche} min prévues aujourd’hui`;
  const today = new Date();
  for (let i = 1; i <= 6; i += 1) {
    const d = addDays(today, i);
    const nk = DAY_KEYS[d.getDay()];
    if (WORKOUTS[nk]?.marche) {
      const when = i === 1 ? 'demain' : nk;
      return `Facultative le ${key} · prévue ${when}, ${WORKOUTS[nk].marche} min`;
    }
  }
  return 'Facultative aujourd’hui';
}

export default {
  tab: null,
  render(el) {
    const a = active();
    if (!a) { go('seance'); return undefined; }
    const w = WORKOUTS[a.key];
    const s = summary(a);
    const form = { energie: 0, sommeil: 0 };

    const scale = (name) => `
      <div class="scale-row">
        <span class="scale-name">${name === 'energie' ? 'Énergie' : 'Sommeil'}</span>
        <div class="scale" role="radiogroup" aria-label="${name}">
          ${[1, 2, 3, 4, 5].map((n) => `<button class="scale-btn" data-scale="${name}" data-v="${n}" role="radio" aria-checked="false">${n}</button>`).join('')}
        </div>
      </div>`;

    el.innerHTML = `
      <header class="screen-head">
        <p class="kicker kicker--accent">Séance terminée</p>
        <h1 class="screen-title">${esc(w.nom)}</h1>
      </header>
      <div class="stats-3">
        <div class="stat"><p class="stat-num">${s.minutes} min</p><p class="stat-lab">durée</p></div>
        <div class="stat"><p class="stat-num">${s.sets} / ${s.planned}</p><p class="stat-lab">séries</p></div>
        <div class="stat"><p class="stat-num">${int(s.volume)}</p><p class="stat-lab">kg de volume</p></div>
      </div>

      ${s.records.length ? `
      <section class="card card--accent">
        <p class="label label--accent">${s.records.length} record${s.records.length > 1 ? 's' : ''} battu${s.records.length > 1 ? 's' : ''}</p>
        <div class="list">
          ${s.records.map((r) => `<div class="list-row"><span>${esc(r.ex.nom)}</span><b>${formatSet(r.set, r.ex)}</b></div>`).join('')}
        </div>
      </section>` : ''}

      <section class="card">
        <p class="label">Ressenti</p>
        ${scale('energie')}
        ${scale('sommeil')}
      </section>

      <label class="card check-card">
        <input type="checkbox" class="checkbox" data-walk>
        <span class="row-text">
          <span class="check-title">Marche inclinée faite</span>
          <span class="row-sub">${esc(cap(walkHint(a.key)))}</span>
        </span>
      </label>

      <label class="card note-card">
        <span class="label">Note de séance</span>
        <textarea class="note-input" rows="2" maxlength="500" placeholder="Ex. épaule droite un peu raide" data-note></textarea>
      </label>

      <div class="action-bar action-bar--solo">
        <button class="btn btn--primary" data-save>Enregistrer la séance</button>
      </div>
      <div class="fin-back"><a class="text-btn" href="#/seance/en-cours">${icon('chevronLeft', 18)}Revenir à la séance</a></div>`;

    document.body.classList.add('has-action');

    el.querySelectorAll('[data-scale]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.scale;
      form[k] = Number(b.dataset.v);
      el.querySelectorAll(`[data-scale="${k}"]`).forEach((x) => {
        const on = Number(x.dataset.v) === form[k];
        x.classList.toggle('on', on);
        x.setAttribute('aria-checked', String(on));
      });
    }));
    el.querySelector('[data-save]').addEventListener('click', () => {
      finish({
        energie: form.energie || null,
        sommeil: form.sommeil || null,
        marche: el.querySelector('[data-walk]').checked,
        note: el.querySelector('[data-note]').value.trim(),
      });
      toast('Séance enregistrée');
      go(`seance?jour=${a.key}`);
    });
    return () => document.body.classList.remove('has-action');
  },
};
