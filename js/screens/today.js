import { header, todayKicker } from './common.js';
import { icon } from '../icons.js';
import { programInfo, startDate, TOTAL_WEEKS } from '../program.js';
import { dateLong, esc } from '../format.js';
import { WORKOUTS } from '../data/workouts.js';
import { workoutKeyFor, estimate, phaseFor, workoutOn } from '../training.js';
import { active, start } from '../session.js';
import { go } from '../nav.js';

const ETAPES = [
  ['Structure, design, Réglages, sauvegarde', true],
  ['Séances, chrono, courbes et records', true],
  ['Repas, planning et courses', false],
  ['Nutrition, favoris et scan', false],
  ['Suivi, bilan et écran Aujourd’hui complet', false],
];

function seanceCard() {
  const today = new Date();
  const key = workoutKeyFor(today);
  const p = phaseFor(today);
  if (!key) {
    return `<section class="card">
      <p class="label">Séance du jour</p>
      <p class="card-title">Repos</p>
      <p class="muted">Dimanche : récupère. Marche, étirements, sommeil.</p>
    </section>`;
  }
  const w = WORKOUTS[key];
  const est = estimate(key, p.phase.id);
  const act = active();
  const done = workoutOn(today);
  let btn = '<button class="btn btn--primary" data-start>Commencer la séance</button>';
  if (act) btn = '<button class="btn btn--primary" data-start>Reprendre la séance</button>';
  else if (done) btn = '<a class="btn btn--secondary" href="#/seance">Séance faite · voir le détail</a>';
  return `<section class="card">
    <div class="card-row">
      <p class="label">Séance du jour</p>
      <p class="label label--accent">${esc(p.phase.nom)}</p>
    </div>
    <p class="card-title">${esc(w.nom)}</p>
    <p class="muted card-meta">${est.exercices} exercices · ${est.sets} séries · environ ${est.minutes} min${w.optionnelle ? ' · optionnelle' : ''}</p>
    ${btn}
  </section>`;
}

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

      ${seanceCard()}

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
    el.querySelector('[data-start]')?.addEventListener('click', () => {
      const k = workoutKeyFor(new Date());
      if (!active()) start(k);
      go('seance/en-cours');
    });
  },
};
