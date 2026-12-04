"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Langue = "fr" | "en" | "wo" | "es";

export const langues: { code: Langue; nom: string; court: string }[] = [
  { code: "fr", nom: "Français", court: "FR" },
  { code: "en", nom: "English", court: "EN" },
  { code: "wo", nom: "Wolof", court: "WO" },
  { code: "es", nom: "Español", court: "ES" },
];

type Dictionnaire = Record<string, string>;

const en: Dictionnaire = {
  // Navigation
  Destinations: "Destinations",
  "Guides & séjours": "Guides & stays",
  Boutique: "Shop",
  Communauté: "Community",
  Carte: "Map",
  Vidéos: "Videos",
  "Se connecter": "Sign in",
  "Devenir pro": "Become a pro",
  "Assistant touristique": "Travel assistant",
  "Tableau de bord pro": "Pro dashboard",
  "Navigation principale": "Main navigation",
  "Navigation mobile": "Mobile navigation",
  "Ouvrir le menu": "Open menu",
  "Fermer le menu": "Close menu",
  "Changer de langue": "Change language",
  Langue: "Language",

  // Footer
  Explorer: "Explore",
  Professionnels: "Professionals",
  "Guides & hébergements": "Guides & stays",
  "Activités & circuits": "Activities & tours",
  "Carte interactive": "Interactive map",
  Vidéothèque: "Video library",
  "Devenir guide": "Become a guide",
  "Héberger des voyageurs": "Host travellers",
  "Vendre son artisanat": "Sell your crafts",
  "Espace professionnel": "Professional area",
  "Centre d'aide": "Help centre",
  "Informations légales": "Legal information",
  Administration: "Administration",
  "Crédits photos": "Photo credits",
  "Découvrir, partager et valoriser la Casamance. Une plateforme pensée avec les guides, les établissements et les artisans du territoire.":
    "Discover, share and promote Casamance. A platform designed with local guides, accommodations and craftspeople.",
  "Casamance, Sénégal · Version de démonstration": "Casamance, Senegal · Demo version",
  "Tous droits réservés.": "All rights reserved.",
  "Langues :": "Languages:",

  // Accueil
  "Casamance · Sénégal": "Casamance · Senegal",
  "La Casamance se découvre": "Casamance, seen",
  autrement: "differently",
  "Destinations, guides, hébergements et artisanat réunis sur une seule plateforme. Préparez votre séjour, réservez auprès des professionnels du territoire et partagez vos expériences.":
    "Destinations, guides, accommodations and crafts on a single platform. Plan your trip, book with local professionals and share your experiences.",
  "Explorer les destinations": "Explore destinations",
  "Trouver un guide": "Find a guide",
  "Professionnels vérifiés": "Verified professionals",
  "Paiement après acceptation": "Pay after approval",
  "Artisanat local": "Local crafts",
  "destinations documentées": "documented destinations",
  "professionnels vérifiés": "verified professionals",
  "expériences partagées": "shared experiences",
  "langues disponibles": "languages available",
  "Explorer par envie": "Explore by mood",
  "Quel voyage vous ressemble ?": "Which trip feels like you?",
  "Cinq façons d'entrer en Casamance, du sable de Cap Skirring aux cases à impluvium de Mlomp.":
    "Five ways into Casamance, from the sands of Cap Skirring to Mlomp's impluvium houses.",
  "Destinations phares": "Highlights",
  "Les incontournables, sans les raccourcis": "The essentials, without shortcuts",
  "Des fiches nourries par les habitants et les guides locaux : accès, saison, durées, temps forts.":
    "Guides written with locals and local guides: access, season, duration, highlights.",
  "Toutes les destinations": "All destinations",
  "Vivre la Casamance": "Live Casamance",
  "Trois façons de prendre le temps": "Three ways to slow down",
  "La région ne se visite pas au pas de course. Voici comment les habitants invitent à la découvrir.":
    "This region is not meant to be rushed. Here is how locals invite you to discover it.",
  "Voir les activités": "See activities",
  Réserver: "Book",
  "Des professionnels du territoire": "Professionals from the region",
  "Chaque statut professionnel est vérifié par KasaConnect. Les langues, les tarifs et les conditions sont affichés avant la demande.":
    "Every professional status is verified by KasaConnect. Languages, rates and conditions are shown before you enquire.",
  "Tous les professionnels": "All professionals",
  "La communauté": "The community",
  "Un fil commun, des voix locales": "One shared feed, local voices",
  "Récits de voyage, adresses, offres de saison, coulisses d'atelier : le fil rassemble voyageurs et professionnels, avec deux lectures — intelligente ou chronologique.":
    "Travel stories, addresses, seasonal offers and workshop glimpses: one feed for travellers and professionals, with two views — smart or chronological.",
  "6 réactions": "6 reactions",
  "Cercle restreint": "Private circle",
  "Carnets de voyage": "Travel journals",
  "Albums souvenirs": "Memory albums",
  "Rejoindre le fil": "Join the feed",
  commentaires: "comments",
  "Voir tout le fil et réagir aux publications →": "See the whole feed and react to posts →",
  "Boutique artisanale": "Craft shop",
  "Des objets qui ont une main, un nom, un village": "Objects with a hand, a name, a village",
  "Vannerie, sculpture, textile et instruments : les artisans fixent leurs prix et organisent la livraison.":
    "Basketry, sculpture, textiles and instruments: craftspeople set their prices and arrange delivery.",
  "Toute la boutique": "The whole shop",
  Cartographie: "Mapping",
  "Une carte pour situer chaque rencontre": "A map for every encounter",
  "Destinations, hébergements, guides et artisans : repérez-les sur une carte interactive, puis ouvrez la fiche.":
    "Destinations, accommodations, guides and craftspeople: find them on an interactive map, then open their page.",
  "Ouvrir la carte": "Open the map",
  "Une question avant de partir ?": "A question before you go?",
  "L'assistant s'appuie sur les contenus publiés : destinations, offres, conditions de réservation. Il ne crée ni prix ni disponibilité.":
    "The assistant relies on published content: destinations, offers, booking conditions. It never invents prices or availability.",
  "Que voir à Carabane en deux jours ?": "What can I see in Carabane in two days?",
  "Deux jours suffisent pour l'île : traversée depuis Elinkine, rizières et comptoir colonial.":
    "Two days are enough for the island: crossing from Elinkine, rice fields and the old trading post.",
  "Poser une question": "Ask a question",
  "Guides · hébergements · artisans": "Guides · stays · craftspeople",
  "Faites-vous trouver par les voyageurs qui cherchent vraiment la Casamance.":
    "Be found by travellers who are really looking for Casamance.",
  "Un profil professionnel vérifié, des demandes qualifiées, un tableau de bord pour vos réservations, vos produits et vos revenus.":
    "A verified professional profile, qualified enquiries and a dashboard for your bookings, products and revenue.",
  "Demander un statut pro": "Apply for pro status",
  "Voir le tableau de bord": "View the dashboard",
  "Ils ont voyagé avec KasaConnect": "They travelled with KasaConnect",
  "Des séjours préparés, des rencontres tenues": "Planned stays, kept encounters",

  // Catégories et fiches
  "Plages & lagunes": "Beaches & lagoons",
  "Nature & bolongs": "Nature & bolongs",
  "Culture & villages": "Culture & villages",
  Patrimoine: "Heritage",
  "Saveurs & artisanat": "Flavours & crafts",
  Découvrir: "Discover",
  "À partir de": "From",
  "Toutes": "All",

  // Destinations
  "Où aller, quand partir, comment y aller": "Where to go, when to travel, how to get there",
  "Dix destinations documentées avec les habitants et les guides du territoire : plages, bolongs, villages, patrimoine et saveurs.":
    "Ten destinations documented with locals and regional guides: beaches, bolongs, villages, heritage and flavours.",
  "destinations trouvées": "destinations found",
  "Une destination, un guide, une envie…": "A destination, a guide, an idea…",
  Rechercher: "Search",
  Accueil: "Home",
  "Catalogue touristique": "Tourist catalogue",
  "destination trouvée": "destination found",
  pour: "for",
  "Tarifs indicatifs · disponibilités confirmées par les professionnels":
    "Indicative prices · availability confirmed by professionals",
  "Aucune destination ne correspond": "No destination matches",
  "Essayez un autre mot-clé ou retirez le filtre de catégorie. La recherche couvrira aussi les guides, hébergements, activités et produits dans la version connectée.":
    "Try another keyword or remove the category filter. The connected version will also search guides, accommodations, activities and products.",
  "Réinitialiser la recherche": "Reset search",
  "Vous vivez ici ?": "Do you live here?",
  "Ajoutez votre lieu, votre activité ou votre établissement": "Add your place, activity or accommodation",
  "Les fiches sont proposées par les professionnels, vérifiées par KasaConnect et enrichies avec les habitants. Un statut professionnel donne accès au tableau de bord.":
    "Listings are submitted by professionals, verified by KasaConnect and enriched with locals. A professional status gives access to the dashboard.",
  "Proposer une fiche": "Submit a listing",

  // Carte
  "Sur la carte": "On the map",
  "Durée conseillée": "Suggested duration",
  "Y aller": "Getting there",
  "Voir la fiche": "View the page",
  "Carte interactive · positions réelles · cliquez sur un point":
    "Interactive map · real positions · click a point",
  "Zoom avant": "Zoom in",
  "Zoom arrière": "Zoom out",

  // Assistant
  "Une question, un séjour à préparer": "A question, a trip to plan",
  "L'assistant KasaConnect": "The KasaConnect assistant",
  "Assistant KasaConnect": "KasaConnect assistant",
  "Posez votre question…": "Ask your question…",
  "Votre question": "Your question",
  "Envoyer": "Send",
  "En ligne": "Online",
  "Assistant IA": "AI assistant",
  Assistant: "Assistant",
  Fermer: "Close",
  "Comment réserver un guide ?": "How do I book a guide?",
  "Quelle est la meilleure saison ?": "When is the best season?",
  "Où acheter de la vannerie ?": "Where can I buy basketry?",
  "catégories de lieux": "categories of places",
  "La géolocalisation reste facultative et aucun suivi n'est effectué sans autorisation.":
    "Location sharing stays optional and nothing is tracked without permission.",
  "Réponses générées par intelligence artificielle": "Answers generated by artificial intelligence",
  "Bonjour ! Je suis l'assistant KasaConnect. Je peux vous aider à préparer un séjour en Casamance : destinations, guides, hébergements, artisanat, réservation. Que cherchez-vous ?":
    "Hello! I am the KasaConnect assistant. I can help you plan a trip to Casamance: destinations, guides, accommodations, crafts and booking. What are you looking for?",
};

const wo: Dictionnaire = {
  Destinations: "Barab yi",
  "Guides & séjours": "Jàngalekat yi ak wàll yi",
  Boutique: "Këru jaay",
  Communauté: "Mbooloo",
  Carte: "Kart",
  Vidéos: "Videyo yi",
  "Se connecter": "Duggu",
  "Devenir pro": "Nekkal pro",
  "Assistant touristique": "Jàppale bu turis",
  "Tableau de bord pro": "Tablo bu pro",
  "Navigation principale": "Nawleesi bu mag",
  "Navigation mobile": "Nawleesi bu telefon",
  "Ouvrir le menu": "Ubbi menu bi",
  "Fermer le menu": "Tëj menu bi",
  "Changer de langue": "Soppi làkk",
  Langue: "Làkk",
  Explorer: "Xool",
  Professionnels: "Pro yi",
  "Guides & hébergements": "Jàngalekat yi ak ndakaaru",
  "Activités & circuits": "Liggéey yi ak yoon yi",
  "Carte interactive": "Kart bu laaj",
  Vidéothèque: "Këru videyo",
  "Devenir guide": "Nekkal jàngalekat",
  "Héberger des voyageurs": "Jàppal ndaw yi",
  "Vendre son artisanat": "Jaay sa liggéey",
  "Espace professionnel": "Barab bu pro",
  "Centre d'aide": "Këru jàppale",
  "Informations légales": "Xibaar yu sariya",
  Administration: "Nawleesi",
  "Crédits photos": "Mbind yi ci nataal yi",
  "Découvrir, partager et valoriser la Casamance. Une plateforme pensée avec les guides, les établissements et les artisans du territoire.":
    "Xam, bokk ak jàppal Casamance. Ab platform bu ñu xalaat ak jàngalekat yi, ndakaaru yi ak liggéeykat yi.",
  "Casamance, Sénégal · Version de démonstration": "Casamance, Senegaal · Werso bu demo",
  "Tous droits réservés.": "Sañ-sañ yépp ñu koy samp.",
  "Langues :": "Làkk yi:",
  "Casamance · Sénégal": "Casamance · Senegaal",
  "La Casamance se découvre": "Casamance",
  autrement: "ci yoon wu wàll",
  "Destinations, guides, hébergements et artisanat réunis sur une seule plateforme. Préparez votre séjour, réservez auprès des professionnels du territoire et partagez vos expériences.":
    "Barab yi, jàngalekat yi, ndakaaru yi ak liggéey yi ñu bokk ci ab platform. Waajal sa wàll, jël ci pro yi ak bokk sa xalaat.",
  "Explorer les destinations": "Xool barab yi",
  "Trouver un guide": "Wut jàngalekat",
  "Professionnels vérifiés": "Pro yu ñu seet",
  "Paiement après acceptation": "Fey ginnaaw nangu",
  "Artisanat local": "Liggéeyu lëkk",
  "destinations documentées": "barab yu ñu bind",
  "professionnels vérifiés": "pro yu ñu seet",
  "expériences partagées": "xalaat yu ñu bokk",
  "langues disponibles": "làkk yu am",
  "Explorer par envie": "Xool ci li la bëgg",
  "Quel voyage vous ressemble ?": "Ban wàll la la jàpp?",
  "Cinq façons d'entrer en Casamance, du sable de Cap Skirring aux cases à impluvium de Mlomp.":
    "Juróom yoon yu ñu man a ñëw Casamance, dale ci suufu Cap Skirring ba case yi Mlomp.",
  "Destinations phares": "Barab yu siw",
  "Les incontournables, sans les raccourcis": "Li ñu war a xool, mana la fees",
  "Des fiches nourries par les habitants et les guides locaux : accès, saison, durées, temps forts.":
    "Fich yi ñu bind ak mbokk yi ak jàngalekat yi: yoon, jamono, diiru, li ñu war a xool.",
  "Toutes les destinations": "Barab yépp",
  "Vivre la Casamance": "Dekk ci Casamance",
  "Trois façons de prendre le temps": "Ñetti yoon yu ñu man a samp jamono",
  "La région ne se visite pas au pas de course. Voici comment les habitants invitent à la découvrir.":
    "Diiwaan bi ñu koy xool bu gaaw. Nii la mbokk yi di laaj nga xool ko.",
  "Voir les activités": "Xool liggéey yi",
  Réserver: "Fey",
  "Des professionnels du territoire": "Pro yi ci diiwaan bi",
  "Chaque statut professionnel est vérifié par KasaConnect. Les langues, les tarifs et les conditions sont affichés avant la demande.":
    "KasaConnect di seet bépp statut bu pro. Làkk yi, tarif yi ak sariya yi ñu koy wone balaa laaj.",
  "Tous les professionnels": "Pro yépp",
  "La communauté": "Mbooloo mi",
  "Un fil commun, des voix locales": "Ab fil, baat yu lëkk",
  "Récits de voyage, adresses, offres de saison, coulisses d'atelier : le fil rassemble voyageurs et professionnels, avec deux lectures — intelligente ou chronologique.":
    "Léebu wàll, adres, offers yu jamono, ci ginnaaw atelier: fil gi bokk ndaw yi ak pro yi, ñaari xool — xam-xam walla ci jamono.",
  "6 réactions": "6 reactions",
  "Cercle restreint": "Mbooloo bu ndaw",
  "Carnets de voyage": "Kayitu wàll",
  "Albums souvenirs": "Albom yu fàtté",
  "Rejoindre le fil": "Bokk ci fil gi",
  commentaires: "commentaires",
  "Voir tout le fil et réagir aux publications →": "Xool fil gi lépp ak reacted ci publications yi →",
  "Boutique artisanale": "Këru liggéey",
  "Des objets qui ont une main, un nom, un village": "Yëf yu am loxo, tur, dëkk",
  "Vannerie, sculpture, textile et instruments : les artisans fixent leurs prix et organisent la livraison.":
    "Vannerie, sculpture, textile ak instrument: liggéeykat yi di taxawal tarif yi ak yónnee.",
  "Toute la boutique": "Këru jaay bi lépp",
  Cartographie: "Kart",
  "Une carte pour situer chaque rencontre": "Ab kart ngir xam fi bépp bokk",
  "Destinations, hébergements, guides et artisans : repérez-les sur une carte interactive, puis ouvrez la fiche.":
    "Barab yi, ndakaaru yi, jàngalekat yi ak liggéeykat yi: xool leen ci ab kart, ginnaaw ubbi fiche bi.",
  "Ouvrir la carte": "Ubbi kart bi",
  "Une question avant de partir ?": "Am laaj balaa nga dem?",
  "L'assistant s'appuie sur les contenus publiés : destinations, offres, conditions de réservation. Il ne crée ni prix ni disponibilité.":
    "Jàppale bi di dox ci li ñu bind: barab yi, offers yi, sariya yu jël. Du bor tarif walla disponibilité.",
  "Que voir à Carabane en deux jours ?": "Lan la ñu man a xool Carabane ci ñaari fan?",
  "Deux jours suffisent pour l'île : traversée depuis Elinkine, rizières et comptoir colonial.":
    "Ñaari fan doy na ci Dun bi: jàll ci Elinkine, tool yi ak comptoir colonial.",
  "Poser une question": "Laaj laaj",
  "Guides · hébergements · artisans": "Jàngalekat · ndakaaru · liggéeykat",
  "Faites-vous trouver par les voyageurs qui cherchent vraiment la Casamance.":
    "Jàppal ndaw yi di wut Casamance dëgg.",
  "Un profil professionnel vérifié, des demandes qualifiées, un tableau de bord pour vos réservations, vos produits et vos revenus.":
    "Ab profil bu pro bu ñu seet, laaj yu baax, ab tablo ngir sa jël, sa produit ak sa revenue.",
  "Demander un statut pro": "Laaj statut bu pro",
  "Voir le tableau de bord": "Xool tablo bi",
  "Ils ont voyagé avec KasaConnect": "Ñu dem ak KasaConnect",
  "Des séjours préparés, des rencontres tenues": "Wàll yu ñu waajal, bokk yu ñu tem",
  "Plages & lagunes": "Bës yi ak lagun yi",
  "Nature & bolongs": "Nàttur ak bolong yi",
  "Culture & villages": "Aada ak dëkk yi",
  Patrimoine: "Heritage",
  "Saveurs & artisanat": "Neex ak liggéey",
  Découvrir: "Xool",
  "À partir de": "Dale ci",
  Toutes: "Yépp",
  "Où aller, quand partir, comment y aller": "Fan nga dem, kañ nga dem, naka nga dem",
  "Dix destinations documentées avec les habitants et les guides du territoire : plages, bolongs, villages, patrimoine et saveurs.":
    "Fukk barab yu ñu bind ak mbokk yi ak jàngalekat yi: bës, bolong, dëkk, heritage ak neex.",
  "destinations trouvées": "barab yu ñu gis",
  "Une destination, un guide, une envie…": "Ab barab, ab jàngalekat, ab bëgg…",
  Rechercher: "Wut",
  Accueil: "Kër gi",
  "Catalogue touristique": "Katalog bu turis",
  "destination trouvée": "barab bu ñu gis",
  pour: "ngir",
  "Tarifs indicatifs · disponibilités confirmées par les professionnels":
    "Tarif yu wone · disponibilité yi pro yi di dëggal",
  "Aucune destination ne correspond": "Amul barab bu mat",
  "Essayez un autre mot-clé ou retirez le filtre de catégorie. La recherche couvrira aussi les guides, hébergements, activités et produits dans la version connectée.":
    "Jéemaat beneen baat walla dindi filtre bi. Ci werso bu connecté, wut bi dina ëmb jàngalekat, ndakaaru, liggéey ak produit yi.",
  "Réinitialiser la recherche": "Dindi wut bi",
  "Vous vivez ici ?": "Dëkk nga fii?",
  "Ajoutez votre lieu, votre activité ou votre établissement": "Yokk sa barab, sa liggéey walla sa ndakaaru",
  "Les fiches sont proposées par les professionnels, vérifiées par KasaConnect et enrichies avec les habitants. Un statut professionnel donne accès au tableau de bord.":
    "Fiche yi pro yi di jox, KasaConnect di seet leen te mbokk yi di yokk leen. Statut bu pro di ubbi tablo bi.",
  "Proposer une fiche": "Jox ab fiche",
  "Sur la carte": "Ci kart bi",
  "Durée conseillée": "Diiru",
  "Y aller": "Naka nga dem",
  "Voir la fiche": "Xool fiche bi",
  "Carte interactive · positions réelles · cliquez sur un point":
    "Kart bu laaj · fi mu nekk · bësal ci ab point",
  "Zoom avant": "Zoom ci biir",
  "Zoom arrière": "Zoom ci biti",
  "Une question, un séjour à préparer": "Ab laaj, ab wàll ngir waajal",
  "L'assistant KasaConnect": "Jàppale bu KasaConnect",
  "Assistant KasaConnect": "Jàppale bu KasaConnect",
  "Posez votre question…": "Laaj sa laaj…",
  "Votre question": "Sa laaj",
  Envoyer: "Yónnee",
  "En ligne": "Ci ligne",
  "Assistant IA": "Jàppale IA",
  Assistant: "Jàppale",
  Fermer: "Tëj",
  "Comment réserver un guide ?": "Naka la ñu di jël jàngalekat?",
  "Quelle est la meilleure saison ?": "Ban jamono la gën?",
  "Où acheter de la vannerie ?": "Fan la ñu di jaay vannerie?",
  "catégories de lieux": "wàll yu barab yi",
  "La géolocalisation reste facultative et aucun suivi n'est effectué sans autorisation.":
    "Géolocalisation dafa bokk ci sa tànneb te amul suivi bu ñu def bu amul sa nangu.",
  "Réponses générées par intelligence artificielle": "Tontu yu IA",
  "Bonjour ! Je suis l'assistant KasaConnect. Je peux vous aider à préparer un séjour en Casamance : destinations, guides, hébergements, artisanat, réservation. Que cherchez-vous ?":
    "Salaamaalekum! Maa ngi jàppale KasaConnect. Man naa la jàppale waajal sa wàll ci Casamance: barab, jàngalekat, ndakaaru, liggéey, jël. Lan nga bëgg?",
};

const es: Dictionnaire = {
  Destinations: "Destinos",
  "Guides & séjours": "Guías y estancias",
  Boutique: "Tienda",
  Communauté: "Comunidad",
  Carte: "Mapa",
  Vidéos: "Vídeos",
  "Se connecter": "Iniciar sesión",
  "Devenir pro": "Hazte pro",
  "Assistant touristique": "Asistente turístico",
  "Tableau de bord pro": "Panel profesional",
  "Navigation principale": "Navegación principal",
  "Navigation mobile": "Navegación móvil",
  "Ouvrir le menu": "Abrir el menú",
  "Fermer le menu": "Cerrar el menú",
  "Changer de langue": "Cambiar de idioma",
  Langue: "Idioma",
  Explorer: "Explorar",
  Professionnels: "Profesionales",
  "Guides & hébergements": "Guías y alojamientos",
  "Activités & circuits": "Actividades y circuitos",
  "Carte interactive": "Mapa interactivo",
  Vidéothèque: "Videoteca",
  "Devenir guide": "Ser guía",
  "Héberger des voyageurs": "Alojar viajeros",
  "Vendre son artisanat": "Vender tu artesanía",
  "Espace professionnel": "Área profesional",
  "Centre d'aide": "Centro de ayuda",
  "Informations légales": "Información legal",
  Administration: "Administración",
  "Crédits photos": "Créditos fotográficos",
  "Découvrir, partager et valoriser la Casamance. Une plateforme pensée avec les guides, les établissements et les artisans du territoire.":
    "Descubrir, compartir y valorizar Casamance. Una plataforma pensada con guías, alojamientos y artesanos locales.",
  "Casamance, Sénégal · Version de démonstration": "Casamance, Senegal · Versión de demostración",
  "Tous droits réservés.": "Todos los derechos reservados.",
  "Langues :": "Idiomas:",
  "Casamance · Sénégal": "Casamance · Senegal",
  "La Casamance se découvre": "Casamance se descubre",
  autrement: "de otra manera",
  "Destinations, guides, hébergements et artisanat réunis sur une seule plateforme. Préparez votre séjour, réservez auprès des professionnels du territoire et partagez vos expériences.":
    "Destinos, guías, alojamientos y artesanía en una sola plataforma. Prepara tu viaje, reserva con profesionales locales y comparte tus experiencias.",
  "Explorer les destinations": "Explorar destinos",
  "Trouver un guide": "Encontrar un guía",
  "Professionnels vérifiés": "Profesionales verificados",
  "Paiement après acceptation": "Pago tras aceptación",
  "Artisanat local": "Artesanía local",
  "destinations documentées": "destinos documentados",
  "professionnels vérifiés": "profesionales verificados",
  "expériences partagées": "experiencias compartidas",
  "langues disponibles": "idiomas disponibles",
  "Explorer par envie": "Explorar por deseo",
  "Quel voyage vous ressemble ?": "¿Qué viaje se parece a ti?",
  "Cinq façons d'entrer en Casamance, du sable de Cap Skirring aux cases à impluvium de Mlomp.":
    "Cinco maneras de entrar en Casamance, desde la arena de Cap Skirring hasta las casas de impluvium de Mlomp.",
  "Destinations phares": "Destinos destacados",
  "Les incontournables, sans les raccourcis": "Lo imprescindible, sin atajos",
  "Des fiches nourries par les habitants et les guides locaux : accès, saison, durées, temps forts.":
    "Fichas elaboradas con habitantes y guías locales: acceso, temporada, duración y lo mejor.",
  "Toutes les destinations": "Todos los destinos",
  "Vivre la Casamance": "Vivir Casamance",
  "Trois façons de prendre le temps": "Tres formas de tomarse tiempo",
  "La région ne se visite pas au pas de course. Voici comment les habitants invitent à la découvrir.":
    "La región no se recorre con prisa. Así invitan sus habitantes a descubrirla.",
  "Voir les activités": "Ver actividades",
  Réserver: "Reservar",
  "Des professionnels du territoire": "Profesionales del territorio",
  "Chaque statut professionnel est vérifié par KasaConnect. Les langues, les tarifs et les conditions sont affichés avant la demande.":
    "KasaConnect verifica cada perfil profesional. Idiomas, tarifas y condiciones se muestran antes de la solicitud.",
  "Tous les professionnels": "Todos los profesionales",
  "La communauté": "La comunidad",
  "Un fil commun, des voix locales": "Un hilo común, voces locales",
  "Récits de voyage, adresses, offres de saison, coulisses d'atelier : le fil rassemble voyageurs et professionnels, avec deux lectures — intelligente ou chronologique.":
    "Relatos de viaje, direcciones, ofertas de temporada y talleres: un hilo para viajeros y profesionales, con dos lecturas: inteligente o cronológica.",
  "6 réactions": "6 reacciones",
  "Cercle restreint": "Círculo privado",
  "Carnets de voyage": "Cuadernos de viaje",
  "Albums souvenirs": "Álbumes de recuerdos",
  "Rejoindre le fil": "Unirse al hilo",
  commentaires: "comentarios",
  "Voir tout le fil et réagir aux publications →": "Ver todo el hilo y reaccionar a las publicaciones →",
  "Boutique artisanale": "Tienda artesanal",
  "Des objets qui ont une main, un nom, un village": "Objetos con una mano, un nombre, un pueblo",
  "Vannerie, sculpture, textile et instruments : les artisans fixent leurs prix et organisent la livraison.":
    "Cestería, escultura, textil e instrumentos: los artesanos fijan sus precios y organizan la entrega.",
  "Toute la boutique": "Toda la tienda",
  Cartographie: "Cartografía",
  "Une carte pour situer chaque rencontre": "Un mapa para cada encuentro",
  "Destinations, hébergements, guides et artisans : repérez-les sur une carte interactive, puis ouvrez la fiche.":
    "Destinos, alojamientos, guías y artesanos: ubícalos en un mapa interactivo y abre su ficha.",
  "Ouvrir la carte": "Abrir el mapa",
  "Une question avant de partir ?": "¿Una pregunta antes de salir?",
  "L'assistant s'appuie sur les contenus publiés : destinations, offres, conditions de réservation. Il ne crée ni prix ni disponibilité.":
    "El asistente se basa en los contenidos publicados: destinos, ofertas y condiciones de reserva. No inventa precios ni disponibilidad.",
  "Que voir à Carabane en deux jours ?": "¿Qué ver en Carabane en dos días?",
 "Deux jours suffisent pour l'île : traversée depuis Elinkine, rizières et comptoir colonial.":
    "Dos días bastan para la isla: travesía desde Elinkine, arrozales y el antiguo puesto colonial.",
  "Poser une question": "Hacer una pregunta",
  "Guides · hébergements · artisans": "Guías · alojamientos · artesanos",
  "Faites-vous trouver par les voyageurs qui cherchent vraiment la Casamance.":
    "Haz que te encuentren los viajeros que buscan de verdad Casamance.",
  "Un profil professionnel vérifié, des demandes qualifiées, un tableau de bord pour vos réservations, vos produits et vos revenus.":
    "Un perfil profesional verificado, solicitudes cualificadas y un panel para tus reservas, productos e ingresos.",
  "Demander un statut pro": "Solicitar estado pro",
  "Voir le tableau de bord": "Ver el panel",
  "Ils ont voyagé avec KasaConnect": "Han viajado con KasaConnect",
  "Des séjours préparés, des rencontres tenues": "Estancias preparadas, encuentros cumplidos",
  "Plages & lagunes": "Playas y lagunas",
  "Nature & bolongs": "Naturaleza y bolongs",
  "Culture & villages": "Cultura y pueblos",
  Patrimoine: "Patrimonio",
  "Saveurs & artisanat": "Sabores y artesanía",
  Découvrir: "Descubrir",
  "À partir de": "Desde",
  Toutes: "Todas",
  "Où aller, quand partir, comment y aller": "Adónde ir, cuándo viajar, cómo llegar",
  "Dix destinations documentées avec les habitants et les guides du territoire : plages, bolongs, villages, patrimoine et saveurs.":
    "Diez destinos documentados con habitantes y guías locales: playas, bolongs, pueblos, patrimonio y sabores.",
  "destinations trouvées": "destinos encontrados",
  "Une destination, un guide, une envie…": "Un destino, un guía, un deseo…",
  Rechercher: "Buscar",
  Accueil: "Inicio",
  "Catalogue touristique": "Catálogo turístico",
  "destination trouvée": "destino encontrado",
  pour: "para",
  "Tarifs indicatifs · disponibilités confirmées par les professionnels":
    "Precios indicativos · disponibilidad confirmada por los profesionales",
  "Aucune destination ne correspond": "Ningún destino coincide",
  "Essayez un autre mot-clé ou retirez le filtre de catégorie. La recherche couvrira aussi les guides, hébergements, activités et produits dans la version connectée.":
    "Prueba otra palabra clave o quita el filtro de categoría. La versión conectada también buscará guías, alojamientos, actividades y productos.",
  "Réinitialiser la recherche": "Reiniciar la búsqueda",
  "Vous vivez ici ?": "¿Vives aquí?",
  "Ajoutez votre lieu, votre activité ou votre établissement": "Añade tu lugar, actividad o alojamiento",
  "Les fiches sont proposées par les professionnels, vérifiées par KasaConnect et enrichies avec les habitants. Un statut professionnel donne accès au tableau de bord.":
    "Las fichas las proponen los profesionales, las verifica KasaConnect y se enriquecen con los habitantes. Un estado profesional da acceso al panel.",
  "Proposer une fiche": "Proponer una ficha",
  "Sur la carte": "En el mapa",
  "Durée conseillée": "Duración recomendada",
  "Y aller": "Cómo llegar",
  "Voir la fiche": "Ver la ficha",
  "Carte interactive · positions réelles · cliquez sur un point":
    "Mapa interactivo · posiciones reales · haz clic en un punto",
  "Zoom avant": "Acercar",
  "Zoom arrière": "Alejar",
  "Une question, un séjour à préparer": "Una pregunta, un viaje que preparar",
  "L'assistant KasaConnect": "El asistente KasaConnect",
  "Assistant KasaConnect": "Asistente KasaConnect",
  "Posez votre question…": "Haz tu pregunta…",
  "Votre question": "Tu pregunta",
  Envoyer: "Enviar",
  "En ligne": "En línea",
  "Assistant IA": "Asistente IA",
  Assistant: "Asistente",
  Fermer: "Cerrar",
  "Comment réserver un guide ?": "¿Cómo reservo un guía?",
  "Quelle est la meilleure saison ?": "¿Cuál es la mejor temporada?",
  "Où acheter de la vannerie ?": "¿Dónde comprar cestería?",
  "catégories de lieux": "categorías de lugares",
  "La géolocalisation reste facultative et aucun suivi n'est effectué sans autorisation.":
    "La geolocalización sigue siendo opcional y no se realiza ningún seguimiento sin permiso.",
  "Réponses générées par intelligence artificielle": "Respuestas generadas por inteligencia artificial",
  "Bonjour ! Je suis l'assistant KasaConnect. Je peux vous aider à préparer un séjour en Casamance : destinations, guides, hébergements, artisanat, réservation. Que cherchez-vous ?":
    "¡Hola! Soy el asistente de KasaConnect. Puedo ayudarte a preparar un viaje a Casamance: destinos, guías, alojamientos, artesanía y reservas. ¿Qué buscas?",
};

const dictionnaires: Record<Langue, Dictionnaire> = { fr: {}, en, wo, es };

type Contexte = {
  langue: Langue;
  changerLangue: (langue: Langue) => void;
  t: (cle: string, remplacements?: Record<string, string | number>) => string;
};

const LangueContext = createContext<Contexte>({
  langue: "fr",
  changerLangue: () => {},
  t: (cle) => cle,
});

export function LangueProvider({ children }: { children: React.ReactNode }) {
  const [langue, setLangue] = useState<Langue>("fr");

  useEffect(() => {
    const stockee = window.localStorage.getItem("casatour-langue") as Langue | null;
    if (stockee && langues.some((l) => l.code === stockee)) setLangue(stockee);
  }, []);

  useEffect(() => {
    document.documentElement.lang = langue;
    window.localStorage.setItem("casatour-langue", langue);
  }, [langue]);

  const changerLangue = useCallback(
    (prochaine: Langue) => {
      if (prochaine === langue) return;
      try {
        window.localStorage.setItem("casatour-langue", prochaine);
      } catch {
        // Stockage indisponible : la langue reste active pour la visite.
      }
      setLangue(prochaine);
      // La page est rechargée pour repartir du contenu français rendu par le
      // serveur, puis le traducteur automatique applique la langue choisie.
      window.location.reload();
    },
    [langue],
  );

  const t = useCallback(
    (cle: string, remplacements?: Record<string, string | number>) => {
      let texte = dictionnaires[langue][cle] ?? cle;
      if (remplacements) {
        for (const [nom, valeur] of Object.entries(remplacements)) {
          texte = texte.replaceAll(`{${nom}}`, String(valeur));
        }
      }
      return texte;
    },
    [langue],
  );

  const valeur = useMemo(() => ({ langue, changerLangue, t }), [langue, changerLangue, t]);

  return <LangueContext.Provider value={valeur}>{children}</LangueContext.Provider>;
}

export function useLangue() {
  return useContext(LangueContext);
}
