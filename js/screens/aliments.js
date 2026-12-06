import { header } from './common.js';
import { icon } from '../icons.js';
import { getState, update, foods } from '../store.js';
import { FOODS, RAYONS, NUTRI_KEYS } from '../data/foods.js';
import { int, dec, parseNum, esc } from '../format.js';
import { sheet, toast } from '../ui.js';
import { rerender } from '../nav.js';

function editFood(id) {
  const base = FOODS.find((f) => f.id === id);
  const cur = foods().find((f) => f.id === id);
  const modified = !!getState().foodOverrides[id];
  sheet({
    title: cur.nom,
    build(body, close) {
      body.innerHTML = `
        <form class="stack-16" novalidate>
          <p class="sheet-text">Valeurs pour 100 g${cur.unite ? ` (1 ${cur.uniteNom} = ${cur.unite} g)` : ''}.</p>
          <div class="grid-2">
            ${NUTRI_KEYS.map((k) => `
              <label class="field">
                <span class="field-label">${k.label} (${k.unit})</span>
                <input class="input" type="text" inputmode="decimal" name="${k.key}" value="${esc(dec(cur[k.key]).replace(/\s/g, ''))}">
              </label>`).join('')}
          </div>
          <p class="field-error" hidden></p>
          <button class="btn btn--primary" type="submit">Enregistrer</button>
          ${modified ? '<button class="btn btn--secondary" type="button" data-restore>Rétablir les valeurs d’origine</button>' : ''}
        </form>`;
      const form = body.querySelector('form');
      const err = form.querySelector('.field-error');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const vals = {};
        for (const k of NUTRI_KEYS) {
          const x = parseNum(form.elements[k.key].value);
          const max = k.key === 'kcal' ? 900 : 100;
          if (!Number.isFinite(x) || x < 0 || x > max) {
            err.textContent = `${k.label} : entre une valeur entre 0 et ${max}.`;
            err.hidden = false;
            return;
          }
          vals[k.key] = Math.round(x * 10) / 10;
        }
        const same = NUTRI_KEYS.every((k) => vals[k.key] === base[k.key]);
        update((s) => {
          if (same) delete s.foodOverrides[id];
          else s.foodOverrides[id] = vals;
        });
        close();
        rerender();
        toast('Aliment enregistré');
      });
      form.querySelector('[data-restore]')?.addEventListener('click', () => {
        update((s) => { delete s.foodOverrides[id]; });
        close();
        rerender();
        toast('Valeurs d’origine rétablies');
      });
    },
  });
}

export default {
  tab: null,
  render(el) {
    const list = foods();
    const over = getState().foodOverrides;
    el.innerHTML = header({ title: 'Mes aliments', back: { label: 'Réglages', href: '#/reglages' } })
      + '<p class="intro">Valeurs moyennes pour 100 g. Touche un aliment pour les ajuster à ce que tu achètes.</p>'
      + RAYONS.map((r) => {
        const items = list.filter((f) => f.rayon === r);
        if (!items.length) return '';
        return `
          <h2 class="section-label">${esc(r)}</h2>
          <section class="card card--list">
            ${items.map((f) => `
              <button class="row row--tap" data-food="${f.id}">
                <span class="row-text">
                  <span class="row-label">${esc(f.nom)}${over[f.id] ? ' <span class="tag">modifié</span>' : ''}</span>
                  <span class="row-sub">${int(f.kcal)} kcal · ${dec(f.prot)} g prot. · ${dec(f.gluc)} g gluc. · ${dec(f.lip)} g lip.</span>
                </span>
                ${icon('chevronRight', 18, 'row-chevron')}
              </button>`).join('')}
          </section>`;
      }).join('');
    el.querySelectorAll('[data-food]').forEach((b) => b.addEventListener('click', () => editFood(b.dataset.food)));
  },
};
