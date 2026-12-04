import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/booking-form";
import { DestinationCard } from "@/components/destination-card";
import { Etoiles, Pastille } from "@/components/ui";
import { destinations, fcfa } from "@/lib/data";

export function generateStaticParams() {
  return destinations.map((destination) => ({ slug: destination.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const destination = destinations.find((d) => d.slug === slug);
  if (!destination) return { title: "Destination introuvable" };
  return {
    title: `${destination.nom} — Casamance`,
    description: `${destination.sousTitre}. Accès, saison, durées et temps forts de ${destination.nom}.`,
  };
}

const avis = [
  {
    nom: "Camille R.",
    initiales: "CR",
    date: "Novembre 2026",
    note: 5,
    texte:
      "Deux jours sur place, beaucoup de marche et une pirogue au lever du jour. Le guide nous a laissé le temps, sans rien prévoir de trop.",
  },
  {
    nom: "Jonas H.",
    initiales: "JH",
    date: "Février 2026",
    note: 5,
    texte:
      "La fiche donne exactement les informations nécessaires : accès, marées, ce qu'il faut prévoir. La demande de réservation a été acceptée en une journée.",
  },
];

export default async function DestinationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = destinations.find((d) => d.slug === slug);
  if (!destination) notFound();

  const similaires = destinations
    .filter((d) => d.slug !== destination.slug && d.categorie === destination.categorie)
    .slice(0, 3);
  const completes =
    similaires.length >= 2
      ? similaires
      : [...similaires, ...destinations.filter((d) => d.slug !== destination.slug)].slice(0, 3);

  return (
    <>
      <div className="container-x pt-6">
        <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
          <Link href="/" className="hover:text-vert">
            Accueil
          </Link>
          <span className="px-2">/</span>
          <Link href="/destinations" className="hover:text-vert">
            Destinations
          </Link>
          <span className="px-2">/</span>
          <span className="text-encre/70">{destination.nom}</span>
        </nav>

        <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Pastille ton="ocre">{destination.categorie}</Pastille>
              <span className="text-[0.6875rem] text-encre/45">Casamance · Sénégal</span>
            </div>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
              {destination.nom}
            </h1>
            <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-encre/65">
              {destination.sousTitre}
            </p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-encre/10 bg-surface px-4 py-3">
            <div>
              <p className="flex items-center gap-1 text-sm font-bold text-vert">
                <Etoiles note={destination.note} taille={13} />
              </p>
              <p className="mt-0.5 text-[0.625rem] text-encre/40">
                {destination.avis} avis vérifiés
              </p>
            </div>
            <span className="h-8 w-px bg-encre/10" />
            <div>
              <p className="text-[0.625rem] uppercase tracking-wider text-encre/40">Dès</p>
              <p className="text-[0.8125rem] font-bold text-vert">{fcfa(destination.aPartirDe)}</p>
            </div>
          </div>
        </div>

        <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-3xl sm:aspect-[21/9]">
          <Image
            src={destination.image}
            alt={`${destination.nom}, Casamance`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1200px"
            className="object-cover"
            style={destination.position ? { objectPosition: destination.position } : undefined}
          />
          <span className="absolute bottom-4 left-4 rounded-full bg-marine/80 px-3 py-1.5 text-[0.6875rem] text-sable backdrop-blur">
            {destination.duree} conseillés · {destination.saison}
          </span>
        </div>
      </div>

      <div className="container-x mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-10">
          <section>
            <h2 className="font-display text-2xl text-vert">L&apos;endroit</h2>
            <p className="mt-3 text-[0.9375rem] leading-[1.75] text-encre/70">
              {destination.description}
            </p>
          </section>

          {destination.lieuxADecouvrir && destination.lieuxADecouvrir.length > 0 && (
            <section>
              <h2 className="font-display text-2xl text-vert">Lieux à découvrir</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {destination.lieuxADecouvrir.map((lieu) => (
                  <li
                    key={lieu}
                    className="flex items-start gap-2.5 rounded-xl bg-surface p-3.5 text-[0.8125rem] leading-relaxed text-encre/70 ring-1 ring-encre/8"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ocre" />
                    {lieu}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="font-display text-2xl text-vert">Les temps forts</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {destination.tempsForts.map((tempsFort) => (
                <li
                  key={tempsFort}
                  className="flex items-start gap-2.5 rounded-xl bg-surface p-3.5 text-[0.8125rem] leading-relaxed text-encre/70 ring-1 ring-encre/8"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="mt-0.5 shrink-0 text-ocre"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12.5l4.2 4.2L19 6.8"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {tempsFort}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-encre/10 bg-surface p-6">
            <h2 className="font-display text-2xl text-vert">Informations pratiques</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {[
                ["Durée conseillée", destination.duree],
                ["Meilleure saison", destination.saison],
                ["Comment y aller", destination.acces],
                ["Budget indicatif", `À partir de ${fcfa(destination.aPartirDe)}`],
              ].map(([label, valeur]) => (
                <div key={label} className="border-t border-encre/8 pt-3">
                  <dt className="text-[0.625rem] uppercase tracking-wider text-encre/40">
                    {label}
                  </dt>
                  <dd className="mt-1 text-[0.8125rem] font-medium text-vert">{valeur}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[0.6875rem] leading-relaxed text-encre/40">
              Les distances et temps de trajet sont indicatifs et dépendent des marées, de la saison
              et de l&apos;état des pistes. Aucun itinéraire routier n&apos;est calculé par la
              plateforme dans cette version.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-vert">À faire sur place</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {destination.activites.map((activite) => (
                <div
                  key={activite}
                  className="rounded-xl bg-sauge px-4 py-3.5 text-[0.8125rem] font-medium leading-snug text-vert-600"
                >
                  {activite}
                </div>
              ))}
            </div>
            <Link
              href="/guides?type=activite"
              className="mt-4 inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ocre hover:text-vert"
            >
              Voir les activités et circuits réservables
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </section>

          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl text-vert">Avis de voyageurs</h2>
              <span className="text-[0.6875rem] text-encre/40">
                Avis publiés par des comptes vérifiés
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {avis.map((a) => (
                <article key={a.nom} className="card p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sable-100 font-display text-[0.6875rem] font-semibold text-vert">
                        {a.initiales}
                      </span>
                      <div>
                        <p className="text-[0.8125rem] font-bold text-vert">{a.nom}</p>
                        <p className="text-[0.625rem] text-encre/40">{a.date}</p>
                      </div>
                    </div>
                    <Etoiles note={a.note} />
                  </div>
                  <p className="mt-3 text-[0.8125rem] leading-relaxed text-encre/65">{a.texte}</p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card p-5">
            <BookingForm
              offre={destination.nom}
              prix={destination.aPartirDe}
              unite="personne"
              offreSlug={destination.slug}
              prestataireSlug={destination.prestataireSlug}
            />
          </div>

          <div className="rounded-2xl bg-sauge p-5">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-vert/60">
              Sur KasaConnect
            </p>
            <ul className="mt-3 space-y-2.5 text-[0.75rem] text-vert-600">
              {[
                "Professionnels validés par l'administration",
                "Paiement vérifié côté serveur après acceptation",
                "Conditions d'annulation affichées avant paiement",
                "Assistance et signalement accessibles",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-ocre" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5">
            <p className="text-[0.8125rem] font-bold text-vert">Préparer ce séjour</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link href="/assistant" className="rounded-xl border border-encre/10 px-3 py-2.5 text-center text-[0.6875rem] font-semibold text-vert transition hover:border-vert/40">
                Demander à l&apos;assistant
              </Link>
              <Link href="/carte" className="rounded-xl border border-encre/10 px-3 py-2.5 text-center text-[0.6875rem] font-semibold text-vert transition hover:border-vert/40">
                Voir sur la carte
              </Link>
            </div>
            <p className="mt-3 text-[0.625rem] leading-relaxed text-encre/40">
              Les disponibilités ne sont jamais garanties par la fiche : elles sont confirmées par
              le professionnel après votre demande.
            </p>
          </div>
        </aside>
      </div>

      <section className="container-x mt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl text-vert sm:text-3xl">À découvrir aussi</h2>
          <Link
            href="/destinations"
            className="text-[0.75rem] font-semibold text-ocre hover:text-vert"
          >
            Toutes les destinations →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {completes.map((d) => (
            <DestinationCard key={d.slug} destination={d} />
          ))}
        </div>
      </section>
    </>
  );
}
