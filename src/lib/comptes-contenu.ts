/**
 * Contenu de la page « Comptes et interfaces », tiré du cahier des charges
 * (§2.1 Identification des acteurs, §4.1 à §4.3 statuts professionnels).
 */

export type EtapeParcours = { titre: string; texte: string; detail: string };

export const etapesCompte: EtapeParcours[] = [
  {
    titre: "Vous créez un compte voyageur",
    texte:
      "Toute inscription ouvre un compte voyageur, sans condition et sans démarche particulière. Le profil se complète ensuite, à votre rythme.",
    detail: "Nom, prénom, e-mail ou téléphone vérifié, mot de passe, conditions acceptées.",
  },
  {
    titre: "Vous demandez un statut professionnel (facultatif)",
    texte:
      "Guide touristique, gérant d'établissement ou artisan : vous déposez un dossier par métier. Un même compte peut en cumuler plusieurs, chacun examiné séparément.",
    detail: "Le dépôt d'un dossier ne bloque jamais l'usage du compte voyageur.",
  },
  {
    titre: "L'administration vérifie le dossier",
    texte:
      "Elle peut accepter, refuser ou demander un complément. Le dossier accepté crée la fiche prestataire et ouvre l'espace professionnel du métier concerné.",
    detail: "Les justificatifs restent privés : ils ne sont jamais affichés publiquement.",
  },
  {
    titre: "Vous travaillez depuis votre espace",
    texte:
      "Offres et circuits, ou fiche d'établissement et disponibilités, ou boutique et commandes : votre tableau de bord s'adapte aux statuts réellement accordés.",
    detail: "Un statut par métier, des modules distincts, un seul compte.",
  },
];

export type FicheCompte = {
  role: string;
  lien: string;
  couleur: string;
  resume: string;
  capacites: string[];
};

export const fichesComptes: FicheCompte[] = [
  {
    role: "Voyageur",
    lien: "/espace/voyageur",
    couleur: "border-vert/20",
    resume:
      "Le compte de base, ouvert à l'inscription. Tout le reste de la plateforme part de lui.",
    capacites: [
      "Créer un compte et gérer son profil",
      "Consulter le fil, les destinations et les vidéos",
      "Rechercher guides, hébergements et activités",
      "Réserver des prestations et acheter des produits",
      "Communiquer avec les professionnels",
      "Publier des expériences, réagir, commenter, partager",
      "Enregistrer des publications et créer des collections",
      "Créer des carnets de voyage et des albums souvenirs",
      "Suivre des profils et consulter ses notifications",
      "Utiliser l'assistant touristique",
      "Gérer ses préférences de confidentialité",
    ],
  },
  {
    role: "Guide touristique",
    lien: "/espace/professionnel",
    couleur: "border-ocre/30",
    resume:
      "Statut professionnel délivré après validation. L'espace met en avant les langues, les compétences et les circuits.",
    capacites: [
      "Profil professionnel distinct du profil personnel",
      "Compétences, langues et expériences",
      "Publication d'offres",
      "Activités et circuits",
      "Tarifs et conditions",
      "Gestion des demandes de réservation",
      "Acceptation ou refus des demandes",
      "Messagerie avec les voyageurs",
      "Revenus et transactions",
      "Gestion des avis",
      "Photos et vidéos",
      "Statistiques du profil",
    ],
  },
  {
    role: "Gérant d'établissement",
    lien: "/espace/professionnel",
    couleur: "border-ocre/30",
    resume: "Fiche d'établissement complète, reliée aux réservations et aux disponibilités.",
    capacites: [
      "Création de la fiche d'établissement",
      "Présentation, photos et vidéos",
      "Services et équipements",
      "Tarifs et disponibilités",
      "Gestion des demandes de réservation",
      "Communication avec les clients",
      "Paiements et revenus",
      "Gestion des avis",
      "Offres et promotions",
    ],
  },
  {
    role: "Artisan",
    lien: "/espace/professionnel",
    couleur: "border-ocre/30",
    resume:
      "Boutique professionnelle avec stocks, commandes sur demande et suivi des livraisons nationales et internationales.",
    capacites: [
      "Boutique professionnelle",
      "Ajout de produits, descriptions, prix et caractéristiques",
      "Gestion des stocks et disponibilités",
      "Acceptation ou refus des commandes sur demande",
      "Gestion des commandes confirmées",
      "Organisation des livraisons nationales",
      "Préparation des commandes internationales",
      "Enregistrement de la remise au transitaire",
      "Ventes, revenus et avis",
      "Contenus promotionnels",
    ],
  },
  {
    role: "Administrateur principal",
    lien: "/admin",
    couleur: "border-vert/30",
    resume:
      "Un seul compte, avec les droits globaux sur la plateforme. Il nomme et encadre les sous-administrateurs.",
    capacites: [
      "Gestion des utilisateurs",
      "Validation des professionnels",
      "Gestion des catégories",
      "Modération des contenus",
      "Gestion des signalements",
      "Supervision des réservations",
      "Supervision des commandes",
      "Gestion des commissions",
      "Gestion des paramètres généraux",
      "Consultation des journaux d'activité",
      "Gestion des administrateurs secondaires",
      "Gestion des règles de sécurité",
      "Supervision des opérations financières autorisées",
    ],
  },
  {
    role: "Modérateur (3 maximum)",
    lien: "/espace/moderateur",
    couleur: "border-encre/15",
    resume:
      "Sous-administrateurs nommés par le principal. Leurs droits sont limités et ne touchent jamais aux finances.",
    capacites: [
      "Examiner les signalements",
      "Contrôler les publications",
      "Traiter les commentaires abusifs",
      "Signaler les comptes suspects",
      "Appliquer les mesures de modération autorisées",
      "Consulter les candidatures professionnelles",
    ],
  },
];

export type LigneInterface = {
  espace: string;
  acces: string;
  sections: string;
  actions: string;
};

export const interfacesCompte: LigneInterface[] = [
  {
    espace: "Espace voyageur",
    acces: "Compte créé à l'inscription",
    sections:
      "Réservations, commandes, notifications, statut professionnel, compte, confidentialité",
    actions:
      "Demander un statut professionnel, échanger avec un professionnel, laisser un avis après acceptation.",
  },
  {
    espace: "Espace professionnel",
    acces: "Un ou plusieurs statuts acceptés",
    sections:
      "Demandes reçues, commandes artisanales, modules du métier, candidatures, revenus, compte",
    actions:
      "Accepter ou refuser une demande, confirmer une commande, suivre la livraison, demander un statut supplémentaire.",
  },
  {
    espace: "Espace modérateur",
    acces: "Nommé par l'administrateur principal",
    sections: "File de modération, candidatures en lecture, droits accordés, compte",
    actions:
      "Traiter un signalement, masquer un contenu, transmettre un dossier au principal. Aucune décision financière.",
  },
  {
    espace: "Administration",
    acces: "Administrateur principal uniquement",
    sections:
      "Vue d'ensemble, réservations, candidatures, modération, commissions, journal, équipe, paramètres",
    actions:
      "Valider un statut, fixer un taux de commission, nommer ou retirer un sous-administrateur, suspendre un compte.",
  },
];

export const interditsModerateur: string[] = [
  "Gérer les commissions et les reversements",
  "Superviser les paiements et opérations financières",
  "Modifier les paramètres généraux de la plateforme",
  "Nommer ou retirer un administrateur",
  "Consulter les justificatifs financiers d'un professionnel",
];

export const reglesCompte: string[] = [
  "L'inscription crée toujours un compte voyageur : aucun statut professionnel n'est accordé à l'ouverture.",
  "La demande de statut professionnel est facultative et réversible dans son usage.",
  "Chaque métier est examiné séparément : un refus ne ferme pas le compte voyageur.",
  "Les justificatifs et coordonnées personnelles sont protégés par défaut.",
  "Les contrôles d'accès sont appliqués côté serveur, jamais seulement dans l'interface.",
  "Les administrateurs ont une authentification multifacteur obligatoire.",
  "Aucun modérateur n'accède aux commissions, aux paiements ou aux paramètres globaux.",
  "Toute décision de validation ou de refus est enregistrée dans le journal d'activité.",
];
