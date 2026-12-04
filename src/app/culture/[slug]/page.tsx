import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Contenu = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  cover_image: string | null;
  territory: string | null;
  locality: string | null;
  community: string | null;
  published_at: string | null;
  cultural_categories: { name: string; slug: string } | null;
};

type Media = { id: string; media_type: string; media_url: string; caption: string | null };
type Source = {
  id: string;
  source_title: string;
  source_url: string | null;
  author_or_organization: string | null;
  publication_date: string | null;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("cultural_contents")
    .select("title, description")
    .eq("slug", slug)
    .eq("status", "publie")
    .maybeSingle();

  if (!data) return { title: "Contenu culturel introuvable" };
  return {
    title: data.title,
    description: data.description ?? "Contenu culturel de la Casamance.",
  };
}

export default async function ContenuCulturePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("cultural_contents")
    .select(
      "id, title, slug, description, content, cover_image, territory, locality, community, published_at, cultural_categories(name, slug)",
    )
    .eq("slug", slug)
    .eq("status", "publie")
    .maybeSingle();

  if (error || !data) notFound();
  const contenu = data as unknown as Contenu;

  const [{ data: medias }, { data: sources }] = await Promise.all([
    supabase
      .from("cultural_media")
      .select("id, media_type, media_url, caption")
      .eq("content_id", contenu.id)
      .order("created_at"),
    supabase
      .from("cultural_sources")
      .select("id, source_title, source_url, author_or_organization, publication_date")
      .eq("content_id", contenu.id)
      .order("created_at"),
  ]);

  const paragraphes = (contenu.content ?? "")
    .split(/\n{2,}/)
    .map((bloc) => bloc.trim())
    .filter(Boolean);

  return (
    <article className="pb-12">
      <div className="relative isolate min-h-[22rem] overflow-hidden bg-marine text-sable">
        {contenu.cover_image ? (
          <Image
            src={contenu.cover_image}
            alt={contenu.title}
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover opacity-45"
          />
        ) : (
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_25%_10%,#1b3d5c,#0b1e31)]" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-marine via-marine/70 to-marine/20" />
        <div className="container-x flex min-h-[22rem] flex-col justify-end py-10">
          <nav aria-label="Fil d’Ariane" className="text-[0.625rem] text-sable/55">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <Link href="/culture" className="hover:text-sable">
              Culture
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">{contenu.title}</span>
          </nav>
          {contenu.cultural_categories && (
            <p className="mt-4 text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-ocre-400">
              {contenu.cultural_categories.name}
            </p>
          )}
          <h1 className="mt-2 max-w-3xl font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">
            {contenu.title}
          </h1>
          {contenu.description && (
            <p className="mt-3 max-w-2xl text-[0.8125rem] leading-relaxed text-sable/70">
              {contenu.description}
            </p>
          )}
          <p className="mt-4 text-[0.625rem] text-sable/50">
            {[contenu.locality, contenu.territory, contenu.community].filter(Boolean).join(" · ") ||
              "Casamance"}
            {contenu.published_at
              ? ` · publié le ${new Intl.DateTimeFormat("fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }).format(new Date(contenu.published_at))}`
              : ""}
          </p>
        </div>
      </div>

      <div className="container-x mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <div className="min-w-0 space-y-5">
          {paragraphes.length > 0 ? (
            paragraphes.map((bloc, index) => (
              <p key={index} className="whitespace-pre-line text-[0.875rem] leading-[1.8] text-encre/70">
                {bloc}
              </p>
            ))
          ) : (
            <p className="rounded-xl border border-dashed border-encre/15 bg-surface px-4 py-5 text-[0.8125rem] text-encre/50">
              Le texte détaillé de cette fiche est en cours de rédaction. La description et les
              sources restent consultables.
            </p>
          )}

          {((medias ?? []) as Media[]).length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl text-vert">Médias</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {((medias ?? []) as Media[]).map((media) =>
                  media.media_type === "image" ? (
                    <figure key={media.id} className="overflow-hidden rounded-xl border border-encre/10 bg-surface">
                      <div className="relative aspect-[4/3]">
                        <Image
                          src={media.media_url}
                          alt={media.caption ?? contenu.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover"
                        />
                      </div>
                      {media.caption && (
                        <figcaption className="px-3 py-2 text-[0.625rem] text-encre/50">{media.caption}</figcaption>
                      )}
                    </figure>
                  ) : (
                    <a
                      key={media.id}
                      href={media.media_url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl border border-encre/10 bg-surface px-4 py-3 text-[0.75rem] font-semibold text-ocre underline underline-offset-2"
                    >
                      {media.media_type === "video" ? "Voir la vidéo" : media.media_type === "audio" ? "Écouter l’audio" : "Ouvrir le document"} — {media.caption ?? "Média"}
                    </a>
                  ),
                )}
              </div>
            </section>
          )}

          <div className="rounded-xl bg-sable-50 px-4 py-3 text-[0.6875rem] leading-relaxed text-encre/50">
            Ce contenu a été vérifié avant publication. Pour signaler une erreur, une atteinte à
            un droit ou demander un retrait, contactez l’administration depuis la page{" "}
            <Link href="/contact" className="font-semibold text-ocre underline underline-offset-2">
              Contact
            </Link>
            .
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-encre/10 bg-surface p-4">
            <h2 className="text-[0.75rem] font-semibold text-vert">Repères</h2>
            <dl className="mt-2 space-y-2 text-[0.6875rem]">
              {[
                ["Catégorie", contenu.cultural_categories?.name ?? "—"],
                ["Territoire", contenu.territory ?? "—"],
                ["Localité", contenu.locality ?? "—"],
                ["Communauté", contenu.community ?? "Non précisée"],
              ].map(([label, valeur]) => (
                <div key={label} className="flex justify-between gap-3 border-t border-encre/8 pt-2">
                  <dt className="text-encre/40">{label}</dt>
                  <dd className="text-right font-medium text-encre/70">{valeur}</dd>
                </div>
              ))}
            </dl>
          </div>

          {((sources ?? []) as Source[]).length > 0 && (
            <div className="rounded-2xl border border-encre/10 bg-surface p-4">
              <h2 className="text-[0.75rem] font-semibold text-vert">Sources</h2>
              <ul className="mt-2 space-y-2">
                {((sources ?? []) as Source[]).map((source) => (
                  <li key={source.id} className="text-[0.625rem] leading-relaxed text-encre/55">
                    {source.source_url ? (
                      <a
                        href={source.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-ocre underline underline-offset-2"
                      >
                        {source.source_title}
                      </a>
                    ) : (
                      <span className="font-semibold text-vert">{source.source_title}</span>
                    )}
                    {source.author_or_organization ? ` — ${source.author_or_organization}` : ""}
                    {source.publication_date ? ` (${source.publication_date})` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link href="/culture#contenus" className="btn btn-ghost w-full !py-2 !text-[0.6875rem]">
            Tous les contenus culturels
          </Link>
        </aside>
      </div>
    </article>
  );
}
