"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

type Offre = {
  id: string;
  slug: string;
  kind: "destination" | "guide" | "hebergement" | "activite" | "artisan";
  nom: string;
  description: string;
  lieu: string;
  prix: number;
  unite: string;
  image_url: string | null;
  prestataire_slug: string | null;
  actif: boolean;
};

const vide: Omit<Offre, "id"> = {
  slug: "",
  kind: "activite",
  nom: "",
  description: "",
  lieu: "",
  prix: 0,
  unite: "personne",
  image_url: null,
  prestataire_slug: null,
  actif: true,
};

export function AdminCatalogue() {
  const supabase = useMemo(() => createClient(), []);
  const [offres, setOffres] = useState<Offre[]>([]);
  const [formulaire, setFormulaire] = useState(vide);
  const [edition, setEdition] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function charger() {
      const { data, error } = await supabase
        .from("catalogue_offres")
        .select("id, slug, kind, nom, description, lieu, prix, unite, image_url, prestataire_slug, actif")
        .order("kind")
        .order("nom");
      if (error) setErreur("Le catalogue ne peut pas être chargé.");
      else setOffres((data ?? []) as Offre[]);
      setChargement(false);
    }
    void charger();
  }, [supabase]);

  async function enregistrer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur("");
    setMessage("");
    const payload = {
      ...formulaire,
      slug: formulaire.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      nom: formulaire.nom.trim(),
    };
    if (!payload.slug || !payload.nom) {
      setErreur("Le nom et le slug sont requis.");
      return;
    }
    const requete = edition
      ? supabase.from("catalogue_offres").update(payload).eq("id", edition).select().single()
      : supabase.from("catalogue_offres").insert(payload).select().single();
    const { data, error } = await requete;
    if (error) {
      setErreur("Impossible d’enregistrer cette offre.");
      return;
    }
    const offre = data as Offre;
    setOffres((items) => edition ? items.map((item) => item.id === edition ? offre : item) : [offre, ...items]);
    setFormulaire(vide);
    setEdition(null);
    setMessage("Offre enregistrée.");
  }

  function modifier(offre: Offre) {
    setEdition(offre.id);
    setFormulaire({
      slug: offre.slug,
      kind: offre.kind,
      nom: offre.nom,
      description: offre.description,
      lieu: offre.lieu,
      prix: offre.prix,
      unite: offre.unite,
      image_url: offre.image_url,
      prestataire_slug: offre.prestataire_slug,
      actif: offre.actif,
    });
  }

  async function supprimer(id: string) {
    if (!window.confirm("Supprimer définitivement cette offre du catalogue ?")) return;
    const { error } = await supabase.from("catalogue_offres").delete().eq("id", id);
    if (error) setErreur("Impossible de supprimer cette offre.");
    else {
      setOffres((items) => items.filter((item) => item.id !== id));
      setMessage("Offre supprimée.");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_19rem]">
      <div className="min-w-0">
        {(message || erreur) && (
          <p role={erreur ? "alert" : undefined} className={`mb-3 rounded-lg px-3 py-2 text-[0.75rem] ${erreur ? "bg-red-50 text-red-700" : "bg-sauge text-vert"}`}>
            {erreur || message}
          </p>
        )}
        {chargement ? (
          <p className="rounded border border-dashed border-encre/15 px-4 py-6 text-center text-[0.75rem] text-encre/45">Chargement du catalogue…</p>
        ) : offres.length === 0 ? (
          <p className="rounded border border-dashed border-encre/15 px-4 py-6 text-center text-[0.75rem] text-encre/45">Aucune offre enregistrée.</p>
        ) : (
          <div className="divide-y divide-encre/8">
            {offres.map((offre) => (
              <div key={offre.id} className="flex items-center gap-3 py-3">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${offre.actif ? "bg-vert" : "bg-encre/20"}`} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.78rem] font-bold text-encre">{offre.nom}</p>
                  <p className="mt-0.5 text-[0.65rem] text-encre/45">{offre.kind} · {offre.lieu || "Lieu à définir"} · {offre.prix} FCFA / {offre.unite}</p>
                </div>
                <button type="button" onClick={() => modifier(offre)} className="rounded-lg border border-encre/10 px-2.5 py-1.5 text-[0.65rem] font-semibold text-vert hover:border-vert/30">Modifier</button>
                <button type="button" onClick={() => void supprimer(offre.id)} className="rounded-lg px-2 py-1.5 text-[0.65rem] font-semibold text-red-600 hover:bg-red-50">Supprimer</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={enregistrer} className="space-y-2.5 rounded-xl bg-sable-50 p-4">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-encre/50">{edition ? "Modifier l’offre" : "Nouvelle offre"}</p>
        <input className="field" placeholder="Nom" value={formulaire.nom} onChange={(event) => setFormulaire({ ...formulaire, nom: event.target.value })} required />
        <input className="field" placeholder="Slug" value={formulaire.slug} onChange={(event) => setFormulaire({ ...formulaire, slug: event.target.value })} required />
        <select className="field" value={formulaire.kind} onChange={(event) => setFormulaire({ ...formulaire, kind: event.target.value as Offre["kind"] })}>
          <option value="activite">Activité</option><option value="destination">Destination</option><option value="guide">Guide</option><option value="hebergement">Hébergement</option><option value="artisan">Artisan</option>
        </select>
        <input className="field" placeholder="Lieu" value={formulaire.lieu} onChange={(event) => setFormulaire({ ...formulaire, lieu: event.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <input className="field" type="number" min="0" placeholder="Prix" value={formulaire.prix} onChange={(event) => setFormulaire({ ...formulaire, prix: Number(event.target.value) })} />
          <input className="field" placeholder="Unité" value={formulaire.unite} onChange={(event) => setFormulaire({ ...formulaire, unite: event.target.value })} />
        </div>
        <input className="field" placeholder="Slug prestataire" value={formulaire.prestataire_slug ?? ""} onChange={(event) => setFormulaire({ ...formulaire, prestataire_slug: event.target.value || null })} />
        <textarea className="field resize-none" rows={3} placeholder="Description" value={formulaire.description} onChange={(event) => setFormulaire({ ...formulaire, description: event.target.value })} />
        <label className="flex items-center gap-2 text-[0.7rem] text-encre/60">
          <input type="checkbox" checked={formulaire.actif} onChange={(event) => setFormulaire({ ...formulaire, actif: event.target.checked })} />
          Offre active
        </label>
        <button type="submit" className="btn btn-ocre w-full">{edition ? "Enregistrer" : "Ajouter"}</button>
        {edition && <button type="button" onClick={() => { setEdition(null); setFormulaire(vide); }} className="btn btn-ghost w-full">Annuler</button>}
      </form>
    </div>
  );
}
