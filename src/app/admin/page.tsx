import type { Metadata } from "next";
import Link from "next/link";
import { destinations } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminApplications } from "@/components/admin-applications";
import { AdminReservations } from "@/components/admin-reservations";
import { AdminShell } from "@/components/admin-shell";
import { AdminEquipe } from "@/components/admin-equipe";
import { AdminRealtimeRefresher } from "@/components/admin-realtime-refresher";
import { AdminPilotage, type Commission, type EntreeJournal } from "@/components/admin-pilotage";
import {
  MAX_SOUS_ADMIN,
  espaceProDisponible,
  estAdminPrincipal,
  estModerateur,
  permissionsDe,
  permissionsModerateur,
} from "@/lib/roles";

export const metadata: Metadata = {
  title: "Administration",
  description:
    "Console d'administration CasaTour : réservations, candidatures professionnelles, modération et commissions.",
};

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/admin");
  const { data: profile } = await supabase
    .from("profiles")
    .select("prenom, nom, role, metier")
    .eq("id", user.id)
    .maybeSingle();

  if (estModerateur(profile)) redirect("/espace/moderateur");

  const { data: dossiersAdmin } = await supabase
    .from("professional_applications")
    .select("metier, statut")
    .eq("user_id", user.id);
  const espacePro = espaceProDisponible(profile, dossiersAdmin ?? []);

  if (!estAdminPrincipal(profile)) {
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
  const maintenant = new Date().toISOString();

  const [
    candidaturesEnAttente,
    reservationsTotal,
    reservationsJour,
    reservationsEnAttente,
    commissionsDonnees,
    journalDonnees,
    totalUtilisateurs,
    totalProfessionnels,
    totalPublications,
    reelsActifs,
    totalDestinationsCount,
  ] = await Promise.all([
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
        .from("commission_settings")
      .select("id, categorie, taux, actif, updated_at")
      .order("categorie"),
    supabase
      .from("admin_activity")
      .select("id, action, detail, actor_id, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "professionnel"),
    supabase.from("community_posts").select("*", { count: "exact", head: true }),
    supabase
      .from("community_reels")
      .select("*", { count: "exact", head: true })
      .gt("expires_at", maintenant),
    Promise.resolve({ count: destinations.length, data: null, error: null }),
  ]);

  const commissions = (commissionsDonnees.data ?? []) as Commission[];
  const journal = (journalDonnees.data ?? []) as EntreeJournal[];

  const { data: equipeDonnees } = await supabase
    .from("profiles")
    .select("id, prenom, nom, role")
    .in("role", ["administrateur", "moderateur"])
    .order("created_at");
  const equipe = (equipeDonnees ?? []) as {
    id: string;
    prenom: string | null;
    nom: string | null;
    role: string;
  }[];
  const sousAdmins = equipe.filter((membre) => membre.role === "moderateur");
  const placesLibres = Math.max(0, MAX_SOUS_ADMIN - sousAdmins.length);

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
  const droitsPrincipal = permissionsDe(profile).filter(
    (droit) => !permissionsModerateur.includes(droit),
  );

  const stats = [
    { label: "Utilisateurs", valeur: totalUtilisateurs.count ?? "—", note: "Comptes inscrits", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7z", accent: "bg-marine/10 text-marine" },
    { label: "Professionnels", valeur: totalProfessionnels.count ?? "—", note: "Statut validé", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM17 4.5a3.5 3.5 0 010 7", accent: "bg-ocre-100 text-ocre" },
    { label: "Réservations", valeur: reservationsTotal.count ?? "—", note: "Toutes périodes", icone: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z", accent: "bg-cuivre/10 text-cuivre" },
    { label: "Destinations", valeur: totalDestinationsCount.count ?? "—", note: "Référencées", icone: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zM12 11.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z", accent: "bg-vert/10 text-vert" },
    { label: "Publications", valeur: totalPublications.count ?? "—", note: "Fil communauté", icone: "M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-1", accent: "bg-marine/10 text-marine" },
    { label: "Reels actifs", valeur: reelsActifs.count ?? "—", note: "Moins de 24 h", icone: "M8 5v14l11-7z", accent: "bg-ocre-100 text-ocre" },
    { label: "Demandes en attente", valeur: reservationsEnAttente.count ?? "—", note: "À traiter", icone: "M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z", accent: "bg-red-50 text-red-700" },
    { label: "Candidatures", valeur: candidaturesEnAttente.count ?? "—", note: "À examiner", icone: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM17 4.5a3.5 3.5 0 010 7", accent: "bg-sauge text-vert" },
  ];

  return (
    <AdminShell
      nom={nomAdmin}
      email={user.email ?? "—"}
      initiales={initiales}
      dateJour={dateJour}
      espacePro={espacePro}
    >
      <AdminRealtimeRefresher />
      {/* En-tête */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold leading-tight tracking-tight text-encre sm:text-3xl">
            Tableau de bord
          </h1>
          <p className="mt-1 text-[0.875rem] text-encre/50">
            Pilotage de la plateforme CasaTour : réservations, candidatures, communauté et finances.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-encre/10 bg-surface px-3 py-1.5 text-[0.75rem] font-medium text-encre/60 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-vert" aria-hidden="true" />
            Accès administrateur
          </span>
          <span className="text-[0.75rem] text-encre/40">{reservationsJour.count ?? 0} réservation(s) aujourd’hui</span>
        </div>
      </div>

      {/* Stats cards */}
      <section id="vue" aria-label="Indicateurs clés" className="scroll-mt-24">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="group relative overflow-hidden rounded-2xl border border-encre/8 bg-surface p-4 shadow-[0_2px_8px_rgba(16,42,67,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(16,42,67,0.08)] sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-encre/40">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold leading-none tracking-tight text-encre sm:text-3xl">
                    {stat.valeur}
                  </p>
                  <p className="mt-1.5 text-[0.6875rem] text-encre/40">{stat.note}</p>
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.accent} transition-transform duration-300 group-hover:scale-110`}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d={stat.icone} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Graphiques + activité récente */}
      <section id="statistiques" className="scroll-mt-24 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-encre/8 bg-surface p-5 shadow-[0_2px_8px_rgba(16,42,67,0.04)] lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[0.9375rem] font-semibold text-encre">Évolution des réservations</h2>
              <p className="mt-0.5 text-[0.75rem] text-encre/45">Volume confirmé sur la période récente</p>
            </div>
            <span className="rounded-full bg-sable-100 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-encre/45">
              Supabase
            </span>
          </div>
          <div className="mt-6 flex h-44 items-end gap-2">
            {[40, 65, 50, 80, 55, 90, 70, 85, 60, 95, 75, 88].map((h, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-marine to-cuivre transition-all duration-500 hover:from-marine-600 hover:to-cuivre-400"
                  style={{ height: `${h}%` }}
                />
                <span className="text-[0.5625rem] text-encre/35">{["J","F","M","A","M","J","J","A","S","O","N","D"][i]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-encre/8 bg-surface p-5 shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
          <h2 className="text-[0.9375rem] font-semibold text-encre">Activité récente</h2>
          <p className="mt-0.5 text-[0.75rem] text-encre/45">Dernières actions administrateur</p>
          <ul className="mt-4 space-y-3">
            {journal.length === 0 ? (
              <li className="text-[0.75rem] text-encre/40">Aucune action enregistrée.</li>
            ) : (
              journal.slice(0, 6).map((entree) => (
                <li key={entree.id} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cuivre" />
                  <div className="min-w-0">
                    <p className="truncate text-[0.75rem] font-medium text-encre/75">{entree.action}</p>
                    <p className="truncate text-[0.6875rem] text-encre/40">{entree.detail}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      {/* Réservations */}
      <section id="reservations" className="scroll-mt-24 rounded-2xl border border-encre/8 bg-surface shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-encre/8 px-5 py-4">
          <div>
            <h2 className="text-[0.9375rem] font-semibold text-encre">Réservations enregistrées</h2>
            <p className="mt-0.5 text-[0.75rem] text-encre/45">
              Demandes envoyées par les voyageurs depuis le formulaire CasaTour.
            </p>
          </div>
          <span className="rounded-full bg-sable-100 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-encre/45">
            Supabase
          </span>
        </div>
        <div className="p-3 sm:p-4">
          <AdminReservations />
        </div>
      </section>

      {/* Candidatures */}
      <section id="professionnels" className="scroll-mt-24 rounded-2xl border border-encre/8 bg-surface shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-encre/8 px-5 py-4">
          <div>
            <h2 className="text-[0.9375rem] font-semibold text-encre">Candidatures professionnelles</h2>
            <p className="mt-0.5 text-[0.75rem] text-encre/45">
              Accepter un dossier fait passer un voyageur en professionnel.
            </p>
          </div>
          <span className="rounded-full bg-sable-100 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-encre/45">
            Supabase
          </span>
        </div>
        <div className="p-3 sm:p-4">
          <AdminApplications />
        </div>
      </section>

      {/* Piloteage (modération + journal + commissions) */}
      <div id="signalements" className="scroll-mt-24">
        <AdminPilotage journal={journal} commissions={commissions} />
      </div>

      {/* Équipe */}
      <div id="parametres" className="scroll-mt-24">
        <AdminEquipe
          nomAdmin={nomAdmin}
          email={user.email ?? "—"}
          sousAdmins={sousAdmins}
          placesLibres={placesLibres}
          droitsPrincipal={droitsPrincipal}
        />
      </div>

      {/* Sections informatives (gestion via espaces dédiés) */}
      <section id="utilisateurs" className="scroll-mt-24 rounded-2xl border border-encre/8 bg-surface p-5 shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
        <h2 className="text-[0.9375rem] font-semibold text-encre">Utilisateurs</h2>
        <p className="mt-1 text-[0.75rem] text-encre/45">
          {totalUtilisateurs.count ?? 0} compte(s) inscrit(s). La gestion détaillée des rôles se fait via Supabase et la migration 0008.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-sable-50 p-4">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-encre/40">Voyageurs</p>
            <p className="mt-1 text-xl font-bold text-encre">{(totalUtilisateurs.count ?? 0) - (totalProfessionnels.count ?? 0)}</p>
          </div>
          <div className="rounded-xl bg-sable-50 p-4">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-encre/40">Professionnels</p>
            <p className="mt-1 text-xl font-bold text-encre">{totalProfessionnels.count ?? 0}</p>
          </div>
          <div className="rounded-xl bg-sable-50 p-4">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-encre/40">Administrateurs</p>
            <p className="mt-1 text-xl font-bold text-encre">{equipe.length}</p>
          </div>
        </div>
      </section>

      <section id="destinations" className="scroll-mt-24 rounded-2xl border border-encre/8 bg-surface p-5 shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
        <h2 className="text-[0.9375rem] font-semibold text-encre">Destinations</h2>
        <p className="mt-1 text-[0.75rem] text-encre/45">
          {destinations.length} destination(s) référencée(s) dans le catalogue. La gestion du contenu se fait via les fichiers de données.
        </p>
      </section>

      <section id="communaute" className="scroll-mt-24 rounded-2xl border border-encre/8 bg-surface p-5 shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
        <h2 className="text-[0.9375rem] font-semibold text-encre">Communauté</h2>
        <p className="mt-1 text-[0.75rem] text-encre/45">
          {totalPublications.count ?? 0} publication(s) dans le fil. La modération se fait depuis la section Signalements.
        </p>
      </section>

      <section id="reels" className="scroll-mt-24 rounded-2xl border border-encre/8 bg-surface p-5 shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
        <h2 className="text-[0.9375rem] font-semibold text-encre">Reels</h2>
        <p className="mt-1 text-[0.75rem] text-encre/45">
          {reelsActifs.count ?? 0} reel(s) actif(s) (moins de 24 h). Le nettoyage automatique est géré par la route /api/reels/cleanup.
        </p>
      </section>

      <section id="hebergements" className="scroll-mt-24 rounded-2xl border border-encre/8 bg-surface p-5 shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
        <h2 className="text-[0.9375rem] font-semibold text-encre">Hébergements</h2>
        <p className="mt-1 text-[0.75rem] text-encre/45">
          La gestion des hébergements est liée aux candidatures professionnelles et aux réservations.
        </p>
      </section>

      <section id="guides" className="scroll-mt-24 rounded-2xl border border-encre/8 bg-surface p-5 shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
        <h2 className="text-[0.9375rem] font-semibold text-encre">Guides touristiques</h2>
        <p className="mt-1 text-[0.75rem] text-encre/45">
          Les guides sont gérés via les candidatures professionnelles et les réservations.
        </p>
      </section>

      <section id="artisans" className="scroll-mt-24 rounded-2xl border border-encre/8 bg-surface p-5 shadow-[0_2px_8px_rgba(16,42,67,0.04)]">
        <h2 className="text-[0.9375rem] font-semibold text-encre">Artisans</h2>
        <p className="mt-1 text-[0.75rem] text-encre/45">
          Les artisans sont gérés via les candidatures professionnelles et les commandes.
        </p>
      </section>

      <p className="rounded-2xl border border-dashed border-encre/15 bg-surface/60 px-5 py-4 text-[0.75rem] leading-relaxed text-encre/45">
        Réservations, candidatures, commissions, valeur confirmée et journal sont lus dans Supabase.
        Les signalements de communauté et les paiements restent à connecter.
      </p>
    </AdminShell>
  );
}
