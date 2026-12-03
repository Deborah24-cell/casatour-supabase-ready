import type { Metadata } from "next";
import Link from "next/link";
import { fcfa } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminApplications } from "@/components/admin-applications";
import { AdminReservations } from "@/components/admin-reservations";
import { AdminShell } from "@/components/admin-shell";
import { AdminEquipe } from "@/components/admin-equipe";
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

  // Un sous-administrateur (modérateur) n'entre jamais dans la console globale :
  // il dispose de son espace dédié, sans accès financier ni configuration.
  if (estModerateur(profile)) redirect("/espace/moderateur");

  // Le principal peut cumuler administration et activité professionnelle : ses
  // statuts validés lui ouvrent l'espace pro, sans quitter la console.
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
  const commissions = (commissionsDonnees.data ?? []) as Commission[];
  const journal = (journalDonnees.data ?? []) as EntreeJournal[];

  // Équipe d'administration : 1 principal + 3 sous-administrateurs maximum.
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
  const droitsPrincipal = permissionsDe(profile).filter(
    (droit) => !permissionsModerateur.includes(droit),
  );

  return (
    <AdminShell
      nom={nomAdmin}
      email={user.email ?? "—"}
      initiales={initiales}
      dateJour={dateJour}
      espacePro={espacePro}
    >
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

      <AdminPilotage journal={journal} commissions={commissions} />

      <AdminEquipe
        nomAdmin={nomAdmin}
        email={user.email ?? "—"}
        sousAdmins={sousAdmins}
        placesLibres={placesLibres}
        droitsPrincipal={droitsPrincipal}
      />

      <p className="rounded border border-dashed border-encre/15 bg-surface/60 px-4 py-3 text-[0.625rem] leading-relaxed text-encre/45">
        Réservations, candidatures, commissions, valeur confirmée et journal sont lus dans Supabase.
        Les signalements de communauté et les paiements restent à connecter.
      </p>
    </AdminShell>
  );
}
