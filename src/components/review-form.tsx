"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export function ReviewForm({
  reservationId,
  orderId,
  titre,
}: {
  reservationId?: string;
  orderId?: string;
  titre: string;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [note, setNote] = useState(5);
  const [texte, setTexte] = useState("");
  const [etat, setEtat] = useState<"idle" | "envoi" | "ok" | "erreur">("idle");

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEtat("envoi");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setEtat("erreur");
      return;
    }
    const { error } = await supabase.from("reviews").insert({
      user_id: user.id,
      reservation_id: reservationId ?? null,
      order_id: orderId ?? null,
      note,
      titre,
      texte: texte.trim(),
    });
    setEtat(error ? "erreur" : "ok");
  }

  if (!ouvert) {
    return (
      <button type="button" onClick={() => setOuvert(true)} className="text-[0.6875rem] font-semibold text-ocre hover:text-vert">
        Laisser un avis
      </button>
    );
  }

  if (etat === "ok") {
    return <p className="text-[0.6875rem] font-semibold text-vert-600">Merci, votre avis est publié.</p>;
  }

  return (
    <form onSubmit={envoyer} className="mt-2 min-w-52 space-y-2 rounded-lg bg-sable-50 p-2.5">
      <label className="block text-[0.625rem] font-semibold text-encre/55">
        Note
        <select value={note} onChange={(e) => setNote(Number(e.target.value))} className="field mt-1 !py-1.5">
          {[5, 4, 3, 2, 1].map((valeur) => <option key={valeur} value={valeur}>{valeur} / 5</option>)}
        </select>
      </label>
      <textarea required minLength={5} maxLength={2000} value={texte} onChange={(e) => setTexte(e.target.value)} rows={3} className="field resize-none" placeholder={`Votre expérience avec ${titre}`} />
      {etat === "erreur" && <p role="alert" className="text-[0.625rem] text-red-700">L’avis n’a pas pu être enregistré. Il faut une réservation acceptée ou une commande confirmée.</p>}
      <button type="submit" disabled={etat === "envoi"} className="btn btn-primary !px-2.5 !py-1.5 !text-[0.625rem] disabled:opacity-60">{etat === "envoi" ? "Envoi…" : "Publier"}</button>
    </form>
  );
}
