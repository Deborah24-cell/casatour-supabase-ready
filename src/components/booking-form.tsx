"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fcfa } from "@/lib/data";
import { createClient } from "@/lib/supabase/browser";

export function BookingForm({
  offre,
  prix,
  unite,
  type = "Réservation",
  offreSlug,
  prestataireSlug,
}: {
  offre: string;
  prix: number;
  unite: string;
  type?: string;
  offreSlug?: string;
  prestataireSlug?: string;
}) {
  const router = useRouter();
  const [personnes, setPersonnes] = useState(2);
  const [aujourdhui, setAujourdhui] = useState("");
  const [arrivee, setArrivee] = useState("");
  const [depart, setDepart] = useState("");
  const [sansPrestataire, setSansPrestataire] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  // Dates calculées côté navigateur : éviter les valeurs figées qui deviennent passées.
  useEffect(() => {
    const jour = (decalage: number) => {
      const date = new Date();
      date.setDate(date.getDate() + decalage);
      return date.toISOString().slice(0, 10);
    };
    setAujourdhui(jour(0));
    setArrivee(jour(7));
    setDepart(jour(9));
  }, []);

  async function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    const form = new FormData(e.currentTarget);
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

    if (depart < arrivee) {
      setErreur("La date de départ doit être postérieure ou égale à la date d’arrivée.");
      return;
    }

    // La demande est rattachée au prestataire actif propriétaire de l'offre s'il existe.
    // Sinon elle est enregistrée sans destinataire : l'administration l'attribue, ce qui
    // évite de bloquer la réservation tant que le catalogue n'est pas administrable.
    let prestataireId: string | null = null;
    if (prestataireSlug) {
      const { data } = await supabase
        .from("prestataires")
        .select("id")
        .eq("slug", prestataireSlug)
        .eq("statut", "actif")
        .maybeSingle();
      prestataireId = (data as { id: string } | null)?.id ?? null;
    }

    const payload: Record<string, unknown> = {
      user_id: user.id,
      offre_slug: offreSlug ?? offre,
      offre_nom: offre,
      prix_unitaire: prix,
      unite,
      date_arrivee: arrivee,
      date_depart: depart,
      personnes,
      message: String(form.get("message") ?? "").trim() || null,
    };
    if (prestataireId) payload.prestataire_id = prestataireId;
    setSansPrestataire(!prestataireId);

    setChargement(true);
    const { error } = await supabase.from("reservation_requests").insert(payload);
    setChargement(false);

    if (error) {
      setErreur(
        "La demande n’a pas pu être enregistrée. Vérifiez que le schéma Supabase a bien été exécuté.",
      );
      return;
    }
    // Envoi de l'e-mail de confirmation (fire-and-forget)
    const { data: { user: u } } = await supabase.auth.getUser();
    if (u?.email) {
      const prenom = u.user_metadata?.prenom || u.email.split("@")[0];
      fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "confirmation_reservation",
          clientEmail: u.email,
          clientNom: prenom,
          offre,
          destination: offre,
          dateArrivee: arrivee,
          dateDepart: depart,
          voyageurs: personnes,
        }),
      }).catch(() => {});
    }
    setEnvoye(true);
  }

  if (envoye) {
    return (
      <div className="rounded-xl bg-sauge p-4">
        <p className="text-sm font-bold text-vert">Demande enregistrée</p>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-vert-600">
            {sansPrestataire
              ? "Votre demande est enregistrée : l’équipe KasaConnect l’attribue au professionnel de cette offre. Aucun paiement n’a été effectué."
              : "Votre demande a bien été transmise. Aucun paiement n’a été effectué."}
          </p>
        <button
          type="button"
          onClick={() => setEnvoye(false)}
          className="mt-3 text-[0.75rem] font-semibold text-vert underline underline-offset-2"
        >
          Créer une autre demande
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={soumettre} className="space-y-3">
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
          <input
            id="arrivee"
            name="arrivee"
            type="date"
            required
            className="field"
            value={arrivee}
            min={aujourdhui || undefined}
            onChange={(e) => {
              setArrivee(e.target.value);
              if (depart && e.target.value > depart) setDepart(e.target.value);
            }}
          />
        </div>
        <div>
          <label htmlFor="depart" className="label">
            Départ
          </label>
          <input
            id="depart"
            name="depart"
            type="date"
            required
            className="field"
            value={depart}
            min={arrivee || aujourdhui || undefined}
            onChange={(e) => setDepart(e.target.value)}
          />
        </div>
      </div>
      <div>
        <label htmlFor="personnes" className="label">
          Voyageurs
        </label>
        <select
          id="personnes"
          name="personnes"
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
          name="message"
          rows={2}
          className="field resize-none"
          placeholder="Une question, une contrainte de voyage…"
        />
      </div>
      <div className="rounded-xl bg-sable-100 p-3 text-[0.6875rem] text-encre/60">
        <p className="flex justify-between">
          <span>Prestation estimée</span>
          <span>{fcfa(prix * personnes)}</span>
        </p>
        <p className="mt-1 text-encre/40">Aucun montant n’est débité à l’envoi de la demande.</p>
      </div>
      <label className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-encre/55">
        <input type="checkbox" required className="mt-0.5 accent-cuivre" />
        <span>J’accepte les conditions d’annulation de l’offre.</span>
      </label>
      {erreur && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[0.6875rem] text-red-700">
          {erreur}
        </p>
      )}
      <button type="submit" disabled={chargement} className="btn btn-ocre w-full disabled:opacity-60">
        {chargement ? "Enregistrement…" : "Envoyer la demande"}
      </button>
    </form>
  );
}
