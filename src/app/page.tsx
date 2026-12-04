"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent, MouseEvent } from "react";
import { SearchBar } from "@/components/search-bar";
import { DestinationCard } from "@/components/destination-card";
import { ProductCard, ProfessionalCard } from "@/components/cards";
import { Etoiles, SectionHead } from "@/components/ui";
import { AnimatedStats } from "@/components/animated-stats";
import {
  destinations,
  professionnels,
  produits,
  publications,
} from "@/lib/data";
import { activites, plats, temoignages, videos } from "@/lib/content";
import { useLangue } from "@/lib/i18n";
import { useEstConnecte } from "@/lib/use-session";

const envies = [
  {
    label: "Plages & lagunes",
    image: "/images/plage.jpg",
    cat: "Plages & lagunes",
  },
  {
    label: "Nature & bolongs",
    image: "/images/bolong.jpg",
    cat: "Nature & bolongs",
  },
  {
    label: "Culture & villages",
    image: "/images/village.jpg",
    cat: "Culture & villages",
  },
  { label: "Patrimoine", image: "/images/impluvium.jpg", cat: "Patrimoine" },
  {
    label: "Saveurs & artisanat",
    image: "/images/panier.jpg",
    cat: "Saveurs & artisanat",
  },
];

const territoires = [
  {
    zone: "basse" as const,
    nom: "Basse-Casamance",
    theme: "Océan & mangroves",
    image: "/images/plage.jpg",
    resume: "Ziguinchor, Bignona, Oussouye, Cap Skirring, Carabane, Elinkine, Mlomp et Kafountine : le littoral, les bolongs et les pirogues.",
  },
  {
    zone: "moyenne" as const,
    nom: "Moyenne-Casamance",
    theme: "Culture & forêts",
    image: "/images/impluvium.jpg",
    resume: "Sédhiou, Bounkiling, Goudomp, Marsassoum et Tanaf : fleuves, rizières, mangroves et culture mandingue.",
  },
  {
    zone: "haute" as const,
    nom: "Haute-Casamance",
    theme: "Savane & traditions",
    image: "/images/kolda.jpg",
    resume: "Kolda, Vélingara, Médina Yoro Foulah, Diaobé et Médina Gounass : savane, élevage et traditions du Fouladou.",
  },
];

const zonesLisibles: Record<"basse" | "moyenne" | "haute" | "toutes", string> = {
  basse: "Basse-Casamance",
  moyenne: "Moyenne-Casamance",
  haute: "Haute-Casamance",
  toutes: "Toute la Casamance",
};

const galerie = [
  { src: "/images/plage.jpg", legende: "Cap Skirring" },
  { src: "/images/bolong.jpg", legende: "Bolongs du fleuve" },
  { src: "/images/impluvium.jpg", legende: "Case à impluvium" },
  { src: "/images/artisanat.jpg", legende: "Atelier d'artisan" },
  { src: "/images/village.jpg", legende: "Village de Casamance" },
];

const chiffres = [
  { value: 10, label: "destinations documentées", icon: "destination" as const },
  { value: 6, label: "professionnels vérifiés", icon: "professional" as const },
  { value: 250, suffix: "+", label: "expériences partagées", icon: "experience" as const },
  { value: 4, label: "langues disponibles", icon: "language" as const },
];

/** Le cookie de session existe déjà : on laisse la navigation se faire. */
function sessionPresente() {
  return typeof document !== "undefined" && document.cookie.includes("-auth-token");
}

export default function Home() {
  const { t } = useLangue();
  const router = useRouter();
  const connecte = useEstConnecte();

  // Un visiteur non connecté est envoyé vers la connexion. Un membre connecté
  // navigue normalement, sinon chaque clic le ramenait sur /connexion.
  // Gère aussi les clics du milieu et Ctrl/⌘/Maj/Alt + clic, qui ouvrent sinon un onglet.
  const versConnexion = (event: MouseEvent<HTMLElement>) => {
    if (connecte || sessionPresente()) return;
    if (!(event.target as HTMLElement).closest("a, button")) return;
    event.preventDefault();
    event.stopPropagation();
    router.push("/connexion");
  };
  const soumissionVersConnexion = (event: FormEvent<HTMLElement>) => {
    if (connecte || sessionPresente()) return;
    event.preventDefault();
    event.stopPropagation();
    router.push("/connexion");
  };
  const compteZone = (zone: "basse" | "moyenne" | "haute") =>
    destinations.filter((destination) => destination.zone === zone).length;
  const prosVedettes = [
    professionnels[0],
    professionnels[2],
    professionnels[4],
  ];
  const postsVedettes = publications.slice(0, 2);
  const produitsVedettes = produits.slice(0, 3);

  return (
    <div
      onClickCapture={versConnexion}
      onAuxClickCapture={versConnexion}
      onSubmitCapture={soumissionVersConnexion}
    >
      <section className="home-hero-section pt-4 sm:pt-6">
        <div className="container-x">
          <div className="home-hero group relative isolate min-h-[600px] overflow-hidden rounded-[1.5rem] bg-marine shadow-[0_30px_90px_-42px_rgba(10,44,33,0.75)] sm:rounded-[2rem] lg:min-h-[700px]">
            <Image
              src="/images/hero-casamance.jpg"
              alt="Paysage de Casamance, palmiers et pirogues au bord du fleuve"
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-[58%_center] transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#081a2b]/95 via-[#102a43]/70 to-[#102a43]/15" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081a2b]/60 via-transparent to-black/10" />
            <div className="relative flex min-h-[600px] max-w-4xl flex-col justify-center px-5 pb-16 pt-12 sm:min-h-[700px] sm:px-10 sm:pb-28 sm:pt-16 lg:px-16">
              <p className="rise inline-flex w-fit items-center gap-2 rounded-full border border-sable/25 bg-marine/40 px-4 py-2 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-sable/95 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-ocre-400" />
                Casamance · Sénégal
              </p>
              <h1 className="rise mt-5 max-w-3xl font-display text-[2.5rem] leading-[1.02] tracking-tight text-sable sm:mt-6 sm:text-6xl lg:text-[5rem]">
                {t("Explorez la Casamance")}
                <br />
                <span className="italic text-ocre-400">{t("autrement")}</span>.
              </h1>
              <p className="rise rise-1 mt-4 max-w-xl text-sm leading-6 text-sable/90 sm:mt-6 sm:text-base sm:leading-8">
                {t(
                  "Explorez la Casamance et découvrez des destinations, des expériences touristiques et des rencontres authentiques avec celles et ceux qui font vivre le territoire.",
                )}
              </p>
              <div className="rise rise-2 mt-6 flex flex-col gap-3 min-[420px]:flex-row sm:mt-8">
                <Link href="/destinations" className="btn btn-ocre">
                  {t("Explorer les destinations")}
                </Link>
                <Link href="/guides" className="btn border border-sable/45 bg-marine/25 text-sable backdrop-blur-sm transition-colors hover:bg-sable/15">
                  {t("Trouver un guide")}
                </Link>
              </div>
              <div className="rise rise-3 mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-[0.6875rem] text-sable/85 sm:mt-10">
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12.5l4.2 4.2L19 6.8"
                      stroke="#BC835C"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {t("Professionnels vérifiés")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12.5l4.2 4.2L19 6.8"
                      stroke="#BC835C"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {t("Paiement après acceptation")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12.5l4.2 4.2L19 6.8"
                      stroke="#BC835C"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {t("Artisanat local")}
                </span>
              </div>
            </div>
            <div className="absolute bottom-5 right-5 hidden max-w-xs rounded-2xl border border-white/20 bg-marine/50 p-4 text-sable shadow-xl backdrop-blur-md sm:block lg:bottom-8 lg:right-8">
              <p className="text-[0.625rem] font-bold uppercase tracking-[0.2em] text-ocre-400">
                {t("Entre fleuve et océan")}
              </p>
              <p className="mt-1 font-display text-lg leading-snug">
                {t("Bolongs, villages et Atlantique")}
              </p>
            </div>
          </div>

          <div className="relative z-40 -mt-8 px-1 sm:-mt-10 sm:px-8">
            <SearchBar />
          </div>

          <AnimatedStats
            stats={chiffres.map((chiffre) => ({ ...chiffre, label: t(chiffre.label) }))}
          />
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 sm:mt-24">
        <SectionHead
          eyebrow={t("Explorer par envie")}
          titre={t("Quel voyage vous ressemble ?")}
          intro={t(
            "Cinq façons d'entrer en Casamance, du sable de Cap Skirring aux cases à impluvium de Mlomp.",
          )}
        />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {envies.map((envie) => (
            <Link
              key={envie.label}
              href={`/destinations?cat=${encodeURIComponent(envie.cat)}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl shadow-sm ring-1 ring-encre/8 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:rounded-3xl"
            >
              <Image
                src={envie.image}
                alt={envie.label}
                fill
                sizes="(max-width: 640px) 50vw, 20vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-marine-700/90 via-marine/5 to-transparent transition-colors group-hover:from-marine-700/95" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5 sm:p-5">
                <span className="text-[0.8125rem] font-semibold leading-tight text-sable sm:text-sm">
                  {t(envie.label)}
                </span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sable/20 text-sable backdrop-blur transition group-hover:bg-ocre group-hover:text-white">
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12h14M13 6l6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 sm:mt-24">
        <SectionHead
          eyebrow={t("Trois territoires")}
          titre={t("Basse, Moyenne, Haute-Casamance")}
          intro={t(
            "Trois identités fortes, du sable de Cap Skirring aux savanes du Fouladou. Chaque zone a ses villages, ses saisons et ses guides.",
          )}
          action={{ href: "/destinations", label: t("Toutes les destinations") }}
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {territoires.map((territoire) => (
            <Link
              key={territoire.zone}
              href={`/destinations?zone=${territoire.zone}`}
              className="group relative isolate flex min-h-[17rem] flex-col justify-end overflow-hidden rounded-2xl bg-marine p-5 text-sable shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <Image
                src={territoire.image}
                alt={territoire.nom}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover opacity-75 transition duration-700 group-hover:scale-105 group-hover:opacity-85"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-marine-700/95 via-marine/45 to-transparent" />
              <span className="relative">
                <span className="block text-[0.625rem] font-bold uppercase tracking-[0.18em] text-ocre-400">
                  {t(territoire.theme)}
                </span>
                <span className="mt-1 block font-display text-2xl leading-tight">
                  {t(territoire.nom)}
                </span>
                <span className="mt-2 block text-[0.75rem] leading-relaxed text-sable/75">
                  {t(territoire.resume)}
                </span>
                <span className="mt-3 inline-flex items-center gap-2 text-[0.6875rem] font-semibold text-sable/90">
                  {compteZone(territoire.zone)} {t("destinations documentées")} →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 sm:mt-28">
        <SectionHead
          eyebrow={t("Destinations phares")}
          titre={t("Les incontournables, sans les raccourcis")}
          intro={t(
            "Des fiches nourries par les habitants et les guides locaux : accès, saison, durées, temps forts.",
          )}
          action={{
            href: "/destinations",
            label: t("Toutes les destinations"),
          }}
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.slice(0, 3).map((destination) => (
            <DestinationCard key={destination.slug} destination={destination} featured />
          ))}
        </div>
      </section>

      <section data-reveal className="home-section mt-20 bg-sable-100 py-16 sm:mt-28 sm:py-20">
        <div className="container-x">
          <SectionHead
            eyebrow={t("La Casamance en mouvement")}
            titre={t("Des films tournés sur place")}
            intro={t(
              "Traversées, ateliers et cérémonies : les professionnels du territoire racontent en images, avec l'accord des familles.",
            )}
            action={{ href: "/videos", label: t("Explorer la vidéothèque") }}
          />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {videos.slice(0, 3).map((video) => (
              <Link key={video.id} href="/videos" className="group block">
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-marine">
                  <Image
                    src={video.image}
                    alt={video.titre}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover opacity-85 transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-marine-700/80 via-transparent to-transparent" />
                  <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ivoire/90 text-marine shadow-lg transition duration-300 group-hover:bg-ocre group-hover:text-white">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-full bg-marine/85 px-2 py-0.5 text-[0.625rem] font-semibold text-sable backdrop-blur">
                    {video.duree}
                  </span>
                </div>
                <p className="mt-3 text-[0.625rem] uppercase tracking-[0.14em] text-encre/45">
                  {t(video.categorie)} · {video.date}
                </p>
                <h3 className="mt-1 font-display text-lg leading-snug text-vert">
                  {video.titre}
                </h3>
                <p className="mt-1 text-[0.75rem] text-encre/50">
                  {video.auteur} · {t(video.role)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section data-reveal className="home-section mt-20 bg-marine py-16 sm:mt-28 sm:py-20">
        <div className="container-x">
          <SectionHead
            clair
            eyebrow={t("Vivre la Casamance")}
            titre={t("Trois façons de prendre le temps")}
            intro={t(
              "La région ne se visite pas au pas de course. Voici comment les habitants invitent à la découvrir.",
            )}
            action={{
              href: "/guides?type=activite",
              label: t("Voir les activités"),
            }}
          />
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {activites.slice(0, 3).map((activite, index) => (
              <article key={activite.slug} className="group">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                  <Image
                    src={activite.image}
                    alt={activite.nom}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-marine/80 px-2.5 py-1 text-[0.625rem] font-semibold text-sable backdrop-blur">
                    0{index + 1} · {activite.categorie}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl text-sable">
                  {activite.nom}
                </h3>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-sable/60">
                  {activite.description.split(". ")[0]}.
                </p>
                <div className="mt-3 flex items-center justify-between text-[0.6875rem]">
                  <span className="text-sable/45">
                    {activite.lieu} · {activite.duree}
                  </span>
                  <Link
                    href={`/reservation?offre=${activite.slug}`}
                    className="font-semibold text-ocre-400 hover:text-sable"
                  >
                    {t("Réserver")}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 sm:mt-28">
        <SectionHead
          eyebrow={t("Goûts de Casamance")}
          titre={t("La cuisine comme une invitation")}
          intro={t(
            "Caldou, soupou kandja, yassa : les plats racontent le fleuve, les jardins et les cérémonies.",
          )}
          action={{ href: "/gastronomie", label: t("Explorer la gastronomie") }}
        />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {plats.slice(0, 3).map((plat) => (
            <article key={plat.slug} className="card flex h-full flex-col p-6">
              <p className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-ocre">
                {t(plat.categorie)} · {t(zonesLisibles[plat.zone])}
              </p>
              <h3 className="mt-2 font-display text-xl text-vert">{plat.nom}</h3>
              <p className="mt-1 text-[0.8125rem] italic text-encre/55">{plat.sousTitre}</p>
              <p className="mt-3 flex-1 text-[0.8125rem] leading-relaxed text-encre/65">
                {plat.description.split(". ")[0]}.
              </p>
              <p className="mt-4 flex flex-wrap gap-1.5">
                {plat.ingredients.slice(0, 4).map((ingredient) => (
                  <span
                    key={ingredient}
                    className="rounded-full bg-sable-100 px-2.5 py-1 text-[0.625rem] text-encre/55"
                  >
                    {t(ingredient)}
                  </span>
                ))}
              </p>
              <Link
                href="/gastronomie"
                className="mt-4 text-[0.6875rem] font-semibold text-ocre hover:text-vert"
              >
                {t("Recette et adresses")} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 sm:mt-28">
        <SectionHead
          eyebrow={t("À ceux qui la font vivre")}
          titre={t("Guides, artisans, hôteliers et acteurs locaux")}
          intro={t(
            "Chaque statut professionnel est vérifié par KasaConnect. Les langues, les tarifs et les conditions sont affichés avant la demande.",
          )}
          action={{ href: "/guides", label: t("Tous les professionnels") }}
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {prosVedettes.map((pro) => (
            <ProfessionalCard key={pro.slug} pro={pro} featured />
          ))}
        </div>
      </section>

      <section data-reveal className="home-section mt-20 bg-sable-100 py-16 sm:mt-28 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow">{t("Connectez-vous")}</p>
            <h2 className="mt-3 max-w-md font-display text-3xl leading-[1.1] tracking-tight text-vert sm:text-[2.6rem]">
              {t("Un fil commun, des voix locales")}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-encre/65">
              {t(
                "Récits de voyage, adresses, offres de saison, coulisses d'atelier : le fil rassemble voyageurs et professionnels, avec deux lectures — intelligente ou chronologique.",
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-[0.6875rem] text-encre/50">
              {[
                "6 réactions",
                "Cercle restreint",
                "Carnets de voyage",
                "Albums souvenirs",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-encre/12 px-2.5 py-1"
                >
                  {t(item)}
                </span>
              ))}
            </div>
            <Link href="/communaute" className="btn btn-primary mt-7">
              {t("Rejoindre le fil")}
            </Link>
          </div>

          <div className="space-y-4">
            {postsVedettes.map((post) => (
              <article
                key={post.id}
                className="card overflow-hidden rounded-2xl bg-surface shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="flex items-center gap-3 px-5 pt-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-marine/10 font-display text-xs font-semibold text-vert">
                    {post.initiales}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.8125rem] font-bold text-vert">
                      {post.auteur}
                    </p>
                    <p className="truncate text-[0.625rem] text-encre/45">
                      {post.role}
                    </p>
                  </div>
                  <span className="ml-auto text-[0.625rem] text-encre/35">
                    {post.temps}
                  </span>
                </div>
                <p className="line-clamp-3 px-5 py-3 text-[0.8125rem] leading-relaxed text-encre/70">
                  {post.texte}
                </p>
                {post.image && (
                  <div className="relative mx-3 overflow-hidden rounded-xl">
                    <div className="relative aspect-[16/8]">
                      <Image
                        src={post.image}
                        alt={`Publication de ${post.auteur}`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 620px"
                        className="object-cover transition-transform duration-700 hover:scale-[1.02]"
                      />
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between px-5 py-3 text-[0.6875rem] text-encre/45">
                  <span>{post.reactions.map((r) => r.emoji).join(" ")}</span>
                  <span>
                    {post.commentaires} {t("commentaires")}
                  </span>
                </div>
              </article>
            ))}
            <Link
              href="/communaute"
              className="block rounded-xl border border-dashed border-vert/25 px-4 py-3 text-center text-[0.75rem] font-semibold text-vert transition hover:bg-surface/60"
            >
              {t("Voir tout le fil et réagir aux publications →")}
            </Link>
          </div>
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 sm:mt-28">
        <SectionHead
          eyebrow={t("Boutique artisanale")}
          titre={t("Des objets qui ont une main, un nom, un village")}
          intro={t(
            "Vannerie, sculpture, textile et instruments : les artisans fixent leurs prix et organisent la livraison.",
          )}
          action={{ href: "/boutique", label: t("Toute la boutique") }}
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {produitsVedettes.map((produit) => (
            <ProductCard key={produit.slug} produit={produit} featured />
          ))}
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 grid gap-5 sm:mt-28 md:grid-cols-2">
        <Link
          href="/carte"
          className="group relative overflow-hidden rounded-3xl bg-marine p-7 text-sable transition hover:bg-marine-600"
        >
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-lagune/30 blur-2xl" />
          <div className="relative">
            <p className="eyebrow eyebrow-light">{t("Cartographie")}</p>
            <h2 className="mt-3 max-w-sm font-display text-2xl leading-tight sm:text-3xl">
              {t("Une carte pour situer chaque rencontre")}
            </h2>
            <p className="mt-3 max-w-sm text-[0.8125rem] leading-relaxed text-sable/65">
              {t(
                "Destinations, hébergements, guides et artisans : repérez-les sur une carte interactive, puis ouvrez la fiche.",
              )}
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ocre-400">
              {t("Ouvrir la carte")}
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
          <svg
            viewBox="0 0 300 150"
            className="relative mt-6 h-28 w-full opacity-80"
            aria-hidden="true"
          >
            <path
              d="M0 20 C60 40 70 95 150 85 C220 76 240 30 300 45"
              fill="none"
              stroke="#7c9ab4"
              strokeWidth="16"
              strokeLinecap="round"
              opacity=".6"
            />
            <path
              d="M40 130 C80 95 130 120 170 90 C210 60 240 80 300 95"
              fill="none"
              stroke="#4a6b88"
              strokeWidth="10"
              strokeLinecap="round"
              opacity=".7"
            />
            {[
              [60, 76],
              [125, 88],
              [182, 70],
              [238, 58],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="10" fill="#102a43" opacity=".85" />
                <circle cx={x} cy={y} r="3.2" fill="#BC835C" />
              </g>
            ))}
          </svg>
        </Link>

        <div className="relative overflow-hidden rounded-3xl bg-ocre-100 p-7">
          <div className="absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-ocre/15" />
          <div className="relative">
            <p className="eyebrow">{t("Assistant touristique")}</p>
            <h2 className="mt-3 max-w-sm font-display text-2xl leading-tight text-vert sm:text-3xl">
              {t("Une question avant de partir ?")}
            </h2>
            <p className="mt-3 max-w-sm text-[0.8125rem] leading-relaxed text-encre/65">
              {t(
                "L'assistant s'appuie sur les contenus publiés : destinations, offres, conditions de réservation. Il ne crée ni prix ni disponibilité.",
              )}
            </p>
            <div className="mt-5 space-y-2">
              <p className="ml-8 rounded-xl rounded-br-sm bg-surface/70 px-3 py-2 text-[0.75rem] text-encre/70">
                {t("Que voir à Carabane en deux jours ?")}
              </p>
              <p className="mr-4 rounded-xl rounded-bl-sm bg-marine px-3 py-2 text-[0.75rem] text-sable">
                {t(
                  "Deux jours suffisent pour l'île : traversée depuis Elinkine, rizières et comptoir colonial.",
                )}
              </p>
            </div>
            <Link href="/assistant" className="btn btn-primary mt-5">
              {t("Poser une question")}
            </Link>
          </div>
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 sm:mt-28">
        <div className="rounded-3xl bg-ocre px-6 py-12 text-white sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-xl">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.22em] text-white/70">
              {t("Guides · hébergements · artisans")}
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.1] sm:text-[2.5rem]">
              {t(
                "Faites-vous trouver par les voyageurs qui cherchent vraiment la Casamance.",
              )}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              {t(
                "Un profil professionnel vérifié, des demandes qualifiées, un tableau de bord pour vos réservations, vos produits et vos revenus.",
              )}
            </p>
          </div>
          <div className="mt-7 flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Link href="/pro" className="btn btn-light">
              {t("Demander un statut pro")}
            </Link>
            <Link
              href="/tableau-de-bord"
              className="btn border border-white/40 text-white hover:bg-white/10"
            >
              {t("Voir le tableau de bord")}
            </Link>
          </div>
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 sm:mt-28">
        <SectionHead
          eyebrow={t("Ils ont voyagé avec KasaConnect")}
          titre={t("Des séjours préparés, des rencontres tenues")}
        />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {temoignages.map((t) => (
            <figure key={t.nom} className="card flex h-full flex-col p-6">
              <Etoiles note={t.note} taille={13} />
              <blockquote className="mt-4 flex-1 text-[0.875rem] leading-relaxed text-encre/70">
                « {t.texte} »
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-encre/8 pt-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sauge font-display text-xs text-vert">
                  {t.initiales}
                </span>
                <span>
                  <span className="block text-[0.8125rem] font-bold text-vert">
                    {t.nom}
                  </span>
                  <span className="block text-[0.6875rem] text-encre/45">
                    {t.role}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section data-reveal className="home-section container-x mt-20 sm:mt-28">
        <SectionHead
          eyebrow={t("Instantanés")}
          titre={t("La Casamance sous tous ses angles")}
          intro={t(
            "Photographies réelles du littoral, des bolongs, des villages et des ateliers, sans image générée.",
          )}
          action={{ href: "/galerie", label: t("Explorer la galerie") }}
        />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {galerie.map((photo, index) => (
            <Link
              key={photo.src}
              href="/galerie"
              className={`group relative overflow-hidden rounded-2xl bg-marine ${
                index === 0
                  ? "col-span-2 aspect-[16/10] sm:col-span-2 sm:row-span-2 sm:aspect-auto"
                  : "aspect-square"
              }`}
            >
              <Image
                src={photo.src}
                alt={photo.legende}
                fill
                sizes={index === 0 ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"}
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-marine-700/70 via-transparent to-transparent" />
              <span className="absolute bottom-2.5 left-3 text-[0.625rem] font-semibold text-sable/90">
                {t(photo.legende)}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
