"use client";

import { useState } from "react";

export function ContactForm({ sujetDefaut = "" }: { sujetDefaut?: string }) {
  const [envoye, setEnvoye] = useState(false);

  if (envoye) {
    return (
      <div className="rounded-xl bg-sauge p-4 text-[0.8125rem] leading-relaxed text-vert-600">
        <p className="font-bold text-vert">Message simulé</p>
        <p className="mt-1.5">
          Dans la version connectée, votre demande serait enregistrée avec un numéro de suivi et
          une réponse vous serait adressée par e-mail. Le délai cible de traitement est de cinq
          jours ouvrables après réception d&apos;un dossier complet.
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
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setEnvoye(true);
      }}
      className="space-y-3"
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-nom" className="label">
            Nom
          </label>
          <input id="contact-nom" required className="field" placeholder="Votre nom" />
        </div>
        <div>
          <label htmlFor="contact-email" className="label">
            E-mail
          </label>
          <input id="contact-email" type="email" required className="field" placeholder="vous@exemple.com" />
        </div>
      </div>
      <div>
        <label htmlFor="contact-sujet" className="label">
          Sujet
        </label>
        <select id="contact-sujet" className="field" defaultValue={sujetDefaut}>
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
        <label htmlFor="contact-message" className="label">
          Message
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          className="field resize-none"
          placeholder="Décrivez votre demande, avec si possible la référence concernée (CT-…, SG-…)."
        />
      </div>
      <label className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-encre/50">
        <input type="checkbox" required className="mt-0.5 accent-vert" />
        <span>J&apos;accepte que mes données soient utilisées pour traiter cette demande.</span>
      </label>
      <button type="submit" className="btn btn-primary w-full">
        Envoyer le message
      </button>
      <p className="text-center text-[0.625rem] text-encre/40">
        Démonstration — aucun message n&apos;est transmis.
      </p>
    </form>
  );
}
