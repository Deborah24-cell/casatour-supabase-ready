"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { categoriesNotification, depuis, type CategorieNotification } from "@/lib/messagerie";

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

type Preference = {
  categorie: string;
  in_app_enabled: boolean;
  email_enabled: boolean;
  push_enabled: boolean;
};

const filtres = [
  { cle: "toutes", label: "Toutes" },
  { cle: "non_lues", label: "Non lues" },
  { cle: "lues", label: "Lues" },
] as const;

export function NotificationsCenter() {
  const supabase = useMemo(() => createClient(), []);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<Record<string, Preference>>({});
  const [filtre, setFiltre] = useState<(typeof filtres)[number]["cle"]>("toutes");
  const [categorie, setCategorie] = useState<"toutes" | CategorieNotification>("toutes");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [onglet, setOnglet] = useState<"notifications" | "preferences">("notifications");
  const [userId, setUserId] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setChargement(true);
    const { data: session } = await supabase.auth.getUser();
    const id = session.user?.id ?? null;
    setUserId(id);
    if (!id) {
      setChargement(false);
      return;
    }

    const [{ data, error }, { data: prefs }] = await Promise.all([
      supabase
        .from("notifications")
        .select("id, type, titre, contenu, lien, target_url, categorie, lu, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("notification_preferences")
        .select("categorie, in_app_enabled, email_enabled, push_enabled")
        .eq("user_id", id),
    ]);

      if (error) setErreur(`Les notifications n’ont pas pu être chargées. ${error.message}`);
      else setErreur("");
    setNotifications((data ?? []) as Notification[]);
    const map: Record<string, Preference> = {};
    for (const pref of (prefs ?? []) as Preference[]) map[pref.categorie] = pref;
    setPreferences(map);
    setChargement(false);
  }, [supabase]);

  useEffect(() => {
    void charger();
  }, [charger]);

  useEffect(() => {
    if (!userId) return;
    const canal = supabase
      .channel(`centre-notifications-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        () => void charger(),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [userId, supabase, charger]);

  async function marquerLu(notification: Notification, lu = true) {
    setNotifications((items) =>
      items.map((item) => (item.id === notification.id ? { ...item, lu } : item)),
    );
    const { error } = await supabase
      .from("notifications")
      .update({ lu, read_at: lu ? new Date().toISOString() : null })
      .eq("id", notification.id);
    if (error) {
      setErreur(`Le statut de lecture n’a pas pu être enregistré. ${error.message}`);
      void charger();
    }
  }

  async function toutMarquerLu() {
    if (!userId) return;
    setNotifications((items) => items.map((item) => ({ ...item, lu: true })));
    const { error } = await supabase
      .from("notifications")
      .update({ lu: true, read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("lu", false);
    if (error) {
      setErreur(`Les notifications n’ont pas pu être marquées comme lues. ${error.message}`);
      void charger();
    }
  }

  async function supprimer(notification: Notification) {
    setNotifications((items) => items.filter((item) => item.id !== notification.id));
    const { error } = await supabase.from("notifications").delete().eq("id", notification.id);
    if (error) {
      setErreur(`La notification n’a pas pu être supprimée. ${error.message}`);
      void charger();
    }
  }

  async function basculerPreference(
    cle: CategorieNotification,
    canal: "in_app_enabled" | "email_enabled" | "push_enabled",
  ) {
    if (!userId) return;
    const actuelle = preferences[cle] ?? {
      categorie: cle,
      in_app_enabled: true,
      email_enabled: false,
      push_enabled: false,
    };
    const miseAJour = { ...actuelle, [canal]: !actuelle[canal] };
    setPreferences((map) => ({ ...map, [cle]: miseAJour }));
    const { error } = await supabase.from("notification_preferences").upsert(
      {
        user_id: userId,
        categorie: cle,
        in_app_enabled: miseAJour.in_app_enabled,
        email_enabled: miseAJour.email_enabled,
        push_enabled: miseAJour.push_enabled,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,categorie" },
    );
    if (error) {
      setErreur("Les préférences n’ont pas pu être enregistrées.");
      void charger();
    }
  }

  const visibles = notifications.filter((notification) => {
    if (filtre === "non_lues" && notification.lu) return false;
    if (filtre === "lues" && !notification.lu) return false;
    if (categorie !== "toutes" && notification.categorie !== categorie) return false;
    return true;
  });

  const nonLues = notifications.filter((notification) => !notification.lu).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-full border border-encre/12 bg-surface p-1">
          {(
            [
              { cle: "notifications", label: "Mes notifications" },
              { cle: "preferences", label: "Préférences" },
            ] as const
          ).map((item) => (
            <button
              key={item.cle}
              type="button"
              onClick={() => setOnglet(item.cle)}
              className={`rounded-full px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                onglet === item.cle ? "bg-marine text-sable" : "text-encre/55 hover:text-vert"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        {onglet === "notifications" && nonLues > 0 && (
          <button
            type="button"
            onClick={() => void toutMarquerLu()}
            className="text-[0.75rem] font-semibold text-ocre underline underline-offset-2 hover:text-vert"
          >
            Tout marquer comme lu ({nonLues})
          </button>
        )}
      </div>

      {erreur && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[0.75rem] text-red-700">
          {erreur}
        </p>
      )}

      {onglet === "notifications" ? (
        <section className="overflow-hidden rounded-2xl border border-encre/10 bg-surface">
          <div className="flex flex-wrap items-center gap-2 border-b border-encre/10 px-4 py-3">
            <div className="flex gap-1.5">
              {filtres.map((item) => (
                <button
                  key={item.cle}
                  type="button"
                  onClick={() => setFiltre(item.cle)}
                  className={`rounded-full px-3 py-1 text-[0.6875rem] font-semibold transition ${
                    filtre === item.cle
                      ? "bg-marine text-sable"
                      : "border border-encre/12 text-encre/55 hover:text-vert"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <label className="ml-auto flex items-center gap-2 text-[0.625rem] text-encre/45">
              Catégorie
              <select
                value={categorie}
                onChange={(event) => setCategorie(event.target.value as typeof categorie)}
                className="field !w-auto !py-1.5 !text-[0.6875rem]"
              >
                <option value="toutes">Toutes</option>
                {categoriesNotification.map((item) => (
                  <option key={item.cle} value={item.cle}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {chargement ? (
            <p className="px-4 py-8 text-center text-[0.75rem] text-encre/45">Chargement…</p>
          ) : visibles.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-[0.8125rem] font-semibold text-vert">Aucune notification ici.</p>
              <p className="mx-auto mt-1 max-w-sm text-[0.6875rem] leading-relaxed text-encre/45">
                Les réponses à vos demandes, vos messages privés et les décisions administratives
                sont regroupés dans cette page.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-encre/8">
              {visibles.map((notification) => {
                const cible = notification.target_url || notification.lien;
                return (
                  <li key={notification.id} className={`px-4 py-3 ${notification.lu ? "" : "bg-ocre-100/25"}`}>
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          notification.lu ? "bg-encre/15" : "bg-ocre"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p
                            className={`text-[0.8125rem] ${
                              notification.lu ? "font-medium text-encre/65" : "font-semibold text-vert"
                            }`}
                          >
                            {notification.titre}
                          </p>
                          <span className="rounded bg-sable-100 px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-wider text-encre/45">
                            {categoriesNotification.find((c) => c.cle === notification.categorie)?.label ??
                              notification.categorie ??
                              "Plateforme"}
                          </span>
                          <span className="text-[0.5625rem] text-encre/35">
                            {depuis(notification.created_at)}
                          </span>
                        </div>
                        {notification.contenu && (
                          <p className="mt-1 text-[0.75rem] leading-relaxed text-encre/55">
                            {notification.contenu}
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          {cible && (
                            <Link
                              href={cible}
                              onClick={() => void marquerLu(notification)}
                              className="text-[0.625rem] font-semibold text-ocre hover:text-vert"
                            >
                              Ouvrir →
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => void marquerLu(notification, !notification.lu)}
                            className="text-[0.625rem] text-encre/45 underline underline-offset-2 hover:text-vert"
                          >
                            {notification.lu ? "Marquer non lue" : "Marquer comme lue"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void supprimer(notification)}
                            className="text-[0.625rem] text-encre/45 underline underline-offset-2 hover:text-red-700"
                          >
                            Supprimer
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-encre/10 bg-surface">
          <div className="border-b border-encre/10 px-4 py-3">
            <h2 className="text-[0.8125rem] font-semibold text-vert">Préférences de notification</h2>
            <p className="mt-0.5 text-[0.6875rem] text-encre/45">
              Choisissez les catégories reçues dans l’application et par e-mail. Les alertes de
              sécurité et d’administration restent toujours actives.
            </p>
          </div>
          <ul className="divide-y divide-encre/8">
            {categoriesNotification.map((item) => {
              const pref = preferences[item.cle];
              const inApp = pref?.in_app_enabled ?? true;
              const email = pref?.email_enabled ?? false;
              const push = pref?.push_enabled ?? false;
              const verrouillee = item.cle === "administration" || item.cle === "securite";
              return (
                <li key={item.cle} className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-encre/40">
                      <path d={item.icone} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.75rem] font-semibold text-vert">{item.label}</p>
                      <p className="text-[0.625rem] text-encre/45">{item.description}</p>
                    </div>
                    <div className="flex gap-1.5">
                      {(
                        [
                          { cle: "in_app_enabled", label: "Application", actif: inApp },
                          { cle: "email_enabled", label: "E-mail", actif: email },
                          { cle: "push_enabled", label: "Push", actif: push },
                        ] as const
                      ).map((canal) => (
                        <button
                          key={canal.cle}
                          type="button"
                          onClick={() => void basculerPreference(item.cle, canal.cle)}
                          disabled={verrouillee}
                          aria-pressed={canal.actif}
                          className={`rounded-full border px-2.5 py-1 text-[0.5625rem] font-semibold transition ${
                            canal.actif
                              ? "border-vert/30 bg-marine text-sable"
                              : "border-encre/12 text-encre/40 hover:text-vert"
                          } ${verrouillee ? "cursor-not-allowed opacity-60" : ""}`}
                        >
                          {canal.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-encre/10 bg-sable-50 px-4 py-3 text-[0.625rem] leading-relaxed text-encre/45">
            Les notifications par e-mail et push nécessitent la configuration d’un service d’envoi
            et l’autorisation du navigateur. Les choix enregistrés ici s’appliquent dès que ces
            canaux sont activés ; l’application affiche déjà les notifications dans la cloche.
          </p>
        </section>
      )}
    </div>
  );
}
