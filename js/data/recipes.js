// Recettes : une portion, moins de 15 minutes de travail.
// ingredients : aliments de la base (en grammes, poids crus ou tels que vendus)
// extras      : achats hors base (citron…), comptés dans les courses mais pas dans les kcal
// gout        : assaisonnement « au goût » (jamais dans les courses)

const r = (id, nom, temps, opts) => ({
  id, nom, temps, sansCuisson: false, moments: [], ingredients: [], extras: [], gout: '', etapes: [], ...opts,
});

export const RECIPES = [
  r('bol-skyr', 'Bol skyr, avoine, banane', 2, {
    sansCuisson: true, moments: ['matin', 'collation'],
    ingredients: [['skyr', 250], ['avoine', 50], ['banane', 120]],
    etapes: ['Verse le skyr dans un bol.', 'Ajoute les flocons et la banane coupée en rondelles.', 'Mélange et mange.'],
  }),
  r('omelette', 'Omelette jambon, pain complet', 8, {
    moments: ['matin', 'midi'],
    ingredients: [['oeuf', 200], ['jambon', 80], ['pain-complet', 70], ['huile-olive', 3]],
    gout: 'Sel, poivre',
    etapes: ['Bats les œufs.', 'Fais chauffer l’huile, ajoute le jambon coupé et les œufs, cuis 3 min à la poêle.', 'Sers avec le pain.'],
  }),
  r('wrap-thon', 'Wrap au thon', 5, {
    sansCuisson: true, moments: ['midi'],
    ingredients: [['tortilla', 120], ['thon', 140], ['fromage-blanc', 50], ['crudites', 80]],
    gout: 'Sel, poivre',
    etapes: ['Mélange le thon égoutté et le fromage blanc.', 'Garnis les tortillas avec ce mélange et les crudités.', 'Roule et c’est prêt.'],
  }),
  r('poulet-riz-hv', 'Poulet, riz, haricots verts', 5, {
    moments: ['midi', 'diner'],
    ingredients: [['poulet-cuit', 150], ['riz-sachet', 200], ['haricots-verts', 200]],
    gout: 'Sel, poivre, épices au choix',
    etapes: ['Haricots verts 5 min au micro-ondes.', 'Riz 2 min au micro-ondes.', 'Assemble avec le poulet.'],
  }),
  r('pates-thon', 'Pâtes au thon et à la tomate', 12, {
    moments: ['midi', 'diner'],
    ingredients: [['pates', 90], ['thon', 140], ['sauce-tomate', 100]],
    gout: 'Sel, poivre, origan',
    etapes: ['Cuis les pâtes dans l’eau salée et égoutte.', 'Ajoute le thon et la sauce tomate.', 'Réchauffe 1 min en mélangeant.'],
  }),
  r('steak-pdt', 'Steak haché, pommes de terre, salade', 10, {
    moments: ['diner'],
    ingredients: [['boeuf-5', 150], ['pdt', 300], ['crudites', 50], ['huile-olive', 5]],
    gout: 'Sel, poivre',
    etapes: ['Coupe les pommes de terre, 8 min au micro-ondes.', 'Cuis le steak 3 min par face à la poêle.', 'Sers avec la salade arrosée d’huile.'],
  }),
  r('saumon-papillote', 'Saumon en papillote, riz, brocolis', 3, {
    tempsLabel: '3 min + 15 min de four', moments: ['diner'],
    ingredients: [['saumon', 125], ['riz-sachet', 200], ['brocolis', 200]],
    gout: 'Sel, poivre, aneth',
    etapes: ['Saumon en papillote, 15 min au four à 200 °C.', 'Brocolis 6 min au micro-ondes.', 'Riz 2 min au micro-ondes, puis sers.'],
  }),
  r('boeuf-pates-hv', 'Bœuf haché, pâtes complètes, haricots verts', 20, {
    moments: ['diner'],
    ingredients: [['boeuf-5', 150], ['pates-completes', 90], ['haricots-verts', 200], ['sauce-tomate', 100], ['huile-olive', 5]],
    gout: 'Ail, origan, sel, poivre',
    etapes: ['Cuis les pâtes 10 min dans l’eau salée.', 'Cuis les haricots 8 min à la vapeur.', 'Saisis le bœuf 5 min dans l’huile, ajoute l’ail, la sauce et l’origan, 3 min.', 'Mélange le tout et sers.'],
  }),
  r('poulet-citron', 'Poulet citron, riz, brocolis', 25, {
    tempsLabel: '25 min pour 3 portions', moments: ['midi'], prep: true,
    ingredients: [['poulet-cru', 150], ['riz-cru', 90], ['brocolis', 200], ['huile-olive', 10]],
    extras: [{ id: 'citron', nom: 'Citron', qte: 1 / 3, rayon: 'Fruits et légumes', unite: 'citron' }],
    gout: 'Sel, poivre',
    etapes: ['À préparer en avance pour 3 jours : multiplie les quantités par 3.', 'Cuis le riz.', 'Saisis le poulet en dés 8 min avec l’huile et le jus de citron.', 'Brocolis au micro-ondes. Répartis en 3 boîtes : se garde 3 jours au frigo.'],
  }),
  r('salade-lentilles', 'Salade lentilles, poulet, carottes', 3, {
    sansCuisson: true, moments: ['midi'],
    ingredients: [['lentilles', 200], ['poulet-cuit', 120], ['carottes', 100], ['huile-olive', 5]],
    gout: 'Sel, poivre, moutarde',
    etapes: ['Mets tout dans un saladier.', 'Mélange et assaisonne.'],
  }),
  r('sandwich-poulet', 'Sandwich complet au poulet', 3, {
    sansCuisson: true, moments: ['midi'],
    ingredients: [['pain-complet', 100], ['poulet-cuit', 120], ['fromage-blanc', 30], ['crudites', 50]],
    gout: 'Sel, poivre',
    etapes: ['Tartine le pain de fromage blanc.', 'Garnis de poulet et de crudités, referme.'],
  }),
  r('riz-oeufs-pois', 'Riz, œufs au plat, petits pois', 10, {
    moments: ['midi', 'diner'],
    ingredients: [['riz-sachet', 200], ['oeuf', 150], ['petits-pois', 150], ['huile-olive', 5]],
    gout: 'Sel, poivre',
    etapes: ['Petits pois 5 min au micro-ondes, riz 2 min.', 'Cuis les œufs au plat dans l’huile, 3 min.', 'Sers les œufs sur le riz et les petits pois.'],
  }),
  r('quesadilla', 'Quesadilla au poulet', 6, {
    moments: ['diner'],
    ingredients: [['tortilla', 120], ['poulet-cuit', 120], ['emmental', 30]],
    gout: 'Épices au choix',
    etapes: ['Garnis une moitié des tortillas de poulet et d’emmental.', 'Plie, puis 2 min par face à la poêle.'],
  }),
  r('fb-fruits-whey', 'Fromage blanc, fruits rouges, whey', 2, {
    sansCuisson: true, moments: ['collation'],
    ingredients: [['fromage-blanc', 250], ['fruits-rouges', 100], ['whey', 15]],
    etapes: ['Mélange le fromage blanc et la whey.', 'Ajoute les fruits rouges (décongelés 1 min au micro-ondes si tu veux).'],
  }),
  r('shaker-banane', 'Shaker de whey et banane', 1, {
    sansCuisson: true, moments: ['collation'],
    ingredients: [['whey', 30], ['banane', 120]],
    etapes: ['Secoue la whey avec 300 ml d’eau ou de lait écrémé.', 'Mange la banane à côté.'],
  }),
].map((x) => ({ ...x, ingredients: x.ingredients.map(([food, g]) => ({ food, g })) }));

export const MOMENTS = [
  { id: 'matin', nom: 'Matin' },
  { id: 'midi', nom: 'Midi' },
  { id: 'collation', nom: 'Collation' },
  { id: 'diner', nom: 'Dîner' },
];

const slot = (r, p = 1) => ({ r, p });
// Planning de départ (modifiable) : portions ajustées pour viser l'objectif du jour.
export const DEFAULT_PLAN = {
  lundi: { matin: slot('bol-skyr', 1.25), midi: slot('poulet-citron', 1.25), collation: slot('shaker-banane'), diner: slot('boeuf-pates-hv', 1.25) },
  mardi: { matin: slot('bol-skyr', 1.25), midi: slot('poulet-citron', 1.25), collation: slot('fb-fruits-whey'), diner: slot('steak-pdt', 1.25) },
  mercredi: { matin: slot('omelette'), midi: slot('poulet-citron', 1.25), collation: slot('shaker-banane'), diner: slot('saumon-papillote', 1.25) },
  jeudi: { matin: slot('bol-skyr', 1.25), midi: slot('wrap-thon', 1.25), collation: slot('fb-fruits-whey'), diner: slot('quesadilla', 1.25) },
  vendredi: { matin: slot('bol-skyr', 1.25), midi: slot('salade-lentilles', 1.25), collation: slot('shaker-banane', 1.5), diner: slot('pates-thon', 1.25) },
  samedi: { matin: slot('omelette'), midi: slot('sandwich-poulet', 1.25), collation: slot('fb-fruits-whey'), diner: slot('riz-oeufs-pois', 1.25) },
  dimanche: { matin: slot('bol-skyr', 1.25), midi: slot('poulet-riz-hv', 1.25), collation: slot('fb-fruits-whey'), diner: slot('steak-pdt', 1.25) },
};

export const WEEK_DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
