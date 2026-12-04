"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLangue } from "@/lib/i18n";
import { LangueSelect } from "@/components/langue-select";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoutButton } from "@/components/logout-button";
import { useEstConnecte } from "@/lib/use-session";
import { NotificationBell } from "@/components/notification-bell";

type Lien = { href: string; label: string; icone: string; court?: string };

/** Navigation principale, dans l'ordre : accueil, vidéos, destinations, guides, boutique, carte. */
const liens: Lien[] = [
  {
    href: "/",
    label: "Accueil",
    icone: "M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z",
  },
  {
    href: "/videos",
    label: "Vidéos",
    icone: "M4 6.8A1.8 1.8 0 0 1 5.8 5h7.4A1.8 1.8 0 0 1 15 6.8v10.4A1.8 1.8 0 0 1 13.2 19H5.8A1.8 1.8 0 0 1 4 17.2zM15 10.5l5-3.2v9.4l-5-3.2",
  },
  {
    href: "/destinations",
    label: "Destinations",
    icone: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.6 8.4l-2.2 5.2-5.2 2.2 2.2-5.2z",
  },
  {
    href: "/guides",
    label: "Guides & séjours",
    court: "Guides",
    icone: "M4.5 5.5A2.5 2.5 0 0 1 7 3h12v15H7a2.5 2.5 0 0 0-2.5 2.5zM19 18v3H7",
  },
  {
    href: "/boutique",
    label: "Boutique",
    icone: "M5 8h14l-1 12.5H6zM9 8V6.5a3 3 0 0 1 6 0V8",
  },
  {
    href: "/culture",
    label: "Culture",
    icone: "M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6",
  },
  {
    href: "/carte",
    label: "Carte",
    icone: "M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5zM9 4v13M15 6.5v13",
  },
  {
    href: "/reels",
    label: "Reels",
    icone: "M8 5v14l11-7z",
  },
];

const secondaires = [
  { href: "/communaute", label: "Communauté" },
  { href: "/reels", label: "Reels" },
  { href: "/carte", label: "Carte interactive" },
  { href: "/culture", label: "Culture" },
  { href: "/comptes", label: "Comptes et interfaces" },
  { href: "/assistant", label: "Assistant touristique" },
  { href: "/tableau-de-bord", label: "Tableau de bord pro" },
];

const liensPrives = [
  { href: "/messagerie", label: "Messagerie" },
  { href: "/notifications", label: "Notifications" },
];

// Une fois connecté, « Accueil » devient « Communauté ».
const lienCommunaute: Lien = {
  href: "/communaute",
  label: "Communauté",
  icone: "M8.5 11a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5zM2.5 19.5v-1.2a4.6 4.6 0 0 1 4.6-4.6h2.8a4.6 4.6 0 0 1 4.6 4.6v1.2M16.5 10.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zM16.6 13.7h.5a4.4 4.4 0 0 1 4.4 4.4v1.4",
};

function Icone({ d, taille, epais }: { d: string; taille: number; epais: number }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={d} stroke="currentColor" strokeWidth={epais} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Logo KasaConnect affiché dans la navigation principale. */
function Logo({ hauteur, onClick }: { hauteur: string; onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="group flex shrink-0 items-center"
      aria-label="KasaConnect, accueil"
    >
      <Image
        src="/images/kasaconnect-logo.jpeg"
        alt="KasaConnect — Connecter. Découvrir. Partager."
        width={900}
        height={600}
        sizes="140px"
        priority
        className={`${hauteur} w-auto rounded-lg object-contain transition-transform duration-300 group-hover:-rotate-1`}
      />
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const { t } = useLangue();
  // Une fois connecté, « Se connecter » laisse la place à « Mon espace » et « Déconnexion ».
  const connecte = useEstConnecte();
  const actif = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  // Connecté : la première entrée devient « Communauté » (desktop et barre mobile).
  const liensAffiches: Lien[] = connecte ? [lienCommunaute, ...liens.slice(1)] : liens;
  const barreMobileAffichee = liensAffiches.slice(0, 5);

  return (
    <>
      {/* Barre supérieure — ancienne version, pour l'ordinateur */}
      <header className="sticky top-0 z-40 hidden border-b border-ivoire/12 bg-marine/95 shadow-[0_10px_30px_-24px_rgba(8,24,42,0.75)] backdrop-blur-xl lg:block">
        <div className="container-x flex h-20 items-center justify-between gap-4">
          <Logo hauteur="h-10" />

          <nav
            aria-label={t("Navigation principale")}
            className="flex items-center gap-0.5 rounded-full border border-ivoire/15 bg-ivoire/5 p-1"
          >
            {liensAffiches.map((lien) => {
              const estActif = actif(lien.href);
              return (
                <Link
                  key={lien.href}
                  href={lien.href}
                  aria-current={estActif ? "page" : undefined}
                  title={t(lien.label)}
                  className={`whitespace-nowrap rounded-full px-2 py-2 text-[0.68rem] font-semibold transition-colors xl:px-3 xl:text-[0.78rem] ${
                    estActif
                      ? "bg-cuivre text-white"
                      : "text-sable/70 hover:bg-ivoire/10 hover:text-sable"
                  }`}
                >
                  <span className="hidden xl:inline">{t(lien.label)}</span>
                  <span className="xl:hidden">{t(lien.court ?? lien.label)}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            {connecte && (
              <Link
                href="/messagerie"
                aria-label={t("Messagerie")}
                title={t("Messagerie")}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sable/25 text-sable transition-colors hover:bg-ivoire/10 hover:text-white"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M21 12a8 8 0 01-8 8H5l-2 2V12a8 8 0 018-8h2a8 8 0 018 8z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            )}
            {connecte && <NotificationBell />}
            <ThemeToggle />
            <LangueSelect sombre />
            {connecte ? (
              <>
                <Link
                  href="/tableau-de-bord"
                  aria-label={t("Mon espace")}
                  title={t("Mon espace")}
                  className="hidden h-9 w-9 items-center justify-center rounded-full border border-sable/25 text-sable transition-colors hover:bg-ivoire/10 hover:text-white lg:flex"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7" />
                    <path d="M4 20a8 8 0 0 1 16 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                </Link>
              </>
            ) : (
              <Link
                href="/connexion"
                className="hidden whitespace-nowrap text-[0.8125rem] font-semibold text-sable/75 transition-colors hover:text-white lg:block"
              >
                {t("Se connecter")}
              </Link>
            )}
            <Link href="/pro" className="btn btn-primary whitespace-nowrap">
              {t("Devenir pro")}
            </Link>
          </div>
        </div>
      </header>

      {/* Bandeau — version tablette et téléphone */}
      <header className="sticky top-0 z-40 border-b border-ivoire/12 bg-marine/95 shadow-[0_10px_30px_-24px_rgba(8,24,42,0.75)] backdrop-blur-xl lg:hidden">
        <div className="container-x flex h-[4.25rem] items-center justify-between gap-3">
          <Logo hauteur="h-9" onClick={() => setOuvert(false)} />

          <div className="flex items-center gap-2">
            {connecte && (
              <Link
                href="/messagerie"
                aria-label={t("Messagerie")}
                title={t("Messagerie")}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-sable/25 text-sable transition-colors hover:bg-ivoire/10 hover:text-white"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M21 12a8 8 0 01-8 8H5l-2 2V12a8 8 0 018-8h2a8 8 0 018 8z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            )}
            {connecte && <NotificationBell />}
            <ThemeToggle />
            {connecte ? (
              <Link
                href="/tableau-de-bord"
                aria-label={t("Mon espace")}
                title={t("Mon espace")}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-sable/25 text-sable transition-colors hover:bg-ivoire/10 hover:text-white"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7" />
                  <path d="M4 20a8 8 0 0 1 16 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              </Link>
            ) : (
              <Link
                href="/connexion"
                className="flex h-11 items-center justify-center rounded-full border border-sable/25 px-3 text-sm font-semibold text-sable transition-colors hover:bg-ivoire/10 hover:text-white"
              >
                {t("Se connecter")}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOuvert((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-sable/25 text-sable"
              aria-expanded={ouvert}
              aria-controls="menu-mobile"
              aria-label={ouvert ? t("Fermer le menu") : t("Ouvrir le menu")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {ouvert ? (
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {ouvert && (
          <div id="menu-mobile" className="border-t border-ivoire/12 bg-marine shadow-xl">
            <nav className="container-x flex flex-col gap-1 py-4" aria-label={t("Navigation mobile")}>
              {[...secondaires, ...(connecte ? liensPrives : [])].map((lien) => (
                <Link
                  key={lien.href}
                  href={lien.href}
                  onClick={() => setOuvert(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-sable/80 hover:bg-ivoire/10 hover:text-white"
                >
                  {t(lien.label)}
                </Link>
              ))}
              <div className="mt-3 flex items-center justify-between rounded-xl border border-sable/15 px-3 py-2">
                <span className="text-[0.75rem] font-semibold text-sable/60">{t("Langue")}</span>
                <LangueSelect sombre />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {connecte ? (
                  <>
                    <Link
                      href="/tableau-de-bord"
                      onClick={() => setOuvert(false)}
                      aria-label={t("Mon espace")}
                      className="btn border border-sable/30 text-sable hover:bg-ivoire/10"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="mr-1.5 inline-block align-[-2px]">
                        <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7" />
                        <path d="M4 20a8 8 0 0 1 16 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      </svg>
                      {t("Mon espace")}
                    </Link>
                    <LogoutButton className="btn border border-sable/30 text-sable hover:bg-ivoire/10" />
                  </>
                ) : (
                  <Link
                    href="/connexion"
                    onClick={() => setOuvert(false)}
                    className="btn border border-sable/30 text-sable hover:bg-ivoire/10"
                  >
                    {t("Se connecter")}
                  </Link>
                )}
                <Link href="/pro" onClick={() => setOuvert(false)} className="btn btn-primary">
                  {t("Devenir pro")}
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Barre inférieure — nouvelle version, pour tablette et téléphone */}
      <nav
        aria-label={t("Navigation mobile")}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ivoire/12 bg-marine/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-24px_rgba(8,24,42,0.75)] backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto flex max-w-xl items-stretch">
          {barreMobileAffichee.map((lien) => {
            const estActif = actif(lien.href);
            return (
              <li key={lien.href} className="min-w-0 flex-1">
                <Link
                  href={lien.href}
                  aria-current={estActif ? "page" : undefined}
                  className={`flex w-full min-w-0 flex-col items-center gap-1 px-0.5 py-2 text-[0.5625rem] font-semibold transition-colors ${
                    estActif ? "text-cuivre-400" : "text-sable/55 hover:text-white"
                  }`}
                >
                  <Icone d={lien.icone} taille={23} epais={estActif ? 2.1 : 1.6} />
                  <span className="max-w-full truncate">{lien.court ?? lien.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
