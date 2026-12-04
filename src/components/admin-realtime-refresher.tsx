"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Abonne le tableau de bord administrateur aux changements Supabase Realtime
 * sur les tables notifications, reservation_requests et admin_activity.
 * À chaque changement, la page est rafraîchie pour afficher les stats et
 * activités à jour sans rechargement manuel.
 */
export function AdminRealtimeRefresher() {
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | null = null;

    const planifierRafraichissement = () => {
      if (timer) clearTimeout(timer);
      // Debounce pour éviter les rafraîchissements trop rapprochés
      timer = setTimeout(() => {
        router.refresh();
      }, 300);
    };

    const canal = supabase
      .channel("admin-dashboard")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications" },
        planifierRafraichissement,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservation_requests" },
        planifierRafraichissement,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "admin_activity" },
        planifierRafraichissement,
      )
      .subscribe((statut) => {
        if (statut === "CHANNEL_ERROR") {
          console.warn("[Realtime] Erreur de canal admin-dashboard");
        }
      });

    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(canal);
    };
  }, [router]);

  return null;
}
