"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function ResetPasswordForm() {
  const router = useRouter();
  const [pret, setPret] = useState(false);
  const [connecte, setConnecte] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  // Un lien de réinitialisation valide crée une session : on propose alors le nouveau mot de passe.
  useEffect(() => {
    let actif = true;
    if (!isSupabaseConfigured()) {
      setPret(true);
      return () => {
        actif = false;
      };
    }
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (!actif) return;
        setConnecte(Boolean(data.user));
        setPret(true);
      });
    return () => {
      actif = false;
    };
  }, []);

  async function demander(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setMessage("");
    if (!isSupabaseConfigured()) {
      setErreur(
        "Supabase n’est pas encore configuré. Ajoutez les deux variables indiquées dans le fichier .env.example.",
      );
      return;
    }
    const donnees = new FormData(e.currentTarget);
    const email = String(donnees.get("email") ?? "").trim();
    setChargement(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent("/mot-de-passe")}`,
    });
    setChargement(false);
    if (error) {
      setErreur("L’envoi du lien a échoué. Patientez quelques minutes puis réessayez.");
      return;
    }
    setMessage(
      "Si un compte existe pour cette adresse, un lien de réinitialisation vient d’être envoyé. Il reste valable une heure.",
    );
  }

  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setMessage("");
    const donnees = new FormData(e.currentTarget);
    const motDePasse = String(donnees.get("mdp") ?? "");
    const confirmation = String(donnees.get("confirmation") ?? "");
    if (motDePasse.length < 12) {
      setErreur("Le nouveau mot de passe doit contenir au moins 12 caractères.");
      return;
    }
    if (motDePasse !== confirmation) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setChargement(true);
    const { error } = await createClient().auth.updateUser({ password: motDePasse });
    setChargement(false);
    if (error) {
      setErreur(
        "Le mot de passe n’a pas pu être modifié. Le lien est peut-être expiré : demandez-en un nouveau.",
      );
      return;
    }
    router.push("/tableau-de-bord");
    router.refresh();
  }

  if (!pret) {
    return <p className="text-[0.8125rem] text-encre/50">Vérification du lien…</p>;
  }

  if (!connecte) {
    return (
      <form onSubmit={demander} className="space-y-3.5">
        <div>
          <label htmlFor="email" className="label">
            Adresse e-mail du compte
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="field"
            placeholder="vous@exemple.com"
            autoComplete="email"
          />
        </div>
        {erreur && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[0.6875rem] leading-relaxed text-red-700">
            {erreur}
          </p>
        )}
        {message && (
          <p role="status" className="rounded-lg bg-sauge px-3 py-2 text-[0.6875rem] leading-relaxed text-vert-600">
            {message}
          </p>
        )}
        <button type="submit" disabled={chargement} className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60">
          {chargement ? "Envoi…" : "Recevoir un lien de réinitialisation"}
        </button>
        <p className="text-center text-[0.75rem] text-encre/50">
          <Link href="/connexion" className="font-semibold text-ocre hover:text-vert">
            Revenir à la connexion
          </Link>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={enregistrer} className="space-y-3.5">
      <div>
        <label htmlFor="mdp" className="label">
          Nouveau mot de passe
        </label>
        <div className="relative">
          <input
            id="mdp"
            name="mdp"
            type={afficherMdp ? "text" : "password"}
            required
            minLength={12}
            className="field pr-16"
            placeholder="12 caractères minimum"
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setAfficherMdp((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[0.625rem] font-semibold text-encre/50 hover:text-vert"
          >
            {afficherMdp ? "Masquer" : "Afficher"}
          </button>
        </div>
      </div>
      <div>
        <label htmlFor="confirmation" className="label">
          Confirmer le mot de passe
        </label>
        <input
          id="confirmation"
          name="confirmation"
          type={afficherMdp ? "text" : "password"}
          required
          minLength={12}
          className="field"
          placeholder="Répétez le mot de passe"
          autoComplete="new-password"
        />
      </div>
      {erreur && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[0.6875rem] leading-relaxed text-red-700">
          {erreur}
        </p>
      )}
      <button type="submit" disabled={chargement} className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60">
        {chargement ? "Enregistrement…" : "Enregistrer le nouveau mot de passe"}
      </button>
      <p className="text-center text-[0.75rem] text-encre/50">
        <Link href="/connexion" className="font-semibold text-ocre hover:text-vert">
          Annuler et revenir à la connexion
        </Link>
      </p>
    </form>
  );
}
