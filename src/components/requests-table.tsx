"use client";

import { useState } from "react";
import { demandes, fcfa, type Demande } from "@/lib/data";

type Statut = Demande["statut"];

const libelles: Record<Statut, { label: string; classe: string }> = {
  attente: { label: "En attente", classe: "bg-ocre-100 text-ocre" },
  acceptee: { label: "Acceptée", classe: "bg-sauge text-vert-600" },
  refusee: { label: "Refusée", classe: "bg-encre/8 text-encre/50" },
};

export function RequestsTable({ limite }: { limite?: number }) {
  const [lignes, setLignes] = useState(demandes);
  const [message, setMessage] = useState("");

  function decider(id: string, statut: Statut) {
    setLignes((liste) => liste.map((l) => (l.id === id ? { ...l, statut } : l)));
    const ligne = lignes.find((l) => l.id === id);
    setMessage(
      statut === "acceptee"
        ? `${ligne?.id} acceptée. Le client dispose de 24 h pour payer ; sans paiement, la demande expirera.`
        : `${ligne?.id} refusée. Le client est notifié et aucune somme n'est prélevée.`,
    );
    window.setTimeout(() => setMessage(""), 6000);
  }

  const affichees = limite ? lignes.slice(0, limite) : lignes;

  return (
    <div>
      {message && (
        <p className="mb-3 rounded-lg bg-sauge px-3.5 py-2.5 text-[0.75rem] leading-relaxed text-vert-600">
          {message} <span className="text-vert-600/60">(simulation locale)</span>
        </p>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[42rem] border-collapse text-left text-[0.75rem]">
          <thead>
            <tr className="border-b border-encre/10 text-[0.625rem] uppercase tracking-wider text-encre/40">
              <th className="pb-2.5 pr-3 font-semibold">Référence</th>
              <th className="pb-2.5 pr-3 font-semibold">Client & prestation</th>
              <th className="pb-2.5 pr-3 font-semibold">Dates</th>
              <th className="pb-2.5 pr-3 text-right font-semibold">Montant</th>
              <th className="pb-2.5 pr-3 font-semibold">Statut</th>
              <th className="pb-2.5 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {affichees.map((ligne) => (
              <tr key={ligne.id} className="border-b border-encre/8 last:border-0">
                <td className="py-3 pr-3 align-top">
                  <span className="font-semibold text-vert">{ligne.id}</span>
                  <span className="mt-0.5 block text-[0.5625rem] uppercase tracking-wider text-encre/35">
                    {ligne.type}
                  </span>
                </td>
                <td className="py-3 pr-3 align-top">
                  <p className="font-medium text-encre/80">{ligne.client}</p>
                  <p className="mt-0.5 text-[0.6875rem] text-encre/45">{ligne.prestation}</p>
                </td>
                <td className="py-3 pr-3 align-top text-encre/60">
                  {ligne.dates}
                  <span className="mt-0.5 block text-[0.625rem] text-encre/40">{ligne.delai}</span>
                </td>
                <td className="py-3 pr-3 text-right align-top font-semibold text-vert">
                  {fcfa(ligne.montant)}
                </td>
                <td className="py-3 pr-3 align-top">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[0.5625rem] font-bold uppercase tracking-wider ${libelles[ligne.statut].classe}`}
                  >
                    {libelles[ligne.statut].label}
                  </span>
                </td>
                <td className="py-3 align-top text-right">
                  {ligne.statut === "attente" ? (
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => decider(ligne.id, "acceptee")}
                        className="rounded-full bg-marine px-2.5 py-1 text-[0.625rem] font-semibold text-sable transition hover:bg-marine-600"
                      >
                        Accepter
                      </button>
                      <button
                        type="button"
                        onClick={() => decider(ligne.id, "refusee")}
                        className="rounded-full border border-encre/15 px-2.5 py-1 text-[0.625rem] font-semibold text-encre/55 transition hover:border-ocre hover:text-ocre"
                      >
                        Refuser
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => decider(ligne.id, "attente")}
                      className="text-[0.625rem] font-semibold text-encre/35 underline underline-offset-2 hover:text-vert"
                    >
                      Rouvrir
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
