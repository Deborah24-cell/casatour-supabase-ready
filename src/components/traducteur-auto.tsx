"use client";

import { useEffect } from "react";
import { useLangue } from "@/lib/i18n";

/**
 * Traduit tout ce que les dictionnaires manuels ne couvrent pas encore :
 * descriptions, fiches, pages éditoriales, tableaux de bord, formulaires…
 *
 * La page est rendue en français par le serveur ; cette couche remplace ensuite
 * les textes visibles par leur traduction (en / wo / es). Un changement de
 * langue recharge la page pour repartir d'une base française propre.
 */

const ATTRIBUTS = ["placeholder", "aria-label", "title", "alt"] as const;
const BALISES_IGNOREES = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEMPLATE",
  "CODE",
  "PRE",
  "TEXTAREA",
  "SVG",
  "PATH",
]);

const cachesParLangue = new Map<string, Map<string, string>>();
const enVol = new Set<string>();
const echecs = new Map<string, number>();
const noeudsTraduits = new WeakSet<Text>();
const attributsTraduits = new WeakMap<Element, Set<string>>();
const DELAI_AVANT_NOUVELLE_TENTATIVE = 60_000;

function chargerCache(langue: string) {
  const existant = cachesParLangue.get(langue);
  if (existant) return existant;

  const cache = new Map<string, string>();
  try {
    const brut = window.sessionStorage.getItem(`casatour-traductions-v2-${langue}`);
    if (brut) {
      const donnees = JSON.parse(brut) as Record<string, string>;
      for (const [cle, valeur] of Object.entries(donnees)) cache.set(cle, valeur);
    }
  } catch {
    // sessionStorage indisponible : on continue avec le cache mémoire.
  }
  cachesParLangue.set(langue, cache);
  return cache;
}

let sauvegarde: number | undefined;

function sauvegarderCache(langue: string, cache: Map<string, string>) {
  window.clearTimeout(sauvegarde);
  sauvegarde = window.setTimeout(() => {
    try {
      window.sessionStorage.setItem(
        `casatour-traductions-v2-${langue}`,
        JSON.stringify(Object.fromEntries(cache)),
      );
    } catch {
      // Quota dépassé : le cache mémoire reste suffisant pour la session.
    }
  }, 400);
}

function estTechnique(texte: string) {
  return (
    texte.length < 2 ||
    !/[a-zA-ZÀ-ÖØ-öø-ÿ]/.test(texte) ||
    /^[\w.+-]+@[\w.-]+\.\w+$/.test(texte) ||
    /^https?:\/\//i.test(texte) ||
    /^\+?[\d\s().-]{7,}$/.test(texte) ||
    /^[\d\s.,%€$/:+-]+FCFA$/i.test(texte)
  );
}

function ignore(element: Element | null) {
  return Boolean(
    element?.closest('[data-no-translate], [translate="no"]') ||
      (element && BALISES_IGNOREES.has(element.tagName)),
  );
}

function collecter(racine: Node, textes: Set<string>) {
  if (!racine.isConnected) return;

  const walker = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  let noeud: Node | null = walker.nextNode();
  while (noeud) {
    const cle = noeud.nodeValue?.trim();
    if (
      cle &&
      !(noeud instanceof Text && noeudsTraduits.has(noeud)) &&
      cle.length > 1 &&
      !estTechnique(cle) &&
      !ignore(noeud.parentElement)
    ) {
      textes.add(cle);
    }
    noeud = walker.nextNode();
  }

  if (racine.nodeType === Node.ELEMENT_NODE || racine.nodeType === Node.DOCUMENT_NODE) {
    const elements = (racine as Element | Document).querySelectorAll(
      "[placeholder], [aria-label], [title], [alt]",
    );
    elements.forEach((element) => {
      if (ignore(element)) return;
      for (const attribut of ATTRIBUTS) {
        const valeur = element.getAttribute(attribut)?.trim();
        const dejaTraduit = attributsTraduits.get(element)?.has(attribut);
        if (valeur && !dejaTraduit && valeur.length > 1 && !estTechnique(valeur)) textes.add(valeur);
      }
    });
  }
}

const filesParLangue = new Map<string, Promise<void>>();

function demander(langue: string, textes: string[], cache: Map<string, string>) {
  const precedente = filesParLangue.get(langue) ?? Promise.resolve();
  const suite = precedente.then(() => executerDemande(langue, textes, cache)).catch(() => {});
  filesParLangue.set(langue, suite);
  return suite;
}

async function executerDemande(langue: string, textes: string[], cache: Map<string, string>) {
  const maintenant = Date.now();
  const manquants = textes.filter((texte) => {
    const cle = `${langue}\u0000${texte}`;
    const echec = echecs.get(cle);
    return (
      !cache.has(texte) &&
      !enVol.has(cle) &&
      (!echec || maintenant - echec > DELAI_AVANT_NOUVELLE_TENTATIVE)
    );
  });
  if (manquants.length === 0) return;
  manquants.forEach((texte) => enVol.add(`${langue}\u0000${texte}`));
  const marquerEchec = () => {
    const horodatage = Date.now();
    manquants.forEach((texte) => echecs.set(`${langue}\u0000${texte}`, horodatage));
  };

  try {
    const reponse = await fetch("/api/traduire", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ langue, textes: manquants.slice(0, 160) }),
    });
    if (!reponse.ok) {
      marquerEchec();
      return;
    }
    const donnees = (await reponse.json()) as { traductions?: Record<string, string> };
    if (!donnees.traductions) {
      marquerEchec();
      return;
    }
    for (const [cle, valeur] of Object.entries(donnees.traductions)) {
      // Une traduction anormalement courte signale une réponse tronquée :
      // mieux vaut laisser le texte français que d'afficher un fragment.
      const plausible = !valeur || cle.length < 15 || valeur.length >= cle.length * 0.35;
      if (valeur && valeur !== cle && plausible) cache.set(cle, valeur);
    }
    sauvegarderCache(langue, cache);
  } catch {
    // Réseau indisponible : les textes restent en français pour cette visite.
    marquerEchec();
  } finally {
    manquants.forEach((texte) => enVol.delete(`${langue}\u0000${texte}`));
  }
}

function appliquer(racine: Node, cache: Map<string, string>) {
  if (!racine.isConnected) return;

  const walker = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  let noeud: Node | null = walker.nextNode();
  while (noeud) {
    const brut = noeud.nodeValue ?? "";
    if (brut.trim().length > 1 && !ignore(noeud.parentElement)) {
      const debut = brut.match(/^\s*/)?.[0] ?? "";
      const fin = brut.match(/\s*$/)?.[0] ?? "";
      const cle = brut.trim();
      const traduction = cache.get(cle);
      if (traduction && traduction !== cle) {
        noeud.nodeValue = `${debut}${traduction}${fin}`;
        if (noeud instanceof Text) noeudsTraduits.add(noeud);
      }
    }
    noeud = walker.nextNode();
  }

  if (racine.nodeType === Node.ELEMENT_NODE || racine.nodeType === Node.DOCUMENT_NODE) {
    const elements = (racine as Element | Document).querySelectorAll(
      "[placeholder], [aria-label], [title], [alt]",
    );
    elements.forEach((element) => {
      if (ignore(element)) return;
      for (const attribut of ATTRIBUTS) {
        const valeur = element.getAttribute(attribut)?.trim();
        if (!valeur) continue;
        const traduction = cache.get(valeur);
        if (traduction && traduction !== valeur) {
          element.setAttribute(attribut, traduction);
          const dejaTraduits = attributsTraduits.get(element) ?? new Set<string>();
          dejaTraduits.add(attribut);
          attributsTraduits.set(element, dejaTraduits);
        }
      }
    });
  }
}

async function traduirePage(langue: string) {
  if (langue === "fr") return;

  const cache = chargerCache(langue);
  const textes = new Set<string>();
  collecter(document.body, textes);

  const titre = document.title.trim();
  if (titre && !estTechnique(titre)) textes.add(titre);

  const description = document.querySelector('meta[name="description"]');
  const contenuDescription = description?.getAttribute("content")?.trim();
  if (contenuDescription && !estTechnique(contenuDescription)) textes.add(contenuDescription);

  await demander(langue, [...textes], cache);

  // Le titre et la description sont traduits isolément : mélangés à un long
  // lot, ils peuvent être recoupés au mauvais endroit par le service.
  const metas = [titre, contenuDescription].filter((valeur): valeur is string => Boolean(valeur));
  if (metas.length) await demander(langue, metas, cache);

  appliquer(document.body, cache);

  if (titre) {
    const traduction = cache.get(titre);
    if (traduction && traduction !== titre) document.title = traduction;
  }
  if (contenuDescription) {
    const traduction = cache.get(contenuDescription);
    if (traduction && traduction !== contenuDescription) {
      description?.setAttribute("content", traduction);
    }
  }
}

export function TraducteurAuto() {
  const { langue } = useLangue();

  useEffect(() => {
    if (langue === "fr") return;

    let annule = false;
    let minuteur: number | undefined;
    let occupation = false;
    let aRefaire = false;

    const lancer = async () => {
      if (annule || occupation) {
        aRefaire = true;
        return;
      }
      occupation = true;
      try {
        await traduirePage(langue);
      } finally {
        occupation = false;
        if (aRefaire && !annule) {
          aRefaire = false;
          planifier();
        }
      }
    };

    const planifier = () => {
      window.clearTimeout(minuteur);
      minuteur = window.setTimeout(() => void lancer(), 260);
    };

    const observateur = new MutationObserver(() => planifier());
    observateur.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRIBUTS],
    });

    planifier();

    return () => {
      annule = true;
      window.clearTimeout(minuteur);
      observateur.disconnect();
    };
  }, [langue]);

  return null;
}
