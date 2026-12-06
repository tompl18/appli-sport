import { header } from './common.js';
import { icon } from '../icons.js';
import { WORKOUTS, WORKOUT_ORDER } from '../data/workouts.js';
import {
  workoutKeyFor, phaseFor, targetSets, estimate, advice, range, restLabel, workoutOn, round25,
} from '../training.js';
import { start, active, cancel } from '../session.js';
import { cap, dateLong, esc, kg } from '../format.js';
import { sheet, confirmDialog } from '../ui.js';
import { go, rerender } from '../nav.js';
import { startDate, TOTAL_WEEKS } from '../program.js';

function chooseWorkout(currentKey) {
  sheet({
    title: 'Choisir la séance',
    build(body, close) {
      body.innerHTML = `<div class="stack-8">${WORKOUT_ORDER.map((k) => {
        const w = WORKOUTS[k];
        return `<button class="pick ${k === currentKey ? 'pick--on' : ''}" data-k="${k}">
          <span class="pick-day">${cap(k)}</span>
          <span class="pick-name">${esc(w.nom)}${w.optionnelle ? ' <span class="muted">· optionnelle</span>' : ''}</span>
        </button>`;
      }).join('')}</div>`;
      body.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
        close();
        go(`seance?jour=${b.dataset.k}`);
      }));
    },
  });
}

/** Ligne « 72,5 kg / Monte à 75 kg » à droite d'un exercice. */
function rightInfo(ex, phaseId) {
  const a = advice(ex);
  if (!a.last) return { main: '—', sub: 'première fois', accent: false };
  if (ex.pdc && a.kg === 0) {
    const best = Math.max(...a.last.sets.map((s) => s.reps));
    return { main: ex.unite === 'sec' ? `${best} s` : `${best} rép.`, sub: 'dernière fois', accent: false };
  }
  if (phaseId === 'decharge') return { main: kg(a.kg), sub: `Décharge ${kg(round25(a.kg * 0.9))}`, accent: true };
  if (a.monte) return { main: kg(a.kg), sub: `Monte à ${kg(a.monte)}`, accent: true };
  if (a.stagne) return { main: kg(a.kg), sub: `Essaie ${kg(a.stagne)}`, accent: true };
  return { main: kg(a.kg), sub: 'dernière fois', accent: false };
}

export default {
  tab: 'seance',
  render(el, params) {
    const today = new Date();
    const plannedKey = workoutKeyFor(today);
    const key = WORKOUTS[params.jour] ? params.jour : plannedKey;
    const p = phaseFor(today);
    const act = active();
    const right = `
      <button class="link-btn" data-change>Changer</button>
      <a class="icon-btn" href="#/seance/mois" aria-label="Calendrier et records">${icon('calendar', 22)}</a>`;

    if (!key) {
      el.innerHTML = header({ kicker: esc(cap(dateLong(today))), title: 'Repos', right, rightOnKicker: true })
        + `<section class="card">
            <p class="label">Dimanche</p>
            <p class="card-text">Récupère : marche, étirements, bon sommeil. Si tu veux quand même t’entraîner, touche « Changer ».</p>
          </section>`;
      el.querySelector('[data-change]').addEventListener('click', () => chooseWorkout(null));
      return;
    }

    const w = WORKOUTS[key];
    const est = estimate(key, p.phase.id);
    const done = key === plannedKey ? workoutOn(today) : null;
    const isActive = act && act.key === key;
    const otherActive = act && act.key !== key;

    let phaseLine = `${esc(p.phase.nom)} · semaine ${p.week} / ${TOTAL_WEEKS}`;
    if (p.before) phaseLine = `${esc(p.phase.nom)} · début ${esc(dateLong(startDate()))}`;
    const extras = [];
    if (w.marche) extras.push(`Plus marche inclinée ${w.marche} min.`);
    if (w.optionnelle) extras.push('Séance optionnelle.');
    if (key !== plannedKey) extras.push(`Séance du ${key} choisie à la place de celle du jour.`);

    el.innerHTML = header({
      kicker: esc(cap(dateLong(today))),
      title: w.nom,
      right,
      rightOnKicker: true,
    }) + `
      <p class="head-sub">${est.exercices} exercices · ${est.sets} séries · environ ${est.minutes} min</p>
      <section class="card ${p.phase.id === 'decharge' ? 'card--accent' : ''}">
        <p class="label label--accent">${phaseLine}</p>
        <p class="card-text">${esc(p.phase.consigne)}${extras.length ? `<br><span class="muted">${esc(extras.join(' '))}</span>` : ''}</p>
      </section>
      ${done ? `<section class="card card--done">${icon('check', 20)}<span>Séance du jour enregistrée. Bravo.</span></section>` : ''}
      <ol class="ex-list">
        ${w.exercices.map((ex, i) => {
          const r = rightInfo(ex, p.phase.id);
          return `<li><a class="ex-card" href="#/seance/exercice?id=${ex.id}&from=${key}">
            <span class="ex-num">${i + 1}</span>
            <span class="ex-main">
              <span class="ex-name">${esc(ex.nom)}</span>
              <span class="ex-meta">${targetSets(ex, p.phase.id)} × ${range(ex)} · repos ${restLabel(ex.repos)}</span>
            </span>
            <span class="ex-right">
              <span class="ex-kg">${r.main}</span>
              <span class="ex-sub ${r.accent ? 'accent' : ''}">${esc(r.sub)}</span>
            </span>
          </a></li>`;
        }).join('')}
      </ol>
      ${isActive ? '<button class="text-btn danger" data-cancel>Abandonner la séance en cours</button>' : ''}
      <div class="action-bar">
        <button class="btn btn--primary" data-start>${isActive ? 'Reprendre la séance' : done ? 'Refaire la séance' : 'Commencer la séance'}</button>
      </div>`;

    document.body.classList.add('has-action');
    el.querySelector('[data-change]').addEventListener('click', () => chooseWorkout(key));
    el.querySelector('[data-start]').addEventListener('click', async () => {
      if (otherActive) {
        const ok = await confirmDialog({
          title: 'Séance en cours',
          message: `Une séance « ${WORKOUTS[act.key].nom} » est déjà commencée. L’abandonner pour démarrer celle-ci ?`,
          confirm: 'Abandonner et démarrer',
          danger: true,
        });
        if (!ok) return;
        cancel();
      }
      if (!isActive) start(key);
      go('seance/en-cours');
    });
    el.querySelector('[data-cancel]')?.addEventListener('click', async () => {
      const ok = await confirmDialog({
        title: 'Abandonner',
        message: 'Les séries déjà faites dans cette séance seront perdues.',
        confirm: 'Abandonner la séance',
        danger: true,
      });
      if (ok) { cancel(); rerender(); }
    });
    return () => document.body.classList.remove('has-action');
  },
};

