import type { Metadata } from "next";
import Link from "next/link";
import { Feed } from "@/components/feed";
import { Pastille, Verification } from "@/components/ui";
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

export default async function CommunautePage({
  searchParams,
}: {
  searchParams: Promise<{ tri?: string }>;
}) {
  const { tri = "intelligent" } = await searchParams;
  const liste =
    tri === "recent"
      ? [...publications].reverse()
      : [...publications].sort((a, b) => Number(!!b.epingle) - Number(!!a.epingle));

  const aSuivre = [professionnels[1], professionnels[4], professionnels[3]];

  return (
    <>
      <section className="border-b border-encre/8 bg-sable-100 py-12">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
            <Link href="/" className="hover:text-vert">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-encre/70">Communauté</span>
          </nav>
          <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Réseau social touristique</p>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
                Le fil de la Casamance
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-encre/60 sm:text-[0.9375rem]">
                Voyageurs, guides, hébergements et artisans partagent ici leurs expériences, leurs
                offres et leurs coulisses. Un seul fil, deux façons de le lire.
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/communaute?tri=intelligent"
                className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                  tri !== "recent"
                    ? "border-vert bg-vert text-sable"
                    : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
                }`}
              >
                Fil intelligent
              </Link>
              <Link
                href="/communaute?tri=recent"
                className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                  tri === "recent"
                    ? "border-vert bg-vert text-sable"
                    : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
                }`}
              >
                Chronologique
              </Link>
            </div>
          </div>
          <p className="mt-4 text-[0.6875rem] text-encre/40">
            {tri === "recent"
              ? "Publications classées de la plus récente à la plus ancienne."
              : "Classement par centres d'intérêt, abonnements et fraîcheur, avec une place pour les nouveaux créateurs."}
          </p>
        </div>
      </section>

      <div className="container-x mt-8 grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <Feed publications={liste} />

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-encre/40">
                Sujets du moment
              </p>
              <span className="text-[0.5625rem] text-encre/30">7 jours</span>
            </div>
            <ul className="mt-3 space-y-2.5">
              {sujets.map((sujet) => (
                <li key={sujet.tag}>
                  <Link
                    href="/communaute"
                    className="flex items-center justify-between gap-2 text-[0.8125rem] text-encre/65 transition hover:text-vert"
                  >
                    <span className="font-medium">{sujet.tag}</span>
                    <span className="text-[0.625rem] text-encre/35">{sujet.posts} publications</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-encre/40">
              À suivre
            </p>
            <ul className="mt-3 space-y-3">
              {aSuivre.map((pro) => (
                <li key={pro.slug} className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sauge font-display text-[0.625rem] font-semibold text-vert">
                    {pro.initiales}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 truncate text-[0.8125rem] font-semibold text-vert">
                      {pro.nom}
                      {pro.verifie && <Verification />}
                    </p>
                    <p className="truncate text-[0.625rem] text-encre/40">
                      {pro.metier} · {pro.ville}
                    </p>
                  </div>
                  <Link
                    href={`/guides/${pro.slug}`}
                    className="shrink-0 rounded-full border border-vert/20 px-2.5 py-1 text-[0.625rem] font-semibold text-vert transition hover:bg-vert hover:text-sable"
                  >
                    Suivre
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-sauge p-5 text-[0.75rem] leading-relaxed text-vert-600">
            <p className="font-bold text-vert">Règles de la communauté</p>
            <ul className="mt-2 space-y-1.5">
              <li>Pas de démarchage hors plateforme.</li>
              <li>Créditez les personnes photographiées.</li>
              <li>Signalez les contenus abusifs.</li>
            </ul>
            <Link
              href="/legal"
              className="mt-3 inline-block font-semibold text-vert underline underline-offset-2"
            >
              Lire la charte
            </Link>
          </div>

          <div className="rounded-2xl border border-dashed border-encre/15 p-4 text-[0.6875rem] leading-relaxed text-encre/45">
            <Pastille ton="ocre">Démonstration</Pastille>
            <p className="mt-2">
              Les publications affichées sont fictives. Les réactions et la rédaction d&apos;un post
              fonctionnent localement, sans enregistrement serveur.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
