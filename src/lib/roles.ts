/**
 * Modèle de comptes KasaConnect (cahier des charges §2.1, §4.1 à §4.3, §5.2).
 *
 * Trois niveaux, dans cet ordre :
 *  1. À l'inscription, le compte est TOUJOURS un compte voyageur.
 *  2. Facultativement, le voyageur demande un ou plusieurs statuts professionnels
 *     (guide, établissement, artisan). Chaque dossier est examiné séparément par
 *     l'administration ; un statut accepté ouvre l'espace professionnel correspondant.
 *  3. Côté administration : un administrateur principal (tous les droits) et des
 *     sous-administrateurs modérateurs, aux droits limités et sans accès financier.
 */

export type Role = "voyageur" | "professionnel" | "moderateur" | "administrateur";

export const roles: Record<Role, { label: string; description: string }> = {
  voyageur: {
    label: "Voyageur",
    description: "Compte créé à l'inscription : découvrir, réserver, acheter et partager.",
  },
  professionnel: {
    label: "Professionnel",
    description: "Compte voyageur auquel l'administration a accordé un statut professionnel.",
  },
  moderateur: {
    label: "Sous-administrateur (modérateur)",
    description: "Droits de modération limités, sans accès financier ni configuration globale.",
  },
  administrateur: {
    label: "Administrateur principal",
    description: "Droits globaux : utilisateurs, statuts, commissions, équipe et sécurité.",
  },
};

/* ------------------------------------------------------------------ */
/* Statuts professionnels                                              */
/* ------------------------------------------------------------------ */

export type StatutPro = "guide" | "etablissement" | "artisan";

export type InfosStatutPro = {
  label: string;
  court: string;
  /** Valeur attendue dans profiles.metier et professional_applications.metier. */
  metierDb: "guide" | "hebergement" | "artisan";
  resume: string;
  /** Modules du tableau de bord professionnel pour ce métier. */
  modules: string[];
  /** Forme du libellé dans le formulaire de candidature. */
  formulaire: string;
};

export const statutsPro: Record<StatutPro, InfosStatutPro> = {
  guide: {
    label: "Guide touristique",
    court: "Guide",
    metierDb: "guide",
    resume:
      "Langues, compétences et expériences, offres, activités et circuits, tarifs et conditions, demandes de réservation, avis et revenus.",
    modules: [
      "Profil professionnel",
      "Offres, activités et circuits",
      "Langues et compétences",
      "Tarifs et conditions",
      "Demandes de réservation",
      "Avis et statistiques",
    ],
    formulaire: "Guide touristique",
  },
  etablissement: {
    label: "Gérant d'établissement touristique",
    court: "Établissement",
    metierDb: "hebergement",
    resume:
      "Fiche d'établissement, photos et vidéos, services et équipements, tarifs et disponibilités, réservations, promotions et avis.",
    modules: [
      "Fiche d'établissement",
      "Photos et vidéos",
      "Services et équipements",
      "Tarifs et disponibilités",
      "Demandes de réservation",
      "Promotions et avis",
    ],
    formulaire: "Établissement touristique",
  },
  artisan: {
    label: "Artisan",
    court: "Artisan",
    metierDb: "artisan",
    resume:
      "Boutique professionnelle, produits et stocks, commandes immédiates ou sur demande, livraison nationale, remise au transitaire, ventes et avis.",
    modules: [
      "Boutique professionnelle",
      "Produits et stocks",
      "Commandes reçues",
      "Livraison et expédition",
      "Ventes et revenus",
      "Avis clients",
    ],
    formulaire: "Artisanat",
  },
};

export const ordreStatutsPro: StatutPro[] = ["guide", "etablissement", "artisan"];

/** Convertit un libellé libre (profiles.metier ou dossier) en statut canonique. */
export function statutProDepuisMetier(valeur?: string | null): StatutPro | null {
  const texte = (valeur ?? "").toLowerCase();
  if (!texte) return null;
  if (texte.includes("guide")) return "guide";
  if (texte.includes("artisan")) return "artisan";
  if (
    texte.includes("heberg") ||
    texte.includes("héberg") ||
    texte.includes("etablissement") ||
    texte.includes("établissement") ||
    texte.includes("hotel") ||
    texte.includes("hôtel")
  ) {
    return "etablissement";
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Rôles de plateforme                                                 */
/* ------------------------------------------------------------------ */

export function normaliserRole(raw: string | null | undefined): Role {
  const value = (raw ?? "").toLowerCase().trim();
  if (value === "professionnel" || value === "professional") return "professionnel";
  if (value === "moderateur" || value === "moderator") return "moderateur";
  if (value === "administrateur" || value === "admin" || value === "administrator") {
    return "administrateur";
  }
  return "voyageur";
}

export type ProfilAcces =
  | {
      role?: string | null;
      metier?: string | null;
      type_compte?: string | null;
      permissions?: string[] | null;
      est_actif?: boolean | null;
    }
  | null
  | undefined;

export type DossierPro = { metier: string; statut: string };

/* ------------------------------------------------------------------ */
/* Permissions d'administration                                        */
/* ------------------------------------------------------------------ */

export const permissions = {
  moderation_signalements: { label: "Examiner les signalements", groupe: "Modération" },
  moderation_publications: { label: "Contrôler les publications", groupe: "Modération" },
  moderation_commentaires: { label: "Traiter les commentaires abusifs", groupe: "Modération" },
  moderation_comptes: { label: "Signaler les comptes suspects", groupe: "Modération" },
  candidatures_examiner: { label: "Examiner les candidatures professionnelles", groupe: "Professionnels" },
  candidatures_decider: { label: "Valider ou refuser un statut professionnel", groupe: "Professionnels" },
  utilisateurs_gerer: { label: "Gérer les utilisateurs", groupe: "Utilisateurs" },
  equipe_gerer: { label: "Gérer les sous-administrateurs", groupe: "Utilisateurs" },
  reservations_superviser: { label: "Superviser les réservations", groupe: "Activité" },
  commandes_superviser: { label: "Superviser les commandes", groupe: "Activité" },
  commissions_gerer: { label: "Gérer les commissions", groupe: "Finances" },
  parametres_gerer: { label: "Gérer les paramètres généraux", groupe: "Configuration" },
  securite_gerer: { label: "Gérer les règles de sécurité", groupe: "Configuration" },
  journal_consulter: { label: "Consulter le journal d'activité", groupe: "Configuration" },
} as const;

export type Permission = keyof typeof permissions;

export const listePermissions = Object.keys(permissions) as Permission[];

export const permissionsPrincipal: Permission[] = listePermissions;

/** Droits par défaut d'un sous-administrateur : modération seulement (§2.1.6). */
export const permissionsModerateur: Permission[] = [
  "moderation_signalements",
  "moderation_publications",
  "moderation_commentaires",
  "moderation_comptes",
  "candidatures_examiner",
];

function estPermission(valeur: string): valeur is Permission {
  return (listePermissions as string[]).includes(valeur);
}

export function estAdministrateur(profil: ProfilAcces): boolean {
  return normaliserRole(profil?.role) === "administrateur" && profil?.est_actif !== false;
}

export function estModerateur(profil: ProfilAcces): boolean {
  return normaliserRole(profil?.role) === "moderateur" && profil?.est_actif !== false;
}

/** Seul l'administrateur principal (et non un modérateur) a les droits globaux. */
export function estAdminPrincipal(profil: ProfilAcces): boolean {
  return estAdministrateur(profil) && profil?.est_actif !== false;
}

/**
 * Permissions effectives. Le principal a tout ; un modérateur reçoit les droits
 * que le principal lui a accordés (`profiles.permissions`), sinon le socle de
 * modération. Jamais de finance ni de configuration par défaut.
 */
export function permissionsDe(profil: ProfilAcces): Permission[] {
  if (estAdminPrincipal(profil)) return permissionsPrincipal;
  if (!estModerateur(profil)) return [];
  const accordees = profil?.permissions;
  if (Array.isArray(accordees) && accordees.length > 0) {
    return accordees.filter(estPermission).filter((p) => !permissionsPrincipal.includes(p) || permissionsModerateur.includes(p));
  }
  return permissionsModerateur;
}

export function aPermission(profil: ProfilAcces, permission: Permission): boolean {
  return permissionsDe(profil).includes(permission);
}

/** Nombre maximal de sous-administrateurs autorisé par le cahier des charges. */
export const MAX_SOUS_ADMIN = 3;

/* ------------------------------------------------------------------ */
/* Statuts détenus et espace d'atterrissage                            */
/* ------------------------------------------------------------------ */

/**
 * Statuts professionnels réellement actifs : ceux des candidatures acceptées,
 * plus le métier historique du profil. Un compte peut en cumuler plusieurs.
 */
export function statutsProActifs(profil: ProfilAcces, dossiers: DossierPro[] = []): StatutPro[] {
  const actifs = new Set<StatutPro>();
  for (const dossier of dossiers) {
    if (dossier?.statut === "acceptee") {
      const statut = statutProDepuisMetier(dossier.metier);
      if (statut) actifs.add(statut);
    }
  }
  const direct = statutProDepuisMetier(profil?.metier);
  if (direct) actifs.add(direct);
  return ordreStatutsPro.filter((statut) => actifs.has(statut));
}

export function dossiersEnCours(dossiers: DossierPro[] = []): DossierPro[] {
  return dossiers.filter(
    (dossier) => dossier.statut === "en_attente" || dossier.statut === "complement",
  );
}

/**
 * Un administrateur principal qui détient un statut professionnel validé garde
 * l'accès à son espace professionnel : l'administration ne supprime pas son
 * activité de guide, d'établissement ou d'artisan. Un sous-administrateur, lui,
 * reste dans son espace de modération.
 */
export function espaceProDisponible(
  profil: ProfilAcces,
  dossiers: DossierPro[] = [],
): boolean {
  const role = normaliserRole(profil?.role);
  if (role === "moderateur") return false;
  if (role === "administrateur") return statutsProActifs(profil, dossiers).length > 0;
  return (
    role === "professionnel" ||
    statutsProActifs(profil, dossiers).length > 0 ||
    dossiersEnCours(dossiers).length > 0
  );
}

/**
 * Espace à ouvrir selon le compte réel, dossiers professionnels compris.
 * `versEspacePro` demande explicitement l'espace professionnel : un principal
 * qui a des statuts validés y entre alors, au lieu d'être renvoyé à la console.
 */
export function espacePourProfil(
  profil: ProfilAcces,
  dossiers: DossierPro[] = [],
  options: { versEspacePro?: boolean } = {},
): string {
  const role = normaliserRole(profil?.role);
  if (role === "administrateur") {
    if (options.versEspacePro && espaceProDisponible(profil, dossiers)) {
      return "/espace/professionnel";
    }
    return "/admin";
  }
  if (role === "moderateur") return "/espace/moderateur";
  const statuts = statutsProActifs(profil, dossiers);
  // Un dossier refusé ne ferme pas le compte voyageur : seuls les statuts actifs
  // et les dossiers encore en cours ouvrent l'espace professionnel.
  if (statuts.length > 0 || role === "professionnel" || dossiersEnCours(dossiers).length > 0) {
    return "/espace/professionnel";
  }
  return "/espace/voyageur";
}

/** Conservé pour les appels historiques qui ne connaissent que le rôle. */
export function espacePourRole(role: Role): string {
  switch (role) {
    case "professionnel":
      return "/espace/professionnel";
    case "moderateur":
      return "/espace/moderateur";
    case "administrateur":
      return "/admin";
    default:
      return "/espace/voyageur";
  }
}
