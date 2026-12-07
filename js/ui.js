// Composants d'interface partagés : feuille du bas, confirmation, message bref.

import { esc, dec, dec2, parseNum } from './format.js';
import { icon } from './icons.js';

const layer = () => document.getElementById('layer');

/**
 * Ouvre une feuille qui monte du bas de l'écran.
 * build(body, close) remplit le contenu. Renvoie une fonction pour fermer.
 */
export function sheet({ title, build, onClose }) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `
    <div class="sheet-backdrop"></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title || '')}">
      <div class="sheet-grip"></div>
      <header class="sheet-head">
        <h2 class="sheet-title">${esc(title || '')}</h2>
        <button class="icon-btn icon-btn--ghost" data-close aria-label="Fermer">${icon('close', 22)}</button>
      </header>
      <div class="sheet-body"></div>
    </section>`;
  layer().appendChild(wrap);
  document.body.classList.add('has-sheet');
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    wrap.classList.remove('open');
    document.activeElement?.blur?.();
    setTimeout(() => {
      wrap.remove();
      if (!layer().querySelector('.sheet-wrap')) document.body.classList.remove('has-sheet');
    }, 260);
    onClose?.();
  };
  wrap.querySelector('.sheet-backdrop').addEventListener('click', close);
  wrap.querySelector('[data-close]').addEventListener('click', close);
  build(wrap.querySelector('.sheet-body'), close);
  requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('open')));
  return close;
}

/** Demande une confirmation. Renvoie une promesse (true si confirmé). */
export function confirmDialog({ title, message, confirm = 'Confirmer', danger = false }) {
  return new Promise((resolve) => {
    let answered = false;
    sheet({
      title,
      onClose: () => { if (!answered) resolve(false); },
      build(body, close) {
        body.innerHTML = `
          <p class="sheet-text">${esc(message)}</p>
          <div class="stack-8">
            <button class="btn ${danger ? 'btn--danger-solid' : 'btn--primary'}" data-ok>${esc(confirm)}</button>
            <button class="btn btn--secondary" data-cancel>Annuler</button>
          </div>`;
        body.querySelector('[data-ok]').addEventListener('click', () => { answered = true; resolve(true); close(); });
        body.querySelector('[data-cancel]').addEventListener('click', () => { answered = true; resolve(false); close(); });
      },
    });
  });
}

/**
 * Feuille de saisie d'un nombre (pesée, pas…).
 * onSave(valeur) ; onDelete facultatif (bouton « Effacer » si une valeur existe).
 */
export function numberSheet({ title, unit, value, mode = 'decimal', min, max, digits = 1, note = '', onSave, onDelete }) {
  sheet({
    title,
    build(body, close) {
      const shown = value == null ? '' : (digits ? dec2(value) : String(value)).replace(/\s/g, '');
      body.innerHTML = `
        <form class="stack-16" novalidate>
          <label class="big-input">
            <input type="text" inputmode="${mode}" autocomplete="off" enterkeyhint="done"
              value="${esc(shown)}" placeholder="0" aria-label="${esc(title)}">
            <span class="big-input-unit">${esc(unit)}</span>
          </label>
          ${note ? `<p class="sheet-text">${esc(note)}</p>` : ''}
          <p class="field-error" hidden></p>
          <div class="stack-8">
            <button class="btn btn--primary" type="submit">Enregistrer</button>
            ${onDelete && value != null ? '<button class="btn btn--secondary" type="button" data-del>Effacer</button>' : ''}
          </div>
        </form>`;
      const form = body.querySelector('form');
      const input = form.querySelector('input');
      const err = form.querySelector('.field-error');
      setTimeout(() => { input.focus(); input.select(); }, 280);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const x = parseNum(input.value);
        if (!Number.isFinite(x) || x < min || x > max) {
          err.textContent = `Entre une valeur entre ${dec(min)} et ${dec(max)}${unit ? ` ${unit}` : ''}.`;
          err.hidden = false;
          return;
        }
        const f = 10 ** digits;
        close();
        onSave(Math.round(x * f) / f);
      });
      form.querySelector('[data-del]')?.addEventListener('click', () => { close(); onDelete(); });
    },
  });
}

let toastTimer;
/** Petit message en bas de l'écran. */
export function toast(message) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

// Quand le clavier de l'iPhone s'ouvre, on remonte les feuilles du bas au-dessus de lui.
if (window.visualViewport) {
  const vv = window.visualViewport;
  const onResize = () => {
    const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    document.documentElement.style.setProperty('--kb', `${Math.round(kb)}px`);
    document.body.classList.toggle('kb-open', kb > 80);
  };
  vv.addEventListener('resize', onResize);
  vv.addEventListener('scroll', onResize);
}
