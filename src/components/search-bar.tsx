"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { categories } from "@/lib/data";
import { useLangue } from "@/lib/i18n";

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { t } = useLangue();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        if (cat) params.set("cat", cat);
        router.push(`/destinations${params.size ? `?${params.toString()}` : ""}`);
      }}
      className={`grid gap-2 rounded-2xl border border-encre/10 bg-surface p-2.5 shadow-[0_20px_60px_-32px_rgba(10,44,33,0.55)] ring-1 ring-encre/8 sm:rounded-3xl sm:p-3 ${
        compact ? "sm:grid-cols-[1.5fr_1fr_auto]" : "sm:grid-cols-[1.5fr_1fr_1fr_auto]"
      }`}
      role="search"
    >
      {!compact && (
        <p className="px-2 pt-1 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-vert/70 sm:col-span-4 sm:px-3">
          {t("Votre prochain départ commence ici")}
        </p>
      )}
      <label className="flex min-w-0 items-center gap-3 rounded-xl bg-surface/95 px-3 py-2.5 transition-colors focus-within:bg-surface sm:px-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sauge text-vert">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="M16 16l5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="mb-1 block text-[0.625rem] font-bold uppercase tracking-[0.12em] text-vert/65">
            {t("Destination")}
          </span>
          <input
            name="q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
            placeholder={t("Ex. Carabane, Cap Skirring…")}
            className="w-full min-w-0 bg-transparent text-sm text-encre outline-none placeholder:text-encre/45"
          />
        </span>
      </label>

      <label className="flex min-w-0 items-center gap-3 rounded-xl bg-surface/95 px-3 py-2.5 transition-colors focus-within:bg-surface sm:px-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ocre-100 text-ocre">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 6h16M7 12h10M10 18h4"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="mb-1 block text-[0.625rem] font-bold uppercase tracking-[0.12em] text-vert/65">
            {t("Type de découverte")}
          </span>
          <div className="relative flex min-w-0 items-center">
            <select
              name="cat"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              className="w-full min-w-0 cursor-pointer appearance-none bg-transparent pr-6 text-sm text-encre outline-none"
            >
              <option value="">{t("Toutes les catégories")}</option>
              {categories.map((categorie) => (
                <option key={categorie} value={categorie}>
                  {t(categorie)}
                </option>
              ))}
            </select>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute right-0 text-vert/70"
            >
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </span>
      </label>

      {!compact && (
        <label className="flex min-w-0 items-center gap-3 rounded-xl bg-surface/95 px-3 py-2.5 transition-colors focus-within:bg-surface sm:px-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sauge text-vert">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M8 3v4M16 3v4M3.5 10h17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="mb-1 block text-[0.625rem] font-bold uppercase tracking-[0.12em] text-vert/65">
              Période
            </span>
            <input
              type="text"
              placeholder="Novembre → mai"
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-encre/45"
            />
          </span>
        </label>
      )}

      <button type="submit" className="btn btn-ocre min-h-[3.75rem] rounded-xl px-5 sm:self-stretch sm:rounded-2xl sm:px-7">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 16l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        {t("Rechercher")}
      </button>
    </form>
  );
}
