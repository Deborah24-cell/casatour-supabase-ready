import type { Metadata } from "next";
import Link from "next/link";
import { MapCasamance } from "@/components/map-casamance";
import { destinations, professionnels } from "@/lib/data";

export const metadata: Metadata = {
  title: "Carte interactive de Casamance",
  description:
            "Repérez destinations, hébergements et guides sur une carte interactive de la Casamance, de la Basse-Casamance au Fouladou, puis ouvrez chaque fiche.",
};

export default function CartePage() {
  return (
    <>
      <section className="bg-marine py-14 text-sable sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">Carte</span>
          </nav>
          <div className="mt-5 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow eyebrow-light">Cartographie</p>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
                Situer chaque rencontre
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-sable/70 sm:text-[0.9375rem]">
                Les destinations de la Casamance, de l&apos;océan au Fouladou. Sélectionnez un
                lieu sur la carte pour afficher sa fiche, son accès et son budget de départ.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-vert">
              {[
                [destinations.length, "lieux"],
                ["6", "pro. vérifiés"],
                ["4", "langues"],
              ].map(([valeur, label]) => (
                <div key={String(label)} className="rounded-xl bg-surface/95 px-2 py-3">
                  <p className="font-display text-lg">{valeur}</p>
                  <p className="mt-0.5 text-[0.5625rem] uppercase tracking-wider text-encre/45">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x mt-8">
        <MapCasamance destinations={destinations} />
      </section>

      <section className="container-x mt-12 grid gap-5 md:grid-cols-3">
        {[
          {
            titre: "Des positions approximatives",
            texte:
              "La carte est schématique et ne remplace pas un outil de navigation. Les temps de trajet dépendent des marées et de l'état des pistes.",
          },
          {
            titre: "Géolocalisation facultative",
            texte:
              "La position de l'utilisateur n'est jamais demandée par défaut et aucun suivi permanent n'est effectué. La recherche à proximité arrivera avec l'API.",
          },
          {
            titre: "Itinéraires plus tard",
            texte:
              "Le calcul d'itinéraires routiers et la planification automatique de circuits font partie des évolutions prévues après la première version.",
          },
        ].map((item) => (
          <div key={item.titre} className="rounded-2xl border border-encre/10 bg-surface p-5">
            <h2 className="font-display text-lg text-vert">{item.titre}</h2>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-encre/60">{item.texte}</p>
          </div>
        ))}
      </section>

      <section className="container-x mt-12">
        <div className="card flex flex-col items-start justify-between gap-5 p-6 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">Besoin d&apos;un repère local ?</p>
            <h2 className="mt-2 font-display text-2xl text-vert">
              {professionnels.length} professionnels vous accompagnent sur le territoire
            </h2>
            <p className="mt-1.5 max-w-xl text-[0.8125rem] leading-relaxed text-encre/60">
              Guides, hébergements et artisans vérifiés, avec leurs langues, leurs tarifs et leurs
              conditions.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/guides" className="btn btn-primary">
              Voir les profils
            </Link>
            <Link href="/assistant" className="btn btn-ghost">
              Demander à l&apos;assistant
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
