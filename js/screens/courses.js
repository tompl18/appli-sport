// Liste de courses : générée depuis le planning de la semaine, groupée par rayon.

import { icon } from '../icons.js';
import { update } from '../store.js';
import { RAYONS } from '../data/foods.js';
import { shoppingList, ensureCoursesWeek, weekStart } from '../meals.js';
import { esc, dateShort, addDays } from '../format.js';
import { sheet, confirmDialog } from '../ui.js';
import { rerender } from '../nav.js';

function addItem() {
  let rayon = 'Épicerie';
  sheet({
    title: 'Ajouter un article',
    build(body, close) {
      body.innerHTML = `
        <form class="stack-16">
          <label class="field"><span class="field-label">Article</span>
            <input class="input" name="nom" required maxlength="60" autocomplete="off" placeholder="Ex. éponges, café"></label>
          <label class="field"><span class="field-label">Quantité (facultatif)</span>
            <input class="input" name="qte" maxlength="20" autocomplete="off" placeholder="Ex. 2, 500 g"></label>
          <div class="field"><span class="field-label">Rayon</span>
            <div class="chips chips--wrap">
              ${[...RAYONS, 'Autres'].map((r) => `<button type="button" class="chip ${r === rayon ? 'on' : ''}" data-rayon="${esc(r)}">${esc(r)}</button>`).join('')}
            </div>
          </div>
          <button class="btn btn--primary" type="submit">Ajouter</button>
        </form>`;
      const form = body.querySelector('form');
      body.querySelectorAll('[data-rayon]').forEach((b) => b.addEventListener('click', () => {
        rayon = b.dataset.rayon;
        body.querySelectorAll('[data-rayon]').forEach((x) => x.classList.toggle('on', x === b));
      }));
      setTimeout(() => form.elements.nom.focus(), 280);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nom = form.elements.nom.value.trim();
        if (!nom) return;
        update((s) => {
          s.courses.extras.push({ id: `${Date.now()}`, nom, qte: form.elements.qte.value.trim(), rayon });
        });
        close(); rerender();
      });
    },
  });
}

export default {
  tab: 'repas',
  render(el) {
    ensureCoursesWeek();
    const ws = weekStart(new Date());
    const groups = shoppingList();
    const items = groups.flatMap((g) => g.items);
    const done = items.filter((i) => i.checked).length;

    el.innerHTML = `
      <header class="screen-head">
        <div class="back-row">
          <a class="back" href="#/repas">${icon('chevronLeft', 22)}<span>Repas</span></a>
          <button class="pill-btn" data-add>${icon('plus', 20)}<span>Article</span></button>
        </div>
        <div class="title-count">
          <div>
            <h1 class="screen-title">Courses</h1>
            <p class="head-sub">Repas du ${dateShort(ws)} au ${dateShort(addDays(ws, 6))}</p>
          </div>
          <p class="count ${done === items.length && items.length ? 'count--done' : ''}">${done} / ${items.length}</p>
        </div>
      </header>
      <section class="card shop">
        ${groups.map((g) => `
          <p class="label shop-rayon">${esc(g.rayon)}</p>
          ${g.items.map((i) => `
            <div class="shop-row ${i.checked ? 'checked' : ''}">
              <label class="shop-label">
                <input type="checkbox" class="checkbox" data-key="${esc(i.key)}" ${i.checked ? 'checked' : ''}>
                <span class="shop-name">${esc(i.nom)}</span>
                <span class="shop-qty">${esc(i.qty)}</span>
              </label>
              ${i.manual ? `<button class="icon-btn icon-btn--ghost shop-del" data-del="${esc(i.id)}" aria-label="Supprimer ${esc(i.nom)}">${icon('trash', 20)}</button>` : ''}
            </div>`).join('')}
        `).join('') || '<p class="card-text muted">Ton planning est vide : choisis des recettes dans Repas.</p>'}
      </section>
      <p class="note">Calculée à partir du planning de la semaine, portions comprises. Sel, poivre et épices ne sont pas listés. Les cases se remettent à zéro chaque lundi.</p>`;

    el.querySelectorAll('[data-key]').forEach((c) => c.addEventListener('change', () => {
      update((s) => {
        if (c.checked) s.courses.checked[c.dataset.key] = true; else delete s.courses.checked[c.dataset.key];
      });
      rerender();
    }));
    el.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmDialog({ title: 'Supprimer', message: 'Retirer cet article de la liste ?', confirm: 'Supprimer', danger: true });
      if (!ok) return;
      update((s) => {
        s.courses.extras = s.courses.extras.filter((x) => x.id !== b.dataset.del);
        delete s.courses.checked[`m:${b.dataset.del}`];
      });
      rerender();
    }));
    el.querySelector('[data-add]').addEventListener('click', addItem);
    return undefined;
  },
};

