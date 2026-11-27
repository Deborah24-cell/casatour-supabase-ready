"use client";

import { useState } from "react";
import { fcfa } from "@/lib/data";

export function BookingForm({
  offre,
  prix,
  unite,
  type = "Réservation",
}: {
  offre: string;
  prix: number;
  unite: string;
  type?: string;
}) {
  const [envoye, setEnvoye] = useState(false);
  const [personnes, setPersonnes] = useState(2);

  if (envoye) {
    return (
      <div className="rounded-xl bg-sauge p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-vert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12.5l4.2 4.2L19 6.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Demande simulée
        </p>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-vert-600">
          Dans la version connectée, votre demande partirait vers le professionnel, qui aurait
          48 h pour répondre. Vous auriez ensuite 24 h pour payer.
        </p>
        <button
          type="button"
          onClick={() => setEnvoye(false)}
          className="mt-3 text-[0.75rem] font-semibold text-vert underline underline-offset-2"
        >
          Modifier ma demande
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
      <div>
        <p className="text-[0.625rem] uppercase tracking-[0.16em] text-encre/40">{type}</p>
        <p className="mt-1 font-display text-xl leading-tight text-vert">{offre}</p>
        <p className="mt-1 text-[0.75rem] text-encre/50">
          {fcfa(prix)} <span className="text-encre/40">/ {unite}</span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="arrivee" className="label">
            Arrivée
          </label>
          <input id="arrivee" type="date" required className="field" defaultValue="2026-12-12" />
        </div>
        <div>
          <label htmlFor="depart" className="label">
            Départ
          </label>
          <input id="depart" type="date" required className="field" defaultValue="2026-12-14" />
        </div>
      </div>

      <div>
        <label htmlFor="personnes" className="label">
          Voyageurs
        </label>
        <select
          id="personnes"
          value={personnes}
          onChange={(e) => setPersonnes(Number(e.target.value))}
          className="field"
        >
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "personne" : "personnes"}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="label">
          Message au professionnel
        </label>
        <textarea
          id="message"
          rows={2}
          className="field resize-none"
          placeholder="Une question, une contrainte de voyage…"
        />
      </div>

      <div className="rounded-xl bg-sable-100 p-3 text-[0.6875rem] leading-relaxed text-encre/60">
        <p className="flex justify-between">
          <span>Prestation estimée</span>
          <span>{fcfa(prix * personnes)}</span>
        </p>
        <p className="mt-1 flex justify-between text-encre/40">
          <span>Frais et commission</span>
          <span>Calculés avant paiement</span>
        </p>
        <p className="mt-2 text-encre/45">
          Aucun montant n&apos;est débité à l&apos;envoi de la demande. Le paiement n&apos;intervient
          qu&apos;après acceptation.
        </p>
      </div>

      <label className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-encre/55">
        <input type="checkbox" required className="mt-0.5 accent-vert" />
        <span>
          J&apos;accepte les conditions d&apos;annulation de l&apos;offre, affichées avant paiement.
        </span>
      </label>

      <button type="submit" className="btn btn-ocre w-full">
        Envoyer la demande
      </button>
      <p className="text-center text-[0.625rem] text-encre/40">
        Démonstration — aucune demande réelle n&apos;est transmise.
      </p>
    </form>
  );
}
