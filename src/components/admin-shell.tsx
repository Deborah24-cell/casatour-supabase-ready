import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";

const navigation = [
  { href: "#vue", label: "Vue d'ensemble", icone: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { href: "#reservations", label: "Réservations", icone: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" },
  { href: "#candidatures", label: "Candidatures", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM17 4.5a3.5 3.5 0 010 7" },
  { href: "#moderation", label: "Modération", icone: "M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" },
  { href: "#commissions", label: "Commissions", icone: "M6 6h.01M18 18h.01M19 5L5 19" },
  { href: "#journal", label: "Journal", icone: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { href: "#equipe", label: "Équipe", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM17 4.5a3.5 3.5 0 010 7" },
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
  /** Le principal détient un statut professionnel validé : accès à son espace pro. */
  espacePro?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-fond text-encre">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-encre/10 bg-surface lg:flex">
          <div className="flex items-center justify-between border-b border-encre/10 px-4 py-4">
            <div>
              <p className="text-[0.9375rem] font-semibold leading-none tracking-tight text-encre">
                CasaTour
              </p>
              <p className="mt-1 text-[0.625rem] font-medium uppercase tracking-[0.14em] text-encre/35">
                Administration
              </p>
            </div>
            <span className="rounded border border-encre/10 px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.08em] text-encre/40">
              Admin
            </span>
          </div>

          <nav aria-label="Navigation d’administration" className="flex-1 overflow-y-auto p-2.5">
            <p className="px-2 pb-1.5 pt-2 text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-encre/30">
              Pilotage
            </p>
            {navigation.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[0.75rem] transition-colors ${
                  index === 0
                    ? "bg-marine/5 font-semibold text-vert"
                    : "font-medium text-encre/55 hover:bg-sable-100 hover:text-encre"
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
                  <path d={item.icone} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="border-t border-encre/10 p-2.5">
            {espacePro && (
              <Link
                href="/espace/professionnel"
                className="mb-1 flex items-center gap-2.5 rounded-md border border-ocre/25 bg-ocre/5 px-2.5 py-2 text-[0.75rem] font-semibold text-ocre transition-colors hover:bg-ocre/10"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 8h16v11a1 1 0 01-1 1H5a1 1 0 01-1-1zM9 8V5h6v3M4 12h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Mon espace professionnel
              </Link>
            )}
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[0.75rem] font-medium text-encre/55 transition-colors hover:bg-sable-100 hover:text-encre"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 10l8-6 8 6v9a1 1 0 01-1 1h-5v-6H10v6H5a1 1 0 01-1-1v-9z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Retour au site
            </Link>
            <div className="mt-1 flex items-center gap-2 rounded-md bg-sable-100 px-2 py-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marine text-[0.625rem] font-semibold text-sable">
                {initiales || "A"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.6875rem] font-semibold text-encre/80">{nom}</p>
                <p className="truncate text-[0.625rem] text-encre/40">{email}</p>
              </div>
            </div>
            <LogoutButton className="mt-1 w-full cursor-pointer rounded-md px-2.5 py-1.5 text-left text-[0.6875rem] font-medium text-encre/50 transition-colors hover:bg-sable-100 hover:text-encre" />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-encre/10 bg-surface/95 px-4 backdrop-blur sm:px-6">
            <div className="flex min-w-0 items-center gap-2 text-[0.75rem]">
              <span className="truncate font-medium text-encre/40">Administration</span>
              <span className="text-encre/20">/</span>
              <span className="truncate font-semibold text-encre/75">Vue d’ensemble</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden text-[0.6875rem] capitalize text-encre/40 xl:inline">
                {dateJour}
              </span>
              <Link
                href="/"
                className="rounded-md border border-encre/15 px-2.5 py-1.5 text-[0.6875rem] font-semibold text-encre/70 transition-colors hover:bg-sable-100"
              >
                Voir le site
              </Link>
              <div className="flex items-center gap-2 border-l border-encre/10 pl-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-marine text-[0.625rem] font-semibold text-sable lg:hidden">
                  {initiales || "A"}
                </span>
                <LogoutButton
                  className="cursor-pointer text-[0.6875rem] font-semibold text-encre/50 transition-colors hover:text-vert"
                />
              </div>
            </div>
          </header>

          <nav aria-label="Navigation mobile d’administration" className="flex gap-1 overflow-x-auto border-b border-encre/10 bg-surface px-3 py-2 lg:hidden">
            {navigation.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-md px-2.5 py-1.5 text-[0.6875rem] ${
                  index === 0
                    ? "bg-marine/5 font-semibold text-vert"
                    : "font-medium text-encre/55 hover:bg-sable-100"
                }`}
              >
                {item.label}
              </a>
            ))}
            {espacePro && (
              <Link
                href="/espace/professionnel"
                className="shrink-0 rounded-md border border-ocre/25 bg-ocre/5 px-2.5 py-1.5 text-[0.6875rem] font-semibold text-ocre"
              >
                Espace pro
              </Link>
            )}
          </nav>

          <div className="mx-auto max-w-[104rem] space-y-5 p-4 sm:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
