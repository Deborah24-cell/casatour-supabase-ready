"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";

const navigation = [
  { href: "#vue", label: "Vue d’ensemble", group: "Pilotage", icone: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { href: "#statistiques", label: "Statistiques", group: "Pilotage", icone: "M4 19V5M10 19V9M16 19v-6M22 19V3" },
  { href: "#reservations", label: "Réservations", group: "Gestion", icone: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" },
  { href: "#professionnels", label: "Professionnels", group: "Gestion", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM17 4.5a3.5 3.5 0 010 7" },
  { href: "#utilisateurs", label: "Utilisateurs", group: "Gestion", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7z" },
  { href: "#destinations", label: "Destinations", group: "Catalogue", icone: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zM12 11.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" },
  { href: "#hebergements", label: "Hébergements", group: "Catalogue", icone: "M4 8h16v11a1 1 0 01-1 1H5a1 1 0 01-1-1zM9 8V5h6v3M4 12h16" },
  { href: "#guides", label: "Guides touristiques", group: "Catalogue", icone: "M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z" },
  { href: "#artisans", label: "Artisans", group: "Catalogue", icone: "M4 4h16v4H4zM4 10h16v10H4zM8 14h8" },
  { href: "#communaute", label: "Communauté", group: "Contenu", icone: "M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-1" },
  { href: "#reels", label: "Reels", group: "Contenu", icone: "M8 5v14l11-7z" },
  { href: "#signalements", label: "Signalements", group: "Contenu", icone: "M12 9v2m0 4h.01M5 19h14a2 2 0 001.732-3L13.732 4a2 2 0 00-3.464 0L3.268 16a2 2 0 001.732 3z" },
  { href: "/admin/culture", label: "Culture", group: "Contenu", icone: "M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6" },
  { href: "#parametres", label: "Paramètres", group: "Système", icone: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" },
];

function Icon({ path, size = 17 }: { path: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Navigation({ close, mobile = false }: { close?: () => void; mobile?: boolean }) {
  const pathname = usePathname();
  const base = pathname === "/admin" ? "" : "/admin";
  let previousGroup = "";
  return (
    <nav aria-label="Navigation d'administration" className={mobile ? "overflow-y-auto px-3 py-4" : "flex-1 overflow-y-auto px-3 py-5"}>
      {navigation.map((item, index) => {
        const showGroup = item.group !== previousGroup;
        previousGroup = item.group;
        const cible = item.href.startsWith("/") ? item.href : `${base}${item.href}`;
        const actif = item.href.startsWith("/") ? pathname === cible : index === 0 && pathname === "/admin";
        return (
          <div key={item.href}>
            {showGroup && (
              <p className={`${index === 0 ? "" : "mt-5"} px-3 pb-2 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-sable/35`}>
                {item.group}
              </p>
            )}
            <a
              href={cible}
              onClick={close}
              className={`group mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.78rem] font-semibold transition-all duration-200 ${
                actif
                  ? "bg-cuivre text-white shadow-[0_8px_20px_rgba(166,106,67,0.22)]"
                  : "text-sable/65 hover:bg-white/[0.07] hover:text-sable"
              }`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${actif ? "bg-white/15" : "bg-white/[0.05] group-hover:bg-cuivre/20"}`}>
                <Icon path={item.icone} size={15} />
              </span>
              <span className="truncate">{item.label}</span>
              {actif && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />}
            </a>
          </div>
        );
      })}
    </nav>
  );
}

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
        <aside className="sticky top-0 hidden h-screen w-[17rem] shrink-0 flex-col bg-marine text-sable lg:flex">
          <div className="border-b border-white/10 px-5 py-5">
            <div className="flex items-center gap-3">
              <Image src="/images/kasaconnect-logo.jpeg" alt="KasaConnect" width={120} height={80} className="h-10 w-16 rounded-lg object-cover" priority />
              <div>
                <p className="font-display text-[1.15rem] font-semibold leading-none tracking-tight">KasaConnect</p>
                <p className="mt-1.5 text-[0.58rem] font-bold uppercase tracking-[0.2em] text-sable/45">Console admin</p>
              </div>
            </div>
          </div>
          <Navigation />
          <div className="border-t border-white/10 p-4">
            {espacePro && (
              <Link href="/espace/professionnel" className="mb-3 flex items-center gap-2 rounded-xl border border-cuivre/30 bg-cuivre/10 px-3 py-2.5 text-[0.7rem] font-semibold text-cuivre-400 transition hover:bg-cuivre/20">
                <Icon path="M4 8h16v11a1 1 0 01-1 1H5a1 1 0 01-1-1zM9 8V5h6v3" size={15} />
                Mon espace professionnel
              </Link>
            )}
            <div className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cuivre text-[0.7rem] font-bold text-white">{initiales || "A"}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.75rem] font-bold text-sable">{nom}</p>
                <p className="truncate text-[0.62rem] text-sable/45">{email}</p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Link href="/" className="flex-1 rounded-lg px-2 py-2 text-center text-[0.68rem] font-semibold text-sable/55 transition hover:bg-white/[0.07] hover:text-sable">Voir le site</Link>
              <LogoutButton className="flex-1 cursor-pointer rounded-lg px-2 py-2 text-center text-[0.68rem] font-semibold text-sable/55 transition hover:bg-white/[0.07] hover:text-sable" />
            </div>
          </div>
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button type="button" aria-label="Fermer le menu" className="absolute inset-0 bg-marine/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <aside className="absolute left-0 top-0 flex h-full w-[18rem] flex-col bg-marine text-sable shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
                <div className="flex items-center gap-3"><Image src="/images/kasaconnect-logo.jpeg" alt="KasaConnect" width={108} height={72} className="h-9 w-14 rounded-lg object-cover" /><div><p className="font-display font-semibold">KasaConnect</p><p className="text-[0.58rem] uppercase tracking-[0.16em] text-sable/45">Console admin</p></div></div>
                <button type="button" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-sable/60 hover:bg-white/10 hover:text-sable" aria-label="Fermer le menu"><Icon path="M6 6l12 12M18 6L6 18" /></button>
              </div>
              <Navigation close={() => setMobileOpen(false)} mobile />
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[4.5rem] items-center gap-3 border-b border-encre/10 bg-surface/90 px-4 shadow-[0_4px_20px_rgba(16,42,67,0.04)] backdrop-blur-xl sm:px-6 lg:px-8">
            <button type="button" onClick={() => setMobileOpen(true)} className="rounded-xl p-2 text-encre/60 hover:bg-sable-100 lg:hidden" aria-label="Ouvrir le menu"><Icon path="M4 6h16M4 12h16M4 18h16" size={20} /></button>
            <div className="min-w-0 flex-1"><p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ocre">KasaConnect / Administration</p><p className="mt-0.5 truncate text-[0.95rem] font-bold text-encre">Vue d’ensemble</p></div>
            <div className="hidden md:block"><div className="relative"><Icon path="M11 4a7 7 0 107 7 7 7 0 00-7-7zM16 16l4 4" size={16} /><input type="search" placeholder="Rechercher dans la console" className="w-60 rounded-xl border border-encre/10 bg-sable-50 py-2.5 pl-10 pr-4 text-[0.75rem] text-encre outline-none transition focus:w-72 focus:border-cuivre/40 focus:bg-surface focus:ring-4 focus:ring-cuivre/10" /></div></div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button type="button" className="relative rounded-xl p-2.5 text-encre/50 transition hover:bg-sable-100 hover:text-encre" aria-label="Notifications"><Icon path="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" /><span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-surface bg-cuivre" /></button>
              <div className="hidden items-center gap-2 border-l border-encre/10 pl-3 sm:flex"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-marine text-[0.72rem] font-bold text-sable">{initiales || "A"}</span><div className="hidden xl:block"><p className="text-[0.72rem] font-bold leading-tight text-encre">{nom}</p><p className="mt-0.5 text-[0.6rem] text-encre/40">{dateJour}</p></div></div>
            </div>
          </header>
          <main className="mx-auto max-w-[110rem] space-y-7 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
