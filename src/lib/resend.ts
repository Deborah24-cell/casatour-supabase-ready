import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const EXPEDITEUR = process.env.RESEND_FROM_EMAIL || "KasaConnect <onboarding@resend.dev>";

/** Échappe les caractères HTML dangereux pour prévenir l'injection. */
function echapperHtml(valeur: string): string {
  return valeur
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface EmailReservation {
  clientEmail: string;
  clientNom: string;
  offre: string;
  destination: string;
  dateArrivee: string;
  dateDepart: string;
  voyageurs: number;
}

export interface EmailCandidaturePro {
  clientEmail: string;
  clientNom: string;
  metier: string;
  ville: string;
}

export interface EmailStatut {
  clientEmail: string;
  clientNom: string;
  sujet: string;
  message: string;
}

export interface EmailNotification {
  clientEmail: string;
  titre: string;
  contenu: string | null;
  lien: string;
}

/**
 * Envoie une notification du centre de notifications.
 */
export async function envoyerEmailNotification(params: EmailNotification) {
  if (!resend) {
    console.warn("[Resend] RESEND_API_KEY non configurée, e-mail ignoré.");
    return null;
  }

  const titre = params.titre.replace(/[\r\n]/g, " ").slice(0, 200);
  const contenu = params.contenu ? echapperHtml(params.contenu) : "";

  try {
    const { data, error } = await resend.emails.send({
      from: EXPEDITEUR,
      to: params.clientEmail,
      subject: titre,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #102a43;">${echapperHtml(titre)}</h1>
          ${contenu ? `<p>${contenu}</p>` : ""}
          <p style="margin-top: 24px;">
            <a href="${echapperHtml(params.lien)}" style="background: #a66a43; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">Voir la notification</a>
          </p>
          <p style="margin-top: 32px; font-size: 12px; color: #888;">L'équipe KasaConnect</p>
        </div>
      `,
    });
    if (error) {
      console.error("[Resend] Erreur envoi notification:", error);
      return null;
    }
    return data;
  } catch (err) {
    console.error("[Resend] Exception envoi notification:", err);
    return null;
  }
}

/**
 * Envoie un e-mail de bienvenue après inscription.
 */
export async function envoyerEmailBienvenue(email: string, prenom: string) {
  if (!resend) {
    console.warn("[Resend] RESEND_API_KEY non configurée, e-mail ignoré.");
    return null;
  }
  try {
    const { data, error } = await resend.emails.send({
      from: EXPEDITEUR,
      to: email,
      subject: "Bienvenue sur KasaConnect !",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #102a43;">Bienvenue sur CasaTour, ${echapperHtml(prenom)} !</h1>
          <p>Merci de vous être inscrit(e). Votre compte est maintenant actif.</p>
          <p>Explorez les destinations de la Casamance, réservez vos séjours et découvrez les artisans locaux.</p>
          <p style="margin-top: 24px;">
            <a href="${process.env.NEXT_PUBLIC_SITE_URL || "https://kasaconnect-havensyn.netlify.app"}" style="background: #a66a43; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">Découvrir KasaConnect</a>
          </p>
          <p style="margin-top: 32px; font-size: 12px; color: #888;">L'équipe KasaConnect</p>
        </div>
      `,
    });
    if (error) {
      console.error("[Resend] Erreur envoi bienvenue:", error);
      return null;
    }
    return data;
  } catch (err) {
    console.error("[Resend] Exception bienvenue:", err);
    return null;
  }
}

/**
 * Envoie un e-mail de confirmation de réservation.
 */
export async function envoyerEmailConfirmationReservation(params: EmailReservation) {
  if (!resend) {
    console.warn("[Resend] RESEND_API_KEY non configurée, e-mail ignoré.");
    return null;
  }
  try {
    const { data, error } = await resend.emails.send({
      from: EXPEDITEUR,
      to: params.clientEmail,
      subject: `Confirmation de votre réservation — ${echapperHtml(params.offre)}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #102a43;">Réservation confirmée</h1>
          <p>Bonjour ${echapperHtml(params.clientNom)},</p>
          <p>Votre demande de réservation a bien été enregistrée :</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 8px; font-weight: bold;">Offre</td><td style="padding: 8px;">${echapperHtml(params.offre)}</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Destination</td><td style="padding: 8px;">${echapperHtml(params.destination)}</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Arrivée</td><td style="padding: 8px;">${echapperHtml(params.dateArrivee)}</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Départ</td><td style="padding: 8px;">${echapperHtml(params.dateDepart)}</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Voyageurs</td><td style="padding: 8px;">${params.voyageurs}</td></tr>
          </table>
          <p>Vous recevrez une notification dès qu'un professionnel répond à votre demande.</p>
          <p style="margin-top: 32px; font-size: 12px; color: #888;">L'équipe KasaConnect</p>
        </div>
      `,
    });
    if (error) {
      console.error("[Resend] Erreur confirmation réservation:", error);
      return null;
    }
    return data;
  } catch (err) {
    console.error("[Resend] Exception confirmation réservation:", err);
    return null;
  }
}

/**
 * Envoie un e-mail lors de la soumission d'une candidature professionnelle.
 */
export async function envoyerEmailCandidaturePro(params: EmailCandidaturePro) {
  if (!resend) {
    console.warn("[Resend] RESEND_API_KEY non configurée, e-mail ignoré.");
    return null;
  }
  try {
    const { data, error } = await resend.emails.send({
      from: EXPEDITEUR,
      to: params.clientEmail,
      subject: "Candidature professionnelle reçue — KasaConnect",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #102a43;">Candidature reçue</h1>
          <p>Bonjour ${echapperHtml(params.clientNom)},</p>
          <p>Votre candidature pour le statut <strong>${echapperHtml(params.metier)}</strong> à ${echapperHtml(params.ville)} a bien été enregistrée.</p>
          <p>Notre équipe l'examinera dans les plus brefs délais. Vous serez notifié(e) par e-mail de la décision.</p>
          <p style="margin-top: 32px; font-size: 12px; color: #888;">L'équipe KasaConnect</p>
        </div>
      `,
    });
    if (error) {
      console.error("[Resend] Erreur candidature pro:", error);
      return null;
    }
    return data;
  } catch (err) {
    console.error("[Resend] Exception candidature pro:", err);
    return null;
  }
}

/**
 * Envoie un e-mail pour notifier le statut d'une demande (acceptée ou refusée).
 */
export async function envoyerEmailStatutDemande(params: EmailStatut) {
  if (!resend) {
    console.warn("[Resend] RESEND_API_KEY non configurée, e-mail ignoré.");
    return null;
  }
  try {
    const { data, error } = await resend.emails.send({
      from: EXPEDITEUR,
      to: params.clientEmail,
      subject: params.sujet,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #102a43;">${echapperHtml(params.sujet)}</h1>
          <p>Bonjour ${echapperHtml(params.clientNom)},</p>
          <p>${echapperHtml(params.message)}</p>
          <p style="margin-top: 32px; font-size: 12px; color: #888;">L'équipe CasaTour</p>
        </div>
      `,
    });
    if (error) {
      console.error("[Resend] Erreur statut demande:", error);
      return null;
    }
    return data;
  } catch (err) {
    console.error("[Resend] Exception statut demande:", err);
    return null;
  }
}