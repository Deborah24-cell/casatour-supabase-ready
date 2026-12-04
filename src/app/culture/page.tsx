import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { videos } from "@/lib/content";
import {
  communautes,
  danses,
  galerie,
  langues,
  patrimoine,
  savoirFaire,
  sourcesGenerales,
} from "@/lib/culture";

export const metadata: Metadata = {
  title: "Culture de la Casamance",
  description:
    "Traditions, langues, musiques, patrimoine, artisanat et agenda culturel de la Casamance, documentés avec les communautés.",
};

export const dynamic = "force-dynamic";

type Contenu = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image: string | null;
  territory: string | null;
  locality: string | null;
  community: string | null;
  published_at: string | null;
  cultural_categories: { name: string; slug: string } | null;
};

type Evenement = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  location: string | null;
  territory: string | null;
  start_date: string;
  end_date: string | null;
  start_time: string | null;
  organizer_name: string | null;
  cover_image: string | null;
  cultural_categories: { name: string; slug: string } | null;
};

const ancres = [
  { href: "#contenus", label: "Contenus" },
  { href: "#traditions", label: "Traditions" },
  { href: "#musiques", label: "Musiques" },
  { href: "#langues", label: "Langues" },
  { href: "#patrimoine", label: "Patrimoine" },
  { href: "#artisanat", label: "Artisanat" },
  { href: "#galerie", label: "Galerie" },
  { href: "#agenda", label: "Agenda" },
];

function dateEvenement(date: string, fin?: string | null) {
  const debut = new Date(`${date}T12:00:00`);
  if (Number.isNaN(debut.getTime())) return date;
  const format = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  if (fin && fin !== date) {
    const finDate = new Date(`${fin}T12:00:00`);
    if (!Number.isNaN(finDate.getTime())) return `Du ${format.format(debut)} au ${format.format(finDate)}`;
  }
  return format.format(debut);
}

export default async function CulturePage({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string; lieu?: string }>;
}) {
  const { categorie = "", lieu = "" } = await searchParams;
  const supabase = await createClient();

  const aujourdhui = new Date().toISOString().slice(0, 10);
  const [contenusResult, evenementsResult, categoriesResult] = await Promise.all([
    supabase
      .from("cultural_contents")
      .select(
        "id, title, slug, description, cover_image, territory, locality, community, published_at, cultural_categories(name, slug)",
      )
      .eq("status", "publie")
      .order("published_at", { ascending: false })
      .limit(24),
    supabase
      .from("cultural_events")
      .select(
        "id, title, slug, description, location, territory, start_date, end_date, start_time, organizer_name, cover_image, cultural_categories(name, slug)",
      )
      .eq("status", "publie")
      .gte("start_date", aujourdhui)
      .order("start_date", { ascending: true })
      .limit(30),
    supabase.from("cultural_categories").select("name, slug").order("ordre"),
  ]);

  const contenus = (contenusResult.data ?? []) as unknown as Contenu[];
  const evenements = (evenementsResult.data ?? []) as unknown as Evenement[];
  const categories = (categoriesResult.data ?? []) as { name: string; slug: string }[];
  const tablesDisponibles = !contenusResult.error && !evenementsResult.error;

  const contenusFiltres = contenus.filter((contenu) => {
    if (categorie && contenu.cultural_categories?.slug !== categorie) return false;
    if (lieu && contenu.locality !== lieu && contenu.territory !== lieu) return false;
    return true;
  });

  const lieux = Array.from(
    new Set(evenements.map((evenement) => evenement.location).filter(Boolean) as string[]),
  );
  const evenementsFiltres = evenements.filter((evenement) => !lieu || evenement.location === lieu);
  const videosCulture = videos.filter((video) => video.categorie === "Culture" || video.categorie === "Reportage");

  return (
    <div className="pb-12">
      {/* Bannière immersive */}
      <section className="relative isolate overflow-hidden bg-marine text-sable">
        <Image
          src="/images/culture.jpg"
          alt="Scène culturelle en Casamance"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover opacity-55"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-marine via-marine/85 to-marine/35" />
        <div className="container-x py-16 sm:py-24">
          <nav aria-label="Fil d’Ariane" className="text-[0.6875rem] text-sable/55">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/85">Culture</span>
          </nav>
          <p className="eyebrow eyebrow-light mt-6">Patrimoine vivant</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl leading-[1.03] tracking-tight sm:text-5xl lg:text-6xl">
            Découvrez l’âme et les traditions de la Casamance
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-sable/75 sm:text-[0.9375rem]">
            Langues, récits, musiques, savoir-faire et lieux de mémoire : une entrée respectueuse
            dans les cultures de la région, construite avec celles et ceux qui les transmettent.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#contenus" className="btn btn-light">
              Explorer la culture
            </a>
            <a href="#agenda" className="btn border border-sable/35 text-sable hover:bg-sable/10">
              Découvrir les événements
            </a>
          </div>
          <p className="mt-6 max-w-xl text-[0.625rem] leading-relaxed text-sable/45">
            Certaines pratiques sont réservées aux communautés. Les contenus signalent les
            restrictions connues et ne publient jamais d’informations cérémonielles confidentielles.
          </p>
        </div>
      </section>

      {/* Navigation interne */}
      <nav aria-label="Sections culturelles" className="sticky top-[4.25rem] z-30 border-b border-encre/10 bg-fond/95 backdrop-blur lg:top-20">
        <div className="container-x flex gap-1 overflow-x-auto py-2">
          {ancres.map((ancre) => (
            <a
              key={ancre.href}
              href={ancre.href}
              className="whitespace-nowrap rounded-full px-3 py-1.5 text-[0.6875rem] font-semibold text-encre/55 transition hover:bg-sable-100 hover:text-vert"
            >
              {ancre.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="container-x space-y-16 pt-10">
        {/* Contenus publiés */}
        <section id="contenus" className="scroll-mt-32">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Fiches documentées</p>
              <h2 className="mt-2 font-display text-3xl text-vert">Contenus culturels publiés</h2>
              <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-encre/55">
                Chaque fiche est relue avant publication et cite ses sources. Les contributions des
                acteurs culturels passent par la modération de l’administration.
              </p>
            </div>
            <Link href="/admin/culture" className="text-[0.6875rem] font-semibold text-ocre hover:text-vert">
              Espace de gestion →
            </Link>
          </div>

          {categories.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/culture#contenus"
                className={`rounded-full border px-3 py-1.5 text-[0.6875rem] font-semibold transition ${
                  categorie === ""
                    ? "border-vert bg-marine text-sable"
                    : "border-encre/12 text-encre/55 hover:text-vert"
                }`}
              >
                Toutes les catégories
              </Link>
              {categories.map((item) => (
                <Link
                  key={item.slug}
                  href={`/culture?categorie=${item.slug}#contenus`}
                  className={`rounded-full border px-3 py-1.5 text-[0.6875rem] font-semibold transition ${
                    categorie === item.slug
                      ? "border-vert bg-marine text-sable"
                      : "border-encre/12 text-encre/55 hover:text-vert"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          )}

          {!tablesDisponibles ? (
            <p className="mt-5 rounded-xl border border-dashed border-encre/15 bg-surface px-4 py-4 text-[0.75rem] leading-relaxed text-encre/50">
              Les tables Culture ne sont pas encore créées sur ce projet Supabase. Exécutez la
              migration <code>0012</code> pour activer les fiches et l’agenda. Les repères
              éditoriaux ci-dessous restent consultables.
            </p>
          ) : contenusFiltres.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-encre/15 bg-surface px-5 py-8 text-center">
              <p className="text-[0.8125rem] font-semibold text-vert">
                Aucun contenu publié pour ce filtre.
              </p>
              <p className="mt-1 text-[0.6875rem] leading-relaxed text-encre/45">
                Les fiches apparaissent ici dès qu’elles sont validées depuis l’espace
                d’administration Culture.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {contenusFiltres.map((contenu) => (
                <article
                  key={contenu.id}
                  className="group overflow-hidden rounded-2xl border border-encre/10 bg-surface"
                >
                  <Link href={`/culture/${contenu.slug}`} className="block">
                    <div className="relative aspect-[16/10] overflow-hidden bg-sable-100">
                      {contenu.cover_image ? (
                        <Image
                          src={contenu.cover_image}
                          alt={contenu.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#e7dbc9,#f4ebdd_70%)]">
                          <span className="font-display text-3xl text-marine/25">Kasa</span>
                        </div>
                      )}
                      {contenu.cultural_categories && (
                        <span className="absolute left-3 top-3 rounded-full bg-marine/85 px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-wider text-sable backdrop-blur">
                          {contenu.cultural_categories.name}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-lg leading-tight text-vert">{contenu.title}</h3>
                      {contenu.description && (
                        <p className="mt-1.5 line-clamp-3 text-[0.75rem] leading-relaxed text-encre/55">
                          {contenu.description}
                        </p>
                      )}
                      <p className="mt-2 text-[0.625rem] text-encre/40">
                        {[contenu.locality, contenu.territory, contenu.community].filter(Boolean).join(" · ") ||
                          "Casamance"}
                      </p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Traditions */}
        <section id="traditions" className="scroll-mt-32">
          <p className="eyebrow">Communautés</p>
          <h2 className="mt-2 font-display text-3xl text-vert">Traditions et coutumes</h2>
          <p className="mt-2 max-w-3xl text-[0.8125rem] leading-relaxed text-encre/55">
            La Casamance réunit des sociétés diverses, chacune traversée par des différences
            internes. Cette présentation ne remplace pas la parole des communautés : elle invite à
            la rencontre et à la vérification.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {communautes.map((communaute) => (
              <article key={communaute.nom} className="rounded-2xl border border-encre/10 bg-surface p-5">
                <h3 className="font-display text-lg text-vert">{communaute.nom}</h3>
                <p className="mt-0.5 text-[0.625rem] uppercase tracking-wider text-ocre">{communaute.zone}</p>
                <p className="mt-2 text-[0.75rem] leading-relaxed text-encre/60">{communaute.description}</p>
                <p className="mt-3 rounded-lg bg-sable-50 p-2.5 text-[0.6875rem] leading-relaxed text-encre/55">
                  <span className="font-semibold text-vert">À retenir · </span>
                  {communaute.aRetenir}
                </p>
                {communaute.variantes.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {communaute.variantes.map((variante) => (
                      <span key={variante} className="rounded-full border border-encre/10 px-2 py-0.5 text-[0.5625rem] text-encre/50">
                        {variante}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Danses et musiques */}
        <section id="musiques" className="scroll-mt-32">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Expressions artistiques</p>
              <h2 className="mt-2 font-display text-3xl text-vert">Danses et musiques traditionnelles</h2>
            </div>
            <Link href="/videos" className="text-[0.6875rem] font-semibold text-ocre hover:text-vert">
              Toutes les vidéos →
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {danses.map((danse) => (
              <article key={danse.nom} className="rounded-2xl bg-marine p-5 text-sable">
                <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-ocre-400">
                  {danse.famille}
                </p>
                <h3 className="mt-1.5 font-display text-xl">{danse.nom}</h3>
                <p className="mt-0.5 text-[0.625rem] text-sable/45">{danse.zone}</p>
                <p className="mt-2 text-[0.75rem] leading-relaxed text-sable/70">{danse.description}</p>
              </article>
            ))}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videosCulture.slice(0, 3).map((video) => (
              <Link
                key={video.id}
                href="/videos"
                className="group flex gap-3 rounded-xl border border-encre/10 bg-surface p-3"
              >
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg">
                  <Image src={video.image} alt={video.titre} fill sizes="96px" className="object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center bg-marine/30 text-white">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-[0.5625rem] uppercase tracking-wider text-ocre">{video.duree}</p>
                  <p className="mt-0.5 line-clamp-2 font-display text-sm text-vert">{video.titre}</p>
                  <p className="mt-1 text-[0.625rem] text-encre/40">
                    {video.auteur} · {video.role}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Langues */}
        <section id="langues" className="scroll-mt-32 rounded-3xl bg-sauge px-5 py-7 sm:px-8">
          <p className="eyebrow">Diversité linguistique</p>
          <h2 className="mt-2 font-display text-3xl text-vert">Langues locales</h2>
          <p className="mt-2 max-w-3xl text-[0.8125rem] leading-relaxed text-vert-600">
            Une langue n’est pas une variante d’une autre. Les fiches distinguent les parlers et
            signalent les formes encore en cours de validation par des locuteurs.
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {langues.map((langue) => (
              <details key={langue.nom} className="group rounded-xl border border-vert/10 bg-surface p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
                  <span>
                    <span className="font-display text-lg text-vert">{langue.nom}</span>
                    <span className="mt-0.5 block text-[0.625rem] text-encre/45">{langue.zone}</span>
                  </span>
                  <span aria-hidden="true" className="text-ocre transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[0.75rem] leading-relaxed text-encre/60">{langue.note}</p>
                {langue.variantes.length > 0 && (
                  <p className="mt-2 text-[0.625rem] text-encre/45">
                    <span className="font-semibold text-encre/60">Variantes : </span>
                    {langue.variantes.join(" · ")}
                  </p>
                )}
                {langue.expressions.length > 0 ? (
                  <ul className="mt-3 divide-y divide-encre/8 border-t border-encre/8">
                    {langue.expressions.map((expression) => (
                      <li key={expression.expression} className="flex flex-wrap items-baseline justify-between gap-2 py-1.5">
                        <span className="font-display text-sm text-vert">{expression.expression}</span>
                        <span className="text-[0.6875rem] text-encre/55">{expression.sens}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded bg-sable-50 px-2.5 py-2 text-[0.625rem] italic text-encre/45">
                    Expressions en cours de collecte et de validation avec des locuteurs.
                  </p>
                )}
              </details>
            ))}
          </div>
        </section>

        {/* Patrimoine */}
        <section id="patrimoine" className="scroll-mt-32">
          <p className="eyebrow">Histoire et mémoire</p>
          <h2 className="mt-2 font-display text-3xl text-vert">Patrimoine et histoire</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {patrimoine.map((site) => (
              <article key={site.nom} className="rounded-2xl border border-encre/10 bg-surface p-5">
                <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-ocre">{site.lieu}</p>
                <h3 className="mt-1 font-display text-lg text-vert">{site.nom}</h3>
                <p className="mt-2 text-[0.75rem] leading-relaxed text-encre/60">{site.description}</p>
                <p className="mt-3 border-t border-encre/8 pt-2 text-[0.625rem] text-encre/40">{site.reperes}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Artisanat */}
        <section id="artisanat" className="scroll-mt-32">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Savoir-faire</p>
              <h2 className="mt-2 font-display text-3xl text-vert">Artisanat et transmission</h2>
            </div>
            <Link href="/boutique" className="btn btn-ghost !py-2 !text-[0.6875rem]">
              Visiter la boutique artisanale
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {savoirFaire.map((metier) => (
              <article key={metier.nom} className="rounded-2xl bg-surface p-4 ring-1 ring-encre/8">
                <h3 className="font-display text-base text-vert">{metier.nom}</h3>
                <p className="mt-0.5 text-[0.5625rem] uppercase tracking-wider text-ocre">{metier.matiere}</p>
                <p className="mt-2 text-[0.6875rem] leading-relaxed text-encre/55">{metier.description}</p>
              </article>
            ))}
          </div>
          <p className="mt-4 rounded-xl bg-sable-50 px-4 py-3 text-[0.6875rem] leading-relaxed text-encre/50">
            Acheter une pièce ne vaut pas autorisation de reproduire un motif ou de filmer un atelier :
            demandez toujours l’accord de l’artisan avant de photographier ou de diffuser.
          </p>
        </section>

        {/* Gastronomie */}
        <section className="rounded-2xl border border-encre/10 bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">À table</p>
              <h2 className="mt-1 font-display text-2xl text-vert">Gastronomie et traditions culinaires</h2>
              <p className="mt-1.5 max-w-2xl text-[0.75rem] leading-relaxed text-encre/55">
                Plats de riz, poisson fumé, huile de palme, produits de la mangrove : les recettes
                racontent les territoires. Les fiches détaillées restent dans la rubrique
                Gastronomie, pour éviter les doublons.
              </p>
            </div>
            <Link href="/gastronomie" className="btn btn-ghost !py-2 !text-[0.6875rem]">
              Découvrir la gastronomie
            </Link>
          </div>
        </section>

        {/* Galerie */}
        <section id="galerie" className="scroll-mt-32">
          <p className="eyebrow">Galerie culturelle</p>
          <h2 className="mt-2 font-display text-3xl text-vert">Images et témoignages</h2>
          <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-encre/55">
            Photographies publiées avec l’accord des personnes représentées. Les crédits et les
            autorisations sont conservés avec les fichiers.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {galerie.map((image) => (
              <figure key={image.src} className="group relative aspect-square overflow-hidden rounded-xl bg-sable-100">
                <Image
                  src={image.src}
                  alt={image.legende}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-marine/90 to-transparent px-3 pb-2 pt-8 text-[0.5625rem] font-medium text-sable">
                  {image.legende} · {image.lieu}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Agenda */}
        <section id="agenda" className="scroll-mt-32">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Agenda culturel</p>
              <h2 className="mt-2 font-display text-3xl text-vert">Les prochains rendez-vous</h2>
              <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-encre/55">
                Festivals, expositions, ateliers et rencontres ouvertes au public. Les cérémonies
                réservées aux communautés ne sont pas publiées dans cet agenda.
              </p>
            </div>
            {lieux.length > 0 && (
              <form action="/culture" method="get" className="flex items-center gap-2 text-[0.625rem] text-encre/45">
                <input type="hidden" name="categorie" value={categorie} />
                <label htmlFor="filtre-lieu">Localité</label>
                <select
                  id="filtre-lieu"
                  name="lieu"
                  defaultValue={lieu}
                  className="field !w-auto !py-1.5 !text-[0.6875rem]"
                >
                  <option value="">Toutes</option>
                  {lieux.map((localite) => (
                    <option key={localite} value={localite}>
                      {localite}
                    </option>
                  ))}
                </select>
                <button type="submit" className="rounded-full bg-marine px-3 py-1.5 text-[0.625rem] font-semibold text-sable">
                  Filtrer
                </button>
              </form>
            )}
          </div>

          {!tablesDisponibles ? (
            <p className="mt-5 rounded-xl border border-dashed border-encre/15 bg-surface px-4 py-4 text-[0.75rem] text-encre/50">
              L’agenda sera alimenté dès que la migration <code>0012</code> sera exécutée.
            </p>
          ) : evenementsFiltres.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-encre/15 bg-surface px-5 py-8 text-center">
              <p className="text-[0.8125rem] font-semibold text-vert">Aucun événement à venir.</p>
              <p className="mt-1 text-[0.6875rem] leading-relaxed text-encre/45">
                Les événements validés par l’administration apparaîtront ici, avec leur fiche
                détaillée, leurs conditions de participation et leur contact.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {evenementsFiltres.map((evenement) => (
                <article key={evenement.id} className="flex overflow-hidden rounded-2xl border border-encre/10 bg-surface">
                  <div className="relative w-28 shrink-0 bg-sable-100 sm:w-36">
                    {evenement.cover_image ? (
                      <Image
                        src={evenement.cover_image}
                        alt={evenement.title}
                        fill
                        sizes="144px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-marine text-sable">
                        <span className="font-display text-2xl">
                          {new Date(`${evenement.start_date}T12:00:00`).getDate()}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 p-4">
                    <p className="text-[0.5625rem] font-semibold uppercase tracking-wider text-ocre">
                      {dateEvenement(evenement.start_date, evenement.end_date)}
                      {evenement.start_time ? ` · ${evenement.start_time.slice(0, 5)}` : ""}
                    </p>
                    <h3 className="mt-1 font-display text-lg leading-tight text-vert">{evenement.title}</h3>
                    <p className="mt-0.5 text-[0.625rem] text-encre/45">
                      {[evenement.location, evenement.territory].filter(Boolean).join(" · ")}
                    </p>
                    {evenement.description && (
                      <p className="mt-1.5 line-clamp-2 text-[0.6875rem] leading-relaxed text-encre/55">
                        {evenement.description}
                      </p>
                    )}
                    <Link
                      href={`/culture/evenements/${evenement.slug}`}
                      className="mt-2 inline-block text-[0.6875rem] font-semibold text-ocre hover:text-vert"
                    >
                      Voir la fiche →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Sources et contribution */}
        <section className="rounded-2xl bg-marine p-5 text-sable sm:p-7">
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-ocre-400">
                Méthode et sources
              </p>
              <h2 className="mt-2 font-display text-2xl">Documenter sans extraire</h2>
              <p className="mt-2 text-[0.75rem] leading-relaxed text-sable/65">
                Les contenus publiés citent leurs sources et distinguent les informations
                documentées des récits locaux. Aucune photographie, vidéo ou information
                cérémonielle n’est publiée sans l’accord des personnes et des autorités concernées.
                Une contribution peut être refusée ou retirée à la demande d’une communauté.
              </p>
              <ul className="mt-3 space-y-1.5">
                {sourcesGenerales.map((source) => (
                  <li key={source.url} className="text-[0.6875rem]">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-sable underline underline-offset-2 hover:text-ocre-400"
                    >
                      {source.titre}
                    </a>
                    <span className="text-sable/45"> — {source.note}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-sable/15 p-4">
              <p className="text-[0.75rem] font-semibold">Proposer un contenu</p>
              <p className="mt-1 text-[0.6875rem] leading-relaxed text-sable/60">
                Les acteurs culturels peuvent proposer une fiche, un événement ou un média. Toute
                contribution est examinée avant publication depuis l’espace d’administration.
              </p>
              <Link href="/culture/contribuer" className="btn btn-light mt-3 !py-2 !text-[0.6875rem]">
                Proposer un contenu
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
