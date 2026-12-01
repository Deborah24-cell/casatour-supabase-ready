"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

type Notification = {
  id: string;
  type: string;
  titre: string;
  contenu: string | null;
  lien: string | null;
  lu: boolean;
  created_at: string;
};

function depuis(valeur: string) {
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  const minutes = Math.round((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return "à l’instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const heures = Math.round(minutes / 60);
  if (heures < 24) return `il y a ${heures} h`;
  const jours = Math.round(heures / 24);
  if (jours < 7) return `il y a ${jours} j`;
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(date);
}

export function NotificationsList() {
  const supabase = useMemo(() => createClient(), []);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chargement, setChargement] = useState(true);

  const charger = useCallback(async () => {
    const { data, error } = await supabase
      .from("notifications")
      .select("id, type, titre, contenu, lien, lu, created_at")
      .order("created_at", { ascending: false })
      .limit(20);
    if (!error) setNotifications((data ?? []) as Notification[]);
    setChargement(false);
  }, [supabase]);

  useEffect(() => {
    void charger();
  }, [charger]);

  async function toutMarquerLu() {
    const ids = notifications.filter((n) => !n.lu).map((n) => n.id);
    if (ids.length === 0) return;
    setNotifications((items) => items.map((item) => ({ ...item, lu: true })));
    await supabase.from("notifications").update({ lu: true }).in("id", ids);
  }

  const nonLues = notifications.filter((n) => !n.lu).length;

  if (chargement) {
    return <p className="px-4 py-5 text-[0.75rem] text-encre/45">Chargement…</p>;
  }

  if (notifications.length === 0) {
    return (
      <p className="px-4 py-5 text-[0.75rem] text-encre/50">
        Aucune notification pour le moment. Vous serez prévenu ici dès qu’un professionnel répond à
        une demande.
      </p>
    );
  }

  return (
    <div>
      {nonLues > 0 && (
        <div className="flex items-center justify-between border-b border-encre/10 px-4 py-2.5">
          <p className="text-[0.6875rem] font-semibold text-ocre">
            {nonLues} non lue{nonLues > 1 ? "s" : ""}
          </p>
          <button
            type="button"
            onClick={() => void toutMarquerLu()}
            className="text-[0.6875rem] font-semibold text-encre/45 underline underline-offset-2 hover:text-vert"
          >
            Tout marquer comme lu
          </button>
        </div>
      )}
      <ul className="divide-y divide-encre/8">
        {notifications.map((notification) => {
          const contenu = (
            <>
              <span className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                    notification.lu ? "bg-encre/15" : "bg-ocre"
                  }`}
                />
                <span className="min-w-0">
                  <span
                    className={`block text-[0.8125rem] ${
                      notification.lu ? "font-medium text-encre/65" : "font-semibold text-vert"
                    }`}
                  >
                    {notification.titre}
                  </span>
                  {notification.contenu && (
                    <span className="mt-0.5 block text-[0.75rem] leading-relaxed text-encre/55">
                      {notification.contenu}
                    </span>
                  )}
                  <span className="mt-1 block text-[0.625rem] text-encre/35">
                    {depuis(notification.created_at)}
                  </span>
                </span>
              </span>
            </>
          );

          return (
            <li key={notification.id}>
              {notification.lien ? (
                <Link
                  href={notification.lien}
                  className="block px-4 py-3 transition-colors hover:bg-sable-100"
                  onClick={() => {
                    void supabase.from("notifications").update({ lu: true }).eq("id", notification.id);
                  }}
                >
                  {contenu}
                </Link>
              ) : (
                <div className="px-4 py-3">{contenu}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
