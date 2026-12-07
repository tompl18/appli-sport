// Recette détaillée : onglet « Recette » (ustensiles, étapes, astuces, conservation)
// et onglet « Courses » (liste d'achats de cette seule recette).

import { icon } from '../icons.js';
import { update, food } from '../store.js';
import { DETAILS } from '../data/recipe-details.js';
import { recipeById, macros, qtyLabel, momentName, recipeShopping } from '../meals.js';
import { timeTxt } from './recipe-picker.js';
import { int, dec2, esc } from '../format.js';
import { go, rerender } from '../nav.js';

const PORTIONS = [1, 1.25, 1.5];
const REPAS = [1, 2, 3, 4, 5];

export default {
  tab: 'repas',
  render(el, params) {
    const recipe = recipeById(params.id);
    if (!recipe) { go('repas'); return; }
    const det = DETAILS[recipe.id] || { ustensiles: [], etapes: recipe.etapes.map((e) => ['', e]), astuces: [], conservation: '' };
    const lot = det.lot || 1;
    const p = PORTIONS.includes(Number(params.p)) ? Number(params.p) : 1;
    const n = REPAS.includes(Number(params.n)) ? Number(params.n) : lot;
    const view = params.v === 'courses' ? 'courses' : 'recette';
    const x = macros(recipe, p);
    const q = (extra) => {
      const o = { id: recipe.id, p, n, v: view, jour: params.jour || '', moment: params.moment || '', ...extra };
      return `repas/recette?${new URLSearchParams(o)}`;
    };
    const back = params.jour ? `#/repas?jour=${params.jour}&moment=${params.moment}` : '#/repas';

    let body;
    if (view === 'recette') {
      const mult = p * lot;
      body = `
        <div class="stats-3">
          <div class="stat"><p class="stat-num">${int(x.kcal)}</p><p class="stat-lab">kcal / portion</p></div>
          <div class="stat"><p class="stat-num">${x.prot} g</p><p class="stat-lab">protéines</p></div>
          <div class="stat"><p class="stat-num">${recipe.temps} min</p><p class="stat-lab">${recipe.tempsLabel ? esc(recipe.tempsLabel.replace(/^\d+ min ?/, '')) || 'de travail' : 'en tout'}</p></div>
        </div>
        <div class="recipe-tools recipe-tools--top">
          <span class="muted">Portion</span>
          <div class="seg" role="radiogroup" aria-label="Portion">
            ${PORTIONS.map((v) => `<button class="seg-btn ${v === p ? 'on' : ''}" data-go="${esc(q({ p: v }))}" role="radio" aria-checked="${v === p}">× ${dec2(v)}</button>`).join('')}
          </div>
        </div>

        ${det.ustensiles.length ? `
        <section class="card">
          <p class="label">Ustensiles</p>
          <div class="tags">${det.ustensiles.map((u) => `<span class="tag-soft">${esc(u)}</span>`).join('')}</div>
        </section>` : ''}

        <section class="card">
          <div class="card-row">
            <p class="label">Ingrédients · ${lot > 1 ? `${lot} portions` : p === 1 ? '1 portion' : `× ${dec2(p)}`}</p>
            <p class="muted small">poids crus</p>
          </div>
          <div class="list">
            ${recipe.ingredients.map((ing) => `
              <div class="list-row"><span>${esc(food(ing.food).nom)}</span><b>${qtyLabel(ing.food, ing.g * mult)}</b></div>`).join('')}
            ${recipe.extras.map((e) => `<div class="list-row"><span>${esc(e.nom)}</span><b>${lot > 1 ? '1' : 'un filet'}</b></div>`).join('')}
            ${recipe.gout ? `<div class="list-row"><span>${esc(recipe.gout)}</span><span class="muted">au goût</span></div>` : ''}
          </div>
        </section>

        <section class="card">
          <p class="label">Préparation</p>
          ${p !== 1 && lot === 1 ? '<p class="muted small step-hint">Les étapes sont écrites pour 1 portion : suis les quantités de la liste ci-dessus.</p>' : ''}
          <ol class="steps-detail">
            ${det.etapes.map(([titre, texte, duree], i) => `
              <li class="sd">
                <span class="sd-num">${i + 1}</span>
                <div class="sd-body">
                  ${titre ? `<p class="sd-title">${esc(titre)}${duree ? `<span class="sd-time">${esc(duree)}</span>` : ''}</p>` : ''}
                  <p class="sd-text">${esc(texte)}</p>
                </div>
              </li>`).join('')}
          </ol>
        </section>

        ${det.astuces.length ? `
        <section class="card">
          <p class="label label--accent">Astuces</p>
          <ul class="tips">${det.astuces.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
        </section>` : ''}

        ${det.conservation ? `
        <section class="card">
          <p class="label">Conservation</p>
          <p class="card-text">${esc(det.conservation)}</p>
        </section>` : ''}

        <button class="btn btn--secondary" data-go="${esc(q({ v: 'courses' }))}">${icon('cart', 20)}Liste de courses de cette recette</button>`;
    } else {
      const items = recipeShopping(recipe, p, n);
      const done = items.filter((i) => i.checked).length;
      body = `
        <p class="intro">Ce qu’il faut acheter pour cette recette seulement, par exemple pour faire les courses le soir même.</p>
        <section class="card">
          <div class="shop-opts">
            <span class="muted">Nombre de repas</span>
            <div class="seg seg--5" role="radiogroup" aria-label="Nombre de repas">
              ${REPAS.map((v) => `<button class="seg-btn ${v === n ? 'on' : ''}" data-go="${esc(q({ n: v }))}" role="radio" aria-checked="${v === n}">${v}</button>`).join('')}
            </div>
          </div>
          <div class="shop-opts">
            <span class="muted">Portion</span>
            <div class="seg" role="radiogroup" aria-label="Portion">
              ${PORTIONS.map((v) => `<button class="seg-btn ${v === p ? 'on' : ''}" data-go="${esc(q({ p: v }))}" role="radio" aria-checked="${v === p}">× ${dec2(v)}</button>`).join('')}
            </div>
          </div>
        </section>
        <section class="card shop">
          <div class="card-row shop-head">
            <p class="label">À acheter · ${n} repas</p>
            <p class="count count--sm">${done} / ${items.length}</p>
          </div>
          ${items.map((i) => `
            <div class="shop-row ${i.checked ? 'checked' : ''}">
              <label class="shop-label">
                <input type="checkbox" class="checkbox" data-key="${esc(i.key)}" ${i.checked ? 'checked' : ''}>
                <span class="shop-name">${esc(i.nom)}</span>
                <span class="shop-qty">${esc(i.qty)}</span>
              </label>
            </div>`).join('')}
        </section>
        ${recipe.gout ? `<p class="note">À avoir dans le placard : ${esc(recipe.gout.toLowerCase())}.</p>` : ''}
        ${done ? '<button class="btn btn--secondary" data-reset>Tout décocher</button>' : ''}`;
    }

    el.innerHTML = `
      <header class="screen-head">
        <a class="back" href="${back}">${icon('chevronLeft', 22)}<span>Repas</span></a>
        <p class="kicker">${params.moment ? `${esc(momentName(params.moment))} · ` : ''}prêt en ${esc(timeTxt(recipe))}${recipe.sansCuisson ? ' · sans cuisson' : ''}</p>
        <h1 class="screen-title ${recipe.nom.length > 26 ? 'screen-title--xs' : 'screen-title--sm'}">${esc(recipe.nom)}</h1>
      </header>
      <div class="seg seg--tabs" role="tablist">
        <button class="seg-btn ${view === 'recette' ? 'on' : ''}" role="tab" aria-selected="${view === 'recette'}" data-go="${esc(q({ v: 'recette' }))}">Recette</button>
        <button class="seg-btn ${view === 'courses' ? 'on' : ''}" role="tab" aria-selected="${view === 'courses'}" data-go="${esc(q({ v: 'courses' }))}">Courses</button>
      </div>
      ${body}`;

    // Changer d'onglet, de portion ou de nombre de repas : on remplace l'adresse sans empiler l'historique.
    el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
      const y = window.scrollY;
      location.replace(`#/${b.dataset.go}`);
      if (b.closest('.seg--tabs')) window.scrollTo(0, 0); else requestAnimationFrame(() => window.scrollTo(0, y));
    }));
    el.querySelectorAll('[data-key]').forEach((c) => c.addEventListener('change', () => {
      update((s) => {
        s.recipeChecks[recipe.id] ||= {};
        if (c.checked) s.recipeChecks[recipe.id][c.dataset.key] = true;
        else delete s.recipeChecks[recipe.id][c.dataset.key];
      });
      rerender();
    }));
    el.querySelector('[data-reset]')?.addEventListener('click', () => {
      update((s) => { delete s.recipeChecks[recipe.id]; });
      rerender();
    });
    return undefined;
  },
};

