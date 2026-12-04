import type { Metadata } from "next";
import Link from "next/link";
import { temoignages } from "@/lib/content";
import { destinations } from "@/lib/data";

export const metadata: Metadata = {
  title: "Témoignages et avis",
  description:
    "Ce que les voyageurs disent de KasaConnect, et les notes attribuées aux destinations de Casamance.",
};

export default function TemoignagesPage() {
  const classement = [...destinations].sort((a, b) => b.note - a.note).slice(0, 5);
  const moyenne =
    destinations.reduce((total, destination) => total + destination.note, 0) / destinations.length;
  const totalAvis = destinations.reduce((total, destination) => total + destination.avis, 0);

  return (
    <>
      <section className="border-b border-encre/8 bg-sable-100 py-14 sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
            <Link href="/" className="hover:text-vert">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-encre/70">Témoignages</span>
          </nav>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Témoignages & avis</p>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
                Ils ont voyagé avec KasaConnect
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-encre/60 sm:text-[0.9375rem]">
                Les avis portent uniquement sur des séjours et des commandes effectués par la
                plateforme. Aucun avis n&apos;est acheté, et un professionnel ne peut pas supprimer
                un avis défavorable.
              </p>
            </div>
            <div className="flex gap-3 text-[0.6875rem]">
              <div className="rounded-2xl border border-encre/10 bg-surface px-4 py-3">
                <p className="font-display text-2xl text-vert">{moyenne.toFixed(1)}/5</p>
                <p className="mt-0.5 text-encre/45">Note moyenne</p>
              </div>
              <div className="rounded-2xl border border-encre/10 bg-surface px-4 py-3">
                <p className="font-display text-2xl text-vert">{totalAvis}</p>
                <p className="mt-0.5 text-encre/45">Avis publiés</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x mt-10 grid gap-4 lg:grid-cols-3">
        {temoignages.map((temoignage) => (
          <article
            key={temoignage.nom}
            className="flex flex-col rounded-2xl border border-encre/10 bg-surface p-6 ring-1 ring-encre/5"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sauge text-[0.8125rem] font-bold text-vert">
                {temoignage.initiales}
              </span>
              <div>
                <p className="text-[0.8125rem] font-semibold text-vert">{temoignage.nom}</p>
                <p className="text-[0.6875rem] text-encre/45">{temoignage.role}</p>
              </div>
            </div>
            <p className="mt-4 flex-1 text-[0.8125rem] leading-relaxed text-encre/70">
              « {temoignage.texte} »
            </p>
            <p className="mt-4 text-[0.6875rem] font-semibold text-ocre">
              {"★".repeat(Math.round(temoignage.note))}
              <span className="ml-1.5 font-normal text-encre/40">{temoignage.note}/5</span>
            </p>
          </article>
        ))}
      </section>

      <section className="container-x mt-14">
        <h2 className="font-display text-2xl text-vert sm:text-3xl">Les destinations les mieux notées</h2>
        <ul className="mt-5 divide-y divide-encre/8 overflow-hidden rounded-2xl border border-encre/10 bg-surface">
          {classement.map((destination, index) => (
            <li key={destination.slug}>
              <Link
                href={`/destinations/${destination.slug}`}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-sable-100"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="text-[0.6875rem] font-bold text-encre/30">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[0.8125rem] font-semibold text-vert">
                      {destination.nom}
                    </span>
                    <span className="block truncate text-[0.6875rem] text-encre/45">
                      {destination.categorie} · {destination.avis} avis
                    </span>
                  </span>
                </span>
                <span className="shrink-0 text-[0.75rem] font-semibold text-ocre">
                  {destination.note.toFixed(1)}/5
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x mt-14 mb-4">
        <div className="rounded-3xl bg-marine px-6 py-10 text-sable sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-light">Votre avis compte</p>
            <h2 className="mt-3 font-display text-3xl leading-tight">
              Racontez votre séjour
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sable/65">
              Après votre retour, publiez votre récit et votre note depuis la communauté. Chaque
              avis est rattaché à une réservation confirmée.
            </p>
          </div>
          <div className="mt-6 flex shrink-0 flex-wrap gap-2">
            <Link href="/communaute" className="btn btn-light">
              Partager mon expérience
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
