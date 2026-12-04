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
    titre: "KasaConnect",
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

// Réactiver la Newsletter en passant cette valeur à true.
const showNewsletter = false;

export function SiteFooter() {
  const { t } = useLangue();

  return (
    <footer className="mt-20 border-t-4 border-cuivre bg-marine text-ivoire sm:mt-28">
      <div className="container-x grid gap-10 py-12 sm:py-16 md:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,1fr)] lg:gap-12">
        <div>
          <Link
            href="/"
            className="inline-flex"
            aria-label="KasaConnect, accueil"
          >
            <Image
              src="/images/kasaconnect-logo.jpeg"
              alt="KasaConnect — Connecter. Découvrir. Partager."
              width={900}
              height={600}
              sizes="220px"
              className="h-28 w-auto rounded-xl object-contain"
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

          {showNewsletter && (
            <div className="mt-7 max-w-sm">
              <p className="text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-ocre-400">
                {t("Newsletter")}
              </p>
              <NewsletterForm />
            </div>
          )}

          <div className="mt-8 flex items-center gap-4 rounded-2xl border border-sable/15 bg-white/5 p-4 sm:max-w-sm">
            <Image
              src="/images/kasaconnect-app-qr.png"
              alt={t("QR code pour ouvrir KasaConnect sur mobile")}
              width={112}
              height={112}
              className="h-24 w-24 shrink-0 rounded-lg bg-ivoire p-1"
            />
            <div>
              <p className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-ocre-400">
                {t("Version mobile")}
              </p>
              <p className="mt-2 text-sm leading-6 text-sable/80">
                {t("Scannez le QR code pour découvrir KasaConnect depuis votre téléphone.")}
              </p>
            </div>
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
          <p>© {new Date().getFullYear()} KasaConnect. {t("Tous droits réservés.")}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <LangueSelect sombre versLeHaut />
          </div>
        </div>
      </div>
    </footer>
  );
}
