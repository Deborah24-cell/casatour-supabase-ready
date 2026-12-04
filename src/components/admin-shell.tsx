"use client";

import { useState } from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";

const navigation = [
  { href: "#vue", label: "Dashboard", icone: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { href: "#utilisateurs", label: "Utilisateurs", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7z" },
  { href: "#professionnels", label: "Professionnels", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM17 4.5a3.5 3.5 0 010 7" },
  { href: "#reservations", label: "Réservations", icone: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" },
  { href: "#destinations", label: "Destinations", icone: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zM12 11.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" },
  { href: "#hebergements", label: "Hébergements", icone: "M4 8h16v11a1 1 0 01-1 1H5a1 1 0 01-1-1zM9 8V5h6v3M4 12h16" },
  { href: "#guides", label: "Guides touristiques", icone: "M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z" },
  { href: "#artisans", label: "Artisans", icone: "M4 4h16v4H4zM4 10h16v10H4zM8 14h8" },
  { href: "#communaute", label: "Communauté", icone: "M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-1" },
  { href: "#reels", label: "Reels", icone: "M8 5v14l11-7z" },
  { href: "#signalements", label: "Signalements", icone: "M12 9v2m0 4h.01M5 19h14a2 2 0 001.732-3L13.732 4a2 2 0 00-3.464 0L3.268 16a2 2 0 001.732 3z" },
  { href: "#statistiques", label: "Statistiques", icone: "M4 19V5M10 19V9M16 19v-6M22 19V3" },
  { href: "#parametres", label: "Paramètres", icone: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" },
];

export function AdminShell({
  nom,
  email,
  initiales,
  dateJour,
  espacePro = false,
  children,
}: {
  nom: string;
  email: string;
  initiales: string;
  dateJour: string;
  espacePro?: boolean;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-fond text-encre">
      <div className="flex min-h-screen">
        {/* Sidebar desktop */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-encre/10 bg-marine text-sable lg:flex">
          <div className="flex items-center gap-3 border-b border-sable/10 px-5 py-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cuivre text-sable font-display text-lg font-semibold">
              C
            </div>
            <div className="min-w-0">
              <p className="font-display text-[1.0625rem] font-semibold leading-none tracking-tight text-sable">
                CasaTour
              </p>
              <p className="mt-1 text-[0.625rem] font-medium uppercase tracking-[0.16em] text-sable/50">
                Administration
              </p>
            </div>
          </div>

          <nav aria-label="Navigation d'administration" className="flex-1 overflow-y-auto px-3 py-4">
            <p className="px-3 pb-2 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-sable/35">
              Menu
            </p>
            <ul className="space-y-0.5">
              {navigation.map((item, index) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.8125rem] font-medium transition-all duration-200 ${
                      index === 0
                        ? "bg-cuivre/15 text-sable shadow-[inset_0_0_0_1px_rgba(198,131,92,0.25)]"
                        : "text-sable/65 hover:bg-sable/8 hover:text-sable"
                    }`}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                    >
                      <path d={item.icone} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="truncate">{item.label}</span>
                    {index === 0 && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cuivre-400" />
                    )}
                  </a>
                </li>
              ))}
            </ul>

            {espacePro && (
              <div className="mt-6 border-t border-sable/10 pt-4">
                <p className="px-3 pb-2 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-sable/35">
                  Professionnel
                </p>
                <Link
                  href="/espace/professionnel"
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.8125rem] font-medium text-sable/65 transition-colors hover:bg-sable/8 hover:text-sable"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M4 8h16v11a1 1 0 01-1 1H5a1 1 0 01-1-1zM9 8V5h6v3M4 12h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Mon espace professionnel
                </Link>
              </div>
            )}
          </nav>

          <div className="border-t border-sable/10 p-4">
            <div className="flex items-center gap-3 rounded-xl bg-sable/8 px-3 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cuivre text-[0.75rem] font-semibold text-sable">
                {initiales || "A"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.8125rem] font-semibold text-sable">{nom}</p>
                <p className="truncate text-[0.6875rem] text-sable/50">{email}</p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Link
                href="/"
                className="flex-1 rounded-lg px-3 py-2 text-center text-[0.75rem] font-medium text-sable/60 transition-colors hover:bg-sable/8 hover:text-sable"
              >
                Voir le site
              </Link>
              <LogoutButton className="flex-1 cursor-pointer rounded-lg px-3 py-2 text-center text-[0.75rem] font-medium text-sable/60 transition-colors hover:bg-sable/8 hover:text-sable" />
            </div>
          </div>
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-marine/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="absolute left-0 top-0 h-full w-72 bg-marine text-sable shadow-2xl">
              <div className="flex items-center justify-between border-b border-sable/10 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cuivre text-sable font-display text-lg font-semibold">
                    C
                  </div>
                  <div>
                    <p className="font-display text-[1.0625rem] font-semibold text-sable">CasaTour</p>
                    <p className="text-[0.625rem] uppercase tracking-[0.16em] text-sable/50">Administration</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-2 text-sable/60 hover:bg-sable/8 hover:text-sable"
                  aria-label="Fermer le menu"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4">
                <ul className="space-y-0.5">
                  {navigation.map((item, index) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.8125rem] font-medium transition-colors ${
                          index === 0 ? "bg-cuivre/15 text-sable" : "text-sable/65 hover:bg-sable/8 hover:text-sable"
                        }`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d={item.icone} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-encre/10 bg-surface/95 px-4 backdrop-blur sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-encre/60 hover:bg-sable-100 lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.6875rem] font-medium text-encre/40">Administration</p>
              <p className="truncate text-[0.9375rem] font-semibold text-encre">Vue d’ensemble</p>
            </div>

            <div className="hidden md:block">
              <div className="relative">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-encre/35"
                >
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  placeholder="Rechercher..."
                  className="w-56 rounded-full border border-encre/10 bg-sable-50 py-2 pl-9 pr-4 text-[0.8125rem] text-encre placeholder:text-encre/40 outline-none transition-all focus:w-72 focus:border-cuivre/40 focus:bg-surface focus:ring-2 focus:ring-cuivre/15"
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                className="relative rounded-lg p-2 text-encre/50 transition-colors hover:bg-sable-100 hover:text-encre"
                aria-label="Notifications"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-cuivre" />
              </button>
              <Link
                href="/parametres"
                className="rounded-lg p-2 text-encre/50 transition-colors hover:bg-sable-100 hover:text-encre"
                aria-label="Paramètres"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <div className="hidden items-center gap-2 border-l border-encre/10 pl-3 sm:flex">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-marine text-[0.75rem] font-semibold text-sable">
                  {initiales || "A"}
                </span>
                <div className="hidden xl:block">
                  <p className="text-[0.75rem] font-semibold leading-tight text-encre">{nom}</p>
                  <p className="text-[0.625rem] text-encre/40">{dateJour}</p>
                </div>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[110rem] space-y-6 p-4 sm:p-6 lg:p-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
