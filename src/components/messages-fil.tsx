"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

type Message = {
  id: string;
  contenu: string;
  created_at: string;
  lu: boolean;
  de_moi: boolean;
};

function heureLisible(valeur: string) {
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function MessagesFil({
  demandeId,
  commandeId,
  titre,
}: {
  demandeId?: string;
  commandeId?: string;
  titre: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [ouvert, setOuvert] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [texte, setTexte] = useState("");
  const [chargement, setChargement] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");

  const charger = useCallback(async () => {
    setChargement(true);
    const { data, error } = await supabase.rpc("messages_du_fil", {
      p_demande_id: demandeId ?? null,
      p_commande_id: commandeId ?? null,
    });
    setChargement(false);

    if (error) {
      setErreur(
        "La conversation ne peut pas être chargée. Vérifiez que la migration 0003 a été exécutée dans Supabase.",
      );
      setMessages([]);
      return;
    }

    setErreur("");
    setMessages((data ?? []) as Message[]);
  }, [supabase, demandeId, commandeId]);

  useEffect(() => {
    if (ouvert) void charger();
  }, [ouvert, charger]);

  async function envoyer() {
    const contenu = texte.trim();
    if (!contenu || envoi) return;

    setEnvoi(true);
    const { error } = await supabase.rpc("envoyer_message", {
      p_contenu: contenu,
      p_demande_id: demandeId ?? null,
      p_commande_id: commandeId ?? null,
    });
    setEnvoi(false);

    if (error) {
      setErreur("Le message n’a pas pu être envoyé. " + error.message);
      return;
    }

    setTexte("");
    await charger();
  }

  return (
    <div className="mt-1.5">
      <button
        type="button"
        onClick={() => setOuvert((valeur) => !valeur)}
        aria-expanded={ouvert}
        className="inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-ocre underline underline-offset-2 hover:text-vert"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M21 12a8 8 0 01-8 8H5l-2 2V12a8 8 0 018-8h2a8 8 0 018 8z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {ouvert ? "Fermer l’échange" : "Discuter"}
      </button>

      {ouvert && (
        <div className="mt-2 rounded-lg border border-encre/12 bg-sable-50 p-2.5">
          <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.1em] text-encre/40">
            {titre}
          </p>

          {chargement ? (
            <p className="mt-2 text-[0.6875rem] text-encre/45">Chargement de la conversation…</p>
          ) : messages.length === 0 ? (
            <p className="mt-2 text-[0.6875rem] leading-relaxed text-encre/50">
              Aucun message pour le moment. Écrivez le premier message : il est transmis au
              professionnel et notifié dans son espace.
            </p>
          ) : (
            <ul className="mt-2 max-h-56 space-y-1.5 overflow-y-auto pr-1">
              {messages.map((message) => (
                <li
                  key={message.id}
                  className={`max-w-[85%] rounded-lg px-2.5 py-1.5 text-[0.6875rem] leading-relaxed ${
                    message.de_moi ? "ml-auto bg-cuivre text-white" : "bg-surface text-encre/75"
                  }`}
                >
                  <span className="block whitespace-pre-line">{message.contenu}</span>
                  <span
                    className={`mt-0.5 block text-[0.5625rem] ${
                      message.de_moi ? "text-sable/70" : "text-encre/35"
                    }`}
                  >
                    {message.de_moi ? "Vous" : "Professionnel"} · {heureLisible(message.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {erreur && (
            <p role="alert" className="mt-2 rounded bg-red-50 px-2 py-1.5 text-[0.625rem] text-red-700">
              {erreur}
            </p>
          )}

          <div className="mt-2 flex items-end gap-1.5">
            <textarea
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              rows={2}
              maxLength={2000}
              placeholder="Votre message…"
              className="field resize-none !py-1.5 !text-[0.6875rem]"
            />
            <button
              type="button"
              disabled={envoi || !texte.trim()}
              onClick={() => void envoyer()}
              className="rounded-full bg-cuivre px-3 py-1.5 text-[0.625rem] font-semibold text-white hover:bg-cuivre-600 disabled:opacity-50"
            >
              {envoi ? "Envoi…" : "Envoyer"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
