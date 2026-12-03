"use client";

import { useEffect, useState } from "react";

const CLE_SUIVIS = "casatour-suivis";

function lireSuivis(): string[] {
  try {
    const brut = window.localStorage.getItem(CLE_SUIVIS);
    const liste = brut ? (JSON.parse(brut) as unknown) : [];
    return Array.isArray(liste) ? liste.filter((nom): nom is string => typeof nom === "string") : [];
  } catch {
    return [];
  }
}

export function SuivreButton({
  nom,
  variante = "plein",
}: {
  nom: string;
  variante?: "plein" | "contour";
}) {
  const [suivi, setSuivi] = useState(false);

  useEffect(() => {
    setSuivi(lireSuivis().includes(nom));
  }, [nom]);

  function basculer() {
    setSuivi((valeur) => {
      const suivant = !valeur;
      const suivis = lireSuivis().filter((entree) => entree !== nom);
      if (suivant) suivis.push(nom);
      try {
        window.localStorage.setItem(CLE_SUIVIS, JSON.stringify(suivis));
      } catch {
        // Stockage indisponible : le bouton reste utilisable pour la session.
      }
      return suivant;
    });
  }

  return (
    <button
      type="button"
      onClick={basculer}
      aria-pressed={suivi}
      aria-label={suivi ? `Ne plus suivre ${nom}` : `Suivre ${nom}`}
      className={`shrink-0 rounded-md px-2.5 py-1 text-[0.625rem] font-semibold transition ${
        suivi
          ? "border border-encre/12 bg-surface text-encre/50 hover:border-red-200 hover:text-red-600"
          : variante === "plein"
            ? "bg-cuivre text-white hover:bg-cuivre-600"
            : "border border-vert/25 text-vert hover:bg-marine hover:text-sable"
      }`}
    >
      {suivi ? "Suivi" : "Suivre"}
    </button>
  );
}
