"use client";

import { useEffect, useRef, useState } from "react";
import { langues, useLangue, type Langue } from "@/lib/i18n";

export function LangueSelect({ sombre = false, versLeHaut = false }: { sombre?: boolean; versLeHaut?: boolean }) {
  const { langue, changerLangue, t } = useLangue();
  const [ouvert, setOuvert] = useState(false);
  const conteneur = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const courante = langues.find((l) => l.code === langue) ?? langues[0];

  useEffect(() => {
    if (!ouvert) return;

    function clicExterieur(evenement: MouseEvent) {
      if (conteneur.current && !conteneur.current.contains(evenement.target as Node)) {
        setOuvert(false);
      }
    }

    function toucheEchap(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") {
        setOuvert(false);
        bouton.current?.focus();
      }
    }

    document.addEventListener("mousedown", clicExterieur);
    document.addEventListener("keydown", toucheEchap);
    return () => {
      document.removeEventListener("mousedown", clicExterieur);
      document.removeEventListener("keydown", toucheEchap);
    };
  }, [ouvert]);

  function choisir(code: Langue) {
    setOuvert(false);
    changerLangue(code);
  }

  return (
    <div
      ref={conteneur}
      translate="no"
      data-no-translate
      className="relative shrink-0"
      onKeyDown={(evenement) => {
        if (evenement.key === "ArrowDown" || evenement.key === "ArrowUp") {
          evenement.preventDefault();
          setOuvert(true);
        }
      }}
    >
      <button
        ref={bouton}
        type="button"
        onClick={() => setOuvert((valeur) => !valeur)}
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        aria-label={t("Changer de langue")}
        className={`inline-flex h-10 items-center gap-1.5 rounded-full border pl-3 pr-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 ${
          sombre
            ? "border-sable/20 text-sable/75 hover:border-sable/40 hover:text-sable focus-visible:border-sable/50 focus-visible:ring-sable/20"
            : "border-encre/15 text-encre/70 hover:border-vert/40 hover:text-vert focus-visible:border-vert/50 focus-visible:ring-vert/15"
        }`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
        <span className="text-[0.6875rem] font-bold uppercase tracking-[0.12em]">
          {courante.court}
        </span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`shrink-0 opacity-60 transition-transform ${ouvert ? "rotate-180" : ""}`}
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {ouvert && (
        <ul
          role="listbox"
          aria-label={t("Changer de langue")}
          className={`absolute right-0 z-50 w-48 rounded-2xl border border-encre/10 bg-surface p-1.5 shadow-[0_20px_45px_-24px_rgba(14,58,44,0.55)] ${
            versLeHaut ? "bottom-[calc(100%+0.5rem)]" : "top-[calc(100%+0.5rem)]"
          }`}
        >
          {langues.map((l) => {
            const actif = l.code === langue;
            return (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={actif}
                  onClick={() => choisir(l.code)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    actif
                      ? "bg-cuivre text-white"
                      : "text-encre/70 hover:bg-surface hover:text-vert"
                  }`}
                >
                  <span className="text-[0.75rem] font-semibold">{l.nom}</span>
                  <span
                    className={`text-[0.625rem] font-bold uppercase tracking-[0.12em] ${
                      actif ? "text-sable/60" : "text-encre/35"
                    }`}
                  >
                    {l.court}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
