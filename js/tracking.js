// Suivi : pesées, moyenne sur 7 jours, projection, mensurations, pas,
// semaines complètes et bilan d'une semaine.

import { getState, update } from './store.js';
import { programInfo, startDate, TOTAL_WEEKS } from './program.js';
import { weekStart, journalFor } from './meals.js';
import { waterFor } from './nutrition.js';
import { exerciseById, bestSet, isBetter } from './training.js';
import { isoDate, parseIso, addDays, daysBetween } from './format.js';

const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
export const round1 = (x) => Math.round(x * 10) / 10;

// --- Poids ---

/** Pesées triées : [{ date, y }] */
export function weighIns() {
  return Object.entries(getState().poids)
    .map(([date, y]) => ({ date, y }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

export const weightOn = (date = new Date()) => getState().poids[isoDate(date)] ?? null;

export function setWeight(kg, date = new Date()) {
  const k = isoDate(date);
  update((s) => { if (kg == null) delete s.poids[k]; else s.poids[k] = kg; });
}

/** Moyenne des pesées des 7 jours qui finissent à cette date (null si aucune). */
export function avg7(date, list = weighIns()) {
  const end = isoDate(date); const from = isoDate(addDays(date, -6));
  return avg(list.filter((p) => p.date >= from && p.date <= end).map((p) => p.y));
}

/** Moyenne actuelle : celle d'aujourd'hui, sinon celle de la dernière pesée. */
export function currentAvg(today = new Date()) {
  const list = weighIns();
  if (!list.length) return null;
  const a = avg7(today, list);
  if (a != null) return { value: a, date: isoDate(today) };
  const last = list[list.length - 1];
  return { value: avg7(parseIso(last.date), list), date: last.date };
}

/** Points de la courbe : pesées (gris) et moyenne sur 7 jours à chaque pesée (accent). */
export function weightCurve() {
  const list = weighIns();
  return {
    dots: list,
    line: list.map((p) => ({ date: p.date, y: round1(avg7(parseIso(p.date), list)) })),
  };
}

/** Fin du programme : dimanche de la semaine 12. */
export const programEnd = () => addDays(startDate(), TOTAL_WEEKS * 7 - 1);

/**
 * Projection à la fin de la semaine 12, d'après la tendance des 3 dernières semaines
 * (droite de régression sur les pesées). null s'il n'y a pas assez de pesées.
 */
export function projection(today = new Date()) {
  const list = weighIns();
  if (!list.length) return null;
  const lastDate = parseIso(list[list.length - 1].date);
  const from = isoDate(addDays(lastDate, -20));
  const pts = list.filter((p) => p.date >= from);
  const end = programEnd();
  if (pts.length < 4 || daysBetween(today, end) < 1) return null;
  const xs = pts.map((p) => daysBetween(lastDate, parseIso(p.date)));
  if (Math.max(...xs) - Math.min(...xs) < 7) return null; // au moins une semaine d'écart
  const mx = avg(xs); const my = avg(pts.map((p) => p.y));
  let num = 0; let den = 0;
  xs.forEach((x, i) => { num += (x - mx) * (pts[i].y - my); den += (x - mx) ** 2; });
  const slope = den ? num / den : 0; // kg par jour
  const value = my + slope * (daysBetween(lastDate, end) - mx);
  return { value: round1(value), date: end, perWeek: slope * 7 };
}

// --- Mensurations ---

export const MESURES = [
  { id: 'taille', nom: 'Tour de taille' },
  { id: 'poitrine', nom: 'Poitrine' },
  { id: 'bras', nom: 'Bras' },
];

/** Dernière valeur et première valeur de chaque mensuration. */
export function measures() {
  const entries = Object.entries(getState().mesures).sort(([a], [b]) => (a < b ? -1 : 1));
  const out = {};
  for (const m of MESURES) {
    const vals = entries.filter(([, v]) => Number.isFinite(v[m.id])).map(([date, v]) => ({ date, v: v[m.id] }));
    out[m.id] = vals.length ? { first: vals[0], last: vals[vals.length - 1] } : null;
  }
  return { list: entries, byId: out, lastDate: entries.length ? entries[entries.length - 1][0] : null };
}

export function setMeasures(vals, date = new Date()) {
  const k = isoDate(date);
  update((s) => {
    const clean = Object.fromEntries(Object.entries(vals).filter(([, v]) => Number.isFinite(v)));
    if (Object.keys(clean).length) s.mesures[k] = clean; else delete s.mesures[k];
  });
}

// --- Pas ---

export const stepsOn = (date = new Date()) => getState().pas[isoDate(date)] ?? null;
export function setSteps(n, date = new Date()) {
  const k = isoDate(date);
  update((s) => { if (n == null) delete s.pas[k]; else s.pas[k] = n; });
}

// --- Semaines (du lundi au dimanche) ---

export const workoutsBetween = (from, to) => getState().workouts
  .filter((w) => w.date >= isoDate(from) && w.date <= isoDate(to));

/** Jours (0 = lundi … 6 = dimanche) où une séance a été faite. */
export function weekDaysDone(monday) {
  const done = new Set();
  for (const w of workoutsBetween(monday, addDays(monday, 6))) {
    done.add(daysBetween(monday, parseIso(w.date)));
  }
  return done;
}

/** Semaine complète : 5 séances faites du lundi au vendredi. */
export function isComplete(monday) {
  const d = weekDaysDone(monday);
  return [0, 1, 2, 3, 4].every((i) => d.has(i));
}

/** Nombre de semaines complètes d'affilée, jusqu'à la semaine en cours (incluse si déjà complète). */
export function streak(today = new Date()) {
  const first = weekStart(startDate());
  let monday = weekStart(today);
  let n = 0;
  if (isComplete(monday)) n += 1;
  monday = addDays(monday, -7);
  while (monday >= first && isComplete(monday)) {
    n += 1;
    monday = addDays(monday, -7);
  }
  return n;
}

/** Semaine du programme d'un lundi (1 à 12, 0 avant le début). */
export const weekNumber = (monday) => {
  const p = programInfo(addDays(monday, 6));
  return p.before ? 0 : (p.rawWeek || p.week);
};

/** Moyenne des pesées d'une semaine. */
export const weekWeight = (monday) => avg(weighIns()
  .filter((p) => p.date >= isoDate(monday) && p.date <= isoDate(addDays(monday, 6)))
  .map((p) => p.y));

/** Records battus pendant la semaine : la meilleure série dépasse toutes les séances d'avant. */
function weekRecords(monday) {
  const from = isoDate(monday); const to = isoDate(addDays(monday, 6));
  const all = [...getState().workouts].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const best = {}; const recs = {};
  for (const w of all) {
    if (w.date > to) break;
    for (const e of w.exercices) {
      const b = bestSet(e.sets);
      if (!b) continue;
      if (w.date >= from && best[e.id] && isBetter(b, best[e.id])) {
        if (!recs[e.id] || isBetter(b, recs[e.id].set)) recs[e.id] = { ex: exerciseById(e.id), set: b };
      }
      if (isBetter(b, best[e.id])) best[e.id] = b;
    }
  }
  return Object.values(recs).filter((r) => r.ex);
}

/** Tout ce qu'il faut pour l'écran Bilan d'une semaine. */
export function weekReport(monday, today = new Date()) {
  const sunday = addDays(monday, 6);
  const s = getState().settings;
  const ws = workoutsBetween(monday, sunday);
  const prevWs = workoutsBetween(addDays(monday, -7), addDays(monday, -1));
  const daysDone = weekDaysDone(monday);
  const volume = ws.reduce((t, w) => t + (w.volume || 0), 0);
  const prevVolume = prevWs.reduce((t, w) => t + (w.volume || 0), 0);

  // Moyennes par jour, sur les jours passés où quelque chose a été noté.
  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const d = addDays(monday, i);
    if (isoDate(d) > isoDate(today)) break;
    days.push(d);
  }
  const logged = days.map((d) => journalFor(d)).filter((j) => j.length);
  const kcal = avg(logged.map((j) => j.reduce((t, e) => t + (e.kcal || 0), 0)));
  const prot = avg(logged.map((j) => j.reduce((t, e) => t + (e.prot || 0), 0)));
  const eau = avg(days.map((d) => waterFor(d)).filter((x) => x > 0));
  const pas = avg(days.map((d) => getState().pas[isoDate(d)]).filter((x) => x > 0));

  const rate = (xs) => avg(xs.filter((x) => x > 0));
  const energie = rate(ws.map((w) => w.energie));
  const sommeil = rate(ws.map((w) => w.sommeil));

  const w0 = weekWeight(monday);
  const w1 = weekWeight(addDays(monday, -7));
  const w2 = weekWeight(addDays(monday, -14));

  return {
    monday, sunday,
    week: weekNumber(monday),
    current: isoDate(sunday) >= isoDate(today),
    done: [0, 1, 2, 3, 4].filter((i) => daysDone.has(i)).length,
    daysDone,
    volume, prevVolume,
    weight: w0, prevWeight: w1, prev2Weight: w2,
    kcal, prot, eau, pas,
    goal: { kcal: s.kcal, prot: s.prot, eau: s.eau, pas: s.pas },
    energie, sommeil,
    sautes: days.reduce((t, d) => t + (getState().sautes[isoDate(d)] || []).length, 0),
    records: weekRecords(monday),
    complete: isComplete(monday),
    streak: streak(sunday < today ? sunday : today),
  };
}

/**
 * Conseil sur les calories selon l'évolution du poids moyen.
 * kind : 'lent' (moins de 0,3 kg/semaine deux semaines de suite), 'rapide' (plus de 0,8 kg),
 * 'cible', 'lent1' (une seule semaine lente) ou null (pas assez de pesées).
 */
export function weightAdvice(r) {
  if (r.weight == null || r.prevWeight == null) return null;
  const drop1 = r.prevWeight - r.weight;
  const drop2 = r.prev2Weight == null ? null : r.prev2Weight - r.prevWeight;
  if (drop1 > 0.8) return { kind: 'rapide', drop: drop1 };
  if (drop1 < 0.3) return { kind: drop2 != null && drop2 < 0.3 ? 'lent' : 'lent1', drop: drop1 };
  return { kind: 'cible', drop: drop1 };
}
