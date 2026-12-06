import { header, todayKicker } from './common.js';
import { icon } from '../icons.js';
import { programInfo, startDate, TOTAL_WEEKS } from '../program.js';
import { dateLong, esc } from '../format.js';

const ETAPES = [
  ['Structure, design, Réglages, sauvegarde', true],
  ['Séances, chrono, courbes et records', false],
  ['Repas, planning et courses', false],
  ['Nutrition, favoris et scan', false],
  ['Suivi, bilan et écran Aujourd’hui complet', false],
];

export default {
  tab: 'aujourdhui',
  render(el) {
    const p = programInfo();
    const gear = `<a class="icon-btn" href="#/reglages" aria-label="Réglages">${icon('gear', 24)}</a>`;

    let big; let sub;
    if (p.before) {
      big = `J−${p.daysLeft}`;
      sub = `Reprise ${esc(dateLong(startDate()))}. Prépare ton sac.`;
    } else if (p.after) {
      big = 'Terminé';
      sub = 'Les 12 semaines sont bouclées. Bravo.';
    } else {
      big = `Semaine ${p.week} / ${TOTAL_WEEKS}`;
      sub = esc(p.phase.consigne);
    }

    el.innerHTML = header({ kicker: todayKicker(), title: 'Aujourd’hui', right: gear })
      + `
      <section class="card">
        <div class="card-row">
          <p class="label">Programme</p>
          <p class="label label--accent">${esc(p.phase.nom)}</p>
        </div>
        <p class="card-title">${big}</p>
        <p class="muted">${sub}</p>
      </section>

      <section class="card">
        <p class="label">Avancement de l’appli</p>
        <ol class="steps">
          ${ETAPES.map(([t, done], i) => `
            <li class="step ${done ? 'done' : ''}">
              <span class="step-dot">${done ? icon('check', 16) : i + 1}</span>
              <span>${esc(t)}</span>
            </li>`).join('')}
        </ol>
      </section>`;
  },
};
