// Planning de la semaine : une recette par moment et par jour, portions, total face à l'objectif.

import { header } from './common.js';
import { getState, update } from '../store.js';
import { MOMENTS, WEEK_DAYS } from '../data/recipes.js';
import { recipeById, planTotals, dayGoal, dateOfDay, weekStart, dayKeyOf } from '../meals.js';
import { pickRecipe } from './recipe-picker.js';
import { int, dec, dec2, esc, cap, dateShort, addDays } from '../format.js';
import { rerender } from '../nav.js';

const NEXT_P = { 1: 1.25, 1.25: 1.5, 1.5: 1 };

/** Écart à l'objectif : vert si à ±5 %, sinon gris. */
const near = (v, goal) => Math.abs(v - goal) <= goal * 0.05;

export default {
  tab: 'repas',
  render(el, params) {
    const today = new Date();
    const ws = weekStart(today);
    const plan = getState().plan;
    el.innerHTML = header({
      back: { label: 'Repas', href: '#/repas' },
      kicker: `Semaine du ${dateShort(ws)} au ${dateShort(addDays(ws, 6))}`,
      title: 'Planning',
    }) + `
      <p class="intro">Touche un repas pour le changer, et la portion pour l’ajuster (× 1, × 1,25, × 1,5). Le même planning revient chaque semaine.</p>
      ${WEEK_DAYS.map((d) => {
        const goal = dayGoal(dateOfDay(d, today));
        const t = planTotals(d);
        return `<section class="card plan-day ${d === dayKeyOf(today) ? 'card--accent' : ''}" id="j-${d}">
          <div class="plan-head">
            <h2 class="plan-day-name">${cap(d)}</h2>
            <p class="plan-tot">
              <span class="${near(t.kcal, goal.kcal) ? 'accent' : ''}"><b>${int(t.kcal)}</b> / ${int(goal.kcal)} kcal</span>
              · <span class="${t.prot >= goal.prot ? 'accent' : ''}"><b>${t.prot}</b> / ${goal.prot} g</span>
            </p>
          </div>
          ${MOMENTS.map((m) => {
            const sl = plan[d]?.[m.id];
            const r = sl && recipeById(sl.r);
            return `<div class="plan-row">
              <span class="plan-moment">${m.nom}</span>
              <button class="plan-recipe" data-pick="${d}|${m.id}">${r ? esc(r.nom) : '<span class="muted">Choisir…</span>'}</button>
              ${r ? `<button class="plan-p ${sl.p !== 1 ? 'on' : ''}" data-portion="${d}|${m.id}" aria-label="Portion">× ${dec2(sl.p)}</button>` : ''}
            </div>`;
          }).join('')}
        </section>`;
      }).join('')}`;

    el.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
      const [d, m] = b.dataset.pick.split('|');
      const sl = getState().plan[d]?.[m];
      pickRecipe({
        moment: m,
        current: sl?.r,
        onPick: (id) => {
          update((s) => {
            s.plan[d] ||= {};
            if (id) s.plan[d][m] = { r: id, p: sl?.p || 1 }; else delete s.plan[d][m];
          });
          rerender();
        },
      });
    }));
    el.querySelectorAll('[data-portion]').forEach((b) => b.addEventListener('click', () => {
      const [d, m] = b.dataset.portion.split('|');
      update((s) => { s.plan[d][m].p = NEXT_P[s.plan[d][m].p] || 1; });
      rerender();
    }));
    // On descend au jour demandé seulement à l'ouverture (pas après chaque modification).
    if (params.jour && el.dataset.scrolledTo !== location.hash) {
      el.dataset.scrolledTo = location.hash;
      setTimeout(() => document.getElementById(`j-${params.jour}`)?.scrollIntoView({ block: 'start' }), 0);
    }
  },
};
