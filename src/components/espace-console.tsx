import Link from "next/link";
import type { ReactNode } from "react";

export type EspaceStat = { label: string; valeur: string; note: string; icone: string };

function Icone({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d={d} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function EspaceConsole({
  eyebrow,
  titre,
  description,
  fil,
  sections,
  nom,
  email,
  initiales,
  note,
  actions,
  children,
}: {
  eyebrow: string;
  titre: string;
  description: string;
  fil: string;
  sections: { href: string; label: string }[];
  nom: string;
  email: string;
  initiales: string;
  note: ReactNode;
  actions: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="bg-sable-50/70 pb-6">
      <div className="container-x pt-6 lg:pt-8">
        <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-7">
          <aside className="min-w-0 space-y-3 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-encre/10 bg-surface p-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <p className="px-2 pb-1.5 pt-1 text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-encre/35">
                Mon espace
              </p>
              <nav aria-label="Sections de l’espace" className="flex gap-1 overflow-x-auto lg:flex-col">
                {sections.map((section, index) => (
                  <a
                    key={section.href}
                    href={section.href}
                    className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-2 text-[0.75rem] transition-colors ${
                      index === 0
                        ? "bg-marine/5 font-semibold text-vert"
                        : "font-medium text-encre/55 hover:bg-sable-100 hover:text-encre"
                    }`}
                  >
                    {section.label}
                  </a>
                ))}
                <Link
                  href="/aide"
                  className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-2 text-[0.75rem] font-medium text-encre/55 transition-colors hover:bg-sable-100 hover:text-encre"
                >
                  Aide
                </Link>
              </nav>
            </div>

            <div className="rounded-2xl border border-encre/10 bg-surface p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marine text-[0.6875rem] font-semibold text-sable">
                  {initiales || "C"}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[0.75rem] font-semibold text-vert">{nom}</p>
                  <p className="truncate text-[0.625rem] text-encre/45">{email}</p>
                </div>
              </div>
              <div className="mt-3 rounded-lg bg-sable-100 px-2.5 py-2 text-[0.625rem] leading-relaxed text-encre/55">
                {note}
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            <header className="rounded-2xl bg-marine px-5 py-5 text-sable">
              <nav aria-label="Fil d’Ariane" className="text-[0.625rem] text-sable/45">
                <Link href="/" className="transition-colors hover:text-sable">
                  Accueil
                </Link>
                <span className="px-2 text-sable/25">/</span>
                <span className="text-sable/70">{fil}</span>
              </nav>
              <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="min-w-0">
                  <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-ocre-400">
                    {eyebrow}
                  </p>
                  <h1 className="mt-1.5 font-display text-2xl leading-tight sm:text-3xl">{titre}</h1>
                  <p className="mt-1.5 break-words text-[0.75rem] text-sable/60">{description}</p>
                </div>
                <div className="flex flex-wrap gap-2">{actions}</div>
              </div>
            </header>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EspaceStats({ stats }: { stats: EspaceStat[] }) {
  return (
    <section aria-label="Indicateurs clés" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-lg border border-encre/10 bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-[0.5625rem] font-semibold uppercase leading-snug tracking-[0.1em] text-encre/40">
              {stat.label}
            </p>
            <Icone d={stat.icone} className="shrink-0 text-encre/25" />
          </div>
          <p className="mt-3 break-words text-xl font-semibold leading-none tracking-tight text-vert">
            {stat.valeur}
          </p>
          <p className="mt-1.5 text-[0.625rem] text-encre/40">{stat.note}</p>
        </div>
      ))}
    </section>
  );
}

export function EspacePanel({
  id,
  titre,
  sousTitre,
  aside,
  children,
  className = "",
}: {
  id?: string;
  titre: string;
  sousTitre?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`min-w-0 scroll-mt-24 overflow-hidden rounded-2xl border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-encre/10 px-4 py-3">
        <div>
          <h2 className="text-[0.8125rem] font-semibold text-vert">{titre}</h2>
          {sousTitre && <p className="mt-0.5 text-[0.6875rem] text-encre/45">{sousTitre}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function EspaceBadge({ label, classe = "bg-sable-100 text-encre/50" }: { label: string; classe?: string }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em] ${classe}`}>
      {label}
    </span>
  );
}
