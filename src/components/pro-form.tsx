"use client";

import { useState } from "react";

const metiers = ["Guide touristique", "Établissement touristique", "Artisanat"];

export function ProForm() {
  const [envoye, setEnvoye] = useState(false);

  if (envoye) {
    return (
      <div className="rounded-2xl bg-sauge p-6">
        <p className="font-display text-xl text-vert">Demande simulée reçue</p>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-vert-600">
          Dans la version connectée, votre dossier serait déposé avec ses justificatifs et examiné
          par l&apos;administration. Vous seriez notifié de l&apos;acceptation, du refus ou
          d&apos;une demande de complément.
        </p>
        <button
          type="button"
          onClick={() => setEnvoye(false)}
          className="mt-4 text-[0.75rem] font-semibold text-vert underline underline-offset-2"
        >
          Déposer une autre demande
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
      className="space-y-3.5"
    >
      <div>
        <label htmlFor="pro-metier" className="label">
          Statut demandé
        </label>
        <select id="pro-metier" required className="field" defaultValue={metiers[0]}>
          {metiers.map((metier) => (
            <option key={metier}>{metier}</option>
          ))}
        </select>
        <p className="mt-1 text-[0.625rem] text-encre/40">
          Un même compte peut cumuler plusieurs statuts, chacun validé séparément.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <label htmlFor="pro-nom" className="label">
            Nom ou raison sociale
          </label>
          <input id="pro-nom" required className="field" placeholder="Awa Diatta" />
        </div>
        <div>
          <label htmlFor="pro-ville" className="label">
            Ville ou village
          </label>
          <input id="pro-ville" required className="field" placeholder="Ziguinchor" />
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <label htmlFor="pro-email" className="label">
            E-mail
          </label>
          <input id="pro-email" type="email" required className="field" placeholder="vous@exemple.com" />
        </div>
        <div>
          <label htmlFor="pro-tel" className="label">
            Téléphone
          </label>
          <input id="pro-tel" className="field" placeholder="+221 77 000 00 00" />
        </div>
      </div>

      <div>
        <label htmlFor="pro-experience" className="label">
          Présentation de votre activité
        </label>
        <textarea
          id="pro-experience"
          rows={3}
          required
          className="field resize-none"
          placeholder="Votre activité, votre expérience, vos langues, les services proposés…"
        />
      </div>

      <div className="rounded-xl border border-dashed border-encre/15 px-3 py-3">
        <p className="text-[0.75rem] font-semibold text-vert">Justificatifs</p>
        <p className="mt-1 text-[0.625rem] leading-relaxed text-encre/45">
          Dans la version connectée, vous déposeriez ici vos pièces (identité, registre,
          attestation). Elles seraient stockées de façon privée et jamais affichées publiquement.
        </p>
        <button
          type="button"
          className="mt-2 rounded-full border border-encre/15 px-3 py-1.5 text-[0.6875rem] font-semibold text-encre/55"
        >
          + Ajouter un justificatif (démo)
        </button>
      </div>

      <label className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-encre/50">
        <input type="checkbox" required className="mt-0.5 accent-vert" />
        <span>
          Je certifie les informations fournies et j&apos;accepte les conditions applicables aux
          professionnels.
        </span>
      </label>

      <button type="submit" className="btn btn-ocre w-full">
        Envoyer la demande de statut
      </button>
      <p className="text-center text-[0.625rem] text-encre/40">
        Démonstration — aucun dossier réel n&apos;est déposé.
      </p>
    </form>
  );
}
