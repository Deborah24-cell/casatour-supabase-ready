"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type PublicationModeree = {
  id: string;
  auteur: string;
  texte: string;
  images: string[] | null;
  video_url: string | null;
  created_at: string;
};

/** Chemin Storage à partir d'une URL publique du bucket « communaute ». */
function cheminStorage(url: string) {
  const marqueur = "/communaute/";
  const index = url.indexOf(marqueur);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marqueur.length).split(/[?#]/)[0]);
}

export function AdminModerationPublications() {
  const [publications, setPublications] = useState<PublicationModeree[]>([]);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const configure = isSupabaseConfigured();

  useEffect(() => {
    if (!configure) {
      setChargement(false);
      return;
    }
    let annule = false;
    const supabase = createClient();
    supabase
      .from("community_posts")
      .select("id, auteur, texte, images, video_url, created_at")
      .order("created_at", { ascending: false })
      .limit(30)
      .then(({ data, error }) => {
        if (annule) return;
        if (error) setMessage({ type: "erreur", texte: `Lecture impossible : ${error.message}` });
        else setPublications((data ?? []) as PublicationModeree[]);
        setChargement(false);
      });
    return () => {
      annule = true;
    };
  }, [configure]);

  async function supprimer(publication: PublicationModeree) {
    if (!window.confirm(`Supprimer la publication de ${publication.auteur} ? Cette action est définitive.`)) {
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.from("community_posts").delete().eq("id", publication.id);
    if (error) {
      setMessage({ type: "erreur", texte: `Suppression impossible : ${error.message}` });
      return;
    }
    const chemins = [
      ...(publication.images ?? []).map(cheminStorage),
      cheminStorage(publication.video_url ?? ""),
    ].filter((chemin): chemin is string => Boolean(chemin));
    if (chemins.length > 0) {
      const { error: erreurFichiers } = await supabase.storage.from("communaute").remove(chemins);
      if (erreurFichiers) {
        setMessage({
          type: "erreur",
          texte: `Publication supprimée, mais fichiers non nettoyés : ${erreurFichiers.message}`,
        });
        setPublications((liste) => liste.filter((p) => p.id !== publication.id));
        return;
      }
    }
    setPublications((liste) => liste.filter((p) => p.id !== publication.id));
    setMessage({ type: "succes", texte: "Publication et fichiers supprimés." });
  }

  if (!configure) {
    return (
      <p className="text-[0.75rem] text-encre/45">
        Supabase n’est pas configuré : la modération des publications sera disponible dès que les
        variables d’environnement seront renseignées.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {message && (
        <p
          role={message.type === "erreur" ? "alert" : "status"}
          className={`rounded-lg px-3 py-2 text-[0.75rem] ${
            message.type === "erreur" ? "bg-red-50 text-red-700" : "bg-sauge text-vert-600"
          }`}
        >
          {message.texte}
        </p>
      )}
      {chargement ? (
        <p className="text-[0.75rem] text-encre/45">Chargement des publications…</p>
      ) : publications.length === 0 ? (
        <p className="text-[0.75rem] text-encre/45">Aucune publication à modérer.</p>
      ) : (
        <ul className="divide-y divide-encre/8">
          {publications.map((publication) => (
            <li key={publication.id} className="flex items-start gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[0.8125rem] font-semibold text-encre">{publication.auteur}</p>
                <p className="mt-0.5 line-clamp-2 text-[0.75rem] leading-relaxed text-encre/55">
                  {publication.texte || "(sans texte)"}
                </p>
                <p className="mt-1 text-[0.625rem] text-encre/35">
                  {new Date(publication.created_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                  {publication.images && publication.images.length > 0
                    ? ` · ${publication.images.length} photo(s)`
                    : ""}
                  {publication.video_url ? " · vidéo" : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => supprimer(publication)}
                className="shrink-0 rounded-md border border-red-200 px-2.5 py-1 text-[0.6875rem] font-semibold text-red-700 transition hover:bg-red-50"
              >
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
