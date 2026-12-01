export type CreditPhoto = {
  fichier: string;
  titre: string;
  auteur: string;
  licence: string;
  licenceUrl?: string;
};

// Photos importées de Wikimedia Commons, recadrées et compressées pour le site.
export const creditsPhotos: CreditPhoto[] = [
  {
    fichier: "hero.jpg",
    titre: "Fleuve casamance.jpg",
    auteur: "Armadyou",
    licence: "Domaine public",
  },
  {
    fichier: "plage.jpg",
    titre: "PlageCapSkirringKafountine.jpg",
    auteur: "XDurang",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    fichier: "carabane.jpg",
    titre: "Carabane-Beach.JPG",
    auteur: "Ji-Elle",
    licence: "Domaine public",
  },
  {
    fichier: "bolong.jpg",
    titre: "Elinkine7.JPG",
    auteur: "Ji-Elle",
    licence: "Domaine public",
  },
  {
    fichier: "elinkine.jpg",
    titre: "Elinkine4.JPG",
    auteur: "Ji-Elle",
    licence: "Domaine public",
  },
  {
    fichier: "kafountine.jpg",
    titre: "KafountineMarket.jpg",
    auteur: "Fiskhandlarn",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
  },
  {
    fichier: "village.jpg",
    titre: "La tribu Diola.jpg",
    auteur: "MaxSterno",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    fichier: "culture.jpg",
    titre: "Djembé Forla 01.jpg",
    auteur: "AConde11",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    fichier: "mlomp.jpg",
    titre: "Mlomp-MaisonEtages2.JPG",
    auteur: "Ji-Elle",
    licence: "Domaine public",
  },
  {
    fichier: "impluvium.jpg",
    titre: "Enampor-Impluvium1.JPG",
    auteur: "Ji-Elle",
    licence: "Domaine public",
  },
  {
    fichier: "hero-casamance.jpg",
    titre: "ZiguinchorCasamance.JPG",
    auteur: "KaBa",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    fichier: "sedhiou.jpg",
    titre: "Sedhiou Waterfront.jpg",
    auteur: "Catjacket",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    fichier: "kolda.jpg",
    titre: "Kolda 8286.jpg",
    auteur: "GuillaumeG",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    fichier: "mangrove.jpg",
    titre: "Carabane-Mangrove.JPG",
    auteur: "Ji-Elle",
    licence: "Domaine public",
  },
  {
    fichier: "ecolodge.jpg",
    titre: "Maison en banco et cloture en bois.jpg",
    auteur: "Fatou kine doucoure",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    fichier: "artisanat.jpg",
    titre: "Vanniere au travail.jpg",
    auteur: "Tafsir207",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    fichier: "panier.jpg",
    titre: "Prod vann 3.jpg",
    auteur: "Tafsir207",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    fichier: "masque.jpg",
    titre: "Masque ejumba Diola-Musée d'Angoulême (1).jpg",
    auteur: "Ji-Elle",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    fichier: "bogolan.jpg",
    titre: "Bogolan cloth in market of Endé, Mali.JPG",
    auteur: "Taguelmoust",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  {
    fichier: "djembe.jpg",
    titre: "Djembé (9).jpg",
    auteur: "Afridjembe.ci",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    fichier: "roi-oussouye.jpg",
    titre: "Roi d'Oussouye.jpg",
    auteur: "Olivier Epron",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0/",
  },
];

export function pageCommons(titre: string) {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(titre)}`;
}
