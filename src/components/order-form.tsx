"use client";

import { useState } from "react";
import { fcfa } from "@/lib/data";

export function OrderForm({
  produit,
  prix,
  stock,
}: {
  produit: string;
  prix: number;
  stock: number;
}) {
  const [mode, setMode] = useState<"immediate" | "demande">(stock > 0 ? "immediate" : "demande");
  const [quantite, setQuantite] = useState(1);
  const [livraison, setLivraison] = useState("Dakar");
  const [envoye, setEnvoye] = useState(false);
  const frais = livraison === "Dakar" ? 2500 : livraison === "Régions" ? 4500 : 0;

  if (envoye) {
    return (
      <div className="rounded-xl bg-sauge p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-vert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12.5l4.2 4.2L19 6.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {mode === "immediate" ? "Commande simulée" : "Demande simulée"}
        </p>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-vert-600">
          {mode === "immediate"
            ? "Dans la version connectée, la commande serait confirmée après vérification du paiement par le serveur, puis transmise à l'artisan."
            : "Dans la version connectée, l'artisan aurait confirmé la faisabilité ; vous auriez ensuite 24 h pour payer."}
        </p>
        <button
          type="button"
          onClick={() => setEnvoye(false)}
          className="mt-3 text-[0.75rem] font-semibold text-vert underline underline-offset-2"
        >
          Revenir au produit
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
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMode("immediate")}
          disabled={stock === 0}
          className={`rounded-xl border px-3 py-2.5 text-left text-[0.75rem] transition disabled:opacity-40 ${
            mode === "immediate"
              ? "border-vert bg-vert/5 font-semibold text-vert"
              : "border-encre/12 text-encre/60"
          }`}
        >
          Commande immédiate
          <span className="mt-0.5 block text-[0.625rem] font-normal text-encre/45">
            {stock > 0 ? "Expédition sous 3 à 5 jours" : "Stock épuisé"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMode("demande")}
          className={`rounded-xl border px-3 py-2.5 text-left text-[0.75rem] transition ${
            mode === "demande"
              ? "border-vert bg-vert/5 font-semibold text-vert"
              : "border-encre/12 text-encre/60"
          }`}
        >
          Commande sur demande
          <span className="mt-0.5 block text-[0.625rem] font-normal text-encre/45">
            Pièce personnalisée
          </span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="quantite" className="label">
            Quantité
          </label>
          <select
            id="quantite"
            value={quantite}
            onChange={(e) => setQuantite(Number(e.target.value))}
            className="field"
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="livraison" className="label">
            Livraison
          </label>
          <select
            id="livraison"
            value={livraison}
            onChange={(e) => setLivraison(e.target.value)}
            className="field"
          >
            <option>Dakar</option>
            <option>Régions</option>
            <option>International</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl bg-sable-100 p-3 text-[0.75rem] text-encre/65">
        <p className="flex justify-between">
          <span>
            {produit} × {quantite}
          </span>
          <span>{fcfa(prix * quantite)}</span>
        </p>
        <p className="mt-1 flex justify-between text-encre/50">
          <span>Livraison estimée</span>
          <span>{livraison === "International" ? "Via transitaire" : fcfa(frais)}</span>
        </p>
        <p className="mt-2 flex justify-between border-t border-encre/10 pt-2 font-bold text-vert">
          <span>Total indicatif</span>
          <span>{fcfa(prix * quantite + frais)}</span>
        </p>
      </div>

      <button type="submit" className="btn btn-ocre w-full">
        {mode === "immediate" ? "Passer la commande" : "Envoyer la demande"}
      </button>
      <p className="text-center text-[0.625rem] leading-relaxed text-encre/40">
        Démonstration — paiement non connecté. Les pièces internationales sont remises à un
        transitaire, avec preuve de remise.
      </p>
    </form>
  );
}
