"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fcfa } from "@/lib/data";
import { createClient } from "@/lib/supabase/browser";
import { MessagesFil } from "@/components/messages-fil";

type Statut = "en_attente" | "confirmee" | "refusee" | "annulee" | "livree";

type Commande = {
  id: string;
  produit_slug: string;
  produit_nom: string;
  quantite: number;
  prix_unitaire: number;
  livraison: string;
  mode: "immediate" | "demande";
  statut: Statut;
  message: string | null;
  reponse_artisan: string | null;
  created_at: string;
  client_nom: string | null;
  client_email: string | null;
  client_telephone: string | null;
};

const statuts: Record<Statut, { label: string; classe: string }> = {
  en_attente: { label: "En attente", classe: "bg-ocre-100 text-ocre" },
  confirmee: { label: "Confirmée", classe: "bg-sauge text-vert-600" },
  refusee: { label: "Refusée", classe: "bg-encre/8 text-encre/50" },
  annulee: { label: "Annulée", classe: "bg-red-50 text-red-700" },
  livree: { label: "Livrée", classe: "bg-marine text-sable" },
};

function dateLisible(valeur: string | null | undefined) {
  if (!valeur) return "—";
  const date = new Date(valeur.length === 10 ? `${valeur}T12:00:00` : valeur);
  if (Number.isNaN(date.getTime())) return valeur;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function PrestataireCommandes() {
  const supabase = useMemo(() => createClient(), []);
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [action, setAction] = useState<{
    id: string;
    statut: "confirmee" | "refusee" | "livree";
  } | null>(null);
  const [reponse, setReponse] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const charger = useCallback(async () => {
    setChargement(true);
    const { data, error } = await supabase.rpc("commandes_artisan");
    if (error) {
      setErreur(
        "Les commandes reçues ne peuvent pas être chargées. Vérifiez que la migration 0003 a été exécutée dans Supabase.",
      );
      setCommandes([]);
    } else {
      setErreur("");
      setCommandes((data ?? []) as Commande[]);
    }
    setChargement(false);
  }, [supabase]);

  useEffect(() => {
    void charger();
  }, [charger]);

  async function confirmer() {
    if (!action) return;

    setEnvoi(true);
    const { error } = await supabase.rpc("decider_commande", {
      p_id: action.id,
      p_statut: action.statut,
      p_reponse: reponse.trim() || null,
    });
    setEnvoi(false);

    if (error) {
      setErreur("La décision n’a pas pu être enregistrée. " + error.message);
      return;
    }

    setMessage(
      action.statut === "confirmee"
        ? "Commande confirmée. Le voyageur reçoit une notification."
        : action.statut === "livree"
          ? "Commande marquée comme livrée. Le voyageur reçoit une notification."
          : "Commande refusée. Le voyageur reçoit une notification.",
    );
    setAction(null);
    setReponse("");
    await charger();
    window.setTimeout(() => setMessage(""), 6000);
  }

  const enAttente = commandes.filter((c) => c.statut === "en_attente").length;

  if (chargement) {
    return <p className="px-4 py-6 text-[0.75rem] text-encre/45">Chargement des commandes…</p>;
  }

  if (erreur && commandes.length === 0) {
    return (
      <p
        role="alert"
        className="m-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[0.75rem] leading-relaxed text-amber-800"
      >
        {erreur}
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-encre/10 px-4 py-2.5">
        <p className="text-[0.6875rem] text-encre/45">
          {commandes.length} commande{commandes.length > 1 ? "s" : ""} reçue
          {commandes.length > 1 ? "s" : ""}
          {enAttente > 0 ? ` · ${enAttente} en attente de votre réponse` : ""}
        </p>
        <button
          type="button"
          onClick={() => void charger()}
          className="text-[0.6875rem] font-semibold text-encre/45 underline underline-offset-2 hover:text-vert"
        >
          Actualiser
        </button>
      </div>

      {message && (
        <p className="mx-4 mt-3 rounded-lg bg-sauge px-3.5 py-2.5 text-[0.75rem] leading-relaxed text-vert-600">
          {message}
        </p>
      )}
      {erreur && commandes.length > 0 && (
        <p role="alert" className="mx-4 mt-3 rounded-lg bg-red-50 px-3.5 py-2.5 text-[0.75rem] text-red-700">
          {erreur}
        </p>
      )}

      {commandes.length === 0 ? (
        <div className="px-4 py-8 text-center">
          <p className="text-[0.8125rem] font-semibold text-vert">Aucune commande pour le moment.</p>
          <p className="mt-1 text-[0.75rem] text-encre/50">
            Les commandes passées depuis vos produits apparaîtront ici automatiquement.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[56rem] border-collapse text-left text-[0.75rem]">
            <thead>
              <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.12em] text-encre/40">
                <th className="px-4 py-2.5 font-semibold">Client</th>
                <th className="px-3 py-2.5 font-semibold">Produit</th>
                <th className="px-3 py-2.5 font-semibold">Livraison</th>
                <th className="px-3 py-2.5 text-right font-semibold">Montant</th>
                <th className="px-3 py-2.5 font-semibold">Statut</th>
                <th className="px-4 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {commandes.map((commande) => {
                const statut = statuts[commande.statut] ?? {
                  label: commande.statut,
                  classe: "bg-sable-100 text-encre/50",
                };
                const enCours = action?.id === commande.id;
                return (
                  <tr key={commande.id} className="border-b border-encre/8 last:border-0">
                    <td className="px-4 py-3 align-top">
                      <p className="font-semibold text-vert">
                        {commande.client_nom || "Voyageur KasaConnect"}
                      </p>
                      <p className="mt-0.5 text-[0.625rem] text-encre/45">
                        {commande.client_email || "—"}
                      </p>
                      {commande.client_telephone && (
                        <p className="text-[0.625rem] text-encre/45">
                          {commande.client_telephone}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <p className="font-medium text-encre/80">{commande.produit_nom}</p>
                      <p className="mt-0.5 text-[0.5625rem] uppercase tracking-[0.08em] text-encre/35">
                        Réf. {commande.id.slice(0, 8)} · {commande.quantite} pièce
                        {commande.quantite > 1 ? "s" : ""} ·{" "}
                        {commande.mode === "immediate" ? "commande" : "sur demande"}
                      </p>
                      {commande.message && (
                        <p className="mt-1 max-w-xs text-[0.6875rem] italic leading-relaxed text-encre/50">
                          « {commande.message} »
                        </p>
                      )}
                      {commande.reponse_artisan && (
                        <p className="mt-1 max-w-xs text-[0.6875rem] leading-relaxed text-vert-600">
                          Votre réponse : {commande.reponse_artisan}
                        </p>
                      )}
                      <MessagesFil commandeId={commande.id} titre={commande.produit_nom} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 align-top text-[0.6875rem] text-encre/55">
                      {commande.livraison}
                      <span className="mt-0.5 block text-[0.625rem] text-encre/35">
                        Reçue le {dateLisible(commande.created_at)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right align-top font-semibold text-vert">
                      {fcfa(commande.prix_unitaire * commande.quantite)}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <span
                        className={`inline-flex whitespace-nowrap rounded px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em] ${statut.classe}`}
                      >
                        {statut.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      {commande.statut === "en_attente" ? (
                        <div className="inline-flex flex-wrap justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setAction({ id: commande.id, statut: "confirmee" });
                              setReponse("");
                            }}
                            className="rounded-full bg-marine px-2.5 py-1 text-[0.625rem] font-semibold text-sable transition hover:bg-marine-600"
                          >
                            Confirmer
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAction({ id: commande.id, statut: "refusee" });
                              setReponse("");
                            }}
                            className="rounded-full border border-encre/15 px-2.5 py-1 text-[0.625rem] font-semibold text-encre/55 transition hover:border-ocre hover:text-ocre"
                          >
                            Refuser
                          </button>
                        </div>
                      ) : commande.statut === "confirmee" ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAction({ id: commande.id, statut: "livree" });
                            setReponse("");
                          }}
                          className="rounded-full bg-marine px-2.5 py-1 text-[0.625rem] font-semibold text-sable transition hover:bg-marine-600"
                        >
                          Marquer livrée
                        </button>
                      ) : (
                        <span className="text-[0.625rem] text-encre/35">
                          {commande.statut === "livree" ? "Livrée" : "Traitée"}
                        </span>
                      )}

                      {enCours && (
                        <div className="mt-2 rounded-lg border border-encre/12 bg-sable-100 p-2 text-left">
                          <p className="text-[0.625rem] font-semibold text-vert">
                            {action.statut === "confirmee"
                              ? "Confirmer la commande"
                              : action.statut === "livree"
                                ? "Confirmer la livraison"
                                : "Confirmer le refus"}
                          </p>
                          <textarea
                            value={reponse}
                            onChange={(e) => setReponse(e.target.value)}
                            rows={2}
                            placeholder="Message au voyageur (optionnel)"
                            className="field mt-1.5 resize-none !text-[0.6875rem]"
                          />
                          <div className="mt-1.5 flex gap-1">
                            <button
                              type="button"
                              disabled={envoi}
                              onClick={() => void confirmer()}
                              className="rounded-full bg-marine px-2.5 py-1 text-[0.625rem] font-semibold text-sable disabled:opacity-50"
                            >
                              {envoi ? "Envoi…" : "Confirmer"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setAction(null)}
                              className="rounded-full border border-encre/15 px-2.5 py-1 text-[0.625rem] font-semibold text-encre/55"
                            >
                              Annuler
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="border-t border-encre/10 px-4 py-3 text-[0.625rem] leading-relaxed text-encre/40">
        Une décision est immédiate et notifie le voyageur. Aucun paiement n’est traité par cette
        version.
      </p>
    </div>
  );
}
