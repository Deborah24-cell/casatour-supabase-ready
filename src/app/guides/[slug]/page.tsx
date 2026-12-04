import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/booking-form";
import { ProductCard } from "@/components/cards";
import { Etoiles, Pastille, Verification } from "@/components/ui";
import { activites } from "@/lib/content";
import { fcfa, professionnels, produits } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function generateStaticParams() {
  return professionnels.map((pro) => ({ slug: pro.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pro = professionnels.find((p) => p.slug === slug);
  if (!pro) return { title: "Profil introuvable" };
  return {
    title: `${pro.nom} — ${pro.metier}`,
    description: `${pro.description} À ${pro.ville}, Casamance.`,
  };
}

const accents = {
  vert: "bg-marine text-sable",
  ocre: "bg-ocre text-white",
  lagune: "bg-lagune text-white",
};

export default async function ProfilPro({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pro = professionnels.find((p) => p.slug === slug);
  if (!pro) notFound();

  let profileId: string | null = null;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("prestataires")
      .select("profile_id")
      .eq("slug", pro.slug)
      .eq("statut", "actif")
      .maybeSingle();
    profileId = data?.profile_id ?? null;
  }

  const sesActivites = activites.filter((a) => a.guide.includes(pro.nom));
  const sesProduits = produits.filter((p) => p.artisan === pro.nom);

  return (
    <>
      <div className="container-x pt-6">
        <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
          <Link href="/" className="hover:text-vert">
            Accueil
          </Link>
          <span className="px-2">/</span>
          <Link href="/guides" className="hover:text-vert">
            Guides & séjours
          </Link>
          <span className="px-2">/</span>
          <span className="text-encre/70">{pro.nom}</span>
        </nav>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-sable-100">
            {pro.image ? (
              <Image
                src={pro.image}
                alt={pro.nom}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#efe7da,#f4ebdd_70%)]">
                <span
                  className={`flex h-28 w-28 items-center justify-center rounded-full font-display text-4xl ${accents[pro.accent]}`}
                >
                  {pro.initiales}
                </span>
              </div>
            )}
            <div className="absolute left-4 top-4 flex gap-2">
              <Pastille ton="sable">{pro.metier}</Pastille>
              {pro.verifie && <Verification />}
            </div>
          </div>

          <div>
            <p className="eyebrow">{pro.ville} · Casamance</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
              {pro.nom}
            </h1>
            <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-encre/65">
              {pro.description}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <span className="flex items-center gap-2 text-[0.8125rem] text-encre/60">
                <Etoiles note={pro.note} taille={13} />
                <span className="text-[0.6875rem] text-encre/40">({pro.avis} avis)</span>
              </span>
              <span className="text-[0.8125rem] text-encre/60">
                À partir de{" "}
                <strong className="font-bold text-vert">
                  {fcfa(pro.tarif)} / {pro.unite}
                </strong>
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {pro.langues.map((langue) => (
                <span
                  key={langue}
                  className="rounded-full border border-encre/12 bg-surface px-2.5 py-1 text-[0.6875rem] text-encre/60"
                >
                  {langue}
                </span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="#reserver" className="btn btn-ocre">
                Envoyer une demande
              </Link>
              <Link
                href={
                  profileId
                    ? `/messagerie?destinataire=${profileId}&offre=${encodeURIComponent(pro.slug)}`
                    : "/messagerie"
                }
                className="btn btn-ghost"
              >
                {profileId ? "Contacter par messagerie" : "Ouvrir la messagerie"}
              </Link>
            </div>
            {!profileId && (
              <p className="mt-3 text-[0.625rem] text-encre/40">
                Ce profil de démonstration n’est pas encore relié à un compte membre. Vous pouvez
                néanmoins contacter les profils disponibles depuis la messagerie.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="container-x mt-12 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-10">
          <section className="rounded-2xl border border-encre/10 bg-surface p-6">
            <h2 className="font-display text-xl text-vert">Le profil</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {[
                ["Métier", pro.metier],
                ["Ville", pro.ville],
                ["Statut", pro.verifie ? "Vérifié par KasaConnect" : "En attente de validation"],
                ["Langues", pro.langues.join(", ")],
                ["Tarif de référence", `${fcfa(pro.tarif)} / ${pro.unite}`],
                ["Réservations", `${pro.avis} avis après séjour`],
              ].map(([label, valeur]) => (
                <div key={label} className="border-t border-encre/8 pt-3">
                  <dt className="text-[0.625rem] uppercase tracking-[0.14em] text-encre/40">
                    {label}
                  </dt>
                  <dd className="mt-1 text-[0.8125rem] font-medium text-vert">{valeur}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 rounded-lg bg-sable-50 px-3.5 py-3 text-[0.6875rem] leading-relaxed text-encre/45">
              Les coordonnées personnelles et les justificatifs professionnels sont protégés par
              défaut. Ils ne sont jamais affichés publiquement.
            </p>
          </section>

          {sesActivites.length > 0 && (
            <section>
              <h2 className="font-display text-xl text-vert">Ses activités</h2>
              <div className="mt-4 space-y-3">
                {sesActivites.map((activite) => (
                  <div
                    key={activite.slug}
                    className="flex flex-col gap-3 rounded-2xl border border-encre/10 bg-surface p-4 sm:flex-row sm:items-center"
                  >
                    <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl sm:h-16 sm:w-24">
                      <Image
                        src={activite.image}
                        alt={activite.nom}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.625rem] uppercase tracking-wider text-ocre">
                        {activite.categorie} · {activite.duree}
                      </p>
                      <h3 className="mt-0.5 font-display text-base text-vert">{activite.nom}</h3>
                      <p className="mt-0.5 line-clamp-1 text-[0.75rem] text-encre/55">
                        {activite.lieu} · {activite.groupe}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                      <p className="text-[0.8125rem] font-bold text-vert">
                        {fcfa(activite.prix)}
                      </p>
                      <Link
                        href={`/reservation?offre=${activite.slug}`}
                        className="text-[0.6875rem] font-semibold text-ocre hover:text-vert"
                      >
                        Réserver →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {sesProduits.length > 0 && (
            <section>
              <h2 className="font-display text-xl text-vert">Sa boutique</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {sesProduits.map((produit) => (
                  <ProductCard key={produit.slug} produit={produit} />
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="font-display text-xl text-vert">Ce que disent les voyageurs</h2>
            <div className="mt-4 space-y-3">
              {[
                {
                  nom: "Mariam D.",
                  date: "Octobre 2026",
                  texte:
                    "Une guide qui connaît chaque village et chaque famille. Le rythme était parfait, et les explications toujours justes.",
                  note: 5,
                },
                {
                  nom: "Paul V.",
                  date: "Janvier 2026",
                  texte:
                    "Réponse rapide à la demande, tarif clair, aucune surprise. Nous reviendrons avec nos enfants.",
                  note: 5,
                },
              ].map((a) => (
                <article key={a.nom} className="rounded-xl border border-encre/10 bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[0.8125rem] font-bold text-vert">
                      {a.nom} <span className="font-normal text-encre/35">· {a.date}</span>
                    </p>
                    <Etoiles note={a.note} />
                  </div>
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-encre/65">{a.texte}</p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside id="reserver" className="space-y-4 lg:sticky lg:top-24">
          <div className="card p-5">
            <BookingForm
              offre={`${pro.metier} · ${pro.nom}`}
              prix={pro.tarif}
              unite={pro.unite}
              offreSlug={pro.slug}
              prestataireSlug={pro.slug}
            />
          </div>
          <div className="rounded-2xl bg-sauge p-5 text-[0.75rem] leading-relaxed text-vert-600">
            <p className="font-bold text-vert">Statut professionnel</p>
            <p className="mt-1.5">
              Ce profil a fourni ses justificatifs et a été validé par l&apos;administration de
              KasaConnect. Un signalement reste possible depuis la fiche, à tout moment.
            </p>
            <Link href="/aide" className="mt-3 inline-block font-semibold underline underline-offset-2">
              Signaler ce profil
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
