/**
 * Repères éditoriaux de la rubrique Culture.
 *
 * Ces textes sont volontairement prudents et généraux : ils présentent des
 * communautés et des pratiques documentées sans les réduire à un seul récit.
 * Les contenus détaillés, les événements et les contributions vérifiées sont
 * stockés dans les tables `cultural_*` et gérés depuis l'administration.
 */

export type Communaute = {
  nom: string;
  variantes: string[];
  zone: string;
  description: string;
  aRetenir: string;
};

export const communautes: Communaute[] = [
  {
    nom: "Diola (Jola)",
    variantes: ["Ajamat", "Bliss-Kasa", "Buluf", "Fogni", "Her", "Esulalu"],
    zone: "Basse-Casamance, du fleuve à la frontière guinéenne",
    description:
      "Les Diola forment un ensemble de sociétés villageoises liées par la riziculture de mangrove, les Bois sacrés et un rapport très fin aux marées. Les variantes linguistiques et les organisations rituelles diffèrent d’un terroir à l’autre : parler d’une seule « tradition diola » effacerait ces écarts.",
    aRetenir:
      "Le riz, les bolongs et les bois sacrés structurent une partie des calendriers agricoles et cérémoniels. Les pratiques varient selon les villages et ne sont pas toutes accessibles aux visiteurs.",
  },
  {
    nom: "Mandingue",
    variantes: ["Manding", "Socé", "Malinké"],
    zone: "Moyenne et Haute-Casamance, axes de Sédhiou et Kolda",
    description:
      "Les sociétés mandingues de Casamance sont marquées par l’histoire des royaumes du Kaabu et du Pakao, par la kora et le balafon, et par un art de la parole porté par les familles de griots. La région de Sédhiou est un carrefour reconnu de cette culture.",
    aRetenir:
      "Les récits généalogiques et les veillées de griots transmettent une mémoire locale vivante ; les contenus publiés doivent citer leurs détenteurs et obtenir leur accord.",
  },
  {
    nom: "Balante",
    variantes: ["Balanta", "Brassa", "Mansoanké"],
    zone: "Basse-Casamance et rives du fleuve",
    description:
      "Les Balante sont historiquement liés à la riziculture et à l’élevage, avec des organisations sociales et des langues distinctes selon les groupes. Leur présence s’inscrit dans les mobilités anciennes entre la Casamance, la Guinée-Bissau et le sud du Sénégal.",
    aRetenir:
      "Ne pas confondre les groupes balante entre eux : les variantes linguistiques et les villages ne partagent pas nécessairement les mêmes usages.",
  },
  {
    nom: "Mancagne",
    variantes: [],
    zone: "Sud de la Basse-Casamance, vers la frontière guinéenne",
    description:
      "Les Mancagne vivent principalement dans le sud de la Basse-Casamance. Leur langue et leurs récits de fondation constituent un patrimoine oral encore peu documenté dans les outils numériques ; la collecte doit se faire avec des locuteurs et des aînés.",
    aRetenir:
      "La prudence est de mise : les informations disponibles en ligne sont rares et parfois approximatives. Une contribution doit être relue par des locuteurs avant publication.",
  },
  {
    nom: "Manjaque",
    variantes: ["Manjaco", "Mandjak"],
    zone: "Littoral et zones frontalières de la Basse-Casamance",
    description:
      "Les Manjaque appartiennent à un ensemble culturel également présent en Guinée-Bissau. Les pratiques de parenté, les danses et les récits varient selon les villages et les liens avec les localités voisines.",
    aRetenir:
      "Les frontières culturelles ne coïncident pas avec les frontières nationales : les fiches doivent situer les pratiques sans les enfermer dans un seul pays.",
  },
  {
    nom: "Peul (Fulbe)",
    variantes: ["Fouladou", "Pulaar", "Fulfulde"],
    zone: "Haute-Casamance, Kolda et Vélingara",
    description:
      "Les communautés peules de Casamance sont associées à l’élevage, au commerce et à une riche tradition poétique et musicale. Le Fouladou, autour de Kolda, constitue un pôle important de cette culture.",
    aRetenir:
      "Tous les Peul ne partagent ni la même langue véhiculaire ni les mêmes activités : distinguer les groupes et les trajectoires locales.",
  },
];

export type Langue = {
  nom: string;
  variantes: string[];
  zone: string;
  note: string;
  expressions: { expression: string; sens: string }[];
};

export const langues: Langue[] = [
  {
    nom: "Diola",
    variantes: ["Ajamat", "Bliss-Kasa", "Buluf", "Fogni", "Her", "Esulalu"],
    zone: "Basse-Casamance",
    note: "Le diola regroupe des parlers souvent peu intercompréhensibles entre eux. Les formes écrites varient ; l’orthographe affichée ici est indicative.",
    expressions: [
      { expression: "Kasumay", sens: "Bonjour / paix (salutation largement employée)" },
      { expression: "Kasumay ba?", sens: "Comment vas-tu ? (usage variable selon les parlers)" },
    ],
  },
  {
    nom: "Mandingue",
    variantes: ["Manding", "Socé", "Malinké"],
    zone: "Moyenne et Haute-Casamance",
    note: "Les variantes mandingues se recouvrent partiellement ; la prononciation et le vocabulaire changent selon les localités.",
    expressions: [
      { expression: "I ni ce", sens: "Bonjour (salutation)" },
      { expression: "I ni baara", sens: "Bonjour, bon travail" },
    ],
  },
  {
    nom: "Balante",
    variantes: ["Brassa", "Mansoanké"],
    zone: "Basse-Casamance",
    note: "Les parlers balante sont distincts et encore peu décrits en ligne. Les expressions seront publiées après validation par des locuteurs.",
    expressions: [],
  },
  {
    nom: "Mancagne",
    variantes: [],
    zone: "Sud de la Basse-Casamance",
    note: "Langue à tradition orale ; la collecte d’expressions se fait avec les aînés et les associations locales.",
    expressions: [],
  },
  {
    nom: "Manjaque",
    variantes: ["Manjaco"],
    zone: "Littoral et zone frontalière",
    note: "Langue également parlée en Guinée-Bissau ; les variantes locales doivent être précisées dans chaque fiche.",
    expressions: [],
  },
  {
    nom: "Peul",
    variantes: ["Pulaar", "Fulfulde"],
    zone: "Haute-Casamance",
    note: "Le peul est parlé dans une aire très vaste ; les formes casamançaises ne résument pas l’ensemble des usages.",
    expressions: [{ expression: "Jam waali", sens: "Bonjour / que la paix soit sur toi (salutation)" }],
  },
  {
    nom: "Wolof",
    variantes: [],
    zone: "Présent dans les villes et les échanges commerciaux",
    note: "Le wolof est une langue véhiculaire au Sénégal ; sa présence en Casamance est liée aux mobilités, au commerce et à l’administration.",
    expressions: [
      { expression: "Nanga def ?", sens: "Comment vas-tu ?" },
      { expression: "Mangi fi", sens: "Je vais bien / je suis là" },
      { expression: "Jërëjëf", sens: "Merci" },
    ],
  },
  {
    nom: "Créole casamançais",
    variantes: ["Kriol", "Créole de Ziguinchor"],
    zone: "Ziguinchor et villes de la région",
    note: "Le créole casamançais, proche du créole de Guinée-Bissau, est une langue de la vie urbaine et des échanges quotidiens.",
    expressions: [],
  },
];

export type Danse = {
  nom: string;
  famille: string;
  zone: string;
  description: string;
};

export const danses: Danse[] = [
  {
    nom: "Bougarabou",
    famille: "Percussions jola",
    zone: "Basse-Casamance",
    description:
      "Ensemble de tambours et de danses collectives associé aux villages jola. Les contextes d’exécution (fêtes, travaux, cérémonies) varient selon les localités et ne sont pas tous ouverts au public.",
  },
  {
    nom: "Kora",
    famille: "Cordes mandingues",
    zone: "Moyenne-Casamance, Sédhiou",
    description:
      "Harpe-luth à 21 cordes, associée aux familles de griots mandingues. Elle accompagne les récits généalogiques, les louanges et les veillées.",
  },
  {
    nom: "Balafon",
    famille: "Percussions mélodiques",
    zone: "Mandingue et Haute-Casamance",
    description:
      "Xylophone à lames de bois et calebasses résonatrices, joué seul ou en ensemble lors des fêtes et des rencontres culturelles.",
  },
  {
    nom: "Chants et danses de rizière",
    famille: "Pratiques collectives",
    zone: "Villages de Basse-Casamance",
    description:
      "Les travaux collectifs des rizières sont accompagnés de chants et de rythmes spécifiques. Ces pratiques appartiennent aux communautés : leur enregistrement requiert un accord préalable.",
  },
  {
    nom: "Djembé",
    famille: "Percussions",
    zone: "Toute la Casamance",
    description:
      "Tambour en fût monoxyle, présent dans de nombreux ensembles. Sa facture et ses rythmes varient selon les ateliers et les répertoires locaux.",
  },
];

export type Patrimoine = {
  nom: string;
  lieu: string;
  description: string;
  reperes: string;
};

export const patrimoine: Patrimoine[] = [
  {
    nom: "Cases à impluvium de Mlomp",
    lieu: "Mlomp",
    description:
      "Un ensemble de cases en banco organisées autour d’une cour intérieure qui recueille l’eau de pluie. Cette architecture diola rare est entretenue par les habitants et se visite avec leur accompagnement.",
    reperes: "Architecture en banco · cour intérieure · transmission familiale",
  },
  {
    nom: "Village fortifié d’Enampor",
    lieu: "Enampor",
    description:
      "Les traces d’un village-case fortifié, entouré de palissades, témoignent d’une organisation défensive ancienne en bord de mangrove. La visite se fait à pied ou en pirogue, avec un habitant.",
    reperes: "Palissades · mangrove · organisation villageoise",
  },
  {
    nom: "Île de Carabane",
    lieu: "Embouchure du fleuve Casamance",
    description:
      "Ancien comptoir colonial devenu un village sans voiture, Carabane conserve une mission, des vestiges de comptoir et des rizières gagnées sur la mangrove. L’île se rejoint uniquement en pirogue.",
    reperes: "Comptoir colonial · rizières · accès par pirogue",
  },
  {
    nom: "Royaume d’Oussouye",
    lieu: "Oussouye",
    description:
      "Capitale historique d’un royaume diola, Oussouye reste un centre cérémoniel important. Les forêts sacrées et les rites qui y sont associés ne sont pas des attractions : leur accès dépend des autorités locales.",
    reperes: "Royaume diola · forêts sacrées · autorités coutumières",
  },
  {
    nom: "Fort Pinet-Laprade et centre colonial de Sédhiou",
    lieu: "Sédhiou",
    description:
      "Vestiges d’un comptoir français construit au XIXe siècle, accompagnés de bâtiments coloniaux. Le centre historique de Sédhiou documente l’histoire des échanges sur le fleuve.",
    reperes: "Comptoir du XIXe siècle · architecture coloniale · fleuve",
  },
  {
    nom: "Architecture coloniale de Ziguinchor",
    lieu: "Ziguinchor",
    description:
      "Le quartier historique conserve des maisons à véranda et des bâtiments administratifs de la période coloniale, aujourd’hui réemployés. Une lecture attentive distingue patrimoine bâti et mémoire des dominations.",
    reperes: "Maisons à véranda · quartier historique · usages contemporains",
  },
];

export type SavoirFaire = {
  nom: string;
  matiere: string;
  description: string;
};

export const savoirFaire: SavoirFaire[] = [
  {
    nom: "Vannerie",
    matiere: "Rônier, roseau, fibres végétales",
    description:
      "Paniers, nattes et objets utilitaires tressés à la main. Les motifs et les teintures varient selon les ateliers et les familles.",
  },
  {
    nom: "Sculpture",
    matiere: "Bois d’iroko, lenke",
    description:
      "Masques, statues et objets domestiques. La commercialisation d’objets rituels soulève des questions de consentement et de provenance.",
  },
  {
    nom: "Poterie",
    matiere: "Argile locale",
    description:
      "Modelage de jarres, canaris et ustensiles de cuisine. La chaîne opératoire, du prélèvement de l’argile à la cuisson, se transmet souvent entre femmes.",
  },
  {
    nom: "Tissage et teinture",
    matiere: "Coton, indigo, écorces",
    description:
      "Tissages bogolan et pièces teintées aux terres et aux plantes. Les motifs portent parfois des significations locales qu’il faut documenter avec les artisans.",
  },
  {
    nom: "Lutherie",
    matiere: "Bois, peaux, calebasses",
    description:
      "Fabrication de djembés, koras et balafons. Les ateliers de Kafountine et de Ziguinchor sont des lieux d’apprentissage reconnus.",
  },
];

export const galerie = [
  { src: "/images/culture.jpg", legende: "Expression culturelle en Casamance", lieu: "Casamance" },
  { src: "/images/village.jpg", legende: "Village et cases traditionnelles", lieu: "Basse-Casamance" },
  { src: "/images/bolong.jpg", legende: "Bolongs et mangrove", lieu: "Elinkine" },
  { src: "/images/artisanat.jpg", legende: "Atelier d’artisanat", lieu: "Mlomp" },
  { src: "/images/masque.jpg", legende: "Sculpture et masques", lieu: "Kafountine" },
  { src: "/images/bogolan.jpg", legende: "Tissage et teinture", lieu: "Casamance" },
  { src: "/images/djembe.jpg", legende: "Facture d’un djembé", lieu: "Ziguinchor" },
  { src: "/images/impluvium.jpg", legende: "Case à impluvium", lieu: "Mlomp" },
];

export const sourcesGenerales = [
  {
    titre: "UNESCO — Patrimoine culturel immatériel",
    url: "https://ich.unesco.org/fr/accueil",
    note: "Convention de 2003 et principes de sauvegarde participative.",
  },
  {
    titre: "Ministère de la Culture et du Patrimoine historique du Sénégal",
    url: "https://culture.gouv.sn/",
    note: "Politiques patrimoniales et inventaires nationaux.",
  },
  {
    titre: "Convention pour la sauvegarde du patrimoine culturel immatériel",
    url: "https://www.unesco.org/fr/legal-affairs/convention-safeguarding-intangible-cultural-heritage",
    note: "Texte de référence sur la participation des communautés et le consentement préalable.",
  },
];
