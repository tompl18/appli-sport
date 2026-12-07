// Bibliothèque de recettes, dans une feuille du bas : filtre « sans cuisson », tri par temps.

import { RECIPES } from '../data/recipes.js';
import { macros, momentName } from '../meals.js';
import { int, esc } from '../format.js';
import { sheet } from '../ui.js';

const timeTxt = (r) => r.tempsLabel || `${r.temps} min`;

export function pickRecipe({ moment, current, onPick }) {
  let sansCuisson = false;
  let parTemps = false;
  sheet({
    title: `Recette · ${momentName(moment)}`,
    build(body, close) {
      const draw = () => {
        let list = RECIPES.filter((r) => !sansCuisson || r.sansCuisson);
        // Les recettes conseillées pour ce moment d'abord
        list = list.slice().sort((a, b) => {
          if (parTemps) return a.temps - b.temps;
          return (b.moments.includes(moment) ? 1 : 0) - (a.moments.includes(moment) ? 1 : 0);
        });
        body.innerHTML = `
          <div class="chips">
            <button class="chip ${sansCuisson ? 'on' : ''}" data-f="cuisson" aria-pressed="${sansCuisson}">Sans cuisson</button>
            <button class="chip ${parTemps ? 'on' : ''}" data-f="temps" aria-pressed="${parTemps}">Les plus rapides</button>
          </div>
          <div class="stack-8">
            ${list.map((r) => {
              const x = macros(r, 1);
              const conseil = r.moments.includes(moment);
              return `<button class="recipe-pick ${r.id === current ? 'on' : ''}" data-r="${r.id}">
                <span class="rp-name">${esc(r.nom)}</span>
                <span class="rp-meta">${esc(timeTxt(r))} · ${int(x.kcal)} kcal · ${x.prot} g de prot.${r.sansCuisson ? ' · <span class="accent">sans cuisson</span>' : ''}${!conseil ? ' · <span class="muted">autre moment</span>' : ''}</span>
              </button>`;
            }).join('')}
            ${current ? '<button class="text-btn" data-r="">Ne rien prévoir à ce moment</button>' : ''}
          </div>`;
        body.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.f === 'cuisson') sansCuisson = !sansCuisson; else parTemps = !parTemps;
          draw();
        }));
        body.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
          onPick(b.dataset.r || null);
          close();
        }));
      };
      draw();
    },
  });
}

export { timeTxt };
