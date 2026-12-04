import type { Metadata } from "next";
import Link from "next/link";
import { plats, type Plat } from "@/lib/content";
import { destinations } from "@/lib/data";

export const metadata: Metadata = {
  title: "Gastronomie de Casamance",
  description:
    "Caldou, soupou kandja, yassa, mafé, jus de bissap : les plats et boissons de Casamance, leurs ingredients et les destinations où les goûter.",
};

const zones: Record<Plat["zone"], string> = {
  basse: "Basse-Casamance",
  moyenne: "Moyenne-Casamance",
  haute: "Haute-Casamance",
  toutes: "Toute la Casamance",
};

const categories: Plat["categorie"][] = ["Plat", "Produit de la mer", "Boisson"];

export default function GastronomiePage() {
  return (
    <>
      <section className="border-b border-encre/8 bg-sable-100 py-14 sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
            <Link href="/" className="hover:text-vert">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-encre/70">Gastronomie</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow">Gastronomie</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
              La Casamance dans l&apos;assiette
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-encre/60 sm:text-[0.9375rem]">
              Riz, poisson, arachide, huile de palme et fruits d&apos;arbres : une cuisine de
              partage, préparée au mortier et servie dans un plat commun. Voici les plats et les
              boissons que l&apos;on retrouve d&apos;un village à l&apos;autre.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x mt-10">
        <div className="flex flex-wrap gap-2 text-[0.6875rem]">
          {categories.map((categorie) => {
            const nombre = plats.filter((plat) => plat.categorie === categorie).length;
            return (
              <span
                key={categorie}
                className="rounded-full border border-encre/12 bg-surface px-3 py-1.5 text-encre/55"
              >
                {categorie} · {nombre}
              </span>
            );
          })}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plats.map((plat) => {
            const destination = destinations.find((d) => d.slug === plat.ou);
            return (
              <article
                key={plat.slug}
                className="flex flex-col rounded-2xl border border-encre/10 bg-surface p-5 ring-1 ring-encre/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-marine/10"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-ocre-100 px-2.5 py-1 text-[0.5625rem] font-bold uppercase tracking-[0.12em] text-ocre">
                    {plat.categorie}
                  </span>
                  <span className="text-[0.625rem] text-encre/40">{zones[plat.zone]}</span>
                </div>
                <h2 className="mt-3 font-display text-xl leading-tight text-vert">{plat.nom}</h2>
                <p className="mt-1 text-[0.75rem] font-semibold text-encre/50">{plat.sousTitre}</p>
                <p className="mt-3 flex-1 text-[0.8125rem] leading-relaxed text-encre/65">
                  {plat.description}
                </p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {plat.ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="rounded-full bg-sable-100 px-2.5 py-1 text-[0.625rem] text-encre/55"
                    >
                      {ingredient}
                    </li>
                  ))}
                </ul>
                {destination ? (
                  <Link
                    href={`/destinations/${destination.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-[0.75rem] font-semibold text-ocre transition hover:gap-2.5"
                  >
                    Où goûter · {destination.nom}
                  </Link>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      <section className="container-x mt-14">
        <div className="rounded-3xl bg-marine px-6 py-10 text-sable sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-light">Bon à savoir</p>
            <h2 className="mt-3 font-display text-3xl leading-tight">
              Les prix sont donnés sur place
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sable/65">
              KasaConnect n&apos;affiche aucun tarif inventé : le prix d&apos;un plat dépend du
              restaurant, du marché du jour et de la saison. Demandez la carte sur place, ou
              contactez l&apos;établissement depuis sa fiche.
            </p>
          </div>
          <div className="mt-6 flex shrink-0 flex-wrap gap-2">
            <Link href="/guides" className="btn btn-light">
              Voir les hébergements
            </Link>
            <Link href="/destinations" className="btn btn-light">
              Explorer les destinations
            </Link>
          </div>
        </div>
      </section>

      <section className="container-x mt-10 mb-4 grid gap-4 text-[0.75rem] leading-relaxed text-encre/50 md:grid-cols-3">
        <p>
          <strong className="text-vert">Une cuisine de saison.</strong> Les huîtres se récoltent de
          décembre à avril, le ditakh en saison sèche : la carte change avec l&apos;année.
        </p>
        <p>
          <strong className="text-vert">Au mortier.</strong> Beaucoup de plats se préparent encore au
          pilon, en famille, avant d&apos;être servis dans un plat commun.
        </p>
        <p>
          <strong className="text-vert">À partager.</strong> Un repas se commande pour le groupe
          plutôt que par personne — comptez un plat pour trois ou quatre convives.
        </p>
      </section>
    </>
  );
}
