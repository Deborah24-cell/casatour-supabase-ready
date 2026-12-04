"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import Map, { Marker, Popup, NavigationControl } from "react-map-gl/mapbox";
import { fcfa, type Destination } from "@/lib/data";
import { useLangue } from "@/lib/i18n";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

export function MapCasamance({ destinations }: { destinations: Destination[] }) {
  const { t } = useLangue();
  const [actif, setActif] = useState(destinations[0]?.slug ?? "");
  const [popup, setPopup] = useState<string | null>(null);

  const selection = destinations.find((d) => d.slug === actif) ?? destinations[0];
  const categories = Array.from(new Set(destinations.map((d) => d.categorie)));

  // Calcul du centre et du zoom initial à partir des coordonnées
  const { longitude, latitude, zoom } = useMemo(() => {
    if (destinations.length === 0) {
      return { longitude: -16.5, latitude: 12.6, zoom: 8 };
    }
    const lngs = destinations.map((d) => d.coordonnees.lng);
    const lats = destinations.map((d) => d.coordonnees.lat);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    return {
      longitude: (minLng + maxLng) / 2,
      latitude: (minLat + maxLat) / 2,
      zoom: 8,
    };
  }, [destinations]);

  const handleMarkerClick = useCallback((slug: string) => {
    setActif(slug);
    setPopup(slug);
  }, []);

  if (!TOKEN) {
    return (
      <div className="rounded-2xl border border-dashed border-encre/15 bg-surface p-6 text-center text-[0.8125rem] text-encre/50">
        Mapbox n&apos;est pas configuré. Ajoutez NEXT_PUBLIC_MAPBOX_TOKEN dans .env.local.
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
      <div className="relative overflow-hidden rounded-3xl border border-encre/10 bg-sauge shadow-sm">
        <Map
          mapboxAccessToken={TOKEN}
          initialViewState={{ longitude, latitude, zoom }}
          style={{ width: "100%", height: "100%", minHeight: "32rem" }}
          mapStyle="mapbox://styles/mapbox/outdoors-v12"
          attributionControl={true}
        >
          <NavigationControl position="top-right" />
          {destinations.map((destination) => (
            <Marker
              key={destination.slug}
              longitude={destination.coordonnees.lng}
              latitude={destination.coordonnees.lat}
              anchor="bottom"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                handleMarkerClick(destination.slug);
              }}
            >
              <button
                type="button"
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface shadow-md transition-transform hover:scale-110 ${
                  destination.slug === actif
                    ? "bg-ocre text-surface"
                    : "bg-vert text-surface"
                }`}
                aria-label={destination.nom}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                </svg>
              </button>
            </Marker>
          ))}
          {popup && (() => {
            const d = destinations.find((x) => x.slug === popup);
            if (!d) return null;
            return (
              <Popup
                longitude={d.coordonnees.lng}
                latitude={d.coordonnees.lat}
                anchor="bottom"
                offset={12}
                onClose={() => setPopup(null)}
                closeButton
              >
                <div className="ct-popup">
                  <strong>{d.nom}</strong>
                  <span className="block text-[0.6875rem] text-encre/50">{t(d.categorie)}</span>
                  <Link
                    href={`/destinations/${d.slug}`}
                    className="mt-1 block text-[0.75rem] font-semibold text-ocre hover:text-vert"
                  >
                    {t("Voir la fiche")} →
                  </Link>
                </div>
              </Popup>
            );
          })()}
        </Map>
        <span className="pointer-events-none absolute bottom-3 left-3 z-[1] max-w-[calc(100%-1.5rem)] rounded-full bg-surface/90 px-3 py-1 text-[0.625rem] text-encre/60 backdrop-blur">
          {t("Carte interactive · positions réelles · cliquez sur un point")}
        </span>
      </div>

      <div className="flex flex-col gap-4">
        {selection && (
          <div className="overflow-hidden rounded-2xl border border-encre/10 bg-surface">
            <div className="flex items-center justify-between gap-2 border-b border-encre/8 px-4 py-3">
              <div>
                <p className="text-[0.625rem] uppercase tracking-[0.16em] text-ocre">
                  {t(selection.categorie)}
                </p>
                <h3 className="font-display text-lg text-vert">{selection.nom}</h3>
              </div>
              <span className="rounded-full bg-sable-100 px-2.5 py-1 text-[0.625rem] font-semibold text-vert">
                {selection.note.toFixed(1)} / 5
              </span>
            </div>
            <div className="px-4 py-3">
              <p className="text-[0.8125rem] leading-relaxed text-encre/65">
                {selection.sousTitre}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-[0.6875rem]">
                <div className="rounded-lg bg-sable-50 p-2.5">
                  <dt className="text-encre/40">{t("Durée conseillée")}</dt>
                  <dd className="mt-0.5 font-semibold text-vert">{selection.duree}</dd>
                </div>
                <div className="rounded-lg bg-sable-50 p-2.5">
                  <dt className="text-encre/40">{t("À partir de")}</dt>
                  <dd className="mt-0.5 font-semibold text-vert">{fcfa(selection.aPartirDe)}</dd>
                </div>
                <div className="col-span-2 rounded-lg bg-sable-50 p-2.5">
                  <dt className="text-encre/40">{t("Y aller")}</dt>
                  <dd className="mt-0.5 font-semibold text-vert">{selection.acces}</dd>
                </div>
              </dl>
              <Link
                href={`/destinations/${selection.slug}`}
                className="btn btn-primary mt-3 w-full !py-2.5 !text-[0.75rem]"
              >
                {t("Voir la fiche")}
              </Link>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-encre/10 bg-surface p-4">
          <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-encre/40">
            {t("Sur la carte")}
          </p>
          <ul className="mt-2 divide-y divide-encre/8">
            {destinations.map((d) => (
              <li key={d.slug}>
                <button
                  type="button"
                  onClick={() => setActif(d.slug)}
                  className={`flex w-full items-center justify-between gap-3 py-2 text-left text-[0.75rem] transition ${
                    d.slug === actif ? "font-semibold text-vert" : "text-encre/60 hover:text-vert"
                  }`}
                >
                  <span>{d.nom}</span>
                  <span className="text-[0.625rem] text-encre/35">{t(d.categorie)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <p className="px-1 text-[0.625rem] leading-relaxed text-encre/40">
          {categories.length} {t("catégories de lieux")}. {t("La géolocalisation reste facultative et aucun suivi n'est effectué sans autorisation.")}
        </p>
      </div>
    </div>
  );
}
