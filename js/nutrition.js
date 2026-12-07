// Nutrition : totaux du jour, eau, aliments favoris et produits scannés.

import { getState, update, food } from './store.js';
import { journalFor } from './meals.js';
import { isoDate } from './format.js';

/** Aliment de la base ou produit scanné (id « p:code »). Valeurs pour 100 g. */
export function foodAny(id) {
  if (id.startsWith('p:')) {
    const p = getState().produits[id.slice(2)];
    return p ? { id, ...p } : null;
  }
  return food(id);
}

export const perGrams = (f, g) => ({
  kcal: Math.round((f.kcal * g) / 100),
  prot: Math.round((f.prot * g) / 10) / 10,
});

/** Totaux du journal pour une date. */
export function dayTotals(date = new Date()) {
  return journalFor(date).reduce((t, e) => ({ kcal: t.kcal + (e.kcal || 0), prot: t.prot + (e.prot || 0) }), { kcal: 0, prot: 0 });
}

export const waterFor = (date = new Date()) => getState().eau[isoDate(date)] || 0;

export function addWater(ml, date = new Date()) {
  const k = isoDate(date);
  update((s) => { s.eau[k] = Math.max(0, (s.eau[k] || 0) + ml); });
}

/** « jour haut du corps », « jour jambes », « jour de repos » */
export function dayType(date = new Date()) {
  const d = date.getDay();
  if (d === 0) return 'jour de repos';
  if (d === 3 || d === 6) return 'jour jambes';
  return 'jour haut du corps';
}

/** Recherche d'un code-barres sur Open Food Facts (seule requête réseau de l'appli). */
export async function lookupBarcode(code) {
  const saved = getState().produits[code];
  if (saved) return { code, ...saved };
  if (!navigator.onLine) throw new Error('Pas de connexion : la recherche du produit a besoin d’internet.');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  let json;
  try {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_fr,brands,nutriments`, { signal: ctrl.signal });
    if (res.status === 404) throw new Error('Produit introuvable sur Open Food Facts.');
    if (!res.ok) throw new Error('Open Food Facts ne répond pas. Réessaie plus tard.');
    json = await res.json();
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Open Food Facts met trop de temps à répondre.');
    if (e instanceof TypeError) throw new Error('Impossible de joindre Open Food Facts. Vérifie ta connexion.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
  const p = json?.product;
  if (!p || json.status === 0) throw new Error('Produit introuvable sur Open Food Facts.');
  const n = p.nutriments || {};
  let kcal = n['energy-kcal_100g'];
  if (kcal == null && n.energy_100g != null) kcal = n.energy_100g / 4.184; // kJ → kcal
  if (kcal == null) throw new Error('Ce produit n’a pas de valeurs nutritionnelles sur Open Food Facts. Ajoute-le avec « Aliment ».');
  const nom = [p.product_name_fr || p.product_name, p.brands?.split(',')[0]].filter(Boolean).join(' · ') || `Produit ${code}`;
  return {
    code,
    nom,
    kcal: Math.round(kcal),
    prot: Math.round((n.proteins_100g || 0) * 10) / 10,
    gluc: Math.round((n.carbohydrates_100g || 0) * 10) / 10,
    lip: Math.round((n.fat_100g || 0) * 10) / 10,
  };
}

export function saveProduct(prod) {
  const { code, ...rest } = prod;
  update((s) => { s.produits[code] = rest; });
}
