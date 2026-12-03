"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * État de connexion partagé par les éléments de navigation.
 * Se met à jour à la connexion et à la déconnexion, sans rechargement.
 */
export function useEstConnecte() {
  const [connecte, setConnecte] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    let monte = true;

    supabase.auth.getUser().then(({ data }) => {
      if (monte) setConnecte(Boolean(data.user));
    });

    const { data: abonnement } = supabase.auth.onAuthStateChange((_evenement, session) => {
      setConnecte(Boolean(session?.user));
    });

    return () => {
      monte = false;
      abonnement.subscription.unsubscribe();
    };
  }, []);

  return connecte;
}
