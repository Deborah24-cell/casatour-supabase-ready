"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Publication } from "@/lib/data";
import { profilPourAuteur } from "@/lib/social";
import { createClient as creerClientSupabase } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Reaction = { emoji: string; nom: string; count: number };

type CommentaireLocal = {
  id: string;
  auteur: string;
  initiales: string;
  temps: string;
  texte: string;
};

const reactionsDisponibles: { emoji: string; nom: string }[] = [
  { emoji: "❤️", nom: "J'aime" },
  { emoji: "😍", nom: "J'adore" },
  { emoji: "🤩", nom: "Impressionné" },
  { emoji: "🌅", nom: "Magnifique" },
  { emoji: "😄", nom: "Amusant" },
  { emoji: "🙏", nom: "Merci" },
];

type PostLocal = Publication & {
  reactions: Reaction[];
  selection?: string;
  enregistre?: boolean;
  fil?: CommentaireLocal[];
  images?: string[];
  video?: string;
  visibilite?: string;
};

async function fichierVersImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resolve(lecteur.result as string);
    lecteur.onerror = () => reject(lecteur.error);
    lecteur.readAsDataURL(file);
  });

  const image = document.createElement("img");
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("image illisible"));
    image.src = dataUrl;
  });

  const max = 1400;
  const echelle = Math.min(1, max / Math.max(image.width, image.height));
  if (echelle === 1 && file.size < 900_000) return dataUrl;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * echelle);
  canvas.height = Math.round(image.height * echelle);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

function initialesDe(nom: string) {
  return nom
    .split(" ")
    .slice(0, 2)
    .map((mot) => mot[0])
    .join("")
    .toUpperCase();
}

function Commentaires({
  post,
  onChange,
}: {
  post: PostLocal;
  onChange: (p: PostLocal) => void;
}) {
  const [texte, setTexte] = useState("");

  function envoyer(e: React.FormEvent) {
    e.preventDefault();
    const contenu = texte.trim();
    if (!contenu) return;
    const commentaire: CommentaireLocal = {
      id: `c-${Date.now()}`,
      auteur: "Vous",
      initiales: "VS",
      temps: "À l'instant",
      texte: contenu,
    };
    onChange({
      ...post,
      fil: [...(post.fil ?? []), commentaire],
      commentaires: post.commentaires + 1,
    });
    setTexte("");
  }

  return (
    <div className="border-t border-encre/8 bg-sable-50/70 px-5 py-3.5">
      {(post.fil ?? []).length > 0 ? (
        <ul className="space-y-3">
          {(post.fil ?? []).map((commentaire) => (
            <li key={commentaire.id} className="flex items-start gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marine/10 text-[0.5625rem] font-semibold text-vert">
                {commentaire.initiales}
              </span>
              <div className="min-w-0 flex-1 rounded-lg border border-encre/8 bg-surface px-3 py-2">
                <p className="flex flex-wrap items-baseline gap-x-2 text-[0.6875rem]">
                  <span className="font-semibold text-vert">{commentaire.auteur}</span>
                  <span className="text-[0.5625rem] text-encre/35">{commentaire.temps}</span>
                </p>
                <p className="mt-0.5 text-[0.75rem] leading-relaxed text-encre/70">
                  {commentaire.texte}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[0.6875rem] text-encre/45">
          Aucun commentaire chargé dans cette démonstration. Écrivez le premier.
        </p>
      )}

      <form onSubmit={envoyer} className="mt-3 flex items-start gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ocre-100 text-[0.5625rem] font-semibold text-ocre">
          VS
        </span>
        <label htmlFor={`commentaire-${post.id}`} className="sr-only">
          Écrire un commentaire
        </label>
        <input
          id={`commentaire-${post.id}`}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          maxLength={300}
          placeholder="Écrire un commentaire…"
          className="min-w-0 flex-1 rounded-lg border border-encre/10 bg-surface px-3 py-2 text-[0.75rem] outline-none transition placeholder:text-encre/35 focus:border-vert-400 focus:ring-2 focus:ring-vert-400/15"
        />
        <button
          type="submit"
          disabled={!texte.trim()}
          className="btn btn-primary shrink-0 !px-3 !py-2 !text-[0.6875rem] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Envoyer
        </button>
      </form>
    </div>
  );
}

function PostCard({
  post,
  onChange,
  peutSupprimer,
  onSupprimer,
}: {
  post: PostLocal;
  onChange: (p: PostLocal) => void;
  peutSupprimer?: boolean;
  onSupprimer?: (post: PostLocal) => void;
}) {
  const [palette, setPalette] = useState(false);
  const [filOuvert, setFilOuvert] = useState(false);
  const [copie, setCopie] = useState(false);

  async function partager() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/communaute#post-${post.id}`);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2000);
    } catch {
      setCopie(false);
    }
  }

  function reagir(nom: string) {
    const existante = post.selection;
    const reactions = post.reactions.map((r) => {
      if (r.nom === existante) return { ...r, count: Math.max(0, r.count - 1) };
      if (r.nom === nom) return { ...r, count: r.count + 1 };
      return r;
    });
    const contient = reactions.some((r) => r.nom === nom);
    onChange({
      ...post,
      reactions: contient
        ? reactions
        : [...reactions, { emoji: reactionsDisponibles.find((x) => x.nom === nom)!.emoji, nom, count: 1 }],
      selection: existante === nom ? undefined : nom,
    });
    setPalette(false);
  }

  const resume = post.reactions
    .filter((r) => r.count > 0)
    .slice(0, 3)
    .map((r) => r.emoji)
    .join(" ");

  const profilAuteur = profilPourAuteur(post.auteur);

  return (
    <article
      id={`post-${post.id}`}
      className="scroll-mt-24 overflow-hidden rounded-xl border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      <div className="flex items-start gap-3 px-5 pt-5">
        {profilAuteur ? (
          <Link
            href={`/communaute/${profilAuteur.slug}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marine/10 text-[0.75rem] font-semibold text-vert transition hover:bg-marine hover:text-sable"
            aria-label={`Profil de ${post.auteur}`}
          >
            {post.initiales || initialesDe(post.auteur)}
          </Link>
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marine/10 text-[0.75rem] font-semibold text-vert">
            {post.initiales || initialesDe(post.auteur)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {profilAuteur ? (
              <Link
                href={`/communaute/${profilAuteur.slug}`}
                className="text-sm font-semibold text-vert hover:underline"
              >
                {post.auteur}
              </Link>
            ) : (
              <p className="text-sm font-semibold text-vert">{post.auteur}</p>
            )}
            {post.offre && (
              <span className="rounded bg-ocre-100 px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em] text-ocre">
                Offre
              </span>
            )}
            {post.epingle && (
              <span className="rounded bg-sauge px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em] text-vert-600">
                Épinglé
              </span>
            )}
          </div>
          <p className="truncate text-[0.6875rem] text-encre/45">{post.role}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[0.625rem] text-encre/35">
            {post.temps} · {post.lieu}
            <span aria-hidden="true">·</span>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M4 12h16M12 3.5c2.5 2.4 2.5 14.6 0 17M12 3.5c-2.5 2.4-2.5 14.6 0 17" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            {post.visibilite ?? "Public"}
          </p>
        </div>
        {peutSupprimer && (
          <button
            type="button"
            onClick={() => onSupprimer?.(post)}
            className="rounded-md p-1.5 text-encre/35 transition hover:bg-red-50 hover:text-red-600"
            aria-label="Supprimer la publication"
            title="Supprimer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m3 0-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        <button
          type="button"
          className="rounded-md p-1.5 text-encre/35 transition hover:bg-sable-100 hover:text-vert"
          aria-label="Options de la publication"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="19" cy="12" r="1.8" />
          </svg>
        </button>
      </div>

      {post.texte && (
        <p className="whitespace-pre-line px-5 pb-4 pt-3 text-[0.875rem] leading-relaxed text-encre/80">
          {post.texte}
        </p>
      )}

      {(post.images?.length || post.video || post.image) && (
        <div className={`relative mx-3 mb-3 overflow-hidden rounded-xl ${post.texte ? "" : "mt-4"}`}>
          {post.video ? (
            <video
              src={post.video}
              controls
              playsInline
              className="max-h-[26rem] w-full bg-black object-contain"
            />
          ) : (
            <div
              className={`grid gap-1 ${
                (post.images?.length ?? 1) === 1 ? "grid-cols-1" : "grid-cols-2"
              }`}
            >
              {(post.images ?? (post.image ? [post.image] : [])).map((source, index) => (
                <div
                  key={`${source.slice(0, 32)}-${index}`}
                  className={`relative ${
                    (post.images?.length ?? 1) === 1 ? "aspect-[16/9]" : "aspect-square"
                  }`}
                >
                  <Image
                    src={source}
                    alt={`Photo ${index + 1} de la publication de ${post.auteur}`}
                    fill
                    unoptimized={!source.startsWith("/")}
                    sizes="(max-width: 768px) 100vw, 620px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
          <span className="absolute bottom-2.5 left-2.5 rounded bg-marine/80 px-2 py-1 text-[0.625rem] font-medium text-sable backdrop-blur">
            {post.lieu}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-encre/8 px-5 py-2.5 text-[0.6875rem] text-encre/45">
        <span className="flex items-center gap-1.5">
          {resume && <span className="text-sm tracking-tight">{resume}</span>}
          {post.reactions.reduce((total, r) => total + r.count, 0)} réactions
        </span>
        <button
          type="button"
          onClick={() => setFilOuvert((v) => !v)}
          aria-expanded={filOuvert}
          className="font-medium transition hover:text-vert"
        >
          {post.commentaires} commentaire{post.commentaires > 1 ? "s" : ""}
        </button>
      </div>

      <div className="relative flex items-stretch justify-between border-t border-encre/8 px-2 py-1.5">
        <button
          type="button"
          onClick={() => setPalette((v) => !v)}
          aria-expanded={palette}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-[0.75rem] font-semibold transition hover:bg-sable-100 ${
            post.selection ? "text-ocre" : "text-encre/60"
          }`}
        >
          <span aria-hidden="true">🙂</span>
          {post.selection ?? "Réagir"}
        </button>
        <button
          type="button"
          onClick={() => setFilOuvert((v) => !v)}
          aria-expanded={filOuvert}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-[0.75rem] font-semibold transition hover:bg-sable-100 ${
            filOuvert ? "text-vert" : "text-encre/60"
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 6.5A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v7a2.5 2.5 0 01-2.5 2.5H9l-4.2 3.2a.5.5 0 01-.8-.4V6.5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
          Commenter
        </button>
        <button
          type="button"
          onClick={partager}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-[0.75rem] font-semibold transition hover:bg-sable-100 ${
            copie ? "text-ocre" : "text-encre/60"
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M14 4l6 6-6 6M20 10H9a5 5 0 00-5 5v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {copie ? "Lien copié" : "Partager"}
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...post, enregistre: !post.enregistre })}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-[0.75rem] font-semibold transition hover:bg-sable-100 ${
            post.enregistre ? "text-vert" : "text-encre/60"
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill={post.enregistre ? "currentColor" : "none"} aria-hidden="true">
            <path d="M6 4h12v16l-6-4.2L6 20V4z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
          {post.enregistre ? "Enregistré" : "Enregistrer"}
        </button>

        {palette && (
          <div className="absolute -top-14 left-2 z-20 flex items-center gap-1 rounded-full border border-encre/10 bg-surface px-2 py-1.5 shadow-xl">
            {reactionsDisponibles.map((r) => (
              <button
                key={r.nom}
                type="button"
                onClick={() => reagir(r.nom)}
                title={r.nom}
                aria-label={r.nom}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-lg transition hover:-translate-y-0.5 hover:bg-sable-100 ${
                  post.selection === r.nom ? "bg-ocre-100 ring-1 ring-ocre/40" : ""
                }`}
              >
                {r.emoji}
              </button>
            ))}
          </div>
        )}
      </div>

      {filOuvert && <Commentaires post={post} onChange={onChange} />}
    </article>
  );
}

const CLE_FIL = "casatour-fil";

export function Feed({ publications }: { publications: Publication[] }) {
  const [posts, setPosts] = useState<PostLocal[]>(publications);
  const [texte, setTexte] = useState("");
  const [visibilite, setVisibilite] = useState("Public");
  const [hydrate, setHydrate] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [video, setVideo] = useState<string | null>(null);
  const [videoFichier, setVideoFichier] = useState<File | null>(null);
  const [lieu, setLieu] = useState("");
  const [lieuOuvert, setLieuOuvert] = useState(false);
  const [mediaErreur, setMediaErreur] = useState("");
  const [compte, setCompte] = useState<{ auteur: string; initiales: string } | null>(null);
  const [utilisateurId, setUtilisateurId] = useState<string | null>(null);
  const [estAdmin, setEstAdmin] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [statut, setStatut] = useState<{ type: "succes" | "erreur" | "info"; texte: string } | null>(
    null,
  );
  const photosRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const supabaseActif = isSupabaseConfigured();

  useEffect(() => {
    if (!supabaseActif) return;
    let annule = false;
    const supabase = creerClientSupabase();
    supabase.auth.getUser().then(async ({ data }) => {
      const utilisateur = data.user;
      if (!utilisateur || annule) return;
      setUtilisateurId(utilisateur.id);
      const { data: profil } = await supabase
        .from("profiles")
        .select("prenom, nom, role, est_actif")
        .eq("id", utilisateur.id)
        .maybeSingle();
      if (profil?.role === "administrateur" && profil?.est_actif !== false && !annule) setEstAdmin(true);
      const nomComplet = [profil?.prenom, profil?.nom].filter(Boolean).join(" ").trim();
      const auteur = nomComplet || utilisateur.email?.split("@")[0] || "Vous";
      if (!annule) {
        setCompte({
          auteur,
          initiales: auteur
            .split(" ")
            .slice(0, 2)
            .map((mot) => mot[0])
            .join("")
            .toUpperCase(),
        });
      }
    });
    return () => {
      annule = true;
    };
  }, [supabaseActif]);

  useEffect(() => {
    try {
      const brut = window.localStorage.getItem(CLE_FIL);
      if (brut) {
        const etats = JSON.parse(brut) as Record<string, Partial<PostLocal>>;
        setPosts((liste) =>
          liste.map((post) => (etats[post.id] ? { ...post, ...etats[post.id] } : post)),
        );
      }
    } catch {
      // Données locales illisibles : on repart des publications d'origine.
    }
    setHydrate(true);
  }, []);

  useEffect(() => {
    if (!hydrate) return;
    const etats: Record<string, Partial<PostLocal>> = {};
    for (const post of posts) {
      if (!publications.some((publication) => publication.id === post.id)) continue;
      etats[post.id] = {
        reactions: post.reactions,
        selection: post.selection,
        enregistre: post.enregistre,
        fil: post.fil,
        commentaires: post.commentaires,
      };
    }
    try {
      window.localStorage.setItem(CLE_FIL, JSON.stringify(etats));
    } catch {
      // Stockage indisponible : les actions restent valables pour la session.
    }
  }, [posts, hydrate, publications]);

  function mettreAJour(post: PostLocal) {
    setPosts((liste) => liste.map((p) => (p.id === post.id ? post : p)));
  }

  function cheminStorage(url: string) {
    try {
      const u = new URL(url);
      const marqueur = "/communaute/";
      const idx = u.pathname.indexOf(marqueur);
      if (idx === -1) return null;
      return u.pathname.slice(idx + marqueur.length);
    } catch {
      return null;
    }
  }

  async function supprimerPublication(post: PostLocal) {
    if (!window.confirm("Supprimer cette publication ? Cette action est définitive.")) return;
    if (!supabaseActif || post.id.startsWith("local-")) {
      setPosts((liste) => liste.filter((p) => p.id !== post.id));
      return;
    }
    const supabase = creerClientSupabase();
    const { error } = await supabase.from("community_posts").delete().eq("id", post.id);
    if (error) {
      setStatut({ type: "erreur", texte: `Suppression impossible : ${error.message}` });
      return;
    }
    const chemins: string[] = [];
    for (const url of post.images ?? []) {
      const c = cheminStorage(url);
      if (c) chemins.push(c);
    }
    if (post.video) {
      const c = cheminStorage(post.video);
      if (c) chemins.push(c);
    }
    if (post.image && !(post.images ?? []).includes(post.image)) {
      const c = cheminStorage(post.image);
      if (c) chemins.push(c);
    }
    if (chemins.length > 0) {
      await supabase.storage.from("communaute").remove(chemins);
    }
    setPosts((liste) => liste.filter((p) => p.id !== post.id));
    setStatut({ type: "succes", texte: "Publication supprimée." });
  }

  async function ajouterPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const fichiers = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (fichiers.length === 0) return;

    const places = 4 - images.length;
    if (places <= 0) {
      setMediaErreur("4 photos maximum par publication.");
      return;
    }
    if (fichiers.some((fichier) => fichier.size > 12 * 1024 * 1024)) {
      setMediaErreur("Chaque photo doit faire moins de 12 Mo.");
      return;
    }

    try {
      const converties = await Promise.all(fichiers.slice(0, places).map(fichierVersImage));
      setImages((liste) => [...liste, ...converties].slice(0, 4));
      setMediaErreur(
        fichiers.length > places ? "4 photos maximum : les fichiers en trop ont été ignorés." : "",
      );
    } catch {
      setMediaErreur("Impossible de lire cette image. Essayez un JPEG ou un PNG.");
    }
  }

  function retirerPhoto(index: number) {
    setImages((liste) => liste.filter((_, position) => position !== index));
  }

  function ajouterVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    e.target.value = "";
    if (!fichier) return;
    if (fichier.size > 50 * 1024 * 1024) {
      setMediaErreur("La vidéo doit faire moins de 50 Mo.");
      return;
    }
    if (video) URL.revokeObjectURL(video);
    setVideo(URL.createObjectURL(fichier));
    setVideoFichier(fichier);
    setMediaErreur("");
  }

  function retirerVideo() {
    if (video) URL.revokeObjectURL(video);
    setVideo(null);
    setVideoFichier(null);
  }

  function reinitialiserChamps() {
    setTexte("");
    setImages([]);
    setVideo(null);
    setVideoFichier(null);
    setLieu("");
    setLieuOuvert(false);
    setMediaErreur("");
  }

  async function publier(e: React.FormEvent) {
    e.preventDefault();
    if (!texte.trim() && images.length === 0 && !video) return;
    if (!supabaseActif) {
      setPosts((liste) => [
        {
          id: `local-${Date.now()}`,
          auteur: "Vous",
          role: "Voyageur · Casamance",
          initiales: "VS",
          temps: "À l'instant",
          texte: texte.trim(),
          lieu: lieu.trim() || "Casamance",
          reactions: [],
          commentaires: 0,
          images: images.length > 0 ? images : undefined,
          video: video ?? undefined,
          visibilite,
        },
        ...liste,
      ]);
      reinitialiserChamps();
      setStatut({
        type: "info",
        texte:
          "Publication ajoutée en haut du fil. Configurez Supabase (voir README) pour qu’elle soit conservée sur le serveur.",
      });
      return;
    }

    setEnvoi(true);
    setStatut(null);
    const supabase = creerClientSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setEnvoi(false);
      setStatut({ type: "erreur", texte: "Connectez-vous pour publier une publication durable." });
      return;
    }

    try {
      const urls: string[] = [];
      for (const source of images) {
        const blob = await (await fetch(source)).blob();
        const chemin = `${user.id}/${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage
          .from("communaute")
          .upload(chemin, blob, { contentType: "image/jpeg", upsert: false });
        if (error) throw error;
        urls.push(supabase.storage.from("communaute").getPublicUrl(chemin).data.publicUrl);
      }

      let videoUrl: string | undefined;
      if (videoFichier && video) {
        const extension = videoFichier.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "mp4";
        const chemin = `${user.id}/${crypto.randomUUID()}.${extension}`;
        const { error } = await supabase.storage.from("communaute").upload(chemin, videoFichier, {
          contentType: videoFichier.type || "video/mp4",
          upsert: false,
        });
        if (error) throw error;
        videoUrl = supabase.storage.from("communaute").getPublicUrl(chemin).data.publicUrl;
      }

      const auteur = compte?.auteur ?? "Vous";
      const { data, error } = await supabase
        .from("community_posts")
        .insert({
          user_id: user.id,
          auteur,
          role: "Voyageur · Casamance",
          initiales: compte?.initiales ?? "VS",
          texte: texte.trim(),
          lieu: lieu.trim() || "Casamance",
          visibilite,
          images: urls,
          video_url: videoUrl ?? null,
        })
        .select("id")
        .single();
      if (error) throw error;

      setPosts((liste) => [
        {
          id: data.id as string,
          auteur,
          role: "Voyageur · Casamance",
          initiales: compte?.initiales ?? "VS",
          temps: "À l'instant",
          texte: texte.trim(),
          lieu: lieu.trim() || "Casamance",
          reactions: [],
          commentaires: 0,
          images: urls.length > 0 ? urls : undefined,
          image: urls[0],
          video: video ?? undefined,
          visibilite,
        },
        ...liste,
      ]);
      reinitialiserChamps();
      setStatut({ type: "succes", texte: "Publication enregistrée sur le serveur." });
    } catch (erreur) {
      const message = erreur instanceof Error ? erreur.message : "erreur inconnue";
      setStatut({ type: "erreur", texte: `Publication impossible : ${message}` });
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="min-w-0 space-y-4">
      <form
        id="composer"
        onSubmit={publier}
        className="scroll-mt-24 rounded-xl border border-encre/10 bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-vert px-2.5 py-1 text-[0.625rem] font-semibold text-white">
            Publication · permanente
          </span>
          <Link
            href="/reels"
            className="rounded-full border border-encre/12 px-2.5 py-1 text-[0.625rem] font-semibold text-encre/55 transition hover:border-ocre/40 hover:text-ocre"
          >
            Créer un Reel · 24 h
          </Link>
        </div>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ocre-100 text-[0.75rem] font-semibold text-ocre">
            VS
          </span>
          <div className="min-w-0 flex-1">
            <label htmlFor="nouvelle-publication" className="sr-only">
              Partager une expérience
            </label>
            <textarea
              id="nouvelle-publication"
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Racontez une expérience, une adresse, un souvenir de Casamance…"
              className="w-full resize-none rounded-lg border border-encre/10 bg-sable-50 px-3.5 py-3 text-sm outline-none transition placeholder:text-encre/35 focus:border-vert-400 focus:ring-2 focus:ring-vert-400/15"
            />
            <input
              ref={photosRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={ajouterPhotos}
            />
            <input
              ref={videoRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={ajouterVideo}
            />

            {(images.length > 0 || video) && (
              <div className={`mt-2 grid gap-2 ${images.length > 1 ? "grid-cols-4" : "grid-cols-2"}`}>
                {images.map((source, index) => (
                  <div
                    key={`apercu-${index}`}
                    className="relative aspect-square overflow-hidden rounded-lg border border-encre/10 bg-sable-50"
                  >
                    <Image
                      src={source}
                      alt={`Aperçu de la photo ${index + 1}`}
                      fill
                      unoptimized
                      sizes="120px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => retirerPhoto(index)}
                      aria-label={`Retirer la photo ${index + 1}`}
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-marine/85 text-[0.75rem] leading-none text-sable transition hover:bg-marine"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {video && (
                  <div className="relative col-span-2 overflow-hidden rounded-lg border border-encre/10 bg-black">
                    <video src={video} controls playsInline className="max-h-48 w-full object-contain" />
                    <button
                      type="button"
                      onClick={retirerVideo}
                      aria-label="Retirer la vidéo"
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-marine/85 text-[0.75rem] leading-none text-sable transition hover:bg-marine"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            )}

            {lieuOuvert && (
              <div className="mt-2 flex items-center gap-2">
                <label htmlFor="lieu-publication" className="text-[0.6875rem] text-encre/45">
                  Lieu
                </label>
                <input
                  id="lieu-publication"
                  value={lieu}
                  onChange={(e) => setLieu(e.target.value)}
                  maxLength={60}
                  placeholder="Ex. Cap Skirring, Ziguinchor…"
                  className="min-w-0 flex-1 rounded-md border border-encre/10 bg-sable-50 px-2.5 py-1.5 text-[0.75rem] outline-none focus:border-vert-400 focus:ring-2 focus:ring-vert-400/15"
                />
              </div>
            )}

            {mediaErreur && (
              <p role="alert" className="mt-2 text-[0.6875rem] font-medium text-ocre">
                {mediaErreur}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => photosRef.current?.click()}
                  disabled={images.length >= 4}
                  className="rounded-md border border-encre/10 px-2.5 py-1 text-[0.6875rem] font-medium text-encre/55 transition hover:border-vert/30 hover:text-vert disabled:cursor-not-allowed disabled:opacity-40"
                >
                  + Photo{images.length > 0 ? ` (${images.length}/4)` : ""}
                </button>
                <button
                  type="button"
                  onClick={() => videoRef.current?.click()}
                  className="rounded-md border border-encre/10 px-2.5 py-1 text-[0.6875rem] font-medium text-encre/55 transition hover:border-vert/30 hover:text-vert"
                >
                  + Vidéo
                </button>
                <button
                  type="button"
                  onClick={() => setLieuOuvert((valeur) => !valeur)}
                  aria-expanded={lieuOuvert}
                  className={`rounded-md border px-2.5 py-1 text-[0.6875rem] font-medium transition ${
                    lieuOuvert || lieu.trim()
                      ? "border-vert/30 bg-sauge text-vert"
                      : "border-encre/10 text-encre/55 hover:border-vert/30 hover:text-vert"
                  }`}
                >
                  + Lieu
                </button>
                <label className="ml-1 text-[0.6875rem] text-encre/45">
                  <span className="sr-only">Visibilité de la publication</span>
                  <select
                    value={visibilite}
                    onChange={(e) => setVisibilite(e.target.value)}
                    className="rounded-md border border-encre/10 bg-transparent px-2 py-1 text-[0.6875rem] text-encre/60 outline-none"
                  >
                    <option>Public</option>
                    <option>Abonnés</option>
                    <option>Cercle restreint</option>
                    <option>Privé</option>
                  </select>
                </label>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[0.625rem] text-encre/35">{texte.length}/500</span>
                <button
                  type="submit"
                  disabled={envoi || (!texte.trim() && images.length === 0 && !video)}
                  className="btn btn-primary !py-2 !text-[0.75rem] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {envoi ? "Publication…" : "Publier"}
                </button>
              </div>
            </div>
          </div>
        </div>
        {supabaseActif && !compte && (
          <p className="mt-2 text-[0.625rem] leading-relaxed text-encre/45">
            <Link
              href="/connexion?redirect=/communaute"
              className="font-semibold text-ocre underline underline-offset-2 hover:text-vert"
            >
              Connectez-vous
            </Link>{" "}
            pour que vos publications, photos et vidéos soient conservées sur le serveur.
          </p>
        )}

        {statut && (
          <p
            role={statut.type === "erreur" ? "alert" : "status"}
            className={`mt-3 rounded-lg border px-3 py-2 text-[0.75rem] ${
              statut.type === "erreur"
                ? "border-ocre/25 bg-ocre-100 text-ocre"
                : "border-vert/15 bg-sauge text-vert-600"
            }`}
          >
            {statut.texte}
          </p>
        )}
      </form>

      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onChange={mettreAJour}
          peutSupprimer={
            post.id.startsWith("local-") ||
            Boolean(
              utilisateurId &&
              post.userId &&
              (post.userId === utilisateurId || estAdmin),
            )
          }
          onSupprimer={supprimerPublication}
        />
      ))}
    </div>
  );
}
