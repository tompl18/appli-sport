// Séance en cours : tout est enregistré à chaque action dans localStorage,
// pour ne rien perdre si l'iPhone se verrouille ou si l'appli se recharge.

import { getState, update } from './store.js';
import { WORKOUTS } from './data/workouts.js';
import { phaseFor, targetSets, exerciseById, bestSet, isBetter, record } from './training.js';
import { isoDate } from './format.js';

export const active = () => getState().active;

export function start(key) {
  const p = phaseFor(new Date());
  const w = WORKOUTS[key];
  update((s) => {
    s.active = {
      key,
      date: isoDate(),
      startedAt: Date.now(),
      phaseId: p.phase.id,
      week: p.week,
      plan: w.exercices.map((e) => ({ id: e.id, sets: targetSets(e, p.phase.id) })),
      idx: 0,
      log: {},
      warmup: [false, false],
      rest: null,
      draft: {},
    };
  });
}

/** L'exercice affiché, avec ses réglages du programme. */
export function currentExercise(a = active()) {
  const item = a.plan[a.idx];
  const def = WORKOUTS[a.key].exercices.find((e) => e.id === item.id);
  return { ...def, target: item.sets };
}

export function exerciseAt(a, i) {
  const item = a.plan[i];
  if (!item) return null;
  const def = WORKOUTS[a.key].exercices.find((e) => e.id === item.id);
  return { ...def, target: item.sets };
}

export const doneSets = (a, exId) => a.log[exId] || [];

export function setDraft(exId, draft) {
  update((s) => { s.active.draft[exId] = draft; });
}

export function goTo(i) {
  update((s) => { s.active.idx = Math.max(0, Math.min(i, s.active.plan.length - 1)); });
}

/** Valide une série, lance le repos, passe à l'exercice suivant si besoin. */
export function logSet(exId, set, restSec) {
  update((s) => {
    const a = s.active;
    (a.log[exId] ||= []).push({ kg: set.kg, reps: set.reps });
    delete a.draft[exId];
    const item = a.plan[a.idx];
    const isLastSet = a.log[exId].length >= item.sets;
    const isLastEx = a.idx >= a.plan.length - 1;
    if (!(isLastSet && isLastEx)) {
      a.rest = { endAt: Date.now() + restSec * 1000, dur: restSec * 1000, beeped: false };
    } else {
      a.rest = null;
    }
    if (isLastSet && !isLastEx) a.idx += 1;
  });
}

export function removeSet(exId, i) {
  update((s) => { s.active.log[exId]?.splice(i, 1); });
}

export function adjustRest(deltaSec) {
  update((s) => {
    const r = s.active.rest;
    if (!r) return;
    const now = Date.now();
    r.endAt = Math.max(now, r.endAt + deltaSec * 1000);
    if (deltaSec > 0) r.dur += deltaSec * 1000;
    r.beeped = false;
  });
}

export function skipRest() {
  update((s) => { s.active.rest = null; });
}

export function markBeeped() {
  update((s) => { if (s.active?.rest) s.active.rest.beeped = true; });
}

export function toggleWarmup(i) {
  update((s) => { s.active.warmup[i] = !s.active.warmup[i]; });
}

export function cancel() {
  update((s) => { s.active = null; });
}

/** Résumé de la séance en cours (pour l'écran de fin). */
export function summary(a = active()) {
  let sets = 0; let volume = 0; const planned = a.plan.reduce((t, p) => t + p.sets, 0);
  const records = [];
  for (const item of a.plan) {
    const done = a.log[item.id] || [];
    sets += done.length;
    const ex = exerciseById(item.id);
    if (ex.unite !== 'sec') volume += done.reduce((t, x) => t + x.kg * x.reps, 0);
    if (!done.length) continue;
    const prev = record(item.id);
    const best = bestSet(done);
    if (prev && isBetter(best, prev)) records.push({ ex, set: best });
  }
  const minutes = Math.max(1, Math.round((Date.now() - a.startedAt) / 60000));
  return { sets, planned, volume, records, minutes };
}

/** Enregistre la séance terminée dans l'historique. */
export function finish({ energie, sommeil, marche, note }) {
  const a = active();
  const sum = summary(a);
  update((s) => {
    s.workouts.push({
      id: `w${a.startedAt}`,
      date: a.date,
      workout: a.key,
      week: a.week,
      phase: a.phaseId,
      start: new Date(a.startedAt).toISOString(),
      minutes: sum.minutes,
      exercices: a.plan
        .map((p) => ({ id: p.id, sets: a.log[p.id] || [] }))
        .filter((e) => e.sets.length),
      volume: Math.round(sum.volume),
      energie, sommeil, marche, note,
    });
    s.active = null;
  });
}
