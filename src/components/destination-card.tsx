"use client";

import Image from "next/image";
import Link from "next/link";
import { fcfa, type Destination } from "@/lib/data";
import { useLangue } from "@/lib/i18n";

export function DestinationCard({
  destination,
  featured = false,
}: {
  destination: Destination;
  featured?: boolean;
}) {
  const { t } = useLangue();
  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className={`group flex flex-col overflow-hidden bg-surface ring-1 ring-encre/8 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-marine/10 ${
        featured ? "rounded-3xl shadow-sm" : "rounded-2xl"
      }`}
    >
      <div className={`relative overflow-hidden ${featured ? "aspect-[5/4]" : "aspect-[4/3]"}`}>
        <Image
          src={destination.image}
          alt={`${destination.nom}, Casamance`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-700 group-hover:scale-105"
          style={destination.position ? { objectPosition: destination.position } : undefined}
        />
        <span className="absolute left-3 top-3 rounded-full bg-ivoire/95 px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-wider text-marine">
          {t(destination.categorie)}
        </span>
        <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-marine/85 px-2.5 py-1 text-[0.6875rem] font-semibold text-sable backdrop-blur">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="#BC835C" aria-hidden="true">
            <path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5 6.1 20.7l1.2-6.6L2.5 9.5l6.6-.9L12 2.5z" />
          </svg>
          {destination.note.toFixed(1)}
        </span>
      </div>

      <div className={`flex flex-1 flex-col ${featured ? "p-5 sm:p-6" : "p-5"}`}>
        <div className="flex items-start justify-between gap-3">
          <h3 className={`font-display leading-tight text-vert ${featured ? "text-2xl" : "text-xl"}`}>
            {destination.nom}
          </h3>
        </div>
        <p className="mt-1.5 min-h-10 line-clamp-2 text-sm leading-relaxed text-encre/65">
          {destination.sousTitre}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[0.6875rem] uppercase tracking-wider text-encre/55">{t("À partir de")}</p>
            <p className="text-sm font-bold text-vert">{fcfa(destination.aPartirDe)}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-ocre">
            {t("Découvrir")}
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
