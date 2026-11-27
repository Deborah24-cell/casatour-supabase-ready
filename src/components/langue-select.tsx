"use client";

import { langues, useLangue, type Langue } from "@/lib/i18n";

export function LangueSelect({ sombre = false }: { sombre?: boolean }) {
  const { langue, changerLangue, t } = useLangue();

  return (
    <label
      translate="no"
      data-no-translate
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[0.6875rem] font-semibold ${
        sombre
          ? "border-sable/25 text-sable/80"
          : "border-encre/15 text-encre/70 transition-colors hover:border-vert/40"
      }`}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
      <span className="sr-only">{t("Changer de langue")}</span>
      <select
        value={langue}
        onChange={(e) => changerLangue(e.target.value as Langue)}
        aria-label={t("Changer de langue")}
        className={`cursor-pointer bg-transparent pr-4 text-[0.6875rem] font-semibold outline-none ${
          sombre ? "text-sable" : "text-encre/80"
        }`}
      >
        {langues.map((l) => (
          <option key={l.code} value={l.code} className="text-encre">
            {l.court} · {l.nom}
          </option>
        ))}
      </select>
    </label>
  );
}
