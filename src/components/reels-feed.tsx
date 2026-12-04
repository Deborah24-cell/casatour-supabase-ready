"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Reel } from "@/lib/community-reels";
import { tempsRestant } from "@/lib/community-reels";
import { createClient as creerClientSupabase } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function ReelsFeed({ reelsInitiaux }: { reelsInitiaux: Reel[] }) {
  const [reels, setReels] = useState<Reel[]>(reelsInitiaux);
  const [texte, setTexte] = useState("");
  const [lieu, setLieu] = useState("");
  const [media, setMedia] = useState<string | null>(null);
  const [mediaFichier, setMediaFichier] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
  const [mediaErreur, setMediaErreur] = useState("");
  const [compte, setCompte] = useState<{ auteur: string; initiales: string } | null>(null);
  const [utilisateurId, setUtilisateurId] = useState<string | null>(null);
  const [estAdmin, setEstAdmin] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [statut, setStatut] = useState<{ type: "succes" | "erreur" | "info"; texte: string } | null>(null);
  const fichierRef = useRef<HTMLInputElement>(null);
  const supabaseActif = isSupabaseConfigured();

  useEffect(() => {
    if (!supabaseActif) return;
    let annule = false;
    const supabase = creerClientSupabase();
    supabase.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (!u || annule) return;
      setUtilisateurId(u.id);
      const { data: profil } = await supabase
        .from("profiles")
        .select("prenom, nom, role, est_actif")
        .eq("id", u.id)
        .maybeSingle();
      const nomComplet = [profil?.prenom, profil?.nom].filter(Boolean).join(" ").trim();
      const auteur = nomComplet || u.email?.split("@")[0] || "Vous";
      if (!annule) {
        setCompte({ auteur, initiales: auteur.split(" ").slice(0, 2).map((m) => m[0]).join("").toUpperCase() });
        if (profil?.role === "administrateur" && profil?.est_actif !== false) setEstAdmin(true);
      }
    });
    return () => { annule = true; };
  }, [supabaseActif]);

  // Rafraîchir le compte à rebours chaque minute.
  useEffect(() => {
    const id = window.setInterval(() => setReels((r) => [...r]), 60_000);
    return () => window.clearInterval(id);
  }, []);

  function reinitialiser() {
    setTexte("");
    setLieu("");
    if (media) URL.revokeObjectURL(media);
    setMedia(null);
    setMediaFichier(null);
    setMediaType(null);
    setMediaErreur("");
  }

  function choisirFichier(e: React.ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    e.target.value = "";
    if (!fichier) return;
    if (fichier.size > 50 * 1024 * 1024) { setMediaErreur("Fichier trop volumineux (50 Mo max)."); return; }
    if (media) URL.revokeObjectURL(media);
    setMedia(URL.createObjectURL(fichier));
    setMediaFichier(fichier);
    setMediaType(fichier.type.startsWith("video/") ? "video" : "image");
    setMediaErreur("");
  }

  async function publier(e: React.FormEvent) {
    e.preventDefault();
    if (!mediaFichier || !mediaType) { setMediaErreur("Choisissez une photo ou une vidéo."); return; }
    if (!supabaseActif) {
      setStatut({ type: "info", texte: "Configurez Supabase pour publier un Reel durable." });
      return;
    }
    const supabase = creerClientSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setStatut({ type: "erreur", texte: "Connectez-vous pour publier un Reel." }); return; }

    setEnvoi(true);
    setStatut(null);
    try {
      const extension = mediaFichier.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || (mediaType === "video" ? "mp4" : "jpg");
      const chemin = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: errUpload } = await supabase.storage.from("reels").upload(chemin, mediaFichier, {
        contentType: mediaFichier.type || (mediaType === "video" ? "video/mp4" : "image/jpeg"),
        upsert: false,
      });
      if (errUpload) throw errUpload;
      // Bucket privé : on affiche une URL signée, jamais une URL publique permanente.
      const { data: signe } = await supabase.storage.from("reels").createSignedUrl(chemin, 3600);
      const url = signe?.signedUrl ?? supabase.storage.from("reels").getPublicUrl(chemin).data.publicUrl;

      const auteur = compte?.auteur ?? "Vous";
      const { data, error } = await supabase
        .from("community_reels")
        .insert({
          user_id: user.id,
          auteur,
          role: "Voyageur · Casamance",
          initiales: compte?.initiales ?? "VS",
          texte: texte.trim(),
          lieu: lieu.trim() || "Casamance",
          visibilite: "Public",
          media_url: chemin,
          media_path: chemin,
          media_type: mediaType,
        })
        .select("id, expires_at, created_at")
        .single();
      if (error) throw error;

      const nouveau: Reel = {
        id: data.id as string,
        userId: user.id,
        auteur,
        role: "Voyageur · Casamance",
        initiales: compte?.initiales ?? "VS",
        texte: texte.trim(),
        lieu: lieu.trim() || "Casamance",
        visibilite: "Public",
        mediaUrl: url,
        mediaPath: chemin,
        mediaType,
        createdAt: data.created_at as string,
        expiresAt: data.expires_at as string,
      };
      setReels((liste) => [nouveau, ...liste]);
      reinitialiser();
      setStatut({ type: "succes", texte: "Reel publié. Il disparaîtra automatiquement après 24 heures." });
    } catch (erreur) {
      const message = erreur instanceof Error ? erreur.message : "erreur inconnue";
      setStatut({ type: "erreur", texte: `Publication impossible : ${message}` });
    } finally {
      setEnvoi(false);
    }
  }

  async function supprimer(reel: Reel) {
    if (!window.confirm("Supprimer ce Reel ?")) return;
    if (!supabaseActif || reel.id.startsWith("local-")) {
      setReels((liste) => liste.filter((r) => r.id !== reel.id));
      return;
    }
    const supabase = creerClientSupabase();
    const { error } = await supabase.from("community_reels").delete().eq("id", reel.id);
    if (error) { setStatut({ type: "erreur", texte: `Suppression impossible : ${error.message}` }); return; }
    try {
      let chemin = reel.mediaPath ?? null;
      if (!chemin) {
        const u = new URL(reel.mediaUrl);
        const marqueur = "/reels/";
        const idx = u.pathname.indexOf(marqueur);
        if (idx !== -1) chemin = decodeURIComponent(u.pathname.slice(idx + marqueur.length));
      }
      if (chemin) await supabase.storage.from("reels").remove([chemin]);
    } catch { /* le nettoyage physique peut être repris par la tâche planifiée */ }
    setReels((liste) => liste.filter((r) => r.id !== reel.id));
    setStatut({ type: "succes", texte: "Reel supprimé." });
  }

  const reelsActifs = reels.filter((r) => new Date(r.expiresAt).getTime() > Date.now());

  return (
    <div className="min-w-0 space-y-4">
      <form
        onSubmit={publier}
        className="scroll-mt-24 rounded-xl border border-encre/10 bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ocre-100 text-[0.75rem] font-semibold text-ocre">
            VS
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[0.6875rem] font-semibold text-vert">Créer un Reel</p>
            <p className="mt-0.5 text-[0.625rem] text-encre/45">
              Photo ou vidéo éphémère : visible pendant exactement 24 heures.
            </p>
            <textarea
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              rows={2}
              maxLength={300}
              placeholder="Un moment de Casamance à partager…"
              className="mt-2 w-full resize-none rounded-lg border border-encre/10 bg-sable-50 px-3.5 py-3 text-sm outline-none transition placeholder:text-encre/35 focus:border-vert-400 focus:ring-2 focus:ring-vert-400/15"
            />
            <input ref={fichierRef} type="file" accept="image/*,video/*" className="hidden" onChange={choisirFichier} />
            {media && (
              <div className="relative mt-2 overflow-hidden rounded-lg border border-encre/10 bg-black">
                {mediaType === "video" ? (
                  <video src={media} controls playsInline className="max-h-64 w-full object-contain" />
                ) : (
                  <Image src={media} alt="Aperçu" width={640} height={360} unoptimized className="max-h-64 w-full object-contain" />
                )}
                <button type="button" onClick={() => { if (media) URL.revokeObjectURL(media); setMedia(null); setMediaFichier(null); setMediaType(null); }} aria-label="Retirer" className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-marine/85 text-sable hover:bg-marine">×</button>
              </div>
            )}
            {mediaErreur && <p role="alert" className="mt-2 text-[0.6875rem] font-medium text-ocre">{mediaErreur}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => fichierRef.current?.click()} className="rounded-md border border-encre/10 px-2.5 py-1 text-[0.6875rem] font-medium text-encre/55 transition hover:border-vert/30 hover:text-vert">
                + Photo / Vidéo
              </button>
              <input value={lieu} onChange={(e) => setLieu(e.target.value)} maxLength={60} placeholder="Lieu (optionnel)" className="min-w-0 flex-1 rounded-md border border-encre/10 bg-transparent px-2.5 py-1 text-[0.6875rem] text-encre/60 outline-none" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[0.625rem] text-encre/35">{texte.length}/300</span>
              <button type="submit" disabled={envoi || !mediaFichier} className="btn btn-primary !py-2 !text-[0.75rem] disabled:cursor-not-allowed disabled:opacity-40">
                {envoi ? "Publication…" : "Publier le Reel"}
              </button>
            </div>
          </div>
        </div>
        {supabaseActif && !compte && (
          <p className="mt-2 text-[0.625rem] leading-relaxed text-encre/45">
            <Link href="/connexion?redirect=/reels" className="font-semibold text-ocre underline underline-offset-2 hover:text-vert">Connectez-vous</Link> pour publier un Reel.
          </p>
        )}
        {statut && (
          <p role={statut.type === "erreur" ? "alert" : "status"} className={`mt-3 rounded-lg border px-3 py-2 text-[0.75rem] ${statut.type === "erreur" ? "border-ocre/25 bg-ocre-100 text-ocre" : "border-vert/15 bg-sauge text-vert-600"}`}>
            {statut.texte}
          </p>
        )}
      </form>

      <div className="space-y-4">
        {reelsActifs.length === 0 && (
          <p className="rounded-xl border border-dashed border-encre/15 p-6 text-center text-[0.75rem] text-encre/45">
            Aucun Reel actif pour le moment. Publiez le premier !
          </p>
        )}
        {reelsActifs.map((reel) => {
          const peutSupprimer = reel.id.startsWith("local-") || Boolean(utilisateurId && reel.userId === utilisateurId) || estAdmin;
          return (
            <article key={reel.id} className="overflow-hidden rounded-xl border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="flex items-start gap-3 px-5 pt-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marine/10 text-[0.75rem] font-semibold text-vert">
                  {reel.initiales}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-vert">{reel.auteur}</p>
                  <p className="truncate text-[0.6875rem] text-encre/45">{reel.role}</p>
                  <p className="mt-0.5 text-[0.625rem] text-encre/35">{reel.lieu} · <span className="font-semibold text-ocre">{tempsRestant(reel.expiresAt)}</span></p>
                </div>
                {peutSupprimer && (
                  <button type="button" onClick={() => supprimer(reel)} aria-label="Supprimer le Reel" className="rounded-md p-1.5 text-encre/35 transition hover:bg-red-50 hover:text-red-600">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m3 0-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                )}
              </div>
              {reel.texte && <p className="whitespace-pre-line px-5 pb-3 pt-3 text-[0.875rem] leading-relaxed text-encre/80">{reel.texte}</p>}
              <div className="relative mx-3 mb-3 overflow-hidden rounded-xl bg-black">
                {reel.mediaType === "video" ? (
                  <video src={reel.mediaUrl} controls playsInline className="max-h-[26rem] w-full object-contain" />
                ) : (
                  <Image src={reel.mediaUrl} alt={`Reel de ${reel.auteur}`} width={800} height={450} unoptimized className="max-h-[26rem] w-full object-contain" />
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}