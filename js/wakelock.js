// Garde l'écran allumé pendant la séance (API Wake Lock, iOS 16.4 et plus).

let lock = null;
let wanted = false;

async function request() {
  if (!wanted || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
  try {
    lock = await navigator.wakeLock.request('screen');
    lock.addEventListener('release', () => { lock = null; });
  } catch { /* refusé (batterie faible…) : sans gravité */ }
}

export function keepAwake(on) {
  wanted = on;
  if (on && !lock) request();
  if (!on && lock) { lock.release().catch(() => {}); lock = null; }
}

// Le verrou saute quand l'appli passe en arrière-plan : on le reprend au retour.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wanted && !lock) request();
});
