// Programme d'entraînement : une séance par jour de la semaine.
// Exercice : séries × fourchette de répétitions (min-max), repos en secondes.
//   inc       : hausse de charge quand la progression est validée (2,5 kg par défaut)
//   pdc       : exercice au poids du corps (charge optionnelle)
//   unite     : 'reps' (défaut) ou 'sec' (gainage)
//   precision : variante ou précision affichée sous le nom

const ex = (id, nom, series, min, max, repos, opts = {}) => ({
  id, nom, series, min, max, repos, inc: 2.5, unite: 'reps', pdc: false, ...opts,
});

export const WORKOUTS = {
  lundi: {
    id: 'lundi', jour: 1, nom: 'Pecs + triceps', marche: 0,
    exercices: [
      ex('dc-barre', 'Développé couché barre', 4, 6, 8, 150),
      ex('di-halteres', 'Développé incliné haltères', 3, 8, 10, 120, { precision: 'Banc à 30°' }),
      ex('pec-deck', 'Pec deck', 3, 12, 15, 90, { precision: 'ou écarté poulie vis-à-vis' }),
      ex('triceps-corde', 'Triceps poulie haute', 3, 10, 12, 90, { precision: 'Extension à la corde' }),
      ex('triceps-tete', 'Triceps au-dessus de la tête', 3, 10, 12, 90, { precision: 'Extension au-dessus de la tête' }),
    ],
  },
  mardi: {
    id: 'mardi', jour: 2, nom: 'Dos + biceps', marche: 25,
    exercices: [
      ex('tractions', 'Tractions', 4, 6, 10, 150, { pdc: true, precision: 'Assistées si besoin, ou tirage vertical poitrine' }),
      ex('rowing-barre', 'Rowing barre penché', 4, 8, 10, 120),
      ex('tirage-horizontal', 'Tirage horizontal poulie basse', 3, 10, 12, 90, { precision: 'Prise neutre' }),
      ex('curl-incline', 'Curl incliné haltères', 3, 10, 12, 90),
      ex('curl-marteau', 'Curl marteau', 3, 10, 12, 90),
    ],
  },
  mercredi: {
    id: 'mercredi', jour: 3, nom: 'Jambes', marche: 0,
    exercices: [
      ex('squat', 'Squat barre', 4, 6, 8, 180, { inc: 5, precision: 'ou presse à cuisses' }),
      ex('sdt-roumain', 'Soulevé de terre roumain', 3, 8, 10, 150, { inc: 5 }),
      ex('presse', 'Presse à cuisses', 3, 10, 12, 120, { inc: 5 }),
      ex('leg-curl', 'Leg curl', 3, 10, 12, 90),
      ex('fentes', 'Fentes marchées', 3, 10, 10, 90, { precision: 'ou split squat bulgare · 10 par jambe' }),
      ex('mollets-debout', 'Mollets debout', 4, 12, 15, 60),
    ],
  },
  jeudi: {
    id: 'jeudi', jour: 4, nom: 'Épaules + abdos', marche: 25,
    exercices: [
      ex('dm-halteres', 'Développé militaire haltères', 4, 6, 10, 120, { precision: 'Assis' }),
      ex('elev-lat', 'Élévations latérales', 4, 12, 15, 60, { precision: 'Haltères' }),
      ex('oiseau', 'Oiseau poulie', 3, 12, 15, 60, { precision: 'ou pec deck inversé' }),
      ex('face-pull', 'Face pull', 3, 12, 15, 60),
      ex('releves-jambes', 'Relevés de jambes suspendu', 3, 10, 15, 60, { pdc: true }),
      ex('crunch-poulie', 'Crunch poulie', 3, 12, 15, 60),
      ex('gainage', 'Gainage planche', 3, 30, 60, 60, { pdc: true, unite: 'sec' }),
    ],
  },
  vendredi: {
    id: 'vendredi', jour: 5, nom: 'Haut du corps léger', marche: 30,
    exercices: [
      ex('dc-halteres', 'Développé couché haltères', 3, 10, 12, 120, { precision: 'Prise neutre' }),
      ex('tirage-vertical', 'Tirage vertical prise serrée', 3, 10, 12, 120, { precision: 'Prise neutre serrée' }),
      ex('rowing-haltere', 'Rowing haltère un bras', 3, 10, 12, 90, { precision: '10 à 12 par bras' }),
      ex('pompes', 'Pompes', 2, 12, 15, 90, { pdc: true, precision: 'ou machine à pecs convergente' }),
      ex('curl-poulie', 'Curl poulie', 2, 12, 15, 60),
      ex('triceps-barre', 'Triceps poulie barre droite', 2, 12, 15, 60),
      ex('elev-lat', 'Élévations latérales', 2, 15, 20, 60),
    ],
  },
  samedi: {
    id: 'samedi', jour: 6, nom: 'Jambes légères', marche: 0, optionnelle: true,
    exercices: [
      ex('presse', 'Presse à cuisses', 3, 12, 12, 90, { inc: 5 }),
      ex('leg-curl', 'Leg curl', 3, 12, 12, 90),
      ex('mollets-assis', 'Mollets assis', 3, 15, 15, 60),
    ],
  },
};

export const WORKOUT_ORDER = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
export const DAY_KEYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

/** Tous les exercices, une seule fois chacun, dans l'ordre du programme. */
export function allExercises() {
  const seen = new Map();
  for (const k of WORKOUT_ORDER) {
    for (const e of WORKOUTS[k].exercices) {
      if (!seen.has(e.id)) seen.set(e.id, { ...e, workout: k });
    }
  }
  return [...seen.values()];
}
