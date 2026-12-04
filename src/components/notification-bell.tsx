"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useEstConnecte } from "@/lib/use-session";
import { depuis } from "@/lib/messagerie";

type Notification = {
  id: string;
  type: string;
  titre: string;
  contenu: string | null;
  lien: string | null;
  target_url: string | null;
  categorie: string | null;
  lu: boolean;
  created_at: string;
};

function pastille(categorie: string | null) {
  switch (categorie) {
    case "messages":
      return "bg-lagune";
    case "reservations":
      return "bg-cuivre";
    case "commandes":
      return "bg-ocre";
    case "culture":
      return "bg-emerald-600";
    case "administration":
      return "bg-marine";
    default:
      return "bg-encre/30";
  }
}

export function NotificationBell() {
  const connecte = useEstConnecte();
  const supabase = useMemo(() => createClient(), []);
  const [ouvert, setOuvert] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [nonLues, setNonLues] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const panneau = useRef<HTMLDivElement | null>(null);

  const charger = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const { data: session } = await supabase.auth.getUser();
    const id = session.user?.id ?? null;
    setUserId(id);
    if (!id) {
      setNotifications([]);
      setNonLues(0);
      return;
    }

    const [{ data, count }, { count: totalNonLues }] = await Promise.all([
      supabase
        .from("notifications")
        .select("id, type, titre, contenu, lien, target_url, categorie, lu, created_at", {
          count: "exact",
        })
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("lu", false),
    ]);

    setNotifications((data ?? []) as Notification[]);
    setNonLues(totalNonLues ?? count ?? 0);
  }, [supabase]);

  useEffect(() => {
    if (connecte) void charger();
    else {
      setNotifications([]);
      setNonLues(0);
    }
  }, [connecte, charger]);

  useEffect(() => {
    if (!connecte || !userId || !isSupabaseConfigured()) return;
    const canal = supabase
      .channel(`notifications-${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        (payload) => {
          const nouvelle = payload.new as Notification;
          setNotifications((items) => [nouvelle, ...items].slice(0, 8));
          if (!nouvelle.lu) setNonLues((n) => n + 1);
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        () => void charger(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(canal);
    };
  }, [connecte, userId, supabase, charger]);

  useEffect(() => {
    function fermer(event: MouseEvent) {
      if (panneau.current && !panneau.current.contains(event.target as Node)) setOuvert(false);
    }
    if (ouvert) document.addEventListener("mousedown", fermer);
    return () => document.removeEventListener("mousedown", fermer);
  }, [ouvert]);

  async function marquerToutLu() {
    if (!userId) return;
    setNonLues(0);
    setNotifications((items) => items.map((item) => ({ ...item, lu: true })));
    await supabase
      .from("notifications")
      .update({ lu: true, read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("lu", false);
  }

  async function ouvrirNotification(notification: Notification) {
    if (notification.lu) return;
    setNotifications((items) =>
      items.map((item) => (item.id === notification.id ? { ...item, lu: true } : item)),
    );
    setNonLues((n) => Math.max(0, n - 1));
    await supabase
      .from("notifications")
      .update({ lu: true, read_at: new Date().toISOString() })
      .eq("id", notification.id);
  }

  if (!connecte) return null;

  return (
    <div className="relative" ref={panneau}>
      <button
        type="button"
        onClick={() => setOuvert((valeur) => !valeur)}
        aria-label={nonLues > 0 ? `Notifications, ${nonLues} non lue${nonLues > 1 ? "s" : ""}` : "Notifications"}
        aria-expanded={ouvert}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-sable/25 text-sable transition-colors hover:bg-ivoire/10 hover:text-white"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {nonLues > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-cuivre px-1 text-[0.5rem] font-bold leading-none text-white ring-2 ring-marine">
            {nonLues > 9 ? "9+" : nonLues}
          </span>
        )}
      </button>

      {ouvert && (
        <div className="absolute right-0 top-11 z-50 w-[21rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-encre/12 bg-surface text-encre shadow-2xl shadow-marine/25">
          <div className="flex items-center justify-between border-b border-encre/10 px-4 py-3">
            <p className="text-[0.8125rem] font-semibold text-vert">Notifications</p>
            {nonLues > 0 && (
              <button
                type="button"
                onClick={() => void marquerToutLu()}
                className="text-[0.625rem] font-semibold text-ocre underline underline-offset-2 hover:text-vert"
              >
                Tout marquer comme lu
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="px-4 py-6 text-center text-[0.75rem] leading-relaxed text-encre/50">
              Aucune notification pour le moment. Vos messages, réservations et validations
              apparaîtront ici.
            </p>
          ) : (
            <ul className="max-h-80 divide-y divide-encre/8 overflow-y-auto">
              {notifications.map((notification) => {
                const cible = notification.target_url || notification.lien || "/notifications";
                return (
                  <li key={notification.id}>
                    <Link
                      href={cible}
                      onClick={() => void ouvrirNotification(notification)}
                      className="flex gap-2.5 px-4 py-3 transition-colors hover:bg-sable-100"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          notification.lu ? "bg-encre/15" : pastille(notification.categorie)
                        }`}
                      />
                      <span className="min-w-0">
                        <span
                          className={`block text-[0.75rem] leading-snug ${
                            notification.lu ? "font-medium text-encre/65" : "font-semibold text-vert"
                          }`}
                        >
                          {notification.titre}
                        </span>
                        {notification.contenu && (
                          <span className="mt-0.5 line-clamp-2 block text-[0.6875rem] leading-relaxed text-encre/50">
                            {notification.contenu}
                          </span>
                        )}
                        <span className="mt-0.5 block text-[0.5625rem] text-encre/35">
                          {depuis(notification.created_at)}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          <Link
            href="/notifications"
            onClick={() => setOuvert(false)}
            className="block border-t border-encre/10 px-4 py-2.5 text-center text-[0.6875rem] font-semibold text-ocre hover:bg-sable-100"
          >
            Voir toutes mes notifications
          </Link>
        </div>
      )}
    </div>
  );
}
