// Mise en forme à la française : nombres, poids, dates.

const nf = (digits) => new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: digits,
});
const NF0 = nf(0);
const NF1 = nf(1);
const NF2 = nf(2);

/** 2350 → « 2 350 » */
export const int = (n) => NF0.format(Math.round(n || 0));
/** 72.5 → « 72,5 » (1 décimale max) */
export const dec = (n) => NF1.format(n || 0);
export const dec2 = (n) => NF2.format(n || 0);
/** 72.5 → « 72,5 kg » */
export const kg = (n) => `${dec(n)} kg`;

/** Lit un nombre saisi au clavier, avec virgule ou point. */
export function parseNum(str) {
  if (typeof str === 'number') return str;
  const clean = String(str ?? '').replace(/\s| | /g, '').replace(',', '.');
  if (clean === '' || clean === '.') return NaN;
  return Number(clean);
}

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
  'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_COURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août',
  'sept.', 'oct.', 'nov.', 'déc.'];

export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** « lundi 28 décembre » */
export const dateLong = (d) => `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;
/** « 28 déc » */
export const dateShort = (d) => `${d.getDate()} ${MOIS_COURT[d.getMonth()].replace('.', '')}`;
/** « 7 déc 2026 » */
export const dateShortYear = (d) => `${dateShort(d)} ${d.getFullYear()}`;
export const monthName = (m) => MOIS[m];
export const dayName = (d) => JOURS[d.getDay()];

// --- Dates « locales » au format AAAA-MM-JJ (évite les pièges de fuseau horaire) ---

export function isoDate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const j = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${j}`;
}

export function parseIso(s) {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(d, n) {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() + n);
  return r;
}

/** Nombre de jours entiers entre deux dates (b − a). */
export function daysBetween(a, b) {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / 86400000);
}

/** Échappe le texte saisi avant de l'insérer dans le HTML. */
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
