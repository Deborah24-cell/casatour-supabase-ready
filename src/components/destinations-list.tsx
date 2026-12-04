"use client";

import Link from "next/link";
import { SearchBar } from "@/components/search-bar";
import { DestinationCard } from "@/components/destination-card";
import { categories, destinations } from "@/lib/data";
import { useLangue } from "@/lib/i18n";

const zones: { code: string; nom: string }[] = [
  { code: "basse", nom: "Basse-Casamance" },
  { code: "moyenne", nom: "Moyenne-Casamance" },
  { code: "haute", nom: "Haute-Casamance" },
];

export function DestinationsList({
  q = "",
  cat = "",
  zone = "",
}: {
  q?: string;
  cat?: string;
  zone?: string;
}) {
  const { t } = useLangue();
  const recherche = q.trim().toLowerCase();

  const resultats = destinations.filter((destination) => {
    const correspondCat = !cat || destination.categorie === cat;
    const correspondZone = !zone || destination.zone === zone;
    const correspondTexte =
      !recherche ||
      [destination.nom, destination.sousTitre, destination.description, destination.categorie]
        .join(" ")
        .toLowerCase()
        .includes(recherche);
    return correspondCat && correspondZone && correspondTexte;
  });

  return (
    <>
      <section className="bg-marine py-14 text-sable sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/" className="hover:text-sable">
              {t("Accueil")}
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">{t("Destinations")}</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow eyebrow-light">{t("Catalogue touristique")}</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              {t("Où aller, quand partir, comment y aller")}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-sable/70 sm:text-[0.9375rem]">
              {t(
                "Dix destinations documentées avec les habitants et les guides du territoire : plages, bolongs, villages, patrimoine et saveurs.",
              )}
            </p>
          </div>
          <div className="mt-8 max-w-3xl">
            <SearchBar compact />
          </div>
        </div>
      </section>

      <section className="container-x mt-8">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/destinations"
            className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
              !cat
                ? "border-vert bg-marine text-sable"
                : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
            }`}
          >
            {t("Toutes")}
          </Link>
          {categories.map((categorie) => (
            <Link
              key={categorie}
              href={`/destinations?cat=${encodeURIComponent(categorie)}`}
              className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                cat === categorie
                  ? "border-vert bg-marine text-sable"
                  : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
              }`}
            >
              {t(categorie)}
            </Link>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-encre/40">
            Zone :
          </span>
          <Link
            href="/destinations"
            className={`rounded-full border px-3 py-1 text-[0.7rem] font-semibold transition ${
              !zone
                ? "border-vert bg-marine text-sable"
                : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
            }`}
          >
            Toutes les zones
          </Link>
          {zones.map((z) => (
            <Link
              key={z.code}
              href={`/destinations?zone=${z.code}`}
              className={`rounded-full border px-3 py-1 text-[0.7rem] font-semibold transition ${
                zone === z.code
                  ? "border-vert bg-marine text-sable"
                  : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
              }`}
            >
              {z.nom}
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
          <p className="text-[0.8125rem] text-encre/55">
            <strong className="font-semibold text-vert">{resultats.length}</strong>{" "}
            {resultats.length > 1 ? t("destinations trouvées") : t("destination trouvée")}
            {recherche && (
              <>
                {" "}
                {t("pour")} <span className="text-vert">« {q} »</span>
              </>
            )}
            {cat && <> · {t(cat)}</>}
          </p>
          <p className="text-[0.6875rem] text-encre/40">
            {t("Tarifs indicatifs · disponibilités confirmées par les professionnels")}
          </p>
        </div>

        {resultats.length > 0 ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {resultats.map((destination) => (
              <DestinationCard key={destination.slug} destination={destination} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-encre/15 bg-surface/50 px-6 py-16 text-center">
            <p className="font-display text-2xl text-vert">{t("Aucune destination ne correspond")}</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-encre/55">
              {t(
                "Essayez un autre mot-clé ou retirez le filtre de catégorie. La recherche couvrira aussi les guides, hébergements, activités et produits dans la version connectée.",
              )}
            </p>
            <Link href="/destinations" className="btn btn-primary mt-6">
              {t("Réinitialiser la recherche")}
            </Link>
          </div>
        )}
      </section>

      <section className="container-x mt-20">
        <div className="card flex flex-col items-start justify-between gap-5 p-7 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">{t("Vous vivez ici ?")}</p>
            <h2 className="mt-2 font-display text-2xl text-vert">
              {t("Ajoutez votre lieu, votre activité ou votre établissement")}
            </h2>
            <p className="mt-2 max-w-xl text-[0.8125rem] leading-relaxed text-encre/60">
              {t(
                "Les fiches sont proposées par les professionnels, vérifiées par KasaConnect et enrichies avec les habitants. Un statut professionnel donne accès au tableau de bord.",
              )}
            </p>
          </div>
          <Link href="/pro" className="btn btn-ocre shrink-0">
            {t("Proposer une fiche")}
          </Link>
        </div>
      </section>
    </>
  );
}
