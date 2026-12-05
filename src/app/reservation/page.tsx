import type { Metadata } from "next";
import Link from "next/link";
import { BookingForm } from "@/components/booking-form";
import { activites } from "@/lib/content";
import { destinations, professionnels } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Demande de réservation",
  description:
    "Envoyez une demande de réservation à un guide, un hébergement ou une activité de Casamance. Paiement uniquement après acceptation.",
};

export default async function ReservationPage({
  searchParams,
}: {
  searchParams: Promise<{ offre?: string }>;
}) {
  const { offre = "" } = await searchParams;
  let offresConnectees: Array<{
    slug: string;
    nom: string;
    prix: number;
    unite: string;
    lieu: string;
    prestataire_slug: string | null;
  }> = [];
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("catalogue_offres")
      .select("slug, nom, prix, unite, lieu, prestataire_slug")
      .eq("actif", true)
      .in("kind", ["activite", "destination"])
      .order("nom");
    offresConnectees = (data ?? []) as typeof offresConnectees;
  }

  const offreConnectee = offresConnectees.find((item) => item.slug === offre);
  const activite = activites.find((a) => a.slug === offre);
  const destination = destinations.find((d) => d.slug === offre);
  const guidePrincipal = activite
    ? professionnels.find((professionnel) => professionnel.nom === activite.guide.split(" & ")[0])
    : null;

  const cible = offreConnectee
    ? { nom: offreConnectee.nom, prix: offreConnectee.prix, unite: offreConnectee.unite, lieu: offreConnectee.lieu }
    : activite
    ? { nom: activite.nom, prix: activite.prix, unite: activite.unite, lieu: activite.lieu }
    : destination
      ? { nom: destination.nom, prix: destination.aPartirDe, unite: "personne", lieu: destination.nom }
      : {
          nom: "Séjour en Casamance",
          prix: 25000,
          unite: "personne",
          lieu: "À définir avec le professionnel",
        };

  return (
    <>
      <section className="bg-marine py-12 text-sable">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">Demande de réservation</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow eyebrow-light">Réservation</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Une demande, puis une réponse
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-sable/70">
              Aucun paiement n&apos;est demandé maintenant. Le professionnel accepte ou refuse votre
              demande ; vous disposez ensuite de 24 h pour payer.
            </p>
          </div>
        </div>
      </section>

      <div className="container-x mt-8 grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-start">
        <div className="order-2 space-y-4 lg:order-1">
          <div className="rounded-2xl border border-encre/10 bg-surface p-5">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-encre/40">
              Choisir une offre
            </p>
            <ul className="mt-3 divide-y divide-encre/8">
              {(offresConnectees.length > 0
                ? offresConnectees.slice(0, 7).map((offreItem) => ({
                  slug: offreItem.slug,
                  nom: offreItem.nom,
                  lieu: offreItem.lieu,
                  duree: "",
                  prix: offreItem.prix,
                }))
                : activites.slice(0, 4).map((a) => ({
                  slug: a.slug,
                  nom: a.nom,
                  lieu: a.lieu,
                  duree: a.duree,
                  prix: a.prix,
                }))
              ).map((a) => (
                <li key={a.slug}>
                  <Link
                    href={`/reservation?offre=${a.slug}`}
                    className={`flex items-center justify-between gap-3 py-2.5 text-[0.75rem] transition ${
                      a.slug === (activite?.slug ?? "")
                        ? "font-semibold text-vert"
                        : "text-encre/60 hover:text-vert"
                    }`}
                  >
                    <span>
                      {a.nom}
                      <span className="mt-0.5 block text-[0.625rem] font-normal text-encre/40">
                        {a.lieu}{a.duree ? ` · ${a.duree}` : ""}
                      </span>
                    </span>
                    <span className="text-[0.625rem] text-encre/35">{a.prix / 1000}k</span>
                  </Link>
                </li>
              ))}
              {destinations.slice(0, 3).map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/reservation?offre=${d.slug}`}
                    className={`flex items-center justify-between gap-3 py-2.5 text-[0.75rem] transition ${
                      d.slug === (destination?.slug ?? "")
                        ? "font-semibold text-vert"
                        : "text-encre/60 hover:text-vert"
                    }`}
                  >
                    <span>
                      {d.nom}
                      <span className="mt-0.5 block text-[0.625rem] font-normal text-encre/40">
                        Destination · {d.duree}
                      </span>
                    </span>
                    <span className="text-[0.625rem] text-encre/35">{d.aPartirDe / 1000}k</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.625rem] leading-relaxed text-encre/40">
              La sélection sert à préremplir la demande. Les disponibilités sont confirmées par le
              professionnel.
            </p>
          </div>

          <div className="rounded-2xl bg-sauge p-5">
            <p className="text-[0.75rem] font-bold text-vert">Les étapes</p>
            <ol className="mt-2.5 space-y-2 text-[0.75rem] leading-relaxed text-vert-600">
              {[
                "Vous envoyez votre demande et vos dates.",
                "Le professionnel répond, en général sous 48 h.",
                "Après acceptation, vous payez sous 24 h.",
                "La réservation est confirmée après vérification du paiement.",
              ].map((etape, index) => (
                <li key={etape} className="flex gap-2">
                  <span className="font-semibold text-ocre">{index + 1}.</span>
                  {etape}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="order-1 rounded-3xl border border-encre/10 bg-surface p-5 shadow-sm sm:p-7 lg:order-2 lg:sticky lg:top-24">
          <p className="text-[0.625rem] uppercase tracking-[0.16em] text-encre/40">
            Demande pour
          </p>
          <p className="mt-1 text-[0.75rem] text-encre/50">{cible.lieu}</p>
          <div className="mt-4">
            <BookingForm
              offre={cible.nom}
              prix={cible.prix}
              unite={cible.unite}
              offreSlug={offreConnectee?.slug ?? activite?.slug ?? destination?.slug}
              prestataireSlug={offreConnectee?.prestataire_slug ?? guidePrincipal?.slug ?? destination?.prestataireSlug}
            />
          </div>
        </div>
      </div>

      <section className="container-x mt-12">
        <div className="grid gap-4 text-[0.75rem] leading-relaxed text-encre/50 md:grid-cols-3">
          <p>
            <strong className="text-vert">Conditions conservées.</strong> Les conditions acceptées
            au moment de la réservation restent attachées à cette transaction et ne peuvent pas être
            modifiées rétroactivement.
          </p>
          <p>
            <strong className="text-vert">Annulation.</strong> Les conditions générales, les règles
            par catégorie et les conditions du professionnel encadrent les annulations et
            remboursements.
          </p>
          <p>
            <strong className="text-vert">Assistance.</strong> Un problème avant ou après le séjour
            ? Le centre d&apos;aide et le formulaire de signalement restent accessibles.
          </p>
        </div>
      </section>
    </>
  );
}
