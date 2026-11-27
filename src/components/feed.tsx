"use client";

import Image from "next/image";
import { useState } from "react";
import type { Publication } from "@/lib/data";

type Reaction = { emoji: string; nom: string; count: number };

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
};

function initialesDe(nom: string) {
  return nom
    .split(" ")
    .slice(0, 2)
    .map((mot) => mot[0])
    .join("")
    .toUpperCase();
}

function PostCard({ post, onChange }: { post: PostLocal; onChange: (p: PostLocal) => void }) {
  const [palette, setPalette] = useState(false);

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

  return (
    <article className="card overflow-hidden">
      <div className="flex items-start gap-3 px-5 pt-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-vert/10 font-display text-sm font-semibold text-vert">
          {post.initiales || initialesDe(post.auteur)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-bold text-vert">{post.auteur}</p>
            {post.offre && (
              <span className="rounded-full bg-ocre-100 px-2 py-0.5 text-[0.5625rem] font-bold uppercase tracking-wider text-ocre">
                Offre
              </span>
            )}
            {post.epingle && (
              <span className="rounded-full bg-sauge px-2 py-0.5 text-[0.5625rem] font-bold uppercase tracking-wider text-vert-600">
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
            Public
          </p>
        </div>
        <button
          type="button"
          className="rounded-full p-1.5 text-encre/35 transition hover:bg-sable-100 hover:text-vert"
          aria-label="Options de la publication"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="19" cy="12" r="1.8" />
          </svg>
        </button>
      </div>

      <p className="whitespace-pre-line px-5 pb-4 pt-3 text-[0.875rem] leading-relaxed text-encre/80">
        {post.texte}
      </p>

      {post.image && (
        <div className="relative mx-3 mb-3 overflow-hidden rounded-xl">
          <div className="relative aspect-[16/9]">
            <Image
              src={post.image}
              alt={`Publication de ${post.auteur}`}
              fill
              sizes="(max-width: 768px) 100vw, 620px"
              className="object-cover"
            />
          </div>
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-vert/80 px-2.5 py-1 text-[0.625rem] font-medium text-sable backdrop-blur">
            {post.lieu}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-encre/8 px-5 py-2.5 text-[0.6875rem] text-encre/45">
        <span className="flex items-center gap-1.5">
          {resume && <span className="text-sm tracking-tight">{resume}</span>}
          {post.reactions.reduce((total, r) => total + r.count, 0)} réactions
        </span>
        <span>{post.commentaires} commentaires</span>
      </div>

      <div className="relative flex items-stretch justify-between border-t border-encre/8 px-2 py-1.5">
        <button
          type="button"
          onClick={() => setPalette((v) => !v)}
          aria-expanded={palette}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[0.75rem] font-semibold transition hover:bg-sable-100 ${
            post.selection ? "text-ocre" : "text-encre/60"
          }`}
        >
          <span aria-hidden="true">🙂</span>
          {post.selection ?? "Réagir"}
        </button>
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[0.75rem] font-semibold text-encre/60 transition hover:bg-sable-100 hover:text-vert"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 6.5A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v7a2.5 2.5 0 01-2.5 2.5H9l-4.2 3.2a.5.5 0 01-.8-.4V6.5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
          Commenter
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...post, enregistre: !post.enregistre })}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-[0.75rem] font-semibold transition hover:bg-sable-100 ${
            post.enregistre ? "text-vert" : "text-encre/60"
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill={post.enregistre ? "currentColor" : "none"} aria-hidden="true">
            <path d="M6 4h12v16l-6-4.2L6 20V4z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
          {post.enregistre ? "Enregistré" : "Enregistrer"}
        </button>

        {palette && (
          <div className="absolute -top-14 left-2 z-20 flex items-center gap-1 rounded-full border border-encre/10 bg-white px-2 py-1.5 shadow-xl">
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
    </article>
  );
}

export function Feed({ publications }: { publications: Publication[] }) {
  const [posts, setPosts] = useState<PostLocal[]>(publications);
  const [texte, setTexte] = useState("");
  const [visibilite, setVisibilite] = useState("Public");
  const [confirmation, setConfirmation] = useState(false);

  function mettreAJour(post: PostLocal) {
    setPosts((liste) => liste.map((p) => (p.id === post.id ? post : p)));
  }

  function publier(e: React.FormEvent) {
    e.preventDefault();
    if (!texte.trim()) return;
    setPosts((liste) => [
      {
        id: `local-${Date.now()}`,
        auteur: "Vous",
        role: "Voyageur · Casamance",
        initiales: "VS",
        temps: "À l'instant",
        texte: texte.trim(),
        lieu: "Casamance",
        reactions: [],
        commentaires: 0,
      },
      ...liste,
    ]);
    setTexte("");
    setConfirmation(true);
    window.setTimeout(() => setConfirmation(false), 4000);
  }

  return (
    <div className="min-w-0 space-y-4">
      <form onSubmit={publier} className="card p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ocre-100 font-display text-sm font-semibold text-ocre">
            VS
          </span>
          <div className="flex-1">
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
              className="w-full resize-none rounded-xl border border-encre/10 bg-sable-50 px-3.5 py-3 text-sm outline-none transition focus:border-vert-400 focus:ring-2 focus:ring-vert-400/15"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {["Photo", "Vidéo", "Lieu"].map((outil) => (
                  <button
                    key={outil}
                    type="button"
                    className="rounded-full border border-encre/10 px-2.5 py-1 text-[0.6875rem] font-medium text-encre/55 transition hover:border-vert/30 hover:text-vert"
                  >
                    + {outil}
                  </button>
                ))}
                <label className="ml-1 text-[0.6875rem] text-encre/45">
                  <span className="sr-only">Visibilité de la publication</span>
                  <select
                    value={visibilite}
                    onChange={(e) => setVisibilite(e.target.value)}
                    className="rounded-full border border-encre/10 bg-transparent px-2 py-1 text-[0.6875rem] text-encre/60 outline-none"
                  >
                    <option>Public</option>
                    <option>Abonnés</option>
                    <option>Cercle restreint</option>
                    <option>Privé</option>
                  </select>
                </label>
              </div>
              <button
                type="submit"
                disabled={!texte.trim()}
                className="btn btn-primary !py-2 !text-[0.75rem] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Publier
              </button>
            </div>
          </div>
        </div>
        {confirmation && (
          <p className="mt-3 rounded-lg bg-sauge px-3 py-2 text-[0.75rem] text-vert-600">
            Publication ajoutée localement. Dans la version connectée, elle sera contrôlée et
            enregistrée par le serveur avant d&apos;être visible.
          </p>
        )}
      </form>

      {posts.map((post) => (
        <PostCard key={post.id} post={post} onChange={mettreAJour} />
      ))}
    </div>
  );
}
