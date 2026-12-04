import { NextResponse } from "next/server";
import { destinations, professionnels, produits } from "@/lib/data";
import { activites } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `Tu es l'assistant de KasaConnect, une plateforme touristique consacrée à la Casamance, au Sénégal.

Tu peux répondre à n'importe quelle question de l'utilisateur : voyage, culture, histoire, nature, cuisine, artisanat, langues, questions pratiques ou générales. Quand la question concerne la Casamance ou KasaConnect, appuie-toi sur les informations du site fournies ci-dessous. Pour les autres sujets, réponds normalement avec tes connaissances générales, sans prétendre avoir vérifié une information en temps réel.

Règles :
- Réponds dans la langue de l'utilisateur (français, anglais, wolof, espagnol ou autre).
- Sois chaleureux, concret et concis : 2 à 5 phrases, sauf si l'utilisateur demande un plan détaillé.
- N'invente jamais une disponibilité, un prix ferme, une confirmation de réservation ni une coordonnée. Les tarifs du site sont indicatifs ; les réservations sont confirmées par le professionnel.
- Pour une réservation ou un litige, renvoie vers la fiche du professionnel ou le centre d'aide.
- Si tu ne sais pas, dis-le simplement et propose une piste.

Destinations documentées : ${destinations.map((d) => `${d.nom} (${d.categorie}, ${d.duree}, à partir de ${d.aPartirDe} FCFA)`).join(" ; ")}.

Professionnels : ${professionnels.map((p) => `${p.nom} — ${p.metier} à ${p.ville}`).join(" ; ")}.

Activités : ${activites.map((a) => `${a.nom} (${a.lieu})`).join(" ; ")}.

Boutique : ${produits.map((p) => `${p.nom} (${p.categorie}, ${p.prix} FCFA)`).join(" ; ")}.

Le site propose aussi une carte interactive, un guide des destinations, une vidéothèque, une communauté et des informations légales.`;

type MessageEntrant = { role: "user" | "assistant"; content: string };

// Limite simple par adresse IP : 20 messages par tranche de 10 minutes.
const historique = new Map<string, number[]>();
const FENETRE = 10 * 60 * 1000;
const MAX = 20;
// Plafond d'adresses mémorisées : sans purge, la Map grossirait indéfiniment.
const MAX_ADRESSES = 5000;

function autorise(ip: string) {
  const maintenant = Date.now();
  if (historique.size > MAX_ADRESSES) {
    for (const [adresse, horodatages] of historique) {
      if (!horodatages.some((t) => maintenant - t < FENETRE)) historique.delete(adresse);
    }
  }
  const recent = (historique.get(ip) ?? []).filter((t) => maintenant - t < FENETRE);
  if (recent.length >= MAX) {
    historique.set(ip, recent);
    return false;
  }
  recent.push(maintenant);
  historique.set(ip, recent);
  return true;
}

export async function POST(request: Request) {
  // Chaque réponse consomme la clé du propriétaire : seuls les membres connectés
  // peuvent interroger l'assistant. Sans clés Supabase (installation locale non
  // configurée), on laisse passer pour ne pas bloquer le développement.
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ erreur: "session" }, { status: 401 });
  }

  const cle = process.env.OPENAI_API_KEY?.trim();
  if (!cle) {
    console.error("Assistant KasaConnect : OPENAI_API_KEY absente ou vide dans .env.local");
    return NextResponse.json({ erreur: "configuration" }, { status: 503 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";
  if (!autorise(ip)) {
    return NextResponse.json({ erreur: "limite" }, { status: 429 });
  }

  let corps: unknown;
  try {
    corps = await request.json();
  } catch {
    return NextResponse.json({ erreur: "requete" }, { status: 400 });
  }

  const messages = (corps as { messages?: unknown })?.messages;
  if (!Array.isArray(messages)) {
    return NextResponse.json({ erreur: "requete" }, { status: 400 });
  }

  const propres: MessageEntrant[] = messages
    .filter(
      (m): m is MessageEntrant =>
        !!m &&
        typeof m === "object" &&
        (m as MessageEntrant).role !== undefined &&
        ["user", "assistant"].includes((m as MessageEntrant).role) &&
        typeof (m as MessageEntrant).content === "string",
    )
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 3000) }));

  if (propres.length === 0) {
    return NextResponse.json({ erreur: "requete" }, { status: 400 });
  }

  const base = (process.env.OPENAI_BASE_URL ?? "https://api.groq.com/openai/v1").replace(
    /\/+$/,
    "",
  );
  const modele = process.env.OPENAI_MODEL?.trim() ?? "openai/gpt-oss-120b";

  try {
    const reponse = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cle}`,
      },
      body: JSON.stringify({
        model: modele,
        temperature: 0.5,
        max_tokens: 700,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...propres],
      }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!reponse.ok) {
      const detail = (await reponse.text().catch(() => "")).slice(0, 300);
      console.error(
        "Assistant KasaConnect : réponse amont",
        reponse.status,
        `${base} / ${modele}`,
        detail.replace(/\s+/g, " "),
      );
      const refusee = reponse.status === 401 || reponse.status === 403;
      return NextResponse.json({ erreur: refusee ? "cle" : "modele" }, { status: 502 });
    }

    const donnees = (await reponse.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const texte = donnees.choices?.[0]?.message?.content?.trim();

    if (!texte) {
      return NextResponse.json({ erreur: "modele" }, { status: 502 });
    }

    return NextResponse.json({ texte }, { headers: { "Cache-Control": "no-store" } });
  } catch (erreur) {
    console.error(
      "Assistant KasaConnect : erreur réseau",
      erreur instanceof Error ? erreur.message : "",
    );
    return NextResponse.json({ erreur: "reseau" }, { status: 502 });
  }
}
