import type { Metadata } from "next";
import Link from "next/link";
import { Feed } from "@/components/feed";
import { StoriesRail, type StoryItem } from "@/components/stories-rail";
import { SuivreButton } from "@/components/suivre-button";
import { chargerPublications } from "@/lib/community-posts";
import { publications, professionnels } from "@/lib/data";

export const metadata: Metadata = {
  title: "Communauté CasaTour",
  description:
    "Le fil de la Casamance : récits de voyage, adresses, offres de saison et coulisses d'atelier, partagés par les voyageurs et les professionnels.",
};

const sujets = [
  { tag: "#Bolongs", posts: 48 },
  { tag: "#Vannerie", posts: 31 },
  { tag: "#Oussouye", posts: 27 },
  { tag: "#CapSkirring", posts: 64 },
  { tag: "#CarnetDeVoyage", posts: 19 },
];

const navigation = [
  {
    label: "Fil d’actualité",
    href: "/communaute",
    actif: true,
    icone: "M4 10.5L12 4l8 6.5V20a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1v-9.5z",
  },
  {
    label: "Explorer",
    href: "/destinations",
    icone: "M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5 5-2z",
  },
  {
    label: "Guides & pros",
    href: "/guides",
    icone: "M12 3l8 4v6c0 4.4-3.4 7.3-8 8-4.6-.7-8-3.6-8-8V7l8-4z",
  },
  {
    label: "Activités",
    href: "/guides?type=activite",
    icone: "M4 18l5-5 3 3 7-7M15 9h5v5",
  },
  {
    label: "Vidéothèque",
    href: "/videos",
    icone: "M4 6h11v12H4zM15 10l5-3v10l-5-3",
  },
  {
    label: "Mon espace",
    href: "/espace",
    icone: "M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5a7.5 7.5 0 0115 0",
  },
];

export default async function CommunautePage({
  searchParams,
}: {
  searchParams: Promise<{ tri?: string }>;
}) {
  const { tri = "intelligent" } = await searchParams;

  const publicationsServeur = await chargerPublications();
  const liste = [...publicationsServeur, ...publications];
  if (tri === "recent") liste.reverse();
  else if (tri === "populaire")
    liste.sort(
      (a, b) =>
        b.reactions.reduce((total, r) => total + r.count, 0) -
        a.reactions.reduce((total, r) => total + r.count, 0),
    );
  else liste.sort((a, b) => Number(!!b.epingle) - Number(!!a.epingle));

  const aSuivre = [professionnels[1], professionnels[4], professionnels[3]];
  const totalCommentaires = publications.reduce((total, post) => total + post.commentaires, 0);

  const onglets = [
    { valeur: "intelligent", label: "Pour vous" },
    { valeur: "recent", label: "Récent" },
    { valeur: "populaire", label: "Populaires" },
  ];

  const moments: StoryItem[] = liste
    .filter((post) => post.video || post.image)
    .slice(0, 5)
    .map((post) => ({
      id: `story-${post.id}`,
      nom: post.auteur,
      initiales: post.initiales,
      lieu: post.lieu,
      texte: post.texte,
      temps: post.temps,
      media: post.video
        ? { type: "video" as const, src: post.video, poster: post.image }
        : { type: "image" as const, src: post.image ?? "/images/culture.jpg" },
    }));

  return (
    <div className="bg-sable-50 pb-10">
      <div className="container-x pt-5">
        <nav aria-label="Fil d'Ariane" className="mb-4 text-[0.625rem] text-encre/40">
          <Link href="/" className="transition-colors hover:text-vert">
            Accueil
          </Link>
          <span className="px-2 text-encre/25">/</span>
          <span className="text-encre/60">Communauté</span>
        </nav>

        <div className="grid gap-5 lg:grid-cols-[15.5rem_minmax(0,40rem)] lg:justify-center xl:grid-cols-[15.5rem_minmax(0,1fr)_19rem] xl:justify-start xl:gap-6">
          {/* Rail de navigation */}
          <aside className="hidden min-w-0 space-y-3 lg:sticky lg:top-24 lg:block lg:self-start">
            <div className="overflow-hidden rounded-xl border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="h-16 bg-vert">
                <div className="h-full w-full bg-[radial-gradient(circle_at_20%_20%,rgba(201,162,77,0.35),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(246,241,231,0.16),transparent_50%)]" />
              </div>
              <div className="-mt-6 px-4 pb-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ocre-100 text-sm font-semibold text-ocre ring-4 ring-white">
                  VS
                </span>
                <p className="mt-2 text-[0.8125rem] font-semibold text-vert">Vous</p>
                <p className="text-[0.625rem] text-encre/45">Voyageur · Casamance</p>
                <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-encre/8 pt-3 text-[0.625rem]">
                  <div>
                    <dt className="text-encre/40">Publications</dt>
                    <dd className="font-semibold text-vert">4</dd>
                  </div>
                  <div>
                    <dt className="text-encre/40">Abonnements</dt>
                    <dd className="font-semibold text-vert">6</dd>
                  </div>
                </dl>
                <Link
                  href="/espace/voyageur"
                  className="mt-3 block rounded-md border border-vert/20 px-2.5 py-1.5 text-center text-[0.6875rem] font-semibold text-vert transition hover:bg-vert hover:text-sable"
                >
                  Mon espace voyageur
                </Link>
              </div>
            </div>

            <nav
              aria-label="Navigation de la communauté"
              className="rounded-xl border border-encre/10 bg-surface p-1.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
            >
              <ul>
                {navigation.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      aria-current={item.actif ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[0.75rem] transition ${
                        item.actif
                          ? "bg-vert/5 font-semibold text-vert"
                          : "font-medium text-encre/60 hover:bg-sable-100 hover:text-encre"
                      }`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
                        <path d={item.icone} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <p className="px-2 text-[0.5625rem] leading-relaxed text-encre/35">
              CasaTour · Casamance, Sénégal
              <br />
              Version de démonstration
            </p>
          </aside>

          {/* Fil central */}
          <div role="region" aria-label="Fil d’actualité" className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl leading-tight text-vert">Communauté</h1>
                <p className="mt-0.5 text-[0.6875rem] text-encre/50">
                  Le réseau des voyageurs et des professionnels de la Casamance.
                </p>
              </div>
              <Link href="#composer" className="btn btn-primary !py-2 !text-[0.75rem]">
                Créer une publication
              </Link>
            </div>

            <nav
              aria-label="Navigation rapide"
              className="mt-3 flex gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
            >
              {navigation.slice(0, 5).map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={item.actif ? "page" : undefined}
                  className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-[0.6875rem] font-semibold transition ${
                    item.actif
                      ? "border-vert bg-vert text-sable"
                      : "border-encre/12 bg-surface text-encre/55 hover:border-vert/30 hover:text-vert"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-4 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <Link
                href="#composer"
                className="flex w-20 shrink-0 flex-col items-center gap-1.5"
              >
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-ocre/50 bg-surface text-2xl font-light text-ocre">
                  +
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-vert text-[0.5rem] font-bold text-sable ring-2 ring-sable-50">
                    VS
                  </span>
                </span>
                <span className="w-full truncate text-center text-[0.5625rem] font-medium text-encre/60">
                  Votre moment
                </span>
              </Link>
              <StoriesRail stories={moments} />
            </div>

            <div className="mt-4 flex items-center gap-1 rounded-xl border border-encre/10 bg-surface p-1 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              {onglets.map((onglet) => {
                const actif = tri === onglet.valeur;
                return (
                  <Link
                    key={onglet.valeur}
                    href={`/communaute?tri=${onglet.valeur}`}
                    className={`flex-1 rounded-md py-2 text-center text-[0.75rem] font-semibold transition ${
                      actif ? "bg-vert/5 text-vert" : "text-encre/50 hover:bg-sable-100 hover:text-encre"
                    }`}
                  >
                    {onglet.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-4">
              <Feed publications={liste} />
            </div>
          </div>

          {/* Colonne de droite */}
          <aside className="hidden min-w-0 space-y-3 xl:sticky xl:top-24 xl:block xl:self-start">
            <div className="overflow-hidden rounded-xl border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="flex items-center justify-between border-b border-encre/10 px-4 py-2.5">
                <h2 className="text-[0.75rem] font-semibold text-vert">Suggestions pour vous</h2>
                <Link href="/guides" className="text-[0.5625rem] font-semibold text-ocre hover:text-vert">
                  Tout voir
                </Link>
              </div>
              <ul className="divide-y divide-encre/8">
                {aSuivre.map((pro) => (
                  <li key={pro.slug} className="flex items-center gap-2.5 px-4 py-2.5">
                                          <Link
                        href={`/communaute/${pro.slug}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sauge text-[0.625rem] font-semibold text-vert transition hover:bg-vert hover:text-sable"
                        aria-label={`Profil de ${pro.nom}`}
                      >
                        {pro.initiales}
                      </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/communaute/${pro.slug}`}
                        className="block truncate text-[0.75rem] font-semibold text-vert hover:underline"
                      >
                        {pro.nom}
                      </Link>
                      <p className="truncate text-[0.5625rem] text-encre/40">
                        {pro.metier} · {pro.ville}
                      </p>
                    </div>
                    <SuivreButton nom={pro.nom} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="overflow-hidden rounded-xl border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="flex items-center justify-between border-b border-encre/10 px-4 py-2.5">
                <h2 className="text-[0.75rem] font-semibold text-vert">Tendances en Casamance</h2>
                <span className="text-[0.5rem] uppercase tracking-wider text-encre/35">7 jours</span>
              </div>
              <ul className="divide-y divide-encre/8">
                {sujets.map((sujet, index) => (
                  <li key={sujet.tag}>
                    <Link
                      href="/communaute"
                      className="flex items-center justify-between gap-2 px-4 py-2.5 transition hover:bg-sable-50"
                    >
                      <div>
                        <p className="text-[0.75rem] font-semibold text-encre/70">{sujet.tag}</p>
                        <p className="text-[0.5rem] text-encre/35">
                          {index === 0 ? "Tendance · " : ""}
                          {sujet.posts} publications
                        </p>
                      </div>
                      <span className="text-[0.5625rem] text-encre/30">{index + 1}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="border-t border-encre/8 px-4 py-2.5">
                <p className="text-[0.5625rem] text-encre/40">
                  {totalCommentaires} commentaires cette semaine
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-encre/10 bg-sauge p-4 text-[0.625rem] leading-relaxed text-vert-600">
              <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.12em] text-vert/70">
                Règles de la communauté
              </p>
              <ul className="mt-2 space-y-1.5">
                <li>Pas de démarchage hors plateforme.</li>
                <li>Créditez les personnes photographiées.</li>
                <li>Signalez les contenus abusifs.</li>
              </ul>
              <Link
                href="/legal"
                className="mt-2 inline-block font-semibold text-vert underline underline-offset-2"
              >
                Lire la charte
              </Link>
            </div>

            <div className="rounded-xl border border-dashed border-encre/15 p-3.5 text-[0.5625rem] leading-relaxed text-encre/45">
              <span className="rounded bg-ocre-100 px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em] text-ocre">
                Démonstration
              </span>
              <p className="mt-2">
                Publications de démonstration et commentaires fictifs. Avec Supabase configuré,
                publications, photos et vidéos sont enregistrées sur le serveur ; sinon tout reste
                dans ce navigateur.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
