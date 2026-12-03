"use client";

import { useCallback, useEffect, useState } from "react";

export type Message = { role: "user" | "assistant"; texte: string };

const ERREURS = {
  configuration:
    "L'assistant IA n'est pas encore activé sur cette installation. Ajoutez une clé OPENAI_API_KEY dans le fichier .env.local du projet, puis redémarrez le serveur.",
  cle: "La clé API de l'assistant a été refusée (invalide, révoquée ou sans crédit). Vérifiez la clé OPENAI_API_KEY dans .env.local, puis redémarrez le serveur.",
  limite: "Trop de questions en peu de temps. Patientez quelques minutes avant de réessayer.",
  session:
    "L'assistant est réservé aux membres connectés. Reconnectez-vous depuis la page de connexion, puis revenez poser votre question.",
  defaut: "Je n'arrive pas à joindre l'assistant pour le moment. Réessayez dans un instant.",
};

export function useAssistant(accueil: string) {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", texte: accueil }]);
  const [reflechit, setReflechit] = useState(false);

  // Le message d'accueil suit la langue choisie tant que la conversation n'a pas commencé.
  useEffect(() => {
    setMessages((actuels) =>
      actuels.length === 1 && actuels[0].role === "assistant"
        ? [{ role: "assistant", texte: accueil }]
        : actuels,
    );
  }, [accueil]);

  const envoyer = useCallback(
    async (texte: string) => {
      const contenu = texte.trim();
      if (!contenu || reflechit) return;

      const suite: Message[] = [...messages, { role: "user", texte: contenu }];
      setMessages(suite);
      setReflechit(true);

      try {
        const reponse = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: suite.map((m) => ({ role: m.role, content: m.texte })),
          }),
        });

        if (reponse.status === 503) {
          setMessages((m) => [...m, { role: "assistant", texte: ERREURS.configuration }]);
          return;
        }
        if (reponse.status === 429) {
          setMessages((m) => [...m, { role: "assistant", texte: ERREURS.limite }]);
          return;
        }
        if (reponse.status === 401) {
          setMessages((m) => [...m, { role: "assistant", texte: ERREURS.session }]);
          return;
        }
        if (!reponse.ok) {
          let code = "";
          try {
            code = ((await reponse.json()) as { erreur?: string }).erreur ?? "";
          } catch {
            code = "";
          }
          setMessages((m) => [
            ...m,
            { role: "assistant", texte: code === "cle" ? ERREURS.cle : ERREURS.defaut },
          ]);
          return;
        }

        const donnees = (await reponse.json()) as { texte?: string };
        setMessages((m) => [
          ...m,
          { role: "assistant", texte: donnees.texte?.trim() || ERREURS.defaut },
        ]);
      } catch {
        setMessages((m) => [...m, { role: "assistant", texte: ERREURS.defaut }]);
      } finally {
        setReflechit(false);
      }
    },
    [messages, reflechit],
  );

  return { messages, reflechit, envoyer };
}
