import type { Metadata } from "next";
import Link from "next/link";
import { ActiviteCard, ProfessionalCard } from "@/components/cards";
import { activites } from "@/lib/content";
import { professionnels } from "@/lib/data";

export const metadata: Metadata = {
  title: "Guides, hébergements et activités",
  description:
    "Guides touristiques, campements, écolodges et activités réservables en Casamance, avec statuts vérifiés et tarifs affichés.",
};

const onglets = [
  { key: "", label: "Tout voir" },
  { key: "guide", label: "Guides" },
  { key: "hebergement", label: "Hébergements" },
  { key: "activite", label: "Activités & circuits" },
];

export default async function GuidesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type = "" } = await searchParams;
  const montrerPros = type === "" || type === "guide" || type === "hebergement";
  const montrerActivites = type === "" || type === "activite";

  const pros = professionnels.filter((pro) => {
    if (type === "guide") return pro.metier === "Guide touristique";
    if (type === "hebergement") return pro.metier === "Hébergement";
    return pro.metier !== "Artisan";
  });

  return (
    <>
      <section className="bg-marine py-14 text-sable sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">Guides & séjours</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow eyebrow-light">Professionnels vérifiés</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Des rencontres, pas des intermédiaires
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-sable/70 sm:text-[0.9375rem]">
              Guides du delta, campements à taille humaine, circuits et ateliers : chaque profil
              est validé par KasaConnect, chaque tarif est affiché avant la demande.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x mt-8">
        <div className="flex flex-wrap gap-2">
          {onglets.map((onglet) => (
            <Link
              key={onglet.key}
              href={onglet.key ? `/guides?type=${onglet.key}` : "/guides"}
              className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                type === onglet.key
                  ? "border-vert bg-marine text-sable"
                  : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
              }`}
            >
              {onglet.label}
              {onglet.key === "activite" && (
                <span className="ml-1.5 text-[0.625rem] opacity-70">{activites.length}</span>
              )}
            </Link>
          ))}
        </div>

        {montrerPros && (
          <div className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl text-vert">
                {type === "guide"
                  ? "Guides touristiques"
                  : type === "hebergement"
                    ? "Hébergements"
                    : "Guides & hébergements"}
              </h2>
              <p className="text-[0.6875rem] text-encre/40">
                {pros.length} profils · statut vérifié
              </p>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pros.map((pro) => (
                <ProfessionalCard key={pro.slug} pro={pro} />
              ))}
            </div>
            {type === "" && (
              <div className="mt-4 flex justify-end">
                <Link
                  href="/guides?type=guide"
                  className="text-[0.75rem] font-semibold text-ocre hover:text-vert"
                >
                  Voir tous les guides →
                </Link>
              </div>
            )}
          </div>
        )}

        {montrerActivites && (
          <div className="mt-14">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl text-vert">Activités & circuits</h2>
              <p className="text-[0.6875rem] text-encre/40">
                Pirogue, culture, nature et ateliers
              </p>
            </div>
            <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-encre/55">
              Chaque activité est proposée par un guide ou une structure du territoire. Les
              inclusions, la taille du groupe et le niveau requis sont indiqués.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {activites.map((activite) => (
                <ActiviteCard key={activite.slug} activite={activite} />
              ))}
            </div>
          </div>
        )}

        {type !== "" && !montrerPros && (
          <p className="mt-8 rounded-2xl bg-sauge px-5 py-4 text-[0.8125rem] text-vert-600">
            Les activités peuvent être réservées directement en ligne. Choisissez une offre pour
            envoyer une demande de réservation ; le professionnel confirme sous 48 h.
          </p>
        )}
      </section>

      <section className="container-x mt-20">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              titre: "Demande",
              texte:
                "Vous choisissez une offre et vos dates. Aucun paiement n'est demandé à ce stade.",
            },
            {
              titre: "Réponse",
              texte:
                "Le professionnel accepte ou refuse la demande, généralement sous 48 heures.",
            },
            {
              titre: "Paiement",
              texte:
                "Après acceptation, vous avez 24 h pour payer. Sinon la demande expire sans frais.",
            },
          ].map((etape, index) => (
            <div key={etape.titre} className="rounded-2xl border border-encre/10 bg-surface p-5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ocre-100 font-display text-xs font-semibold text-ocre">
                {index + 1}
              </span>
              <h3 className="mt-3 font-display text-lg text-vert">{etape.titre}</h3>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-encre/60">{etape.texte}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
