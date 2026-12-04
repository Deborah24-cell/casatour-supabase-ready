import { NextResponse } from "next/server";
import {
  envoyerEmailBienvenue,
  envoyerEmailConfirmationReservation,
  envoyerEmailCandidaturePro,
  envoyerEmailStatutDemande,
} from "@/lib/resend";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, ...params } = body;

    switch (type) {
      case "bienvenue": {
        const data = await envoyerEmailBienvenue(params.email, params.prenom);
        return data
          ? NextResponse.json({ success: true, data })
          : NextResponse.json({ success: false, error: "E-mail de bienvenue non envoyé" }, { status: 503 });
      }
      case "confirmation_reservation": {
        const data = await envoyerEmailConfirmationReservation(params);
        return NextResponse.json({ success: true, data });
      }
      case "candidature_pro": {
        const data = await envoyerEmailCandidaturePro(params);
        return NextResponse.json({ success: true, data });
      }
      case "statut_demande": {
        const data = await envoyerEmailStatutDemande(params);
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
