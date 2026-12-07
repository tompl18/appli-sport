// Point d'entrée : navigation entre les écrans, barre d'onglets, mise à jour automatique.

import { icon } from './icons.js';
import { persist } from './store.js';
import { toast } from './ui.js';
import { setRenderer } from './nav.js';
import today from './screens/today.js';
import seance from './screens/seance.js';
import repas from './screens/repas.js';
import nutrition from './screens/nutrition.js';
import suivi from './screens/suivi.js';
import bilan from './screens/bilan.js';
import reglages from './screens/reglages.js';
import aliments from './screens/aliments.js';
import enCours from './screens/en-cours.js';
import fin from './screens/fin.js';
import courbe from './screens/courbe.js';
import mois from './screens/mois.js';
import planning from './screens/planning.js';
import courses from './screens/courses.js';
import recette from './screens/recette.js';
import { getState } from './store.js';
import { keepAwake } from './wakelock.js';

const TABS = [
  { id: 'aujourdhui', label: 'Aujourd’hui', icon: 'sun' },
  { id: 'seance', label: 'Séance', icon: 'dumbbell' },
  { id: 'repas', label: 'Repas', icon: 'fork' },
  { id: 'nutrition', label: 'Nutrition', icon: 'flame' },
  { id: 'suivi', label: 'Suivi', icon: 'trend' },
];

// Chaque écran : { tab: onglet actif (ou null = barre cachée), render(el, params) }
const ROUTES = {
  aujourdhui: today,
  seance,
  repas,
  nutrition,
  suivi,
  reglages,
  'reglages/aliments': aliments,
  'seance/en-cours': enCours,
  'seance/fin': fin,
  'seance/exercice': courbe,
  'seance/mois': mois,
  'repas/planning': planning,
  'repas/courses': courses,
  'repas/recette': recette,
  'suivi/bilan': bilan,
};

const view = document.getElementById('view');
const tabbar = document.getElementById('tabbar');
let cleanup = null;
let currentKey = null;

function parseHash() {
  const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [path, query = ''] = raw.split('?');
  const params = Object.fromEntries(new URLSearchParams(query));
  let key = path || 'aujourdhui';
  if (!ROUTES[key]) key = 'aujourdhui';
  return { key, params };
}

function render(resetScroll = true) {
  const { key, params } = parseHash();
  const screen = ROUTES[key];
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  const y = window.scrollY;
  view.innerHTML = '';
  if (key !== currentKey) delete view.dataset.scrolledTo;
  view.dataset.screen = key.replace('/', '-');
  cleanup = screen.render(view, params) || null;

  const showTabs = screen.tab !== null && screen.tab !== undefined;
  document.body.classList.toggle('no-tabs', !showTabs);
  tabbar.querySelectorAll('.tab').forEach((t) => {
    const active = t.dataset.tab === screen.tab;
    t.classList.toggle('active', active);
    if (active) t.setAttribute('aria-current', 'page');
    else t.removeAttribute('aria-current');
  });
  if (resetScroll && key !== currentKey) window.scrollTo(0, 0);
  else window.scrollTo(0, y);
  currentKey = key;
  // Écran allumé tant qu'une séance est en cours
  keepAwake(!!getState().active);
}

function buildTabbar() {
  tabbar.innerHTML = TABS.map((t) => `
    <a class="tab" href="#/${t.id}" data-tab="${t.id}">
      ${icon(t.icon, 26)}
      <span>${t.label}</span>
    </a>`).join('');
}

// --- Service worker : fonctionnement hors ligne + mise à jour automatique ---

function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Une nouvelle version vient de s'installer : on recharge une seule fois.
    if (!hadController || reloading) return;
    reloading = true;
    sessionStorage.setItem('just-updated', '1');
    location.reload();
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') check();
    });
    setInterval(check, 30 * 60 * 1000);
  }).catch((e) => console.warn('Service worker non enregistré', e));
}

window.addEventListener('store-error', () => {
  toast('Enregistrement impossible : mémoire pleine. Exporte tes données.');
});

// Certaines versions d'iOS donnent à l'appli installée une fenêtre plus courte que l'écran :
// on mesure l'écart pour coller la barre d'onglets au vrai bord du bas.
function fitViewport() {
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const portrait = window.innerHeight > window.innerWidth;
  let gap = 0;
  if (standalone && portrait) gap = Math.max(0, screen.height - window.innerHeight);
  if (gap > 80) gap = 0; // valeur aberrante : on ignore
  document.documentElement.style.setProperty('--vp-gap', `${gap}px`);
}
fitViewport();
window.addEventListener('resize', fitViewport);
window.addEventListener('orientationchange', () => setTimeout(fitViewport, 300));

// Bloque le zoom par pincement (gestes propres à Safari sur iPhone).
['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => {
  document.addEventListener(t, (e) => e.preventDefault(), { passive: false });
});
// Bloque le zoom par double-tap, même si on tape très vite sur un bouton.
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTouchEnd < 350 && e.target.closest('button, a, label, .btn')) {
    e.preventDefault();
    e.target.closest('button, a, label, .btn').click();
  }
  lastTouchEnd = now;
}, { passive: false });

setRenderer(render);
buildTabbar();
window.addEventListener('hashchange', () => render(true));
render(true);
registerSW();
persist();

if (sessionStorage.getItem('just-updated')) {
  sessionStorage.removeItem('just-updated');
  setTimeout(() => toast('Appli mise à jour'), 400);
}
