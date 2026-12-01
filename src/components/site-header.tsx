"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLangue } from "@/lib/i18n";
import { LangueSelect } from "@/components/langue-select";
import { ThemeToggle } from "@/components/theme-toggle";

const liens = [
  { href: "/destinations", label: "Destinations" },
  { href: "/guides", label: "Guides & séjours" },
  { href: "/boutique", label: "Boutique" },
  { href: "/communaute", label: "Communauté" },
  { href: "/carte", label: "Carte" },
  { href: "/videos", label: "Vidéos" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const { t } = useLangue();

  return (
    <header className="sticky top-0 z-40 border-b border-encre/10 bg-sable/95 shadow-[0_8px_30px_-25px_rgba(22,34,29,0.45)] backdrop-blur-xl">
      <div className="container-x flex h-[4.75rem] items-center justify-between gap-3 sm:h-20 sm:gap-4">
        <Link
          href="/"
          className="group flex shrink-0 items-center"
          onClick={() => setOuvert(false)}
          aria-label="CasaTour, accueil"
        >
          <Image
            src="/images/logo-header.png"
            alt="CasaTour — Casamance, âme de l'Afrique"
            width={900}
            height={728}
            sizes="(min-width: 640px) 72px, 60px"
            priority
            className="h-12 w-auto transition-transform duration-300 group-hover:-rotate-1 sm:h-[3.65rem]"
          />
        </Link>

        <nav className="hidden items-center gap-0.5 rounded-full border border-encre/8 bg-surface/55 p-1 lg:flex" aria-label={t("Navigation principale")}>
          {liens.map((lien) => {
            const actif = pathname.startsWith(lien.href);
            return (
              <Link
                key={lien.href}
                href={lien.href}
                aria-current={actif ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-2 py-2 text-[0.68rem] font-semibold transition-colors xl:px-3 xl:text-[0.78rem] ${
                  actif ? "bg-vert text-sable" : "text-encre/70 hover:bg-sauge hover:text-vert"
                }`}
              >
                {t(lien.label)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <LangueSelect />
          <Link
            href="/connexion"
            className="hidden text-[0.8125rem] font-semibold text-encre/75 transition-colors hover:text-vert md:block"
          >
            {t("Se connecter")}
          </Link>
          <Link href="/pro" className="btn btn-primary hidden md:inline-flex">
            {t("Devenir pro")}
          </Link>
          <button
            type="button"
            onClick={() => setOuvert((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-encre/15 text-vert lg:hidden"
            aria-expanded={ouvert}
            aria-controls="menu-mobile"
            aria-label={ouvert ? t("Fermer le menu") : t("Ouvrir le menu")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {ouvert ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {ouvert && (
        <div id="menu-mobile" className="border-t border-encre/10 bg-sable shadow-xl lg:hidden">
          <nav className="container-x flex flex-col gap-1 py-4" aria-label={t("Navigation mobile")}>
            {[...liens, { href: "/assistant", label: "Assistant touristique" }].map((lien) => (
              <Link
                key={lien.href}
                href={lien.href}
                onClick={() => setOuvert(false)}
                aria-current={pathname.startsWith(lien.href) ? "page" : undefined}
                className={`rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${pathname.startsWith(lien.href) ? "bg-sauge text-vert" : "text-encre/80 hover:bg-sable-100"}`}
              >
                {t(lien.label)}
              </Link>
            ))}
            <Link
              href="/tableau-de-bord"
              onClick={() => setOuvert(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-encre/80 hover:bg-sable-100"
            >
              {t("Tableau de bord pro")}
            </Link>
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
  );
}
