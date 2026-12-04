"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fcfa } from "@/lib/data";
import { createClient } from "@/lib/supabase/browser";

export function OrderForm({
  produit,
  prix,
  stock,
  produitSlug,
  prestataireSlug,
}: {
  produit: string;
  prix: number;
  stock: number;
  produitSlug?: string;
  prestataireSlug?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"immediate" | "demande">(stock > 0 ? "immediate" : "demande");
  const [quantite, setQuantite] = useState(1);
  const [livraison, setLivraison] = useState("Dakar");
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [sansPrestataire, setSansPrestataire] = useState(false);
  const frais = livraison === "Dakar" ? 2500 : livraison === "Régions" ? 4500 : 0;

  async function soumettre(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push(
        `/connexion?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`,
      );
      return;
    }

    // La commande est rattachée à l'artisan actif propriétaire du produit s'il existe.
    // Sinon elle reste sans destinataire et l'administration l'attribue.
    let prestataireId: string | null = null;
    if (prestataireSlug) {
      const { data } = await supabase
        .from("prestataires")
        .select("id")
        .eq("slug", prestataireSlug)
        .eq("metier", "artisan")
        .eq("statut", "actif")
        .maybeSingle();
      prestataireId = (data as { id: string } | null)?.id ?? null;
    }

    const payload: Record<string, unknown> = {
      user_id: user.id,
      produit_slug: produitSlug ?? produit,
      produit_nom: produit,
      quantite,
      prix_unitaire: prix,
      livraison,
      mode,
    };
    if (prestataireId) payload.prestataire_id = prestataireId;
    setSansPrestataire(!prestataireId);

    setChargement(true);
    const { error } = await supabase.from("product_orders").insert(payload);
    setChargement(false);

    if (error) {
      setErreur(
        "La commande n’a pas pu être enregistrée. Vérifiez que la migration 0003 a bien été exécutée dans Supabase.",
      );
      return;
    }

    setEnvoye(true);
  }

  if (envoye) {
    return (
      <div className="rounded-xl bg-sauge p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-vert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12.5l4.2 4.2L19 6.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {mode === "immediate" ? "Commande enregistrée" : "Demande enregistrée"}
        </p>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-vert-600">
          {mode === "immediate"
            ? "L’artisan reçoit la commande dans son espace et peut la confirmer. Aucun paiement n’est débité à cette étape."
            : "L’artisan examine la faisabilité de la pièce personnalisée. Sa réponse arrive dans votre espace voyageur, rubrique Commandes."}
          {sansPrestataire && (
            <>
              {" "}
              L’équipe KasaConnect attribue la commande à l’artisan de ce produit, qui la confirme ensuite.
            </>
          )}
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
    <form onSubmit={soumettre} className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMode("immediate")}
          disabled={stock === 0}
          className={`rounded-xl border px-3 py-2.5 text-left text-[0.75rem] transition disabled:opacity-40 ${
            mode === "immediate"
              ? "border-vert bg-marine/5 font-semibold text-vert"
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
              ? "border-vert bg-marine/5 font-semibold text-vert"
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

      {erreur && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[0.6875rem] text-red-700">
          {erreur}
        </p>
      )}

      <button type="submit" disabled={chargement} className="btn btn-ocre w-full disabled:opacity-60">
        {chargement
          ? "Enregistrement…"
          : mode === "immediate"
            ? "Passer la commande"
            : "Envoyer la demande"}
      </button>
      <p className="text-center text-[0.625rem] leading-relaxed text-encre/40">
        Aucun paiement n’est débité à cette étape. L’artisan confirme la commande, puis vous réglez
        directement avec lui.
      </p>
    </form>
  );
}
