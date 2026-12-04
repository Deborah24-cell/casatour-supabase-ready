"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** N'accepte qu'un chemin interne, jamais une URL externe ni /connexion (boucle). */
function destinationInterne(valeur: string | null) {
  if (!valeur) return "/communaute";
  if (!valeur.startsWith("/") || valeur.startsWith("//") || valeur.includes("\\")) return "/communaute";
  const chemin = valeur.split(/[?#]/)[0];
  if (chemin === "/connexion" || chemin === "/inscription") return "/communaute";
  return valeur;
}

function messageErreurAuth(error: { code?: string; message?: string }) {
  const message = error.message?.toLowerCase() ?? "";
  if (error.code === "invalid_credentials" || message.includes("invalid login credentials")) {
    return "Adresse e-mail ou mot de passe incorrect. Si vous venez de créer votre compte, confirmez d’abord votre adresse e-mail.";
  }
  if (error.code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return "Votre adresse e-mail n’est pas encore confirmée. Consultez l’e-mail envoyé par Supabase ou utilisez l’option de renvoi du lien de confirmation.";
  }
  if (error.code === "user_not_found" || message.includes("user not found")) {
    return "Aucun compte ne correspond à cette adresse e-mail. Vérifiez l’adresse ou créez un compte.";
  }
  if (error.code === "too_many_requests" || error.code === "over_request_rate_limit" || message.includes("rate limit")) {
    return "Trop de tentatives de connexion. Attendez quelques minutes avant de réessayer.";
  }
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "Le service de connexion est momentanément inaccessible. Vérifiez votre connexion Internet et la configuration Supabase du site.";
  }
  if (error.code === "email_address_not_authorized") {
    return "Supabase refuse cette adresse avec son service e-mail de test. Configurez un SMTP personnalisé pour autoriser les adresses des visiteurs.";
  }
  if (error.code === "over_email_send_rate_limit") {
    return "La limite d’e-mails Supabase est atteinte. Réessayez plus tard ou configurez un SMTP personnalisé.";
  }
  if (error.code === "email_exists" || error.message?.toLowerCase().includes("already registered")) {
    return "Cette adresse possède déjà un compte. Utilisez la connexion ou demandez un nouveau lien de confirmation.";
  }
  return "Impossible de terminer l’opération. Vérifiez vos informations et réessayez.";
}

export function AuthForm({ mode }: { mode: "connexion" | "inscription" }) {
  const router = useRouter();
  const [envoye, setEnvoye] = useState(false);
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [renvoiEnCours, setRenvoiEnCours] = useState(false);
  const [emailEnAttente, setEmailEnAttente] = useState("");
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  // Message en provenance de /auth/callback (lien de confirmation ou de réinitialisation).
  useEffect(() => {
    const erreur = new URLSearchParams(window.location.search).get("erreur");
    if (erreur === "confirmation") {
      setErreur(
        "Ce lien de confirmation est invalide ou a expiré. Demandez un nouveau lien, ou connectez-vous si votre adresse est déjà confirmée.",
      );
    }
  }, []);

  async function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(""); setMessage("");
    if (!isSupabaseConfigured()) {
      setErreur("Supabase n’est pas encore configuré. Ajoutez les deux variables indiquées dans le fichier .env.example.");
      return;
    }
    const donnees = new FormData(e.currentTarget);
    const email = String(donnees.get("identifiant") ?? "").trim();
    const motDePasse = String(donnees.get("mdp") ?? "");
    // Destination après authentification : on honore un chemin interne demandé
    // (paramètre « redirect »), sinon la communauté. La validation empêche toute
    // redirection externe (open redirect) et toute boucle vers /connexion.
    const redirectParam = new URLSearchParams(window.location.search).get("redirect");
    const destination = destinationInterne(redirectParam);
    const supabase = createClient();
    setChargement(true);
    const resultat = mode === "connexion"
      ? await supabase.auth.signInWithPassword({ email, password: motDePasse })
      : await supabase.auth.signUp({
          email,
          password: motDePasse,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(destination)}`,
            data: {
              prenom: String(donnees.get("prenom") ?? "").trim(),
              nom: String(donnees.get("nom") ?? "").trim(),
            },
          },
        });
    setChargement(false);
    if (resultat.error) { setErreur(messageErreurAuth(resultat.error)); return; }
    if (mode === "inscription" && !resultat.data.session) {
      // Notification de bienvenue facultative ; la confirmation du compte est envoyée par Supabase.
      const prenom = String(donnees.get("prenom") ?? "").trim();
      setEmailEnAttente(email);
      fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "bienvenue", email, prenom }),
      }).catch(() => {});
      setMessage("Compte créé. Consultez votre e-mail pour confirmer votre adresse avant de vous connecter.");
      setEnvoye(true);
      return;
    }
    router.push(destination); router.refresh();
  }

  async function renvoyerConfirmation() {
    const email = emailEnAttente.trim();
    if (!email) {
      setErreur("Saisissez votre adresse e-mail pour recevoir un nouveau lien.");
      return;
    }
    setErreur("");
    setRenvoiEnCours(true);
    const destination = destinationInterne(new URLSearchParams(window.location.search).get("redirect"));
    const { error } = await createClient().auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(destination)}`,
      },
    });
    setRenvoiEnCours(false);
    if (error) {
      setErreur(messageErreurAuth(error));
      return;
    }
    setMessage("Un nouveau lien de confirmation vient d’être demandé. Vérifiez votre boîte de réception et vos spams.");
  }

  if (envoye) return <div className="rounded-2xl bg-sauge p-5"><p className="font-display text-lg text-vert">Vérification nécessaire</p><p className="mt-2 text-[0.8125rem] leading-relaxed text-vert-600">{message}</p><p className="mt-3 text-[0.75rem] leading-relaxed text-vert-600">Le lien est envoyé par Supabase. Pensez à regarder les courriers indésirables.</p><button type="button" onClick={renvoyerConfirmation} disabled={renvoiEnCours} className="mt-4 rounded-lg bg-vert px-3 py-2 text-[0.75rem] font-semibold text-white disabled:opacity-60">{renvoiEnCours ? "Renvoi…" : "Renvoyer le lien de confirmation"}</button><button type="button" onClick={() => setEnvoye(false)} className="ml-3 mt-4 text-[0.75rem] font-semibold text-vert underline underline-offset-2">Revenir au formulaire</button></div>;

  return <form onSubmit={soumettre} className="space-y-3.5">
    {mode === "inscription" && <div className="grid grid-cols-2 gap-2"><div><label htmlFor="prenom" className="label">Prénom</label><input id="prenom" name="prenom" required className="field" placeholder="Awa" autoComplete="given-name" /></div><div><label htmlFor="nom" className="label">Nom</label><input id="nom" name="nom" required className="field" placeholder="Diatta" autoComplete="family-name" /></div></div>}
    <div><label htmlFor="identifiant" className="label">Adresse e-mail</label><input id="identifiant" name="identifiant" type="email" required className="field" placeholder="vous@exemple.com" autoComplete={mode === "connexion" ? "username" : "email"} /></div>
    <div><div className="flex items-baseline justify-between"><label htmlFor="mdp" className="label">Mot de passe</label>{mode === "connexion" && <Link href="/mot-de-passe" className="mb-1 text-[0.6875rem] font-semibold text-ocre hover:text-vert">Mot de passe oublié ?</Link>}</div><div className="relative"><input id="mdp" name="mdp" type={afficherMdp ? "text" : "password"} required minLength={mode === "inscription" ? 12 : undefined} className="field pr-16" placeholder={mode === "inscription" ? "12 caractères minimum" : "Votre mot de passe"} autoComplete={mode === "connexion" ? "current-password" : "new-password"} /><button type="button" onClick={() => setAfficherMdp((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[0.625rem] font-semibold text-encre/50 hover:text-vert">{afficherMdp ? "Masquer" : "Afficher"}</button></div></div>
    {mode === "inscription" && <label className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-encre/55"><input type="checkbox" required className="mt-0.5 accent-cuivre" /><span>J’accepte les <Link href="/legal" className="font-semibold text-vert underline underline-offset-2">conditions générales</Link> et la <Link href="/legal" className="font-semibold text-vert underline underline-offset-2">politique de confidentialité</Link>.</span></label>}
    {erreur && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[0.6875rem] leading-relaxed text-red-700">{erreur}</p>}
    <button type="submit" disabled={chargement} className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60">{chargement ? "Patientez…" : mode === "connexion" ? "Se connecter" : "Créer mon compte"}</button>
    <p className="text-center text-[0.75rem] text-encre/50">{mode === "connexion" ? <>Pas encore de compte ? <Link href="/inscription" className="font-semibold text-ocre hover:text-vert">S’inscrire</Link></> : <>Déjà inscrit ? <Link href="/connexion" className="font-semibold text-ocre hover:text-vert">Se connecter</Link></>}</p>
    <p className="rounded-lg bg-sable-100 px-3 py-2 text-center text-[0.625rem] leading-relaxed text-encre/45">Les comptes et sessions sont gérés par Supabase. Les clés restent côté environnement et ne sont jamais affichées.</p>
  </form>;
}
