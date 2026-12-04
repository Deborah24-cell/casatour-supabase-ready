"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAssistant } from "@/lib/use-assistant";
import { useLangue } from "@/lib/i18n";

const suggestions = [
  "Que voir à Carabane en deux jours ?",
  "Comment réserver un guide ?",
  "Quelle est la meilleure saison ?",
];

export function AssistantWidget() {
  const pathname = usePathname();
  const { t } = useLangue();
  const [ouvert, setOuvert] = useState(false);
  const [saisie, setSaisie] = useState("");
  const { messages, reflechit, envoyer } = useAssistant(
    t(
      "Bonjour ! Je suis l'assistant KasaConnect. Je peux vous aider à préparer un séjour en Casamance : destinations, guides, hébergements, artisanat, réservation. Que cherchez-vous ?",
    ),
  );
  const listeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const liste = listeRef.current;
    if (!liste) return;
    liste.scrollTop = liste.scrollHeight;
  }, [messages, reflechit, ouvert]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert((v) => !v)}
        className={`fixed right-5 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] flex items-center gap-2 rounded-full lg:bottom-5 bg-cuivre px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cuivre/25 transition hover:bg-cuivre-600 ${
          pathname === "/" ? "z-30" : "z-50"
        }`}
        aria-expanded={ouvert}
        aria-controls="assistant-panel"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 6.5A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v7a2.5 2.5 0 01-2.5 2.5H9l-4.2 3.2a.5.5 0 01-.8-.4V6.5z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="9" cy="10" r="1" fill="currentColor" />
          <circle cx="12.5" cy="10" r="1" fill="currentColor" />
          <circle cx="16" cy="10" r="1" fill="currentColor" />
        </svg>
        {ouvert ? t("Fermer") : t("Assistant")}
      </button>

      {ouvert && (
        <div
          id="assistant-panel"
          className="fixed right-4 z-50 flex bottom-[calc(8.75rem+env(safe-area-inset-bottom))] lg:bottom-20 h-[min(30rem,75vh)] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-encre/10 bg-surface shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-encre/10 bg-marine px-4 py-3.5 text-sable">
            <div>
              <p className="font-display text-base leading-none">{t("Assistant KasaConnect")}</p>
              <p className="mt-1.5 text-[0.6875rem] text-sable/60">{t("Assistant IA")}</p>
            </div>
            <span className="mt-1 inline-block h-2 w-2 rounded-full bg-ocre-400" />
          </div>

          <div
            ref={listeRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((message, index) => (
              <div
                key={index}
                className={
                  message.role === "user"
                    ? "ml-6 whitespace-pre-wrap rounded-2xl rounded-br-sm bg-marine px-3.5 py-2.5 text-[0.8125rem] leading-relaxed text-sable"
                    : "mr-4 whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-surface px-3.5 py-2.5 text-[0.8125rem] leading-relaxed text-encre/85 ring-1 ring-encre/8"
                }
              >
                {message.texte}
              </div>
            ))}
            {reflechit && (
              <div className="mr-4 inline-flex gap-1 rounded-2xl bg-surface px-3.5 py-3 ring-1 ring-encre/8">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-marine/40"
                    style={{ animationDelay: `${i * 120}ms` }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-encre/10 px-3 pt-2.5">
            <div className="flex flex-wrap gap-1.5 pb-2.5">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => envoyer(t(s))}
                  className="rounded-full border border-encre/12 px-2.5 py-1 text-[0.6875rem] text-encre/70 transition hover:border-vert/40 hover:text-vert"
                >
                  {t(s)}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                envoyer(saisie);
                setSaisie("");
              }}
              className="flex items-center gap-2 pb-3"
            >
              <input
                value={saisie}
                onChange={(e) => setSaisie(e.target.value)}
                placeholder={t("Posez votre question…")}
                aria-label={t("Votre question")}
                className="field !rounded-full !py-2.5 !text-[0.8125rem]"
              />
              <button
                type="submit"
                disabled={!saisie.trim() || reflechit}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ocre text-white transition hover:bg-ocre/90 disabled:opacity-40"
                aria-label={t("Envoyer")}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M4 12l16-8-6 16-2.5-6.5L4 12z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
