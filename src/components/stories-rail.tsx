"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export type StoryMedia = {
  type: "image" | "video" | "audio";
  src: string;
  poster?: string;
};

export type StoryItem = {
  id: string;
  nom: string;
  initiales: string;
  lieu: string;
  texte: string;
  temps: string;
  media: StoryMedia;
};

const DUREE_IMAGE = 5000;

export function StoriesRail({ stories }: { stories: StoryItem[] }) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      {stories.map((story, position) => (
        <button
          key={story.id}
          type="button"
          onClick={() => setIndex(position)}
          className="flex w-20 shrink-0 flex-col items-center gap-1.5"
          aria-label={`Voir le moment de ${story.nom}`}
        >
          <span className="h-16 w-16 overflow-hidden rounded-full p-[2px] ring-2 ring-ocre/60 ring-offset-2 ring-offset-sable-50">
            <span className="relative block h-full w-full overflow-hidden rounded-full">
              <Image
                src={story.media.poster ?? story.media.src}
                alt={`Moment de ${story.nom}`}
                fill
                sizes="64px"
                unoptimized={!story.media.src.startsWith("/")}
                className="object-cover"
              />
              {story.media.type !== "image" && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-sable">
                  {story.media.type === "video" ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5l11 7-11 7V5z" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M4 10v4h3l4 3V7l-4 3H4zm12.5 2a4.5 4.5 0 00-2.5-4v8a4.5 4.5 0 002.5-4z" />
                    </svg>
                  )}
                </span>
              )}
            </span>
          </span>
          <span className="w-full truncate text-center text-[0.5625rem] font-medium text-encre/60">
            {story.nom}
          </span>
        </button>
      ))}

      {index !== null && (
        <StoryViewer
          stories={stories}
          depart={index}
          onClose={() => setIndex(null)}
        />
      )}
    </>
  );
}

function StoryViewer({
  stories,
  depart,
  onClose,
}: {
  stories: StoryItem[];
  depart: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(depart);
  const [progression, setProgression] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const story = stories[index];
  const estDerniere = index === stories.length - 1;

  const suivant = useCallback(() => {
    setIndex((position) => {
      if (position >= stories.length - 1) {
        onClose();
        return position;
      }
      return position + 1;
    });
  }, [onClose, stories.length]);

  const precedent = useCallback(() => {
    setIndex((position) => (position <= 0 ? 0 : position - 1));
  }, []);

  useEffect(() => {
    setProgression(0);
  }, [index]);

  useEffect(() => {
    if (story.media.type !== "image") return;
    setProgression(0);
    const debut = Date.now();
    let termine = false;
    const minuteur = window.setInterval(() => {
      const valeur = Math.min(1, (Date.now() - debut) / DUREE_IMAGE);
      setProgression(valeur);
      if (valeur >= 1 && !termine) {
        termine = true;
        window.clearInterval(minuteur);
        suivant();
      }
    }, 60);
    return () => window.clearInterval(minuteur);
  }, [index, story.media.type, suivant]);

  useEffect(() => {
    const ancien = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = ancien;
    };
  }, []);

  useEffect(() => {
    function auClavier(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") onClose();
      if (evenement.key === "ArrowRight") suivant();
      if (evenement.key === "ArrowLeft") precedent();
    }
    window.addEventListener("keydown", auClavier);
    return () => window.removeEventListener("keydown", auClavier);
  }, [onClose, suivant, precedent]);

  function avancerMedia(duree: number, temps: number) {
    if (!Number.isFinite(duree) || duree <= 0) return;
    setProgression(Math.min(1, temps / duree));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Moment de ${story.nom}`}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/95 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-[420px] flex-col overflow-hidden bg-marine-700 sm:h-[86vh] sm:rounded-2xl"
        onClick={(evenement) => evenement.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-black/65 to-transparent" />

        <div className="absolute inset-x-3 top-3 z-20 flex gap-1">
          {stories.map((element, position) => (
            <span key={element.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-sable/30">
              <span
                className="block h-full rounded-full bg-ivoire transition-[width] duration-75"
                style={{
                  width:
                    position < index ? "100%" : position === index ? `${progression * 100}%` : "0%",
                }}
              />
            </span>
          ))}
        </div>

        <div className="absolute inset-x-3 top-7 z-20 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sable/15 text-[0.625rem] font-semibold text-sable ring-1 ring-sable/30">
              {story.initiales}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[0.75rem] font-semibold text-sable">{story.nom}</p>
              <p className="truncate text-[0.5625rem] text-sable/60">
                {story.temps} · {story.lieu}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le moment"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/30 text-lg leading-none text-sable transition hover:bg-black/50"
          >
            ×
          </button>
        </div>

        <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
          {story.media.type === "image" && (
            <Image
              src={story.media.src}
              alt={`Moment partagé par ${story.nom}`}
              fill
              sizes="(max-width: 768px) 100vw, 420px"
              unoptimized={!story.media.src.startsWith("/")}
              priority
              className="object-cover"
            />
          )}

          {story.media.type === "video" && (
            <video
              ref={videoRef}
              src={story.media.src}
              poster={story.media.poster}
              autoPlay
              playsInline
              controls
              onTimeUpdate={(evenement) =>
                avancerMedia(evenement.currentTarget.duration, evenement.currentTarget.currentTime)
              }
              onEnded={suivant}
              className="h-full w-full object-contain"
            />
          )}

          {story.media.type === "audio" && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-5 p-6">
              {story.media.poster ? (
                <span className="relative aspect-square w-48 overflow-hidden rounded-2xl">
                  <Image
                    src={story.media.poster}
                    alt={`Illustration du moment audio de ${story.nom}`}
                    fill
                    sizes="192px"
                    unoptimized={!story.media.poster.startsWith("/")}
                    className="object-cover"
                  />
                </span>
              ) : (
                <span className="flex h-32 w-32 items-center justify-center rounded-full bg-sable/10 text-4xl text-sable">
                  ♪
                </span>
              )}
              <audio
                ref={audioRef}
                src={story.media.src}
                autoPlay
                controls
                onTimeUpdate={(evenement) =>
                  avancerMedia(evenement.currentTarget.duration, evenement.currentTarget.currentTime)
                }
                onEnded={suivant}
                className="w-full max-w-[18rem]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={precedent}
            aria-label="Moment précédent"
            className="absolute bottom-20 left-0 top-0 w-1/3 cursor-pointer bg-transparent"
          />
          <button
            type="button"
            onClick={suivant}
            aria-label={estDerniere ? "Fermer le moment" : "Moment suivant"}
            className="absolute bottom-20 right-0 top-0 w-1/3 cursor-pointer bg-transparent"
          />
        </div>

        {story.texte && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pb-5 pt-16">
            <p className="text-[0.75rem] leading-relaxed text-sable/90">{story.texte}</p>
          </div>
        )}
      </div>
    </div>
  );
}
