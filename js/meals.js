// Repas : calcul des kcal et protéines, objectifs du jour, journal, liste de courses.

import { getState, update, food } from './store.js';
import { RECIPES, WEEK_DAYS, MOMENTS } from './data/recipes.js';
import { RAYONS } from './data/foods.js';
import { DAY_KEYS } from './data/workouts.js';
import { dec, int, isoDate, addDays } from './format.js';

export const recipeById = (id) => RECIPES.find((r) => r.id === id) || null;
export const momentName = (id) => MOMENTS.find((m) => m.id === id)?.nom || id;

/** kcal et protéines d'une recette pour une portion donnée. */
export function macros(recipe, p = 1) {
  let kcal = 0; let prot = 0;
  for (const ing of recipe.ingredients) {
    const f = food(ing.food);
    if (!f) continue;
    kcal += (f.kcal * ing.g * p) / 100;
    prot += (f.prot * ing.g * p) / 100;
  }
  return { kcal: Math.round(kcal), prot: Math.round(prot) };
}

/** Objectif du jour, avec l'option « objectif adapté au jour ». */
export function dayGoal(date = new Date()) {
  const s = getState().settings;
  let kcal = s.kcal;
  if (s.objectifAdapte) {
    if (date.getDay() === 3) kcal += 200; // mercredi : jambes
    if (date.getDay() === 0) kcal -= 200; // dimanche : repos
  }
  return { kcal, prot: s.prot, eau: s.eau };
}

/** Date (dans la semaine en cours, du lundi au dimanche) d'un jour du planning. */
export function weekStart(date = new Date()) {
  return addDays(date, -((date.getDay() + 6) % 7));
}
export const dateOfDay = (dayKey, ref = new Date()) => addDays(weekStart(ref), WEEK_DAYS.indexOf(dayKey));
export const dayKeyOf = (date) => DAY_KEYS[date.getDay()];

/** Totaux prévus par le planning pour un jour. */
export function planTotals(dayKey) {
  const day = getState().plan[dayKey] || {};
  let kcal = 0; let prot = 0;
  for (const m of MOMENTS) {
    const sl = day[m.id];
    const r = sl && recipeById(sl.r);
    if (!r) continue;
    const x = macros(r, sl.p);
    kcal += x.kcal; prot += x.prot;
  }
  return { kcal, prot };
}

/** « 190 g » · « 250 g · 5 œufs » · « 5 g · 1 c. à café » */
export function qtyLabel(foodId, g) {
  const f = food(foodId);
  const shown = g >= 20 ? Math.round(g / 5) * 5 : Math.round(g);
  let txt = `${int(shown)} g`;
  if (f?.unite) {
    const n = Math.round((g / f.unite) * 4) / 4;
    txt += ` · ${dec(n)} ${f.uniteNom}${n > 1 ? 's' : ''}`;
  }
  if (foodId === 'huile-olive') {
    const c = Math.round((g / 5) * 2) / 2;
    txt += ` · ${dec(c)} c. à café`;
  }
  return txt;
}

/** Moment du repas à venir selon l'heure. */
export function momentNow(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h < 10) return 'matin';
  if (h < 14.5) return 'midi';
  if (h < 18.5) return 'collation';
  return 'diner';
}

// --- Journal (ce que j'ai mangé) ---

export const journalFor = (date = new Date()) => getState().journal[isoDate(date)] || [];

export function journalAdd(entry, date = new Date()) {
  const key = isoDate(date);
  const now = new Date();
  update((s) => {
    (s.journal[key] ||= []).push({
      id: `j${now.getTime()}${Math.floor(Math.random() * 1000)}`,
      t: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`,
      ...entry,
    });
  });
}

export function journalRemove(id, date = new Date()) {
  const key = isoDate(date);
  update((s) => {
    s.journal[key] = (s.journal[key] || []).filter((e) => e.id !== id);
  });
}

/** Ajoute un repas du planning au journal du jour. */
export function eatRecipe(recipe, p, moment) {
  const x = macros(recipe, p);
  journalAdd({
    nom: recipe.nom, kcal: x.kcal, prot: x.prot, source: 'recette', recette: recipe.id, p, moment,
  });
}

export const eatenEntry = (moment, date = new Date()) => journalFor(date).find((e) => e.moment === moment);

// --- Repas sautés (je n'ai pas pu manger) ---

export const isSkipped = (moment, date = new Date()) => (getState().sautes[isoDate(date)] || []).includes(moment);

export function setSkipped(moment, on, date = new Date()) {
  const key = isoDate(date);
  update((s) => {
    const list = (s.sautes[key] || []).filter((m) => m !== moment);
    if (on) list.push(moment);
    if (list.length) s.sautes[key] = list; else delete s.sautes[key];
  });
}

// --- Liste de courses ---

/** Remet les cases à zéro quand une nouvelle semaine commence. */
export function ensureCoursesWeek(date = new Date()) {
  const wk = isoDate(weekStart(date));
  if (getState().courses.week !== wk) {
    update((s) => { s.courses = { week: wk, checked: {}, extras: [] }; });
  }
}

export function buyLabel(f, g) {
  if (f.achat === 'nombre') return `${Math.ceil(g / f.unite - 0.05)}`;
  if (f.achat === 'pieces') return `${Math.ceil(g / f.unite - 0.05)} × ${f.unite} g`;
  if (g >= 1000) return `${dec(Math.round(g / 100) / 10)} kg`;
  return `${int(Math.ceil(g / 10) * 10)} g`;
}

/** Liste regroupée par rayon : [{ rayon, items: [{ key, nom, qty, checked, manual }] }] */
export function shoppingList() {
  const st = getState();
  const totals = new Map(); const extras = new Map();
  for (const d of WEEK_DAYS) {
    for (const m of MOMENTS) {
      const sl = st.plan[d]?.[m.id];
      const r = sl && recipeById(sl.r);
      if (!r) continue;
      for (const ing of r.ingredients) totals.set(ing.food, (totals.get(ing.food) || 0) + ing.g * sl.p);
      for (const ex of r.extras) {
        const cur = extras.get(ex.id) || { ...ex, total: 0 };
        cur.total += ex.qte * sl.p;
        extras.set(ex.id, cur);
      }
    }
  }
  const checked = st.courses.checked || {};
  const groups = RAYONS.map((rayon) => ({ rayon, items: [] }));
  const byRayon = (r) => groups.find((g) => g.rayon === r) || groups[groups.length - 1];
  for (const [id, g] of totals) {
    const f = food(id);
    if (!f) continue;
    byRayon(f.rayon).items.push({ key: id, nom: f.courses || f.nom, qty: buyLabel(f, g), checked: !!checked[id] });
  }
  for (const ex of extras.values()) {
    const n = Math.ceil(ex.total - 0.05);
    byRayon(ex.rayon).items.push({ key: `x:${ex.id}`, nom: `${ex.nom}${n > 1 ? 's' : ''}`, qty: `${n}`, checked: !!checked[`x:${ex.id}`] });
  }
  const autres = { rayon: 'Autres', items: [] };
  for (const x of st.courses.extras || []) {
    const item = { key: `m:${x.id}`, nom: x.nom, qty: x.qte || '', checked: !!checked[`m:${x.id}`], manual: true, id: x.id };
    (RAYONS.includes(x.rayon) ? byRayon(x.rayon) : autres).items.push(item);
  }
  const out = groups.filter((g) => g.items.length);
  if (autres.items.length) out.push(autres);
  return out;
}

/** Achats pour une seule recette : portion × nombre de repas, triés par rayon. */
export function recipeShopping(recipe, p = 1, n = 1) {
  const checked = getState().recipeChecks?.[recipe.id] || {};
  const items = [];
  for (const ing of recipe.ingredients) {
    const f = food(ing.food);
    if (!f) continue;
    items.push({ key: ing.food, nom: f.courses || f.nom, rayon: f.rayon, qty: buyLabel(f, ing.g * p * n), checked: !!checked[ing.food] });
  }
  for (const ex of recipe.extras) {
    const k = Math.ceil(ex.qte * p * n - 0.05);
    items.push({ key: `x:${ex.id}`, nom: `${ex.nom}${k > 1 ? 's' : ''}`, rayon: ex.rayon, qty: `${k}`, checked: !!checked[`x:${ex.id}`] });
  }
  return RAYONS.flatMap((r) => items.filter((i) => i.rayon === r));
}
