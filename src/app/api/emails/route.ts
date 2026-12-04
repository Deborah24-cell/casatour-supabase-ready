import { NextResponse } from "next/server";
import {
  envoyerEmailBienvenue,
  envoyerEmailConfirmationReservation,
  envoyerEmailCandidaturePro,
  envoyerEmailStatutDemande,
} from "@/lib/resend";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// Rate limiting simple par IP : 10 e-mails par tranche de 10 minutes.
const historique = new Map<string, number[]>();
const FENETRE = 10 * 60 * 1000;
const MAX = 10;
const MAX_ADRESSES = 2000;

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

function estEmailValide(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export async function POST(request: Request) {
  // Rate limiting par IP
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";
  if (!autorise(ip)) {
    return NextResponse.json({ error: "Trop de requêtes" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }

  const { type, ...params } = body as { type?: string; [key: string]: unknown };

  // Types nécessitant une session authentifiée
  const typesProteges = ["confirmation_reservation", "candidature_pro", "statut_demande"];
  if (typesProteges.includes(type ?? "")) {
    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
      }
    }
  }

  try {
    switch (type) {
      case "bienvenue": {
        const email = String(params.email ?? "").trim();
        const prenom = String(params.prenom ?? "").trim().slice(0, 100);
        if (!estEmailValide(email)) {
          return NextResponse.json({ error: "E-mail invalide" }, { status: 400 });
        }
        const data = await envoyerEmailBienvenue(email, prenom);
        if (!data) {
          return NextResponse.json({ error: "Envoi impossible" }, { status: 502 });
        }
        return NextResponse.json({ success: true, data });
      }
      case "confirmation_reservation": {
        const clientEmail = String(params.clientEmail ?? "").trim();
        if (!estEmailValide(clientEmail)) {
          return NextResponse.json({ error: "E-mail invalide" }, { status: 400 });
        }
        const data = await envoyerEmailConfirmationReservation({
          clientEmail,
          clientNom: String(params.clientNom ?? "").trim().slice(0, 100),
          offre: String(params.offre ?? "").trim().slice(0, 200),
          destination: String(params.destination ?? "").trim().slice(0, 200),
          dateArrivee: String(params.dateArrivee ?? "").trim().slice(0, 30),
          dateDepart: String(params.dateDepart ?? "").trim().slice(0, 30),
          voyageurs: Math.max(1, Math.min(50, Number(params.voyageurs) || 1)),
        });
        if (!data) {
          return NextResponse.json({ error: "Envoi impossible" }, { status: 502 });
        }
        return NextResponse.json({ success: true, data });
      }
      case "candidature_pro": {
        const clientEmail = String(params.clientEmail ?? "").trim();
        if (!estEmailValide(clientEmail)) {
          return NextResponse.json({ error: "E-mail invalide" }, { status: 400 });
        }
        const data = await envoyerEmailCandidaturePro({
          clientEmail,
          clientNom: String(params.clientNom ?? "").trim().slice(0, 100),
          metier: String(params.metier ?? "").trim().slice(0, 100),
          ville: String(params.ville ?? "").trim().slice(0, 100),
        });
        if (!data) {
          return NextResponse.json({ error: "Envoi impossible" }, { status: 502 });
        }
        return NextResponse.json({ success: true, data });
      }
      case "statut_demande": {
        const clientEmail = String(params.clientEmail ?? "").trim();
        if (!estEmailValide(clientEmail)) {
          return NextResponse.json({ error: "E-mail invalide" }, { status: 400 });
        }
        const data = await envoyerEmailStatutDemande({
          clientEmail,
          clientNom: String(params.clientNom ?? "").trim().slice(0, 100),
          sujet: String(params.sujet ?? "").trim().slice(0, 200),
          message: String(params.message ?? "").trim().slice(0, 2000),
        });
        if (!data) {
          return NextResponse.json({ error: "Envoi impossible" }, { status: 502 });
        }
        return NextResponse.json({ success: true, data });
      }
      default:
        return NextResponse.json({ error: "Type d'e-mail inconnu" }, { status: 400 });
    }
  } catch (err) {
    console.error("[API emails] Erreur:", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}