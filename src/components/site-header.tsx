"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLangue } from "@/lib/i18n";
import { LangueSelect } from "@/components/langue-select";
import { ThemeToggle } from "@/components/theme-toggle";

type Lien = { href: string; label: string; icone: string; court?: string };

/** Navigation principale, dans l'ordre : accueil (communauté), vidéos, destinations, guides, boutique, carte. */
const liens: Lien[] = [
  {
    href: "/communaute",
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
    href: "/carte",
    label: "Carte",
    icone: "M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5zM9 4v13M15 6.5v13",
  },
];

const profil: Lien = {
  href: "/espace/voyageur",
  label: "Profil",
  icone: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0",
};

const secondaires = [
  { href: "/comptes", label: "Comptes et interfaces" },
  { href: "/assistant", label: "Assistant touristique" },
  { href: "/tableau-de-bord", label: "Tableau de bord pro" },
];

// Mobile : accueil, vidéos, destinations, guides, boutique et profil (la carte reste sur ordinateur).
const barreMobile: Lien[] = [...liens.slice(0, 5), profil];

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

export function SiteHeader() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const { t } = useLangue();
  const actif = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* Barre supérieure — version ordinateur */}
      <header className="sticky top-0 z-40 hidden border-b border-encre/10 bg-sable/95 shadow-[0_8px_30px_-25px_rgba(22,34,29,0.45)] backdrop-blur-xl lg:block">
        <div className="container-x flex h-20 items-center gap-3">
          <Link
            href="/communaute"
            className="group flex shrink-0 items-center"
            aria-label="CasaTour, communauté"
          >
            <Image
              src="/images/logo-header.png"
              alt="CasaTour — Casamance, âme de l'Afrique"
              width={900}
              height={728}
              sizes="80px"
              priority
              className="h-14 w-auto transition-transform duration-300 group-hover:-rotate-1"
            />
          </Link>

          <nav
            aria-label={t("Navigation principale")}
            className="flex min-w-0 flex-1 items-center justify-center gap-0.5"
          >
            {liens.map((lien) => {
              const estActif = actif(lien.href);
              return (
                <Link
                  key={lien.href}
                  href={lien.href}
                  aria-current={estActif ? "page" : undefined}
                  title={t(lien.label)}
                  className={`flex items-center gap-2 rounded-full px-2.5 py-2 text-[0.8125rem] transition-colors ${
                    estActif
                      ? "bg-vert/10 font-semibold text-vert"
                      : "font-medium text-encre/65 hover:bg-sauge/60 hover:text-vert"
                  }`}
                >
                  <Icone d={lien.icone} taille={19} epais={estActif ? 2 : 1.6} />
                  <span className="hidden whitespace-nowrap xl:inline">{t(lien.label)}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href={profil.href}
              title="Mon espace"
              aria-label="Mon espace"
              className="flex h-9 w-9 items-center justify-center rounded-full text-encre/65 transition-colors hover:bg-sauge/60 hover:text-vert"
            >
              <Icone d={profil.icone} taille={19} epais={1.6} />
            </Link>
            <Link
              href="/comptes"
              title="Types de compte"
              aria-label="Types de compte"
              className="hidden h-9 w-9 items-center justify-center rounded-full text-encre/65 transition-colors hover:bg-sauge/60 hover:text-vert xl:flex"
            >
              <Icone
                d="M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM17 4.5a3.5 3.5 0 010 7"
                taille={19}
                epais={1.6}
              />
            </Link>
            <ThemeToggle />
            <LangueSelect />
            <Link
              href="/connexion"
              className="hidden whitespace-nowrap rounded-full border border-encre/15 px-3 py-2 text-[0.75rem] font-semibold text-encre/75 transition-colors hover:border-vert/30 hover:text-vert xl:block"
            >
              {t("Se connecter")}
            </Link>
            <Link
              href="/pro"
              className="btn btn-primary whitespace-nowrap !px-4 !py-2 !text-[0.75rem]"
            >
              {t("Devenir pro")}
            </Link>
          </div>
        </div>
      </header>

      {/* Bandeau — version mobile */}
      <header className="sticky top-0 z-40 border-b border-encre/10 bg-sable/95 shadow-[0_8px_30px_-25px_rgba(22,34,29,0.45)] backdrop-blur-xl lg:hidden">
        <div className="container-x flex h-[4.25rem] items-center justify-between gap-3">
          <Link
            href="/communaute"
            className="group flex shrink-0 items-center"
            onClick={() => setOuvert(false)}
            aria-label="CasaTour, communauté"
          >
            <Image
              src="/images/logo-header.png"
              alt="CasaTour — Casamance, âme de l'Afrique"
              width={900}
              height={728}
              sizes="60px"
              priority
              className="h-11 w-auto transition-transform duration-300 group-hover:-rotate-1"
            />
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOuvert((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-encre/15 text-vert"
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
          <div id="menu-mobile" className="border-t border-encre/10 bg-sable shadow-xl">
            <nav className="container-x flex flex-col gap-1 py-4" aria-label={t("Navigation mobile")}>
              {secondaires.map((lien) => (
                <Link
                  key={lien.href}
                  href={lien.href}
                  onClick={() => setOuvert(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-encre/80 hover:bg-sable-100"
                >
                  {t(lien.label)}
                </Link>
              ))}
              <div className="mt-3 flex items-center justify-between rounded-xl border border-encre/10 px-3 py-2">
                <span className="text-[0.75rem] font-semibold text-encre/60">{t("Langue")}</span>
                <LangueSelect />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href="/connexion" onClick={() => setOuvert(false)} className="btn btn-ghost">
                  {t("Se connecter")}
                </Link>
                <Link href="/pro" onClick={() => setOuvert(false)} className="btn btn-primary">
                  {t("Devenir pro")}
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Barre inférieure — version mobile */}
      <nav
        aria-label={t("Navigation mobile")}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-encre/10 bg-sable/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_-25px_rgba(22,34,29,0.45)] backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto flex max-w-xl items-stretch">
          {barreMobile.map((lien) => {
            const estActif = actif(lien.href);
            return (
              <li key={lien.href} className="min-w-0 flex-1">
                <Link
                  href={lien.href}
                  aria-current={estActif ? "page" : undefined}
                  className={`flex w-full min-w-0 flex-col items-center gap-1 px-0.5 py-2 text-[0.5625rem] font-semibold transition-colors ${
                    estActif ? "text-vert" : "text-encre/45 hover:text-vert"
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
