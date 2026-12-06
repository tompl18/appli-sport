Crée une application web installable (PWA) pour gérer mes séances de musculation, mes repas et mon suivi, à utiliser uniquement sur mon iPhone 16 Pro depuis l'écran d'accueil. Je suis débutant en développement : fais les choix techniques toi-même, garde tout simple et explique-moi chaque étape que je dois faire.

Si j'ai mis des captures d'écran de mes maquettes dans un dossier `maquettes/`, regarde-les avant de commencer et reproduis-les fidèlement.

# Contexte

Je reprends la musculation le lundi 7 décembre 2026. J'ai 23 ans, je mesure 1,74 m et je pèse 84 kg. Mon objectif : perdre le gras du ventre et du visage et reconstruire du muscle en 12 semaines, avec 5 séances par semaine en salle. Je déteste cuisiner : tous les repas doivent être simples et rapides.

# Méthode de travail

Construis l'appli par étapes. À la fin de chaque étape, l'appli doit fonctionner, être mise en ligne, et tu me dis quoi tester sur mon iPhone avant de passer à la suivante :

1. Structure, design, navigation, Réglages, export et import des données
2. Séances (séance du jour, exercice en cours, fin de séance, courbe par exercice, calendrier et records)
3. Repas (recettes, planning de la semaine, liste de courses)
4. Nutrition (compteurs, journal, favoris au gramme, scan de code-barres)
5. Suivi (poids, mensurations, pas, bilan de la semaine) et écran Aujourd'hui

Si un point est ambigu, choisis l'option la plus simple et dis-moi ce que tu as choisi.

# Contraintes techniques

- Site statique en HTML, CSS et JavaScript pur : pas de framework, pas d'étape de build, pas de CDN. Seule exception : une petite bibliothèque de lecture de codes-barres, copiée dans le projet (Safari sur iPhone ne gère pas l'API BarcodeDetector).
- Aucune requête réseau, sauf la recherche d'un code-barres sur Open Food Facts au moment du scan. Aucun tracker.
- Polices Barlow Condensed (600, 700) et Inter (400, 500, 600) : télécharge les fichiers une fois et sers-les depuis le projet, pour que tout marche hors ligne.
- PWA complète : manifest, service worker (l'appli doit marcher hors ligne dans la salle), icône 180 × 180 pour l'écran d'accueil iPhone (sobre : fond noir, accent vert citron), plein écran (`apple-mobile-web-app-capable`), zones sûres gérées (Dynamic Island, barre du bas) avec `viewport-fit=cover` et `env(safe-area-inset-*)`.
- Service worker versionné avec mise à jour automatique : mes modifications futures doivent bien arriver sur l'iPhone.
- Pensé pour l'iPhone : écran de 402 × 874 pt, zones tactiles de 44 px minimum, champs de saisie en 16 px minimum (sinon Safari zoome), rien qui dépende du survol.
- Données dans `localStorage` (structure versionnée), avec `navigator.storage.persist()`.
- Chrono de repos juste même quand l'écran se verrouille : calcule-le à partir de l'heure de fin, pas avec un compteur. Bip sonore à la fin (pas de vibration sur iOS). Garde l'écran allumé pendant la séance avec l'API Wake Lock.
- Tout en français, poids en kg avec virgule décimale (72,5 kg), dates au format « lundi 28 décembre ».

# Design

Ambiance sombre, minimaliste, esprit streetwear premium. Je suis designer : la finition compte.

- Fond `#0A0A0A`. Cartes `#151515`, bordure `#232323`, arrondi 16 px. Boutons secondaires `#1F1F1F`, bordure `#2E2E2E`, arrondi 12 px.
- Texte `#F5F5F5`, texte secondaire `#9A9A9A`. Un seul accent : vert citron `#C6F432`, avec texte `#0A0A0A` sur fond accent.
- Titres d'écran en Barlow Condensed 700, en capitales, 48 px. Gros chiffres (chrono, charges, poids) en Barlow Condensed 700. Libellés de section en Inter 600, 12 px, capitales, espacement 1 px, couleur secondaire. Texte courant en Inter.
- Bouton principal : pleine largeur, 56 px de haut, fond accent, arrondi 16 px.
- Icônes : SVG au trait (1,8 px), jamais d'emoji.
- Barre d'onglets en bas, 5 onglets avec icône et libellé : Aujourd'hui, Séance, Repas, Nutrition, Suivi. L'onglet actif est en accent.

# Écrans

## Aujourd'hui (écran d'accueil)

- Date et numéro de semaine. Bouton roue crantée vers les Réglages.
- Badge « X semaines complètes d'affilée » (une semaine complète = 5 séances faites du lundi au vendredi).
- Carte séance du jour : nom, phase, nombre d'exercices et de séries, durée estimée, bouton « Commencer la séance ». Le dimanche : « Repos ».
- Carte nutrition : kcal restantes, protéines restantes, eau restante, avec barres de progression. Elle ouvre l'onglet Nutrition.
- Prochain repas prévu dans le planning, qui ouvre sa recette.
- Pas du jour : saisie manuelle et barre de progression vers 10 000 (l'appli ne peut pas lire l'app Santé).

## Séance

- Séance du jour selon le jour de la semaine (je peux en choisir une autre), phase et semaine en cours (1 à 12).
- Liste des exercices : séries × répétitions cibles, repos, dernière charge, et « Monte à X kg » quand la progression le demande. Toucher un exercice ouvre sa courbe.
- Bouton calendrier vers l'écran Mois et records.

## Exercice en cours

- Nom, série en cours, fourchette cible, record de l'exercice.
- Chrono de repos géant (−15 s, +15 s, Passer), lancé automatiquement à la validation d'une série.
- Pour le premier exercice de la séance : 2 séries d'échauffement calculées (environ 50 % × 8, puis 75 % × 4 de la charge de travail, arrondi à 2,5 kg), à cocher.
- Séries déjà faites avec coche. Série en cours : charge (boutons ± 2,5 kg) et répétitions (± 1), préremplies avec la série précédente ou la dernière séance. Affiche « Dernière fois : 72,5 kg × 8, 8, 8 ».
- Exercices au poids du corps (tractions, pompes, relevés de jambes, gainage) : répétitions ou durée, charge optionnelle.
- Carte « Ensuite » : prochain exercice avec sa charge, plus ma note sur l'exercice en cours (réglage de machine, sensation, à corriger), modifiable.

## Fin de séance

- Durée, séries faites, volume total (charge × répétitions).
- Records battus pendant la séance, mis en avant.
- Ressenti : énergie de 1 à 5, sommeil de 1 à 5.
- Case « Marche inclinée faite » (25 min le mardi et le jeudi, 30 min le vendredi, facultative les autres jours).
- Note de séance libre.

## Courbe d'un exercice

- Charge de travail actuelle et progression depuis le début.
- Graphique SVG de la meilleure charge par séance.
- Historique des séances (date, charge × répétitions de chaque série).
- Prochaine étape (« Reste à 75 kg jusqu'à 4 séries de 8, puis passe à 77,5 kg »).

## Mois et records

- Calendrier du mois : séance faite (rond plein accent), manquée (pointillés), aujourd'hui (contour accent), mois précédent et suivant.
- Records personnels par exercice (meilleure charge × répétitions, date).

## Repas

- Choix du jour de la semaine (L à D) et des 4 moments : matin, midi, collation, dîner.
- Pour chaque moment : la recette prévue, avec ingrédients en grammes (poids crus ou tels que vendus, indiqués), étapes courtes, temps, kcal et protéines calculés, et bouton « J'ai mangé ce repas » qui l'ajoute au journal.
- Planning de la semaine : je choisis une recette par moment et par jour dans la bibliothèque, avec un filtre « sans cuisson » et un tri par temps. Portions réglables (× 1, × 1,25, × 1,5) pour atteindre mes objectifs. Affiche le total kcal et protéines de chaque jour face à l'objectif.
- Bouton « Courses ».

## Courses

- Liste générée à partir du planning de la semaine : additionne les ingrédients de toutes les recettes choisies (avec les portions), regroupés par rayon (Viandes et poissons, Crèmerie et œufs, Féculents, Fruits et légumes, Surgelés, Épicerie).
- Cases à cocher, compteur « 4 / 13 », ajout d'un article à la main.
- Le sel, le poivre et les épices n'apparaissent pas.

## Nutrition

- Objectif du jour : 2 350 kcal, 170 g de protéines, 2,5 L d'eau. Si l'option « objectif adapté au jour » est active : +200 kcal le mercredi (jambes), −200 kcal le dimanche.
- Compteurs calories et protéines avec barres, eau avec bouton « + 25 cl ».
- Boutons d'ajout : Scanner (code-barres via la caméra, puis Open Food Facts : je saisis la quantité en grammes), Repas type (une recette de la bibliothèque), Aliment (saisie libre : nom, kcal, protéines).
- Favoris au gramme : aliments enregistrés (poulet, riz, pâtes, skyr, œufs…), je tape le poids et l'appli calcule.
- Journal du jour : heure, nom, kcal et protéines de chaque ajout, bouton pour supprimer une erreur.

## Suivi

- Poids : moyenne sur 7 jours en gros, écart depuis le départ, courbe SVG (pesées en points gris, moyenne en ligne accent), saisie de la pesée du jour.
- Projection : « À ce rythme : X kg en semaine 12 », calculée sur la tendance des 3 dernières semaines.
- Mensurations : tour de taille, poitrine, bras, avec écart depuis le départ.
- Lien vers le bilan de la semaine.

## Bilan de la semaine

- Séances faites sur 5 (pastilles L à D), volume total et écart avec la semaine précédente.
- Poids moyen et écart, kcal moyennes par jour, protéines moyennes, eau moyenne, face aux objectifs.
- Ressenti moyen (énergie, sommeil) et série de semaines complètes.
- Conseils automatiques simples :
    - poids moyen en baisse de moins de 0,3 kg par semaine pendant 2 semaines : « retire 150 kcal ou ajoute 2 000 pas par jour » ;
    - baisse de plus de 0,8 kg par semaine : « ajoute 150 kcal ».

## Réglages

- Objectifs : calories, protéines, eau, pas, et l'interrupteur « objectif adapté au jour ».
- Programme : date de début (7 décembre 2026), taille 174 cm, poids de départ 84 kg.
- Mes aliments : modifier les valeurs nutritionnelles de la base.
- Sauvegarde : Exporter (fichier JSON), Importer, date du dernier export, rappel « Exporte avant de changer de téléphone ».
- Tout remettre à zéro (avec confirmation).

# Programme d'entraînement

## Phases (appliquées automatiquement selon la semaine)

- Semaines 1 à 3, Reprise : 3 séries maximum par exercice, 2 à 3 répétitions en réserve.
- Semaines 4 à 7, Construction : séries du programme, 1 à 2 répétitions en réserve.
- Semaine 8, Décharge : moitié des séries (arrondi au supérieur), charges −10 %. Affiche-le clairement sur la séance.
- Semaines 9 à 11, Intensification : séries du programme, dernière série proche de l'échec.
- Semaine 12, Bilan : moitié des séries.

## Progression

- Quand toutes les séries d'un exercice atteignent le haut de la fourchette, affiche « Monte à X kg » à la séance suivante : +2,5 kg, ou +5 kg pour le squat, la presse et le soulevé de terre roumain.
- Si je stagne 3 séances de suite sur un exercice, propose −10 %.

## Séances (exercice : séries × répétitions, repos)

Lundi, Pecs + triceps
- Développé couché barre : 4 × 6-8, 150 s
- Développé incliné haltères (30°) : 3 × 8-10, 120 s
- Pec deck ou écarté poulie vis-à-vis : 3 × 12-15, 90 s
- Extension triceps poulie haute (corde) : 3 × 10-12, 90 s
- Extension triceps au-dessus de la tête : 3 × 10-12, 90 s

Mardi, Dos + biceps (+ marche inclinée 25 min)
- Tractions (assistées si besoin) ou tirage vertical poitrine : 4 × 6-10, 150 s
- Rowing barre penché : 4 × 8-10, 120 s
- Tirage horizontal poulie basse (prise neutre) : 3 × 10-12, 90 s
- Curl incliné haltères : 3 × 10-12, 90 s
- Curl marteau : 3 × 10-12, 90 s

Mercredi, Jambes
- Squat barre (ou presse à cuisses) : 4 × 6-8, 180 s
- Soulevé de terre roumain : 3 × 8-10, 150 s
- Presse à cuisses : 3 × 10-12, 120 s
- Leg curl : 3 × 10-12, 90 s
- Fentes marchées ou split squat bulgare : 3 × 10 par jambe, 90 s
- Mollets debout : 4 × 12-15, 60 s

Jeudi, Épaules + abdos (+ marche inclinée 25 min)
- Développé militaire haltères assis : 4 × 6-10, 120 s
- Élévations latérales haltères : 4 × 12-15, 60 s
- Oiseau poulie ou pec deck inversé : 3 × 12-15, 60 s
- Face pull : 3 × 12-15, 60 s
- Relevés de jambes suspendu : 3 × 10-15, 60 s
- Crunch poulie : 3 × 12-15, 60 s
- Gainage planche : 3 × 30-60 secondes, 60 s

Vendredi, Haut du corps léger (+ marche inclinée 30 min)
- Développé couché haltères (prise neutre) : 3 × 10-12, 120 s
- Tirage vertical prise neutre serrée : 3 × 10-12, 120 s
- Rowing haltère à un bras : 3 × 10-12 par bras, 90 s
- Pompes ou machine à pecs convergente : 2 × 12-15, 90 s
- Curl poulie : 2 × 12-15, 60 s
- Extension triceps poulie (barre droite) : 2 × 12-15, 60 s
- Élévations latérales : 2 × 15-20, 60 s

Samedi (optionnel), Jambes légères
- Presse à cuisses : 3 × 12, 90 s
- Leg curl : 3 × 12, 90 s
- Mollets assis : 3 × 15, 60 s

Dimanche : repos.

# Base d'aliments (valeurs moyennes pour 100 g, modifiables)

Format : aliment (rayon) : kcal, protéines, glucides, lipides

- Blanc de poulet cru (Viandes et poissons) : 110, 23, 0, 1,5
- Poulet cuit en dés (Viandes et poissons) : 150, 30, 0, 3
- Bœuf haché 5 % (Viandes et poissons) : 125, 21, 0, 5
- Pavé de saumon (Viandes et poissons) : 200, 20, 0, 13
- Thon au naturel égoutté (Épicerie) : 110, 26, 0, 1
- Jambon blanc (Viandes et poissons) : 110, 20, 1, 3
- Œuf, 50 g par œuf (Crèmerie et œufs) : 145, 12,5, 0,5, 10
- Skyr nature (Crèmerie et œufs) : 60, 11, 4, 0,2
- Fromage blanc 0 % (Crèmerie et œufs) : 50, 7,5, 4, 0,2
- Emmental allégé râpé (Crèmerie et œufs) : 270, 30, 0, 16
- Riz basmati cru (Féculents) : 350, 8, 77, 1
- Riz cuit en sachet micro-ondes (Féculents) : 150, 3,5, 32, 1,5
- Pâtes cru (Féculents) : 355, 12, 72, 1,5
- Pâtes complètes cru (Féculents) : 350, 13, 65, 2,5
- Lentilles cuites en sachet (Féculents) : 120, 9, 17, 0,5
- Pommes de terre (Fruits et légumes) : 80, 2, 17, 0,1
- Pain complet (Féculents) : 250, 9, 45, 3
- Tortilla de blé complet, 60 g l'une (Féculents) : 300, 8, 50, 7
- Flocons d'avoine (Féculents) : 370, 13, 60, 7
- Banane, 120 g l'une (Fruits et légumes) : 90, 1, 21, 0,3
- Fruits rouges surgelés (Surgelés) : 45, 1, 8, 0,3
- Haricots verts surgelés (Surgelés) : 30, 2, 4, 0,2
- Brocolis surgelés (Surgelés) : 34, 3, 5, 0,4
- Petits pois surgelés (Surgelés) : 80, 5, 10, 0,5
- Carottes râpées (Fruits et légumes) : 35, 1, 7, 0,2
- Crudités, salade (Fruits et légumes) : 20, 1,5, 3, 0,2
- Sauce tomate nature (Épicerie) : 35, 1,5, 6, 0,3
- Huile d'olive (Épicerie) : 900, 0, 0, 100
- Whey, protéine en poudre (Épicerie) : 400, 80, 7, 6

# Recettes (une portion, moins de 15 minutes de travail)

L'appli calcule les kcal et protéines à partir de la base d'aliments. Indique pour chaque recette : temps, « sans cuisson » le cas échéant, moments conseillés.

1. Bol skyr, avoine, banane (2 min, sans cuisson, matin ou collation) : skyr 250 g, flocons d'avoine 50 g, banane 120 g. Tout mélanger.
2. Omelette jambon, pain complet (8 min, matin ou midi) : œufs 200 g (4), jambon 80 g, pain complet 70 g, huile d'olive 3 g. Battre les œufs, cuire 3 min à la poêle avec le jambon coupé, servir avec le pain.
3. Wrap au thon (5 min, sans cuisson, midi) : tortillas 120 g (2), thon 140 g, fromage blanc 0 % 50 g, crudités 80 g. Mélanger thon et fromage blanc, garnir les tortillas, rouler.
4. Poulet, riz, haricots verts (5 min, midi ou dîner) : poulet cuit en dés 150 g, riz en sachet 200 g, haricots verts surgelés 200 g. Haricots 5 min au micro-ondes, riz 2 min, assembler.
5. Pâtes au thon et à la tomate (12 min, midi ou dîner) : pâtes 90 g, thon 140 g, sauce tomate 100 g. Cuire les pâtes, égoutter, ajouter thon et sauce, réchauffer 1 min.
6. Steak haché, pommes de terre, salade (10 min, dîner) : bœuf haché 5 % 150 g, pommes de terre 300 g, crudités 50 g, huile d'olive 5 g. Pommes de terre coupées 8 min au micro-ondes, steak 3 min par face à la poêle.
7. Saumon en papillote, riz, brocolis (3 min de préparation, 15 min de four, dîner) : saumon 125 g, riz en sachet 200 g, brocolis surgelés 200 g. Saumon en papillote 15 min à 200 °C, brocolis 6 min et riz 2 min au micro-ondes.
8. Bœuf haché, pâtes complètes, haricots verts (20 min, dîner) : bœuf haché 5 % 150 g, pâtes complètes 90 g, haricots verts surgelés 200 g, sauce tomate 100 g, huile d'olive 5 g. Pâtes 10 min, haricots 8 min à la vapeur, bœuf saisi 5 min avec l'huile puis sauce 3 min, mélanger.
9. Poulet citron, riz, brocolis, à préparer en avance (25 min pour 3 portions, midi) : blanc de poulet cru 150 g, riz basmati cru 90 g, brocolis surgelés 200 g, huile d'olive 10 g, citron. Cuire le riz, saisir le poulet en dés 8 min avec l'huile et le citron, brocolis au micro-ondes. Se garde 3 jours au frigo.
10. Salade lentilles, poulet, carottes (3 min, sans cuisson, midi) : lentilles en sachet 200 g, poulet cuit en dés 120 g, carottes râpées 100 g, huile d'olive 5 g. Tout mélanger.
11. Sandwich complet au poulet (3 min, sans cuisson, midi) : pain complet 100 g, poulet cuit en dés 120 g, fromage blanc 0 % 30 g, crudités 50 g.
12. Riz, œufs au plat, petits pois (10 min, midi ou dîner) : riz en sachet 200 g, œufs 150 g (3), petits pois surgelés 150 g, huile d'olive 5 g.
13. Quesadilla au poulet (6 min, dîner) : tortillas 120 g (2), poulet cuit en dés 120 g, emmental allégé 30 g. Garnir, plier, 2 min par face à la poêle.
14. Fromage blanc, fruits rouges, whey (2 min, sans cuisson, collation) : fromage blanc 0 % 250 g, fruits rouges surgelés 100 g, whey 15 g.
15. Shaker de whey et banane (1 min, sans cuisson, collation) : whey 30 g, banane 120 g.

# Livrable

- Teste l'appli en émulation iPhone si tu peux lancer un navigateur, avant de me dire qu'une étape est finie.
- Mets-la en ligne gratuitement avec l'option la plus simple pour un débutant (Netlify en glisser-déposer ou GitHub Pages) et guide-moi pas à pas jusqu'à l'installation sur mon iPhone (Safari, Partager, Sur l'écran d'accueil).
