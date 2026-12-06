// Logique d'entraînement : séries selon la phase, historique, records, progression.

import { getState } from './store.js';
import { WORKOUTS, DAY_KEYS, allExercises } from './data/workouts.js';
import { programInfo } from './program.js';
import { dec, isoDate } from './format.js';

export const round25 = (x) => Math.round(x / 2.5) * 2.5;

/** Séance prévue pour une date (null le dimanche). */
export function workoutKeyFor(date = new Date()) {
  const k = DAY_KEYS[date.getDay()];
  return WORKOUTS[k] ? k : null;
}

/** Phase applicable : avant le début, on est en reprise ; après la semaine 12, en bilan. */
export function phaseFor(date = new Date()) {
  const p = programInfo(date);
  return { ...p, week: p.before ? 1 : p.week };
}

/** Nombre de séries à faire pour un exercice selon la phase. */
export function targetSets(ex, phaseId) {
  switch (phaseId) {
    case 'reprise': return Math.min(ex.series, 3);
    case 'decharge':
    case 'bilan': return Math.ceil(ex.series / 2);
    default: return ex.series;
  }
}

/** Nombre d'exercices, de séries et durée estimée d'une séance. */
export function estimate(key, phaseId) {
  const w = WORKOUTS[key];
  let sets = 0; let secs = 10 * 60; // échauffement général
  for (const e of w.exercices) {
    const n = targetSets(e, phaseId);
    sets += n;
    secs += n * (60 + e.repos) + 120; // série + repos, plus installation
  }
  return { exercices: w.exercices.length, sets, minutes: Math.max(5, Math.round(secs / 300) * 5) };
}

export const exerciseById = (id) => allExercises().find((e) => e.id === id);

/** Séances passées où l'exercice a été fait, de la plus ancienne à la plus récente. */
export function history(exId) {
  const out = [];
  for (const w of getState().workouts) {
    const e = w.exercices.find((x) => x.id === exId);
    if (e && e.sets.length) out.push({ date: w.date, workoutId: w.id, sets: e.sets });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** La « meilleure » série : la plus lourde, puis le plus de répétitions. */
export function bestSet(sets) {
  return sets.reduce((b, s) => (!b || isBetter(s, b) ? s : b), null);
}
export function isBetter(a, b) {
  if (!b) return true;
  return a.kg > b.kg || (a.kg === b.kg && a.reps > b.reps);
}

export const workKg = (sets) => Math.max(...sets.map((s) => s.kg));
export const totalReps = (sets) => sets.reduce((t, s) => t + s.reps, 0);

/** Record personnel d'un exercice : { kg, reps, date } */
export function record(exId) {
  let rec = null;
  for (const h of history(exId)) {
    const b = bestSet(h.sets);
    if (isBetter(b, rec)) rec = { ...b, date: h.date };
  }
  return rec;
}

/**
 * Conseil pour la prochaine séance d'un exercice.
 * monte  : nouvelle charge si toutes les séries ont atteint le haut de la fourchette
 * stagne : charge −10 % si 3 séances de suite sans progrès
 */
export function advice(ex) {
  const h = history(ex.id);
  if (!h.length) return { last: null };
  const last = h[h.length - 1];
  const kg = workKg(last.sets);
  const res = { last, kg, monte: null, stagne: null };
  if (ex.pdc && kg === 0) return res; // au poids du corps : on progresse en répétitions
  const allTop = last.sets.length >= 2 && last.sets.every((s) => s.reps >= ex.max);
  if (allTop) {
    res.monte = kg + (ex.inc || 2.5);
    return res;
  }
  if (h.length >= 3) {
    const l3 = h.slice(-3);
    const sameKg = l3.every((x) => workKg(x.sets) === kg);
    if (sameKg && totalReps(l3[2].sets) <= totalReps(l3[0].sets)) {
      res.stagne = Math.max(0, round25(kg * 0.9));
    }
  }
  return res;
}

/** Charge et répétitions préremplies pour la prochaine série. */
export function prefill(ex, phaseId, doneSets = []) {
  if (doneSets.length) {
    const p = doneSets[doneSets.length - 1];
    return { kg: p.kg, reps: p.reps };
  }
  const a = advice(ex);
  let kg; let reps;
  if (!a.last) {
    kg = ex.pdc ? 0 : 20;
    reps = ex.min;
  } else if (a.monte) {
    kg = a.monte; reps = ex.min;
  } else {
    const first = a.last.sets[0];
    kg = a.stagne ?? a.kg;
    reps = Math.min(Math.max(first.reps, ex.min), ex.max);
  }
  if (phaseId === 'decharge' && kg > 0) kg = round25(kg * 0.9);
  return { kg, reps };
}

/** « 72,5 kg × 8, 8, 8 » · « 8, 8, 7 rép. » · « 45 s, 40 s » */
export function formatSets(sets, unite = 'reps') {
  if (!sets.length) return '';
  if (unite === 'sec') {
    const load = sets.some((s) => s.kg > 0) ? `${dec(workKg(sets))} kg · ` : '';
    return load + sets.map((s) => `${s.reps} s`).join(', ');
  }
  const groups = [];
  for (const s of sets) {
    const g = groups[groups.length - 1];
    if (g && g.kg === s.kg) g.reps.push(s.reps);
    else groups.push({ kg: s.kg, reps: [s.reps] });
  }
  return groups.map((g) => (g.kg > 0
    ? `${dec(g.kg)} kg × ${g.reps.join(', ')}`
    : `${g.reps.join(', ')} rép.`)).join(' · ');
}

/** « 72,5 kg × 8 » · « 8 répétitions » · « 60 s » */
export function formatSet(s, ex) {
  if (ex?.unite === 'sec') return s.kg > 0 ? `${dec(s.kg)} kg · ${s.reps} s` : `${s.reps} s`;
  if (s.kg > 0) return `${dec(s.kg)} kg × ${s.reps}`;
  return `${s.reps} répétitions`;
}

export const range = (ex) => (ex.min === ex.max ? `${ex.min}` : `${ex.min}-${ex.max}`) + (ex.unite === 'sec' ? ' s' : '');

/** « 2 min 30 » */
export function restLabel(sec) {
  const m = Math.floor(sec / 60); const s = sec % 60;
  if (!m) return `${s} s`;
  return s ? `${m} min ${s}` : `${m} min`;
}

/** Texte « Prochaine étape » de la courbe d'un exercice. */
export function nextStep(ex, phaseId) {
  const a = advice(ex);
  const n = targetSets(ex, phaseId);
  if (!a.last) return 'Fais une première séance pour lancer la courbe.';
  if (ex.unite === 'sec') return `Tiens ${ex.max} s sur ${n} séries, puis ajoute un disque sur le dos.`;
  if (ex.pdc && a.kg === 0) return `Vise ${n} séries de ${ex.max} répétitions, puis ajoute du lest.`;
  if (a.monte) return `Tu as atteint ${ex.max} répétitions partout : passe à ${dec(a.monte)} kg à la prochaine séance.`;
  if (a.stagne) return `3 séances sans progrès à ${dec(a.kg)} kg : redescends à ${dec(a.stagne)} kg (−10 %) et remonte.`;
  return `Reste à ${dec(a.kg)} kg jusqu’à ${n} séries de ${ex.max}, puis passe à ${dec(a.kg + (ex.inc || 2.5))} kg.`;
}

/** Séance enregistrée à cette date ? */
export const workoutOn = (date) => getState().workouts.find((w) => w.date === isoDate(date));
