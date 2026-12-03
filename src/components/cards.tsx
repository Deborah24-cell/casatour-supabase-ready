import Image from "next/image";
import Link from "next/link";
import { fcfa, type Professionnel } from "@/lib/data";
import type { Activite } from "@/lib/content";
import { Etoiles, Pastille, Verification } from "@/components/ui";

export function ProfessionalCard({
  pro,
  featured = false,
}: {
  pro: Professionnel;
  featured?: boolean;
}) {
  const accents = {
    vert: "bg-marine text-sable",
    ocre: "bg-ocre text-white",
    lagune: "bg-lagune text-white",
  };
  return (
    <article className={`group flex flex-col overflow-hidden bg-surface ring-1 ring-encre/8 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-marine/10 ${featured ? "rounded-3xl shadow-sm" : "rounded-2xl"}`}>
      <div className={`relative overflow-hidden bg-sable-100 ${featured ? "aspect-[4/3]" : "aspect-[16/9]"}`}>
        {pro.image ? (
          <Image
            src={pro.image}
            alt={pro.nom}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#efe7da,#f4ebdd_70%)]">
            <span
              className={`flex h-16 w-16 items-center justify-center rounded-full font-display text-xl ${accents[pro.accent]}`}
            >
              {pro.initiales}
            </span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-ivoire/95 px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-[0.1em] text-marine">
          {pro.metier}
        </span>
      </div>

      <div className={`flex flex-1 flex-col ${featured ? "p-5 sm:p-6" : "p-5"}`}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={`font-display leading-tight text-vert ${featured ? "text-xl" : "text-lg"}`}>
            {pro.nom}
          </h3>
          {pro.verifie && <Verification />}
        </div>
        <p className="mt-1 text-[0.75rem] font-medium text-encre/55">{pro.ville}</p>
        <p className="mt-2.5 min-h-[3.75rem] line-clamp-3 text-[0.8125rem] leading-relaxed text-encre/65">
          {pro.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1">
          {pro.langues.slice(0, 3).map((langue) => (
            <span
              key={langue}
              className="rounded-full border border-encre/10 px-2 py-0.5 text-[0.625rem] text-encre/55"
            >
              {langue}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-encre/8 pt-4">
          <div>
            <p className="text-[0.6875rem] uppercase tracking-wider text-encre/55">
              À partir de
            </p>
            <p className="text-sm font-bold text-vert">
              {fcfa(pro.tarif)}{" "}
              <span className="text-[0.6875rem] font-medium text-encre/45">/ {pro.unite}</span>
            </p>
          </div>
          <Etoiles note={pro.note} />
        </div>
        <Link
          href={`/guides/${pro.slug}`}
          className="mt-4 inline-flex items-center justify-center rounded-full border border-vert/20 px-4 py-2 text-[0.75rem] font-semibold text-vert transition group-hover:border-vert group-hover:bg-marine group-hover:text-sable"
        >
          Voir la fiche
        </Link>
      </div>
    </article>
  );
}

export function ActiviteCard({ activite }: { activite: Activite }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-surface ring-1 ring-encre/8 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-marine/10">
      <Link href={`/guides?type=activite#${activite.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        <Image
          src={activite.image}
          alt={activite.nom}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-marine/85 px-2.5 py-1 text-[0.625rem] font-semibold text-sable backdrop-blur">
          {activite.categorie}
        </span>
        <span className="absolute bottom-3 right-3 rounded-full bg-ivoire/95 px-2.5 py-1 text-[0.6875rem] font-semibold text-marine">
          {activite.duree}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg leading-tight text-vert">{activite.nom}</h3>
        <p className="mt-1 text-[0.75rem] font-medium text-encre/55">
          {activite.lieu} · avec {activite.guide}
        </p>
        <p className="mt-2.5 line-clamp-3 text-[0.8125rem] leading-relaxed text-encre/65">
          {activite.description}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-encre/8 pt-4">
          <div>
            <p className="text-[0.625rem] uppercase tracking-wider text-encre/40">
              À partir de
            </p>
            <p className="text-sm font-bold text-vert">
              {fcfa(activite.prix)}{" "}
              <span className="text-[0.6875rem] font-medium text-encre/45">
                / {activite.unite}
              </span>
            </p>
          </div>
          <Etoiles note={activite.note} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          <Pastille ton="vert">{activite.groupe}</Pastille>
          <Link
            href={`/reservation?offre=${activite.slug}`}
            className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-ocre hover:text-vert"
          >
            Réserver
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProductCard({
  produit,
  featured = false,
}: {
  produit: {
    slug: string;
    nom: string;
    categorie: string;
    artisan: string;
    ville: string;
    prix: number;
    image: string;
    description: string;
    stock: number;
    delai: string;
  };
  featured?: boolean;
}) {
  return (
    <Link
      href={`/boutique/${produit.slug}`}
      className={`group flex flex-col overflow-hidden bg-surface ring-1 ring-encre/8 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-marine/10 ${featured ? "rounded-3xl shadow-sm" : "rounded-2xl"}`}
    >
      <div className={`relative overflow-hidden ${featured ? "aspect-[5/4]" : "aspect-square"}`}>
        <Image
          src={produit.image}
          alt={produit.nom}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-ivoire/95 px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-[0.1em] text-marine">
          {produit.categorie}
        </span>
      </div>
      <div className={`flex flex-1 flex-col ${featured ? "p-5" : "p-4"}`}>
        <p className="text-[0.625rem] uppercase tracking-wider text-ocre">
          {produit.artisan} · {produit.ville}
        </p>
        <h3 className="mt-1 font-display text-lg leading-tight text-vert">{produit.nom}</h3>
        <p className="mt-1.5 min-h-10 line-clamp-2 text-[0.75rem] leading-relaxed text-encre/60">
          {produit.description}
        </p>
        <div className="mt-auto flex items-end justify-between border-t border-encre/8 pt-3">
          <p className="text-sm font-bold text-vert">{fcfa(produit.prix)}</p>
          <span className="text-[0.6875rem] text-encre/45">
            {produit.stock > 0 ? `${produit.stock} en stock` : "Sur commande"}
          </span>
        </div>
      </div>
    </Link>
  );
}
