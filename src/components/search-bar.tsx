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
      className={`grid gap-2 rounded-2xl bg-[#fffdf8] p-2.5 shadow-xl shadow-vert/10 ring-1 ring-encre/8 ${
        compact ? "sm:grid-cols-[1.6fr_1fr_auto]" : "sm:grid-cols-[1.7fr_1fr_1fr_auto]"
      }`}
      role="search"
    >
      <label className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-sable-100/70">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className="shrink-0 text-vert/60"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M16 16l5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <span className="sr-only">Destination recherchée</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("Une destination, un guide, une envie…")}
          className="w-full bg-transparent text-sm outline-none placeholder:text-encre/40"
        />
      </label>

      <label className="flex items-center gap-2 border-encre/10 px-3 py-2 sm:border-l">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className="shrink-0 text-vert/60"
          aria-hidden="true"
        >
          <path
            d="M4 6h16M7 12h10M10 18h4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
        <span className="sr-only">Catégorie</span>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="w-full bg-transparent text-sm text-encre/75 outline-none"
        >
          <option value="">{t("Toutes")}</option>
          {categories.map((categorie) => (
            <option key={categorie} value={categorie}>
              {t(categorie)}
            </option>
          ))}
        </select>
      </label>

      {!compact && (
        <label className="flex items-center gap-2 border-encre/10 px-3 py-2 sm:border-l">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0 text-vert/60"
            aria-hidden="true"
          >
            <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
            <path d="M8 3v4M16 3v4M3.5 10h17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Période</span>
          <input
            type="text"
            placeholder="Novembre → mai"
            className="w-full bg-transparent text-sm outline-none placeholder:text-encre/40"
          />
        </label>
      )}

      <button type="submit" className="btn btn-ocre sm:px-6">
        {t("Rechercher")}
      </button>
    </form>
  );
}
