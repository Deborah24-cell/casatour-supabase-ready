import type { Metadata } from "next";
import Link from "next/link";
import { Feed } from "@/components/feed";
import { StoriesRail, type StoryItem } from "@/components/stories-rail";
import { SuivreButton } from "@/components/suivre-button";
import { chargerPublications } from "@/lib/community-posts";
import { publications, professionnels } from "@/lib/data";

export const metadata: Metadata = {
  title: "Communauté KasaConnect",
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
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_19rem] xl:items-start xl:gap-6">
          {/* Fil central */}
          <div
            role="region"
            aria-label="Fil d’actualité"
            className="mx-auto w-full min-w-0 max-w-[40rem] xl:mx-0"
          >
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

            <div className="mt-4 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <Link
                href="#composer"
                className="flex w-20 shrink-0 flex-col items-center gap-1.5"
              >
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-ocre/50 bg-surface text-2xl font-light text-ocre">
                  +
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-marine text-[0.5rem] font-bold text-sable ring-2 ring-sable-50">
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
                      actif ? "bg-marine/5 text-vert" : "text-encre/50 hover:bg-sable-100 hover:text-encre"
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
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sauge text-[0.625rem] font-semibold text-vert transition hover:bg-marine hover:text-sable"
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
