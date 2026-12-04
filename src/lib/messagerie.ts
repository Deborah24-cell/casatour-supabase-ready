export type ConversationResume = {
  id: string;
  conversation_type: string;
  sujet: string | null;
  offre_ref: string | null;
  autre_id: string | null;
  autre_nom: string;
  autre_role: string | null;
  autre_metier: string | null;
  autre_avatar: string | null;
  autre_ville: string | null;
  autre_verifie: boolean;
  derniere_connexion: string | null;
  dernier_message: string | null;
  dernier_message_le: string | null;
  dernier_message_de_moi: boolean;
  non_lus: number;
  est_epinglee: boolean;
  est_archivee: boolean;
  est_muet: boolean;
};

export type MessageConversation = {
  id: string;
  contenu: string;
  created_at: string;
  lu: boolean;
  de_moi: boolean;
  message_type: string;
  attachment_url: string | null;
  attachment_name: string | null;
  reply_to: string | null;
  supprime: boolean;
  expediteur_id: string;
};

export type MembreAnnuaire = {
  id: string;
  nom: string;
  role: string | null;
  metier: string | null;
  avatar_url: string | null;
  ville: string | null;
  verifie: boolean;
};

export type ProfilMessagerie = {
  id: string;
  nom: string;
  role: string | null;
  metier: string | null;
  avatar_url: string | null;
  ville: string | null;
  description: string | null;
  verifie: boolean;
  derniere_connexion: string | null;
};

export type CategorieNotification =
  | "messages"
  | "reservations"
  | "commandes"
  | "communaute"
  | "culture"
  | "administration"
  | "plateforme"
  | "securite";

export const categoriesNotification: {
  cle: CategorieNotification;
  label: string;
  description: string;
  icone: string;
}[] = [
  {
    cle: "messages",
    label: "Messages privés",
    description: "Nouveaux messages et réponses de vos conversations.",
    icone: "M21 12a8 8 0 01-8 8H5l-2 2V12a8 8 0 018-8h2a8 8 0 018 8z",
  },
  {
    cle: "reservations",
    label: "Réservations",
    description: "Demandes, acceptations, rappels et annulations.",
    icone: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v14H4V6a1 1 0 011-1z",
  },
  {
    cle: "commandes",
    label: "Commandes",
    description: "Boutique artisanale, paiements et livraisons.",
    icone: "M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2",
  },
  {
    cle: "communaute",
    label: "Communauté",
    description: "J'aime, commentaires et mentions sur vos publications.",
    icone: "M8.5 11a3.25 3.25 0 100-6.5 3.25 3.25 0 000 6.5zM2.5 19.5a4.6 4.6 0 014.6-4.6h2.8a4.6 4.6 0 014.6 4.6",
  },
  {
    cle: "culture",
    label: "Culture et événements",
    description: "Nouveaux contenus et rendez-vous culturels.",
    icone: "M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6",
  },
  {
    cle: "administration",
    label: "Informations administratives",
    description: "Validation de compte, documents et modération. Toujours actives.",
    icone: "M12 3l8 4v5c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V7z",
  },
  {
    cle: "plateforme",
    label: "Actualités de la plateforme",
    description: "Nouveautés et informations générales de KasaConnect.",
    icone: "M4 5h16v14H4zM8 9h8M8 13h8M8 17h5",
  },
  {
    cle: "securite",
    label: "Sécurité du compte",
    description: "Connexions et alertes de sécurité. Ne peuvent pas être désactivées.",
    icone: "M12 3l8 4v5c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V7z",
  },
];

export function libelleRole(role?: string | null) {
  switch ((role ?? "").toLowerCase()) {
    case "professionnel":
      return "Professionnel";
    case "moderateur":
      return "Modération";
    case "administrateur":
      return "Administration";
    default:
      return "Voyageur";
  }
}

export function initiales(nom?: string | null) {
  return (
    (nom ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((mot) => mot[0]?.toUpperCase() ?? "")
      .join("") || "KC"
  );
}

export function heureCourte(valeur?: string | null) {
  if (!valeur) return "";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(date);
}

export function dateCourte(valeur?: string | null) {
  if (!valeur) return "";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  const aujourdhui = new Date();
  if (date.toDateString() === aujourdhui.toDateString()) return heureCourte(valeur);
  const hier = new Date(aujourdhui);
  hier.setDate(hier.getDate() - 1);
  if (date.toDateString() === hier.toDateString()) return "Hier";
  if (date.getFullYear() === aujourdhui.getFullYear()) {
    return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(date);
  }
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
}

export function jourLisible(valeur: string) {
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  const aujourdhui = new Date();
  if (date.toDateString() === aujourdhui.toDateString()) return "Aujourd’hui";
  const hier = new Date(aujourdhui);
  hier.setDate(hier.getDate() - 1);
  if (date.toDateString() === hier.toDateString()) return "Hier";
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function depuis(valeur?: string | null) {
  if (!valeur) return "";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  const minutes = Math.round((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return "à l’instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const heures = Math.round(minutes / 60);
  if (heures < 24) return `il y a ${heures} h`;
  const jours = Math.round(heures / 24);
  if (jours < 7) return `il y a ${jours} j`;
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(date);
}

export function estEnLigne(derniereConnexion?: string | null) {
  if (!derniereConnexion) return false;
  const date = new Date(derniereConnexion);
  if (Number.isNaN(date.getTime())) return false;
  return Date.now() - date.getTime() < 3 * 60 * 1000;
}
