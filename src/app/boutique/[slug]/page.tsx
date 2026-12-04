import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderForm } from "@/components/order-form";
import { ProductCard } from "@/components/cards";
import { Etoiles, Pastille } from "@/components/ui";
import { fcfa, produits, professionnels } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function generateStaticParams() {
  return produits.map((produit) => ({ slug: produit.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const produit = produits.find((p) => p.slug === slug);
  if (!produit) return { title: "Produit introuvable" };
  return {
    title: `${produit.nom} — artisanat de Casamance`,
    description: `${produit.description} Pièce de ${produit.artisan}, ${produit.ville}.`,
  };
}

export default async function ProduitPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const produit = produits.find((p) => p.slug === slug);
  if (!produit) notFound();

  const artisan = professionnels.find((p) => p.nom === produit.artisan);
  const similaires = produits.filter((p) => p.slug !== produit.slug).slice(0, 3);
  let profileId: string | null = null;
  if (artisan && isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("prestataires")
      .select("profile_id")
      .eq("slug", artisan.slug)
      .eq("statut", "actif")
      .maybeSingle();
    profileId = data?.profile_id ?? null;
  }

  return (
    <>
      <div className="container-x pt-6">
        <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
          <Link href="/" className="hover:text-vert">
            Accueil
          </Link>
          <span className="px-2">/</span>
          <Link href="/boutique" className="hover:text-vert">
            Boutique
          </Link>
          <span className="px-2">/</span>
          <span className="text-encre/70">{produit.nom}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-sable-100">
            <Image
              src={produit.image}
              alt={produit.nom}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <span className="absolute left-4 top-4 rounded-full bg-ivoire/95 px-3 py-1.5 text-[0.625rem] font-bold uppercase tracking-[0.1em] text-marine">
              {produit.categorie}
            </span>
          </div>

          <div>
            <p className="text-[0.6875rem] uppercase tracking-[0.18em] text-ocre">
              {produit.artisan} · {produit.ville}
            </p>
            <h1 className="mt-2 font-display text-3xl leading-[1.08] tracking-tight text-vert sm:text-4xl">
              {produit.nom}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Etoiles note={4.9} taille={13} />
              <span className="text-[0.6875rem] text-encre/40">(22 avis)</span>
              <Pastille ton={produit.stock > 0 ? "vert" : "ocre"}>
                {produit.stock > 0 ? "En stock" : "Sur commande"}
              </Pastille>
            </div>

            <p className="mt-5 text-[0.9375rem] leading-relaxed text-encre/70">
              {produit.description}
            </p>

            <div className="mt-5 flex items-baseline gap-3">
              <p className="font-display text-3xl text-vert">{fcfa(produit.prix)}</p>
              <span className="text-[0.75rem] text-encre/40">TVA et frais calculés au paiement</span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                ["Stock", `${produit.stock} pièces`],
                ["Expédition", produit.delai],
                ["Origine", produit.ville],
              ].map(([label, valeur]) => (
                <div key={label} className="rounded-xl bg-sable-100 px-3 py-2.5">
                  <p className="text-[0.5625rem] uppercase tracking-wider text-encre/40">{label}</p>
                  <p className="mt-0.5 text-[0.75rem] font-semibold text-vert">{valeur}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-encre/10 bg-surface p-5">
              <OrderForm
                produit={produit.nom}
                prix={produit.prix}
                stock={produit.stock}
                produitSlug={produit.slug}
                prestataireSlug={artisan?.slug}
              />
            </div>
            {profileId && (
              <Link
                href={`/messagerie?destinataire=${profileId}&offre=${encodeURIComponent(produit.slug)}`}
                className="mt-3 inline-flex text-[0.75rem] font-semibold text-ocre underline underline-offset-2 hover:text-vert"
              >
                Une question sur ce produit ? Écrire à l’artisan →
              </Link>
            )}

            <div className="mt-4 grid gap-2 text-[0.6875rem] leading-relaxed text-encre/50 sm:grid-cols-2">
              <p className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-ocre" />
                Paiement vérifié côté serveur (Wave, Orange Money, cartes).
              </p>
              <p className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-ocre" />
                Livraison nationale organisée par l&apos;artisan.
              </p>
              <p className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-ocre" />
                International : remise au transitaire, preuve enregistrée.
              </p>
              <p className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-ocre" />
                Litige : règlement amiable puis médiation KasaConnect.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x mt-14 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <section className="rounded-2xl border border-encre/10 bg-surface p-6">
          <h2 className="font-display text-xl text-vert">La pièce et son artisan</h2>
          <p className="mt-3 text-[0.875rem] leading-relaxed text-encre/65">
            {produit.description} Cette pièce provient de l&apos;atelier de {produit.artisan}, à{" "}
            {produit.ville}. Les dimensions et les nuances exactes peuvent varier légèrement, chaque
            objet étant réalisé à la main.
          </p>
          <dl className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {[
              ["Catégorie", produit.categorie],
              ["Artisan", produit.artisan],
              ["Ville", produit.ville],
              ["Délai", produit.delai],
              ["Poids indicatif", "Selon la pièce"],
              ["Entretien", "Chiffon sec, éviter l'humidité"],
            ].map(([label, valeur]) => (
              <div key={label} className="border-t border-encre/8 pt-2.5">
                <dt className="text-[0.625rem] uppercase tracking-[0.14em] text-encre/40">
                  {label}
                </dt>
                <dd className="mt-0.5 text-[0.8125rem] text-vert">{valeur}</dd>
              </div>
            ))}
          </dl>
          {artisan && (
            <Link
              href={`/guides/${artisan.slug}`}
              className="mt-5 inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ocre hover:text-vert"
            >
              Voir le profil de {artisan.nom} →
            </Link>
          )}
        </section>

        <aside className="rounded-2xl bg-sauge p-6 text-[0.8125rem] leading-relaxed text-vert-600">
          <h2 className="font-display text-lg text-vert">Livraison et garanties</h2>
          <ul className="mt-3 space-y-3">
            <li>
              <strong className="text-vert">Sénégal.</strong> L&apos;artisan précise les zones
              desservies, les frais et le délai avant la commande. Un suivi de remise est enregistré.
            </li>
            <li>
              <strong className="text-vert">International.</strong> Le colis est remis à un
              transitaire choisi ou accepté par l&apos;acheteur. Cette remise n&apos;est pas une
              preuve de livraison finale au destinataire.
            </li>
            <li>
              <strong className="text-vert">Litige.</strong> Un échange direct avec l&apos;artisan
              est ouvert sous trois jours ouvrables. En cas d&apos;échec, l&apos;administration
              examine les preuves et peut proposer remplacement, retour ou remboursement.
            </li>
          </ul>
          <Link
            href="/aide"
            className="mt-4 inline-block font-semibold text-vert underline underline-offset-2"
          >
            Consulter le centre d&apos;aide
          </Link>
        </aside>
      </div>

      <section className="container-x mt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl text-vert">Vous aimerez aussi</h2>
          <Link href="/boutique" className="text-[0.75rem] font-semibold text-ocre hover:text-vert">
            Toute la boutique →
          </Link>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {similaires.map((p) => (
            <ProductCard key={p.slug} produit={p} />
          ))}
        </div>
      </section>
    </>
  );
}
