// Recettes détaillées : ustensiles, étapes pas à pas (titre, geste, durée), astuces, conservation.
// Les quantités indiquées sont pour 1 portion ; l'écran recalcule les ingrédients selon la portion choisie.

export const DETAILS = {
  'bol-skyr': {
    ustensiles: ['Bol', 'Cuillère', 'Couteau'],
    etapes: [
      ['Le skyr', 'Verse 250 g de skyr dans un bol. Pèse-le une fois et repère le niveau dans ton bol : tu n’auras plus besoin de la balance.'],
      ['Les flocons', 'Ajoute 50 g de flocons d’avoine, soit environ 5 cuillères à soupe bombées.'],
      ['La banane', 'Coupe la banane en rondelles directement au-dessus du bol.'],
      ['Mélange', 'Mélange. Laisse reposer 2 minutes si tu préfères des flocons plus tendres.', '2 min'],
    ],
    astuces: [
      'Version de la veille : mélange skyr et flocons le soir, couvre et mets au frigo. Ajoute la banane le matin.',
      'Une pincée de cannelle change tout, sans calories.',
      'Pas de banane ? 100 g de fruits rouges surgelés font l’affaire.',
    ],
    conservation: 'Sans la banane, se garde 24 h au frigo, couvert.',
  },
  omelette: {
    ustensiles: ['Poêle antiadhésive', 'Bol', 'Fourchette', 'Spatule', 'Couteau'],
    etapes: [
      ['Bats les œufs', 'Casse les 4 œufs dans un bol, sale, poivre, et bats 30 secondes à la fourchette.'],
      ['Le jambon', 'Coupe les 2 tranches de jambon en lanières.'],
      ['La poêle', 'Fais chauffer la poêle à feu moyen avec l’huile (une demi-cuillère à café). Étale-la avec un essuie-tout.', '1 min'],
      ['Jambon d’abord', 'Fais revenir le jambon 1 minute.', '1 min'],
      ['Les œufs', 'Verse les œufs. Laisse prendre 1 minute sans toucher, puis ramène les bords vers le centre avec la spatule.', '1 min'],
      ['Plie et sers', 'Quand le dessus est encore un peu baveux, plie l’omelette en deux et fais-la glisser dans l’assiette. Sers avec les 2 tranches de pain, grillées si tu veux.', '2 min'],
    ],
    astuces: [
      'Feu moyen, pas fort : sinon l’omelette devient caoutchouteuse.',
      'Sans poêle : bats les œufs avec le jambon dans un bol, 1 min 30 au micro-ondes en remuant à mi-cuisson.',
    ],
    conservation: 'À manger tout de suite.',
  },
  'wrap-thon': {
    ustensiles: ['Bol', 'Fourchette', 'Ouvre-boîte'],
    etapes: [
      ['Égoutte le thon', 'Ouvre la boîte et presse le couvercle dessus pour bien vider l’eau (environ 140 g égoutté).'],
      ['La garniture', 'Mélange le thon avec 50 g de fromage blanc, du sel et du poivre. Un peu de moutarde ou de jus de citron si tu en as.'],
      ['Assouplis les tortillas', 'Passe les 2 tortillas 15 secondes au micro-ondes : elles se rouleront sans casser.', '15 s'],
      ['Garnis', 'Étale la garniture au centre de chaque tortilla et ajoute les crudités (salade, tomate, carottes râpées).'],
      ['Roule', 'Replie le bas de la tortilla, puis roule bien serré. Coupe en deux.'],
    ],
    astuces: [
      'À emporter : emballe chaque wrap dans du papier aluminium.',
      'Le mélange thon et fromage blanc se prépare à l’avance.',
    ],
    conservation: 'La garniture se garde 2 jours au frigo. Garnis les tortillas au dernier moment.',
  },
  'poulet-riz-hv': {
    ustensiles: ['Bol avec couvercle (micro-ondes)', 'Assiette'],
    etapes: [
      ['Les haricots', 'Mets les 200 g de haricots verts surgelés dans un bol avec 2 cuillères à soupe d’eau. Couvre et lance 5 minutes à pleine puissance.', '5 min'],
      ['Le riz', 'Entrouvre le sachet de riz et chauffe-le 2 minutes au micro-ondes (suis le temps du paquet).', '2 min'],
      ['Le poulet', 'Réchauffe le poulet en dés 1 minute au micro-ondes, ou mange-le froid.', '1 min'],
      ['Assemble', 'Égoutte les haricots, mets tout dans l’assiette, puis sel, poivre et paprika.'],
    ],
    astuces: [
      'Pour varier : un trait de sauce soja ou de sauce piquante.',
      'C’est la recette de secours : 3 produits qui se gardent longtemps.',
    ],
    conservation: 'En boîte, 3 jours au frigo.',
  },
  'pates-thon': {
    ustensiles: ['Casserole', 'Passoire', 'Cuillère en bois'],
    etapes: [
      ['L’eau', 'Fais bouillir 1 litre d’eau salée. Avec un couvercle, ça va plus vite.', '5 min'],
      ['Les pâtes', 'Plonge les 90 g de pâtes et remue au début pour qu’elles ne collent pas. Cuis le temps indiqué sur le paquet.', '10 min'],
      ['Égoutte', 'Égoutte en gardant 2 cuillères à soupe d’eau de cuisson.'],
      ['La sauce', 'Remets les pâtes dans la casserole avec 100 g de sauce tomate, le thon égoutté émietté et l’eau gardée.'],
      ['Réchauffe', 'Une minute à feu doux en mélangeant. Origan et poivre.', '1 min'],
    ],
    astuces: [
      'Goûte une pâte une minute avant la fin : elle doit être juste ferme sous la dent.',
      'Un peu d’emmental râpé dessus, à noter dans le journal.',
    ],
    conservation: '2 jours au frigo.',
  },
  'steak-pdt': {
    ustensiles: ['Bol avec couvercle (micro-ondes)', 'Poêle', 'Couteau', 'Planche'],
    etapes: [
      ['Les pommes de terre', 'Lave 300 g de pommes de terre (2 moyennes). Coupe-les en cubes de 2 cm, sans les éplucher.'],
      ['Cuisson micro-ondes', 'Mets-les dans un bol avec 2 cuillères à soupe d’eau, couvre, 8 minutes. Le couteau doit s’enfoncer sans forcer.', '8 min'],
      ['Le steak', 'Fais chauffer la poêle à feu vif, sans huile. Cuis le steak 3 minutes par face pour un steak à point. Sale après la cuisson.', '6 min'],
      ['La salade', 'Assaisonne la salade avec la cuillère à café d’huile, du sel et du poivre.'],
    ],
    astuces: [
      'Pour des pommes de terre dorées : 2 minutes dans la poêle du steak, après le micro-ondes.',
      'Un trait de vinaigre balsamique dans la salade.',
    ],
    conservation: 'Les pommes de terre cuites se gardent 3 jours au frigo.',
  },
  'saumon-papillote': {
    ustensiles: ['Four', 'Papier cuisson', 'Plaque', 'Bol avec couvercle (micro-ondes)'],
    etapes: [
      ['Préchauffe', 'Allume le four à 200 °C.', '5 min'],
      ['La papillote', 'Pose le pavé de saumon sur une feuille de papier cuisson. Sel, poivre, aneth, et une rondelle de citron si tu en as. Ferme en repliant les bords plusieurs fois.'],
      ['Au four', 'Enfourne 15 minutes.', '15 min'],
      ['Les brocolis', 'Pendant ce temps : 200 g de brocolis dans un bol avec un fond d’eau, couvert, 6 minutes au micro-ondes.', '6 min'],
      ['Le riz', 'À la fin, le sachet de riz 2 minutes au micro-ondes.', '2 min'],
      ['Sers', 'Ouvre la papillote avec précaution (vapeur brûlante) et sers.'],
    ],
    astuces: [
      'Saumon surgelé : compte 22 minutes de four.',
      'Le saumon est cuit quand il se détache en lamelles.',
    ],
    conservation: '2 jours au frigo.',
  },
  'boeuf-pates-hv': {
    ustensiles: ['Casserole', 'Poêle', 'Passoire', 'Bol avec couvercle (micro-ondes)'],
    etapes: [
      ['Les pâtes', 'Fais bouillir de l’eau salée, puis cuis les 90 g de pâtes complètes environ 10 minutes. Égoutte.', '10 min'],
      ['Les haricots', 'Pendant ce temps : 200 g de haricots verts dans un bol avec un fond d’eau, couvert, 8 minutes au micro-ondes.', '8 min'],
      ['Le bœuf', 'Fais chauffer la cuillère à café d’huile à feu vif. Mets le bœuf et écrase-le à la spatule, 5 minutes, jusqu’à ce qu’il ne soit plus rose.', '5 min'],
      ['La sauce', 'Ajoute une gousse d’ail écrasée (ou de l’ail en poudre), 100 g de sauce tomate et l’origan. Laisse mijoter 3 minutes.', '3 min'],
      ['Mélange', 'Mets les pâtes et les haricots égouttés dans la poêle, mélange et sers.'],
    ],
    astuces: [
      'Fais-en le double : c’est encore meilleur réchauffé le lendemain.',
      'Pas d’ail frais ? L’ail en poudre fait très bien l’affaire.',
    ],
    conservation: '3 jours au frigo.',
  },
  'poulet-citron': {
    ustensiles: ['Grande casserole', 'Grande poêle', 'Passoire', 'Bol avec couvercle (micro-ondes)', '3 boîtes hermétiques'],
    lot: 3,
    etapes: [
      ['Pour 3 jours', 'Cette recette se fait en une fois pour 3 midis. Les quantités ci-dessous sont pour les 3 portions.'],
      ['Le riz', 'Fais bouillir 2,5 litres d’eau salée. Rince 270 g de riz basmati, cuis 10 à 11 minutes, puis égoutte.', '12 min'],
      ['Le poulet', 'Pendant ce temps, coupe 450 g de blanc de poulet en dés de 2 cm.'],
      ['Saisis', 'Fais chauffer 30 g d’huile (2 cuillères à soupe) à feu vif. Saisis le poulet 6 à 8 minutes en remuant, jusqu’à ce qu’il ne soit plus rose au centre.', '8 min'],
      ['Le citron', 'Presse le citron sur le poulet, sel, poivre, 1 minute de plus.', '1 min'],
      ['Les brocolis', '600 g de brocolis dans un grand bol avec un fond d’eau, couvert, 8 à 10 minutes au micro-ondes.', '10 min'],
      ['En boîtes', 'Répartis dans 3 boîtes. Laisse tiédir couvercle entrouvert, puis mets au frigo.'],
      ['Le jour J', 'Réchauffe une boîte 2 minutes au micro-ondes, couvercle posé sans être fermé.', '2 min'],
    ],
    astuces: [
      'Fais-le le dimanche soir ou le lundi : tes midis jusqu’à mercredi sont réglés.',
      'Un filet de sauce soja au moment de manger pour varier.',
    ],
    conservation: '3 jours au frigo, ou 1 mois au congélateur.',
  },
  'salade-lentilles': {
    ustensiles: ['Saladier', 'Cuillère', 'Passoire'],
    etapes: [
      ['Les lentilles', 'Ouvre le sachet de lentilles (200 g), rince-les rapidement à l’eau froide et égoutte.'],
      ['Assemble', 'Dans le saladier : les lentilles, 120 g de poulet en dés et 100 g de carottes râpées.'],
      ['Assaisonne', 'La cuillère à café d’huile, une demi-cuillère de moutarde, un trait de vinaigre, sel, poivre. Mélange.'],
    ],
    astuces: [
      'Encore meilleur après 30 minutes au frigo.',
      'Ajoute des dés de tomate ou de concombre, presque sans calories.',
    ],
    conservation: '2 jours au frigo, en boîte.',
  },
  'sandwich-poulet': {
    ustensiles: ['Couteau', 'Planche'],
    etapes: [
      ['Le pain', 'Coupe 100 g de pain complet : une demi-baguette ou 3 tranches.'],
      ['La sauce', 'Tartine avec 30 g de fromage blanc, sel, poivre, et un peu de moutarde si tu aimes.'],
      ['Garnis', 'Ajoute 120 g de poulet en dés et 50 g de crudités. Referme et appuie.'],
    ],
    astuces: [
      'À emporter : enveloppe-le dans du film ou du papier aluminium.',
      'Le fromage blanc remplace la mayonnaise pour beaucoup moins de calories.',
    ],
    conservation: 'À manger dans la journée.',
  },
  'riz-oeufs-pois': {
    ustensiles: ['Poêle avec couvercle', 'Bol (micro-ondes)', 'Spatule'],
    etapes: [
      ['Les petits pois', '150 g de petits pois dans un bol avec un fond d’eau, couvert, 5 minutes au micro-ondes.', '5 min'],
      ['Le riz', 'Le sachet de riz, 2 minutes au micro-ondes.', '2 min'],
      ['Les œufs', 'Fais chauffer la cuillère à café d’huile à feu moyen. Casse les 3 œufs, couvre, et cuis 3 minutes : le blanc est pris, le jaune encore coulant.', '3 min'],
      ['Sers', 'Riz et petits pois dans l’assiette, les œufs par-dessus. Sel, poivre.'],
    ],
    astuces: [
      'Un trait de sauce soja et c’est un riz façon asiatique.',
      'Le couvercle cuit le dessus des œufs sans avoir à les retourner.',
    ],
    conservation: 'À manger tout de suite.',
  },
  quesadilla: {
    ustensiles: ['Poêle', 'Spatule', 'Couteau'],
    etapes: [
      ['La poêle', 'Fais chauffer la poêle à feu moyen, sans matière grasse.', '1 min'],
      ['Garnis', 'Sur une moitié de chaque tortilla : la moitié de l’emmental, le poulet, puis le reste de l’emmental (il servira de colle).'],
      ['Plie et cuis', 'Plie les tortillas en deux, puis 2 minutes par face en appuyant avec la spatule.', '4 min'],
      ['Coupe', 'Coupe en triangles et sers chaud.'],
    ],
    astuces: [
      'À tremper dans un peu de sauce tomate ou de salsa.',
      'Une pincée de paprika ou de cumin dans la garniture.',
    ],
    conservation: 'À manger tout de suite.',
  },
  'fb-fruits-whey': {
    ustensiles: ['Bol', 'Cuillère'],
    etapes: [
      ['Les fruits', 'Passe les 100 g de fruits rouges 1 minute au micro-ondes pour les décongeler, ou laisse-les froids.', '1 min'],
      ['La whey', 'Mélange d’abord les 15 g de whey dans les 250 g de fromage blanc : pas de grumeaux.'],
      ['Assemble', 'Ajoute les fruits et leur jus, puis mélange.'],
    ],
    astuces: [
      'Préparé la veille, c’est encore meilleur : les fruits colorent le fromage blanc.',
      'Une whey vanille ou chocolat suffit à sucrer le tout.',
    ],
    conservation: '24 h au frigo.',
  },
  'shaker-banane': {
    ustensiles: ['Shaker'],
    etapes: [
      ['Le liquide d’abord', 'Verse 300 ml d’eau froide dans le shaker. Le liquide d’abord, sinon la poudre colle au fond.'],
      ['La whey', 'Ajoute 30 g de whey, soit une dose ou une cuillère doseuse.'],
      ['Secoue', 'Ferme bien et secoue 15 secondes.', '15 s'],
      ['La banane', 'Mange la banane à côté.'],
    ],
    astuces: [
      'Idéal dans l’heure qui suit la séance.',
      'Avec du lait écrémé au lieu de l’eau : environ 100 kcal et 10 g de protéines en plus, à noter dans le journal.',
    ],
    conservation: 'À boire tout de suite.',
  },
};
