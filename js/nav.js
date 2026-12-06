// Petites fonctions de navigation, utilisables depuis n'importe quel écran.

let renderFn = () => {};
export function setRenderer(fn) { renderFn = fn; }

/** Ouvre un écran : go('reglages'), go('seance?jour=2') */
export function go(path) { location.hash = `#/${path}`; }

/** Redessine l'écran actuel en gardant la position de défilement. */
export function rerender() { renderFn(false); }
