import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function Etoiles({ note, taille = 12 }: { note: number; taille?: number }) {
  return (
    <span className="inline-flex items-center gap-1">
      <svg width={taille} height={taille} viewBox="0 0 24 24" fill="#A66A43" aria-hidden="true">
        <path d="M12 2.8l2.8 6 6.5.9-4.7 4.5 1.1 6.5L12 17.6 6.3 20.7l1.1-6.5L2.7 9.7l6.5-.9L12 2.8z" />
      </svg>
      <span className="font-semibold">{note.toFixed(1)}</span>
    </span>
  );
}

export function SectionHead({
  eyebrow,
  titre,
  intro,
  action,
  clair = false,
}: {
  eyebrow: string;
  titre: ReactNode;
  intro?: string;
  action?: { href: string; label: string };
  clair?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className={`eyebrow ${clair ? "eyebrow-light" : ""}`}>{eyebrow}</p>
        <h2
          className={`mt-3 font-display text-3xl leading-[1.1] tracking-tight sm:text-[2.6rem] ${
            clair ? "text-sable" : "text-vert"
          }`}
        >
          {titre}
        </h2>
        {intro && (
          <p
            className={`mt-4 max-w-xl text-sm leading-relaxed sm:text-[0.9375rem] ${
              clair ? "text-sable/70" : "text-encre/65"
            }`}
          >
            {intro}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className={`group inline-flex shrink-0 items-center gap-2 border-b pb-1 text-[0.8125rem] font-semibold transition-colors ${
            clair
              ? "border-sable/30 text-sable hover:border-ocre-400 hover:text-ocre-400"
              : "border-vert/20 text-vert hover:border-ocre hover:text-ocre"
          }`}
        >
          {action.label}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 12h14M13 6l6 6-6 6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      )}
    </div>
  );
}

export function Pastille({
  children,
  ton = "sable",
}: {
  children: ReactNode;
  ton?: "sable" | "vert" | "ocre" | "lagune";
}) {
  const tons = {
    sable: "bg-sable-100 text-vert",
    vert: "bg-marine/10 text-vert",
    ocre: "bg-ocre-100 text-ocre",
    lagune: "bg-lagune/10 text-lagune",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-[0.12em] ${tons[ton]}`}
    >
      {children}
    </span>
  );
}

export function Verification() {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-sauge px-2 py-0.5 text-[0.625rem] font-semibold text-vert-600"
      title="Statut professionnel vérifié par KasaConnect"
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.8l2.4 1.8 3 .1.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3 .1L12 21.2l-2.4-1.8-3-.1-.9-2.9L3.3 14.6l1-2.8-1-2.8 2.4-1.8.9-2.9 3-.1L12 2.8z"
          fill="currentColor"
          opacity=".18"
        />
        <path
          d="M8.6 12.2l2.3 2.3 4.5-4.6"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Vérifié
    </span>
  );
}

export function Photo({
  src,
  alt,
  className = "",
  position,
  sizes = "100vw",
  priorite = false,
}: {
  src: string;
  alt: string;
  className?: string;
  position?: string;
  sizes?: string;
  priorite?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priorite}
      className={`object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}
