import { header } from './common.js';
import { icon } from '../icons.js';
import {
  getState, update, exportPayload, parseImport, replaceAll, resetAll,
} from '../store.js';
import { int, dec, dec2, parseNum, isoDate, parseIso, dateShort, dateShortYear, esc } from '../format.js';
import { sheet, confirmDialog, toast } from '../ui.js';
import { rerender } from '../nav.js';
import { FOODS } from '../data/foods.js';

// Champs modifiables : comment les afficher, les saisir et les vérifier.
const FIELDS = {
  kcal: { label: 'Calories', unit: 'kcal', show: (v) => `${int(v)} kcal`, min: 1200, max: 5000, step: 50, mode: 'numeric' },
  prot: { label: 'Protéines', unit: 'g', show: (v) => `${int(v)} g`, min: 50, max: 350, step: 5, mode: 'numeric' },
  eau: {
    label: 'Eau', unit: 'L', show: (v) => `${dec2(v / 1000)} L`, min: 0.5, max: 6, step: 0.25, mode: 'decimal',
    toInput: (v) => v / 1000, fromInput: (x) => Math.round(x * 1000),
  },
  pas: { label: 'Pas', unit: 'pas', show: (v) => int(v), min: 1000, max: 40000, step: 500, mode: 'numeric' },
  taille: { label: 'Taille', unit: 'cm', show: (v) => `${int(v)} cm`, min: 120, max: 230, step: 1, mode: 'numeric' },
  poidsDepart: { label: 'Poids de départ', unit: 'kg', show: (v) => `${dec(v)} kg`, min: 30, max: 250, step: 0.1, mode: 'decimal' },
};

function row(key) {
  const f = FIELDS[key];
  const v = getState().settings[key];
  return `
    <button class="row row--tap" data-edit="${key}">
      <span class="row-label">${f.label}</span>
      <span class="row-value">${f.show(v)}</span>
      ${icon('chevronRight', 18, 'row-chevron')}
    </button>`;
}

function editNumber(key) {
  const f = FIELDS[key];
  const current = getState().settings[key];
  const shown = f.toInput ? f.toInput(current) : current;
  sheet({
    title: f.label,
    build(body, close) {
      body.innerHTML = `
        <form class="stack-16" novalidate>
          <label class="big-input">
            <input type="text" inputmode="${f.mode}" autocomplete="off" enterkeyhint="done"
              value="${esc(dec2(shown).replace(/\s/g, ''))}" aria-label="${esc(f.label)}">
            <span class="big-input-unit">${f.unit}</span>
          </label>
          <p class="field-error" hidden></p>
          <button class="btn btn--primary" type="submit">Enregistrer</button>
        </form>`;
      const form = body.querySelector('form');
      const input = form.querySelector('input');
      const err = form.querySelector('.field-error');
      setTimeout(() => { input.focus(); input.select(); }, 280);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const x = parseNum(input.value);
        if (!Number.isFinite(x) || x < f.min || x > f.max) {
          err.textContent = `Entre une valeur entre ${dec(f.min)} et ${dec(f.max)} ${f.unit}.`;
          err.hidden = false;
          return;
        }
        const val = f.fromInput ? f.fromInput(x) : (f.mode === 'numeric' ? Math.round(x) : Math.round(x * 10) / 10);
        update((s) => { s.settings[key] = val; });
        close();
        rerender();
      });
    },
  });
}

function editDate() {
  sheet({
    title: 'Date de début',
    build(body, close) {
      body.innerHTML = `
        <form class="stack-16">
          <input class="input" type="date" required value="${esc(getState().settings.debut)}" aria-label="Date de début">
          <p class="sheet-text">Le programme compte les semaines 1 à 12 à partir de cette date.</p>
          <button class="btn btn--primary" type="submit">Enregistrer</button>
        </form>`;
      const form = body.querySelector('form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = form.querySelector('input').value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
        update((s) => { s.settings.debut = v; });
        close();
        rerender();
      });
    },
  });
}

async function doExport() {
  const json = JSON.stringify(exportPayload(), null, 2);
  const name = `appli-sport-${isoDate()}.json`;
  const done = () => {
    update((s) => { s.lastExport = new Date().toISOString(); });
    rerender();
    toast('Sauvegarde exportée');
  };
  const file = new File([json], name, { type: 'application/json' });
  // Sur iPhone : la feuille de partage permet « Enregistrer dans Fichiers ».
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      done();
      return;
    } catch (e) {
      if (e.name === 'AbortError') return; // annulé par l'utilisateur
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  done();
}

function readFile(file) {
  if (file.text) return file.text();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsText(file);
  });
}

async function handleImport(input) {
  const file = input.files?.[0];
  input.value = ''; // permet de rechoisir le même fichier
  if (!file) return;
  let parsed;
  try {
    parsed = parseImport(await readFile(file));
  } catch (e) {
    toast(e.message || 'Lecture du fichier impossible.');
    return;
  }
  const st = parsed.data.settings;
  const when = parsed.exportedAt ? ` du ${dateShortYear(new Date(parsed.exportedAt))}` : '';
  const ok = await confirmDialog({
    title: 'Importer',
    message: `Sauvegarde${when} : ${int(st.kcal)} kcal, ${int(st.prot)} g de protéines, ${dec2(st.eau / 1000)} L d\u2019eau. Remplacer les données actuelles par celles-ci ?`,
    confirm: 'Remplacer mes données',
  });
  if (!ok) return;
  replaceAll(parsed.data);
  rerender();
  toast('Sauvegarde importée');
}

async function doReset() {
  const ok = await confirmDialog({
    title: 'Tout remettre à zéro',
    message: 'Séances, repas, journal, pesées, réglages : tout sera effacé de ce téléphone. Exporte d’abord si tu veux garder une copie.',
    confirm: 'Tout effacer',
    danger: true,
  });
  if (!ok) return;
  resetAll();
  rerender();
  toast('Données remises à zéro');
}

async function appVersion() {
  try {
    const keys = await caches.keys();
    const k = keys.find((x) => x.startsWith('appli-sport-'));
    return k ? k.replace('appli-sport-', '') : '';
  } catch { return ''; }
}

export default {
  tab: null,
  render(el) {
    const s = getState();
    const modified = Object.keys(s.foodOverrides || {}).length;
    const lastExport = s.lastExport
      ? `Dernier export le ${dateShort(new Date(s.lastExport))}.`
      : 'Aucun export pour l’instant.';

    el.innerHTML = header({ title: 'Réglages', back: { label: 'Aujourd’hui', href: '#/aujourdhui' } })
      + `
      <h2 class="section-label">Objectifs</h2>
      <section class="card card--list">
        ${row('kcal')}
        ${row('prot')}
        ${row('eau')}
        ${row('pas')}
        <label class="row row--toggle">
          <span class="row-text">
            <span class="row-label">Objectif adapté au jour</span>
            <span class="row-sub">+200 kcal les jours de jambes, −200 le dimanche</span>
          </span>
          <input type="checkbox" class="switch" data-toggle="objectifAdapte" ${s.settings.objectifAdapte ? 'checked' : ''}>
        </label>
      </section>

      <h2 class="section-label">Programme</h2>
      <section class="card card--list">
        <button class="row row--tap" data-date>
          <span class="row-label">Date de début</span>
          <span class="row-value">${dateShortYear(parseIso(s.settings.debut))}</span>
          ${icon('chevronRight', 18, 'row-chevron')}
        </button>
        ${row('taille')}
        ${row('poidsDepart')}
      </section>

      <h2 class="section-label">Mes aliments</h2>
      <section class="card card--list">
        <a class="row row--tap" href="#/reglages/aliments">
          <span class="row-text">
            <span class="row-label">Valeurs nutritionnelles</span>
            <span class="row-sub">${FOODS.length} aliments${modified ? ` · ${modified} modifié${modified > 1 ? 's' : ''}` : ''}</span>
          </span>
          ${icon('chevronRight', 18, 'row-chevron')}
        </a>
      </section>

      <h2 class="section-label">Sauvegarde</h2>
      <div class="btn-pair">
        <button class="btn btn--primary btn--md" data-export>Exporter</button>
        <label class="btn btn--secondary btn--md file-btn">Importer<input type="file" data-import></label>
      </div>
      <p class="note">${lastExport} Exporte avant de changer de téléphone.</p>

      <button class="btn btn--danger" data-reset>Tout remettre à zéro</button>
      <p class="version" data-version></p>`;

    el.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => editNumber(b.dataset.edit)));
    el.querySelector('[data-date]').addEventListener('click', editDate);
    el.querySelector('[data-toggle]').addEventListener('change', (e) => {
      update((st) => { st.settings.objectifAdapte = e.target.checked; });
    });
    el.querySelector('[data-export]').addEventListener('click', doExport);
    const imp = el.querySelector('[data-import]');
    imp.addEventListener('change', () => handleImport(imp));
    el.querySelector('[data-reset]').addEventListener('click', doReset);
    appVersion().then((v) => {
      const n = el.querySelector('[data-version]');
      if (n && v) n.textContent = `Version ${v} · écran ${window.innerHeight} / ${screen.height}`;
    });
  },
};
