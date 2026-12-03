"use client";

import { useEffect, useMemo, useState } from "react";
import { fcfa } from "@/lib/data";
import { createClient } from "@/lib/supabase/browser";

type Statut = "en_attente" | "acceptee" | "refusee" | "annulee" | "payee";
type Reservation = {
  id: string;
  offre_nom: string;
  prix_unitaire: number;
  unite: string;
  date_arrivee: string;
  date_depart: string;
  personnes: number;
  message: string | null;
  statut: Statut;
  created_at: string;
};

const libelles: Record<Statut, { label: string; classe: string }> = {
  en_attente: { label: "En attente", classe: "bg-ocre-100 text-ocre" },
  acceptee: { label: "Acceptée", classe: "bg-sauge text-vert-600" },
  refusee: { label: "Refusée", classe: "bg-encre/8 text-encre/50" },
  annulee: { label: "Annulée", classe: "bg-red-50 text-red-700" },
  payee: { label: "Payée", classe: "bg-marine text-sable" },
};

export function AdminReservations() {
  const supabase = useMemo(() => createClient(), []);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function charger() {
      const { data, error } = await supabase
        .from("reservation_requests")
        .select("id, offre_nom, prix_unitaire, unite, date_arrivee, date_depart, personnes, message, statut, created_at")
        .order("created_at", { ascending: false });
      if (error) setErreur("Les réservations ne peuvent pas être chargées. Vérifiez les politiques RLS.");
      else setReservations((data ?? []) as Reservation[]);
      setChargement(false);
    }
    void charger();
  }, [supabase]);

  async function changerStatut(id: string, statut: Statut) {
    setErreur("");
    const { error } = await supabase.from("reservation_requests").update({ statut }).eq("id", id);
    if (error) {
      setErreur("Le statut n’a pas pu être enregistré. Vérifiez le schéma Supabase.");
      return;
    }
    setReservations((items) => items.map((item) => (item.id === id ? { ...item, statut } : item)));
    setMessage(`Réservation ${libelles[statut].label.toLowerCase()}.`);
    window.setTimeout(() => setMessage(""), 5000);
  }

  if (chargement) return <p className="m-2 rounded border border-dashed border-encre/15 px-4 py-6 text-center text-[0.75rem] text-encre/45">Chargement des réservations…</p>;
  if (erreur && reservations.length === 0) return <p role="alert" className="m-2 rounded bg-red-50 px-4 py-3 text-[0.75rem] text-red-700">{erreur}</p>;
  if (reservations.length === 0) return <p className="m-2 rounded border border-dashed border-encre/15 px-4 py-6 text-center text-[0.75rem] text-encre/45">Aucune réservation enregistrée pour le moment.</p>;

  return (
    <div>
      {(message || erreur) && <p role={erreur ? "alert" : undefined} className={`mx-2 mb-2 rounded px-3.5 py-2.5 text-[0.75rem] ${erreur ? "bg-red-50 text-red-700" : "bg-sauge text-vert-600"}`}>{erreur || message}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[48rem] border-collapse text-left text-[0.75rem]">
          <thead><tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.12em] text-encre/40"><th className="px-3 py-2.5 font-semibold">Offre</th><th className="px-3 py-2.5 font-semibold">Dates</th><th className="px-3 py-2.5 font-semibold">Montant</th><th className="px-3 py-2.5 font-semibold">Statut</th><th className="px-3 py-2.5 text-right font-semibold">Action</th></tr></thead>
          <tbody>
            {reservations.map((reservation) => {
              const statut = libelles[reservation.statut];
              return <tr key={reservation.id} className="border-b border-encre/8 transition-colors last:border-0 hover:bg-sable-50/70">
                <td className="px-3 py-3 align-top"><p className="font-semibold text-vert">{reservation.offre_nom}</p><p className="mt-0.5 text-[0.625rem] text-encre/40">{reservation.personnes} personne{reservation.personnes > 1 ? "s" : ""} · réf. {reservation.id.slice(0, 8)}</p></td>
                <td className="whitespace-nowrap px-3 py-3 align-top text-[0.6875rem] text-encre/55">{new Date(reservation.date_arrivee).toLocaleDateString("fr-FR")} – {new Date(reservation.date_depart).toLocaleDateString("fr-FR")}</td>
                <td className="whitespace-nowrap px-3 py-3 align-top font-semibold text-vert">{fcfa(reservation.prix_unitaire * reservation.personnes)}</td>
                <td className="px-3 py-3 align-top"><span className={`inline-flex whitespace-nowrap rounded px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em] ${statut.classe}`}>{statut.label}</span></td>
                <td className="px-3 py-3 text-right align-top"><select value={reservation.statut} onChange={(event) => void changerStatut(reservation.id, event.target.value as Statut)} aria-label={`Statut de la réservation ${reservation.offre_nom}`} className="rounded border border-encre/15 bg-surface px-2 py-1.5 text-[0.6875rem] text-encre/70 outline-none transition-colors hover:border-vert/40 focus:border-vert/50"><option value="en_attente">En attente</option><option value="acceptee">Acceptée</option><option value="refusee">Refusée</option><option value="annulee">Annulée</option><option value="payee">Payée</option></select></td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
