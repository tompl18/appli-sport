// Base d'aliments : valeurs moyennes pour 100 g (modifiables dans Réglages).
// rayon : sert à regrouper la liste de courses.
// unite : poids d'une pièce (œuf, banane, tortilla), pour l'affichage.
// courses : nom dans la liste de courses · achat : 'nombre' (12 œufs) ou 'pieces' (2 × 125 g)

export const RAYONS = [
  'Viandes et poissons',
  'Crèmerie et œufs',
  'Féculents',
  'Fruits et légumes',
  'Surgelés',
  'Épicerie',
];

export const FOODS = [
  { id: 'poulet-cru', nom: 'Blanc de poulet cru', courses: 'Blanc de poulet', rayon: 'Viandes et poissons', kcal: 110, prot: 23, gluc: 0, lip: 1.5 },
  { id: 'poulet-cuit', nom: 'Poulet cuit en dés', rayon: 'Viandes et poissons', kcal: 150, prot: 30, gluc: 0, lip: 3 },
  { id: 'boeuf-5', nom: 'Bœuf haché 5 %', rayon: 'Viandes et poissons', kcal: 125, prot: 21, gluc: 0, lip: 5 },
  { id: 'saumon', nom: 'Pavé de saumon', courses: 'Pavés de saumon', unite: 125, uniteNom: 'pavé', achat: 'pieces', rayon: 'Viandes et poissons', kcal: 200, prot: 20, gluc: 0, lip: 13 },
  { id: 'thon', nom: 'Thon au naturel égoutté', rayon: 'Épicerie', kcal: 110, prot: 26, gluc: 0, lip: 1 },
  { id: 'jambon', nom: 'Jambon blanc', rayon: 'Viandes et poissons', kcal: 110, prot: 20, gluc: 1, lip: 3 },
  { id: 'oeuf', nom: 'Œuf', courses: 'Œufs', achat: 'nombre', rayon: 'Crèmerie et œufs', kcal: 145, prot: 12.5, gluc: 0.5, lip: 10, unite: 50, uniteNom: 'œuf' },
  { id: 'skyr', nom: 'Skyr nature', rayon: 'Crèmerie et œufs', kcal: 60, prot: 11, gluc: 4, lip: 0.2 },
  { id: 'fromage-blanc', nom: 'Fromage blanc 0 %', rayon: 'Crèmerie et œufs', kcal: 50, prot: 7.5, gluc: 4, lip: 0.2 },
  { id: 'emmental', nom: 'Emmental allégé râpé', rayon: 'Crèmerie et œufs', kcal: 270, prot: 30, gluc: 0, lip: 16 },
  { id: 'riz-cru', nom: 'Riz basmati cru', courses: 'Riz basmati', rayon: 'Féculents', kcal: 350, prot: 8, gluc: 77, lip: 1 },
  { id: 'riz-sachet', nom: 'Riz cuit en sachet micro-ondes', courses: 'Riz en sachet micro-ondes', rayon: 'Féculents', kcal: 150, prot: 3.5, gluc: 32, lip: 1.5 },
  { id: 'pates', nom: 'Pâtes cru', courses: 'Pâtes', rayon: 'Féculents', kcal: 355, prot: 12, gluc: 72, lip: 1.5 },
  { id: 'pates-completes', nom: 'Pâtes complètes cru', courses: 'Pâtes complètes', rayon: 'Féculents', kcal: 350, prot: 13, gluc: 65, lip: 2.5 },
  { id: 'lentilles', nom: 'Lentilles cuites en sachet', rayon: 'Féculents', kcal: 120, prot: 9, gluc: 17, lip: 0.5 },
  { id: 'pdt', nom: 'Pommes de terre', rayon: 'Fruits et légumes', kcal: 80, prot: 2, gluc: 17, lip: 0.1 },
  { id: 'pain-complet', nom: 'Pain complet', rayon: 'Féculents', kcal: 250, prot: 9, gluc: 45, lip: 3 },
  { id: 'tortilla', nom: 'Tortilla de blé complet', courses: 'Tortillas de blé complet', achat: 'nombre', rayon: 'Féculents', kcal: 300, prot: 8, gluc: 50, lip: 7, unite: 60, uniteNom: 'tortilla' },
  { id: 'avoine', nom: "Flocons d'avoine", rayon: 'Féculents', kcal: 370, prot: 13, gluc: 60, lip: 7 },
  { id: 'banane', nom: 'Banane', courses: 'Bananes', achat: 'nombre', rayon: 'Fruits et légumes', kcal: 90, prot: 1, gluc: 21, lip: 0.3, unite: 120, uniteNom: 'banane' },
  { id: 'fruits-rouges', nom: 'Fruits rouges surgelés', rayon: 'Surgelés', kcal: 45, prot: 1, gluc: 8, lip: 0.3 },
  { id: 'haricots-verts', nom: 'Haricots verts surgelés', rayon: 'Surgelés', kcal: 30, prot: 2, gluc: 4, lip: 0.2 },
  { id: 'brocolis', nom: 'Brocolis surgelés', rayon: 'Surgelés', kcal: 34, prot: 3, gluc: 5, lip: 0.4 },
  { id: 'petits-pois', nom: 'Petits pois surgelés', rayon: 'Surgelés', kcal: 80, prot: 5, gluc: 10, lip: 0.5 },
  { id: 'carottes', nom: 'Carottes râpées', rayon: 'Fruits et légumes', kcal: 35, prot: 1, gluc: 7, lip: 0.2 },
  { id: 'crudites', nom: 'Crudités, salade', rayon: 'Fruits et légumes', kcal: 20, prot: 1.5, gluc: 3, lip: 0.2 },
  { id: 'sauce-tomate', nom: 'Sauce tomate nature', rayon: 'Épicerie', kcal: 35, prot: 1.5, gluc: 6, lip: 0.3 },
  { id: 'huile-olive', nom: "Huile d'olive", rayon: 'Épicerie', kcal: 900, prot: 0, gluc: 0, lip: 100 },
  { id: 'whey', nom: 'Whey, protéine en poudre', courses: 'Whey', rayon: 'Épicerie', kcal: 400, prot: 80, gluc: 7, lip: 6 },
];

export const NUTRI_KEYS = [
  { key: 'kcal', label: 'Calories', unit: 'kcal' },
  { key: 'prot', label: 'Protéines', unit: 'g' },
  { key: 'gluc', label: 'Glucides', unit: 'g' },
  { key: 'lip', label: 'Lipides', unit: 'g' },
];
