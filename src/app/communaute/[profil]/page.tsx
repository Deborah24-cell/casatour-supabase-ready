import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SuivreButton } from "@/components/suivre-button";
import { Verification } from "@/components/ui";
import { publications } from "@/lib/data";
import { profilSocial, profilsSociaux } from "@/lib/social";

export function generateStaticParams() {
  return profilsSociaux.map((profil) => ({ profil: profil.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ profil: string }>;
}): Promise<Metadata> {
  const { profil: slug } = await params;
  const profil = profilSocial(slug);
  if (!profil) return { title: "Profil introuvable · KasaConnect" };
  return {
    title: `${profil.nom} · Communauté KasaConnect`,
    description: profil.bio,
  };
}

export default async function ProfilSocialPage({
  params,
}: {
  params: Promise<{ profil: string }>;
}) {
  const { profil: slug } = await params;
  const profil = profilSocial(slug);
  if (!profil) notFound();

  const posts = publications.filter((publication) => publication.auteur === profil.nom);
  const autres = profilsSociaux.filter((autre) => autre.slug !== profil.slug).slice(0, 4);

  return (
    <div className="bg-sable-50 pb-10">
      <div className="container-x pt-5">
        <nav aria-label="Fil d'Ariane" className="text-[0.625rem] text-encre/40">
          <Link href="/" className="transition-colors hover:text-vert">
            Accueil
          </Link>
          <span className="px-2 text-encre/25">/</span>
          <Link href="/communaute" className="transition-colors hover:text-vert">
            Communauté
          </Link>
          <span className="px-2 text-encre/25">/</span>
          <span className="text-encre/60">{profil.nom}</span>
        </nav>

        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start lg:gap-6">
          <div className="min-w-0">
            <header className="overflow-hidden rounded-2xl border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="relative h-36 sm:h-52">
                <Image
                  src={profil.image}
                  alt={`Bannière de ${profil.nom}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 900px"
                  priority
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-marine/70 via-marine/10 to-transparent" />
              </div>
              <div className="relative z-10 px-5 pb-5">
                <div className="-mt-10 flex items-end justify-between gap-3">
                  <span className="relative z-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-sauge text-xl font-semibold text-vert ring-4 ring-white">
                    {profil.initiales}
                  </span>
                  <div className="flex flex-wrap gap-2 pb-1">
                    <SuivreButton nom={profil.nom} />
                    {profil.guideSlug && (
                      <Link
                        href={`/guides/${profil.guideSlug}`}
                        className="rounded-md border border-encre/12 px-2.5 py-1 text-[0.625rem] font-semibold text-encre/60 transition hover:border-vert/30 hover:text-vert"
                      >
                        Fiche pro
                      </Link>
                    )}
                  </div>
                </div>

                <h1 className="mt-3 flex flex-wrap items-center gap-1.5 text-lg font-semibold text-vert">
                  {profil.nom}
                  {profil.verifie && <Verification />}
                </h1>
                <p className="text-[0.75rem] text-encre/50">
                  {profil.role} · {profil.lieu}
                </p>
                <p className="mt-2 max-w-xl text-[0.8125rem] leading-relaxed text-encre/65">
                  {profil.bio}
                </p>

                <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-encre/8 pt-3">
                  <div className="flex items-baseline gap-1.5">
                    <dd className="text-[0.9375rem] font-semibold text-vert">{posts.length}</dd>
                    <dt className="text-[0.625rem] text-encre/45">
                      publication{posts.length > 1 ? "s" : ""}
                    </dt>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <dd className="text-[0.9375rem] font-semibold text-vert">
                      {profil.abonnes.toLocaleString("fr-FR")}
                    </dd>
                    <dt className="text-[0.625rem] text-encre/45">abonnés</dt>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <dd className="text-[0.9375rem] font-semibold text-vert">
                      {profil.abonnements.toLocaleString("fr-FR")}
                    </dd>
                    <dt className="text-[0.625rem] text-encre/45">abonnements</dt>
                  </div>
                </dl>
              </div>
            </header>

            <section aria-label="Publications" className="mt-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[0.8125rem] font-semibold text-vert">Publications</h2>
                <Link
                  href="/communaute"
                  className="text-[0.625rem] font-semibold text-ocre hover:text-vert"
                >
                  Retour au fil
                </Link>
              </div>

              {posts.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-encre/15 bg-surface px-4 py-8 text-center">
                  <p className="text-[0.8125rem] font-semibold text-vert">
                    Aucune publication pour le moment.
                  </p>
                  <p className="mt-1 text-[0.6875rem] text-encre/45">
                    {profil.nom} n’a pas encore partagé de moment sur le fil.
                  </p>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                  {posts.map((publication) => (
                    <Link
                      key={publication.id}
                      href={`/communaute#post-${publication.id}`}
                      className="group relative aspect-square overflow-hidden rounded-lg bg-marine/5 ring-1 ring-encre/8"
                    >
                      {publication.image ? (
                        <Image
                          src={publication.image}
                          alt={`Publication de ${profil.nom}`}
                          fill
                          sizes="(max-width: 768px) 50vw, 300px"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center p-3 text-[0.6875rem] leading-relaxed text-encre/60">
                          {publication.texte}
                        </span>
                      )}
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-marine/85 to-transparent px-2.5 pb-2 pt-6 text-[0.5625rem] font-semibold text-sable">
                        {publication.reactions.reduce((total, reaction) => total + reaction.count, 0)} ❤ ·{" "}
                        {publication.commentaires} 💬
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="min-w-0 space-y-3">
            <div className="overflow-hidden rounded-xl border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="border-b border-encre/10 px-4 py-2.5">
                <h2 className="text-[0.75rem] font-semibold text-vert">À propos</h2>
              </div>
              <dl className="divide-y divide-encre/8 text-[0.6875rem]">
                <div className="flex items-baseline justify-between gap-3 px-4 py-2.5">
                  <dt className="text-encre/40">Activité</dt>
                  <dd className="text-right font-medium text-encre/70">{profil.role}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 px-4 py-2.5">
                  <dt className="text-encre/40">Lieu</dt>
                  <dd className="text-right font-medium text-encre/70">{profil.lieu}</dd>
                </div>
                {profil.verifie && (
                  <div className="flex items-baseline justify-between gap-3 px-4 py-2.5">
                    <dt className="text-encre/40">Statut</dt>
                    <dd className="text-right font-medium text-vert">Profil vérifié</dd>
                  </div>
                )}
              </dl>
              {profil.guideSlug && (
                <div className="border-t border-encre/8 px-4 py-2.5">
                  <Link
                    href={`/guides/${profil.guideSlug}`}
                    className="text-[0.6875rem] font-semibold text-ocre hover:text-vert"
                  >
                    Voir la fiche professionnelle →
                  </Link>
                </div>
              )}
            </div>

            <div className="overflow-hidden rounded-xl border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="flex items-center justify-between border-b border-encre/10 px-4 py-2.5">
                <h2 className="text-[0.75rem] font-semibold text-vert">Découvrir aussi</h2>
                <Link href="/communaute" className="text-[0.5625rem] font-semibold text-ocre hover:text-vert">
                  Tout voir
                </Link>
              </div>
              <ul className="divide-y divide-encre/8">
                {autres.map((autre) => (
                  <li key={autre.slug} className="flex items-center gap-2.5 px-4 py-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sauge text-[0.5625rem] font-semibold text-vert">
                      {autre.initiales}
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/communaute/${autre.slug}`}
                        className="block truncate text-[0.75rem] font-semibold text-vert hover:underline"
                      >
                        {autre.nom}
                      </Link>
                      <p className="truncate text-[0.5625rem] text-encre/40">{autre.role}</p>
                    </div>
                    <SuivreButton nom={autre.nom} />
                  </li>
                ))}
              </ul>
            </div>

            <p className="rounded-xl border border-dashed border-encre/15 p-3.5 text-[0.5625rem] leading-relaxed text-encre/45">
              Profils et chiffres de démonstration. Les abonnements sont conservés dans ce navigateur.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
