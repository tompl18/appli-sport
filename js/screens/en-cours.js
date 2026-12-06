// Exercice en cours : chrono de repos, échauffement, séries, saisie charge × répétitions.

import { icon } from '../icons.js';
import { WORKOUTS } from '../data/workouts.js';
import { getState, update } from '../store.js';
import {
  active, currentExercise, exerciseAt, doneSets, setDraft, goTo, logSet, removeSet,
  adjustRest, skipRest, markBeeped, toggleWarmup,
} from '../session.js';
import { prefill, record, advice, formatSets, formatSet, range, restLabel, round25 } from '../training.js';
import { dec, esc, parseNum } from '../format.js';
import { sheet, confirmDialog } from '../ui.js';
import { go, rerender } from '../nav.js';
import { unlock, beep } from '../beep.js';

const fmtClock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function exerciseList(a) {
  sheet({
    title: WORKOUTS[a.key].nom,
    build(body, close) {
      body.innerHTML = `<div class="stack-8">
        ${a.plan.map((p, i) => {
          const e = exerciseAt(a, i);
          const n = (a.log[p.id] || []).length;
          return `<button class="pick ${i === a.idx ? 'pick--on' : ''}" data-i="${i}">
            <span class="pick-day">${n >= p.sets ? icon('check', 18) : i + 1}</span>
            <span class="pick-name">${esc(e.nom)} <span class="muted">· ${n} / ${p.sets}</span></span>
          </button>`;
        }).join('')}
        <button class="btn btn--secondary" data-finish style="margin-top:8px">Terminer la séance maintenant</button>
      </div>`;
      body.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
        goTo(Number(b.dataset.i)); close(); rerender();
      }));
      body.querySelector('[data-finish]').addEventListener('click', () => { close(); go('seance/fin'); });
    },
  });
}

function editNote(exId, nom) {
  sheet({
    title: 'Ma note',
    build(body, close) {
      body.innerHTML = `
        <form class="stack-16">
          <p class="sheet-text">${esc(nom)} : réglage de machine, sensation, point à corriger.</p>
          <textarea class="input textarea" rows="3" maxlength="300" placeholder="Ex. banc à 2 crans, descente lente">${esc(getState().exNotes[exId] || '')}</textarea>
          <button class="btn btn--primary" type="submit">Enregistrer</button>
        </form>`;
      const form = body.querySelector('form');
      setTimeout(() => form.querySelector('textarea').focus(), 280);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = form.querySelector('textarea').value.trim();
        update((s) => { if (v) s.exNotes[exId] = v; else delete s.exNotes[exId]; });
        close(); rerender();
      });
    },
  });
}

function editValue({ title, unit, value, onSave }) {
  sheet({
    title,
    build(body, close) {
      body.innerHTML = `
        <form class="stack-16" novalidate>
          <label class="big-input">
            <input type="text" inputmode="decimal" autocomplete="off" value="${esc(dec(value))}" aria-label="${esc(title)}">
            <span class="big-input-unit">${unit}</span>
          </label>
          <button class="btn btn--primary" type="submit">OK</button>
        </form>`;
      const form = body.querySelector('form');
      const input = form.querySelector('input');
      setTimeout(() => { input.focus(); input.select(); }, 280);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const x = parseNum(input.value);
        if (!Number.isFinite(x) || x < 0 || x > 999) return;
        onSave(x); close();
      });
    },
  });
}

export default {
  tab: null,
  render(el) {
    const a = active();
    if (!a) { go('seance'); return undefined; }
    const ex = currentExercise(a);
    const sets = doneSets(a, ex.id);
    const allDone = sets.length >= ex.target;
    const isLastEx = a.idx >= a.plan.length - 1;
    const sec = ex.unite === 'sec';
    const draft = a.draft[ex.id] || prefill(ex, a.phaseId, sets);
    const rec = record(ex.id);
    const adv = advice(ex);
    const next = isLastEx ? null : exerciseAt(a, a.idx + 1);
    const note = getState().exNotes[ex.id];
    const setNum = sets.length + 1;

    // Échauffement : premier exercice de la séance, avec charge
    const firstKg = sets[0]?.kg ?? draft.kg;
    const showWarmup = a.idx === 0 && !ex.pdc && firstKg >= 20;
    const w1 = round25(firstKg * 0.5); const w2 = round25(firstKg * 0.75);

    const recTxt = rec ? ` · record <b class="accent">${formatSet(rec, ex)}</b>` : '';
    const nextKg = next ? prefill(next, a.phaseId, doneSets(a, next.id)).kg : 0;

    let mainLabel;
    if (!allDone) mainLabel = `Valider la série ${setNum}`;
    else if (!isLastEx) mainLabel = 'Exercice suivant';
    else mainLabel = 'Terminer la séance';

    el.innerHTML = `
      <header class="screen-head has-back">
        <div class="back-row">
          <a class="back" href="#/seance?jour=${a.key}">${icon('chevronLeft', 22)}<span>Séance</span></a>
          <button class="head-meta" data-list>Exercice ${a.idx + 1} / ${a.plan.length} · <span data-elapsed>0</span> min</button>
        </div>
        <h1 class="screen-title ${ex.nom.length > 26 ? 'screen-title--xs' : ex.nom.length > 14 ? 'screen-title--sm' : ''}">${esc(ex.nom)}</h1>
        <p class="head-sub">${allDone ? 'Toutes les séries faites' : `Série ${setNum} sur ${ex.target}`} · cible ${range(ex)}${recTxt}</p>
      </header>

      <section class="card rest" data-rest>
        <p class="label rest-label">Repos ${restLabel(ex.repos).toUpperCase()} · bip à la fin · écran allumé</p>
        <p class="rest-clock" data-clock>${fmtClock(ex.repos * 1000)}</p>
        <div class="bar"><span data-bar style="width:0%"></span></div>
        <div class="rest-btns">
          <button class="btn btn--secondary" data-rest-adj="-15">−15 s</button>
          <button class="btn btn--secondary" data-rest-adj="15">+15 s</button>
          <button class="btn btn--secondary" data-skip>Passer</button>
        </div>
      </section>

      ${showWarmup ? `
      <section class="warmup">
        <span class="warmup-title">Échauffement</span>
        ${[[w1, 8], [w2, 4]].map(([k, r], i) => `
          <button class="warmup-chip ${a.warmup[i] ? 'on' : ''}" data-warm="${i}" aria-pressed="${a.warmup[i]}">
            ${dec(k)}&nbsp;kg&nbsp;× ${r}${icon('check', 16)}
          </button>`).join('')}
      </section>` : ''}

      ${sets.map((s, i) => `
        <button class="set-done" data-del="${i}">
          <span class="set-num">${i + 1}</span>
          <span class="set-val">${formatSet(s, ex)}</span>
          ${icon('check', 22, 'accent')}
        </button>`).join('')}

      ${allDone ? `
        <section class="card">
          <p class="card-text">Exercice terminé.${isLastEx ? ' C’était le dernier.' : ''}</p>
          <button class="btn btn--secondary" data-extra style="margin-top:12px">Ajouter une série</button>
        </section>` : `
        <section class="card card--accent current">
          <div class="card-row">
            <p class="label label--accent">Série ${setNum}</p>
            ${adv.last ? `<p class="last-time">Dernière fois : ${formatSets(adv.last.sets, ex.unite)}</p>` : ''}
          </div>
          <div class="steppers">
            <div class="stepper">
              <p class="stepper-label">Charge (kg)${ex.pdc ? ' · option' : ''}</p>
              <div class="stepper-row">
                <button class="step-btn" data-step="kg" data-d="-2.5" aria-label="Moins 2,5 kg">${icon('minus', 22)}</button>
                <button class="step-val" data-edit-val="kg">${draft.kg > 0 || !ex.pdc ? dec(draft.kg) : 'PdC'}</button>
                <button class="step-btn" data-step="kg" data-d="2.5" aria-label="Plus 2,5 kg">${icon('plus', 22)}</button>
              </div>
            </div>
            <div class="stepper">
              <p class="stepper-label">${sec ? 'Durée (s)' : 'Répétitions'}</p>
              <div class="stepper-row">
                <button class="step-btn" data-step="reps" data-d="${sec ? -5 : -1}" aria-label="Moins">${icon('minus', 22)}</button>
                <button class="step-val" data-edit-val="reps">${draft.reps}</button>
                <button class="step-btn" data-step="reps" data-d="${sec ? 5 : 1}" aria-label="Plus">${icon('plus', 22)}</button>
              </div>
            </div>
          </div>
        </section>`}

      <section class="card">
        <p class="label">${next ? 'Ensuite' : 'Ensuite : fin de séance'}</p>
        ${next ? `<p class="next-title">${esc(next.nom)}${nextKg > 0 ? ` · ${dec(nextKg)} kg` : ''} · ${next.target} × ${range(next)}</p>` : ''}
        <button class="note-btn" data-note>${note ? `Ta note : ${esc(note)}` : 'Ajouter une note sur cet exercice'}</button>
      </section>

      <div class="action-bar action-bar--solo">
        <button class="btn btn--primary" data-main>${mainLabel}</button>
      </div>`;

    document.body.classList.add('has-action');

    // --- Actions ---
    const saveDraft = (d) => { setDraft(ex.id, d); rerender(); };
    el.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      const d = { ...draft };
      const k = b.dataset.step;
      d[k] = Math.max(0, Math.round((d[k] + Number(b.dataset.d)) * 10) / 10);
      saveDraft(d);
    }));
    el.querySelectorAll('[data-edit-val]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.editVal;
      editValue({
        title: k === 'kg' ? 'Charge' : sec ? 'Durée' : 'Répétitions',
        unit: k === 'kg' ? 'kg' : sec ? 's' : 'rép.',
        value: draft[k],
        onSave: (x) => saveDraft({ ...draft, [k]: k === 'kg' ? Math.round(x * 4) / 4 : Math.round(x) }),
      });
    }));
    el.querySelector('[data-main]').addEventListener('click', () => {
      unlock();
      if (!allDone) { logSet(ex.id, draft, ex.repos); rerender(); return; }
      if (!isLastEx) { goTo(a.idx + 1); rerender(); return; }
      go('seance/fin');
    });
    el.querySelector('[data-extra]')?.addEventListener('click', () => {
      update((s) => { s.active.plan[s.active.idx].sets += 1; });
      rerender();
    });
    el.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmDialog({
        title: `Série ${Number(b.dataset.del) + 1}`,
        message: 'Supprimer cette série ? Utile si tu as fait une erreur de saisie.',
        confirm: 'Supprimer la série',
        danger: true,
      });
      if (ok) { removeSet(ex.id, Number(b.dataset.del)); rerender(); }
    }));
    el.querySelectorAll('[data-warm]').forEach((b) => b.addEventListener('click', () => {
      toggleWarmup(Number(b.dataset.warm)); rerender();
    }));
    el.querySelectorAll('[data-rest-adj]').forEach((b) => b.addEventListener('click', () => {
      unlock(); adjustRest(Number(b.dataset.restAdj)); tick();
    }));
    el.querySelector('[data-skip]').addEventListener('click', () => { skipRest(); tick(); });
    el.querySelector('[data-note]').addEventListener('click', () => editNote(ex.id, ex.nom));
    el.querySelector('[data-list]').addEventListener('click', () => exerciseList(a));

    // --- Chrono : toujours recalculé à partir de l'heure de fin ---
    const clock = el.querySelector('[data-clock]');
    const bar = el.querySelector('[data-bar]');
    const restCard = el.querySelector('[data-rest]');
    const elapsed = el.querySelector('[data-elapsed]');
    function tick() {
      const cur = active();
      if (!cur) return;
      elapsed.textContent = Math.max(0, Math.floor((Date.now() - cur.startedAt) / 60000));
      const r = cur.rest;
      if (!r) {
        clock.textContent = fmtClock(ex.repos * 1000);
        bar.style.width = '0%';
        restCard.classList.remove('running', 'over');
        return;
      }
      const left = r.endAt - Date.now();
      clock.textContent = fmtClock(left);
      bar.style.width = `${Math.min(100, Math.max(0, (1 - left / r.dur) * 100))}%`;
      restCard.classList.add('running');
      restCard.classList.toggle('over', left <= 0);
      if (left <= 0 && !r.beeped) {
        if (-left < 15000) beep(); // pas de bip en retard si l'écran était verrouillé longtemps
        markBeeped();
      }
    }
    tick();
    const timer = setInterval(tick, 250);
    const onVis = () => { if (document.visibilityState === 'visible') tick(); };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
      document.body.classList.remove('has-action');
    };
  },
};
