// Bilan d'une semaine (du lundi au dimanche) : séances, volume, poids, nutrition, ressenti, conseils.

import { header } from './common.js';
import { icon } from '../icons.js';
import { getState, update } from '../store.js';
import { weekReport, weightAdvice, weekNumber } from '../tracking.js';
import { weekStart } from '../meals.js';
import { weekRange, defaultBilanMonday, signed } from './suivi.js';
import { int, dec, dec2, esc, parseIso, isoDate, addDays } from '../format.js';
import { go, rerender } from '../nav.js';
import { toast } from '../ui.js';

const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const plural = (n, one, many) => (n > 1 ? many : one);
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

function adviceLines(r, canApply) {
  const out = [];
  const kcal = getState().settings.kcal;
  const a = weightAdvice(r);
  let apply = null;
  if (!a) {
    out.push(r.weight == null
      ? 'Pèse-toi chaque matin : il faut deux semaines de pesées pour adapter les calories.'
      : 'Première semaine de pesées : le conseil sur les calories arrive la semaine prochaine.');
  } else {
    const move = a.drop >= 0 ? `en baisse de ${dec(a.drop)} kg` : `en hausse de ${dec(-a.drop)} kg`;
    if (a.kind === 'rapide') {
      out.push(`Poids moyen ${move} : c’est trop rapide, tu risques de perdre du muscle. Ajoute 150 kcal par jour.`);
      apply = kcal + 150;
    } else if (a.kind === 'lent') {
      out.push(`Poids moyen ${move}, moins de 0,3 kg par semaine depuis 2 semaines : retire 150 kcal ou ajoute 2 000 pas par jour.`);
      apply = kcal - 150;
    } else if (a.kind === 'lent1') {
      out.push(`Poids moyen ${move} : un peu lent. Si ça se répète la semaine prochaine, retire 150 kcal ou ajoute 2 000 pas par jour.`);
    } else {
      out.push(`Poids moyen ${move} : dans la cible, garde ${int(kcal)} kcal.`);
    }
  }
  const done = getState().ajustements[isoDate(r.monday)];
  let action = '';
  if (done) action = `<p class="applied">${icon('check', 18, 'accent')}Objectif passé à ${int(done)} kcal</p>`;
  else if (apply && canApply) action = `<button class="btn btn--secondary btn--md apply-btn" data-kcal="${apply}">Passer l’objectif à ${int(apply)} kcal</button>`;
  const advice = `<p>${esc(out[0])}</p>${action}`;

  const more = [];
  if (r.records.length) {
    const top = r.records.reduce((b, x) => (x.set.kg > b.set.kg ? x : b));
    const what = top.set.kg > 0 ? `${dec(top.set.kg)} kg` : `${top.set.reps} ${top.ex.unite === 'sec' ? 's' : 'répétitions'}`;
    const n = r.records.length;
    more.push(n === 1
      ? `1 record battu : ${lowerFirst(top.ex.nom)} à ${what}.`
      : `${n} records battus, dont ${lowerFirst(top.ex.nom)} à ${what}.`);
  }
  if (r.energie != null || r.sommeil != null) {
    const parts = [];
    if (r.energie != null) parts.push(`énergie ${dec(r.energie)} / 5`);
    if (r.sommeil != null) parts.push(`sommeil ${dec(r.sommeil)} / 5`);
    more.push(`Ressenti moyen : ${parts.join(', ')}.${r.sommeil != null && r.sommeil < 3.5 ? ' Vise 7 h de sommeil.' : ''}`);
  }
  if (r.sautes >= 2) more.push(`${r.sautes} repas sautés cette semaine : garde un skyr ou des œufs durs sous la main pour ne pas rater tes protéines.`);
  if (r.pas != null) more.push(`Pas : ${int(r.pas)} par jour en moyenne, objectif ${int(r.goal.pas)}.`);

  const fridayPassed = isoDate(new Date()) > isoDate(addDays(r.monday, 4));
  if (r.complete) {
    more.push(`Semaine complète. Série : ${r.streak} ${plural(r.streak, 'semaine complète', 'semaines complètes')} d’affilée.`);
  } else if (r.current && !fridayPassed) {
    const left = 5 - r.done;
    more.push(`Encore ${left} ${plural(left, 'séance', 'séances')} d’ici vendredi pour une semaine complète.`);
  } else if (r.week >= 1) {
    more.push(`Semaine incomplète (${r.done} / 5) : la série de semaines complètes repart de zéro.`);
  }
  return advice + more.map((t) => `<p>${esc(t)}</p>`).join('');
}

function stat(label, value, sub, good = false) {
  return `<section class="card stat-card">
    <p class="label">${label}</p>
    <p class="stat-big">${value}</p>
    <p class="stat-sub ${good ? 'good' : ''}">${sub}</p>
  </section>`;
}

export default {
  tab: 'suivi',
  render(el, params) {
    const today = new Date();
    const thisMonday = weekStart(today);
    let monday = /^\d{4}-\d{2}-\d{2}$/.test(params.semaine || '') ? weekStart(parseIso(params.semaine)) : defaultBilanMonday(today);
    if (monday > thisMonday) monday = thisMonday;
    const r = weekReport(monday, today);

    const prev = addDays(monday, -7);
    const next = addDays(monday, 7);
    const hasPrev = weekNumber(prev) >= 1;
    const hasNext = next <= thisMonday;
    const nav = `
      <button class="icon-btn" data-week="${isoDate(prev)}" aria-label="Semaine précédente" ${hasPrev ? '' : 'disabled'}>${icon('chevronLeft', 22)}</button>
      <button class="icon-btn" data-week="${isoDate(next)}" aria-label="Semaine suivante" ${hasNext ? '' : 'disabled'}>${icon('chevronRight', 22)}</button>`;

    const kicker = `${r.week >= 1 ? `Semaine ${r.week} · ` : ''}${esc(weekRange(monday))}${r.current ? ' · en cours' : ''}`;

    let volTxt = r.volume ? `Volume total ${int(r.volume)} kg` : 'Pas encore de séance enregistrée cette semaine.';
    if (r.volume && r.prevVolume) {
      const pc = Math.round(((r.volume - r.prevVolume) / r.prevVolume) * 100);
      const pw = weekNumber(prev);
      volTxt += ` · ${pc > 0 ? '+' : pc < 0 ? '−' : ''}${Math.abs(pc)} % par rapport à ${pw >= 1 ? `la semaine ${pw}` : 'la semaine d’avant'}`;
    }

    const wDiff = r.weight != null && r.prevWeight != null ? r.weight - r.prevWeight : null;
    const canApply = isoDate(monday) === isoDate(defaultBilanMonday(today)) || r.current;

    el.innerHTML = header({ kicker, title: 'Bilan', back: { label: 'Suivi', href: '#/suivi' }, right: `<div class="week-nav">${nav}</div>` }) + `
      <section class="card">
        <p class="label">Séances</p>
        <p class="sessions-big ${r.done >= 5 ? 'on' : ''}">${r.done} / 5<span>${plural(r.done, 'séance faite', 'séances faites')}</span></p>
        <div class="week-dots">
          ${LETTERS.map((l, i) => {
            const d = addDays(monday, i);
            const isToday = isoDate(d) === isoDate(today);
            return `<span class="wdot ${r.daysDone.has(i) ? 'on' : ''} ${isToday ? 'today' : ''}">${l}</span>`;
          }).join('')}
        </div>
        <p class="muted week-vol">${volTxt}</p>
      </section>
      <div class="stats-grid">
        ${stat('Poids moyen', r.weight == null ? '—' : `${dec(r.weight)} kg`,
          wDiff == null ? (r.weight == null ? 'pas de pesée' : 'première semaine') : `${signed(wDiff)} kg`, wDiff != null && wDiff < -0.05)}
        ${stat('Kcal par jour', r.kcal == null ? '—' : int(r.kcal), `objectif ${int(r.goal.kcal)}`)}
        ${stat('Protéines', r.prot == null ? '—' : `${int(r.prot)} g`, `objectif ${int(r.goal.prot)} g`)}
        ${stat('Eau par jour', r.eau == null ? '—' : `${dec(r.eau / 1000)} L`, `objectif ${dec2(r.goal.eau / 1000)} L`)}
      </div>
      <section class="card retain">
        <p class="label label--accent">À retenir</p>
        ${adviceLines(r, canApply)}
      </section>`;

    el.querySelectorAll('[data-week]').forEach((b) => b.addEventListener('click', () => go(`suivi/bilan?semaine=${b.dataset.week}`)));
    el.querySelector('[data-kcal]')?.addEventListener('click', (e) => {
      const v = Number(e.currentTarget.dataset.kcal);
      update((s) => { s.settings.kcal = v; s.ajustements[isoDate(monday)] = v; });
      toast(`Objectif : ${int(v)} kcal par jour`);
      rerender();
    });
  },
};
