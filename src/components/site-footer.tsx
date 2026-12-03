"use client";

import Image from "next/image";
import Link from "next/link";
import { useLangue } from "@/lib/i18n";
import { LangueSelect } from "@/components/langue-select";
import { NewsletterForm } from "@/components/newsletter-form";

const colonnes = [
  {
    titre: "Explorer",
    liens: [
      { href: "/destinations", label: "Destinations" },
      { href: "/guides", label: "Guides & hébergements" },
      { href: "/guides?type=activite", label: "Activités & circuits" },
      { href: "/gastronomie", label: "Gastronomie" },
      { href: "/galerie", label: "Galerie photos" },
      { href: "/carte", label: "Carte interactive" },
      { href: "/videos", label: "Vidéothèque" },
    ],
  },
  {
    titre: "Professionnels",
    liens: [
      { href: "/pro", label: "Devenir guide" },
      { href: "/pro", label: "Héberger des voyageurs" },
      { href: "/pro", label: "Vendre son artisanat" },
      { href: "/tableau-de-bord", label: "Espace professionnel" },
    ],
  },
  {
    titre: "CasaTour",
    liens: [
      { href: "/communaute", label: "Communauté" },
      { href: "/temoignages", label: "Témoignages & avis" },
      { href: "/contact", label: "Contact" },
      { href: "/assistant", label: "Assistant touristique" },
      { href: "/aide", label: "Centre d'aide" },
      { href: "/legal", label: "Informations légales" },
    ],
  },
];

export function SiteFooter() {
  const { t } = useLangue();

  return (
    <footer className="mt-20 border-t-4 border-cuivre bg-marine text-ivoire sm:mt-28">
      <div className="container-x grid gap-10 py-12 sm:py-16 md:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,1fr)] lg:gap-12">
        <div>
          <Link
            href="/"
            className="inline-flex rounded-2xl bg-ivoire p-3"
            aria-label="CasaTour, accueil"
          >
            <Image
              src="/images/logo.png"
              alt="CasaTour — Casamance, âme de l'Afrique"
              width={900}
              height={781}
              sizes="112px"
              className="h-24 w-auto"
            />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-7 text-sable/75">
            {t(
              "Découvrir, partager et valoriser la Casamance. Une plateforme pensée avec les guides, les établissements et les artisans du territoire.",
            )}
          </p>
          <p className="mt-6 flex items-center gap-2 text-xs text-sable/50">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-ocre-400" />
            {t("Casamance, Sénégal · Version de démonstration")}
          </p>

          <div className="mt-7 max-w-sm">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-ocre-400">
              {t("Newsletter")}
            </p>
            <NewsletterForm />
          </div>
        </div>

        {colonnes.map((colonne) => (
          <div key={colonne.titre}>
            <h3 className="text-[0.6875rem] font-bold uppercase tracking-[0.22em] text-ocre-400">
              {t(colonne.titre)}
            </h3>
            <ul className="mt-5 space-y-3">
              {colonne.liens.map((lien) => (
                <li key={lien.label}>
                  <Link
                    href={lien.href}
                    className="inline-flex py-0.5 text-sm text-sable/75 transition-colors hover:text-ocre-400"
                  >
                    {t(lien.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-sable/15">
        <div className="container-x flex flex-col gap-4 py-6 text-xs text-sable/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CasaTour. {t("Tous droits réservés.")}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/comptes" className="transition-colors hover:text-sable">
              {t("Comptes et interfaces")}
            </Link>
            <span className="hidden h-3 w-px bg-sable/20 sm:block" />
            <Link href="/admin" className="transition-colors hover:text-sable">
              {t("Administration")}
            </Link>
            <span className="hidden h-3 w-px bg-sable/20 sm:block" />
            <Link href="/legal#photos" className="transition-colors hover:text-sable">
              {t("Crédits photos")}
            </Link>
            <span className="hidden h-3 w-px bg-sable/20 sm:block" />
            <LangueSelect sombre />
          </div>
        </div>
      </div>
    </footer>
  );
}
