"use client";

import Image from "next/image";
import { useState } from "react";
import type { Video } from "@/lib/content";

export function VideoGallery({ videos }: { videos: Video[] }) {
  const [ouvert, setOuvert] = useState<Video | null>(null);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <button
            key={video.id}
            type="button"
            onClick={() => setOuvert(video)}
            className="group overflow-hidden rounded-2xl bg-surface text-left ring-1 ring-encre/8 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-marine/10"
          >
            <div className="relative aspect-video overflow-hidden">
              <Image
                src={video.image}
                alt={video.titre}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-marine/60 via-transparent to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-ivoire/95 px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-[0.1em] text-marine">
                {video.categorie}
              </span>
              <span className="absolute bottom-3 right-3 rounded-full bg-marine/85 px-2 py-0.5 text-[0.6875rem] font-semibold text-sable">
                {video.duree}
              </span>
              <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ivoire/90 text-marine shadow-lg transition group-hover:scale-110 group-hover:bg-ivoire">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.5v13l11-6.5-11-6.5z" />
                </svg>
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-display text-lg leading-tight text-vert">{video.titre}</h3>
              <p className="mt-1 text-[0.6875rem] text-encre/45">
                {video.auteur} · {video.role}
              </p>
              <p className="mt-2 line-clamp-2 text-[0.75rem] leading-relaxed text-encre/60">
                {video.description}
              </p>
              <p className="mt-2.5 flex items-center gap-2 text-[0.625rem] text-encre/35">
                {video.vues} vues <span aria-hidden="true">·</span> {video.date}
              </p>
            </div>
          </button>
        ))}
      </div>

      {ouvert && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-marine-700/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={ouvert.titre}
          onClick={() => setOuvert(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video">
              <Image
                src={ouvert.image}
                alt={ouvert.titre}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-cover"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-marine/60 px-6 text-center text-sable">
                <svg width="42" height="42" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.2" opacity=".6" />
                  <path d="M9.5 7.5l8 4.5-8 4.5v-9z" fill="currentColor" />
                </svg>
                <p className="mt-3 font-display text-lg">Lecteur vidéo non connecté</p>
                <p className="mt-1 max-w-sm text-[0.75rem] leading-relaxed text-sable/70">
                  Dans la version de production, cette vidéo serait diffusée via Cloudinary, avec
                  les qualités 360p à 1080p et les protections d&apos;accès définies par l&apos;auteur.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-start justify-between gap-3 p-5">
              <div>
                <p className="text-[0.625rem] uppercase tracking-[0.16em] text-ocre">
                  {ouvert.categorie} · {ouvert.duree}
                </p>
                <h3 className="mt-1 font-display text-xl text-vert">{ouvert.titre}</h3>
                <p className="mt-1 text-[0.75rem] text-encre/50">
                  {ouvert.auteur} · {ouvert.role} · {ouvert.date}
                </p>
                <p className="mt-2 max-w-md text-[0.8125rem] leading-relaxed text-encre/65">
                  {ouvert.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOuvert(null)}
                className="btn btn-primary !py-2 !text-[0.75rem]"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
