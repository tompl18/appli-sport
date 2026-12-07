// Suivi : poids (moyenne 7 jours, courbe, projection), pesée du jour, mensurations, lien vers le bilan.

import { header } from './common.js';
import { icon } from '../icons.js';
import { programInfo, startDate } from '../program.js';
import { getState } from '../store.js';
import {
  weighIns, weightOn, setWeight, currentAvg, weightCurve, projection,
  MESURES, measures, setMeasures, round1, weekNumber,
} from '../tracking.js';
import { weekStart } from '../meals.js';
import { lineChart } from '../chart.js';
import { dec, dec2, esc, cap, dateLong, monthName, parseNum, parseIso, addDays, isoDate } from '../format.js';
import { rerender } from '../nav.js';
import { sheet, toast, confirmDialog } from '../ui.js';

/** « +0,5 » · « −2,5 » · « 0 » */
export const signed = (x, digits = 1) => {
  const r = Math.round(x * 10 ** digits) / 10 ** digits;
  if (r === 0) return '0';
  return `${r > 0 ? '+' : '−'}${dec(Math.abs(r))}`;
};

/** « 21 au 27 décembre » · « 28 décembre au 3 janvier » */
export function weekRange(monday) {
  const sun = addDays(monday, 6);
  if (monday.getMonth() === sun.getMonth()) return `${monday.getDate()} au ${sun.getDate()} ${monthName(sun.getMonth())}`;
  return `${monday.getDate()} ${monthName(monday.getMonth())} au ${sun.getDate()} ${monthName(sun.getMonth())}`;
}

/** Semaine montrée par défaut dans le bilan : la dernière semaine terminée du programme. */
export function defaultBilanMonday(today = new Date()) {
  const prev = addDays(weekStart(today), -7);
  return weekNumber(prev) >= 1 ? prev : weekStart(today);
}

const dayMonth = (d) => `${d.getDate()} ${monthName(d.getMonth())}`;

function weightCard() {
  const s = getState().settings;
  const cur = currentAvg();
  if (!cur) {
    return `<section class="card">
      <p class="label">Poids · moyenne 7 jours</p>
      <p class="muted card-text">Pas encore de pesée. Pèse-toi le matin, à jeun, après être passé aux toilettes. Départ : ${dec(s.poidsDepart)} kg.</p>
    </section>`;
  }
  const diff = cur.value - s.poidsDepart;
  const { dots, line } = weightCurve();
  const proj = projection();
  const ys = dots.map((d) => d.y);
  const span = Math.max(...ys) - Math.min(...ys);
  const step = span <= 2.5 ? 1 : span <= 8 ? 2 : undefined;
  const p = programInfo();
  let projTxt = '';
  if (proj && !p.after) {
    projTxt = `<p class="proj">À ce rythme : <b>${dec(proj.value)} kg en semaine 12</b> <span class="muted">(${dayMonth(proj.date)})</span></p>`;
  } else if (!p.after) {
    projTxt = '<p class="proj muted">Projection en semaine 12 dès que tu as au moins une semaine de pesées.</p>';
  }
  return `<section class="card">
    <div class="card-row"><p class="label">Poids · moyenne 7 jours</p><button class="link-btn link-btn--sm" data-history>Pesées</button></div>
    <div class="weight-head">
      <p class="weight-big">${dec(round1(cur.value))}<span>kg</span></p>
      <p class="weight-diff ${diff < -0.05 ? 'good' : ''}">${signed(diff)} kg depuis le départ</p>
    </div>
    ${dots.length >= 2 ? lineChart({ points: line, dots, height: 190, markers: 'last', xLabels: 'ends', step }) : ''}
    ${projTxt}
  </section>`;
}

function weighCard() {
  const today = weightOn();
  return `<form class="card weigh-card" data-weigh novalidate>
    <label class="weigh-field">
      <span class="label">Pesée du jour (kg)</span>
      <input type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="—"
        value="${today == null ? '' : esc(dec2(today))}" aria-label="Pesée du jour en kg">
    </label>
    <button class="btn btn--primary weigh-btn" type="submit">Enregistrer</button>
  </form>`;
}

function measuresCard() {
  const m = measures();
  const any = MESURES.some((x) => m.byId[x.id]);
  const btn = `<button class="link-btn link-btn--sm" data-measure>${any ? 'Mettre à jour' : 'Mesurer'}</button>`;
  if (!any) {
    return `<section class="card">
      <div class="card-row"><p class="label">Mensurations</p>${btn}</div>
      <p class="muted card-text">Mesure-toi une fois par semaine, le matin, au même endroit : taille au niveau du nombril, poitrine au niveau des pectoraux, bras contracté.</p>
    </section>`;
  }
  return `<section class="card">
    <div class="card-row"><p class="label">Mensurations</p>${btn}</div>
    <div class="list measures">
      ${MESURES.map((x) => {
        const v = m.byId[x.id];
        if (!v) return `<div class="list-row"><span>${x.nom}</span><span class="muted">—</span></div>`;
        const d = v.last.v - v.first.v;
        const same = v.first.date === v.last.date;
        const good = x.id === 'taille' ? d < 0 : false;
        return `<div class="list-row">
          <span>${x.nom}</span>
          <span class="m-vals"><b>${dec(v.last.v)} cm</b><span class="m-diff ${good ? 'good' : ''}">${same ? 'départ' : `${signed(d)} cm`}</span></span>
        </div>`;
      }).join('')}
    </div>
    <p class="muted small m-date">Dernière mesure : ${esc(dateLong(parseIso(m.lastDate)))}</p>
  </section>`;
}

function measureSheet() {
  const m = measures();
  sheet({
    title: 'Mensurations du jour',
    build(body, close) {
      body.innerHTML = `
        <form class="stack-16" novalidate>
          <div class="list">
            ${MESURES.map((x) => {
              const v = m.byId[x.id]?.last.v;
              return `<label class="list-row m-row">
                <span>${x.nom}</span>
                <span class="g-input g-input--cm">
                  <input type="text" inputmode="decimal" autocomplete="off" name="${x.id}" value="${v == null ? '' : esc(dec2(v))}" aria-label="${x.nom} en cm">
                  <span>cm</span>
                </span>
              </label>`;
            }).join('')}
          </div>
          <p class="sheet-text">Les valeurs déjà remplies sont celles de ta dernière mesure : modifie celles qui ont changé.</p>
          <p class="field-error" hidden></p>
          <button class="btn btn--primary" type="submit">Enregistrer</button>
        </form>`;
      const form = body.querySelector('form');
      const err = form.querySelector('.field-error');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const vals = {};
        for (const x of MESURES) {
          const raw = form.elements[x.id].value.trim();
          if (!raw) continue;
          const n = parseNum(raw);
          if (!Number.isFinite(n) || n < 15 || n > 200) {
            err.textContent = `${x.nom} : entre une valeur entre 15 et 200 cm.`;
            err.hidden = false;
            return;
          }
          vals[x.id] = Math.round(n * 10) / 10;
        }
        if (!Object.keys(vals).length) { err.textContent = 'Entre au moins une mesure.'; err.hidden = false; return; }
        setMeasures(vals);
        close();
        toast('Mensurations enregistrées');
        rerender();
      });
    },
  });
}

function historySheet() {
  sheet({
    title: 'Pesées',
    build(body) {
      const draw = () => {
        const list = weighIns().reverse();
        body.innerHTML = list.length ? `
          <div class="list">
            ${list.map((p) => `<div class="list-row j-row">
              <span>${esc(cap(dateLong(parseIso(p.date))))}</span>
              <span class="m-vals"><b>${dec(p.y)} kg</b>
                <button class="icon-btn icon-btn--ghost" data-del="${p.date}" aria-label="Supprimer la pesée">${icon('trash', 20)}</button>
              </span>
            </div>`).join('')}
          </div>` : '<p class="sheet-text">Aucune pesée pour l’instant.</p>';
        body.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
          const d = b.dataset.del;
          const ok = await confirmDialog({
            title: 'Supprimer cette pesée ?',
            message: `${cap(dateLong(parseIso(d)))} : ${dec(getState().poids[d])} kg.`,
            confirm: 'Supprimer',
            danger: true,
          });
          if (!ok) return;
          setWeight(null, parseIso(d));
          draw();
          rerender();
        }));
      };
      draw();
    },
  });
}

export default {
  tab: 'suivi',
  render(el) {
    const p = programInfo();
    let kicker;
    if (p.before) kicker = `Reprise ${esc(dateLong(startDate()))}`;
    else if (p.after) kicker = 'Programme terminé';
    else kicker = `Semaine ${p.week} · ${esc(p.phase.nom)}`;

    const bm = defaultBilanMonday();
    const wn = weekNumber(bm);

    el.innerHTML = header({ kicker, title: 'Suivi' })
      + weightCard()
      + weighCard()
      + measuresCard()
      + `<a class="card link-card" href="#/suivi/bilan?semaine=${isoDate(bm)}">
          <span class="row-text">
            <span class="link-card-title">Bilan de la semaine</span>
            <span class="link-card-txt">${wn >= 1 ? `Semaine ${wn} · ` : ''}${esc(weekRange(bm))}</span>
          </span>
          ${icon('chevronRight', 20, 'row-chevron')}
        </a>`;

    const form = el.querySelector('[data-weigh]');
    const input = form.querySelector('input');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const x = parseNum(input.value);
      if (!Number.isFinite(x) || x < 30 || x > 250) {
        toast('Entre ton poids en kg, par exemple 82,6');
        input.focus();
        return;
      }
      input.blur();
      setWeight(Math.round(x * 10) / 10);
      toast('Pesée enregistrée');
      rerender();
    });
    el.querySelector('[data-measure]').addEventListener('click', measureSheet);
    el.querySelector('[data-history]')?.addEventListener('click', historySheet);
  },
};
