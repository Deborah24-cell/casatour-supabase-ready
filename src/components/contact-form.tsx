"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export function ContactForm({ sujetDefaut = "" }: { sujetDefaut?: string }) {
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  async function soumettre(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    const form = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error } = await supabase.from("contact_messages").insert({
      nom: String(form.get("nom") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      sujet: String(form.get("sujet") ?? "").trim() || "Autre demande",
      message: String(form.get("message") ?? "").trim(),
      consentement: form.get("consentement") === "on",
    });
    setChargement(false);

    if (error) {
      setErreur(
        "Votre message n’a pas pu être envoyé. Vérifiez que la migration 0006 a été exécutée dans Supabase.",
      );
      return;
    }
    setEnvoye(true);
  }

  if (envoye) {
    return (
      <div className="rounded-xl bg-sauge p-4 text-[0.8125rem] leading-relaxed text-vert-600">
        <p className="font-bold text-vert">Message envoyé</p>
        <p className="mt-1.5">
          Votre demande est enregistrée. L’équipe KasaConnect pourra la traiter et vous répondre à
          l’adresse indiquée, généralement sous cinq jours ouvrables.
        </p>
        <button
          type="button"
          onClick={() => setEnvoye(false)}
          className="mt-3 text-[0.75rem] font-semibold underline underline-offset-2"
        >
          Écrire un autre message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={soumettre} className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-nom" className="label">Nom</label>
          <input name="nom" id="contact-nom" required maxLength={120} className="field" placeholder="Votre nom" />
        </div>
        <div>
          <label htmlFor="contact-email" className="label">E-mail</label>
          <input name="email" id="contact-email" type="email" required maxLength={254} className="field" placeholder="vous@exemple.com" />
        </div>
      </div>
      <div>
        <label htmlFor="contact-sujet" className="label">Sujet</label>
        <select name="sujet" id="contact-sujet" className="field" defaultValue={sujetDefaut}>
          <option value="">Choisir un sujet</option>
          <option>Réservation ou commande</option>
          <option>Compte et sécurité</option>
          <option>Statut professionnel</option>
          <option>Paiement ou remboursement</option>
          <option>Signalement de contenu</option>
          <option>Autre demande</option>
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className="label">Message</label>
        <textarea name="message" id="contact-message" required maxLength={4000} rows={4} className="field resize-none" placeholder="Décrivez votre demande, avec si possible la référence concernée (CT-…, SG-…)." />
      </div>
      <label className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-encre/50">
        <input name="consentement" type="checkbox" required className="mt-0.5 accent-cuivre" />
        <span>J&apos;accepte que mes données soient utilisées pour traiter cette demande.</span>
      </label>
      {erreur && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[0.6875rem] text-red-700">{erreur}</p>}
      <button type="submit" disabled={chargement} className="btn btn-primary w-full disabled:opacity-60">
        {chargement ? "Envoi…" : "Envoyer le message"}
      </button>
      <p className="text-center text-[0.625rem] text-encre/40">Votre message est enregistré de manière sécurisée dans Supabase.</p>
    </form>
  );
}
