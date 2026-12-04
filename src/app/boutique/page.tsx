import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/cards";
import { produits } from "@/lib/data";

export const metadata: Metadata = {
  title: "Boutique artisanale de Casamance",
  description:
    "Vannerie, sculpture, textile et instruments : achetez directement auprès des artisans de Casamance, avec livraison nationale et remise transitaire à l'international.",
};

const categoriesProduits = ["Vannerie", "Sculpture", "Textile", "Instrument"];

const etapes = [
  {
    titre: "Commande immédiate",
    texte:
      "Pour les pièces en stock, la commande est confirmée après vérification du paiement côté serveur.",
  },
  {
    titre: "Commande sur demande",
    texte:
      "Pour les pièces personnalisées, l'artisan confirme la faisabilité. Vous avez ensuite 24 h pour payer.",
  },
  {
    titre: "Livraison",
    texte:
      "Au Sénégal, l'artisan organise l'envoi et indique zones, frais et délais. À l'international, remise au transitaire avec preuve.",
  },
  {
    titre: "En cas de litige",
    texte:
      "Règlement amiable sous trois jours ouvrables, puis intervention de l'administration si nécessaire.",
  },
];

export default async function BoutiquePage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat = "" } = await searchParams;
  const liste = cat ? produits.filter((p) => p.categorie === cat) : produits;

  return (
    <>
      <section className="border-b border-encre/8 bg-ocre-100/60 py-14 sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
            <Link href="/" className="hover:text-vert">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-encre/70">Boutique</span>
          </nav>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Artisanat de Casamance</p>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
                Des objets faits ici, vendus par ceux qui les font
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-encre/65 sm:text-[0.9375rem]">
                Vannerie en rônier, masques sculptés, bogolan, djembés : chaque pièce est présentée
                par son artisan, avec son prix, son stock et ses conditions de livraison.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                ["100 %", "fait main"],
                ["3–5 j", "expédition Sénégal"],
                ["Suivi", "remise transitaire"],
              ].map(([valeur, label]) => (
                <div key={label} className="rounded-xl bg-surface/70 px-2 py-3">
                  <p className="font-display text-lg text-vert">{valeur}</p>
                  <p className="mt-0.5 text-[0.5625rem] uppercase tracking-wider text-encre/45">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Link
              href="/boutique"
              className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                !cat
                  ? "border-vert bg-marine text-sable"
                  : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
              }`}
            >
              Toutes les pièces
            </Link>
            {categoriesProduits.map((categorie) => (
              <Link
                key={categorie}
                href={`/boutique?cat=${categorie}`}
                className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                  cat === categorie
                    ? "border-vert bg-marine text-sable"
                    : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
                }`}
              >
                {categorie}
              </Link>
            ))}
          </div>
          <p className="text-[0.6875rem] text-encre/40">
            {liste.length} {liste.length > 1 ? "pièces" : "pièce"} ·{" "}
            {cat || "toutes catégories"}
          </p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {liste.map((produit) => (
            <ProductCard key={produit.slug} produit={produit} />
          ))}
        </div>

        {liste.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-encre/15 px-6 py-14 text-center">
            <p className="font-display text-2xl text-vert">Aucune pièce dans cette catégorie</p>
            <Link href="/boutique" className="btn btn-primary mt-5">
              Voir toutes les pièces
            </Link>
          </div>
        )}
      </section>

      <section className="container-x mt-20">
        <div className="rounded-3xl bg-marine px-6 py-10 text-sable sm:px-10">
          <p className="eyebrow eyebrow-light">Commander en confiance</p>
          <h2 className="mt-3 max-w-xl font-display text-3xl leading-tight">
            Un parcours simple, des règles écrites
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {etapes.map((etape, index) => (
              <div key={etape.titre} className="border-t border-sable/20 pt-4">
                <span className="text-[0.6875rem] font-bold text-ocre-400">0{index + 1}</span>
                <h3 className="mt-1.5 font-display text-lg">{etape.titre}</h3>
                <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-sable/60">
                  {etape.texte}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x mt-12">
        <div className="card flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">Vous êtes artisan ?</p>
            <h2 className="mt-2 font-display text-2xl text-vert">
              Ouvrez votre boutique et fixez vos prix
            </h2>
            <p className="mt-1.5 max-w-xl text-[0.8125rem] leading-relaxed text-encre/60">
              Statut professionnel vérifié, stocks, commandes sur demande, livraison et preuves de
              remise : tout est géré depuis votre tableau de bord.
            </p>
          </div>
          <Link href="/pro" className="btn btn-ocre shrink-0">
            Vendre sur KasaConnect
          </Link>
        </div>
      </section>
    </>
  );
}
