// Calendrier du programme : semaine en cours (1 à 12) et phase.

import { getState } from './store.js';
import { parseIso, daysBetween } from './format.js';

export const PHASES = [
  { id: 'reprise', nom: 'Reprise', de: 1, a: 3, consigne: '3 séries maximum par exercice, 2 à 3 répétitions en réserve.' },
  { id: 'construction', nom: 'Construction', de: 4, a: 7, consigne: 'Séries du programme, 1 à 2 répétitions en réserve.' },
  { id: 'decharge', nom: 'Décharge', de: 8, a: 8, consigne: 'Moitié des séries, charges −10 %. On récupère.' },
  { id: 'intensification', nom: 'Intensification', de: 9, a: 11, consigne: 'Séries du programme, dernière série proche de l’échec.' },
  { id: 'bilan', nom: 'Bilan', de: 12, a: 12, consigne: 'Moitié des séries. On mesure les progrès.' },
];

export const TOTAL_WEEKS = 12;

export function startDate() {
  return parseIso(getState().settings.debut);
}

/** Infos sur la position dans le programme à une date donnée. */
export function programInfo(date = new Date()) {
  const diff = daysBetween(startDate(), date);
  if (diff < 0) {
    return { before: true, daysLeft: -diff, week: 0, phase: PHASES[0] };
  }
  const raw = Math.floor(diff / 7) + 1;
  const week = Math.min(raw, TOTAL_WEEKS);
  const phase = PHASES.find((p) => week >= p.de && week <= p.a);
  return { before: false, after: raw > TOTAL_WEEKS, week, rawWeek: raw, phase };
}
