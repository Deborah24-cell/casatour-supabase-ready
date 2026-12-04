import { NextResponse } from "next/server";

/**
 * Traduction à la demande du contenu de la page (fr -> en / wo / es).
 *
 * Les textes déjà traduits par les dictionnaires manuels ne repassent pas ici :
 * seules les chaînes encore en français sont envoyées. Le résultat est mis en
 * cache mémoire pour éviter de retraduire la même phrase d'une page à l'autre.
 *
 * Le point d'entrée utilisé est l'API publique de Google Traduction. Pour une
 * mise en production à fort trafic, remplacez `traduireEnLigne` par un service
 * sous contrat (DeepL, Google Cloud Translation, LibreTranslate hébergé…).
 */

const LANGUES = new Set(["en", "wo", "es"]);
const SEPARATEUR = "\n@@\n";
const MAX_CARACTERES_LOT = 3200;

const globalCache = globalThis as typeof globalThis & {
  __casatourTraductions?: Map<string, string>;
  __casatourTraductionsRequetes?: Map<string, number[]>;
};

const cache = (globalCache.__casatourTraductions ??= new Map<string, string>());
const requetes = (globalCache.__casatourTraductionsRequetes ??= new Map<string, number[]>());

const MAX_ADRESSES = 5000;
const MAX_TRADUCTIONS = 5000;

function tropDeRequetes(ip: string) {
  const maintenant = Date.now();
  const fenetre = 5 * 60 * 1000;
  // Purge des adresses inactives : la Map ne doit pas croître sans limite.
  if (requetes.size > MAX_ADRESSES) {
    for (const [adresse, horodatages] of requetes) {
      if (!horodatages.some((t) => maintenant - t < fenetre)) requetes.delete(adresse);
    }
  }
  const recentes = (requetes.get(ip) ?? []).filter((t) => maintenant - t < fenetre);
  if (recentes.length >= 2000) return true;
  recentes.push(maintenant);
  requetes.set(ip, recentes);
  return false;
}

async function traduireEnLigne(langue: string, texte: string): Promise<string> {
  const url =
    "https://translate.googleapis.com/translate_a/single?client=gtx&sl=fr&tl=" +
    encodeURIComponent(langue) +
    "&dt=t&q=" +
    encodeURIComponent(texte);

  const reponse = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; KasaConnect/1.0)" },
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });

  if (!reponse.ok) throw new Error(`Traduction HTTP ${reponse.status}`);

  const donnees = (await reponse.json()) as [Array<[string, string]>];
  const premier = donnees?.[0];
  if (!Array.isArray(premier)) throw new Error("Réponse de traduction inattendue");
  return premier.map((segment) => segment[0] ?? "").join("");
}

async function traduireLot(langue: string, textes: string[]) {
  try {
    const brut = await traduireEnLigne(langue, textes.join(SEPARATEUR));
    const morceaux = brut.split(/\n?@@\n?/);
    if (morceaux.length === textes.length) return morceaux.map((m) => m.trim());
  } catch {
    // On retombe sur des appels unitaires ci-dessous.
  }

  const resultats: string[] = [];
  for (const texte of textes) {
    try {
      resultats.push((await traduireEnLigne(langue, texte)).trim());
    } catch {
      resultats.push(texte);
    }
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
  return resultats;
}

function decouper(textes: string[]) {
  const lots: string[][] = [];
  let lot: string[] = [];
  let taille = 0;
  for (const texte of textes) {
    if (lot.length && taille + texte.length > MAX_CARACTERES_LOT) {
      lots.push(lot);
      lot = [];
      taille = 0;
    }
    lot.push(texte);
    taille += texte.length + SEPARATEUR.length;
  }
  if (lot.length) lots.push(lot);
  return lots;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (tropDeRequetes(ip)) {
    return NextResponse.json({ erreur: "trop_de_requetes" }, { status: 429 });
  }

  let corps: { langue?: string; textes?: unknown };
  try {
    corps = await request.json();
  } catch {
    return NextResponse.json({ erreur: "requete_invalide" }, { status: 400 });
  }

  const langue = String(corps.langue ?? "");
  if (!LANGUES.has(langue)) {
    return NextResponse.json({ erreur: "langue_inconnue" }, { status: 400 });
  }

  if (!Array.isArray(corps.textes)) {
    return NextResponse.json({ erreur: "textes_manquants" }, { status: 400 });
  }

  const textes = [
    ...new Set(
      corps.textes
        .filter((t): t is string => typeof t === "string")
        .map((t) => t.slice(0, 2000))
        .filter((t) => t.trim().length > 1),
    ),
  ].slice(0, 160);

  if (textes.length === 0) {
    return NextResponse.json({ traductions: {} });
  }

  const aTraduire = textes.filter((texte) => !cache.has(`${langue}\u0000${texte}`));
  const lots = decouper(aTraduire);

  // Deux lots en parallèle suffisent à tenir un temps de réponse court sans
  // faire bloquer le service public par des rafales de requêtes.
  for (let i = 0; i < lots.length; i += 2) {
    const paquet = lots.slice(i, i + 2);
    const reponses = await Promise.all(paquet.map((lot) => traduireLot(langue, lot)));
    reponses.forEach((traductions, index) => {
      paquet[index].forEach((texte, j) => {
        const traduction = traductions[j];
        const plausible =
          !traduction || texte.length < 15 || traduction.length >= texte.length * 0.35;
        if (traduction && plausible) {
          cache.set(`${langue}\u0000${texte}`, traduction);
          // Cache borné : on oublie les traductions les plus anciennes.
          while (cache.size > MAX_TRADUCTIONS) {
            const plusAncienne = cache.keys().next().value;
            if (plusAncienne === undefined) break;
            cache.delete(plusAncienne);
          }
        }
      });
    });
    if (i + 2 < lots.length) await new Promise((resolve) => setTimeout(resolve, 150));
  }

  const traductions: Record<string, string> = {};
  for (const texte of textes) {
    const traduction = cache.get(`${langue}\u0000${texte}`);
    if (traduction) traductions[texte] = traduction;
  }

  return NextResponse.json({ traductions });
}
