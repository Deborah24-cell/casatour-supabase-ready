export type Categorie =
  | "Plages & lagunes"
  | "Nature & bolongs"
  | "Culture & villages"
  | "Patrimoine"
  | "Saveurs & artisanat";

export const categories: Categorie[] = [
  "Plages & lagunes",
  "Nature & bolongs",
  "Culture & villages",
  "Patrimoine",
  "Saveurs & artisanat",
];

export type Destination = {
  slug: string;
  zone: "basse" | "moyenne" | "haute";
  nom: string;
  sousTitre: string;
  categorie: Categorie;
  image: string;
  position?: string;
  description: string;
  tempsForts: string[];
  duree: string;
  saison: string;
  acces: string;
  note: number;
  avis: number;
  aPartirDe: number;
  /** Slug de la fiche prestataire capable de traiter une demande sur cette destination. */
  prestataireSlug: string;
  coordonnees: { lat: number; lng: number };
  activites: string[];
  lieuxADecouvrir?: string[];
};

export const destinations: Destination[] = [
  {
    slug: "cap-skirring",
    prestataireSlug: "villa-des-palmiers",
    zone: "basse",
    nom: "Cap Skirring",
    sousTitre: "La plage qui a fait la réputation de la Casamance",
    categorie: "Plages & lagunes",
    image: "/images/plage.jpg",
    description:
      "À l'extrême ouest de la Basse-Casamance, Cap Skirring aligne des kilomètres de sable clair entre l'Atlantique et une forêt de palmiers. Le village s'est construit autour de la pêche et du tourisme, sans jamais perdre son rythme : les pirogues rentrent en fin de matinée, les terrasses s'installent à l'ombre, et le soir appartient aux grillades de poisson.",
    tempsForts: [
      "Plage de sable fin sur plus de 10 km",
      "Coucher de soleil sur l'Atlantique",
      "Pirogue vers les îles voisines",
      "Bars de plage et restaurants de poisson",
    ],
    duree: "3 à 5 jours",
    saison: "Novembre à mai",
    acces: "Vol direct depuis Dakar (45 min) ou 5 h de route",
    note: 4.8,
    avis: 214,
    aPartirDe: 18000,
    coordonnees: { lat: 12.3333, lng: -16.75 },
    activites: [
      "Session de pêche en pirogue",
      "Cours de cuisine casamançaise",
      "Balade à vélo le long de la côte",
    ],
  },
  {
    slug: "ile-de-carabane",
    prestataireSlug: "campement-le-bolong",
    zone: "basse",
    nom: "Île de Carabane",
    sousTitre: "Une île sans voiture, entre rizières et mangrove",
    categorie: "Nature & bolongs",
    image: "/images/carabane.jpg",
    description:
      "À l'embouchure du fleuve Casamance, Carabane se rejoint uniquement en pirogue. L'ancien comptoir colonial abrite aujourd'hui une poignée de campements, une mission et des rizières gagnées sur la mangrove. On y marche sans itinéraire, on traverse les bolongs à marée haute et on dîne de poisson fumé sous les fromagers.",
    tempsForts: [
      "Traversée en pirogue depuis Elinkine",
      "Ruines de l'ancien comptoir colonial",
      "Rizières et mangrove à perte de vue",
      "Nuits sans électricité permanente, ciel étoilé",
    ],
    duree: "2 à 3 jours",
    saison: "Novembre à juin",
    acces: "Pirogue depuis Elinkine (45 min)",
    note: 4.9,
    avis: 87,
    aPartirDe: 15000,
    coordonnees: { lat: 12.5517, lng: -16.7142 },
    activites: [
      "Traversée guidée des bolongs",
      "Observation des oiseaux",
      "Découverte des rizières diola",
    ],
  },
  {
    slug: "oussouye",
    prestataireSlug: "malick-sane",
    zone: "moyenne",
    nom: "Oussouye",
    sousTitre: "Le royaume diola et ses forêts sacrées",
    categorie: "Culture & villages",
    image: "/images/village.jpg",
    description:
      "Capitale du royaume diola, Oussouye organisait historiquement la vie des villages alentour. Le roi — toujours en place — veille sur les rites et les forêts sacrées. Autour du bourg, les cases rondes en banco, les rizières et les bolongs dessinent un paysage culturel vivant, à découvrir avec un guide du territoire.",
    tempsForts: [
      "Royaume diola et ses traditions",
      "Forêts sacrées et rites de passage",
      "Cases rondes en banco",
      "Marché hebdomadaire",
    ],
    duree: "1 à 2 jours",
    saison: "Toute l'année, fêtes en décembre",
    acces: "45 min de route depuis Ziguinchor",
    note: 4.7,
    avis: 63,
    aPartirDe: 20000,
    coordonnees: { lat: 12.4856, lng: -16.5483 },
    activites: [
      "Visite guidée du royaume",
      "Rencontre avec des artisans",
      "Randonnée en forêt de Fromagers",
    ],
  },
  {
    slug: "mlomp",
    prestataireSlug: "fatou-coly",
    zone: "moyenne",
    nom: "Mlomp",
    sousTitre: "Les cases à impluvium, architecture du XVIIIe siècle",
    categorie: "Patrimoine",
    image: "/images/mlomp.jpg",
    description:
      "Mlomp conserve une dizaine de cases à impluvium, construites en banco et coiffées de paille, dont la cour intérieure recueille l'eau de pluie. Cette architecture diola rare, inscrite au patrimoine national, se visite avec les habitants qui en entretiennent la mémoire et les techniques.",
    tempsForts: [
      "Cases à impluvium classées",
      "Savoir-faire du banco et de la paille",
      "Rizières et palmeraies",
      "Accueil chez l'habitant",
    ],
    duree: "Demi-journée",
    saison: "Novembre à mai",
    acces: "30 min de Ziguinchor",
    note: 4.8,
    avis: 41,
    aPartirDe: 12000,
    coordonnees: { lat: 12.6167, lng: -16.5833 },
    activites: [
      "Visite commentée du village",
      "Atelier de vannerie",
      "Déjeuner chez une famille",
    ],
  },
  {
    slug: "ziguinchor",
    prestataireSlug: "awa-diatta",
    zone: "basse",
    nom: "Ziguinchor",
    sousTitre: "La capitale tranquille de la Basse-Casamance",
    categorie: "Culture & villages",
    image: "/images/hero-casamance.jpg",
    description:
      "Posée sur le fleuve, Ziguinchor mélange maisons coloniales, marché coloré et quais de pirogues. C'est la porte d'entrée de la région, le point de départ des excursions vers la Basse-Casamance et un bon endroit pour comprendre l'histoire du territoire, entre archives coloniales, artisanat et scène musicale.",
    tempsForts: [
      "Marché Saint-Maur et son artisanat",
      "Quartier colonial et cathédrale",
      "Départ des pirogues pour le fleuve",
      "Scène musicale et maquis",
    ],
    duree: "1 à 2 jours",
    saison: "Toute l'année",
    acces: "Vol depuis Dakar ou ferry depuis Banjul",
    note: 4.5,
    avis: 156,
    aPartirDe: 14000,
    coordonnees: { lat: 12.5833, lng: -16.2719 },
    activites: [
      "Marché et artisanat local",
      "Croisière sur le fleuve",
      "Découverte de la musique diola",
    ],
  },
  {
    slug: "kafountine",
    prestataireSlug: "bokk-artisanat",
    zone: "basse",
    nom: "Kafountine",
    sousTitre: "Villages de pêcheurs et plages sans fin",
    categorie: "Plages & lagunes",
    image: "/images/kafountine.jpg",
    description:
      "Kafountine rassemble plusieurs villages de pêcheurs au bord de l'océan. Les fumoirs de poisson y travaillent chaque matin, les plages accueillent quelques campements discrets et les bolongs tout proches abritent une mangrove dense. C'est une Casamance plus rurale, celle des horaires de marée.",
    tempsForts: [
      "Fumoirs de poisson traditionnels",
      "Plages sauvages peu fréquentées",
      "Mangrove et bolongs",
      "Campements à taille humaine",
    ],
    duree: "2 à 4 jours",
    saison: "Novembre à mai",
    acces: "1 h 15 de route depuis Ziguinchor",
    note: 4.6,
    avis: 72,
    aPartirDe: 16000,
    coordonnees: { lat: 12.9333, lng: -16.75 },
    activites: [
      "Découverte des fumoirs",
      "Balade en pirogue",
      "Initiation au surf",
    ],
  },
  {
    slug: "elinkine",
    prestataireSlug: "campement-le-bolong",
    zone: "basse",
    nom: "Elinkine",
    sousTitre: "Le point de départ des bolongs",
    categorie: "Nature & bolongs",
    image: "/images/elinkine.jpg",
    description:
      "Petit port de pêche à l'embouchure du fleuve, Elinkine vit au rythme des marées. C'est d'ici que partent les pirogues vers Carabane et les bras de mangrove. Les guides du village connaissent chaque chenal, les oiseaux migrateurs et les meilleurs moments pour naviguer.",
    tempsForts: [
      "Départ des pirogues vers Carabane",
      "Mangrove et oiseaux",
      "Pêche traditionnelle",
      "Déjeuner de poisson au port",
    ],
    duree: "1 journée",
    saison: "Novembre à juin",
    acces: "1 h de route depuis Ziguinchor",
    note: 4.7,
    avis: 58,
    aPartirDe: 10000,
    coordonnees: { lat: 12.5333, lng: -16.6667 },
    activites: [
      "Pirogue dans la mangrove",
      "Observation ornithologique",
      "Pêche avec les habitants",
    ],
  },
  {
    slug: "enampor",
    prestataireSlug: "malick-sane",
    zone: "moyenne",
    nom: "Enampor",
    sousTitre: "Un village fortifié en bord de mangrove",
    categorie: "Patrimoine",
    image: "/images/impluvium.jpg",
    description:
      "Enampor conserve les traces d'un village-case fortifié, entouré de palissades et de mangrove. À pied ou en pirogue, on y découvre l'organisation défensive des villages diola et la vie quotidienne autour des rizières. La visite se fait accompagnée d'un habitant.",
    tempsForts: [
      "Village fortifié et palissades",
      "Mangrove et rizières",
      "Architecture diola",
      "Accueil villageois",
    ],
    duree: "Demi-journée",
    saison: "Novembre à mai",
    acces: "1 h de route depuis Ziguinchor",
    note: 4.6,
    avis: 34,
    aPartirDe: 12000,
    coordonnees: { lat: 12.6667, lng: -16.55 },
    activites: [
      "Visite guidée du village fortifié",
      "Pirogue dans la mangrove",
      "Rencontre avec les rizicultrices",
    ],
  },
  {
    slug: "sedhiou",
    prestataireSlug: "awa-diatta",
    zone: "moyenne",
    nom: "Sédhiou",
    sousTitre: "La verdoyante, entre rizières et fleuve",
    categorie: "Nature & bolongs",
    image: "/images/sedhiou.jpg",
    description:
      "Entre histoire coloniale, spiritualité et paysages fluviaux, la région de Sédhiou offre une immersion authentique loin des circuits touristiques classiques. Dans le centre historique de la ville, ne manquez pas les vestiges du Fort Pinet-Laprade, construit en 1836 comme premier comptoir commercial français en Casamance, ainsi que les anciens bâtiments coloniaux de la Préfecture. Le patrimoine religieux de la région se révèle à travers des édifices classés comme la Grande Mosquée de Doumassou à Sédhiou, la mosquée de Baghère ou encore celle de Karantaba dans l'arrondissement de Tanaf, ancien foyer majeur de l'islam dans le royaume du Pakao. Berceau de la culture mandingue et de la kora, Sédhiou est également une étape idéale pour aller à la rencontre des familles de griots et découvrir l'artisanat local lors de veillées culturelles. Enfin, les amateurs de nature pourront explorer le fleuve Casamance et son affluent le Soungrougrou en pirogue, afin d'observer les oiseaux, les rizières et les villages riverains tout en contournant la mystérieuse Île du Diable, un îlot boisé entouré de légendes locales.",
    tempsForts: [
      "Vestiges du Fort Pinet-Laprade (1836)",
      "Grande Mosquée de Doumassou, mosquées de Baghère et Karantaba",
      "Rencontre avec les familles de griots et artisanat mandingue",
      "Pirogue sur le fleuve Casamance et le Soungrougrou",
      "Île du Diable et villages riverains",
    ],
    duree: "1 à 2 jours",
    saison: "Novembre à juin",
    acces: "2 h 30 de route depuis Ziguinchor",
    note: 4.5,
    avis: 46,
    aPartirDe: 13000,
    coordonnees: { lat: 12.7081, lng: -15.5569 },
    activites: [
      "Balade le long du fleuve",
      "Visite des rizières avec un habitant",
      "Marché de Sédhiou",
    ],
    lieuxADecouvrir: [
      "Vestiges du Fort Pinet-Laprade (1836) et anciens bâtiments coloniaux de la Préfecture",
      "Grande Mosquée de Doumassou",
      "Mosquée de Baghère",
      "Mosquée de Karantaba (arrondissement de Tanaf)",
      "Familles de griots et artisanat mandingue (veillées culturelles)",
      "Fleuve Casamance et affluent Soungrougrou en pirogue",
      "Île du Diable (îlot boisé légendaire)",
      "Rizières et villages riverains",
    ],
  },
  {
    slug: "kolda",
    prestataireSlug: "malick-sane",
    zone: "haute",
    nom: "Kolda",
    sousTitre: "Le Fouladou, entre savane et fleuve",
    categorie: "Culture & villages",
    image: "/images/kolda.jpg",
    description:
      "Chef-lieu du Fouladou, Kolda ouvre la Haute-Casamance : une ville-carrefour où se croisent les troupeaux, les marchés et les cultures peules, diola et mandingues. Autour, la savane, les baobabs et les bras du fleuve composent un paysage plus sec, rythmé par la transhumance et la saison des pluies.",
    tempsForts: [
      "Marché à bétail du Fouladou",
      "Culture peule et grande mosquée",
      "Savane, baobabs et bras du fleuve",
      "Route de Vélingara et de la Haute-Casamance",
    ],
    duree: "1 à 2 jours",
    saison: "Novembre à mai",
    acces: "3 h de Ziguinchor ou 1 h de l'aéroport de Kolda",
    note: 4.4,
    avis: 33,
    aPartirDe: 12000,
    coordonnees: { lat: 12.8953, lng: -14.9508 },
    activites: [
      "Marché et artisanat du Fouladou",
      "Rencontre avec les éleveurs peuls",
      "Balade en savane autour de Kolda",
    ],
  },
];

export type Professionnel = {
  slug: string;
  nom: string;
  metier: "Guide touristique" | "Hébergement" | "Artisan";
  ville: string;
  description: string;
  langues: string[];
  tarif: number;
  unite: string;
  note: number;
  avis: number;
  verifie: boolean;
  image?: string;
  initiales: string;
  accent: "vert" | "ocre" | "lagune";
};

export const professionnels: Professionnel[] = [
  {
    slug: "awa-diatta",
    nom: "Awa Diatta",
    metier: "Guide touristique",
    ville: "Ziguinchor",
    description:
      "Bolongs, rizières et mémoire diola. Douze ans d'expérience avec les voyageurs francophones et anglophones.",
    langues: ["Français", "Anglais", "Wolof", "Diola"],
    tarif: 25000,
    unite: "demi-journée",
    note: 4.9,
    avis: 48,
    verifie: true,
    initiales: "AD",
    accent: "vert",
  },
  {
    slug: "malick-sane",
    nom: "Malick Sané",
    metier: "Guide touristique",
    ville: "Oussouye",
    description:
      "Spécialiste du royaume diola et des forêts sacrées, accompagnement en français, anglais et espagnol.",
    langues: ["Français", "Anglais", "Espagnol"],
    tarif: 30000,
    unite: "journée",
    note: 4.8,
    avis: 31,
    verifie: true,
    initiales: "MS",
    accent: "ocre",
  },
  {
    slug: "campement-le-bolong",
    nom: "Campement Le Bolong",
    metier: "Hébergement",
    ville: "Ziguinchor",
    description:
      "Six cases en bord de fleuve, cuisine locale et ponton privé pour les départs en pirogue.",
    langues: ["Français", "Anglais"],
    tarif: 18000,
    unite: "nuit",
    note: 4.7,
    avis: 64,
    verifie: true,
    image: "/images/ecolodge.jpg",
    initiales: "CB",
    accent: "lagune",
  },
  {
    slug: "villa-des-palmiers",
    nom: "Villa des Palmiers",
    metier: "Hébergement",
    ville: "Cap Skirring",
    description:
      "Quatre chambres à cent mètres de la plage, petit-déjeuner inclus et transfert depuis l'aéroport.",
    langues: ["Français", "Anglais", "Allemand"],
    tarif: 32000,
    unite: "nuit",
    note: 4.8,
    avis: 39,
    verifie: true,
    image: "/images/plage.jpg",
    initiales: "VP",
    accent: "vert",
  },
  {
    slug: "fatou-coly",
    nom: "Fatou Coly",
    metier: "Artisan",
    ville: "Mlomp",
    description:
      "Vannerie en rônier et teinture végétale. Ateliers ouverts aux visiteurs, commandes personnalisées.",
    langues: ["Français", "Diola"],
    tarif: 12000,
    unite: "atelier",
    note: 4.9,
    avis: 22,
    verifie: true,
    initiales: "FC",
    accent: "ocre",
  },
  {
    slug: "bokk-artisanat",
    nom: "Bokk Artisanat",
    metier: "Artisan",
    ville: "Kafountine",
    description:
      "Sculpture sur bois, masques et instruments. Coopérative de sept artisans, expédition nationale.",
    langues: ["Français", "Anglais"],
    tarif: 45000,
    unite: "pièce",
    note: 4.6,
    avis: 18,
    verifie: true,
    initiales: "BA",
    accent: "vert",
  },
];

export type Produit = {
  slug: string;
  nom: string;
  categorie: "Vannerie" | "Sculpture" | "Textile" | "Instrument";
  artisan: string;
  ville: string;
  prix: number;
  image: string;
  description: string;
  stock: number;
  delai: string;
};

export const produits: Produit[] = [
  {
    slug: "panier-ronier",
    nom: "Panier tressé en rônier",
    categorie: "Vannerie",
    artisan: "Fatou Coly",
    ville: "Mlomp",
    prix: 12000,
    image: "/images/panier.jpg",
    description:
      "Tressé à la main en feuilles de rônier, anses renforcées. Chaque pièce est unique.",
    stock: 12,
    delai: "3 à 5 jours",
  },
  {
    slug: "grand-panier-recolte",
    nom: "Grand panier de récolte",
    categorie: "Vannerie",
    artisan: "Coopérative de Mlomp",
    ville: "Mlomp",
    prix: 25000,
    image: "/images/panier.jpg",
    description:
      "Format utilisé pour la récolte du riz, tressage serré et fond renforcé.",
    stock: 5,
    delai: "Sur commande, 7 jours",
  },
  {
    slug: "masque-diola",
    nom: "Masque diola sculpté",
    categorie: "Sculpture",
    artisan: "Bokk Artisanat",
    ville: "Kafountine",
    prix: 45000,
    image: "/images/masque.jpg",
    description:
      "Bois d'iroko patiné, motifs géométriques gravés à la main. Pièce de collection.",
    stock: 3,
    delai: "3 à 5 jours",
  },
  {
    slug: "pagne-bogolan",
    nom: "Pagne bogolan tissé main",
    categorie: "Textile",
    artisan: "Atelier de Kafountine",
    ville: "Kafountine",
    prix: 42000,
    image: "/images/bogolan.jpg",
    description:
      "Coton tissé et teinté aux terres et écorces, motifs traditionnels. Dimensions 1,6 × 2 m.",
    stock: 7,
    delai: "3 à 5 jours",
  },
  {
    slug: "djembe-sculpte",
    nom: "Djembé sculpté",
    categorie: "Instrument",
    artisan: "Bokk Artisanat",
    ville: "Kafountine",
    prix: 55000,
    image: "/images/djembe.jpg",
    description:
      "Fût monoxyle en bois de lenke, peau de chèvre et laçage traditionnel. Son profond.",
    stock: 4,
    delai: "5 à 7 jours",
  },
  {
    slug: "tissu-bogolan-etoile",
    nom: "Tissu bogolan étoilé",
    categorie: "Textile",
    artisan: "Fatou Coly",
    ville: "Mlomp",
    prix: 28000,
    image: "/images/bogolan.jpg",
    description:
      "Pièce légère teintée à l'indigo et à la terre, idéale pour un foulard ou un chemisier.",
    stock: 9,
    delai: "3 à 5 jours",
  },
];

export type Publication = {
  id: string;
  userId?: string;
  auteur: string;
  role: string;
  initiales: string;
  temps: string;
  texte: string;
  image?: string;
  images?: string[];
  video?: string;
  visibilite?: string;
  lieu: string;
  reactions: { emoji: string; nom: string; count: number }[];
  commentaires: number;
  epingle?: boolean;
  offre?: boolean;
};

export const publications: Publication[] = [
  {
    id: "p1",
    auteur: "Awa Diatta",
    role: "Guide touristique vérifiée · Ziguinchor",
    initiales: "AD",
    temps: "Il y a 2 h",
    texte:
      "Ce matin, les bolongs étaient parfaitement immobiles. Deux heures de pirogue avec une famille de Lyon, un héron, et le silence. C'est ça que j'aime montrer : pas seulement le paysage, le calme.",
    image: "/images/bolong.jpg",
    lieu: "Elinkine, Casamance",
    reactions: [
      { emoji: "😍", nom: "Magnifique", count: 84 },
      { emoji: "🙏", nom: "Merci", count: 31 },
      { emoji: "👏", nom: "Impressionné", count: 12 },
    ],
    commentaires: 9,
    epingle: true,
  },
  {
    id: "p2",
    auteur: "Léa & Yann",
    role: "Voyageurs · France",
    initiales: "LY",
    temps: "Il y a 5 h",
    texte:
      "Trois jours à Carabane, sans voiture et sans réseau. Le retour en pirogue au lever du jour restera un des plus beaux moments de notre voyage. Carnet de voyage en cours d'écriture.",
    image: "/images/hero-casamance.jpg",
    lieu: "Île de Carabane",
    reactions: [
      { emoji: "😍", nom: "Magnifique", count: 62 },
      { emoji: "🎉", nom: "Amusant", count: 7 },
    ],
    commentaires: 6,
  },
  {
    id: "p3",
    auteur: "Fatou Coly",
    role: "Artisane vérifiée · Mlomp",
    initiales: "FC",
    temps: "Hier",
    texte:
      "Nouvelle série de paniers en rônier terminée à l'atelier. Les commandes passées cette semaine partent vendredi vers Dakar, puis à l'international via le transitaire de Ziguinchor.",
    image: "/images/artisanat.jpg",
    lieu: "Mlomp",
    reactions: [
      { emoji: "👏", nom: "Impressionné", count: 12 },
      { emoji: "🙏", nom: "Merci", count: 18 },
    ],
    commentaires: 3,
  },
  {
    id: "p4",
    auteur: "Campement Le Bolong",
    role: "Hébergement vérifié · Ziguinchor",
    initiales: "CB",
    temps: "Hier",
    texte:
      "Fin de saison des pluies : les bolongs sont hauts et verts. Offre de novembre, -20 % sur les trois premières nuits, petit-déjeuner inclus. Réservation après acceptation de la demande.",
    image: "/images/ecolodge.jpg",
    lieu: "Ziguinchor",
    reactions: [
      { emoji: "😍", nom: "Magnifique", count: 38 },
      { emoji: "🙏", nom: "Merci", count: 9 },
    ],
    commentaires: 4,
    offre: true,
  },
];

export type Demande = {
  id: string;
  client: string;
  prestation: string;
  dates: string;
  montant: number;
  statut: "attente" | "acceptee" | "refusee";
  delai: string;
  type: "Réservation" | "Commande";
};

export const demandes: Demande[] = [
  {
    id: "CT-2412",
    client: "Léa Moreau",
    prestation: "Pirogue & rizières — 2 personnes",
    dates: "12–13 décembre",
    montant: 50000,
    statut: "attente",
    delai: "Expire dans 21 h",
    type: "Réservation",
  },
  {
    id: "CT-2408",
    client: "Thomas Ndiaye",
    prestation: "Panier tressé × 2 — livraison Dakar",
    dates: "Commande du 24 novembre",
    montant: 24000,
    statut: "attente",
    delai: "À expédier",
    type: "Commande",
  },
  {
    id: "CT-2401",
    client: "Sofia Almeida",
    prestation: "Journée Oussouye — 4 personnes",
    dates: "8 décembre",
    montant: 75000,
    statut: "acceptee",
    delai: "Paiement confirmé",
    type: "Réservation",
  },
];

export function fcfa(montant: number) {
  return `${montant.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} FCFA`;
}
