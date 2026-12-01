import { professionnels } from "@/lib/data";

export type ProfilSocial = {
  slug: string;
  nom: string;
  role: string;
  lieu: string;
  bio: string;
  initiales: string;
  image: string;
  verifie?: boolean;
  guideSlug?: string;
  abonnes: number;
  abonnements: number;
};

const voyageurs: ProfilSocial[] = [
  {
    slug: "lea-yann",
    nom: "Léa & Yann",
    role: "Voyageurs",
    lieu: "France",
    bio:
      "Deux carnets, une obsession : les îles de Casamance. Trois hivers à Carabane, des rencontres, des rizières et beaucoup de poisson fumé.",
    initiales: "LY",
    image: "/images/hero-casamance.jpg",
    abonnes: 812,
    abonnements: 164,
  },
];

const complements: Record<
  string,
  { bio: string; image: string; abonnes: number; abonnements: number }
> = {
  "awa-diatta": {
    bio:
      "Guide de Ziguinchor. Bolongs au lever du jour, rizières et mémoire diola. Je fais découvrir ma région avec les familles qui y vivent.",
    image: "/images/bolong.jpg",
    abonnes: 1248,
    abonnements: 186,
  },
  "malick-sane": {
    bio:
      "Guide à Oussouye, spécialiste du royaume diola et des forêts sacrées. Marches, rencontres et transmission des récits du territoire.",
    image: "/images/village.jpg",
    abonnes: 967,
    abonnements: 142,
  },
  "fatou-coly": {
    bio:
      "Vannière à Mlomp. Rônier, teintures végétales et paniers tressés à la main. L’atelier est ouvert aux visiteurs curieux.",
    image: "/images/artisanat.jpg",
    abonnes: 1530,
    abonnements: 98,
  },
  "campement-le-bolong": {
    bio:
      "Six cases en bord de fleuve, une cuisine locale et un ponton privé pour partir en pirogue. Le calme de la Casamance, sans artifice.",
    image: "/images/ecolodge.jpg",
    abonnes: 2140,
    abonnements: 57,
  },
  "villa-des-palmiers": {
    bio:
      "Quatre chambres à cent mètres de la plage de Cap Skirring. Petit-déjeuner inclus, transfert aéroport et conseils de saison.",
    image: "/images/plage.jpg",
    abonnes: 1836,
    abonnements: 74,
  },
  "bokk-artisanat": {
    bio:
      "Coopérative de sept artisans à Kafountine : sculpture sur bois, masques et instruments. Chaque pièce est signée par son atelier.",
    image: "/images/masque.jpg",
    abonnes: 742,
    abonnements: 63,
  },
};

export const profilsSociaux: ProfilSocial[] = [
  ...voyageurs,
  ...professionnels.map((pro) => {
    const complement = complements[pro.slug];
    return {
      slug: pro.slug,
      nom: pro.nom,
      role: pro.metier,
      lieu: pro.ville,
      bio: complement?.bio ?? pro.description,
      initiales: pro.initiales,
      image: complement?.image ?? pro.image ?? "/images/culture.jpg",
      verifie: pro.verifie,
      guideSlug: pro.slug,
      abonnes: complement?.abonnes ?? 420,
      abonnements: complement?.abonnements ?? 92,
    };
  }),
];

export function profilSocial(slug: string) {
  return profilsSociaux.find((profil) => profil.slug === slug);
}

export function profilPourAuteur(auteur: string) {
  return profilsSociaux.find((profil) => profil.nom === auteur);
}
