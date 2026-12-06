// Courbe d'un exercice : charge actuelle, progression, graphique, historique, prochaine étape.

import { header } from './common.js';
import { WORKOUTS, allExercises } from '../data/workouts.js';
import { history, workKg, formatSets, nextStep, phaseFor } from '../training.js';
import { lineChart } from '../chart.js';
import { dec, esc, cap, dateShort, parseIso, daysBetween } from '../format.js';

export default {
  tab: 'seance',
  render(el, params) {
    const ex = allExercises().find((e) => e.id === params.id);
    if (!ex) { location.hash = '#/seance'; return; }
    // Réglages propres à la séance d'où l'on vient (ex. presse le mercredi ou le samedi)
    const from = WORKOUTS[params.from] ? params.from : ex.workout;
    const def = WORKOUTS[from].exercices.find((e) => e.id === ex.id) || ex;
    const h = history(ex.id);
    const byReps = def.pdc && h.every((x) => workKg(x.sets) === 0);
    const val = (x) => (byReps ? Math.max(...x.sets.map((s) => s.reps)) : workKg(x.sets));
    const unit = byReps ? (def.unite === 'sec' ? 's' : 'rép.') : 'kg';
    const p = phaseFor(new Date());

    let top = '<p class="card-text muted" style="margin-top:8px">Pas encore de séance pour cet exercice.</p>';
    if (h.length) {
      const cur = val(h[h.length - 1]);
      const first = val(h[0]);
      const diff = cur - first;
      const weeks = Math.round(daysBetween(parseIso(h[0].date), parseIso(h[h.length - 1].date)) / 7);
      const prog = h.length > 1
        ? `${diff >= 0 ? '+' : '−'}${dec(Math.abs(diff))} ${unit} ${weeks >= 1 ? `en ${weeks} semaine${weeks > 1 ? 's' : ''}` : 'depuis le début'}`
        : 'première séance';
      top = `
        <div class="big-row">
          <p class="big-num">${dec(cur)}<span class="big-unit">${unit}</span></p>
          <p class="big-side ${diff > 0 ? 'accent' : 'muted'}">${prog}</p>
        </div>
        ${lineChart({ points: h.map((x) => ({ date: x.date, y: val(x) })), height: 210 })}`;
    }

    el.innerHTML = header({
      back: { label: 'Séance', href: `#/seance?jour=${from}` },
      kicker: `${esc(cap(from))} · ${esc(WORKOUTS[from].nom.toLowerCase())}`,
      title: def.nom,
    }) + `
      ${def.precision ? `<p class="head-sub">${esc(def.precision)}</p>` : ''}
      <section class="card">
        <p class="label">${byReps ? 'Meilleure série' : 'Charge de travail'}</p>
        ${top}
      </section>
      ${h.length ? `
      <section class="card">
        <p class="label">Historique</p>
        <div class="list">
          ${h.slice().reverse().map((x) => `
            <div class="list-row"><span class="muted">${dateShort(parseIso(x.date))}</span><b>${formatSets(x.sets, def.unite)}</b></div>`).join('')}
        </div>
      </section>` : ''}
      <section class="card">
        <p class="label label--accent">Prochaine étape</p>
        <p class="card-text">${esc(nextStep(def, p.phase.id))}</p>
      </section>`;
  },
};
