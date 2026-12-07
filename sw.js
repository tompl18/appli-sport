// Service worker : garde l'appli en mémoire pour qu'elle marche hors ligne (salle de sport).
// IMPORTANT : à chaque modification de l'appli, augmenter VERSION.
// L'iPhone détecte alors la nouvelle version et se met à jour tout seul.

const VERSION = '1.5.1';
const CACHE = `appli-sport-${VERSION}`;

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/nav.js',
  './js/store.js',
  './js/format.js',
  './js/icons.js',
  './js/ui.js',
  './js/program.js',
  './js/data/foods.js',
  './js/data/workouts.js',
  './js/data/recipes.js',
  './js/data/recipe-details.js',
  './js/meals.js',
  './js/nutrition.js',
  './js/tracking.js',
  './js/scanner.js',
  './js/training.js',
  './js/session.js',
  './js/chart.js',
  './js/beep.js',
  './js/wakelock.js',
  './js/screens/common.js',
  './js/screens/today.js',
  './js/screens/seance.js',
  './js/screens/repas.js',
  './js/screens/nutrition.js',
  './js/screens/suivi.js',
  './js/screens/bilan.js',
  './js/screens/reglages.js',
  './js/screens/aliments.js',
  './js/screens/en-cours.js',
  './js/screens/fin.js',
  './js/screens/courbe.js',
  './js/screens/mois.js',
  './js/screens/recipe-picker.js',
  './js/screens/planning.js',
  './js/screens/courses.js',
  './js/screens/recette.js',
  './fonts/barlow-condensed-latin-600-normal.woff2',
  './fonts/barlow-condensed-latin-700-normal.woff2',
  './fonts/inter-latin-400-normal.woff2',
  './fonts/inter-latin-500-normal.woff2',
  './fonts/inter-latin-600-normal.woff2',
  './vendor/zxing.min.js',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // cache: 'reload' : on contourne le cache HTTP pour être sûr d'avoir les derniers fichiers.
      .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k.startsWith('appli-sport-') && k !== CACHE)
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Seuls les fichiers de l'appli passent par le cache (Open Food Facts va directement au réseau).
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(caches.match('./index.html').then((r) => r || fetch(request)));
    return;
  }
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => cached || fetch(request)),
  );
});
