"use client";

import "leaflet/dist/leaflet.css";
import type { Map as CarteLeaflet, Marker } from "leaflet";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fcfa, type Destination } from "@/lib/data";
import { useLangue } from "@/lib/i18n";

type ModuleLeaflet = typeof import("leaflet");

export function MapCasamance({ destinations }: { destinations: Destination[] }) {
  const { t, langue } = useLangue();
  const [actif, setActif] = useState(destinations[0]?.slug ?? "");
  const conteneur = useRef<HTMLDivElement>(null);
  const carte = useRef<CarteLeaflet | null>(null);
  const leaflet = useRef<ModuleLeaflet | null>(null);
  const marqueurs = useRef<Record<string, Marker>>({});

  const selection = destinations.find((d) => d.slug === actif) ?? destinations[0];
  const categories = Array.from(new Set(destinations.map((d) => d.categorie)));

  // Création de la carte une seule fois.
  useEffect(() => {
    let annule = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (annule || !conteneur.current) return;
      leaflet.current = L;

      const map = L.map(conteneur.current, {
        scrollWheelZoom: false,
        zoomControl: true,
        attributionControl: true,
      });
      carte.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
      }).addTo(map);

      const creerIcone = (estActif: boolean) =>
        L.divIcon({
          className: "ct-marker",
          html: `<span class="ct-marker__dot${estActif ? " ct-marker__dot--actif" : ""}"></span>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          popupAnchor: [0, -12],
        });

      for (const destination of destinations) {
        const marqueur = L.marker(
          [destination.coordonnees.lat, destination.coordonnees.lng],
          {
            icon: creerIcone(destination.slug === destinations[0]?.slug),
            title: destination.nom,
            riseOnHover: true,
            keyboard: true,
          },
        ).addTo(map);

        marqueur.bindTooltip(destination.nom, {
          direction: "top",
          offset: [0, -10],
          opacity: 0.95,
        });
        marqueur.on("click", () => setActif(destination.slug));
        marqueurs.current[destination.slug] = marqueur;
      }

      const limites = L.latLngBounds(
        destinations.map((d) => [d.coordonnees.lat, d.coordonnees.lng] as [number, number]),
      );
      map.fitBounds(limites, { padding: [45, 45] });

      const observateur = new ResizeObserver(() => map.invalidateSize());
      observateur.observe(conteneur.current);
      map.on("unload", () => observateur.disconnect());

      window.setTimeout(() => map.invalidateSize(), 120);
    })();

    return () => {
      annule = true;
      carte.current?.remove();
      carte.current = null;
      marqueurs.current = {};
    };
  }, [destinations]);

  // Sélection : recentre la carte et applique le style du point actif.
  useEffect(() => {
    const map = carte.current;
    const L = leaflet.current;
    const destination = destinations.find((d) => d.slug === actif);
    const marqueur = marqueurs.current[actif];
    if (!map || !L || !destination || !marqueur) return;

    for (const [slug, m] of Object.entries(marqueurs.current)) {
      m.setIcon(
        L.divIcon({
          className: "ct-marker",
          html: `<span class="ct-marker__dot${slug === actif ? " ct-marker__dot--actif" : ""}"></span>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          popupAnchor: [0, -12],
        }),
      );
    }

    marqueur.setZIndexOffset(500);
    map.flyTo([destination.coordonnees.lat, destination.coordonnees.lng], 10, { duration: 0.7 });
    window.setTimeout(() => marqueur.openPopup(), 350);
  }, [actif, destinations]);

  // Contenu des bulles traduit quand la langue change.
  useEffect(() => {
    for (const destination of destinations) {
      const marqueur = marqueurs.current[destination.slug];
      if (!marqueur) continue;
      marqueur.bindPopup(
        `<div class="ct-popup"><strong>${destination.nom}</strong><span>${t(destination.categorie)}</span><a href="/destinations/${destination.slug}">${t("Voir la fiche")} →</a></div>`,
        { closeButton: true },
      );
    }
  }, [langue, destinations, t]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
      <div className="relative overflow-hidden rounded-3xl border border-encre/10 bg-sauge shadow-sm">
        <div
          ref={conteneur}
          className="h-[26rem] w-full sm:h-[30rem] lg:h-full lg:min-h-[32rem]"
          role="application"
          aria-label={t("Sur la carte")}
        />
        <span className="pointer-events-none absolute bottom-3 left-3 z-[400] max-w-[calc(100%-1.5rem)] rounded-full bg-surface/90 px-3 py-1 text-[0.625rem] text-encre/60 backdrop-blur">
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
