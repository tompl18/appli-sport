// Repas du jour : choix du jour et du moment, recette détaillée, « J'ai mangé ce repas ».

import { header } from './common.js';
import { icon } from '../icons.js';
import { getState, update, food } from '../store.js';
import { MOMENTS, WEEK_DAYS } from '../data/recipes.js';
import {
  recipeById, macros, planTotals, dayGoal, dateOfDay, dayKeyOf, momentNow, qtyLabel,
  eatRecipe, eatenEntry, journalRemove, isSkipped, setSkipped,
} from '../meals.js';
import { pickRecipe, timeTxt } from './recipe-picker.js';
import { int, dec, dec2, esc, cap, dateLong, isoDate } from '../format.js';
import { go, rerender } from '../nav.js';
import { toast } from '../ui.js';

const PORTIONS = [1, 1.25, 1.5];

export default {
  tab: 'repas',
  render(el, params) {
    const today = new Date();
    const dayKey = WEEK_DAYS.includes(params.jour) ? params.jour : dayKeyOf(today);
    const moment = MOMENTS.some((m) => m.id === params.moment) ? params.moment : momentNow(today);
    const date = dateOfDay(dayKey, today);
    const isToday = isoDate(date) === isoDate(today);
    const slot = getState().plan[dayKey]?.[moment];
    const recipe = slot && recipeById(slot.r);
    const p = slot?.p || 1;
    const link = (d, m) => `#/repas?jour=${d}&moment=${m}`;
    const eaten = isToday ? eatenEntry(moment) : null;
    const skipped = isToday && !eaten && isSkipped(moment);
    // Boutons « mangé » / « pas pu manger » (aujourd'hui seulement)
    let eatBtns = '';
    if (isToday && eaten) {
      eatBtns = `<button class="btn btn--secondary" data-uneat>${icon('check', 20, 'accent')}Mangé à ${esc(eaten.t.replace(':', ' h '))} · annuler</button>`;
    } else if (skipped) {
      eatBtns = `<button class="btn btn--secondary" data-unskip>${icon('close', 20)}Repas sauté · annuler</button>`;
    } else if (isToday) {
      eatBtns = `${recipe ? '<button class="btn btn--primary" data-eat>J’ai mangé ce repas</button>' : ''}
        <button class="btn btn--secondary" data-skip>Je n’ai pas pu manger</button>`;
    }
    eatBtns = eatBtns ? `<div class="stack-8 eat-btns">${eatBtns}</div>` : '';

    const goal = dayGoal(date);
    const tot = planTotals(dayKey);

    let card;
    if (!recipe) {
      card = `<section class="card">
        <p class="card-text muted">Rien de prévu pour ce moment.</p>
        <button class="btn btn--primary" data-change style="margin-top:14px">Choisir une recette</button>
        ${eatBtns}
      </section>`;
    } else {
      const x = macros(recipe, p);
      card = `
      <section class="card recipe">
        <h2 class="recipe-title">${esc(recipe.nom)}</h2>
        <p class="recipe-meta">${int(x.kcal)} kcal · ${x.prot} g de protéines · prêt en ${esc(timeTxt(recipe))}${recipe.sansCuisson ? ' · sans cuisson' : ''}</p>
        <div class="recipe-tools">
          <div class="seg" role="radiogroup" aria-label="Portion">
            ${PORTIONS.map((v) => `<button class="seg-btn ${v === p ? 'on' : ''}" data-p="${v}" role="radio" aria-checked="${v === p}">× ${dec2(v)}</button>`).join('')}
          </div>
          <button class="small-btn" data-change>Changer</button>
        </div>
        <div class="card-row recipe-label">
          <p class="label">Ingrédients · ${p === 1 ? '1 portion' : `× ${dec2(p)}`}</p>
          <p class="muted small">poids crus</p>
        </div>
        <div class="list">
          ${recipe.ingredients.map((ing) => `
            <div class="list-row"><span>${esc(food(ing.food).nom)}</span><b>${qtyLabel(ing.food, ing.g * p)}</b></div>`).join('')}
          ${recipe.extras.map((e) => `<div class="list-row"><span>${esc(e.nom)}</span><b>un filet</b></div>`).join('')}
          ${recipe.gout ? `<div class="list-row"><span>${esc(recipe.gout)}</span><span class="muted">au goût</span></div>` : ''}
        </div>
        <p class="muted small recipe-note">Poids crus, ou tels que vendus pour les produits déjà cuits (riz en sachet, lentilles, poulet en dés).</p>
        <p class="label recipe-label">Préparation</p>
        <ol class="steps-list">
          ${recipe.etapes.map((e) => `<li>${esc(e)}</li>`).join('')}
        </ol>
        <div class="btn-pair recipe-links">
          <a class="btn btn--secondary btn--md" href="#/repas/recette?id=${recipe.id}&p=${p}&jour=${dayKey}&moment=${moment}">Recette détaillée</a>
          <a class="btn btn--secondary btn--md" href="#/repas/recette?id=${recipe.id}&p=${p}&jour=${dayKey}&moment=${moment}&v=courses">${icon('cart', 20)}Courses</a>
        </div>
        ${eatBtns}
      </section>`;
    }

    const right = `<a class="pill-btn" href="#/repas/courses">${icon('cart', 22)}<span>Courses</span></a>`;
    el.innerHTML = header({ kicker: esc(cap(dateLong(date))), title: 'Repas', right }) + `
      <div class="days">
        ${WEEK_DAYS.map((d) => `<a class="day-chip ${d === dayKey ? 'on' : ''} ${d === dayKeyOf(today) ? 'today' : ''}" href="${link(d, moment)}" aria-label="${cap(d)}">${d[0].toUpperCase()}</a>`).join('')}
      </div>
      <div class="moments">
        ${MOMENTS.map((m) => {
          const done = isToday && eatenEntry(m.id);
          const skip = isToday && !done && isSkipped(m.id);
          return `<a class="moment ${m.id === moment ? 'on' : ''} ${skip ? 'moment--skip' : ''}" href="${link(dayKey, m.id)}"${skip ? ` aria-label="${m.nom}, sauté"` : ''}>${m.nom}${done ? ' ✓' : ''}</a>`;
        }).join('')}
      </div>
      ${card}
      <a class="card link-card" href="#/repas/planning?jour=${dayKey}">
        <span class="row-text">
          <span class="label">Planning de la semaine</span>
          <span class="link-card-txt">${esc(cap(dayKey))} : <b>${int(tot.kcal)}</b> / ${int(goal.kcal)} kcal · <b>${tot.prot}</b> / ${goal.prot} g</span>
        </span>
        ${icon('chevronRight', 20, 'row-chevron')}
      </a>`;

    const setSlot = (val) => update((s) => {
      s.plan[dayKey] ||= {};
      if (val) s.plan[dayKey][moment] = val; else delete s.plan[dayKey][moment];
    });
    el.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
      setSlot({ r: slot.r, p: Number(b.dataset.p) }); rerender();
    }));
    el.querySelectorAll('[data-change]').forEach((b) => b.addEventListener('click', () => pickRecipe({
      moment,
      current: slot?.r,
      onPick: (id) => { setSlot(id ? { r: id, p } : null); rerender(); },
    })));
    el.querySelector('[data-eat]')?.addEventListener('click', () => {
      eatRecipe(recipe, p, moment);
      toast('Ajouté au journal du jour');
      const next = MOMENTS[MOMENTS.findIndex((m) => m.id === moment) + 1];
      if (next) go(`repas?jour=${dayKey}&moment=${next.id}`); else rerender();
    });
    el.querySelector('[data-skip]')?.addEventListener('click', () => {
      setSkipped(moment, true);
      toast(`${MOMENTS.find((m) => m.id === moment).nom} : repas sauté`);
      const next = MOMENTS[MOMENTS.findIndex((m) => m.id === moment) + 1];
      if (next) go(`repas?jour=${dayKey}&moment=${next.id}`); else rerender();
    });
    el.querySelector('[data-unskip]')?.addEventListener('click', () => { setSkipped(moment, false); rerender(); });
    el.querySelector('[data-uneat]')?.addEventListener('click', () => {
      journalRemove(eaten.id); toast('Retiré du journal'); rerender();
    });
  },
};
