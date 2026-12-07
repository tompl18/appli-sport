// Données de l'appli : tout est rangé dans localStorage, sous une seule clé,
// avec un numéro de version pour pouvoir faire évoluer la structure sans rien perdre.

import { FOODS } from './data/foods.js';
import { DEFAULT_PLAN } from './data/recipes.js';

const KEY = 'appli-sport';
export const SCHEMA_VERSION = 6;

export function defaults() {
  return {
    version: SCHEMA_VERSION,
    createdAt: new Date().toISOString(),
    settings: {
      kcal: 2350,          // objectif calories par jour
      prot: 170,           // objectif protéines (g)
      eau: 2500,           // objectif eau (ml)
      pas: 10000,          // objectif pas
      objectifAdapte: true, // +200 kcal mercredi (jambes), −200 dimanche
      debut: '2026-12-07', // date de début du programme
      taille: 174,         // cm
      poidsDepart: 84,     // kg
    },
    foodOverrides: {},     // valeurs modifiées dans « Mes aliments », par id
    lastExport: null,      // date ISO du dernier export
    // Étape 2 : séances
    workouts: [],          // séances enregistrées
    active: null,          // séance en cours (survit à un rechargement)
    exNotes: {},           // ma note par exercice (réglage machine, sensation…)
    // Étape 3 : repas
    plan: structuredClone(DEFAULT_PLAN), // recette et portion par jour et par moment
    journal: {},           // ce que j'ai mangé, par date : { 'AAAA-MM-JJ': [ … ] }
    courses: { week: null, checked: {}, extras: [] }, // liste de courses de la semaine
    recipeChecks: {},      // cases cochées de la liste de courses d'une recette, par recette
    // Étape 4 : nutrition
    eau: {},               // eau bue par date, en ml
    favoris: ['poulet-cuit', 'riz-cru', 'pates', 'skyr', 'oeuf'], // favoris au gramme
    favGrams: {},          // dernier poids saisi pour chaque favori
    produits: {},          // produits scannés (Open Food Facts), gardés pour les revoir hors ligne
    // Étape 5 : suivi
    poids: {},             // pesées par date, en kg : { 'AAAA-MM-JJ': 82.6 }
    mesures: {},           // mensurations par date, en cm : { 'AAAA-MM-JJ': { taille, poitrine, bras } }
    pas: {},               // pas par date
    sautes: {},            // repas sautés par date : { 'AAAA-MM-JJ': ['midi'] }
    ajustements: {},       // objectif kcal changé depuis le bilan, par semaine (lundi) : { 'AAAA-MM-JJ': 2200 }
  };
}

// Complète un objet avec les valeurs par défaut manquantes (sans écraser l'existant).
function fill(target, def) {
  for (const k of Object.keys(def)) {
    const v = def[k];
    if (!(k in target) || target[k] === undefined) {
      target[k] = structuredClone(v);
    } else if (v && typeof v === 'object' && !Array.isArray(v)
      && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) {
      fill(target[k], v);
    }
  }
  return target;
}

/** Met à jour d'anciennes données vers la structure actuelle. */
export function migrate(data) {
  if (!data || typeof data !== 'object') throw new Error('Données illisibles');
  const v = Number(data.version) || 0;
  if (v > SCHEMA_VERSION) {
    throw new Error('Ces données viennent d’une version plus récente de l’appli. Mets l’appli à jour puis réessaie.');
  }
  // v1 → v2 : ajout des séances (les valeurs par défaut sont complétées ci-dessous).
  // v2 → v3 : ajout du planning des repas, du journal et des courses.
  // v3 → v4 : ajout de l'eau, des favoris et des produits scannés.
  // v4 → v5 : ajout des pesées, des mensurations et des pas.
  // v5 → v6 : ajout des repas sautés.
  // Les futures migrations iront ici : if (v < 7) { … }
  fill(data, defaults());
  data.version = SCHEMA_VERSION;
  return data;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    return migrate(JSON.parse(raw));
  } catch (e) {
    console.error('Lecture des données impossible', e);
    // On garde une copie de secours plutôt que de tout perdre.
    const raw = localStorage.getItem(KEY);
    if (raw) localStorage.setItem(`${KEY}-secours-${Date.now()}`, raw);
    return defaults();
  }
}

let state = load();
const listeners = new Set();

// Enregistre tout de suite les données mises à jour vers la structure actuelle.
try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* signalé au prochain enregistrement */ }

export const getState = () => state;

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    console.error(e);
    window.dispatchEvent(new CustomEvent('store-error', { detail: e }));
    return false;
  }
}

/** Modifie les données, les enregistre et prévient l'écran. */
export function update(fn) {
  fn(state);
  save();
  listeners.forEach((l) => l(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function replaceAll(data) {
  state = migrate(data);
  save();
  listeners.forEach((l) => l(state));
}

export function resetAll() {
  state = defaults();
  save();
  listeners.forEach((l) => l(state));
}

/** Demande à Safari de ne pas effacer les données en cas de manque de place. */
export async function persist() {
  try {
    if (navigator.storage?.persist) {
      const already = await navigator.storage.persisted?.();
      return already || (await navigator.storage.persist());
    }
  } catch { /* sans gravité */ }
  return false;
}

// --- Aliments : base + modifications de l'utilisateur ---

export function foods() {
  const o = state.foodOverrides || {};
  return FOODS.map((f) => ({ ...f, ...(o[f.id] || {}) }));
}

export function food(id) {
  const base = FOODS.find((f) => f.id === id);
  if (!base) return null;
  return { ...base, ...(state.foodOverrides?.[id] || {}) };
}

// --- Export / import ---

export function exportPayload() {
  return {
    app: 'appli-sport',
    exportedAt: new Date().toISOString(),
    data: state,
  };
}

/** Lit le texte d'un fichier exporté et renvoie des données prêtes à remplacer l'existant. */
export function parseImport(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('Ce fichier n’est pas une sauvegarde valide (JSON illisible).');
  }
  const data = json && json.app === 'appli-sport' ? json.data : null;
  if (!data || typeof data !== 'object' || !data.settings) {
    throw new Error('Ce fichier n’est pas une sauvegarde de cette appli.');
  }
  return { data: migrate(structuredClone(data)), exportedAt: json.exportedAt };
}
