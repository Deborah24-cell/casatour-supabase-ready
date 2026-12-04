export type Activite = {
  slug: string;
  nom: string;
  categorie: "Pirogue" | "Culture" | "Nature" | "Circuit" | "Gastronomie";
  lieu: string;
  guide: string;
  duree: string;
  prix: number;
  unite: string;
  image: string;
  note: number;
  avis: number;
  description: string;
  inclus: string[];
  groupe: string;
  difficulte: "Facile" | "Modérée" | "Sportive";
};

export const activites: Activite[] = [
  {
    slug: "pirogue-bolongs-elinkine",
    nom: "Pirogue dans les bolongs",
    categorie: "Pirogue",
    lieu: "Elinkine",
    guide: "Awa Diatta",
    duree: "3 h 30",
    prix: 22000,
    unite: "personne",
    image: "/images/bolong.jpg",
    note: 4.9,
    avis: 64,
    description:
      "Départ au lever du jour depuis le port d'Elinkine. La pirogue glisse entre les palétuviers, s'arrête près des rizières et rejoint un îlot où nichent les hérons. Retour par le chenal principal, moteur coupé, au rythme de la pagaie.",
    inclus: [
      "Pirogue et pilote du village",
      "Guide francophone et anglophone",
      "Eau et collation locale",
      "Gilets de sauvetage",
    ],
    groupe: "2 à 8 personnes",
    difficulte: "Facile",
  },
  {
    slug: "royaume-oussouye",
    nom: "Sur les pas du royaume diola",
    categorie: "Culture",
    lieu: "Oussouye",
    guide: "Malick Sané",
    duree: "1 journée",
    prix: 30000,
    unite: "personne",
    image: "/images/roi-oussouye.jpg",
    note: 4.8,
    avis: 41,
    description:
      "Une journée dans le royaume d'Oussouye : rencontre avec un ancien, visite des cases en banco, déjeuner de riz au poisson et marche jusqu'à une forêt sacrée. Un parcours culturel construit avec les familles du village.",
    inclus: [
      "Guide local diplômé",
      "Déjeuner chez l'habitant",
      "Visites et contributions villageoises",
      "Eau minérale",
    ],
    groupe: "2 à 10 personnes",
    difficulte: "Facile",
  },
  {
    slug: "carabane-nuit-etoiles",
    nom: "Carabane, une nuit sous les étoiles",
    categorie: "Nature",
    lieu: "Île de Carabane",
    guide: "Awa Diatta",
    duree: "2 jours / 1 nuit",
    prix: 78000,
    unite: "personne",
    image: "/images/mangrove.jpg",
    note: 4.9,
    avis: 28,
    description:
      "Traversée en pirogue, installation au campement, tour de l'île à pied et dîner de poisson fumé. La soirée se termine sur la plage, sans lumière artificielle : la Voie lactée est souvent visible de novembre à mai.",
    inclus: [
      "Traversée aller-retour en pirogue",
      "Nuit en campement (base 2 personnes)",
      "Dîner et petit-déjeuner",
      "Sortie nature guidée",
    ],
    groupe: "2 à 6 personnes",
    difficulte: "Facile",
  },
  {
    slug: "circuit-basse-casamance-3-jours",
    nom: "Basse-Casamance en 3 jours",
    categorie: "Circuit",
    lieu: "Ziguinchor · Elinkine · Cap Skirring",
    guide: "Awa Diatta & Malick Sané",
    duree: "3 jours / 2 nuits",
    prix: 185000,
    unite: "personne",
    image: "/images/hero-casamance.jpg",
    note: 4.8,
    avis: 33,
    description:
      "Un circuit équilibré entre fleuve, culture et océan : pirogue dans les bolongs, nuit à Carabane, journée à Oussouye puis détente à Cap Skirring. Transport privé, hébergement et guides inclus.",
    inclus: [
      "Transport privé depuis Ziguinchor",
      "2 nuits en campement ou écolodge",
      "Guides locaux et pirogues",
      "Dîners et petits-déjeuners",
    ],
    groupe: "2 à 6 personnes",
    difficulte: "Modérée",
  },
  {
    slug: "atelier-vannerie-mlomp",
    nom: "Atelier de vannerie à Mlomp",
    categorie: "Culture",
    lieu: "Mlomp",
    guide: "Fatou Coly",
    duree: "2 h",
    prix: 12000,
    unite: "personne",
    image: "/images/artisanat.jpg",
    note: 4.9,
    avis: 22,
    description:
      "Fatou ouvre son atelier et transmet les gestes du tressage en rônier. Vous repartez avec un petit panier commencé sur place, les techniques de base et les noms des plantes utilisées pour les teintures.",
    inclus: [
      "Matériel de tressage",
      "Accompagnement par l'artisane",
      "Petit panier à emporter",
      "Thé de bissap",
    ],
    groupe: "2 à 6 personnes",
    difficulte: "Facile",
  },
  {
    slug: "peche-pirogue-kafountine",
    nom: "Matin de pêche à Kafountine",
    categorie: "Pirogue",
    lieu: "Kafountine",
    guide: "Équipage du village",
    duree: "4 h",
    prix: 25000,
    unite: "personne",
    image: "/images/plage.jpg",
    note: 4.6,
    avis: 19,
    description:
      "Départ avec les pêcheurs avant le lever du soleil, apprentissage des filets et retour sur la plage au moment du débarquement. La matinée se poursuit autour des fumoirs de poisson, avec une dégustation.",
    inclus: [
      "Sortie en pirogue avec l'équipage",
      "Prêt d'un gilet",
      "Dégustation de poisson fumé",
      "Contribution à la coopérative",
    ],
    groupe: "2 à 4 personnes",
    difficulte: "Modérée",
  },
];

export type Video = {
  id: string;
  titre: string;
  auteur: string;
  role: string;
  duree: string;
  vues: string;
  categorie: "Destinations" | "Culture" | "Artisanat" | "Expériences" | "Reportage";
  image: string;
  description: string;
  date: string;
};

export const videos: Video[] = [
  {
    id: "v1",
    titre: "Le delta au lever du jour",
    auteur: "Awa Diatta",
    role: "Guide vérifiée",
    duree: "4 min 12",
    vues: "2,4 k",
    categorie: "Destinations",
    image: "/images/hero-casamance.jpg",
    description:
      "Traversée silencieuse entre les palétuviers, du port d'Elinkine jusqu'aux rizières de Carabane.",
    date: "Novembre 2026",
  },
  {
    id: "v2",
    titre: "Dans l'atelier de Fatou",
    auteur: "Fatou Coly",
    role: "Artisane vérifiée",
    duree: "6 min 08",
    vues: "1,8 k",
    categorie: "Artisanat",
    image: "/images/artisanat.jpg",
    description:
      "Du rônier cueilli en forêt au panier terminé : les gestes, les teintures et la transmission à Mlomp.",
    date: "Octobre 2026",
  },
  {
    id: "v3",
    titre: "Les tambours d'Oussouye",
    auteur: "Malick Sané",
    role: "Guide vérifié",
    duree: "8 min 45",
    vues: "3,1 k",
    categorie: "Culture",
    image: "/images/culture.jpg",
    description:
      "Une cérémonie de village, filmée avec l'accord des familles : la danse, les tambours et le rôle des anciens.",
    date: "Octobre 2026",
  },
  {
    id: "v4",
    titre: "Cap Skirring, hors saison",
    auteur: "KasaConnect",
    role: "Reportage",
    duree: "5 min 20",
    vues: "1,2 k",
    categorie: "Reportage",
    image: "/images/plage.jpg",
    description:
      "La plage en juin : les pêcheurs, les terrasses fermées et une lumière que peu de voyageurs connaissent.",
    date: "Septembre 2026",
  },
  {
    id: "v5",
    titre: "Nuit à Carabane",
    auteur: "Léa & Yann",
    role: "Voyageurs",
    duree: "3 min 37",
    vues: "980",
    categorie: "Expériences",
    image: "/images/mangrove.jpg",
    description:
      "Carnet vidéo d'un séjour de trois jours sur l'île, entre rizières, pirogue et ciel étoilé.",
    date: "Août 2026",
  },
  {
    id: "v6",
    titre: "Le campement des mangroves",
    auteur: "Campement Le Bolong",
    role: "Hébergement vérifié",
    duree: "2 min 54",
    vues: "760",
    categorie: "Expériences",
    image: "/images/ecolodge.jpg",
    description:
      "Visite des six cases en bord de fleuve, de la cuisine et du ponton privé pour les départs en pirogue.",
    date: "Juillet 2026",
  },
];

export type Temoignage = {
  nom: string;
  role: string;
  initiales: string;
  texte: string;
  note: number;
};

export const temoignages: Temoignage[] = [
  {
    nom: "Léa Moreau",
    role: "Voyageuse · Bordeaux",
    initiales: "LM",
    texte:
      "Tout s'est organisé depuis la plateforme : la pirogue, le campement et l'atelier de vannerie. Sur place, tout était confirmé. C'est la première fois que je pars sans échanger cinquante messages.",
    note: 5,
  },
  {
    nom: "Thomas Ndiaye",
    role: "Acheteur · Dakar",
    initiales: "TN",
    texte:
      "J'ai commandé deux paniers à Fatou. La commande sur demande a été acceptée en quelques heures, et la livraison à Dakar suivie jusqu'à la remise.",
    note: 5,
  },
  {
    nom: "Sofia Almeida",
    role: "Voyageuse · Lisbonne",
    initiales: "SA",
    texte:
      "Le carnet de voyage a rassemblé mes réservations et mes photos sans effort. J'ai partagé le lien avec ma famille, qui a suivi le parcours jour après jour.",
    note: 4.8,
  },
];

export const faq: { categorie: string; questions: { q: string; r: string }[] }[] = [
  {
    categorie: "Réserver",
    questions: [
      {
        q: "Comment fonctionne une demande de réservation ?",
        r: "Vous choisissez une offre et envoyez une demande avec vos dates. Le professionnel accepte ou refuse, en général sous 48 h. En cas d'acceptation, vous disposez de 24 h pour payer ; sinon la demande expire automatiquement et aucune somme n'est prélevée.",
      },
      {
        q: "Puis-je annuler une réservation ?",
        r: "Chaque offre affiche ses conditions avant le paiement. Les conditions acceptées au moment de la réservation sont conservées et ne peuvent pas être modifiées ensuite. Une annulation par le professionnel n'entraîne pas les mêmes pénalités qu'une annulation par le voyageur.",
      },
      {
        q: "Les tarifs affichés sont-ils définitifs ?",
        r: "Les fiches indiquent un prix de départ et l'unité (par personne, par nuit). Le récapitulatif avant paiement détaille le prix de la prestation, les frais du prestataire de paiement, la commission KasaConnect et les taxes applicables.",
      },
    ],
  },
  {
    categorie: "Compte et sécurité",
    questions: [
      {
        q: "Quels sont les moyens de paiement prévus ?",
        r: "Wave, Orange Money, Visa et Mastercard, via le prestataire de paiement retenu. L'intégration finale dépend des vérifications contractuelles et techniques en cours : aucun paiement réel n'est traité dans cette version de démonstration.",
      },
      {
        q: "Comment protéger mon compte ?",
        r: "Utilisez une phrase de passe d'au moins 12 caractères, unique pour KasaConnect. L'authentification à deux facteurs est facultative pour les voyageurs, obligatoire pour les administrateurs et pour les opérations financières sensibles des comptes professionnels.",
      },
      {
        q: "Que deviennent mes données ?",
        r: "Vos coordonnées et vos justificatifs professionnels sont protégés par défaut. Vous pouvez consulter, corriger, télécharger ou demander la suppression de vos données depuis votre espace confidentialité. Les données de facturation peuvent être conservées lorsque la loi l'exige.",
      },
    ],
  },
  {
    categorie: "Professionnels",
    questions: [
      {
        q: "Comment obtenir un statut professionnel ?",
        r: "Depuis l'espace professionnel, choisissez votre métier (guide, établissement, artisan) et déposez les justificatifs demandés. L'administration examine la demande et peut l'accepter, la refuser ou demander des compléments. Un même compte peut cumuler plusieurs statuts.",
      },
      {
        q: "Quelle commission KasaConnect s'applique ?",
        r: "Les taux sont différenciés par catégorie (guides, hébergements, activités, artisanat) et configurables par l'administration. Ils sont affichés sur le récapitulatif de chaque transaction, distinctement des frais du prestataire de paiement et des taxes.",
      },
    ],
  },
  {
    categorie: "Artisanat et livraison",
    questions: [
      {
        q: "Comment sont livrés les produits artisanaux ?",
        r: "Au Sénégal, l'artisan organise la livraison et indique les zones, frais et délais. À l'international, le colis est remis à un transitaire, avec une preuve de remise enregistrée. Cette remise au transitaire n'est pas une preuve de livraison finale au destinataire.",
      },
      {
        q: "Que se passe-t-il en cas de litige ?",
        r: "Une réclamation est d'abord traitée à l'amiable entre l'acheteur et l'artisan (objectif de trois jours ouvrables). Sans accord, l'administration peut examiner les preuves et proposer un remplacement, une nouvelle livraison, un retour ou un remboursement total ou partiel.",
      },
    ],
  },
];

export type ValidationPro = {
  id: string;
  nom: string;
  metier: string;
  ville: string;
  depot: string;
  pieces: number;
  statut: "À examiner" | "Complément demandé";
};

export const validations: ValidationPro[] = [
  {
    id: "PR-1187",
    nom: "Ibrahima Badji",
    metier: "Guide touristique",
    ville: "Cap Skirring",
    depot: "Il y a 2 jours",
    pieces: 4,
    statut: "À examiner",
  },
  {
    id: "PR-1186",
    nom: "Campement Les Palétuviers",
    metier: "Établissement touristique",
    ville: "Elinkine",
    depot: "Il y a 3 jours",
    pieces: 6,
    statut: "À examiner",
  },
  {
    id: "PR-1182",
    nom: "Coopérative Kadiandoumagne",
    metier: "Artisanat",
    ville: "Ziguinchor",
    depot: "Il y a 5 jours",
    pieces: 3,
    statut: "Complément demandé",
  },
];

export type Signalement = {
  id: string;
  cible: string;
  motif: string;
  date: string;
  gravite: "Élevée" | "Moyenne" | "Faible";
  etat: "Nouveau" | "En cours";
};

export const signalements: Signalement[] = [
  {
    id: "SG-342",
    cible: "Publication · « Excursion moins chère en privé »",
    motif: "Contournement de la plateforme et tarif non déclaré",
    date: "Aujourd'hui, 09:14",
    gravite: "Élevée",
    etat: "Nouveau",
  },
  {
    id: "SG-341",
    cible: "Commentaire · fiche Campement Le Bolong",
    motif: "Propos insultants envers un voyageur",
    date: "Hier, 18:42",
    gravite: "Moyenne",
    etat: "En cours",
  },
  {
    id: "SG-339",
    cible: "Compte · « CasaDeal222 »",
    motif: "Compte suspect, demandes de paiement hors plateforme",
    date: "Hier, 11:05",
    gravite: "Élevée",
    etat: "Nouveau",
  },
  {
    id: "SG-336",
    cible: "Photo · fiche Île de Carabane",
    motif: "Droit à l'image non vérifié",
    date: "24 novembre",
    gravite: "Faible",
    etat: "En cours",
  },
];

export type Plat = {
  slug: string;
  nom: string;
  sousTitre: string;
  categorie: "Plat" | "Boisson" | "Produit de la mer";
  zone: "basse" | "moyenne" | "haute" | "toutes";
  description: string;
  ingredients: string[];
  ou?: string;
};

export const plats: Plat[] = [
  {
    slug: "caldou",
    nom: "Caldou",
    sousTitre: "Soupe de poisson au citron vert",
    categorie: "Plat",
    zone: "basse",
    description:
      "Le plat des jours de pêche : un bouillon clair de poisson frais, relevé au citron vert et à l'oseille de Guinée, servi sur du riz blanc. Chaque famille a sa version, plus ou moins pimentée.",
    ingredients: ["Poisson frais", "Citron vert", "Oseille de Guinée", "Riz blanc"],
    ou: "cap-skirring",
  },
  {
    slug: "soupou-kandja",
    nom: "Soupou Kandja",
    sousTitre: "Sauce gombo à l'huile de palme",
    categorie: "Plat",
    zone: "moyenne",
    description:
      "Une sauce onctueuse où le gombo est longuement mijoté avec du poisson fumé et de l'huile de palme rouge. On la sert avec le riz, souvent accompagnée de légumes du jardin.",
    ingredients: ["Gombo", "Poisson fumé", "Huile de palme", "Riz"],
    ou: "ziguinchor",
  },
  {
    slug: "yassa",
    nom: "Yassa",
    sousTitre: "Oignons confits et citron",
    categorie: "Plat",
    zone: "basse",
    description:
      "Poulet ou poisson mariné puis cuit avec une montagne d'oignons fondus au citron et à la moutarde. Un plat de partage, préparé pour les grandes tablées et les cérémonies.",
    ingredients: ["Poulet ou poisson", "Oignons", "Citron", "Moutarde"],
    ou: "oussouye",
  },
  {
    slug: "mafe",
    nom: "Mafé",
    sousTitre: "Sauce arachide",
    categorie: "Plat",
    zone: "haute",
    description:
      "La pâte d'arachide donne à ce plat sa couleur brune et son goût profond. Viande ou poisson, légumes de saison et riz : c'est le repas qui rassemble en Haute-Casamance.",
    ingredients: ["Pâte d'arachide", "Viande ou poisson", "Légumes", "Riz"],
    ou: "kolda",
  },
  {
    slug: "riz-au-poisson",
    nom: "Riz au poisson",
    sousTitre: "Le plat du dimanche",
    categorie: "Plat",
    zone: "toutes",
    description:
      "Riz cuit dans un bouillon de tomate et de légumes, poisson farci au persil et au piment. On le prépare en grande quantité, pour la famille élargie et les visiteurs de passage.",
    ingredients: ["Riz", "Poisson", "Tomate", "Légumes"],
    ou: "sedhiou",
  },
  {
    slug: "huitres-de-mangrove",
    nom: "Huîtres de mangrove",
    sousTitre: "Récoltées à la main dans les bolongs",
    categorie: "Produit de la mer",
    zone: "basse",
    description:
      "Les femmes des villages les décollent des racines de palétuviers à marée basse. Grillées ou consommées sur place, elles se dégustent surtout de décembre à avril.",
    ingredients: ["Huîtres", "Citron", "Sel"],
    ou: "ile-de-carabane",
  },
  {
    slug: "jus-de-bissap",
    nom: "Jus de bissap",
    sousTitre: "Hibiscus, menthe et gingembre",
    categorie: "Boisson",
    zone: "toutes",
    description:
      "Infusion de fleurs d'hibiscus séchées, sucrée et parfumée à la menthe ou au gingembre. On le boit très frais, à l'ombre, dans les maquis et les marchés.",
    ingredients: ["Hibiscus", "Menthe", "Gingembre", "Sucre"],
    ou: "ziguinchor",
  },
  {
    slug: "jus-de-ditakh",
    nom: "Jus de ditakh",
    sousTitre: "La pulpe du détarium",
    categorie: "Boisson",
    zone: "moyenne",
    description:
      "Un fruit d'arbre local, le détarium, donne un jus épais, brun et légèrement acidulé, très apprécié en saison sèche. Il se prépare à la main, en pressant la pulpe.",
    ingredients: ["Fruit de détarium", "Sucre", "Eau"],
    ou: "oussouye",
  },
  {
    slug: "vin-de-palme",
    nom: "Vin de palme",
    sousTitre: "Le bunuk, récolté à l'aube",
    categorie: "Boisson",
    zone: "moyenne",
    description:
      "La sève du palmier à huile est récoltée tôt le matin puis bue fraîche, dans la journée. Une boisson de village, servie lors des travaux collectifs et des fêtes.",
    ingredients: ["Sève de palmier"],
    ou: "mlomp",
  },
];
