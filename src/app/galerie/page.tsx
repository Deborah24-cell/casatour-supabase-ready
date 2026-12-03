import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Galerie photos de Casamance",
  description:
    "Plages, bolongs, villages, cases à impluvium et artisanat : une galerie de photos de Basse, Moyenne et Haute-Casamance.",
};

type Photo = {
  src: string;
  legende: string;
  zone: string;
  large?: boolean;
};

const photos: Photo[] = [
  { src: "/images/hero-casamance.jpg", legende: "Paysage de Casamance", zone: "Région", large: true },
  { src: "/images/plage.jpg", legende: "Plage de Cap Skirring", zone: "Basse-Casamance" },
  { src: "/images/bolong.jpg", legende: "Bolongs du fleuve", zone: "Basse-Casamance" },
  { src: "/images/mangrove.jpg", legende: "Mangrove et palétuviers", zone: "Basse-Casamance" },
  { src: "/images/carabane.jpg", legende: "Île de Carabane", zone: "Basse-Casamance" },
  { src: "/images/elinkine.jpg", legende: "Elinkine, départ des pirogues", zone: "Basse-Casamance" },
  { src: "/images/kafountine.jpg", legende: "Kafountine", zone: "Basse-Casamance" },
  { src: "/images/village.jpg", legende: "Village de Casamance", zone: "Région" },
  { src: "/images/mlomp.jpg", legende: "Mlomp et ses cases", zone: "Moyenne-Casamance" },
  { src: "/images/impluvium.jpg", legende: "Case à impluvium", zone: "Moyenne-Casamance" },
  { src: "/images/roi-oussouye.jpg", legende: "Oussouye, pays diola", zone: "Moyenne-Casamance" },
  { src: "/images/sedhiou.jpg", legende: "Sédhiou", zone: "Moyenne-Casamance" },
  { src: "/images/kolda.jpg", legende: "Kolda", zone: "Haute-Casamance" },
  { src: "/images/culture.jpg", legende: "Scène de vie culturelle", zone: "Région" },
  { src: "/images/djembe.jpg", legende: "Djembé", zone: "Région" },
  { src: "/images/masque.jpg", legende: "Masque traditionnel", zone: "Région" },
  { src: "/images/artisanat.jpg", legende: "Artisanat local", zone: "Région" },
  { src: "/images/panier.jpg", legende: "Vannerie", zone: "Région" },
  { src: "/images/bogolan.jpg", legende: "Bogolan", zone: "Région" },
  { src: "/images/ecolodge.jpg", legende: "Éco-lodge", zone: "Basse-Casamance" },
];

export default function GaleriePage() {
  return (
    <>
      <section className="border-b border-encre/8 bg-sable-100 py-14 sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
            <Link href="/" className="hover:text-vert">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-encre/70">Galerie</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow">Galerie photos</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
              La Casamance sous tous ses angles
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-encre/60 sm:text-[0.9375rem]">
              {photos.length} photographies du littoral, des bolongs, des villages et des ateliers.
              Toutes les images de cette galerie sont des photos réelles, sans retouche générée par
              intelligence artificielle.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x mt-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <figure
              key={photo.src}
              className={`group relative overflow-hidden rounded-2xl border border-encre/10 bg-sable-100 ${
                photo.large ? "lg:col-span-2" : ""
              }`}
            >
              <div className={`relative ${photo.large ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
                <Image
                  src={photo.src}
                  alt={`${photo.legende} — Casamance`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-4 pb-3 pt-10">
                <span className="font-display text-sm text-white drop-shadow">
                  {photo.legende}
                </span>
                <span className="shrink-0 text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-white/75">
                  {photo.zone}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-4 text-[0.6875rem] text-encre/45">
          Photos fournies par la communauté et les professionnels du territoire.{" "}
          <Link href="/legal#photos" className="underline underline-offset-2 hover:text-vert">
            Crédits et licences
          </Link>
        </p>
      </section>

      <section className="container-x mt-14 mb-4">
        <div className="rounded-3xl bg-marine px-6 py-10 text-sable sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-light">Partager vos images</p>
            <h2 className="mt-3 font-display text-3xl leading-tight">
              Une photo à ajouter à la galerie ?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sable/65">
              Les voyageurs et les professionnels vérifiés publient leurs photos depuis la
              communauté. Chaque image reste la propriété de son auteur et peut être retirée à tout
              moment.
            </p>
          </div>
          <div className="mt-6 flex shrink-0 flex-wrap gap-2">
            <Link href="/communaute" className="btn btn-light">
              Aller à la communauté
            </Link>
            <Link href="/inscription" className="btn btn-light">
              Créer un compte
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
