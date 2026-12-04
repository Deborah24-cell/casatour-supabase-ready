"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export function LogoutButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  async function deconnecter() {
    setErreur("");
    setEnCours(true);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) {
        // La session Supabase est encore active : on n'affiche pas un état déconnecté.
        setErreur("Déconnexion impossible pour le moment. Réessayez.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setErreur("Déconnexion impossible : vérifiez votre connexion Internet.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={deconnecter}
        disabled={enCours}
        aria-busy={enCours}
        className={`${className} disabled:cursor-wait disabled:opacity-60`}
      >
        {enCours ? "Déconnexion…" : "Déconnexion"}
      </button>
      {erreur && (
        <span
          role="alert"
          className="fixed bottom-20 left-1/2 z-50 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 rounded-xl bg-rose-700 px-4 py-2.5 text-center text-[0.75rem] font-semibold text-white shadow-lg"
        >
          {erreur}
        </span>
      )}
    </>
  );
}
