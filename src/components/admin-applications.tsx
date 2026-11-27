"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

type Statut = "en_attente" | "acceptee" | "refusee" | "complement";
type Candidature = {
  id: string;
  metier: string;
  nom: string;
  ville: string;
  email: string;
  telephone: string | null;
  experience: string;
  statut: Statut;
  created_at: string;
};

const libelles: Record<Statut, { label: string; classe: string }> = {
  en_attente: { label: "À examiner", classe: "bg-sauge text-vert-600" },
  acceptee: { label: "Acceptée", classe: "bg-vert text-sable" },
  refusee: { label: "Refusée", classe: "bg-encre/8 text-encre/50" },
  complement: { label: "Complément demandé", classe: "bg-ocre-100 text-ocre" },
};

export function AdminApplications() {
  const [candidatures, setCandidatures] = useState<Candidature[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    async function charger() {
      const { data, error } = await supabase
        .from("professional_applications")
        .select("id, metier, nom, ville, email, telephone, experience, statut, created_at")
        .order("created_at", { ascending: false });
      if (error) setErreur("Les candidatures ne peuvent pas être chargées. Vérifiez les politiques RLS.");
      else setCandidatures((data ?? []) as Candidature[]);
      setChargement(false);
    }
    void charger();
  }, [supabase]);

  async function changerStatut(id: string, statut: Statut) {
    setErreur("");
    const { error } = await supabase.from("professional_applications").update({ statut }).eq("id", id);
    if (error) {
      setErreur("La décision n’a pas été enregistrée. Vérifiez que les nouvelles politiques RLS ont été exécutées.");
      return;
    }
    setCandidatures((items) => items.map((item) => (item.id === id ? { ...item, statut } : item)));
    setMessage(`Candidature ${libelles[statut].label.toLowerCase()}.`);
    window.setTimeout(() => setMessage(""), 5000);
  }

  if (chargement) return <p className="rounded-xl bg-sable-100 px-4 py-3 text-[0.75rem] text-encre/55">Chargement des candidatures…</p>;
  if (erreur && candidatures.length === 0) return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[0.75rem] text-red-700">{erreur}</p>;
  if (candidatures.length === 0) return <p className="rounded-xl bg-sable-100 px-4 py-3 text-[0.75rem] text-encre/55">Aucune candidature enregistrée pour le moment.</p>;

  return (
    <div>
      {(message || erreur) && <p role={erreur ? "alert" : undefined} className={`mb-3 rounded-lg px-3.5 py-2.5 text-[0.75rem] ${erreur ? "bg-red-50 text-red-700" : "bg-sauge text-vert-600"}`}>{erreur || message}</p>}
      <div className="space-y-3">
        {candidatures.map((candidature) => {
          const statut = libelles[candidature.statut];
          return (
            <div key={candidature.id} className="rounded-xl border border-encre/10 p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[0.8125rem] font-semibold text-vert">{candidature.nom}</p>
                  <p className="mt-0.5 text-[0.6875rem] text-encre/45">{candidature.metier} · {candidature.ville}</p>
                  <p className="mt-1 text-[0.625rem] text-encre/40">{candidature.email}{candidature.telephone ? ` · ${candidature.telephone}` : ""}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[0.5625rem] font-semibold ${statut.classe}`}>{statut.label}</span>
              </div>
              <p className="mt-3 border-t border-encre/8 pt-2.5 text-[0.6875rem] leading-relaxed text-encre/55">{candidature.experience}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.625rem] text-encre/40">
                <span>Déposée le {new Date(candidature.created_at).toLocaleDateString("fr-FR")}</span>
                <span className="flex gap-1.5">
                  <button type="button" onClick={() => void changerStatut(candidature.id, "acceptee")} className="rounded-full bg-vert px-2.5 py-1 font-semibold text-sable transition hover:bg-vert-600">Valider</button>
                  <button type="button" onClick={() => void changerStatut(candidature.id, "complement")} className="rounded-full border border-encre/15 px-2.5 py-1 font-semibold text-encre/55 transition hover:border-ocre hover:text-ocre">Complément</button>
                  <button type="button" onClick={() => void changerStatut(candidature.id, "refusee")} className="rounded-full border border-encre/15 px-2.5 py-1 font-semibold text-encre/55 transition hover:border-red-300 hover:text-red-700">Refuser</button>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
