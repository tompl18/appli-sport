import { header, todayKicker } from './common.js';
import { icon } from '../icons.js';
import { programInfo, startDate } from '../program.js';
import { getState } from '../store.js';
import { dateLong, esc, int, dec2, addDays } from '../format.js';
import { MOMENTS } from '../data/recipes.js';
import { recipeById, dayGoal, dayKeyOf, momentNow, eatenEntry, isSkipped } from '../meals.js';
import { dayTotals, waterFor } from '../nutrition.js';
import { streak, stepsOn, setSteps } from '../tracking.js';
import { numberSheet, toast } from '../ui.js';
import { WORKOUTS } from '../data/workouts.js';
import { workoutKeyFor, estimate, phaseFor, workoutOn } from '../training.js';
import { active, start } from '../session.js';
import { go, rerender } from '../nav.js';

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

const pct = (v, goal) => `${Math.min(100, Math.max(0, goal ? (v / goal) * 100 : 0))}%`;

function nutritionCard() {
  const today = new Date();
  const goal = dayGoal(today);
  const tot = dayTotals(today);
  const water = waterFor(today);
  const col = (left, unit, label, overLabel, done, g) => {
    const over = left < 0;
    return `<div class="left-col">
      <p class="left-num">${over ? `+${int(-left)}` : left}${unit}</p>
      <p class="left-lab">${over ? overLabel : label}</p>
      <div class="bar"><span style="width:${pct(done, g)}"></span></div>
    </div>`;
  };
  const kLeft = Math.round(goal.kcal - tot.kcal);
  const pLeft = Math.round(goal.prot - tot.prot);
  const eLeft = goal.eau - water;
  return `<a class="card nutri-card" href="#/nutrition">
    <div class="card-row">
      <p class="label">Nutrition</p>
      <p class="muted small-15">Objectif du jour ${int(goal.kcal)} kcal</p>
    </div>
    <div class="left-cols">
      ${col(kLeft < 0 ? kLeft : int(kLeft), '', 'kcal restantes', 'kcal en trop', tot.kcal, goal.kcal)}
      ${col(pLeft < 0 ? pLeft : pLeft, ' g', 'protéines restantes', 'g de protéines en plus', tot.prot, goal.prot)}
      ${eLeft <= 0 ? `<div class="left-col"><p class="left-num">${icon('check', 26)}</p><p class="left-lab">eau : objectif atteint</p><div class="bar"><span style="width:100%"></span></div></div>`
        : col(dec2(eLeft / 1000), ' L', 'd’eau restant', '', water, goal.eau)}
    </div>
  </a>`;
}

const WHEN = { matin: 'Ce matin', midi: 'Ce midi', collation: 'Collation', diner: 'Ce soir' };

/** Prochain repas prévu et pas encore mangé : aujourd'hui, sinon demain matin. */
function nextMeal() {
  const today = new Date();
  const plan = getState().plan;
  const dk = dayKeyOf(today);
  const from = MOMENTS.findIndex((m) => m.id === momentNow(today));
  for (const m of MOMENTS.slice(from)) {
    const slot = plan[dk]?.[m.id];
    if (slot && recipeById(slot.r) && !eatenEntry(m.id) && !isSkipped(m.id)) return { when: WHEN[m.id], dk, m: m.id, slot };
  }
  const tk = dayKeyOf(addDays(today, 1));
  for (const m of MOMENTS) {
    const slot = plan[tk]?.[m.id];
    if (slot && recipeById(slot.r)) return { when: `Demain ${m.id === 'diner' ? 'soir' : m.nom.toLowerCase()}`, dk: tk, m: m.id, slot };
  }
  return null;
}

function mealCard() {
  const n = nextMeal();
  if (!n) {
    return `<a class="card link-card" href="#/repas/planning">
      <span class="row-text"><span class="label">Prochain repas</span><span class="link-card-title">Rien de prévu · ouvrir le planning</span></span>
      ${icon('chevronRight', 20, 'row-chevron')}
    </a>`;
  }
  const r = recipeById(n.slot.r);
  return `<a class="card link-card" href="#/repas/recette?id=${r.id}&p=${n.slot.p || 1}&jour=${n.dk}&moment=${n.m}">
    <span class="row-text"><span class="label">${esc(n.when)}</span><span class="link-card-title">${esc(r.nom)}</span></span>
    ${icon('chevronRight', 20, 'row-chevron')}
  </a>`;
}

function stepsCard() {
  const n = stepsOn();
  const goal = getState().settings.pas;
  return `<section class="card steps-card">
    <div class="steps-main">
      <div class="card-row">
        <p class="label">Pas du jour</p>
        <p class="steps-num"><b>${n == null ? '—' : int(n)}</b> / ${int(goal)}</p>
      </div>
      <div class="bar"><span style="width:${pct(n || 0, goal)}"></span></div>
    </div>
    <button class="small-btn steps-btn" data-steps>Saisir</button>
  </section>`;
}

export default {
  tab: 'aujourdhui',
  render(el) {
    const p = programInfo();
    const gear = `<a class="icon-btn" href="#/reglages" aria-label="Réglages">${icon('gear', 24)}</a>`;

    const n = p.before || p.after ? 0 : streak();
    const badge = n >= 1
      ? `<p class="streak-badge">${icon('flame', 18)}${n} ${n > 1 ? 'semaines complètes' : 'semaine complète'} d’affilée</p>` : '';

    let prog = '';
    if (p.before) {
      prog = `<section class="card">
        <p class="label">Programme</p>
        <p class="card-title">J−${p.daysLeft}</p>
        <p class="muted">Reprise ${esc(dateLong(startDate()))}. Prépare ton sac.</p>
      </section>`;
    } else if (p.after) {
      prog = `<section class="card">
        <p class="label">Programme</p>
        <p class="card-title">Terminé</p>
        <p class="muted">Les 12 semaines sont bouclées. Bravo. Regarde ton bilan dans Suivi.</p>
      </section>`;
    }

    el.innerHTML = header({ kicker: todayKicker(), title: 'Aujourd’hui', right: gear })
      + badge + prog + seanceCard() + nutritionCard() + mealCard() + stepsCard();

    el.querySelector('[data-steps]').addEventListener('click', () => {
      const cur = stepsOn();
      numberSheet({
        title: 'Pas du jour',
        unit: 'pas',
        value: cur,
        mode: 'numeric',
        digits: 0,
        min: 0,
        max: 100000,
        note: 'L’appli ne peut pas lire l’app Santé : ouvre Santé › Résumé › Pas, puis tape le nombre ici.',
        onSave: (v) => { setSteps(v); toast('Pas enregistrés'); rerender(); },
        onDelete: () => { setSteps(null); rerender(); },
      });
    });
    el.querySelector('[data-start]')?.addEventListener('click', () => {
      const k = workoutKeyFor(new Date());
      if (!active()) start(k);
      go('seance/en-cours');
    });
  },
};
