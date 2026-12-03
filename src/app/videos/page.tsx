import type { Metadata } from "next";
import Link from "next/link";
import { VideoGallery } from "@/components/video-gallery";
import { videos } from "@/lib/content";

export const metadata: Metadata = {
  title: "Vidéothèque de Casamance",
  description:
    "Reportages, expériences de voyageurs et coulisses d'atelier en Casamance : une vidéothèque pour découvrir le territoire avant de partir.",
};

export default function VideosPage() {
  return (
    <>
      <section className="border-b border-encre/8 bg-sable-100 py-14 sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
            <Link href="/" className="hover:text-vert">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-encre/70">Vidéos</span>
          </nav>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Vidéothèque</p>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
                Regarder avant de partir
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-encre/60 sm:text-[0.9375rem]">
                Des films courts tournés par les guides, les artisans et les voyageurs : le delta,
                les villages, les ateliers et les plages.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-[0.6875rem]">
              {["Destinations", "Culture", "Artisanat", "Expériences", "Reportage"].map((cat) => (
                <span
                  key={cat}
                  className="rounded-full border border-encre/12 bg-surface px-3 py-1.5 text-encre/55"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x mt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[0.6875rem] text-encre/40">
            {videos.length} vidéos · qualités visées 360p à 1080p · 60 minutes maximum
          </p>
          <p className="rounded-full bg-sable-100 px-3 py-1 text-[0.625rem] font-semibold text-encre/45">
            Aperçu · lecteur non connecté
          </p>
        </div>
        <VideoGallery videos={videos} />
      </section>

      <section className="container-x mt-14">
        <div className="rounded-3xl bg-marine px-6 py-10 text-sable sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-light">Partager une vidéo</p>
            <h2 className="mt-3 font-display text-3xl leading-tight">
              Racontez la Casamance avec vos images
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sable/65">
              Les professionnels vérifiés peuvent publier leurs vidéos, choisir la visibilité
              (publique, abonnés, privée) et activer ou non le téléchargement. La diffusion
              s&apos;appuiera sur Cloudinary, avec des protections d&apos;accès côté serveur.
            </p>
          </div>
          <div className="mt-6 flex shrink-0 gap-2">
            <Link href="/pro" className="btn btn-light">
              Devenir professionnel
            </Link>
            <Link href="/inscription" className="btn btn-light">
              Créer un compte
            </Link>
          </div>
        </div>
      </section>

      <section className="container-x mt-10 grid gap-4 text-[0.75rem] leading-relaxed text-encre/50 md:grid-cols-3">
        <p>
          <strong className="text-vert">Droits et visibilité.</strong> Chaque vidéo porte un niveau
          de visibilité et des droits de téléchargement définis par son auteur.
        </p>
        <p>
          <strong className="text-vert">Hors connexion.</strong> Certaines vidéos pourront être
          conservées localement en PWA, sans jamais considérer une action comme envoyée avant
          confirmation du serveur.
        </p>
        <p>
          <strong className="text-vert">Monétisation.</strong> Les revenus des vidéos et des
          portefeuilles professionnels seront développés dans une phase dédiée, sous réserve du
          cadre contractuel.
        </p>
      </section>
    </>
  );
}
