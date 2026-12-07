// Nutrition : compteurs du jour, eau, ajouts (scan, repas type, aliment), favoris au gramme, journal.

import { header } from './common.js';
import { icon } from '../icons.js';
import { getState, update, foods } from '../store.js';
import { dayGoal, journalFor, journalAdd, journalRemove, macros, momentNow, recipeById } from '../meals.js';
import {
  foodAny, perGrams, dayTotals, waterFor, addWater, dayType, lookupBarcode, saveProduct,
} from '../nutrition.js';
import { startScan } from '../scanner.js';
import { pickRecipe } from './recipe-picker.js';
import { int, dec, dec2, esc, cap, dateLong, parseNum } from '../format.js';
import { sheet, confirmDialog, toast } from '../ui.js';
import { rerender } from '../nav.js';

let selectedFav = null; // favori choisi (gardé entre deux affichages)

const pct = (v, goal) => `${Math.min(100, Math.max(0, goal ? (v / goal) * 100 : 0))}%`;
const timeLabel = (t) => t.replace(':', ' h ');

// --- Ajout depuis un aliment au gramme (favori ou produit scanné) ---
function gramsForm({ f, grams, withFav, onAdd }) {
  return {
    html: `
      <form class="stack-16" novalidate>
        <div class="grams-row">
          <label class="big-input big-input--g">
            <input type="text" inputmode="numeric" autocomplete="off" value="${grams}" aria-label="Quantité en grammes">
            <span class="big-input-unit">g</span>
          </label>
          <p class="grams-calc" data-calc></p>
        </div>
        <p class="muted small">Pour 100 g : ${int(f.kcal)} kcal · ${dec(f.prot)} g de protéines</p>
        ${withFav ? `<label class="check-line"><input type="checkbox" class="checkbox" data-fav ${withFav === 'on' ? 'checked' : ''}><span>Garder dans mes favoris au gramme</span></label>` : ''}
        <button class="btn btn--primary" type="submit">Ajouter au journal</button>
      </form>`,
    bind(root) {
      const form = root.querySelector('form');
      const input = form.querySelector('input[type=text]');
      const calc = form.querySelector('[data-calc]');
      const refresh = () => {
        const g = parseNum(input.value);
        const x = perGrams(f, Number.isFinite(g) ? g : 0);
        calc.innerHTML = `<b>${int(x.kcal)} kcal</b><br>${dec(x.prot)} g de protéines`;
      };
      input.addEventListener('input', refresh);
      refresh();
      setTimeout(() => { input.focus(); input.select(); }, 300);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const g = parseNum(input.value);
        if (!Number.isFinite(g) || g <= 0 || g > 3000) { toast('Entre un poids en grammes.'); return; }
        onAdd(Math.round(g), form.querySelector('[data-fav]')?.checked);
      });
    },
  };
}

function addFood(f, g) {
  const x = perGrams(f, g);
  journalAdd({ nom: `${f.nom} · ${int(g)} g`, kcal: x.kcal, prot: x.prot, source: 'aliment', food: f.id, g });
}

// --- Scanner ---
function scanSheet() {
  let stop = null;
  sheet({
    title: 'Scanner',
    onClose: () => stop?.(),
    build(body, close) {
      const showProduct = (prod) => {
        const fid = `p:${prod.code}`;
        const isFav = getState().favoris.includes(fid);
        const f = { id: fid, ...prod };
        const form = gramsForm({
          f,
          grams: getState().favGrams[fid] || 100,
          withFav: isFav ? 'on' : 'off',
          onAdd: (g, fav) => {
            saveProduct(prod);
            update((s) => {
              s.favGrams[fid] = g;
              const has = s.favoris.includes(fid);
              if (fav && !has) s.favoris.push(fid);
              if (!fav && has) s.favoris = s.favoris.filter((x) => x !== fid);
            });
            addFood(f, g);
            close(); rerender(); toast('Ajouté au journal');
          },
        });
        body.innerHTML = `<p class="product-name">${esc(prod.nom)}</p><p class="muted small product-code">Code ${esc(prod.code)}</p>${form.html}`;
        form.bind(body);
      };
      const search = async (code) => {
        const clean = String(code).replace(/\D/g, '');
        if (clean.length < 8) { toast('Code trop court.'); return; }
        body.querySelector('[data-status]')?.replaceChildren(document.createTextNode('Recherche du produit…'));
        try {
          showProduct(await lookupBarcode(clean));
        } catch (e) {
          const st = body.querySelector('[data-status]');
          if (st) { st.textContent = e.message; st.classList.add('danger'); } else toast(e.message);
        }
      };
      body.innerHTML = `
        <div class="scan-box">
          <video playsinline muted autoplay></video>
          <div class="scan-frame"></div>
        </div>
        <p class="scan-status" data-status>Vise le code-barres du produit.</p>
        <form class="scan-manual" novalidate>
          <input class="input" type="text" inputmode="numeric" autocomplete="off" placeholder="ou tape le code" aria-label="Code-barres">
          <button class="small-btn" type="submit">Chercher</button>
        </form>
        <p class="muted small">Le produit est cherché sur Open Food Facts : c’est la seule connexion internet de l’appli.</p>`;
      const video = body.querySelector('video');
      body.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        stop?.();
        search(body.querySelector('.scan-manual input').value);
      });
      startScan(video, (code) => search(code))
        .then((s) => { stop = s; })
        .catch((e) => {
          body.querySelector('.scan-box')?.classList.add('off');
          const st = body.querySelector('[data-status]');
          if (st) st.textContent = e.message;
        });
    },
  });
}

// --- Repas type ---
function repasTypeSheet() {
  const moment = momentNow();
  pickRecipe({
    moment,
    onPick: (id) => {
      if (!id) return;
      sheet({
        title: 'Portion',
        build(body, close) {
          let p = 1;
          const draw = () => {
            {
              const r = recipeById(id);
              const x = macros(r, p);
              body.innerHTML = `
                <p class="product-name">${esc(r.nom)}</p>
                <div class="seg" role="radiogroup" aria-label="Portion" style="margin:14px 0">
                  ${[1, 1.25, 1.5].map((v) => `<button class="seg-btn ${v === p ? 'on' : ''}" data-p="${v}">× ${dec2(v)}</button>`).join('')}
                </div>
                <p class="card-text"><b>${int(x.kcal)} kcal</b> · ${x.prot} g de protéines</p>
                <button class="btn btn--primary" data-add style="margin-top:16px">Ajouter au journal</button>`;
              body.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { p = Number(b.dataset.p); draw(); }));
              body.querySelector('[data-add]').addEventListener('click', () => {
                journalAdd({ nom: r.nom, kcal: x.kcal, prot: x.prot, source: 'recette', recette: r.id, p, moment });
                close(); rerender(); toast('Ajouté au journal');
              });
            }
          };
          draw();
        },
      });
    },
  });
}

// --- Aliment en saisie libre ---
function alimentSheet() {
  sheet({
    title: 'Aliment',
    build(body, close) {
      body.innerHTML = `
        <form class="stack-16" novalidate>
          <label class="field"><span class="field-label">Nom</span>
            <input class="input" name="nom" maxlength="60" autocomplete="off" placeholder="Ex. café au lait"></label>
          <div class="grid-2">
            <label class="field"><span class="field-label">Calories (kcal)</span>
              <input class="input" name="kcal" inputmode="numeric" autocomplete="off"></label>
            <label class="field"><span class="field-label">Protéines (g)</span>
              <input class="input" name="prot" inputmode="decimal" autocomplete="off"></label>
          </div>
          <p class="field-error" hidden></p>
          <button class="btn btn--primary" type="submit">Ajouter au journal</button>
        </form>`;
      const form = body.querySelector('form');
      setTimeout(() => form.elements.nom.focus(), 300);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nom = form.elements.nom.value.trim();
        const kcal = parseNum(form.elements.kcal.value);
        const prot = form.elements.prot.value.trim() === '' ? 0 : parseNum(form.elements.prot.value);
        const err = form.querySelector('.field-error');
        if (!nom || !Number.isFinite(kcal) || kcal < 0 || kcal > 5000 || !Number.isFinite(prot) || prot < 0 || prot > 300) {
          err.textContent = 'Indique un nom et des calories (les protéines sont facultatives).';
          err.hidden = false;
          return;
        }
        journalAdd({ nom, kcal: Math.round(kcal), prot: Math.round(prot * 10) / 10, source: 'libre' });
        close(); rerender(); toast('Ajouté au journal');
      });
    },
  });
}

// --- Gérer les favoris ---
function manageFavs() {
  sheet({
    title: 'Mes favoris',
    build(body) {
      const draw = () => {
        const st = getState();
        const prods = Object.entries(st.produits).map(([code, p]) => ({ id: `p:${code}`, ...p }));
        const all = [...foods(), ...prods];
        body.innerHTML = `
          <p class="sheet-text">Coche les aliments à garder en raccourci. Les produits scannés apparaissent ici aussi.</p>
          <div class="fav-list">
            ${all.map((f) => `
              <label class="check-line">
                <input type="checkbox" class="checkbox" data-id="${esc(f.id)}" ${st.favoris.includes(f.id) ? 'checked' : ''}>
                <span>${esc(f.nom)}</span>
              </label>`).join('')}
          </div>`;
        body.querySelectorAll('[data-id]').forEach((c) => c.addEventListener('change', () => {
          update((s) => {
            if (c.checked && !s.favoris.includes(c.dataset.id)) s.favoris.push(c.dataset.id);
            if (!c.checked) s.favoris = s.favoris.filter((x) => x !== c.dataset.id);
          });
          rerender();
        }));
      };
      draw();
    },
  });
}

/** Nom court d'un favori pour la pastille : « Riz basmati cru » → « Riz ». */
function shortName(f) {
  const map = { skyr: 'Skyr', 'poulet-cuit': 'Poulet', 'poulet-cru': 'Poulet cru', 'riz-cru': 'Riz', 'riz-sachet': 'Riz sachet', pates: 'Pâtes', 'pates-completes': 'Pâtes compl.', oeuf: 'Œufs', 'boeuf-5': 'Bœuf', 'fromage-blanc': 'Fromage blanc' };
  if (map[f.id]) return map[f.id];
  const n = f.nom.split(/[,·(]/)[0].trim();
  return n.length > 16 ? `${n.slice(0, 15)}…` : n;
}

export default {
  tab: 'nutrition',
  render(el) {
    const today = new Date();
    const st = getState();
    const goal = dayGoal(today);
    const tot = dayTotals(today);
    const water = waterFor(today);
    const journal = journalFor(today);
    const favs = st.favoris.map(foodAny).filter(Boolean);
    if (!favs.some((f) => f.id === selectedFav)) selectedFav = favs[0]?.id || null;
    const fav = favs.find((f) => f.id === selectedFav);
    const favG = fav ? (st.favGrams[fav.id] || 100) : 100;
    const adapt = st.settings.objectifAdapte && goal.kcal !== st.settings.kcal
      ? ` · ${goal.kcal > st.settings.kcal ? '+' : '−'}${Math.abs(goal.kcal - st.settings.kcal)} kcal` : '';

    el.innerHTML = header({ kicker: `${esc(cap(dateLong(today)))} · ${dayType(today)}${adapt}`, title: 'Nutrition' }) + `
      <section class="card">
        <div class="counters">
          <div>
            <p class="label">Calories</p>
            <p class="counter"><b>${int(tot.kcal)}</b> / ${int(goal.kcal)}</p>
            <div class="bar"><span style="width:${pct(tot.kcal, goal.kcal)}"></span></div>
          </div>
          <div>
            <p class="label">Protéines</p>
            <p class="counter"><b>${int(tot.prot)}</b> / ${goal.prot} g</p>
            <div class="bar"><span style="width:${pct(tot.prot, goal.prot)}"></span></div>
          </div>
        </div>
        <div class="water">
          <button class="water-main" data-water-menu aria-label="Corriger l’eau">
            <p class="counter"><b>Eau ${dec2(water / 1000)}</b> / ${dec2(goal.eau / 1000)} L</p>
            <div class="bar"><span style="width:${pct(water, goal.eau)}"></span></div>
          </button>
          <button class="small-btn water-add" data-water="250">+ 25 cl</button>
        </div>
      </section>

      <div class="add-btns">
        <button class="small-btn" data-scan>${icon('barcode', 22)}Scanner</button>
        <button class="small-btn" data-type>Repas type</button>
        <button class="small-btn" data-libre>Aliment</button>
      </div>

      <section class="card">
        <div class="card-row">
          <p class="label">Favoris au gramme</p>
          <button class="link-btn link-btn--sm" data-manage>Modifier</button>
        </div>
        ${favs.length ? `
        <div class="fav-chips">
          ${favs.map((f) => `<button class="chip ${f.id === selectedFav ? 'on' : ''}" data-fav="${esc(f.id)}">${esc(shortName(f))}</button>`).join('')}
        </div>
        <form class="fav-form" novalidate>
          <label class="g-input">
            <input type="text" inputmode="numeric" autocomplete="off" value="${favG}" aria-label="Poids en grammes">
            <span>g</span>
          </label>
          <p class="fav-calc"><span>${esc(fav.nom)}</span><br><span data-calc></span></p>
          <button class="btn btn--primary fav-add" type="submit">Ajouter</button>
        </form>` : '<p class="card-text muted">Aucun favori. Touche « Modifier » pour en choisir.</p>'}
      </section>

      <section class="card">
        <p class="label">Journal du jour</p>
        ${journal.length ? `<div class="journal">
          ${journal.map((e) => `
            <div class="j-row">
              <span class="j-time">${esc(timeLabel(e.t))}</span>
              <span class="j-main">
                <span class="j-name">${esc(e.nom)}</span>
                <span class="j-meta">${int(e.kcal)} kcal · ${dec(e.prot)} g de protéines</span>
              </span>
              <button class="icon-btn icon-btn--ghost j-del" data-del="${esc(e.id)}" aria-label="Supprimer ${esc(e.nom)}">${icon('trash', 22)}</button>
            </div>`).join('')}
        </div>` : '<p class="card-text muted">Rien pour l’instant. Ajoute un repas depuis Repas, ou avec les boutons ci-dessus.</p>'}
      </section>`;

    // Eau
    el.querySelector('[data-water]').addEventListener('click', () => { addWater(250); rerender(); });
    el.querySelector('[data-water-menu]').addEventListener('click', () => sheet({
      title: 'Eau',
      build(body, close) {
        body.innerHTML = `
          <p class="sheet-text">Aujourd’hui : ${dec2(waterFor() / 1000)} L. Une erreur ?</p>
          <div class="stack-8">
            <button class="btn btn--secondary" data-w="-250">− 25 cl</button>
            <button class="btn btn--secondary" data-w="reset">Remettre à zéro</button>
          </div>`;
        body.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.w === 'reset') addWater(-waterFor()); else addWater(Number(b.dataset.w));
          close(); rerender();
        }));
      },
    }));

    // Boutons d'ajout
    el.querySelector('[data-scan]').addEventListener('click', scanSheet);
    el.querySelector('[data-type]').addEventListener('click', repasTypeSheet);
    el.querySelector('[data-libre]').addEventListener('click', alimentSheet);
    el.querySelector('[data-manage]').addEventListener('click', manageFavs);

    // Favoris au gramme
    el.querySelectorAll('[data-fav]').forEach((b) => b.addEventListener('click', () => { selectedFav = b.dataset.fav; rerender(); }));
    const form = el.querySelector('.fav-form');
    if (form && fav) {
      const input = form.querySelector('input');
      const calc = form.querySelector('[data-calc]');
      const refresh = () => {
        const g = parseNum(input.value);
        const x = perGrams(fav, Number.isFinite(g) ? g : 0);
        calc.textContent = `${int(x.kcal)} kcal · ${dec(x.prot)} g prot.`;
      };
      input.addEventListener('input', refresh);
      input.addEventListener('focus', () => input.select());
      refresh();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        input.blur();
        const g = parseNum(input.value);
        if (!Number.isFinite(g) || g <= 0 || g > 3000) { toast('Entre un poids en grammes.'); return; }
        update((s) => { s.favGrams[fav.id] = Math.round(g); });
        addFood(fav, Math.round(g));
        rerender();
        toast('Ajouté au journal');
      });
    }

    // Journal
    el.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      const e = journal.find((x) => x.id === b.dataset.del);
      const ok = await confirmDialog({ title: 'Supprimer', message: `Retirer « ${e.nom} » du journal ?`, confirm: 'Supprimer', danger: true });
      if (ok) { journalRemove(e.id); rerender(); }
    }));
  },
};
