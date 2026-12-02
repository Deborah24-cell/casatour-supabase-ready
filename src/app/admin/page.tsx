import type { Metadata } from "next";
import Link from "next/link";
import { signalements } from "@/lib/content";
import { fcfa } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { AdminApplications } from "@/components/admin-applications";
import { AdminReservations } from "@/components/admin-reservations";

export const metadata: Metadata = {
  title: "Administration",
  description:
    "Console d'administration CasaTour : réservations, candidatures professionnelles, modération et commissions.",
};

const gravites = {
  Élevée: "bg-red-50 text-red-700",
  Moyenne: "bg-ocre-100 text-ocre",
  Faible: "bg-sable-100 text-encre/50",
};

const navigation = [
  { href: "#vue", label: "Vue d'ensemble", icone: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { href: "#reservations", label: "Réservations", icone: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" },
  { href: "#candidatures", label: "Candidatures", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM17 4.5a3.5 3.5 0 010 7" },
  { href: "#moderation", label: "Modération", icone: "M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" },
  { href: "#commissions", label: "Commissions", icone: "M6 6h.01M18 18h.01M19 5L5 19" },
  { href: "#journal", label: "Journal", icone: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
];

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/admin");
  const { data: profile } = await supabase
    .from("profiles")
    .select("prenom, nom, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "administrateur") {
    return (
      <section className="mx-auto max-w-3xl px-6 py-20">
        <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-encre/40">
          Administration
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-encre">Accès refusé</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-encre/60">
          Ce compte est bien connecté, mais il ne dispose pas des droits d’administration. Le
          contrôle est effectué côté serveur : masquer le lien ne suffit pas à ouvrir cet espace.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/" className="btn btn-primary">Retour à l’accueil</Link>
          <Link href="/tableau-de-bord" className="btn btn-ghost">Mon espace</Link>
        </div>
      </section>
    );
  }

  const debutJour = new Date();
  debutJour.setHours(0, 0, 0, 0);
  const [
    candidaturesEnAttente,
    reservationsTotal,
    reservationsJour,
    reservationsEnAttente,
    reservationsFinance,
    commandesFinance,
    commissionsDonnees,
    journalDonnees,
  ] =
    await Promise.all([
      supabase
        .from("professional_applications")
        .select("*", { count: "exact", head: true })
        .eq("statut", "en_attente"),
      supabase.from("reservation_requests").select("*", { count: "exact", head: true }),
      supabase
        .from("reservation_requests")
        .select("*", { count: "exact", head: true })
        .gte("created_at", debutJour.toISOString()),
      supabase
        .from("reservation_requests")
        .select("*", { count: "exact", head: true })
        .eq("statut", "en_attente"),
      supabase
        .from("reservation_requests")
        .select("prix_unitaire, personnes, statut")
        .in("statut", ["acceptee", "payee"]),
      supabase
        .from("product_orders")
        .select("prix_unitaire, quantite, statut")
        .in("statut", ["confirmee", "livree"]),
      supabase
        .from("commission_settings")
        .select("id, categorie, taux, actif, updated_at")
        .order("categorie"),
      supabase
        .from("admin_activity")
        .select("id, action, detail, actor_id, created_at")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

  const valeurReservations = (reservationsFinance.data ?? []).reduce(
    (total, ligne) => total + Number(ligne.prix_unitaire ?? 0) * Number(ligne.personnes ?? 0),
    0,
  );
  const valeurCommandes = (commandesFinance.data ?? []).reduce(
    (total, ligne) => total + Number(ligne.prix_unitaire ?? 0) * Number(ligne.quantite ?? 0),
    0,
  );
  const commissions = commissionsDonnees.data ?? [];
  const journal = journalDonnees.data ?? [];

  const stats = [
    {
      label: "Candidatures à examiner",
      valeur: candidaturesEnAttente.count ?? "—",
      note: "Statut en attente",
      icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7z",
    },
    {
      label: "Réservations",
      valeur: reservationsTotal.count ?? "—",
      note: "Toutes périodes",
      icone: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z",
    },
    {
      label: "Réservations du jour",
      valeur: reservationsJour.count ?? "—",
      note: "Depuis minuit",
      icone: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      label: "Demandes en attente",
      valeur: reservationsEnAttente.count ?? "—",
      note: "À traiter",
      icone: "M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z",
    },
    {
      label: "Valeur confirmée",
      valeur: fcfa(valeurReservations + valeurCommandes),
      note: "Réservations et commandes",
      icone: "M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H7",
    },
  ];

  const nomAdmin =
    [profile?.prenom, profile?.nom].filter(Boolean).join(" ") || user.email || "Administrateur";
  const initiales = nomAdmin
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0]?.toUpperCase())
    .join("");
  const dateJour = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-screen bg-sable text-encre">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-encre/10 bg-surface lg:flex">
          <div className="flex items-center justify-between border-b border-encre/10 px-4 py-4">
            <div>
              <p className="text-[0.9375rem] font-semibold leading-none tracking-tight text-encre">
                CasaTour
              </p>
              <p className="mt-1 text-[0.625rem] font-medium uppercase tracking-[0.14em] text-encre/35">
                Administration
              </p>
            </div>
            <span className="rounded border border-encre/10 px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.08em] text-encre/40">
              Admin
            </span>
          </div>

          <nav aria-label="Navigation d’administration" className="flex-1 overflow-y-auto p-2.5">
            <p className="px-2 pb-1.5 pt-2 text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-encre/30">
              Pilotage
            </p>
            {navigation.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[0.75rem] transition-colors ${
                  index === 0
                    ? "bg-vert/5 font-semibold text-vert"
                    : "font-medium text-encre/55 hover:bg-sable-100 hover:text-encre"
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
                  <path d={item.icone} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="border-t border-encre/10 p-2.5">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[0.75rem] font-medium text-encre/55 transition-colors hover:bg-sable-100 hover:text-encre"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 10l8-6 8 6v9a1 1 0 01-1 1h-5v-6H10v6H5a1 1 0 01-1-1v-9z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Retour au site
            </Link>
            <div className="mt-1 flex items-center gap-2 rounded-md bg-sable-100 px-2 py-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-vert text-[0.625rem] font-semibold text-sable">
                {initiales || "A"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.6875rem] font-semibold text-encre/80">{nomAdmin}</p>
                <p className="truncate text-[0.625rem] text-encre/40">{user.email}</p>
              </div>
            </div>
            <LogoutButton className="mt-1 w-full cursor-pointer rounded-md px-2.5 py-1.5 text-left text-[0.6875rem] font-medium text-encre/50 transition-colors hover:bg-sable-100 hover:text-encre" />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-encre/10 bg-surface/95 px-4 backdrop-blur sm:px-6">
            <div className="flex min-w-0 items-center gap-2 text-[0.75rem]">
              <span className="truncate font-medium text-encre/40">Administration</span>
              <span className="text-encre/20">/</span>
              <span className="truncate font-semibold text-encre/75">Vue d’ensemble</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden text-[0.6875rem] capitalize text-encre/40 xl:inline">
                {dateJour}
              </span>
              <Link
                href="/"
                className="rounded-md border border-encre/15 px-2.5 py-1.5 text-[0.6875rem] font-semibold text-encre/70 transition-colors hover:bg-sable-100"
              >
                Voir le site
              </Link>
              <div className="flex items-center gap-2 border-l border-encre/10 pl-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-vert text-[0.625rem] font-semibold text-sable lg:hidden">
                  {initiales || "A"}
                </span>
                <LogoutButton
                  className="cursor-pointer text-[0.6875rem] font-semibold text-encre/50 transition-colors hover:text-vert"
                />
              </div>
            </div>
          </header>

          <nav aria-label="Navigation mobile d’administration" className="flex gap-1 overflow-x-auto border-b border-encre/10 bg-surface px-3 py-2 lg:hidden">
            {navigation.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-md px-2.5 py-1.5 text-[0.6875rem] ${
                  index === 0
                    ? "bg-vert/5 font-semibold text-vert"
                    : "font-medium text-encre/55 hover:bg-sable-100"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mx-auto max-w-[104rem] space-y-5 p-4 sm:p-6">
            <div className="flex flex-col gap-3 border-b border-encre/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-xl font-semibold leading-tight tracking-tight text-encre sm:text-2xl">
                  Vue d’ensemble
                </h1>
                <p className="mt-1 text-[0.8125rem] text-encre/50">
                  Réservations, candidatures et pilotage de la plateforme.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded border border-encre/10 bg-surface px-2.5 py-1.5 text-[0.6875rem] font-medium text-encre/55">
                  <span className="h-1.5 w-1.5 rounded-full bg-vert-400" aria-hidden="true" />
                  Accès administrateur
                </span>
              </div>
            </div>

            <section id="vue" aria-label="Indicateurs clés" className="grid grid-cols-2 gap-3 scroll-mt-24 xl:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-lg border border-encre/10 bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[0.625rem] font-semibold uppercase leading-snug tracking-[0.1em] text-encre/40">
                      {stat.label}
                    </p>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-encre/25">
                      <path d={stat.icone} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <p className="mt-3 text-2xl font-semibold leading-none tracking-tight text-encre">{stat.valeur}</p>
                  <p className="mt-1.5 text-[0.625rem] text-encre/40">{stat.note}</p>
                </div>
              ))}
            </section>

            <section id="reservations" className="scroll-mt-24 rounded-lg border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-encre/10 px-4 py-3">
                <div>
                  <h2 className="text-[0.8125rem] font-semibold text-encre">Réservations enregistrées</h2>
                  <p className="mt-0.5 text-[0.6875rem] text-encre/45">
                    Demandes envoyées par les voyageurs depuis le formulaire CasaTour.
                  </p>
                </div>
                <span className="rounded border border-encre/10 bg-sable-100 px-2 py-1 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-encre/45">
                  Supabase
                </span>
              </div>
              <div className="p-2">
                <AdminReservations />
              </div>
            </section>

            <section id="candidatures" className="scroll-mt-24 rounded-lg border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-encre/10 px-4 py-3">
                <div>
                  <h2 className="text-[0.8125rem] font-semibold text-encre">Candidatures professionnelles</h2>
                  <p className="mt-0.5 text-[0.6875rem] text-encre/45">
                    Accepter un dossier fait passer un voyageur en professionnel.
                  </p>
                </div>
                <span className="rounded border border-encre/10 bg-sable-100 px-2 py-1 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-encre/45">
                  Supabase
                </span>
              </div>
              <div className="p-2">
                <AdminApplications />
              </div>
            </section>

            <div className="grid gap-4 2xl:grid-cols-2 2xl:items-start">
              <section id="moderation" className="min-w-0 scroll-mt-24 rounded-lg border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <div className="flex items-center justify-between gap-2 border-b border-encre/10 px-4 py-3">
                  <h2 className="text-[0.8125rem] font-semibold text-encre">Modération</h2>
                  <span className="rounded bg-sable-100 px-2 py-0.5 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-encre/40">
                    Démonstration
                  </span>
                </div>
                <ul className="divide-y divide-encre/8 px-4">
                  {signalements.map((signalement) => (
                    <li key={signalement.id} className="py-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[0.75rem] font-medium leading-snug text-encre/80">
                          {signalement.cible}
                        </p>
                        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em] ${gravites[signalement.gravite]}`}>
                          {signalement.gravite}
                        </span>
                      </div>
                      <p className="mt-1 text-[0.6875rem] leading-relaxed text-encre/50">
                        {signalement.motif}
                      </p>
                      <p className="mt-1.5 flex items-center justify-between text-[0.5625rem] text-encre/35">
                        <span>{signalement.id} · {signalement.date}</span>
                        <span className="font-medium text-encre/45">{signalement.etat}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              <section id="journal" className="min-w-0 scroll-mt-24 rounded-lg border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <div className="flex items-center justify-between gap-2 border-b border-encre/10 px-4 py-3">
                  <h2 className="text-[0.8125rem] font-semibold text-encre">Journal d’activité</h2>
                  <span className="rounded bg-sable-100 px-2 py-0.5 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-encre/40">
                    Supabase
                  </span>
                </div>
                <ul className="divide-y divide-encre/8 px-4">
                  {journal.length === 0 ? (
                    <li className="py-4 text-[0.6875rem] text-encre/45">Aucune action administrateur enregistrée pour le moment.</li>
                  ) : journal.map((entree) => (
                    <li key={entree.id} className="flex items-start gap-3 py-2.5 text-[0.6875rem]">
                      <span className="w-10 shrink-0 pt-0.5 text-[0.625rem] text-encre/35">
                        {new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(entree.created_at))}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-encre/75">{entree.action}</p>
                        <p className="mt-0.5 truncate text-encre/50">{entree.detail}</p>
                      </div>
                      <span className="shrink-0 rounded bg-sable-100 px-1.5 py-0.5 text-[0.5625rem] text-encre/45">
                        {entree.actor_id ? entree.actor_id.slice(0, 8) : "système"}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="border-t border-encre/10 px-4 py-3 text-[0.625rem] leading-relaxed text-encre/40">
                  Les changements réalisés depuis les espaces administratifs sont enregistrés dans Supabase.
                </p>
              </section>
            </div>

            <section id="commissions" className="scroll-mt-24 rounded-lg border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-encre/10 px-4 py-3">
                <div>
                  <h2 className="text-[0.8125rem] font-semibold text-encre">Commissions par catégorie</h2>
                  <p className="mt-0.5 text-[0.6875rem] text-encre/45">
                    Taux actifs enregistrés dans Supabase.
                  </p>
                </div>
                <span className="rounded bg-sable-100 px-2 py-0.5 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-encre/40">
                  Supabase
                </span>
              </div>
              <table className="w-full border-collapse text-left text-[0.75rem]">
                <thead>
                  <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.1em] text-encre/40">
                    <th className="px-4 py-2.5 font-semibold">Catégorie</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Taux CasaTour</th>
                  </tr>
                </thead>
                <tbody>
                  {commissions.map((c) => (
                    <tr key={c.categorie} className="border-b border-encre/8 last:border-0">
                      <td className="px-4 py-2.5 text-encre/65">{c.categorie}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-encre/80">{Number(c.taux).toLocaleString("fr-FR")} %</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-encre/10 px-4 py-3">
                <p className="text-[0.625rem] text-encre/40">
                  Exemple guide : {fcfa(50000)} → taux lu depuis Supabase
                </p>
                <button
                  type="button"
                  disabled
                  className="cursor-not-allowed rounded border border-encre/15 px-2.5 py-1.5 text-[0.6875rem] font-semibold text-encre/40"
                >
                  Modification depuis Supabase
                </button>
              </div>
            </section>

            <p className="rounded border border-dashed border-encre/15 bg-surface/60 px-4 py-3 text-[0.625rem] leading-relaxed text-encre/45">
              Réservations, candidatures, commissions, valeur confirmée et journal sont lus dans Supabase.
              Les signalements de communauté et les paiements restent à connecter.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
